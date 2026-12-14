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
model('listener')
for i in range(19):
    r=.255*(1-i/20)**.63
    joint('link'+str(i),'body' if not i else 'link'+str(i-1),-.248 if i else 0,0,0)
    oval('96b6bc' if i else 'c0d4d4',0,0,0,.373,r,r*.765)
    rod('739899',(.126,r*.6,0),(-.232,r*1.46,0),.064,.012)
    if i==0:
        for j in [-1,1]:
            rod('a8c9cd',(.239,0,j*.12),(.946,.216,j*.26),.022,.003)
            for k in range(4):rod('536677',(.124-.061*k,.039,j*.188),(.062-.061*k,-.078,j*.16),.014)
model('pump')
rod(slate,(0,0,0),(0,9,0),1.17,None,24)
for y in [0,1.2,1.43,4.1,5,7,7.24,9]:
    rod('495764',(0,y,0),(0,y+.14,0),1.347,None,24)
    for i in range(16):rod(ink,(1.23*cos(i*pi/8),y-.04,1.23*sin(i*pi/8)),(1.23*cos(i*pi/8),y+.196,1.23*sin(i*pi/8)),.045)
for s in [-1,1]:rod(ink,(s*.94,0,.92),(s*.94,8,.92),.124)
for j in range(12):box(ink,0,1.92+j*.15,1.164,.7,.067,.038)
model('stag')
fur='485660'
oval(fur,0,1.53,0,1.16,.504,.386,16)
oval(fur,.657,1.56,0,.59,.624,.426,14)
rod(fur,(.74,1.62,0),(1.195,2.647,0),.438,.229,14)
for i in range(13):rod(slate,(1.042+i*.033,1.77+i*.056,0),(.987+i*.026,1.33+i*.063,0),.13,.013)
joint('head','body',1.19,2.605,0)
oval(fur,.112,.047,0,.325,.273,.234)
rod(fur,(.22,.06,0),(.649,-.133,0),.216,.136)
oval(ink,.633,-.111,0,.092,.096,.14)
for s in [-1,1]:
    rod(fur,(0,.09,.134*s),(-.24,.38,.43*s),.104,.021)
    oval(ink,.249,.087,.207*s,.05,.046,.021)
    oval(pearl,.266,.093,.224*s,.013,.016,.008)
    p=(.08,.197,.115*s)
    for i in range(7):
        q=(p[0]-.085-i*.037,p[1]+.19-i*.011,p[2]+s*(.124-.012*i))
        rod('869199',p,q,.067-.008*i,.055-.008*i)
        if i<6:
            u=(q[0]+.131,q[1]+.36+i*.022,q[2]+s*.105)
            rod('869199',q,u,.039,.011)
            rod(pearl,u,(u[0]-.036,u[1]+.17,u[2]),.014,.002)
        p=q
for i in range(4):
    joint('leg'+str(i),'body',.731 if i<2 else -.738,1.52,.229*(-1)**i)
    rod(fur,(0,.045,0),(0,-.768,0),.204,.074)
    joint('paw'+str(i),'leg'+str(i),0,-.732,0)
    rod(slate,(0,0,0),(0,-.662,0),.078,.049)
    oval(ink,.031,-.697,0,.107,.087,.079)
model('shed')
box('485761',0,3,0,13,6,8)
for i in range(48):box(slate,i*.27-6.34,3,4.03,.039,6,.076)
for s in [-1,1]:
    for i in range(26):box(ink,s*(.124+i*.27),9.08-i*.122,0,.34,.189,9)
    for i in range(10):box('47555c',0,6.11+i*.296,3.82,12.87-i*1.29,.305,.23)
    box(ink,s*1.49,2.31,4.155,2.98,4.62,.17)
    rod('72808a',(s*.053,.16,4.29),(s*2.93,4.46,4.29),.093)
    rod('72808a',(s*2.93,.16,4.29),(s*.053,4.46,4.29),.093)
box(slate,0,7.04,4.171,1.36,1.36,.26)
for name in ['truck','van']:
    model(name)
    steel='425560';glass='192f3d';rim='63757b'
    box(ink,0,.78,0,5.97,.26,2.23)
    box(steel,1.69,1.45,0,2.21,1.18,2.37)
    box(steel,1.47,2.53,0,1.9,.146,2.44)
    box(glass,1.47,2.142,0,1.84,.72,2.34)
    box(steel,2.55,1.42,0,.97,.74,2.33)
    box(ink,3.058,1.31,0,.075,.66,1.49)
    box(rim,3.12,.91,0,.16,.18,2.46)
    for j in range(8):box(steel,3.113,1.06+.071*j,0,.041,.025,1.43)
    box(steel,-1.31,1.72,0,3.55,1.73,2.36)
    for j in range(10):box(slate,-2.99+j*.36,1.73,0,.055,1.8,2.43)
    for s in [-1,1]:
        box(rim,.657,2.174,s*1.16,.11,.73,.089)
        box(steel,2.34,2.18,s*1.146,.13,.74,.13)
        box(ink,1.03,1.56,s*1.2,.29,.065,.035)
        box(rim,1.49,1.01,s*1.182,1.74,.12,.06)
        box(ink,2.15,2,s*1.397,.17,.27,.15)
        box(pearl,3.056,1.46,s*.966,.056,.198,.31)
        for x in [-2.22,-1.112,1.99]:
            rod(ink,(x,.518,s*.83),(x,.518,s*1.232),.52,None,20)
            rod(slate,(x,.518,s*1.221),(x,.518,s*1.252),.315,None,18)
            rod(ink,(x,.518,s*1.252),(x,.518,s*1.268),.207,None,16)
            for i in range(6):oval(rim,x+.142*cos(i*pi/3),.518+.142*sin(i*pi/3),s*1.279,.024,.024,.02,5)
    if name=='truck':
        rod(ink,(0,2.5,0),(0,2.97,0),.34)
        rod(rim,(0,3,-.21),(0,3,.38),.32,None,18)
        rod(pearl,(0,3,.38),(0,3,.398),.281,None,18)
        rod(ink,(-2,2,1),(-2.43,4.49,1),.026)
model('tenement')
wall='647782'
box(wall,0,6,0,10.43,12,8)
for i in range(5):box(slate,0,i*3,0,10.72,.217,8.27)
for i in range(4):
    for j in range(5):
        x=j*2-4;y=1.61+i*3
        box(ink,x,y,4.02,1.26,1.93,.16)
        box('435b67',x,y,4.114,1.12,1.79,.027)
        box(slate,x,y,4.146,.054,1.8,.068)
        box(slate,x,y+.29,4.146,1.21,.062,.068)
        box(wall,x,y-.972,4.168,1.41,.124,.385)
    rod(slate,(-4.95,0,4.25),(-4.95,12.21,4.25),.078)
box(slate,-2,13,1,1,2,1)
for i in range(2):
    rod(ink,(3,12,2),(3,15+i,2),.034)
    box(ink,3,15+.38*i,2,1.79,.036,.036)
json.dump(library,open('models.json','w'),separators=(',',':'))
