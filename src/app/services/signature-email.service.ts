import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Decision, VueSignatureEmail } from '../models/demande.model';
import { environment } from '../../environments/environment.prod';

@Injectable({ providedIn: 'root' })
export class SignatureEmailService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/api`;
  voir(jeton: string) {
    return this.http.get<VueSignatureEmail>(`${this.apiUrl}/email/${jeton}`);
  }
  decider(jeton: string, decision: Decision) {
    return this.http.post<{ statut: string }>(`${this.apiUrl}/email/${jeton}`, decision);
  }
}
