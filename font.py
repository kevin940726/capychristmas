# python font.py path/to/ChironGoRoundTC.ttf path/to/Jua-Regular.ttf  ->  vendor/capy.woff2 (weight 900) and vendor/capykr.woff2 (Korean): only the letters the game uses
import sys,re,os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools import subset
H=os.path.dirname(os.path.abspath(__file__));t=open(H+'/src/template.html',encoding='utf-8').read()+open(H+'/src/view.js',encoding='utf-8').read()
kr={ord(c) for c in t if 0xac00<=ord(c)<0xd7a4 or 0x3131<=ord(c)<0x318f};chars={ord(c) for c in t if ord(c)>126 and ord(c) not in kr and not 0x2500<=ord(c)<0x2600}|set(range(32,127))
o=subset.Options();o.flavor='woff2';o.layout_features=['kern','palt'];o.hinting=False
f=TTFont(sys.argv[1]);s=subset.Subsetter(o);s.populate(unicodes=chars);s.subset(f);f=instantiateVariableFont(f,{'wght':900});f.flavor='woff2';f.save(H+'/vendor/capy.woff2')
have=set(f.getBestCmap());print(len(chars),'letters,',os.path.getsize(H+'/vendor/capy.woff2')//1024,'KB, missing:',ascii(''.join(chr(c) for c in chars-have)))

k=TTFont(sys.argv[2]);s=subset.Subsetter(o);s.populate(unicodes=kr);s.subset(k);k.flavor='woff2';k.save(H+'/vendor/capykr.woff2')
print(len(kr),'Korean letters,',os.path.getsize(H+'/vendor/capykr.woff2')//1024,'KB, missing:',ascii(''.join(chr(c) for c in kr-set(k.getBestCmap()))))
