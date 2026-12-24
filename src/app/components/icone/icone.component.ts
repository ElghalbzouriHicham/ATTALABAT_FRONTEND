import { Component, computed, input } from '@angular/core';

const TRACES: Record<string, string> = {
  plus: 'M12 5v14M5 12h14',
  liste: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  signature: 'M4 20h16M6 16l1-4 9-9 3 3-9 9-4 1z',
  reglages: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 5v4M6 15v4',
  utilisateur: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6',
  sortie: 'M10 4H5v16h5M14 8l4 4-4 4M18 12H9',
  horloge: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  check: 'M5 12.5l4.500 4.500L19 7',
  croix: 'M6 6l12 12M18 6L6 18',
  fichier: 'M7 3h7l4 4v14H7zM14 3v4h4',
  recherche: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  crayon: 'M4 20l1-4L16 5l3 3L8 19z',
  interdit: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM6 6l12 12',
  points: 'M5 12h.01M12 12h.01M19 12h.01',
  imprimer: 'M7 8V3h10v5M7 17H4V9h16v8h-3M7 14h10v7H7z',
  lune: 'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.500 8.500 0 1 0 10.500 10.500z',
  soleil: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500L19 19M5 19l1.500-1.500M17.500 6.500L19 5',
  chevron: 'M9 6l6 6-6 6',
};

@Component({
  selector: 'app-icone',
  templateUrl: './icone.component.html',
  styleUrl: './icone.component.css',
})
export class IconeComponent {
  nom = input.required<string>();
  trace = computed(() => TRACES[this.nom()] ?? '');
}
