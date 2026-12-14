"""Blender 4.3. Model in metres. Profiles use height, fore radius, width, forward offset."""
import bpy, math, json
from math import sin,cos,pi
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
library={}
ink='121c26'
slate='304151'
pearl='bdd4d5'
def model(name):
    global parts
    parts=library[name]={}
    joint('body',None,0,0,0)
def joint(name,parent,x,y,z):
    global data
    data=parts[name]=[parent,[x,y,z],[],[],[]]
def mesh(c,v,f):
    m=bpy.data.meshes.new(c)
    m.from_pydata(v,[],f)
    m.update()
    m.calc_loop_triangles()
    k=len(data[2])//3
    data[2].extend(round(n,4) for p in m.vertices for n in p.co)
    data[3].extend(k+i for t in m.loop_triangles for i in t.vertices)
    data[4].append([len(v),c])
    bpy.data.meshes.remove(m)
def profile(c,x,y,z,rows,n=12,fold=0):
    v=[];f=[]
    for j,(h,a,b,d) in enumerate(rows):
        for i in range(n):
            r=i*2*pi/n
            s=1+fold*cos(6*r)/(j+1)
            v.append((x+d+a*cos(r)*s,y+h,z+b*sin(r)*s))
            k=n*j+i;l=n*j+(i+1)%n
            if j:f.append((k-n,k,l,l-n))
    f.extend([tuple(range(n)),tuple(range(len(v)-1,len(v)-n-1,-1))])
    mesh(c,v,f)
def oval(c,x,y,z,a,b,d,n=10):
    profile(c,x,y,z,[(b*sin(i*pi/6),a*cos(i*pi/6),d*cos(i*pi/6),0) for i in [-2.94,-2,-1,0,1,2,2.94]],n)
def box(c,x,y,z,a,b,d):
    mesh(c,[(x+i*a/2,y+j*b/2,z+k*d/2) for i in [-1,1] for j in [-1,1] for k in [-1,1]],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)])
def rod(c,p,q,r,s=None,n=8):
    u=(Vector(q)-Vector(p)).normalized()
    a=u.orthogonal().normalized();b=u.cross(a)
    mesh(c,[Vector(pt)+rr*(a*cos(i*2*pi/n)+b*sin(i*2*pi/n)) for pt,rr in [(p,r),(q,s or r)] for i in range(n)],[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]+[tuple(reversed(range(n))),tuple(range(n,2*n))])
for name,cloth,trim in [('hero','f8a11c','aa5412'),('guard','293844',ink),('local','516171','374653')]:
    model(name)
    h=name=='hero';g=name=='guard'
    skin='b0988d' if h else '847f80'
    joint('chest','body',0,.92,0)
    profile(cloth,0,0,0,[(-.12,.15,.195,0),(.08,.116,.15,0),(.32,.15,.19,.018),(.47,.122,.223,0),(.52,.09,.125,0)],18)
    profile(trim,0,0,0,[(.041,.133,.169,0),(.087,.128,.164,0)])
    for i in range(5):oval(trim,.145,.12+i*.072,.03,.014,.015,.014,6)
    if h:
        oval(trim,-.125,.416,0,.125,.127,.184)
        oval(cloth,-.139,.434,0,.119,.11,.18)
        rod(trim,(-.04,.52,.213),(.105,.05,.115),.019)
        box('563b2b',-.048,.004,.187,.195,.155,.075)
        box('865230',-.048,.045,.202,.205,.088,.065)
    if g:
        box(ink,-.166,.274,0,.136,.427,.33)
        box(slate,.123,.27,0,.09,.28,.36)
        for i in [-1,1]:box(ink,.13,.087,i*.12,.11,.14,.104)
    rod(skin,(0,.47,0),(0,.66,0),.067)
    profile(cloth,0,0,0,[(.46,.114,.143,0),(.566,.13,.144,0)])
    joint('head','chest',0,.57,0)
    profile(skin,0,0,0,[(0,.065,.059,.046),(.06,.102,.09,.015),(.142,.109,.101,.009),(.208,.093,.091,0),(.25,.055,.05,0)])
    oval(skin,.114,.087,0,.024,.022,.017)
    oval(ink,-.027,.165,0,.116,.123,.114)
    for s in [-1,1]:
        oval(ink,.096,.118,.053*s,.012,.006,.012,6)
        oval(skin,-.014,.087,.097*s,.018,.026,.013)
    if h:
        oval(ink,-.14,.138,0,.068,.065,.062)
        rod(ink,(-.17,.135,0),(-.219,.025,0),.037,.013)
    if g:
        oval(ink,.091,.087,0,.066,.094,.111)
        oval(slate,0,.193,0,.158,.122,.155)
        box(ink,.036,.151,0,.316,.029,.305)
        box('67808b',.154,.11,0,.016,.042,.162)
    joint('hem','body',0,.97,0)
    if not g:profile(cloth,0,0,0,[(-.57,.278,.27,-.077),(-.52,.266,.26,-.07),(-.27,.212,.23,-.034),(-.12,.16,.196,0),(0,.132,.164,0)],24,.1)
    for i,s in enumerate([-1,1]):
        t=str(i)
        joint('thigh'+t,'body',0,.88,.09*s)
        profile(slate,0,0,0,[(-.45,.071,.065,0),(-.39,.078,.07,0),(-.14,.095,.09,0),(.04,.091,.084,0)])
        joint('shin'+t,'thigh'+t,0,-.412,0)
        rod(slate,(0,.03,0),(0,-.34,0),.074,.052)
        rod(ink,(0,-.175,0),(0,-.417,0),.078,.063)
        joint('foot'+t,'shin'+t,0,-.385,0)
        oval(ink,.045,-.012,0,.138,.068,.069)
        box('0a1117',.048,-.063,0,.239,.034,.127)
        joint('arm'+t,'chest',0,.436,.205*s)
        oval(cloth,0,-.11,0,.079,.198,.074)
        rod(cloth,(0,-.09,0),(0,-.287,0),.078,.062)
        joint('elbow'+t,'arm'+t,0,-.271,0)
        rod(cloth,(0,.018,0),(0,-.246,0),.066,.053)
        rod(trim,(0,-.21,0),(0,-.252,0),.058)
        oval(ink,0,-.296,0,.052,.082,.042)
        if g and i:rod(ink,(0,-.415,0),(0,-.227,0),.044,.032)
model('fox')
fur='354756'
oval(fur,0,.58,0,.54,.204,.161)
oval(fur,.36,.654,0,.21,.254,.197)
joint('head','body',.43,.739,0)
oval(fur,.079,0,0,.191,.163,.159)
rod('70828a',(.132,0,0),(.34,-.061,0),.101,.041)
oval(ink,.336,-.05,0,.044,.035,.04)
for s in [-1,1]:
    rod(ink,(0,.073,.097*s),(-.057,.307,.158*s),.093,.008)
    oval(pearl,.188,.036,.108*s,.029,.02,.02)
joint('tail','body',-.39,.594,0)
rod(fur,(0,0,0),(-.427,-.106,0),.074,.137)
rod('627383',(-.427,-.106,0),(-.85,-.175,0),.137,.012)
for i in range(4):
    joint('leg'+str(i),'body',.32 if i<2 else -.325,.572,.099*(-1)**i)
    rod(fur,(0,.02,0),(0,-.293,0),.094,.051)
    joint('paw'+str(i),'leg'+str(i),0,-.262,0)
    rod(ink,(0,0,0),(0,-.254,0),.053,.029)
    oval(ink,.033,-.265,0,.084,.048,.048)
model('relay')
rod(slate,(0,0,0),(0,12,0),.155,.091)
for y in [7,9.5,11]:
    box(ink,0,y,0,2,.109,.135)
    for s in [-1,1]:
        rod(slate,(s*.85,y,0),(s*.85,y+.25,0),.07)
        if y==7:
            rod(ink,(0,y,0),(s*.57,y-.15,.25),.14,.186)
            rod(slate,(s*.57,y-.15,.25),(s*1.25,y-.48,.52),.175,.48,16)
            rod(ink,(s*1.25,y-.48,.52),(s*1.28,y-.49,.53),.47,.47,16)
box(slate,0,2.6,.23,.56,.94,.27)
for i in range(6):box(ink,0,2.44+i*.061,.372,.37,.023,.018)
# additions
json.dump(library,open('models.json','w'),separators=(',',':'))
