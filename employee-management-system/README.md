# Simple Django Employee API

Employees are stored in a Python list, not a database. Data is lost when the
server restarts, and each server process has its own list. This is a local
learning example without authentication or CSRF protection, not a production API.

## Architecture

The project uses three layers, with dependencies flowing in one direction:

```text
Browser / Swagger
       |
       v
urls.py -> views.py -> services.py -> repositories.py -> Python list
```

- **Presentation:** `views.py` parses JSON, calls services, maps errors to HTTP
  responses, and renders `templates/employees.html`. `swagger.py` serves API docs.
- **Business logic:** `services.py` handles employee CRUD rules, required fields,
  unique positive IDs, and immutable IDs. It has no Django or HTTP dependencies.
- **Data access:** `repositories.py` owns the in-memory list and its lookup,
  insert, update, and delete operations. It returns copies of employee dictionaries.

The UI, endpoint URLs, response formats, and storage behavior are unchanged.
The repository is the place to replace list storage with a database later.

## Run

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python manage.py runserver
```

No database setup or migrations are needed.

## Employee dashboard

Open http://127.0.0.1:8000/ to manage employees with the web interface.
The dashboard includes search, designation filters, sorting, summary statistics,
employee details, add/edit forms, and deletion with confirmation. It uses the
same API and in-memory list as Swagger. No separate frontend server is needed.
Fonts, icons, and the workspace photo load from external services.

## GET employees

```bash
curl http://127.0.0.1:8000/employees/
```

Returns a JSON list (initially `[]`).

## POST an employee

```bash
curl -X POST http://127.0.0.1:8000/employees/ \
  -H 'Content-Type: application/json' \
  -d '{"id":1,"name":"Alex","age":28,"salary":50000,"designation":"Developer"}'
```

All five fields are required. A successful POST returns the employee with status
`201`; GET then includes it in the list. Invalid JSON or missing fields returns
`400`. IDs are supplied by the caller and must be unique positive integers.
Duplicate IDs return `409`. Other field types are not checked.

## CRUD endpoints

| Method | URL | Operation |
| --- | --- | --- |
| POST | `/employees/` | Create an employee |
| GET | `/employees/` | List employees |
| GET | `/employees/1/` | Get employee 1 |
| PUT | `/employees/1/` | Replace name, age, salary, and designation |
| PATCH | `/employees/1/` | Update selected fields |
| DELETE | `/employees/1/` | Delete employee 1 |

IDs cannot be changed. Unknown employees return `404`. Updates return `200` with
the updated employee; deletion returns `204` with no body.

```bash
curl -X PUT http://127.0.0.1:8000/employees/1/ \
  -H 'Content-Type: application/json' \
  -d '{"name":"Alex Smith","age":29,"salary":60000,"designation":"Senior Developer"}'

curl -X PATCH http://127.0.0.1:8000/employees/1/ \
  -H 'Content-Type: application/json' \
  -d '{"salary":65000}'

curl -X DELETE http://127.0.0.1:8000/employees/1/
```

## Swagger UI

Open http://127.0.0.1:8000/swagger/ and use **Try it out** followed by **Execute**
on an operation. Create an employee first, then use its ID for read, update, and
delete. The OpenAPI document is at `/openapi.json`. Swagger UI assets load from
unpkg.com, so the browser needs internet access.

## Tests

```bash
python manage.py test employee_api.tests
```