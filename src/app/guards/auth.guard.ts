import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

import { AuthService } from '../servizos/auth.service';

export const authGuard: CanActivateFn = () => { // comproba se o usuario esta logueado e se non o manda a iniciar sesión
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.estaLogueado()) {
    return true;
  }

  router.navigate(['/iniciar-sesion']);
  return false;
};