"""Regression checks for the reviewed static collection. No execution of submissions."""
from html.parser import HTMLParser
import json
import re
import unittest
from pathlib import Path
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1]


class Markup(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.tags = []
        self.feed(text)
        self.close()

    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))


class Safety(unittest.TestCase):
    def test_studio_isolation(self):
        tags = Markup((ROOT / 'demo.html').read_text()).tags
        frames = [attrs for tag, attrs in tags if tag == 'iframe']
        self.assertEqual({f['id'] for f in frames}, {'frame','other'})
        for frame in frames:
            self.assertEqual(frame['sandbox'], 'allow-scripts')
            self.assertTrue(frame['title'])

    def test_reviewed_local_assets(self):
        for entry in json.loads((ROOT / 'catalog/designs.json').read_text()):
            with self.subTest(design=entry['id']):
                index = ROOT / entry['entry']
                for tag, attrs in Markup(index.read_text()).tags:
                    self.assertNotIn(tag, {'object','embed','base','iframe','form'})
                    self.assertNotIn('http-equiv',attrs)
                    self.assertFalse(any(key.startswith('on') for key in attrs))
                    if tag == 'script':
                        self.assertIn('src',attrs)
                    for field in ('src','href','xlink:href','srcset','poster','action'):
                        if field in attrs and not attrs[field].startswith('#'):
                            self.assertRegex(attrs[field],r'^[a-zA-Z0-9_-]+\.(js|css|svg)$')
                            self.assertTrue((index.parent / attrs[field]).is_file())
                for css in index.parent.glob('*.css'):
                    self.assertNotRegex(css.read_text(),re.compile(r'@import|url\s*\(',re.I))
                for script in index.parent.glob('*.js'):
                    self.assertNotRegex(script.read_text(),r'\b(fetch|eval|WebSocket|XMLHttpRequest|sendBeacon|import)\s*\(')
                for image in index.parent.glob('*.svg'):
                    for element in ElementTree.parse(image).iter():
                        self.assertNotIn(element.tag.split('}')[-1], {'script','foreignObject'})
                        for key, value in element.attrib.items():
                            self.assertFalse(key.startswith('on'))
                            if key.endswith('href'):
                                self.assertTrue(value.startswith('#'))
