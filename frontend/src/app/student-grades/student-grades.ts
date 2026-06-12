import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StudentService } from '../services/student.service';

@Component({
  selector: 'app-student-grades',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './student-grades.html',
  styleUrls: ['./student-grades.css']
})
export class GradesComponent implements OnInit {
  grades: any[] = [];
  filteredGrades: any[] = [];
  loading = true;
  error = '';

  // Filtros
  searchText = '';
  filterSubject = '';

  // Paginación
  currentPage = 1;
  pageSize = 10;
  Math = Math;

  constructor(
    private studentService: StudentService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadStudentGrades();
  }

  loadStudentGrades() {
    this.loading = true;
    this.studentService.getGrades().subscribe({
      next: (data: any) => {
        // Soporta respuesta directa o paginada de DRF
        let lista = Array.isArray(data) ? data : (data.results || []);
        this.grades = lista;
        this.applyFilters(); // Inicializa filteredGrades
        this.loading = false;
        this.cdr.detectChanges(); // 🔄 Forzar actualización de la vista
      },
      error: (err) => {
        console.error(err);
        this.error = 'No se pudieron cargar las calificaciones';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  applyFilters() {
    let filtered = [...this.grades];
    if (this.searchText) {
      const s = this.searchText.toLowerCase();
      filtered = filtered.filter(g =>
        g.asignatura_nombre?.toLowerCase().includes(s) ||
        g.estudiante_nombre?.toLowerCase().includes(s) ||
        g.nota?.toString().includes(s)
      );
    }
    if (this.filterSubject) {
      filtered = filtered.filter(g => g.asignatura_nombre === this.filterSubject);
    }
    this.filteredGrades = filtered;
    this.currentPage = 1;
    this.cdr.detectChanges();
  }

  get paginatedGrades() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredGrades.slice(start, start + this.pageSize);
  }

  get totalPages() {
    return Math.ceil(this.filteredGrades.length / this.pageSize);
  }

  nextPage() {
    if (this.currentPage < this.totalPages) this.currentPage++;
  }

  prevPage() {
    if (this.currentPage > 1) this.currentPage--;
  }

  // Obtener lista única de asignaturas para el filtro
  get uniqueSubjects() {
    return [...new Set(this.grades.map(g => g.asignatura_nombre).filter(Boolean))];
  }
}