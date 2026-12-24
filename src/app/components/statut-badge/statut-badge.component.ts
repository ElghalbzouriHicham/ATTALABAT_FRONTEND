import { Component, input } from '@angular/core';
import { LibellePipe } from '../../pipes/libelle.pipe';

@Component({
  selector: 'app-statut-badge',
  imports: [LibellePipe],
  templateUrl: './statut-badge.component.html',
  styleUrl: './statut-badge.component.css',
})
export class StatutBadgeComponent {
  statut = input.required<string>();
}
