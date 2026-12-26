import { Injectable } from '@angular/core';

/** Ce qu'une personne a décidé sur la demande : incrusté dans la colonne de son niveau du tableau X3. */
export interface Cachet {
  role: string;          // Demandeur, Responsable hiérarchique, Responsable de service, DGA, PDG
  nom: string;
  date: string;          // déjà formatée
  image: string | null;  // signature scannée (data URI)
  refusee: boolean;
}

export interface PagesX3 {
  images: string[];
  incruste: boolean;     // true si le tableau de signatures de X3 a été trouvé et rempli
}

/** Intitulé de colonne dans le PDF X3 -> niveau du circuit Attalabat. */
const NIVEAUX: Record<string, string> = {
  'demandeur': 'Demandeur',
  'superieur hierarchique': 'Responsable hiérarchique',
  'responsable de service': 'Responsable de service',
  'dga': 'DGA',
  'pdg': 'PDG',
};

const norm = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();

/** Transforme un PDF en images de pages A4 (seules des images s'impriment de façon fiable avec window.print())
 *  et remplit au passage le tableau de signatures du PDF de X3. */
@Injectable({ providedIn: 'root' })
export class PdfPagesService {
  /** pdf.js est chargé à la demande : il n'alourdit pas le démarrage de l'application. */
  private lib = import('pdfjs-dist').then(m => {
    m.GlobalWorkerOptions.workerSrc = '/pdfjs/pdf.worker.min.mjs';
    return m;
  });

  async pages(pdf: Blob, cachets: Cachet[] = [], largeurPx = 1500): Promise<PagesX3> {
    const { getDocument } = await this.lib;
    const tache = getDocument({ data: new Uint8Array(await pdf.arrayBuffer()) });
    const doc = await tache.promise;
    const images: string[] = [];
    let incruste = false;
    try {
      for (let n = 1; n <= doc.numPages; n++) {
        const page = await doc.getPage(n);
        const viewport = page.getViewport({ scale: largeurPx / page.getViewport({ scale: 1 }).width });
        const canvas = document.createElement('canvas');
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        await page.render({ canvas, viewport, background: '#ffffff' }).promise;
        if (await this.remplirTableau(page, canvas, viewport, cachets)) incruste = true;
        images.push(canvas.toDataURL('image/jpeg', 0.92));
        page.cleanup();
      }
    } finally {
      await tache.destroy();
    }
    return { images, incruste };
  }

  /** Repère le tableau « Fonction / Nom / Date / Visa » grâce à la position des textes, puis y écrit les cachets. */
  private async remplirTableau(page: any, canvas: HTMLCanvasElement, viewport: any, cachets: Cachet[]): Promise<boolean> {
    const contenu = await page.getTextContent();
    const textes = (contenu.items as any[]).filter(i => typeof i.str === 'string' && i.str.trim())
      .map(i => ({ s: norm(i.str), x: i.transform[4] as number, y: i.transform[5] as number, l: i.width as number }));
    const fonction = textes.find(t => t.s === 'fonction');
    if (!fonction) return false;
    const etiquette = (nom: string) => textes.find(t => t.s === nom && Math.abs(t.x - fonction.x) < 6 && t.y < fonction.y);
    const nom = etiquette('nom'), date = etiquette('date'), visa = etiquette('visa');
    const colonnes = textes.filter(t => Math.abs(t.y - fonction.y) < 3 && NIVEAUX[t.s])
      .map(t => ({ niveau: NIVEAUX[t.s], centre: t.x + t.l / 2 })).sort((a, b) => a.centre - b.centre);
    if (!nom || !date || !visa || colonnes.length < 2) return false;

    const echelle = viewport.scale as number;
    const ctx = canvas.getContext('2d')!;
    const point = (x: number, y: number): [number, number] => viewport.convertToViewportPoint(x, y);
    const ligne = (t: { y: number }, ref: { y: number }) => Math.abs(t.y - ref.y) < 3;

    for (let i = 0; i < colonnes.length; i++) {
      const col = colonnes[i];
      const gauche = i > 0 ? (colonnes[i - 1].centre + col.centre) / 2
                           : col.centre - (colonnes[i + 1].centre - col.centre) / 2;
      const droite = i < colonnes.length - 1 ? (col.centre + colonnes[i + 1].centre) / 2
                                              : col.centre + (col.centre - colonnes[i - 1].centre) / 2;
      const largeur = droite - gauche - 6;
      const cachet = cachets.find(c => c.role === col.niveau);
      if (!cachet) continue;

      ctx.fillStyle = '#000';
      ctx.textAlign = 'center';
      const ecrire = (texte: string, y: number, taillePt: number, gras = false, couleur = '#000') => {
        let taille = taillePt;
        const police = () => `${gras ? 'bold ' : ''}${taille * echelle}px Helvetica, Arial, sans-serif`;
        ctx.font = police();
        while (ctx.measureText(texte).width > largeur * echelle && taille > 5) { taille -= 0.3; ctx.font = police(); }
        ctx.fillStyle = couleur;
        const [cx, cy] = point(col.centre, y);
        ctx.fillText(texte, cx, cy);
      };

      // le nom : on n'écrit rien si X3 l'a déjà imprimé dans la cellule (c'est le cas du demandeur)
      const dejaImprime = textes.some(t => ligne(t, nom) && t.s !== 'nom' && t.x + t.l / 2 > gauche && t.x + t.l / 2 < droite);
      if (!dejaImprime) ecrire(cachet.nom, nom.y, 7.8, true);
      ecrire(cachet.date, date.y, 7.2);

      // le visa : la signature scannée, ou la mention du refus
      const haut = date.y - 7, bas = visa.y - 20;
      if (cachet.refusee) {
        ecrire('REFUSÉE', (haut + bas) / 2, 9, true, '#b42318');
      } else if (cachet.image) {
        const img = new Image();
        img.src = cachet.image;
        try { await img.decode(); } catch { continue; }
        const [x1, y1] = point(col.centre - largeur / 2 + 4, haut);
        const [x2, y2] = point(col.centre + largeur / 2 - 4, bas);
        const w = x2 - x1, h = y2 - y1;
        const k = Math.min(w / img.naturalWidth, h / img.naturalHeight);
        ctx.drawImage(img, x1 + (w - img.naturalWidth * k) / 2, y1 + (h - img.naturalHeight * k) / 2,
                      img.naturalWidth * k, img.naturalHeight * k);
      }
    }
    return true;
  }
}