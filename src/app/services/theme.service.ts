import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly sombre = signal(this.lire());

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
