import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PeriodoService {
  private apiUrl = 'http://127.0.0.1:8000/api';

  constructor(private http: HttpClient) {}

  getPeriodos(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/periodos/`);
  }
}