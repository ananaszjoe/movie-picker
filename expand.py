"""Append the watchlist to a fresh build of the original collection."""
from pathlib import Path
import json,re,subprocess,concurrent.futures as cf

def get(url):
    return subprocess.check_output(['curl','-fsSL','--retry','2','--max-time','35',url])

def fetch(pair):
    row,plot=pair
    key,credit,note,alias=(row.split('|')+['']*3)[:4]
    i,slug=key.split()
    id='tt'+i
    series=slug.startswith('tv/')
    source='series' if series else 'movie'
    m=json.loads(get(f'https://v3-cinemeta.strem.io/meta/{source}/{id}.json'))['meta']
    video=trailers[i]
    o=json.loads(get('https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v='+video+'&format=json'))
    for k in ['poster','background']:
        dest=Path('docs/art/'+id+k+'.jpg')
        if dest.exists():continue
        urls=[f'https://images.metahub.space/{k}/{s}/{id}/img' for s in ['medium','large','small']]
        if k=='background':urls.append(f'https://i.ytimg.com/vi/{video}/hqdefault.jpg')
        for url in urls:
            try:data=get(url)
            except subprocess.CalledProcessError:continue
            if data.startswith((b'RIFF',b'\xff\xd8',b'\x89PNG')) and len(data)>5000:
                dest.write_bytes(data)
                break
        assert dest.exists(),id
    rt={}
    if i!='9055320':
        html=get('https://www.rottentomatoes.com/'+('' if series else 'm/')+slug).decode()
        rt=json.loads(re.search(r'application/ld\+json">(.*?)</script>',html,re.S)[1])['aggregateRating']
    year={'2866360':'2013','3416742':'2014','4972582':'2016','0107818':'1993'}.get(i,str(m['year'])[:4])
    if i=='0165643':alias='Black and White'
    if i=='1003052':m['name'],alias='Secret défense','Secret Defense'
    if i=='0290988':note='Netflix · Season 8 trailer'
    if i=='8014982':
        m['cast']=['Kristina Bogic','Geena Meszaros','Sara Boustany']
        m['imdbRating']=m.get('imdbRating') or '7.3'
    return dict(id=id,title=m['name'],year=year,cast=m['cast'][:3],genres=m['genres'],
                minutes=int(re.search(r'\d+',m.get('runtime') or '0')[0]),rating=m.get('imdbRating'),
                rt=slug,score=rt.get('ratingValue'),audience=rt.get('name')=='AudienceScore',
                videos={video:[o['title'],o['author_name']]},credit=credit,note=note,alias=alias,
                series=series,download=i!='0169547',plot=plot,video=video)

trailers=dict(line.split() for line in Path('trailers.txt').read_text().splitlines())
def additions():
    rows=Path('additions.txt').read_text().splitlines()
    plots=Path('synopses.txt').read_text().splitlines()
    with cf.ThreadPoolExecutor(6) as pool:
        return list(pool.map(fetch,zip(rows,plots,strict=True)))
