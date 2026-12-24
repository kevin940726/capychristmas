# the goose, cut by hand out of the hot spring picture: python art-src/goose/make.py -> goose.png, goose_h.png (honking), goose_f.png (a foot)
import os
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
H=os.path.dirname(os.path.abspath(__file__))
src=Image.open(H+'/../new/round14/bath.png').convert('RGB').crop((415,565,505,675)).resize((1080,1320),Image.LANCZOS).filter(ImageFilter.UnsharpMask(14,120,0))
rng=np.random.default_rng(3)
def wool(im,k=9): # the picture is small, so the fibres are put back: short soft streaks
    n=np.zeros((im.height,im.width),np.float32)
    for a in(20,75,130):
        q=Image.fromarray((rng.random((im.height//5+60,im.width//5+60))*255).astype(np.uint8)).resize((im.width+300,(im.height+300)//1),Image.BICUBIC).rotate(a).crop((150,150,150+im.width,150+im.height));n+=np.asarray(q,np.float32)/255-.5
    return Image.fromarray(np.clip(np.asarray(im,np.float32)+n[...,None]*k*2,0,255).astype(np.uint8))
def wooled(im):o=wool(im.convert('RGB')).convert('RGBA');o.putalpha(im.getchannel('A'));return o
def cut(pts,size,soft=3):
    m=Image.new('L',size,0);ImageDraw.Draw(m).polygon(pts,fill=255);m=m.filter(ImageFilter.GaussianBlur(11)).point(lambda v:255 if v>127 else 0);return m.filter(ImageFilter.GaussianBlur(soft))
BEAK=[(97,440),(125,400),(165,355),(205,300),(232,284),(285,300),(318,350),(328,405),(300,435),(250,455),(200,464),(150,465),(112,458)]
BODY=[(97,440),(125,400),(165,355),(205,300),(224,283),(222,262),(235,215),(265,182),(310,162),(360,160),(415,174),(455,207),(483,250),(498,300),(503,350),(498,420),(488,500),(478,580),(474,650),(480,690),(540,690),(620,694),(700,704),(770,716),(815,694),(865,680),(905,687),(931,718),(943,770),(941,840),(926,910),(896,978),(856,1036),(806,1085),(755,1122),(700,1150),(630,1170),(550,1178),(470,1177),(390,1168),(310,1146),(250,1118),(204,1078),(174,1025),(160,960),(160,880),(175,810),(210,745),(250,690),(274,630),(289,560),(294,500),(289,458),(250,455),(200,464),(150,465),(112,458)]
warm=lambda im:Image.fromarray(np.clip(np.asarray(im,np.float32)*[1.05,1.03,.99],0,255).astype(np.uint8))
body=warm(wool(src))
g=body.convert('RGBA');g.putalpha(cut(BODY,body.size));g.save(H+'/goose.png')
# honk: up goes the neck, the beak opens wide, and three strokes of felt fly off. The canvas is LEFT wider and UP higher than the ordinary one
LEFT,UP=230,150
bm=cut(BEAK,body.size,2);b=body.convert('RGBA');b.putalpha(bm)
HEAD=[(224,283),(222,262),(235,215),(265,182),(310,162),(360,160),(415,174),(455,207),(483,250),(498,300),(500,420),(300,470),(250,420),(228,350)]
h=g.copy();a=np.asarray(h).copy();a[...,3]=np.where(np.asarray(bm.filter(ImageFilter.MaxFilter(21)))>20,0,a[...,3]);h=Image.fromarray(a)
f=Image.new('RGBA',h.size,(233,226,216,255));f.putalpha(cut(HEAD,h.size));h=Image.alpha_composite(wooled(f),h)
def tall(im): # rows between the chin and the shoulders are pulled apart
    a=np.asarray(im).astype(np.float32);a[...,:3]*=a[...,3:]/255;y=np.arange(im.height+UP);y0,y1=470,700;t=np.clip((y-y0)/(y1+UP-y0),0,1);t=t+(.0 if UP==0 else .10*np.sin(2*np.pi*t)/(2*np.pi));sy=np.where(y<y0,y,np.where(y>y1+UP,y-UP,y0+t*(y1-y0)))
    i=np.clip(sy.astype(int),0,im.height-2);k=(sy-i)[:,None,None];o=a[i]*(1-k)+a[i+1]*k;o[...,:3]/=np.maximum(o[...,3:],1)/255;return Image.fromarray(np.clip(o,0,255).astype(np.uint8))
h=tall(h);C=(330,392);S=h.size;big=lambda im:(lambda o:(o.paste(im,(0,0)),o)[1])(Image.new('RGBA',S,(0,0,0,0)))
up=big(b).rotate(-24,center=C,resample=Image.BICUBIC)
n=body.filter(ImageFilter.GaussianBlur(26));n=wool(n,14).convert('RGBA');n.putalpha(bm);low=n.transpose(Image.FLIP_TOP_BOTTOM).crop((90,b.height-470,340,b.height-280)).resize((225,120),Image.LANCZOS);low=Image.merge('RGBA',[*[c.point(lambda v:int(v*.86)) for c in low.split()[:3]],low.getchannel('A')])
lo=Image.new('RGBA',S,(0,0,0,0));lo.paste(low,(112,372));lo=lo.rotate(33,center=C,resample=Image.BICUBIC)
q=Image.new('L',S,0);d=ImageDraw.Draw(q);d.polygon([(322,372),(312,410),(196,505),(160,372)],fill=255);q=q.filter(ImageFilter.GaussianBlur(4))
m=Image.new('RGBA',S,(112,34,30,255));m.putalpha(q);t=Image.new('RGBA',S,(0,0,0,0));ImageDraw.Draw(t).ellipse((205,404,312,452),fill=(206,96,92,255));t=t.rotate(14,center=C).filter(ImageFilter.GaussianBlur(3))
h=Image.alpha_composite(h,m);h=Image.alpha_composite(h,t);h=Image.alpha_composite(h,lo);h=Image.alpha_composite(h,up)
o=Image.new('RGBA',(S[0]+LEFT,S[1]),(0,0,0,0));o.paste(h,(LEFT,0));s=Image.new('RGBA',o.size,(38,50,84,0));q=Image.new('L',o.size,0);d=ImageDraw.Draw(q)
for A,r0,r1 in((150,330,440),(180,340,470),(210,330,440)): # strokes with round ends, around the open beak
    c,n=np.cos(np.radians(A)),np.sin(np.radians(A));P=[(C[0]+LEFT+r*c,C[1]+20+r*n) for r in(r0,r1)];d.line(P,fill=255,width=40)
    for x,y in P:d.ellipse((x-20,y-20,x+20,y+20),fill=255)
s.putalpha(q.filter(ImageFilter.GaussianBlur(3)));h=Image.alpha_composite(o,s);h.save(H+'/goose_h.png')
# a foot, out of the same wool as the beak: a short leg and three toes
F=(300,240);m=cut([(150,0),(196,0),(200,110),(238,150),(252,196),(226,214),(176,206),(130,222),(78,208),(28,214),(18,190),(70,150),(140,110)],F,3)
t=body.crop((190,330,290,410)).resize(F,Image.BICUBIC).filter(ImageFilter.GaussianBlur(10));t=wool(t,16).convert('RGBA');v=np.asarray(t).astype(np.float32).copy();v[...,:3]*=(1.12-.32*np.linspace(0,1,F[1]))[:,None,None];t=Image.fromarray(np.clip(v,0,255).astype(np.uint8));t.putalpha(m);t.save(H+'/goose_f.png')
