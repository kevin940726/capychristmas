# the goose, cut by hand out of the hot spring picture: python art-src/goose/make.py -> goose.png, goose_h.png (honking), goose_w.png (a wing)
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
def cut(pts,size,soft=3):
    m=Image.new('L',size,0);ImageDraw.Draw(m).polygon(pts,fill=255);m=m.filter(ImageFilter.GaussianBlur(11)).point(lambda v:255 if v>127 else 0);return m.filter(ImageFilter.GaussianBlur(soft))
BEAK=[(97,440),(125,400),(165,355),(205,300),(232,284),(285,300),(318,350),(328,405),(300,435),(250,455),(200,464),(150,465),(112,458)]
BODY=[(97,440),(125,400),(165,355),(205,300),(224,283),(222,262),(235,215),(265,182),(310,162),(360,160),(415,174),(455,207),(483,250),(498,300),(503,350),(498,420),(488,500),(478,580),(474,650),(480,690),(540,690),(620,694),(700,704),(770,716),(815,694),(865,680),(905,687),(931,718),(943,770),(941,840),(926,910),(896,978),(856,1036),(806,1085),(755,1122),(700,1150),(630,1170),(550,1178),(470,1177),(390,1168),(310,1146),(250,1118),(204,1078),(174,1025),(160,960),(160,880),(175,810),(210,745),(250,690),(274,630),(289,560),(294,500),(289,458),(250,455),(200,464),(150,465),(112,458)]
warm=lambda im:Image.fromarray(np.clip(np.asarray(im,np.float32)*[1.05,1.03,.99],0,255).astype(np.uint8))
body=warm(wool(src))
g=body.convert('RGBA');g.putalpha(cut(BODY,body.size));g.save(H+'/goose.png')
# honk: the upper beak goes up, a lower one comes out from under it
bm=cut(BEAK,body.size,2);b=body.convert('RGBA');b.putalpha(bm)
HEAD=[(224,283),(222,262),(235,215),(265,182),(310,162),(360,160),(415,174),(455,207),(483,250),(498,300),(500,420),(300,470),(250,420),(228,350)]
h=g.copy();a=np.asarray(h).copy();a[...,3]=np.where(np.asarray(bm)>20,0,a[...,3]);h=Image.fromarray(a)
f=Image.new('RGBA',h.size,(233,226,216,255));f.putalpha(cut(HEAD,h.size));h=Image.alpha_composite(f,h)
low=Image.new('RGBA',h.size,(0,0,0,0));d=ImageDraw.Draw(low);d.polygon([(318,385),(180,470),(150,520),(300,452)],fill=(122,38,30,255));d.polygon([(322,418),(240,478),(150,528),(158,546),(215,540),(290,500),(330,452)],fill=(214,122,26,255));low=low.filter(ImageFilter.GaussianBlur(4))
h=Image.alpha_composite(h,low);h=Image.alpha_composite(h,b.rotate(-17,center=(322,370),resample=Image.BICUBIC));h.save(H+'/goose_h.png')
# a wing: wool from its own back, three long feathers. The shoulder is at the left
W=(760,430);t=body.crop((560,760,860,1010)).resize(W,Image.BICUBIC).filter(ImageFilter.GaussianBlur(16));t=wool(t,11).convert('RGB')
w=Image.new('RGBA',W,(0,0,0,0))
for i,(p,k)in enumerate([([(60,150),(160,60),(420,40),(690,70),(735,100),(690,135),(420,190),(120,240)],1.0),([(60,170),(200,110),(470,130),(640,185),(660,220),(610,240),(400,250),(120,260)],1.05),([(70,190),(200,170),(400,205),(520,265),(525,300),(470,310),(300,300),(120,270)],1.1)]):
    m=cut(p,W);e=Image.new('RGBA',W,(120,96,84,0));e.putalpha(Image.fromarray((np.asarray(m.filter(ImageFilter.GaussianBlur(9)))*.55).astype(np.uint8)))
    if i:e.putalpha(Image.fromarray(np.minimum(np.asarray(e.getchannel('A')),np.asarray(w.getchannel('A')))));w=Image.alpha_composite(w,e)
    q=Image.fromarray(np.clip(np.asarray(t,np.float32)*k,0,255).astype(np.uint8)).convert('RGBA');q.putalpha(m);w=Image.alpha_composite(w,q)
w.save(H+'/goose_w.png')
