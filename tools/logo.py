from PIL import Image
import numpy as np
U='/mnt/user-data/uploads/'
k=np.asarray(Image.open(U+'7db68ed4-image.jpg').convert('RGB')).astype(np.float32)
m=k.max(2); a=np.clip((m-12)/26,0,1)
def save(rgb,a,box,out,w=None,sq=False):
    im=Image.fromarray(np.dstack([rgb.clip(0,255),a*255]).astype(np.uint8),'RGBA')
    ys,xs=np.where(a>box); im=im.crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1))
    if sq:
        s=max(im.size); q=Image.new('RGBA',(s,s)); q.paste(im,((s-im.width)//2,(s-im.height)//2)); im=q
    if w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im.save(out); return im
logo=save(k,a,.5,'assets/logo.png',512,True)
m=w.max(2); a=np.clip((m-6)/200,0,1)
logo.resize((256,256),Image.LANCZOS).save('build/icon.ico',sizes=[(s,s) for s in(16,24,32,48,64,128,256)])
logo.save('build/icon.png')
