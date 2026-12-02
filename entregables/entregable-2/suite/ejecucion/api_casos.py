"""Pruebas HTTP complementarias del backend que consume el emulador."""
from android import *
import uuid,copy
def quote(title='QA API',**patch):
 q=dict(id=str(uuid.uuid4()),code='',client='Cliente API QA',title=title,phone='',description='',status='Borrador',items=[],updatedAt=datetime.datetime.now(datetime.timezone.utc).isoformat().replace('+00:00','Z'),revision=0)
 q.update(patch);return q
def row(**patch):
 i=dict(id=str(uuid.uuid4()),name='Insumo QA',kind='material',quantity=1,unit='ud',costCents=25,saleCents=50);i.update(patch);return i
def run():
 p=BASE/'suite/ejecucion/sesion.local.json';s=json.loads(p.read_text());_,a=api('/auth/login',body={'email':s['email'],'password':'PruebaE22026!'});_,b=api('/auth/login',body={'email':s['emailb'],'password':'PruebaE22026!'});ta=a['token'];tb=b['token']
 def sync(tc,q,expected=200):
  status,data=api('/sync',ta,{'changes':[q]});evidence(tc,'API_E01.json',{'method':'POST','path':'/sync','request':{'changes':[q]},'http':status,'response':data});assert status==expected,(tc,status,data)
  return data
 q=quote('PDF privado',status='Emitida',items=[row()]);saved=sync('TC-007',q)['accepted'][0]
 code,data=api('/quotes/'+q['id']+'/pdf',tb);assert code==404 and isinstance(data,dict);evidence('TC-007','API_E01_AISLAMIENTO.json',{'requestAs':'QA B','path':'/quotes/'+q['id']+'/pdf','http':code,'response':data});record('TC-007','QA B solicita PDF de QA A: HTTP 404 con error Cotización no encontrada; no se entrega PDF ni datos privados.')
 for tc,count,expected in [('TC-032',200,200),('TC-033',201,400)]:
  q=quote(tc,items=[row(costCents=0,saleCents=1) for _ in range(count)]);data=sync(tc,q,expected);code,remote=api('/quotes',ta);matches=[r for r in remote['quotes'] if r['id']==q['id']]
  if count==200:assert len(matches)==1 and len(matches[0]['items'])==200 and len({i['id'] for i in matches[0]['items']})==200
  else:assert matches==[]
  evidence(tc,'API_E01_PERSISTENCIA.json',{'id':q['id'],'records':len(matches),'itemCount':len(matches[0]['items']) if matches else 0})
  record(tc,f'{count} ítems: HTTP {expected}; '+('200 IDs únicos conservados en consulta posterior.' if count==200 else 'no existe registro parcial en consulta posterior.'))
 q=quote('Reintento respuesta perdida',items=[row()]);first=sync('TC-040',q);second=sync('TC-040',q);code,remote=api('/quotes',ta);matches=[r for r in remote['quotes'] if r['id']==q['id']]
 assert len(matches)==1 and first['accepted'][0]['revision']==second['accepted'][0]['revision']==1
 evidence('TC-040','API_E01_REINTENTO.json',{'method':'POST /sync','simulation':'Se descarta la primera respuesta recibida antes de confirmar al cliente; se reenvía exactamente el mismo cuerpo e ID. No representa una pérdida TCP real.','request':q,'firstResponse':first,'retryResponse':second,'matchingRecords':len(matches)})
 record('TC-040','Respuesta inicial descartada por el cliente de prueba; reenvío idéntico mantiene un solo ID y revisión 1. Simulación en cliente, sin afirmar corte TCP.')
 # Completar el diseño de la simulación para que otra persona repita lo ejecutado.
 cases=json.loads((BASE/'suite/casos.json').read_text());c=next(x for x in cases if x['id']=='TC-040');c['steps']='1. Enviar cambio con ID único.\n2. Descartar la respuesta en el cliente sin confirmar la operación.\n3. Reenviar exactamente el mismo cuerpo e ID.\n4. Consultar historial y revisión.';(BASE/'suite/casos.json').write_text(json.dumps(cases,ensure_ascii=False,indent=2)+'\n')
 # Comprobaciones API que se cotejan también desde Android; no aprobar aún estos TC.
 specs=[('TC-012',{},200,200),('TC-013',{},201,400),('TC-022',{'quantity':0},None,400),('TC-023',{'quantity':-1},None,400),('TC-024',{'quantity':.58},None,200),('TC-025',{'quantity':1e6},None,200),('TC-026',{'quantity':1000000.000001},None,400),('TC-027',{'costCents':0,'saleCents':0},None,200),('TC-028',{'costCents':-1,'saleCents':-1},None,400),('TC-029',{'costCents':100.1,'saleCents':100.1},None,400),('TC-030',{'costCents':1000000000,'saleCents':1000000000},None,200),('TC-031',{'costCents':1000000001,'saleCents':1000000001},None,400),('TC-049',{'quantity':1000,'costCents':1000000000,'saleCents':1000000000},None,200),('TC-050',{'quantity':1000.000001,'costCents':1000000000,'saleCents':1000000000},None,400)]
 for tc,patch,length,expected in specs:
  q=quote(tc,items=[row(**patch)])
  if length:q['client']='A'*length
  sync(tc,q,expected);code,remote=api('/quotes',ta);matches=[r for r in remote['quotes'] if r['id']==q['id']]
  assert (len(matches)==1)==(expected==200);evidence(tc,'API_E01_PERSISTENCIA.json',{'records':len(matches),'quote':matches[0] if matches else None})
 print('API complementaria terminada',flush=True)
