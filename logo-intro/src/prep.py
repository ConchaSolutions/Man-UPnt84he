# Enlarge the site's 270px mark: black rings -> clean alpha mask, blue disc measured.
from PIL import Image, ImageFilter
import numpy as np, json
im = Image.open('mark-original.png').convert('RGBA'); a = np.array(im).astype(float)
r,g,b,al = a[...,0],a[...,1],a[...,2],a[...,3]
blue = (al>128)&(b-r>60)
ys,xs = np.nonzero(blue); cx,cy = (xs.min()+xs.max()+1)/2,(ys.min()+ys.max()+1)/2
rad = (xs.max()-xs.min()+1+ys.max()-ys.min()+1)/4
yy,xx = np.mgrid[0:270,0:270]
black = np.clip((110-(r+g+b)/3)/80,0,1)*(al/255)
black[np.hypot(xx+.5-cx,yy+.5-cy)<rad+1]=0
m = Image.fromarray((black*255).astype('uint8')).resize((1620,1620),Image.BICUBIC).filter(ImageFilter.GaussianBlur(3.2))
m = np.clip((np.array(m).astype(float)-128)*3.5+128,0,255).astype('uint8')
col = np.median(a[(black>.9)][:,:3],axis=0)
out = np.zeros((1620,1620,4),'uint8'); out[...,:3]=col; out[...,3]=m
Image.fromarray(out).save('rings.png')
pick=lambda dx,dy:[int(v) for v in a[int(cy+dy*rad),int(cx+dx*rad),:3]]
json.dump({'cx':cx*6,'cy':cy*6,'r':rad*6,'c1':pick(-.5,-.5),'c2':pick(.5,.5),'ink':[int(v) for v in col]},open('mark.json','w'))
print(open('mark.json').read())
