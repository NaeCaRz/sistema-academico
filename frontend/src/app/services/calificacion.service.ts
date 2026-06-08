import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class CalificacionService {
  private apiUrl = 'http://127.0.0.1:8000/api';

  constructor(private http: HttpClient) {}

  getCalificaciones(params?: any): Observable<any> {
    return this.http.get(`${this.apiUrl}/calificaciones/`, { params });
  }

  createCalificacion(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/calificaciones/`, data);
  }

  updateCalificacion(id: number, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/calificaciones/${id}/`, data);
  }

  deleteCalificacion(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/calificaciones/${id}/`);
  }
}