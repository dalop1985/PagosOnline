from django.urls import path
from . import views

urlpatterns = [
    path('register/', views.register_step1),
    path('verify-email/', views.verify_email),
    path('complete-registration/', views.complete_registration),
    path('me/', views.me),
    path('session/', views.session_info),
    path('password-reset/request/', views.request_password_reset),
    path('password-reset/verify/', views.verify_password_reset),
    path('login/', views.login_view),
    path('logout/', views.logout_view),
    path('csrf/', views.get_csrf_token),
]