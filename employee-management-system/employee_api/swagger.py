from django.http import HttpResponse, JsonResponse
from django.views.decorators.http import require_GET


EMPLOYEE_SCHEMA = {
    "type": "object",
    "required": ["id", "name", "age", "salary", "designation"],
    "properties": {
        "id": {"type": "integer", "minimum": 1, "example": 1},
        "name": {"type": "string", "example": "Alex"},
        "age": {"type": "integer", "example": 28},
        "salary": {"type": "number", "example": 50000},
        "designation": {"type": "string", "example": "Developer"},
    },
    "description": "All fields are required. IDs must be unique positive integers; other field types are not enforced.",
}


@require_GET
def openapi_schema(request):
    employee_reference = {"$ref": "#/components/schemas/Employee"}
    update_schema = {
        "type": "object",
        "properties": {
            field: schema for field, schema in EMPLOYEE_SCHEMA["properties"].items()
            if field != "id"
        },
        "description": "Employee ID cannot be changed.",
        "minProperties": 1,
    }
    employee_response = {
        "description": "Employee details",
        "content": {"application/json": {"schema": employee_reference}},
    }
    return JsonResponse({
        "openapi": "3.0.3",
        "info": {"title": "Employee API", "version": "1.0.0"},
        "paths": {
            "/employees/": {
                "get": {
                    "summary": "Get all employees",
                    "responses": {
                        "200": {
                            "description": "Employees stored in memory",
                            "content": {"application/json": {"schema": {
                                "type": "array", "items": employee_reference,
                            }}},
                        },
                    },
                },
                "post": {
                    "summary": "Add an employee",
                    "requestBody": {
                        "required": True,
                        "content": {"application/json": {"schema": employee_reference}},
                    },
                    "responses": {
                        "201": {
                            "description": "Employee added",
                            "content": {"application/json": {"schema": employee_reference}},
                        },
                        "400": {"description": "Invalid JSON or missing fields"},
                        "409": {"description": "Employee ID already exists"},
                    },
                },
            },
            "/employees/{employee_id}/": {
                "parameters": [{
                    "name": "employee_id",
                    "in": "path",
                    "required": True,
                    "schema": {"type": "integer", "minimum": 1},
                    "example": 1,
                }],
                "get": {
                    "summary": "Get an employee by ID",
                    "responses": {
                        "200": employee_response,
                        "404": {"description": "Employee not found"},
                    },
                },
                "put": {
                    "summary": "Replace all editable employee fields",
                    "requestBody": {
                        "required": True,
                        "content": {"application/json": {"schema": {
                            **update_schema,
                            "required": ["name", "age", "salary", "designation"],
                        }}},
                    },
                    "responses": {
                        "200": employee_response,
                        "400": {"description": "Invalid JSON, missing fields, or changed ID"},
                        "404": {"description": "Employee not found"},
                    },
                },
                "patch": {
                    "summary": "Update selected employee fields",
                    "requestBody": {
                        "required": True,
                        "content": {"application/json": {"schema": update_schema}},
                    },
                    "responses": {
                        "200": employee_response,
                        "400": {"description": "Invalid JSON, no editable fields, or changed ID"},
                        "404": {"description": "Employee not found"},
                    },
                },
                "delete": {
                    "summary": "Delete an employee",
                    "responses": {
                        "204": {"description": "Employee deleted (empty response)"},
                        "404": {"description": "Employee not found"},
                    },
                },
            },
        },
        "components": {"schemas": {"Employee": EMPLOYEE_SCHEMA}},
    })


@require_GET
def swagger_ui(request):
    return HttpResponse("""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Employee API - Swagger UI</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5.17.14/swagger-ui.css">
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5.17.14/swagger-ui-bundle.js"></script>
  <script>
    SwaggerUIBundle({url: "/openapi.json", dom_id: "#swagger-ui"});
  </script>
</body>
</html>""")