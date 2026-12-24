import { Component, inject } from '@angular/core';
import { ToastService } from '../../services/toast.service';
import { IconeComponent } from '../icone/icone.component';

@Component({
  selector: 'app-toasts',
  imports: [IconeComponent],
  templateUrl: './toasts.component.html',
  styleUrl: './toasts.component.css',
})
export class ToastsComponent {
  toasts = inject(ToastService);
}
