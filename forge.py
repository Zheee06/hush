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
model('pump')
rod(slate,(0,0,0),(0,9,0),1.17,None,24)
for y in [0,1.2,1.43,4.1,5,7,7.24,9]:
    rod('495764',(0,y,0),(0,y+.14,0),1.347,None,24)
    for i in range(16):rod(ink,(1.23*cos(i*pi/8),y-.04,1.23*sin(i*pi/8)),(1.23*cos(i*pi/8),y+.196,1.23*sin(i*pi/8)),.045)
for s in [-1,1]:rod(ink,(s*.94,0,.92),(s*.94,8,.92),.124)
for j in range(12):box(ink,0,1.92+j*.15,1.164,.7,.067,.038)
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

# In rest pose X points forward, Y is up and Z spans the shoulders.
# Retain the scenery above. All moving designs are built at two densities.
import random, gzip
from math import exp, sqrt
from pathlib import Path
from mathutils import Matrix
scene_parts={}
def save(name):
    raw=json.dumps(library,separators=(',',':')).encode()
    Path(name).write_bytes(gzip.compress(raw,6,mtime=0))
    print(name,len(raw),{k:sum(len(q[3])//3 for q in v.values()) for k,v in library.items()})
save('assets/coast.gz')
basic=mesh
def surface(c,v,f,levels=1):
    if not detail or not levels:
        basic(c,v,f);return
    m=bpy.data.meshes.new('cage')
    m.from_pydata(v,[],f);m.update()
    ob=bpy.data.objects.new('loft',m)
    bpy.context.collection.objects.link(ob)
    mod=ob.modifiers.new('Catmull-Clark','SUBSURF')
    mod.levels=levels;mod.render_levels=levels
    deps=bpy.context.evaluated_depsgraph_get()
    result=ob.evaluated_get(deps).data
    basic(c,[tuple(q.co) for q in result.vertices],[tuple(p.vertices) for p in result.polygons])
    bpy.data.objects.remove(ob,do_unlink=True);bpy.data.meshes.remove(m)

def loft(c,rows,n=20,axis=1,off=(0,0,0),shape=None,sub=1,superellipse=1):
    # rows describe stations along a local axis, two radii, and centre shift.
    v=[];f=[];n=n if detail else max(8,n//2)
    for j,(h,a,b,d) in enumerate(rows):
        for i in range(n):
            t=i*2*pi/n
            x,y,z=a*math.copysign(abs(cos(t))**superellipse,cos(t))+d,h,b*math.copysign(abs(sin(t))**superellipse,sin(t))
            if shape:x,y,z=shape(x,y,z,t,j)
            if axis==0:x,y,z=y,x,-z
            if axis==2:x,y,z=x,-z,y
            v.append(tuple(Vector((x,y,z))+Vector(off)))
            k=n*j+i;l=n*j+(i+1)%n
            if j:f.append((k-n,k,l,l-n))
    f.extend([tuple(range(n)),tuple(range(len(v)-1,len(v)-n-1,-1))])
    surface(c,v,f,sub)

def tube(c,pts,r,n=7,sub=0):
    v=[];f=[];P=list(map(Vector,pts));n=n if detail else max(4,n//2)
    for j,p in enumerate(P):
        u=(P[min(len(P)-1,j+1)]-P[max(0,j-1)]).normalized()
        a=u.orthogonal().normalized() if j==0 else (a-u*a.dot(u)).normalized()
        b=u.cross(a);w=r[j] if isinstance(r,list) else r
        for i in range(n):
            t=2*pi*i/n
            v.append(tuple(p+w*(a*cos(t)+b*sin(t))))
            k=j*n+i;l=j*n+(i+1)%n
            if j:f.append((k-n,l-n,l,k))
    f.extend([tuple(reversed(range(n))),tuple(range(len(v)-n,len(v)))])
    surface(c,v,f,sub)
def panel(c,pts,depth=.003):
    v=list(pts)+[(x+depth,y,z) for x,y,z in pts]
    n=len(pts)
    faces=[tuple(range(n)),tuple(reversed(range(n,2*n)))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    if (Vector(v[1])-Vector(v[0])).cross(Vector(v[2])-Vector(v[1])).x*depth>0:
        faces=[tuple(reversed(f)) for f in faces]
    basic(c,v,faces)
def stud(c,p,r):
    oval(c,*p,r,r,r,8 if detail else 5)
def fold(x,y,z,t,j):
    w=(.012*sin(7*t+6*y)+.021*sin(4*t-8*y)+.008*sin(12*t+5*y))
    return x*(1+w),y+.004*cos(5*t+8*y),z*(1+w)
def crease(x,y,z,t,j):
    w=.045*sin(y*76+t*3)+.023*cos(t*4-y*29)
    return x*(1+w),y+.008*sin(t*2-j*.7),z*(1+w)

def face(kind):
    h=kind=='hero';sleep=kind=='local';g=kind=='guard'
    skin='bd9986' if h else ('947d72' if sleep else 'ac907f')
    hair='231f20' if h else ('514b49' if sleep else '383534')
    brow='392a26' if h else '57483f'
    rows=[(-.012,.019,.018,.061),(-.006,.038,.033,.053),(.011,.058,.047,.042),(.023,.07,.055,.027),(.042,.085,.066,.012),(.058,.093,.073,.007),(.071,.099,.083,0),(.09,.101,.087,0),(.103,.105,.086,0),(.113,.105,.085,0),(.127,.108,.086,0),(.142,.111,.086,-.002),(.177,.113,.09,-.009),(.203,.105,.085,-.011),(.227,.08,.071,-.013),(.245,.045,.045,-.016),(.251,.012,.011,-.014)]
    def sculpt(x,y,z,t,j):
        if x>0:
            def bump(a,b,w,q):return exp(-((abs(z)-a)/w)**2-((y-b)/q)**2)
            x+=(.009*bump(.049,.085,.027,.026)-.007*bump(.036,.112,.024,.015)+.006*bump(.035,.132,.03,.016)+.015*bump(0,.094,.011,.033)+.006*bump(0,.044,.036,.017)+.003*bump(0,.014,.024,.014)-.004*bump(.028,.05,.005,.018)-.004*bump(.044,.046,.015,.019))
            x+=.008*sin(t)**2*max(0,cos(t))
            x+=.016*bump(0,.079,.011,.012)+.010*bump(.012,.074,.007,.007)
            x+=.004*bump(.009,.044,.017,.003)+.004*bump(0,.035,.017,.004)
            x-=.003*bump(.014,.063,.006,.004)
            x+=.002*bump(.034,.099,.025,.008)
            if not h:x+=.004*bump(.03,.135,.05,.013)+.005*bump(.04,.023,.04,.021)
        return x,y,z*(1 if h else 1.065)
    # Densify before sculpting the nasal ridge, sockets, cheek and lip planes.
    samples=[]
    for i,row in enumerate(rows[:-1]):
        for j in range(4 if detail else 1):
            t=j/4
            samples.append(tuple(((1-t)**3*a+(3*t**3-6*t*t+4)*b+(-3*t**3+3*t*t+3*t+1)*c+t**3*d)/6 for a,b,c,d in zip(rows[max(0,i-1)],row,rows[i+1],rows[min(len(rows)-1,i+2)])))
    loft(skin,samples+[rows[-1]],68 if detail else 36,shape=sculpt)
    for s in [-1,1]:

        oval('563934',.1158,.070,.01*s,.003,.0017,.0038,10)
        oval(skin,-.008,.088,.084*s,.015,.03,.011)
        oval('89615a',-.006,.09,.094*s,.009,.019,.003)
        if detail:tube(skin,[(-.007,.069,.094*s),(-.018,.108,.094*s),(.003,.114,.096*s),(.003,.088,.097*s)],.0034,6,1)
        # Almond-shaped cornea and a curved lash line following the orbit.
        if not sleep:
            oval('cec1ae',.093,.1105,s*.035,.0054,.0062,.0165,16)
            oval('463e31',.098,.1105,s*.035,.002,.0059,.0064,16)
            oval('131b1c',.099,.1108,s*.035,.0016,.004,.004,12)
            if detail:stud('fff3de',(.1007,.1128,.033*s),.00128)
        for lid in [1,-1]:
            pts=[]
            for j in range(13):
                u=j/12;z=.017+.036*u
                pts.append((.100-.014*u**2+.002*sin(pi*u),.109+.003*u+(-.005 if sleep else lid*(.0058 if lid==1 else .0047))*sin(pi*u),s*z))
            tube(brow if lid==1 else skin,pts,[.0004+(.00135 if lid==1 else .0017)*sin(pi*i/12)**.65 for i in range(13)],6)
            if lid==1 and detail:
                tube('885f53',[(x-.0008,y+.003,z) for x,y,z in pts],.00065,5)
        arch=[(.110,.125,s*.012),(.110,.128,s*.027),(.102,.132 if h else .129,s*.045),(.093,.13,s*.053),(.077,.123,s*.064)]
        tube(brow,arch,[.0015,.0038,.0036,.0026,.0004],9,1)
        if detail:
            tube('956f60',[(.099,.099,.025*s),(.096,.096,.04*s),(.088,.1,.052*s)],.0007,4)
            if not h:tube('876353',[(.102,.061,.017*s),(.099,.049,.024*s),(.096,.036,.028*s)],.00074,5)
    for a,c in [(.043,'985f53'),(.037,'b57667'),(.04,'552d2b')]:
        tube(c,[(.093,a-.002,-.027),(.101,a,-.017),(.109,a+.0015,-.007),(.111,a,0),(.109,a+.0015,.007),(.101,a,.017),(.093,a-.002,.027)],[.0005,.0023,.0031,.003,.0031,.0023,.0005] if c!='552d2b' else .00105,9,1)
    if sleep and detail:
        for i in range(260):
            u=random.uniform(-1.25,1.25);t=random.uniform(.006,.044)
            if abs(u)<.33 and t>.028:continue
            stud('746763',(.03+.069*cos(u),t,.06*sin(u)),.0009)
    if g:
        # Bell brim shell, rolled edge and recessed ear pieces.
        loft('2b394b',[(.099,.149,.128,0),(.102,.154,.132,0),(.112,.147,.125,0),(.16,.131,.118,-.004),(.225,.115,.105,-.006),(.263,.095,.087,-.006),(.281,.06,.057,-.006),(.286,.018,.014,-.006)],28,shape=lambda x,y,z,t,j:(x,y+max(x,0)*.354*(j<4),z))
        for s in [-1,1]:
            for z,r,c in [(.098,.05,ink),(.112,.041,'384556'),(.119,.032,'1c2933')]:
                oval(c,0,.088,s*z,r,r*1.12,.016)
        return
    def scalp(x,y,z,t,j):
        return x,y+max(0,cos(t))**2*[.12,.091,.058,.024,.008,0,0][j],z
    loft(hair,[(.057,.061,.065,-.056),(.1,.104,.095,-.022),(.152,.124,.104,-.013),(.199,.119,.098,-.013),(.234,.098,.084,-.019),(.252,.07,.062,-.02),(.257,.021,.022,-.018)],28,shape=scalp)
    if h:
        oval(hair,-.137,.152,0,.06,.065,.066,16)
        oval(hair,-.175,.157,0,.048,.05,.05,15)
    rnd=random.Random(58)
    for s in [-1,1]:
        for i in range(37 if detail else 6):
            u=i/37 if detail else i/6
            clr=rnd.choice([hair,'302927','1b191b','3c3330'] if h else [hair,'69635f','464544'])
            p=[(.102-u*.18,.191+.075*sin(u*pi),s*.001),(.105-u*.17,.232+.045*sin(u*pi),s*.043),(.079-u*.165,.195+.03*sin(u*pi),s*.095),(.041-u*.15,.148+.034*u,s*.102),(-.082-u*.042,.115+.041*u,s*.077),(-.144,.15,s*.018)]
            if sleep:
                p=p[:4];p[0]=(.1-u*.193,.194+.069*sin(u*pi)+rnd.random()*.013,s*rnd.uniform(.001,.011))
            p=[(x+rnd.uniform(-.004,.004),y+rnd.uniform(-.007,.007),z) for x,y,z in p]
            tube(clr,p,[.003,.011,.011,.009,.008,.004][:len(p)],6,1 if detail else 0)
        if h and detail:
            for i in range(7):
                z=(.066+i*.003)*s
                tube('2c2421',[(.075,.198,z),(.056+.02*rnd.random(),.136,z*1.18),(.068+.014*rnd.random(),.075+.026*rnd.random(),z*1.11),(.027+.046*rnd.random(),.028+.016*rnd.random(),z*1.15),(.048+.022*rnd.random(),-.01+rnd.random()*.046,z*1.05)],[.0018,.0011,.0009,.0005,.00012],5,2)
                tube('392d27',[(-.132,.181,z*.44),(-.19,.222,z*.57),(-.202,.159,z*.55),(-.169,.087,z*.5),(-.143,.149,z*.4)],.005,6,1)

def human(name):
    model(name)
    h=name=='hero';g=name=='guard';l=name=='local'
    cloth='ffac18' if h else ('364b63' if g else '43505a')
    edge='c8780c' if h else ('26364b' if g else '28343e')
    trim='ed9115' if h else '465664'
    boot='2a2726' if h else '1f262e'
    shirt='242729' if h else '27333e'
    hand='a88474' if not g else '20282e'
    joint('chest','body',0,.935,0)
    loft(cloth,[(-.13,.148,.188,-.006),(-.08,.149,.187,-.006),(.037,.128,.158,0),(.138,.123,.151,0),(.249,.135,.172,.006),(.33,.148,.193,.008),(.414,.131,.213,0),(.469,.118,.213,-.006),(.496,.103,.162,-.007),(.523,.079,.098,-.003)],28,shape=fold)
    loft(shirt,[(.445,.087,.111,0),(.514,.107,.096,0),(.54,.081,.072,0),(.551,.068,.069,.006)],18)
    loft('af8c78',[(.486,.06,.058,0),(.605,.064,.057,.022)],14)
    # Swept storm collar and rib-knit neck.
    loft(shirt,[(.46,.112,.113,0),(.498,.107,.105,.006),(.54,.09,.077,.01),(.545,.088,.076,.01)],24)
    loft('423d38' if h else edge,[(.419,.146,.185,-.001),(.426,.147,.186,0),(.474,.13,.161,0),(.52,.102,.108,0)],30,shape=lambda x,y,z,t,j:(x*1.16,y-(.124 if j<2 else .032)*max(0,cos(t))**5,z))
    for s in [-1,1]:
        if not g:
            panel('423d38' if h else edge,[(.171,.341,s*.028),(.118,.418,s*.154),(.128,.482,s*.097),(.156,.433,s*.059)],.005)
            tube('645243' if h else trim,[(.178,.34,s*.028),(.126,.419,s*.154),(.134,.482,s*.097)],.002,6)
        if g:
            oval(edge,-.108,.429,.064*s,.107,.111,.113,14)
            box(cloth,.128,.303,s*.099,.038,.131,.137)
            box(edge,.153,.34,s*.099,.021,.048,.142)
            stud('76808b',(.163,.331,s*.103),.009)
    if h:
        loft(trim,[(.27,.145,.204,-.016),(.279,.147,.206,-.016),(.381,.153,.208,-.008),(.45,.126,.219,-.009),(.476,.093,.179,0)],22,shape=lambda x,y,z,t,j:(x if x<0 else .73*x,y-.025*cos(2*t)*(j<2),z))
    tube(edge,[(.139,-.075,0),(.134,.068,0),(.137,.181,0),(.163,.315,0),(.154,.396,0)],.006)
    for y,x in [(-.043,.148),(.092,.135),(.221,.147),(.343,.161)]:
        if not g:oval('514030' if h else ink,x,y,.009,.006,.011,.011)
    joint('head','chest',.015,.566,0)
    face(name)
    joint('hem','body',0,1.01,0)
    bottom=-.683 if h else (-.16 if g else -.39)
    loft(cloth,[(bottom,.239 if h else .19,.287 if h else .223,-.056 if h else -.01),(bottom+.019,.239 if h else .19,.287 if h else .223,-.05 if h else -.01),(bottom*.55,.189,.227,-.023),(-.135,.153,.191,0),(-.044,.14,.179,0),(.043,.126,.15,0)],32,shape=lambda x,y,z,t,j:(x*(1+.034*sin(t*9+j*.29)),y+.006*cos(t*4),z*(1+.043*cos(t*8))))
    if not g:
        tube(edge,[(.137,0,.005),(.158,-.16,.005),(.178,bottom,.005)],.005)
        for y in [-.196,-.33]:
            oval('755126' if h else ink,.17,y,.005,.006,.012,.012)
    for s in [-1,1]:
        for dy,c in [(0,cloth),(.055,trim)]:
            y=(-.154 if not g else -.083)+dy
            panel(c,[(.157,y+.052,.07*s),(.079,y+.035,.17*s),(.09,y-(.006 if dy else .096),.186*s),(.168,y-(.019 if dy else .092),.083*s)],.011)
        stud(edge,(.144,y-.008,.133*s),.009)
    if l:box(edge,-.161,-.063,0,.021,.042,.291)
    for i,s in enumerate([-1,1]):
        k=str(i)
        joint('thigh'+k,'body',0,.88,s*.089)
        loft('26313c',[(-.449,.069,.067,.006),(-.404,.075,.07,.008),(-.383,.084,.069,.006),(-.35,.075,.068,.007),(-.294,.087,.075,0),(-.136,.095,.085,-.013),(.018,.096,.083,0),(.069,.086,.074,0)],16,shape=crease)
        joint('shin'+k,'thigh'+k,0,-.412,0)
        loft('29323a',[(-.291,.064,.062,0),(-.211,.07,.061,-.014),(-.191,.082,.079,-.009),(-.168,.073,.069,-.015),(-.117,.08,.071,-.012),(-.036,.073,.066,-.005),(.035,.071,.065,.006)],16,shape=crease)
        loft(boot,[(-.409,.072,.063,.008),(-.338,.062,.057,-.006),(-.309,.07,.063,-.009),(-.284,.063,.06,-.013),(-.24,.072,.065,-.011),(-.178,.079,.072,-.014),(-.172,.081,.074,-.014)],16,shape=crease)
        if detail:
            for y in range(6):
                t=-.335+y*.026
                for side in [-1,1]:
                    tube('665646' if h else '465056',[(.055,t,.028*side),(.068,t+.012,0),(.055,t+.023,-.028*side)],.0028,5)
        joint('foot'+k,'shin'+k,0,-.385,0)
        for c,rows in [(ink,[(-.08,.138,.065,.055),(-.076,.142,.07,.056),(-.055,.143,.071,.055),(-.05,.141,.07,.054)]),(boot,[(-.056,.14,.067,.054),(-.038,.143,.069,.054),(-.016,.14,.067,.053),(.007,.126,.063,.05),(.019,.089,.062,.017),(.051,.061,.056,0)])]:
            loft(c,rows,18,superellipse=.68)
        if detail:
            for j in range(9):box('171c20',-.067+j*.029,-.079,0,.018,.011,.109)
            tube('59493a',[(.143,-.042,z) for z in [-.06,.06]],.002)
        joint('arm'+k,'chest',-.006,.437,s*(.202 if h else .22))
        loft(cloth,[(-.303,.063,.065,0),(-.269,.067,.062,0),(-.24,.079,.077,-.004),(-.224,.069,.066,.003),(-.166,.077,.07,0),(-.071,.083,.074,0),(.017,.08,.072,0),(.038,.057,.052,0),(.045,.021,.024,0)],18,shape=crease)
        joint('elbow'+k,'arm'+k,0,-.271,0)
        loft(cloth,[(-.241,.06,.057,0),(-.232,.064,.062,0),(-.18,.061,.059,0),(-.135,.068,.062,.003),(-.079,.068,.063,0),(-.052,.074,.067,-.004),(-.031,.065,.06,0),(.002,.063,.061,0),(.032,.051,.047,0)],18,shape=crease)
        rod(shirt,(0,-.225,0),(0,-.264,0),.052,.047,14)
        if g or l:
            box(edge,-.007,-.193,.059*s,.088,.037,.012)
            stud('646772',(.018,-.194,.066*s),.008)
        oval(hand,.003,-.289,0,.042,.057,.025,12)
        for j in range(4):
            x=(j-1.5)*.018;length=.064-.007*abs(j-1)
            tube(hand,[(x,-.309,0),(x+.005,-.337,-.003*s),(x+.005,-.326-length*.73,-.012*s),(x,-.324-length,-.023*s)],[.011,.0105,.009,.007],7,1)
        tube(hand,[(.029,-.281,0),(.047,-.303,-.023*s),(.044,-.332,-.032*s)],[.019,.015,.01],7,1)
        if g and i:
            for y,r,c in [(-.263,.028,ink),(-.36,.033,ink),(-.385,.043,'495862'),(-.409,.045,ink),(-.421,.041,'dceffc')]:
                rod(c,(0,y+.012,-.033),(0,y-.012,-.033),r,None,16)
def fur_cards(roots,delta,width,palette):
    # Curved, pointed locks, collected into one mesh per colour.
    buckets={c:([],[]) for c in palette}
    for root,normal in roots:
        v,f=buckets[random.choice(palette)]
        p=Vector(root);N=Vector(normal).normalized()
        d=Vector(delta)*(random.uniform(.5,1.33))+N*random.uniform(.008,.028)
        w=d.cross(N).normalized()*width*random.uniform(.28,.76)
        d+=w*random.uniform(-.94,.94)
        b=len(v)
        v.extend([tuple(pt) for pt in (p-w,p+w,p+d*.46+w*.79+N*.01,p+d*.46-w*.79+N*.01,p+d+N*.008)])
        for face in [(b,b+1,b+2,b+3),(b+3,b+2,b+4)]:
            f.append(face)
    for c,(v,f) in buckets.items():
        if v:basic(c,v,f)

def pelage(stations,palette,n,drift,w):
    roots=[]
    for _ in range(n if detail else n//6):
        j=random.randrange(len(stations)-1)
        u=random.random()
        x,a,b,y=[p*(1-u)+q*u for p,q in zip(stations[j],stations[j+1])]
        t=random.uniform(0,2*pi)
        roots.append(((x,y+a*cos(t)*.97,b*sin(t)*.97),(0,cos(t),sin(t))))
    fur_cards(roots,drift,w,palette)

def beast(stag):
    model('stag' if stag else 'fox')
    dark='252a30';nose='14191f'
    fur='55595d' if stag else '626873'
    palette=['5f6469','4b525a','40464d','606266'] if stag else ['616976','777e87','343944','444c59','858b94']
    if stag:
        back=[(-1.17,.12,.14,1.59),(-1.08,.32,.28,1.57),(-.94,.428,.39,1.55),(-.73,.47,.405,1.54),(-.48,.425,.351,1.54),(-.13,.493,.413,1.51),(.34,.536,.432,1.53),(.69,.545,.408,1.56),(.95,.46,.354,1.65),(1.12,.246,.242,1.72)]
        neck=[(1.45,.35,.31,.833),(1.65,.48,.407,.795),(1.9,.435,.358,.796),(2.12,.34,.264,.901),(2.32,.25,.219,1.061),(2.54,.194,.19,1.178),(2.684,.169,.179,1.237)]
        tube('888784',[(-.93,1.83,0),(-1.18,1.74,0),(-1.211,1.48,0)],[.11,.105,.027],12,1)
    else:
        back=[(-.588,.064,.067,.562),(-.538,.16,.118,.575),(-.39,.219,.159,.57),(-.205,.163,.139,.598),(-.03,.186,.15,.604),(.181,.221,.17,.614),(.316,.219,.166,.621),(.421,.164,.141,.655),(.457,.093,.095,.67)]
        neck=[(.50,.081,.093,.341),(.565,.185,.156,.324),(.698,.204,.173,.325),(.782,.174,.151,.377),(.864,.121,.127,.416),(.918,.074,.081,.42)]
    loft(fur,back,22,0)
    loft('43494f' if stag else '454e5d',neck,22)
    pelage(back,palette,1300 if stag else 1650,(-.117,-.073,0) if stag else (-.089,-.052,0),.016 if stag else .012)
    roots=[]
    for q in range(660 if detail else 125):
        j=random.randrange(len(neck)-1);t=random.random()*2*pi;u=random.random()
        y,a,b,x=[p*u+r*(1-u) for p,r in zip(neck[j],neck[j+1])]
        roots.append(((x+a*cos(t)*.97,y,b*sin(t)*.97),(cos(t),.02,sin(t))))
    fur_cards(roots,(-.034,-.177 if stag else -.085,0),.019 if stag else .012,palette)
    for i in range(4):
        front=i<2;s=(-1)**i
        x=(.754 if front else -.784) if stag else (.298 if front else -.388)
        joint('leg'+str(i),'body',x,1.55 if stag else .6,(.23 if stag else .097)*s)
        if stag:
            thigh=[(-.77,.061,.061,0),(-.711,.083,.074,0),(-.64,.078,.079,.005),(-.513,.087,.088,-.043),(-.406,.124,.102,-.049),(-.26,.169,.15,-.052),(.019,.197,.18,.002),(.241,.14,.114,0)] if front else [(-.77,.075,.078,-.138),(-.679,.09,.079,-.115),(-.505,.114,.106,.028),(-.42,.172,.135,.117),(-.21,.248,.175,.046),(.022,.268,.18,-.032),(.24,.189,.154,-.063),(.348,.076,.092,-.075)]
        else:
            thigh=[(-.318,.039,.034,0),(-.284,.048,.041,0),(-.22,.05,.043,-.012),(-.16,.068,.054,-.025),(-.05,.079,.064,-.019),(.05,.085,.071,0),(.112,.042,.047,0)] if front else [(-.325,.031,.035,-.075),(-.262,.046,.041,-.048),(-.167,.076,.061,.058),(-.086,.118,.078,.046),(.012,.118,.079,0),(.13,.082,.056,-.026)]
        loft('46494a' if stag else '383d48',thigh,14)
        joint('paw'+str(i),'leg'+str(i),0,-.717 if stag else -.287,0)
        off=0 if front else (-.138 if stag else -.075)
        if stag:
            loft('434447',[(-.735,.047,.05,.049),(-.648,.069,.061,0),(-.594,.07,.065,-.011),(-.529,.047,.051,-.017),(-.281,.049,.052,-.016),(-.13,.062,.061,0),(-.059,.079,.069,0),(.07,.067,.059,0)],14,off=(off,0,0))
            for j in [-1,1]:loft(dark,[(-.833,.101,.035,.071),(-.809,.105,.041,.071),(-.755,.084,.036,.038),(-.711,.051,.033,.016)],12,off=(off,0,j*.037))
        else:
            loft(dark,[(-.274,.034,.037,.006),(-.221,.032,.029,-.012),(-.158,.025,.029,-.014),(-.05,.032,.031,0),(.031,.041,.035,.004)],12,off=(off,0,0))
            oval(dark,off+.018,-.262,0,.065,.049,.045)
            for j in range(4):oval(nose,off+.057,-.283,(j-1.5)*.022,.034,.028,.014,7)
    if not stag:
        joint('tail','body',-.48,.597,0)
        tail=[(-.827,.026,.021,-.394),(-.764,.082,.062,-.368),(-.63,.132,.104,-.301),(-.45,.148,.122,-.169),(-.237,.12,.098,-.068),(-.101,.108,.073,-.027),(.045,.067,.064,0)]
        loft('464e59',tail,18,0)
        pelage(tail[1:],palette,680,(-.102,-.055,0),.015)
        pelage(tail[:2],['b6babc','d2d4cf','929ba6'],270,(-.085,-.042,0),.012)
    joint('head','body',1.19 if stag else .43,2.605 if stag else .739,0)
    if stag:
        loft('565b61',[(-.19,.102,.13,.028),(-.115,.221,.207,.067),(.03,.275,.216,.04),(.186,.262,.214,.022),(.30,.199,.164,-.043),(.39,.166,.124,-.089),(.525,.127,.117,-.131),(.625,.103,.093,-.156),(.661,.057,.075,-.161)],24,0)
        oval('30333a',.616,-.121,0,.069,.069,.118,16)
        for s in [-1,1]:
            tube('676767',[(.03,.102,.143*s),(-.02,.177,.317*s),(-.091,.267,.455*s),(-.14,.328,.493*s)],[.052,.108,.083,.008],14,1)
            tube('35353b',[(.056,.143,.186*s),(.055,.187,.35*s),(-.064,.297,.467*s)],[.016,.068,.002],12,1)
            oval(nose,.273,.06,s*.164,.043,.028,.018,14)
            tube('424247',[(.348,.064,.134*s),(.279,.111,.172*s),(.212,.114,.199*s)],[.012,.025,.011],9,1)
            stud('d7ebee',(.285,.071,s*.181),.008)
            oval(nose,.659,-.11,.078*s,.016,.031,.025)
            tube(nose,[(.659,-.189,0),(.621,-.209,.073*s),(.538,-.207,.115*s),(.417,-.173,.131*s)],[.004,.007,.007,.001],6)
            # Each antler has a winding main beam, brows and a forked crown.
            pts=[(.067,.196,.095),(.034,.332,.206),(-.132,.446,.396),(-.415,.562,.621),(-.662,.787,.818),(-.745,.972,.87),(-.83,1.18,.902),(-.825,1.373,.792)]
            def side(p):return (p[0],p[1]*(1 if s==1 else .95),s*p[2])
            horn='6e6961'
            tube(horn,list(map(side,pts+[pts[-1]])),[.077,.087,.069,.054,.054,.045,.024,.006,.0015],13,1)
            for a,q,r in [(1,(.28,.419,.238),(.351,.649,.232)),(2,(.065,.662,.415),(.086,.93,.39)),(3,(-.203,.796,.658),(-.234,1.187,.58)),(4,(-.566,1.106,.733),(-.424,1.289,.684)),(5,(-.917,1.116,.976),(-1.087,1.193,.98)),(5,(-.782,1.22,1.001),(-.801,1.42,1.013))]:
                start=Vector(side(pts[a]))
                root=start+(start-Vector(side(q))).normalized()*.043
                tube(horn,[root,start,side(q),side(r),Vector(side(r))+(Vector(side(r))-Vector(side(q)))*.05],[.037,.052,.033,.004,.001],11,1)
            for j in range(27 if detail else 6):
                u=random.random()*2*pi
                stud('544e49',(.051+.072*cos(u),.312+random.random()*.048,s*(.192+.071*sin(u))),.023)
    else:
        skull=[(-.092,.072,.086,.038),(-.04,.147,.129,.048),(.055,.149,.148,.055),(.137,.133,.117,.036),(.186,.093,.095,.006),(.217,.069,.073,-.021),(.29,.05,.058,-.041),(.342,.034,.042,-.046)]
        loft('505864',skull,24,0)
        pelage(skull[:4],palette,315,(-.046,-.041,0),.008)
        oval('151a20',.338,-.027,0,.027,.026,.041,14)
        for s in [-1,1]:
            loft('262a31',[(.088,.069,.062,0),(.136,.076,.062,0),(.23,.041,.051,-.021),(.304,.016,.017,-.039),(.312,.004,.004,-.042)],14,off=(.003,0,s*.10),shape=lambda x,y,z,t,j:(x,y,z+s*y*.19))
            tube('7a7779',[(.068,.12,s*.126),(.043,.184,s*.135),(-.025,.28,s*.155)],[.027,.037,.004],9,1)
            tube('3b414c',[(.125,.069,.108*s),(.145,.08,.101*s),(.18,.074,.079*s),(.213,.017,.066*s)],[.007,.018,.014,.003],8,1)
            oval(nose,.155,.054,.091*s,.029,.018,.014,16)
            stud('a2d6f4',(.169,.055,.094*s),.010)
            oval(ink,.175,.055,.099*s,.004,.007,.004)
            stud('ffffff',(.178,.059,.101*s),.002)
            tube(nose,[(.337,-.057,.025*s),(.278,-.067,.054*s),(.172,-.057,.095*s)],.004)
            if detail:
                for j in range(8):
                    tube('79838f',[(.293,-.042+j*.004,.048*s),(.24,-.027,.119*s),(.19,-.051+j*.008,.17*s)],[.0014,.001,.0002],4)

def listener():
    model('listener')
    # Skin the entire tapered surface to a continuous chain at runtime.
    flesh='ced2d4'
    def radius(x):
        return .183*max(.002,(x+4.49)/3.75)**.86*(1-.16*exp(-((x+.28)/.57)**2))
    loft(flesh,[(x,radius(x),radius(x)*.83,0) for x in [-4.49+i*.102 for i in range(44)]]+[(-.042,.171,.143,.001),(.098,.151,.121,0),(.252,.114,.083,-.012),(.341,.063,.046,-.018),(.358,.033,.031,-.018)],22,0)
    for s in [-1,1]:
        oval('adbfc9',.118,.023,.113*s,.023,.024,.013,14)
        oval('cfdbdd',.121,.028,.121*s,.014,.014,.008,12)
        tube('a19897',[(.356,-.026,.006*s),(.336,-.038,.051*s),(.27,-.046,.08*s),(.203,-.044,.095*s)],[.002,.003,.002,.0005],6)
        if detail:
            tube('e0dad5',[(x,.012,radius(x)*.83*s) for x in [-4.1+i*.06 for i in range(64)]],.0028,5)
        tube('e6dccf',[(.314,-.03,.018*s),(.51,-.024,.053*s),(.683,-.041,.073*s),(.764,-.082,.085*s)],[.008,.005,.004,.001],7,1)
        for k in range(5):
            x=-.164-k*.045
            tube('837779',[(x,.016,.153*s),(x-.021,-.033,.156*s),(x+.006,-.071,.135*s)],[.003,.011,.002],8,1)
        # Low undulating membrane supported by fine rays.
        fin=[];f=[];count=95 if detail else 40
        for k in range(count):
            u=k/(count-1);x=-.233-u*4.21
            y=s*(radius(x)-.018)
            z=.017*sin(u*14*pi)
            edge=y+s*(.015+.096*sin(pi*u)**.8+.006*sin(u*107))
            fin.extend([(x,y,0),(x,edge,z),(x-.016,edge,z+.004),(x,y,.011)])
            if k:
                for j in range(4):
                    a=4*k+j;b=4*k+(j+1)%4
                    f.append((a-4,b-4,b,a))
            if detail and k%2==0:tube('c5ced3',[(x,y,.01),(x-.04,edge,z+.005)],[.004,.001],4)
        basic('99adb9',fin,f)
        tube('b7c5cd',[(-.267,-.076,s*.107),(-.394,-.106,s*.232),(-.517,-.125,s*.277)],[.026,.045,.002],9,1)
    for i in range(19):joint('link'+str(i),'body' if not i else 'link'+str(i-1),-.248 if i else 0,0,0)

def bevel(c,x,y,z,w,h,d,r=.025):
    import bmesh
    bm=bmesh.new()
    bmesh.ops.create_cube(bm,size=1)
    for p in bm.verts:p.co=Vector((p.co.x*w+x,p.co.y*h+y,p.co.z*d+z))
    bmesh.ops.bevel(bm,geom=list(bm.edges),offset=min(r,min(w,h,d)*.44),segments=3 if detail else 1,affect='EDGES')
    bm.verts.index_update()
    basic(c,[tuple(p.co) for p in bm.verts],[[p.index for p in poly.verts] for poly in bm.faces]);bm.free()

def vehicle(van):
    model('van' if van else 'truck')
    blue='586e7a' if not van else '7c8c92'
    rubber='17202a';rim='85969d';glass='233747';seam='324451'
    bevel(seam,0,.817,0,5.7,.23,1.91)
    bevel(blue,-1.334,1.804,0,3.382,1.83,2.19,.111)
    bevel('788690',-1.333,2.681,0,3.48,.134,2.25,.069)
    # Cab folds in at the waist, then slopes back to a wide curved brow.
    loft(blue,[(.801,1.134,1,1.577),(.934,1.167,1.114,1.57),(1.426,1.184,1.117,1.571),(1.593,1.156,1.119,1.574),(1.645,1.087,1.106,1.531)],28,superellipse=.26)
    loft(glass,[(1.59,1.036,1.055,1.527),(1.69,1.049,1.086,1.523),(2.338,.877,1.001,1.413),(2.473,.85,.991,1.394)],28,superellipse=.29)
    bevel(blue,1.381,2.453,0,1.922,.189,2.162,.094)
    bevel(blue,2.599,1.242,0,.905,.808,2.163,.152)
    bevel(rim,2.713,.846,0,.836,.168,2.289,.058)
    bevel(seam,3.041,1.224,0,.086,.486,1.346,.07)
    # Recessed chevron grille with three sweeping chrome strips.
    for j in range(3):
        y=1.076+j*.136
        tube(rim,[(3.087,y+.054,-.612),(3.12,y+.05,-.465),(3.128,y,0),(3.12,y+.05,.465),(3.087,y+.054,.612)],.022,8)
    for s in [-1,1]:
        bevel(seam,3.015,1.294,.862*s,.117,.332,.364,.075)
        bevel('dfedf1',3.078,1.32,.862*s,.055,.165,.303,.034)
        bevel('a4c3cf',3.078,1.181,.862*s,.031,.041,.216)
        for x,y in [(2.536,2.212),(.538,.493),(1.235,1.22)]:
            tube(blue,[(x,1.576,1.039*s),(y,2.463,.983*s)],.047 if x>1.5 else .036,9)
        tube(seam,[(2.225,1.742,1.069*s),(2.18,1.93,1.301*s),(2.114,2.04,1.304*s)],.022)
        bevel(seam,2.105,2.048,1.317*s,.114,.254,.144,.042)
        bevel(rim,2.047,2.048,1.317*s,.023,.203,.118)
        bevel(blue,1.288,1.312,1.097*s,1.379,.632,.062,.028)
        bevel(seam,.887,1.491,1.134*s,.235,.062,.026)
        bevel(rim,.886,1.49,1.158*s,.194,.032,.038)
        bevel(seam,1.092,.758,1.087*s,.828,.059,.361)
        for j in range(26 if detail else 12):
            x=-2.897+j*3.103/(25 if detail else 11)
            box('657a86',x,1.807,1.102*s,.037,1.471,.03)
        bevel(seam,-.328,1.736,1.131*s,.805,1.574,.052)
        bevel(blue,-.328,1.736,1.16*s,.754,1.521,.034)
        for x in [-1.93,-.339]:
            bevel(ink,x,2.034,1.179*s,.651,.485,.059,.024)
            bevel(glass,x,2.034,1.206*s,.573,.404,.035)
        bevel(rim,-.54,1.552,1.194*s,.139,.032,.033)
        for x in [-2.968,.285]:
            bevel(seam,x,1.778,1.108*s,.069,1.659,.06)
            if detail:
                for j in range(9):stud(rim,(x,1.05+j*.177,1.141*s),.012)
        bevel(blue,-3.03,1.83,.492*s,.075,1.487,.941)
        bevel(rim,-3.08,1.64,.16*s,.073,.073,.238)
        bevel('8b969e',-3.079,1.13,.917*s,.065,.143,.152)
        tube(rubber,[(2.584,1.677,s*.852),(2.496,1.799,s*.406),(2.529,1.783,s*.113)],.014)
        for x in [-1.938,2.088]:
            tube(blue,[(x+.65*cos(j*pi/22),.52+.65*sin(j*pi/22),s*1.147) for j in range(23)],.069,9)
            bevel(rubber,x-.651,.638,s*1.016,.055,.575,.36)
    if not van:
        rod(seam,(0,2.693,0),(0,3.026,0),.098)
        rod(seam,(0,3,-.25),(0,3,.28),.244,None,24)
        rod(rim,(0,3,.265),(0,3,.343),.256,None,24)
        rod('dbf4ff',(0,3,.34),(0,3,.362),.224,None,24)
        tube(ink,[(0,3,-.23),(-.21,2.98,-.32),(-.325,2.73,-.191)],.016)
    for j,x in enumerate([-1.938,2.088]):
        for k,s in enumerate([-1,1]):
            joint('wheel'+str(j*2+k),'body',x,.53,1.064*s)
            loft(rubber,[(-.18,.365,.365,0),(-.169,.465,.465,0),(-.125,.518,.518,0),(.125,.518,.518,0),(.169,.465,.465,0),(.18,.365,.365,0)],30,2)
            for a,b,r,c in [(.168,.184,.35,'232b34'),(.179,.194,.29,rim),(.192,.209,.249,seam),(.203,.226,.141,rim),(.217,.249,.088,seam)]:
                rod(c,(0,0,s*a),(0,0,s*b),r,None,24 if detail else 12)
            for i in range(8):
                u=i*pi/4;stud('b8c3c4',(.187*sin(u),.187*cos(u),.211*s),.023)
            if detail:
                for i in range(40):
                    u=i*pi/20
                    for q in [-1,1]:
                        tube('202834',[(.515*cos(u),.515*sin(u),0),(.515*cos(u+.052),.515*sin(u+.052),.121*q)],.022,5)
for detail in (False,True):
    random.seed(91)
    library={}
    for name in ('hero','guard','local'):human(name)
    for stag in (False,True):beast(stag)
    listener()
    for van in (False,True):vehicle(van)
    save('assets/'+('near' if detail else 'far')+'.gz')
