from django.urls import path

from .swagger import openapi_schema, swagger_ui
from .views import dashboard, employee_detail, employee_list


urlpatterns = [
    path("", dashboard),
    path("employees/", employee_list),
    path("employees/<int:employee_id>/", employee_detail),
    path("openapi.json", openapi_schema),
    path("swagger/", swagger_ui),
]