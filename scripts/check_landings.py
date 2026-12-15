#!/usr/bin/env python3
"""Check generated content, navigation and structured data before publication."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlparse, unquote
from collections import Counter
import json
import re
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
class Page(HTMLParser):
    def __init__(self, content):
        super().__init__(convert_charrefs=True)
        self.tags=[];self.scripts=[];self.script=None;self.feed(content)
    def handle_starttag(self, tag, attrs):
        a=dict(attrs);self.tags.append((tag,a))
        if tag=='script' and a.get('type')=='application/ld+json':self.script=''
    def handle_data(self, data):
        if self.script is not None:self.script+=data
    def handle_endtag(self, tag):
        if tag=='script' and self.script is not None:
            self.scripts.append(json.loads(self.script));self.script=None

manifest=json.loads((ROOT/'landing-manifest.json').read_text())
assert len(manifest)==20
existing=json.loads((ROOT/'existing-paths.json').read_text()) if (ROOT/'existing-paths.json').exists() else [str(p.relative_to(ROOT)) for p in ROOT.rglob('*') if p.is_file()]
known=set(existing)|{str(p.relative_to(ROOT)) for p in ROOT.rglob('*') if p.is_file()}
titles=[];descriptions=[];urls=[];pages=[]
for entry in manifest:
    path=urlparse(entry['url']).path.lstrip('/')+'index.html'
    text=(ROOT/path).read_text();p=Page(text);pages.append((path,p))
    assert sum(t=='h1' for t,a in p.tags)==1,path
    assert sum(t=='title' for t,a in p.tags)==1,path
    canonical=[a['href'] for t,a in p.tags if t=='link' and a.get('rel')=='canonical']
    assert canonical==[entry['url']],(path,canonical)
    desc=[a['content'] for t,a in p.tags if t=='meta' and a.get('name')=='description']
    assert desc==[entry['description']]
    robots=[a.get('content','') for t,a in p.tags if t=='meta' and a.get('name')=='robots']
    assert all('noindex' not in r for r in robots),path
    ids=[a['id'] for t,a in p.tags if 'id' in a]
    assert len(ids)==len(set(ids)),path
    assert all(a.get('alt') for t,a in p.tags if t=='img'),path
    assert len(p.scripts)==1,path
    graph=p.scripts[0]['@graph']
    types={n['@type'] for n in graph}
    assert {'WebPage','BreadcrumbList','FAQPage'}<=types,path
    assert ('LodgingBusiness' if entry['brand']=='house' else 'Restaurant') in types,path
    assert 'AggregateRating' not in json.dumps(graph),path
    assert '/wp-content/' not in text,path
    titles.append(entry['title']);descriptions+=desc;urls+=canonical
assert len(set(titles))==len(titles)
assert len(set(descriptions))==len(descriptions)
for path in ['esperienze/index.html','boutique-house.html','ristorante/index.html','index.html']:
    pages.append((path,Page((ROOT/path).read_text())))
for path,p in pages:
    for tag,a in p.tags:
        target=a.get('href') if tag in ('a','link') else a.get('src') if tag in ('img','script') else None
        if not target:continue
        parsed=urlparse(target)
        if parsed.scheme and not (parsed.scheme=='https' and parsed.netloc=='53040.it'):continue
        if parsed.netloc and parsed.netloc!='53040.it':continue
        if target.startswith('#'):
            assert parsed.fragment in {a.get('id') for t,a in p.tags},(path,target)
            continue
        address=unquote(parsed.path)
        if not address:continue
        if address.startswith('/'):
            resolved=address.lstrip('/')
        else:
            import posixpath
            resolved=posixpath.normpath(str(Path(path).parent/address))
        if address.endswith('/') or not resolved:resolved=resolved.rstrip('/')+'/index.html' if resolved else 'index.html'
        assert resolved in known,(path,target,resolved)
hub=Page((ROOT/'esperienze/index.html').read_text())
hub_urls={a.get('href') for t,a in hub.tags if t=='a' and a.get('class')=='hub-link'}
assert len(hub_urls)==20
assert {urlparse(u).path for u in urls}==hub_urls
xml=ET.parse(ROOT/'sitemap.xml').getroot()
sitemap=[e.text for e in xml.findall('{*}url/{*}loc')]
assert len(sitemap)==len(set(sitemap))==29
assert set(urls)|{'https://53040.it/esperienze/'}<=set(sitemap)
assert (ROOT/'ristorante/index.html').read_text().count('<!-- holiday-news:start -->')==1
print('PASS: 20 unique landing pages; 29 sitemap URLs; canonical/meta/JSON-LD; one H1; complete directory; local links, assets, anchors and PDFs; seasonal markers preserved.')
print('Description lengths:',min(map(len,descriptions)),max(map(len,descriptions)))
