import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { SignatureHistorique } from '../models/historique.model';

@Injectable({ providedIn: 'root' })
export class HistoriqueService {
  private http = inject(HttpClient);

  mesSignatures() {
    return this.http.get<SignatureHistorique[]>('/api/mes-signatures');
  }
}