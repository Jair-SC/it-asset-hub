# IT Asset & Operations Hub (LIPBU)

Sistema web integral para la gestión de inventario de TI, control de asignaciones, ciclo de vida de empleados, checklists de entrega, monitoreo de servidores y respaldos, mantenimientos y disposición final de activos.

Diseñado para operar en red interna (on-premise) multi-planta (**Plantas de México** y **Estados Unidos**) con trazabilidad histórica completa y control de acceso basado en roles.

---

## Tabla de contenidos

- [Características principales](#-características-principales)
- [Arquitectura y stack tecnológico](#-arquitectura-y-stack-tecnológico)
- [Estructura del proyecto](#-estructura-del-proyecto)
- [Base de datos](#-base-de-datos)
- [Requisitos previos](#-requisitos-previos)
- [Instalación y configuración local](#-instalación-y-configuración-local)
- [Despliegue en producción (Windows Server + PM2)](#-despliegue-en-producción-windows-server--pm2)
- [Roles y permisos (RBAC)](#-roles-y-permisos-rbac)

---

## Características principales

- **Panel de control ejecutivo:** Métricas en tiempo real de equipos asignados, inventario en stock (`IT ROOM`), servidores registrados y empleados activos.
- **Computadoras y tablets (`LP-SLP-XXX`):**
  - Registro completo (hostname consecutivo, número de serie, tipo `LAPTOP` / `PRODESK` / `TABLET`, marca, modelo, SO, RAM, procesador, tipo y capacidad de almacenamiento, paquetería Office, antivirus, factura y notas).
  - Escáner de código QR / barras mediante cámara para captura rápida de número de serie.
  - Asignación de equipos a empleados, envío a almacén (`IT ROOM`) y consulta de historial de ex-usuarios.
  - Edición completa de especificaciones y estado del activo.
- **Celulares y handhelds:**
  - Control de smartphones y terminales portátiles (IMEI, número telefónico, proveedor, especificaciones, ubicación en planta y empleado asignado).
  - Historial de asignaciones y ex-usuarios por dispositivo.
- **Impresoras, Zebra y PINs:**
  - Gestión de impresoras multifunción, láser y térmicas Zebra (IP, ubicación en planta, número de serie, estado).
  - Administración de PINs de impresión segura por empleado (asignación, liberación e historial de uso).
- **Gestión de empleados (Capital Humano):**
  - Directorio de personal (`EMPLOYEE`, `INTERN` / practicantes, `CONTRACTOR`) con cuentas de Windows/AD, correo y usuario SAP.
  - Registro de altas, edición de datos corporativos y flujo de bajas (`TERMINATED`) con liberación automática de equipos y PINs.
  - Bitácora interactiva de respaldos de PC, respaldo de buzón PST y revocación de accesos Windows/SAP.
- **Checklists de entrega de computadoras:**
  - Seguimiento interactivo de 22 pasos estandarizados (sistema operativo, BitLocker, dominio, software base, VPN/SAP, impresoras, Active Directory y responsiva escaneada en NAS).
  - Cálculo automático del estado (`IN_PROGRESS` / `COMPLETED`).
- **Servidores, Veeam y semáforo semanal:**
  - Inventario de servidores físicos y virtuales (IP, dominio, ubicación, hardware, SO y sistema de respaldo).
  - Programación de respaldos (`server_backup_schedules`).
  - Bitácora de ejecución de respaldos Veeam (`SUCCESS`, `WARNING`, `FAILED`) con tamaño en GB y ubicación.
  - Semáforo semanal de actualizaciones y parches de servidores.
- **Mantenimientos y control para destrucción:**
  - Bitácora de mantenimientos preventivos, correctivos y upgrades para computadoras e impresoras.
  - Registro de bajas físicas y control para destrucción (`PENDING_DESTRUCTION` / `DESTROYED`) con vinculación opcional al inventario para actualizar automáticamente el estado del equipo.
- **Usuarios y privilegios TI:** Administración de cuentas del sistema y roles (`ADMIN` y `TECHNICIAN`).

---

## Arquitectura y stack tecnológico

| Capa | Tecnología |
| :--- | :--- |
| **Frontend** | React, Vite, Tailwind CSS, Lucide Icons, `html5-qrcode` |
| **Backend** | Node.js, Express, REST API |
| **Base de datos** | MySQL 8.0 (`utf8mb4_unicode_ci`) |
| **Producción / Proceso** | PM2 (gestión de procesos y arranque automático) |

En producción, el servidor Express sirve tanto la API REST bajo `/api/*` como los archivos estáticos compilados de `frontend/dist` en el puerto **`3005`**, evitando problemas de CORS y simplificando la publicación en red interna.

---

## Estructura del proyecto

```text
it-asset-hub/
├── backend/
│   ├── src/
│   │   ├── config/          # Conexión a MySQL (pool)
│   │   ├── controllers/     # Lógica de negocio por módulo
│   │   ├── routes/          # Definición de endpoints REST (/api/*)
│   │   └── server.js        # Servidor Express + estáticos de frontend/dist
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Módulos de interfaz (Computadoras, Dispositivos, Servidores, etc.)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── dist/                # Build de producción generado con Vite
│   └── package.json
├── database/
│   └── schema.sql           # Esquema relacional MySQL y catálogos iniciales
└── README.md
```

---

## Base de datos

El script `database/schema.sql` crea la base de datos `it_asset_hub` junto con sus tablas relacionales y catálogos iniciales (`plants` y `departments`):

- **Catálogos y personal:** `plants`, `departments`, `employees`, `employee_movements`
- **Inventario y trazabilidad:** `computers`, `mobile_devices`, `printers`, `asset_assignments`
- **Impresión segura:** `printer_pins`, `printer_pin_assignments`
- **Operación TI:** `computer_delivery_checklists`, `equipment_maintenances`, `asset_destructions`
- **Servidores:** `servers`, `server_backup_schedules`, `server_backup_logs`, `server_weekly_updates`
- **Seguridad:** `system_users`

---

## Requisitos previos

- **Node.js** v18 LTS o superior (recomendado v20 LTS)
- **MySQL Server** 8.0+ (y MySQL Workbench opcional para administración)
- **PM2** (para ejecución continua en servidor)

---

## Instalación y configuración local

### 1. Clonar el repositorio

```bash
git clone <URL_DE_TU_REPOSITORIO>
cd it-asset-hub
```

### 2. Crear la base de datos

Ejecuta el script `database/schema.sql` desde MySQL Workbench o por consola:

```bash
mysql -u root -p < database/schema.sql
```

### 3. Configurar el Backend

```bash
cd backend
npm install
```

Crea un archivo `.env` dentro de `backend/`:

```env
PORT=3005
DB_HOST=localhost
DB_PORT=3306
DB_USER=tu_usuario_mysql
DB_PASSWORD=tu_password_mysql
DB_NAME=it_asset_hub
JWT_SECRET=cambia_esta_clave_secreta_en_produccion
```

Inicia el servidor backend:

```bash
npm start
```

### 4. Configurar y compilar el Frontend

```bash
cd ../frontend
npm install
```

- Para **desarrollo** (Vite dev server):
  ```bash
  npm run dev
  ```
- Para **producción** (genera `frontend/dist` servido por Express):
  ```bash
  npm run build
  ```

---

## Despliegue en producción (Windows Server + PM2)

1. Compila el frontend para actualizar `frontend/dist`:
   ```powershell
   cd C:\apps\it-asset-hub\frontend
   npm run build
   ```
2. Inicia o reinicia el servicio con PM2 desde `backend/`:
   ```powershell
   cd C:\apps\it-asset-hub\backend
   pm2 start src/server.js --name lipbu-it-hub
   pm2 save
   ```
3. Abre una regla de entrada en el **Firewall de Windows** para el puerto TCP **`3005`** para permitir el acceso desde los equipos de la red local:
   ```text
   http://<IP_DEL_SERVIDOR>:3005
   ```

---

## Roles y permisos (RBAC)

| Funcionalidad | Administrador (`ADMIN`) | Técnico (`TECHNICIAN`) |
| :--- | :---: | :---: |
| Consultar inventario y panel general | Sí | Sí |
| Registrar nuevas computadoras, móviles, impresoras y servidores | Sí | No |
| Editar equipos, asignar activos y consultar ex-usuarios | Sí | Sí |
| Gestionar empleados (altas, bajas, respaldos) | Sí | Sí |
| Checklists, bitácora Veeam, semáforo, mantenimientos y destrucción | Sí | Sí |
| Administrar usuarios y privilegios TI | Sí | No |

Autor: Jair Martínez — Ingeniero en Sistemas Computacionales / Inteligencia de Negocios y Ciencia de Datos / Administración de Sistemas