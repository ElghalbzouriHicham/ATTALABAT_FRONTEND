import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { DonneesAdmin } from '../../models/admin.model';
import { AdminService } from '../../services/admin.service';
import { ToastService } from '../../services/toast.service';
import { messageErreur } from '../../utils/erreur';

@Component({
  selector: 'app-admin',
  imports: [FormsModule],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css',
})
export class AdminComponent {
  service = inject(AdminService);
  private toasts = inject(ToastService);

  donnees = signal<DonneesAdmin | null>(null);
  onglet = signal<'utilisateurs' | 'services' | 'regles'>('utilisateurs');
  recherche = signal('');
  utilisateurs = computed(() => {
    const q = this.recherche().trim().toLowerCase();
    return (this.donnees()?.utilisateurs ?? []).filter(u =>
      `${u.code_x3} ${u.nom} ${u.email}`.toLowerCase().includes(q));
  });

  constructor() {
    this.charger();
  }

  charger() {
    this.service.donnees().subscribe({
      next: d => this.donnees.set(d),
      error: e => this.toasts.erreur(messageErreur(e)),
    });
  }

  enregistrer(requete: Observable<unknown>) {
    requete.subscribe({
      next: () => { this.toasts.succes('Enregistré.'); this.charger(); },
      error: e => this.toasts.erreur(messageErreur(e)),
    });
  }

  synchroniser() {
    this.service.synchroniserServices().subscribe({
      next: r => { this.toasts.succes(`${r.total} services synchronisés.`); this.charger(); },
      error: e => this.toasts.erreur(messageErreur(e)),
    });
  }
}
