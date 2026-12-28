import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import App from '../App';

describe('FabLab UNIPOD-UASZ Frontend', () => {
  it('renders the main UNIPOD-UASZ navigation and formations heading', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        text: async () => JSON.stringify({ courses: [] }),
      })
    );

    render(<App />);
    expect(screen.getAllByText(/UNIPOD-UASZ/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { name: /Formations/i })).toBeInTheDocument();
  });
});
