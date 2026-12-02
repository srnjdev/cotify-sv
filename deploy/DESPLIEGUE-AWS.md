# Despliegue de Cotify SV en AWS

**Elastic Beanstalk + Docker + EFS + HTTPS**

Documento de trabajo por secciones. Cada sección es independiente y verificable antes de pasar a la siguiente.

---

## 0. Estado actual y arquitectura objetivo

### Lo que ya existe (entregable local)
- App React Native/Expo (Android) + API Express + microservicio PDF.
- Base de datos **SQLite** local en el servidor (`node:sqlite`, Node 24).
- Sincronización offline → servidor por revisiones (ya probada en Entregable 2).
- La app apunta a la API vía `EXPO_PUBLIC_API_URL` (si no existe, cae a `10.0.2.2:3001` en Android / `localhost:3001` en web).

### Arquitectura objetivo en AWS

```
Android (APK recompilado)
        │ HTTPS
        ▼
[Load Balancer de Elastic Beanstalk]  ← certificado ACM
        │ HTTP :80
        ▼
[Contenedor Docker (Node 24)]
   ├─ API  :3001  →  node:sqlite  →  /app/data/cotify.sqlite  →  [EFS persistente]
   └─ PDF  :3002  (interno, la API lo llama por localhost)
```

- **1 contenedor** con los dos servicios (usas el platform *Docker* de EB que ya conoces).
- **EFS** montado en `/app/data` para que el SQLite sobreviva redespliegues.
- **HTTPS** con un dominio en Route 53 + certificado ACM.

### Progreso actual (✅ = hecho)
| Paso | Estado |
|---|---|
| AWS CLI (`aws`) y EB CLI (`eb`) instalados | ✅ |
| Docker instalado | ✅ |
| `Dockerfile` (API + PDF) | ✅ creado |
| `.dockerignore` | ⏳ pendiente |
| Credenciales IAM configuradas | ⏳ pendiente |
| Repositorio ECR + imagen | ⏳ pendiente |
| Entorno Elastic Beanstalk | ⏳ pendiente |
| EFS persistente | ⏳ pendiente |
| HTTPS (dominio + ACM) | ⏳ pendiente |
| App móvil apuntando a AWS | ⏳ pendiente |

---

## 1. Requisitos previos

- [x] `aws` (AWS CLI 2.43) y `eb` (EB CLI 3.27).
- [x] `docker` (29.x).
- [ ] Credenciales AWS (Access Key + Secret) de un **usuario IAM** con permisos.
- [ ] (Para HTTPS) Un **dominio** registrado en Route 53, o dispuesto a registrar uno.

### Permisos IAM recomendados
Para no usar `AdministratorAccess`, adjunta esta política al usuario (suficiente para este flujo):
```json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": [
        "elasticbeanstalk:*", "ecr:*", "ec2:*",
        "elasticfilesystem:*", "s3:*", "iam:*",
        "acm:*", "route53:*", "cloudformation:*", "logs:*"
      ], "Resource": "*" }
  ]
}
```
> Crea el usuario en **IAM → Users → Create user**, tipo *programmatic access* (Access Key), y guarda las claves. Las usaremos una sola vez en `aws configure`.

---

## 2. Sección A — Contenedor Docker (prueba local)

### A.1 `.dockerignore`
Crear en la **raíz del proyecto** (`/Dockerfile` ya existe):

```dockerignore
node_modules
mobile
entregables
data
backups
output
.env
.git
*.sqlite
Dockerfile
.dockerignore
deploy
```

### A.2 Construir la imagen
```bash
cd /Users/sergio/Documents/Mini/UES/Materias\ Ciclo\ 8\ -\ 2026/DAM/PROYECTO
docker build -t cotify-sv:local .
```

### A.3 Probar localmente (API + PDF)
```bash
docker run --rm -p 3001:3001 -p 3002:3002 \
  -e JWT_SECRET="$(openssl rand -hex 48)" \
  -e PDF_SERVICE_SECRET="$(openssl rand -hex 48)" \
  cotify-sv:local
```
Verificar:
```bash
curl http://localhost:3001/health   # → {"status":"ok","service":"cotify-api"}
curl http://localhost:3002/health   # → {"status":"ok","service":"cotify-pdf"}
```
> ✅ Si ambos responden, el contenedor está listo. `Ctrl+C` para detener.

---

## 3. Sección B — Credenciales AWS

```bash
aws configure
```
Pide: Access Key, Secret Key, región (`us-east-2`, la misma de tu proyecto actual) y formato (`json`).

Verificar:
```bash
aws sts get-caller-identity   # debe mostrar tu cuenta y ARN
```

---

## 4. Sección C — Repositorio ECR y subida de imagen

```bash
# Variables de la sección (ajusta el nombre)
ECR_REPO="cotify-sv"
AWS_REGION="us-east-2"
AWS_ACCOUNT=$(aws sts get-caller-identity --query Account --output text)

# Crear el repositorio
aws ecr create-repository --repository-name "$ECR_REPO" --region "$AWS_REGION"

# Loguear Docker en ECR
aws ecr get-login-password --region "$AWS_REGION" \
  | docker login --username AWS --password-stdin "$AWS_ACCOUNT.dkr.ecr.$AWS_REGION.amazonaws.com"

# Etiquetar y subir
docker tag cotify-sv:local "$AWS_ACCOUNT.dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPO:latest"
docker push "$AWS_ACCOUNT.dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPO:latest"
```
Guardar el URI de la imagen (lo usamos en la siguiente sección):
```bash
echo "$AWS_ACCOUNT.dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPO:latest"
```

---

## 5. Sección D — Elastic Beanstalk (entorno)

### D.1 `Dockerrun.aws.json`
Crear en `deploy/eb/Dockerrun.aws.json` (reemplaza `<URI_ECR>`):

```json
{
  "AWSEBDockerrunVersion": "1",
  "Image": {
    "Name": "<URI_ECR>",
    "Update": "true"
  },
  "Ports": [
    { "ContainerPort": 3001 }
  ],
  "Volumes": [
    { "HostDirectory": "/mnt/efs", "ContainerDirectory": "/app/data" }
  ]
}
```

### D.2 Inicializar y crear el entorno
```bash
cd deploy/eb
eb init -p docker --region us-east-2 cotify-sv
eb create cotify-env \
  --instance_type t3.micro \
  --envvars JWT_SECRET=<valor>,PDF_SERVICE_SECRET=<valor>,CORS_ORIGIN=*
```
> - `--envvars` acepta `CLAVE=valor` separado por comas. Genera los secretos con `openssl rand -hex 48`.
> - `CORS_ORIGIN=*` es provisional; si usas la vista web, ajusta al origen exacto.

Verificar:
```bash
eb status
eb health
```
Cuando esté **Green**, la API responde en `http://cotify-env.<region>.elasticbeanstalk.com/health`.

> **Nota:** en este punto la BD SQLite está en el volumen raíz (efímero). La Sección E lo hace persistente.

---

## 6. Sección E — EFS (persistencia del SQLite)

El volumen ya se declara en `Dockerrun.aws.json` (`/mnt/efs` → `/app/data`); falta **crear y montar** el EFS.

Crear `deploy/eb/.ebextensions/storage-efs.config`:

```yaml
option_settings:
  aws:elasticbeanstalk:application:environment:
    EFS_VOLUME_ID: { "Ref": "FileSystem" }

Resources:
  FileSystem:
    Type: AWS::EFS::FileSystem
    Properties:
      Encrypted: true
      PerformanceMode: generalPurpose
  MountTarget:
    Type: AWS::EFS::MountTarget
    Properties:
      FileSystemId: { "Ref": "FileSystem" }
      SubnetId: { "Fn::GetOptionSetting": { "Namespace": "aws:ec2:vpc", "OptionName": "Subnets" } }
      SecurityGroups:
        - { "Fn::GetOptionSetting": { "Namespace": "aws:ec2:vpc", "OptionName": "ELBSecurityGroup" } }

commands:
  10_mount_efs:
    command: |
      set -e
      yum install -y amazon-efs-utils || true
      mkdir -p /mnt/efs
      ID=$(/opt/elasticbeanstalk/bin/get-config environment -k EFS_VOLUME_ID)
      echo "$ID:/ /mnt/efs efs defaults,_netdev 0 0" >> /etc/fstab
      mount -a -t efs defaults || true
```

Redeploy para aplicar:
```bash
eb deploy
```

Verificar persistencia:
```bash
# SSH a la instancia y comprobar el montaje
eb ssh   # o por la consola EC2
df -h | grep efs
ls -la /mnt/efs
```

---

## 7. Sección F — HTTPS (dominio + ACM)

> Solo si tienes dominio. Sin dominio, el entorno queda en HTTP (pendiente para la rúbrica).

1. **Registrar/verificar el dominio** en Route 53 (o usa uno existente).
2. **Crear certificado ACM** en `us-east-2`:
   ```bash
   aws acm request-certificate --domain-name api.tudominio.com \
     --validation-method DNS --region us-east-2
   ```
   Validar con el registro CNAME que ACM genera (añádelo a Route 53).
3. **Configurar el listener HTTPS** del load balancer de EB:
   ```bash
   aws elasticbeanstalk update-environment \
     --environment-name cotify-env \
     --option-settings \
       Namespace=aws:elbv2:listener:443,OptionName=SSLCertificateArns,Value=<ARN_CERT> \
       Namespace=aws:elbv2:listener:443,OptionName=Protocol,Value=HTTPS \
       Namespace=aws:elbv2:listener:443,OptionName=DefaultProcess,Value=default \
     --region us-east-2
   ```
4. Crear un registro **A (alias)** en Route 53 apuntando `api.tudominio.com` al load balancer de EB.

---

## 8. Sección G — Conectar la app móvil a AWS

El cambio es **una sola variable de entorno** en el build del móvil:

1. Crear `mobile/.env.production` (o exportar la variable):
   ```bash
   EXPO_PUBLIC_API_URL=https://api.tudominio.com
   ```
   (Si aún no hay HTTPS: `EXPO_PUBLIC_API_URL=http://cotify-env.<region>.elasticbeanstalk.com`.)

2. Recompilar el APK release:
   ```bash
   cd mobile
   EXPO_PUBLIC_API_URL=https://api.tudominio.com npx expo run:android --variant release
   ```
   o con EAS:
   ```bash
   EXPO_PUBLIC_API_URL=https://api.tudominio.com eas build -p android --profile production
   ```

> **Por qué con una variable basta:** en `mobile/src/state/api.ts` la URL es
> `process.env.EXPO_PUBLIC_API_URL || (Android ? "http://10.0.2.2:3001" : "http://localhost:3001")`.
> `EXPO_PUBLIC_*` se incrusta en el bundle al compilar. El resto de la app (auth, sync, PDF) usa esa misma constante, así que no hay que tocar más código.

---

## 9. Sección H — Verificación end-to-end

Con la app apuntando a AWS:

1. **Registro + login** → sesión guardada.
2. **Crear cotización** → se sincroniza (revisión 1 en el servidor).
3. **Modo avión** → crear trabajo offline → salir de modo avión → se sincroniza.
4. **PDF** → se genera y descarga (servicio PDF en el contenedor).
5. **Ver la BD en la nube** (para la rúbrica de sync):
   ```bash
   eb ssh
   sqlite3 /mnt/efs/cotify.sqlite "SELECT id,title,revision,deleted FROM quotes;"
   ```
6. **Eliminar cotización** (nuevo) → desaparece de lista y de la BD (`deleted=1`).

---

## 10. Costos y limpieza

| Recurso | Costo estimado |
|---|---|
| EC2 `t3.micro` (free tier 12 meses) | $0 si estás en free tier |
| Load balancer de EB | ~$16/mes si no es free tier (⚠️ revisa) |
| EFS | ~$0.30/GB-mes |
| ECR | ~$0.10/GB-mes |
| Dominio + HTTPS | $0 (dominio .click free 1 año) a ~$12/año |

**Al terminar la demo**, para no acumular costos:
```bash
eb terminate cotify-env          # elimina entorno + instancia + load balancer
aws ecr delete-repository --repository-name cotify-sv --force --region us-east-2
aws efs delete-file-system --file-system-id <EFS_ID> --region us-east-2
```

---

## Resumen de archivos a crear

| Archivo | Sección | Estado |
|---|---|---|
| `Dockerfile` | A | ✅ |
| `.dockerignore` | A | ⏳ |
| `deploy/eb/Dockerrun.aws.json` | D | ⏳ |
| `deploy/eb/.ebextensions/storage-efs.config` | E | ⏳ |
| `mobile/.env.production` | G | ⏳ |
