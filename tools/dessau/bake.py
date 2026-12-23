# Bakes the five landmark models of the racing game (v7/basement/race.js) into v7/basement/dessau.bin.
# Input: raw.json in the current folder, the triangles exported from the Digital Dessau project's own model builders.
# Run: python3 bake.py <path to dessau.bin>
import json,struct,random,sys
import numpy as np
J=json.load(open('raw.json')); col=J['col']; R=J['R']
random.seed(26)
GROUND={'lawn','asphalt','paving','cobble','gravel','ballast','sand','water','soil','rock','rail','none','lampHead','floorStone','sleeper','pvPanel','steelBlue','mastGreen','iron'}
GL={'glass','glassDark','glassSmoked','museumGlass'}
OPT={ # keep-small limits: longest side, second side, thinnest-second for frames
 'bauhaus':dict(d0=.9,d1=.22,fr=.0,sc=1),'hbf':dict(d0=.8,d1=.2),'rathaus':dict(d0=.8,d1=.18),'uba':dict(d0=.9,d1=.2),'kornhaus':dict(d0=.8,d1=.18)}
SKIPT={}
pal=[];pi={}
def pc(h,lit=0):
    k=(h,lit)
    if k not in pi: pi[k]=len(pal); pal.append(k)
    return pi[k]
def boxtris(b):
    x0,x1,y0,y1,z0,z1=b
    q=lambda a,b,c,d:[a,b,c,a,c,d]
    P=[]
    P+=q((x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)); P+=q((x1,y0,z0),(x0,y0,z0),(x0,y1,z0),(x1,y1,z0))
    P+=q((x1,y0,z1),(x1,y0,z0),(x1,y1,z0),(x1,y1,z1)); P+=q((x0,y0,z0),(x0,y0,z1),(x0,y1,z1),(x0,y1,z0))
    P+=q((x0,y1,z1),(x1,y1,z1),(x1,y1,z0),(x0,y1,z0))
    return np.array(P,float).reshape(-1,3,3)
out={}
for n in ['bauhaus','hbf','rathaus','uba','kornhaus']:
    o=OPT[n]; T=[];C=[]; st={}
    for q in R[n]:
        m=q['m']
        if q['part'].startswith('v:') and q['part'] not in OPT[n].get('keep',()): continue
        if m in GROUND: continue
        if q.get('fr'):
            b=q['b']; d=sorted([b[1]-b[0],b[3]-b[2],b[5]-b[4]],reverse=True)
            if d[0]<1.8 or d[1]<.09: continue
            t=boxtris(b)
        else:
            t=np.array(q['p'],float).reshape(-1,3,3)
        lo=t.reshape(-1,3).min(0);hi=t.reshape(-1,3).max(0); d=np.sort(hi-lo)[::-1]
        if hi[1]<.12 and d[0]>6: continue
        ctr=(lo+hi)/2
        if n=='bauhaus' and (m in('whiteInt','wood') or m.startswith('ceil') or (hi[1]<2.2 and d[0]<6)): continue
        if n=='bauhaus' and ctr[2]>51.5: continue
        if n=='rathaus' and m in GL: continue
        if n=='hbf' and ctr[2]>27: continue
        if n=='uba' and (q['t']=='bahnhof' or ctr[2]>58 or m in('white','steel','steelWhite') or ctr[1]>40 or (m not in GL and not m.startswith('cg') and m in('roof','slate','brick','brickBuff') )): continue
        if n=='uba' and len(t)<=12 and d[2]>5: continue
        if n=='kornhaus' and ctr[0]<-32: continue
        g=m in GL or m.startswith('cg')
        if d[0]<o['d0'] or d[1]<o['d1']: continue
        if m=='dark' and d[2]<.03 and n not in('uba','rathaus'): continue
        if n=='hbf' and m=='steel': continue
        if len(t)>400 and m not in('copper',): continue
        a=np.linalg.norm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]),axis=1)/2
        t=t[a>(.4*a.max() if d[2]<.32 and d[1]<9 else .05)]
        if not len(t): continue
        if m in GL and len(t)<=2: t=np.concatenate([t,t[:,::-1]])
        # tris facing straight down close to the ground are never seen
        nn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); down=nn[:,1]<-.95*np.linalg.norm(nn,axis=1)
        t=t[~(down&(t[:,:,1].max(1)<1.5))]
        if not len(t): continue
        lit=0
        if m in GL or (n in('rathaus','uba') and m=='dark' and d[2]<.03): lit=1
        c=pc({'slate':0x5d636b,'brick':0x8a4a3a,'brickBuff':0xc2ad84,'greenRoof':0x6f8a4c}.get(m,col[m][0]) if not lit else 0x5b7a8c,lit); T.append(t);C+= [c]*len(t); st[m]=st.get(m,0)+len(t)
    T=np.concatenate(T); lo=T.reshape(-1,3).min(0);hi=T.reshape(-1,3).max(0)
    print(n,len(T),lo.round(1),hi.round(1),dict(sorted(st.items(),key=lambda x:-x[1])[:9]))
    out[n]=(T,np.array(C,np.uint8))
# binary: JSON header length, header, then per model int16 positions (cm*2), uint8 colour index
hdr={'pal':[[h,l] for h,l in pal],'m':{}}; body=b''
for n,(T,C) in out.items():
    s=200/ (1 if np.abs(T).max()<160 else 1)
    v=np.round(T.reshape(-1)*s).astype('<i2'); hdr['m'][n]=[len(body),len(C),s]
    body+=v.tobytes()+C.tobytes(); body+=b'\0'*(-len(body)%4)
h=json.dumps(hdr,separators=(',',':')).encode(); h+=b' '*(-(len(h)+4)%4)
open(sys.argv[1],'wb').write(struct.pack('<I',len(h))+h+body)
import gzip; d=open(sys.argv[1],'rb').read(); print(len(d),len(gzip.compress(d)),len(pal))
