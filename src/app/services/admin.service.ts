import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { DonneesAdmin, RegleBlocage, ServiceEntreprise } from '../models/admin.model';
import { Utilisateur } from '../models/utilisateur.model';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/api`;
  donnees() {
    return this.http.get<DonneesAdmin>(`${this.apiUrl}`);
  }
  modifierUtilisateur(u: Utilisateur) {
    return this.http.put(`${this.apiUrl}/utilisateurs/${u.id}`, u);
  }
  modifierService(s: ServiceEntreprise) {
    return this.http.put(`${this.apiUrl}/services/${s.code}`, s);
  }
  modifierRegle(r: RegleBlocage) {
    return this.http.put(
      `${this.apiUrl}/regles/${r.code}`,
      r
    );
  }
  synchroniserServices() {
    return this.http.post<{ total: number }>(`${this.apiUrl}/services/synchroniser`, {});
  }
}
