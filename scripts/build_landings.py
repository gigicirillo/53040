#!/usr/bin/env python3
"""Build the themed 53040 pages, public directory, homepage links and sitemap."""
from pathlib import Path
from html import escape, unescape
from urllib.parse import quote
import json
import re
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
DOMAIN = 'https://53040.it'
PAGES = json.loads((ROOT / 'content/landings.json').read_text())
BY_KEY = {p['key']: p for p in PAGES}
if (ROOT / 'source.json').exists():
    SOURCE = json.loads((ROOT / 'source.json').read_text())
else:
    SOURCE = {
        'house': (ROOT / 'boutique-house.html').read_text(),
        'restaurant': (ROOT / 'ristorante/index.html').read_text(),
        'home': (ROOT / 'index.html').read_text(),
        'reviews': json.loads((ROOT / 'ristorante/reviews.json').read_text()),
        'sitemap': (ROOT / 'sitemap.xml').read_text(),
    }
BOOKING = unescape(re.search(r'<a class="booking-pin booking-primary glass"[^>]+href="([^"]+)"', SOURCE['house']).group(1))
WA = 'https://wa.me/393471893455'
HOUSE_MAIN = '/boutique-house.html'
RESTAURANT_MAIN = '/ristorante/'
HUB = '/esperienze/'
LOGO = '/media/ristorante/Logo_Da-marco_20251106_102124_0000.pdf_20251118_234927_0000-02-1536x559.png'
MENU_FILES = [('Antipasti', '00_antipasti.pdf'), ('Primi', '01_primi.pdf'), ('Secondi', '02_secondi.pdf'), ('Contorni', '02b_contorni.pdf'), ('Burger', '03_burgher.pdf'), ('Pizze', '04_pizze.pdf'), ('Dolci', '05_dolci.pdf'), ('Vini', '06_vini.pdf'), ('Cocktail', '07_cocktail.pdf')]
WRITTEN = []

def h(value):
    return escape(str(value), quote=True)

def url(page):
    category = 'boutique-house' if page['brand'] == 'house' else 'ristorante'
    return '/' + category + '/' + page['slug'] + '/'

def full(path):
    return path if path.startswith('https://') else DOMAIN + '/' + path.lstrip('/')

def heading(page):
    return page['seoTitle'].split(' | ')[0]

def arrow():
    return '<svg class="arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 18 18 6M6 6h12v12"/></svg>'

def action(href, label, secondary=False, external=False):
    attrs = ' target="_blank" rel="noopener noreferrer"' if external else ''
    return f'<a class="cta{" secondary" if secondary else ""}" href="{h(href)}"{attrs}>{h(label)}{arrow()}</a>'

def business(brand):
    house = brand == 'house'
    item = {
        '@type': 'LodgingBusiness' if house else 'Restaurant',
        '@id': full(HOUSE_MAIN if house else RESTAURANT_MAIN) + '#business',
        'name': '53040 Boutique House Da Marco' if house else '53040 Ristorante e Pizzeria Da Marco',
        'url': full(HOUSE_MAIN if house else RESTAURANT_MAIN),
        'image': [full('/media/gallery/19.jpg' if house else '/media/ristorante/IMG_1249-1536x864.jpeg')],
        'telephone': '+393471893455' if house else '+390578237066',
        'address': {'@type': 'PostalAddress', 'streetAddress': 'Via Unione Europea, 12' if house else 'Via Martiri della Libertà, 30', 'addressLocality': 'Cetona', 'addressRegion': 'SI', 'postalCode': '53040', 'addressCountry': 'IT'},
        'sameAs': ['https://www.instagram.com/53040.boutiquehouse/', 'https://www.facebook.com/profile.php?id=61596478221511'] if house else ['https://www.instagram.com/53040_ristorante/', 'https://www.facebook.com/53040ristorante', 'https://www.tiktok.com/@53040254lex'],
    }
    if house:
        item['description'] = 'Casa indipendente a Cetona per un massimo di quattro ospiti, con giardino privato recintato, cucina attrezzata e parcheggio privato coperto.'
        item['amenityFeature'] = [{'@type': 'LocationFeatureSpecification', 'name': n, 'value': True} for n in ['Giardino privato recintato', 'Parcheggio privato coperto', 'Cucina attrezzata', 'Wi-Fi in fibra ottica', 'Aria condizionata', 'Lavatrice', 'Asciugatrice']]
    else:
        item.update({'servesCuisine': ['Italiana', 'Toscana', 'Pizza'], 'acceptsReservations': True, 'hasMenu': full(url(BY_KEY['menu'])), 'openingHoursSpecification': [{'@type': 'OpeningHoursSpecification', 'dayOfWeek': ['Monday', 'Tuesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], 'opens': '19:30', 'closes': '23:30'}]})
    return item

def schema(page):
    page_url = full(url(page))
    main = HOUSE_MAIN if page['brand'] == 'house' else RESTAURANT_MAIN
    name = 'Boutique House' if page['brand'] == 'house' else 'Ristorante Da Marco'
    return {'@context': 'https://schema.org', '@graph': [
        {'@type': 'WebSite', '@id': DOMAIN + '/#website', 'url': DOMAIN + '/', 'name': '53040 · Ristorante e Boutique House', 'inLanguage': 'it-IT'},
        business(page['brand']),
        {'@type': 'WebPage', '@id': page_url + '#webpage', 'url': page_url, 'name': page['seoTitle'], 'description': page['description'], 'inLanguage': 'it-IT', 'isPartOf': {'@id': DOMAIN + '/#website'}, 'about': {'@id': full(main) + '#business'}, 'breadcrumb': {'@id': page_url + '#breadcrumb'}, 'primaryImageOfPage': {'@type': 'ImageObject', 'url': full(page['image'])}},
        {'@type': 'BreadcrumbList', '@id': page_url + '#breadcrumb', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': text, 'item': full(path)} for i, (text, path) in enumerate([('53040', '/'), (name, main), (heading(page), url(page))])]},
        {'@type': 'FAQPage', '@id': page_url + '#faq', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in page['faq']]}
    ]}

def seo_tags(title, description, path, image, data):
    encoded = json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
    return f'''<title>{h(title)}</title>
<meta name="description" content="{h(description)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="{h(full(path))}">
<meta property="og:type" content="website"><meta property="og:locale" content="it_IT">
<meta property="og:site_name" content="53040 · Cetona"><meta property="og:title" content="{h(title)}">
<meta property="og:description" content="{h(description)}"><meta property="og:url" content="{h(full(path))}">
<meta property="og:image" content="{h(full(image))}"><meta property="og:image:alt" content="{h(title)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{h(title)}">
<meta name="twitter:description" content="{h(description)}"><meta name="twitter:image" content="{h(full(image))}">
<script type="application/ld+json" id="53040-page-data">{encoded}</script>'''

def head(title, description, path, image, data):
    return '<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#f0eadf">' + seo_tags(title, description, path, image, data) + '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&amp;family=Italiana&amp;display=swap" rel="stylesheet"><link rel="stylesheet" href="/landing-pages.css?v=20261215"><script defer src="/landing-pages.js?v=20261215"></script></head>'

def header(brand):
    house = brand == 'house'
    logo = '<span class="house-brand"><img src="/media/53040-logo.png" alt="53040 Boutique House Da Marco" width="960" height="664"></span>' if house else f'<img src="{LOGO}" alt="53040 Ristorante Pizzeria Da Marco" width="1536" height="559">'
    main = HOUSE_MAIN if house else RESTAURANT_MAIN
    nav = [(HOUSE_MAIN, 'La casa'), (RESTAURANT_MAIN, 'Ristorante'), (HUB, 'Esperienze'), (url(BY_KEY['prenota-casa']), 'Contatti')] if house else [(url(BY_KEY['cucina-toscana']), 'La cucina'), (url(BY_KEY['menu']), 'Il menu'), (url(BY_KEY['locale']), 'Il locale'), (HOUSE_MAIN, 'Boutique House'), (HUB, 'Esperienze')]
    social = re.search(r'<div class="(?:social-links|header-social)"[^>]*>(.*?)</div>', SOURCE['house' if house else 'restaurant'], re.S).group(1)
    social = re.sub(r'<a\b([^>]*)>', lambda m: '<a' + m[1] + (' target="_blank" rel="noopener noreferrer"' if 'target=' not in m[1] else '') + '>', social)
    return f'''<a class="skip-link" href="#contenuto">Vai al contenuto</a><header class="landing-header"><a class="landing-brand" href="{main}" aria-label="Torna alla pagina principale">{logo}</a><nav class="landing-nav" id="landing-navigation" aria-label="Menu principale">''' + ''.join(f'<a href="{path}">{label}</a>' for path, label in nav) + f'''</nav><div class="landing-social" role="group" aria-label="Canali social">{social}</div><a class="header-action" href="{h(BOOKING if house else WA)}" target="_blank" rel="noopener noreferrer">{'Prenota ora' if house else 'Prenota un tavolo'}{arrow()}</a><button type="button" class="menu-toggle" aria-expanded="false" aria-controls="landing-navigation">Menu <svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button></header>'''

def footer():
    return '<footer class="landing-footer"><p>53040 · Cetona, Toscana<br>53040 Ristorante Pizzeria di Chierchini Marco · P.IVA 01270300526</p><nav aria-label="Navigazione a piè di pagina"><a href="/">Le due realtà</a><a href="/boutique-house.html">Boutique House</a><a href="/ristorante/">Ristorante</a><a href="/esperienze/">Tutte le esperienze</a><a href="/sitemap.xml">Sitemap</a><a href="https://lynca.it" target="_blank" rel="noopener noreferrer">Design by Lynca.it</a></nav></footer>'

def sidebar(page):
    house = page['brand'] == 'house'
    title = '53040 Boutique House' if house else '53040 Da Marco'
    address = 'Via Unione Europea, 12' if house else 'Via Martiri della Libertà, 30'
    toc = ''.join(f'<a href="#tema-{i}">{h(section[0])}</a>' for i, section in enumerate(page['sections'], 1))
    cta = action(BOOKING if house else WA, 'Prenota il soggiorno' if house else 'Richiedi un tavolo', external=True)
    phone = '' if house else '<p><a class="plain-link" href="tel:+390578237066">Chiama 0578 237066</a></p>'
    return f'<aside class="visit-note"><p class="eyebrow">Organizza la tua visita</p><h2>{title}</h2><address>{address}<br>53040 Cetona (SI) · Toscana</address><p>{"Casa indipendente per un massimo di 4 ospiti." if house else "Cucina, pizza e burger. La prenotazione va confermata con il ristorante."}</p><nav class="toc" aria-label="In questa pagina">{toc}<a href="#domande">Domande frequenti</a></nav>{cta}<p style="margin-top:14px"><a class="plain-link" href="{h(WA)}" target="_blank" rel="noopener noreferrer">Scrivici su WhatsApp</a></p>{phone}</aside>'

def photos(items):
    return '<div class="photo-grid">' + ''.join(f'<figure><img src="/{h(path)}" alt="{h(label)}" loading="lazy" width="1200" height="900"><figcaption>{h(label)}</figcaption></figure>' for path, label in items) + '</div>'

def features(page):
    kind = page.get('feature')
    if not kind:
        return ''
    content = ''
    if kind in ('menus', 'pizza-menu', 'burger-menu'):
        selected = MENU_FILES if kind == 'menus' else [m for m in MENU_FILES if m[0] == ('Pizze' if kind == 'pizza-menu' else 'Burger')]
        content = '<div class="feature-heading"><h2>I menu da consultare</h2><p>Ogni PDF si apre in una nuova scheda.</p></div><div class="pdf-list">' + ''.join(f'<a href="/ristorante/pdf.html?file={quote("menu/" + name, safe="")}&amp;title={quote(label)}" target="_blank" rel="noopener noreferrer" aria-label="{label}: apri il menu PDF in una nuova scheda">{label}<small>PDF {arrow()}</small></a>' for label, name in selected) + '</div>'
    elif kind == 'house-gallery':
        content = '<div class="feature-heading"><h2>Gli ambienti, in fotografia</h2><p>La casa, la camera e gli spazi esterni.</p></div>' + photos([('media/gallery/19.jpg', 'Soggiorno e cucina'), ('media/gallery/26.jpg', 'Camera matrimoniale'), ('media/gallery/23.jpg', 'Cucina attrezzata'), ('media/gallery/12.jpg', 'Bagno con doccia'), ('media/gallery/14.jpg', 'Scala interna in pietra'), ('media/gallery/24.jpg', 'Giardino privato con ulivi')]) + '<p style="margin-top:22px"><a class="plain-link" href="/boutique-house.html#tour">Esplora anche il tour immersivo della casa</a></p>'
    elif kind == 'restaurant-gallery':
        content = '<div class="feature-heading"><h2>Accomodati al 53040</h2><p>Scorci e dettagli del locale.</p></div>' + photos([('media/ristorante/IMG_1247-3-scaled.jpg', 'La sala del ristorante'), ('media/ristorante/IMG_1240-scaled.jpeg', 'I dettagli del locale'), ('media/ristorante/IMG_1257-scaled.jpeg', 'Gli spazi della tua serata')])
    elif kind == 'news':
        items = [('natale-2026', 'Natale al 53040', '25 dicembre 2026 · Menu classico e vegan'), ('capodanno-2026', 'Capodanno al 53040', '31 dicembre 2026 · Menu classico e vegan'), ('gradisce-un-dessert', 'Gradisce un dessert?', 'Il lato dolce'), ('la-ribollita', 'La Ribollita', 'Sapori di Toscana'), ('il-tuo-veganuary', 'Il tuo VegAnuary', 'Scelte di gusto')]
        content = '<div class="feature-heading"><h2>Dal nostro mondo</h2><p>Articoli e proposte: verifica sempre il periodo indicato.</p></div><div class="news-list">' + ''.join(f'<a href="/ristorante/news/{slug}/"><small>{h(label)}</small><h3>{h(title)}{arrow()}</h3></a>' for slug, title, label in items) + '</div>'
    elif kind == 'reviews':
        content = '<div class="feature-heading"><h2>Le testimonianze</h2><p>Una selezione dal widget già pubblicato.</p></div><p class="source-note">Recensioni del 2025, con autore e data originali. Selezione di testimonianze con testo e valutazione di 4 o 5 stelle.</p><div class="testimonials">'
        for r in SOURCE['reviews']['reviews']:
            if r['rating'] not in (4, 5) or not r['text'].strip():
                continue
            content += f'<article class="testimonial"><blockquote>{h(r["text"])}</blockquote><p><strong>{h(r["author"])}</strong> · {r["rating"]} / 5 · Google · <time datetime="{h(r["publishedAt"])}">{h(r["publishedAt"])}</time></p></article>'
        content += '</div><a class="plain-link" href="https://www.google.com/maps/search/?api=1&amp;query=53040+Ristorante+Pizzeria+da+Marco+Cetona" target="_blank" rel="noopener noreferrer">Leggi tutte le recensioni su Google</a>'
    elif kind == 'contacts':
        content = '<div class="feature-heading"><h2>Le informazioni pratiche</h2></div><div class="contact-columns"><div><h3>Dove siamo</h3><address>Via Martiri della Libertà, 30<br>53040 Cetona (SI)</address><p><a href="tel:+390578237066">0578 237066</a><br><a href="tel:+393471893455">347 1893455</a></p><a class="plain-link" href="https://www.google.com/maps/dir/?api=1&amp;destination=Via+Martiri+della+Libert%C3%A0+30+Cetona+SI" target="_blank" rel="noopener noreferrer">Indicazioni stradali</a></div><div><h3>Orari pubblicati</h3><dl><div><dt>Lunedì e martedì</dt><dd>19:30–23:30</dd></div><div><dt>Mercoledì</dt><dd>Chiuso</dd></div><div><dt>Giovedì–domenica</dt><dd>19:30–23:30</dd></div></dl><p style="margin-top:15px">Per festività e variazioni, chiedi conferma al ristorante.</p></div></div>'
    return '<section class="feature-block" aria-label="Approfondimento sul tema">' + content + '</section>'

def render(page):
    house = page['brand'] == 'house'
    main = HOUSE_MAIN if house else RESTAURANT_MAIN
    label = 'Boutique House' if house else 'Ristorante & Pizzeria'
    primary = action(BOOKING if house else WA, 'Prenota il soggiorno' if house else 'Richiedi un tavolo', external=True)
    secondary = action(HOUSE_MAIN if house else url(BY_KEY['menu']), 'Esplora la casa' if house else 'Consulta i menu', secondary=True)
    body = header(page['brand']) + f'<main id="contenuto"><section class="landing-hero"><div class="hero-editorial"><nav class="breadcrumbs" aria-label="Percorso di navigazione"><a href="/">53040</a><span>/</span><a href="{main}">{label}</a><span>/</span>{h(heading(page))}</nav><p class="eyebrow">Cetona, Toscana · {label}</p><h1>{h(heading(page))}</h1><p class="hero-subtitle">{h(page["title"])}</p><p class="hero-intro">{h(page["lead"])}</p><div class="hero-actions">{primary}{secondary}</div></div><div class="hero-image"><img src="/{h(page["image"])}" alt="{h(page["alt"])}" width="1600" height="1100" fetchpriority="high"></div></section><div class="facts-strip">' + ''.join(f'<p>{h(fact)}</p>' for fact in page['facts']) + '</div><div class="story-layout"><article class="story">'
    for i, (title, paragraphs, bullets) in enumerate(page['sections'], 1):
        body += f'<section id="tema-{i}"><h2>{h(title)}</h2>' + ''.join('<p>' + h(p) + '</p>' for p in paragraphs)
        if bullets:
            body += '<ul>' + ''.join('<li>' + h(b) + '</li>' for b in bullets) + '</ul>'
        body += '</section>'
    body += '</article>' + sidebar(page) + '</div>' + features(page)
    body += '<section class="faq-section" id="domande"><h2>Prima della tua visita</h2>' + ''.join(f'<details><summary>{h(q)}</summary><p>{h(a)}</p></details>' for q, a in page['faq']) + '</section>'
    body += '<section class="related-section"><p class="eyebrow">Continua a esplorare</p><h2>Altri dettagli da scoprire.</h2><div class="related-grid">'
    for key in page['related']:
        related = BY_KEY[key]
        body += f'<a href="{url(related)}"><h3>{h(heading(related))}</h3><p>{h(related["lead"])}</p>{arrow()}</a>'
    body += '</div><p style="margin-top:28px"><a class="plain-link" href="/esperienze/">Tutte le esperienze del 53040</a></p></section><section class="closing"><div><h2>' + ('La tua pausa a Cetona.' if house else 'La tua prossima serata.') + '</h2><p>' + ('Consulta le date e organizza il tuo soggiorno.' if house else 'Dicci quando vorresti venire e in quanti siete.') + '</p></div>' + primary + '</section></main>' + footer()
    return '<!doctype html><html lang="it">' + head(page['seoTitle'], page['description'], url(page), page['image'], schema(page)) + f'<body class="landing-page {"house" if house else "restaurant"}">' + body + '</body></html>\n'

def write(path, content):
    if str(path).endswith('.html') and '/stat/visit.js' not in content:
        content = content.replace('</head>', '<script type="module" src="/stat/visit.js"></script></head>', 1)
    destination = ROOT / path
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text(content, encoding='utf-8')
    WRITTEN.append(path)

def hub():
    title = 'Casa vacanze e ristorante a Cetona: tutte le esperienze | 53040'
    description = 'Esplora 53040 a Cetona: casa vacanze con giardino, cucina e parcheggio, ristorante toscano, pizzeria e proposte vegan e senza glutine. Tutti gli approfondimenti.'
    data = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'CollectionPage', '@id': full(HUB) + '#webpage', 'url': full(HUB), 'name': title, 'description': description, 'inLanguage': 'it-IT', 'mainEntity': {'@id': full(HUB) + '#topics'}},
        {'@type': 'ItemList', '@id': full(HUB) + '#topics', 'numberOfItems': len(PAGES), 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': heading(p), 'url': full(url(p))} for i, p in enumerate(PAGES)]},
        {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': 1, 'name': '53040', 'item': DOMAIN + '/'}, {'@type': 'ListItem', 'position': 2, 'name': 'Esperienze', 'item': full(HUB)}]}
    ]}
    body = header('house') + '<main id="contenuto"><section class="hub-intro"><p class="eyebrow">53040 · Cetona, Toscana</p><h1>Una casa.<br>Una tavola.<br>Il tuo tempo.</h1><p>Venti modi per conoscere meglio le nostre due realtà. Scegli ciò che conta per il tuo soggiorno o per la tua prossima cena a Cetona.</p><div class="hub-jump">' + action('#casa', 'La Boutique House', secondary=True) + action('#tavola', 'Il ristorante', secondary=True) + '</div></section>'
    for brand, anchor, label, headline, intro in [('house', 'casa', '01 / Boutique House', 'Il piacere di sentirsi a casa.', 'Gli spazi, le dotazioni e le informazioni per scegliere una casa indipendente a Cetona.'), ('restaurant', 'tavola', '02 / Ristorante & Pizzeria', 'Il piacere di stare a tavola.', 'La cucina, i menu e i dettagli per organizzare la tua serata al 53040 Da Marco.')]:
        body += f'<section class="hub-group {"house-topics" if brand == "house" else "restaurant-topics"}" id="{anchor}"><div class="hub-group-heading"><div><p class="eyebrow">{label}</p><h2>{headline}</h2></div><p>{intro}</p></div><div class="hub-links">'
        for i, p in enumerate([p for p in PAGES if p['brand'] == brand], 1):
            body += f'<a class="hub-link" href="{url(p)}"><span>{i:02d}</span><div><h3>{h(heading(p))}</h3><p>{h(p["lead"])}</p></div>{arrow()}</a>'
        body += '</div></section>'
    return '<!doctype html><html lang="it">' + head(title, description, HUB, 'media/gallery/19.jpg', data) + '<body class="landing-page house">' + body + '</main>' + footer() + '</body></html>\n'

def topic_links(keys, label):
    return f'<div class="topic-links" data-topic-links="{label}">' + ''.join(f'<a href="{url(BY_KEY[key])}">{h(heading(BY_KEY[key]))}{arrow()}</a>' for key in keys) + '</div>'

def integrate_house():
    content = SOURCE['house']
    mapping = {'Il soggiorno': ['toscana'], 'Camera e salotto': ['quattro'], 'Cucina e cantina': ['cucina-casa'], 'Comfort e lavanderia': ['comfort'], 'Sicurezza': ['sicurezza'], 'Giardino privato e parcheggio': ['giardino', 'parcheggio'], 'Cortile privato e parcheggio': ['giardino', 'parcheggio'], 'Ristorante e Pizzeria da Marco': ['casa-tavola']}
    def replace_panel(match):
        panel = re.sub(r'<div class="topic-links".*?</div>', '', match[0], flags=re.S)
        title = re.search(r'<h2[^>]*>(.*?)</h2>', panel, re.S).group(1)
        keys = mapping.get(title)
        if not keys:
            return panel
        location = panel.rfind('</div>')
        return panel[:location] + topic_links(keys, keys[0]) + panel[location:]
    content = re.sub(r'<section class="stay-panel".*?</section>', replace_panel, content, flags=re.S)
    for anchor, key in [('galleria', 'foto-casa'), ('contatti', 'prenota-casa')]:
        content = add_section_link(content, anchor, [key])
    content = re.sub(r'(<div class="footer-links">)(.*?)(</div>)', lambda m: m[1] + re.sub(r'<a[^>]+href="/esperienze/"[^>]*>.*?</a>', '', m[2], flags=re.S) + '<a href="/esperienze/">Tutte le esperienze del 53040</a>' + m[3], content, count=1, flags=re.S)
    return enrich_main(content, '53040 Boutique House a Cetona | Tour e ospitalità', 'Entra nella 53040 Boutique House a Cetona: tour immersivo, foto e informazioni sulla casa indipendente per 4 ospiti, con giardino e parcheggio coperto.', HOUSE_MAIN, 'media/gallery/19.jpg', 'house')

def add_section_link(content, anchor, keys):
    pattern = r'<section\b[^>]*\bid="' + re.escape(anchor) + r'"[^>]*>.*?</section>'
    def replace(match):
        section = re.sub(r'<div class="topic-links".*?</div>', '', match[0], flags=re.S)
        group = topic_links(keys, anchor)
        if anchor == 'menu':
            location = section.rfind('</div>')
        else:
            location = section.rfind('</section>')
        return section[:location] + group + section[location:]
    result, count = re.subn(pattern, replace, content, count=1, flags=re.S)
    if count != 1:
        raise ValueError('Homepage section missing: ' + anchor)
    return result

def enrich_main(content, title, description, path, image, brand=None):
    content = re.sub(r'<!-- 53040-seo:start -->.*?<!-- 53040-seo:end -->', '', content, flags=re.S)
    content = re.sub(r'<title>.*?</title>', '', content, flags=re.S)
    content = re.sub(r'<meta\b(?=[^>]*(?:name="(?:description|robots|twitter:[^"]+)"|property="og:[^"]+"))[^>]*>', '', content)
    content = re.sub(r'<link\b[^>]*rel="canonical"[^>]*>', '', content)
    content = re.sub(r'<script[^>]*id="53040-page-data".*?</script>', '', content, flags=re.S)
    data = {'@context': 'https://schema.org', '@graph': [{'@type': 'WebPage', 'url': full(path), 'name': title, 'description': description, 'inLanguage': 'it-IT'}]}
    if brand:
        data['@graph'].append(business(brand))
    else:
        data['@graph'].append({'@type': 'WebSite', '@id': DOMAIN + '/#website', 'url': DOMAIN + '/', 'name': '53040 · Ristorante e Boutique House', 'inLanguage': 'it-IT'})
    tags = seo_tags(title, description, path, image, data)
    if brand and 'home-topic-links.css' not in content:
        tags += '<link rel="stylesheet" href="/home-topic-links.css?v=20261215">'
    return content.replace('</head>', '<!-- 53040-seo:start -->' + tags + '<!-- 53040-seo:end --></head>', 1)

def integrate_restaurant():
    content = SOURCE['restaurant']
    for anchor, keys in [('filosofia', ['cucina-toscana']), ('menu', ['menu', 'pizza', 'burger', 'vegan', 'senza-glutine']), ('locale', ['locale']), ('novita', ['novita']), ('recensioni', ['recensioni']), ('prenota', ['prenota-tavolo']), ('contatti', ['prenota-tavolo'])]:
        content = add_section_link(content, anchor, keys)
    if 'href="/esperienze/"' not in content:
        content = content.replace('<a class="design-credit"', '<a href="/esperienze/">Tutte le esperienze del 53040</a><a class="design-credit"', 1)
    return enrich_main(content, 'Ristorante e pizzeria a Cetona | 53040 Da Marco', 'Cucina toscana di stagione, pizza, burger e proposte vegan e senza glutine a Cetona. Consulta i menu del 53040 Da Marco e prenota un tavolo.', RESTAURANT_MAIN, 'media/ristorante/IMG_1249-1536x864.jpeg', 'restaurant')

for page in PAGES:
    write(url(page).lstrip('/') + 'index.html', render(page))
write('esperienze/index.html', hub())
write('boutique-house.html', integrate_house())
write('ristorante/index.html', integrate_restaurant())
write('index.html', enrich_main(SOURCE['home'], '53040 a Cetona | Ristorante e Boutique House', 'Due esperienze a Cetona, in Toscana: il Ristorante e Pizzeria Da Marco e una Boutique House indipendente con giardino per un massimo di quattro ospiti.', '/', 'media/ristorante/IMG_1249-1536x864.jpeg'))
old = ET.fromstring(SOURCE['sitemap'])
urls = {loc.text for loc in old.findall('{*}url/{*}loc')}
urls.update(full(url(page)) for page in PAGES)
urls.add(full(HUB))
xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + '\n'.join('  <url><loc>' + h(address) + '</loc></url>' for address in sorted(urls)) + '\n</urlset>\n'
write('sitemap.xml', xml)
write('landing-manifest.json', json.dumps([{'key': p['key'], 'brand': p['brand'], 'url': full(url(p)), 'title': p['seoTitle'], 'description': p['description']} for p in PAGES], ensure_ascii=False, indent=2) + '\n')
(ROOT / 'build-output.json').write_text(json.dumps(WRITTEN, indent=2) + '\n')
print(f'Built {len(PAGES)} themed pages, the directory, 3 homepage integrations and a sitemap containing {len(urls)} URLs.')
