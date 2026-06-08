import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface FAQ {
  question: string;
  answer: string;
  open: boolean;
}

@Component({
  selector: 'app-help-center',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './help-center.html',
  styleUrls: ['./help-center.css']
})
export class HelpCenterComponent {
  faqs: FAQ[] = [
    {
      question: '¿Cómo registro una calificación?',
      answer: 'Ve a la sección "Calificaciones y Asistencia", selecciona la materia y el estudiante, luego ingresa la nota.',
      open: false
    },
    {
      question: '¿Qué significa el nivel de alerta "rojo"?',
      answer: 'Indica un alto riesgo académico (promedio bajo o inasistencia recurrente). Se recomienda intervención inmediata.',
      open: false
    },
    {
      question: '¿Puedo exportar reportes?',
      answer: 'Sí, en cada módulo encontrarás un botón "Exportar PDF" o "Exportar a Excel".',
      open: false
    }
  ];
}