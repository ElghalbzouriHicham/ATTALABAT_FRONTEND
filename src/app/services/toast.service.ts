import { Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environment.prod';

export interface Toast {
  id: number;
  type: 'succes' | 'erreur';
  texte: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly liste = signal<Toast[]>([]);
  private suivant = 0;
  private apiUrl = `${environment.apiUrl}/api`;
  succes(texte: string) { this.ajouter('succes', texte); }
  erreur(texte: string) { this.ajouter('erreur', texte); }

  fermer(id: number) {
    this.liste.update(l => l.filter(t => t.id !== id));
  }

  private ajouter(type: Toast['type'], texte: string) {
    const id = ++this.suivant;
    this.liste.update(l => [...l, { id, type, texte }]);
    setTimeout(() => this.fermer(id), 5000);
  }
}
