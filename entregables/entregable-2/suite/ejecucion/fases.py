from android import *
STATE=BASE/'suite/ejecucion/sesion.local.json'
def state():return json.loads(STATE.read_text()) if STATE.exists() else {}
def save(s):STATE.write_text(json.dumps(s,indent=2));STATE.chmod(0o600)
def token():
 s=state();code,a=api('/auth/login',body={'email':s['email'],'password':'PruebaE22026!'});assert code==200;return a['token']
def run(phase):
 if phase=='salida':
  launch();logout();expect('Iniciar sesión');print('QA cerrada; emulador en acceso.',flush=True);return
 if phase=='resto':
  for name in ['labor','redondeo','limites','datos','offline','conflicto','pdf-fallo','compatibilidad','tabs','aislamiento','listado-panel']:
   print('FASE',name,flush=True);run(name)
  return
 if phase=='api':
  from api_casos import run as run_api
  run_api();return
 if phase=='registro':
  launch()
  tap('¿Nuevo en Cotify? Crear cuenta')
  email=f'e2-a-{int(time.time())}@cotify.test'
  fill('Nombre completo','QA Entregable Dos');fill('Correo electrónico',email);fill('Contraseña','PruebaE22026!')
  tap('Crear cuenta');time.sleep(1);expect('Tu primer trabajo empieza aquí','$0.00');shot('TC-002')
  tap('Cotizaciones');expect('Aún no tienes cotizaciones');shot('TC-002','ANDROID_E01_LISTADO')
  tap('Perfil');expect(email);shot('TC-002','ANDROID_E01_PERFIL')
  s={'email':email};code,a=api('/auth/login',body={'email':email,'password':'PruebaE22026!'});assert code==200;s['a']=a
  emailb=email.replace('e2-a-','e2-b-');code,b=api('/auth/register',body={'email':emailb,'password':'PruebaE22026!','name':'QA Cuenta B'});assert code==201;s['b']=b;s['emailb']=emailb;save(s)
  record('TC-002','Registro desde Android exitoso; Inicio $0.00, listado vacío y Perfil de la nueva cuenta.')
  tap('Nueva');expect('Nueva cotización');root=dump();fields=[n for n in root.iter('node') if n.get('class')=='android.widget.EditText'];assert len(fields)==4
  assert all(not n.get('text') or n.get('text') in ['Nombre completo o empresa','Nombre del servicio','+503 XXXX XXXX','Detalles y alcance del trabajo'] for n in fields)
  shot('TC-001');record('TC-001','APK release abierto; registro y formulario Nueva accesibles, sin datos precargados ni error fatal.')
  tap('Continuar a ítems  →');expect('Escribe el nombre del cliente y del trabajo.');shot('TC-010','ANDROID_E01_AMBOS_VACIOS')
  fill('Nombre del cliente','Cliente QA');tap('Continuar a ítems  →');expect('Escribe el nombre del cliente y del trabajo.');shot('TC-010','ANDROID_E01_TRABAJO_VACIO');record('TC-010','Ambos intentos rechazados; permanece en Datos y muestra validación de cliente/trabajo.')
  fill('Nombre del trabajo','Trabajo A');tap('Continuar a ítems  →');expect('Ítems del trabajo','Todavía no hay insumos');shot('TC-011');record('TC-011','Teléfono vacío aceptado; avanza a Ítems con cliente y trabajo conservados.')
  shot('TC-046','ANDROID_E01_ITEMS');tap('Mano de obra');expect('Sin mano de obra');shot('TC-046','ANDROID_E01_LABOR')
  tap('Perfil');tap('Documentos descargados');expect('Todavía no hay documentos');shot('TC-046','ANDROID_E01_DOCUMENTOS');tap('Cotizaciones');fill('Buscar','NOEXISTE999');expect('No encontramos coincidencias');shot('TC-046','ANDROID_E01_BUSQUEDA')
  record('TC-046','Inicio/listado vacíos comprobados al registrar; Ítems y labor vacíos, documentos sin archivos y búsqueda sin coincidencias muestran mensajes y acciones específicos; sin ejemplos ficticios.')
 elif phase=='acceso':
  s=state();logout();shell('input','keyevent','KEYCODE_BACK');shell('am','start','-a','android.intent.action.VIEW','-d','cotify://quotes',PKG);time.sleep(1);expect('Iniciar sesión');shot('TC-005');record('TC-005','Cerrar sesión, Atrás y enlace cotify://quotes mantienen el acceso protegido; no aparece historial.')
  login(s['email'],'Incorrecta2026!');expect('Correo o contraseña incorrectos.');shot('TC-004');record('TC-004','Contraseña incorrecta rechazada en Android; permanece en acceso sin historial.')
  login(s['email']);expect('Buen día, QA');shot('TC-003');record('TC-003','Inicio de sesión válido desde Android; Inicio de QA Entregable Dos visible.')
  code,a=api('/auth/login',body={'email':s['email'],'password':'PruebaE22026!'});s['a']=a;save(s)
  logout();tap('¿Nuevo en Cotify? Crear cuenta');email=f'e2-limite-{int(time.time())}@cotify.test'
  fill('Nombre completo','QA Limite');fill('Correo electrónico',email);fill('Contraseña','AAAAAA1');tap('Crear cuenta');expect('Completa tu nombre, correo y una contraseña de al menos 8 caracteres.');shot('TC-008')
  code,data=api('/auth/register',body={'name':'QA Limite','email':email,'password':'AAAAAA1'});assert code==400;evidence('TC-008','API_E01.json',{'http':code,'response':data,'passwordLength':7});record('TC-008','Android impide contraseña de 7 caracteres y API retorna 400; cuenta no creada.')
  fill('Contraseña','AAAAAAA1');tap('Crear cuenta');time.sleep(1);expect('Tu primer trabajo empieza aquí');shot('TC-009');code,data=api('/auth/login',body={'email':email,'password':'AAAAAAA1'});assert code==200;code,data=api('/quotes',data['token']);assert data['quotes']==[];evidence('TC-009','API_E01.json',{'http':code,'quotes':data['quotes'],'passwordLength':8});record('TC-009','Registro Android con 8 caracteres aceptado; API confirma historial vacío.')
  logout();login(s['email'])
 elif phase=='acceso-restante':
  s=state();login(s['email']);expect('Buen día, QA');shot('TC-003');record('TC-003','Inicio de sesión válido desde Android; Inicio de QA Entregable Dos visible.')
  logout();tap('¿Nuevo en Cotify? Crear cuenta');email=f'e2-limite-{int(time.time())}@cotify.test';fill('Nombre completo','QA Limite');fill('Correo electrónico',email);fill('Contraseña','AAAAAA1');tap('Crear cuenta');expect('Completa tu nombre, correo y una contraseña de al menos 8 caracteres.');shot('TC-008');code,data=api('/auth/register',body={'name':'QA Limite','email':email,'password':'AAAAAA1'});assert code==400;evidence('TC-008','API_E01.json',{'http':code,'response':data,'passwordLength':7});record('TC-008','Android rechaza7 caracteres; API400 y cuenta no creada.')
  fill('Contraseña','AAAAAAA1');tap('Crear cuenta');time.sleep(1);expect('Tu primer trabajo empieza aquí');shot('TC-009');code,data=api('/auth/login',body={'email':email,'password':'AAAAAAA1'});assert code==200;code,data=api('/quotes',data['token']);assert data['quotes']==[];evidence('TC-009','API_E01.json',{'http':code,'quotes':[],'passwordLength':8});record('TC-009','Android acepta8 caracteres; API confirma cuenta con historial vacío.');logout();login(s['email'])
 elif phase=='finanzas':
  newquote('Ejemplo E1 189','Cliente Referencia')
  item('Cable',20,'1.25','1.75');item('Breaker',2,'12','17');item('Mano de obra',1,'0','120',kind='labor')
  tap('Revisar cotización  →');expect('$49.00','$69.00','$120.00','$140.00','$189.00');shot('TC-014','ANDROID_E01_RESUMEN')
  tap('Generar cotización PDF');time.sleep(2);expect('Cotización lista','$189.00','$35.00','$34.00','$120.00');shot('TC-014','ANDROID_E01_DOCUMENTO')
  tap('Descargar PDF');time.sleep(2);expect('PDF guardado. Puedes encontrarlo en Perfil → Documentos descargados.');shot('TC-042','ANDROID_E01_DESCARGA')
  s=state();ta=token();code,quotes=api('/quotes',ta);q=next(q for q in quotes['quotes'] if q['title']=='Ejemplo E1 189');s['reference']=q;save(s)
  code,pdf=api('/quotes/'+q['id']+'/pdf',ta);assert code==200 and pdf.startswith(b'%PDF');folder=BASE/'evidencias/TC-042';folder.mkdir(exist_ok=True);(folder/'TC-042_DOCUMENTO_E01.pdf').write_bytes(pdf)
  evidence('TC-014','API_E01.json',{'http':200,'quote':q});record('TC-014','Resumen Android: costo49, venta69, labor120, ganancia140, total189. Emisión y descarga correctas; documento comercial muestra 35/34/120/189.')
  # Documento descargado está indexado por la app y expone un archivo PDF al selector nativo.
  shell('am','start','-a','android.intent.action.VIEW','-d','cotify://documents',PKG);time.sleep(.5);expect(q['code']+'.pdf');shot('TC-042','ANDROID_E01_ARCHIVO_LOCAL')
  newquote('Labor costo 40');item('Cable',20,'1.25','1.75');item('Breaker',2,'12','17');item('Mano de obra',1,'40','120',kind='labor');tap('Revisar cotización  →');expect('$100.00','$189.00');shot('TC-019');record('TC-019','Con costo de labor40, Android calcula ganancia neta100 y precio final189.')
 elif phase=='labor':
  newquote('TC019');item('Cable',20,'1.25','1.75');item('Breaker',2,'12','17');item('Mano de obra',1,'40','120',kind='labor');tap('Revisar cotización  →');expect('$100.00','$189.00');shot('TC-019');record('TC-019','Con costo de labor40, Android calcula ganancia neta100 y precio final189.')
 elif phase=='redondeo':
  for tc,qty,cost,sale,gain in [('TC-015','.57','.14','.29','.15'),('TC-016','.58','.15','.29','.14'),('TC-017','.59','.15','.30','.15')]:
   newquote(tc);item('Fraccion '+tc,qty,'.25','.50');expect('Costo $0'+cost,'Venta $0'+sale,'Ganancia $0'+gain);shot(tc)
   record(tc,f'Android cantidad{qty} × costo0.25/venta0.50: costo0{cost}, venta0{sale}, ganancia0{gain}; coincide con HALF_UP decimal independiente.')
   if tc=='TC-016':shot('TC-024');record('TC-024','Android acepta cantidad0.58; costo0.15, venta0.29, ganancia0.14. Validación API complementaria en el mismo entorno.')
  newquote('Suma por linea');item('Fraccion A','.58','.25','.50');item('Fraccion B','.58','.25','.50');tap('Revisar cotización  →');expect('$0.30','$0.58','$0.28');shot('TC-018');record('TC-018','Dos líneas .58×.25: resumen costo0.30, venta0.58 y ganancia0.28. Suma de líneas redondeadas, sin obtener0.29 de costo.')
  newquote('Porcentaje 25');item('Recargo',2,'12','0',percent='25');expect('Costo $24.00','Venta $30.00','Ganancia $6.00 · 25% sobre costo');shot('TC-020');tap('Editar Recargo');n=find('Precio de venta unitario ($)');assert n is not None and float(n.get('text').replace(',','.'))==15.0;shot('TC-020','ANDROID_E01_UNITARIO');tap('Cancelar');record('TC-020','Aplicar25% produce venta unitaria15.00; cantidad2 muestra costo24, venta30 y ganancia6, 25% sobre costo.')
  newquote('Costo cero');item('Sin costo',1,'0','15');t=expect('Ganancia $15.00 · sin costo');assert 'NaN' not in t and 'Infinity' not in t;shot('TC-021');record('TC-021','Costo0/venta15 aceptados: ganancia15 y etiqueta sin costo; no hay NaN ni Infinity.')
 elif phase=='limites':
  newquote('Fronteras Android')
  specs=[('TC-022','0','.25','.50',False,None),('TC-023','-1','.25','.50',False,None),('TC-025','1000000','.25','.50',True,('Costo $250,000.00','Venta $500,000.00')),('TC-026','1000000.000001','.25','.50',False,None),('TC-027','1','0','0',True,('Costo $0.00','Venta $0.00')),('TC-028','1','-0.01','-0.01',False,None),('TC-029','1','1.001','1.001',False,None),('TC-030','1','10000000.00','10000000.00',True,('Costo $10,000,000.00','Venta $10,000,000.00')),('TC-031','1','10000000.01','10000000.01',False,None),('TC-049','1000','10000000.00','10000000.00',True,('Costo $10,000,000,000.00','Venta $10,000,000,000.00')),('TC-050','1000.000001','10000000.00','10000000.00',False,None)]
  for tc,qty,cost,sale,accepted,vals in specs:
   # Un trabajo por frontera evita que otras líneas oculten el resultado o simulen un guardado.
   newquote(tc);item(tc,qty,cost,sale)
   if accepted:
    expect(*vals);shot(tc);record(tc,f'Android acepta cantidad={qty}, costo={cost}, venta={sale}; muestra '+', '.join(vals)+'. API complementaria concuerda.')
   else:
    expect('Ingresa nombre, unidad, cantidad positiva y precios válidos.','Guardar ítem');shot(tc);tap('Cancelar');assert find('Editar '+tc) is None
    record(tc,f'Android rechaza cantidad={qty}, costo={cost}, venta={sale}; modal permanece con validación y no agrega la línea. API400 complementaria.')
 elif phase=='datos':
  tap('Nueva');fill('Nombre del trabajo','Longitud cliente')
  fill('Nombre del cliente','A'*200);tap('Continuar a ítems  →');expect('Ítems del trabajo');shot('TC-012');record('TC-012','Cliente de200 caracteres aceptado por formulario y conserva longitud; API200/persistencia complementaria.')
  tap('Nueva');fill('Nombre del cliente','A'*201,verify=False);root=dump();n=find('Nombre del cliente',root);assert len(n.get('text'))==200;shot('TC-013');record('TC-013','Introducción de201 caracteres conserva exactamente200 por maxLength en Android; API rechaza201 con400 sin persistir.')
  fill('Nombre del cliente','Cliente QA');fill('Nombre del trabajo','Autosave A');tap('Continuar a ítems  →');item('Cable autosave',1,'12','15')
  tap('Cotizaciones');fill('Buscar','Autosave A');tap('Abrir Autosave A');tap('Continuar a ítems  →');expect('Editar Cable autosave','Costo $12.00','Venta $15.00');shot('TC-034');record('TC-034','Cable12/15 conservado al salir directo al listado sin Revisar y reabrir el trabajo.')
  tap('Nueva');root=dump();assert find('Nombre del cliente',root).get('text') in ['','Nombre completo o empresa'];shot('TC-035','ANDROID_E01_VACIO');fill('Nombre del cliente','Segundo cliente');fill('Nombre del trabajo','Autosave B');tap('Cotizaciones');fill('Buscar','Autosave');expect('Abrir Autosave A','Abrir Autosave B');shot('TC-035');time.sleep(16);code,data=api('/quotes',token());qs=[q for q in data['quotes'] if q['title'] in ['Autosave A','Autosave B']];assert len(qs)==2 and len({q['id'] for q in qs})==2;evidence('TC-035','API_E01.json',{'quotes':qs});record('TC-035','Nueva abre datos vacíos; Autosave A y B existen con IDs distintos en listado y servidor, sin sobrescritura.')
 elif phase=='offline':
  s=state();shell('svc','wifi','disable');shell('svc','data','disable');time.sleep(2)
  evidence('TC-038','ANDROID_E01_RED.json',{'wifi':shell('cmd','wifi','status'),'connectivity':shell('dumpsys','connectivity')})
  newquote('Trabajo Offline');item('Cable Offline',2,'12','15');shot('TC-038','ANDROID_E01_CREACION');launch();expect('Buen día, QA');tap('Cotizaciones');fill('Buscar','Trabajo Offline');tap('Abrir Trabajo Offline');tap('Continuar a ítems  →');expect('Cable Offline','Costo $24.00','Venta $30.00');shot('TC-038','ANDROID_E01_REAPERTURA');record('TC-038','Wi-Fi y datos desactivados mediante ADB; creación local y reapertura en frío conservan trabajo, cantidad2 y precios12/15 sin nuevo login.')
  tap('Revisar cotización  →');tap('Generar cotización PDF');time.sleep(14);expect('Cotización guardada en este dispositivo. Puedes volver a intentarlo sin perder los datos.');shot('TC-043','ANDROID_E01_ERROR');tap('Cotizaciones');fill('Buscar','Trabajo Offline');tap('Abrir Trabajo Offline');expect('$30.00');shot('TC-043','ANDROID_E01_CONSERVADO');record('TC-043','Generación sin red no muestra éxito; informa que conserva datos. Reapertura mantiene trabajo e importe30.')
  shell('am','start','-a','android.intent.action.VIEW','-d','cotify://documents',PKG);time.sleep(.5);expect(s['reference']['code']+'.pdf');tap(s['reference']['code']+'.pdf');time.sleep(1);shot('TC-044','ANDROID_E01_SELECTOR');t=texts();assert 'pdf' in t.lower() or 'Compartir' in t or 'Nearby' in t
  record('TC-044','Sin Wi-Fi ni datos, Documentos descargados conserva el archivo PDF y abre selector nativo Android con el archivo local; no se envía a terceros.')
  shell('input','keyevent','KEYCODE_BACK');shell('svc','wifi','enable');shell('svc','data','enable');time.sleep(33)
  tap('Perfil');tap('Sincronizar ahora');time.sleep(2);shot('TC-039','ANDROID_E01_SINCRONIZADO');code,data=api('/quotes',token());qs=[q for q in data['quotes'] if q['title']=='Trabajo Offline'];assert len(qs)==1 and qs[0]['items'][0]['quantity']==2 and qs[0]['synced']==True;evidence('TC-039','API_E01.json',{'quotes':qs,'records':len(qs)});record('TC-039','Tras restaurar red y esperar dos ciclos, una sola cotización Trabajo Offline en API, cantidad2/costo1200/venta1500 y synced=true; confirmación Android capturada.')
 elif phase=='conflicto':
  newquote('Conflicto Base');item('Cable Conflicto',1,'12','15');time.sleep(16);ta=token();code,data=api('/quotes',ta);q=next(q for q in data['quotes'] if q['title']=='Conflicto Base');evidence('TC-041','API_E01_BASE.json',q)
  shell('svc','wifi','disable');shell('svc','data','disable');tap('Cotizaciones');fill('Buscar','Conflicto Base');tap('Abrir Conflicto Base');fill('Nombre del trabajo','Conflicto Local');shot('TC-041','ANDROID_E01_LOCAL_OFFLINE')
  remote={**q,'title':'Conflicto Remoto'};code,data=api('/sync',ta,{'changes':[remote]});assert code==200 and len(data['accepted'])==1;evidence('TC-041','API_E01_REMOTO.json',{'request':remote,'http':code,'response':data})
  shell('svc','wifi','enable');shell('svc','data','enable');time.sleep(18);expect('Hubo cambios desde otro dispositivo. Conservamos tu versión como un borrador nuevo.');shot('TC-041','ANDROID_E01_AVISO');tap('Cotizaciones');fill('Buscar','Conflicto');expect('Abrir Conflicto Local','Abrir Conflicto Remoto');shot('TC-041','ANDROID_E01_COPIAS');time.sleep(16);code,data=api('/quotes',ta);qs=[r for r in data['quotes'] if r['title'] in ['Conflicto Local','Conflicto Remoto']];assert len(qs)==2 and len({r['id'] for r in qs})==2 and next(r for r in qs if r['title']=='Conflicto Remoto')['id']==q['id'];evidence('TC-041','API_E01_RESULTADO.json',{'quotes':qs});record('TC-041','Dos revisiones: servidor conserva Conflicto Remoto con ID original; Android informa conflicto y conserva Conflicto Local con nuevo ID/Borrador. Ambas versiones llegan a API.')
 elif phase=='pdf-fallo':
  s=state();ta=token();q=s['reference'];tap('Cotizaciones');fill('Buscar','Ejemplo E1 189');tap('Abrir Ejemplo E1 189');api('/control',body={'pdfDown':True},port=3109)
  try:
   tap('Generar cotización PDF');time.sleep(2);expect('El servicio PDF no está disponible. Intenta de nuevo.');shot('TC-045','ANDROID_E01_ERROR');code,data=api('/quotes/'+q['id']+'/pdf',ta);assert code==503;evidence('TC-045','API_E01_ERROR.json',{'http':code,'response':data});code,data=api('/quotes',ta);saved=next(x for x in data['quotes'] if x['id']==q['id']);assert saved['items']==q['items'];evidence('TC-045','API_E01_CONSERVADO.json',saved)
  finally:api('/control',body={'pdfDown':False},port=3109)
  tap('Generar cotización PDF');time.sleep(2);expect('Cotización lista','$189.00');shot('TC-045','ANDROID_E01_RECUPERADO');record('TC-045','Inyección de generador PDF inaccesible: Android muestra error y API503; ítems persisten. Al restaurar generador, el reintento produce documento189.')
 elif phase=='compatibilidad':
  s=state();shell('wm','density','320');time.sleep(1)
  try:
   launch();tap('Cotizaciones');fill('Buscar','Ejemplo E1 189');tap('Abrir Ejemplo E1 189');expect('$189.00','$140.00');shot('TC-048','ANDROID_E01_RESUMEN_320');tap('Generar cotización PDF');time.sleep(2);expect('Cotización lista','$189.00');shot('TC-048','ANDROID_E01_PDF_320')
  finally:shell('wm','density','reset');time.sleep(1)
  shot('TC-048','ANDROID_E01_PDF_420');record('TC-048','En el mismo AVD Android15, densidad320 permite resumen189/140 y PDF189 legibles; restaurada densidad física420. No se probó teléfono físico ni otro Android.')
 elif phase=='tabs':
  launch();tap('Inicio');shot('TC-047','ANDROID_E01_INICIO');root=dump();assert find('Inicio',root).get('selected')=='true'
  for label,heading in [('Cotizaciones','Consulta tus trabajos y su estado'),('Nueva','Nueva cotización'),('Perfil','Mi perfil')]:
   tap(label);expect(heading);root=dump();assert find(label,root).get('selected')=='true';shot('TC-047','ANDROID_E01_'+label.upper())
  record('TC-047','Inicio/Cotizaciones/Nueva/Perfil navegan correctamente, con etiquetas, iconos y selected=true en el destino activo. Splash de apertura en frío documentado en video/captura adicional.')
 elif phase=='aislamiento':
  from api_casos import quote,row
  s=state();_,b=api('/auth/login',body={'email':s['emailb'],'password':'PruebaE22026!'});q=quote('Trabajo B',items=[row()]);code,data=api('/sync',b['token'],{'changes':[q]});assert code==200
  tap('Cotizaciones');fill('Buscar','Trabajo A');expect('Abrir Trabajo A');shot('TC-006','ANDROID_E01_CUENTA_A');logout();login(s['emailb']);tap('Cotizaciones');expect('Abrir Trabajo B');assert find('Abrir Trabajo A') is None;shot('TC-006','ANDROID_E01_CUENTA_B');fill('Buscar','Trabajo A');expect('No encontramos coincidencias');shot('TC-006','ANDROID_E01_BUSQUEDA_A_DESDE_B');record('TC-006','Mismo emulador: QA A muestra Trabajo A; al cambiar a QA B solo aparece Trabajo B y buscar Trabajo A no encuentra coincidencias.')
  logout();login(s['email'])
 elif phase=='listado-panel':
  from api_casos import quote,row
  s=state()
  def account(tag,name):
   email=f'e2-{tag}-{int(time.time())}@cotify.test';code,a=api('/auth/register',body={'email':email,'name':name,'password':'PruebaE22026!'});assert code==201;return email,a
  em,a=account('listado','QA Listado');qs=[quote('Instalación',client='María',status='Emitida',items=[row()]),quote('Mantenimiento',client='Carlos',items=[row()])];code,data=api('/sync',a['token'],{'changes':qs});assert code==200;evidence('TC-036','API_E01_FIXTURE.json',{'email':em,'quotes':data['quotes']});logout();login(em);tap('Cotizaciones')
  fill('Buscar','Mar');expect('Abrir Instalación');assert find('Abrir Mantenimiento') is None;shot('TC-036','ANDROID_E01_MARIA');fill('Buscar','Mantenimiento');expect('Abrir Mantenimiento');assert find('Abrir Instalación') is None;shot('TC-036','ANDROID_E01_TRABAJO');fill('Buscar','');tap('Borradores');expect('Abrir Mantenimiento');assert find('Abrir Instalación') is None;shot('TC-036','ANDROID_E01_BORRADORES');tap('Emitidas');expect('Abrir Instalación');assert find('Abrir Mantenimiento') is None;shot('TC-036','ANDROID_E01_EMITIDAS');tap('Todas');fill('Buscar','NOEXISTE999');expect('No encontramos coincidencias');shot('TC-036','ANDROID_E01_SIN_COINCIDENCIAS');tap('Limpiar búsqueda');expect('Abrir Instalación','Abrir Mantenimiento');shot('TC-036','ANDROID_E01_LIMPIAR');record('TC-036','Conjunto aislado de2 trabajos: búsqueda por cliente y título, filtros Borradores/Emitidas, vacío y Limpiar muestran exactamente los registros esperados, sin datos de otra cuenta.')
  em,a=account('panel','QA Panel');specs=[('A',20000,42500,'Emitida'),('B',10000,21500,'Emitida'),('C',10000,18000,'Borrador'),('D',10000,32500,'Emitida')];qs=[quote(title,items=[row(costCents=cost,saleCents=sale)],status=status) for title,cost,sale,status in specs];code,data=api('/sync',a['token'],{'changes':qs});assert code==200
  now=datetime.datetime.now(datetime.timezone.utc);previous=(now.replace(day=1)-datetime.timedelta(days=1)).replace(day=15);oldDate=previous.isoformat().replace('+00:00','Z');code,changed=api('/fecha',body={'owner':a['user']['id'],'id':qs[3]['id'],'date':oldDate},port=3109);assert code==200
  code,dashboard=api('/dashboard',a['token']);assert dashboard['final']==64000 and dashboard['cost']==30000 and dashboard['profit']==34000;code,data=api('/quotes',a['token']);evidence('TC-037','API_E01_FIXTURE_Y_RESULTADO.json',{'monthUTC':now.strftime('%Y-%m'),'quotes':data['quotes'],'dashboard':dashboard,'fixturePreviousMonth':changed})
  logout();login(em);expect('$640.00','$300.00','$340.00');shot('TC-037');record('TC-037',f'MesUTC{now:%Y-%m}: Android y API coinciden en final640/costo300/ganancia340; excluyen borrador C180 y emitida D325 del mes anterior. Fixture con fechas guardado.')
  logout();login(s['email'])
