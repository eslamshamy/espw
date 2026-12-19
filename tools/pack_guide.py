"""Pack the guide character for the site: simplify a static glTF mesh (one textured primitive) with every texture seam
locked, store positions and UVs as 16-bit values (guide.js unpacks them), and re-encode the texture as JPEG.
Needs: pip install numpy pillow fast-simplification
Usage: python3 tools/pack_guide.py <in.glb> <out.glb> [reduction=0.84] [texture size=1536]"""
import json, struct, io, sys
import numpy as np, fast_simplification as fs
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
red = float(sys.argv[3]) if len(sys.argv) > 3 else 0.84
tsz = int(sys.argv[4]) if len(sys.argv) > 4 else 1536
f=open(src,'rb').read()
cl=struct.unpack('<I',f[12:16])[0]; js=json.loads(f[20:20+cl]); b0=20+cl+8
def view(i): v=js['bufferViews'][i]; o=b0+v.get('byteOffset',0); return f[o:o+v['byteLength']]
pr=js['meshes'][0]['primitives'][0]; A=js['accessors']
def acc(i,dt,c): a=A[i]; return np.frombuffer(view(a['bufferView']),dtype=dt,count=a['count']*(c if a['type']!='SCALAR' else 1),offset=a.get('byteOffset',0)).reshape(-1,c)
P=acc(pr['attributes']['POSITION'],np.float32,3).astype(np.float64); UV=acc(pr['attributes']['TEXCOORD_0'],np.float32,2); F=acc(pr['indices'],np.uint32,3).astype(np.int64)
# simplify the mesh as it is, with every texture seam (an open border here) locked, so no gaps open between islands
p2,f2,col=fs.simplify(P,F,target_reduction=red,return_collapses=True,preserve_border=True)
p3,f3,mp=fs.replay_simplification(P,F,col)
print('verts',len(P),'->',len(p3),'tris',len(F),'->',len(f3))
uv=np.zeros((len(p3),2),np.float32); d=np.linalg.norm(P-p3[mp],axis=1)
for i in np.argsort(-d):
  if 0<=mp[i]<len(p3): uv[mp[i]]=UV[i]   # the nearest original vertex wins (written last)
used=np.unique(f3); print('unused verts',len(p3)-len(used))
tex=Image.open(io.BytesIO(view(js['images'][0]['bufferView']))).convert('RGB')
if tsz!=tex.size[0]: tex=tex.resize((tsz,tsz),Image.LANCZOS)
tb=io.BytesIO(); tex.save(tb,'JPEG',quality=84,optimize=True,progressive=True); tb=tb.getvalue()
pos=p3.astype(np.float32); idx=f3.astype(np.uint16 if len(p3)<65536 else np.uint32)
lo,hi=pos.min(0),pos.max(0); qp=np.round((pos-lo)/(hi-lo)*65535).astype(np.uint16); qu=np.round(np.clip(uv,0,1)*65535).astype(np.uint16)
blobs=[idx.tobytes(),qp.tobytes(),qu.tobytes(),tb]; views=[];off=0;parts=[]
for b in blobs:
  pad=(-len(b))%4; views.append({'buffer':0,'byteOffset':off,'byteLength':len(b)}); parts.append(b+b'\0'*pad); off+=len(b)+pad
J={'asset':{'version':'2.0','generator':'pack_guide'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'mesh':0}],
 'meshes':[{'primitives':[{'attributes':{'POSITION':1,'TEXCOORD_0':2},'indices':0,'material':0}]}],
 'materials':[{'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0}}],
 'textures':[{'source':0}],'images':[{'bufferView':3,'mimeType':'image/jpeg'}],
 'accessors':[{'bufferView':0,'componentType':5123 if idx.dtype==np.uint16 else 5125,'count':int(idx.size),'type':'SCALAR'},
  {'bufferView':1,'componentType':5123,'normalized':True,'count':len(pos),'type':'VEC3','extras':{'range':[lo.tolist(),hi.tolist()]}},
  {'bufferView':2,'componentType':5123,'normalized':True,'count':len(uv),'type':'VEC2'}],
 'bufferViews':views,'buffers':[{'byteLength':off}]}
j=json.dumps(J,separators=(',',':')).encode(); j+=b' '*((-len(j))%4); binb=b''.join(parts)
tot=12+8+len(j)+8+len(binb)
open(dst,'wb').write(struct.pack('<4sII',b'glTF',2,tot)+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(binb),b'BIN\0')+binb)
print(dst,tot,'texture',len(tb))
