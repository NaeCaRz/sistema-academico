import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StudentService } from '../services/student.service';

@Component({
  selector: 'app-student-grades',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './student-grades.html',
  styleUrls: ['./student-grades.css']
})
export class GradesComponent implements OnInit {
  grades: any[] = [];
  loading = true;
  error = '';

  constructor(private studentService: StudentService) {}

  ngOnInit() {
    this.loadStudentGrades();
  }

  loadStudentGrades() {
    this.studentService.getGrades().subscribe({
      next: (data) => {
        this.grades = data;
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.error = 'No se pudieron cargar las calificaciones';
        this.loading = false;
      }
    });
  }
}