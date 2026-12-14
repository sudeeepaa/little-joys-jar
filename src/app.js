const path = require('path');
const express = require('express');
const store = require('./store');

const COLORS = ['peach', 'pink', 'mint', 'butter', 'lilac', 'sky'];
const app = express();
app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/health', (_req, res) =>
  res.json({ status: 'ok', storage: store.getMode(), uptime: Math.round(process.uptime()) })
);

app.get('/api/joys', async (_req, res) => {
  try { res.json(await store.list()); }
  catch { res.status(503).json({ error: 'database unavailable' }); }
});

app.post('/api/joys', async (req, res) => {
  const text = String(req.body?.text ?? '').trim();
  const color = COLORS.includes(req.body?.color) ? req.body.color : COLORS[Math.floor(Math.random() * COLORS.length)];
  if (!text) return res.status(400).json({ error: 'write a little joy first' });
  if (text.length > 140) return res.status(400).json({ error: 'keep it under 140 characters' });
  try { res.status(201).json(await store.add(text, color)); }
  catch { res.status(503).json({ error: 'database unavailable' }); }
});

app.delete('/api/joys/:id', async (req, res) => {
  try { (await store.remove(req.params.id)) ? res.status(204).end() : res.status(404).json({ error: 'not found' }); }
  catch { res.status(503).json({ error: 'database unavailable' }); }
});

module.exports = app;
