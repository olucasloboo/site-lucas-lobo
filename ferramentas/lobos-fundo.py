# Monta a sequência dos lobos em preto e branco, com empurrões em faixas diagonais. Uso: python lobos.py largo|alto saída
import cv2, os, sys, subprocess, numpy as np
D=os.path.expanduser('~/Downloads/'); modo,saida=sys.argv[1:3]
W,H=(768,432) if modo=='largo' else (432,768)
# arquivo, início (s), olhos na origem (x,y), lado, escala (altura do quadro / 720 px da origem)
C=[('6632111_Wolf_Wolfhound_1280x720',4.0,.645,.55,'floresta',1.3),('0_Wolf_Gray_1280x720',1.5,.335,.47,'dir',.74),('1660008_Timber_Wolf_Wolf_1280x720',2.0,.455,.53,'esq',.74),('0_Setting_Snow_720x1280',5.35,.53,.21,'dir',.80),('1659217_Canis_Lupus_Wolf_1280x720',2.0,.48,.36,'esq',.70)]
ALVO={'largo':{'floresta':(.80,.72),'dir':(.81,.205),'esq':(.19,.195)},'alto':{'floresta':(.72,.72),'dir':(.70,.66),'esq':(.30,.70)}}[modo]
FPS=24; DUR=int(3.5*FPS); TR=int(1.1*FPS); N=DUR+TR
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
suave=lambda v,a,b:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def trecho(f,t0,ex,ey,lado,esc):
  c=cv2.VideoCapture(D+f+'.mp4'); fps=c.get(5); c.set(1,int(t0*fps)); r=[]; pos=int(t0*fps); i=None
  tx,ty=ALVO[lado]; e=esc*(432/720 if modo=='largo' else (.95 if lado=='floresta' else .5))
  for k in range(N):
    alvo=int((t0+k/FPS)*fps)
    while pos<=alvo or i is None:
      ok,j=c.read(); pos+=1
      if not ok: break
      i=j
    h,w=i.shape[:2]; ox,oy=tx*W-ex*w*e,ty*H-ey*h*e
    if lado=='floresta': ox=min(0,max(W-w*e,ox)); oy=min(0,max(H-h*e,oy))
    r.append(cv2.warpAffine(cv2.cvtColor(i,cv2.COLOR_BGR2GRAY),np.float32([[e,0,ox],[0,e,oy]]),(W,H),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE))
  r=np.stack(r).astype(np.float32); u,v=(xx-ox)/e,(yy-oy)/e
  if lado=='floresta': m=np.ones((H,W),np.float32)
  else:
    raio=(300 if modo=='largo' else 330)*e/.44
    m=1-suave(np.hypot((xx-tx*W)/(raio*1.0),(yy-ty*H-raio*.42)/(raio*1.25)),.5,1)
    m*=suave(u,0,.14*w)*suave(w-u,0,.14*w)*suave(h-v,0,.1*h)
    if modo=='alto': m*=suave(v,0,.12*h)
  dentro=r[:,m>.6]; a,b=np.percentile(dentro,[2,96]); r=np.clip((r-a)/(b-a),0,1)
  r=r**(np.log(.5)/np.log(max(.05,r[:,m>.6].mean())))
  if lado=='floresta': r=.35+.65*r
  return 1-(1-r)*m
T=[trecho(*c) for c in C]
s=2**.5/2
ao,tr=(xx+yy)*s,(yy-xx)*s; ao-=ao.min(); tr-=tr.min(); L=ao.max()+1
F=7; faixa=np.minimum((tr/(tr.max()+1)*F).astype(int),F-1); atr=np.array([.30,.0,.45,.15,.5,.08,.36]); lado=np.array([1,-1,1,1,-1,1,-1])
def troca(a,b,p):
  q=np.clip((p-atr[faixa])/.5,0,1); q=np.where(q<.5,8*q**4,1-(-2*q+2)**4/2); d=lado[faixa]
  t=ao+d*q*L; foi=(t<0)|(t>=L); t=np.where(foi,t-d*L,t); m=(t-ao)*s
  mx,my=(xx+m).astype(np.float32),(yy+m).astype(np.float32)
  A,B=[cv2.remap(z,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT) for z in (a,b)]
  return np.where(foi,B,A)
q=[]
for k in range(len(T)):
  a,b=T[k],T[(k+1)%len(T)]
  q+=[a[i] for i in range(TR,DUR)]+[troca(a[DUR+i],b[i],(i+1)/(TR+1)) for i in range(TR)]
p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','gray','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-an','-c:v','libx264','-preset','slow','-crf','30','-pix_fmt','yuv420p','-movflags','+faststart',saida+'.mp4'],stdin=subprocess.PIPE)
for f in q: p.stdin.write((f*255).astype(np.uint8).tobytes())
p.stdin.close(); p.wait()
ref=q[DUR*2-TR+30]; cv2.imwrite(saida+'.jpg',(ref*255).astype(np.uint8),[1,70]); print(modo,len(q)/FPS,'s')
cv2.imwrite(sys.argv[3],(np.vstack([np.hstack([cv2.resize(q[int((r*6+c)*len(q)/30)],(W//3,H//3)) for c in range(6)]) for r in range(5)])*255).astype(np.uint8))
