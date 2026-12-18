import pytest

from app.exceptions.employee_exceptions import DatabaseConnectionError
from app.services.employee_service import EmployeeService


VALID_EMPLOYEE = {
    "name": "Asha Mehta",
    "age": 29,
    "salary": 75000.50,
    "design": "Backend Developer",
}


def create_employee(client):
    response = client.post("/employees", json=VALID_EMPLOYEE)
    assert response.status_code == 201
    return response.json()


def test_get_all_returns_empty_database(client):
    response = client.get("/employees")

    assert response.status_code == 200
    assert response.json() == []


def test_create_and_get_all_employees(client):
    created = create_employee(client)

    response = client.get("/employees")

    assert response.status_code == 200
    assert response.json() == [created]
    assert created["eid"] > 0


def test_get_existing_employee(client):
    created = create_employee(client)

    response = client.get(f"/employees/{created['eid']}")

    assert response.status_code == 200
    assert response.json() == created


def test_get_non_existing_employee_returns_404(client):
    response = client.get("/employees/999")

    assert response.status_code == 404
    assert "not found" in response.json()["detail"].lower()


@pytest.mark.parametrize(
    "field,value,expected_message",
    [
        ("name", "   ", "must not be empty"),
        ("age", 17, "greater than or equal to 18"),
        ("age", 101, "less than or equal to 100"),
        ("salary", 0, "greater than 0"),
        ("design", "", "must not be empty"),
    ],
)
def test_create_rejects_invalid_employee_data(client, field, value, expected_message):
    payload = {**VALID_EMPLOYEE, field: value}

    response = client.post("/employees", json=payload)

    assert response.status_code == 422
    error_text = str(response.json()).lower()
    assert expected_message.lower() in error_text


def test_rejects_non_positive_employee_id(client):
    response = client.get("/employees/0")

    assert response.status_code == 422


def test_delete_existing_employee(client):
    created = create_employee(client)

    response = client.delete(f"/employees/{created['eid']}")

    assert response.status_code == 200
    assert response.json()["deleted"] == 1
    assert client.get(f"/employees/{created['eid']}").status_code == 404


def test_delete_non_existing_employee_returns_404(client):
    response = client.delete("/employees/999")

    assert response.status_code == 404


def test_delete_all_employees(client):
    create_employee(client)
    client.post("/employees", json={**VALID_EMPLOYEE, "name": "Rohan Shah"})

    response = client.delete("/employees")

    assert response.status_code == 200
    assert response.json()["deleted"] == 2
    assert client.get("/employees").json() == []


def test_delete_all_on_empty_database_succeeds(client):
    response = client.delete("/employees")

    assert response.status_code == 200
    assert response.json()["deleted"] == 0


def test_database_connection_failure_returns_503(client, monkeypatch):
    def fail_database(_service):
        raise DatabaseConnectionError

    monkeypatch.setattr(EmployeeService, "get_all", fail_database)

    response = client.get("/employees")

    assert response.status_code == 503
    assert response.json() == {
        "detail": "Database service is temporarily unavailable. Please try again later."
    }
