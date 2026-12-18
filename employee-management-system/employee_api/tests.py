from django.test import SimpleTestCase

from . import repositories, services


class EmployeeEndpointTests(SimpleTestCase):
    def setUp(self):
        repositories.clear()
        self.addCleanup(repositories.clear)

    def test_get_empty_list(self):
        response = self.client.get("/employees/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), [])

    def test_dashboard_is_available(self):
        response = self.client.get("/")
        self.assertContains(response, "Employee directory")
        self.assertContains(response, 'id="employee-form"')
        self.assertContains(response, 'id="employee-rows"')

    def test_post_employee_then_get_list(self):
        employee = {
            "id": 1,
            "name": "Alex",
            "age": 28,
            "salary": 50000,
            "designation": "Developer",
        }
        response = self.client.post(
            "/employees/", employee, content_type="application/json"
        )
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json(), employee)
        self.assertEqual(self.client.get("/employees/").json(), [employee])

    def test_missing_fields_are_rejected(self):
        response = self.client.post(
            "/employees/", {"name": "Alex"}, content_type="application/json"
        )
        self.assertEqual(response.status_code, 400)
        self.assertEqual(repositories.list_all(), [])

    def test_invalid_json_is_rejected(self):
        response = self.client.post(
            "/employees/", "not json", content_type="application/json"
        )
        self.assertEqual(response.status_code, 400)

    def test_non_object_json_is_rejected(self):
        response = self.client.post(
            "/employees/", [], content_type="application/json"
        )
        self.assertEqual(response.status_code, 400)

    def test_other_methods_are_not_allowed(self):
        self.assertEqual(self.client.delete("/employees/").status_code, 405)

    def test_complete_crud_lifecycle(self):
        employee = {
            "id": 1, "name": "Alex", "age": 28,
            "salary": 50000, "designation": "Developer",
        }
        self.assertEqual(self.client.post(
            "/employees/", employee, content_type="application/json"
        ).status_code, 201)
        self.assertEqual(self.client.get("/employees/1/").json(), employee)

        replacement = {
            "name": "Alex Smith", "age": 29,
            "salary": 60000, "designation": "Senior Developer",
        }
        response = self.client.put(
            "/employees/1/", replacement, content_type="application/json"
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"id": 1, **replacement})

        response = self.client.patch(
            "/employees/1/", {"salary": 65000}, content_type="application/json"
        )
        self.assertEqual(response.status_code, 200)
        expected = {"id": 1, **replacement, "salary": 65000}
        self.assertEqual(response.json(), expected)
        self.assertEqual(self.client.get("/employees/").json(), [expected])

        response = self.client.delete("/employees/1/")
        self.assertEqual(response.status_code, 204)
        self.assertEqual(response.content, b"")
        self.assertEqual(self.client.get("/employees/1/").status_code, 404)
        self.assertEqual(self.client.get("/employees/").json(), [])

    def test_missing_employee_returns_404(self):
        for method in ("get", "put", "patch", "delete"):
            with self.subTest(method=method):
                response = getattr(self.client, method)("/employees/999/")
                self.assertEqual(response.status_code, 404)

    def test_invalid_or_duplicate_ids_are_rejected(self):
        employee = {
            "id": 1, "name": "Alex", "age": 28,
            "salary": 50000, "designation": "Developer",
        }
        for invalid_id in ("1", True, 0, -1, 1.5, None):
            with self.subTest(employee_id=invalid_id):
                response = self.client.post(
                    "/employees/", {**employee, "id": invalid_id},
                    content_type="application/json",
                )
                self.assertEqual(response.status_code, 400)
        repositories.add(employee)
        response = self.client.post(
            "/employees/", employee, content_type="application/json"
        )
        self.assertEqual(response.status_code, 409)
        self.assertEqual(len(repositories.list_all()), 1)

    def test_invalid_updates_do_not_change_employee(self):
        original = {
            "id": 1, "name": "Alex", "age": 28,
            "salary": 50000, "designation": "Developer",
        }
        repositories.add(original)
        for method, data in (
            ("put", {"name": "Incomplete"}),
            ("patch", {"id": 2, "name": "Changed"}),
            ("patch", {"id": True, "name": "Changed"}),
            ("patch", {}),
            ("patch", {"unknown": "value"}),
            ("patch", []),
            ("put", "invalid json"),
            ("patch", "invalid json"),
        ):
            with self.subTest(method=method, data=data):
                response = getattr(self.client, method)(
                    "/employees/1/", data, content_type="application/json"
                )
                self.assertEqual(response.status_code, 400)
                self.assertEqual(repositories.list_all(), [original])

    def test_missing_employee_takes_precedence_over_invalid_json(self):
        response = self.client.patch(
            "/employees/999/", "invalid json", content_type="application/json"
        )
        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.json(), {"error": "Employee not found."})

    def test_service_crud_without_http(self):
        employee = {
            "id": 1, "name": "Alex", "age": 28,
            "salary": 50000, "designation": "Developer",
        }
        self.assertEqual(services.create_employee(employee), employee)
        self.assertEqual(services.get_employee(1), employee)
        updated = services.update_employee(1, {"salary": 60000}, partial=True)
        self.assertEqual(updated["salary"], 60000)
        self.assertEqual(services.list_employees(), [updated])
        services.delete_employee(1)
        self.assertEqual(services.list_employees(), [])
        with self.assertRaises(services.EmployeeNotFound):
            services.get_employee(1)

    def test_service_validation_does_not_mutate_storage(self):
        with self.assertRaises(services.InvalidEmployee):
            services.create_employee({"id": 1})
        self.assertEqual(repositories.list_all(), [])
        employee = {
            "id": 1, "name": "Alex", "age": 28,
            "salary": 50000, "designation": "Developer",
        }
        services.create_employee(employee)
        with self.assertRaises(services.DuplicateEmployee):
            services.create_employee(employee)
        with self.assertRaises(services.InvalidEmployee):
            services.update_employee(1, {"id": 2}, partial=True)
        self.assertEqual(repositories.list_all(), [employee])

    def test_repository_returns_copies(self):
        employee = {
            "id": 1, "name": "Alex", "age": 28,
            "salary": 50000, "designation": "Developer",
        }
        created = repositories.add(employee)
        employee["name"] = "Changed input"
        created["name"] = "Changed result"
        retrieved = repositories.get_by_id(1)
        retrieved["name"] = "Changed lookup"
        listed = repositories.list_all()
        listed[0]["name"] = "Changed list"
        listed.clear()
        self.assertEqual(repositories.get_by_id(1)["name"], "Alex")
        updated = repositories.update({**employee, "name": "Updated"})
        updated["name"] = "Changed update result"
        self.assertEqual(repositories.get_by_id(1)["name"], "Updated")

    def test_repository_missing_operations(self):
        self.assertIsNone(repositories.get_by_id(999))
        self.assertIsNone(repositories.update({"id": 999}))
        self.assertFalse(repositories.delete(999))

    def test_post_to_detail_is_not_allowed(self):
        self.assertEqual(self.client.post("/employees/1/").status_code, 405)

    def test_openapi_documents_employee_operations(self):
        response = self.client.get("/openapi.json")
        self.assertEqual(response.status_code, 200)
        schema = response.json()
        operations = schema["paths"]["/employees/"]
        self.assertEqual(set(operations), {"get", "post"})
        self.assertIn("201", operations["post"]["responses"])
        self.assertIn("409", operations["post"]["responses"])
        detail = schema["paths"]["/employees/{employee_id}/"]
        self.assertEqual(set(detail), {"parameters", "get", "put", "patch", "delete"})
        self.assertIn("204", detail["delete"]["responses"])
        self.assertEqual(detail["parameters"][0]["name"], "employee_id")
        self.assertEqual(
            schema["components"]["schemas"]["Employee"]["required"],
            ["id", "name", "age", "salary", "designation"],
        )

    def test_swagger_ui_loads_schema(self):
        response = self.client.get("/swagger/")
        self.assertContains(response, "SwaggerUIBundle")
        self.assertContains(response, 'url: "/openapi.json"')