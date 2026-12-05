#!/usr/bin/env python3
"""Generate the draft XLSX without real student data (openpyxl, MIT)."""
from datetime import datetime
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED, ZipInfo
from io import BytesIO
import re
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import CellIsRule
from openpyxl.utils import get_column_letter

OUT = Path('private-content/template-files/student-tracker-v1.xlsx')
navy='14263F'; gold='D3AD6B'; pale='FFF5D9'; ink='14263F'
w=Workbook(); w.remove(w.active)
w.properties.creator='مدار الإنجاز'; w.properties.title='سجل متابعة الطلاب'
try: w.calculation.fullCalcOnLoad=True; w.calculation.forceFullCalc=True
except AttributeError: pass

def sheet(title,headers,widths):
 s=w.create_sheet(title); s.sheet_view.rightToLeft=True; s.freeze_panes='A3'; s.sheet_properties.pageSetUpPr.fitToPage=True; s.page_setup.fitToWidth=1; s.page_setup.fitToHeight=0; s.page_setup.orientation='landscape'; s.print_options.horizontalCentered=True
 s.append([title]); s.merge_cells(start_row=1,start_column=1,end_row=1,end_column=len(headers)); s.row_dimensions[1].height=30
 s['A1'].font=Font(name='Arial',bold=True,size=15,color='FFFFFF'); s['A1'].fill=PatternFill('solid',fgColor=navy); s['A1'].alignment=Alignment(horizontal='right',vertical='center')
 s.append(headers); s.row_dimensions[2].height=27
 for col,width in enumerate(widths,1):
  c=s.cell(2,col);c.font=Font(name='Arial',bold=True,color=navy);c.fill=PatternFill('solid',fgColor=gold);c.alignment=Alignment(horizontal='center',vertical='center',wrap_text=True);s.column_dimensions[get_column_letter(col)].width=width
 s.auto_filter.ref=f'A2:{get_column_letter(len(headers))}202';s.print_title_rows='1:2';s.sheet_view.showGridLines=False
 return s

def inputs(s,first,last,cols):
 for row in s.iter_rows(min_row=first,max_row=last,min_col=1,max_col=cols):
  for c in row:c.fill=PatternFill('solid',fgColor=pale);c.font=Font(name='Arial',size=11,color=ink);c.alignment=Alignment(horizontal='right',vertical='center',wrap_text=True);c.border=Border(bottom=Side(style='hair',color='DCE1E8'))
 for i in range(first,last+1):s.row_dimensions[i].height=23

intro=sheet('تعليمات الاستخدام',['الموضوع','الإرشادات'],[26,100]);intro.auto_filter.ref=None
lines=[('الغرض','نموذج عام قابل للتعديل، ليس سجلاً رسمياً أو بديلاً عن سياسة الجهة.'),('الخصوصية','استخدم معرفات بدلاً من الأسماء كلما أمكن. لا تُحمّل بيانات الطلاب إلى مواقع عامة، واتبع سياسة المؤسسة.'),('الحقول','الخلايا الصفراء للإدخال. صفوف التعليمات والأمثلة اصطناعية، ويمكن حذفها قبل الاستخدام.'),('سجل الطلاب','أدخل معرفاً غير حساس وفصلاً وملاحظة اختيارية. لا تضع بيانات حساسة.'),('التكليفات والأنشطة','أدخل معرف الطالب ونشاطه وحالة المتابعة. استخدم القائمة: مكتمل أو غير مكتمل أو قيد التنفيذ. الخانة الفارغة لم تُقيّم.'),('الملخص','يعرض عدد المكتمل وغير المكتمل ونسبة المكتمل من هاتين الحالتين فقط. لا يحتسب قيد التنفيذ أو الخلايا الفارغة في المقام.'),('الصفر والفارغ','إذا وُجد تقييم ولم تكتمل أي مهمة فالنسبة 0%. إن لم توجد حالات مكتملة أو غير مكتملة فالنتيجة فارغة.'),('التوسعة','الصيغ معدة لأول 200 صف نشاط و100 معرف؛ عند إضافة صفوف جديدة راجع نطاق الصيغ وقواعد التحقق.'),('التوافق','ملف XLSX عام. قد تختلف إعادة الحساب والمظهر بين البرامج؛ راجع الملف في برنامجك قبل الاستخدام.'),('الترخيص','حقوق الاستخدام النهائية بانتظار موافقة مالك المشروع.')]
for i,(a,b) in enumerate(lines,3):intro.cell(i,1,a);intro.cell(i,2,b);intro.row_dimensions[i].height=32
for row in intro.iter_rows(min_row=3,max_row=12,max_col=2):
 for c in row:c.alignment=Alignment(wrap_text=True,vertical='center',horizontal='right');c.font=Font(name='Arial',size=11,color=ink)
roster=sheet('سجل الطلاب',['معرف تدريبي','الفصل أو المجموعة','ملاحظة اختيارية'],[24,28,56]);inputs(roster,3,102,3)
roster['A3']='مثال-01';roster['B3']='بيانات افتراضية';roster['C3']='احذف المثال قبل الاستخدام'
tasks=sheet('التكليفات والأنشطة',['معرف تدريبي','النشاط','الموعد','حالة المتابعة','ملاحظة'],[24,36,22,24,50]);inputs(tasks,3,202,5)
for i,row in enumerate([('مثال-01','نشاط افتراضي 1',None,'مكتمل','مثال فقط'),('مثال-01','نشاط افتراضي 2',None,'غير مكتمل','مثال فقط')],3):
 for j,val in enumerate(row,1):tasks.cell(i,j,val)
dv=DataValidation(type='list',formula1='"مكتمل,غير مكتمل,قيد التنفيذ"',allow_blank=True);dv.error='اختر حالة من القائمة.';dv.errorTitle='قيمة غير صالحة';dv.showErrorMessage=True;dv.errorStyle='stop';dv.showInputMessage=True;dv.prompt='الخانة الفارغة لم تُقيّم.';tasks.add_data_validation(dv);dv.add('D3:D202')
tasks.conditional_formatting.add('D3:D202',CellIsRule(operator='equal',formula=['"غير مكتمل"'],fill=PatternFill('solid',fgColor='F9D6D6')))
notes=sheet('متابعة الإنجاز والملاحظات',['معرف تدريبي','التاريخ','الملاحظة العامة','إجراء متابعة'],[24,22,50,50]);inputs(notes,3,102,4)
summary=sheet('ملخص المتابعة',['معرف تدريبي','مكتمل','غير مكتمل','نسبة المكتمل من المقيم','قيد التنفيذ','توضيح'],[24,18,20,30,20,42]);inputs(summary,3,102,6)
for i in range(3,103):
 summary.cell(i,1,f"=IF('سجل الطلاب'!A{i}=\"\",\"\",'سجل الطلاب'!A{i})")
 summary.cell(i,2,f'=IF(A{i}="","",COUNTIFS(\'التكليفات والأنشطة\'!$A$3:$A$202,A{i},\'التكليفات والأنشطة\'!$D$3:$D$202,"مكتمل"))')
 summary.cell(i,3,f'=IF(A{i}="","",COUNTIFS(\'التكليفات والأنشطة\'!$A$3:$A$202,A{i},\'التكليفات والأنشطة\'!$D$3:$D$202,"غير مكتمل"))')
 summary.cell(i,4,f'=IF(A{i}="","",IF(B{i}+C{i}=0,"",B{i}/(B{i}+C{i})))');summary.cell(i,4).number_format='0.0%'
 summary.cell(i,5,f'=IF(A{i}="","",COUNTIFS(\'التكليفات والأنشطة\'!$A$3:$A$202,A{i},\'التكليفات والأنشطة\'!$D$3:$D$202,"قيد التنفيذ"))')
 summary.cell(i,6,f'=IF(A{i}="","",IF(B{i}+C{i}=0,"لا توجد حالات مقيمة","يستبعد الفارغ وقيد التنفيذ"))')
 for c in summary[i]:c.fill=PatternFill('solid',fgColor='EDF0F5')
for s in w:
 s.sheet_properties.pageSetUpPr.fitToPage=True;s.print_area=f'A1:{get_column_letter(s.max_column)}{s.max_row}'
OUT.parent.mkdir(parents=True,exist_ok=True)
buf=BytesIO();w.save(buf)
# Stable ZIP order and timestamps: reproducible bytes for the pinned generator/library.
with ZipFile(BytesIO(buf.getvalue())) as src, ZipFile(OUT,'w',compression=ZIP_DEFLATED,compresslevel=9) as dst:
 for name in sorted(src.namelist()):
  info=ZipInfo(name,date_time=(1980,1,1,0,0,0));info.compress_type=ZIP_DEFLATED;info.external_attr=0o600<<16
  data=src.read(name)
  if name=='docProps/core.xml':data=re.sub(rb'<dcterms:(created|modified)\b[^>]*>[^<]*</dcterms:\1>',b'',data)
  dst.writestr(info,data,compress_type=ZIP_DEFLATED,compresslevel=9)
print(OUT)
