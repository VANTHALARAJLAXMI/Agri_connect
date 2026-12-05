import { render, screen } from '@testing-library/react';
import App from './App';

test('renders AgriConnect and Telugu switch', () => {
  render(<App />);
  expect(screen.getByText('AgriConnect')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'తెలుగు' })).toBeInTheDocument();
});
