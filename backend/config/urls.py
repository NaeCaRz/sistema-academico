"""
URL configuration for config project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.0/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from academia import views
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from academia.views import UserProfileView
from academia.views import KPIDashboardView
from academia.views import AttendanceMatrixView
from academia.views import TareaViewSet, EntregaViewSet


urlpatterns = [
    path('admin/', admin.site.urls),

    path('api/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]
router = DefaultRouter()
router.register(r'estudiantes', views.EstudianteViewSet)
router.register(r'calificaciones', views.CalificacionViewSet)
router.register(r'asistencias', views.AsistenciaViewSet)
router.register(r'usuarios', views.UserViewSet)
router.register(r'asignaturas', views.AsignaturaViewSet)
router.register(r'carreras', views.CarreraViewSet)
router.register(r'matriculas', views.MatriculaViewSet)
router.register(r'periodos', views.PeriodoAcademicoViewSet)
router.register(r'observaciones', views.ObservacionViewSet)
router.register(r'tareas', TareaViewSet)
router.register(r'entregas', EntregaViewSet)


urlpatterns = [
    path('admin/', admin.site.urls),
     path('api/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/', include(router.urls)),
    path('api/auth/', include('rest_framework.urls')), # Para login desde la interfaz navegable de DRF
    path('api/user/profile/', UserProfileView.as_view(), name='user-profile'),
    path('api/kpi-dashboard/', KPIDashboardView.as_view(), name='kpi-dashboard'),
    path('api/attendance-matrix/', AttendanceMatrixView.as_view(), name='attendance-matrix'),
] 