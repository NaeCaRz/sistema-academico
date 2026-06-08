from django.db import models

from django.db import models
from django.contrib.auth.models import User
from django.core.validators import MinValueValidator, MaxValueValidator

class Carrera(models.Model):
    nombre = models.CharField(max_length=100)
    codigo = models.CharField(max_length=20, unique=True)

    def __str__(self):
        return self.nombre

class Estudiante(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, null=True, blank=True)
    matricula = models.CharField(max_length=20, unique=True)
    nombre = models.CharField(max_length=100)
    apellidos = models.CharField(max_length=100)
    email = models.EmailField()
    carrera = models.ForeignKey(Carrera, on_delete=models.SET_NULL, null=True)
    ano_ingreso = models.IntegerField()
    grupo = models.CharField(max_length=10)
    activo = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.matricula} - {self.nombre} {self.apellidos}"

class Asignatura(models.Model):
    nombre = models.CharField(max_length=100)
    codigo = models.CharField(max_length=20, unique=True)
    creditos = models.IntegerField()
    carrera = models.ForeignKey(Carrera, on_delete=models.CASCADE, related_name='asignaturas')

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
    modificada_por = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)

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

    def __str__(self):
        return f"{self.estudiante} - {self.fecha}"

class Observacion(models.Model):
    estudiante = models.ForeignKey(Estudiante, on_delete=models.CASCADE, related_name='observaciones')
    docente = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    fecha = models.DateTimeField(auto_now_add=True)
    tipo = models.CharField(max_length=50)  # Ej: "Comportamiento", "Académica"
    comentario = models.TextField()

    def __str__(self):
        return f"{self.estudiante} - {self.tipo}"
