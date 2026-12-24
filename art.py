# python art.py  ->  src/assets.js   cuts the felt puppets out of art-src/*.png (magenta key) and embeds them
import os,io,sys,base64,json
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__));out={}
def key(n):
    a=np.asarray(Image.open(f'{H}/art-src/{n}.png').convert('RGB')).astype(np.float32)/255
    m=np.minimum(a[...,0],a[...,2])-a[...,1]
    al=1-np.clip((m-.10)/.72,0,1)
    bg=np.array([1,0,1],np.float32);c=(a-(1-al[...,None])*bg)/np.maximum(al[...,None],.08);c=np.clip(c,0,1)
    lim=c[...,1]+.10;sp=(np.minimum(c[...,0],c[...,2])>lim)&(al<.98);
    for k in(0,2):c[...,k]=np.where(sp,np.minimum(c[...,k],lim),c[...,k])   # remove pink fringe from the fluff
    al[al<.06]=0;return c,al
def parts(al,n):
    lab,k=nd.label(al>.35);size=nd.sum(al>.35,lab,range(1,k+1));big=np.argsort(size)[::-1][:n]+1
    box=nd.find_objects(lab);big=sorted(big,key=lambda i:box[i-1][1].start)
    # every small splash belongs to the nearest puppet
    d=np.stack([nd.distance_transform_edt(lab[::4,::4]!=b) for b in big]);near=d.argmin(0).repeat(4,0).repeat(4,1)[:al.shape[0],:al.shape[1]]
    near=np.pad(near,((0,al.shape[0]-near.shape[0]),(0,al.shape[1]-near.shape[1])),'edge')
    r=[]
    for i,b in enumerate(big):
        m=al*((lab==b)|((near==i)&~np.isin(lab,[x for x in big if x!=b])))
        r.append(m)
    return r
def save(name,c,m,ppu,res,q=82,anc=None):   # ppu: source pixels per game unit, res: output pixels per game unit
    ys,xs=np.where(m>.06);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    body=np.where((m>.5).sum(1)>8)[0];bot=body.max()+1
    f=m[int(bot-(bot-y0)*.12):bot];ax=(f.sum(0)*np.arange(m.shape[1])).sum()/f.sum()
    top=body.min();t=m[top:top+int((bot-top)*.05)+2];hx=(t.sum(0)*np.arange(m.shape[1])).sum()/t.sum()
    if anc is not None:ax=anc(m,bot,top,ax)
    cc,mm=c[y0:y1,x0:x1],m[y0:y1,x0:x1];d,ix=nd.distance_transform_edt(mm<.6,return_indices=True);cc=np.where((d<26)[...,None],cc[ix[0],ix[1]],0);cc=np.where((mm>.6)[...,None],c[y0:y1,x0:x1],cc)
    im=np.dstack([cc,mm]);im=Image.fromarray((im*255).astype(np.uint8),'RGBA')
    w,h=(x1-x0)/ppu,(y1-y0)/ppu;sz=(max(2,round(w*res)),max(2,round(h*res)));A=im.getchannel('A').resize(sz,Image.LANCZOS);im=im.convert('RGB').resize(sz,Image.LANCZOS);im.putalpha(A)
    b=io.BytesIO();im.save(b,'WEBP',quality=q,method=6,exact=True)
    out[name]=dict(u='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode(),w=round(w,2),h=round(h,2),ox=round((ax-x0)/ppu,2),oy=round((bot-y0)/ppu,2),hx=round((hx-ax)/ppu,2),hy=round((bot-top)/ppu,2))
def height(m):
    b=np.where((m>.5).sum(1)>8)[0];return b.max()+1-b.min()
def body(m,bot,top): # centre of everything above the legs
    f=m[top:int(top+(bot-top)*.72)];return(f.sum(0)*np.arange(m.shape[1])).sum()/f.sum()
def family(files,names,units,res,by,steady=False,special={}):   # one scale per family, taken from puppet number `by` in the first file
    ppu=None;off={}
    for f,suf in files:
        c,al=key(f);ps=parts(al,len(names))
        if ppu is None:ppu=height(ps[by])/units
        for n,m in zip(names,ps):
            if not n:continue
            def anc(m,bot,top,ax,n=n):      # walk frames line up by the body, not by whichever paw is forward
                b=body(m,bot,top)
                if n not in off:off[n]=ax-b
                return b+off[n]
            save(n+suf,c,m,ppu,special.get(n+suf,res),anc=anc if steady else None)
    return out
def capy():   # nine views of the hero; the game mirrors seven of them, which makes sixteen directions
    S=['a','p','w1','w2','hit','bump'];g={s:key('capy_'+s) for s in S};P={s:parts(g[s][1],5) for s in S};ppu=height(P['a'][2])/64
    N=[0,2,4,14,12];tall={}
    def put(v,s,c,m,k):
        if s=='p':tall[v]=height(m)/k
        if s[0]=='w':k=height(m)/tall[v]                         # a step never changes the size of the animal
        def anc(m,bot,top,ax):                                         # and never moves its body sideways
            b=body(m,bot,top)
            if v not in off:off[v]=ax-b
            return b+off[v]
        save(f'capy{v}_{s}',c,m,k,7 if(v,s)==(4,'a') else 3.8,anc=anc)
    off={}
    for s in S:
        for v,m in zip(N,P[s]):put(v,s,g[s][0],m,ppu)
    k=None
    for s in S:
        if not os.path.exists(f'{H}/art-src/capy16_{s}.png'):continue
        c,al=key('capy16_'+s);ps=parts(al,4)
        if k is None:
            q=parts(key('capy16_p')[1],4);want=[(tall[a]+tall[b])/2 for a,b in[(0,2),(2,4),(0,14),(14,12)]];k=sum(height(m) for m in q)/sum(want)
        for v,m in zip([1,3,15,13],ps):put(v,s,c,m,k)
    # the high steps between the steps: w3 one front paw up, w4 the other one, or a hind foot where that reads better. sheet, place on it, mirrored
    L={}
    for v,s,f,n,i,flip in[(0,'w3','capy_w3c',5,0,0),(2,'w3','capy_w3c',5,1,0),(4,'w3','capy_w3c',5,2,0),(14,'w3','capy_w3',5,3,0),(12,'w3','capy_w3c',5,4,0),
        (0,'w4','capy_w4b',5,0,0),(2,'w4','capy_w4c',5,1,0),(4,'w4','capy_w4b',5,2,0),(14,'w4','capy_w4c',5,3,0),(12,'w4','capy_w3c',5,4,1),
        (1,'w3','capy16_w3',4,0,0),(3,'w3','capy16_w3',4,1,0),(15,'w3','capy16_w3',4,2,0),(13,'w3','capy16_w4',4,3,0),
        (1,'w4','capy16_w4c',4,0,0),(3,'w4','capy16_w4b',4,1,0),(15,'w4','capy16_w4c',4,2,0),(13,'w4','capy16_w4c',4,3,0)]:
        if f not in L:q=key('new/round10/'+f);L[f]=(q[0],parts(q[1],n))
        c,m=L[f][0],L[f][1][i]
        if flip:c,m=c[:,::-1],m[:,::-1]
        put(v,s,c,m,1)
    return out
def poses(n,units,res,sheet='_p',L='efg'):   # in-between pictures of a boss, on a sheet whose first cell is its ordinary pose
    c,al=key('new/round8/'+n+sheet);ps=parts(al,4);ppu=height(ps[0])/units
    for q,m in zip(L,ps[1:]):
        if q=='-':continue
        neck=(lambda m,bot,top,ax:(m[top:top+40].sum(0)*np.arange(m.shape[1])).sum()/m[top:top+40].sum()) if n=='giraffe' else None
        save(n+'_'+q,c,m,ppu,res,anc=neck)
    return out
def singles():
    c,al=key('props');ps=parts(al,6)
    for n,m,u,r in zip(['','','','','yuzu','ball'],ps,[96,78,38,30,17,24],[2.6,3,2.6,2.6,5,5]):
        if n:save(n,c,m,height(m)/u,r)
    return out
def props(n,names,hs):   # the four things standing about in one place
    c,al=key('new/places/'+n)
    if n=='props2_cake':   # the snapped candy cane is two pieces of one thing
        *a,b,d=parts(al,5);ps=a+[np.maximum(b,d)]
    else:ps=parts(al,4)
    for k,m,u in zip(names,ps,hs):
        if k[-1]!='-':save(k,c,m,height(m)/u,2.6)
    return out
def wide(n,units,res,q):
    c,al=key(n);sp=np.clip(np.minimum(c[...,0],c[...,2])-c[...,1],0,1);c[...,0]-=sp;c[...,2]-=sp;save(n.split('/')[-1],c,al,al.shape[1]/units,res,q);return out
def cut(n):   # the splash pictures for a perfect hit, all drawn 150 units tall
    c,al=key('cut/'+n);sp=np.clip(np.minimum(c[...,0],c[...,2])-c[...,1],0,1);c[...,0]-=sp;c[...,2]-=sp*.8;ys=np.where((al>.5).sum(1)>8)[0];save('cut_'+n,c,al,(ys.max()+1-ys.min())/150,3,80);return out
def icons(n,names):   # skill pictures, each fitted into 34 units
    c,al=key('icons/'+n)
    for k,m in zip(names,parts(al,len(names))):
        if k:ys,xs=np.where(m>.3);save('ic_'+k,c,m,max(np.ptp(ys),np.ptp(xs))/34,3.4,82)
    return out
def extras():   # the judge with a blank card, the paper crown, the odd one out among the chicks, and what the giraffe finds up there
    c,al=key('new/round2/extras')
    for n,m,u,r in zip(['','crown','oddchick','roofbit'],parts(al,4),[150,17,37,30],[3,6,3.4,3.4]):
        if n:save(n,c,m,height(m)/u,r,84)
    return out
def blame():   # what is left of the ordinary person
    c,al=key('new/round2/blame');save('elfy_d',c,al,height(al)/58,3)
    c,al=key('new/round10/towel');save('twin_o',c,al,height(al)/121,2.4);return out   # the last boss, beaten, offers its towel
def bath():   # the ending: three frames of one scene
    for k,f in(('bath','round14/bath'),('bathB','round14/bathB'),('bathC','round14/bathC'),('bathS','round14/bathS')):
        b=io.BytesIO();Image.open(f'{H}/art-src/new/{f}.png').convert('RGB').save(b,'WEBP',quality=86 if k=='bath' else 82,method=6);out[k]=dict(u='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode(),w=330,h=330,ox=0,oy=0)
    return out
def goose():   # the goose that sits on the head: all on one canvas, so the honk stays in place. ox oy: what it sits on, and the top of the leg
    for k,f,x,U,(ax,ay) in(('goose','goose',(60,130,980,1200),30,(560,1170)),('goose_h','goose_h',(60,130,1210,1350),30,(790,1320)),('goose_f','goose_f',(10,0,262,232),30,(172,10))):
        im=Image.open(f'{H}/art-src/goose/{f}.png').crop(x);w,h=im.width/U,im.height/U;a=np.asarray(im).astype(np.float32)/255;d,ix=nd.distance_transform_edt(a[...,3]<.6,return_indices=True)
        sz=(round(w*4.5),round(h*4.5));c=Image.fromarray((a[ix[0],ix[1],:3]*255).astype(np.uint8)).resize(sz,Image.LANCZOS);c.putalpha(im.getchannel('A').resize(sz,Image.LANCZOS))
        b=io.BytesIO();c.save(b,'WEBP',quality=88,method=6,exact=True);out[k]=dict(u='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode(),w=round(w,2),h=round(h,2),ox=round((ax-x[0])/U,2),oy=round((ay-x[1])/U,2))
    return out
def judges():   # felt ones, with blank cards, and a hat for whoever carries five yuzu
    c,al=key('new/round10/judges')
    for n,m,u,r in zip(['judge','judge2','hat'],parts(al,3),[150,150,19],[3,3,6]):save(n,c,m,height(m)/u,r,84)
    c,al=key('new/round3/judges2')
    for n,m in zip(['judge3','judge4','judge5'],parts(al,3)):save(n,c,m,height(m)/150,3,84)
    return out
def walk():   # two steps for everyone who walks: drawn over the standing picture, so size and place are measured against that
    H0=dict(kid=72,elfy=86.09,duck=66,uncle=75.57,croc=71.46,orb=61.34,faker=82,curver=81.36,snowman=86.36,fox=75.15,bill=101)
    for f,ns in(('A',['kid','elfy','duck','uncle']),('B',['croc','orb','faker','curver']),('C',['snowman','fox','bill'])):
        off=[]
        for q in('ref_'+f,*[f+i for i in('34' if f=='C' else '1234')]): # 3: the arm just after a throw. 4: what it does while it waits
            c,al=key('new/walk/'+q)
            for i,(n,m) in enumerate(zip(ns,parts(al,len(ns)))):
                def anc(m,bot,top,ax,i=i,q=q):
                    b=body(m,bot,top)
                    if q[0]=='r':off.append(ax-b)
                    return b+off[i]*(m.shape[1]/2688)
                if q[0]=='r':
                    ys=np.where((m>.5).sum(1)>8)[0];bot,top=ys.max()+1,ys.min();t=m[int(bot-(bot-top)*.12):bot];anc(m,bot,top,(t.sum(0)*np.arange(m.shape[1])).sum()/t.sum())
                else:save(n+'_w'+q[-1],c,m,height(m)/H0[n],2.8,anc=anc)
    return out
def gags():   # somebody who lives in each of the four places
    c,al=key('new/round3/gags')
    for i,(m,u) in enumerate(zip(parts(al,4),[50,48,42,50])):save('gag%d'%i,c,m,height(m)/u,3,84)
    c,al=key('new/round3/corner')   # left lying by the edge of the picture, one thing a place
    for i,(m,u) in enumerate(zip(parts(al,4),[52,46,44,48])):save('corner%d'%i,c,m,height(m)/u,3,84)
    return out
def paper():   # the felt ribbon and the gift tag a perfect hit is written on
    c,al=key('new/round8/strip');ys=np.where((al>.5).mean(1)>.5)[0];y0,y1=ys.min()-6,ys.max()+7;al=al.copy();al[:y0]=0;al[y1:]=0;save('strip',c,al,al.shape[1]/440,2.2,80)
    c,al=key('new/round8/tag');save('tag',c,al,height(al)/70,3,84);return out
def wool():   # the sewn title and the felt snowball
    c,al=key('new/round3/title');xs=np.where(al.max(0)>.5)[0];save('logo',c,al,np.ptp(xs)/340,3,86)
    c,al=key('new/round3/ball');save('ball',c,al,height(al)/24,6,88);return out
def snow():
    b=io.BytesIO();Image.open(f'{H}/art-src/snow.png').convert('RGB').resize((1280,1280),Image.LANCZOS).save(b,'WEBP',quality=74,method=6);out['snow']=dict(u='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode(),w=8,h=8);return out
BOSS=[(n,s,u,q) for n,s,u,q in[('tree','abcd',148,2.4),('giraffe','abcl',190,2.4),('chick','abc',39,3),('twin','abcd',132,2.4)] if os.path.exists(f'{H}/art-src/new/bosses/boss_{n}.png')]
if __name__=='__main__':
    only=[a for a in sys.argv[1:] if a!='-v']   # python art.py boss_tree : redo just the jobs whose file names contain this, keep the rest
    class Pick:
        def __init__(s,ex):s.ex=ex
        def submit(s,f,*a):
            return s.ex.submit(f,*a) if not only or any(o in f.__name__+repr(a) for o in only) else None
    with ProcessPoolExecutor(5) as pool:
        ex=Pick(pool);jobs=[ex.submit(capy),
          ex.submit(family,[('new/regular/reg_a','_a'),('new/regular/reg_b','_b'),('new/regular/reg_c','_c')],['kid','elfy','','uncle','snowman'],72,2.8,0),
          ex.submit(family,[('new/regular/reg2_a','_a'),('new/regular/reg2_b','_b'),('new/regular/reg2_c','_c')],['duck','croc','orb','fox',''],66,2.8,0),
          ex.submit(family,[('new/bosses/trick_a','_a'),('new/bosses/trick_b','_b'),('new/bosses/trick_c','_c')],['faker','curver'],82,2.8,0),
          *[ex.submit(family,[('new/bosses/boss_'+n,'')],[n+'_'+c for c in s],u,q,0) for n,s,u,q in BOSS],
          *[ex.submit(props,'props_'+n,[n+'_tall',n+'_light',n+'_low',n+'_rock'],hs) for n,hs in[('inn',[104,80,36,32]),('market',[100,88,34,36]),('cabin',[108,86,30,34]),('station',[96,92,42,36]),('spa',[92,84,30,34])]],ex.submit(props,'props_roof',['-','roof_light','roof_low','roof_rock'],[92,88,44,32]),ex.submit(props,'props_tree',['tree_tall','-','-','-'],[74,92,36,38]),
          *[ex.submit(props,'props2_'+n,[n+'_tall2',n+'_light2',n+'_odd1',n+'_odd2'],hs) for n,hs in[('inn',[98,80,62,32]),('spa',[90,84,52,34])]],ex.submit(props,'props2_roof',['-','roof_light2','-','-'],[86,88,64,24]),ex.submit(props,'props2_tree',['-','-','tree_odd1','-'],[64,84,58,42]),
          *[ex.submit(poses,n,u,2.4) for n,u in[('tree',148),('giraffe',190),('twin',132),('spec',132)]],*[ex.submit(poses,n,u,2.4,'_q',l) for n,u,l in[('tree',148,'hij'),('twin',132,'hij'),('spec',132,'-ij')]],ex.submit(paper),
          *[ex.submit(wide,'new/places/bg_'+n,600,2.1,76) for n in['inn','market','cabin','square','station']],ex.submit(wide,'new/places/bg_spa',478,2.6,78),
          ex.submit(family,[('new/round2/bill','')],['bill_a','bill_b','bill_c'],101,2.8,0),ex.submit(family,[('new/round10/late','')],['thirty_a','thirty_b','thirty_c','thirty_w1','thirty_w2'],46,4,0),ex.submit(extras),ex.submit(blame),ex.submit(bath),ex.submit(goose),ex.submit(singles),ex.submit(wool),ex.submit(judges),ex.submit(gags),ex.submit(walk),ex.submit(family,[('new/round3/specs','')],['spec_a','spec_b','spec_c','spec_d'],132,2.4,0),ex.submit(snow),*[ex.submit(cut,n) for n in['kick','bat','rump','bicycle','nap','mug','wrap']],
          ex.submit(icons,'icon_big',['big']),ex.submit(icons,'icons_1',['','split','frost','dash','red','spud','eyes']),ex.submit(icons,'icons_2',['yuzu','zip','graze','hop','','','just']),ex.submit(icons,'icons_3',['still','bowl'])]
        al=json.loads(open(f'{H}/src/assets.js',encoding='utf-8').read()[10:-2]) if only else {}
        for j in jobs:
            if j:al.update(j.result())
        al.pop('goose_w',None)
    for k in al:
        if k[:8]=='giraffe_' and k!='giraffe_l':al[k]['oy']=al['giraffe_a']['oy']   # it hangs from the top, whatever it has in its mouth
    open(f'{H}/src/assets.js','w',encoding='utf-8').write('const ART='+json.dumps(al,default=float)+';\n')
    if '-v' in sys.argv:
        for k,v in al.items():print(k,{a:float(b) for a,b in v.items() if a!='u'},len(v['u'])//1024,'KB')
    print(len(al),'pictures,',sum(len(v['u']) for v in al.values())//1024,'KB')
