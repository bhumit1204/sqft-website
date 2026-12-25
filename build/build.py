#!/usr/bin/env python3
"""Builds the static portfolio site into ../site. Content lives in content.py (products) and below (brands, spaces)."""
import json, os, html
from datetime import date
from PIL import Image
from icons import ICON
from content import P

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'site')
C = {
    'site': 'https://www.sqftinnovations.com',   # <-- replace with the real domain
    'name': 'Square Foot Innovations', 'tagline': 'Smart living solutions for every square foot',
    'street': 'F-10, 3rd Floor, Skyview Tower, College Corner', 'city': 'Sangli', 'region': 'Maharashtra', 'pin': '416416',
    'phones': ['+91 95119 11711', '+91 77070 75858'], 'wa': '919511911711',
    'email': '', 'instagram': '',
    'maps': 'https://www.google.com/maps/search/?api=1&query=Skyview+Tower+College+Corner+Sangli',
}
TODAY = date.today().isoformat()
e = html.escape
PBY = {p['slug']: p for p in P}

# brand + tag metadata for each product
META = {
 'acp-sheets':        ('flexibond', 'exterior interior commercial'),
 'louvers':           ('flexibond', 'exterior interior commercial'),
 'soffit-panels':     ('flexibond', 'exterior'),
 'wpc-doors-frames':  ('flexibond', 'interior wet'),
 'wpc-pvc-foam-boards': ('flexibond', 'interior wet commercial'),
 'tiles':             ('seron', 'interior wet commercial'),
}
for p in P:
    p['brand'], p['tags'] = META[p['slug']]
    p['url'] = f"/products/{p['slug']}/"

BRANDS = [
 dict(slug='flexibond', name='Flexibond', logo='logo-flexibond.png', tag='An Attachment',
  title='Flexibond Channel Partner in Sangli | ACP, Louvers, Soffits, WPC Doors & Boards',
  desc='Square Foot Innovations is the Flexibond channel partner in Sangli for ACP sheets, louvers, soffit panels, WPC solid doors, PVC/WPC frames and foam boards.',
  h1='Flexibond, <em>every surface.</em>',
  intro='Flexibond covers the surfaces a modern building needs — from the aluminium composite skin on the outside to the louvered feature wall, the soffit overhead and the water-proof door inside. As their channel partner in Sangli, we stock and display the range.',
  hero='architectural-surfaces-range.webp', hero_alt='Flexibond soffit panels, WPC/PVC panels, louvers and ACP sheets',
  points=[('feather','Lightweight','Panels and boards that are easy to handle and quick to install.'),('drop','Moisture & termite resistant','WPC doors, boards and louvers built for Indian weather.'),('sun','Weather ready','Exterior ACP, louvers and soffits that hold their finish.'),('flame','Safety options','Fire-retardant doors and fire-resistant ACP on request.')],
  products=['acp-sheets','louvers','soffit-panels','wpc-doors-frames','wpc-pvc-foam-boards']),
 dict(slug='seron', name='Seron Granito', logo='logo-seron.png', tag='We reinvent marble',
  title='Seron Granito Channel Partner in Sangli | Tiles — Square Foot Innovations',
  desc='Square Foot Innovations is the Seron Granito channel partner in Sangli — large-format marble-look tiles in Paper Matt finish and ribbed textured tiles. See them at College Corner.',
  h1='Seron Granito, <em>marble reinvented.</em>',
  intro='Seron Granito makes large-format tiles that capture the look of natural marble. As their channel partner, we show full-size Seron displays at our Sangli showroom — from the soft Kingstone White Paper Matt to sculpted ribbed wall tiles.',
  hero='seron-showroom-display.webp', hero_alt='Seron Granito tile displays at the Square Foot Innovations showroom',
  points=[('sparkle','Marble looks','Natural veining with a calm, low-glare Paper Matt finish.'),('ruler','Large format','600 × 1200 mm sizes for fewer joints.'),('texture','Textured walls','Ribbed tiles that bring depth to feature walls.'),('pin','On display','Full-size boards at our College Corner showroom.')],
  products=['tiles']),
]
BBY = {b['slug']: b for b in BRANDS}

SPACES = [
 ('Facade & exterior','sun','modern-house-cladding.webp','Modern house with ACP and wood-finish cladding','Sleek cladding, warm wood rhythm and finished overhangs.',
   [('acp-sheets','Sleek, weather-ready cladding in 3, 4 or 6 mm'),('louvers','Warm wood-look slats for facade accents'),('soffit-panels','Clean, durable finish under overhangs')]),
 ('Living room','texture','walnut-slatted-louver-room.webp','Living room with a walnut slatted louver wall','A feature wall, calm floors and doors that last.',
   [('louvers','Slatted TV and feature walls, e.g. Walnut FBL 101'),('tiles','Large-format marble-look floors'),('wpc-doors-frames','Wood-look doors that never swell or crack')]),
 ('Kitchen & wardrobes','layers','pvc-wpc-foam-board.webp','White PVC/WPC foam boards','Carcasses that shrug off water and termites.',
   [('wpc-pvc-foam-boards','Water- and termite-resistant boards, 5–35 mm'),('tiles','Easy-clean marble-look walls and floors'),('louvers','Slatted panels for open shelving and accents')]),
 ('Bathroom','drop','seron-ribbed-tile.webp','Ribbed textured tile wall','Wet-area materials that stay put.',
   [('wpc-doors-frames','100% water-proof doors and frames'),('tiles','Ribbed and Paper Matt tiles for walls'),('wpc-pvc-foam-boards','Vanity units that resist moisture')]),
 ('Ceilings','layers','soffit-panels-porch.webp','Wood-finish soffit ceiling with downlights','Finished ceilings, indoors and out.',
   [('soffit-panels','Exterior ceilings for porches and balconies'),('louvers','Slatted ceilings with depth'),('wpc-pvc-foam-boards','Light boards for false ceilings')]),
 ('Shop & office','pin','acp-sheet-cladding.webp','Grey ACP cladding on a commercial exterior','Storefronts and interiors that look sharp.',
   [('acp-sheets','Shopfronts, signage and branding panels'),('louvers','Reception and signage walls'),('wpc-pvc-foam-boards','Display panels and fit-outs'),('wpc-doors-frames','Durable office doors')]),
]

def tel(p): return 'tel:' + p.replace(' ', '')
def wa(msg=''): return f"https://wa.me/{C['wa']}" + (f"?text={msg.replace(' ', '%20')}" if msg else '')

def img_size(name):
    with Image.open(os.path.join(ROOT, 'assets/img', name)) as im: return im.size
def img(name, alt, eager=False, cls=''):
    w, h = img_size(name)
    load = 'fetchpriority="high"' if eager else 'loading="lazy" decoding="async"'
    return f'<img src="/assets/img/{name}" alt="{e(alt)}" width="{w}" height="{h}" {load}{f" class={cls}" if cls else ""}>'
def ic(n, extra=''): return f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"{extra}>{ICON[n]}</svg>'
ARROW = ic('arrow')
WA_SVG = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.4.7 4.7 1.9 6.7L3 29l6.9-2.1a12.7 12.7 0 006.1 1.6c7 0 12.7-5.7 12.7-12.7S23 3 16 3zm0 23.2c-2 0-3.9-.6-5.5-1.6l-.4-.2-4.1 1.2 1.2-4-.3-.4a10.4 10.4 0 01-1.6-5.6C5.3 9.9 10.1 5.3 16 5.3S26.6 10 26.6 15.8 21.8 26.2 16 26.2zm5.8-7.8c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a8.6 8.6 0 01-4.3-3.7c-.3-.6.3-.5 1-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 00-.9.4 3.6 3.6 0 00-1.1 2.7 6.4 6.4 0 001.3 3.3 14.4 14.4 0 005.6 4.9c2 .9 2.9.9 3.9.8.6-.1 1.9-.8 2.2-1.5s.3-1.4.2-1.5-.3-.2-.6-.4z"/></svg>'

# ------------------------------------------------------------------ structured data
def org_ld():
    d = {'@context':'https://schema.org','@type':'HardwareStore','@id':C['site']+'/#business','name':C['name'],'alternateName':'sqft innovations','slogan':C['tagline'],'description':'Channel partner for Flexibond and Seron Granito in Sangli, Maharashtra — ACP sheets, louvers, soffit panels, WPC doors and frames, PVC/WPC foam boards and tiles.',
      'url':C['site']+'/','logo':C['site']+'/assets/img/logo-sqft-full.png','image':C['site']+'/assets/img/og-cover.jpg','telephone':C['phones'][0].replace(' ',''),
      'address':{'@type':'PostalAddress','streetAddress':C['street'],'addressLocality':C['city'],'addressRegion':C['region'],'postalCode':C['pin'],'addressCountry':'IN'},
      'areaServed':[{'@type':'City','name':n} for n in ['Sangli','Miraj','Kupwad']],'hasMap':C['maps'],
      'contactPoint':[{'@type':'ContactPoint','telephone':p.replace(' ',''),'contactType':'sales','areaServed':'IN','availableLanguage':['en','hi','mr']} for p in C['phones']],
      'brand':[{'@type':'Brand','name':b['name']} for b in BRANDS],
      'makesOffer':[{'@type':'Offer','itemOffered':{'@type':'Product','name':p['name'],'url':C['site']+p['url']}} for p in P]}
    if C['email']: d['email'] = C['email']
    if C['instagram']: d['sameAs'] = [C['instagram']]
    return d
def ld(o): return '<script type="application/ld+json">' + json.dumps(o, ensure_ascii=False) + '</script>'
def crumbs_ld(items): return {'@context':'https://schema.org','@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':i+1,'name':n,'item':C['site']+u} for i,(n,u) in enumerate(items)]}
def faq_ld(faq): return {'@context':'https://schema.org','@type':'FAQPage','mainEntity':[{'@type':'Question','name':q,'acceptedAnswer':{'@type':'Answer','text':a}} for q,a in faq]}
def crumbs(items):
    out = []
    for i,(n,u) in enumerate(items):
        out.append(f'<a href="{u}">{n}</a>' if i < len(items)-1 else f'<span aria-current="page">{n}</span>')
    return '<nav class="crumbs" aria-label="Breadcrumb">' + '<span aria-hidden="true">/</span>'.join(out) + '</nav>'

# ------------------------------------------------------------------ chrome
def head(title, desc, path, lds=(), preload=None, robots='index,follow,max-image-preview:large'):
    url = C['site'] + path
    pl = f'<link rel="preload" as="image" href="/assets/img/{preload}" fetchpriority="high">' if preload else ''
    return f'''<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{url}">
<meta name="robots" content="{robots}">
<meta name="theme-color" content="#12372a">
<meta name="format-detection" content="telephone=no">
<meta name="geo.region" content="IN-MH"><meta name="geo.placename" content="Sangli">
<meta property="og:type" content="website"><meta property="og:site_name" content="{C['name']}">
<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{url}"><meta property="og:image" content="{C['site']}/assets/img/og-cover.jpg"><meta property="og:locale" content="en_IN">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/img/favicon-192.png" type="image/png"><link rel="apple-touch-icon" href="/assets/img/logo-512.png"><link rel="manifest" href="/site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600&family=Playfair+Display:ital,wght@0,400;0,500;1,400;1,500&display=swap">
<link rel="stylesheet" href="/assets/css/style.css">
{pl}
{''.join(ld(x) for x in lds)}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div class="progress" aria-hidden="true"></div>
'''

def header(active='', solid=False):
    def cur(k): return ' aria-current="page"' if active == k else ''
    pdd = ''.join(f'<a href="{p["url"]}">{p["nav"]}<small>{BBY[p["brand"]]["name"].split()[0]}</small></a>' for p in P) + '<a href="/products/"><b>All products</b></a>'
    bdd = ''.join(f'<a href="/brands/{b["slug"]}/">{b["name"]}<small>Channel partner</small></a>' for b in BRANDS) + '<a href="/interiors/">Neo Design<small>Associate</small></a>'
    mp = ''.join(f'<a href="{p["url"]}">{p["nav"]}<small>{BBY[p["brand"]]["name"].split()[0]}</small></a>' for p in P)
    mb = ''.join(f'<a href="/brands/{b["slug"]}/">{b["name"]}<small>Channel partner</small></a>' for b in BRANDS)
    return f'''<header class="hdr{' always' if solid else ''}">
 <div class="wrap">
  <a class="logo" href="/" aria-label="{C['name']} — home"><img src="/assets/img/logo-sqft.png" alt="Square Foot Innovations (sqft) logo" width="520" height="230"></a>
  <nav class="nav" aria-label="Main">
   <a href="/"{cur('home')}>Home</a>
   <div class="dd"><button aria-haspopup="true"{cur('products')}>Products {ic('arrow',' width="12" height="12" style="rotate:90deg"')}</button><div class="dd-menu">{pdd}</div></div>
   <div class="dd"><button aria-haspopup="true"{cur('brands')}>Brands {ic('arrow',' width="12" height="12" style="rotate:90deg"')}</button><div class="dd-menu">{bdd}</div></div>
   <a href="/interiors/"{cur('interiors')}>Interiors &amp; 3D</a>
   <a href="/about/"{cur('about')}>About</a>
   <a href="/careers/"{cur('careers')}>Careers</a>
   <a href="/contact/"{cur('contact')}>Contact</a>
  </nav>
  <div class="hdr-cta">
   <a class="btn btn-line" href="{tel(C['phones'][0])}">{ic('phone')} Call</a>
   <a class="btn btn-gold" href="/contact/">Enquire {ARROW}</a>
   <button class="burger" aria-label="Menu" aria-expanded="false" aria-controls="mnav"><span></span><span></span></button>
  </div>
 </div>
</header>
<nav class="mnav" id="mnav" aria-label="Mobile">
 <a href="/">Home</a>
 <p class="grp">Products</p>{mp}<a href="/products/">All products<small>View</small></a>
 <p class="grp">Brands</p>{mb}<a href="/interiors/">Interiors &amp; 3D<small>Neo Design · Associate</small></a>
 <p class="grp">Company</p><a href="/about/">About</a><a href="/careers/">Careers</a><a href="/contact/">Contact</a>
</nav>
'''

def footer():
    prods = ''.join(f'<li><a href="{p["url"]}">{p["name"]}</a></li>' for p in P)
    phones = ''.join(f'<li><a href="{tel(p)}">{p}</a></li>' for p in C['phones'])
    return f'''<footer class="ftr">
 <div class="wrap">
  <p class="ftr-big">Every square foot,<br><em>thoughtfully finished.</em></p>
  <div class="ftr-grid">
   <div><a class="flogo" href="/" aria-label="Home"><img src="/assets/img/logo-sqft-full-light.png" alt="Square Foot Innovations — smart living solutions for every square foot" width="700" height="388" loading="lazy"></a>
    <p style="max-width:36ch">Architectural surfaces and tiles in Sangli — channel partner for Flexibond and Seron Granito.</p>
    <p class="assoc-line">Interiors &amp; 3D in association with <b>Neo Design</b>.</p></div>
   <div><h4>Products</h4><ul>{prods}</ul></div>
   <div><h4>Company</h4><ul><li><a href="/brands/">Our brands</a></li><li><a href="/interiors/">Interiors &amp; 3D</a></li><li><a href="/about/">About us</a></li><li><a href="/careers/">Careers</a></li><li><a href="/contact/">Contact</a></li></ul></div>
   <div><h4>Showroom</h4><address style="font-style:normal"><ul><li><a href="{C['maps']}" target="_blank" rel="noopener">{C['street']},<br>{C['city']}, {C['region']} {C['pin']}</a></li>{phones}</ul></address></div>
  </div>
  <div class="ftr-bot"><span>© <span data-year>{date.today().year}</span> {C['name']}</span><span>{C['tagline']}.</span></div>
 </div>
</footer>
<nav class="abar" aria-label="Quick actions">
 <a href="{tel(C['phones'][0])}">{ic('phone')}Call</a>
 <a class="wa-b" href="{wa('Hello Square Foot Innovations, I have an enquiry.')}" target="_blank" rel="noopener">{WA_SVG}WhatsApp</a>
 <a href="{C['maps']}" target="_blank" rel="noopener">{ic('pin')}Directions</a>
 <a href="/contact/">{ic('chat')}Enquire</a>
</nav>
<a class="wa" href="{wa('Hello Square Foot Innovations, I have an enquiry.')}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">{WA_SVG}</a>
<script src="/assets/js/main.js" defer></script>
'''

def cta_block(h='Let’s find the right surface <em>for your space.</em>', p='Visit our Sangli showroom to see and touch every finish, or send your requirement on WhatsApp.'):
    return f'''<section class="sec"><div class="wrap"><div class="cta rv">
 <div><span class="eyebrow">Talk to us</span><h2>{h}</h2><p>{p}</p></div>
 <div class="acts"><a class="btn btn-gold" href="{wa()}" target="_blank" rel="noopener">WhatsApp {C['phones'][0]} {ARROW}</a><a class="btn btn-line" href="{tel(C['phones'][1])}">Call {C['phones'][1]} {ARROW}</a><a class="btn btn-line" href="{C['maps']}" target="_blank" rel="noopener">Get directions {ARROW}</a></div>
</div></div></section>'''

def faq_html(faq, cls='bg-cream'):
    items = ''.join(f'<details><summary>{e(q)}</summary><div class="a"><p>{e(a)}</p></div></details>' for q,a in faq)
    return f'<section class="sec {cls} cv"><div class="wrap"><div class="center rv"><span class="eyebrow">FAQ</span><h2>Questions, <em>answered.</em></h2></div><div class="faq rv">{items}</div></div></section>'

def card(p, i=0, extra=''):
    b = BBY[p['brand']]['name']
    return f'''<a class="card rv d{i%3}" href="{p['url']}" data-tilt data-tags="{p['brand']} {p['tags']}"{extra}>{img(p['hero'], p['hero_alt'])}<span class="tag">{b}</span><div class="in"><h3>{p['name']}</h3><p>{p['short']}.</p><span class="link">Explore {ic('arrow')}</span></div></a>'''

def rail(items, four=False):
    return f'<div class="rail{" four" if four else ""}">{items}</div><p class="swipe" aria-hidden="true"><i></i>Swipe</p>'

def brand_card(b, i=0):
    chips = ''.join(f'<span>{PBY[s]["nav"]}</span>' for s in b['products'])
    return f'''<a class="brand rv d{i}" href="/brands/{b['slug']}/"><span class="badge">Channel partner</span><div class="lg"><img src="/assets/img/{b['logo']}" alt="{b['name']} logo" width="{img_size(b['logo'])[0]}" height="{img_size(b['logo'])[1]}" loading="lazy"></div><p>{b['intro'].split('. ')[0]}.</p><div class="prods">{chips}</div><span class="link">View brand {ARROW}</span></a>'''

def assoc_card(i=2):
    return f'''<a class="brand assoc rv d{i}" href="/interiors/"><span class="badge">Associate</span><h3>Neo Design</h3><p>Interior design and 3D visualisation, working alongside sqft so you can plan the space and choose its surfaces in one place.</p><div class="prods"><span>Interior design</span><span>3D renders</span><span>Walkthroughs</span></div><span class="link" style="color:var(--gold-2)">Interiors &amp; 3D {ARROW}</span></a>'''

def write(path, s):
    full = os.path.join(ROOT, path.strip('/'), 'index.html') if not path.endswith('.html') else os.path.join(ROOT, path.strip('/'))
    os.makedirs(os.path.dirname(full), exist_ok=True)
    open(full, 'w', encoding='utf-8').write(s)

# ------------------------------------------------------------------ HOME
HOME_FAQ = [
 ('Where is Square Foot Innovations located?', f"Our showroom is at {C['street']}, {C['city']}, {C['region']} {C['pin']}. Call {C['phones'][0]} or {C['phones'][1]} before you visit."),
 ('Which brands does Square Foot Innovations represent?', 'We are the channel partner for Flexibond — ACP sheets, louvers, soffit panels, WPC doors, PVC/WPC frames and foam boards — and for Seron Granito tiles.'),
 ('Where can I buy ACP sheets and louvers in Sangli?', 'You can see and buy Flexibond ACP sheets (3, 4 and 6 mm) and louver panels at our College Corner showroom in Sangli.'),
 ('Do you help with interior design?', 'Yes. Interior design and 3D visualisation are offered with our associate, Neo Design, so you can see your space and its materials before work begins.'),
 ('How do I get a quote?', f"Send the product, size and quantity on WhatsApp to {C['phones'][0]}, or use the enquiry form on our contact page."),
]

def home():
    t = head('ACP Sheets, Louvers, WPC Doors & Tiles in Sangli | Square Foot Innovations',
             'Square Foot Innovations (sqft) is Sangli’s architectural surfaces company — Flexibond ACP sheets, louvers, soffit panels, WPC doors and foam boards, Seron Granito tiles, and interiors & 3D with associate Neo Design.',
             '/', [org_ld(), {'@context':'https://schema.org','@type':'WebSite','name':C['name'],'alternateName':'sqft','url':C['site']+'/'}, faq_ld(HOME_FAQ)], preload='soffit-panels-porch.webp')
    sl = '<i></i>'*8
    tabs = [('Slatted Louvers','01','walnut-slatted-louver-room.webp','Walnut slatted louver wall in a living room','Profile','150 × 3060 mm','Finish','Walnut FBL 101','Collection','Aestilo'),
            ('ACP Sheets','02','acp-glass-facade.webp','Silver ACP cladding on a glass facade','Thickness','3 · 4 · 6 mm','Series','Metallic · Solid','Option','Fire-resistant'),
            ('Seron Tiles','03','seron-kingstone-white.webp','Seron Kingstone White Paper Matt tile','Size','600 × 1200 mm','Finish','Paper Matt','Design','Kingstone White'),
            ('Foam Boards','04','pvc-wpc-foam-board.webp','White PVC WPC foam boards','Sheet','8 × 4 ft','Thickness','5 – 35 mm','Works like','Wood')]
    tab_html = ''.join(f'<button class="ex-tab" role="tab" aria-selected="{str(i==0).lower()}" data-img="/assets/img/{im}" data-alt="{e(alt)}" data-l1="{l1}" data-s1="{s1}" data-l2="{l2}" data-s2="{s2}" data-l3="{l3}" data-s3="{s3}">{n}<span class="c">{c}</span><span class="bar"></span></button>' for i,(n,c,im,alt,l1,s1,l2,s2,l3,s3) in enumerate(tabs))
    finder = [{'img':'/assets/img/'+im,'alt':alt,'note':note,'items':[{'name':PBY[s]['name'],'url':PBY[s]['url'],'img':'/assets/img/'+PBY[s]['hero'],'why':why} for s,why in items]} for (_,_,im,alt,note,items) in SPACES]
    ftabs = ''.join(f'<button class="ftab" role="tab" aria-selected="{str(i==0).lower()}">{ic(icn)}{n}</button>' for i,(n,icn,*_) in enumerate(SPACES))
    crit = [('shield','Durability','Built to last for years, not seasons.'),('sun','Weather','Handles sun, monsoon and everything between.'),('gear','Maintenance','Hassle-free care that keeps the finish new.'),('texture','Texture & finish','Matches the design you started with.'),('flame','Safety','Fire-retardant and fire-resistant options.')]
    steps = [('Explore','Browse the range here or walk through the showroom.'),('Touch & compare','See full-size finishes side by side in natural light.'),('Plan & visualise','Plan interiors and see them in 3D with our associate, Neo Design.'),('Quote','Share sizes on WhatsApp and get a clear quotation.')]
    mq = ''.join(f'<span>{w}</span>' for w in ['ACP Sheets','Louvers','Soffit Panels','WPC Doors','PVC Frames','Foam Boards','Seron Tiles','Interiors & 3D']*2)
    body = f'''{header('home')}
<main id="main">
<section class="hero">
 <div class="wrap hero-grid">
  <div>
   <span class="eyebrow fi">{C['tagline']}</span>
   <h1><span class="kick fi">Architectural surfaces &amp; tiles · Sangli</span><span class="ln"><span>Different</span></span><span class="ln"><span>materials.</span></span><span class="ln"><span><em>One vision.</em></span></span></h1>
   <p class="lead fi fi-1">Facades, walls, ceilings, doors and floors — a complete range of architectural surfaces from brands we trust, chosen for how they look and how they last.</p>
   <div class="hero-actions fi fi-2"><a class="btn btn-gold" href="/products/">Explore products {ARROW}</a><a class="btn btn-line" href="/brands/">Our brands</a></div>
   <div class="facts fi fi-3"><div><b>2</b><small>Channel partners</small></div><div><b>6</b><small>Product families</small></div><div><b>1</b><small>Showroom</small></div></div>
  </div>
  <div class="stage">
   <div class="panel p1">{img('soffit-panels-porch.webp','Porch with wood-finish soffit panels and downlights',eager=True)}<div class="slats" aria-hidden="true">{sl}</div></div>
   <div class="panel p2">{img('louver-feature-wall.webp','Wood-finish louver feature wall',eager=True)}<div class="slats" aria-hidden="true">{sl}</div></div>
   <div class="panel p3">{img('seron-ribbed-tile.webp','Seron ribbed textured tile',eager=True)}<div class="slats" aria-hidden="true">{sl}</div></div>
   <div class="chip-float" style="background:var(--paper);color:var(--ink)"><small style="font-size:.58rem;letter-spacing:.14em;text-transform:uppercase;color:var(--gold);line-height:1.2">Channel<br>partners</small><span style="background:var(--line)"></span><img src="/assets/img/logo-flexibond.png" alt="Flexibond" width="520" height="113"><span style="background:var(--line)"></span><img src="/assets/img/logo-seron.png" alt="Seron Granito" width="372" height="141"></div>
  </div>
 </div>
</section>
<div class="marquee" aria-hidden="true"><div class="track">{mq}</div></div>

<section class="sec">
 <div class="wrap">
  <div class="sec-head"><div class="rv"><span class="eyebrow">Our channel partners</span><h2>Trusted brands, <em>one address.</em></h2></div><p class="lead rv d1">We are the Sangli channel partner for two specialist manufacturers, with interiors and 3D from our associate studio.</p></div>
  <div class="brands">{brand_card(BRANDS[0],0)}{brand_card(BRANDS[1],1)}{assoc_card(2)}</div>
 </div>
</section>

<section class="sec bg-cream" id="products">
 <div class="wrap">
  <div class="sec-head"><div class="rv"><span class="eyebrow">Portfolio</span><h2>Surfaces for <em>every square foot.</em></h2></div><a class="link rv" href="/products/">All products {ARROW}</a></div>
  {rail(''.join(card(p,i) for i,p in enumerate(P)))}
 </div>
</section>

<section class="sec dark cv">
 <div class="wrap finder">
  <div class="rv">
   <span class="eyebrow">Find your surface</span>
   <h2>What are you <em>building?</em></h2>
   <p class="lead" style="margin-bottom:22px">Pick a space and see the materials that work best there.</p>
   <div class="finder-tabs" role="tablist" aria-label="Spaces">{ftabs}</div>
  </div>
  <div class="finder-view rv d1" role="tabpanel" aria-live="polite">
   <div class="finder-img">{img(SPACES[0][2], SPACES[0][3])}<p class="cap">{SPACES[0][4]}</p></div>
   <div class="recs"></div>
  </div>
 </div>
 <script type="application/json" id="finder-data">{json.dumps(finder, ensure_ascii=False)}</script>
</section>

<section class="sec cv" data-explorer>
 <div class="wrap ex-grid">
  <div class="rv">
   <span class="eyebrow">The material edit</span>
   <h2>Texture changes <em>everything.</em></h2>
   <p class="lead">Tap a material to see it up close, with the details that matter when you specify it.</p>
   <div class="ex-tabs" role="tablist" aria-label="Materials">{tab_html}</div>
  </div>
  <div class="ex-view rv d1" role="tabpanel">
   <figure>{img('walnut-slatted-louver-room.webp','Walnut slatted louver wall in a living room')}</figure>
   <div class="wipe" aria-hidden="true">{'<i></i>'*10}</div>
   <div class="spec"><div><small>Profile</small><b>150 × 3060 mm</b></div><div><small>Finish</small><b>Walnut FBL 101</b></div><div><small>Collection</small><b>Aestilo</b></div></div>
  </div>
 </div>
</section>

<section class="sec bg-cream cv">
 <div class="wrap">
  <div class="sec-head"><div class="rv"><span class="eyebrow">How to choose</span><h2>Don’t choose materials <em>just by looks.</em></h2></div><p class="lead rv d1">A beautiful finish matters — but it’s one part of the story. Here’s what else we help you weigh up.</p></div>
  <div class="crit rail">{''.join(f'<div class="rv d{i%3}">{ic(a)}<h3>{b}</h3><p>{c}</p></div>' for i,(a,b,c) in enumerate(crit))}</div><p class="swipe" aria-hidden="true"><i></i>Swipe</p>
 </div>
</section>

<section class="sec cv">
 <div class="wrap">
  <div class="rv"><span class="eyebrow">How we work</span><h2>From idea <em>to quotation.</em></h2></div>
  <div class="steps" style="margin-top:26px">{''.join(f'<div class="step rv d{i%3}"><h3>{a}</h3><p>{b}</p></div>' for i,(a,b) in enumerate(steps))}</div>
 </div>
</section>

<section class="sec dark cv">
 <div class="wrap assoc-band">
  <figure class="img-rv">{img('wpc-door-interior.webp','Light interior with a wood-finish WPC door')}</figure>
  <div class="rv">
   <span class="eyebrow">Interiors &amp; 3D · Associate</span>
   <h2>See it designed <em>before it’s built.</em></h2>
   <p class="lead">Through our association with Neo Design, an interior design and 3D studio, you can plan your space, see it in photoreal 3D and pick every surface from our showroom.</p>
   <ul class="tick"><li>Interior design for homes, offices and retail</li><li>3D renders and walkthroughs</li><li>Materials specified from the sqft range</li></ul>
   <a class="btn btn-gold" href="/interiors/">Interiors &amp; 3D {ARROW}</a>
  </div>
 </div>
</section>
{faq_html(HOME_FAQ, '')}
{cta_block()}
</main>
{footer()}
</body></html>'''
    write('/', t + body)

# ------------------------------------------------------------------ PRODUCTS HUB
def products_hub():
    path = '/products/'
    t = head('Products | ACP, Louvers, Soffits, WPC Doors, Boards & Tiles — Sangli',
             'Browse the Square Foot Innovations range in Sangli: Flexibond ACP sheets, louvers, soffit panels, WPC doors & frames, PVC/WPC foam boards, and Seron Granito tiles.',
             path, [org_ld(), crumbs_ld([('Home','/'),('Products',path)]),
                    {'@context':'https://schema.org','@type':'ItemList','itemListElement':[{'@type':'ListItem','position':i+1,'url':C['site']+p['url'],'name':p['name']} for i,p in enumerate(P)]}])
    chips = [('all','All'),('flexibond','Flexibond'),('seron','Seron'),('exterior','Exterior'),('interior','Interior'),('wet','Wet areas'),('commercial','Commercial')]
    body = f'''{header('products')}
<main id="main">
<section class="phero"><div class="wrap">
 {crumbs([('Home','/'),('Products',path)])}
 <p class="eyebrow" style="margin-top:22px">Our portfolio</p>
 <h1>Every surface, <em>one showroom.</em></h1>
 <p class="lead">Six product families for facades, ceilings, walls, doors, furniture and floors. Filter by brand or by where you’ll use it.</p>
</div></section>
<section class="sec" style="padding-top:30px"><div class="wrap">
 <div class="filters" data-filter role="group" aria-label="Filter products">{''.join(f'<button class="chip" aria-pressed="{str(k=="all").lower()}" data-f="{k}">{n}</button>' for k,n in chips)}</div>
 <div class="pgrid">{''.join(card(p,i) for i,p in enumerate(P))}</div>
</div></section>
{cta_block('Not sure what fits? <em>Ask us.</em>','Tell us the space and size, and we’ll suggest the right material and finish.')}
</main>
{footer()}
</body></html>'''
    write(path, t+body)

# ------------------------------------------------------------------ PRODUCT PAGE
def product(p):
    path = p['url']; b = BBY[p['brand']]
    same = [PBY[s] for s in b['products'] if s != p['slug']]
    others = (same + [x for x in P if x['brand'] != p['brand']])[:3]
    prod_ld = {'@context':'https://schema.org','@type':'Product','name':p['name'],'description':p['intro'],'image':C['site']+'/assets/img/'+p['hero'],
               'brand':{'@type':'Brand','name':b['name']},'url':C['site']+path,'category':'Building materials'}
    t = head(p['title'], p['desc'], path, [org_ld(), prod_ld, crumbs_ld([('Home','/'),('Products','/products/'),(p['name'],path)]), faq_ld(p['faq'])], preload=p['hero'])
    feats = ''.join(f'<div class="rv d{i%3}">{ic(a)}<h3>{x}</h3><p>{c}</p></div>' for i,(a,x,c) in enumerate(p['features']))
    specs = ''.join(f'<tr><th scope="row">{a}</th><td>{v}</td></tr>' for a,v in p['specs'])
    gal = ''.join(f'<figure class="img-rv">{img(a,x)}</figure>' for a,x in [(p['hero'],p['hero_alt'])]+p['gallery'])
    body = f'''{header('products')}
<main id="main">
<section class="phero">
 <div class="wrap phero-grid">
  <div>
   {crumbs([('Home','/'),('Products','/products/'),(p['name'],path)])}
   <p class="eyebrow" style="margin-top:22px">{p['kicker']}</p>
   <h1>{p['h1a']} <em>{p['h1b']}</em></h1>
   <p class="lead">{p['intro']}</p>
   <a class="brandmark" href="/brands/{b['slug']}/"><img src="/assets/img/{b['logo']}" alt="{b['name']}" width="{img_size(b['logo'])[0]}" height="{img_size(b['logo'])[1]}">Channel partner →</a>
   <div class="hero-actions"><a class="btn btn-gold" href="{wa('Hello, I would like details and a quote for ' + p['name'] + '.')}" target="_blank" rel="noopener">Get a quote {ARROW}</a><a class="btn btn-line" href="{tel(C['phones'][0])}">Call us</a></div>
  </div>
  <figure class="img-rv">{img(p['hero'], p['hero_alt'], eager=True)}</figure>
 </div>
</section>
<section class="sec">
 <div class="wrap">
  <div class="rv"><span class="eyebrow">Why {p['name']}</span><h2>Designed to perform. <em>Made to impress.</em></h2></div>
  <div class="feat" style="margin-top:24px">{feats}</div>
 </div>
</section>
<section class="sec tight">
 <div class="wrap split">
  <div class="rv"><span class="eyebrow">Specifications</span><h2>The <em>details.</em></h2><table class="specs">{specs}</table><p class="note">{p['spec_note']}</p></div>
  <div class="rv d1"><span class="eyebrow">Ideal for</span><h2>Where it <em>works best.</em></h2><ul class="tick">{''.join(f'<li>{a}</li>' for a in p['apps'])}</ul></div>
 </div>
</section>
<section class="sec bg-cream cv"><div class="wrap"><div class="rv"><span class="eyebrow">Inspiration</span><h2>See it <em>in place.</em></h2></div><div class="gallery">{gal}</div></div></section>
{faq_html(p['faq'], '')}
<section class="sec bg-cream cv"><div class="wrap"><div class="sec-head"><div class="rv"><span class="eyebrow">Explore more</span><h2>Pairs well <em>with.</em></h2></div><a class="link" href="/products/">All products {ARROW}</a></div>{rail(''.join(card(x,i) for i,x in enumerate(others)))}</div></section>
{cta_block(f"See {p['name']} <em>in person.</em>")}
</main>
{footer()}
</body></html>'''
    write(path, t + body)

# ------------------------------------------------------------------ BRANDS
def brands_hub():
    path = '/brands/'
    t = head('Channel Partners | Flexibond & Seron Granito in Sangli — Square Foot Innovations',
             'Square Foot Innovations is the channel partner for Flexibond and Seron Granito in Sangli, with interiors and 3D by associate Neo Design.',
             path, [org_ld(), crumbs_ld([('Home','/'),('Brands',path)])])
    body = f'''{header('brands')}
<main id="main">
<section class="phero"><div class="wrap">
 {crumbs([('Home','/'),('Brands',path)])}
 <p class="eyebrow" style="margin-top:22px">Channel partners &amp; associates</p>
 <h1>Our channel <em>partners.</em></h1>
 <p class="lead">We are the Sangli channel partner for Flexibond and Seron Granito. Each brand has its own page with the products we carry, how they perform and where to see them.</p>
</div></section>
<section class="sec" style="padding-top:30px"><div class="wrap"><div class="brands">{brand_card(BRANDS[0],0)}{brand_card(BRANDS[1],1)}{assoc_card(2)}</div></div></section>
{cta_block()}
</main>
{footer()}
</body></html>'''
    write(path, t+body)

def brand_page(b):
    path = f"/brands/{b['slug']}/"
    prods = [PBY[s] for s in b['products']]
    t = head(b['title'], b['desc'], path, [org_ld(), crumbs_ld([('Home','/'),('Brands','/brands/'),(b['name'],path)]), {'@context':'https://schema.org','@type':'Brand','name':b['name'],'slogan':b['tag'],'logo':C['site']+'/assets/img/'+b['logo']}], preload=b['hero'])
    pts = ''.join(f'<div class="rv d{i%3}">{ic(a)}<h3>{x}</h3><p>{c}</p></div>' for i,(a,x,c) in enumerate(b['points']))
    w,h = img_size(b['logo'])
    extra = ''
    if b['slug'] == 'flexibond':
        sw = [('Metallic series','linear-gradient(135deg,#8d9196,#d7d9dc 45%,#7b8086)'),('Solid series','linear-gradient(135deg,#9d1417,#c8201f)'),('Premium series','linear-gradient(135deg,#e9e7e2,#ffffff 45%,#d6d3cc)')]
        extra = f'''<section class="sec tight"><div class="wrap split"><div class="rv"><span class="eyebrow">ACP finishes</span><h2>A finish for <em>every vision.</em></h2><p class="lead">Flexibond ACP comes in three finish families, in 3, 4 and 6 mm, with fire-resistant panels on request.</p><a class="link" style="margin-top:18px" href="/products/acp-sheets/">ACP sheets {ARROW}</a></div><div class="swatches rv d1">{''.join(f'<div class="swatch" style="background:{g};{"color:#16261f" if "Premium" in n else ""}">{n}</div>' for n,g in sw)}</div></div></section>'''
    else:
        extra = f'''<section class="sec tight"><div class="wrap split"><div class="rv"><span class="eyebrow">Featured</span><h2>Kingstone White, <em>Paper Matt.</em></h2><p class="lead">A soft white marble look with gentle grey veining, in 600 × 1200 mm — shown on full-size boards at our showroom alongside ribbed wall tiles.</p><a class="link" style="margin-top:18px" href="/products/tiles/">Seron tiles {ARROW}</a></div><figure class="img-rv" style="border-radius:var(--r);overflow:hidden;aspect-ratio:1.1">{img('seron-kingstone-white.webp','Seron Kingstone White Paper Matt tile on display')}</figure></div></section>'''
    body = f'''{header('brands')}
<main id="main">
<section class="phero">
 <div class="wrap phero-grid">
  <div>
   {crumbs([('Home','/'),('Brands','/brands/'),(b['name'],path)])}
   <div style="margin-top:22px;height:56px"><img src="/assets/img/{b['logo']}" alt="{b['name']} logo" width="{w}" height="{h}" style="height:100%;width:auto"></div>
   <p class="eyebrow" style="margin-top:16px">Authorised channel partner · Sangli</p>
   <h1>{b['h1']}</h1>
   <p class="lead">{b['intro']}</p>
   <div class="hero-actions"><a class="btn btn-gold" href="#range">See the range {ARROW}</a><a class="btn btn-line" href="{wa('Hello, I would like to know more about ' + b['name'] + ' products.')}" target="_blank" rel="noopener">Ask on WhatsApp</a></div>
  </div>
  <figure class="img-rv">{img(b['hero'], b['hero_alt'], eager=True)}</figure>
 </div>
</section>
<section class="sec"><div class="wrap"><div class="rv"><span class="eyebrow">Why {b['name']}</span><h2>Built to <em>perform.</em></h2></div><div class="feat" style="margin-top:24px">{pts}</div></div></section>
{extra}
<section class="sec bg-cream" id="range"><div class="wrap"><div class="rv"><span class="eyebrow">{b['name']} at sqft</span><h2>The <em>range.</em></h2></div><div style="margin-top:24px">{rail(''.join(card(p,i) for i,p in enumerate(prods))) if len(prods)>1 else f'<div style="max-width:420px">{card(prods[0])}</div>'}</div></div></section>
{cta_block(f"See {b['name']} <em>in person.</em>")}
</main>
{footer()}
</body></html>'''
    write(path, t+body)

# ------------------------------------------------------------------ INTERIORS (Neo Design, associate)
INT_FAQ = [
 ('Who provides interior design at Square Foot Innovations?', 'Interior design and 3D visualisation are offered through our associate, Neo Design, working alongside the sqft team in Sangli.'),
 ('Can I see my interior in 3D before work starts?', 'Yes. 3D renders and walkthroughs let you see layouts, lighting and finishes before anything is built.'),
 ('Can the design use products from your showroom?', 'Yes. Surfaces such as louvers, ACP, WPC doors, foam boards and Seron tiles can be specified directly from our range.'),
]
def interiors():
    path = '/interiors/'
    t = head('Interior Design & 3D Visualisation in Sangli | with Neo Design',
             'Interior design, 3D renders and walkthroughs in Sangli — offered by Square Foot Innovations with associate studio Neo Design, with surfaces chosen from the sqft range.',
             path, [org_ld(), crumbs_ld([('Home','/'),('Interiors & 3D',path)]), faq_ld(INT_FAQ)], preload='walnut-slatted-louver-room.webp')
    svc = [('texture','Interior design','Layouts, concepts and material boards for homes, offices and retail.'),('layers','3D visualisation','Photoreal renders that show light, texture and colour before you build.'),('sparkle','Walkthroughs','Short 3D walkthrough videos to experience the space.'),('ruler','Material planning','Finishes specified from the sqft range, with quantities.')]
    steps = [('Brief','Share your space, needs and budget.'),('Concept','Layouts and a mood for the space.'),('3D','See it rendered with real materials.'),('Materials','Pick finishes at the showroom and get a quote.')]
    body = f'''{header('interiors')}
<main id="main">
<section class="phero">
 <div class="wrap phero-grid">
  <div>
   {crumbs([('Home','/'),('Interiors & 3D',path)])}
   <p class="eyebrow" style="margin-top:22px">In association with Neo Design</p>
   <h1>Interiors &amp; 3D, <em>designed around your surfaces.</em></h1>
   <p class="lead">Neo Design, an interior design and 3D visualisation studio, works with Square Foot Innovations as our associate. Plan the space, see it in 3D, and choose every finish from one showroom.</p>
   <div class="hero-actions"><a class="btn btn-gold" href="{wa('Hello, I would like to discuss an interior design / 3D project.')}" target="_blank" rel="noopener">Discuss a project {ARROW}</a><a class="btn btn-line" href="/careers/">Careers in design</a></div>
  </div>
  <figure class="img-rv">{img('walnut-slatted-louver-room.webp','Living room interior with a walnut slatted louver wall',eager=True)}</figure>
 </div>
</section>
<section class="sec"><div class="wrap"><div class="rv"><span class="eyebrow">What’s offered</span><h2>From concept <em>to 3D.</em></h2></div><div class="feat" style="margin-top:24px">{''.join(f'<div class="rv d{i%3}">{ic(a)}<h3>{x}</h3><p>{c}</p></div>' for i,(a,x,c) in enumerate(svc))}</div></div></section>
<section class="sec dark cv"><div class="wrap"><div class="rv"><span class="eyebrow">The process</span><h2>Four steps, <em>one team.</em></h2></div><div class="values">{''.join(f'<div class="rv d{i%3}"><b>0{i+1} · {a}</b><p>{x}</p></div>' for i,(a,x) in enumerate(steps))}</div></div></section>
<section class="sec bg-cream cv"><div class="wrap"><div class="rv"><span class="eyebrow">Mood</span><h2>Spaces built from <em>our surfaces.</em></h2><p class="note">Inspiration imagery of products from our range.</p></div><div class="gallery">{''.join(f'<figure class="img-rv">{img(a,x)}</figure>' for a,x in [('louver-feature-wall.webp','Louver feature wall with warm lighting'),('wpc-door-interior.webp','Interior with light wood WPC door'),('materials-collection.webp','Marble, ribbed, wood and metallic surfaces together'),('louver-wall-plant.webp','Slatted louver wall with indoor plant')])}</div></div></section>
{faq_html(INT_FAQ, '')}
{cta_block('Have a space in mind? <em>Let’s plan it.</em>','Share a few photos or a floor plan on WhatsApp to get started.')}
</main>
{footer()}
</body></html>'''
    write(path, t+body)

# ------------------------------------------------------------------ ABOUT / CONTACT / CAREERS
def about():
    path = '/about/'
    t = head('About Square Foot Innovations (sqft) | Architectural Surfaces, Sangli',
             'Square Foot Innovations is a Sangli company for architectural surfaces — channel partner for Flexibond and Seron Granito, with interiors & 3D by associate Neo Design.',
             path, [org_ld(), crumbs_ld([('Home','/'),('About',path)])])
    body = f'''{header('about')}
<main id="main">
<section class="phero"><div class="wrap phero-grid">
 <div>{crumbs([('Home','/'),('About',path)])}
  <p class="eyebrow" style="margin-top:22px">About sqft</p>
  <h1>Smart living solutions for <em>every square foot.</em></h1>
  <p class="lead">Square Foot Innovations, channel partner for Flexibond and Seron Granito, brings a complete range of architectural surfaces together in Sangli — so homeowners, architects, designers and contractors can find facade, ceiling, wall, door and floor materials in one place.</p></div>
 <figure class="img-rv">{img('materials-collection.webp','Collection of louver, marble tile, ribbed tile and metallic panels',eager=True)}</figure>
</div></section>
<section class="sec"><div class="wrap split">
 <figure class="img-rv" style="border-radius:var(--r);overflow:hidden">{img('architectural-surfaces-range.webp','Soffit panels, WPC/PVC panels, louvers and ACP sheets')}</figure>
 <div class="rv"><span class="eyebrow">What we believe</span><h2>Choose thoughtfully. <em>Design beautifully.</em></h2>
  <p class="lead">The right material is the one that still looks right years later. That’s why we help you weigh up more than looks.</p>
  <ul class="tick"><li>Durability that’s built to last</li><li>Weather resistance through every season</li><li>Low, hassle-free maintenance</li><li>Textures and finishes that match your vision</li><li>Safety — fire-retardant and fire-resistant options</li></ul></div>
</div></section>
<section class="sec bg-cream"><div class="wrap"><div class="rv"><span class="eyebrow">Channel partners &amp; associates</span><h2>Who we <em>work with.</em></h2></div><div class="brands" style="margin-top:24px">{brand_card(BRANDS[0],0)}{brand_card(BRANDS[1],1)}{assoc_card(2)}</div></div></section>
{cta_block()}
</main>
{footer()}
</body></html>'''
    write(path, t+body)

def contact():
    path = '/contact/'
    t = head('Contact Square Foot Innovations | Showroom at College Corner, Sangli',
             f"Visit Square Foot Innovations at {C['street']}, Sangli. Call {C['phones'][0]} / {C['phones'][1]} or WhatsApp us for ACP, louvers, WPC doors, tiles and interiors.",
             path, [org_ld(), crumbs_ld([('Home','/'),('Contact',path)])])
    opts = ''.join(f'<option>{p["name"]}</option>' for p in P) + '<option>Interior design / 3D</option>'
    nums = ''.join(f'<a href="{tel(p)}">{ic("phone")}{p}</a>' for p in C['phones'])
    mail = f'<div class="ci">{ic("mail")}<div><small>Email</small><a class="ci-main" href="mailto:{C["email"]}">{C["email"]}</a></div></div>' if C['email'] else ''
    body = f'''{header('contact', solid=True)}
<main id="main">
<section class="phero" style="padding-bottom:30px"><div class="wrap">
 {crumbs([('Home','/'),('Contact',path)])}
 <p class="eyebrow" style="margin-top:22px">Contact</p>
 <h1>Come see it. <em>Touch it.</em></h1>
 <p class="lead">Visit the showroom, or tell us what you’re building — we’ll suggest the right material and share a quote.</p>
</div></section>
<section class="sec" style="padding-top:30px"><div class="wrap contact-grid">
 <div class="info-list rv">
  <div class="ci">{ic('pin')}<div><small>Showroom</small><p class="ci-main">{C['street']},<br>{C['city']}, {C['region']} {C['pin']}</p><a class="link" href="{C['maps']}" target="_blank" rel="noopener">Get directions {ARROW}</a></div></div>
  <div class="ci">{ic('phone')}<div><small>Call us · either number</small><div class="nums">{nums}</div></div></div>
  <a class="ci ci-wa" href="{wa('Hello Square Foot Innovations, I have an enquiry.')}" target="_blank" rel="noopener">{WA_SVG}<div><small>WhatsApp</small><span class="ci-main">{C['phones'][0]}</span><span class="ci-sub">Usually the quickest way to reach us</span></div>{ARROW}</a>
  {mail}
 </div>
 <form class="form rv d1" data-wa>
  <h2 style="font-size:1.8rem;margin:0">Send an enquiry</h2>
  <p style="color:var(--muted);font-size:.9rem;margin-top:-6px">Opens WhatsApp with your details filled in.</p>
  <div class="row"><label>Name<input name="Name" required autocomplete="name"></label><label>Phone<input name="Phone" type="tel" inputmode="tel" required autocomplete="tel"></label></div>
  <div class="row"><label>Interested in<select name="Interested in"><option>Not sure yet</option>{opts}</select></label><label>I am a<select name="I am a"><option>Homeowner</option><option>Architect / Designer</option><option>Contractor / Builder</option><option>Business owner</option></select></label></div>
  <label>Project details<textarea name="Details" rows="4" placeholder="Area, size, quantity, location…"></textarea></label>
  <button class="btn btn-gold" type="submit">Send on WhatsApp {ARROW}</button>
 </form>
</div>
<div class="wrap"><div class="map rv"><iframe title="Map to Square Foot Innovations, Skyview Tower, College Corner, Sangli" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=Skyview+Tower,+College+Corner,+Sangli,+Maharashtra&output=embed"></iframe></div></div>
</section>
</main>
{footer()}
</body></html>'''
    write(path, t+body)

def careers():
    path = '/careers/'
    t = head('Careers at Square Foot Innovations | Jobs in Sangli — Sales, Interiors & 3D',
             'Join Square Foot Innovations in Sangli. Open roles in sales, operations, marketing, and interior design & 3D with our associate Neo Design. Apply on WhatsApp.',
             path, [org_ld(), crumbs_ld([('Home','/'),('Careers',path)])])
    body = f'''{header('careers')}
<main id="main">
<section class="phero"><div class="wrap phero-grid">
 <div>{crumbs([('Home','/'),('Careers',path)])}
  <p class="eyebrow" style="margin-top:22px">Careers · <span id="job-count">0</span> open roles</p>
  <h1>Build every square foot <em>with us.</em></h1>
  <p class="lead">Join a Sangli team working with materials, design and people — across our showroom and our interiors &amp; 3D work with associate Neo Design.</p>
  <div class="hero-actions"><a class="btn btn-gold" href="#open-roles">See open roles {ARROW}</a><a class="btn btn-line" href="#updates-sec">Team updates</a></div></div>
 <figure class="img-rv">{img('walnut-slatted-louver-room.webp','Interior finished with walnut slatted louvers',eager=True)}</figure>
</div></section>
<section class="sec" id="open-roles"><div class="wrap">
 <div class="rv"><span class="eyebrow">Open roles</span><h2>Current <em>openings.</em></h2><p class="lead" style="margin-bottom:20px">Tap a role for details, then apply in one step on WhatsApp.</p></div>
 <div id="job-filters" role="group" aria-label="Filter by team"></div>
 <div class="jobs" id="jobs"><p class="empty">Loading openings…</p></div>
</div></section>
<section class="sec dark cv"><div class="wrap">
 <div class="rv"><span class="eyebrow">Why sqft</span><h2>Grow with a <em>growing team.</em></h2></div>
 <div class="values">
  <div class="rv"><b>Learn materials</b><p>Training on ACP, louvers, WPC, foam boards and tiles — how they’re made and where they work.</p></div>
  <div class="rv d1"><b>Design &amp; 3D</b><p>Interior design and visualisation roles with our associate, Neo Design.</p></div>
  <div class="rv d2"><b>Real projects</b><p>Homes, shops and facades you can point to around Sangli.</p></div>
  <div class="rv d3"><b>Small team</b><p>Your work is seen, and good ideas get used quickly.</p></div>
 </div>
</div></section>
<section class="sec" id="updates-sec"><div class="wrap">
 <div class="rv"><span class="eyebrow">Updates</span><h2>News from <em>the team.</em></h2></div>
 <div class="updates" id="updates" style="margin-top:24px"></div>
</div></section>
{cta_block('Don’t see your role? <em>Say hello anyway.</em>','Share your CV or portfolio on WhatsApp and tell us what you’re good at.')}
</main>
{footer()}
<script src="/assets/js/careers.js" data-src="/data/careers.json" defer></script>
</body></html>'''
    write(path, t+body)

def notfound():
    t = head('Page not found | Square Foot Innovations', 'This page could not be found.', '/404.html', robots='noindex')
    body = f'''{header(solid=True)}<main id="main"><section class="phero" style="min-height:70vh;display:flex;align-items:center"><div class="wrap"><p class="eyebrow">404</p><h1>This square foot is <em>empty.</em></h1><p class="lead">The page you’re looking for has moved or doesn’t exist.</p><div class="hero-actions"><a class="btn btn-gold" href="/">Back to home {ARROW}</a><a class="btn btn-line" href="/products/">Browse products</a></div></div></section></main>{footer()}</body></html>'''
    write('/404.html', t+body)

def extras():
    urls = ['/', '/products/', *[p['url'] for p in P], '/brands/', *[f"/brands/{b['slug']}/" for b in BRANDS], '/interiors/', '/about/', '/careers/', '/contact/']
    pri = {'/':'1.0','/products/':'0.9','/careers/':'0.7'}
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f"  <url><loc>{C['site']}{u}</loc><lastmod>{TODAY}</lastmod><priority>{pri.get(u,'0.8')}</priority></url>\n" for u in urls) + '</urlset>\n'
    open(os.path.join(ROOT,'sitemap.xml'),'w').write(sm)
    open(os.path.join(ROOT,'robots.txt'),'w').write(f"User-agent: *\nAllow: /\nDisallow: /careers/admin.html\n\nSitemap: {C['site']}/sitemap.xml\n")
    open(os.path.join(ROOT,'site.webmanifest'),'w').write(json.dumps({'name':C['name'],'short_name':'sqft','start_url':'/','display':'standalone','background_color':'#f5eee3','theme_color':'#12372a','icons':[{'src':'/assets/img/logo-512.png','sizes':'512x512','type':'image/png'}]},indent=1))

if __name__ == '__main__':
    import shutil
    for p in P:  # remove old top-level product folders from the previous structure
        old = os.path.join(ROOT, p['slug'])
        if os.path.isdir(old): shutil.rmtree(old)
    home(); products_hub(); [product(p) for p in P]; brands_hub(); [brand_page(b) for b in BRANDS]
    interiors(); about(); contact(); careers(); notfound(); extras()
    print('built', ROOT)
