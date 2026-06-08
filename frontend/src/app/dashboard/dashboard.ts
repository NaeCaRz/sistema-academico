import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../services/auth.service';
import { DashboardService } from '../services/dashboard.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class Dashboard implements OnInit {
  role: string | null = null;
  kpis: any = {};
  grades: any[] = [];
  attendanceSummary: any = {};
  pendingTasks: any[] = [];
  observations: any[] = [];

  private authService = inject(AuthService);
  private dashboardService = inject(DashboardService);

  ngOnInit() {
    this.role = this.authService.getRole();
    this.loadKPIs();
    if (this.role === 'student') {
      this.loadStudentData();
    }
  }

  loadKPIs() {
    this.dashboardService.getKPIs().subscribe({
      next: (data: any) => {
        this.kpis = data;
      },
      error: (err: any) => console.error(err)
    });
  }

  loadStudentData() {
    this.dashboardService.getStudentGrades().subscribe((data: any) => this.grades = data);
    this.dashboardService.getStudentAttendance().subscribe((data: any) => this.attendanceSummary = data);
    this.dashboardService.getStudentTasks().subscribe((data: any) => this.pendingTasks = data);
    this.dashboardService.getStudentObservations().subscribe((data: any) => this.observations = data);
  }
}