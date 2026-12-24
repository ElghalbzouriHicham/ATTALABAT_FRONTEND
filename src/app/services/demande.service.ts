import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { tap } from 'rxjs';
import {
  Decision, Demande, GroupeBlocage, NouvelleDemande, TypeDemande,
} from '../models/demande.model';

@Injectable({ providedIn: 'root' })
export class DemandeService {
  private http = inject(HttpClient);

  /** Nombre affiché dans le menu « À signer ». */
  readonly nbASigner = signal(0);

  mesDemandes() {
    return this.http.get<Demande[]>('/api/demandes');
  }
  x3Etat() {
    return this.http.get<{ actif: boolean }>('/api/x3/etat');
  }
  creerDansX3(id: number) {
    return this.http.post<Demande>(`/api/demandes/${id}/x3`, {});
  }
  aSigner() {
    return this.http.get<Demande[]>('/api/a-signer').pipe(tap(l => this.nbASigner.set(l.length)));
  }
  detail(id: number) {
    return this.http.get<Demande>(`/api/demandes/${id}`);
  }
  blocages(type: TypeDemande) {
    return this.http.get<GroupeBlocage[]>('/api/blocages', { params: { type } });
  }
  creer(demande: NouvelleDemande) {
    return this.http.post<Demande>('/api/demandes', demande);
  }
  joindre(id: number, fichier: File) {
    const corps = new FormData();
    corps.append('fichier', fichier);
    return this.http.post<Demande>(`/api/demandes/${id}/fichiers`, corps);
  }
  soumettre(id: number) {
    return this.http.post<Demande>(`/api/demandes/${id}/soumettre`, {});
  }
  decider(id: number, decision: Decision) {
    return this.http.post<Demande>(`/api/demandes/${id}/decision`, decision);
  }
  annuler(id: number) {
    return this.http.delete(`/api/demandes/${id}`);
  }
}
