from fastapi import HTTPException, status
from postgrest import APIResponse


def first_row(result: APIResponse, *, detail: str = "Record not found") -> dict:
    """PostgREST insert/update chains return a list; .single() is not available there."""
    if not result.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=detail)
    return result.data[0]
