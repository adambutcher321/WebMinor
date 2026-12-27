"""handcut.py <folder from hands.py> <site picture folder> <hands.json>   Trims the pictures and records where each hand's pin sits."""
import sys,json; from PIL import Image
src,dst,js=sys.argv[1:4]; spots=json.load(open(src+'/spots.json'))
b=Image.open(src+'/rose-body.png'); L,T,R,B=b.getbbox(); W,H=R-L,B-T; out={'width':W,'height':H,'hands':{}}
for pal in ('rose','steel','noir'):
    Image.open(f'{src}/{pal}-body.png').crop((L,T,R,B)).save(f'{dst}/face-{pal}.webp',quality=86,method=6)
for h in ('hour','minute','second'):
    ims=[Image.open(f'{src}/{p}-{h}.png') for p in ('rose','steel','noir')]; bx=[i.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox() for i in ims]
    cx,cy=spots[h][0]*b.width,spots[h][1]*b.height; half=round(max(max(cx-q[0],q[2]-cx) for q in bx))+4; t=min(q[1] for q in bx)-4; bt=max(q[3] for q in bx)+4; l=round(cx)-half; r=round(cx)+half
    for p,i in zip(('rose','steel','noir'),ims): i.crop((l,t,r,bt)).save(f'{dst}/{h}-{p}.webp',quality=90,method=6)
    out['hands'][h]={'left':round((l-L)/W*100,3),'top':round((t-T)/H*100,3),'width':round((r-l)/W*100,3),'height':round((bt-t)/H*100,3),'pinX':round((cx-l)/(r-l)*100,2),'pinY':round((cy-t)/(bt-t)*100,2)}
json.dump(out,open(js,'w'),indent=1); print(json.dumps(out))
