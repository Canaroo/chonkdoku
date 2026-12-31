"""Draws soft things: puffs up a flat shape, covers it in stitches, lights it and adds fuzz. Sizes are in css px; K is the pixel scale."""
import os,re
import numpy as np, cv2, math
from svgelements import Path
from PIL import Image, ImageDraw, ImageFont
D=os.path.dirname(os.path.abspath(__file__))+'/'
K=3; OX=0; rng=np.random.default_rng(7); cv2.setNumThreads(1)
def pt(a): return (np.asarray(a,np.float32)+np.array([OX,0],np.float32))*K
def hx(c): return np.array([int(c[i:i+2],16)/255 for i in(1,3,5)],np.float32)
def mix(a,b,t): return hx(a)*(1-t)+hx(b)*t if isinstance(a,str) else a*(1-t)+b*t
class Cv:
    def __init__(s,w,h): s.w,s.h=round(w*K),round(h*K); s.a=np.zeros((s.h,s.w,3),np.float32)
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
        if len(q) and pts: pts.append(q[-1].end or q[0].end); out.append(pt([[ox+p.x*k,oy+p.y*k] for p in pts if p is not None]))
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
    return pt(np.stack([cx+x*c-y*s,cy+x*s+y*c],1))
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
    if kind=='purl':
        q=v/(st*.62); d=np.sqrt(np.abs(np.sin(q*math.pi))); al=X/(st*.85)+.5*np.floor(q); z=d*(.7+.3*np.abs(np.sin(al*math.pi))); h=np.sin(np.floor(al)*12.9+np.floor(q)*78.2)*43758.5; return z*st*.32,h-np.floor(h),z
    if kind=='cable':
        s=st*2.3; u=(X/s)%1-.5; ph=v/(st*2.2); a1=.24*np.sin(ph*math.pi*2/2); z=np.zeros_like(X); tw=np.zeros_like(X)
        for sg,o in((1,0),(-1,.08)):
            z1=np.sqrt(np.clip(1-((u-sg*a1)/.23)**2,0,None))*(.80+.20*np.cos(ph*math.pi*2/2+(0 if sg>0 else math.pi))); z=np.maximum(z,z1)
        z=np.maximum(z,.18)*(.86+.14*np.sin((v+np.abs(u)*s*1.4)/st*7)); return z*st*.62,np.full_like(X,.5),np.clip(z,0,1)
    if kind=='check':
        s=st*1.65; a=((np.floor(X/s)+np.floor(v/s))%2)>0; u=(X/s)%1-.5; q=(v/s)%1-.5; dome=np.sqrt(np.clip(1-(u*1.9)**4-(q*1.9)**4,0,None)); z=np.where(a,dome,.34+.30*np.abs(np.sin(X/st*5))*np.abs(np.sin(v/st*5))); return z*st*.42,np.where(a,.8,.2),np.clip(z,0,1)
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
    k=(n,s,w,K)
    if k not in _f:
        f=ImageFont.truetype(D+('Chango.ttf' if n=='c' else 'Fredoka.ttf'),int(s*K))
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
    y0,y1,x0,x1=max(0,int((cy-r)*K)),min(C.h,int((cy+r)*K)),max(0,int((cx+OX-r)*K)),min(C.w,int((cx+OX+r)*K)); cx+=OX
    if x1<=x0 or y1<=y0: return
    Y,X=np.mgrid[y0:y1,x0:x1]; rr_=np.hypot(X-cx*K,Y-cy*K)/(r*K); an=((X-cx*K)*LT[0]+(Y-cy*K)*LT[1])/(rr_*r*K+1e-6)
    g=np.exp(-((rr_-.70)/.055)**2)*.22*-an+np.exp(-((rr_-.86)/.05)**2)*.30*an; C.a[y0:y1,x0:x1]=np.clip(C.a[y0:y1,x0:x1]+g[...,None],0,1)
    cx-=OX; o=r*.25; H=[(-o,-o),(o,-o),(o,o),(-o,o)] if holes==4 else [(-o,0),(o,0)]
    for a,b in H:
        m=mfill(C,[ell(cx+a,cy+b,r*.12,r*.12)]).astype(np.float32)[...,None]/255; C.a[:]=C.a*(1-m)+c*.32*m
    for i,j in(((0,2),(1,3)) if holes==4 else((0,1),)): rope(C,pt([[cx+H[i][0],cy+H[i][1]],[cx+H[j][0],cy+H[j][1]]]),r*.15,thread)
def bead(C,cx,cy,r,col='#241722',hl=1):
    m=mfill(C,[ell(cx,cy,r*1.12,r*1.12)]).astype(np.float32)[...,None]/255; s=cv2.GaussianBlur(m[...,0],(0,0),r*K*.3)[...,None]; C.a*=1-s*.35
    m=mfill(C,[ell(cx,cy,r,r)]).astype(np.float32)[...,None]/255; Y,X=np.ogrid[:C.h,:C.w]; g=np.clip(1-np.hypot((X-(cx+OX+r*.25)*K),(Y-(cy+r*.45)*K))/(r*K*1.1),0,1)[...,None]
    C.a[:]=C.a*(1-m)+np.clip(hx(col)+g*np.array([.30,.18,.22]),0,1)*m
    for dx,dy,q,o in((-.32,-.36,.30,1),(.34,.34,.13,.7)):
        m=mfill(C,[ell(cx+dx*r,cy+dy*r,q*r,q*r)]).astype(np.float32)[...,None]/255*o*hl; C.a[:]=C.a*(1-m)+m

def grow(m,css): k=max(1,int(round(css*K))); return cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*k+1,2*k+1)))
def sprite(w,h,k,draw,seed=7):
    """draw on black and on white: the difference is the see-through part"""
    global K,OX,rng; K=k; OX=0; o=[]
    for bg in(0,1): rng=np.random.default_rng(seed); C=Cv(w,h); C.a[:]=bg; draw(C); o.append(np.clip(C.a,0,1).copy())
    a=np.clip(1-(o[1]-o[0]).mean(2),0,1); rgb=np.where(a[...,None]>.004,o[0]/np.maximum(a[...,None],.004),0); return Image.fromarray((np.clip(np.dstack([rgb,a]),0,1)*255+.5).astype('u1'),'RGBA')
import xml.etree.ElementTree as ET
from svgelements import Circle,Ellipse,Rect
OUT='#3a2434'
def yarnify(C,svg,x=0,y=0,k=1,st=5,kinds=('crochet',),skip=()):
    """turn a flat drawing into yarn: filled shapes become stuffed pieces, lines become twisted yarn"""
    n=[0]
    def walk(e,a):
        a={**a,**e.attrib}; t=e.tag
        if a.get('class') in skip: return
        if t in('g','svg'):
            for q in e: walk(q,{z:v for z,v in a.items() if z not in('id',)})
            return
        f=lambda z,d=0: float(e.attrib.get(z,d))
        d=e.attrib['d'] if t=='path' else (Circle(f('cx'),f('cy'),f('r')) if t=='circle' else Ellipse(f('cx'),f('cy'),f('rx'),f('ry')) if t=='ellipse' else Rect(f('x'),f('y'),f('width'),f('height'),f('rx'),f('rx'))).d()
        ps=poly(d,x,y,k); fill,sk,w=a.get('fill','#000'),a.get('stroke','none'),float(a.get('stroke-width',1)); op=float(a.get('opacity',1))*float(a.get('fill-opacity',1))
        if not ps: return
        fl=len(fill)==4 and '#'+''.join(c*2 for c in fill[1:]) or fill
        if fill!='none' and op>.3:
            m=mfill(C,ps); b=np.concatenate(ps); sz=min(np.ptp(b[:,0]),np.ptp(b[:,1]))/K; old=C.a.copy() if op<1 else None
            if sz>.6*st:
                if sz<st*3.2: piece(C,m,fl,'felt',R=max(.8,sz*.3),drop=max(.4,sz*.06),sh=.35,fuzz=.5)
                else: piece(C,m,fl,kinds[n[0]%len(kinds)],R=min(sz*.34,st*3.4),st=st,sh=.42,drop=st*.35,fuzz=.7); n[0]+=1
            if old is not None: C.a[:]=old*(1-op)+C.a*op
        if sk!='none' and (fill=='none' or sk!=OUT):
            sk='#6b4a3a' if sk==OUT and w>=4 else '#'+''.join(c*2 for c in sk[1:]) if len(sk)==4 else sk
            for p in ps: rope(C,p,max(1.6*k,w*k*1.05),sk,sh=.35)
    def once(m): # browsers keep the first of two equal attributes, the xml reader stops
        seen=set(); return re.sub(r'\s([\w-]+)="[^"]*"',lambda q:'' if q[1] in seen else (seen.add(q[1]) or q[0]),m[0])
    walk(ET.fromstring('<svg>'+re.sub(r'<\w[^>]*>',once,svg)+'</svg>'),{})
