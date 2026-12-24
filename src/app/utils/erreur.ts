import { HttpErrorResponse } from '@angular/common/http';

export function messageErreur(e: HttpErrorResponse): string {
  const detail = e.error?.detail;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) return 'Vérifiez les champs saisis.';
  return 'Le serveur ne répond pas.';
}
