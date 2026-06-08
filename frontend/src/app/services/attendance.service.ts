import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AttendanceService {
  private apiUrl = 'http://127.0.0.1:8000/api';

  constructor(private http: HttpClient) {}

  getAsistencias(params?: any): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/asistencias/`, { params });
  }

  createAsistencia(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/asistencias/`, data);
  }

  updateAsistencia(id: number, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/asistencias/${id}/`, data);
  }

  deleteAsistencia(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/asistencias/${id}/`);
  }

getStats(): Observable<any> {
  return this.http.get(`${this.apiUrl}/attendance-stats/`);
}
getMatrix(): Observable<any> {
  return this.http.get(`${this.apiUrl}/attendance-matrix/`);
}

}