import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { DonneesAdmin, RegleBlocage, ServiceEntreprise } from '../models/admin.model';
import { Utilisateur } from '../models/utilisateur.model';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private http = inject(HttpClient);

  donnees() {
    return this.http.get<DonneesAdmin>('/api/admin');
  }
  modifierUtilisateur(u: Utilisateur) {
    return this.http.put(`/api/admin/utilisateurs/${u.id}`, u);
  }
  modifierService(s: ServiceEntreprise) {
    return this.http.put(`/api/admin/services/${s.code}`, s);
  }
  modifierRegle(r: RegleBlocage) {
    return this.http.put(`/api/admin/regles/${r.code}`, r);
  }
  synchroniserServices() {
    return this.http.post<{ total: number }>('/api/admin/services/synchroniser', {});
  }
}
