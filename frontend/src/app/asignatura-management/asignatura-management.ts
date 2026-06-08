import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AsignaturaService } from '../services/asignatura.service';
import { CarreraService } from '../services/carrera.service';

@Component({
  selector: 'app-asignatura-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './asignatura-management.html',
  styleUrls: ['./asignatura-management.css']
})
export class AsignaturaManagement implements OnInit {
  asignaturas: any[] = [];
  asignaturasFiltradas: any[] = [];
  carreras: any[] = [];
  showModal = false;
  editMode = false;
  formData: any = { creditos: 3 };
  loading = false;
  error: string | null = null;

  // KPIs
  totalAsignaturas = 0;
  totalCreditos = 0;
  promedioCreditos = 0;
  totalCarreras = 0;

  // Filtros
  searchText = '';
  filterCarreraId: number | null = null;

  // Paginación
  page = 1;
  pageSize = 10;

  // Datos para gráficos
  creditosPorCarrera: any[] = [];
  heatmapData: any[] = [];

  constructor(
    private asignaturaService: AsignaturaService,
    private carreraService: CarreraService
  ) {}

  ngOnInit(): void {
    this.loadAsignaturas();
    this.loadCarreras();
  }


  loadAsignaturas() {
    this.loading = true;
    this.error = null;
    this.asignaturaService.getAsignaturas().subscribe({
      next: (data: any) => {
        let lista = [];
        if (Array.isArray(data)) {
          lista = data;
        } else if (data && data.results && Array.isArray(data.results)) {
          lista = data.results;
        }
        this.asignaturas = lista;
        // 🔄 Actualizar KPIs, gráficos y filtros después de cargar
        this.calcularKPIs();
        this.actualizarGraficos();
        this.filterAsignaturas();
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.error = 'Error al cargar asignaturas.';
        this.loading = false;
      }
    });
  }

  loadCarreras() {
    this.carreraService.getCarreras().subscribe({
      next: (data: any) => {
        this.carreras = Array.isArray(data) ? data : data.results || [];
        this.totalCarreras = this.carreras.length;   // ← actualizar KPI de carreras
      },
      error: (err) => console.error('Error al cargar carreras', err)
    });
  }

  calcularKPIs() {
    this.totalAsignaturas = this.asignaturas.length;
    this.totalCreditos = this.asignaturas.reduce((sum, a) => sum + (a.creditos || 0), 0);
    this.promedioCreditos = this.totalAsignaturas ? +(this.totalCreditos / this.totalAsignaturas).toFixed(1) : 0;
  }

  actualizarGraficos() {
    // Agrupar créditos por carrera
    const mapCreditos = new Map<string, number>();
    this.asignaturas.forEach(a => {
      const carreraNombre = a.carrera?.nombre || 'Sin carrera';
      const creditos = a.creditos || 0;
      mapCreditos.set(carreraNombre, (mapCreditos.get(carreraNombre) || 0) + creditos);
    });
    const maxCreditos = Math.max(...Array.from(mapCreditos.values()), 1);
    this.creditosPorCarrera = Array.from(mapCreditos.entries()).map(([carrera, creditos]) => ({
      carrera,
      creditos,
      porcentaje: (creditos / maxCreditos) * 100
    }));

    // Simular datos de calor (puedes cambiar después por datos reales)
    const topAsignaturas = this.asignaturas.slice(0, 5);
    this.heatmapData = topAsignaturas.map(a => ({
      asignatura: a.nombre,
      a2023_1: Math.floor(Math.random() * 50) + 50,
      a2023_2: Math.floor(Math.random() * 50) + 50,
      a2024_1: Math.floor(Math.random() * 50) + 50
    }));
  }

  filterAsignaturas() {
    let filtered = [...this.asignaturas];
    if (this.searchText) {
      const s = this.searchText.toLowerCase();
      filtered = filtered.filter(a => a.nombre.toLowerCase().includes(s) || a.codigo.toLowerCase().includes(s));
    }
    if (this.filterCarreraId) {
      filtered = filtered.filter(a => a.carrera?.id === this.filterCarreraId);
    }
    this.asignaturasFiltradas = filtered;
    this.page = 1;
  }

  get totalPages(): number {
    return Math.ceil(this.asignaturasFiltradas.length / this.pageSize);
  }

  getHeatClass(valor: number): string {
    if (valor >= 70) return 'heat-high';
    if (valor >= 50) return 'heat-medium';
    return 'heat-low';
  }

  openModal(edit: boolean = false, asignatura?: any) {
    this.editMode = edit;
    if (edit && asignatura) {
      this.formData = {
        id: asignatura.id,
        codigo: asignatura.codigo,
        nombre: asignatura.nombre,
        creditos: asignatura.creditos,
        carrera_id: asignatura.carrera ? asignatura.carrera.id : asignatura.carrera_id
      };
    } else {
      this.formData = {
        codigo: '',
        nombre: '',
        creditos: 3,
        carrera_id: null
      };
    }
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.editMode = false;
    this.formData = {};
  }

 saveAsignatura() {
  const data = {
    codigo: this.formData.codigo,
    nombre: this.formData.nombre,
    creditos: this.formData.creditos,
    carrera: this.formData.carrera_id   // ← cambiar de 'carrera_id' a 'carrera'
  };
  if (this.editMode) {
    if (!this.formData.id) {
      console.error('No se puede actualizar: falta el ID');
      return;
    }
    this.asignaturaService.updateAsignatura(this.formData.id, data).subscribe({
      next: () => {
        this.loadAsignaturas();
        this.closeModal();
      },
      error: (err) => console.error('Error actualizando:', err)
    });
  } else {
    this.asignaturaService.createAsignatura(data).subscribe({
      next: () => {
        this.loadAsignaturas();
        this.closeModal();
      },
      error: (err) => console.error('Error creando:', err)
    });
  }
}
  deleteAsignatura(id: number) {
    if (confirm('¿Eliminar asignatura?')) {
      this.asignaturaService.deleteAsignatura(id).subscribe({
        next: () => this.loadAsignaturas(),
        error: (err) => console.error(err)
      });
    }
  }
}