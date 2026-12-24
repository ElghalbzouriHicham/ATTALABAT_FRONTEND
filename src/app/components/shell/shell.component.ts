import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { DemandeService } from '../../services/demande.service';
import { ThemeService } from '../../services/theme.service';
import { SessionService } from '../../services/session.service';
import { IconeComponent } from '../icone/icone.component';
import { JuridiqueService } from '../../services/juridique.service';
import { ArchiveService } from '../../services/archive.service';
import { SignatureScanComponent } from '../../components/signature-scan/signature-scan.component';
import { SignatureService } from '../../services/signature.service';
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, IconeComponent],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.css',
})
export class ShellComponent {
  session = inject(SessionService);
  demandes = inject(DemandeService);
  theme = inject(ThemeService);
  juridique = inject(JuridiqueService);
  archive = inject(ArchiveService);

  constructor() {
    inject(Router).events
      .pipe(filter(e => e instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe(() => {
                if (this.session.jeton()) {
                  this.proposerSignature();
                  this.demandes.aSigner().subscribe({ error: () => {} });
                  this.juridique.droits().subscribe({ error: () => {} });
                  this.archive.droits().subscribe({ error: () => {} });
                }
      });
  }
  
  private signature = inject(SignatureService);
  private router = inject(Router);

  /** Une seule fois par connexion : si aucune signature n'est enregistrée, on la demande. */
  private proposerSignature() {
    if (sessionStorage.getItem('signature_verifiee')) return;
    sessionStorage.setItem('signature_verifiee', '1');
    this.signature.ma().subscribe({
      next: r => { if (!r.image) this.router.navigateByUrl('/signature'); },
      error: () => sessionStorage.removeItem('signature_verifiee'),
    });
  }
  initiales(nom: string): string {
    return nom.split(' ').filter(Boolean).slice(0, 2).map(m => m[0]).join('').toUpperCase();
  }
}
