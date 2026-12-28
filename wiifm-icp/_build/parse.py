
import re,json,html
t=open('/workspace/funded-budget-pages/icp-empathy-visuals/index.html').read()
def clean(s): 
  s=re.sub(r'<[^>]+>','',s); return html.unescape(re.sub(r'\s+',' ',s)).strip()
cards=[]
for m in re.finditer(r'<article class="card ?([^"]*)" data-tags="([^"]*)"(?: id="([^"]*)")?>(.*?)</article>',t,re.S):
  cls,tags,id_,b=m.groups()
  g=lambda p: (lambda x: clean(x.group(1)) if x else '')(re.search(p,b,re.S))
  cards.append(dict(cls=cls,tags=tags,id=id_,ico=g(r'class="ico">(.*?)</div>'),who=g(r'class="who">(.*?)</div>'),name=g(r'<h3>(.*?)</h3>'),
   wrong=g(r'step wrong">.*?<p>(.*?)</p>'),wish=g(r'step wish">.*?<p>(.*?)</p>'),offer=g(r'step offer">.*?<p>(.*?)</p>'),
   scale=g(r'class="scale">(.*?)</span>'),chips=[clean(c) for c in re.findall(r'class="chip">(.*?)</span>',b)],src=g(r'class="src">(.*?)</span>')))
# section ids
secs=[(m.start(),m.group(1)) for m in re.finditer(r'<section id="([^"]*)"',t)]
for c in cards:
  pos=t.find('id="%s"'%c['id']) if c['id'] else -1
  c['section']=[s for p,s in secs if p<pos][-1] if pos>0 else ''
# problem statements
ps=[]
i=t.find('Every problem statement')
blk=t[i:t.find('</section>',i)]
for m in re.finditer(r'<a[^>]*href="([^"]*)"[^>]*>(.*?)</a>',blk,re.S):
  ps.append((m.group(1),clean(m.group(2))[:300]))
json.dump(dict(cards=cards,ps=ps),open('/workspace/funded-budget-pages/wiifm-icp/_build/cards.json','w'),indent=1,ensure_ascii=False)
print(len(cards))
