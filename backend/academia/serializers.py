from rest_framework import serializers
from django.contrib.auth import get_user_model
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .models import Estudiante, Calificacion, Asistencia, Observacion, Asignatura, Carrera, PeriodoAcademico
from .models import Tarea, Entrega, Matricula, Grupo
from django_typomatic import ts_interface, generate_ts

User = get_user_model()

# ========== SERIALIZADOR DE USUARIO ==========
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'role']

# ========== SERIALIZADORES DE MODELOS ==========
@ts_interface()
class EstudianteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Estudiante
        fields = ['id', 'user', 'matricula', 'nombre', 'apellidos', 'email', 
                  'carrera', 'ano_ingreso', 'grupo', 'activo', 'riesgo']  # ← añade riesgo

@ts_interface()
class CalificacionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Calificacion
        fields = '__all__'

    def validate(self, data):
     estudiante = data.get('estudiante')
     asignatura = data.get('asignatura')
     periodo = data.get('periodo')
     if not Matricula.objects.filter(estudiante=estudiante, asignatura=asignatura, periodo=periodo).exists():
        raise serializers.ValidationError("El estudiante no está matriculado en esta asignatura para el período seleccionado.")
     return data

@ts_interface()
class AsistenciaSerializer(serializers.ModelSerializer):
    estudiante_nombre = serializers.CharField(source='estudiante.nombre', read_only=True)
    asignatura_nombre = serializers.CharField(source='asignatura.nombre', read_only=True)

    class Meta:
        model = Asistencia
        fields = ['id', 'estudiante', 'estudiante_nombre', 'asignatura', 'asignatura_nombre', 
                  'fecha', 'estado', 'justificado']

@ts_interface()
class ObservacionSerializer(serializers.ModelSerializer):
    estudiante_nombre = serializers.CharField(source='estudiante.nombre', read_only=True)
    estudiante_apellidos = serializers.CharField(source='estudiante.apellidos', read_only=True)
    estudiante_grupo = serializers.CharField(source='estudiante.grupo.nombre', read_only=True)  # si tienes grupo
    docente_nombre = serializers.CharField(source='docente.get_full_name', read_only=True)
    fecha_formateada = serializers.SerializerMethodField()

    class Meta:
        model = Observacion
        fields = ['id', 'estudiante', 'estudiante_nombre', 'estudiante_apellidos', 'estudiante_grupo',
                  'docente', 'docente_nombre', 'fecha', 'fecha_formateada', 'categoria', 'descripcion', 'riesgo']
        read_only_fields = ['id', 'fecha']

    def get_fecha_formateada(self, obj):
        return obj.fecha.strftime('%b %d, %Y')


@ts_interface()
class AsignaturaSerializer(serializers.ModelSerializer):
    carrera = serializers.PrimaryKeyRelatedField(queryset=Carrera.objects.all())
    carrera_nombre = serializers.CharField(source='carrera.nombre', read_only=True)

    class Meta:
        model = Asignatura
        fields = ['id', 'codigo', 'nombre', 'creditos', 'carrera', 'carrera_nombre']

@ts_interface()
class GrupoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Grupo
        fields = ['id', 'nombre']

@ts_interface()
class CarreraSerializer(serializers.ModelSerializer):
    class Meta:
        model = Carrera
        fields = '__all__'

@ts_interface()
class PeriodoAcademicoSerializer(serializers.ModelSerializer):
    class Meta:
        model = PeriodoAcademico
        fields = '__all__'

@ts_interface()
class TareaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tarea
        fields = '__all__'
        read_only_fields = ('creada_por',)

@ts_interface()
class EntregaSerializer(serializers.ModelSerializer):
    estudiante_nombre = serializers.CharField(source='estudiante.nombre', read_only=True)
    estudiante_apellidos = serializers.CharField(source='estudiante.apellidos', read_only=True)
    tarea_titulo = serializers.CharField(source='tarea.titulo', read_only=True)

    class Meta:
        model = Entrega
        fields = '__all__'

@ts_interface()
class MatriculaSerializer(serializers.ModelSerializer):
    estudiante_nombre = serializers.CharField(source='estudiante.nombre', read_only=True)
    estudiante_apellidos = serializers.CharField(source='estudiante.apellidos', read_only=True)

    class Meta:
        model = Matricula
        fields = ['id', 'estudiante', 'estudiante_nombre', 'estudiante_apellidos', 
                  'asignatura', 'periodo', 'fecha_matricula']
        
# ========== SERIALIZADOR PERSONALIZADO PARA JWT (incluye rol) ==========
class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token['role'] = user.role
        return token
    
