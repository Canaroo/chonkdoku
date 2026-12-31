import sys; sys.path.insert(0,'/tmp/claude-0/s/159831098588/scratchpad/py')
import numpy as np, cv2, math
from svgelements import Path
from PIL import Image, ImageDraw, ImageFont
D='/tmp/claude-0/s/159831098588/scratchpad/'
K=3; rng=np.random.default_rng(7); cv2.setNumThreads(2)
def hx(c): return np.array([int(c[i:i+2],16)/255 for i in(1,3,5)],np.float32)
def mix(a,b,t): return hx(a)*(1-t)+hx(b)*t if isinstance(a,str) else a*(1-t)+b*t
class Cv:
    def __init__(s,w,h): s.w,s.h=w*K,h*K; s.a=np.zeros((s.h,s.w,3),np.float32)
    def save(s,f): Image.fromarray((np.clip(s.a,0,1)*255).astype('u1')).save(f)
def poly(d,ox=0,oy=0,k=1):
    out=[]
    for sub in Path(d).as_subpaths():
        q=Path(sub); pts=[]
        for seg in q:
            n=type(seg).__name__
            if n=='Move': continue
            m=1 if n in('Line','Close') else 14
            if seg.start is None or seg.end is None: continue
            pts+=[seg.point(i/m) for i in range(m)]
        if len(q) and pts: pts.append(q[-1].end or q[0].end); out.append(np.array([[ox+p.x*k,oy+p.y*k] for p in pts if p is not None],np.float32)*K)
    return out
def mfill(C,ps):
    m=np.zeros((C.h,C.w),np.uint8)
    cv2.fillPoly(m,[np.round(p*16).astype(np.int32) for p in ps],255,cv2.LINE_AA,4); return m
def mline(C,ps,w):
    m=np.zeros((C.h,C.w),np.uint8)
    for p in ps: cv2.polylines(m,[np.round(p*16).astype(np.int32)],False,255,max(1,round(w*K)),cv2.LINE_AA,4)
    return m
def ell(cx,cy,rx,ry,rot=0,a0=0,a1=360,n=64):
    t=np.radians(np.linspace(a0,a1,n)); x,y=rx*np.cos(t),ry*np.sin(t); c,s=math.cos(math.radians(rot)),math.sin(math.radians(rot))
    return np.stack([cx+x*c-y*s,cy+x*s+y*c],1).astype(np.float32)*K
def rr(x,y,w,h,r): 
    r=min(r,w/2,h/2); return np.concatenate([ell(x+w-r,y+r,r,r,0,-90,0,12),ell(x+w-r,y+h-r,r,r,0,0,90,12),ell(x+r,y+h-r,r,r,0,90,180,12),ell(x+r,y+r,r,r,0,180,270,12)])
def vnoise(h,w,s,seed=0):
    g=np.random.default_rng(seed).normal(0,1,(max(2,int(h/s)+3),max(2,int(w/s)+3))).astype(np.float32); return cv2.resize(g,(w,h),interpolation=cv2.INTER_CUBIC)
def lobes(u,v,stag,a=.40,b=.235,tilt=33):
    # two leaning loops per stitch: the V of a crochet or knit stitch
    best=np.zeros_like(u); tint=np.zeros_like(u); tw=np.zeros_like(u); r0=np.floor(v)
    ct,stt=math.cos(math.radians(90-tilt)),math.sin(math.radians(90-tilt))
    for dr in(-1,0,1):
        r=r0+dr; uu=u-stag*.5*(r%2); c0=np.floor(uu)
        for dc in(-1,0,1):
            c=c0+dc
            for sg in(-1,1):
                x=uu-c-.5-sg*.23; y=v-r-.5; X=x*ct*sg-y*stt; Y=x*stt*sg+y*ct
                q=1-(X/(a*1.32))**2-(Y/b)**2; z=np.sqrt(np.clip(q,0,None)); m=z>best
                best=np.where(m,z,best); hsh=np.sin(r*12.99+c*78.23+sg*3.1)*43758.5; tint=np.where(m,hsh-np.floor(hsh),tint); tw=np.where(m,np.sin((X*1.5+Y)*24),tw)
    return best,tint,tw
def bump(kind,X,Y,H,st):
    v=Y-.32*H
    if kind in('crochet','knit'): z,t,w=lobes(X/st,v/(st*.80),1 if kind=='crochet' else 0); return z*st*.30+w*st*.012*(z>0),t,z
    if kind=='rib': 
        z,t,w=lobes(X/st,v/(st*.8),0); g=.5+.5*np.cos(X/st*math.pi); return z*st*.26*(.45+.55*g)+g*st*.3,t,z*(.45+.55*g)
    if kind=='moss':
        u,q=X/(st*.8),v/(st*.8); r=np.floor(q); u=u+.5*(r%2); d=1-((u%1-.5)/.5)**2-((q%1-.5)/.5)**2; z=np.sqrt(np.clip(d,0,None)); h=np.sin(np.floor(u)*12.9+r*78.2)*43758.5; return z*st*.36,h-np.floor(h),z
    if kind=='garter':
        q=(v+st*.35*np.sin(X/st*math.pi*1.25))/(st*.8); d=np.abs(np.sin(q*math.pi)); ph=X/st*2.2+np.floor(q)*.5; w=np.abs(np.sin(ph*math.pi/1.0)); z=np.sqrt(d)*(.62+.38*np.sqrt(w)); h=np.sin(np.floor(ph)*3.7+np.floor(q)*78.2)*43758.5; return z*st*.36,h-np.floor(h),z
    if kind=='basket':
        s=st*2.2; a=((np.floor(X/s)+np.floor(v/s))%2)>0; q=np.where(a,X,v)/(st*.72); al=np.where(a,v,X)/(st*.72); d=np.sqrt(np.abs(np.sin(q*math.pi))); w=.75+.25*np.abs(np.sin((al+.5*np.floor(q))*math.pi)); z=d*w; h=np.sin(np.floor(q)*12.9+np.floor(al)*78.2)*43758.5; return z*st*.34,h-np.floor(h),z
    h,w=X.shape # felt: matted fibres
    n=.6*vnoise(h,w,2.2,1)+.5*vnoise(h,w,6,2)+.35*vnoise(h,w,1.1,3); return n*.42,np.clip(.5+.22*vnoise(h,w,9,4),0,1),np.full_like(X,.86)+n*.045
LT=np.array([-.42,-.62,.66]); LT=LT/np.linalg.norm(LT)
def piece(C,m,col,kind='crochet',R=8,st=4,sh=.38,drop=None,fuzz=1,flat=1.,col2=None,org=None,shade=1,round_=0):
    """one soft piece of yarn or felt. R puffiness, st stitch size, both in css px"""
    R*=K; st*=K; ys,xs=np.where(m>8)
    if not len(ys): return
    pad=int(R*.8+8*K); y0,y1,x0,x1=max(0,ys.min()-pad),min(C.h,ys.max()+pad),max(0,xs.min()-pad),min(C.w,xs.max()+pad)
    M=m[y0:y1,x0:x1]; a=M.astype(np.float32)/255; Mb=cv2.copyMakeBorder((M>127).astype(np.uint8),1,1,1,1,cv2.BORDER_REPLICATE if y0==0 or x0==0 or x1==C.w or y1==C.h else cv2.BORDER_CONSTANT)
    d=cv2.distanceTransform(Mb,cv2.DIST_L2,5)[1:-1,1:-1]
    t=np.clip(d/R,0,1); H=R*np.sqrt(np.clip(1-(1-t)**2,0,1))*.78*flat; s=max(.8,R*.10); H=cv2.GaussianBlur(H,(0,0),s)
    Y,X=np.mgrid[y0:y1,x0:x1].astype(np.float32); ox,oy=org or ((x0+x1)/2,(y0+y1)/2); X-=ox; Y-=oy
    B,ti,z=bump(kind,X,Y,H,st); 
    Z=H+B; gx=cv2.Sobel(Z,cv2.CV_32F,1,0,ksize=3)/8; gy=cv2.Sobel(Z,cv2.CV_32F,0,1,ksize=3)/8
    n=1/np.sqrt(gx*gx+gy*gy+1); lam=(-gx*LT[0]-gy*LT[1]+LT[2])*n
    L=.50+.68*np.clip(lam*.82+.18,0,1); ao=(.50+.50*np.clip(z,0,1)**.7); edge=.80+.20*np.clip(d/(R*.55+1),0,1)
    c=col if not isinstance(col,str) else hx(col); base=np.broadcast_to(c,a.shape+(3,)) if c.ndim==1 else c[y0:y1,x0:x1]
    if round_:
        yy,xx=(Y/K/round_),(X/K/round_); L=L*np.clip(1.10-.30*np.clip(xx*.55+yy*.62+.12,-.3,1.2)-.10*(xx*xx+yy*yy),.55,1.2)
    I=(L*ao*edge*(.98+.12*ti)*1.17)[...,None]
    dark=base**1.35; px=dark*(1-np.clip(I,0,1))*.55+base*np.clip(I,0,1.25)**(1.0*shade); px=px+np.clip(I-1.02,0,1)*.45
    px+= (vnoise(*a.shape,1.4,5)*.016)[...,None]
    dst=C.a[y0:y1,x0:x1]
    dr=R*.22+1.2*K if drop is None else drop*K
    if sh: 
        S=cv2.GaussianBlur(a,(0,0),max(1,dr*.75)); S=cv2.warpAffine(S,np.float32([[1,0,int(dr*.25)],[0,1,int(dr*.8)]]),(S.shape[1],S.shape[0])); S2=cv2.GaussianBlur(a,(0,0),1.3*K*.7)
        k=np.clip(S*sh+S2*sh*.45,0,.8)[...,None]; dst*= (1-k*np.array([.92,.96,.86],np.float32))
    dst[:]=dst*(1-a[...,None])+np.clip(px,0,1)*a[...,None]
    if fuzz:
        cs,_=cv2.findContours((M>127).astype(np.uint8),cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE); F=np.zeros(a.shape,np.uint8)
        for q in cs:
            q=q[:,0,:].astype(np.float32); N=len(q)
            if N<12: continue
            ln=(1.0 if kind=='felt' else 1.9)*K*fuzz
            for i in rng.integers(0,N,int(N*.42*min(1.4,fuzz))):
                p=q[i]; tg=q[(i+3)%N]-q[i-3]; tg/=np.linalg.norm(tg)+1e-6; an=math.atan2(tg[1],tg[0])+rng.uniform(-2.6,2.6); l=ln*rng.uniform(.4,1.25); b=an+rng.uniform(-.9,.9)
                p1=p+l*.6*np.array([math.cos(an),math.sin(an)]); p2=p1+l*.6*np.array([math.cos(b),math.sin(b)])
                cv2.polylines(F,[np.round(np.array([p,p1,p2])*16).astype(np.int32)],False,int(rng.integers(50,140)),1,cv2.LINE_AA,4)
        f=(F.astype(np.float32)/255)[...,None]; lc=np.clip(base*1.06+.05,0,1); dst[:]=dst*(1-f)+lc*f
def rope(C,p,w,col,sh=.45,step=.42):
    """twisted yarn along a polyline (points in device px)"""
    w*=K; c=hx(col) if isinstance(col,str) else col
    seg=np.diff(p,axis=0); L=np.r_[0,np.cumsum(np.hypot(*seg.T))]; n=max(2,int(L[-1]/(w*step))); s=np.linspace(0,L[-1],n); q=np.stack([np.interp(s,L,p[:,i]) for i in(0,1)],1)
    x0,y0=np.maximum(0,(q.min(0)-w*3)).astype(int); x1,y1=(q.max(0)+w*3).astype(int)+1; dst=C.a[y0:y1,x0:x1]; h,W=dst.shape[:2]
    if h<2 or W<2:return
    m=np.zeros((h,W),np.uint8); cv2.polylines(m,[np.round((q-[x0,y0])*16).astype(np.int32)],False,255,max(1,int(w)),cv2.LINE_AA,4)
    S=np.roll(cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),w*.28),(int(w*.28)+1,int(w*.1)),(0,1))[...,None]; dst*=1-S*sh
    sc=255; buf=(np.clip(dst,0,1)*255).astype(np.uint8).copy()
    def e(pt,ax,an,cc): cv2.ellipse(buf,tuple(np.round((pt-[x0,y0])*16).astype(int).tolist()),tuple(np.round(np.array(ax)*16).astype(int).tolist()),an,0,360,tuple(float(v*255) for v in np.clip(cc,0,1)),-1,cv2.LINE_AA,4)
    for i in range(n):
        t=q[min(n-1,i+1)]-q[max(0,i-1)]; an=math.degrees(math.atan2(t[1],t[0]))+38
        e(q[i],(w*.60,w*.33),an,c*.60); e(q[i]+[-w*.02,-w*.03],(w*.54,w*.25),an,c*.94); e(q[i]+[-w*.08,-w*.12],(w*.32,w*.10),an,np.clip(c*1.12+.06,0,1))
    dst[:]=buf.astype(np.float32)/255
def stitches(C,p,ln=5,gap=4,w=1.5,col='#fff6e0',closed=False):
    if closed: p=np.r_[p,p[:1]]
    seg=np.diff(p,axis=0); L=np.r_[0,np.cumsum(np.hypot(*seg.T))]; tot=L[-1]; n=max(1,round(tot/((ln+gap)*K))); u=tot/n
    f=lambda s:np.array([np.interp(s,L,p[:,i]) for i in(0,1)])
    for i in range(n):
        a=(i+.5)*u-ln*K/2; rope(C,np.array([f(a+j*ln*K/4) for j in range(5)]),w,col,sh=.35)
def blanket(C,p,every=9,ln=5,w=1.3,col='#fff6e0',c=None):
    """edge stitches pointing inwards"""
    p=np.r_[p,p[:1]]; seg=np.diff(p,axis=0); L=np.r_[0,np.cumsum(np.hypot(*seg.T))]; n=round(L[-1]/(every*K)); area=np.sum(p[:-1,0]*p[1:,1]-p[1:,0]*p[:-1,1])
    for i in range(n):
        s=(i+.5)*L[-1]/n; a=np.array([np.interp(s,L,p[:,k]) for k in(0,1)]); b=np.array([np.interp(min(L[-1],s+4),L,p[:,k]) for k in(0,1)]); t=(b-a)/(np.linalg.norm(b-a)+1e-6); nn=np.array([-t[1],t[0]])*(1 if area>0 else -1)
        rope(C,np.array([a-nn*1.0*K,a+nn*ln*K]),w,col,sh=.3)
_f={}
def font(n,s,w=600):
    k=(n,s,w)
    if k not in _f:
        f=ImageFont.truetype(D+('Chango.ttf' if n=='c' else 'Fredok.ttf'),int(s*K))
        if n=='f':
            ax=f.get_variation_axes(); f.set_variation_by_axes([w if a['minimum']>=200 else 100 for a in ax])
        _f[k]=f
    return _f[k]
def tmask(C,t,x,y,f,anchor='mm'):
    i=Image.new('L',(C.w,C.h)); ImageDraw.Draw(i).text((x*K,y*K),t,font=f,fill=255,anchor=anchor); return np.array(i)
def text(C,t,x,y,s,col,n='f',w=600,anchor='mm',sh=0):
    m=tmask(C,t,x,y,font(n,s,w),anchor).astype(np.float32)[...,None]/255
    if sh: C.a*=1-np.roll(cv2.GaussianBlur(m[...,0],(0,0),2.2),(4,1),(0,1))[...,None]*sh
    C.a[:]=C.a*(1-m)+hx(col)*m
def felt_text(C,t,x,y,s,col,R=2.6,anchor='mm',drop=2,sh=.45,kind='felt',st=2): piece(C,tmask(C,t,x,y,font('c',s),anchor),col,kind,R=R,st=st,sh=sh,drop=drop,fuzz=.7)
def button(C,cx,cy,r,col,thread='#fff6e0',holes=4):
    piece(C,mfill(C,[ell(cx,cy,r,r)]),col,'felt',R=r*.28,sh=.5,drop=r*.16,fuzz=0); c=hx(col)
    y0,y1,x0,x1=int((cy-r)*K),int((cy+r)*K),int((cx-r)*K),int((cx+r)*K); 
    Y,X=np.mgrid[y0:y1,x0:x1]; rr_=np.hypot(X-cx*K,Y-cy*K)/(r*K); an=((X-cx*K)*LT[0]+(Y-cy*K)*LT[1])/(rr_*r*K+1e-6)
    g=np.exp(-((rr_-.70)/.055)**2)*.22*-an+np.exp(-((rr_-.86)/.05)**2)*.30*an; C.a[y0:y1,x0:x1]=np.clip(C.a[y0:y1,x0:x1]+g[...,None],0,1)
    o=r*.25; H=[(-o,-o),(o,-o),(o,o),(-o,o)] if holes==4 else [(-o,0),(o,0)]
    for a,b in H:
        m=mfill(C,[ell(cx+a,cy+b,r*.12,r*.12)]).astype(np.float32)[...,None]/255; C.a[:]=C.a*(1-m)+c*.32*m
    for i,j in(((0,2),(1,3)) if holes==4 else((0,1),)): rope(C,np.array([[cx+H[i][0],cy+H[i][1]],[cx+H[j][0],cy+H[j][1]]],np.float32)*K,r*.15,thread)
def bead(C,cx,cy,r,col='#241722',hl=1):
    m=mfill(C,[ell(cx,cy,r*1.12,r*1.12)]).astype(np.float32)[...,None]/255; s=cv2.GaussianBlur(m[...,0],(0,0),r*K*.3)[...,None]; C.a*=1-s*.35
    m=mfill(C,[ell(cx,cy,r,r)]).astype(np.float32)[...,None]/255; Y,X=np.ogrid[:C.h,:C.w]; g=np.clip(1-np.hypot((X-(cx+r*.25)*K),(Y-(cy+r*.45)*K))/(r*K*1.1),0,1)[...,None]
    C.a[:]=C.a*(1-m)+np.clip(hx(col)+g*np.array([.30,.18,.22]),0,1)*m
    for dx,dy,q,o in((-.32,-.36,.30,1),(.34,.34,.13,.7)):
        m=mfill(C,[ell(cx+dx*r,cy+dy*r,q*r,q*r)]).astype(np.float32)[...,None]/255*o*hl; C.a[:]=C.a*(1-m)+m
CATS={'biscuit':dict(f='#f39a3c',d='#c9651c',b='#ffe6bd',p='stripes',e='dot'),'pudge':dict(f='#a3adbf',d='#6b7690',b='#f0f2f6',p='stripes',e='dot',a='glasses'),'dumpling':dict(f='#fbf0df',d='#dcc4a4',b='#ffffff',p='plain',e='sleepy'),'mochi':dict(f='#fdf5ea',d='#f0913a',b='#ffffff',p='patches',e='big'),'wobbles':dict(f='#4a475c',d='#2d2a3b',b='#ffffff',p='tux',e='dot',a='bow')}
BODY='M50 17C61 16 68 19 73 24C79 31 80 39 81 46C93 54 98 68 95 80C92 93 74 97 50 97C26 97 8 93 5 80C2 68 7 54 19 46C20 39 21 31 27 24C32 19 39 16 50 17Z'
def cat(C,id,x,y,s,st=None,fz=1):
    """x,y top left, s size in css px"""
    c=CATS[id]; k=s/100; st=st or max(2.5,s*.052); P=lambda d:mfill(C,poly(d,x,y,k)); E=lambda *a:mfill(C,[ell(x+a[0]*k,y+a[1]*k,a[2]*k,a[3]*k,*(a[4:]))]); org=((x+50*k)*K,(y+57*k)*K)
    rl=lambda d,w,col,sh=.3:[rope(C,p,w*k,col,sh) for p in poly(d,x,y,k)]
    piece(C,mline(C,poly('M86 88C101 90 107 74 97 67',x,y,k),11*k),c['d'],'crochet',R=6*k,st=st*.85,fuzz=fz)
    for d,i in(('M24 36C20 20 21 10 25 6C33 8 42 14 46 21Z','M29 25C27 18 27 14 28 12C32 14 36 17 38 21Z'),('M76 36C80 20 79 10 75 6C67 8 58 14 54 21Z','M71 25C73 18 73 14 72 12C68 14 64 17 62 21Z')):
        piece(C,P(d),c['f'],'crochet',R=6*k,st=st*.85,fuzz=fz); piece(C,P(i),'#ff98a6','felt',R=2*k,sh=.25,drop=.6*k,fuzz=.5*fz)
    B=P(BODY); piece(C,B,c['f'],'crochet',R=40*k,st=st,org=org,fuzz=fz,sh=.5,drop=3*k,round_=48*k)
    cl=lambda m:np.minimum(m,B)
    if c['p']=='patches':
        piece(C,cl(P('M52 15C61 14 70 19 75 24C80 30 82 38 82 47C70 47 57 36 52 15Z')),c['d'],'crochet',R=5*k,st=st*.9,sh=.25,drop=.7*k,fuzz=.6*fz); piece(C,cl(P('M3 74C6 62 13 54 20 52C31 60 27 78 8 87C4 82 3 78 3 74Z')),'#5a4a55','crochet',R=5*k,st=st*.9,sh=.25,drop=.7*k,fuzz=.6*fz)
    if c['p']=='tux': piece(C,P('M50 42C60 53 75 62 75 78C75 91 62 94 50 94C38 94 25 91 25 78C25 62 40 53 50 42Z'),c['b'],'crochet',R=16*k,st=st*.92,sh=.25,drop=.9*k,fuzz=.7*fz,org=org,round_=60*k); piece(C,E(50,48,12.5,8.5),c['b'],'crochet',R=6*k,st=st*.75,sh=0,fuzz=.5*fz)
    else: piece(C,E(50,77,28,17.5),c['b'],'crochet',R=16*k,st=st*.92,sh=.25,drop=.9*k,fuzz=.7*fz,org=org)
    if c['p']=='stripes':
        for d in('M50 19V29','M41 20.500L42.500 28','M59 20.500L57.500 28','M8 64L19 67','M6 75L17 76.500','M92 64L81 67','M94 75L83 76.500'): rl(d,4.6,c['d'])
    for a in(33,67): piece(C,E(a,95,10,5.6),c['b'],'crochet',R=5*k,st=st*.8,fuzz=.8*fz,sh=.45,drop=1.4*k)
    for a in(25.5,74.5): piece(C,E(a,49,5,3.4),'#ff9aa8','felt',R=1.6*k,sh=.18,drop=.4*k,fuzz=.5*fz)
    for a in(37,63):
        if c['e']=='sleepy': rl(f'M{a-6.5} 41Q{a} 34.500 {a+6.5} 41',2.7,'#3a2434'); rl(f'M{a-3.5} 43.500Q{a} 46 {a+3.5} 43.500',1.6,'#3a2434')
        elif id=='wobbles': bead(C,x+a*k,y+40*k,6*k,'#ffe9a6',0); bead(C,x+a*k,y+40*k,3.6*k)
        else: bead(C,x+a*k,y+40*k,(6.6 if c['e']=='big' else 5.3)*k)
    piece(C,P('M46.500 45.500Q50 44 53.500 45.500Q53 49 50 50.500Q47 49 46.500 45.500Z'),'#e8697c','felt',R=1.8*k,sh=.3,drop=.5*k,fuzz=.3)
    rl('M50 50.500V52.500Q46.500 57 42.500 53',1.7,'#3a2434'); rl('M50 52.500Q53.500 57 57.500 53',1.7,'#3a2434')
    if c.get('a')=='glasses':
        for a in(37,63): rl('M%g 40A9 9 0 1 1 %g 40A9 9 0 1 1 %g 40'%(a-9.2,a+9.2,a-9.2),2.1,'#2e5a7e')
        rl('M46 38.500Q50 36 54 38.500',2.1,'#2e5a7e')
    if c.get('a')=='bow':
        for d in('M50 63L36 56.500Q33 63 36 70Z','M50 63L64 56.500Q67 63 64 70Z'): piece(C,P(d),'#e2453f','knit',R=4*k,st=st*.7,drop=k)
        piece(C,E(50,63,3.8,4.2),'#c22f35','felt',R=3*k,drop=.8*k)
