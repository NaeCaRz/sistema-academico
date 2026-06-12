import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AttendanceService } from '../services/attendance.service';
import { AsignaturaService } from '../services/asignatura.service';
import { StudentService } from '../services/student.service';

@Component({
  selector: 'app-attendance-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './attendance.html',
  styleUrls: ['./attendance.css']
})
export class AttendanceComponent implements OnInit {
  asistencias: any[] = [];
  asignaturas: any[] = [];
  estudiantes: any[] = [];
  showModal = false;
  editMode = false;
  formData: any = { fecha: new Date().toISOString().slice(0,10), estado: 'presente' };
  loading = false;
  error = '';

  stats: any = { por_subject: [], global: {} };
  matrixColumns: any[] = [];
  matrixRows: any[] = [];
  matrixLoading = false;

  // Filtros
  filtroAsignaturaId: number | null = null;
  filtroEstudianteId: number | null = null;
  filtroFecha: string = ''; // Vacío = sin filtro de fecha

  // Paginación
  currentPage = 1;
  pageSize = 10;
  Math = Math;

  constructor(
    private attendanceService: AttendanceService,
    private asignaturaService: AsignaturaService,
    private studentService: StudentService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadAsignaturas();
    this.loadEstudiantes();
    this.loadAsistencias();
  }

  get paginatedAsistencias(): any[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.asistencias.slice(start, start + this.pageSize);
  }

  get totalPages(): number {
    return Math.ceil(this.asistencias.length / this.pageSize);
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

  loadAsignaturas() {
    this.asignaturaService.getAsignaturas().subscribe({
      next: (data: any) => {
        this.asignaturas = Array.isArray(data) ? data : data.results || [];
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error cargando asignaturas', err)
    });
  }

  loadEstudiantes() {
    this.studentService.getEstudiantes().subscribe({
      next: (data: any) => {
        this.estudiantes = Array.isArray(data) ? data : data.results || [];
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error cargando estudiantes', err)
    });
  }

  loadAsistencias() {
    this.loading = true;
    this.error = '';
    const params: any = {};
    if (this.filtroAsignaturaId) params.asignatura = this.filtroAsignaturaId;
    if (this.filtroEstudianteId) params.estudiante = this.filtroEstudianteId;
    if (this.filtroFecha) params.fecha = this.filtroFecha; // solo si tiene valor

    this.attendanceService.getAsistencias(params).subscribe({
      next: (data: any) => {
        console.log('🔍 Respuesta de asistencias:', data);
        const lista = Array.isArray(data) ? data : (data.results || []);
        this.asistencias = lista;
        console.log(`📊 Total asistencias cargadas: ${this.asistencias.length}`);
        // Resetear paginación a la primera página
        this.currentPage = 1;
        this.loading = false;
        if (this.asistencias.length === 0) {
          this.error = '⚠️ No se encontraron registros de asistencia. Prueba otros filtros o verifica que existan datos.';
        }
        this.cdr.detectChanges(); // 🔄 FORZAR ACTUALIZACIÓN DE VISTA
      },
      error: (err) => {
        console.error('❌ Error al cargar asistencias:', err);
        this.error = 'Error al cargar asistencias. Revisa la conexión o los permisos.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  openModal(edit: boolean = false, asistencia?: any) {
    this.editMode = edit;
    if (edit && asistencia) {
      this.formData = { ...asistencia };
      if (this.formData.fecha) {
        this.formData.fecha = this.formData.fecha.slice(0, 10);
      }
    } else {
      this.formData = {
        estudiante_id: null,
        asignatura_id: null,
        fecha: new Date().toISOString().slice(0, 10),
        estado: 'presente',
        justificado: false
      };
    }
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.formData = {};
    this.cdr.detectChanges();
  }

  saveAsistencia() {
    const data = {
      estudiante: this.formData.estudiante_id,
      asignatura: this.formData.asignatura_id,
      fecha: this.formData.fecha,
      estado: this.formData.estado,
      justificado: this.formData.justificado || false
    };
    if (this.editMode) {
      this.attendanceService.updateAsistencia(this.formData.id, data).subscribe({
        next: () => {
          this.loadAsistencias();
          this.closeModal();
          this.cdr.detectChanges();
        },
        error: (err) => console.error('Error actualizando asistencia', err)
      });
    } else {
      this.attendanceService.createAsistencia(data).subscribe({
        next: () => {
          this.loadAsistencias();
          this.closeModal();
          this.cdr.detectChanges();
        },
        error: (err) => console.error('Error creando asistencia', err)
      });
    }
  }

  deleteAsistencia(id: number) {
    if (confirm('¿Eliminar registro de asistencia?')) {
      this.attendanceService.deleteAsistencia(id).subscribe({
        next: () => {
          this.loadAsistencias();
          this.cdr.detectChanges();
        },
        error: (err) => console.error('Error eliminando', err)
      });
    }
  }

  aplicarFiltros() {
    this.currentPage = 1;
    this.loadAsistencias();
  }

  loadStats() {
    this.attendanceService.getStats().subscribe({
      next: (data) => {
        this.stats = data;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error cargando estadísticas (quizás endpoint no existe)', err)
    });
  }

  loadMatrix() {
    this.matrixLoading = true;
    this.attendanceService.getMatrix().subscribe({
      next: (data) => {
        this.matrixColumns = data.columns || [];
        this.matrixRows = data.rows || [];
        this.matrixLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error cargando matriz de asistencia', err);
        this.matrixLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  getColor(percentage: number): string {
    if (percentage >= 80) return '#22c55e';
    if (percentage >= 60) return '#eab308';
    return '#ef4444';
  }

  debugFetchAll() {
    this.attendanceService.getAsistencias({}).subscribe(data => {
      console.log('🔎 Todas las asistencias (sin filtros):', data);
    });
  }
}