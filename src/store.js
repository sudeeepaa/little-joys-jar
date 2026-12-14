// Storage layer: MongoDB when MONGO_URL is set, otherwise a tiny in-memory fallback
// (so the app also runs with plain `npm start` and in CI without a database).
const mongoose = require('mongoose');

const joySchema = new mongoose.Schema(
  {
    text: { type: String, required: true, maxlength: 140, trim: true },
    color: { type: String, default: 'peach' },
  },
  { timestamps: true }
);
const Joy = mongoose.models.Joy || mongoose.model('Joy', joySchema);

const mem = [];
let memId = 1;
let mode = 'memory';

async function connect(url) {
  if (!url) return { mode };
  await mongoose.connect(url, { serverSelectionTimeoutMS: 5000 });
  mode = 'mongodb';
  return { mode };
}

const clean = (d) => ({ id: String(d._id ?? d.id), text: d.text, color: d.color, createdAt: d.createdAt });

async function list() {
  if (mode === 'mongodb') return (await Joy.find().sort({ createdAt: -1 }).limit(100)).map(clean);
  return [...mem].reverse().map(clean);
}
async function add(text, color) {
  if (mode === 'mongodb') return clean(await Joy.create({ text, color }));
  const d = { id: memId++, text, color, createdAt: new Date() };
  mem.push(d);
  return clean(d);
}
async function remove(id) {
  if (mode === 'mongodb') {
    if (!mongoose.isValidObjectId(id)) return false;
    return !!(await Joy.findByIdAndDelete(id));
  }
  const i = mem.findIndex((d) => String(d.id) === String(id));
  if (i < 0) return false;
  mem.splice(i, 1);
  return true;
}
const getMode = () => mode;

module.exports = { connect, list, add, remove, getMode };
