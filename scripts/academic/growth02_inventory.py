"""Merge the existing academic importer into the review queue without losing edits.

Usage: python scripts/academic/growth02_inventory.py INPUT.json [--output CSV] [--conflicts JSON]
Source IDs come from the existing importer. A changed or missing ID is never silently
replaced or removed. Review fields and unknown future columns are preserved verbatim.
"""
import argparse
import csv
import json
import os
import re
import tempfile
from collections import Counter
from pathlib import Path

SOURCE_FIELDS = ['source_title', 'clean_title_candidate', 'degree_candidate', 'track_candidate',
                 'source_institution', 'source_college', 'source_file', 'bank_line']
BASE_FIELDS = ['source_id', 'proposed_id', *SOURCE_FIELDS, 'same_exact_clean_title_count',
               'english', 'synonyms', 'official_source', 'review_status', 'reason']
REVIEW_FIELDS = ['specialization_id', 'record_type', 'academic_field_candidate', 'agent_review',
                 'similarity_decision', 'source_verification_status', 'editorial_status']

def name(raw):
    return re.sub(r'^(?:البرنامج|التخصص)\s+[^:：]{1,35}[:：]\s*', '', raw).strip()

def key(raw):
    return re.sub(r'\s+', ' ', re.sub(r'[\u064b-\u065f\u0670\u0640]', '', raw)).strip()

def generated(r):
    c = r['originalCells']
    if len(c) < 4:
        raise ValueError('Invalid source cells for ' + r['id'])
    clean = name(r['name'])
    return {'source_title': r['name'], 'clean_title_candidate': clean,
            'degree_candidate': next((d for d in ('بكالوريوس','ماجستير','دكتوراه','دبلوم') if d in clean), 'غير محدد'),
            'track_candidate': 'مذكور؛ تحقق' if 'مسار' in clean else 'غير محدد',
            'source_institution': c[0], 'source_college': c[1],
            'source_file': r.get('originalSource', ''), 'bank_line': str(r['bankLine'])}

def write_pair(entries):
    """Stage both files before replacement and roll back on ordinary write errors.

    A process or machine crash between replacements is not a cross-file transaction;
    rerun the importer and inspect the conflict log before resolving anything.
    """
    paths = [p.resolve() for p, _ in entries]
    if len(set(paths)) != len(paths):
        raise ValueError('Output and conflict paths must differ')
    staged, replaced = [], []
    previous = {p: p.read_bytes() if p.exists() else None for p in paths}
    try:
        for (path, text), resolved in zip(entries, paths):
            path.parent.mkdir(parents=True, exist_ok=True)
            with tempfile.NamedTemporaryFile('wb', dir=path.parent, delete=False) as f:
                staged.append((resolved, Path(f.name)))
                f.write(text.encode('utf-8'))
                f.flush()
                os.fsync(f.fileno())
        for path, tmp in staged:
            os.replace(tmp, path)
            replaced.append(path)
    except OSError:
        for path in reversed(replaced):
            old = previous[path]
            if old is None:
                path.unlink(missing_ok=True)
            else:
                with tempfile.NamedTemporaryFile('wb', dir=path.parent, delete=False) as f:
                    restore = Path(f.name)
                    try:
                        f.write(old)
                        f.flush()
                        os.fsync(f.fileno())
                    except BaseException:
                        restore.unlink(missing_ok=True)
                        raise
                try:
                    os.replace(restore, path)
                finally:
                    restore.unlink(missing_ok=True)
        raise
    finally:
        for _, tmp in staged:
            tmp.unlink(missing_ok=True)

def run(input_path, output_path, conflict_path):
    data = json.loads(input_path.read_text(encoding='utf-8-sig'))
    records = [r for r in data['records'] if r['section'] == '8.3']
    ids = [r['id'] for r in records]
    if not ids or len(ids) != len(set(ids)) or any(not x for x in ids):
        raise ValueError('Empty or duplicate source IDs')
    fields = BASE_FIELDS + REVIEW_FIELDS
    existing = {}
    if output_path.exists():
        with output_path.open(encoding='utf-8-sig', newline='') as f:
            reader = csv.DictReader(f)
            if not reader.fieldnames or 'source_id' not in reader.fieldnames or len(reader.fieldnames) != len(set(reader.fieldnames)):
                raise ValueError('Invalid CSV header')
            fields += [field for field in reader.fieldnames if field not in fields]
            for row in reader:
                sid = row['source_id']
                if not sid or sid in existing or None in row:
                    raise ValueError('Invalid or duplicate existing source ID')
                existing[sid] = row
    # New-record events persist until a reviewer deliberately removes them from the log.
    prior_new = {}
    if conflict_path.exists():
        previous = json.loads(conflict_path.read_text(encoding='utf-8-sig'))
        prior_new = {e['source_id']: e for e in previous.get('events', []) if e.get('type') == 'new'}
    missing_rows = [existing[sid] for sid in sorted(existing.keys() - set(ids))]
    counts = Counter(key(name(r['name'])) for r in records)
    rows, events = [], []
    for r in records:
        sid = r['id']; new = generated(r)
        if sid in existing:
            row = existing[sid].copy()
            changed = {field: {'stored': row.get(field, ''), 'source': value}
                       for field, value in new.items() if row.get(field, '') != value}
            if changed:
                # Never update either source snapshot or review on an unresolved conflict.
                events.append({'type': 'changed', 'source_id': sid, 'fields': changed})
            else:
                row['same_exact_clean_title_count'] = str(counts[key(new['clean_title_candidate'])])
        else:
            row = {'source_id': sid, 'proposed_id': 'source-' + sid, **new,
                   'same_exact_clean_title_count': str(counts[key(new['clean_title_candidate'])]),
                   'review_status': 'تحتاج مراجعة بشرية ومصدر رسمي',
                   'reason': 'سجل مستخرج؛ تشابه الاسم لا يثبت التطابق أو البرنامج الحالي'}
            candidates = [old['source_id'] for old in missing_rows if all(old.get(field, '') == new[field] for field in ('source_title', 'source_institution', 'source_college', 'source_file'))]
            events.append({'type': 'new', 'source_id': sid, 'possible_previous_ids': candidates, 'matching': 'exact-title-institution-college-file; review-only; no transfer'})
        if sid in prior_new and not any(e['type'] == 'new' and e['source_id'] == sid for e in events):
            events.append(prior_new[sid])
        rows.append(row)
    for sid in sorted(existing.keys() - set(ids)):
        rows.append(existing[sid])
        events.append({'type': 'missing', 'source_id': sid})
    import io
    stream = io.StringIO(newline='')
    writer = csv.DictWriter(stream, fieldnames=fields, lineterminator='\n', extrasaction='raise')
    writer.writeheader()
    writer.writerows(rows)
    # Conflict log contains all new/missing/changed cases; reviewed data remains intact.
    write_pair([(conflict_path, json.dumps({'events': events}, ensure_ascii=False, indent=2) + '\n'), (output_path, stream.getvalue())])
    print(json.dumps({'source_records': len(records), 'output_records': len(rows),
                      'events': len(events), 'exact_clean_title_groups': len(counts)}, ensure_ascii=False))
    return 2 if events else 0

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('input', type=Path)
    parser.add_argument('--output', type=Path, default=Path('docs/PROGRAM_SOURCE_MAPPING.csv'))
    parser.add_argument('--conflicts', type=Path, default=Path('docs/PROGRAM_IMPORT_CONFLICTS.json'))
    args = parser.parse_args()
    try:
        raise SystemExit(run(args.input, args.output, args.conflicts))
    except (OSError, ValueError, KeyError, TypeError, csv.Error) as exc:
        parser.exit(1, f'Import failed without intentionally dropping reviews: {exc}\n')
