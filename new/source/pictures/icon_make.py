# the app icon: the 3D lift on warm gold light -> src/release/icons
import sys, math, os
sys.argv=['x','none']; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from small import gild, lively
from PIL import Image, ImageDraw, ImageFilter
B=os.path.dirname(os.path.abspath(__file__))+'/out/'; lift=lively(gild(Image.open(B+'icon_lift.png').convert('RGBA')),1.06,1.03).crop((130,30,770,870)); N=1024
def ground(n):
    g=Image.new('RGB',(n,n)); px=g.load(); a=(255,226,138); b=(240,162,20)
    for y in range(n):
        for x in range(n): d=min(1,math.hypot(x-n*.36,y-n*.26)/(n*.92)); px[x,y]=tuple(int(a[i]+(b[i]-a[i])*d**1.25) for i in range(3))
    return g
g=ground(256).resize((N,N),Image.BICUBIC).convert('RGBA')
def icon(scale,rnd):
    im=g.copy(); h=int(N*scale); w=int(h*lift.width/lift.height); l=lift.resize((w,h),Image.LANCZOS); x=(N-w)//2; y=(N-h)//2-int(N*.012)
    sh=Image.new('L',(N,N),0); sh.paste(l.getchannel('A').point(lambda v:int(v*.55)),(x+int(N*.03),y+int(N*.045))); sh=sh.filter(ImageFilter.GaussianBlur(N*.028)); im.paste(Image.new('RGBA',(N,N),(120,66,0,255)),(0,0),sh); im.paste(l,(x,y),l)
    if rnd: m=Image.new('L',(N*2,N*2),0); ImageDraw.Draw(m).rounded_rectangle((0,0,N*2-1,N*2-1),int(N*2*.225),fill=255); im.putalpha(m.resize((N,N),Image.LANCZOS))
    return im
D=os.path.dirname(os.path.abspath(__file__))+'/../src/release/icons/'; os.makedirs(D,exist_ok=True); a=icon(.76,True); m=icon(.58,False)
for s_ in (192,512): a.resize((s_,s_),Image.LANCZOS).save(D+f'icon-{s_}.png',optimize=True)
m.convert('RGB').resize((512,512),Image.LANCZOS).quantize(255,dither=Image.Dither.FLOYDSTEINBERG).save(D+'icon-mask-512.png',optimize=True)
W=Image.new('RGB',(1100,540),'#DDE5EE')
for i,f in enumerate(['icon-512.png','icon-mask-512.png']): t=Image.open(D+f).convert('RGBA'); W.paste(t,(14+i*536,14),t)
W.save(B+'icons.png'); print([(f,os.path.getsize(D+f)//1024) for f in os.listdir(D)])
