#!/usr/bin/env python
import os
import sys
import django

# Configurar Django antes de importar modelos
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.contrib.auth.models import User
from faker import Faker
import random
from datetime import date, timedelta

# Luego el resto de tu código (importación de modelos, etc.)
from academia.models import (
    Carrera, Asignatura, Estudiante, PeriodoAcademico,
    Calificacion, Asistencia, Observacion
)

fake = Faker('es_ES')

# ---- 1. Crear carreras ----
carreras_nombres = [
    'Ingeniería de Software',
    'Ciencias de la Computación',
    'Arquitectura',
    'Administración',
    'Matemática Aplicada'
]
carreras = []
for nombre in carreras_nombres:
    c, _ = Carrera.objects.get_or_create(nombre=nombre, codigo=nombre[:4].upper())
    carreras.append(c)

# ---- 2. Crear asignaturas por carrera ----
asignaturas_por_carrera = {
    'Ingeniería de Software': ['Programación I', 'Bases de Datos', 'Ingeniería Web', 'Calidad de Software'],
    'Ciencias de la Computación': ['Algoritmos', 'Estructuras de Datos', 'Teoría de la Computación', 'Compiladores'],
    'Arquitectura': ['Dibujo Técnico', 'Historia de la Arquitectura', 'Estructuras', 'Urbanismo'],
    'Administración': ['Contabilidad', 'Gestión Empresarial', 'Marketing', 'Recursos Humanos'],
    'Matemática Aplicada': ['Cálculo I', 'Álgebra Lineal', 'Ecuaciones Diferenciales', 'Estadística']
}

asignaturas = []
for carrera in carreras:
    for nombre_asig in asignaturas_por_carrera[carrera.nombre]:
        # Buscar si ya existe una asignatura con el mismo nombre y carrera
        asig = Asignatura.objects.filter(nombre=nombre_asig, carrera=carrera).first()
        if not asig:
            # Generar un código único (añadiendo sufijo aleatorio)
            base_codigo = f"{carrera.codigo}-{nombre_asig[:3].upper()}"
            codigo = base_codigo
            contador = 1
            while Asignatura.objects.filter(codigo=codigo).exists():
                codigo = f"{base_codigo}-{contador}"
                contador += 1
            asig = Asignatura.objects.create(
                nombre=nombre_asig,
                codigo=codigo,
                carrera=carrera,
                creditos=random.randint(3, 6)
            )
        asignaturas.append(asig)

# ---- 3. Crear estudiantes (50 por ejemplo) ----
estudiantes = []
for i in range(50):
    nombre = fake.first_name()
    apellidos = fake.last_name()
    matricula = f"STU-{random.randint(1000, 9999)}"
    email = f"{nombre.lower()}.{apellidos.lower()}@estudiantes.uci.cu"
    carrera = random.choice(carreras)
    año_ingreso = random.randint(2022, 2025)
    grupo = random.choice(['A', 'B', 'C']) + str(random.randint(1, 4))
    activo = random.choice([True, True, True, False])  # 75% activos
    estudiante = Estudiante.objects.create(
        matricula=matricula,
        nombre=nombre,
        apellidos=apellidos,
        email=email,
        carrera=carrera,
        ano_ingreso=año_ingreso,
        grupo=grupo,
        activo=activo
    )
    estudiantes.append(estudiante)

# ---- 4. Crear períodos académicos ----
periodos = [
    PeriodoAcademico.objects.get_or_create(nombre='2025-1', fecha_inicio='2025-01-15', fecha_fin='2025-06-30', activo=True)[0],
    PeriodoAcademico.objects.get_or_create(nombre='2025-2', fecha_inicio='2025-07-15', fecha_fin='2025-12-20', activo=False)[0],
]

# ---- 5. Crear calificaciones (para cada estudiante, asignatura y periodo) ----
for estudiante in estudiantes:
    for asignatura in random.sample(asignaturas, k=random.randint(5, 10)):  # entre 5 y 10 materias
        for periodo in periodos:
            if periodo.nombre == '2025-2' and not estudiante.activo:
                continue  # estudiantes inactivos no tienen notas en segundo periodo
            nota = random.uniform(0, 100)
            Calificacion.objects.create(
                estudiante=estudiante,
                asignatura=asignatura,
                periodo=periodo,
                nota=round(nota, 2)
            )

# ---- 6. Crear asistencias (para los últimos 30 días) ----
from datetime import date, timedelta
end_date = date.today()
start_date = end_date - timedelta(days=30)

for estudiante in estudiantes:
    for _ in range(random.randint(10, 25)):  # entre 10 y 25 registros de asistencia
        fecha = fake.date_between(start_date=start_date, end_date=end_date)
        # Seleccionar una asignatura al azar (de las que el estudiante tiene calificación)
        asignaturas_est = Calificacion.objects.filter(estudiante=estudiante).values_list('asignatura', flat=True).distinct()
        if not asignaturas_est:
            continue
        asignatura = Asignatura.objects.get(id=random.choice(asignaturas_est))
        estado = random.choices(['presente', 'ausente', 'tardanza', 'justificado'], weights=[70, 15, 10, 5])[0]
        Asistencia.objects.create(
            estudiante=estudiante,
            asignatura=asignatura,
            fecha=fecha,
            estado=estado,
            justificado=(estado == 'justificado')
        )

# ---- 7. Crear observaciones (para algunos estudiantes) ----
tipos_obs = ['Académica', 'Conducta', 'Tutoría', 'Alerta Temprana']
for estudiante in random.sample(estudiantes, k=20):
    for _ in range(random.randint(1, 3)):
        Observacion.objects.create(
            estudiante=estudiante,
            tipo=random.choice(tipos_obs),
            comentario=fake.sentence(nb_words=12),
            docente=None  # por ahora sin usuario asociado
        )

print("¡Datos de prueba generados exitosamente!")