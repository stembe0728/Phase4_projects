import json
from functools import wraps

from django.http import HttpResponse, JsonResponse
from django.shortcuts import render
from django.views.decorators.http import require_http_methods

from . import services


def employee_errors(view):
    @wraps(view)
    def wrapped(request, *args, **kwargs):
        try:
            return view(request, *args, **kwargs)
        except services.InvalidEmployee as error:
            return JsonResponse({"error": str(error)}, status=400)
        except services.EmployeeNotFound as error:
            return JsonResponse({"error": str(error)}, status=404)
        except services.DuplicateEmployee as error:
            return JsonResponse({"error": str(error)}, status=409)
    return wrapped


def read_json(request):
    try:
        return json.loads(request.body)
    except (ValueError, UnicodeDecodeError) as error:
        raise services.InvalidEmployee("Send a valid JSON object.") from error


@require_http_methods(["GET"])
def dashboard(request):
    return render(request, "employees.html")


@require_http_methods(["GET", "POST"])
@employee_errors
def employee_list(request):
    if request.method == "GET":
        return JsonResponse(services.list_employees(), safe=False)
    employee = services.create_employee(read_json(request))
    return JsonResponse(employee, status=201)


@require_http_methods(["GET", "PUT", "PATCH", "DELETE"])
@employee_errors
def employee_detail(request, employee_id):
    employee = services.get_employee(employee_id)

    if request.method == "GET":
        return JsonResponse(employee)

    if request.method == "DELETE":
        services.delete_employee(employee_id)
        return HttpResponse(status=204)

    employee = services.update_employee(
        employee_id, read_json(request), partial=request.method == "PATCH"
    )
    return JsonResponse(employee)