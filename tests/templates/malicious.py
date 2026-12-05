import sys
from zipfile import ZipFile,ZIP_DEFLATED
source,target,mode=sys.argv[1:]
with ZipFile(source) as src,ZipFile(target,'w',ZIP_DEFLATED) as out:
 for n in src.namelist():
  b=src.read(n)
  if mode=='broken' and n=='xl/workbook.xml':b=b'<workbook><broken>'
  if mode=='external' and n=='xl/_rels/workbook.xml.rels':b=b.replace(b'</Relationships>',b'<Relationship Id="evil" Type="https://example.invalid" Target="https://example.invalid" TargetMode="External"/></Relationships>')
  if mode=='formula' and n=='xl/worksheets/sheet5.xml':b=b.replace(b'COUNTIFS(',b'HYPERLINK(',1)
  out.writestr(n,b)
 if mode=='macro':out.writestr('xl/vbaProject.bin',b'fake')
 if mode=='count':
  for i in range(220):out.writestr(f'xl/extras/part{i}.xml',b'<x/>')
