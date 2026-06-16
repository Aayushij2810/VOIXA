from django.contrib import admin
from .models import Place


@admin.register(Place)
class PlaceAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'name', 'latitude', 'longitude', 'is_private', 'created_at']
    list_filter = ['is_private', 'created_at']
    search_fields = ['user__username', 'name', 'note']
    readonly_fields = ['created_at', 'updated_at']


