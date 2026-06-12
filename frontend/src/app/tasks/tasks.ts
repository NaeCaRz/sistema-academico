import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-task-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './tasks.html',  // Asegúrate de que el nombre del archivo coincida
  styleUrls: ['./tasks.css']
})
export class TasksComponent {
  searchText = '';
  page = 1;
  pageSize = 5;

  // Datos mock de tareas
  tareas = [
    { id: 1, categoria: 'ARQUITECTURA', puntaje: 100, titulo: 'Diseño de Microservicios', descripcion: 'Implementación de un ecosistema escalable utilizando Docker y...', fechaLimite: '25 Mayo', entregas: 42 },
    { id: 2, categoria: 'BASE DE DATOS', puntaje: 50, titulo: 'Optimización de Queries SQL', descripcion: 'Analizar y corregir cuellos de botella en una base de datos PostgreSQL d...', fechaLimite: '02 Junio', entregas: 15 },
    { id: 3, categoria: 'SEGURIDAD', puntaje: 75, titulo: 'Auditoría de OWASP Top 10', descripcion: 'Simulación de ataques de inyección y XSS en un entorno controlado para...', fechaLimite: '15 Junio', entregas: 8 }
  ];

  // Datos mock de entregas
  entregas = [
    { id: 1, fechaEnvio: '20 Mayo, 10:15 AM', estudiante: 'María García', estado: 'ENTREGADO', archivo: 'entrega_maria.pdf', calificacion: 95 },
    { id: 2, fechaEnvio: '25 Mayo, 11:45 PM', estudiante: 'Luis Morales', estado: 'TARDE', archivo: 'entrega_luis.pdf', calificacion: null },
    { id: 3, fechaEnvio: '--', estudiante: 'Elena Rodríguez', estado: 'PENDIENTE', archivo: null, calificacion: null },
    { id: 4, fechaEnvio: '18 Mayo, 09:30 AM', estudiante: 'Carlos Díaz', estado: 'ENTREGADO', archivo: 'carlos.zip', calificacion: 88 }
  ];

  // Exponer Math para usar en la plantilla (ej. Math.min)
  Math = Math;

  constructor(private cdr: ChangeDetectorRef) {}

  get tareasFiltradas() {
    if (!this.searchText) return this.tareas;
    const s = this.searchText.toLowerCase();
    return this.tareas.filter(t => t.titulo.toLowerCase().includes(s) || t.descripcion.toLowerCase().includes(s));
  }

  get entregasFiltradas() {
    if (!this.searchText) return this.entregas;
    const s = this.searchText.toLowerCase();
    return this.entregas.filter(e => e.estudiante.toLowerCase().includes(s));
  }

  get kpis() {
    const totalEntregas = this.entregas.length;
    const entregado = this.entregas.filter(e => e.estado === 'ENTREGADO').length;
    const tarde = this.entregas.filter(e => e.estado === 'TARDE').length;
    const pendiente = this.entregas.filter(e => e.estado === 'PENDIENTE').length;
    return { totalTareas: this.tareas.length, totalEntregas, entregado, tarde, pendiente };
  }

  get totalPages() {
    return Math.ceil(this.entregasFiltradas.length / this.pageSize);
  }

  getInitials(nombre: string): string {
    const partes = nombre.trim().split(' ');
    if (partes.length >= 2) return (partes[0][0] + partes[1][0]).toUpperCase();
    if (partes.length === 1 && partes[0].length >= 2) return partes[0].substring(0, 2).toUpperCase();
    return '??';
  }

  filterData() {
    this.page = 1;          // resetear página al filtrar
    this.cdr.detectChanges(); // forzar actualización de la vista
  }

  // Métodos de paginación (por si los usas en la plantilla)
  nextPage() {
    if (this.page < this.totalPages) {
      this.page++;
    }
  }

  prevPage() {
    if (this.page > 1) {
      this.page--;
    }
  }
}