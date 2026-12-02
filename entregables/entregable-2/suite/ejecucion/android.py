"""Driver ADB/UIAutomator para el APK release, sin navegador ni inyección JS."""
import subprocess,xml.etree.ElementTree as ET,re,time,json,pathlib,datetime,urllib.request,urllib.error,sys
BASE=pathlib.Path(__file__).resolve().parents[2]
ADB='/Users/sergio/Library/Android/sdk/platform-tools/adb'
PKG='sv.cotify.app'
def adb(*args,binary=False):
 p=subprocess.run([ADB,'-s','emulator-5554',*map(str,args)],capture_output=True,check=True,timeout=30)
 return p.stdout if binary else p.stdout.decode().strip()
def shell(*args):return adb('shell',*args)
def dump():
 shell('uiautomator','dump','--compressed','/sdcard/e2-window.xml')
 return ET.fromstring(shell('cat','/sdcard/e2-window.xml'))
def visible(n):
 b=list(map(int,re.findall(r'\d+',n.get('bounds',''))))
 return len(b)==4 and b[2]>b[0] and b[3]>b[1]
def find(label,root=None):
 root=dump() if root is None else root
 nodes=[n for n in root.iter('node') if visible(n) and (n.get('content-desc')==label or n.get('text')==label)]
 nodes.sort(key=lambda n:n.get('clickable')!='true')
 return nodes[0] if nodes else None
def texts(root=None):
 root=dump() if root is None else root
 return '\n'.join(n.get('text') or n.get('content-desc') or '' for n in root.iter('node') if visible(n))
def tapnode(n):
 a,b,c,d=map(int,re.findall(r'\d+',n.get('bounds')))
 y=(b+d)//2
 if y>2244:y=2244  # no tocar dentro de la barra de navegación (inicia en y=2274)
 shell('input','tap',(a+c)//2,y);time.sleep(.3)
def swipe(up=True):shell('input','swipe',540,1750 if up else 650,540,650 if up else 1750,300);time.sleep(.2)
def tap(label,scroll=True):
 for i in range(6 if scroll else 1):
  n=find(label)
  if n is not None:tapnode(n);return
  if scroll:swipe()
 raise RuntimeError('No visible: '+label+'\n'+texts())
def fill(label,value,verify=True):
 print('Campo:',label,flush=True)
 for i in range(5):
  n=find(label)
  if n is not None and n.get('class')=='android.widget.EditText':break
  # Labels have a matching accessible EditText; scroll if not yet visible.
  root=dump();n=next((n for n in root.iter('node') if visible(n) and n.get('class')=='android.widget.EditText' and n.get('content-desc')==label),None)
  if n is not None:break
  swipe()
 if n is None:raise RuntimeError('Campo no visible '+label)
 tapnode(n)
 time.sleep(.5)
 if n.get('password')!='true':
  # Descartar el teclado suave (BACK en el modal descarta el IME sin cerrarlo).
  shell('input','keyevent','4');time.sleep(.4)
 if n.get('password')=='true':
  shell('input','keyevent','KEYCODE_MOVE_END')
  # Android does not reliably select all secure text with Ctrl+A.
  for _ in range(len(n.get('text',''))+2):shell('input','keyevent','KEYCODE_DEL');time.sleep(.03)
 else:
  shell('input','keycombination','KEYCODE_CTRL_LEFT','KEYCODE_A');shell('input','keyevent','KEYCODE_DEL')
 time.sleep(.2)
 # React Native controlled inputs can drop fast ADB key streams. Pace each key.
 for ch in str(value):
  shell('input','keyevent','62') if ch==' ' else shell('input','text',ch);time.sleep(.075)
 # Hardware keyboard enabled: no Back key, which could leave the current route.
 time.sleep(.25)
 root=dump();actual=next((n for n in root.iter('node') if n.get('class')=='android.widget.EditText' and n.get('content-desc')==label),None)
 if verify and actual is not None and actual.get('password')!='true' and str(value):
  assert actual.get('text')==str(value),f'Entrada ADB no coincide en {label}: {actual.get("text")!r}'
def expect(*values):
 t=texts()
 for value in values:assert value in t, f'Falta {value!r} en {t}'
 return t
def shot(case,label='ANDROID_E01'):
 folder=BASE/'evidencias'/case;folder.mkdir(parents=True,exist_ok=True)
 path=folder/f'{case}_{label}.png';path.write_bytes(adb('exec-out','screencap','-p',binary=True))
 # Password fields are masked by Android; no tokens are collected.
 root=dump()
 for n in root.iter('node'):
  if n.get('password')=='true':n.set('text','[OCULTO]')
 ET.ElementTree(root).write(path.with_suffix('.xml'),encoding='utf-8',xml_declaration=True)
 return str(path.relative_to(BASE))
def api(path,token=None,body=None,port=3001):
 h={'Content-Type':'application/json'}
 if token:h['Authorization']='Bearer '+token
 req=urllib.request.Request(f'http://127.0.0.1:{port}'+path,headers=h,data=json.dumps(body).encode() if body is not None else None)
 try:r=urllib.request.urlopen(req,timeout=25)
 except urllib.error.HTTPError as e:r=e
 raw=r.read();ct=r.headers.get('content-type','')
 return r.status,json.loads(raw) if 'json' in ct else raw
def record(case,obtained,evidence=None,status='Aprobado',extra=None):
 cases=json.loads((BASE/'suite/casos.json').read_text());c=next(c for c in cases if c['id']==case)
 c.update(status=status,obtained=obtained,date=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-6))).isoformat(timespec='seconds'),executor='Codex / automatización ADB y API',reviewer='',evidence=evidence or f'evidencias/{case}/index.html',environment='APK 1.0.0 / Android 15 API35 / Pixel_7 emulado / servicios QA locales')
 if extra:c.update(extra)
 (BASE/'suite/casos.json').write_text(json.dumps(cases,ensure_ascii=False,indent=2)+'\n')
 folder=BASE/'evidencias'/case;folder.mkdir(parents=True,exist_ok=True)
 (folder/'resultado.json').write_text(json.dumps(c,ensure_ascii=False,indent=2)+'\n')
 print(case,status,obtained,flush=True)
def evidence(case,name,data):
 p=BASE/'evidencias'/case;p.mkdir(parents=True,exist_ok=True)
 (p/name).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
def launch():
 shell('am','force-stop',PKG);shell('am','start','-n',PKG+'/.MainActivity');time.sleep(2)
def logout():
 tap('Perfil');tap('Cerrar sesión');time.sleep(.6)
def login(email,password='PruebaE22026!'):
 fill('Correo electrónico',email);fill('Contraseña',password)
 shell('input','keyevent','111');time.sleep(.3)
 tap('Iniciar sesión');time.sleep(1)
def newquote(title,client='Cliente QA'):
 tap('Nueva');fill('Nombre del cliente',client);fill('Nombre del trabajo',title);shell('input','keyevent','111');time.sleep(.3);tap('Continuar a ítems  →');time.sleep(.4)
def item(name,quantity=1,cost='0',sale='1',kind='material',percent=None):
 cost='0'+cost if str(cost).startswith('.') else cost
 sale='0'+sale if str(sale).startswith('.') else sale
 if kind=='labor':tap('Mano de obra')
 tap('＋  Agregar insumo' if kind=='material' else '＋  Agregar mano de obra')
 fill('Nombre del ítem',name);fill('Cantidad',quantity);fill('Costo unitario ($)',cost);fill('Precio de venta unitario ($)',sale)
 if percent is not None:fill('Ganancia sobre costo (%)',percent);tap('Aplicar porcentaje')
 tap('Guardar ítem');time.sleep(.3)
if __name__=='__main__':
 if sys.argv[1]=='dump':print(texts())
 elif sys.argv[1]=='tap':tap(sys.argv[2]);print(texts())
 elif sys.argv[1]=='fill':fill(sys.argv[2],sys.argv[3]);print(texts())
 elif sys.argv[1]=='launch':launch();print(texts())
 elif sys.argv[1]=='phase':
  from fases import run
  run(sys.argv[2])
