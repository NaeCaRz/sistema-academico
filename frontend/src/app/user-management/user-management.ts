import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../services/user.service';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-management.html',
  styleUrls: ['./user-management.css']
})
export class UserManagement implements OnInit {
  usuarios: any[] = [];
  usuariosFiltrados: any[] = [];
  showModal = false;
  editMode = false;
  formData: any = { role: 'student' };
  loading = false;
  error: string | null = null;

  // KPIs
  totalUsuarios = 0;
  totalAdmin = 0;
  totalTeacher = 0;
  totalStudent = 0;

  // Filtros
  searchText = '';
  filterRol = '';

  // Paginación
  page = 1;
  pageSize = 10;
  Math = Math; // Para usar en la plantilla

  constructor(
    private userService: UserService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers() {
    this.loading = true;
    this.userService.getUsers().subscribe({
      next: (data: any) => {
        let lista = Array.isArray(data) ? data : data.results || [];
        this.usuarios = lista;
        this.calcularKPIs();
        this.filterUsers(); // esto ya llama a detectChanges internamente
        this.loading = false;
        this.cdr.detectChanges(); // fuerza actualización de la vista
      },
      error: (err: any) => {
        console.error(err);
        this.error = 'Error al cargar usuarios';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  calcularKPIs() {
    this.totalUsuarios = this.usuarios.length;
    this.totalAdmin = this.usuarios.filter(u => u.role === 'admin').length;
    this.totalTeacher = this.usuarios.filter(u => u.role === 'teacher').length;
    this.totalStudent = this.usuarios.filter(u => u.role === 'student').length;
  }

  filterUsers() {
    let filtered = [...this.usuarios];
    if (this.searchText) {
      const s = this.searchText.toLowerCase();
      filtered = filtered.filter(u => 
        u.username.toLowerCase().includes(s) || 
        u.email.toLowerCase().includes(s)
      );
    }
    if (this.filterRol) {
      filtered = filtered.filter(u => u.role === this.filterRol);
    }
    this.usuariosFiltrados = filtered;
    this.page = 1; // resetear página al filtrar
    this.cdr.detectChanges(); // forzar actualización
  }

  get totalPages(): number {
    return Math.ceil(this.usuariosFiltrados.length / this.pageSize);
  }

  get paginatedUsuarios() {
    const start = (this.page - 1) * this.pageSize;
    return this.usuariosFiltrados.slice(start, start + this.pageSize);
  }

  nextPage() {
    if (this.page < this.totalPages) {
      this.page++;
      this.cdr.detectChanges();
    }
  }

  prevPage() {
    if (this.page > 1) {
      this.page--;
      this.cdr.detectChanges();
    }
  }

  getInitials(username: string): string {
    if (!username || username.length < 2) return '??';
    return username.substring(0, 2).toUpperCase();
  }

  openModal(edit: boolean = false, user?: any) {
    this.editMode = edit;
    if (edit && user) {
      this.formData = { ...user, password: '' };
    } else {
      this.formData = { username: '', email: '', password: '', role: 'student' };
    }
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.formData = {};
    this.cdr.detectChanges();
  }

  saveUser() {
    if (this.editMode) {
      const updateData = { 
        username: this.formData.username, 
        email: this.formData.email, 
        role: this.formData.role 
      };
      this.userService.updateUser(this.formData.id, updateData).subscribe({
        next: () => {
          this.loadUsers();
          this.closeModal();
        },
        error: (err: any) => console.error(err)
      });
    } else {
      this.userService.createUser(this.formData).subscribe({
        next: () => {
          this.loadUsers();
          this.closeModal();
        },
        error: (err: any) => console.error(err)
      });
    }
  }

  deleteUser(id: number) {
    if (confirm('¿Eliminar usuario?')) {
      this.userService.deleteUser(id).subscribe({
        next: () => this.loadUsers(),
        error: (err: any) => console.error(err)
      });
    }
  }
}