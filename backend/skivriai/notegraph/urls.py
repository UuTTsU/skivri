# notes/urls.py
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import NoteViewSet, GraphAPIView

router = DefaultRouter()
router.register(r"notegraph", NoteViewSet, basename="notegraph")

urlpatterns = [
    path("graph/", GraphAPIView.as_view(), name="graph"),
    path("", include(router.urls)),
]
