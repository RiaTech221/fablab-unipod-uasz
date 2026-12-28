import React, { useEffect, useMemo, useRef, useState } from 'react';
import { downloadProtectedFile, formatFcfa } from '../api/client';
import type { Design } from '../types';

interface DesignStudioProps {
  design: Design;
  payMethod: 'WAVE' | 'ORANGE_MONEY';
  paying: boolean;
  onPayMethodChange: (m: 'WAVE' | 'ORANGE_MONEY') => void;
  onBuy: (d: Design) => void;
  onAddToCart: (d: Design) => void;
  onBack: () => void;
}

function parseDims(raw: string): { w: number; h: number; d: number } {
  const nums = (raw || '').match(/\d+/g)?.map(Number) || [];
  return {
    w: nums[0] && nums[0] >= 30 && nums[0] <= 500 ? nums[0] : 120,
    d: nums[1] && nums[1] >= 30 && nums[1] <= 500 ? nums[1] : 100,
    h: nums[2] && nums[2] >= 20 && nums[2] <= 400 ? nums[2] : 60,
  };
}

/**
 * Generates an SVG path for a rectangular panel with optional finger joints (encoches).
 */
function buildFingerRectPath(
  x: number,
  y: number,
  w: number,
  h: number,
  thickness: number,
  tabSize: number,
  jointType: 'finger' | 'flat',
  invert = false
): string {
  if (jointType === 'flat') {
    return `M ${x} ${y} H ${x + w} V ${y + h} H ${x} Z`;
  }
  const t = Math.min(thickness, Math.min(w, h) * 0.15);
  const segEdge = (len: number, dx: number, dy: number, nx: number, ny: number, flip: boolean) => {
    const count = Math.max(3, Math.floor(len / Math.max(6, tabSize)) | 1);
    const step = len / count;
    let out = '';
    for (let i = 0; i < count; i++) {
      const raised = (i % 2 === 1) !== flip;
      if (raised) {
        out += ` l ${nx * t} ${ny * t} l ${dx * step} ${dy * step} l ${-nx * t} ${-ny * t}`;
      } else {
        out += ` l ${dx * step} ${dy * step}`;
      }
    }
    return out;
  };

  return (
    `M ${x} ${y}` +
    segEdge(w, 1, 0, 0, -1, invert) +
    segEdge(h, 0, 1, 1, 0, !invert) +
    segEdge(w, -1, 0, 0, 1, invert) +
    segEdge(h, 0, -1, -1, 0, !invert) +
    ' Z'
  );
}

export const DesignStudio: React.FC<DesignStudioProps> = ({
  design,
  payMethod,
  paying,
  onPayMethodChange,
  onBuy,
  onAddToCart,
  onBack,
}) => {
  const initial = useMemo(() => parseDims(design.dimensions), [design.dimensions]);

  // Parametric controls (MakerCase style)
  const [unit, setUnit] = useState<'mm' | 'cm'>('mm');
  const [width, setWidth] = useState(initial.w);
  const [height, setHeight] = useState(initial.h);
  const [depth, setDepth] = useState(initial.d);
  const [thickness, setThickness] = useState(3);
  const [closedBox, setClosedBox] = useState(false);
  const [jointType, setJointType] = useState<'finger' | 'flat'>('finger');
  const [fingerSize, setFingerSize] = useState(10);

  // Interactive 3D rotation
  const [rotY, setRotY] = useState(-32);
  const [rotX, setRotX] = useState(24);
  const dragRef = useRef<{ x: number; y: number } | null>(null);
  const [stageMode, setStageMode] = useState<'3d' | '2d'>('3d');

  // Export modal (MakerCase style)
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportTab, setExportTab] = useState<'labels' | 'line' | 'kerf'>('labels');
  const [exportFormat, setExportFormat] = useState<'svg' | 'dxf' | 'stl' | 'nc' | 'obj'>('svg');
  const [showLabels, setShowLabels] = useState(true);
  const [labelColor, setLabelColor] = useState('#063320');
  const [lineColor, setLineColor] = useState('#d92d20');
  const [lineWidth, setLineWidth] = useState(0.5);
  const [kerf, setKerf] = useState(0.15);

  // Lock background page scroll while modal is open
  useEffect(() => {
    if (!showExportModal) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [showExportModal]);
  const [exportName, setExportName] = useState(() => {
    const slug = (design.title || 'design-unipod')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 32);
    return `${slug}-${initial.w}x${initial.d}x${initial.h}-${3}mm`;
  });

  const factor = unit === 'cm' ? 0.1 : 1;
  const displayVal = (mm: number) => (unit === 'cm' ? Number((mm / 10).toFixed(1)) : mm);
  const toMm = (val: number) => Math.max(20, Math.min(500, Math.round(val / factor)));

  // Compute 2D unfolded panels layout
  const panels = useMemo(() => {
    const pad = 16;
    const list: { label: string; x: number; y: number; w: number; h: number; inv: boolean }[] = [
      { label: 'Gauche', x: pad, y: pad, w: depth, h: height, inv: false },
      { label: 'Droite', x: pad * 2 + depth, y: pad, w: depth, h: height, inv: false },
      { label: 'Avant', x: pad, y: pad * 2 + height, w: width, h: height, inv: true },
      { label: 'Arrière', x: pad * 2 + width, y: pad * 2 + height, w: width, h: height, inv: true },
      { label: 'Fond', x: pad * 3 + Math.max(depth * 2, width * 2), y: pad, w: width, h: depth, inv: false },
    ];
    if (closedBox) {
      list.push({
        label: 'Couvercle',
        x: pad * 3 + Math.max(depth * 2, width * 2),
        y: pad * 2 + depth,
        w: width,
        h: depth,
        inv: false,
      });
    }
    const maxX = Math.max(...list.map((p) => p.x + p.w)) + pad;
    const maxY = Math.max(...list.map((p) => p.y + p.h)) + pad;
    return { list, maxX, maxY };
  }, [width, height, depth, closedBox]);

  const generateSvgString = (forPreview = false) => {
    const strokeW = forPreview ? Math.max(1.4, lineWidth * 2.2) : lineWidth;
    const fontSize = forPreview ? 14 : 11;
    const paths = panels.list
      .map((p) => {
        const d = buildFingerRectPath(p.x, p.y, p.w, p.h, thickness, fingerSize, jointType, p.inv);
        const labelEl = showLabels
          ? `<text x="${p.x + p.w / 2}" y="${p.y + p.h / 2 + 4}" text-anchor="middle" font-family="Inter, sans-serif" font-size="${fontSize}" font-weight="700" fill="${labelColor}">${p.label}</text>`
          : '';
        return `<path d="${d}" fill="${forPreview ? '#f7fcf9' : 'none'}" stroke="${lineColor}" stroke-width="${strokeW}" />${labelEl}`;
      })
      .join('\n  ');

    return `<svg xmlns="http://www.w3.org/2000/svg" width="${panels.maxX}mm" height="${panels.maxY}mm" viewBox="0 0 ${panels.maxX} ${panels.maxY}">
  <!-- FabLab UniPod x UASZ | ${design.title} | Kerf: ${kerf}mm | Epaisseur: ${thickness}mm -->
  ${paths}
</svg>`;
  };

  const generateDxfString = () => {
    const lines: string[] = [
      '0', 'SECTION', '2', 'HEADER', '0', 'ENDSEC',
      '0', 'SECTION', '2', 'ENTITIES',
    ];
    for (const p of panels.list) {
      const k = kerf / 2;
      const x1 = (p.x - k).toFixed(2);
      const y1 = (p.y - k).toFixed(2);
      const x2 = (p.x + p.w + k).toFixed(2);
      const y2 = (p.y + p.h + k).toFixed(2);
      const segs = [
        [x1, y1, x2, y1],
        [x2, y1, x2, y2],
        [x2, y2, x1, y2],
        [x1, y2, x1, y1],
      ];
      for (const [ax, ay, bx, by] of segs) {
        lines.push('0', 'LINE', '8', 'DECOUPE', '10', ax, '20', ay, '11', bx, '21', by);
      }
      if (showLabels) {
        lines.push(
          '0', 'TEXT', '8', 'ETIQUETTES',
          '10', (p.x + p.w / 2).toFixed(2),
          '20', (p.y + p.h / 2).toFixed(2),
          '40', '6', '1', p.label
        );
      }
    }
    lines.push('0', 'ENDSEC', '0', 'EOF');
    return lines.join('\n');
  };

  const generateStlString = () => {
    // Valid ASCII STL 3D hollow box mesh (outer shell + bottom, open or closed)
    const tris: string[] = [];
    const addQuad = (a: number[], b: number[], c: number[], d: number[]) => {
      const addTri = (p1: number[], p2: number[], p3: number[]) => {
        tris.push(
          `  facet normal 0 0 0\n    outer loop\n      vertex ${p1.join(' ')}\n      vertex ${p2.join(' ')}\n      vertex ${p3.join(' ')}\n    endloop\n  endfacet`
        );
      };
      addTri(a, b, c);
      addTri(a, c, d);
    };
    const addBox = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => {
      addQuad([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]); // bottom
      addQuad([x0, y0, z1], [x0, y1, z1], [x1, y1, z1], [x1, y0, z1]); // top
      addQuad([x0, y0, z0], [x0, y0, z1], [x1, y0, z1], [x1, y0, z0]); // front
      addQuad([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]); // back
      addQuad([x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]); // left
      addQuad([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]); // right
    };
    const t = thickness;
    addBox(0, 0, 0, width, depth, t); // bottom
    addBox(0, 0, t, width, t, height); // front wall
    addBox(0, depth - t, t, width, depth, height); // back wall
    addBox(0, t, t, t, depth - t, height); // left wall
    addBox(width - t, t, t, width, depth - t, height); // right wall
    if (closedBox) addBox(0, 0, height - t, width, depth, height); // lid
    return `solid unipod_uasz_model\n${tris.join('\n')}\nendsolid unipod_uasz_model\n`;
  };

  const generateGcodeString = () => {
    const out: string[] = [
      `; FabLab UniPod x UASZ - G-Code CNC (.nc)`,
      `; Modele: ${design.title} | ${width}x${depth}x${height}mm | Epaisseur: ${thickness}mm | Kerf: ${kerf}mm`,
      `G21 ; Unites en millimetres`,
      `G90 ; Positionnement absolu`,
      `G0 Z5.000`,
      `M3 S12000`,
    ];
    for (const p of panels.list) {
      const x1 = p.x.toFixed(2);
      const y1 = p.y.toFixed(2);
      const x2 = (p.x + p.w).toFixed(2);
      const y2 = (p.y + p.h).toFixed(2);
      out.push(`; Face: ${p.label}`);
      out.push(`G0 X${x1} Y${y1}`);
      out.push(`G1 Z-${thickness.toFixed(2)} F300`);
      out.push(`G1 X${x2} Y${y1} F800`);
      out.push(`G1 X${x2} Y${y2}`);
      out.push(`G1 X${x1} Y${y2}`);
      out.push(`G1 X${x1} Y${y1}`);
      out.push(`G0 Z5.000`);
    }
    out.push(`M5`, `G0 X0 Y0`, `M30`);
    return out.join('\n');
  };

  const generateObjString = () => {
    const W = width, D = depth, H = height;
    return [
      `# FabLab UniPod x UASZ - Wavefront OBJ`,
      `# ${design.title} (${W}x${D}x${H}mm)`,
      `o UniPodBox`,
      `v 0 0 0`, `v ${W} 0 0`, `v ${W} ${D} 0`, `v 0 ${D} 0`,
      `v 0 0 ${H}`, `v ${W} 0 ${H}`, `v ${W} ${D} ${H}`, `v 0 ${D} ${H}`,
      `f 1 2 3 4`,
      `f 1 2 6 5`,
      `f 2 3 7 6`,
      `f 3 4 8 7`,
      `f 4 1 5 8`,
      ...(closedBox ? [`f 5 6 7 8`] : []),
    ].join('\n');
  };

  const handleExportSelectedFormat = () => {
    if (exportFormat === 'svg') {
      triggerDownload(generateSvgString(false), 'svg', 'image/svg+xml;charset=utf-8');
    } else if (exportFormat === 'dxf') {
      triggerDownload(generateDxfString(), 'dxf', 'application/dxf;charset=utf-8');
    } else if (exportFormat === 'stl') {
      triggerDownload(generateStlString(), 'stl', 'model/stl;charset=utf-8');
    } else if (exportFormat === 'nc') {
      triggerDownload(generateGcodeString(), 'nc', 'text/plain;charset=utf-8');
    } else {
      triggerDownload(generateObjString(), 'obj', 'text/plain;charset=utf-8');
    }
  };

  const triggerDownload = (content: string, ext: string, mime: string) => {
    const safe = (exportName || 'modele-unipod').replace(/[^a-zA-Z0-9._-]/g, '-');
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${safe}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  // Interactive 3D Box scale (px)
  const maxDim = Math.max(width, height, depth, 100);
  const scale = 175 / maxDim;
  const bw = Math.round(width * scale);
  const bh = Math.round(height * scale);
  const bd = Math.round(depth * scale);

  const onPointerDown = (e: React.PointerEvent) => {
    dragRef.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    dragRef.current = { x: e.clientX, y: e.clientY };
    setRotY((v) => v + dx * 0.65);
    setRotX((v) => Math.max(-75, Math.min(75, v - dy * 0.55)));
  };
  const onPointerUp = () => {
    dragRef.current = null;
  };

  return (
    <section className="view animate-view">
      {/* Top Bar Studio vert foncé UASZ */}
      <div className="studio-topbar">
        <div className="container studio-topbar-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <button type="button" className="course-back-btn" style={{ margin: 0 }} onClick={onBack}>
              ← Retour aux designs
            </button>
            <div>
              <h1 style={{ margin: 0, fontSize: 20, color: '#ffffff' }}>{design.title}</h1>
              <span style={{ fontSize: 12.5, color: 'rgba(232,245,238,0.82)' }}>
                {design.machine_type} · {design.file_format} · {design.material}
              </span>
            </div>
          </div>

          <div className="studio-stage-switch">
            <button
              type="button"
              className={stageMode === '3d' ? 'active' : ''}
              onClick={() => setStageMode('3d')}
            >
              Vue 3D
            </button>
            <button
              type="button"
              className={stageMode === '2d' ? 'active' : ''}
              onClick={() => setStageMode('2d')}
            >
              Plan 2D ({panels.list.length} faces)
            </button>
          </div>
        </div>
      </div>

      {/* Corps Studio : Réglages à gauche + Scène 3D/2D au centre */}
      <div className="container studio-workspace">
        {/* PANNEAU PARAMÈTRES (STYLE MAKERCASE, CHARTE UASZ) */}
        <aside className="studio-controls-panel">
          <div className="studio-ctrl-head">
            <strong>Paramètres du modèle</strong>
            <div className="studio-unit-toggle">
              <button type="button" className={unit === 'mm' ? 'active' : ''} onClick={() => setUnit('mm')}>MM</button>
              <button type="button" className={unit === 'cm' ? 'active' : ''} onClick={() => setUnit('cm')}>CM</button>
            </div>
          </div>

          <div className="studio-ctrl-group">
            <label>
              <span>Largeur ({unit})</span>
              <input
                type="number"
                step={unit === 'cm' ? 0.5 : 5}
                value={displayVal(width)}
                onChange={(e) => setWidth(toMm(Number(e.target.value)))}
              />
            </label>
            <label>
              <span>Hauteur ({unit})</span>
              <input
                type="number"
                step={unit === 'cm' ? 0.5 : 5}
                value={displayVal(height)}
                onChange={(e) => setHeight(toMm(Number(e.target.value)))}
              />
            </label>
            <label>
              <span>Profondeur ({unit})</span>
              <input
                type="number"
                step={unit === 'cm' ? 0.5 : 5}
                value={displayVal(depth)}
                onChange={(e) => setDepth(toMm(Number(e.target.value)))}
              />
            </label>
            <label>
              <span>Épaisseur matériau</span>
              <select value={thickness} onChange={(e) => setThickness(Number(e.target.value))}>
                <option value={3}>3.00 mm (Contreplaqué / PMMA)</option>
                <option value={4}>4.00 mm</option>
                <option value={5}>5.00 mm</option>
                <option value={6}>6.00 mm (Bois épais)</option>
              </select>
            </label>
          </div>

          <div className="studio-toggle-row">
            <span>Type de boîte</span>
            <div className="studio-seg">
              <button type="button" className={!closedBox ? 'active' : ''} onClick={() => setClosedBox(false)}>Ouvert</button>
              <button type="button" className={closedBox ? 'active' : ''} onClick={() => setClosedBox(true)}>Fermé</button>
            </div>
          </div>

          <div className="studio-toggle-row">
            <span>Assemblage</span>
            <div className="studio-seg">
              <button type="button" className={jointType === 'flat' ? 'active' : ''} onClick={() => setJointType('flat')}>Plat</button>
              <button type="button" className={jointType === 'finger' ? 'active' : ''} onClick={() => setJointType('finger')}>Encoches</button>
            </div>
          </div>

          {jointType === 'finger' && (
            <label className="studio-range-label">
              <span>Taille des encoches : <strong>{fingerSize} mm</strong></span>
              <input
                type="range"
                min={6}
                max={24}
                value={fingerSize}
                onChange={(e) => setFingerSize(Number(e.target.value))}
              />
            </label>
          )}

          {/* ZONE EXPORT OU PAIEMENT WAVE / ORANGE MONEY */}
          <div className="studio-action-box">
            <div className="studio-price-row">
              <span>Tarif du modèle</span>
              <strong>{formatFcfa(design.price)}</strong>
            </div>

            {design.unlocked ? (
              <button
                type="button"
                className="btn btn-violet"
                style={{ width: '100%' }}
                onClick={() => setShowExportModal(true)}
              >
                ↓ Télécharger / Exporter
              </button>
            ) : (
              <>
                <select
                  className="studio-pay-select"
                  value={payMethod}
                  onChange={(e) => onPayMethodChange(e.target.value as 'WAVE' | 'ORANGE_MONEY')}
                >
                  <option value="WAVE">Wave Sénégal</option>
                  <option value="ORANGE_MONEY">Orange Money Sénégal</option>
                </select>
                <button
                  type="button"
                  className="btn btn-violet"
                  style={{ width: '100%' }}
                  disabled={paying}
                  onClick={() => onBuy(design)}
                >
                  {paying
                    ? 'Initialisation...'
                    : `Débloquer (${payMethod === 'WAVE' ? 'Wave' : 'Orange Money'})`}
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  style={{ width: '100%' }}
                  onClick={() => onAddToCart(design)}
                >
                  + Ajouter au panier
                </button>
              </>
            )}
          </div>
        </aside>

        {/* SCÈNE INTERACTIVE 3D / PLAN 2D DES FACES */}
        <div
          className="studio-canvas-stage"
          onPointerDown={stageMode === '3d' ? onPointerDown : undefined}
          onPointerMove={stageMode === '3d' ? onPointerMove : undefined}
          onPointerUp={stageMode === '3d' ? onPointerUp : undefined}
          onPointerLeave={stageMode === '3d' ? onPointerUp : undefined}
        >
          {stageMode === '3d' ? (
            <>
              <div className="studio-3d-viewport">
                <div
                  className="studio-3d-box"
                  style={{
                    width: bw,
                    height: bh,
                    transform: `rotateX(${-rotX}deg) rotateY(${rotY}deg)`,
                  }}
                >
                  {/* Avant */}
                  <div className={`box-face ${jointType === 'finger' ? 'has-joints' : ''}`} style={{ width: bw, height: bh, transform: `translateZ(${bd / 2}px)` }}>
                    <span>Avant</span>
                  </div>
                  {/* Arrière */}
                  <div className={`box-face ${jointType === 'finger' ? 'has-joints' : ''}`} style={{ width: bw, height: bh, transform: `rotateY(180deg) translateZ(${bd / 2}px)` }}>
                    <span>Arrière</span>
                  </div>
                  {/* Droite */}
                  <div className={`box-face box-face-side ${jointType === 'finger' ? 'has-joints' : ''}`} style={{ width: bd, height: bh, left: (bw - bd) / 2, transform: `rotateY(90deg) translateZ(${bw / 2}px)` }}>
                    <span>Droite</span>
                  </div>
                  {/* Gauche */}
                  <div className={`box-face box-face-side ${jointType === 'finger' ? 'has-joints' : ''}`} style={{ width: bd, height: bh, left: (bw - bd) / 2, transform: `rotateY(-90deg) translateZ(${bw / 2}px)` }}>
                    <span>Gauche</span>
                  </div>
                  {/* Fond */}
                  <div className="box-face box-face-bottom" style={{ width: bw, height: bd, top: (bh - bd) / 2, transform: `rotateX(-90deg) translateZ(${bh / 2}px)` }}>
                    <span>Fond</span>
                  </div>
                  {/* Couvercle si fermé */}
                  {closedBox && (
                    <div className="box-face box-face-top" style={{ width: bw, height: bd, top: (bh - bd) / 2, transform: `rotateX(90deg) translateZ(${bh / 2}px)` }}>
                      <span>Couvercle</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="studio-canvas-hint">
                Glissez pour faire pivoter en 3D · {width} × {depth} × {height} mm ({thickness} mm)
              </div>
            </>
          ) : (
            <div className="studio-2d-viewport">
              <div className="studio-2d-sheet" dangerouslySetInnerHTML={{ __html: generateSvgString(true) }} />
              <div className="studio-canvas-hint">
                Plan 2D déplié ({panels.list.length} faces) · Kerf {kerf} mm · Trait {lineWidth} mm
              </div>
            </div>
          )}
        </div>
      </div>

      {/* MODAL EXPORT COMPLET (COMPACT, ÉPURÉ, CHARTE VERT UASZ) */}
      {showExportModal && (
        <div
          className="pay-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowExportModal(false)}
        >
          <div className="export-modal-card fade-up" onClick={(e) => e.stopPropagation()}>
            <div className="export-modal-head">
              <strong>Télécharger &amp; Exporter</strong>
              <button type="button" className="export-close-btn" onClick={() => setShowExportModal(false)}>✕</button>
            </div>

            <div className="export-preview-strip">
              <div className="export-preview-svg" dangerouslySetInnerHTML={{ __html: generateSvgString(true) }} />
            </div>

            <div className="export-tabs">
              <button type="button" className={exportTab === 'labels' ? 'active' : ''} onClick={() => setExportTab('labels')}>
                Étiquettes
              </button>
              <button type="button" className={exportTab === 'line' ? 'active' : ''} onClick={() => setExportTab('line')}>
                Formatage de ligne
              </button>
              <button type="button" className={exportTab === 'kerf' ? 'active' : ''} onClick={() => setExportTab('kerf')}>
                Compensation de coupe
              </button>
            </div>

            <div className="export-tab-panel">
              {exportTab === 'labels' && (
                <div className="export-opts-row">
                  <div>
                    <span className="export-opt-label">Étiquettes des faces</span>
                    <div className="studio-seg">
                      <button type="button" className={showLabels ? 'active' : ''} onClick={() => setShowLabels(true)}>Activé</button>
                      <button type="button" className={!showLabels ? 'active' : ''} onClick={() => setShowLabels(false)}>Désactivé</button>
                    </div>
                  </div>
                  <div>
                    <span className="export-opt-label">Couleur d&apos;étiquette</span>
                    <label className="export-color-pill">
                      <code>{labelColor.toUpperCase()}</code>
                      <input type="color" value={labelColor} onChange={(e) => setLabelColor(e.target.value)} />
                    </label>
                  </div>
                </div>
              )}

              {exportTab === 'line' && (
                <div className="export-opts-row">
                  <div>
                    <span className="export-opt-label">Couleur du trait laser</span>
                    <label className="export-color-pill">
                      <code>{lineColor.toUpperCase()}</code>
                      <input type="color" value={lineColor} onChange={(e) => setLineColor(e.target.value)} />
                    </label>
                  </div>
                  <label className="export-num-field">
                    <span>Épaisseur (mm)</span>
                    <input
                      type="number"
                      step={0.1}
                      min={0.05}
                      max={2}
                      value={lineWidth}
                      onChange={(e) => setLineWidth(Number(e.target.value))}
                    />
                  </label>
                </div>
              )}

              {exportTab === 'kerf' && (
                <div className="export-opts-row">
                  <label className="export-num-field">
                    <span>Kerf / Trait de coupe (mm)</span>
                    <input
                      type="number"
                      step={0.05}
                      min={0}
                      max={1}
                      value={kerf}
                      onChange={(e) => setKerf(Number(e.target.value))}
                    />
                  </label>
                  <small style={{ color: '#466356', maxWidth: 260, lineHeight: 1.45 }}>
                    0.15 mm recommandé pour découpeuse laser CO2 (contreplaqué 3 mm).
                  </small>
                </div>
              )}
            </div>

            <div className="export-footer">
              <div className="export-format-row">
                <span>Format d&apos;export</span>
                <div className="export-format-pills">
                  {(['svg', 'dxf', 'stl', 'nc', 'obj'] as const).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      className={exportFormat === fmt ? 'active' : ''}
                      onClick={() => setExportFormat(fmt)}
                    >
                      .{fmt.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="export-filename-inline">
                <label htmlFor="exportFileNameInput">Nom du fichier</label>
                <input
                  id="exportFileNameInput"
                  type="text"
                  value={exportName}
                  onChange={(e) => setExportName(e.target.value)}
                />
              </div>

              <div className="export-btn-row export-btn-two">
                <button
                  type="button"
                  className="btn btn-violet"
                  onClick={handleExportSelectedFormat}
                >
                  ↓ Télécharger (.{exportFormat.toUpperCase()})
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => downloadProtectedFile(`/api/designs/${design.id}/download`, design.download_filename)}
                >
                  Fichier original ({design.download_filename})
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
