from pathlib import Path
from runpy import run_path
apply_icons = run_path("scripts/site_icons.py")["apply_icons"]
import re, json
from urllib.parse import quote

root = Path('ristorante')
home = (root / 'index.html').read_text()
articles = [
    dict(slug='gradisce-un-dessert', title='Gradisce un dessert?', category='Il lato dolce',
         image='Screenshot-2026-01-09-alle-11.12.43.png', video='WhatsApp-Video-2026-01-09-at-11.17.40.mp4',
         body='<p class="article-lead">Per la nostra Rubrica “Gradisce un Dessert?” vi presentiamo il nostro…</p><p>Biscotto al Pistacchio, Tartare di Ananas, Gel al Passion Fruit, namelaka al limone, salsa allo zafferano.</p>'),
    dict(slug='la-ribollita', title='La Ribollita', category='Sapori di Toscana',
         image='Screenshot-2026-01-09-alle-11.04.35.png', video='WhatsApp-Video-2026-01-09-at-11.11.43.mp4',
         body='<p class="article-lead">Una coccola che profuma di casa e scalda il cuore, cucchiaio dopo cucchiaio.</p><p>Alla 53040, crediamo che la cucina sia fatta di passione, tradizione e ingredienti di qualità. E la nostra ribollita ne è l’esempio perfetto.</p><p>Preparata seguendo la ricetta tradizionale toscana, con pane raffermo, cavolo nero, fagioli e verdure freschissime, la nostra ribollita è un’esplosione di sapori rustici e avvolgenti. Ogni cucchiaio racconta una storia: quella della Toscana autentica, dei sapori di una volta e della cura con cui scegliamo ogni ingrediente.</p><p>Servita calda e fumante, è il comfort food per eccellenza, perfetta per chi cerca un piatto che scaldi il cuore e soddisfi il palato. Venite a provarla da 53040: la nostra ribollita vi farà innamorare al primo assaggio!</p><p><strong>Ribollita: il cuore caldo della Toscana nel piatto.</strong></p>'),
    dict(slug='il-tuo-veganuary', title='Il tuo VegAnuary', category='Scelte di gusto',
         image='Screenshot-2026-01-09-alle-10.52.25.png', video='WhatsApp-Video-2026-01-09-at-11.13.32.mp4',
         body='<p class="article-lead">Veganuary al 53040</p><p>Gennaio è il mese perfetto per provare qualcosa di nuovo! Unisciti a noi per il Veganuary e scopri le nostre deliziose proposte 100% vegane, preparate con ingredienti freschi e locali.</p><h2>Cosa ti aspetta</h2><ul><li>Piatti creativi e nutrienti, dal sapore sorprendente</li><li>Opzioni per tutti: dal pranzo alla cena, sempre vegane</li><li>Un’esperienza gastronomica che fa bene a te, agli animali e al pianeta</li></ul><p>Vieni a scoprire che il vegano può essere gustoso, locale e indimenticabile!</p>'),
]
for article in articles:
    home = home.replace('href="https://www.53040.it/' + article['slug'] + '/"', 'href="news/' + article['slug'] + '/"')

# These destinations are internal sections, so no navigation returns to WordPress.
home = home.replace('href="https://www.53040.it/la-cucina-al-53040/"', 'href="#menu"').replace('La nostra idea di cucina <span', 'Scopri le nostre proposte <span')
home = home.replace('href="https://www.53040.it/chi-siamo/"', 'href="#contatti"').replace('Conosciamoci meglio <span', 'Vieni a trovarci <span')
home = re.sub(r'style\.css\?[^"\s]+', 'style.css?v=20261214-news', home)
home = home.replace('src="app.js"', 'src="app.js?v=20261214-news"')

menus = [('Antipasti','00_antipasti.pdf'), ('Primi','01_primi.pdf'), ('Secondi','02_secondi.pdf'), ('Contorni','02b_contorni.pdf'), ('Burger','03_burgher.pdf'), ('Pizze','04_pizze.pdf'), ('Dolci','05_dolci.pdf'), ('Vini','06_vini.pdf'), ('Cocktail','07_cocktail.pdf')]
menu_directory = root / 'menu'
menu_directory.mkdir(exist_ok=True)
(menu_directory / 'manifest.json').write_text(json.dumps([{'label':label,'file':name} for label,name in menus],ensure_ascii=False,indent=2)+'\n')
menu_items = []
for label, name in menus:
    if (menu_directory / name).is_file():
        menu_items.append(f'<a href="pdf.html?file={quote("menu/" + name, safe="")}&amp;title={quote(label)}" target="_blank" rel="noopener noreferrer" aria-label="{label}: apri il PDF in una nuova scheda">{label}<span class="pdf-label">PDF ↗</span></a>')
    else:
        menu_items.append(f'<span class="menu-category">{label}</span>')
menu_html = '<div class="menu-links menu-pdfs">' + ''.join(menu_items) + '</div>'
if not all((menu_directory / name).is_file() for _,name in menus):
    menu_html += '<p class="menu-availability">Per consultare i menu, <a href="https://wa.me/393471893455?text=Vorrei%20consultare%20i%20vostri%20menu">scrivici su WhatsApp ↗</a>.</p>'
else:
    menu_html += '<p class="menu-availability">Ogni menu si apre in una nuova scheda, in formato PDF.</p>'
home = re.sub(r'<div class="menu-links(?: menu-pdfs)?">.*?</div>(?:<p class="menu-availability">.*?</p>)?', lambda _: menu_html, home, count=1)
(root / 'index.html').write_text(apply_icons(home, '../'))

head = home.split('<body>')[0]
header = re.search(r'<header class="header">.*?</header>',home,re.S).group()
footer = re.search(r'<footer>.*?</footer>',home,re.S).group()
mobile = re.search(r'<a class="mobile-book".*?</a>',home,re.S).group()
for article in articles:
    path=root/'news'/article['slug']; path.mkdir(parents=True,exist_ok=True)
    page_head=re.sub(r'<title>.*?</title>', '<title>'+article['title']+' · 53040 Da Marco</title>',head)
    page_head=re.sub(r'<meta name="description" content="[^"]*">','<meta name="description" content="'+re.sub('<[^>]+>','',article['body']).replace('"','&quot;')[:155]+'">',page_head)
    page_head=page_head.replace('href="style.css','href="../../style.css').replace('src="app.js','src="../../app.js')
    page_head=page_head.replace('href="hero-news.css', 'href="../../hero-news.css').replace('src="hero-news.js', 'src="../../hero-news.js')
    page_head=page_head.replace('href="reviews.css', 'href="../../reviews.css').replace('src="reviews.js', 'src="../../reviews.js')
    page_header=re.sub(r'href="#([^" ]+)"',r'href="../../#\1"',header)
    page_header=page_header.replace('src="../media/', 'src="../../../media/')
    page_footer=footer.replace('href="#inizio"','href="../../#inizio"')
    related=''.join('<a class="related-link" href="../'+a['slug']+'/">'+a['title']+' <span aria-hidden="true">↗</span></a>' for a in articles if a!=article)
    page=page_head+'<body class="article-page"><a class="skip" href="#contenuto">Vai al contenuto</a>'+page_header+'<main id="contenuto"><article class="article-layout section"><a class="line-link article-back" href="../../#novita">← Tutte le novità</a><div class="article-heading"><p class="eyebrow">News & Experience · '+article['category']+'</p><h1>'+article['title']+'</h1></div><div class="article-columns"><div class="article-body">'+article['body']+'<a class="line-link" href="../../#menu" target="_blank" rel="noopener noreferrer">Scopri i menu <span aria-hidden="true">↗</span></a></div><figure class="article-media"><video controls playsinline preload="metadata" aria-label="Video: '+article['title']+'" poster="../../../media/ristorante/'+article['image']+'"><source src="https://www.53040.it/wp-content/uploads/2026/01/'+article['video']+'" type="video/mp4">Il tuo browser non supporta la riproduzione video.</video><figcaption>Dal nostro mondo · 53040 Da Marco</figcaption></figure></div></article><aside class="related section" aria-labelledby="related-title"><p class="eyebrow" id="related-title">Potrebbe interessarti anche</p><div>'+related+'</div></aside><section class="booking section"><p class="eyebrow">Vieni a provare la tua esperienza 53040 a Cetona</p><h2>In quanti <em>siete?</em></h2><p>Ti aspettiamo alla nostra tavola.</p><a class="button light" href="https://wa.me/393471893455?text=Vorrei%20prenotare%20un%20tavolo">Prenota su WhatsApp ↗</a></section></main>'+page_footer+mobile+'</body></html>'
    (path/'index.html').write_text(apply_icons(page, '../../../'))
print('Created 3 article pages and 9 menu categories.')
