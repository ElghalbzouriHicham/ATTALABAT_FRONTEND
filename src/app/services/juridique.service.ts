import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { tap } from 'rxjs';
import { Cloture, Dossier, Intervention } from '../models/juridique.model';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class JuridiqueService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/api`;
  /** Affiche le menu « Juridique ». */
  readonly acces = signal(false);
  readonly juriste = signal(false);

  droits() {
    return this.http.get<{ acces: boolean; juriste: boolean }>(`${this.apiUrl}/juridique/droits`)
      .pipe(tap(d => { this.acces.set(d.acces); this.juriste.set(d.juriste); }));
  }
  /** url : /api/demandes/{id}/intervention ou /api/email/{jeton}/intervention */
  saisir(url: string, motif: string) {
    return this.http.post<{ id: number }>(`${this.apiUrl}/${url}`, { motif });
  }
  liste() {
    return this.http.get<Intervention[]>(`${this.apiUrl}/juridique/interventions`);
  }
  dossier(id: number) {
    return this.http.get<Dossier>(`${this.apiUrl}/juridique/interventions/${id}`);
  }
  cloturer(id: number, corps: Cloture) {
    return this.http.post(`${this.apiUrl}/juridique/interventions/${id}/cloturer`, corps);
  }
}