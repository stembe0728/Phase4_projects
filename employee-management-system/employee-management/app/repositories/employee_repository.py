from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.models.employee import Employee
from app.schemas.employee_schema import EmployeeCreate


class EmployeeRepository:
    def __init__(self, session: Session) -> None:
        self.session = session

    def get_all(self) -> list[Employee]:
        statement = select(Employee).order_by(Employee.eid)
        return list(self.session.scalars(statement).all())

    def get_by_id(self, eid: int) -> Employee | None:
        return self.session.get(Employee, eid)

    def create(self, employee_data: EmployeeCreate) -> Employee:
        employee = Employee(**employee_data.model_dump())
        self.session.add(employee)
        self.session.flush()
        self.session.refresh(employee)
        return employee

    def delete_by_id(self, employee: Employee) -> None:
        self.session.delete(employee)

    def delete_all(self) -> int:
        result = self.session.execute(delete(Employee))
        return result.rowcount or 0
