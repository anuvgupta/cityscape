import os, json, base64, io, glob, re, time
from PIL import Image
SRC='/tmp/claude-0/s/136523097188/scratchpad'
OUT='/home/user/cityscape/review-shots'
GAL=SRC+'/gallery'
CHUNK=110
os.makedirs(OUT,exist_ok=True); os.makedirs(GAL,exist_ok=True)
statef=GAL+'/state.json'
state=json.load(open(statef)) if os.path.exists(statef) else {'items':[]}
known={i['src'] for i in state['items']}
def phase(n):
    for p,l in [('build-','1 · Builders'),('integrated','2 · Integration'),('review-r','3 · First reviews (old)'),('gap-','4 · Gap features'),('merge-','5 · Merges'),('facades','6 · Windows & facades'),('perf-','7 · Performance / LOD'),('realism-','9 · Realism'),('fix-','8 · Fixes'),('shot-','10 · Cinematic shots')]:
        if n.startswith(p): return l
    if re.match(r'r\d+-',n): return '8 · Region reviews'
    return 'Other'
files=sorted(glob.glob(SRC+'/*.png'), key=os.path.getmtime)
new=[f for f in files if f not in known and time.time()-os.path.getmtime(f)>3]
for f in new:
    n=len(state['items'])+1
    mt=os.path.getmtime(f); name=os.path.basename(f)[:-4]
    hm=time.strftime('%H%M',time.gmtime(mt))
    try:
        im=Image.open(f).convert('RGB')
    except Exception: continue
    im.save(f"{OUT}/{n:04d}_{hm}utc_{name}.jpg",quality=88)
    t=im.copy(); t.thumbnail((960,960))
    b=io.BytesIO(); t.save(b,'WEBP',quality=68)
    state['items'].append({'n':n,'t':time.strftime('%Y-%m-%d %H:%M UTC',time.gmtime(mt)),'name':name,'phase':phase(name),'src':f,'w':t.width,'h':t.height,'d':base64.b64encode(b.getvalue()).decode()})
if new:
    items=state['items']
    chunks=[items[i:i+CHUNK] for i in range(0,len(items),CHUNK)]
    first_changed=(len(items)-len(new))//CHUNK
    for ci,c in enumerate(chunks):
        if ci>=first_changed:
            json.dump([{k:v for k,v in it.items() if k!='src'} for it in c],open(f'{GAL}/shots-{ci:03d}.json','w'))
    json.dump({'total':len(items),'chunks':[f'shots-{i:03d}.json' for i in range(len(chunks))],'updated':time.strftime('%Y-%m-%d %H:%M UTC',time.gmtime())},open(GAL+'/manifest.json','w'))
    json.dump(state,open(statef,'w'))
print(len(new),'new;',len(state['items']),'total')
