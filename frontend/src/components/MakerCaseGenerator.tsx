import React, { useState } from 'react';

const MATERIALS = [
  { label: 'Bouleau', fill: '#fde68a', stroke: '#92400e' },
  { label: 'MDF', fill: '#d6b89c', stroke: '#5c3a21' },
  { label: 'Acrylique Vert UASZ', fill: '#bbf7d0', stroke: '#0f6b3a' },
  { label: 'Acrylique Fumé', fill: '#e2e8f0', stroke: '#0f172a' },
];

export const MakerCaseGenerator: React.FC = () => {
  const [w, setW] = useState(120);
  const [h, setH] = useState(80);
  const [t, setT] = useState(3);
  const [matIdx, setMatIdx] = useState(0);

  const mat = MATERIALS[matIdx];

  const generateSvg = () => {
    const scale = 1.1;
    const rw = Math.max(40, Math.min(300, w)) * scale;
    const rh = Math.max(40, Math.min(250, h)) * scale;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 180" width="100%" height="170">
      <rect x="16" y="16" width="${Math.min(140, rw * 0.8)}" height="${Math.min(72, rh * 0.8)}" rx="4" fill="${mat.fill}" stroke="${mat.stroke}" stroke-width="2" stroke-dasharray="8 4"/>
      <rect x="176" y="16" width="${Math.min(140, rw * 0.8)}" height="${Math.min(72, rh * 0.8)}" rx="4" fill="${mat.fill}" stroke="${mat.stroke}" stroke-width="2"/>
      <rect x="16" y="102" width="300" height="58" rx="4" fill="${mat.fill}" stroke="${mat.stroke}" stroke-width="2" stroke-dasharray="10 4"/>
      <text x="24" y="136" font-family="Inter, sans-serif" font-size="12" fill="#0b2e1c" font-weight="700">UNIPOD-UASZ · ${w} × ${h} mm · ép. ${t} mm (${mat.label})</text>
    </svg>`;
  };

  const handleDownload = () => {
    const svg = generateSvg();
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `makercase-uasz-${w}x${h}-${t}mm.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="makercase-box">
      <div className="makercase-controls">
        <div className="pill-violet">Générateur MakerCase Express</div>
        <h3>Patron de boîte à encoches (SVG)</h3>
        <div className="form-row-3">
          <label>
            Largeur (mm)
            <input type="number" value={w} min={40} max={300} onChange={(e) => setW(Number(e.target.value))} />
          </label>
          <label>
            Hauteur (mm)
            <input type="number" value={h} min={40} max={250} onChange={(e) => setH(Number(e.target.value))} />
          </label>
          <label>
            Épaisseur (mm)
            <input type="number" value={t} min={2} max={10} step={0.5} onChange={(e) => setT(Number(e.target.value))} />
          </label>
        </div>
        <div className="mc-materials">
          {MATERIALS.map((m, idx) => (
            <button
              key={m.label}
              type="button"
              className={`mc-swatch ${idx === matIdx ? 'active' : ''}`}
              onClick={() => setMatIdx(idx)}
            >
              {m.label}
            </button>
          ))}
        </div>
        <button type="button" className="btn btn-violet btn-sm" onClick={handleDownload} style={{ marginTop: 12 }}>
          ⬇ Télécharger SVG
        </button>
      </div>
      <div className="makercase-preview" dangerouslySetInnerHTML={{ __html: generateSvg() }} />
    </div>
  );
};
