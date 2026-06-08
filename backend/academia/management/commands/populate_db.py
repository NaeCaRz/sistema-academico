import random
from datetime import date, timedelta, datetime
from django.core.management.base import BaseCommand
from django.contrib.auth.hashers import make_password
from django.utils import timezone
from faker import Faker
from academia.models import (
    Carrera, Asignatura, PeriodoAcademico, Estudiante, User,
    Calificacion, Asistencia, Observacion, Grupo, Matricula
)

fake = Faker('es_ES')

class Command(BaseCommand):
    help = 'Poblar la base de datos con datos de prueba'

    def handle(self, *args, **options):
        self.stdout.write("Poblando base de datos...")

        # 1. Crear grupos
        grupos = []
        for letra in ['A', 'B', 'C']:
            for num in [1, 2, 3, 4]:
                nombre_grupo = f"{letra}{num}"
                grupo, _ = Grupo.objects.get_or_create(
                    nombre=nombre_grupo,
                    año=2025,
                    defaults={'capacidad_maxima': 30}
                )
                grupos.append(grupo)

        # 2. Crear carreras
        carreras_data = [
            {'nombre': 'Ingeniería de Software', 'codigo': 'IS'},
            {'nombre': 'Ciencias de la Computación', 'codigo': 'CC'},
            {'nombre': 'Matemática Aplicada', 'codigo': 'MA'},
        ]
        carreras = {}
        for data in carreras_data:
            carrera, _ = Carrera.objects.get_or_create(nombre=data['nombre'], defaults={'codigo': data['codigo']})
            carreras[carrera.nombre] = carrera

        # 3. Crear asignaturas por carrera
        asignaturas_por_carrera = {
            'Ingeniería de Software': [
                'Programación I', 'Bases de Datos', 'Ingeniería Web',
                'Calidad de Software', 'Arquitectura de Software'
            ],
            'Ciencias de la Computación': [
                'Algoritmos', 'Estructuras de Datos', 'Teoría de la Computación',
                'Compiladores', 'Inteligencia Artificial'
            ],
            'Matemática Aplicada': [
                'Cálculo I', 'Álgebra Lineal', 'Ecuaciones Diferenciales',
                'Estadística', 'Métodos Numéricos'
            ],
        }
        asignaturas = []
        for carrera_nombre, lista in asignaturas_por_carrera.items():
            carrera = carreras[carrera_nombre]
            for nombre_asig in lista:
                codigo = f"{carrera.codigo}-{nombre_asig[:3].upper()}"
                base_codigo = codigo
                contador = 1
                while Asignatura.objects.filter(codigo=codigo).exists():
                    codigo = f"{base_codigo}-{contador}"
                    contador += 1
                asig, _ = Asignatura.objects.get_or_create(
                    nombre=nombre_asig,
                    defaults={
                        'codigo': codigo,
                        'creditos': random.randint(3, 6),
                        'carrera': carrera
                    }
                )
                asignaturas.append(asig)

        # 4. Crear períodos académicos
        periodos = [
            PeriodoAcademico.objects.get_or_create(
                nombre='2025-1',
                defaults={'fecha_inicio': '2025-01-15', 'fecha_fin': '2025-06-30', 'activo': True}
            )[0],
            PeriodoAcademico.objects.get_or_create(
                nombre='2025-2',
                defaults={'fecha_inicio': '2025-07-15', 'fecha_fin': '2025-12-20', 'activo': False}
            )[0],
        ]

        # 5. Crear usuarios estudiantes y perfiles
        estudiantes_creados = []
        for i in range(1, 31):  # 30 estudiantes
            nombre = fake.first_name()
            apellidos = fake.last_name()
            username = f"estudiante{i}"
            email = f"{nombre.lower()}.{apellidos.lower()}@estudiante.uci.cu"
            user, _ = User.objects.get_or_create(
                username=username,
                defaults={
                    'email': email,
                    'password': make_password('estudiante123'),
                    'role': 'student'
                }
            )
            if user.role != 'student':
                user.role = 'student'
                user.save()
            carrera = random.choice(list(carreras.values()))
            matricula = f"STU-{random.randint(1000, 9999)}"
            ano_ingreso = random.choice([2023, 2024, 2025])
            grupo = random.choice(grupos)
            estudiante, _ = Estudiante.objects.get_or_create(
                user=user,
                defaults={
                    'matricula': matricula,
                    'nombre': nombre,
                    'apellidos': apellidos,
                    'email': email,
                    'carrera': carrera,
                    'ano_ingreso': ano_ingreso,
                    'grupo': grupo,
                    'activo': random.choice([True, True, True, False])
                }
            )
            estudiantes_creados.append(estudiante)

        # 6. Crear usuarios profesores
        profesores = []
        for i in range(1, 6):
            nombre_prof = fake.first_name()
            apellido_prof = fake.last_name()
            username = f"profesor{i}"
            email = f"{nombre_prof.lower()}.{apellido_prof.lower()}@profesor.uci.cu"
            user, _ = User.objects.get_or_create(
                username=username,
                defaults={
                    'email': email,
                    'password': make_password('profesor123'),
                    'role': 'teacher',
                    'is_staff': True
                }
            )
            if user.role != 'teacher':
                user.role = 'teacher'
                user.save()
            profesores.append(user)

        # Asignar profesor a cada asignatura (solo para referencia, no hay FK directa en Asignatura)
        asignatura_profesor = {asig: random.choice(profesores) for asig in asignaturas}

              # 7. Crear calificaciones
        calificaciones_creadas = 0
        for estudiante in estudiantes_creados:
            asignaturas_est = random.sample(asignaturas, k=random.randint(5, min(10, len(asignaturas))))
            for asignatura in asignaturas_est:
                for periodo in periodos:
                    if periodo.nombre == '2025-2' and not estudiante.activo:
                        continue
                    nota1 = random.uniform(0, 100)
                    nota2 = random.uniform(0, 100)
                    nota3 = random.uniform(0, 100)
                    promedio = (nota1 + nota2 + nota3) / 3
                    Calificacion.objects.create(
                        estudiante=estudiante,
                        asignatura=asignatura,
                        periodo=periodo,
                        nota=round(promedio, 2),
                        modificada_por=asignatura_profesor.get(asignatura, profesores[0])
                    )
                    calificaciones_creadas += 1

        # 7.5 Crear matrículas a partir de las calificaciones existentes
        from academia.models import Matricula
        self.stdout.write("Creando matrículas...")
        matriculas_creadas = 0
        for estudiante in estudiantes_creados:
            # Obtener asignaturas con calificación para este estudiante
            asignaturas_con_calificacion = set()
            for cal in Calificacion.objects.filter(estudiante=estudiante):
                asignaturas_con_calificacion.add(cal.asignatura)
            for asignatura in asignaturas_con_calificacion:
                for periodo in periodos:
                    if Calificacion.objects.filter(estudiante=estudiante, asignatura=asignatura, periodo=periodo).exists():
                        _, created = Matricula.objects.get_or_create(
                            estudiante=estudiante,
                            asignatura=asignatura,
                            periodo=periodo
                        )
                        if created:
                            matriculas_creadas += 1
        self.stdout.write(f"Matrículas creadas: {matriculas_creadas}")

        # 8. Crear asistencias (últimos 30 días) ...

        

        # 8. Crear asistencias (últimos 30 días)
        end_date = date.today()
        start_date = end_date - timedelta(days=30)
        for estudiante in estudiantes_creados:
            dias_asistencia = random.randint(10, 25)
            for _ in range(dias_asistencia):
                fecha = fake.date_between(start_date=start_date, end_date=end_date)
                calificaciones = Calificacion.objects.filter(estudiante=estudiante)
                if not calificaciones:
                    continue
                asignatura = random.choice(list(set(c.asignatura for c in calificaciones)))
                estado = random.choices(
                    ['presente', 'ausente', 'tardanza', 'justificado'],
                    weights=[70, 15, 10, 5]
                )[0]
                Asistencia.objects.create(
                    estudiante=estudiante,
                    asignatura=asignatura,
                    fecha=fecha,
                    estado=estado,
                    justificado=(estado == 'justificado')
                )

        # 9. Crear observaciones (20% de los estudiantes)
        categorias = ['ACADEMICA', 'ASISTENCIA', 'CONVIVENCIA']
        riesgos = ['BAJO', 'MEDIO', 'CRITICO']
        descripciones = {
            'ACADEMICA': [
                "Muestra gran interés en los temas, participa activamente.",
                "Bajo rendimiento en evaluaciones recientes, necesita refuerzo.",
                "Excelente capacidad de análisis, resuelve problemas complejos.",
                "No presenta tareas a tiempo, afecta su calificación.",
                "Mejora notable en comprensión de conceptos."
            ],
            'ASISTENCIA': [
                "Inasistencia injustificada a varias clases.",
                "Llega tarde recurrentemente, afecta su aprovechamiento.",
                "Asistencia perfecta durante el período.",
                "Faltas justificadas por problemas de salud.",
                "Ausente sin aviso previo."
            ],
            'CONVIVENCIA': [
                "Distrae a sus compañeros durante la clase.",
                "Muestra respeto y compañerismo con el grupo.",
                "Actitud disruptiva, requiere llamado de atención.",
                "Participa en actividades colaborativas con entusiasmo.",
                "Problemas de comunicación con sus pares."
            ]
        }

        # Seleccionar el 20% de estudiantes (muestra aleatoria)
        num_estudiantes_obs = max(1, int(0.2 * len(estudiantes_creados)))
        estudiantes_obs = random.sample(estudiantes_creados, num_estudiantes_obs)
        for estudiante in estudiantes_obs:
            num_obs = random.randint(1, 3)
            for _ in range(num_obs):
                categoria = random.choice(categorias)
                riesgo = random.choice(riesgos)
                descripcion = random.choice(descripciones[categoria])
                docente = random.choice(profesores) if random.random() > 0.3 else None
                # Fecha aleatoria en los últimos 90 días
                fecha_inicio = date.today() - timedelta(days=90)
                fecha_fin = date.today()
                dias_desde_inicio = random.randint(0, (fecha_fin - fecha_inicio).days)
                fecha_naive = fecha_inicio + timedelta(days=dias_desde_inicio)
                fecha_obs = timezone.make_aware(datetime.combine(fecha_naive, datetime.min.time()))
                Observacion.objects.create(
                    estudiante=estudiante,
                    docente=docente,
                    fecha=fecha_obs,
                    categoria=categoria,
                    descripcion=descripcion,
                    riesgo=riesgo
                )

        self.stdout.write(self.style.SUCCESS(
            f"Base de datos poblada: {len(estudiantes_creados)} estudiantes, "
            f"{len(asignaturas)} asignaturas, {calificaciones_creadas} calificaciones, "
            f"{Asistencia.objects.count()} asistencias, "
            f"{Observacion.objects.count()} observaciones."
        ))