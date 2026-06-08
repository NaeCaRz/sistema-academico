from rest_framework import viewsets, permissions, filters
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.decorators import action
from django.utils import timezone
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from django.contrib.auth import get_user_model
from rest_framework import generics
from .models import Estudiante, Calificacion, Asistencia, Observacion, Asignatura, Carrera, PeriodoAcademico, Matricula, Tarea, Grupo, Entrega
from .serializers import (
    EstudianteSerializer, CalificacionSerializer, AsistenciaSerializer,
    ObservacionSerializer, AsignaturaSerializer, CarreraSerializer, PeriodoAcademicoSerializer,
    TareaSerializer, UserSerializer, MatriculaSerializer, GrupoSerializer, EntregaSerializer
)
from .permissions import IsAdmin, IsTeacher, IsAdminOrTeacher
from django.db.models import Count, Q
from .models import Asistencia
from datetime import timedelta
from django_filters.rest_framework import DjangoFilterBackend


User = get_user_model()

# ========== VISTAS PARA EL LOGIN Y PERFIL ==========
class UserProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)

# ========== VIEWSETS CON FILTRADO POR ROL ==========
# En views.py
class EstudianteViewSet(viewsets.ModelViewSet):
    queryset = Estudiante.objects.all()
    serializer_class = EstudianteSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = None  # Desactiva paginación (opcional)
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['nombre', 'apellidos', 'matricula']
    ordering_fields = ['nombre', 'matricula']

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Estudiante.objects.all()
        elif user.role == 'teacher':
            # Aquí puedes filtrar por estudiantes de sus asignaturas si tienes relación
            # Por ahora devuelve todos (o ninguno)
            return Estudiante.objects.none()
        return Estudiante.objects.none()

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            self.permission_classes = [IsAdmin]
        return super().get_permissions()

class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAdmin]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['username', 'email']
    pagination_class = None

class CalificacionViewSet(viewsets.ModelViewSet):
    queryset = Calificacion.objects.all()
    serializer_class = CalificacionSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['estudiante', 'asignatura', 'periodo']
    pagination_class = None

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Calificacion.objects.all()
        elif user.role == 'teacher':
            return Calificacion.objects.filter(asignatura__profesor=user)
        elif user.role == 'student':
            try:
                estudiante = Estudiante.objects.get(user=user)
                return Calificacion.objects.filter(estudiante=estudiante)
            except Estudiante.DoesNotExist:
                return Calificacion.objects.none()
        return Calificacion.objects.none()

# ========== MatriculaViewSet (corregido, al mismo nivel) ==========
class MatriculaViewSet(viewsets.ModelViewSet):
    queryset = Matricula.objects.all()
    serializer_class = MatriculaSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = None 
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['asignatura', 'periodo', 'estudiante']

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Matricula.objects.all()
        elif user.role == 'teacher':
            return Matricula.objects.filter(asignatura__profesor=user)
        elif user.role == 'student':
            estudiante = Estudiante.objects.get(user=user)
            return Matricula.objects.filter(estudiante=estudiante)
        return Matricula.objects.none()
    


class AsistenciaViewSet(viewsets.ModelViewSet):
    queryset = Asistencia.objects.all()   # ← Línea obligatoria
    serializer_class = AsistenciaSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = None
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['estudiante', 'asignatura', 'fecha']

    def get_queryset(self):
        # Si necesitas filtrar por rol, puedes mantener este método.
        # El atributo `queryset` es necesario solo para el router.
        user = self.request.user
        if user.role == 'admin':
            return Asistencia.objects.all()
        elif user.role == 'teacher':
            return Asistencia.objects.filter(asignatura__profesor=user)
        elif user.role == 'student':
            estudiante = Estudiante.objects.get(user=user)
            return Asistencia.objects.filter(estudiante=estudiante)
        return Asistencia.objects.none()
    

class AttendanceMatrixView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        if user.role == 'admin':
            estudiantes = Estudiante.objects.all()
            asignaturas = Asignatura.objects.all()
        elif user.role == 'teacher':
            asignaturas = Asignatura.objects.filter(profesor=user)
            estudiantes = Estudiante.objects.filter(asignatura__in=asignaturas).distinct()
        else:
            return Response([])

        rows = []
        for est in estudiantes:
            row = {'estudiante': f"{est.nombre} {est.apellidos}", 'asignaturas': []}
            for asig in asignaturas:
                total = Asistencia.objects.filter(estudiante=est, asignatura=asig).count()
                presentes = Asistencia.objects.filter(estudiante=est, asignatura=asig, estado='presente').count()
                porcentaje = round((presentes / total * 100) if total else 0)
                row['asignaturas'].append(porcentaje)
            rows.append(row)

        columns = [{'nombre': a.nombre} for a in asignaturas]
        return Response({'columns': columns, 'rows': rows})
    
class ObservacionViewSet(viewsets.ModelViewSet):
    queryset = Observacion.objects.all()
    serializer_class = ObservacionSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = None
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['estudiante', 'categoria']

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Observacion.objects.all()
        elif user.role == 'teacher':
            return Observacion.objects.filter(docente=user)
        elif user.role == 'student':
            estudiante = Estudiante.objects.get(user=user)
            return Observacion.objects.filter(estudiante=estudiante)
        return Observacion.objects.none()

    def perform_create(self, serializer):
        serializer.save(docente=self.request.user)
     
    @action(detail=False, methods=['get'], url_path='resumen')
    def resumen(self, request):
        hoy = timezone.now().date()
        semana_actual = hoy - timedelta(days=7)
        semana_anterior = semana_actual - timedelta(days=7)

        actual = self.get_queryset().filter(fecha__date__gte=semana_actual).count()
        anterior = self.get_queryset().filter(fecha__date__range=[semana_anterior, semana_actual]).count()

        porcentaje = 0
        if anterior > 0:
            porcentaje = round(((actual - anterior) / anterior) * 100)

        estudiantes_riesgo = self.get_queryset().filter(
            riesgo='CRITICO', fecha__date__gte=semana_actual
        ).values('estudiante').distinct().count()

        return Response({
            'total_semana': actual,
            'porcentaje_cambio': porcentaje,
            'estudiantes_en_riesgo': estudiantes_riesgo,
        })

class TareaViewSet(viewsets.ModelViewSet):
    queryset = Tarea.objects.all()
    serializer_class = TareaSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = None

    def get_queryset(self):
        if self.request.user.role == 'admin':
            return Tarea.objects.all()
        elif self.request.user.role == 'teacher':
            return Tarea.objects.filter(asignatura__profesor=self.request.user)
        elif self.request.user.role == 'student':
            estudiante = Estudiante.objects.get(user=self.request.user)
            return Tarea.objects.filter(asignatura__in=estudiante.calificaciones.values('asignatura'))
        return Tarea.objects.none()

    def perform_create(self, serializer):
        serializer.save(creada_por=self.request.user)

class EntregaViewSet(viewsets.ModelViewSet):
    queryset = Entrega.objects.all()
    serializer_class = EntregaSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = None  # o mantén la paginación por defecto si prefieres
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['tarea', 'estudiante', 'estado']
    search_fields = ['estudiante__nombre', 'estudiante__apellidos', 'tarea__titulo']
    ordering_fields = ['fecha_entrega', 'calificacion']

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Entrega.objects.all()
        elif user.role == 'teacher':
            # Profesor: entregas de tareas de sus asignaturas
            return Entrega.objects.filter(tarea__asignatura__profesor=user)
        elif user.role == 'student':
            # Estudiante: solo sus propias entregas
            try:
                estudiante = Estudiante.objects.get(user=user)
                return Entrega.objects.filter(estudiante=estudiante)
            except Estudiante.DoesNotExist:
                return Entrega.objects.none()
        return Entrega.objects.none()

    def perform_create(self, serializer):
        # Si el estudiante no se envía, intenta asignarlo automáticamente
        if not serializer.validated_data.get('estudiante') and self.request.user.role == 'student':
            estudiante = Estudiante.objects.get(user=self.request.user)
            serializer.save(estudiante=estudiante)
        else:
            serializer.save()


# ========== VISTAS PARA KPIs ==========
class KPIDashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        if user.role == 'admin':
            total_students = Estudiante.objects.count()
            total_teachers = User.objects.filter(role='teacher').count()
            total_courses = Asignatura.objects.count()
            early_alerts = Calificacion.objects.filter(nota__lt=60).count()
            data = {
                'total_students': total_students,
                'total_teachers': total_teachers,
                'total_courses': total_courses,
                'attendance_rate': 92.8,
                'early_alerts': early_alerts,
                'trend': '+2.4% vs mes ant.',
            }
        elif user.role == 'teacher':
            courses = Asignatura.objects.filter(profesor=user)
            total_students = Estudiante.objects.filter(asignatura__in=courses).distinct().count()
            total_courses = courses.count()
            data = {
                'total_students': total_students,
                'total_courses': total_courses,
                'pending_tasks': 8,
                'attendance_rate': 87.5,
            }
        elif user.role == 'student':
            try:
                estudiante = Estudiante.objects.get(user=user)
                attendance_count = Asistencia.objects.filter(estudiante=estudiante, estado='presente').count()
                total_classes = Asistencia.objects.filter(estudiante=estudiante).count()
                attendance_rate = round((attendance_count / total_classes * 100) if total_classes else 0, 1)
                data = {
                    'attendance_rate': attendance_rate,
                    'pending_tasks': 3,
                    'next_exam': '15 jun 2026',
                }
            except Estudiante.DoesNotExist:
                data = {}
        else:
            data = {}
        return Response(data)

# ========== OTROS VIEWSETS ==========
class AsignaturaViewSet(viewsets.ModelViewSet):
    queryset = Asignatura.objects.all()
    serializer_class = AsignaturaSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = None
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['nombre', 'codigo']
    ordering_fields = ['nombre', 'creditos']
     
    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Asignatura.objects.all()
        elif user.role == 'teacher':
            return Asignatura.objects.filter(profesor=user)
        return Asignatura.objects.none()

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            self.permission_classes = [IsAdmin]
        return super().get_permissions()
    
class CarreraViewSet(viewsets.ModelViewSet):
    queryset = Carrera.objects.all()
    serializer_class = CarreraSerializer
    permission_classes = [IsAdmin]  # solo admin puede ver/editar carreras
    pagination_class = None

class PeriodoAcademicoViewSet(viewsets.ModelViewSet):
    queryset = PeriodoAcademico.objects.all()
    serializer_class = PeriodoAcademicoSerializer
    permission_classes = [IsAdmin]
    pagination_class = None

class GrupoListAPIView(generics.ListAPIView):
    queryset = Grupo.objects.all()
    serializer_class = GrupoSerializer
