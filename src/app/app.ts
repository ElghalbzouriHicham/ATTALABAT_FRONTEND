import { Component } from '@angular/core';
import { ShellComponent } from './components/shell/shell.component';
import { ToastsComponent } from './components/toasts/toasts.component';

@Component({
  selector: 'app-root',
  imports: [ShellComponent, ToastsComponent],
  template: `<app-shell /><app-toasts />`,
})
export class App {}
