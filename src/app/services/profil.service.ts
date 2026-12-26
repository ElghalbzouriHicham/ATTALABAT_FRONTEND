import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { MonCircuit } from '../models/circuit-moi.model';
import { Utilisateur } from '../models/utilisateur.model';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ProfilService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/api`;
  monCircuit() {
    return this.http.get<MonCircuit>(`${this.apiUrl}/moi/circuit`);
  }
  reclamer(message: string) {
    return this.http.post<{ message: string }>(`${this.apiUrl}/moi/reclamation`, { message });
  }
  modifier(donnees: { email: string; telephone: string }) {
    return this.http.put<{ a_verifier: boolean; utilisateur: Utilisateur }>(`${this.apiUrl}/moi`, donnees);
  }
  confirmerEmail(email: string, code: string) {
    return this.http.post<Utilisateur>(`${this.apiUrl}/moi/confirmer-email`, { email, code });
  }
  changerMotDePasse(ancien: string, nouveau: string) {
    return this.http.put(`${this.apiUrl}/moi/mot-de-passe`, { ancien, nouveau });
  }
}