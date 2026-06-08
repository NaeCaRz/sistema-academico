import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-administration',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './administration.html',
  styleUrls: ['./administration.css']
})
export class AdministrationComponent {
  private router = inject(Router);

  goToUserManagement() {
    this.router.navigate(['/users']);
  }

  goToRolesPermissions() {
    this.router.navigate(['/roles-permissions']);
  }

  goToAcademicParameters() {
    this.router.navigate(['/academic-parameters']);
  }

  goToAuditLogs() {
    this.router.navigate(['/audit-logs']);
  }

  goToAsignaturas() {
  this.router.navigate(['/asignaturas']);
}

}

