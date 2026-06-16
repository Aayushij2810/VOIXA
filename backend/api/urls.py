from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'places', views.PlaceViewSet, basename='place')

urlpatterns = [
    # Authentication endpoints
    path('auth/register/', views.register, name='register'),
    path('auth/login/', views.login_view, name='login'),
    path('auth/logout/', views.logout_view, name='logout'),
    path('auth/me/', views.current_user, name='current_user'),
    path('auth/reset-password/', views.reset_password, name='reset_password'),
    path('auth/verify-reset-code/', views.verify_reset_code, name='verify_reset_code'),
    path('auth/reset-password-confirm/', views.reset_password_confirm, name='reset_password_confirm'),
    path('auth/update-profile/', views.update_profile, name='update_profile'),
    path('auth/settings/', views.get_settings, name='get_settings'),
    path('auth/change-password/', views.change_password, name='change_password'),
    path('auth/delete-account/', views.delete_account, name='delete_account'),
    
    # Place endpoints (via ViewSet)
    path('', include(router.urls)),
    
    # Review posting endpoint
    path('places/post-review/', views.post_review, name='post_review'),
    path('places/share/', views.share_place, name='share_place'),
    
    # User search and public profile
    path('users/search/', views.search_users, name='search_users'),
    path('users/<int:user_id>/', views.current_user, name='get_user'),
    path('users/<int:user_id>/profile/', views.get_user_public_profile, name='get_user_public_profile'),  # Reuse current_user for now
    
    # Friends endpoints
    path('friends/request/', views.send_friend_request, name='send_friend_request'),
    path('friends/accept/<str:request_id>/', views.accept_friend_request, name='accept_friend_request'),
    path('friends/', views.get_friends, name='get_friends'),
    path('friends/requests/', views.get_friend_requests, name='get_friend_requests'),
    path('friends/requests/sent/', views.get_requests_sent, name='get_requests_sent'),
    path('friends/followers/', views.get_followers, name='get_followers'),
    path('friends/remove/<int:user_id>/', views.remove_friend, name='remove_friend'),
    
    # Messages endpoints
    path('messages/send/', views.send_message, name='send_message'),
    path('messages/', views.get_messages, name='get_messages'),
    path('messages/chats/', views.get_chats, name='get_chats'),
]


