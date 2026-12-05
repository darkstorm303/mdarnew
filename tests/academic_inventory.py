"""Data integrity and nondestructive re-import tests for the academic review CSVs."""
import csv, json, subprocess, sys, tempfile
from collections import Counter, defaultdict
from pathlib import Path
root=Path(__file__).resolve().parent.parent
source=Path(sys.argv[1]); data=json.loads(source.read_text(encoding='utf-8'))
records=[r for r in data['records'] if r['section']=='8.3']; ids={r['id'] for r in records}
def read(path):
 with path.open(encoding='utf-8-sig',newline='') as f:
  return list(csv.DictReader(f))
def write(path,rows,fields):
 with path.open('w',encoding='utf-8',newline='') as f:
  w=csv.DictWriter(f,fieldnames=fields,lineterminator='\r\n');w.writeheader();w.writerows(rows)
def validate(mapping,matrix):
 source_ids=[r['source_id'] for r in mapping]
 assert len(source_ids)==len(set(source_ids)) and set(source_ids)==ids
 specids=[r['specializationId'] for r in matrix]
 assert len(specids)==len(set(specids)) and all(specids)
 reverse=defaultdict(set)
 for row in mapping:
  assert row['record_type'] and row['agent_review'] and row['source_verification_status']
  if row['specialization_id']:
   assert row['specialization_id'] in specids
   reverse[row['specialization_id']].add(row['source_id'])
  else: assert 'unresolved' in row['similarity_decision']
 for row in matrix:
  assert set(row['sourceIds'].split(' | ')) == reverse[row['specializationId']]
  assert row['familyCandidate'] and row['publicationStatus']=='not-published'
 assert len(records)==399
mapping=read(root/'docs/PROGRAM_SOURCE_MAPPING.csv');matrix=read(root/'docs/MASTER_ACADEMIC_COVERAGE.csv');validate(mapping,matrix)
bad=[r.copy() for r in mapping];bad[0]['specialization_id']='spec-nonexistent'
try: validate(bad,matrix)
except AssertionError: pass
else: raise AssertionError('Invalid specialization relationship accepted')
bad=[r.copy() for r in mapping];bad.append(bad[0].copy())
try: validate(bad,matrix)
except AssertionError: pass
else: raise AssertionError('Duplicate source ID accepted')
groups=defaultdict(set)
for row in mapping: groups[row['clean_title_candidate']].add(row['source_id'])
expected={frozenset(v) for v in groups.values() if len(v)>1}
reviews=read(root/'docs/PROGRAM_SIMILARITY_REVIEW.csv')
assert len(expected)==len(reviews)==39 and sum(map(len,expected))==91
assert {frozenset(x['source_ids'].split(' | ')) for x in reviews}==expected
assert all(x['reason'] and x['institutional_decision'] and x['official_verification'] for x in reviews)
assert all(not row['specialization_id'] for row in mapping if row['record_type'].startswith('unresolved') or row['record_type']=='short_learning_units_unverified')
with tempfile.TemporaryDirectory(prefix='academic-review-') as tmp:
 d=Path(tmp); output=d/'mapping.csv'; conflict=d/'conflicts.json'; inputfile=d/'source.json'
 modified=[r.copy() for r in mapping]; fields=list(modified[0])+['future_review_field']
 modified[0].update(english='An editor translation',synonyms='alias, with comma',official_source='https://example.org/reviewed',review_status='reviewed',reason='editorial note',future_review_field='preserve this')
 write(output,modified,fields);inputfile.write_text(json.dumps(data,ensure_ascii=False),encoding='utf8')
 cmd=[sys.executable,str(root/'scripts/academic/growth02_inventory.py'),str(inputfile),'--output',str(output),'--conflicts',str(conflict)]
 def run(expected):
  result=subprocess.run(cmd,capture_output=True,text=True,encoding='utf-8');assert result.returncode==expected,(result.stdout,result.stderr)
 run(0); first=output.read_bytes(); log=conflict.read_bytes();run(0);assert first==output.read_bytes() and log==conflict.read_bytes()
 result=read(output)[0]
 for field in ['english','synonyms','official_source','review_status','reason','future_review_field','specialization_id']:assert result[field]==modified[0][field]
 # A same-ID mutation, a missing source and a new source must be explicitly recorded;
 # the reviewed old row and the missing row must not be discarded.
 changed=json.loads(json.dumps(data)); items=[x for x in changed['records'] if x['section']=='8.3']; firstid=items[0]['id']; missing=items[1]['id']; items[0]['name']+=' changed'; changed['records'].remove(items[1]); new=items[2].copy();new['id']='test-new-source-id';changed['records'].append(new)
 inputfile.write_text(json.dumps(changed,ensure_ascii=False),encoding='utf8');run(2)
 after=read(output);lookup={r['source_id']:r for r in after};events=json.loads(conflict.read_text(encoding='utf8'))['events']; assert {(x['type'],x['source_id']) for x in events}>={('changed',firstid),('missing',missing),('new','test-new-source-id')}
 assert lookup[firstid]['english']==modified[0]['english'] and lookup[firstid]['source_title']==modified[0]['source_title'] and missing in lookup
 snapshot=output.read_bytes();eventlog=conflict.read_bytes();run(2);assert snapshot==output.read_bytes() and eventlog==conflict.read_bytes()
print('CSV parsed: full ID set, candidate relations, 39 groups, unresolved and invalid relations checked; review preservation, deterministic rerun and changed/new/missing conflicts passed.')
