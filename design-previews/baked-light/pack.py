# Packs the result of bake.py: the walls into src/img/light.webp and the probes into src/graphics/light-probes.js.
import numpy as np,base64,os,re
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__))+'/';SRC=HERE+'../../src/'
f=np.load(HERE+'faces.npy');n,h,w,_=f.shape;A=np.zeros((h*2,w*3,3),np.float32)
for k in range(5):A[(k//3)*h:(k//3+1)*h,(k%3)*w:(k%3+1)*w]=f[k]
byte=lambda v:(np.sqrt(np.clip(v/6,0,1))*255+.5).astype('uint8')
Image.fromarray(byte(A)).save(SRC+'img/light.webp',quality=95,method=6)
t=base64.b64encode(byte(np.load(HERE+'probes.npy')).tobytes()).decode()
s=open(SRC+'graphics/light-probes.js',encoding='utf8',newline='').read();s,k=re.subn(r"const PROBES='[^']*'","const PROBES='"+t+"'",s);assert k==1
open(SRC+'graphics/light-probes.js','w',encoding='utf8',newline='').write(s)
