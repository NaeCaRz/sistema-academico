import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class UserService {
  private apiUrl = 'http://127.0.0.1:8000/api';

  constructor(private http: HttpClient) {}

getUsers(): Observable<any[]> {
  return this.http.get<any[]>(`${this.apiUrl}/usuarios/`);
}

  createUser(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/usuarios/`, data);
  }

  updateUser(id: number, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/usuarios/${id}/`, data);
  }

  deleteUser(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/usuarios/${id}/`);
  }
}