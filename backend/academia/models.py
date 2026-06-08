from django.db import models
from django.conf import settings
from django.core.validators import MinValueValidator, MaxValueValidator
from django.contrib.auth.models import AbstractUser

class Carrera(models.Model):
    nombre = models.CharField(max_length=100)
    codigo = models.CharField(max_length=20, unique=True)

    def __str__(self):
        return self.nombre
    
class Grupo(models.Model):
    """
    Representa un grupo/clase de estudiantes.
    Ej: 'Ingeniería 4A', 'Matemáticas 3B'
    """
    nombre = models.CharField(max_length=50, unique=True)
    año = models.IntegerField(help_text="Año académico, ej: 2024")
    # Relación con carrera (puede ser opcional si no necesitas normalizar)
    carrera = models.ForeignKey(Carrera, on_delete=models.SET_NULL, null=True, blank=True)
    
    # Opcional: grado / nivel (1ro, 2do, etc.)
    nivel = models.CharField(max_length=10, blank=True)
    
    # Otros campos útiles
    capacidad_maxima = models.PositiveIntegerField(default=30)
    aula = models.CharField(max_length=20, blank=True)

class Estudiante(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    matricula = models.CharField(max_length=20, unique=True)
    nombre = models.CharField(max_length=100)
    apellidos = models.CharField(max_length=100)
    email = models.EmailField()
    carrera = models.ForeignKey(Carrera, on_delete=models.SET_NULL, null=True)
    ano_ingreso = models.IntegerField()
    grupo = models.ForeignKey(Grupo, on_delete=models.SET_NULL, null=True, blank=True)

    activo = models.BooleanField(default=True)

    RIESGO_CHOICES = [
        ('BAJO', 'Bajo'),
        ('ALERTA', 'Alerta'),
        ('CRITICO', 'Crítico'),
    ]
    riesgo = models.CharField(max_length=10, choices=RIESGO_CHOICES, default='BAJO', blank=True)

    def __str__(self):
        return f"{self.matricula} - {self.nombre} {self.apellidos}"

class Asignatura(models.Model):
    nombre = models.CharField(max_length=100)
    codigo = models.CharField(max_length=20, unique=True)
    creditos = models.IntegerField()
    carrera = models.ForeignKey(Carrera, on_delete=models.CASCADE, related_name='asignaturas')
    profesor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='asignaturas')

    def __str__(self):
        return self.nombre

class PeriodoAcademico(models.Model):
    nombre = models.CharField(max_length=50)
    fecha_inicio = models.DateField()
    fecha_fin = models.DateField()
    activo = models.BooleanField(default=False)

    def __str__(self):
        return self.nombre

class Calificacion(models.Model):
    estudiante = models.ForeignKey(Estudiante, on_delete=models.CASCADE, related_name='calificaciones')
    asignatura = models.ForeignKey(Asignatura, on_delete=models.CASCADE)
    periodo = models.ForeignKey(PeriodoAcademico, on_delete=models.CASCADE)
    nota = models.FloatField(validators=[MinValueValidator(0.0), MaxValueValidator(100.0)])
    fecha_registro = models.DateTimeField(auto_now_add=True)
    modificada_por = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)

    def __str__(self):
        return f"{self.estudiante} - {self.asignatura}: {self.nota}"

class Asistencia(models.Model):
    TIPO_CHOICES = (
        ('presente', 'Presente'),
        ('ausente', 'Ausente'),
        ('justificado', 'Justificado'),
        ('tardanza', 'Tardanza'),
    )
    estudiante = models.ForeignKey(Estudiante, on_delete=models.CASCADE, related_name='asistencias')
    asignatura = models.ForeignKey(Asignatura, on_delete=models.CASCADE)
    fecha = models.DateField()
    estado = models.CharField(max_length=15, choices=TIPO_CHOICES)
    justificado = models.BooleanField(default=False)

class Observacion(models.Model):
    CATEGORIA_CHOICES = [
        ('ACADEMICA', 'Académica'),
        ('ASISTENCIA', 'Asistencia'),
        ('CONVIVENCIA', 'Convivencia'),
    ]
    RIESGO_CHOICES = [
        ('BAJO', 'Bajo'),
        ('MEDIO', 'Medio'),
        ('CRITICO', 'Crítico'),
    ]
    estudiante = models.ForeignKey('Estudiante', on_delete=models.CASCADE)
    docente = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    fecha = models.DateTimeField(auto_now_add=True)
    categoria = models.CharField(max_length=20, choices=CATEGORIA_CHOICES)
    descripcion = models.TextField()
    riesgo = models.CharField(max_length=10, choices=RIESGO_CHOICES, default='BAJO')

class Matricula(models.Model):
    estudiante = models.ForeignKey(Estudiante, on_delete=models.CASCADE, related_name='matriculas')
    asignatura = models.ForeignKey(Asignatura, on_delete=models.CASCADE, related_name='matriculas')
    periodo = models.ForeignKey(PeriodoAcademico, on_delete=models.CASCADE, related_name='matriculas')
    fecha_matricula = models.DateField(auto_now_add=True)

    class Meta:
        unique_together = ('estudiante', 'asignatura', 'periodo')  # Evita duplicados

    def __str__(self):
        return f"{self.estudiante.nombre} - {self.asignatura.nombre} ({self.periodo.nombre})"



class Tarea(models.Model):
    asignatura = models.ForeignKey(Asignatura, on_delete=models.CASCADE)
    titulo = models.CharField(max_length=200)
    descripcion = models.TextField()
    fecha_limite = models.DateTimeField()
    puntaje_maximo = models.FloatField(default=100)
    archivo_adjunto = models.FileField(upload_to='tareas/', null=True, blank=True)
    creada_por = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    fecha_creacion = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.titulo

class Entrega(models.Model):
    tarea = models.ForeignKey(Tarea, on_delete=models.CASCADE)
    estudiante = models.ForeignKey(Estudiante, on_delete=models.CASCADE)
    archivo = models.FileField(upload_to='entregas/')
    fecha_entrega = models.DateTimeField(auto_now_add=True)
    estado = models.CharField(max_length=20, choices=[
        ('pendiente', 'Pendiente'),
        ('revisada', 'Revisada'),
        ('calificada', 'Calificada')
    ], default='pendiente')
    calificacion = models.FloatField(null=True, blank=True)
    comentario_profesor = models.TextField(blank=True)

    def __str__(self):
        return f"{self.estudiante.nombre} - {self.tarea.titulo}"

class User(AbstractUser):
    ROLES = (
        ('admin', 'Administrador'),
        ('teacher', 'Profesor'),
        ('student', 'Estudiante'),
    )
    role = models.CharField(max_length=10, choices=ROLES, default='student')
    groups = models.ManyToManyField(
        'auth.Group',
        related_name='academia_user_set',
        blank=True,
        help_text='The groups this user belongs to.',
        verbose_name='groups',
    )
    user_permissions = models.ManyToManyField(
        'auth.Permission',
        related_name='academia_user_set',
        blank=True,
        help_text='Specific permissions for this user.',
        verbose_name='user permissions',
    )

    