import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = 'http://127.0.0.1:8000/api';
  private tokenKey = 'access_token';
  private refreshKey = 'refresh_token';
  private roleKey = 'user_role';
  private isBrowser: boolean;

  constructor(
    private http: HttpClient,
    private router: Router,
    @Inject(PLATFORM_ID) platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  login(username: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/token/`, { username, password })
      .pipe(tap((res: any) => {
        if (this.isBrowser) {
          localStorage.setItem(this.tokenKey, res.access);
          localStorage.setItem(this.refreshKey, res.refresh);
          const payload = this.decodeToken(res.access);
          if (payload && payload.role) {
            localStorage.setItem(this.roleKey, payload.role);
          }
        }
      }));
  }

  private decodeToken(token: string): any {
    try {
      return JSON.parse(atob(token.split('.')[1]));
    } catch {
      return null;
    }
  }

getToken(): string | null {
  if (typeof localStorage !== 'undefined') {
    return localStorage.getItem('access_token');
  }
  return null;
}
  getRefreshToken(): string | null {
    if (!this.isBrowser) return null;
    return localStorage.getItem(this.refreshKey);
  }

  getRole(): string | null {
    if (!this.isBrowser) return null;
    return localStorage.getItem(this.roleKey);
  }

  isAuthenticated(): boolean {
    if (!this.isBrowser) return false;
    const token = this.getToken();
    if (!token) return false;
    try {
      const payload = this.decodeToken(token);
      return payload ? Date.now() < payload.exp * 1000 : false;
    } catch {
      return false;
    }
  }

  logout(): void {
    if (this.isBrowser) {
      localStorage.removeItem(this.tokenKey);
      localStorage.removeItem(this.refreshKey);
      localStorage.removeItem(this.roleKey);
    }
    this.router.navigate(['/login']);
  }
}