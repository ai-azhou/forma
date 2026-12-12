"""Repack the 189 previews into a 9 by 23 portrait atlas without cropping."""
from pathlib import Path
import json
import subprocess as sp
import sys
import numpy as np

here=Path(__file__).resolve().parent
atlas=json.loads((here.parent/'v6/atlas.json').read_text())
source=atlas['cells']
ids=[s for s in source if s]
assert len(set(ids))==len(ids)==189
targets=[None if 3<=x<6 and 8<=y<14 else True for y in range(23) for x in range(9)]
it=iter(ids)
cells=[next(it) if x else None for x in targets]
a,b=cells.index('alloy-mark'),11*9+2
cells[a],cells[b]=cells[b],cells[a]
(here/'vertical.json').write_text(json.dumps(dict(columns=9,rows=23,width=2304,height=3312,frames=150,fps=25,cells=cells),indent=2)+'\n')
indices=[source.index(k) if k else source.index(None) for k in cells]
raw=['-pix_fmt','yuv420p','-f','rawvideo']
ff=['ffmpeg','-v','error','-y','-nostdin','-threads','3']
reader=sp.Popen(ff+['-i',sys.argv[1] if len(sys.argv)>1 else str(here/'Wide-Wall.mp4'),*raw,'-'],stdout=sp.PIPE)
encoder=(['-c:v','h264_videotoolbox','-b:v','58M','-maxrate','82M'] if sys.platform=='darwin' else ['-c:v','libx264','-preset','fast','-crf','15','-threads','6'])
writer=sp.Popen(ff+[*raw,'-s','2304x3312','-r','25','-i','-','-an',*encoder,'-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',str(here/'Vertical-Wall.mp4')],stdin=sp.PIPE)
for i in range(150):
 for w,h in [(256,144),(128,72),(128,72)]:
  rows=reader.stdout.read(15*13*w*h)
  tiles=np.frombuffer(rows,np.uint8).reshape(13,h,15,w).transpose(0,2,1,3).reshape(-1,h,w)
  writer.stdin.write(tiles[indices].reshape(23,9,h,w).transpose(0,2,1,3).tobytes())
writer.stdin.close()
assert writer.wait()==0 and reader.wait()==0
