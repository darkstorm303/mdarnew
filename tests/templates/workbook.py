from openpyxl import load_workbook
from pathlib import Path
p=Path('private-content/template-files/student-tracker-v1.xlsx'); w=load_workbook(p, data_only=False)
assert w.sheetnames==['تعليمات الاستخدام','سجل الطلاب','التكليفات والأنشطة','متابعة الإنجاز والملاحظات','ملخص المتابعة']
assert all(s.sheet_view.rightToLeft and s.freeze_panes=='A3' for s in w)
t=w['التكليفات والأنشطة'];s=w['ملخص المتابعة']
assert len(t.data_validations.dataValidation)==1
v=t.data_validations.dataValidation[0];assert v.type=='list' and v.errorStyle=='stop' and 'مكتمل' in v.formula1 and 'D3:D202' in str(v.sqref)
assert s['B3'].value.startswith('=IF(A3=') and 'COUNTIFS' in s['B3'].value and '$A$3:$A$202' in s['B3'].value
assert 'B3+C3=0' in s['D3'].value and 'B3/(B3+C3)' in s['D3'].value
assert not w._external_links and w.vba_archive is None
# Independent reference, not a spreadsheet-engine recalculation.
def ratio(statuses):
 done=statuses.count('مكتمل');missing=statuses.count('غير مكتمل');return done/(done+missing) if done+missing else None
assert ratio(['مكتمل','غير مكتمل'])==.5 and ratio(['غير مكتمل'])==0 and ratio(['مكتمل'])==1 and ratio([None,'قيد التنفيذ']) is None
print('Workbook structure, formulas and independent reference cases passed; formula engine and Office UI not exercised.')
