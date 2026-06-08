import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CarreraService {
  private apiUrl = 'http://localhost:8000/api/carreras'; // ajusta si tu endpoint es diferente

  constructor(private http: HttpClient) {}

  getCarreras(): Observable<any> {
    return this.http.get(this.apiUrl);
  }

  getCarrera(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${id}/`);
  }

  createCarrera(data: any): Observable<any> {
    return this.http.post(this.apiUrl, data);
  }

  updateCarrera(id: number, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/`, data);
  }

  deleteCarrera(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}/`);
  }
}