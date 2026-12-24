import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Utilisateur } from '../models/utilisateur.model';

export interface Inscription {
  code_x3: string;
  email: string;
  telephone: string;
  mot_de_passe: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);

  connexion(email: string, mot_de_passe: string) {
    return this.http.post<{ jeton: string; utilisateur: Utilisateur }>(
      '/api/connexion', { email, mot_de_passe });
  }
  demanderCode(donnees: Inscription) {
    return this.http.post('/api/inscription/demander-code', donnees);
  }
  confirmerInscription(email: string, code: string) {
    return this.http.post('/api/inscription/confirmer', { email, code });
  }
}
