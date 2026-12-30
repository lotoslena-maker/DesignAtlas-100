from contextlib import redirect_stderr
from io import StringIO
import json
import unittest
from unittest.mock import patch, MagicMock
from scripts import scout_public as scout

SOURCE = [{"url": "https://www.nasa.gov/"}]
PERMIT = "User-agent: *\nAllow: /"
PAGE = """
<meta name="robots" content="follow, index, max-snippet:-1">
<nav><button>Untrusted</button></nav>
<h2 onclick="alert(1)">Title</h2>
<script>document.write('<h2>')</script>
"""


class PublicScoutTest(unittest.TestCase):
    def test_approved_only(self):
        with patch.object(scout, "download") as get:
            for name in ("file:///tmp/notes", "govuk", "http://localhost"):
                with self.assertRaises(ValueError):
                    scout.collect([name], SOURCE)
            get.assert_not_called()

    def test_policy(self):
        with patch.object(scout, "download") as get, redirect_stderr(StringIO()):
            for rules in ("", "Disallow: /", PERMIT + "\nDisallow: /",
                          PERMIT + "\nRequest-rate: 1/60", PERMIT + "\nCrawl-delay: 99"):
                get.reset_mock()
                get.return_value = rules
                self.assertEqual(scout.collect(["nasa"], SOURCE), [])
                get.assert_called_once_with(SOURCE[0]["url"] + "robots.txt", "text/plain")

    def test_counts_only(self):
        with patch.object(scout, "download", side_effect=[PERMIT + "\nCrawl-delay: 2", PAGE]), \
             patch.object(scout.time, "sleep") as sleep:
            notes = scout.collect(["nasa","nasa"], SOURCE)
            sleep.assert_called_once_with(2)
            self.assertIn("h2 1", notes[0]["pattern"])
            for text in ("Untrusted", "onclick", "script", "Title"):
                self.assertNotIn(text, json.dumps(notes))

    def test_restricted_metadata(self):
        with patch.object(scout, "download", side_effect=[PERMIT, PAGE.replace("index","noindex")]), \
             patch.object(scout.time, "sleep"), redirect_stderr(StringIO()):
            self.assertEqual(scout.collect(["nasa"], SOURCE), [])

    def test_limits(self):
        self.assertIsNone(scout.StopRedirect().redirect_request(None, None, 302, "", {}, "file:///"))
        url = SOURCE[0]["url"]
        response = MagicMock(status=200)
        response.geturl.return_value = url
        response.headers.get_content_type.return_value = "text/html"
        response.headers.get_all.return_value = None
        response.read.return_value = b"x" * (scout.LIMIT + 1)
        with patch.object(scout, "build_opener") as build:
            build.return_value.open.return_value.__enter__.return_value = response
            with self.assertRaisesRegex(ValueError, "large"):
                scout.download(url, "text/html")
            with self.assertRaisesRegex(ValueError, "media"):
                scout.download(url, "text/plain")
