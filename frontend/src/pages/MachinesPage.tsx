import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { CategoryVisual } from '../components/Icons';
import { useApp } from '../context/AppContext';
import type { MachineBooking } from '../types';

const MACHINE_SPECS = [
  {
    name: 'Découpeuse Laser CO2',
    category: 'Découpe Laser',
    desc: 'FSL PS36 · 900 × 600 mm · Bois, MDF, PMMA (SVG / DXF).',
  },
  {
    name: 'Imprimante 3D Filament',
    category: 'Impression 3D',
    desc: 'Bambu Lab H2D · PLA / PETG / TPU (STL / 3MF).',
  },
  {
    name: 'Fraiseuse CNC 3 Axes',
    category: 'Fraiseuse CNC',
    desc: 'Usinage 2.5D / 3D bois dur et aluminium (DXF / G-Code).',
  },
  {
    name: 'Station Électronique & IoT',
    category: 'Électronique',
    desc: 'Soudure CMS, oscilloscope, kits Arduino & ESP32.',
  },
];

export const MachinesPage: React.FC = () => {
  const { user, setView, showToast } = useApp();
  const [tabIdx, setTabIdx] = useState(0);
  const [machineName, setMachineName] = useState(MACHINE_SPECS[0].name);
  const [bookingDate, setBookingDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [timeSlot, setTimeSlot] = useState('09:00 - 11:00');
  const [projectNote, setProjectNote] = useState('');
  const [slots, setSlots] = useState<MachineBooking[]>([]);

  const loadBookings = async () => {
    try {
      const data = await apiRequest<{ allSlots: MachineBooking[] }>('/api/bookings');
      setSlots(data.allSlots || []);
    } catch (e: any) {
      showToast(e.message, 'err');
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setView('auth');
      showToast('Connectez-vous pour réserver une machine.', 'err');
      return;
    }
    try {
      const res = await apiRequest<{ message: string }>('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({
          machine_name: machineName,
          booking_date: bookingDate,
          time_slot: timeSlot,
          project_note: projectNote,
        }),
      });
      showToast(res.message);
      setProjectNote('');
      await loadBookings();
    } catch (err: any) {
      showToast(err.message, 'err');
    }
  };

  const active = MACHINE_SPECS[tabIdx];

  return (
    <section className="view animate-view">
      <div className="hero-banner hero-compact">
        <div className="container hero-content fade-up">
          <span className="hero-kicker">UniPod × UASZ</span>
          <h1>Nos machines</h1>
          <p className="hero-desc">Choisissez un équipement et réservez votre créneau.</p>
        </div>
        <div className="hero-slant" aria-hidden="true" />
      </div>

      <div className="container page-pad">
        <div className="machine-tabs">
          {MACHINE_SPECS.map((m, i) => (
            <button
              key={m.name}
              type="button"
              className={`pill-btn ${tabIdx === i ? 'active' : ''}`}
              onClick={() => {
                setTabIdx(i);
                setMachineName(m.name);
              }}
            >
              {m.name}
            </button>
          ))}
        </div>

        <div className="machine-feature-card fade-up" style={{ marginTop: 18 }}>
          <CategoryVisual category={active.category} />
          <div style={{ padding: 22 }}>
            <h3 style={{ margin: '0 0 6px' }}>{active.name}</h3>
            <p style={{ margin: 0, color: 'var(--muted)' }}>{active.desc}</p>
          </div>
        </div>

        <div className="booking-panel" style={{ marginTop: 24 }}>
          <div className="booking-form-col">
            <h3>Réserver un créneau</h3>
            <form className="form-stack" onSubmit={handleBook}>
              <label>
                Machine *
                <select value={machineName} onChange={(e) => setMachineName(e.target.value)}>
                  {MACHINE_SPECS.map((m) => (
                    <option key={m.name} value={m.name}>{m.name}</option>
                  ))}
                </select>
              </label>
              <div className="form-row">
                <label>
                  Date *
                  <input type="date" value={bookingDate} onChange={(e) => setBookingDate(e.target.value)} required />
                </label>
                <label>
                  Créneau *
                  <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)}>
                    <option value="09:00 - 11:00">09:00 - 11:00</option>
                    <option value="11:00 - 13:00">11:00 - 13:00</option>
                    <option value="14:00 - 16:00">14:00 - 16:00</option>
                    <option value="16:00 - 18:00">16:00 - 18:00</option>
                  </select>
                </label>
              </div>
              <label>
                Note projet
                <input
                  type="text"
                  value={projectNote}
                  onChange={(e) => setProjectNote(e.target.value)}
                  placeholder="Ex: Contreplaqué 3mm"
                />
              </label>
              <button type="submit" className="btn btn-violet">Confirmer</button>
            </form>
          </div>
          <div className="booking-list-col">
            <h3>Créneaux réservés</h3>
            {slots.length === 0 ? (
              <p style={{ color: 'var(--muted)' }}>Aucun créneau réservé.</p>
            ) : (
              slots.map((s, idx) => (
                <div key={idx} className="panel" style={{ padding: 12, marginBottom: 8 }}>
                  <strong>{s.machine_name}</strong>
                  <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                    {s.booking_date} · {s.time_slot}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
