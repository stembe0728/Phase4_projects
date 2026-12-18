import logging

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy.exc import OperationalError, SQLAlchemyError

from app.exceptions.employee_exceptions import (
    DatabaseConnectionError,
    DatabaseTransactionError,
    EmployeeNotFoundError,
    InvalidEmployeeInputError,
)

logger = logging.getLogger(__name__)


def register_exception_handlers(app: FastAPI) -> None:
    @app.exception_handler(RequestValidationError)
    async def validation_error_handler(
        _request: Request, error: RequestValidationError
    ) -> JSONResponse:
        details = [
            {
                "location": list(item["loc"]),
                "message": item["msg"],
                "type": item["type"],
            }
            for item in error.errors()
        ]
        return JSONResponse(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            content={"detail": "Invalid request data.", "errors": details},
        )

    @app.exception_handler(EmployeeNotFoundError)
    async def not_found_handler(
        _request: Request, error: EmployeeNotFoundError
    ) -> JSONResponse:
        return JSONResponse(
            status_code=status.HTTP_404_NOT_FOUND,
            content={"detail": str(error)},
        )

    @app.exception_handler(InvalidEmployeeInputError)
    async def invalid_input_handler(
        _request: Request, error: InvalidEmployeeInputError
    ) -> JSONResponse:
        return JSONResponse(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            content={"detail": str(error)},
        )

    @app.exception_handler(DatabaseConnectionError)
    @app.exception_handler(OperationalError)
    async def database_connection_handler(_request: Request, _error: Exception) -> JSONResponse:
        logger.warning("A database connectivity error occurred.")
        return JSONResponse(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            content={"detail": "Database service is temporarily unavailable. Please try again later."},
        )

    @app.exception_handler(DatabaseTransactionError)
    @app.exception_handler(SQLAlchemyError)
    async def database_transaction_handler(_request: Request, _error: Exception) -> JSONResponse:
        logger.exception("A database transaction error occurred.")
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"detail": "The database operation could not be completed."},
        )

    @app.exception_handler(Exception)
    async def unexpected_error_handler(_request: Request, _error: Exception) -> JSONResponse:
        logger.exception("An unexpected server error occurred.")
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"detail": "An unexpected server error occurred."},
        )
