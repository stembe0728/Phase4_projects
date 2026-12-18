# Employee Management System Backend

Backend-only employee CRUD API built with FastAPI, MySQL, SQLAlchemy, Pydantic, PyMySQL, and Uvicorn. The existing React app is not changed by this project.

## Requirements

- Python 3.11 or newer
- MySQL 8.x (or compatible MySQL server)
- A MySQL user with access to the `employee_management` database

## Project Structure

```text
employee-management/
  app/
    config/settings.py
    database/{base.py,connection.py}
    models/employee.py
    schemas/employee_schema.py
    repositories/employee_repository.py
    services/employee_service.py
    controllers/employee_controller.py
    exceptions/{employee_exceptions.py,handlers.py}
    dependencies/database.py
    main.py
  tests/
  .env.example
  database-init.sql
  requirements.txt
```

## 1. Create the Environment

From `Node_Project/employee-management`:

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

## 2. Configure MySQL

The API uses environment variables and never reads credentials from source code. First create the database and a least-privilege application user from MySQL as an administrator:

```bash
mysql -u root -p < database-init.sql
```

Before running that command, replace `replace_with_your_password` in both `database-init.sql` and your local `.env` with the same private password. The checked-in `.env.example` and `.gitignore` keep real credentials out of version control.

Alternatively, run these statements manually in a MySQL console:

```sql
CREATE DATABASE employee_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Copy `.env.example` to `.env` and configure the MySQL values:

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=employee_management
DB_USER=employee_app
DB_PASSWORD=your_private_password
```

The employee table is created automatically when the API starts and MySQL is reachable.

## 3. Run the Backend

```bash
source .venv/bin/activate
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Open Swagger UI at `http://127.0.0.1:8000/docs`.

## 4. Run Tests

The automated tests use an isolated in-memory SQLite database so they do not modify MySQL data.

```bash
pytest
```

Tests cover all five APIs, valid and invalid data, existing and missing IDs, an empty database, and a simulated database connection failure.

## API Endpoints

| Method | Path | Success |
| --- | --- | --- |
| GET | `/employees` | 200 |
| POST | `/employees` | 201 |
| GET | `/employees/{eid}` | 200 |
| DELETE | `/employees` | 200 |
| DELETE | `/employees/{eid}` | 200 |

### Create Employee Request

```json
{
  "name": "Asha Mehta",
  "age": 29,
  "salary": 75000.50,
  "design": "Backend Developer"
}
```

### Create Employee Response

```json
{
  "eid": 1,
  "name": "Asha Mehta",
  "age": 29,
  "salary": 75000.5,
  "design": "Backend Developer"
}
```

### Validation Response Example

```json
{
  "detail": "Invalid request data.",
  "errors": [
    {
      "location": ["body", "age"],
      "message": "Input should be greater than or equal to 18",
      "type": "greater_than_equal"
    }
  ]
}
```

## Swagger Test Order

1. `GET /employees` to verify the initial empty list.
2. `POST /employees` with the valid sample above.
3. `POST /employees` with age 17, salary 0, or blank text to verify 422.
4. `GET /employees/{eid}` with the returned ID.
5. `GET /employees/{eid}` with 999999 to verify 404.
6. `DELETE /employees/{eid}` with the created ID.
7. Add two employees and use `DELETE /employees` to delete them all.
8. Stop MySQL temporarily and call `GET /employees` to verify the safe 503 response.

## Axios Integration Notes

The default CORS configuration permits `http://localhost:5173` and `http://127.0.0.1:5173`. Add production origins to `CORS_ORIGINS` in `.env` as a comma-separated list. Employee responses use the field names `eid`, `name`, `age`, `salary`, and `design` exactly as defined by the API.
