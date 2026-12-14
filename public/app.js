const $ = (id) => document.getElementById(id);
const notes = $('notes'), form = $('form'), input = $('text'), err = $('err');

function when(iso) {
  return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

function render(joys) {
  $('count').textContent = `${joys.length} ${joys.length === 1 ? 'joy' : 'joys'}`;
  $('empty').hidden = joys.length > 0;
  notes.innerHTML = '';
  for (const j of joys) {
    const el = document.createElement('article');
    el.className = `note ${j.color}`;
    const p = document.createElement('div'); p.textContent = j.text;      // textContent = no XSS
    const s = document.createElement('small'); s.textContent = when(j.createdAt);
    const x = document.createElement('button'); x.className = 'x'; x.title = 'let it go'; x.textContent = '×';
    x.onclick = async () => { await fetch(`/api/joys/${j.id}`, { method: 'DELETE' }); load(); };
    el.append(x, p, s);
    notes.append(el);
  }
}

async function load() {
  try {
    const res = await fetch('/api/joys');
    if (!res.ok) throw new Error();
    err.textContent = '';
    render(await res.json());
  } catch { err.textContent = 'the jar is sleeping… try again in a moment'; }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) { err.textContent = 'write a little joy first ✿'; return; }
  const res = await fetch('/api/joys', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text }) });
  if (!res.ok) { err.textContent = (await res.json()).error; return; }
  input.value = ''; err.textContent = '';
  load();
});

load();
