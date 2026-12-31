from common import *
C=Cv(390,844); curtain(C,'#1b66d6','#3c9cf0')
def star(x,y,r,c):
    rope(C,np.array([[x,-4],[x,y]],float)*K,.8,'#f3ead8',sh=.2)
    p=np.array([[x+(r if i%2==0 else r*.52)*math.sin(i*math.pi/5),y-(r if i%2==0 else r*.52)*math.cos(i*math.pi/5)] for i in range(10)],np.float32)*K; m=mfill(C,[p]); m=cv2.dilate(m,np.ones((5,5),np.uint8)); piece(C,m,c,'felt',R=4,drop=3,sh=.4)
star(28,232,13,'#ffd84f'); star(80,268,9,'#fff1c4'); star(305,196,9,'#fff1c4')
# the moon: a big crocheted ball with a bite taken out, hung on yarn
cx,cy,r=195,300,92
rope(C,np.array([[cx,-4],[cx,cy-r+4]],float)*K,1.6,'#f3ead8',sh=.3)
g=np.clip(1-np.hypot(*(np.mgrid[0:C.h,0:C.w][::-1]/K-np.array([cx,cy])[:,None,None]))/170,0,1)[...,None]**1.6; C.a+=g*hx('#ffe9a0')*.42
full=mfill(C,[ell(cx,cy,r,r)]); bite=np.zeros_like(full)
for a,b,q in((cx+66,cy-52,44),(cx+92,cy-6,34),(cx+22,cy-88,26)): bite=np.maximum(bite,mfill(C,[ell(a,b,q,q)]))
moon=np.minimum(full,255-bite); piece(C,moon,'#ffd547','crochet',R=52,st=8.6,org=(cx*K,cy*K),drop=7,sh=.42,round_=100)
for a,b,q in((-40,-34,15),(-8,38,19),(-56,24,9),(34,56,9),(-6,-14,8)): piece(C,np.minimum(mfill(C,[ell(cx+a,cy+b,q,q*.92)]),moon),'#f0b02f','crochet',R=6,st=6,drop=.8,sh=.25,fuzz=.5)
cloud(C,-22,322,1.05); cloud(C,306,262,.85); cloud(C,300,232,.0001) if 0 else None
# quilted hills
def hill(d,col,th,kind='felt',st=5):
    ps=poly(d); piece(C,mfill(C,ps),col,kind,R=9,st=st,drop=4,sh=.4,flat=.7); return ps[0]
def under(d,dy,col='#cfe6ff'): 
    p=np.concatenate([q for q in poly(d)]); p[:,1]+=dy*K; p=p[(p[:,0]>-5)&(p[:,0]<C.w+5)]; stitches(C,p,5.5,4.5,1.4,col)
hill('M-10 470C40 430 90 432 140 468C190 500 240 440 300 440C340 440 370 456 400 470V640H-10Z','#2a63b4',0); under('M-10 470C40 430 90 432 140 468C190 500 240 440 300 440C340 440 370 456 400 470',8)
# knitted houses
def house(x,y,w,h,wall,roof,kind='knit',win=((.5,.45),),aw=None,ch=False):
    if ch: piece(C,mfill(C,[rr(x+w*.70,y-w*.46,w*.16,w*.42,2)]),'#b5523f','garter',R=4,st=4.5,drop=2)
    piece(C,mfill(C,[rr(x,y,w,h,5)]),wall,kind,R=10,st=6,drop=4,sh=.45,flat=.7)
    ps=poly(f'M{x-w*.14} {y+7}Q{x+w*.3} {y-w*.22} {x+w/2} {y-w*.56}Q{x+w*.7} {y-w*.22} {x+w*1.14} {y+7}Q{x+w/2} {y+15} {x-w*.14} {y+7}Z'); piece(C,mfill(C,ps),roof,'garter',R=9,st=6,drop=3,sh=.45)
    for a,b in win:
        X,Y=x+w*a,y+h*b; piece(C,mfill(C,[rr(X-9,Y-10,18,20,4)]),'#ffe27a','felt',R=3,drop=1,fuzz=.4)
        rope(C,np.array([[X,Y-10],[X,Y+10]],float)*K,1.5,'#b06a2c'); rope(C,np.array([[X-9,Y],[X+9,Y]],float)*K,1.5,'#b06a2c')
        stitches(C,rr(X-10,Y-11,20,22,4),3,2.4,1.2,'#fff3dc',closed=True)
    if aw:
        for i in range(6): piece(C,mfill(C,[rr(x+4+i*(w-8)/6,y+h*aw,(w-8)/6+.5,17,6)]),'#ef5f55' if i%2==0 else '#fff6e6','felt',R=3,drop=1.6)
house(38,436,58,110,'#58b7a4','#e8795c',win=((.5,.24),)); house(284,424,84,120,'#f4c583','#d6525c',win=((.27,.24),(.73,.24)),aw=.40,ch=True)
for i,(a,b,q) in enumerate(((349,372,6),(355,356,7.5),(364,338,9))): piece(C,mfill(C,[ell(a,b,q,q*.9)]),'#fffaf0','moss',R=6,st=3.5,drop=1.5,sh=.25,fuzz=1.6)
# a yarn tree
rope(C,np.array([[143,520],[143,452]],float)*K,8,'#8a5230'); 
for y,w in((458,30),(444,25),(431,18)): piece(C,mfill(C,[ell(143,y,w,10)]),'#5dae55' if w!=25 else '#7cc765','garter',R=8,st=4.6,drop=2.5)
for a,b,c in((130,456,'#ef5f55'),(153,442,'#ffd84f')): button(C,a,b,4.2,c)
G='M-10 520Q195 484 400 520'; hill(G+'V860H-10Z','#b34a63',0,'crochet',9.5); under(G,9,'#ffd9c9')
# little felt flowers and buttons in the grass
for a,b,c in((22,534,'#ffd84f'),(369,532,'#fff3dc')):
    for i in range(5): piece(C,mfill(C,[ell(a+5.2*math.cos(i*1.257),b+5.2*math.sin(i*1.257),4,4)]),c,'felt',R=2,drop=.8,fuzz=.4)
    button(C,a,b,3.4,'#ef7f3e' if c!='#ffd84f' else '#ef5f55',holes=2)
for n,x in(('biscuit',22),('dumpling',138),('mochi',254)): cat(C,n,x,452,114)
# title: puffy crocheted letters
f=font('c',46); W=[f.getlength(ch)/K for ch in 'Chonkdoku']; x=195-sum(W)/2
cols=['#ffd84f','#ff8a5c','#fff3dc','#7fd06a','#ffd84f','#ff8fb0','#fff3dc','#ff8a5c','#ffd84f']
for i,ch in enumerate('Chonkdoku'):
    m=cv2.dilate(tmask(C,ch,x,106+(-3 if i%2 else 2),f,'ls'),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7))); piece(C,m,'#1c3f86','felt',R=2,drop=2.5,sh=.5,fuzz=.4)
    piece(C,tmask(C,ch,x,106+(-3 if i%2 else 2),f,'ls'),cols[i],'crochet',R=6,st=4.1,drop=1.2,sh=.3,fuzz=.7); x+=W[i]
pad(C,62,122,266,32,16,'#fff3dc',R=4,st=False,drop=2); blanket(C,rr(62,122,266,32,16),9,4,1.1,'#ef7f3e'); text(C,'Who took a bite out of the moon?',195,138,15.5,INK,w=600)
pad(C,14,168,112,42,21,'#2f55a4',R=5,thread='#ffd84f',inset=3.6); cat(C,'biscuit',20,171,34,st=2.6,fz=.5); text(C,'Tester',86,189,16,'#fff8ea',w=600)
pad(C,337,168,42,42,21,'#2f55a4',R=5,thread='#ffd84f',inset=3.6); icon(C,'gear',358,189,21,'#fff8ea',3.6)
# buttons
pad(C,20,596,350,78,28,'#ff7a66',R=11,inset=6,drop=6); felt_text(C,'Keep going',195,626,23,'#fff6e2',R=2.2,drop=1.4); text(C,'Blanket Fort, level 2',195,653,15,'#4a1522',w=600)
for a in(46,344): button(C,a,635,9,'#fff3dc','#d8503f')
pad(C,20,692,168,54,24,'#ffd257',R=9,thread='#b5662a',inset=5.5,drop=5); felt_text(C,'Daily',104,718,17,'#5a2a1c',R=1.6,drop=.8,sh=.2)
pad(C,202,692,168,54,24,'#8fd3c2',R=9,thread='#1f6a5e',inset=5.5,drop=5); felt_text(C,'Top Cats',270,718,15.5,'#173f42',R=1.5,drop=.8,sh=.2); pad(C,322,706,38,26,12,'#ff7a66',R=4,st=False,drop=1.2); text(C,'#5',341,719,14,'#4a1522',n='c')
text(C,'Version 1.1',195,762,12.5,'#ffe9df',sh=.3)
# nav: a denim pocket strip
pad(C,-12,776,414,90,6,'#24508f',R=6,st=False,drop=-3); stitches(C,np.array([[-4,784],[394,784]],float)*K,6,4.5,1.6,'#ffc76a')
for i,(n,t) in enumerate((('home','Home'),('map','Levels'),('cat','Cats'),('room','Room'),('book','Tricks'))): 
    c='#ffd84f' if i==0 else '#dbeaff'; icon(C,n,39+i*78,804,25,c,4.2); text(C,t,39+i*78,829,13.5,c,w=600)
vig(C,.22); C.save(D+'yarn-home.png')
