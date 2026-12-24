# the picture chat apps show under the link: python web/og.py [1-4]  ->  web/og.jpg. Each one is a whole picture, only cropped to 1200x630
import os,sys
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__));im=Image.open(f'{H}/../art-src/og/{sys.argv[1] if len(sys.argv)>1 else 3}.png').convert('RGB')
w,h=im.size;t=round(w*630/1200);y=(h-t)//2;im.crop((0,y,w,y+t)).resize((1200,630),Image.LANCZOS).save(f'{H}/og.jpg',quality=88,optimize=True,progressive=True)
