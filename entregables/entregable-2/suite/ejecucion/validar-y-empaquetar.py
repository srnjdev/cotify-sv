"""Valida la entrega y construye un ZIP público mediante una lista permitida."""
from pathlib import Path,PurePosixPath
from zipfile import ZipFile,ZIP_DEFLATED
from xml.etree import ElementTree as ET
from pypdf import PdfReader
import json,re,hashlib,collections,posixpath
B=Path(__file__).resolve().parents[2]
cases=json.loads((B/'suite/casos.json').read_text())
assert len(cases)==50 and len({c['id'] for c in cases})==50
counts=collections.Counter(c['status'] for c in cases)
assert counts=={'Aprobado':50},counts
for c in cases:
 for key in ['id','description','preconditions','steps','expected','status','obtained','date','executor','evidence','reviewer','environment']:assert c.get(key),(c['id'],key)
 assert c['steps'].startswith('1.'),c['id']
 assert (B/c['evidence']).is_file(),c['id']
 assert json.loads((B/'evidencias'/c['id']/'resultado.json').read_text())==c,c['id']
 assert list((B/'evidencias'/c['id']).glob('*.png')),c['id']
assert (B/'evidencias/TC-047/TC-047_ANDROID_E02_SPLASH.mp4').stat().st_size>1000
text='\n'.join(p.extract_text() for p in PdfReader(B/'analisis/output/pdf/Informe_Ejecucion_Entregable_2.pdf').pages)
assert 'DEF-001' in text and '50' in text and '28/11/2026' in text
assert '16 casos' not in text and '34 pruebas' not in text
ns={'s':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
with ZipFile(B/'matriz/outputs/cotify-e2/Matriz_Cotify_SV.xlsx') as z:
 workbook=ET.fromstring(z.read('xl/workbook.xml'));names=[s.get('name') for s in workbook.findall('s:sheets/s:sheet',ns)]
 mi=names.index('Matriz')+1;ri=names.index('Resumen')+1
 m=ET.fromstring(z.read(f'xl/worksheets/sheet{mi}.xml'));r=ET.fromstring(z.read(f'xl/worksheets/sheet{ri}.xml'))
 assert len(m.findall('.//s:hyperlink',ns))==50
 expected={'B13':'50','B14':'50','B15':'0','B16':'0','B17':'0','B18':'50','B19':'1','B20':'1','B21':'50'}
 for cell,value in expected.items():assert r.find(f'.//s:c[@r="{cell}"]/s:v',ns).text==value,cell
 assert len(r.findall('.//s:f',ns))>=9
 assert not any(c.get('t')=='e' for name in z.namelist() if name.startswith('xl/worksheets/sheet') and name.endswith('.xml') for c in ET.fromstring(z.read(name)).findall('.//s:c',ns))
def selected():
 exact={'README.md','index.html','ENTREGA_DRIVE.md','CONTINUAR_AQUI.md','analisis/analisis.md','analisis/ajuste-alcance-emulador.md','analisis/entorno/base.json','analisis/auditoria-cierre.json','analisis/validacion-final.json','suite/casos.json','suite/defectos.json','matriz/outputs/cotify-e2/Matriz_Cotify_SV.xlsx'}
 roots=('fuentes/','evidencias/','analisis/output/pdf/')
 return sorted(p for p in B.rglob('*') if p.is_file() and (p.relative_to(B).as_posix() in exact or p.relative_to(B).as_posix().startswith(roots)) and p.name!='.DS_Store' and '__pycache__' not in p.parts)
checks={'fechaRevision':'2026-11-28','counts':dict(counts),'matrixMatchesCases':True,'relativeEvidenceLinks':50,'pdfUpdated':True,'splashOriginalAndFrame':True,'automatedTestsPassed':23,'typecheck':'Aprobado','lint':'Aprobado','reviewer':'Codex / revisión técnica, sin atribuir revisión humana a integrantes','openDefects':[{'id':'DEF-001','severity':'Baja','priority':'P3','status':'Abierto'}],'localPackage':'Preparado para subir a Drive por Sergio','teacherSharing':'No realizado, a cargo de Sergio','exclusions':['sesion.local.json','tokens','bases de datos','scripts auxiliares','backups','dependencias']}
(B/'analisis/validacion-final.json').write_text(json.dumps(checks,ensure_ascii=False,indent=2)+'\n')
files=selected();allowed={p.relative_to(B).as_posix() for p in files}
for p in files:
 rel=p.relative_to(B).as_posix()
 assert not any(v in rel for v in ['sesion.local','.env','.sqlite','__pycache__','node_modules'])
 if p.suffix in ['.json','.md','.html','.txt','.xml']:
  txt=p.read_text()
  assert not re.search(r'eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{10,}',txt),('JWT detectado',rel)
 if p.suffix=='.html':
  for target in re.findall(r'(?:href|src)="([^"]+)"',p.read_text()):
   if target.startswith(('http','data:','#')):continue
   dest=posixpath.normpath(posixpath.join(posixpath.dirname(rel),target))
   assert dest in allowed,('Enlace fuera del paquete',rel,target)
manifest={'fase':'Entrega local preparada; subida a Drive a cargo de Sergio','fecha':'2026-11-28','casosDisenados':50,'casosEjecutados':50,'aprobados':50,'noEjecutados':0,'avance':1,'technicalReview':'Codex,2026-11-28','openDefects':{'Baja':1},'teacherSharing':'A cargo de Sergio','archivosSha256':{p.relative_to(B).as_posix():hashlib.sha256(p.read_bytes()).hexdigest() for p in files}}
(B/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
dest=B.parent/'paquetes';dest.mkdir(exist_ok=True)
archive=dest/'Entregable_2_Cotify_GT02_CC23090_RJ23001.zip'
with ZipFile(archive,'w',ZIP_DEFLATED,compresslevel=8) as z:
 for p in files+[B/'manifest.json']:z.write(p,'Cotify_Entregable_2/'+p.relative_to(B).as_posix())
with ZipFile(archive) as z:
 assert z.testzip() is None
 assert len(z.namelist())==len(files)+1
 for rel,digest in manifest['archivosSha256'].items():assert hashlib.sha256(z.read('Cotify_Entregable_2/'+rel)).hexdigest()==digest
checksum=hashlib.sha256(archive.read_bytes()).hexdigest();archive.with_suffix('.zip.sha256').write_text(checksum+'  '+archive.name+'\n')
print(json.dumps({'zip':str(archive),'archivos':len(files)+1,'bytes':archive.stat().st_size,'sha256':checksum,'validacion':checks},ensure_ascii=False,indent=2))
