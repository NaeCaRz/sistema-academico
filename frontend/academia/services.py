from .models import Estudiante, Calificacion, Asistencia, Alerta
from .estrategias_riesgo import ContextoRiesgo, EstrategiaEstandar
from django.db.models import Avg

class ServicioIndicadores:

    @classmethod
    def calcular_indicadores(cls, estudiante):
        """Calcula el promedio general y la tasa de asistencia de un estudiante."""
        promedio = Calificacion.objects.filter(estudiante=estudiante).aggregate(Avg('nota'))['nota__avg'] or 0
        total_clases = Asistencia.objects.filter(estudiante=estudiante).count()
        asistencias = Asistencia.objects.filter(estudiante=estudiante, estado='presente').count()
        tasa_asistencia = (asistencias / total_clases * 100) if total_clases > 0 else 0
        return {'promedio': promedio, 'tasa_asistencia': tasa_asistencia}

    @classmethod
    def actualizar_indicadores_estudiante(cls, estudiante):
        indicadores = cls.calcular_indicadores(estudiante)
        # Lógica para guardar estos indicadores en un modelo, si existe

    @classmethod
    def verificar_alertas_estudiante(cls, estudiante):
        """Evalúa si un estudiante supera algún umbral y genera una alerta."""
        contexto = ContextoRiesgo(EstrategiaEstandar())
        riesgo = contexto.evaluar_estudiante(estudiante)
        if riesgo == 1:  # En riesgo
            Alerta.objects.get_or_create(
                estudiante=estudiante,
                tipo='riesgo_academico',
                defaults={'nivel': 'rojo', 'activa': True}
            )