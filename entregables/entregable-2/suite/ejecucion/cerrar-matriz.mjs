import fs from 'node:fs/promises';
import path from 'node:path';
import {FileBlob,SpreadsheetFile} from '@oai/artifact-tool';
const root=process.argv[2],base=path.join(root,'entregables/entregable-2'),file=path.join(base,'matriz/outputs/cotify-e2/Matriz_Cotify_SV.xlsx');
const wb=await SpreadsheetFile.importXlsx(await FileBlob.load(file));
const cases=JSON.parse(await fs.readFile(path.join(base,'suite/casos.json'),'utf8'));
const defects=JSON.parse(await fs.readFile(path.join(base,'suite/defectos.json'),'utf8'));
const m=wb.worksheets.getItem('Matriz'),r=wb.worksheets.getItem('Resumen');
const blue='#163356';function header(range){range.format={fill:blue,font:{name:'Arial',size:10,bold:true,color:'#FFFFFF'},wrapText:true,horizontalAlignment:'center',verticalAlignment:'center',rowHeight:32};}
m.getRange('A4').values=[['Ejecución:27/11/2026. Revisión técnica:28/11/2026. 50 aprobados; DEF-001 visual Baja/P3 abierto. Subida a Drive a cargo de Sergio.']];
for(let i=0;i<cases.length;i++){let c=cases[i],n=i+6;m.getRange(`G${n}`).values=[[c.obtained]];m.getRange(`K${n}`).values=[[c.defect||null]];m.getRange(`T${n}`).values=[[c.reviewer]];m.getRange(`V${n}`).values=[[`evidencias/${c.id}/index.html`]];}
m.getRange('T6:T55').format.wrapText=true;m.getRange('H5:H55').format.columnWidth=26;
if(!m.tables.items.length){let t=m.tables.add('A5:V55',true,'CasosE2');t.style='TableStyleLight9';t.showFilterButton=true;}
header(m.getRange('A5:V5'));m.freezePanes.freezeRows(5);m.freezePanes.freezeColumns(1);
for(let i=0;i<cases.length;i++){const c=cases[i];const lines=Math.max(...[c.description,c.preconditions,c.steps,c.expected,c.obtained,c.reviewer].map((v,j)=>v.split('\n').reduce((n,t)=>n+Math.ceil(t.length/[43,52,65,65,50,23][j]),0)));m.getRange(`A${i+6}:V${i+6}`).format.rowHeight=Math.max(90,lines*13+12);}
r.getRange('B9').values=[['50 casos aprobados; revisión técnica completa. DEF-001 Baja/P3 abierto. Paquete local listo; subir a Drive.']];r.getRange('A4:B9').format.rowHeight=34;r.getRange('A4:B9').format.verticalAlignment='top';r.getRange('B8').setNumberFormat('yyyy-mm-dd');
r.getRange('B13:B21').formulas=[['=COUNTA(Matriz!A6:A55)'],['=COUNTIF(Matriz!F6:F55,"Aprobado")'],['=COUNTIF(Matriz!F6:F55,"Fallido")'],['=COUNTIF(Matriz!F6:F55,"Bloqueado")'],['=COUNTIF(Matriz!F6:F55,"No ejecutado")'],['=SUM(B14:B15)'],['=IF(B13=0,"No aplica",B18/B13)'],['=IF(B18=0,"No aplica",B14/B18)'],['=COUNTA(Matriz!J6:J55)']];r.getRange('B19:B20').setNumberFormat('0.0%');
r.getRange('B24').values=[['Sergio subirá a Drive. Enlace y permiso de lectura para la docente: comprobar antes de enviar correo.']];r.getRange('A25').values=[['Revisión técnica']];r.getRange('B25').values=[['Codex revisó registros y evidencias el28/11. No se atribuye revisión humana a los integrantes.']];r.getRange('B24:B27').format.wrapText=true;r.getRange('A23:B27').format.rowHeight=42;
for(const [name,last] of [['Reglas','D'],['Oraculos','G'],['Trazabilidad','E'],['Fuentes','D']]){const sh=wb.worksheets.getItem(name);if(sh.getRange(`A4:${last}4`).values[0].some(v=>v!==null&&v!==''))sh.getRange(`A5:${last}5`).values=sh.getRange(`A4:${last}4`).values;sh.getRange(`A4:${last}4`).clear({applyTo:'contents'});header(sh.getRange(`A5:${last}5`));}
const d=wb.worksheets.getItem('Defectos');d.getRange('A4').values=[['1 defecto visual Baja/P3 abierto; 0 críticos/altos. Los casos numéricos asociados cumplen su criterio funcional.']];const x=defects[0];d.getRange('A6:N6').values=[[x.id,x.cases.join(', '),x.title,x.preconditions,x.steps,x.expected,x.obtained,x.severity,x.priority,x.status,x.environment+' / '+x.reportedAt,x.evidence.join('\n'),x.proposedFix+'\n'+x.retest,x.discoveredBy]];d.getRange('A6:N6').format.wrapText=true;d.getRange('A6:N6').format.verticalAlignment='top';d.getRange('A6:N6').format.rowHeight=190;d.freezePanes.freezeRows(5);
const f=wb.worksheets.getItem('Fuentes');f.getRange('D11').values=[['APK instalado y archivo local comparados por SHA-256; evidencia adicional de splash28/11.']];
wb.recalculate();let approved=r.getRange('B14').values[0][0];if(approved!==50)throw Error('Conteo50 no coincide: '+approved);
const saved=m.getRange('F6').values;m.getRange('F6').values=[['Fallido']];wb.recalculate();if(r.getRange('B14').values[0][0]!==49||r.getRange('B15').values[0][0]!==1)throw Error('Métricas no responden');m.getRange('F6').values=saved;wb.recalculate();
console.log((await wb.inspect({kind:'table',range:'Resumen!A12:B21',include:'values,formulas',tableMaxRows:10,tableMaxCols:2})).ndjson);
console.log((await wb.inspect({kind:'match',searchTerm:'#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A|#NUM!|#NULL!',options:{useRegex:true,maxResults:20}})).ndjson);
for(const [sheetName,range] of [['Resumen','A1:E21'],['Matriz','F5:K8'],['Reglas','A5:D12'],['Oraculos','A5:G12'],['Trazabilidad','A5:E10'],['Defectos','A5:G6'],['Fuentes','A5:D12']]){const b=await wb.render({sheetName,range,format:'png',scale:1});await fs.writeFile('/private/tmp/cotify-e2-final/final-'+sheetName+'.png',new Uint8Array(await b.arrayBuffer()));}
const out=await SpreadsheetFile.exportXlsx(wb);await out.save(file);console.log('Matriz final guardada');
