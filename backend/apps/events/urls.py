"""URL routes for the events app."""

from rest_framework.routers import DefaultRouter

from apps.events.views import EventViewSet

router = DefaultRouter(trailing_slash=False)
router.register("events", EventViewSet, basename="event")

urlpatterns = router.urls
