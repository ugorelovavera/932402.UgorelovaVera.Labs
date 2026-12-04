## Лабораторная работа №7. Работа с базой данных (SQLite) и CRUD-операции
Вариант 1. Тема «Задачи» (управление задачами с сортировкой)
Цель: изучить основы работы с реляционными БД, выполнить CRUD-операции и
интегрировать их с Express.
Задание:
Создать базу данных SQLite и таблицу (например, tasks или users).
Написать функции для создания, чтения, обновления и удаления записей.
Интегрировать эти функции в Express-маршруты (например, /api/tasks ).

## Технологии

- **Node.js** v26 — среда выполнения
- **Express** — веб-фреймворк, маршрутизация
- **node:sqlite** — встроенный модуль SQLite 
- **curl** — проверка запросов (клиент URL, утилита командной строки для отправки HTTP-запросов)


## Запуск

npm install
node app.js

## Сервер: http://localhost:3000
## Таблица базы данных tasks
Поле	Тип	Описание
id	INTEGER PRIMARY KEY	идентификатор
title	TEXT NOT NULL	заголовок 
description	TEXT	описание
completed	BOOLEAN DEFAULT 0	выполнена ли
created_at	DATETIME DEFAULT CURRENT_TIMESTAMP	время создания

## Маршруты

Метод	Путь	Описание	Ответ
GET	/api/tasks	все задачи, сортировка created_at DESC	массив
GET	/api/tasks/:id	одна задача	объект / 404
POST	/api/tasks	создать задачу	201, объект / 400
PUT	/api/tasks/:id	обновить title, description, completed	объект / 404
DELETE	/api/tasks/:id	удалить задачу	{"message":"Task deleted"} / 404

## Примеры

# Все задачи
curl http://localhost:3000/api/tasks


# Создать
curl -X POST http://localhost:3000/api/tasks -H "Content-Type: application/json" -d "{\"title\":\"Лабораторная\",\"description\":\"Сделать CRUD\"}"

# Обновить
curl -X PUT http://localhost:3000/api/tasks/1 -H "Content-Type: application/json" -d "{\"completed\":true}"


# Удалить
curl -X DELETE http://localhost:3000/api/tasks/1

# Пример работы
![alt text](image.png)