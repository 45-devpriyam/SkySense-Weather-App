import { render, screen } from '@testing-library/react';
import App from './App.jsx';

test('renders SkySense brand', async () => {
  render(<App />);
  expect(await screen.findByText(/SkySense/i)).toBeInTheDocument();
});
