import unittest
from datetime import date
from scripts.designscout import ROOT, read, review, scan, vectors


class ScoutTest(unittest.TestCase):
    def setUp(self):
        self.notes = read(ROOT / "research/example-notes.json")
        self.end = date(2025, 5, 30)

    def test_boundaries(self):
        batch = scan(self.notes, self.end)
        self.assertEqual(len(batch["queue"]), 2)
        self.assertEqual(batch["next_end"], "2025-06-13")
        self.assertEqual(len(scan(self.notes, date(2025, 5, 31))["queue"]), 1)
        self.assertEqual(len(scan(self.notes, date(2025, 5, 29))["queue"]), 1)

    def test_ranking(self):
        first, second, third = vectors(["chart chart", "Chart", "slider"])
        self.assertEqual(first, second)
        self.assertFalse(first.keys() & third.keys())
        self.assertEqual(scan(self.notes, self.end), scan(self.notes[::-1], self.end))

    def test_bad_input(self):
        for edits in ({"url":"https://ourworldindata.org@evil.test/"},
                      {"id":"example-2"}, {"category":"?"}, {"proposal":None}):
            with self.assertRaises(ValueError):
                scan([{**self.notes[0], **edits}, self.notes[1]], self.end)

    def test_manual_gate(self):
        batch = scan(self.notes, self.end)
        vote = {"reviewer":"Fixture","reason":"Keyboard concept", "action":"prototype"}
        decisions = {"end":str(self.end), "items":{"example-1":vote}}
        with self.assertRaises(ValueError):
            review(batch, decisions)
        decisions["items"]["example-2"] = {**vote, "action":"reject"}
        self.assertEqual([b["status"] for b in review(batch, decisions)["briefs"]], ["prototype-only"])
        vote["action"] = "accepted"
        with self.assertRaises(ValueError):
            review(batch, decisions)
