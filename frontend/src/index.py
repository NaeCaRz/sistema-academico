# services/estrategias_riesgo.py
from abc import ABC, abstractmethod

class EstrategiaCalculoRiesgo(ABC):
    @abstractmethod
    def calcular(self, estudiante):
        pass

class EstrategiaEstandar(EstrategiaCalculoRiesgo):
    def calcular(self, estudiante):
        promedio = estudiante.calificaciones.aggregate(...)  # lógica simplificada
        return 1 if promedio < 6.0 else 0

class EstrategiaPrimerAno(EstrategiaCalculoRiesgo):
    def calcular(self, estudiante):
        # Fórmula especial para alumnos de primer año
        promedio = estudiante.calificaciones.aggregate(...)
        asistencias = estudiante.asistencias.filter(presente=True).count()
        return 1 if (promedio < 5.5 or asistencias < 70) else 0

class EstrategiaPorCarrera(EstrategiaCalculoRiesgo):
    def __init__(self, carrera):
        self.carrera = carrera

    def calcular(self, estudiante):
        # Lógica diferente según la carrera
        if self.carrera == 'Ingeniería de Software':
            # reglas específicas
            pass
        return 0 

class ContextoRiesgo:
    """Clase que usa una estrategia intercambiable"""
    def __init__(self, estrategia: EstrategiaCalculoRiesgo):
        self._estrategia = estrategia

    def set_estrategia(self, estrategia):
        self._estrategia = estrategia

    def evaluar_estudiante(self, estudiante):
        return self._estrategia.calcular(estudiante)