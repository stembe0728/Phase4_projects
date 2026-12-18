class EmployeeNotFoundError(Exception):
    def __init__(self, eid: int) -> None:
        self.eid = eid
        super().__init__(f"Employee with ID {eid} was not found.")


class InvalidEmployeeInputError(Exception):
    """Raised when employee data fails a business rule."""


class DatabaseConnectionError(Exception):
    """Raised when the database cannot be reached."""


class DatabaseTransactionError(Exception):
    """Raised when a database transaction cannot be completed."""
