from django.urls import path
from .views import CountryDetailView, CountryListView, CountryReviewListCreateView, FavoriteListView, FavoriteToggleDeleteView

urlpatterns = [
    path('countries/', CountryListView.as_view(), name='country-list'),
    path('countries/<int:pk>/', CountryDetailView.as_view(), name='country-detail'),
    path(
        'countries/<int:country_id>/reviews/',
        CountryReviewListCreateView.as_view(),
        name='country-reviews',
    ),
    path('favorites/', FavoriteListView.as_view(), name='favorite-list'),
    path(
        'favorites/<int:country_id>/',
        FavoriteToggleDeleteView.as_view(),
        name='favorite-detail',
    ),
]