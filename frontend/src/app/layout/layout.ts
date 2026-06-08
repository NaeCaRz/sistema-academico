import { Component, inject, OnInit } from '@angular/core';
import { RouterModule, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';  
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-layout',
    imports: [CommonModule, RouterModule], 

  templateUrl: './layout.html',
  styleUrls: ['./layout.css']
})
export class LayoutComponent implements OnInit {
  role: string | null = null;
  private authService = inject(AuthService);

  ngOnInit() {
    this.role = this.authService.getRole();   // Asegúrate de que getRole() existe
  }

  logout() {
    this.authService.logout();
  }
}