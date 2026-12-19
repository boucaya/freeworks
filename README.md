# FreeWorks — Panel de control para freelancers

MVP del panel de control de FreeWorks, una startup que conecta freelancers con clientes. Permite gestionar proyectos, entregables y comentarios de los clientes, y ver el avance de cada proyecto.

- **Frontend:** Angular 22 con módulos (`NgModule`) y estilos propios en SCSS.
- **Backend:** Django 6.1 con Django REST Framework y SQLite.
- **Docker:** un Dockerfile para el backend, otro para el frontend y `docker-compose.yml`.

**Grupo:** Equipo 17
**Integrantes:** Roger Silva Fuentes

## Funcionalidades

- Listado de proyectos con pestañas: activos, pendientes, entregados y atrasados.
- Formulario validado para crear y editar proyectos.
- Entregables con fecha, descripción y archivos simulados (solo nombre y tamaño).
- Progreso de cada proyecto: entregables entregados / total × 100.
- Estado visible de cada proyecto: Pendiente, En progreso, Finalizado o Atrasado.
- Comentarios del cliente.
- Cambio manual de estado con transiciones permitidas: `Pendiente ↔ En progreso → Finalizado`, y reabrir un proyecto finalizado.
- Filtros por cliente, estado, prioridad y rango de fecha límite.
- Búsqueda por nombre o descripción del proyecto y por título de entregable.
- Tablero con gráfico de dona por estado, barras por prioridad y porcentaje completado.
- Notificaciones de entregas atrasadas y de entregas que vencen en los próximos 3 días.
- Diseño responsivo para escritorio y celular.

### Reglas de negocio

- **Atrasado** se calcula: el proyecto no está finalizado y su fecha límite pasó, o tiene un entregable pendiente vencido.
- No se puede finalizar un proyecto con entregables pendientes o sin entregables.
- Un proyecto finalizado no permite agregar ni modificar entregables.
- La fecha límite no puede ser anterior a la de inicio, y los entregables deben quedar dentro de ese rango.
- Nombre y título con al menos 3 caracteres, descripción con al menos 10 y comentarios de 5 a 1000.
- Las fechas de inicio y límite deben estar entre los años 2000 y 2100.

Las validaciones están en los modelos de Django (`clean()` y validadores de campo) y se repiten en los formularios de Angular.

## Estructura

```
backend/
  freeworks_backend/     configuración (settings, urls)
  proyectos/             modelos, serializadores, vistas, urls y comando cargar_demo
frontend/src/app/
  core/                  modelos, servicio de la API y barra lateral
  shared/                componentes reutilizables (progreso, etiqueta, errores)
  features/proyectos/    listado, formulario, detalle y componentes (tarjeta de proyecto, ítem de entregable)
  features/tablero/      tablero con gráficos y notificaciones
docker-compose.yml
```

## Ejecución local

Requisitos: Python 3.13 y Node.js 24.

**Backend** (queda en http://localhost:8000/api/):

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # En Windows: .venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py cargar_demo     # datos de ejemplo
python manage.py runserver
```

**Frontend** (queda en http://localhost:4200), en otra terminal:

```bash
cd frontend
npm install
npm start
```

## Ejecución con Docker

```bash
docker compose up --build
```

- Aplicación: http://localhost:8080
- API: http://localhost:8000/api/

Al iniciar, el backend aplica las migraciones y carga los datos de ejemplo. Para borrar los datos: `docker compose down -v`.

## API

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/clientes/` | Listar clientes |
| GET, POST | `/api/proyectos/` | Listar (filtros: `cliente`, `estado`, `prioridad`, `fecha_desde`, `fecha_hasta`, `search`) y crear |
| GET, PUT | `/api/proyectos/{id}/` | Detalle con entregables y comentarios, y editar |
| POST | `/api/proyectos/{id}/cambiar-estado/` | Cambiar el estado: `{"estado": "EN_PROGRESO"}` |
| POST, PATCH | `/api/entregables/` · `/api/entregables/{id}/` | Crear entregable con archivos y marcarlo entregado o pendiente |
| POST | `/api/comentarios/` | Registrar un comentario |
| GET | `/api/tablero/` | Resumen del tablero y notificaciones |
