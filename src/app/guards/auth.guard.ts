import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SessionService } from '../services/session.service';

export const connecte: CanActivateFn = () =>
  inject(SessionService).jeton() ? true : inject(Router).parseUrl('/connexion');

export const administrateur: CanActivateFn = () =>
  inject(SessionService).utilisateur()?.est_admin ? true : inject(Router).parseUrl('/demandes');
