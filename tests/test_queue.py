import json
from unittest import TestCase
from scripts.review_queue import ROOT, WEIGHTS, queue, template


class QueueTest(TestCase):
    def test_sheet(self):
        data=json.loads((ROOT/'catalog/designs.json').read_text())
        items=list(queue(data))
        self.assertEqual({d['id'] for d in data if d['status']=='candidate'}, {d['id'] for d in items})
        self.assertEqual(sum(WEIGHTS.values()),100)
        for row in items:
            record=template(row)
            self.assertEqual(len(record['differences']),8)
            self.assertFalse(any(record['differences'].values()))
            self.assertFalse(record['ownerApproval'])
            self.assertNotIn('demo.html?id='+row['id']+'&compare='+row['id'],row['compare'])
