import { Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environment.prod';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly sombre = signal(this.lire());
  private apiUrl = `${environment.apiUrl}/api`;
  constructor() {
    this.appliquer();
  }

  basculer() {
    this.sombre.update(v => !v);
    this.appliquer();
    try { localStorage.setItem('theme', this.sombre() ? 'sombre' : 'clair'); } catch { /* préférence non gardée */ }
  }

  private lire(): boolean {
    try { return localStorage.getItem('theme') === 'sombre'; } catch { return false; }
  }

  private appliquer() {
    document.documentElement.dataset['theme'] = this.sombre() ? 'sombre' : 'clair';
  }
}
