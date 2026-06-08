import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const studentGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const role = auth.getRole();
  if (auth.isAuthenticated() && role === 'student') {
    return true;
  } else {
    router.navigate(['/unauthorized']); // o a login
    return false;
  }
};