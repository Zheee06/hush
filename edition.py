"""Create a local game edition and import a directory of named MP3 recordings."""
import base64,json,sys,shutil
from pathlib import Path

def load_tracks(folder,plan):
    bank={}
    for item in plan:
        name=item['id']
        data=(folder/(name+'.mp3')).read_bytes()
        if len(data)<512 or not(data[:3]==b'ID3' or (data[0]==255 and data[1]&224==224)):
            raise ValueError('Expected MP3 recording for '+name)
        bank[name]='data:audio/mpeg;base64,'+base64.b64encode(data).decode()
    return bank

def embed(game,bank):
    return game.replace('<script type=importmap>', '<script>window.hushBank='+json.dumps(bank)+'</script><script type=importmap>',1)

if __name__=='__main__':
    plan=json.loads(Path('audio-plan.json').read_text())
    folder=Path(sys.argv[1])
    bank=load_tracks(folder,plan)
    Path('audio').mkdir(exist_ok=True)
    for name in bank:
        dest=Path('audio',name+'.mp3')
        if dest.resolve()!=(folder/dest.name).resolve():
            shutil.copyfile(folder/dest.name,dest)
    if Path('Hush.html').exists():
        Path('Hush-offline.html').write_text(embed(Path('Hush.html').read_text(),bank))
    print('Installed',len(bank),'recordings.')
