import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-academic-parameters',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './academic-parameters.html',
  styleUrls: ['./academic-parameters.css']
})
export class AcademicParameters {
  parametros = {
    notaMinimaAprobacion: 60,
    pesoParciales: 40,
    pesoQuices: 20,
    pesoProyecto: 40,
    umbralRojo: 60,
    umbralAmarillo: 75,
    calificacionAprobatoria: 100,
    asistenciaUmbralRojo: 70,
    asistenciaUmbralAmarillo: 85
  };

  escalamiento = {
    nivel1a2: 3,
    nivel2aRectoria: 7
  };

  rolesCanales = [
    { nombre: 'Administrador', email: true, sistema: true, push: true },
    { nombre: 'Decanatura', email: true, sistema: true, push: false },
    { nombre: 'Tutor Académico', email: true, sistema: true, push: true }
  ];

  // Historial con icono opcional
  historial: { descripcion: string; autor: string; fecha: Date; valores: string | null; icon?: string }[] = [
    { descripcion: 'Umbral de Asistencia actualizado', autor: 'Dr. Ricardo Vega', fecha: new Date(Date.now() - 2*60*60*1000), valores: '70% → 75%', icon: 'person' },
    { descripcion: 'Nuevo canal de notificación: PUSH', autor: 'Admin Sistema', fecha: new Date(Date.now() - 24*60*60*1000), valores: null, icon: 'settings_suggest' },
    { descripcion: 'Ajuste de tiempo de escalamiento', autor: 'Ing. Maria Lopez', fecha: new Date('2023-10-12'), valores: null, icon: 'warning' }
  ];

  // Exponer Math por si se necesita en la plantilla
  Math = Math;

  constructor(private cdr: ChangeDetectorRef) {}

  guardarCambios() {
    console.log('Guardando parámetros:', this.parametros);
    console.log('Escalamiento:', this.escalamiento);
    console.log('Canales:', this.rolesCanales);
    alert('Parámetros guardados (simulación)');
    
    const nuevaEntrada = {
      descripcion: 'Parámetros actualizados',
      autor: 'Usuario actual',
      fecha: new Date(),
      valores: 'Múltiples cambios',
      icon: 'save'
    };
    this.historial.unshift(nuevaEntrada);
    this.cdr.detectChanges(); // Forzar actualización de la vista
  }

  verHistorialCompleto() {
    alert('Función para ver historial completo');
    // Aquí se podría navegar a una página de historial detallado
  }
}