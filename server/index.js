const path = require('path');
const express = require('express');
const { sendToSupport } = require('./support');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, '..', 'public'), { extensions: ['html'] }));

app.post('/contact', (req, res) => {
  const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
  const website = body.website;
  const honeypotFilled = typeof website === 'string'
    ? website.trim() !== ''
    : website != null;

  if (honeypotFilled) {
    return res.json({ ok: true });
  }

  const formLoadedAtValue = body.formLoadedAt;
  if (typeof formLoadedAtValue !== 'string' || formLoadedAtValue.trim() === '') {
    return res.json({ ok: true });
  }

  const formLoadedAt = Number(formLoadedAtValue);
  if (!Number.isFinite(formLoadedAt) || Date.now() - formLoadedAt < 3000) {
    return res.json({ ok: true });
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (!name || !email || !message) {
    return res.status(400).json({ ok: false, error: 'Please fill in your name, email and message.' });
  }

  sendToSupport({ name, email, message });
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Calico Media site running at http://localhost:${PORT}`);
});
