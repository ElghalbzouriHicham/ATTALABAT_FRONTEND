import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Utilisateur } from '../models/utilisateur.model';
import { environment } from '../../environments/environment';

export interface Inscription {
  code_x3: string;
  email: string;
  telephone: string;
  mot_de_passe: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/api`;
  connexion(email: string, mot_de_passe: string) {
    return this.http.post<{ jeton: string; utilisateur: Utilisateur }>(
      `${this.apiUrl}/connexion`, { email, mot_de_passe });
  }
  demanderCode(donnees: Inscription) {
    return this.http.post(`${this.apiUrl}/inscription/demander-code`, donnees);
  }
  confirmerInscription(email: string, code: string) {
    return this.http.post(`${this.apiUrl}/inscription/confirmer`, { email, code });
  }
}
