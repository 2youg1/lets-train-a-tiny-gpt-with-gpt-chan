# SPDX-License-Identifier: MPL-2.0
"""Run python -B tests/studio_model.py with PyTorch installed."""
from contextlib import redirect_stdout
import io
from pathlib import Path
import sys
import unittest

import torch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "public" / "python"))
from nanoGPT import CONTEXT, STORY, TinyGPT, evaluate, fit, prepare, sample_batch, write  # noqa: E402


class StudioModelTests(unittest.TestCase):
    def setUp(self):
        torch.set_num_threads(1)
        torch.manual_seed(7)
        self.vocab, self.encode, self.train, self.valid = prepare(STORY)
        self.model = TinyGPT(len(self.vocab))

    def test_dataset(self):
        inputs, targets = sample_batch(self.train)
        self.assertEqual(inputs.size(1), CONTEXT)
        self.assertTrue(torch.equal(inputs[:, 1:], targets[:, :-1]))
        self.assertNotIn(0, self.valid)
        vocab, _, _, valid = prepare("甲" * 200 + "乙" * 35)
        self.assertNotIn("乙", vocab)
        self.assertEqual(valid[-1].item(), 0)
        self.assertRaises(ValueError, prepare, "短句")

    def test_no_future(self):
        self.model.eval()
        before = self.train[:CONTEXT].unsqueeze(0)
        changed = before.clone()
        changed[:, 10:] = 0
        original = self.model(before)
        altered = self.model(changed)
        torch.testing.assert_close(original[:, :10], altered[:, :10])
        self.assertFalse(torch.equal(original[:, 10:], altered[:, 10:]))

    def test_learning_and_generation(self):
        before = evaluate(self.model, self.train, 'cpu')
        with redirect_stdout(io.StringIO()):
            fit(self.model, self.train, self.valid, 'cpu', 35)
        self.assertLess(evaluate(self.model, self.train, 'cpu'), before)
        prompt = self.encode("白龙")
        generated = write(self.model, prompt, self.vocab, 'cpu', 50, 0)
        self.assertEqual(len(generated), 52)
        self.assertTrue(generated.startswith("白龙"))
        self.assertEqual(generated, write(self.model, prompt, self.vocab, 'cpu', 50, 0))


if __name__ == '__main__':
    unittest.main()
