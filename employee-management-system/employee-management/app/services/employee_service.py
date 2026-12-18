from sqlalchemy.exc import OperationalError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.exceptions.employee_exceptions import (
    DatabaseConnectionError,
    DatabaseTransactionError,
    EmployeeNotFoundError,
)
from app.models.employee import Employee
from app.repositories.employee_repository import EmployeeRepository
from app.schemas.employee_schema import EmployeeCreate


class EmployeeService:
    def __init__(self, session: Session) -> None:
        self.session = session
        self.repository = EmployeeRepository(session)

    def get_all(self) -> list[Employee]:
        try:
            return self.repository.get_all()
        except OperationalError as error:
            raise DatabaseConnectionError from error
        except SQLAlchemyError as error:
            raise DatabaseTransactionError from error

    def get_by_id(self, eid: int) -> Employee:
        try:
            employee = self.repository.get_by_id(eid)
        except OperationalError as error:
            raise DatabaseConnectionError from error
        except SQLAlchemyError as error:
            raise DatabaseTransactionError from error
        if employee is None:
            raise EmployeeNotFoundError(eid)
        return employee

    def create(self, employee_data: EmployeeCreate) -> Employee:
        try:
            employee = self.repository.create(employee_data)
            self.session.commit()
            return employee
        except OperationalError as error:
            self.session.rollback()
            raise DatabaseConnectionError from error
        except SQLAlchemyError as error:
            self.session.rollback()
            raise DatabaseTransactionError from error

    def delete_by_id(self, eid: int) -> int:
        employee = self.get_by_id(eid)
        try:
            self.repository.delete_by_id(employee)
            self.session.commit()
            return 1
        except OperationalError as error:
            self.session.rollback()
            raise DatabaseConnectionError from error
        except SQLAlchemyError as error:
            self.session.rollback()
            raise DatabaseTransactionError from error

    def delete_all(self) -> int:
        try:
            deleted = self.repository.delete_all()
            self.session.commit()
            return deleted
        except OperationalError as error:
            self.session.rollback()
            raise DatabaseConnectionError from error
        except SQLAlchemyError as error:
            self.session.rollback()
            raise DatabaseTransactionError from error
