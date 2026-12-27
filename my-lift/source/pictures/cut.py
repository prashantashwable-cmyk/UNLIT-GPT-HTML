# cut.py : the drawings become the small pictures of the app. The house is cut into one strip for each floor, so the app can stack as many as the customer pulls.
import os; from PIL import Image, ImageEnhance; import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); O = HERE+'/out/'; A = HERE+'/../../img/'; os.makedirs(A, exist_ok=True); tot = 0
def lively(im, c=1.14, b=1.03):
    a = im.getchannel('A'); r = ImageEnhance.Brightness(ImageEnhance.Color(im.convert('RGB')).enhance(c)).enhance(b); r.putalpha(a); return r
def clean(im): a = np.asarray(im).copy(); m = a[..., 3]; a[..., 3] = np.where(m >= 247, 255, np.where(m <= 3, 0, m)); return Image.fromarray(a, 'RGBA')
def gild(im, k=.30):
    """the golden frame: brown shadows in the gold become gold again"""
    a = np.asarray(im.convert('RGBA')).astype(float)/255; r, g, b = a[..., 0], a[..., 1], a[..., 2]; mx = a[..., :3].max(-1); mn = a[..., :3].min(-1); d = mx-mn+1e-6; h = np.where(mx == r, ((g-b)/d) % 6, np.where(mx == g, (b-r)/d+2, (r-g)/d+4))*60; s = d/(mx+1e-6)
    w = np.clip(1-np.abs(h-40)/13, 0, 1)*np.clip((s-.38)/.25, 0, 1); a[..., :3] = np.clip(a[..., :3]+(np.array([1, .75, .22])-a[..., :3])*(w*k)[..., None], 0, 1); return Image.fromarray((a*255+.5).astype('uint8'), 'RGBA')
def save(im, name, q=80, aq=80):
    global tot; im = clean(im) if im.mode == 'RGBA' else im; im.save(A+name+'.webp', 'WEBP', quality=q, method=6, alpha_quality=aq); k = os.path.getsize(A+name+'.webp'); tot += k; print(name, im.size, k//1024, 'KB')
F, TOP, BOT, VW = 8, 8+1.16, -.20, 3.5
if os.path.exists(O+'house.png'):
    im = lively(Image.open(O+'house.png').convert('RGBA'), 1.16, 1.05); W, H = im.size; u = H/(TOP-BOT); px = lambda z: int(round((TOP-z)*u)); SW = 760; sc = SW/W
    for k in range(F): st = im.crop((0, px(k+1), W, px(k))); save(st.resize((SW, 217), Image.LANCZOS), 'h%d' % k, 80)
    save(im.crop((0, 0, W, px(F))).resize((SW, round(217*1.16)), Image.LANCZOS), 'hroof', 82); save(im.crop((0, px(0), W, H)).resize((SW, round(217*.20)), Image.LANCZOS), 'hfoot', 80)
if os.path.exists(O+'house_b.png'):          # the second pose, only the right side where the people stand
    im = lively(Image.open(O+'house_b.png').convert('RGBA'), 1.16, 1.05); W, H = im.size; u = H/(TOP-BOT); px = lambda z: int(round((TOP-z)*u)); SW = 760
    for k in range(F): save(im.crop((0, px(k+1), W, px(k))).resize((SW, 217), Image.LANCZOS).crop((264, 0, SW, 217)), 'h%db' % k, 80)
for n in (4, 6, 8):
    if os.path.exists(O+'cab%d.png' % n): save(gild(lively(Image.open(O+'cab%d.png' % n).convert('RGBA'), 1.12, 1.0)).resize((318, 390), Image.LANCZOS), 'cab%d' % n, 84)
if os.path.exists(O+'everest.png'): save(lively(Image.open(O+'everest.png').convert('RGBA'), 1.16, 1.05).resize((1200, 1200), Image.LANCZOS), 'everest', 82)
if os.path.exists(O+'flats.png'):
    im = ImageEnhance.Brightness(ImageEnhance.Color(Image.open(O+'flats.png').convert('RGB')).enhance(1.16)).enhance(1.05); W, H = im.size
    for i, n in enumerate(('dark', 'no', 'ask', 'y1', 'y2', 'y3', 'y4', 'y5')): x, y = i % 4, i//4; save(im.crop((x*W//4, y*H//2, (x+1)*W//4, (y+1)*H//2)).resize((300, 276), Image.LANCZOS), 'f_'+n, 78)
if os.path.exists(O+'hills.png'): save(lively(Image.open(O+'hills.png').convert('RGBA'), 1.18, 1.05).resize((1500, 500), Image.LANCZOS), 'hills', 78)
print('all', tot//1024, 'KB')
for n in ('aai', 'baba', 'aaji', 'ajoba', 'me'):
    if os.path.exists(O+'w_%s.png' % n): save(lively(Image.open(O+'w_%s.png' % n).convert('RGBA'), 1.12, 1.03).resize((150, 150), Image.LANCZOS), 'w_'+n, 80)
if os.path.exists(O+'tower.png'):            # the glass lift for the photo of a real building: base, one floor, the floor with the cabin, top
    im = lively(Image.open(O+'tower.png').convert('RGBA'), 1.10, 1.02); W, H = im.size; TT, TB = 4.62, -.30; u = H/(TT-TB); px = lambda z: int(round((TT-z)*u))
    for n, a, b in (('g_top', TT, 3), ('g_cab', 3, 2), ('g_mid', 2, 1), ('g_base', 1, TB)): save(im.crop((0, px(a), W, px(b))), n, 84, 90)
def sky(w, h, stops):
    ys = np.linspace(0, 1, h); out = np.zeros((h, w, 3)); ps = [q[0] for q in stops]
    for i in range(3): out[..., i] = np.interp(ys, ps, [int(q[1][1+2*i:3+2*i], 16) for q in stops])[:, None]
    return Image.fromarray(out.astype('uint8'), 'RGB')
if os.path.exists(O+'street.png'):
    im = lively(Image.open(O+'street.png').convert('RGBA'), 1.14, 1.04).resize((1000, 1250), Image.LANCZOS); bg = sky(1000, 1250, ((0, '#6FBDF2'), (.45, '#B7DFFA'), (.78, '#F6F1DF'), (1, '#F6F1DF'))); bg.paste(im, (0, 0), im); save(bg, 'street', 80)
if os.path.exists(O+'peak.png'): save(lively(Image.open(O+'peak.png').convert('RGBA'), 1.16, 1.05).resize((1200, 1200), Image.LANCZOS), 'peak', 82)
for n in ('aai', 'baba', 'aaji', 'ajoba', 'me'):
    for p in 'dw':
        if os.path.exists(O+'c_%s_%s.png' % (n, p)): save(lively(Image.open(O+'c_%s_%s.png' % (n, p)).convert('RGBA'), 1.12, 1.03).resize((300, 480), Image.LANCZOS), 'c_%s_%s' % (n, p), 82)
for n in ('elephant', 'kite', 'ladoo', 'chai', 'can', 'gas', 'bag', 'gudi', 'diya', 'modak'):
    if os.path.exists(O+'b_%s.png' % n): save(lively(Image.open(O+'b_%s.png' % n).convert('RGBA'), 1.14, 1.04).resize((240, 240) if n in ('chai', 'can', 'gas', 'bag') else (420, 420), Image.LANCZOS), 'b_'+n, 82)
if os.path.exists(O+'t_sun.png'):            # the solar page: one panel of many, the sun, two signs
    fit = lambda n, c=1.22, b=1.10: (lambda im: im.crop(im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()))(lively(Image.open(O+n+'.png').convert('RGBA'), c, b))
    im = fit('panel', 1.2, 1.12); save(im.resize((300, round(300*im.height/im.width)), Image.LANCZOS), 'b_panel', 84); save(fit('sun', 1.35, 1.16).resize((420, 420), Image.LANCZOS), 'b_sun', 82)
    for n in ('t_sun', 't_batt', 't_inv', 't_bat'): im = fit(n); im.thumbnail((232, 232), Image.LANCZOS); q = Image.new('RGBA', (240, 240), (0, 0, 0, 0)); q.paste(im, ((240-im.width)//2, (240-im.height)//2)); save(q, n, 84)
if os.path.exists(O+'d_wall.png'):           # the lift door of the invitation: wall, cabin, two door leaves, flowers. All sizes are parts of the whole picture (door.js knows the same numbers)
    q = lambda n, a, b, w: lively(Image.open(O+'d_%s.png' % n).convert('RGBA'), 1.10, 1.02).crop((round(a[0]*W), round(a[1]*H), round(b[0]*W), round(b[1]*H))).resize(w, Image.LANCZOS)
    W, H = Image.open(O+'d_wall.png').size; save(q('wall', (0, 0), (1, 1), (810, 1440)), 'd_wall', 78, 90); save(q('in', (.195, .175), (.805, .89), (494, 1030)).convert('RGB'), 'd_in', 76)
    save(q('doors', (.195, .175), (.5, .89), (247, 1030)), 'd_l', 80, 90); save(q('doors', (.5, .175), (.805, .89), (247, 1030)), 'd_r', 80, 90); save(q('toran', (0, 0), (1, .24), (810, 346)), 'd_toran', 82, 88)
if os.path.exists(O+'path.json'):
    import json; j = json.load(open(O+'path.json')); open(HERE+'/../../path.js', 'w').write('/* path.js: where the steps of the mountain stand in peak.webp (made by source/pictures/cut.py, do not change by hand) */\nexport const STEPS = '+json.dumps(j['steps']).replace(' ', '')+', TOP = '+json.dumps(j['top']).replace(' ', '')+', FOOT = '+json.dumps(j['foot']).replace(' ', '')+';\n')
