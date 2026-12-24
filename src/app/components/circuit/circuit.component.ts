import { DatePipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { Signature } from '../../models/demande.model';
import { LibellePipe } from '../../pipes/libelle.pipe';
import { IconeComponent } from '../icone/icone.component';

/** Parcours des signatures du dernier envoi, puis historique des envois précédents. */
@Component({
  selector: 'app-circuit',
  imports: [DatePipe, LibellePipe, IconeComponent],
  templateUrl: './circuit.component.html',
  styleUrl: './circuit.component.css',
})
export class CircuitComponent {
  signatures = input.required<Signature[]>();
  private dernier = computed(() => Math.max(0, ...this.signatures().map(s => s.cycle)));
  etapes = computed(() => this.signatures().filter(s => s.cycle === this.dernier()));
  anciennes = computed(() => this.signatures().filter(s => s.cycle < this.dernier()));
}
