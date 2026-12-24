import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Decision, VueSignatureEmail } from '../models/demande.model';

@Injectable({ providedIn: 'root' })
export class SignatureEmailService {
  private http = inject(HttpClient);

  voir(jeton: string) {
    return this.http.get<VueSignatureEmail>(`/api/email/${jeton}`);
  }
  decider(jeton: string, decision: Decision) {
    return this.http.post<{ statut: string }>(`/api/email/${jeton}`, decision);
  }
}
