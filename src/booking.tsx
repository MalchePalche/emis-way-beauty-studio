import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import BookingApp from './BookingApp';
import './styles.css';

const el = document.getElementById('booking-root');
if (el) {
  createRoot(el).render(
    <StrictMode>
      <BookingApp />
    </StrictMode>
  );
}
