# 🛡️ SafeVision - Sistema de Detección de EPP con IA

SafeVision es una plataforma web inteligente diseñada para supervisar el cumplimiento de las normas de seguridad industrial (uso de cascos y mascarillas/cubrebocas) mediante visión por computadora en tiempo real y análisis de imágenes estáticas.

## 🚀 Características Principales

*   **Detección en Tiempo Real:** Transmisión de cámaras web locales con análisis frame a frame usando YOLOv8.
*   **Análisis Manual:** Subida de imágenes o fotografías para detectar infracciones en puntos de control estáticos.
*   **Central de Monitoreo (Admin):** Panel exclusivo para administradores donde reciben un streaming en vivo con las transmisiones de *todos* los usuarios conectados en ese momento, mostrando alertas en tiempo real.
*   **Panel Estadístico:** Dashboard con gráficas y contadores totales de cumplimientos e infracciones registradas en la base de datos.
*   **Gestión de Usuarios:** Módulo de administración para visualizar el porcentaje de cumplimiento por usuario y limpiar historiales específicos (con borrado en cascada para usuarios anónimos o registrados).
*   **Diseño Moderno:** Interfaz interactiva, colapsable y responsiva usando Tailwind CSS y micro-animaciones.

---

## 🛠️ Tecnologías Utilizadas

**Backend:**
*   **Python 3.11+**
*   **FastAPI:** Framework ultrarrápido para las APIs REST y WebSockets.
*   **Ultralytics (YOLOv8):** Motor de inferencia de Inteligencia Artificial.
*   **PyTorch:** Procesamiento de tensores (con parche nativo para `weights_only` en v2.6+).
*   **MongoDB & Motor:** Base de datos NoSQL asíncrona para registrar las detecciones.
*   **Uvicorn:** Servidor ASGI.

**Frontend:**
*   **React 18 & Vite:** Librería y empaquetador para una experiencia ágil y fluida.
*   **Tailwind CSS:** Framework de estilos utilitarios (con colores de marca personalizados: Guinda, Dorado, etc.).
*   **React Router DOM:** Para la protección de rutas y navegación dinámica.
*   **FontAwesome 6:** Iconografía vectorial.

---

## ⚙️ Requisitos Previos

Antes de ejecutar el proyecto, asegúrate de tener instalado:
1.  **Python 3.9 o superior** (Recomendado 3.11).
2.  **Node.js 18+** y **npm**.
3.  **MongoDB Server** (Ejecutándose localmente en el puerto `27017`).

---

## 💻 Instalación y Ejecución

### 1. Iniciar la Base de Datos (MongoDB)
Asegúrate de que el servicio de MongoDB esté iniciado en tu máquina local. El backend intentará conectarse por defecto a `mongodb://localhost:27017`.

### 2. Levantar el Backend (FastAPI)

Abre una terminal, navega a la carpeta del proyecto y ejecuta:

```bash
# Entrar a la carpeta del backend
cd backend

# Crear entorno virtual (opcional pero recomendado)
python -m venv venv

# Activar el entorno virtual (Windows)
.\venv\Scripts\Activate

# Instalar dependencias
pip install -r requirements.txt

# Ejecutar el servidor
uvicorn app.main:app --reload
```
*El backend estará disponible en: `http://127.0.0.1:8000`*

### 3. Levantar el Frontend (React)

Abre **otra** pestaña de terminal, navega a la carpeta del frontend y ejecuta:

```bash
# Entrar a la carpeta del frontend
cd frontend

# Instalar los paquetes de Node
npm install

# Ejecutar en modo desarrollo
npm run dev
```
*El frontend estará disponible normalmente en: `http://localhost:5173`*

---

## 🔑 Usuarios y Roles

La plataforma diferencia el contenido usando roles de `sessionStorage`. 

*   **Usuario Público:** Puede ver el menú de "Cámaras en Vivo" (su propia cámara) y "Análisis Manual". Al iniciar su cámara, el servidor procesa y guarda los resultados a su nombre.
*   **Administrador:** Tiene acceso a la **Central de Monitoreo** (donde convergen las cámaras de todos los usuarios), a las **Estadísticas Generales** y a la **Gestión de Usuarios** para eliminar registros.

> **💡 Nota:** Para iniciar sesión como administrador, simplemente usa las credenciales designadas en tu colección de usuarios de MongoDB (campo `role: "admin"`). Si no has configurado base de usuarios aún, el registro público o el login básico iniciará una sesión pública (o anónima).

---

## 📝 Notas de Desarrollo

*   **PyTorch 2.6+:** El sistema incluye un parche automático en `app/ml/model.py` para permitir la carga segura de modelos YOLO eludiendo la nueva restricción `weights_only=True` de la serialización de Torch.
*   **Base64 WebSocket Streams:** La transmisión de video desde las cámaras del usuario al servidor (y luego retransmitida a los administradores) se realiza comprimiendo cada *frame* a JPEG y enviándolo codificado en Base64 mediante WebSockets. Esto asegura la baja latencia de las cajas delimitadoras (Bounding Boxes).
