from pathlib import Path
from runpy import run_path
apply_icons = run_path("scripts/site_icons.py")["apply_icons"]
import re
from urllib.parse import quote, unquote

root = Path('ristorante')
home = (root / 'index.html').read_text()
events = [
 dict(slug='natale-2026', title='Natale al 53040', date='25 dicembre 2026', iso='2026-12-25', number='25', month='Dicembre', category='Il piacere di ritrovarsi',
      intro='Il Natale ha il sapore delle cose condivise.', body='Festeggia con noi al 53040, a Cetona. Per la tavola delle feste abbiamo preparato due menu dedicati: una proposta classica e una versione vegan. Scegli il tuo percorso e scopri tutti i piatti nei menu qui sotto.',
      pdfs=[('Menu di Natale · Classico','Natale%202026_20261130_203358_0000.pdf'), ('Menu di Natale · Vegan','natale%20veg%202026_20261201_141458_0000.pdf')], kind='christmas'),
 dict(slug='capodanno-2026', title='Capodanno al 53040', date='31 dicembre 2026', iso='2026-12-31', number='31', month='Dicembre', category='Un brindisi al nuovo anno',
      intro='Salutiamo il 2026, insieme a tavola.', body='Una serata da condividere, un brindisi e il piacere della buona cucina. Al 53040 ti aspettano due menu per Capodanno: una proposta classica e una versione vegan. Consulta i PDF per scoprire i piatti e i dettagli di ciascun percorso.',
      pdfs=[('Menu di Capodanno · Classico','Capodanno.pdf'), ('Menu di Capodanno · Vegan','Capodanno_Vegan.pdf')], kind='new-year')
]
cards='\n'.join('<a class="holiday-card '+e['kind']+'" href="news/'+e['slug']+'/"><div class="holiday-card-top"><span class="eyebrow">'+e['category']+'</span><span aria-hidden="true">↗</span></div><div class="holiday-date"><strong>'+e['number']+'</strong><span>'+e['month']+'<br>2026</span><i aria-hidden="true">✳</i></div><h3>'+e['title']+'</h3><p>Scopri i menu classico e vegan</p></a>' for e in events)
block='<!-- holiday-news:start -->\n<div class="holiday-news" data-expires="2027-01-01T00:00:00+01:00">'+cards+'</div>\n<!-- holiday-news:end -->'
if '<!-- holiday-news:start -->' in home:
 home=re.sub(r'<!-- holiday-news:start -->.*?<!-- holiday-news:end -->',lambda _:block,home,flags=re.S)
else:
 home=home.replace('      <div class="news-grid">', '      '+block+'\n      <div class="news-grid">',1)
home=re.sub(r'style\.css\?[^"\s]+','style.css?v=20261214-holidays',home)
home=re.sub(r'app\.js\?[^"\s]+','app.js?v=20261214-holidays',home)
(root/'index.html').write_text(apply_icons(home, '../'))
head=home.split('<body>')[0]
header=re.search(r'<header class="header">.*?</header>',home,re.S).group()
footer=re.search(r'<footer>.*?</footer>',home,re.S).group()
mobile=re.search(r'<a class="mobile-book".*?</a>',home,re.S).group()
for event in events:
 page_head=re.sub(r'<title>.*?</title>','<title>'+event['title']+' · Menu classico e vegan</title>',head)
 page_head=re.sub(r'<meta name="description" content="[^"]*">','<meta name="description" content="'+event['title']+', '+event['date']+'. Scopri i menu classico e vegan e prenota il tuo tavolo a Cetona.">',page_head)
 page_head=page_head.replace('href="style.css','href="../../style.css').replace('src="app.js','src="../../app.js')
 page_head=page_head.replace('href="hero-news.css', 'href="../../hero-news.css').replace('src="hero-news.js', 'src="../../hero-news.js')
 page_head=page_head.replace('href="reviews.css', 'href="../../reviews.css').replace('src="reviews.js', 'src="../../reviews.js')
 page_header=re.sub(r'href="#([^" ]+)"',r'href="../../#\1"',header)
 page_header=page_header.replace('src="../media/', 'src="../../../media/')
 page_footer=footer.replace('href="#inizio"','href="../../#inizio"')
 pdfs=''.join('<a class="holiday-pdf" href="../../pdf.html?file='+quote("news/Festivita/"+unquote(filename),safe="")+'&amp;title='+quote(label)+'" target="_blank" rel="noopener noreferrer" aria-label="'+label+': apri il PDF in una nuova scheda"><span>'+label+'</span><small>Apri PDF ↗</small></a>' for label,filename in event['pdfs'])
 other=next(e for e in events if e!=event)
 related='<aside class="related section" aria-labelledby="related-title"><p class="eyebrow" id="related-title">Le altre occasioni per stare insieme</p><div><a class="related-link" href="../'+other['slug']+'/">'+other['title']+' <span aria-hidden="true">↗</span></a><a class="related-link" href="../../#novita">Tutte le novità <span aria-hidden="true">↗</span></a></div></aside>'
 page=page_head+'<body class="article-page"><a class="skip" href="#contenuto">Vai al contenuto</a>'+page_header+'<main id="contenuto"><article class="article-layout section"><a class="line-link article-back" href="../../#novita">← Tutte le novità</a><div class="article-heading"><p class="eyebrow">News & Experience · Festività</p><h1>'+event['title']+'</h1><p class="event-date"><time datetime="'+event['iso']+'">'+event['date']+'</time> · Cetona, Toscana</p></div><div class="article-columns"><div class="article-body"><p class="article-lead">'+event['intro']+'</p><p>'+event['body']+'</p><p>I menu si aprono in una nuova scheda. Per informazioni e prenotazioni, scrivici su WhatsApp o chiamaci al <a href="tel:+390578237066">0578 237066</a>.</p><a class="line-link" href="https://wa.me/393471893455?text=Vorrei%20informazioni%20per%20'+('Natale%202026' if event['kind']=='christmas' else 'Capodanno%202026')+'">Informazioni e prenotazioni <span aria-hidden="true">↗</span></a></div><div class="holiday-menu-panel '+event['kind']+'"><p class="eyebrow">'+event['date']+'</p><h2>Una festa.<br>Due <em>percorsi.</em></h2>'+pdfs+'</div></div></article>'+related+'</main>'+page_footer+mobile+'</body></html>'
 folder=root/'news'/event['slug'];folder.mkdir(parents=True,exist_ok=True);(folder/'index.html').write_text(apply_icons(page, '../../../'))
print('Created Natale and Capodanno articles, four direct PDF links, and marked seasonal news cards.')
