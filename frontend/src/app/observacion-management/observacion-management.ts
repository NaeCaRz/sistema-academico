import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ObservacionService } from '../services/observacion.service';
import { StudentService } from '../services/student.service';
import { GrupoService } from '../services/grupo.service';

@Component({
  selector: 'app-observacion-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './observacion-management.html',
  styleUrls: ['./observacion-management.css']
})
export class ObservacionManagementComponent implements OnInit {
  observaciones: any[] = [];
  estudiantes: any[] = [];
  grupos: any[] = [];
  resumen = { total_semana: 0, porcentaje_cambio: 0, estudiantes_en_riesgo: 0 };
    paginaActual = 1;
  elementosPorPagina = 5;  // ajusta según diseño
  observacionesFiltradas: any[] = [];

  showModal = false;
  editMode = false;
  formData: any = {
    estudiante_id: null,
    categoria: 'ACADEMICA',
    descripcion: '',
    riesgo: 'BAJO'
  };
  
  loading = false;
  error = '';
  
  // Filtros
  filtroGrupoId: number | null = null;
  filtroCategoria: string = '';
  busquedaTexto: string = '';

  constructor(
    private observacionService: ObservacionService,
    private studentService: StudentService,
    private grupoService: GrupoService
  ) {}

  ngOnInit() {
    this.loadEstudiantes();
    this.loadGrupos();
    this.loadResumen();
    this.loadObservaciones();
  }

  loadEstudiantes() {
    this.studentService.getEstudiantes().subscribe({
      next: (data) => this.estudiantes = data,
      error: (err) => console.error('Error cargando estudiantes', err)
    });
  }

  loadGrupos() {
    this.grupoService.getGrupos().subscribe({
      next: (data) => this.grupos = data,
      error: (err) => console.error('Error cargando grupos', err)
    });
  }

  loadResumen() {
    this.observacionService.getResumen().subscribe({
      next: (data) => this.resumen = data,
      error: (err) => console.error('Error cargando resumen', err)
    });
  }

    get observacionesPaginadas() {
    const inicio = (this.paginaActual - 1) * this.elementosPorPagina;
    return this.observacionesFiltradas.slice(inicio, inicio + this.elementosPorPagina);
  }

  get inicioMostrando() {
    return (this.paginaActual - 1) * this.elementosPorPagina;
  }

  get finMostrando() {
    return Math.min(this.paginaActual * this.elementosPorPagina, this.observacionesFiltradas.length);
  }

  get totalPaginas() {
    return Math.ceil(this.observacionesFiltradas.length / this.elementosPorPagina);
  }

  cambiarPagina(pagina: number) {
    if (pagina >= 1 && pagina <= this.totalPaginas) {
      this.paginaActual = pagina;
    }
  }

loadObservaciones() {
    this.loading = true;
    const params: any = {};
    if (this.filtroGrupoId) params.grupo = this.filtroGrupoId;
    if (this.filtroCategoria) params.tipo = this.filtroCategoria;
    if (this.busquedaTexto) params.search = this.busquedaTexto;

    this.observacionService.getObservaciones(params).subscribe({
      next: (data) => {
        const lista = Array.isArray(data) ? data : data.results || [];
        this.observacionesFiltradas = lista;
        this.observaciones = lista; // si aún usas observaciones en otro lugar
        this.paginaActual = 1;      // resetear paginación al filtrar
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.error = 'Error al cargar observaciones';
        this.loading = false;
      }
    });
  }


  aplicarFiltros() {
    this.loadObservaciones();
  }

  openModal(edit: boolean = false, obs?: any) {
    this.editMode = edit;
    if (edit && obs) {
      this.formData = {
        id: obs.id,
        estudiante_id: obs.estudiante,
        categoria: obs.categoria,
        descripcion: obs.descripcion,
        riesgo: obs.riesgo
      };
    } else {
      this.formData = {
        estudiante_id: null,
        categoria: 'ACADEMICA',
        descripcion: '',
        riesgo: 'BAJO'
      };
    }
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.formData = {};
  }

  saveObservacion() {
    const data = {
      estudiante: this.formData.estudiante_id,
      categoria: this.formData.categoria,
      descripcion: this.formData.descripcion,
      riesgo: this.formData.riesgo
    };
    if (this.editMode) {
      this.observacionService.updateObservacion(this.formData.id, data).subscribe({
        next: () => {
          this.loadObservaciones();
          this.loadResumen();
          this.closeModal();
        },
        error: (err) => console.error(err)
      });
    } else {
      this.observacionService.createObservacion(data).subscribe({
        next: () => {
          this.loadObservaciones();
          this.loadResumen();
          this.closeModal();
        },
        error: (err) => console.error(err)
      });
    }
  }

  deleteObservacion(id: number) {
    if (confirm('¿Eliminar observación?')) {
      this.observacionService.deleteObservacion(id).subscribe({
        next: () => {
          this.loadObservaciones();
          this.loadResumen();
        },
        error: (err) => console.error(err)
      });
    }
  }
 
  verReporteDetallado() {
    // Puedes redirigir a un reporte o exportar
    console.log('Generar reporte detallado de estudiantes en riesgo');
    // Ejemplo: this.router.navigate(['/reportes/riesgo']);
  }

}