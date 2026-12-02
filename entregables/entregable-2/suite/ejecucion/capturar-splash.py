"""Evidencia adicional TC-047: video real de apertura en frío del APK instalado."""
from android import adb,shell,BASE,PKG
from pathlib import Path
import subprocess,time,json,datetime,hashlib
folder=BASE/'evidencias/TC-047';folder.mkdir(parents=True,exist_ok=True)
shell('am','force-stop',PKG)
recording=subprocess.Popen(['/Users/sergio/Library/Android/sdk/platform-tools/adb','-s','emulator-5554','shell','screenrecord','--size','720x1600','--time-limit','9','--bit-rate','4000000','/sdcard/TC-047_SPLASH_E02.mp4'],stdout=subprocess.PIPE,stderr=subprocess.PIPE)
time.sleep(.8)
started=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-6))).isoformat(timespec='seconds')
launch=shell('am','start','-W','-n',PKG+'/.MainActivity')
out,err=recording.communicate(timeout=20)
if recording.returncode:raise RuntimeError(out.decode()+err.decode())
video=folder/'TC-047_ANDROID_E02_SPLASH.mp4';adb('pull','/sdcard/TC-047_SPLASH_E02.mp4',str(video))
pkg=shell('dumpsys','package',PKG)
meta={'case':'TC-047','attempt':'E02, complemento de E01 de pestañas; no reemplaza la evidencia anterior','recordedAt':started,'method':'am force-stop; screenrecord; am start -W; extracción de fotogramas sin alteración visual','videoSha256':hashlib.sha256(video.read_bytes()).hexdigest(),'activityLaunch':launch,'packageVersion':[line.strip() for line in pkg.splitlines() if 'versionName=' in line or 'versionCode=' in line],'note':'Solo se graba el arranque; no se atribuye una nueva ejecución de las pestañas ni revisión humana.'}
(folder/'TC-047_ANDROID_E02_METADATA.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2)+'\n')
print(video)
