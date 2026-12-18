from . import repositories


FIELDS = ("id", "name", "age", "salary", "designation")
EDITABLE_FIELDS = FIELDS[1:]


class InvalidEmployee(Exception):
    pass


class EmployeeNotFound(Exception):
    pass


class DuplicateEmployee(Exception):
    pass


def list_employees():
    return repositories.list_all()


def get_employee(employee_id):
    employee = repositories.get_by_id(employee_id)
    if employee is None:
        raise EmployeeNotFound("Employee not found.")
    return employee


def create_employee(data):
    if not isinstance(data, dict) or any(field not in data for field in FIELDS):
        raise InvalidEmployee("Required fields: id, name, age, salary, designation.")
    if type(data["id"]) is not int or data["id"] < 1:
        raise InvalidEmployee("ID must be a positive integer.")
    if repositories.get_by_id(data["id"]) is not None:
        raise DuplicateEmployee("Employee ID already exists.")
    return repositories.add({field: data[field] for field in FIELDS})


def update_employee(employee_id, data, partial=False):
    employee = get_employee(employee_id)
    if not isinstance(data, dict):
        raise InvalidEmployee("Send a valid JSON object.")
    if "id" in data and (type(data["id"]) is not int or data["id"] != employee_id):
        raise InvalidEmployee("Employee ID cannot be changed.")
    if not partial and any(field not in data for field in EDITABLE_FIELDS):
        raise InvalidEmployee("PUT requires name, age, salary, designation.")
    if not any(field in data for field in EDITABLE_FIELDS):
        raise InvalidEmployee("Provide at least one editable field.")
    employee.update({field: data[field] for field in EDITABLE_FIELDS if field in data})
    updated = repositories.update(employee)
    if updated is None:
        raise EmployeeNotFound("Employee not found.")
    return updated


def delete_employee(employee_id):
    if not repositories.delete(employee_id):
        raise EmployeeNotFound("Employee not found.")