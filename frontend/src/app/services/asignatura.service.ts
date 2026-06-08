import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AsignaturaService {
  private apiUrl = 'http://127.0.0.1:8000/api';

  constructor(private http: HttpClient) {}

  getAsignaturas(): Observable<any> {
    return this.http.get(`${this.apiUrl}/asignaturas/`);
  }
  createAsignatura(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/asignaturas/`, data);
  }
  updateAsignatura(id: number, data: any): Observable<any> {
  return this.http.put(`${this.apiUrl}/asignaturas/${id}/`, data);
}
  deleteAsignatura(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/asignaturas/${id}/`);
  }
  getCarreras(): Observable<any> {
    return this.http.get(`${this.apiUrl}/carreras/`);
  }
  getProfesores(): Observable<any> {
    return this.http.get(`${this.apiUrl}/usuarios/?role=teacher`);
  }
}