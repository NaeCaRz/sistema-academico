import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StudentService } from '../services/student.service';
import { ChangeDetectorRef } from '@angular/core';


@Component({
  selector: 'app-student-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './student-management.html',
  styleUrls: ['./student-management.css']
})
export class StudentManagement implements OnInit {
  estudiantes: any[] = [];
  estudiantesFiltrados: any[] = [];
  carreras: any[] = [];


  // KPIs
  totalEstudiantes = 0;
  estudiantesCriticos = 0;
  gpaPromedio = 0;
  asistenciaGlobal = 0;

  // Filtros
  searchText = '';
  filterRiesgo = '';

  // Paginación
  p = 1;
  itemsPerPage = 10;


  // Modal
  showModal = false;
  editMode = false;
  formData: any = { activo: true };
  loading = false;
  error: string | null = null;

  constructor(private studentService: StudentService,   
              private cdr: ChangeDetectorRef
) {}
   


  ngOnInit(): void {
    this.loadEstudiantes();
    this.loadCarreras();
  }
  
   get totalPaginas(): number {
    return Math.ceil(this.estudiantesFiltrados.length / this.itemsPerPage);
  }
  cambiarPagina(nuevaPagina: number) {
  if (nuevaPagina >= 1 && nuevaPagina <= this.totalPaginas) {
    this.p = nuevaPagina;
  }
}


  
  loadEstudiantes() {
    this.loading = true;
    this.studentService.getEstudiantes().subscribe({
      next: (data: any) => {
        const lista: any[] = Array.isArray(data) ? data : data.results || [];
        this.estudiantes = lista.map((est: any) => ({   // ← tipado explícito
          ...est,
          gpa: this.calcularGPA(est),
          asistencia: this.calcularAsistencia(est),
          riesgo: this.calcularRiesgo(est)
        }));
        this.calcularKPIs();
        this.filterStudents();
         this.cdr.detectChanges();
         this.loading = false;
      },
      error: (err) => { /* ... */ }
    });
  }

  // Simulación de métricas - reemplazar con datos reales de calificaciones y asistencias
  private calcularGPA(est: any): number {
    // Simulación: entre 5.0 y 9.5
    return +(Math.random() * (9.5 - 5.0) + 5.0).toFixed(1);
  }
  private calcularAsistencia(est: any): number {
    return Math.floor(Math.random() * (100 - 60) + 60);
  }
  private calcularRiesgo(est: any): string {
    const gpa = est.gpa || 0;
    const asist = est.asistencia || 0;
    if (gpa < 6.0 || asist < 70) return 'CRITICO';
    if (gpa < 7.5 || asist < 85) return 'ALERTA';
    return 'BAJO';
  }

  calcularKPIs() {
    this.totalEstudiantes = this.estudiantes.length;
    this.estudiantesCriticos = this.estudiantes.filter(e => e.riesgo === 'CRITICO').length;
    const sumGPA = this.estudiantes.reduce((acc, e) => acc + e.gpa, 0);
    this.gpaPromedio = +(sumGPA / this.totalEstudiantes).toFixed(1);
    const sumAsis = this.estudiantes.reduce((acc, e) => acc + e.asistencia, 0);
    this.asistenciaGlobal = Math.floor(sumAsis / this.totalEstudiantes);
  }

  filterStudents() {
    let filtered = [...this.estudiantes];
    if (this.searchText) {
      const search = this.searchText.toLowerCase();
      filtered = filtered.filter(e =>
        e.nombre.toLowerCase().includes(search) ||
        e.apellidos.toLowerCase().includes(search) ||
        e.matricula.toLowerCase().includes(search)
      );
    }
    if (this.filterRiesgo) {
      filtered = filtered.filter(e => e.riesgo === this.filterRiesgo);
    }
    this.estudiantesFiltrados = filtered;
    this.p = 1; // resetear paginación
  }

 loadCarreras() {
  this.studentService.getCarreras().subscribe({
    next: (data: any) => {
      if (Array.isArray(data)) {
        this.carreras = data;
      } else if (data && data.results && Array.isArray(data.results)) {
        this.carreras = data.results;
      } else {
        this.carreras = [];
        console.warn('Formato de respuesta inesperado para carreras', data);
      }
    },
    error: (err) => console.error('Error al cargar carreras', err)
  });
}

 openModal(edit: boolean = false, estudiante?: any) {
  this.editMode = edit;
  if (edit && estudiante) {
    this.formData = {
      id: estudiante.id,
      matricula: estudiante.matricula,
      nombre: estudiante.nombre,
      apellidos: estudiante.apellidos,
      email: estudiante.email,
      carrera_id: estudiante.carrera?.id || estudiante.carrera,
      ano_ingreso: estudiante.ano_ingreso,
      grupo: estudiante.grupo,
      activo: estudiante.activo,
      riesgo: estudiante.riesgo || 'BAJO'   // ← cargar el riesgo existente
    };
  } else {
    this.formData = {
      matricula: '',
      nombre: '',
      apellidos: '',
      email: '',
      carrera_id: null,
      ano_ingreso: new Date().getFullYear(),
      grupo: '',
      activo: true,
      riesgo: 'BAJO'
    };
  }
  this.showModal = true;
}

  closeModal() { this.showModal = false; this.formData = {}; }

  saveEstudiante() {
  const data = {
    matricula: this.formData.matricula,
    nombre: this.formData.nombre,
    apellidos: this.formData.apellidos,
    email: this.formData.email,
    carrera_id: this.formData.carrera_id,
    ano_ingreso: this.formData.ano_ingreso,
    grupo: this.formData.grupo,
    activo: this.formData.activo,
    riesgo: this.formData.riesgo   // ← enviar el riesgo seleccionado
  };
  if (this.editMode) {
    this.studentService.updateEstudiante(this.formData.id, data).subscribe({
      next: () => {
        this.loadEstudiantes();
        this.closeModal();
      },
      error: (err) => console.error(err)
    });
  } else {
    this.studentService.createEstudiante(data).subscribe({
      next: () => {
        this.loadEstudiantes();
        this.closeModal();
      },
      error: (err) => console.error(err)
    });
  }
}

  deleteEstudiante(id: number) {
    if (confirm('¿Eliminar estudiante?')) {
      this.studentService.deleteEstudiante(id).subscribe(() => this.loadEstudiantes());
    }
  }

  getInitials(est: any): string {
  const nombre = est.nombre || '';
  const apellidos = est.apellidos || '';
  const inicialNombre = nombre.charAt(0).toUpperCase();
  const inicialApellido = apellidos.charAt(0).toUpperCase();
  return inicialNombre + inicialApellido;
}
}