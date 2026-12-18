from pathlib import Path


SECRET_KEY = "local-demo-only-not-for-production"
DEBUG = True
ALLOWED_HOSTS = ["localhost", "127.0.0.1"]
ROOT_URLCONF = "employee_api.urls"
INSTALLED_APPS = []
MIDDLEWARE = []
TEMPLATES = [{
	"BACKEND": "django.template.backends.django.DjangoTemplates",
	"DIRS": [Path(__file__).resolve().parent / "templates"],
	"APP_DIRS": False,
	"OPTIONS": {},
}]