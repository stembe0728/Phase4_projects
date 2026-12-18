import logging
from contextlib import asynccontextmanager

import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.exc import SQLAlchemyError

from app.config.settings import get_settings
from app.controllers.employee_controller import router as employee_router
from app.database.connection import create_database_tables
from app.exceptions.handlers import register_exception_handlers
from app.models.employee import Employee  # noqa: F401 - registers the model metadata

logger = logging.getLogger(__name__)
settings = get_settings()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    try:
        create_database_tables()
    except SQLAlchemyError:
        logger.warning(
            "Database tables could not be initialized. The API will report database errors until MySQL is available."
        )
    yield


app = FastAPI(
    title="Employee Management System API",
    description="Backend-only CRUD API for employee records using FastAPI and MySQL.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type"],
)

register_exception_handlers(app)
app.include_router(employee_router)


@app.get("/", tags=["System"])
def root() -> dict[str, str]:
    return {"message": "Employee Management System API", "docs": "/docs"}


if __name__ == "__main__":
    uvicorn.run("app.main:app", host=settings.app_host, port=settings.app_port, reload=False)
