_employees = []


def list_all():
    return [employee.copy() for employee in _employees]


def get_by_id(employee_id):
    employee = next(
        (employee for employee in _employees if employee["id"] == employee_id), None
    )
    return employee.copy() if employee is not None else None


def add(employee):
    _employees.append(employee.copy())
    return employee.copy()


def update(employee):
    for index, stored_employee in enumerate(_employees):
        if stored_employee["id"] == employee["id"]:
            _employees[index] = employee.copy()
            return employee.copy()
    return None


def delete(employee_id):
    for index, employee in enumerate(_employees):
        if employee["id"] == employee_id:
            del _employees[index]
            return True
    return False


def clear():
    _employees.clear()