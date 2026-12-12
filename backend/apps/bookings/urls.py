"""URL routes for the bookings app."""

from django.urls import path

from apps.bookings.views import BookTicketsView, CancelBookingView, MyBookingsView

urlpatterns = [
    path("events/<int:event_id>/book", BookTicketsView.as_view(), name="event-book"),
    path("bookings/me", MyBookingsView.as_view(), name="my-bookings"),
    path("bookings/<int:booking_id>/cancel", CancelBookingView.as_view(), name="booking-cancel"),
]
