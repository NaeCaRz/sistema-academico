import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EntregaService {
  private apiUrl = 'http://localhost:8000/api/entregas'; // Ajusta si tu URL es diferente

  constructor(private http: HttpClient) {}

  getEntregas(): Observable<any> {
    return this.http.get(this.apiUrl);
  }

  getEntrega(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${id}/`);
  }

  createEntrega(data: any): Observable<any> {
    return this.http.post(this.apiUrl, data);
  }

  updateEntrega(id: number, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/`, data);
  }

  deleteEntrega(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}/`);
  }
}