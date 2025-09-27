#!/bin/bash

# Скрипт для деплоя на хостинг
echo "🚀 Начинаем деплой на хостинг..."

# Сборка React приложения
echo "📦 Собираем React приложение..."
cd vite-project
npm run build
cd ..

# Создание папки dist в server (если нужно)
echo "📁 Создаем папку dist в server..."
mkdir -p server/dist

# Копирование собранных файлов в server/dist
echo "📋 Копируем файлы в server/dist..."
cp -r vite-project/dist/* server/dist/

# Проверка структуры
echo "🔍 Проверяем структуру файлов..."
echo "Содержимое server/dist:"
ls -la server/dist/

echo "✅ Деплой завершен!"
echo "Теперь загрузите папку server/ на хостинг"
