from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import Calificacion, Asistencia, Estudiante
from .services import ServicioIndicadores

@receiver(post_save, sender=Calificacion)
@receiver(post_save, sender=Asistencia)
def actualizar_indicadores_y_alertas(sender, instance, created, **kwargs):
    """Actualiza indicadores y verifica condiciones de alerta después de guardar."""
    # Obtener el estudiante asociado
    if sender == Calificacion:
        estudiante = instance.estudiante
    elif sender == Asistencia:
        estudiante = instance.estudiante
    else:
        return

    # Delegar la lógica a un servicio especializado
    ServicioIndicadores.actualizar_indicadores_estudiante(estudiante)
    ServicioIndicadores.verificar_alertas_estudiante(estudiante)