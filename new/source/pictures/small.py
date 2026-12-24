# small.py [people things rooms house floors steps hall cabins] : the drawings become small pictures for the app
import sys, os
from PIL import Image, ImageEnhance
HERE=os.path.dirname(os.path.abspath(__file__)); B=HERE+'/out/'; A=HERE+'/../assets/img/'; what=sys.argv[1:] or ['people','things','rooms','house','steps']; tot=0
WHO='tech techf field fieldf sales salesf admin adminm qc qcf fin finm owner ownerf sup supf part partf cust custf kid'.split()
OBJ='bank bell bill bin box bricks bulb cal calc camera cap car card chart chat clip clock cloud coins eye flag folder gear gift helmet help home horn hourglass key ladder lang lift lock medal mic pen person phone pin plan power print puzzle rail scale scooter search shield siren spark star stop sun tape target tea team toolbox tower trophy truck wallet warn ok no id mail send video image book barrier f1 f2 f3 f4 f5 moon rain crown door qr tag party aid motor deal mobile call paper wrench palette map'.split()
def lively(im,c=1.12,b=1.02):
    a=im.getchannel('A'); r=ImageEnhance.Brightness(ImageEnhance.Color(im.convert('RGB')).enhance(c)).enhance(b); r.putalpha(a); return r
import numpy as np
GOLD='star trophy medal coins bell key lift spark tower crown safe scale lock id'.split()
def gild(im):
    # gold metal that mirrors a dark room looks brown: lift the dark golden parts, keep the bright edges
    a=np.asarray(im.convert('RGBA')).astype(float)/255; r,g,b=a[...,0],a[...,1],a[...,2]; mx=a[...,:3].max(-1); mn=a[...,:3].min(-1); d=mx-mn+1e-6; h=np.where(mx==r,((g-b)/d)%6,np.where(mx==g,(b-r)/d+2,(r-g)/d+4))*60; s=d/(mx+1e-6)
    w=np.clip(1-np.abs(h-41)/15,0,1)*np.clip((s-.45)/.3,0,1); nv=1-(1-mx)**1.0*.36; k=(nv/(mx+1e-6)); k=1+(k-1)*w; out=a.copy(); out[...,:3]=np.clip(a[...,:3]*k[...,None],0,1); o=out[...,:3]; m=o.mean(-1,keepdims=True); out[...,:3]=np.clip(o+(np.array([1,.80,.30])-o)*(w*.22)[...,None],0,1)
    return Image.fromarray((out*255+.5).astype('uint8'),'RGBA')
def calm(im,r=4):
    # rooms: the shade on the wall is a soft dark veil; smooth it so that it stays soft without costing much
    a=np.asarray(im).astype(float).copy(); al=a[...,3]; dark=a[...,:3].max(-1)<46; w=dark.astype(float); k=blur(w,r); v=blur(al*w,r)/np.maximum(k,1e-6); z=np.clip(1.6-np.abs(v-al)/9,0,1)*dark; a[...,3]=al+(v-al)*z; return Image.fromarray(np.clip(a+.5,0,255).astype('uint8'),'RGBA')
def blur(x,r):
    n=np.arange(-3*r,3*r+1); k=np.exp(-n*n/(2.*r*r)); k/=k.sum(); f=lambda m: np.apply_along_axis(lambda q: np.convolve(np.pad(q,3*r,mode='edge'),k,mode='valid'),1,m); return f(f(x).T).T
def clean(im):
    # nearly full and nearly empty points of the mask become full and empty: the noise in it costs more than the picture
    a=np.asarray(im).copy(); m=a[...,3]; a[...,3]=np.where(m>=247,255,np.where(m<=3,0,m)); return Image.fromarray(a,'RGBA')
def save(im,name,q=82,aq=85):
    global tot; im=clean(im) if im.mode=='RGBA' else im; im.save(A+name+'.webp','WEBP',quality=q,method=6,alpha_quality=aq); k=os.path.getsize(A+name+'.webp'); tot+=k; return k//1024
op=lambda p: Image.open(B+p).convert('RGBA')
def soft(im):
    # the shadow on the ground fades out before the picture ends, so no line is seen
    a=np.asarray(im.convert('RGBA')).astype(float); h,w=a.shape[:2]; x=np.arange(w)/(w-1); r=np.clip(np.minimum(x/.12,(1-x)/.26),0,1); r=r*r*(3-2*r); al=a[...,3]; shade=np.clip((215-al)/60,0,1); a[...,3]=al*(1-shade)+al*shade*r[None,:]
    return Image.fromarray(a.astype('uint8'),'RGBA')
if 'people' in what:
    s=[]
    for n in WHO:
        if os.path.exists(B+f'w_{n}.png'): s.append(save(soft(lively(op(f'w_{n}.png')).resize((336,624),Image.LANCZOS)),'p_'+n,82,70))
    print('people',s); F=132; W=Image.new('RGBA',(F*len(WHO),F))
    for i,n in enumerate(WHO):
        if os.path.exists(B+f'h_{n}.png'): W.paste(lively(op(f'h_{n}.png')).resize((F,F),Image.LANCZOS),(i*F,0))
    print('faces',W.size,save(W,'faces',80,70))
if 'things' in what:
    F=132; C=10; R=(len(OBJ)+C-1)//C; W=Image.new('RGBA',(F*C,F*R)); s=[]
    for i,n in enumerate(OBJ):
        p=B+f't/{n}.png'
        if not os.path.exists(p): print('missing',n); continue
        im=Image.open(p).convert('RGBA'); im=lively(gild(im) if n in GOLD else im,1.16 if n not in GOLD else 1.06,1.03); s.append(save(im,'t_'+n,82,70)); W.paste(im.resize((F-6,F-6),Image.LANCZOS),((i%C)*F+3,(i//C)*F+3))
    import json; json.dump(OBJ,open(HERE+'/../assets/things.json','w'))
    print('things',len(s),sum(s),'KB; sprite',W.size,save(W,'things',78,65))
if 'rooms' in what: print('rooms',[(n,save(calm(lively(op(f'r/{n}.png'),1.10,1.02).resize((1400,560),Image.LANCZOS)),'r_'+n,78,int(os.environ.get('AQ','85')))) for n in 'hq office sales fin store site shop lobby street'.split()])
if 'hall' in what: print('hall',save(ImageEnhance.Brightness(ImageEnhance.Color(Image.open(B+'hall.png').convert('RGB')).enhance(1.12)).enhance(1.04).resize((760,1645),Image.LANCZOS),'lobby',80))
if 'hall' in what: print('wide hall',save(ImageEnhance.Brightness(ImageEnhance.Color(Image.open(B+'hallw.png').convert('RGB')).enhance(1.12)).enhance(1.04),'lobbyw',80))
if 'house' in what:
    for n in ('lit','dark'):
        if os.path.exists(B+f'b/{n}.png'): print(n,save(lively(op(f'b/{n}.png'),1.10,1.03).resize((880,2200),Image.LANCZOS),n,78,65))
    print('cars',[save(lively(op(f'b/car{i}.png'),1.08,1.0).resize((330,405),Image.LANCZOS),f'car{i}',80,70) for i in range(1,12) if os.path.exists(B+f'b/car{i}.png')])
if 'floors' in what:
    # one small picture per floor with the person who works there: for the list of jobs
    L=lively(op('b/lit.png'),1.10,1.03); w,h=L.size; F=Image.new('RGBA',(7*200,240)); cx=[75,78,79,82,81,75,73]
    for n in range(1,8):
        top=(50-(n-3.965)/8.27*100+.5)/100*h; bot=top+.111*h; cw=(bot-top)*200/240; c=cx[n-1]/100*w; F.paste(L.crop((int(c-cw/2),int(top),int(c+cw/2),int(bot))).resize((200,240),Image.LANCZOS),((n-1)*200,0))
    print('floors',save(F,'floors',80))
if 'steps' in what: print('steps',[save(lively(op(f's/s{i}.png'),1.08,1.02).resize((500,658),Image.LANCZOS),f's{i}',78,70) for i in range(13) if os.path.exists(B+f's/s{i}.png')])
if 'cabins' in what:
    C=HERE+'/out/c_'
    for n in 'good better best'.split():
        if os.path.exists(C+n+'.png'):
            a=np.asarray(Image.open(C+n+'.png').convert('RGB')).astype(float)/255; a=np.clip(a,0,1)**1.22; im=Image.fromarray((a*255+.5).astype('uint8')); print(n,save(ImageEnhance.Color(im).enhance(1.06).resize((1000,804),Image.LANCZOS),'c_'+n,80))
print('KB',tot//1024)
