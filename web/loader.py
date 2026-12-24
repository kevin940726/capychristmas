# the pictures on the loading screen, small, out of the game's own: python web/loader.py -> load_capy.webp, load_goose.webp, load_foot.webp
import json,base64,io,os
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__));A=json.loads(open(H+'/../src/assets.js',encoding='utf-8').read().strip()[10:-1])
for n,k,h in(('capy','capy4_a',300),('goose','goose',160),('foot','goose_f',34)):
    im=Image.open(io.BytesIO(base64.b64decode(A[k]['u'].split(',')[1]))).convert('RGBA');h=min(h,im.height);im=im.resize((round(im.width*h/im.height),h),Image.LANCZOS);im.save(f'{H}/load_{n}.webp',quality=82,method=6);print(n,im.size,os.path.getsize(f'{H}/load_{n}.webp'))
