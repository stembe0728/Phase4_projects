from typing import Annotated

from fastapi import APIRouter, Depends, Path, status
from sqlalchemy.orm import Session

from app.dependencies.database import get_database_session
from app.schemas.employee_schema import DeleteResponse, EmployeeCreate, EmployeeResponse
from app.services.employee_service import EmployeeService

router = APIRouter(prefix="/employees", tags=["Employees"])


def get_employee_service(
    session: Annotated[Session, Depends(get_database_session)],
) -> EmployeeService:
    return EmployeeService(session)


@router.get("", response_model=list[EmployeeResponse], status_code=status.HTTP_200_OK)
def get_all_employees(
    service: Annotated[EmployeeService, Depends(get_employee_service)],
) -> list[EmployeeResponse]:
    return service.get_all()


@router.post("", response_model=EmployeeResponse, status_code=status.HTTP_201_CREATED)
def create_employee(
    employee: EmployeeCreate,
    service: Annotated[EmployeeService, Depends(get_employee_service)],
) -> EmployeeResponse:
    return service.create(employee)


@router.get("/{eid}", response_model=EmployeeResponse, status_code=status.HTTP_200_OK)
def get_employee(
    eid: Annotated[int, Path(gt=0, description="Positive employee ID")],
    service: Annotated[EmployeeService, Depends(get_employee_service)],
) -> EmployeeResponse:
    return service.get_by_id(eid)


@router.delete("", response_model=DeleteResponse, status_code=status.HTTP_200_OK)
def delete_all_employees(
    service: Annotated[EmployeeService, Depends(get_employee_service)],
) -> DeleteResponse:
    deleted = service.delete_all()
    return DeleteResponse(message="All employees deleted successfully.", deleted=deleted)


@router.delete("/{eid}", response_model=DeleteResponse, status_code=status.HTTP_200_OK)
def delete_employee(
    eid: Annotated[int, Path(gt=0, description="Positive employee ID")],
    service: Annotated[EmployeeService, Depends(get_employee_service)],
) -> DeleteResponse:
    service.delete_by_id(eid)
    return DeleteResponse(message=f"Employee {eid} deleted successfully.", deleted=1)
