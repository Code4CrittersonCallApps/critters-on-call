
import json,re,html,collections,sys
sys.path.insert(0,'/workspace/funded-budget-pages/wiifm-icp/_build')
from wiifm import W,REV
B='/workspace/funded-budget-pages/'
cards=json.load(open(B+'wiifm-icp/_build/cards.json'))['cards']
tree=json.load(open(B+'icp-account-tree/data.json'))
tp={p['persona']:p for p in tree['personas']}
t=open(B+'icp-empathy-visuals/index.html').read()
def clean(s): return html.unescape(re.sub(r'\s+',' ',re.sub(r'<[^>]+>','',s))).strip()
i=t.find('id="problems"'); blk=t[i:t.find('</section>',i)]
probs=[]
for m in re.finditer(r'<a class="ps ?([^"]*)" href="([^"]*)">(.*?)</a>',blk,re.S):
  b=m.group(3)
  tag=clean(re.search(r'class="tag">(.*?)</div>',b,re.S).group(1))
  probs.append(dict(cls=m.group(1),href=m.group(2),tag=tag,title=clean(re.search(r'<h3>(.*?)</h3>',b,re.S).group(1)),text=clean(re.search(r'<p>(.*?)</p>',b,re.S).group(1))))
# problem key
def pkey(p):
  m=re.match(r'Problem (\d)',p['tag'])
  if m: return 'p'+m.group(1)
  if p['href'] in('#helper',): return 'p6'
  if 'landfill' in p['title'].lower(): return 'p7'
  if 'GOAT parents' in p['title']: return 'p1'
  if 'B2C' in p['tag']: return 'p1'
  if 'B2B' in p['tag']: return 'p2'
  return ''
for p in probs: p['key']=pkey(p); p['main']=p['tag'].startswith('Problem')
# segment money
R={x['segment']:x for x in []}
realseg=collections.defaultdict(lambda:[0,0,0.0])
for x in tree['real']:
  g=realseg[x['segment']]; g[0]+=1; g[1]+=x['bookings']; g[2]+=x['real']
kind=collections.defaultdict(lambda:[0,0,0,0])
icpk=collections.defaultdict(lambda:[0,0,0,0])
for a in tree['accounts']:
  g=kind[a['kind']]; g[0]+=1; g[1]+=a['under']; g[2]+=a['mid']; g[3]+=a['best']
  g=icpk[a['icp']]; g[0]+=1; g[1]+=a['under']; g[2]+=a['mid']; g[3]+=a['best']
SEG={
 'CDD / HOA':(['CDD / HOA / master-planned'],['CDD / HOA / master-planned']),
 'country club':(['Golf & country clubs'],['Golf & country clubs']),
 'any programmer':('ICP:Professional programmers',None),
 'senior living':(['Senior living (ALF / nursing / memory / IL)','Senior centers & adult day'],['Senior living (ALF / nursing / memory / IL)']),
 'memory care':(['Senior living (ALF / nursing / memory / IL)','Senior centers & adult day'],['Senior living (ALF / nursing / memory / IL)']),
 'VPK / preschool':(['VPK & childcare'],['VPK & childcare']),
 'schools':(['Public schools & PTAs','Private & independent schools'],['Schools']),
 'PTA':(['Public schools & PTAs'],['Schools']),
 'PPEC':(['PPEC'],['PPEC']),
 'church':(['Churches / places of worship'],['Churches / places of worship']),
 'corporate':(['Corporate HR & events'],['Corporate HR & events']),
 'festivals':(['Fairs & festivals'],[]),
 'homeschool co-op':(['Homeschool groups & co-ops'],[]),
 'venue / local business':('ICP:Business owners',[]),
 'local business owner':('ICP:Business owners',[]),
 'nonprofit / school / church':(['Foundations & nonprofits'],['Foundations & nonprofits']),
 'philanthropist':(['Foundations & nonprofits'],['Foundations & nonprofits']),
}
def segmoney(seg,icp):
  if icp=='Parents and families' or icp.startswith('Families'):
    r=realseg['Families / consumer']
    return dict(segLabel='Families / consumer',rec=round(r[2],2),recN=r[0],recB=r[1],accN=0,calc=None,calcNote='Families are not accounts in the account tree, so there is no summed account opportunity. Per-deal range only.')
  if seg not in SEG: return dict(segLabel=seg,rec=None,accN=0,calc=None,calcNote='No accounts or recorded deals tied to this segment yet.')
  ks,rs=SEG[seg]
  if isinstance(ks,str):
    g=icpk[ks[4:]]; lab='All '+ks[4:].lower()+' accounts'
  else:
    g=[0,0,0,0]
    for k in ks:
      for j in range(4): g[j]+=kind[k][j]
    lab=' + '.join(ks)
  rec=None;recN=0;recB=0
  if rs is None:
    rs=[s for s in realseg if s not in('Families / consumer','Foundations & nonprofits','Other booked work')]
  if rs:
    rec=round(sum(realseg[s][2] for s in rs),2); recN=sum(realseg[s][0] for s in rs); recB=sum(realseg[s][1] for s in rs)
  return dict(segLabel=lab,recSeg=', '.join(rs) if rs else '',rec=rec,recN=recN,recB=recB,accN=g[0],calc=dict(under=g[1],mid=g[2],best=g[3]),calcNote='')
out=[];miss=[]
for c in cards:
  p=tp.get(c['name'])
  if not p: miss.append(c['name']); continue
  w=W[c['id']]
  seg=c['who'].split('·',1)[1].strip() if '·' in c['who'] else c['who']
  pk=[x for x in c['tags'].split() if re.match(r'p\d$',x)]
  out.append(dict(id=c['id'],ico=c['ico'],who=c['who'],seg=seg,name=c['name'],icp=p['icp'],problem=p['problem'],pk=pk,
    wiifm=w[0],wrong=c['wrong'],wish=c['wish'],adv=w[1],offer=c['offer'],revs=w[2],price=c['scale'],
    deal=dict(under=p['under'],mid=p['mid'],best=p['best']),money=segmoney(seg,p['icp']),src=c['src'],chips=c['chips']))
print('cards',len(out),'missing',miss)
# ICP summary
icps=[]
for icp in dict.fromkeys(x['icp'] for x in out):
  k=icpk.get(icp)
  icps.append(dict(icp=icp,n=sum(1 for x in out if x['icp']==icp),acc=k[0] if k else 0,calc=k[2] if k else None,calcU=k[1] if k else None,calcB=k[3] if k else None))
realmap={'Families / consumer':'Parents and families','Foundations & nonprofits':'Giving: nonprofits and sponsors','Other booked work':None}
recIcp=collections.defaultdict(float)
for s,g in realseg.items():
  m=realmap.get(s,'Professional programmers')
  recIcp[m or 'Unassigned']+=g[2]
for i in icps: i['rec']=round(recIcp.get(i['icp'],0),2) if i['icp'] in recIcp else None
covered=set()
for k,(ks,rs) in SEG.items():
  if isinstance(ks,list): covered|=set(ks)
gapKinds=[dict(kind=k,n=v[0],mid=v[2]) for k,v in kind.items() if k in('Parks & recreation','Libraries','Colleges & universities','Hotels & resorts')]
gapReal=[dict(seg=s,n=g[0],rec=round(g[2],2)) for s,g in realseg.items() if s in('Parks & recreation','Colleges & universities','Other booked work')]
data=dict(cards=out,probs=probs,icps=icps,rev=REV,gapKinds=gapKinds,gapReal=gapReal,recTotal=round(sum(g[2] for g in realseg.values()),2))
json.dump(data,open(B+'wiifm-icp/data.json','w'),ensure_ascii=False)
print(json.dumps(icps,indent=0)); print(gapKinds,gapReal,data['recTotal'])
for p in probs: print(p['key'],p['tag'],'|',p['title'])
