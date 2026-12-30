"""Manual, bounded public homepage observations. No arbitrary URL support."""
from collections import Counter
from datetime import date
from html.parser import HTMLParser
from http.client import HTTPException
import json
import time
from urllib.request import build_opener, HTTPRedirectHandler, Request
from urllib.robotparser import RobotFileParser

AGENT = "DesignAtlasScout"
PAGES = {
    "nasa": ("https://www.nasa.gov/", "science",
             "Prototype a fictional planetarium program with exhibits grouped by observation season."),
    "govuk": ("https://design-system.service.gov.uk/", "education",
              "Prototype a learning guide for checking the accessibility of a student project.")
}
LIMIT = 1_500_000


class PolicySkip(ValueError):
    """Fixed local reason for a skipped observation."""


class StopRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def download(url, expected):
    request = Request(url, headers={"User-Agent": AGENT + "/1.0", "Accept": expected})
    with build_opener(StopRedirect()).open(request, timeout=8) as response:
        if response.status != 200 or response.geturl() != url:
            raise PolicySkip("Unexpected response")
        if response.headers.get_content_type() != expected:
            raise PolicySkip("Unexpected media type")
        if response.headers.get_all("X-Robots-Tag"):
            raise PolicySkip("Page carries crawler restrictions")
        data = response.read(LIMIT + 1)
        if len(data) > LIMIT:
            raise PolicySkip("Response too large")
        return data.decode("utf-8-sig")


class Structure(HTMLParser):
    """Collect known tag counts only. Discard site text and all attributes."""
    fields = ("nav", "h1", "h2", "article", "details", "figure", "table", "form", "button")

    def __init__(self):
        super().__init__()
        self.counts = Counter()

    def handle_starttag(self, tag, attrs):
        if tag == "meta":
            attrs = dict(attrs)
            if (attrs.get("name") or "").casefold() in ("robots", AGENT.lower()):
                directives = {item.strip() for item in (attrs.get("content") or "").casefold().split(",")}
                if not directives <= {"all", "index", "follow", "max-snippet:-1",
                                      "max-video-preview:-1", "max-image-preview:large"}:
                    raise PolicySkip("Restricted robots metadata")
        if tag in self.fields:
            self.counts[tag] += 1


def observe(key):
    url, category, idea = PAGES[key]
    policy = download(url + "robots.txt", "text/plain")
    robots = RobotFileParser()
    robots.parse(policy.splitlines())
    # Conservative subset. Skip ambiguous or more complex policies.
    allowed = False
    for line in policy.splitlines():
        line = line.partition("#")[0].strip()
        if not line:
            continue
        field, sep, value = line.partition(":")
        field, value = field.strip().lower(), value.strip()
        if not sep or field not in ("user-agent", "allow", "disallow", "sitemap", "crawl-delay"):
            raise PolicySkip("Unsupported robots policy")
        if field == "user-agent" and value.lower() in ("*", AGENT.lower()):
            allowed = True
        if field == "disallow" and value:
            raise PolicySkip("Conservative skip due to disallow")
        if field == "crawl-delay" and (not value.isdecimal() or int(value) > 30):
            raise PolicySkip("Unsupported delay")
    if not allowed or not robots.can_fetch(AGENT, url):
        raise PolicySkip("No crawler permission")
    time.sleep(max(1, robots.crawl_delay(AGENT) or 0))
    page = Structure()
    page.feed(download(url, "text/html"))
    page.close()
    if len(page.counts) < 3 or not page.counts["h2"]:
        raise PolicySkip("Insufficient structural evidence")
    facts = ", ".join(f"{tag} {page.counts[tag]}" for tag in page.fields)
    today = date.today().isoformat()
    return {"id": key + "-" + today, "category": category, "observed": today,
            "url": url, "pattern": "Static HTML element counts: " + facts,
            "proposal": idea + (" Test a navigable section index." if page.counts["h2"] > 3
                                else " Test a compact heading hierarchy.")}


def collect(keys, sources):
    approved = {item["url"] for item in sources}
    notes = []
    for key in dict.fromkeys(keys):
        if key not in PAGES or PAGES[key][0] not in approved:
            raise PolicySkip("Source is outside the curated list")
        try:
            notes.append(observe(key))
        except (ValueError, OSError, HTTPException) as exc:
            # Do not emit untrusted server messages, URL details or markup.
            import sys
            reason = str(exc) if isinstance(exc, PolicySkip) else getattr(exc, "code", type(exc).__name__)
            print(json.dumps({"source": key, "skipped": reason}), file=sys.stderr)
    return notes
