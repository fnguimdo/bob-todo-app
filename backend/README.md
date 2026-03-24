# Todo App Backend - Flask API

A RESTful API backend for a todo application built with Flask and SQLAlchemy.

## Features

- ✅ Full CRUD operations for todos
- ✅ SQLite database with SQLAlchemy ORM
- ✅ CORS enabled for frontend integration
- ✅ RESTful API design
- ✅ Error handling and validation
- ✅ Health check endpoint

## Todo Model

Each todo has the following fields:
- `id` (Integer, Primary Key)
- `title` (String, Required)
- `description` (Text, Optional)
- `completed` (Boolean, Default: False)
- `created_at` (DateTime, Auto-generated)

## Setup Instructions

### 1. Create Virtual Environment

```bash
cd backend
python -m venv venv
```

### 2. Activate Virtual Environment

**macOS/Linux:**
```bash
source venv/bin/activate
```

**Windows:**
```bash
venv\Scripts\activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Run the Application

```bash
python app.py
```

The API will be available at `http://localhost:5000`

## API Endpoints

### Base URL
```
http://localhost:5000/api
```

### 1. Health Check
```http
GET /api/health
```

### 2. Get All Todos
```http
GET /api/todos
```

### 3. Get Single Todo
```http
GET /api/todos/<id>
```

### 4. Create Todo
```http
POST /api/todos
Content-Type: application/json

{
  "title": "New todo",
  "description": "Optional description"
}
```

### 5. Update Todo
```http
PUT /api/todos/<id>
Content-Type: application/json

{
  "title": "Updated title",
  "completed": true
}
```

### 6. Delete Todo
```http
DELETE /api/todos/<id>
```

## Testing with curl

### Create a todo
```bash
curl -X POST http://localhost:5000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title":"Buy groceries","description":"Milk, eggs, bread"}'
```

### Get all todos
```bash
curl http://localhost:5000/api/todos
```

### Update a todo
```bash
curl -X PUT http://localhost:5000/api/todos/1 \
  -H "Content-Type: application/json" \
  -d '{"completed":true}'
```

### Delete a todo
```bash
curl -X DELETE http://localhost:5000/api/todos/1
```

## Dependencies

- Flask 3.0.0 - Web framework
- Flask-SQLAlchemy 3.1.1 - ORM for database operations
- Flask-CORS 4.0.0 - Cross-Origin Resource Sharing
- python-dotenv 1.0.0 - Environment variable management

## License

MIT
