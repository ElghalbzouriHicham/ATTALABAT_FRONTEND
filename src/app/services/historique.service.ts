import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { SignatureHistorique } from '../models/historique.model';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class HistoriqueService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/api`;
  mesSignatures() {
    return this.http.get<SignatureHistorique[]>(`${this.apiUrl}/mes-signatures`);
  }
}