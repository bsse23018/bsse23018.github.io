# Bakes one 8 m section of the hall: evening sun, sky and lamps, with light bouncing between the surfaces.
import numpy as np,time,os
HERE=os.path.dirname(os.path.abspath(__file__))+'/'
from PIL import Image,ImageFilter
rng=np.random.default_rng(3);F=np.float32;t0=time.time()
def arch(w,spring,bulge=.36):
    c=w*.16;rad=w/2+c;end=np.arccos(-c/rad);n=5;P=[(-w/2,0.)]
    at=lambda t:(c+np.cos(np.pi-(np.pi-end)*t)*rad,spring+np.sin(np.pi-(np.pi-end)*t)*rad)
    for i in range(n):
        A,B=at(i/n),at((i+1)/n);dx,dy=B[0]-A[0],B[1]-A[1];l=np.hypot(dx,dy)
        for s in range(10):
            u=s/10;k=np.sin(np.pi*u)*l*bulge;P.append((A[0]+dx*u-dy/l*k,A[1]+dy*u+dx/l*k))
    P.append((0,at(1)[1]));P=np.array(P);Y=np.linspace(0,9.2,1024);H=np.zeros(1024)
    for a,b in zip(P[:-1],P[1:]):
        lo,hi=sorted((a[1],b[1]));m=(Y>=lo)&(Y<=hi)
        if hi>lo:
            x=np.abs(a[0]+(Y[m]-a[1])/(b[1]-a[1])*(b[0]-a[0]));H[m]=np.where(H[m]==0,x,np.minimum(H[m],x))
    return H.astype(F)
HC,HS=arch(7.2,2.7),arch(4.8,2.8)
inn=lambda H,u,y:np.abs(u)<H[np.clip((y/9.2*1023).astype(np.int32),0,1023)]
X,TOP=5.5,9.2
# z is measured from the middle of an arch wall: wall at -.4..+.4, open bay .4..7.6
def trace(p,d,far=None):
    """first hit: kind 0 floor 1 ceiling 2 left 3 right 4 front(+z face) 5 back(-z face) 6 sky 7 inside of an arch / lost; and hit point"""
    p=p.copy();n=len(p);kind=np.full(n,7,np.int8);live=np.arange(n);trav=np.zeros(n,F);hit=p.copy()
    for _ in range(9):
        if not len(live):break
        q,e=p[live],d[live];inv=1/np.where(np.abs(e)<1e-7,1e-7,e)
        tx=np.where(e[:,0]>0,X-q[:,0],-X-q[:,0])*inv[:,0];ty=np.where(e[:,1]>0,TOP-q[:,1],-q[:,1])*inv[:,1];tz=np.where(e[:,2]>0,7.6-q[:,2],.4-q[:,2])*inv[:,2]
        t=np.minimum(np.minimum(tx,ty),tz);t=np.maximum(t,0);h=q+e*t[:,None];trav[live]+=t;hit[live]=h
        a=ty<=np.minimum(tx,tz);kind[live[a]]=np.where(e[a,1]>0,1,0)
        b=(~a)&(tx<=tz);op=inn(HS,h[:,2]-4,h[:,1]);
        t2=.7*np.abs(inv[:,0]);h2=h+e*t2[:,None];op2=inn(HS,h2[:,2]-4,np.clip(h2[:,1],0,9.2))&(h2[:,1]>-.2)
        kind[live[b&op&op2]]=6;kind[live[b&op&~op2]]=7;w=b&~op;kind[live[w]]=np.where(e[w,0]>0,3,2)
        c=(~a)&(~b);oc=inn(HC,h[:,0],h[:,1]);w=c&~oc;kind[live[w]]=np.where(e[w,2]>0,5,4)
        t3=.8*np.abs(inv[:,2]);h3=h+e*t3[:,None];oc3=inn(HC,h3[:,0],np.clip(h3[:,1],0,9.2))&(h3[:,1]>0);go=c&oc&oc3
        g=live[go];pp=h3[go];pp[:,2]=np.where(e[go,2]>0,.4,7.6);p[g]=pp;trav[g]+=t3[go]
        if far is not None:
            k=trav[g]<far[g];kind[g[~k]]=8;g=g[k]
        live=g
    return kind,hit,trav
def sky(d):
    y=d[:,1];ss=lambda a,b:(lambda t:t*t*(3-2*t))(np.clip((y-a)/(b-a),0,1))[:,None];m=lambda a,b,k:a*(1-k)+b*k;A=lambda *v:np.array(v,F)
    c=m(A(1.25,.5,.19)[None],A(.86,.34,.27),ss(-.02,.09));c=m(c,A(.30,.27,.46),ss(.07,.24));c=m(c,A(.07,.15,.30),ss(.2,.5));c=m(c,A(.03,.07,.15),ss(.45,.95));return np.where(y[:,None]<0,A(.05,.07,.07),c)
NX,NY=72,60
def grid(k,w,h):
    u,v=np.meshgrid((np.arange(w)+.5)/w,(np.arange(h)+.5)/h);u,v=u.ravel().astype(F),v.ravel().astype(F);o=np.zeros((len(u),3),F);e=.004
    if k<2:o[:,0]=(u-.5)*11;o[:,2]=v*8;o[:,1]=e if k==0 else TOP-e;ok=(o[:,2]>.4)&(o[:,2]<7.6)
    elif k<4:o[:,2]=u*8;o[:,1]=v*TOP;o[:,0]=(-X+e)if k==2 else X-e;ok=(o[:,2]>.4)&(o[:,2]<7.6)&~inn(HS,o[:,2]-4,o[:,1])
    else:o[:,0]=(u-.5)*11;o[:,1]=v*TOP;o[:,2]=.4+e if k==4 else 7.6-e;ok=~inn(HC,o[:,0],o[:,1])
    N=np.array([[0,1,0],[0,-1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]],F)[k];return o,ok,N
def look(E,kind,h):
    out=np.zeros((len(kind),3),F)
    for k in range(6):
        m=kind==k
        if not m.any():continue
        q=h[m];u,v=((q[:,0]/11+.5,q[:,2]/8)if k<2 else(q[:,2]/8,q[:,1]/TOP)if k<4 else(q[:,0]/11+.5,q[:,1]/TOP));I=E[k];H,W=I.shape[:2]
        out[m]=I[np.clip((v*H).astype(int),0,H-1),np.clip((u*W).astype(int),0,W-1)]
    return out
SUN=np.array([-20,7,6],F);SUN/=np.linalg.norm(SUN);SC=np.array([1,.47,.23],F)*4.6;LC=np.array([1,.52,.23],F)*22
def direct(k,w,h,ns):
    o,ok,N=grid(k,w,h);E=np.zeros((len(o),3),F);O=o[ok]
    if N@SUN>0:
        a=np.zeros(len(O),F)
        for _ in range(ns):
            d=SUN+rng.normal(0,.013,(len(O),3)).astype(F);d/=np.linalg.norm(d,axis=1)[:,None];j=O.copy();kd,_,_=trace(j,d);a+=kd==6
        E[ok]+=(a/ns)[:,None]*(N@SUN)*SC
    acc=np.zeros((len(O),3),F)
    for c in(-2,-1,0,1,2):
        for _ in range(max(1,ns//4)):
            L=np.array([0,6.9,4+8*c],F)+rng.normal(0,.09,(len(O),3)).astype(F);v=L-O;r=np.linalg.norm(v,axis=1);d=v/r[:,None];cs=np.maximum(0,d@N);kd,_,tr=trace(O,d,r);vis=(kd==8)|(tr>=r-.02);acc+=(vis*cs/(r*r+.6))[:,None]*LC
    E[ok]+=acc/max(1,ns//4);return E.reshape(h,w,3),ok.reshape(h,w)
ALB=np.array([[.05,.05,.05],[.12,.08,.06],[.34,.17,.11],[.34,.17,.11],[.36,.18,.12],[.36,.18,.12]],F)
D=[direct(k,NX,NY,8)for k in range(6)];print('direct',round(time.time()-t0,1),flush=True)
G=[d.copy()for d,_ in D]
def gather(k,rays,E):
    o,ok,N=grid(k,NX,NY);O=o[ok];acc=np.zeros((len(O),3),F);T=np.array([0,1,0],F)if abs(N[1])<.5 else np.array([1,0,0],F);B=np.cross(N,T)
    for i in range(rays):
        r1=(i+rng.random(len(O)))/rays;r2=rng.random(len(O));r=np.sqrt(r1);f=2*np.pi*r2;d=((r*np.cos(f))[:,None]*T+(r*np.sin(f))[:,None]*B+np.sqrt(1-r1)[:,None]*N).astype(F)
        kd,h,_=trace(O,d);L=look(E,kd,h);s=kd==6;L[s]=sky(d[s])*np.array([1.5,1.9,2.2],F)*np.pi;acc+=L
    out=np.zeros((len(o),3),F);out[ok]=acc/rays;return out.reshape(NY,NX,3)
for b,rays in enumerate((40,60,700)):
    rad=[ALB[k]*G[k]for k in range(6)];ind=[gather(k,rays,rad)for k in range(6)];G=[D[k][0]+ind[k]for k in range(6)];print('bounce',b+1,round(time.time()-t0,1),flush=True)
# finish: soft indirect light plus crisp direct light at full size, open areas filled from their edges
W,Hh=256,216;out=[]
def fill(I,ok):
    I=I.copy();ok=ok.copy()
    while not ok.all():
        s=np.zeros_like(I);c=np.zeros(ok.shape,F)
        for dy,dx in((0,1),(0,-1),(1,0),(-1,0),(1,1),(-1,-1),(1,-1),(-1,1)):
            m=np.roll(ok,(dy,dx),(0,1));
            if dy==1:m[0]=0
            if dy==-1:m[-1]=0
            if dx==1:m[:,0]=0
            if dx==-1:m[:,-1]=0
            s+=np.roll(I,(dy,dx),(0,1))*m[...,None];c+=m
        n=(~ok)&(c>0);I[n]=s[n]/c[n][:,None];ok|=n
    return I
def blur(I,r):
    g=np.exp(-.5*(np.arange(-3,4)/r)**2);g/=g.sum()
    for ax in(0,1):
        P=np.pad(I,[(3,3)if a==ax else(0,0)for a in range(3)],'edge');I=sum(np.take(P,np.arange(I.shape[ax])+q,ax)*g[q]for q in range(7))
    return I.astype(F)
for k in range(5):
    d,ok=direct(k,W,Hh,24);i=blur(fill(ind[k],D[k][1]),1.1);i=np.stack([np.asarray(Image.fromarray(i[...,c]).resize((W,Hh),Image.BICUBIC))for c in range(3)],-1);out.append(fill(d,ok)+np.maximum(i,0));print('face',k,'mean',out[-1][ok].mean(0).round(2),'max',out[-1].max().round(2),round(time.time()-t0,1),flush=True)
np.save(HERE+'faces.npy',np.stack(out))

# Light probes: how much light reaches a point in the open hall from each of six sides, on a small grid.
PX,PY,PZ=6,5,8
g=np.stack(np.meshgrid(np.arange(PZ)+.5,(np.arange(PY)+.5)/PY*8.6,(np.arange(PX)+.5)/PX*10.4-5.2,indexing='ij'),-1).reshape(-1,3)[:,::-1].astype(F)
rad=[ALB[k]*G[k]for k in range(6)];V=[]
for N in np.array([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],F):
    R_=600;O=np.repeat(g,R_,0);T_=np.array([0,1,0],F)if abs(N[1])<.5 else np.array([1,0,0],F);B=np.cross(N,T_);r1=np.tile((np.arange(R_)+.5)/R_,len(g));f=2*np.pi*rng.random(len(O));r=np.sqrt(r1)
    d=((r*np.cos(f))[:,None]*T_+(r*np.sin(f))[:,None]*B+np.sqrt(1-r1)[:,None]*N).astype(F);kd,h,_=trace(O,d);L=look(rad,kd,h);m=kd==6;L[m]=sky(d[m])*np.array([1.5,1.9,2.2],F)*np.pi
    E=L.reshape(len(g),R_,3).mean(1)
    if N@SUN>0:
        Q=np.repeat(g,64,0)+rng.normal(0,.25,(len(g)*64,3)).astype(F);Q[:,2]=np.clip(Q[:,2],.41,7.59);kd,_,_=trace(Q,np.repeat(SUN[None],len(Q),0));E+=(kd==6).reshape(len(g),64).mean(1)[:,None]*(N@SUN)*SC
    for c in(-1,0,1):
        v=np.array([0,6.9,4+8*c],F)-g;r=np.linalg.norm(v,axis=1);d=v/r[:,None];_,_,tr=trace(g,d,r);kd,_,_=trace(g,d,r);E+=(((kd==8)|(tr>=r-.02))*np.maximum(0,d@N)/(r*r+.6))[:,None]*LC
    V.append(E)
V=np.stack(V);print('probes',V.shape,V.mean((1,2)).round(2),V.max().round(2),round(time.time()-t0,1))
# x runs through the six sides side by side
np.save(HERE+'probes.npy',V.reshape(6,PZ,PY,PX,3).transpose(1,2,0,3,4).reshape(PZ,PY,6*PX,3))
