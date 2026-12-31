from common import *
from itertools import permutations
R0=['OOOYBBY','OYOYYBY','GYYYYYY','GPWWKKY','GPPPKYY','GGPPPPP','PPPPPPP']; n=7
SOL=[s for s in permutations(range(n)) if all(abs(s[i]-s[i+1])>1 for i in range(n-1)) and len({R0[r][s[r]] for r in range(n)})==n]; print(SOL); s=SOL[0]
C=Cv(390,844); curtain(C,'#d8524f','#8f2b4c',f=22,seed=5)
# blanket fort: swagged knit blanket up top, bunting, cushions below
ps=poly('M-10 -10H400V96Q330 142 262 108Q195 150 128 108Q60 142 -10 96Z'); piece(C,mfill(C,ps),'#a83350','crochet',R=9,st=9,drop=6,sh=.5,flat=.6)
p=poly('M-10 88Q60 134 128 100Q195 142 262 100Q330 134 400 88')[0]; stitches(C,p,6,4.5,1.7,'#ffd9a0')
for a,b in((128,107),(262,107)): button(C,a,b,9,'#ffd257','#a83350')
for i in range(8):
    x=14+i*51.5; y=149+7*math.sin(i*1.35)
    q=np.array([[x-15,y-4],[x+17,y-4],[x+1,y+20]],np.float32)*K; m=cv2.dilate(mfill(C,[q]),np.ones((5,5),np.uint8)); piece(C,m,['#ffd257','#6cc2ee','#8fd06e','#ff9a5c','#fff3dc','#b79ae8','#ff9ab8','#7fd6c0'][i],['knit','felt','moss','felt','garter','felt','knit','felt'][i],R=4,st=4,drop=3,sh=.4)
rope(C,np.array([[x,145+7*math.sin((x-14)/51.5*1.35)] for x in range(-8,400,6)],float)*K,2.4,'#fff3dc')
# top bar
icon(C,'back',30,34,28,'#fff3dc',5); felt_text(C,'Level 2',60,28,21,'#fff6e2',R=2,anchor='lm',drop=1.6); text(C,'Blanket Fort',61,50,14.5,'#ffe3d3',anchor='lm',sh=.4)
for i in range(3): piece(C,mfill(C,poly(HEART,243+i*30,14,.86)),'#ff5a5f','crochet',R=8,st=3.6,drop=1.8,sh=.45,fuzz=.7)
icon(C,'gear',360,31,25,'#fff3dc',3.6)
# board: quilted cotton with a blanket-stitched edge
bx,by,bw=8,186,374; piece(C,mfill(C,[rr(bx,by,bw,bw,20)]),'#fff4de','felt',R=9,drop=8,sh=.55,flat=.8,fuzz=.8); blanket(C,rr(bx,by,bw,bw,20),9.5,5,1.5,'#ef7f3e')
g0x,g0y,cs=17,195,356/7
COL=dict(O='#f58a1f',Y='#ffd640',B='#46b0f5',G='#72c25c',P='#8d6fd6',W='#d5deea',K='#f28db6'); KIND=dict(O='rib',Y='crochet',B='garter',G='moss',P='knit',W='basket',K='crochet')
at=lambda r,c:R0[r][c] if 0<=r<n and 0<=c<n else None
for k in COL: # felt backing under each patch joins its tiles into one shape
    qs=[]
    for r in range(n):
        for c in range(n):
            if R0[r][c]!=k: continue
            e=[1.2 if at(r+a,c+b)!=k else -2 for a,b in((-1,0),(0,1),(1,0),(0,-1))]; qs.append((g0x+c*cs+e[3],g0y+r*cs+e[0],cs-e[1]-e[3],cs-e[0]-e[2]))
    m=np.zeros((C.h,C.w),np.uint8)
    for x,y,w,h in qs: m=np.maximum(m,mfill(C,[rr(x,y,w,h,1.5)]))
    e=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(27,27)); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,e); m=cv2.GaussianBlur(m,(0,0),1); piece(C,m,mix('#000000',COL[k],.74),'felt',R=3,drop=2.4,sh=.42,fuzz=.5,flat=.6)
for r in range(n):
    for c in range(n):
        k=R0[r][c]; e=[4 if at(r+a,c+b)!=k else 1.9 for a,b in((-1,0),(0,1),(1,0),(0,-1))]; x,y=g0x+c*cs,g0y+r*cs
        piece(C,mfill(C,[rr(x+e[3],y+e[0],cs-e[1]-e[3],cs-e[0]-e[2],8)]),COL[k],KIND[k],R=7,st=5.6,flat=.75,drop=1.3,sh=.35,fuzz=.55,org=((g0x+178)*K,(g0y+178)*K))
for r in range(n):
    for c in range(n):
        x,y=g0x+c*cs,g0y+r*cs
        if at(r,c+1)==R0[r][c]: stitches(C,np.array([[x+cs,y+8],[x+cs,y+cs-8]])*K,5,4,1.4,'#fffaf0')
        if at(r+1,c)==R0[r][c]: stitches(C,np.array([[x+8,y+cs],[x+cs-8,y+cs]])*K,5,4,1.4,'#fffaf0')
ID=dict(O='biscuit',Y='wobbles',B='mochi',G='dumpling',P='pudge',W='wobbles',K='biscuit'); 
seated=[r for r in range(n) if R0[r][s[r]] in 'BWG'][:3]; placed=[(r,s[r]) for r in seated]
for r in range(n):
    for c in range(n):
        if (r,c) in placed or c==s[r]: continue
        if not any(r==a or c==b or max(abs(r-a),abs(c-b))==1 or R0[r][c]==R0[a][b] for a,b in placed): continue
        x,y=g0x+(c+.5)*cs,g0y+(r+.5)*cs; q=8.6; j=rng.uniform(-1.2,1.2,4); col='#5a2a3c' if R0[r][c] in 'YWGKOB' else '#fff3dc'
        rope(C,np.array([[x-q+j[0],y-q],[x+q,y+q+j[1]]])*K,4.4,col,sh=.5); rope(C,np.array([[x+q,y-q+j[2]],[x-q+j[3],y+q]])*K,4.4,col,sh=.5)
for r,c in placed: cat(C,ID[R0[r][c]],g0x+c*cs+1.5,g0y+r*cs+.5,48,st=3,fz=.55)
# who has a seat: little pockets on the blanket's edge
order='OYBGPWK'
for i,k in enumerate(order):
    x=21+i*50.5; y=66; on=any(R0[a][b]==k for a,b in placed)
    if on: pad(C,x,y,44,44,11,COL[k],R=5,kind=KIND[k],st=False,drop=2); blanket(C,rr(x,y,44,44,11),7.5,3.4,1.2,'#fffaf0'); cat(C,ID[k],x+4.5,y+4,35,st=2.6,fz=.4)
    else: 
        pad(C,x,y,44,44,11,'#8a2743',R=4,thread='#d88a94',inset=3,drop=1.4); text(C,'?',x+22,y+22,20,'#e9a6ab',n='c')
# coach
q=np.array([[104,648],[104,680],[82,672]],np.float32)*K; m=cv2.dilate(mfill(C,[q]),np.ones((7,7),np.uint8)); piece(C,m,'#fff6e4','felt',R=3,drop=2,sh=.3)
pad(C,92,588,284,116,22,'#fff6e4',R=8,st=False,drop=5); blanket(C,rr(92,588,284,116,22),10,5,1.4,'#46b0f5')
text(C,'Cats never touch, not even',112,634,17,INK,w=500,anchor='lm'); text(C,'at the corners.',112,657,17,INK,w=500,anchor='lm')
cat(C,'pudge',4,626,84,st=4.2)
# tools
def tool(x,w,ic,t,col,ink,on=False):
    pad(C,x,730,w,74,18,col,R=8,thread=CREAM if ink!=INK else '#ef7f3e',inset=4.6,drop=4.5)
    if ic=='x':
        for a in(1,-1): rope(C,np.array([[x+w/2-9*a,745],[x+w/2+9*a,763]],float)*K,4.2,ink)
    elif ic=='bulb':
        piece(C,mfill(C,[ell(x+w/2,752,10.5,10.5)]),'#ffd84f','crochet',R=9,st=4,drop=1.5); piece(C,mfill(C,[rr(x+w/2-5,761,10,7,2)]),'#b98a5a','garter',R=3,st=3,drop=1)
    else: icon(C,ic,x+w/2,755,25,ink,4.4)
    text(C,t,x+w/2,786,14,ink,w=700)
tool(12,68,'undo','Undo','#4f86c9','#fffaf0'); tool(88,68,'redo','Restart','#4f86c9','#fffaf0'); tool(164,64,'x','Mark','#fff3dc',INK); tool(236,64,'cat','Cat','#b34a63','#fffaf0'); tool(308,70,'bulb','Hint','#3f9d83','#fffaf0')
vig(C,.25); C.save(D+'yarn-play.png')
