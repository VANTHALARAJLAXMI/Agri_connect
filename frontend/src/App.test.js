import { act, fireEvent, render, screen } from '@testing-library/react';
import App from './App';

async function renderApp() {
  await act(async () => {
    render(<App />);
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

beforeEach(() => {
  localStorage.clear();
  global.fetch = jest.fn((url) => {
    const responses = {
      '/api/crops': { crops: [{ _id: 'crop-1', cropName: 'Paddy' }] },
      '/api/market': {
        marketPrices: [{ _id: 'price-1', cropName: 'Paddy', price: 2500, unit: 'quintal', marketName: 'Local Market' }]
      },
      '/api/schemes': { schemes: [{ _id: 'scheme-1', schemeName: 'Farmer Support' }] }
    };
    const path = new URL(url).pathname;
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve(responses[path])
    });
  });
});

afterEach(() => {
  jest.restoreAllMocks();
});

test('loads dashboard data from the backend APIs', async () => {
  await renderApp();

  expect(screen.getByText('AgriConnect')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'తెలుగు' })).toBeInTheDocument();
  expect(screen.getAllByText('Paddy')).toHaveLength(2);
  expect(screen.getByText('Farmer Support')).toBeInTheDocument();
  expect(global.fetch).toHaveBeenCalledTimes(3);
});

test('shows a visible error when a backend request fails', async () => {
  global.fetch.mockRejectedValue(new Error('Cannot reach the AgriConnect backend.'));

  await renderApp();

  expect(screen.getAllByRole('alert')).toHaveLength(3);
  expect(screen.getAllByText(/Cannot reach the AgriConnect backend/)).toHaveLength(3);
});

test('switches the dashboard language to Telugu', async () => {
  await renderApp();

  fireEvent.click(screen.getByRole('button', { name: 'తెలుగు' }));

  expect(screen.getByRole('button', { name: 'English' })).toBeInTheDocument();
  expect(screen.getByText('రైతు సహాయ వేదిక')).toBeInTheDocument();
});
