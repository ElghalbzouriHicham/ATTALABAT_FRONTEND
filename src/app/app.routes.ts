import { Routes } from '@angular/router';
import { administrateur, connecte } from './guards/auth.guard';
import { AdminComponent } from './pages/admin/admin.component';
import { ConnexionComponent } from './pages/connexion/connexion.component';
import { InscriptionComponent } from './pages/inscription/inscription.component';
import { DetailComponent } from './pages/detail/detail.component';
import { ListeComponent } from './pages/liste/liste.component';
import { NouvelleComponent } from './pages/nouvelle/nouvelle.component';
import { ProfilComponent } from './pages/profil/profil.component';
import { SignatureEmailComponent } from './pages/signature-email/signature-email.component';
import { HistoriqueComponent } from './pages/historique/historique.component';
import { InterventionComponent } from './pages/intervention/intervention.component';
import { JuridiqueComponent } from './pages/juridique/juridique.component';
import { ArchiveComponent } from './pages/archive/archive.component';
import { DossierArchiveComponent } from './pages/dossier-archive/dossier-archive.component';
import { SignatureComponent } from './pages/signature/signature.component';

export const routes: Routes = [
  { path: 'connexion', component: ConnexionComponent },
  { path: 'inscription', component: InscriptionComponent },
  { path: 'email/:jeton', component: SignatureEmailComponent },
  { path: 'nouvelle', component: NouvelleComponent, canActivate: [connecte] },
  { path: 'historique', component: HistoriqueComponent, canActivate: [connecte] },
  { path: 'demandes', component: ListeComponent, canActivate: [connecte] },
  { path: 'juridique', component: JuridiqueComponent, canActivate: [connecte] },
  { path: 'juridique/:id', component: InterventionComponent, canActivate: [connecte] },
  { path: 'archive', component: ArchiveComponent, canActivate: [connecte] },
  { path: 'archive/:id', component: DossierArchiveComponent, canActivate: [connecte] },
  { path: 'a-signer', component: ListeComponent, data: { aSigner: true }, canActivate: [connecte] },
  { path: 'demandes/:id', component: DetailComponent, canActivate: [connecte] },
  { path: 'profil', component: ProfilComponent, canActivate: [connecte] },
  { path: 'admin', component: AdminComponent, canActivate: [connecte, administrateur] },
  { path: 'signature', component: SignatureComponent, canActivate: [connecte] },
  { path: '**', redirectTo: 'demandes' },
];
