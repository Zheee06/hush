"""Package the game as a single local HTML document after npm ci."""
from pathlib import Path
import base64,json,re
def module(js):
    return 'data:text/javascript;base64,'+base64.b64encode(js.encode()).decode()
three=Path('node_modules/three')
modules={'three-core':module((three/'build/three.core.min.js').read_text()),
         'three':module((three/'build/three.module.min.js').read_text().replace('./three.core.min.js','three-core')),
         'three/examples/jsm/objects/Reflector.js':module((three/'examples/jsm/objects/Reflector.js').read_text())}
for name in ['input','cast','coast','town','lab','yard','rules','main']:
    js=Path(name+'.js').read_text()
    js=js.replace("from './","from 'hush/")
    if name=='cast':
        js=js.replace("await (await fetch('./models.json')).json()",Path('models.json').read_text())
    modules['hush/'+name+'.js']=module(js)
doc=Path('index.html').read_text().split('<script type=importmap>')[0]
doc+='<!--\n'+(three/'LICENSE').read_text()+'\n-->'
doc+='<script type=importmap>'+json.dumps({'imports':modules})+'</script>'
doc+='<script type=module>import "hush/main.js"</script></html>'
Path('Hush.html').write_text(doc)
