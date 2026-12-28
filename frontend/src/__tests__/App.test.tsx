import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import App from '../App';

describe('FabLab UniPod × UASZ Frontend', () => {
  it('renders the real UASZ & UniPod logos and the modern Home landing page', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        text: async () => JSON.stringify({ courses: [] }),
      })
    );

    render(<App />);
    expect(screen.getAllByAltText(/Université Assane Seck de Ziguinchor/i).length).toBeGreaterThan(0);
    expect(screen.getAllByAltText(/UniPod/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { name: /L'innovation numérique au cœur de l'UASZ\./i })).toBeInTheDocument();
  });
});
