import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TeacherService {
  private apiUrl = 'http://127.0.0.1:8000/api/teacher';

  constructor(private http: HttpClient) {}

  getStats(): Observable<any> {
    return this.http.get(`${this.apiUrl}/stats/`);
  }

  getCourses(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/courses/`);
  }

  getStudentsByCourse(courseId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/courses/${courseId}/students/`);
  }

  getStudentsWithAttendance(courseId: number, date: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/courses/${courseId}/attendance/`, { params: { date } });
  }

  getGrades(studentId: number, courseId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/grades/`, { params: { student_id: studentId, course_id: courseId } });
  }

  updateGrades(payload: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/grades/update/`, payload);
  }

  saveAttendance(payload: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/attendance/save/`, payload);
  }
}