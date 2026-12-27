# Détoure les trois tenues de Sept Fois et prépare les masques (rouge = peau, vert = cheveux).
# usage : python3 outils/personnage.py   (demande Pillow, numpy et scipy)
# Les contours ci-dessous sont tracés à la main pour ces trois images : une nouvelle image demande de nouveaux contours.
# Les chiffres affichés à la fin vont dans DEPART, au début de sept-fois/personnage.js.
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
R=Path(__file__).resolve().parent.parent; B=R/'ressources/sept-fois'; O=R/'sept-fois/images'
F=['disciple-niveau-01.webp','disciple-niveau-02.png','disciple-niveau-03.png']
def lire(k): return np.asarray(Image.open(B/F[k]).convert('RGB')).astype(np.float32)
def detoure(a):
    fond=np.median(np.concatenate([a[:,:12].reshape(-1,3),a[:,-12:].reshape(-1,3)]),0); d=np.abs(a-fond).max(2); chro=a.max(2)-a.min(2)
    c=(d<13)|((chro<15)&(d<95)&(a.mean(2)<fond.mean()+8)); c=nd.binary_opening(c,iterations=1); l,n=nd.label(c); bord=np.unique(np.concatenate([l[0],l[-1],l[:,0],l[:,-1]])); f=np.isin(l,bord[bord>0])|(c&poly([[(238,640),(335,640),(335,800),(238,800)]])&nd.binary_opening(d<14,iterations=4))
    t=nd.sum(np.ones_like(l),l,range(1,n+1)); 
    m=~f; l2,n2=nd.label(m); m=l2==(1+np.argmax(nd.sum(m,l2,range(1,n2+1)))); m=nd.binary_erosion(m,iterations=1); al=nd.gaussian_filter(m.astype(np.float32),.8)
    return al
def poly(P): im=Image.new('L',(1024,1536)); [ImageDraw.Draw(im).polygon([(x*1.652,y*1.652) for x,y in p],fill=255) for p in P]; return np.asarray(im)>0
TETE=[[(225,5),(350,5),(350,120),(330,150),(300,155),(272,215),(258,185),(240,178),(225,120)]]
CORPS=[[(120,330),(150,322),(205,345),(212,380),(170,400),(170,490),(120,490)],[(383,315),(440,285),(490,300),(490,390),(425,390)],[(195,640),(262,645),(262,825),(140,825),(140,780),(195,740)],[(300,605),(372,605),(385,760),(425,800),(425,832),(320,832)]]
def masques(a,al):
    r,g,b=a[...,0],a[...,1],a[...,2]; V=a.max(2); S=(V-a.min(2))/(V+1e-3); ok=al>.4; ch0=(r-g>10)&(S>.42)
    visage=poly([[(262,44),(285,36),(324,50),(327,98),(300,128),(268,112),(258,98),(249,100),(246,80),(258,80)]])
    cou=poly([[(259,98),(300,126),(322,100),(318,138),(352,152),(272,212),(262,190),(236,170)]])
    menton=poly([[(262,100),(300,124),(320,106),(318,142),(262,150)]])
    s1=visage&(V>74)&(S>.38)&(r-g>12); s2=cou&(S>.50)&(V>55)&(r-g>14); s3=menton&(S>.4)
    bras=poly([CORPS[0],CORPS[1]]); jamb=poly([[(196,650),(262,652),(262,825),(140,825),(140,780),(195,740)],[(318,616),(374,604),(385,760),(425,800),(425,832),(320,832)]])
    s4=(bras|jamb)&(S>.56)&(V>84)&(r-g>32); s4=nd.binary_opening(s4,iterations=2)
    l,n=nd.label(s4); t=nd.sum(s4,l,range(1,n+1)); s4=np.isin(l,1+np.where(t>900)[0])
    peau=nd.binary_closing(s1|s2|s3|s4,iterations=2)&ok
    crane=poly([[(228,5),(350,5),(350,75),(326,90),(268,92),(262,112),(262,135),(230,130)]])&ok; so=visage&(V<74)&poly([[(268,48),(328,50),(328,63),(268,66)]])
    ch=(crane&~peau)|so
    return nd.gaussian_filter(peau.astype(np.float32),1.2),nd.gaussian_filter(ch.astype(np.float32),1.0)
def pol(*P):
    im=Image.new('L',(2048,3072))
    for p in P: ImageDraw.Draw(im).polygon([(x*2,y*2) for x,y in p],fill=255)
    return np.asarray(im.resize((1024,1536),Image.BOX)).astype(np.float32)/255
main=[(722,522),(731,537),(750,527),(757,518),(800,530),(800,600),(757,618),(748,616),(735,612),(716,603)]
BD=[[(645,520),(649,511),(660,498),(670,487),(682,478),(692,473),(702,473),(712,476),(718,482),(724,492),(730,508),(736,524),(741,536),(758,505),(790,505),(800,560),(800,640),(705,640),(708,578),(692,563),(672,549),(652,535)],
[(645,522),(650,510),(660,498),(672,487),(684,477),(694,473),(704,473),(712,480),(718,490),(722,502)]+main+[(712,587),(706,576),(690,562),(672,546),(655,535)],
[(641,522),(648,506),(658,492),(670,482),(684,473),(697,472),(706,477),(712,487),(718,502)]+main+[(711,587),(704,573),(690,564),(675,552),(655,538)]]
g0=[(285,700),(285,752),(262,752),(276,780),(262,802),(200,780),(200,690),(225,640),(252,583),(258,566)]
BG=[[(262,550),(270,545),(281,547),(293,557),(305,570),(314,582),(321,594),(323,602),(312,616),(300,628),(290,642),(268,672)]+g0,
[(262,550),(270,545),(281,547),(293,557),(304,568),(313,580),(318,590),(306,598),(299,608),(295,622),(292,638),(280,655),(268,672)]+g0,
[(258,555),(262,543),(270,540),(282,543),(293,550),(303,558),(310,568),(316,580),(318,592),(310,600),(300,615),(290,632),(280,645),(268,658),(264,670),(264,678),(270,690),(272,705),(270,725),(266,748),(258,753),(254,760),(248,766),(238,766),(225,762),(216,758),(209,745),(202,725),(202,714),(210,698),(218,680),(224,660),(232,640),(241,610),(250,580)]]
JG=[[(325,1070),(425,1068),(425,1130),(412,1218),(343,1219),(330,1100)]]*2+[[(326,1062),(395,1060),(425,1058),(425,1130),(412,1218),(343,1219),(330,1100)]]
JD=[[(511,1022),(540,1012),(560,1004),(580,1000),(603,998),(615,1010),(612,1226),(545,1229),(505,1080)]]*2+[[(512,1009),(530,1003),(555,999),(580,997),(597,998),(603,1003),(612,1226),(545,1229),(505,1080)]]
CO=[[(425,190),(434,200),(438,230),(434,248),(424,266),(409,277),(411,284),(428,290),(432,320),(437,340),(447,322),(458,300),(466,281),(480,275),(500,268),(520,258),(545,245),(562,239),(540,228),(530,190)]]*2+[[(425,190),(434,200),(438,230),(434,248),(424,265),(409,276),(411,280),(423,285),(429,291),(432,315),(437,340),(447,322),(457,300),(464,282),(471,277),(490,272),(508,266),(525,258),(540,250),(556,240),(540,228),(530,190)]]
def pieds(k): x=694 if k==0 else 681; return [[(335,1236),(425,1236),(425,1318),(360,1322),(330,1345),(245,1345),(245,1290)],[(540,1240),(625,1244),(660,1300),(x,1318),(x,1352),(590,1360),(540,1335)]]
def tout(k):
    a=lire(k); R,G,B=a[...,0],a[...,1],a[...,2]; V=a.max(2); S=(V-a.min(2))/(V+1e-3)
    al=detoure(a); fond=np.median(np.concatenate([a[:,:12].reshape(-1,3),a[:,-12:].reshape(-1,3)]),0)
    c=(np.abs(a-fond).max(2)<22)&(V-a.min(2)<16); c[1320:]=0; c=nd.binary_opening(c,iterations=1); l,n=nd.label(c); t=nd.sum(c,l,range(1,n+1)); tr=np.isin(l,1+np.where(t>120)[0])
    al=np.minimum(al,1-nd.gaussian_filter(nd.binary_dilation(tr,iterations=2).astype(np.float32),.7))
    y=np.arange(1536); bas=np.array([y[al[:,x]>.5].max() if (al[1380:,x]>.5).any() else 0 for x in range(1024)]); X=np.where(bas>1385)[0]; X=X[(X>X.min()+14)&(X<X.max()-14)]
    cx,l=(X.min()+X.max())/2,(X.max()-X.min())/2+14; u=np.sqrt(np.clip(1-((X-cx)/l)**2,0,1)); q=np.polyfit(u,bas[X],1); q=np.polyfit(u[bas[X]<np.polyval(q,u)+1],bas[X][bas[X]<np.polyval(q,u)+1],1)
    Y=np.polyval(q,np.sqrt(np.clip(1-((np.arange(1024)-cx)/l)**2,0,1)))-5; al=np.where(y[:,None]>1390,np.minimum(al,np.clip(Y[None]-y[:,None]+.5,0,1)),al)
    p,ch=masques(a,al); haut=np.zeros_like(p); haut[:205]=1; bas=pol(CO[k]); bas[:203]=0; p=np.maximum(p*nd.gaussian_filter(haut,1),nd.gaussian_filter(bas,.7))
    f=lambda x,u,v: np.clip((x-u)/(v-u),0,1)
    bras=pol(BD[k],BG[k])*f(S,.22,.32)*(f(V,70,95)); jam=pol(JG[k],JD[k])*np.where(np.arange(1536)[:,None]<1085,f(S,.50,.62),f(S,.35,.45))
    pi=pol(*pieds(k))*f(S,.38,.46)*f(R,128,152); pi=nd.gaussian_filter(nd.grey_closing(nd.grey_opening(pi,3),5),.8)
    p=np.maximum(p,np.maximum(nd.gaussian_filter(np.maximum(bras,jam),.7),pi))*(al>.05)
    # bords : on enlève le gris du fond resté dans les pixels de contour
    dur=al>.97; idx=nd.distance_transform_edt(~dur,return_distances=False,return_indices=True); a=np.where((al<.97)[...,None],a[idx[0],idx[1]],a)
    return a,al,np.clip(p,0,1),np.clip(ch*(1-p),0,1)
P=np.array([.3,.59,.11])
if __name__=='__main__':
    for k in range(3):
        a,al,p,c=tout(k); T=(640,960)
        Image.fromarray(np.dstack([a,al*255]).astype('uint8'),'RGBA').resize(T,Image.LANCZOS).save(O/f'tenue-{k+1}.webp',quality=86,method=6)
        Image.fromarray(np.dstack([p*255,c*255,p*0]).astype('uint8')).resize(T,Image.LANCZOS).save(O/f'masque-{k+1}.webp',lossless=True,method=6)
        L=a@P; print(k+1,[(round(float(np.percentile(L[m>.9],62))),[int(x) for x in np.median(a[m>.9],0)]) for m in (p,c)])
