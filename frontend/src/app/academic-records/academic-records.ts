import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { AsignaturaService } from '../services/asignatura.service';
import { PeriodoService } from '../services/periodo.service';
import { MatriculaService } from '../services/matricula.service';
import { CalificacionService } from '../services/calificacion.service';

interface EstudianteConNotas {
  id: number;
  nombre: string;
  apellidos: string;
  matricula_id: number;
  calificacion_id: number | null;
  parcial1: number | null;
  parcial2: number | null;
  parcial3: number | null;
  promedio: number | null;
}

@Component({
  selector: 'app-academic-records',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './academic-records.html',
  styleUrls: ['./academic-records.css']
})
export class AcademicRecords implements OnInit {
  asignaturas: any[] = [];
  periodos: any[] = [];
  selectedAsignaturaId: number | null = null;
  selectedPeriodoId: number | null = null;
  estudiantes: EstudianteConNotas[] = [];
  loading = false;
  error = '';
  subjectName = '';
  periodName = '';
  groupName = 'A - Matutino';

  kpis = {
    attendance_avg: 94.2,
    group_avg: 8.4,
    tasks_delivered: '28/32',
    pending_tasks: 4,
    alert: true
  };

  // Paginación
  currentPage = 1;
  pageSize = 10;
  Math = Math;

  constructor(
    private asignaturaService: AsignaturaService,
    private periodoService: PeriodoService,
    private matriculaService: MatriculaService,
    private calificacionService: CalificacionService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.cargarDatosIniciales();
  }

  // Carga asignaturas y períodos simultáneamente
  cargarDatosIniciales() {
    this.loading = true;
    forkJoin({
      asignaturas: this.asignaturaService.getAsignaturas(),
      periodos: this.periodoService.getPeriodos()
    }).subscribe({
      next: (result: any) => {
        this.asignaturas = Array.isArray(result.asignaturas) ? result.asignaturas : result.asignaturas.results || [];
        this.periodos = Array.isArray(result.periodos) ? result.periodos : result.periodos.results || [];

        if (this.asignaturas.length) {
          this.selectedAsignaturaId = this.asignaturas[0].id;
          this.subjectName = this.asignaturas[0].nombre;
        }
        if (this.periodos.length) {
          this.selectedPeriodoId = this.periodos[0].id;
          this.periodName = this.periodos[0].nombre;
        }
        this.loadMatriculas();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error cargando datos iniciales', err);
        this.error = 'No se pudieron cargar las asignaturas o períodos.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  get paginatedEstudiantes(): EstudianteConNotas[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.estudiantes.slice(start, start + this.pageSize);
  }

  get totalPages(): number {
    return Math.ceil(this.estudiantes.length / this.pageSize);
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.cdr.detectChanges();
    }
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.cdr.detectChanges();
    }
  }

  onSubjectChange() {
    const asignatura = this.asignaturas.find(a => a.id === this.selectedAsignaturaId);
    this.subjectName = asignatura ? asignatura.nombre : '';
    this.loadMatriculas();
  }

  onPeriodChange() {
    const periodo = this.periodos.find(p => p.id === this.selectedPeriodoId);
    this.periodName = periodo ? periodo.nombre : '';
    this.loadMatriculas();
  }

  loadMatriculas() {
    if (!this.selectedAsignaturaId || !this.selectedPeriodoId) {
      console.warn('Faltan asignatura o período');
      return;
    }
    this.currentPage = 1;
    this.loading = true;
    this.error = '';

    const params = {
      asignatura: this.selectedAsignaturaId,
      periodo: this.selectedPeriodoId
    };
    console.log('🔍 Consultando matrículas con:', params);

    this.matriculaService.getMatriculas(params).subscribe({
      next: (response: any) => {
        console.log('📦 Respuesta completa:', response);
        let matriculas = [];
        if (Array.isArray(response)) {
          matriculas = response;
        } else if (response && response.results) {
          matriculas = response.results;
        } else {
          console.warn('Formato de respuesta inesperado', response);
        }

        console.log(`📋 Matrículas encontradas: ${matriculas.length}`);
        if (matriculas.length === 0) {
          this.error = '⚠️ No hay estudiantes matriculados en esta materia y período. Verifica que existan matrículas en la BD.';
          this.estudiantes = [];
          this.loading = false;
          this.cdr.detectChanges();
          return;
        }

        this.estudiantes = matriculas.map((m: any) => ({
          id: m.estudiante,
          nombre: m.estudiante_nombre || 'Sin nombre',
          apellidos: m.estudiante_apellidos || '',
          matricula_id: m.id,
          calificacion_id: null,
          parcial1: null,
          parcial2: null,
          parcial3: null,
          promedio: null
        }));

        this.cdr.detectChanges(); // Actualizar la tabla inmediatamente
        // Una vez cargados los estudiantes, buscamos sus calificaciones
        this.loadCalificaciones();
      },
      error: (err) => {
        console.error('❌ Error en getMatriculas:', err);
        this.error = 'Error al cargar estudiantes. Revisa la consola y la conexión con el backend.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  loadCalificaciones() {
    if (!this.selectedAsignaturaId || !this.selectedPeriodoId) return;

    this.calificacionService.getCalificaciones({
      asignatura: this.selectedAsignaturaId,
      periodo: this.selectedPeriodoId
    }).subscribe({
      next: (response: any) => {
        const calificaciones = Array.isArray(response) ? response : response.results || [];
        calificaciones.forEach((cal: any) => {
          const estudiante = this.estudiantes.find(e => e.id === cal.estudiante);
          if (estudiante) {
            estudiante.calificacion_id = cal.id;
            estudiante.promedio = cal.nota;
            estudiante.parcial1 = cal.nota; // opcional
          }
        });
        this.loading = false;
        this.cdr.detectChanges(); // Refrescar después de asignar notas
      },
      error: (err) => {
        console.error('Error cargando calificaciones:', err);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // Método auxiliar para probar la tabla con datos ficticios (útil para depurar)
  cargarDatosDePrueba() {
    this.estudiantes = [
      { id: 1, nombre: 'Juan', apellidos: 'Pérez', matricula_id: 101, calificacion_id: null, parcial1: 85, parcial2: 90, parcial3: 88, promedio: 87.67 },
      { id: 2, nombre: 'María', apellidos: 'García', matricula_id: 102, calificacion_id: null, parcial1: 92, parcial2: 88, parcial3: 95, promedio: 91.67 }
    ];
    this.error = '';
    this.loading = false;
    this.cdr.detectChanges();
  }

  calcularPromedio(est: EstudianteConNotas): number {
    const p1 = est.parcial1 || 0;
    const p2 = est.parcial2 || 0;
    const p3 = est.parcial3 || 0;
    return parseFloat(((p1 + p2 + p3) / 3).toFixed(2));
  }

  saveCalificacion(est: EstudianteConNotas) {
    const promedio = this.calcularPromedio(est);
    est.promedio = promedio;
    const data = {
      estudiante: est.id,
      asignatura: this.selectedAsignaturaId,
      periodo: this.selectedPeriodoId,
      nota: promedio
    };
    if (est.calificacion_id) {
      this.calificacionService.updateCalificacion(est.calificacion_id, data).subscribe({
        next: () => {
          console.log('Calificación actualizada');
          this.cdr.detectChanges();
        },
        error: (err) => console.error(err)
      });
    } else {
      this.calificacionService.createCalificacion(data).subscribe({
        next: (newCal: any) => {
          est.calificacion_id = newCal.id;
          console.log('Calificación creada');
          this.cdr.detectChanges();
        },
        error: (err) => console.error(err)
      });
    }
  }
}