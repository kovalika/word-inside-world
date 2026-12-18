from django.contrib import admin
from .models import Country, Favorite, Review

admin.site.register(Country)
admin.site.register(Review)
admin.site.register(Favorite)