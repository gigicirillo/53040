"""Shared, platform-independent SVG icons for the 53040 static pages."""
from html.parser import HTMLParser
import re

PATHS = {
    '↗': ('arrow-up-right', 'M6 18 18 6M6 6h12v12'),
    '↓': ('arrow-down', 'M12 4v16M5 13l7 7 7-7'),
    '↑': ('arrow-up', 'M12 20V4M5 11l7-7 7 7'),
    '←': ('arrow-left', 'M20 12H4M11 5l-7 7 7 7'),
    '→': ('arrow-right', 'M4 12h16M13 5l7 7-7 7'),
    '✳': ('asterisk', 'M12 2v20M2 12h20M4.93 4.93l14.14 14.14M4.93 19.07 19.07 4.93'),
    '☰': ('menu', 'M4 6h16M4 12h16M4 18h16'),
    '×': ('close', 'M6 6l12 12M6 18 18 6'),
    '−': ('minus', 'M5 12h14'),
    '+': ('plus', 'M5 12h14M12 5v14'),
}
PATTERN = re.compile('[' + re.escape(''.join(k for k in PATHS if k != '+')) + ']\ufe0f?')

def icon(symbol):
    name, path = PATHS[symbol[0]]
    return ('<svg class="site-icon icon-' + name + '" width="24" height="24" '
            'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35" '
            'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'
            '<path d="' + path + '"></path></svg>')

class IconParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.output = []
        self.raw = False
    def handle_starttag(self, tag, attrs):
        self.output.append(self.get_starttag_text())
        if tag in ('script', 'style'): self.raw = True
    def handle_startendtag(self, tag, attrs): self.output.append(self.get_starttag_text())
    def handle_endtag(self, tag):
        self.output.append('</' + tag + '>')
        if tag in ('script', 'style'): self.raw = False
    def handle_data(self, data):
        if not self.raw:
            if data.strip() == '+': data = data.replace('+', icon('+'))
            else: data = PATTERN.sub(lambda match: icon(match.group()), data)
        self.output.append(data)
    def handle_entityref(self, name): self.output.append('&' + name + ';')
    def handle_charref(self, name):
        try:
            symbol = chr(int(name[1:], 16) if name.lower().startswith('x') else int(name))
        except ValueError:
            symbol = ''
        self.output.append(icon(symbol) if symbol in PATHS else '&#' + name + ';')
    def handle_comment(self, data): self.output.append('<!--' + data + '-->')
    def handle_decl(self, decl): self.output.append('<!' + decl + '>')

def apply_icons(html, root_prefix=''):
    parser = IconParser()
    parser.feed(html)
    parser.close()
    html = ''.join(parser.output)
    stylesheet = root_prefix + 'icons.css?v=20261214-svg'
    if re.search(r'href="[^"]*icons\.css(?:\?[^"]*)?"', html):
        html = re.sub(r'href="[^"]*icons\.css(?:\?[^"]*)?"', lambda _: 'href="' + stylesheet + '"', html)
    else:
        html = html.replace('</head>', '<link rel="stylesheet" href="' + stylesheet + '"></head>', 1)
    return html
