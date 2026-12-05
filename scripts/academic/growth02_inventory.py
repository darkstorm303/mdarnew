"""Build a review queue from the existing academic importer, not an official catalogue."""
import csv, hashlib, json, re, sys
from collections import Counter
from pathlib import Path
source=Path(sys.argv[1]) if len(sys.argv)>1 else Path('.local-backup/growth02/inventory.json')
data=json.loads(source.read_text()); records=[r for r in data['records'] if r['section']=='8.3']
if len(records)!=399 or len({r['id'] for r in records})!=len(records): raise ValueError('Unexpected source inventory; investigate rather than drop records')
def name(raw):
    return re.sub(r'^(?:البرنامج|التخصص)\s+[^:：]{1,35}[:：]\s*','',raw).strip()
def key(raw):
    return re.sub(r'\s+',' ',re.sub(r'[\u064b-\u065f\u0670\u0640]','',raw)).strip()
counts=Counter(key(name(r['name'])) for r in records)
fields=['source_id','proposed_id','source_title','clean_title_candidate','degree_candidate','track_candidate','source_institution','source_college','source_file','bank_line','same_exact_clean_title_count','english','synonyms','official_source','review_status','reason']
with Path('docs/PROGRAM_SOURCE_MAPPING.csv').open('w',encoding='utf8',newline='') as f:
 w=csv.DictWriter(f,fieldnames=fields,lineterminator='\n');w.writeheader()
 for r in records:
  c=r['originalCells']; raw=r['name']; clean=name(raw); k=key(clean); degree=next((d for d in ('بكالوريوس','ماجستير','دكتوراه','دبلوم') if d in clean),'غير محدد');track='مذكور؛ تحقق' if 'مسار' in clean else 'غير محدد'
  w.writerow(dict(source_id=r['id'],proposed_id='source-'+r['id'],source_title=raw,clean_title_candidate=clean,degree_candidate=degree,track_candidate=track,source_institution=c[0],source_college=c[1],source_file=r.get('originalSource',''),bank_line=r['bankLine'],same_exact_clean_title_count=counts[k],english='',synonyms='',official_source='',review_status='تحتاج مراجعة بشرية ومصدر رسمي',reason='سجل مستخرج؛ تشابه الاسم لا يثبت التطابق أو البرنامج الحالي'))
print(json.dumps({'records':len(records),'candidate_exact_clean_titles':len(counts),'duplicate_title_groups':sum(n>1 for n in counts.values()),'duplicate_title_records':sum(n for n in counts.values() if n>1)},ensure_ascii=False))
