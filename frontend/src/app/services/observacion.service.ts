import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ObservacionService {
  private apiUrl = 'http://localhost:8000/api/observaciones';

  constructor(private http: HttpClient) {}

  getObservaciones(params?: any): Observable<any> {
    let httpParams = new HttpParams();
    if (params) {
      if (params.grupo) httpParams = httpParams.set('grupo', params.grupo);
      if (params.tipo) httpParams = httpParams.set('categoria', params.tipo);
      if (params.search) httpParams = httpParams.set('search', params.search);
    }
    return this.http.get(this.apiUrl, { params: httpParams });
  }

  createObservacion(data: any): Observable<any> {
    return this.http.post(this.apiUrl, data);
  }

  updateObservacion(id: number, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/`, data);
  }

  deleteObservacion(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}/`);
  }

  getResumen(): Observable<any> {
    return this.http.get(`${this.apiUrl}/resumen/`);
  }
}