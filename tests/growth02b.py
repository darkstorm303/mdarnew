"""Integrity checks for the planning-only Growth 02.B semantic maps."""
import csv, json, sys, re, tempfile, subprocess
from pathlib import Path
root=Path(__file__).resolve().parent.parent
with open(sys.argv[1],encoding='utf8') as f: inventory=json.load(f)
def load(p):
 with open(root/p,encoding='utf-8-sig',newline='') as f:return list(csv.DictReader(f))
matrix=load('docs/MASTER_ACADEMIC_COVERAGE.csv'); keywords=load('docs/GROWTH02B_KEYWORD_MAP.csv');groups=load('docs/GROWTH02B_INTENT_GROUPS.csv');courses=load('docs/GROWTH02B_COURSE_RELATIONS.csv');redirects=load('docs/ACADEMIC_ID_REDIRECTS.csv')
with open(root/'docs/seo/intelligence/keywords.json',encoding='utf8') as f: source=json.load(f)
source_map={x['keywordId']:x for x in source};lookup={x['keywordId']:x for x in keywords};specs={x['specializationId']:x for x in matrix}; grouped={x['groupId']:x for x in groups}
assert len(source)==len(source_map)==len(keywords)==len(lookup) and source_map.keys()==lookup.keys()
assert len(specs)==len(matrix)==288 and len(groups)==len(grouped)==39
assert len({x['primaryTarget'] for x in groups})==len(groups)
assert all(x['previousId'] not in specs and x['canonicalId'] in specs for x in redirects)
for r in keywords:
 original=source_map[r['keywordId']]
 assert (r['originalKeyword'],r['normalizedKeyword'])==(original['originalKeyword'],original['normalizedKeyword'])
 assert all(s in specs for s in r['specializationIds'].split(' | ') if s)
 if r['groupId']:
  assert r['groupId'] in grouped and r['keywordId'] in grouped[r['groupId']]['keywordIds'].split(' | ')
  assert r['targetPath']==grouped[r['groupId']]['primaryTarget'] and r['targetStatus']=='selected-proposal'
 else: assert r['targetStatus'] in ('unmatched-queue','pending-review') and not r['targetPath']
for g in groups:
 assert all(k in lookup and lookup[k]['groupId']==g['groupId'] for k in g['keywordIds'].split(' | '))
 assert all(g['groupId'] in specs[s]['growth02bIntentGroupIds'].split(' | ') for s in g['specializationIds'].split(' | ') if s)
for g in groups:
 if g['routeStatus']=='private-draft' and g['groupId'] in ('g02b-03','g02b-04','g02b-06','g02b-07','g02b-08','g02b-09','g02b-12'):
  slug=g['primaryTarget'].strip('/').split('/')[-1]
  p=root/'private-content/programs'/f'{slug}.md'
  assert p.exists(), (g['groupId'],p)
  for sid in filter(None,g['specializationIds'].split(' | ')):
   assert specs[sid]['existingContentId']=='program-'+slug
   assert specs[sid]['existingContentPath']==str(p.relative_to(root))
   assert specs[sid]['existingContentStatus']=='private-draft'
for s in matrix:
 assert s['growth02bCoverageStatus'] in ('selected-proposal-pending-review','unselected-pending-review')
 for gid in filter(None,s['growth02bIntentGroupIds'].split(' | ')):
  assert gid in grouped and s['specializationId'] in grouped[gid]['specializationIds'].split(' | ')
 for kid in filter(None,s['keywordIds'].split(' | ')):assert kid in lookup
records={r['id']:r for r in inventory['records'] if r['section'] in ('8.1','8.2')}
for g in groups:
 for course_id in filter(None,g['courseSourceIds'].split(' | ')):
  assert course_id in records and any(x['sourceRecordId']==course_id and x['specializationId'] in g['specializationIds'].split(' | ') for x in courses)
  assert all(lookup[k]['courseSourceIds']==g['courseSourceIds'] for k in g['keywordIds'].split(' | '))
for x in courses:
 assert x['sourceRecordId'] in records and records[x['sourceRecordId']]['name']==x['sourceTitle']
 assert x['specializationId'] in specs and x['sourceRecordId'] in specs[x['specializationId']]['growth02bCourseSourceIds'].split(' | ')
 assert x['relationStatus'] in ('verified','semantic-candidate','ambiguous','unrelated','pending-review')
 assert x['institutionalStatus']=='not-verified; not an institutional plan'
 if x['existingSubjectId']:
  p=root/'private-content/subjects'/f"{x['existingSubjectId'].removeprefix('subject-')}.md"
  text=p.read_text(encoding='utf8');assert '"status": "draft"' in text and '"editorialStatus": "review"' in text
for row in matrix:
 for cid in filter(None,row['growth02bCourseSourceIds'].split(' | ')):
  assert any(x['sourceRecordId']==cid and x['specializationId']==row['specializationId'] for x in courses)
# Lexical scan regenerates machine suggestions separately and never overwrites review data.
with tempfile.TemporaryDirectory(prefix='growth02b-scan-') as tmp:
 sidecar=Path(tmp)/'scan.csv';cmd=[sys.executable,str(root/'scripts/academic/growth02b_lexical_scan.py'),'--output',str(sidecar)]
 first=subprocess.run(cmd,capture_output=True,text=True,encoding='utf8');assert first.returncode==0,first.stderr
 with sidecar.open(encoding='utf8',newline='') as f: generated=list(csv.DictReader(f))
 assert len(generated)==len(keywords) and sum(bool(x['lexicalCandidateIds']) for x in generated)==6826
 for row in generated:
  previous=lookup[row['keywordId']]
  if not previous['groupId']:assert row['lexicalCandidateIds']==previous['specializationIds']
 before=sidecar.read_bytes();second=subprocess.run(cmd,capture_output=True,text=True,encoding='utf8');assert second.returncode!=0 and sidecar.read_bytes()==before
 assert lookup['7f74ea570f6c10f04b89']['originalKeyword']==source_map['7f74ea570f6c10f04b89']['originalKeyword']
# Outputs are planning files, never build inputs. Guard both file names and bulk-record signatures.
dist=root/'dist'; assert dist.is_dir()
private_routes=['/programs/'+p.stem+'/' for p in (root/'private-content/programs').glob('*.md')]+['/subjects/'+p.stem+'/' for p in (root/'private-content/subjects').glob('*.md')]
for route in private_routes:
 assert not (dist/route.strip('/')/'index.html').exists()

for p in dist.rglob('*'):
 if not p.is_file():continue
 assert not any(t in p.name for t in ('GROWTH02B_','MASTER_ACADEMIC_COVERAGE','keywords.json','KEYWORD_BANK'))
 if p.suffix in ('.html','.js','.json','.xml','.txt'):
  text=p.read_text(encoding='utf8')
  if p.suffix=='.html':
   for route in private_routes: assert not re.search(r'href=[\"\']'+re.escape(route)+r'[\"\']',text), (p,route)
  for marker in ('GROWTH02B_KEYWORD_MAP.csv','GROWTH02B_COURSE_RELATIONS.csv','MDAR_ALENJAZ_MASTER_KEYWORD_BANK.md','"sourceDocument":"MDAR_ALENJAZ_MASTER_KEYWORD_BANK.md"'):
   assert marker not in text,(p,marker)
print(f'{len(keywords)} keyword IDs, {len(specs)} coverage statuses, {len(groups)} unique intent targets and {len(courses)} source-course relations validated; internal-file leakage markers absent.')
