import subprocess,json,re,concurrent.futures as cf,pathlib
def get(url):
 return subprocess.check_output(['curl','-Ls','--max-time','25',url])
def fetch(row):
 id,slug=row.split()
 id='tt'+id
 m=json.loads(get('https://v3-cinemeta.strem.io/meta/movie/'+id+'.json'))['meta']
 rt=get('https://www.rottentomatoes.com/m/'+slug).decode()
 match=re.search(r'application/ld\+json">(.*?)</script>',rt,re.S)
 r=json.loads(match[1]) if match else {}
 assert r['aggregateRating']['ratingValue']
 for key in ['poster','background']:
  if pathlib.Path("docs/art/"+id+key+".jpg").exists():continue
  data=get(m[key].replace('/small/','/medium/'))
  if len(data)<5000:data=get(m[key].replace('/medium/','/large/'))
  assert data.startswith(b'RIFF') or data.startswith(b'\xff\xd8')
  if len(data)>5000:pathlib.Path('docs/art/'+id+key+'.jpg').write_bytes(data)
 videos={}
 for t in [dict(source=trailers[rows.index(row)])]:
  v=t['source']
  try:
   o=json.loads(get('https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v='+v+'&format=json'))
   videos[v]=[o['title'],o['author_name']]
  except:pass
 print(id,videos,flush=True)
 assert videos
 return dict(audience=r['aggregateRating']['name']=='AudienceScore',id=id,title=m['name'],year=m['year'],cast=m['cast'],genres=m['genres'],minutes=int(m['runtime'].split()[0]),rating=m['imdbRating'],rt=slug,score=r.get('aggregateRating',{}).get('ratingValue'),videos=videos)
rows="""0144084 american_psycho
21942866 dream_scenario
0071853 monty_python_and_the_holy_grail
7286456 joker_2019
12758060 tetris
0084787 1021244-thing
2582802 whiplash_2014
0082045 banana_joe
0069697 watch_out_were_mad
0095016 die_hard
12042730 project_hail_mary
0096256 they_live
0093779 princess_bride
0120663 eyes_wide_shut""".splitlines()
trailers='81mibtQWWBg q3x9iUL-74w 4b52A3sKz-I zAGVQLHvwOY -BLM1naCfME ySvzHdtCiWE Df1xkYYbYrY g45C_4Mr63U TPZQWetE33U gYWvwkXreaI m08TxIsFTRI vSVQ975eTBI KmXptjknRa8 VSS47StLOhk'.split()
plots="""A Manhattan banker has impeccable taste in suits, restaurants and business cards. Keeping up appearances gets harder as his violent impulses grow.
An unremarkable professor becomes famous overnight when strangers around the world start seeing him in their dreams.
King Arthur assembles a band of knights for a sacred quest. Their biggest obstacles include a stubborn guard, a rabbit and a very small travel budget.
A struggling clown dreams of a career in stand-up as Gotham’s streets simmer with anger and his own life begins to unravel.
A game designer heads to Moscow to secure the rights to a deceptively simple puzzle, only to find himself playing by Cold War rules.
An Antarctic research crew encounters a creature that can imitate its victims. In a station cut off by snow, even familiar faces become suspect.
A young jazz drummer wins a seat in an elite ensemble, where a relentless conductor tests how far he’ll go for the perfect take.
A banana trader ventures into the city for a permit and finds that red tape can be tougher to handle than a boatload of crooks.
Two rivals win a single red dune buggy. When a local gang wrecks it, the pair agree on one thing — they want a replacement.
A New York cop arrives in Los Angeles for Christmas and finds himself alone against armed intruders in a high-rise office tower.
A science teacher wakes up alone on a spaceship, light-years from Earth. As his memory returns, he must figure out how to save a dying sun.
A drifter finds a pair of sunglasses that reveal a second, far more sinister version of Los Angeles.
A farm boy and a princess are separated by fate in a storybook adventure filled with sword fights, unlikely allies and true love.
A confession sends a Manhattan doctor wandering through a winter night, drawn ever deeper into the private lives of strangers.""".splitlines()
with cf.ThreadPoolExecutor(5) as pool: films=list(pool.map(fetch,rows))
for i,m in enumerate(films):
 m.update(plot=plots[i],video=trailers[i])
films[7]['alias']='Banános Joe'
films[8].update(alias='Különben dühbe jövünk',title="Watch Out, We're Mad!")
films[4]['cast']=['Taron Egerton','Nikita Efremov','Sofia Lebedeva']
films[10]['genres']=['Sci-Fi','Adventure','Drama']
films[3]['genres']=['Crime','Drama','Thriller']
films[12]['genres'].append('Fantasy')
from expand import additions
films.extend(additions())
pathlib.Path('docs/data.js').write_text('const films='+json.dumps(films,ensure_ascii=False,indent=2))
