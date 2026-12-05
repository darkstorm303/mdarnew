"""Reproduce the Growth 02.B lexical scan without changing editorial decisions.

Requires an explicit new output path. Output is a machine-only sidecar, never the
reviewed keyword map; no fuzzy match constitutes academic verification.
"""
import argparse
import csv
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

def normalize(value):
    value = re.sub('[\u064b-\u065f\u0670\u0640]', '', value)
    for char in 'أإآٱ':
        value = value.replace(char, 'ا')
    return re.sub(r'\s+', ' ', value.replace('ى', 'ي')).strip().lower()

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', required=True, type=Path, help='New sidecar CSV; never overwrites an existing file')
    args = parser.parse_args()
    # Exclusive creation prevents accidental destruction even through symlinks.
    with open(ROOT / 'docs/MASTER_ACADEMIC_COVERAGE.csv', encoding='utf-8-sig', newline='') as f:
        matrix = list(csv.DictReader(f))
    with open(ROOT / 'docs/seo/intelligence/keywords.json', encoding='utf8') as f:
        keywords = json.load(f)
    ids = [r['specializationId'] for r in matrix]
    kids = [r['keywordId'] for r in keywords]
    if len(ids) != len(set(ids)) or len(kids) != len(set(kids)):
        raise ValueError('duplicate identifier')
    patterns = [(r['specializationId'], re.compile(r'(?<![\w])' + re.escape(normalize(r['nameArCandidate'])) + r'(?![\w])'))
                for r in matrix if len(normalize(r['nameArCandidate'])) >= 4]
    count = 0
    with args.output.open('x', encoding='utf8', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=['keywordId', 'originalKeyword', 'normalizedKeyword', 'lexicalCandidateIds'], lineterminator='\n')
        writer.writeheader()
        for r in keywords:
            matches = [sid for sid, pattern in patterns if pattern.search(r['normalizedKeyword'])]
            count += bool(matches)
            writer.writerow({'keywordId': r['keywordId'], 'originalKeyword': r['originalKeyword'],
                             'normalizedKeyword': r['normalizedKeyword'], 'lexicalCandidateIds': ' | '.join(matches)})
    print(json.dumps({'records': len(keywords), 'matched': count, 'sidecar': str(args.output)}))

if __name__ == '__main__':
    main()
