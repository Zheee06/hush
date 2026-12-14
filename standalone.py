"""Package the game as a single local HTML document after npm ci."""
from pathlib import Path
import base64,json,mimetypes
def module(js):
    return 'data:text/javascript;base64,'+base64.b64encode(js.encode()).decode()
three=Path('node_modules/three')
modules={'three-core':module((three/'build/three.core.min.js').read_text()),
         'three':module((three/'build/three.module.min.js').read_text().replace('./three.core.min.js','three-core')),
         'three/examples/jsm/objects/Reflector.js':module((three/'examples/jsm/objects/Reflector.js').read_text())}
for name in ['input','fallback','sound','materials','cast','coast','town','lab','yard','rules','main']:
    js=Path(name+'.js').read_text()
    js=js.replace("from './","from 'hush/")
    if name=='sound':
        bank={k.stem:'data:audio/mpeg;base64,'+base64.b64encode(k.read_bytes()).decode() for k in Path('audio').glob('*.mp3')}
        js=js.replace("const embedded = {}", "const embedded = "+json.dumps(bank))
    if name=='cast':
        sources={k.stem:'data:application/octet-stream;base64,'+base64.b64encode(k.read_bytes()).decode() for k in Path('assets').glob('*.gz')}
        js=js.replace("const r=await fetch(url)","const r=await fetch("+json.dumps(sources)+"[url.split('/').pop().split('.')[0]])")
    if name=='materials':
        for k in Path('assets').iterdir():
            if k.suffix.lower() in ('.png','.jpg','.jpeg','.webp'):
                js=js.replace('assets/'+k.name,'data:'+mimetypes.guess_type(k.name)[0]+';base64,'+base64.b64encode(k.read_bytes()).decode())
    modules['hush/'+name+'.js']=module(js)
doc=Path('index.html').read_text().split('<script type=importmap>')[0]
doc+='<!--\n'+(three/'LICENSE').read_text()+'\n-->'
doc+='<script type=importmap>'+json.dumps({'imports':modules})+'</script>'
doc+='<script type=module>import "hush/main.js"</script></html>'
Path('Hush.html').write_text(doc)
