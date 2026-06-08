// api.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private baseUrl = 'http://localhost:8000/api'; // URL de tu backend Django

  constructor(private http: HttpClient) { }

  // Métodos para estudiantes
  getEstudiantes(): Observable<any> {
    return this.http.get(`${this.baseUrl}/estudiantes/`);
  }

  getEstudiante(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/estudiantes/${id}/`);
  }

  createEstudiante(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/estudiantes/`, data);
  }

  updateEstudiante(id: number, data: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/estudiantes/${id}/`, data);
  }

  deleteEstudiante(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/estudiantes/${id}/`);
  }

  // Métodos para calificaciones
  getCalificaciones(params?: any): Observable<any> {
    return this.http.get(`${this.baseUrl}/calificaciones/`, { params });
  }

  createCalificacion(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/calificaciones/`, data);
  }

  // ... similares para Asistencia, Observaciones, etc.
}