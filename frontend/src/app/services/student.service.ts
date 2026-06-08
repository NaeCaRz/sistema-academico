import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {  Observable } from 'rxjs';
import { map } from 'rxjs/operators';



interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}


@Injectable({ providedIn: 'root' })
export class StudentService {
  private apiUrl = 'http://127.0.0.1:8000/api';

  constructor(private http: HttpClient) {}



  // Obtener perfil del estudiante autenticado
  getProfile(): Observable<any> {
    return this.http.get(`${this.apiUrl}/profile/`);
  }

  // Obtener calificaciones del estudiante
  getGrades(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/calificaciones/`);
  }

  // Obtener asistencia del estudiante
  getAttendance(params?: any): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/attendance/`, { params });
  }

  // Obtener tareas asignadas al estudiante
  getTasks(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/tasks/`);
  }

  // Obtener observaciones / tutorías
  getObservations(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/observations/`);
  }
  getEstudiantes(): Observable<any[]> {
  return this.http.get<any[]>(`${this.apiUrl}/estudiantes/`);
}
createEstudiante(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/estudiantes/`, data);
  }

  updateEstudiante(id: number, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/estudiantes/${id}/`, data);
  }

  deleteEstudiante(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/estudiantes/${id}/`);
  }

  getCarreras(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/carreras/`);
  }



}


