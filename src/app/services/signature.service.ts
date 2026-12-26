import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../environments/environment.prod';

@Injectable({ providedIn: 'root' })
export class SignatureService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/api`;
  ma() {
    return this.http.get<{ image: string | null }>(`${this.apiUrl}/moi/signature`);
  }
  /** Extrait la signature du scan sans l'enregistrer. */
  apercu(fichier: File) {
    const corps = new FormData();
    corps.append('fichier', fichier);
    return this.http.post<{ image: string; methode: string }>(`${this.apiUrl}/moi/signature/apercu`, corps);
  }
  enregistrer(image: string) {
    return this.http.put<{ image: string }>(`${this.apiUrl}/moi/signature`, { image });
  }
}