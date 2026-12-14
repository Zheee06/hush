// The same manifest drives the served game and the self-contained edition.
const inline = document.getElementById('recordings')
const plan = inline ? JSON.parse(inline.textContent) : await (await fetch('audio-plan.json')).json()
const cues = new Map(plan.map(cue => [cue.id, cue]))

// Work exclusively on decoded PCM. Leave the intro intact, then blend the
// outgoing tail into the first few frames, resuming just beyond that overlap.
function join(buffer, cue) {
 const hz = buffer.sampleRate
 const music = cue.id === 'hush' || cue.id === 'theme'
 const fade = music ? .32 : ['heart','crowd','stroke'].includes(cue.id) ? .018 : .04
 const n = Math.round(hz * fade)
 const end = buffer.length
 if (end < 4*n || Math.abs(buffer.duration - cue.seconds) > .12) {
  throw new Error('Unexpected loop length for '+cue.file)
 }
 for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
  const pcm = buffer.getChannelData(channel)
  for (let i = 0; i < n; i++) {
   const angle = i / (n-1) * Math.PI / 2
   pcm[end-n+i] = pcm[end-n+i]*Math.cos(angle) + pcm[i]*Math.sin(angle)
  }
 }
 // Preserve the number of beats per loop after overlapping its two ends.
 return {buffer, loopStart:n/hz, period:cue.seconds, rate:(end-n)/(hz*cue.seconds)}
}

export async function recording(ctx, id) {
 const cue = cues.get(id)
 if (!cue) throw new Error('Unmapped audio cue '+id)
 const response = await fetch(inline ? cue.src : 'audio/'+cue.file)
 if (!response.ok) throw new Error(cue.file+' HTTP '+response.status)
 const buffer = await ctx.decodeAudioData(await response.arrayBuffer())
 return cue.loop ? join(buffer, cue) : {buffer, rate:1}
}
