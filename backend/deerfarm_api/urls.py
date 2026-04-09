from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (DeerViewSet, ProductViewSet, CustomerViewSet, 
                    SaleViewSet, BloodlineViewSet, HarvestRecordViewSet, calendar_info,
                    login_view, logout_view, me_view, health_view,
                    account_list_create_view, account_detail_view)

router = DefaultRouter()
router.register(r'deer', DeerViewSet, basename='deer')
router.register(r'products', ProductViewSet, basename='product')
router.register(r'customers', CustomerViewSet, basename='customer')
router.register(r'sales', SaleViewSet, basename='sale')
router.register(r'bloodlines', BloodlineViewSet, basename='bloodline')
router.register(r'harvests', HarvestRecordViewSet, basename='harvest')

app_name = 'deerfarm_api'

urlpatterns = [
    path('health/', health_view, name='health'),
    path('auth/login/', login_view, name='auth-login'),
    path('auth/logout/', logout_view, name='auth-logout'),
    path('auth/me/', me_view, name='auth-me'),
    path('auth/accounts/', account_list_create_view, name='auth-accounts'),
    path('auth/accounts/<int:pk>/', account_detail_view, name='auth-account-detail'),
    path('calendar-info/', calendar_info, name='calendar-info'),
    path('', include(router.urls)),
]
