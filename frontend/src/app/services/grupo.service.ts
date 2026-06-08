import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class GrupoService {
  private apiUrl = 'http://localhost:8000/api/grupos';

  constructor(private http: HttpClient) {}

  getGrupos(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }
}