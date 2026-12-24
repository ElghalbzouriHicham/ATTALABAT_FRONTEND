import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Utilisateur } from '../models/utilisateur.model';

@Injectable({ providedIn: 'root' })
export class SessionService {
  private router = inject(Router);

  readonly utilisateur = signal<Utilisateur | null>(
    JSON.parse(sessionStorage.getItem('utilisateur') ?? 'null'));

  jeton(): string | null {
    return sessionStorage.getItem('jeton');
  }

  ouvrir(jeton: string, utilisateur: Utilisateur) {
    sessionStorage.setItem('jeton', jeton);
    this.maj(utilisateur);
    this.router.navigateByUrl('/demandes');
  }

  maj(utilisateur: Utilisateur) {
    sessionStorage.setItem('utilisateur', JSON.stringify(utilisateur));
    this.utilisateur.set(utilisateur);
  }

  fermer() {
    sessionStorage.clear();
    this.utilisateur.set(null);
    this.router.navigateByUrl('/connexion');
  }
}
