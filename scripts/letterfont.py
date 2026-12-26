# SPDX-License-Identifier: MPL-2.0
"""Rebuild the OFL handwriting subset for the 2,280-parameter model's letters."""
import subprocess
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[1]
alphabet = subprocess.check_output([
    'bun', '-e', 'import { vocab } from "./src/labs/firstModel.ts"; console.log(vocab.slice(1).join(""))'
], cwd=root, text=True).strip()
source = root / 'node_modules/@fontsource/ma-shan-zheng/files'
font = TTFont(source / 'ma-shan-zheng-chinese-simplified-400-normal.woff2', recalcTimestamp=False)
missing = set(map(ord, alphabet)) - set(font.getBestCmap())
if missing:
    raise ValueError('Missing ink glyphs ' + str(missing))
opts = subset.Options()
opts.name_IDs += [13, 14]
cut = subset.Subsetter(options=opts)
cut.populate(text=alphabet)
cut.subset(font)
for rec in font['name'].names:
    family = {1: 'Rain Letter', 3: 'RainLetter-Regular', 4: 'Rain Letter Regular', 6: 'RainLetter-Regular'}
    if rec.nameID in family:
        rec.string = family[rec.nameID].encode(rec.getEncoding())
font.flavor = 'woff2'
font.save(root / 'src/fonts/RainLetter.woff2')
