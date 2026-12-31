from yarn import *
INK='#3a2030'; CREAM='#fff3dc'
SV=dict(back='M20 6L10 16L20 26',redo='M25 9A11 11 0 1 0 27 17M26 3V10H19',undo='M11 7L5 13L11 19M6 13H20A6 6 0 0 1 20 25H14',gear='M5 9H27M5 23H27',home='M4 15L16 5L28 15M8 13V27H24V13',map='M7 26C2 16 20 20 16 12C14 7 22 4 26 7',cat='M7 27C4 18 5 10 6 5L12 10H20L26 5C27 10 28 18 25 27ZM12 17V18.5M20 17V18.5',room='M5 27V16A3 3 0 0 1 11 16V20H21V16A3 3 0 0 1 27 16V27ZM9 13V8A3 3 0 0 1 12 5H20A3 3 0 0 1 23 8V13',book='M16 8C12 5 7 5 4 6V25C8 24 12 24 16 27C20 24 24 24 28 25V6C25 5 20 5 16 8ZM16 8V26')
HEART='M16 28C2 19 2 6 10 5C14 5 16 9 16 9C16 9 18 5 22 5C30 6 30 19 16 28Z'
def icon(C,n,x,y,s,col,w=4):
    k=s/32
    for p in poly(SV[n],x-s/2,y-s/2,k): rope(C,p,w*k,col,sh=.35)
    if n=='gear':
        for a,b in((20,9),(11,23)): button(C,x-s/2+a*k,y-s/2+b*k,4.4*k,col,INK,2)
def pad(C,x,y,w,h,r,col,R=7,thread=CREAM,inset=5,st=True,kind='felt',drop=3.2,**kw):
    piece(C,mfill(C,[rr(x,y,w,h,r)]),col,kind,R=R,drop=drop,sh=.5,flat=.75,**kw)
    if st: stitches(C,rr(x+inset,y+inset,w-2*inset,h-2*inset,max(2,r-inset)),4.6,3.6,1.35,thread,closed=True)
def curtain(C,c1,c2,h=None,f=17,seed=3):
    h=h or C.h; Y,X=np.mgrid[0:h,0:C.w].astype(np.float32); x=X/K; y=Y/K
    p=x/f+.9*vnoise(1,C.w,160,seed)[0][None,:]+.10*np.sin(y/170+x/60)
    s=.5+.5*np.sin(p*math.pi*2/2.6); s2=.5+.5*np.sin(p*math.pi*2/1.07+1.3); L=.66+.36*s**1.4+.11*s2
    t=(Y/h)[...,None]; base=hx(c1)*(1-t)+hx(c2)*t; g=.02*np.sin(X*1.6)+.02*np.sin(Y*1.6)+.018*vnoise(h,C.w,1.3,8)+.02*np.repeat(vnoise(1,C.w,2.0,9),h,0)
    C.a[:h]=np.clip(base*(L+g)[...,None]+np.clip(L-1.0,0,1)[...,None]*.22,0,1)
def vig(C,k=.30):
    Y,X=np.ogrid[:C.h,:C.w]; q=((X/C.w-.5)**2*1.2+(Y/C.h-.46)**2*.9); C.a*=(1-k*np.clip(q*2.2-.18,0,1))[...,None]
def cloud(C,x,y,k,string=True):
    if string: 
        for a in(20,66): rope(C,np.array([[x+a*k,-4],[x+a*k,y+8*k]],float)*K,.9,'#f3ead8',sh=.25)
    ps=poly('M4 30Q-8 30 0 18Q4 8 18 12Q26 -4 44 4Q56 -4 66 10Q84 8 84 22Q90 30 78 30Z',x,y,k); piece(C,mfill(C,ps),'#fffdf8','felt',R=9*k,drop=4*k,sh=.4); blanket(C,ps[0][::1],8*k+1.5,4.2*k,1.1*max(.8,k),'#e2a95f')
