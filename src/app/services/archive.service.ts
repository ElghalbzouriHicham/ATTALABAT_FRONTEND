import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { tap } from 'rxjs';
import { DossierArchive } from '../models/archive.model';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ArchiveService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/api`;

  /** Affiche le menu « Archive ». */
  readonly acces = signal(false);

  droits() {
    return this.http.get<{ acces: boolean }>(`${this.apiUrl}/archives/droits`).pipe(tap(d => this.acces.set(d.acces)));
  }
  liste() {
    return this.http.get<DossierArchive[]>(`${this.apiUrl}/archives`);
  }
  dossier(id: number) {
    return this.http.get<DossierArchive>(`${this.apiUrl}/archives/${id}`);
  }
}