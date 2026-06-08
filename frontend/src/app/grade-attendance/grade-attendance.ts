// grade-attendance.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AsignaturaService } from '../services/asignatura.service';
import { PeriodoService } from '../services/periodo.service';
import { MatriculaService } from '../services/matricula.service';
import { CalificacionService } from '../services/calificacion.service';

// Interfaz para la respuesta de matrícula
interface MatriculaResponse {
  id: number;
  estudiante: number;
  estudiante_nombre: string;
  estudiante_apellidos: string;
  asignatura: number;
  periodo: number;
}

// Interfaz para la respuesta de calificación
interface CalificacionResponse {
  id: number;
  estudiante: number;
  asignatura: number;
  periodo: number;
  nota: number;
}

// Interfaz para los datos del estudiante con notas
interface EstudianteConNotas {
  id: number;
  nombre: string;
  matricula_id: number;
  calificacion_id: number | null;
  nota: number | null;  // usando una sola nota (simplificado)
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

  kpis = {
    attendance_avg: 94.2,
    group_avg: 8.4,
    tasks_delivered: '28/32',
    pending_tasks: 4,
    alert: true
  };

  constructor(
    private asignaturaService: AsignaturaService,
    private periodoService: PeriodoService,
    private matriculaService: MatriculaService,
    private calificacionService: CalificacionService
  ) {}

  ngOnInit() {
    this.loadAsignaturas();
    this.loadPeriodos();
  }

  loadAsignaturas() {
    this.asignaturaService.getAsignaturas().subscribe({
      next: (data: any[]) => {
        this.asignaturas = data;
        if (this.asignaturas.length) {
          this.selectedAsignaturaId = this.asignaturas[0].id;
          this.subjectName = this.asignaturas[0].nombre;
          this.loadMatriculas();
        }
      },
      error: (err) => console.error(err)
    });
  }

  loadPeriodos() {
    this.periodoService.getPeriodos().subscribe({
      next: (data: any[]) => {
        this.periodos = data;
        if (this.periodos.length) {
          this.selectedPeriodoId = this.periodos[0].id;
          this.periodName = this.periodos[0].nombre;
          this.loadMatriculas();
        }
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
    this.matriculaService.getMatriculas({
      asignatura: this.selectedAsignaturaId,
      periodo: this.selectedPeriodoId
    }).subscribe({
      next: (matriculas: MatriculaResponse[]) => {
        this.estudiantes = matriculas.map(m => ({
          id: m.estudiante,
          nombre: `${m.estudiante_nombre} ${m.estudiante_apellidos}`,
          matricula_id: m.id,
          calificacion_id: null,
          nota: null
        }));
        this.loadCalificaciones();
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.error = 'Error al cargar estudiantes matriculados';
        this.loading = false;
      }
    });
  }

  loadCalificaciones() {
    if (!this.selectedAsignaturaId || !this.selectedPeriodoId) return;
    this.calificacionService.getCalificaciones({
      asignatura: this.selectedAsignaturaId,
      periodo: this.selectedPeriodoId
    }).subscribe({
      next: (calificaciones: CalificacionResponse[]) => {
        calificaciones.forEach(cal => {
          const estudiante = this.estudiantes.find(e => e.id === cal.estudiante);
          if (estudiante) {
            estudiante.calificacion_id = cal.id;
            estudiante.nota = cal.nota;
          }
        });
      },
      error: (err) => console.error(err)
    });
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
        next: () => console.log('Calificación actualizada'),
        error: (err) => console.error(err)
      });
    } else {
      this.calificacionService.createCalificacion(data).subscribe({
        next: (newCal: CalificacionResponse) => {
          estudiante.calificacion_id = newCal.id;
          console.log('Calificación creada');
        },
        error: (err) => console.error(err)
      });
    }
  }
}