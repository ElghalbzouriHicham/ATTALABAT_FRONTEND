import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { SignatureScanComponent } from '../../components/signature-scan/signature-scan.component';

/** Étape proposée à la première connexion. */
@Component({
  selector: 'app-signature',
  imports: [SignatureScanComponent],
  templateUrl: './signature.component.html',
})
export class SignatureComponent {
  router = inject(Router);
  continuer() {
    this.router.navigateByUrl('/demandes');
  }
}