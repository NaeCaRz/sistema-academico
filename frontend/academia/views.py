from django.shortcuts import render

from rest_framework import viewsets, permissions, filters
from django_filters.rest_framework import DjangoFilterBackend
from .models import Estudiante, Calificacion, Asistencia, Observacion, Asignatura, Carrera, PeriodoAcademico
from .serializers import (EstudianteSerializer, CalificacionSerializer, AsistenciaSerializer, ObservacionSerializer, AsignaturaSerializer, CarreraSerializer, PeriodoAcademicoSerializer)
from .permissions import EsDocenteOPermiso # Un ejemplo de permiso personalizado

class EstudianteViewSet(viewsets.ModelViewSet):
    queryset = Estudiante.objects.all()
    serializer_class = EstudianteSerializer
    permission_classes = [permissions.IsAuthenticated] # Solo usuarios logueados
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['carrera', 'grupo', 'activo']
    search_fields = ['nombre', 'apellidos', 'matricula']
    ordering_fields = ['nombre', 'matricula']

class CalificacionViewSet(viewsets.ModelViewSet):
    queryset = Calificacion.objects.all()
    serializer_class = CalificacionSerializer
    permission_classes = [permissions.IsAuthenticated, EsDocenteOPermiso] # Ejemplo de permisos anidados
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['estudiante', 'asignatura', 'periodo']