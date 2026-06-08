import random
from datetime import date, timedelta
from django.core.management.base import BaseCommand
from academia.models import Matricula, Asistencia

class Command(BaseCommand):
    help = 'Genera asistencias aleatorias para todas las matrículas existentes'

    def handle(self, *args, **options):
        matriculas = Matricula.objects.all()
        if not matriculas:
            self.stdout.write(self.style.ERROR('No hay matrículas. Ejecuta primero el script de matrículas.'))
            return

        start_date = date(2026, 3, 1)
        end_date = date(2026, 6, 30)
        total_days = (end_date - start_date).days + 1

        created = 0
        updated = 0
        for mat in matriculas:
            num_dias = random.randint(int(total_days * 0.6), int(total_days * 0.9))
            fechas = [start_date + timedelta(days=i) for i in random.sample(range(total_days), num_dias)]
            for fecha in fechas:
                rand = random.random()
                if rand < 0.7:
                    estado = 'presente'
                    justificado = False
                elif rand < 0.85:
                    estado = 'ausente'
                    justificado = False
                elif rand < 0.95:
                    estado = 'tardanza'
                    justificado = False
                else:
                    estado = 'justificado'
                    justificado = True

                obj, is_created = Asistencia.objects.update_or_create(
                    estudiante=mat.estudiante,
                    asignatura=mat.asignatura,
                    fecha=fecha,
                    defaults={'estado': estado, 'justificado': justificado}
                )
                if is_created:
                    created += 1
                else:
                    updated += 1

        self.stdout.write(self.style.SUCCESS(f'Asistencias generadas: {created} nuevas, {updated} actualizadas.'))