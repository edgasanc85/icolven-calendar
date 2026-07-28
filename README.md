# Agendamiento ICOLVEN - Citas con Docentes

Aplicación web desarrollada en **Next.js (App Router)** con una base de datos local **SQLite** (usando Prisma ORM). Permite a los acudientes programar citas con los docentes de sus hijos sin necesidad de crear contraseñas, apoyándose en enlaces mágicos y validación por documentos.

---

## 🛠 Instalación en Producción (Servidor Linux / VPS)

Esta aplicación está diseñada para correr en un servidor con Node.js y un proxy inverso como Nginx o Apache.

### Prerrequisitos
- **Node.js** (v18.17 o superior recomendado).
- **PM2** (Gestor de procesos de Node.js) instalado globalmente (`npm install -g pm2`).
- **Nginx** o **Apache** para servir como proxy inverso.

### Pasos de Despliegue

1. **Clonar/Copiar el repositorio** en el servidor, por ejemplo en `/var/www/icolven-calendar`.
2. **Instalar dependencias:**
   ```bash
   cd /var/www/icolven-calendar
   npm install
   ```
3. **Configurar Variables de Entorno:**
   Crear un archivo `.env` en la raíz del proyecto (basado en `.env.example` si existe):
   ```env
   DATABASE_URL="file:./dev.db"
   JWT_SECRET="una-clave-secreta-muy-larga-y-segura-para-produccion"
   NODE_ENV="production"
   ```
4. **Preparar Base de Datos (SQLite):**
   ```bash
   # Generar cliente de Prisma
   npx prisma generate
   # Aplicar migraciones para crear las tablas
   npx prisma migrate deploy
   ```
   *(Opcional)* Si es la primera vez y necesitas crear el usuario admin base, puedes ejecutar el seed temporalmente:
   ```bash
   npx prisma db seed
   ```
5. **Construir (Build) la aplicación:**
   ```bash
   npm run build
   ```
6. **Iniciar el proceso con PM2:**
   ```bash
   pm2 start npm --name "icolven-calendar" -- start
   pm2 save
   pm2 startup
   ```
7. **Configuración del Proxy Inverso (Ej. Nginx):**
   ```nginx
   server {
       listen 80;
       server_name agendamiento.tucolegio.edu.co;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

---

## 📖 Manual de Usuario

La plataforma cuenta con tres tipos de perfiles, cada uno con flujos de acceso simplificados.

### 1. Perfil Administrador
**Acceso:** `URL_DEL_SISTEMA/admin/login`

**🔐 Credenciales Iniciales:**
Para obtener el primer usuario administrador, debes correr el script de poblado de la base de datos (seed) luego de aplicar las migraciones. En la terminal de tu servidor ejecuta:
```bash
npx prisma db seed
```
Esto creará el siguiente usuario por defecto:
*   **Usuario:** `admin`
*   **Contraseña:** `password123`

*(Nota: Recuerda cambiar la lógica de la contraseña o este usuario en el código fuente de `prisma/seed.ts` antes de usar el sistema en producción real).*

*   **Funciones Principales:**
    *   **Dashboard:** Permite ver un resumen de las citas, docentes, acudientes y estudiantes totales del colegio.
    *   **Carga de Datos:** Podrás importar tu población de usuarios utilizando un archivo `.csv`. El archivo debe contener exactamente las columnas: `tipo`, `documento`, `nombre`, `email`, `doc_relacion`.
    *   **Generar Enlaces (Magic Links):** Dado que los docentes no tienen contraseña, en este módulo podrás presionar "Generar Enlace" y copiar una URL única para enviársela al profesor por correo o WhatsApp. Esta URL será su "llave" de entrada a la plataforma.
    *   **Configuración Global:** Permite definir la duración en minutos de cada bloque de cita (por defecto 20 minutos) aplicable a toda la institución.
    *   **Bitácoras Recientes:** Visualiza y audita un historial de solo lectura de las últimas citas finalizadas en el colegio.

### 2. Perfil Docente
**Acceso:** El docente no debe buscar una página de login. Ingresa haciendo clic en el **Enlace Mágico** que le envía el administrador.

*   **Ingreso:** Al hacer clic en el enlace de acceso enviado por el colegio, se abrirá el sistema e ingresará automáticamente sin pedir contraseñas.
*   **Funciones Principales:**
    *   **Disponibilidad:** En el menú lateral, puede configurar su horario. Podrá añadir múltiples bloques (ej. Lunes de 08:00 a 10:00). Los fines de semana (sábados y domingos) se encuentran deshabilitados por defecto en el sistema. Solo dentro de los bloques asignados (lunes a viernes) los padres podrán reservar citas.
    *   **Mi Agenda (Próximas Citas):** Módulo principal donde visualizará todas las citas programadas por los acudientes.
    *   **Llenar Bitácora:** Cuando una cita finalice, el docente debe presionar el botón de "Llenar Bitácora" para registrar si el padre asistió, los compromisos acordados y las observaciones pedagógicas. Al guardar, la cita quedará como "Finalizada".
    *   **Historial de Citas:** Permite visualizar citas pasadas y acceder a la vista compartida de la bitácora (solo lectura).

### 3. Perfil Padre / Acudiente
**Acceso:** `URL_DEL_SISTEMA/` (Página principal)

*   **Ingreso (Validación Dual):** El padre no necesita registrar un usuario con contraseña. En la pantalla principal solo debe digitar **su propio número de documento** y el **número de documento de su hijo(a)**. Esto comprueba la identidad y la relación ante el colegio, permitiendo el ingreso seguro.
*   **Funciones Principales:**
    *   **Dashboard de Acudiente:** Visualizará un resumen de las próximas citas reservadas y la lista de los docentes que imparten clase a su hijo(a).
    *   **Agendar Cita:** Al hacer clic en el nombre de un docente, el acudiente seleccionará en el calendario el día que desea. El sistema mostrará los bloques de disponibilidad calculados dinámicamente según la duración global configurada.
    *   Si el espacio ya fue reservado (incluso por otro acudiente un segundo antes), el bloque se ocultará o mostrará un mensaje indicando que el espacio ya no está disponible, garantizando que el docente nunca tenga doble reservación.
    *   **Historial y Bitácora Compartida:** Una vez que el docente finaliza la reunión, el acudiente podrá ver la bitácora en su panel para leer los compromisos adquiridos y observaciones pedagógicas.
