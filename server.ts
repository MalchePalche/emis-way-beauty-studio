import express from 'express';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.API_PORT ?? 3001;

app.use(express.json());

// ─── POST /api/contact ────────────────────────────────────────────────────────
app.post('/api/contact', (req, res) => {
  const { name, phone, service, message } = req.body as Record<string, string>;

  if (!name?.trim() || !phone?.trim()) {
    res.status(400).json({ error: 'Полетата Име и Телефон са задължителни.' });
    return;
  }

  const submission = {
    id: Date.now(),
    date: new Date().toISOString(),
    name: name.trim(),
    phone: phone.trim(),
    service: service?.trim() ?? '',
    message: message?.trim() ?? '',
  };

  const dbPath = join(process.cwd(), 'submissions.json');
  const submissions: typeof submission[] = existsSync(dbPath)
    ? JSON.parse(readFileSync(dbPath, 'utf-8'))
    : [];
  submissions.push(submission);
  writeFileSync(dbPath, JSON.stringify(submissions, null, 2), 'utf-8');

  console.log(`[${new Date().toLocaleString('bg-BG')}] New contact from ${name} (${phone}) — ${service}`);

  res.json({ success: true });
});

// ─── POST /api/booking ────────────────────────────────────────────────────────
app.post('/api/booking', (req, res) => {
  const { name, phone, email, notes, service, category, price, date, time } = req.body as Record<string, string>;

  if (!name?.trim() || !phone?.trim()) {
    res.status(400).json({ error: 'Полетата Ime и Телефон са задължителни.' });
    return;
  }

  const booking = {
    id: Date.now(),
    createdAt: new Date().toISOString(),
    name: name.trim(),
    phone: phone.trim(),
    email: email?.trim() ?? '',
    notes: notes?.trim() ?? '',
    service: service?.trim() ?? '',
    category: category?.trim() ?? '',
    price: price?.trim() ?? '',
    date: date?.trim() ?? '',
    time: time?.trim() ?? '',
  };

  const dbPath = join(process.cwd(), 'bookings.json');
  const bookings: typeof booking[] = existsSync(dbPath)
    ? JSON.parse(readFileSync(dbPath, 'utf-8'))
    : [];
  bookings.push(booking);
  writeFileSync(dbPath, JSON.stringify(bookings, null, 2), 'utf-8');

  console.log(`[${new Date().toLocaleString('bg-BG')}] 📅 Booking: ${name} (${phone}) — ${service} on ${date} at ${time}`);

  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`);
});
