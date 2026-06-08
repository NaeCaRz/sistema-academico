import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private apiUrl = 'http://127.0.0.1:8000/api';

  constructor(private http: HttpClient) {}

  getKPIs(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/kpi-dashboard/`);
  }

  getStudentGrades(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/estudiante/calificaciones/`);
  }

  getStudentAttendance(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/estudiante/asistencia/`);
  }

  getStudentTasks(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/estudiante/tareas/`);
  }

  getStudentObservations(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/estudiante/observaciones/`);
  }
}