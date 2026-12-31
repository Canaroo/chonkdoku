"""Draws every picture in the game as yarn and felt.  python3 tools/art/build.py [name ...]   (about a minute; needs opencv-python-headless, svgelements, pillow)"""
import sys,json,subprocess,hashlib,glob,os
from concurrent.futures import ProcessPoolExecutor
import yarn as Y
from yarn import *
HERE=os.path.dirname(os.path.abspath(__file__)); OUTD=HERE+'/../../site/art/'
V=json.loads(subprocess.run(['node',HERE+'/vectors.js'],capture_output=True,text=True,check=True).stdout)
CAT={c['id']:c for c in reversed(V['cats'])}
INK='#3a2434'; CREAM='#fff3dc'; BODY='M50 17C61 16 68 19 73 24C79 31 80 39 81 46C93 54 98 68 95 80C92 93 74 97 50 97C26 97 8 93 5 80C2 68 7 54 19 46C20 39 21 31 27 24C32 19 39 16 50 17Z'
HEART='M16 28C2 19 2 6 10 5C14 5 16 9 16 9C16 9 18 5 22 5C30 6 30 19 16 28Z'; STAR='M16 3L20 12L29.500 12.800L22.300 19L24.500 28.500L16 23.500L7.500 28.500L9.700 19L2.500 12.800L12 12Z'
F=lambda C,p:mfill(C,p if isinstance(p,list) else [p])
def save(im,name,q=82): im.save(OUTD+name+'.webp',quality=q,method=6,alpha_quality=90)

# ---------- cats: a body in two sizes, and the eyes on their own so they can blink ----------
def eyes(C,c,ox,oy,mode):
    P=lambda d,w,col,sh=.3:[rope(C,p,w,col,sh) for p in poly(d,ox,oy)]; dark=c['id'] in('bean','wobbles','maestro','peek') ; dark=dark or c.get('light'); ink='#fff0c4' if dark else INK; e=mode or c['eye']
    for x,d in((37,1),(63,-1)):
        E=lambda r,col,hl=1,dx=0,dy=0: bead(C,ox+x+dx,oy+40+dy,r,col,hl)
        if e=='closed' or e=='wink' and x==63: P(f'M{x-6} 39.500Q{x} 45.500 {x+6} 39.500' if e=='closed' else f'M{x-6} 41.500Q{x} 35 {x+6} 41.500',2.9,ink)
        elif e=='sleepy': P(f'M{x-6.5} 41Q{x} 34.500 {x+6.5} 41',2.8,ink if c.get('light') else INK); P(f'M{x-3.5} 43.500Q{x} 46 {x+3.5} 43.500',1.6,ink if c.get('light') else INK)
        elif e=='happy': P(f'M{x-6.5} 42Q{x} 33 {x+6.5} 42',2.9,ink if c.get('light') else INK)
        elif e=='square': piece(C,F(C,rr(ox+x-6,oy+34,12,12,2)),'#24323c','felt',R=2,drop=.3,sh=.25,fuzz=.2); piece(C,F(C,rr(ox+x-3.6,oy+36,4,4,.6)),'#ffffff','felt',R=1,drop=0,sh=.1,fuzz=0)
        elif e=='shades':
            if x==37: rope(C,pt([[ox+24,oy+36],[ox+76,oy+36]]),2.6,'#2b2a3c')
            piece(C,F(C,poly(f'M{x-11} 35H{x+11}V40Q{x+9} 49 {x} 49T{x-11} 40Z',ox,oy)),'#2b2a3c','felt',R=3,drop=.6,sh=.35,fuzz=.2); rope(C,pt([[ox+x-6,oy+39],[ox+x-3,oy+43]]),1.7,'#a9c4ee',.2)
        elif e=='grump': E(5.6,'#ffe39a',0,0,1); E(3.3,'#241722',1,0,1.4); P(f'M{x-d*7} 32.500L{x+d*7} 37',3.4,'#4a2a22')
        elif e=='blue': E(6.6,'#3f8fd0',0); E(4,'#241722')
        elif e=='star': E(6.8,'#241722',0); piece(C,F(C,poly(STAR,ox+x-5.4,oy+34.3,.34)),'#ffe27a','felt',R=1.5,drop=.3,sh=.2,fuzz=.2)
        elif dark:
            r=6.7 if c.get('light') and e in('big','lash') else 6.1; E(r,'#ffe9a6',0); E(r-2.3,'#241722')
            if e=='lash' and c.get('light'): P(f'M{x-d*6.5} 37L{x-d*11} 34',1.7,ink); P(f'M{x-d*7} 40L{x-d*11.5} 39',1.5,ink)
        else:
            E(6.7 if e in('big','lash') else 5.4,'#241722')
            if e=='lash': P(f'M{x-d*6.5} 37L{x-d*11} 34',1.7,INK); P(f'M{x-d*7} 40L{x-d*11.5} 39',1.5,INK)
            if e=='mono' and x==63: rope(C,ell(ox+63,oy+40,9.4,9.4),2.3,'#d29a2c'); P('M71 46L78 57',1.5,'#d29a2c')
def body(C,c,ox,oy,st):
    P=lambda d:F(C,poly(d,ox,oy)); E=lambda cx,cy,a,b:F(C,ell(ox+cx,oy+cy,a,b)); org=((ox+50)*Y.K,(oy+57)*Y.K); f,dk,b,p=c['fur'],c['dark'],c['belly'],c['pat']
    R=lambda d,w,col,sh=.3:[rope(C,q,w,col,sh) for q in poly(d,ox,oy)]; ear=dk if p=='points' else f; paw=dk if p=='points' else b
    piece(C,mline(C,poly('M86 88C101 90 107 74 97 67',ox,oy),11),dk,'crochet',R=6,st=st*.85)
    for d,i in(('M24 36C20 20 21 10 25 6C33 8 42 14 46 21Z','M29 25C27 18 27 14 28 12C32 14 36 17 38 21Z'),('M76 36C80 20 79 10 75 6C67 8 58 14 54 21Z','M71 25C73 18 73 14 72 12C68 14 64 17 62 21Z')):
        piece(C,P(d),ear,'crochet',R=6,st=st*.85); piece(C,P(i),'#ff98a6','felt',R=2,sh=.25,drop=.6,fuzz=.5)
    B=P(BODY); piece(C,B,f,'crochet',R=40,st=st,org=org,sh=.5,drop=2.4,round_=48); cl=lambda m:np.minimum(m,B); q=dict(R=5,st=st*.9,sh=.25,drop=.7,fuzz=.6)
    if p=='patches': piece(C,cl(P('M52 15C61 14 70 19 75 24C80 30 82 38 82 47C70 47 57 36 52 15Z')),dk,'crochet',**q); piece(C,cl(P('M3 74C6 62 13 54 20 52C31 60 27 78 8 87C4 82 3 78 3 74Z')),'#5a4a55','crochet',**q)
    if p=='points': piece(C,E(50,45,19,13.5),mix(f,dk,.62),'crochet',**q)
    if p=='tux': piece(C,P('M50 42C60 53 75 62 75 78C75 91 62 94 50 94C38 94 25 91 25 78C25 62 40 53 50 42Z'),b,'crochet',R=16,st=st*.92,sh=.25,drop=.9,fuzz=.7,org=org,round_=60); piece(C,E(50,48,12.5,8.5),b,'crochet',R=6,st=st*.75,sh=0,fuzz=.5)
    else: piece(C,E(50,77,28,17.5),b,'crochet',R=16,st=st*.92,sh=.25,drop=.9,fuzz=.7,org=org,round_=60)
    if p=='stripes':
        for d in('M50 19V29','M41 20.500L42.500 28','M59 20.500L57.500 28','M8 64L19 67','M6 75L17 76.500','M92 64L81 67','M94 75L83 76.500'): R(d,4.6,dk)
    if p=='spots':
        for a,e,r in((36,26,3.8),(62,24,4.4),(15,65,5),(87,69,4.6),(14,80,3.6)): piece(C,cl(E(a,e,r,r)),dk,'felt',R=1.6,sh=.25,drop=.5,fuzz=.7)
    if p=='craters':
        for a,e,r in((35,25,4),(64,24,5.2),(14,68,6),(87,66,4.6),(62,84,5.4),(40,74,4)): piece(C,cl(E(a,e,r,r)),dk,'crochet',R=2.4,st=st*.7,sh=.22,drop=.5,fuzz=.5)
    if p=='swirl': R('M12 62C20 60 22 70 15 72M88 62C80 60 78 70 85 72M44 21C48 27 54 27 58 21',3.9,dk)
    if p=='fluff': R('M26 56C32 63 38 57 41 63C46 68 54 68 59 63C62 57 68 63 74 56',3.2,dk)
    for a in(33,67): piece(C,E(a,95,10,5.6),paw,'crochet',R=5,st=st*.8,sh=.45,drop=1.2,fuzz=.8)
    for a in(25.5,74.5): piece(C,E(a,49,5,3.4),'#ff9aa8','felt',R=1.6,sh=.18,drop=.4,fuzz=.5)
    if c['id'] in('truffle','bean','meatball','peek') : mi='#fff1dc'
    else: mi=INK
    piece(C,P('M46.500 45.500Q50 44 53.500 45.500Q53 49 50 50.500Q47 49 46.500 45.500Z'),'#e8697c','felt',R=1.8,sh=.3,drop=.5,fuzz=.3)
    if c['id']=='meatball': R('M44 55Q50 50.500 56 55',1.9,mi)
    elif c['id']=='baron': pass
    else: R('M50 50.500V52.500Q46.500 57 42.500 53',1.7,mi); R('M50 52.500Q53.500 57 57.500 53',1.7,mi)
def acc(C,c,ox,oy,st):
    a=c.get('acc')
    if a=='glasses':
        for x in(37,63): rope(C,ell(ox+x,oy+40,9.2,9.2),2.2,'#2e5a7e')
        [rope(C,q,2.2,'#2e5a7e') for q in poly('M46 38.500Q50 36 54 38.500',ox,oy)]
    elif a: yarnify(C,V['acc'][a],ox,oy,1,st=st*.72,kinds={'beanie':('rib',),'scarf':('rib','rib'),'chef':('felt',),'captain':('felt','felt'),'crown':('knit',),'bandana':('felt',),'beret':('felt',),'nightcap':('rib',),'tophat':('felt','felt'),'bowl':('garter',),'petals':('felt',),'party':('knit',)}.get(a,('knit','felt')))
def cat(c,big):
    k,st=(3.6,5.2) if big else (2,6.4)
    save(sprite(118,110,k,lambda C:(body(C,c,6,8,st),acc(C,c,6,8,st))),f"cat-{c['id']}{'' if big else '-s'}",78 if big else 82)
def eye(c,mode=None,name=None): save(sprite(62,34,3.6,lambda C:eyes(C,c,-19,-25,mode)),'eye-'+(name or c['id']),82)

# ---------- the player's own cat: white layers, coloured and stacked by the game (site/closet.js) ----------
PK,PS=3.2,5.2; WH='#dcdcdc'
def petlayer(name,draw,q=74): save(sprite(118,110,PK,draw),'pet-'+name,q)
def petparts():
    ox,oy=6,8; P=lambda C,d:F(C,poly(d,ox,oy)); E=lambda C,cx,cy,a,b:F(C,ell(ox+cx,oy+cy,a,b)); org=lambda:((ox+50)*Y.K,(oy+57)*Y.K); st=PS
    EARS=(('M24 36C20 20 21 10 25 6C33 8 42 14 46 21Z','M29 25C27 18 27 14 28 12C32 14 36 17 38 21Z'),('M76 36C80 20 79 10 75 6C67 8 58 14 54 21Z','M71 25C73 18 73 14 72 12C68 14 64 17 62 21Z'))
    R=lambda C,d,w,sh=.3:[rope(C,q,w,WH,sh) for q in poly(d,ox,oy)]; q=dict(R=5,st=st*.9,sh=.25,drop=.7,fuzz=.6)
    def tail(C): piece(C,mline(C,poly('M86 88C101 90 107 74 97 67',ox,oy),11),WH,'crochet',R=6,st=st*.85)
    def fur(C):
        for d,_ in EARS: piece(C,P(C,d),WH,'crochet',R=6,st=st*.85)
        piece(C,P(C,BODY),WH,'crochet',R=40,st=st,org=org(),sh=.5,drop=2.4,round_=48)
    def face(ink):
        def f(C):
            B=P(C,BODY)
            for _,i in EARS: piece(C,cv2.subtract(P(C,i),B),'#ff98a6','felt',R=2,sh=0,drop=0,fuzz=.4)
            for a in(25.5,74.5): piece(C,E(C,a,49,5,3.4),'#ff9aa8','felt',R=1.6,sh=.18,drop=.4,fuzz=.5)
            piece(C,P(C,'M46.500 45.500Q50 44 53.500 45.500Q53 49 50 50.500Q47 49 46.500 45.500Z'),'#e8697c','felt',R=1.8,sh=.3,drop=.5,fuzz=.3)
            for d in('M50 50.500V52.500Q46.500 57 42.500 53','M50 52.500Q53.500 57 57.500 53'): [rope(C,z,1.7,ink,.3) for z in poly(d,ox,oy)]
        return f
    def belly(C): piece(C,E(C,50,77,28,17.5),WH,'crochet',R=16,st=st*.92,sh=.25,drop=.9,fuzz=.7,org=org(),round_=60)
    def paws(C):
        for a in(33,67): piece(C,E(C,a,95,10,5.6),WH,'crochet',R=5,st=st*.8,sh=.45,drop=1.2,fuzz=.8)
    def tux(C): piece(C,P(C,'M50 42C60 53 75 62 75 78C75 91 62 94 50 94C38 94 25 91 25 78C25 62 40 53 50 42Z'),WH,'crochet',R=16,st=st*.92,sh=.25,drop=.9,fuzz=.7,org=org(),round_=60); piece(C,E(C,50,48,12.5,8.5),WH,'crochet',R=6,st=st*.75,sh=0,fuzz=.5)
    def stripes(C):
        for d in('M50 19V29','M41 20.500L42.500 28','M59 20.500L57.500 28','M8 64L19 67','M6 75L17 76.500','M92 64L81 67','M94 75L83 76.500'): R(C,d,4.6)
    def spots(C):
        B=P(C,BODY)
        for a,e,r in((36,26,3.8),(62,24,4.4),(15,65,5),(87,69,4.6),(14,80,3.6),(80,57,3.2)): piece(C,np.minimum(E(C,a,e,r,r),B),WH,'felt',R=1.6,sh=.25,drop=.5,fuzz=.7)
    def patches(C):
        B=P(C,BODY); piece(C,np.minimum(P(C,'M52 15C61 14 70 19 75 24C80 30 82 38 82 47C70 47 57 36 52 15Z'),B),WH,'crochet',**q); piece(C,np.minimum(P(C,'M3 74C6 62 13 54 20 52C31 60 27 78 8 87C4 82 3 78 3 74Z'),B),WH,'crochet',**q)
    def points(C):
        B=P(C,BODY)
        for d,_ in EARS: piece(C,cv2.subtract(P(C,d),B),WH,'crochet',R=6,st=st*.85,sh=0,drop=0)
        piece(C,E(C,50,45,19,13.5),WH,'crochet',**q)
    def swirl(C): R(C,'M12 62C20 60 22 70 15 72M88 62C80 60 78 70 85 72M44 21C48 27 54 27 58 21',3.9)
    def hearts(C):
        B=P(C,BODY)
        for x,y,k in((55,17.5,.42),(8,60,.40),(80,64,.40),(10,75,.30),(31,20,.30)): piece(C,np.minimum(P(C,HEART) if 0 else F(C,poly(HEART,ox+x,oy+y,k)),B),WH,'felt',R=1.8,sh=.25,drop=.5,fuzz=.6)
    def moonmark(C): piece(C,np.minimum(P(C,'M55 18C44 17 43 30 54 30C48 28 48 20 55 18Z'),P(C,BODY)),WH,'felt',R=1.8,sh=.25,drop=.5,fuzz=.5); [piece(C,F(C,poly(STAR,ox+x,oy+y,k)),WH,'felt',R=1.5,sh=.25,drop=.4,fuzz=.4) for x,y,k in((8,60,.32),(82,62,.32),(12,74,.24),(80,74,.24))]
    return dict(tail=tail,fur=fur,**{'face-d':face(INK),'face-l':face('#fff1dc')},belly=belly,paws=paws,tux=tux,stripes=stripes,spots=spots,patches=patches,points=points,swirl=swirl,hearts=hearts,moon=moonmark)
# Hoodies are cut to the cat's own shape and go on under its paws; the words are part of the picture.
HOODS={'hood1':dict(col='#2b2933',rim='#403d4b',lines=[('UNDERTAIL',78.5,12.8)],ink='#ffffff'),'hood2':dict(col='#5b3f9e',rim='#7657bd',lines=[('Mystical',71,11.6),('Meow-gical',81.5,11.6)],ink='#ffe88a',magic=1)}
def hoodie(k):
    h=HOODS[k]; ox,oy=6,8; P=lambda C,d:F(C,poly(d,ox,oy)); st=PS
    def draw(C):
        B=P(C,BODY); top=P(C,'M-6 46Q20 47 30 56Q50 66 70 56Q80 47 106 46V99H-6Z'); piece(C,np.minimum(B,top),h['col'],'crochet',R=34,st=st*.8,org=((ox+50)*Y.K,(oy+57)*Y.K),sh=.5,drop=1.6,round_=48)
        piece(C,np.minimum(B,P(C,'M-6 89Q50 101 106 89V104H-6Z')),h['rim'],'rib',R=5,st=st*.6,sh=.3,drop=.6) # hem
        piece(C,P(C,'M34 86.500H66L70 93.500Q50 97 30 93.500Z'),h['rim'],'crochet',R=3,st=st*.6,sh=.3,drop=.8) # pocket
        piece(C,P(C,'M17 45C24 45 28 50 32 54Q50 65 68 54C72 50 76 45 83 45C87 53 80 60 73 61Q50 73 27 61C20 60 13 53 17 45Z'),h['rim'],'crochet',R=6,st=st*.75,sh=.5,drop=1.8) # the hood, down round the neck
        if h.get('magic'):
            for x,y,s in((13,72,.34),(87,72,.34),(15,84,.24),(85,84,.24)): piece(C,F(C,poly(STAR,ox+x-5*s/.34,oy+y,s)),'#ffd84f','felt',R=1.5,sh=.25,drop=.5,fuzz=.4)
        for t,y,s in h['lines']: piece(C,Y.tmask(C,t,ox+50,oy+y,Y.font('f',s,700),'mm'),h['ink'],'felt',R=.9,st=2,sh=.12,drop=.5,fuzz=.1)
    save(sprite(118,110,4.2,draw),'wear-'+k,84)
def wearing(k,part='f'):
    w=V['wear'][k]; two=isinstance(w,dict); svg=w[part] if two else w
    def draw(C):
        if k=='glasses': acc(C,{'acc':'glasses'},6,8,PS)
        else: yarnify(C,svg,6,8,1,st=PS*.72,kinds={'beanie':('rib',),'scarf':('rib','rib'),'nightcap':('rib',),'crown':('knit',),'party':('knit',),'straw':('basket','basket'),'frog':('crochet',),'duck':('crochet',),'yarnball':('garter',),'plush':('garter','crochet'),'angel':('felt',),'butterfly':('knit',),'cape':('knit',),'dragon':('crochet',),'witch':('felt',),'balloon':('felt',)}.get(k,('felt',)))
    save(sprite(118,110,PK,draw),f"wear-{k}{'-b' if two and part=='b' else ''}",76)

# ---------- rug tiles ----------
KNIT=['moss','crochet','garter','check','purl','rib','basket','knit','garter','cable']
def tile(i,small):
    k=3; n=34 if small else 51
    def draw(C):
        st=(5.0 if small else 5.8)*(1.15 if KNIT[i]=='moss' else 1); m=F(C,rr(-3,-3,n+6,n+6,11)); c=np.broadcast_to(hx(V['rugs'][i]),C.a.shape).copy()
        Yy,X=np.mgrid[0:C.h,0:C.w]/k; q=n/2
        if i==4: g=np.abs(X-q)+np.abs(Yy-q); c=np.where((np.abs(g-n*.33)<n*.034)[...,None],np.clip(c*1.12+.2,0,1),c)
        if i==7: g=np.minimum(np.abs((X+Yy)%q-q/2),np.abs((X-Yy)%q-q/2)); c=np.where((g<1.25)[...,None],np.clip(c*1.1+.17,0,1),c)
        piece(C,m,c.astype(np.float32),KNIT[i],R=9,st=st,flat=.8,sh=0,fuzz=0)
    Y.K=k; Y.OX=0; Y.rng=np.random.default_rng(3); C=Cv(n,n); draw(C); a=np.clip(C.a,0,1); t=hx(V['rugs'][i])
    f=OUTD+f"tile-{i}{'s' if small else ''}.webp"; g=t.copy()
    for _ in range(8): # the average colour, as saved, is the rug's colour
        for _ in range(6): a=np.clip(a*(g/np.maximum(a.mean((0,1)),.02)),0,1)
        Image.fromarray((a*255+.5).astype('u1')).save(f,quality=84,method=6); g=np.clip(g+t-np.asarray(Image.open(f).convert('RGB')).mean((0,1))/255,.01,1)
def fogtile():
    Y.K=3; C=Cv(51,51); C.a[:]=hx('#eef1ef'); n=.5*vnoise(153,153,9,4)+.35*vnoise(153,153,4,5)+.2*vnoise(153,153,1.5,6); C.a+= (n*.035)[...,None]; Image.fromarray((np.clip(C.a,0,1)*255).astype('u1')).save(OUTD+'tile-fog.webp',quality=70,method=6)

# ---------- see-through textures that turn any colour into knitting, felt or cloth ----------
def overlay(z,name,k):
    m=z.mean(); d=z/m-1; a=np.where(d<0,np.clip(-d*k,0,.8),np.clip(d*k*.9,0,.8)); rgb=np.where(d<0,0,1)[...,None].repeat(3,2); save(Image.fromarray((np.dstack([rgb,a])*255).astype('u1'),'RGBA'),name,45)
def knitover():
    Y.K=2; s=72; C=Cv(s*2,s*2); C.a[:]=1; piece(C,np.full((C.h,C.w),255,np.uint8),'#b0b0b0','crochet',R=1,st=9,sh=0,fuzz=0,org=(0,0)); g=C.a.mean(2); q=s; overlay(g[q:q+s*2,q:q+s*2],'knit',.85)
def feltover():
    n=192; f=np.fft.fft2(np.random.default_rng(5).normal(0,1,(n,n))); a=np.fft.fftfreq(n)*n; r=np.hypot(*np.meshgrid(a,a)); z=0
    for s,w in((8,.35),(26,.7),(60,1.0)): q=np.fft.ifft2(f*np.exp(-(r-s)**2/(2*(s*.45)**2))).real; z=z+w*q/q.std()
    gy,gx=np.gradient(z); g=(-gx*.6-gy*.8); g/=g.std(); overlay(1+.045*g+.03*z,'felt',.9)
def denimover():
    n=96; y,x=np.mgrid[0:n,0:n]; z=1+.10*np.sin((x+y)*2*np.pi/6)+.06*np.sin(x*2*np.pi/3)+.05*np.random.default_rng(3).normal(0,1,(n,n)); overlay(z,'denim',.9)

# ---------- small things ----------
def xs(name,col):
    J=[(0,0,0,0),(1.6,-1,.8,1.4),(-1.2,1.2,-1.4,-.6)]
    def draw(C):
        for i,j in enumerate(J): o=i*32; rope(C,pt([[o+7+j[0],7],[o+25,25+j[1]]]),5.4,col,sh=.5); rope(C,pt([[o+25,7+j[2]],[o+7+j[3],25]]),5.4,col,sh=.5)
    save(sprite(96,32,3,draw),name)
def simple(name,w,h,k,draw,q=84): save(sprite(w,h,k,draw),name,q)
def crochet(d,col,R=8,st=3.6,**kw): return lambda C:piece(C,F(C,poly(d)),col,'crochet',R=R,st=st,**{**dict(drop=1,sh=.35,fuzz=.5),**kw})
def star(col,r='crochet'): return lambda C:piece(C,grow(F(C,poly(STAR)),.9),col,r,R=5,st=3.6,drop=1,sh=.35,fuzz=.5)
def fish(C): piece(C,F(C,poly('M20 16L30 8.500V23.500Z')),'#e8823a','garter',R=3,st=3.2,drop=.8,sh=.3,fuzz=.4); piece(C,F(C,ell(13,16,10.5,7.4)),'#ffb066','crochet',R=7,st=3.6,drop=.9,sh=.35,fuzz=.5); bead(C,8.6,14.6,1.7)
def pawp(C):
    piece(C,F(C,ell(16,21,8.4,6.8)),'#ff7b6b','crochet',R=6,st=3.6,drop=.8,sh=.35,fuzz=.5)
    for a,b in((6,14),(12,7.5),(20,7.5),(26,14)): piece(C,F(C,ell(a,b,3.4,4.4)),'#ff7b6b','felt',R=3,drop=.7,sh=.35,fuzz=.5)
def bulb(C): piece(C,F(C,rr(11.5,19,9,8,2)),'#b98a5a','garter',R=3,st=3,drop=.8,fuzz=.4); piece(C,F(C,ell(16,12.5,9.6,9.6)),'#ffd84f','crochet',R=9,st=4,drop=.8,fuzz=.5)
def crate(C):
    piece(C,F(C,rr(2.5,2.5,27,27,5)),'#d99a55','purl',R=5,st=4.4,drop=1,sh=.45,fuzz=.4); stitches(C,rr(4.3,4.3,23.4,23.4,3.6),2.4,1.8,.9,'#fff3dc',closed=True); piece(C,F(C,ell(16,16,9.6,9.6)),'#fff6e2','felt',R=3,drop=.7,sh=.35,fuzz=.4)
def oven(C):
    piece(C,F(C,rr(2.5,4,27,26,6)),'#5b3a4c','knit',R=5,st=4,drop=1,sh=.45,fuzz=.4)
    for a,c in((8,'#ffd257'),(13.4,'#ffd257')): button(C,a,9.6,2.1,c,'#5b3a4c',2)
    rope(C,pt([[18,9.6],[25.5,9.6]]),1.9,'#f0cfd8'); piece(C,F(C,rr(5.8,14,20.4,13,3.6)),'#ff8a34','felt',R=2.4,drop=.4,sh=.3,fuzz=.4); stitches(C,rr(5.8,14,20.4,13,3.6),2.1,1.5,.85,'#fff3dc',closed=True)
    piece(C,F(C,poly('M9 26Q8.500 20.500 11.500 21.500Q12.500 16.800 15.200 19.800Q17 16.500 19 20.500Q21.800 18 22 21.800Q24 21.500 23.200 26Z')),'#ffe27a','felt',R=2,drop=.3,sh=.25,fuzz=.5)
def cloud(C,x=4,y=4,k=1,fz=1):
    ps=poly('M4 30Q-8 30 0 18Q4 8 18 12Q26 -4 44 4Q56 -4 66 10Q84 8 84 22Q90 30 78 30Z',x,y,k); piece(C,F(C,ps),'#fffdf8','felt',R=9*k,drop=2.4*k,sh=.4,fuzz=fz); blanket(C,ps[0],9*k,4*k,1.1*k,'#e2a95f')
def fog(C):
    piece(C,F(C,poly('M6 25C-1 24 0 15 6 15C5 7 15 4 18 10C25 6 31 12 28 17C33 20 30 27 25 26C20 30 11 30 6 25Z')),'#f4f7f6','felt',R=7,drop=.9,sh=.22,fuzz=1.3); [rope(C,p,1.7,'#b9ccd2',.2) for p in poly('M8 22C5 21 6 17 9 18C10 13 16 13 17 17')]
def moonpic(C):
    o=20; g=lambda a,b,r,rr_=5,st=6,col='#f0b230',**k:piece(C,F(C,ell(o+a,o+b,r,r*.94)),col,'crochet',R=rr_,st=st,drop=.6,sh=.25,fuzz=.5,**k)
    piece(C,F(C,ell(o+60,o+60,43,43)),'#ffd84c','crochet',R=30,st=5.4,org=((o+60)*Y.K,(o+60)*Y.K),drop=0,sh=0,round_=50)
    for a,b,r in((42,31,6.5),(67,86,8.5),(33,76,4.5),(77,33,4),(88,66,5)): g(a,b,r)
def moonears(C):
    for d in('M30 34C25 18 27 9 31 6C41 8 48 14 53 21Z','M90 34C95 18 93 9 89 6C79 8 72 14 67 21Z'): piece(C,F(C,poly(d,20,20)),'#ffd84c','crochet',R=6,st=4.8,drop=0,sh=0)
def title(C):
    f=font('c',46); W=[f.getlength(c)/Y.K for c in 'Chonkdoku']; x=175-sum(W)/2; cols=['#ffd84f','#ff8a5c','#fff3dc','#7fd06a','#ffd84f','#ff8fb0','#fff3dc','#ff8a5c','#ffd84f']
    for i,c in enumerate('Chonkdoku'):
        y=50+(-3 if i%2 else 2); m=tmask(C,c,x,y,f,'ls'); piece(C,grow(m,1.2),'#16387a','felt',R=2,drop=2,sh=.45,fuzz=.4); piece(C,m,cols[i],'crochet',R=6,st=4.1,drop=1.1,sh=.3,fuzz=.7); x+=W[i]
def window(C):
    m=F(C,[ell(54,54,50,50),ell(54,54,41,41)]); 
    for a in([[54,10],[54,98]],[[10,54],[98,54]]): piece(C,mline(C,[pt(a)],5),'#a8683f','felt',R=2.5,drop=1,fuzz=.5)
    piece(C,m,'#b9744a','rib',R=5,st=5.4,drop=1.6,sh=.45)
def ball(C): # app icon and loading picture: a ball of yarn is a cat waiting to happen
    pass
ITEMK=dict(rug=('garter','felt','garter'),box=('purl','purl'),plant=('knit','rib'),cushion=('crochet',),lamp=('crochet',),shelf=('purl','felt','knit','rib','felt','knit','garter'),art=('rib','felt','crochet'),tree=('purl','moss','moss'),bag=('crochet',),music=('knit',),tank=('felt','moss'),fort=('basket','felt'),scope=('knit','rib'))
def item(t):
    _,_,w,h=map(float,t['vb'].split()); k=min(4,max(2.2,t['w']/100*390*2.4/w)); st=w*.036+1.2 if w<200 else 7; parts=[('',('swim','tw') if t['id'] in('tank','music') else ())]
    save(sprite(w+16,h+16,k,lambda C:yarnify(C,t['art'],8,8,1,st=st,kinds=ITEMK.get(t['id'],('crochet','knit','felt','purl','rib')),skip=parts[0][1])),'item-'+t['id'])
    if t['id'] in('tank','music'):
        cl='swim' if t['id']=='tank' else 'tw'; i=t['art'].index(f'<g class="{cl}"'); j=t['art'].index('</g>',i)+4
        save(sprite(w+16,h+16,k,lambda C:yarnify(C,t['art'][i:j].replace(f'class="{cl}"',''),8,8,1,st=st*.8,kinds=('crochet','felt'))),f"item-{t['id']}-2")
def gift(C): yarnify(C,V['gift'],8,8,1,st=5.4,kinds=('purl','felt','purl','felt','felt'))

# ---------- scenery: every backdrop repeats sideways, so it fits any screen ----------
W=390
def scene(h,k,draw):
    Y.K=k; Y.OX=40; Y.rng=np.random.default_rng(9); C=Cv(W+80,h); draw(C); o=round(40*k); Y.OX=0; return np.clip(C.a[:,o:o+round(W*k)],0,1)
def curtain(C,c1,c2,seed=3):
    Yy,X=np.mgrid[0:C.h,0:C.w].astype(np.float32); x=X/Y.K-40; y=Yy/Y.K; t=2*np.pi*x/W; p=9*t+1.1*np.sin(t*2+seed)+.8*np.sin(t*3+1+seed)+.25*np.sin(y/170+t); s=.5+.5*np.sin(p); s2=.5+.5*np.sin(p*2.4+0) if 0 else .5+.5*np.sin(21*t+1.4*np.sin(t*2)); L=.68+.34*s**1.4+.11*s2
    a=(y/(C.h/Y.K))[...,None]; g=.018*np.sin(X*1.6)+.018*np.sin(Yy*1.6); C.a[:]=np.clip((hx(c1)*(1-a)+hx(c2)*a)*(L+g)[...,None]+np.clip(L-1,0,1)[...,None]*.2,0,1)
def wrap(f):
    for d in(-W,0,W): f(d)
def valance(C,col,trim,btn,kind='crochet'):
    d='M-60 -20H%d V96'%(W+60)+''.join(f'Q{x-65} 140 {x-130} 96' for x in range(W+130-65+0,-131,-130))+'V-20Z'
    piece(C,F(C,poly(d)),col,kind,R=9,st=W/43,drop=6,sh=.5,flat=.6,org=(0,0))
    n=[]; 
    for x in range(-65,W+66,130): n+=[(x+t*130,(88)+(1-(2*t-1)**2)*21) for t in np.linspace(0,1,12)]
    stitches(C,pt(n),6,4.5,1.7,trim); 
    for x in range(-65,W+70,130): button(C,x,97,8,btn,col)
def hang(C,x,y0,y1): rope(C,pt([[x,y0],[x,y1]]),1.1,'#f3ead8',sh=.25)
def bunting(C,cols,y=149,shape='flag'):
    wv=lambda x:y-4+6*np.sin(2*np.pi*x/W*2); 
    def one(d):
        for i in range(8):
            x=24+i*W/8+d; yy=wv(x); q=F(C,pt([[x-15,yy],[x+15,yy],[x,yy+24]])) if shape=='flag' else F(C,poly(STAR,x-16,yy-2,1.0)); piece(C,grow(q,.8),cols[i%len(cols)],['knit','felt','moss','felt','garter','felt','knit','felt'][i],R=4,st=4,drop=3,sh=.4)
    wrap(one); rope(C,pt([[x,wv(x)] for x in range(-60,W+61,6)]),2.4,'#fff3dc')
def loaf(C,x,y,k=1):
    piece(C,F(C,poly('M0 24C-4 6 10 0 27 0S58 6 54 24Z',x,y,k)),'#d99a4e','crochet',R=9*k,st=4.6,drop=2.4)
    for a in(14,26,38): rope(C,pt([[x+a*k,y+5*k],[x+(a+4)*k,y+15*k]]),2.4*k,'#fff0cf')
def fishy(C,x,y,k,col,l=1):
    d=l; piece(C,F(C,pt([[x+d*14*k,y],[x+d*27*k,y-10*k],[x+d*27*k,y+10*k]])),mix(col,'#000000',.18),'garter',R=4*k,st=4,drop=2); piece(C,F(C,ell(x,y,18*k,11*k)),col,'crochet',R=9*k,st=4.8,drop=2.4); bead(C,x-d*9*k,y-2*k,2.3*k)
def ground(C,base,top,col,kind='crochet',trim='#fff3dc',amp=8,n=2,st=9.07):
    xs_=np.arange(-60,W+61,6); y=[base+amp*np.sin(2*np.pi*x/W*n) for x in xs_]; p=np.stack([xs_,y],1); piece(C,F(C,pt(np.r_[p,[[W+60,900],[-60,900]]])),col,kind,R=9,st=st,drop=4,sh=.4,flat=.6,org=(0,0)); stitches(C,pt(p+[0,9]),5.5,4.5,1.5,trim)
def house(C,x,y,w,h,wall,roof,kind='knit',win=((.5,.45),),aw=None,ch=False,wc='#ffe27a'):
    if ch: piece(C,F(C,rr(x+w*.70,y-w*.46,w*.16,w*.42,2)),'#b5523f','garter',R=4,st=4.5,drop=2)
    piece(C,F(C,rr(x,y,w,h,5)),wall,kind,R=10,st=6,drop=4,sh=.45,flat=.7)
    piece(C,F(C,poly(f'M{x-w*.14} {y+7}Q{x+w*.3} {y-w*.22} {x+w/2} {y-w*.56}Q{x+w*.7} {y-w*.22} {x+w*1.14} {y+7}Q{x+w/2} {y+15} {x-w*.14} {y+7}Z')),roof,'garter',R=9,st=6,drop=3,sh=.45)
    for a,b in win:
        X,Q=x+w*a,y+h*b; piece(C,F(C,rr(X-9,Q-10,18,20,4)),wc,'felt',R=3,drop=1,fuzz=.4); rope(C,pt([[X,Q-10],[X,Q+10]]),1.5,'#b06a2c'); rope(C,pt([[X-9,Q],[X+9,Q]]),1.5,'#b06a2c'); stitches(C,rr(X-10,Q-11,20,22,4),3,2.4,1.2,'#fff3dc',closed=True)
    if aw:
        for i in range(6): piece(C,F(C,rr(x+4+i*(w-8)/6,y+h*aw,(w-8)/6+.5,17,6)),'#ef5f55' if i%2==0 else '#fff6e6','felt',R=3,drop=1.6)
def s_fort(C):
    curtain(C,'#cf5450','#7d2847'); valance(C,'#a03350','#ffd9a0','#ffd257'); bunting(C,['#ffd257','#6cc2ee','#8fd06e','#ff9a5c','#fff3dc','#b79ae8','#ff9ab8','#7fd6c0'])
    def cu(d): 
        for x,c,kd in((70,'#e0955a','garter'),(200,'#c65a78','moss'),(330,'#dba24e','basket')): piece(C,F(C,rr(x-62+d,770,124,110,34)),mix(c,'#6b2142',.35),kd,R=24,st=7,drop=5)
    wrap(cu)
def s_bakery(C):
    curtain(C,'#a9683f','#4a2335',5); valance(C,'#7e4233','#ffe2ad','#ffd98a')
    def sh(d):
        for y in(176,700):
            piece(C,F(C,rr(-10+d,y,W/2-20,9,3)),'#6b3d2a','purl',R=3,st=4,drop=3); piece(C,F(C,rr(W/2+30+d,y,W/2-20,9,3)),'#6b3d2a','purl',R=3,st=4,drop=3)
            for x in(8,70): loaf(C,x+d,y-24)
            loaf(C,W/2+44+d,y-24)
            for x,c in((W/2+118,'#ef7f6b'),(W/2+150,'#8fd3c2')): piece(C,F(C,rr(x+d,y-29,24,29,6)),c,'knit',R=6,st=4.6,drop=2); piece(C,F(C,rr(x+1+d,y-35,22,8,3)),'#fff3dc','garter',R=3,st=3.4,drop=1.4)
    wrap(sh)
def s_market(C):
    curtain(C,'#2b93a6','#123f5c',7); valance(C,'#17697c','#d6f7f0','#ffd257')
    def f(d):
        for x,y,k,c,l in((48,168,.95,'#ff9a5c',1),(150,150,.8,'#ffd257',-1),(246,172,.95,'#ff8fa6',1),(345,152,.8,'#fff3dc',-1)): hang(C,x+d,90,y-8); fishy(C,x+d,y,k,c,l)
    wrap(f); ground(C,742,0,'#2f86b8','garter','#d6f0ff',7,3); ground(C,786,0,'#1f6696','garter','#bfe0f6',7,3)
def s_roofs(C):
    curtain(C,'#7389b3','#2b3558',2); valance(C,'#46598a','#eef4ff','#cfe0f5')
    wrap(lambda d:[hang(C,x+a+d,90,y+8) or cloud(C,x+d,y,k) for x,y,k in((20,146,.9),(150,166,.75),(272,142,.95)) for a in(22,)])
    def r(d):
        for x,y,w,c,q in((0,716,120,'#7d6a9c','#54466f'),(262,726,118,'#6b87ad','#4a6187'),(128,748,126,'#b06a78','#80455c')): house(C,x+d,y,w,200,c,q,win=((.3,.17),(.7,.17)))
    wrap(r)
def s_tower(C):
    curtain(C,'#35599e','#121b42',4); valance(C,'#263f7c','#ffe9a6','#ffd84f')
    wrap(lambda d:[hang(C,x+d,90,y+4) or piece(C,grow(F(C,poly(STAR,x-16*k+d,y,k)),.8),c,'felt',R=4,drop=3,sh=.4) for x,y,k,c in((40,150,.9,'#ffd84f'),(118,170,.6,'#fff1c4'),(196,146,.8,'#ffd84f'),(276,172,.65,'#fff1c4'),(350,150,.9,'#ffd84f'))])
    def b(d):
        for i in range(6): piece(C,F(C,rr(i*65+6+d,722,38,46,4)),'#5a6fa8','basket',R=5,st=5.6,drop=3)
    wrap(b); ground(C,752,0,'#4a5e96','basket','#ffe9a6',0,1,9.07)
def s_daily(C):
    curtain(C,'#96537a','#3a2247',6); valance(C,'#743a62','#ffe2ad','#ffd257'); bunting(C,['#ffd257','#fff3dc'],150,'star')
def s_nap(C):
    curtain(C,'#3a968c','#15404b',1); valance(C,'#24716c','#e8fff2','#ffd257')
    wrap(lambda d:[piece(C,F(C,rr(x-62+d,772,124,110,34)),c,kd,R=24,st=7,drop=5) for x,c,kd in((70,'#5fae9a','moss'),(200,'#4a8fae','garter'),(330,'#c99a56','basket'))])
def bg(name,h=844):
    a=scene(h,2,globals()['s_'+name]); Image.fromarray((a*255).astype('u1')).save(OUTD+'bg-'+name+'.webp',quality=62,method=6)
def s_garden(C):
    curtain(C,'#2f5fae','#7d8fd6',4)
    wrap(lambda d:[hang(C,x+d,-9,y+4) or piece(C,grow(F(C,poly(STAR,x-16*k+d,y,k)),.8),c,'felt',R=4,drop=3,sh=.4) for x,y,k,c in((28,150,.7,'#ffd84f'),(96,96,.55,'#fff1c4'),(330,120,.75,'#ffd84f'),(372,190,.5,'#fff1c4'))])
    wrap(lambda d:[house(C,x+d,y,w,220,c,q,win=((.3,.12),(.7,.12))) for x,y,w,c,q in((-6,262,92,'#5f6fae','#3f4a86'),(118,280,84,'#7a66a6','#54447e'),(214,256,88,'#4f7fb0','#355a88'),(312,284,70,'#8a6a9c','#5f4576'))])
    def fence(d):
        for i in range(10): piece(C,F(C,poly('M0 60V10L11 0L22 10V60Z',i*39+8+d,318)),'#f1dfc0','felt',R=4,drop=2,sh=.4)
    piece(C,F(C,rr(-60,336,W+120,9,3)),'#d9c19a','felt',R=3,drop=2); wrap(fence)
    wrap(lambda d:[piece(C,F(C,ell(x+d,376,38,22)),c,'moss',R=12,st=6,drop=3) for x,c in((20,'#4f9a55'),(90,'#62ae5e'),(165,'#4f9a55'),(235,'#62ae5e'),(300,'#4f9a55'),(362,'#62ae5e'))])
def s_kitchen(C):
    curtain(C,'#f2b45c','#e08f4e',5)
    for y in range(3):
        for x in range(-2,15): piece(C,F(C,rr(x*30+(15 if y%2 else 0)+1.5,293+y*30,27,27,5)),['#fff3dc','#bfe3dc'][(x*7+y*3)%2],'felt',R=3,drop=1.4,sh=.35,fuzz=.4)
    def sh(d):
        piece(C,F(C,rr(8+d,226,176,9,3)),'#8a5230','purl',R=3,st=4,drop=3); piece(C,F(C,rr(222+d,196,150,9,3)),'#8a5230','purl',R=3,st=4,drop=3)
        for x,c,h in((22,'#e5566a',34),(56,'#6cc2ee',28),(88,'#ffd84f',38)): piece(C,F(C,rr(x+d,226-h,27,h,7)),c,'knit',R=6,st=4.6,drop=2); piece(C,F(C,rr(x+2+d,220-h,23,8,3)),'#fff3dc','garter',R=3,st=3.4,drop=1.4)
        loaf(C,122+d,202); loaf(C,232+d,172); loaf(C,296+d,172)
    wrap(sh)
def s_beach(C):
    curtain(C,'#4fb6e6','#c6ecf6',6); piece(C,F(C,ell(W/2-105,150,36,36)),'#ffd84c','crochet',R=20,st=5.6,org=((W/2-105+40)*Y.K,150*Y.K),drop=3,round_=40)
    wrap(lambda d:[cloud(C,x+d,y,k) for x,y,k in((190,120,.8),(300,176,.95),(6,214,.7))])
    ground(C,276,0,'#3f9fd0','garter','#d6f4ff',5,3,8)
    def boat(d): rope(C,pt([[262+d,300],[262+d,240]]),3,'#8a5230'); piece(C,F(C,pt([[266+d,242],[266+d,288],[298+d,288]])),'#fff3dc','knit',R=4,st=4,drop=2); piece(C,F(C,pt([[258+d,250],[258+d,288],[236+d,288]])),'#ff8fa6','knit',R=4,st=4,drop=2); piece(C,F(C,poly('M0 0H76L64 20H12Z',224,294) if not d else poly('M0 0H76L64 20H12Z',224+d,294)),'#e8795c','purl',R=5,st=4.6,drop=2)
    wrap(boat); ground(C,312,0,'#2f86c0','garter','#d6f4ff',5,3,8); ground(C,350,0,'#58c0dc','garter','#ffffff',5,3,8)
def s_moon(C):
    curtain(C,'#1d2358','#4b3f8e',3)
    wrap(lambda d:[piece(C,grow(F(C,poly(STAR,x-16*k+d,y,k)),.6),c,'felt',R=3,drop=2,sh=.35) for x,y,k,c in((30,110,.5,'#ffd84f'),(84,190,.36,'#fff1c4'),(150,130,.42,'#fff1c4'),(236,214,.4,'#ffd84f'),(352,226,.5,'#ffd84f'),(196,262,.34,'#fff1c4'),(18,252,.36,'#fff1c4'))])
    piece(C,F(C,ell(292,160,42,42)),'#4fa3e0','crochet',R=24,st=5.6,org=((292+40)*Y.K,160*Y.K),drop=4,round_=46)
    m=F(C,ell(292,160,42,42))
    for a,b,r1,r2 in((276,146,17,12),(308,172,15,11),(300,132,9,5)): piece(C,np.minimum(m,F(C,ell(a,b,r1,r2,20))),'#7cc765','crochet',R=4,st=4.4,drop=.8,sh=.25)
    ground(C,308,0,'#6a70a6','crochet','#cfd4f2',14,2,8); ground(C,350,0,'#858cc0','crochet','#e6e9fb',8,3,8)
    wrap(lambda d:[piece(C,F(C,ell(x+d,y,a,b)),'#6a70a6','felt',R=3,drop=.4,sh=.3) for x,y,a,b in((60,368,16,5),(180,374,20,5),(310,370,15,5))])
def roomwall(n):
    a=scene(380,2,globals()['s_'+n]); Image.fromarray((a*255).astype('u1')).save(OUTD+'room-'+n+'.webp',quality=66,method=6)
def s_home(C): curtain(C,'#1b66d6','#3c9cf0')
def city():
    def draw(C):
        def hill(d):
            pass
        xs_=np.arange(-60,W+61,5); p=np.stack([xs_,[88+17*np.sin(2*np.pi*x/W*2+2.2) for x in xs_]],1); piece(C,F(C,pt(np.r_[p,[[W+60,300],[-60,300]]])),'#2a63b4','felt',R=9,drop=4,sh=.35,flat=.7); stitches(C,pt(p+[0,8]),5.5,4.5,1.4,'#cfe6ff')
        def h(d):
            house(C,34+d,76,58,130,'#58b7a4','#e8795c',win=((.5,.22),)); house(C,284+d,64,84,140,'#f4c583','#d6525c',win=((.27,.2),(.73,.2)),aw=.34,ch=True)
            rope(C,pt([[143+d,170],[143+d,88]]),8,'#8a5230')
            for y,w,c in((94,30,'#5dae55'),(80,25,'#7cc765'),(67,18,'#5dae55')): piece(C,F(C,ell(143+d,y,w,10)),c,'garter',R=8,st=4.6,drop=2.5)
            button(C,130+d,92,4.2,'#ef5f55'); button(C,153+d,78,4.2,'#ffd84f')
        wrap(h)
    Y.K=2.4; Y.OX=40; o=[]
    for b in(0,1): Y.rng=np.random.default_rng(9); C=Cv(W+80,190); C.a[:]=b; draw(C); o.append(np.clip(C.a[:,96:96+936],0,1))
    Y.OX=0; a=np.clip(1-(o[1]-o[0]).mean(2),0,1); rgb=np.where(a[...,None]>.004,o[0]/np.maximum(a[...,None],.004),0); save(Image.fromarray((np.clip(np.dstack([rgb,a]),0,1)*255).astype('u1'),'RGBA'),'city',80)
def berry():
    def draw(C):
        a=np.arange(-60,W+61,5); p=np.stack([a,[17+7*np.sin(2*np.pi*x/W*2) for x in a]],1); piece(C,F(C,pt(np.r_[p,[[W+60,600],[-60,600]]])),'#a83a66','crochet',R=10,st=W/39,drop=3,sh=.45,flat=.6,org=(0,0)); stitches(C,pt(p+[0,9]),6,4.5,1.7,'#ffd9e6')
    Y.K=2; Y.OX=40; o=[]
    for b in(0,1): Y.rng=np.random.default_rng(9); C=Cv(W+80,330); C.a[:]=b; draw(C); o.append(np.clip(C.a[:,80:80+W*2],0,1))
    Y.OX=0; a=np.clip(1-(o[1]-o[0]).mean(2),0,1); rgb=np.where(a[...,None]>.004,o[0]/np.maximum(a[...,None],.004),0); save(Image.fromarray((np.clip(np.dstack([rgb,a]),0,1)*255).astype('u1'),'RGBA'),'ground',64)
def frame(name,col,kind='run'):
    # a stitched border in nine parts: corners stay put, sides repeat (60 x 60, cut at 20)
    def draw(C):
        m,r=(4.5,14) if kind=='run' else (2.2,17); c=m+r; q=20/3
        for t in range(4):
            R=lambda a,b:[(a,b),(60-b,a),(60-a,60-b),(b,60-a)][t]
            if kind=='run':
                for i in range(3): u=20+q*(i+.5); rope(C,pt([R(u-1.6,m),R(u+1.6,m)]),1.7,col,.3)
                for g in(24,66): rope(C,pt([R(c-r*math.cos(math.radians(g+d)),c-r*math.sin(math.radians(g+d))) for d in(-9,0,9)]),1.7,col,.3)
            else:
                rope(C,pt([R(c-r*math.cos(math.radians(g)),c-r*math.sin(math.radians(g))) for g in range(0,91,9)]+[R(x,m) for x in(24,30,36,41.5)]),1.6,col,.3)
                for i in range(3): u=20+q*(i+.5); rope(C,pt([R(u,m),R(u,m+6.4)]),1.6,col,.3)
                for g in(18,45,72): e=(math.cos(math.radians(g)),math.sin(math.radians(g))); rope(C,pt([R(c-r*e[0],c-r*e[1]),R(c-(r-6.4)*e[0],c-(r-6.4)*e[1])]),1.6,col,.3)
    save(sprite(60,60,3,draw),name,86)
def icons():
    c=dict(V['cats'][0]); Y.K=5.12; Y.OX=0; Y.rng=np.random.default_rng(2); C=Cv(100,100); C.a[:]=hx('#2f7fe6')
    piece(C,np.full((C.h,C.w),255,np.uint8),'#2f7fe6','crochet',R=1,st=10,sh=0,fuzz=0); im=Image.fromarray((np.clip(C.a,0,1)*255).astype('u1')).convert('RGBA')
    mo=sprite(160,160,2.6,moonpic); im.alpha_composite(mo,(150,-60)); 
    k=5.12*.80
    im.alpha_composite(sprite(118,110,k,lambda C:(body(C,c,6,8,6.5),eyes(C,c,6,8,None))),(int(7*5.12),int(10*5.12))); im=im.convert('RGB'); d=HERE+'/../../site/icons/'
    for n,s in(('icon-512',512),('icon-192',192),('apple-touch-icon',180)): im.resize((s,s),Image.LANCZOS).quantize(200,dither=0).save(d+n+'.png',optimize=True)
def puff(C): piece(C,F(C,ell(16,16,10,10)),'#fffaf0','felt',R=9,drop=.6,sh=.25,fuzz=1.6)
T={'icons':icons,'ground':berry,'seam':lambda:frame('seam','#fff3dc'),'seam-d':lambda:frame('seam-d','#8a5a4a'),'edge':lambda:frame('edge','#f0953a','blanket'),'puff':lambda:simple('puff',32,32,2.6,puff),'eye-shut':lambda:eye(V['cats'][0],'closed','shut'),'eye-shut-l':lambda:eye(CAT['bean'],'closed','shut-l'),
 'city':city,'knit':knitover,'felt':feltover,'denim':denimover,'tile-fog':fogtile,'x-d':lambda:xs('x-d','#5a2a3c'),'x-l':lambda:xs('x-l','#fff3dc'),
 'heart':lambda:simple('heart',32,32,4,crochet(HEART,'#ff5a62')),'star':lambda:simple('star',32,32,5,star('#ffcf3a')),'star0':lambda:simple('star0',32,32,5,star('#cbbda6','felt')),'fish':lambda:simple('fish',32,32,3.4,fish),'paw':lambda:simple('paw',32,32,4,pawp),'bulb':lambda:simple('bulb',32,32,3.4,bulb),
 'crate':lambda:simple('crate',32,32,4.4,crate),'oven':lambda:simple('oven',32,32,4.4,oven),'cloud':lambda:simple('cloud',92,40,3,cloud),'fog':lambda:simple('fog',32,32,4.4,fog),'moon':lambda:simple('moon',160,160,4,moonpic),'moon-ears':lambda:simple('moon-ears',160,160,3,moonears),
 'title':lambda:simple('title',350,64,3,title),'window':lambda:simple('window',108,108,3,window),'gift':lambda:simple('gift',136,136,3.6,gift)}
for c in V['cats']:
    T['cat-'+c['id']+'-s']=lambda c=c:cat(c,0)
    T['eye-'+c['id']]=lambda c=c:eye(c)
    if not c['id'].startswith('cpu-'): T['cat-'+c['id']]=lambda c=c:cat(c,1)
for n in('tail','fur','face-d','face-l','belly','paws','tux','stripes','spots','patches','points','swirl','hearts','moon'): T['pet-'+n]=lambda n=n:petlayer(n,petparts()[n])
for n in('dot','big','sleepy','happy','wink','lash','star'): T['eye-l-'+n]=lambda n=n:eye(dict(id='pet',eye=n,light=1),None,'l-'+n)
for n in HOODS: T['wear-'+n]=lambda n=n:hoodie(n)
for n,w in V['wear'].items():
    T['wear-'+n]=lambda n=n:wearing(n,'f' if not isinstance(V['wear'][n],dict) or 'f' in V['wear'][n] else 'b')
    if isinstance(w,dict):
        T['wear-'+n+'-b']=lambda n=n:wearing(n,'b')
        if 'f' not in w: del T['wear-'+n]
for i in range(10): T[f'tile-{i}']=lambda i=i:tile(i,0); T[f'tile-{i}s']=lambda i=i:tile(i,1)
for t in V['items']: T['item-'+t['id']]=lambda t=t:item(t)
for n in('fort','bakery','market','roofs','tower','daily','nap','home'): T['bg-'+n]=lambda n=n:bg(n)
for n in('garden','kitchen','beach','moon'): T['room-'+n]=lambda n=n:roomwall(n)
def run(n):
    try: T[n](); return n,None
    except Exception as e: import traceback; return n,traceback.format_exc()
if __name__=='__main__':
    os.makedirs(OUTD,exist_ok=True); want=[n for n in T if not sys.argv[1:] or any(n==a or a.endswith('*') and n.startswith(a[:-1]) for a in sys.argv[1:])]
    with ProcessPoolExecutor(min(os.cpu_count(),8)) as ex:
        for n,e in ex.map(run,sorted(want,key=lambda n:-('cat-' in n or 'bg-' in n))): 
            if e: print(n,e)
    # the offline copy of the art is only fetched again when a picture has changed
    if not sys.argv[1:]: [os.remove(f) for f in glob.glob(OUTD+'*.webp') if os.path.basename(f)[:-5] not in {*T,'item-tank-2','item-music-2'}]
    fs=sorted(os.path.basename(f) for f in glob.glob(OUTD+'*.webp')); h=hashlib.sha1(b''.join(f.encode()+open(OUTD+f,'rb').read() for f in fs)).hexdigest()[:10]
    open(OUTD+'list.js','w').write(f"// Written by tools/art/build.py.\nself.ART_V = '{h}';\nself.ART = {json.dumps(fs)};\n"); print(len(fs),'pictures',sum(os.path.getsize(OUTD+f) for f in fs)//1024,'KB',h)
