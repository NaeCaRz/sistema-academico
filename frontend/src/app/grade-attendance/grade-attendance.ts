import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AsignaturaService } from '../services/asignatura.service';
import { PeriodoService } from '../services/periodo.service';
import { MatriculaService } from '../services/matricula.service';
import { CalificacionService } from '../services/calificacion.service';

interface EstudianteConNotas {
  id: number;
  nombre: string;
  matricula_id: number;
  calificacion_id: number | null;
  nota: number | null;
}

@Component({
  selector: 'app-grade-attendance',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './grade-attendance.html',
  styleUrls: ['./grade-attendance.css']
})
export class GradeAttendance implements OnInit {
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

  // KPIs (calculados dinámicamente)
  kpis = {
    attendance_avg: 0,
    group_avg: 0,
    tasks_delivered: '0/0',
    pending_tasks: 0,
    alert: false
  };

  // Paginación
  page = 1;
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
    this.loadAsignaturas();
    this.loadPeriodos();
  }

  get paginatedEstudiantes() {
    const start = (this.page - 1) * this.pageSize;
    return this.estudiantes.slice(start, start + this.pageSize);
  }

  get totalPages() {
    return Math.ceil(this.estudiantes.length / this.pageSize);
  }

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

  loadAsignaturas() {
    this.asignaturaService.getAsignaturas().subscribe({
      next: (data: any) => {
        this.asignaturas = Array.isArray(data) ? data : data.results || [];
        if (this.asignaturas.length) {
          this.selectedAsignaturaId = this.asignaturas[0].id;
          this.subjectName = this.asignaturas[0].nombre;
          this.loadMatriculas();
        }
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err)
    });
  }

  loadPeriodos() {
    this.periodoService.getPeriodos().subscribe({
      next: (data: any) => {
        this.periodos = Array.isArray(data) ? data : data.results || [];
        if (this.periodos.length) {
          this.selectedPeriodoId = this.periodos[0].id;
          this.periodName = this.periodos[0].nombre;
          this.loadMatriculas();
        }
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err)
    });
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
    if (!this.selectedAsignaturaId || !this.selectedPeriodoId) return;
    this.loading = true;
    this.error = '';
    const params = { asignatura: this.selectedAsignaturaId, periodo: this.selectedPeriodoId };
    this.matriculaService.getMatriculas(params).subscribe({
      next: (response: any) => {
        // Soporte para paginación de DRF
        let matriculas = Array.isArray(response) ? response : (response.results || []);
        this.estudiantes = matriculas.map((m: any) => ({
          id: m.estudiante,
          nombre: `${m.estudiante_nombre || ''} ${m.estudiante_apellidos || ''}`.trim() || 'Sin nombre',
          matricula_id: m.id,
          calificacion_id: null,
          nota: null
        }));
        this.loadCalificaciones();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.error = 'Error al cargar estudiantes matriculados';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  loadCalificaciones() {
    if (!this.selectedAsignaturaId || !this.selectedPeriodoId) return;
    const params = { asignatura: this.selectedAsignaturaId, periodo: this.selectedPeriodoId };
    this.calificacionService.getCalificaciones(params).subscribe({
      next: (response: any) => {
        let calificaciones = Array.isArray(response) ? response : (response.results || []);
        calificaciones.forEach((cal: any) => {
          const estudiante = this.estudiantes.find(e => e.id === cal.estudiante);
          if (estudiante) {
            estudiante.calificacion_id = cal.id;
            estudiante.nota = cal.nota;
          }
        });
        this.calcularKPIs();
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err)
    });
  }

  calcularKPIs() {
    const notas = this.estudiantes.map(e => e.nota).filter(n => n !== null) as number[];
    const promedio = notas.length ? notas.reduce((a,b) => a + b, 0) / notas.length : 0;
    this.kpis.group_avg = parseFloat(promedio.toFixed(2));
    // Alertas si hay estudiantes con nota < 60
    const alertas = notas.filter(n => n < 60).length;
    this.kpis.alert = alertas > 0;
    // Estos valores mock se pueden reemplazar con datos reales si los tienes
    this.kpis.attendance_avg = 94.2;
    this.kpis.tasks_delivered = `${Math.floor(Math.random() * 30)}/${this.estudiantes.length}`;
    this.kpis.pending_tasks = this.estudiantes.length - parseInt(this.kpis.tasks_delivered.split('/')[0]);
  }

  saveCalificacion(estudiante: EstudianteConNotas) {
    if (!this.selectedAsignaturaId || !this.selectedPeriodoId) return;
    const data = {
      estudiante: estudiante.id,
      asignatura: this.selectedAsignaturaId,
      periodo: this.selectedPeriodoId,
      nota: estudiante.nota
    };
    if (estudiante.calificacion_id) {
      this.calificacionService.updateCalificacion(estudiante.calificacion_id, data).subscribe({
        next: () => {
          console.log('Calificación actualizada');
          this.calcularKPIs();
          this.cdr.detectChanges();
        },
        error: (err) => console.error(err)
      });
    } else {
      this.calificacionService.createCalificacion(data).subscribe({
        next: (newCal: any) => {
          estudiante.calificacion_id = newCal.id;
          console.log('Calificación creada');
          this.calcularKPIs();
          this.cdr.detectChanges();
        },
        error: (err) => console.error(err)
      });
    }
  }
}