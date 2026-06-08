from abc import ABC, abstractmethod
from .services import ServicioIndicadores

class EstrategiaCalculoRiesgo(ABC):
    @abstractmethod
    def calcular(self, estudiante):
        pass

class EstrategiaEstandar(EstrategiaCalculoRiesgo):
    def calcular(self, estudiante):
        indicadores = ServicioIndicadores.calcular_indicadores(estudiante)
        if indicadores['promedio'] < 60 or indicadores['tasa_asistencia'] < 75:
            return 1 # En riesgo
        return 0 # Sin riesgo

class ContextoRiesgo:
    def __init__(self, estrategia):
        self._estrategia = estrategia

    def evaluar_estudiante(self, estudiante):
        return self._estrategia.calcular(estudiante)