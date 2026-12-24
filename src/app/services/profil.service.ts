import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { MonCircuit } from '../models/circuit-moi.model';
import { Utilisateur } from '../models/utilisateur.model';

@Injectable({ providedIn: 'root' })
export class ProfilService {
  private http = inject(HttpClient);

  monCircuit() {
    return this.http.get<MonCircuit>('/api/moi/circuit');
  }
  reclamer(message: string) {
    return this.http.post<{ message: string }>('/api/moi/reclamation', { message });
  }
  modifier(donnees: { email: string; telephone: string }) {
    return this.http.put<{ a_verifier: boolean; utilisateur: Utilisateur }>('/api/moi', donnees);
  }
  confirmerEmail(email: string, code: string) {
    return this.http.post<Utilisateur>('/api/moi/confirmer-email', { email, code });
  }
  changerMotDePasse(ancien: string, nouveau: string) {
    return this.http.put('/api/moi/mot-de-passe', { ancien, nouveau });
  }
}