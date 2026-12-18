from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, field_validator


NonEmptyText = Annotated[str, Field(min_length=1, max_length=120)]


class EmployeeCreate(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    name: NonEmptyText = Field(..., description="Employee full name")
    age: int = Field(..., ge=18, le=100, description="Age from 18 to 100")
    salary: float = Field(..., gt=0, allow_inf_nan=False, description="Positive salary")
    design: NonEmptyText = Field(..., description="Employee designation")

    @field_validator("name", "design", mode="before")
    @classmethod
    def value_must_not_be_blank(cls, value: object) -> object:
        if isinstance(value, str):
            value = value.strip()
            if not value:
                raise ValueError("must not be empty or whitespace")
        return value


class EmployeeResponse(EmployeeCreate):
    model_config = ConfigDict(from_attributes=True)

    eid: int = Field(..., gt=0, description="Positive employee ID")


class DeleteResponse(BaseModel):
    message: str
    deleted: int | None = None
