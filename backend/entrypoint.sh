#!/bin/sh
set -e

echo "Waiting for database..."

while ! nc -z "$DB_HOST" 5432; do
  sleep 1
done

echo "Database is up"

python manage.py makemigrations --noinput

python manage.py migrate --noinput

exec "$@"
