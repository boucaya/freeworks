FROM python:3.13-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    DJANGO_DEBUG=0 \
    SQLITE_PATH=/app/data/db.sqlite3

WORKDIR /app

# Primero las dependencias, para aprovechar la caché de capas
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .
RUN mkdir -p /app/data

EXPOSE 8000

# Migra la base, carga los datos de demostración y levanta gunicorn
CMD ["sh", "-c", "python manage.py migrate --noinput && python manage.py cargar_demo && gunicorn freeworks_backend.wsgi:application --bind 0.0.0.0:8000"]
