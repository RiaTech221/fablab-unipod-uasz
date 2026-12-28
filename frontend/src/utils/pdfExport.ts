import type { Course, Lesson } from '../types';
import { resolveTutorialUrl } from '../components/VideoTutorialPlayer';

/**
 * Lightweight pure-TypeScript PDF 1.4 generator (zero external dependencies).
 * Produces a valid, printable, downloadable .pdf tutorial guide for any FabLab course.
 */
function sanitizePdfText(input: string): string {
  return (input || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // strip accents for WinAnsi/Helvetica compatibility
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .trim();
}

function wrapLines(text: string, maxChars: number): string[] {
  const clean = sanitizePdfText(text);
  if (!clean) return [];
  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if ((current + ' ' + w).trim().length > maxChars) {
      if (current) lines.push(current);
      current = w;
    } else {
      current = (current + ' ' + w).trim();
    }
  }
  if (current) lines.push(current);
  return lines;
}

interface PdfLine {
  text: string;
  size: number;
  bold?: boolean;
  color?: string;
  gapAfter?: number;
}

function buildPdfBytes(lines: PdfLine[]): Uint8Array {
  const pages: string[] = [];
  let y = 780;
  let stream = '';

  const startNewPage = () => {
    if (stream) pages.push(stream);
    stream = '';
    // Top UASZ dark-green accent bar on each page
    stream += '0.035 0.251 0.169 rg 0 822 595 20 re f\n';
    y = 785;
  };

  startNewPage();

  for (const item of lines) {
    const step = item.size + (item.gapAfter ?? 6);
    if (y - step < 56) {
      startNewPage();
    }
    const font = item.bold ? '/F2' : '/F1';
    const color = item.color || '0.05 0.17 0.12';
    stream += `BT ${font} ${item.size} Tf ${color} rg 48 ${y} Td (${item.text}) Tj ET\n`;
    y -= step;
  }

  // Footer on last page
  stream += 'BT /F1 9 Tf 0.35 0.45 0.40 rg 48 30 Td (FabLab UniPod x Universite Assane Seck de Ziguinchor - Guide pedagogique) Tj ET\n';
  pages.push(stream);

  const objects: string[] = [];
  // 1: Catalog, 2: Pages, 3: Helvetica, 4: Helvetica-Bold
  objects.push('1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj');
  const pageObjNums: number[] = [];
  const firstPageObj = 5;
  for (let i = 0; i < pages.length; i++) {
    pageObjNums.push(firstPageObj + i * 2);
  }
  objects.push(
    `2 0 obj << /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(' ')}] /Count ${pages.length} >> endobj`
  );
  objects.push('3 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj');
  objects.push('4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >> endobj');

  for (let i = 0; i < pages.length; i++) {
    const pageNum = firstPageObj + i * 2;
    const contentNum = pageNum + 1;
    const content = pages[i];
    objects.push(
      `${pageNum} 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentNum} 0 R >> endobj`
    );
    objects.push(`${contentNum} 0 obj << /Length ${content.length} >> stream\n${content}endstream endobj`);
  }

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj + '\n';
  }
  const xrefPos = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;

  return new TextEncoder().encode(pdf);
}

export function downloadCoursePdf(course: Course, lessons: Lesson[]): void {
  const lines: PdfLine[] = [];

  lines.push({
    text: sanitizePdfText('FABLAB UNIPOD x UNIVERSITE ASSANE SECK DE ZIGUINCHOR'),
    size: 10,
    bold: true,
    color: '0.075 0.541 0.333',
    gapAfter: 10,
  });

  for (const l of wrapLines(course.title, 54)) {
    lines.push({ text: l, size: 18, bold: true, color: '0.024 0.200 0.125', gapAfter: 6 });
  }

  lines.push({
    text: sanitizePdfText(
      `Categorie: ${course.category}  |  Niveau: ${course.level}  |  Duree: ${course.duration}  |  Formateur: ${course.trainer_name || 'UniPod-UASZ'}`
    ),
    size: 10,
    color: '0.28 0.39 0.34',
    gapAfter: 14,
  });

  lines.push({ text: 'PRESENTATION DU COURS', size: 12, bold: true, color: '0.035 0.251 0.169', gapAfter: 6 });
  for (const l of wrapLines(course.description || course.summary, 86)) {
    lines.push({ text: l, size: 10.5, gapAfter: 4 });
  }
  lines.push({ text: ' ', size: 8, gapAfter: 6 });

  lines.push({ text: 'CHAPITRES & TUTORIELS', size: 12, bold: true, color: '0.035 0.251 0.169', gapAfter: 8 });

  const unlocked = lessons.filter((l) => !l.locked);
  for (const l of unlocked) {
    for (const tl of wrapLines(`${l.position}. ${l.title}`, 72)) {
      lines.push({ text: tl, size: 12, bold: true, color: '0.024 0.200 0.125', gapAfter: 4 });
    }
    for (const cl of wrapLines(l.content || '', 86)) {
      lines.push({ text: cl, size: 10, gapAfter: 4 });
    }
    const vid = resolveTutorialUrl(l.video_url, course.category, l.position);
    lines.push({
      text: sanitizePdfText(`Tutoriel video YouTube : ${vid}`),
      size: 9.5,
      color: '0.075 0.541 0.333',
      gapAfter: 12,
    });
  }

  if (unlocked.length < lessons.length) {
    lines.push({
      text: sanitizePdfText(
        `Note: ${lessons.length - unlocked.length} chapitre(s) supplementaire(s) disponible(s) apres inscription complete sur la plateforme.`
      ),
      size: 9.5,
      color: '0.4 0.4 0.4',
      gapAfter: 10,
    });
  }

  lines.push({ text: 'CONSIGNES DE SECURITE FABLAB', size: 11, bold: true, color: '0.035 0.251 0.169', gapAfter: 6 });
  lines.push({ text: '- Portez les equipements de protection (lunettes, ventilation) avant toute utilisation.', size: 9.5, gapAfter: 4 });
  lines.push({ text: '- Verifiez vos fichiers (STL, SVG, DXF, G-Code) avec un responsable UniPod-UASZ.', size: 9.5, gapAfter: 4 });
  lines.push({ text: '- Nettoyez le poste de travail a la fin de votre creneau machine.', size: 9.5, gapAfter: 6 });

  const bytes = buildPdfBytes(lines);
  const blob = new Blob([bytes.slice().buffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const slug = sanitizePdfText(course.title)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
  a.href = url;
  a.download = `tutoriel-${slug || 'fablab-uasz'}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
