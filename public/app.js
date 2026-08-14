async function fetchJSON(url, opts) {
  const res = await fetch(url, opts);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

const qTableBody = document.querySelector('#qTable tbody');
const addBtn = document.getElementById('addBtn');
const qText = document.getElementById('qText');
const postNow = document.getElementById('postNow');
const statusEl = document.getElementById('status');

async function load() {
  try {
    const list = await fetchJSON('/api/questions');
    qTableBody.innerHTML = '';
    for (const q of list) {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${q.id}</td><td>${escapeHtml(q.question)}</td><td>${q.used? 'Yes':'No'}</td><td><button data-id="${q.id}" class="action-delete">Delete</button></td>`;
      qTableBody.appendChild(tr);
    }
  } catch (err) {
    console.error(err);
  }
}

function escapeHtml(s){return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}

addBtn.addEventListener('click', async ()=>{
  const val = qText.value.trim();
  if (!val) return;
  try {
    await fetchJSON('/api/questions', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:val})});
    qText.value = '';
    load();
  } catch (err) { alert('Failed to add: '+err.message) }
});

qTableBody.addEventListener('click', async (e)=>{
  if (e.target.matches('.action-delete')){
    const id = e.target.dataset.id;
    if (!confirm('Delete question '+id+'?')) return;
    await fetchJSON('/api/questions/'+id, {method:'DELETE'});
    load();
  }
});

postNow.addEventListener('click', async ()=>{
  statusEl.textContent = 'Posting...';
  try {
    await fetchJSON('/api/post', {method:'POST'});
    statusEl.textContent = 'Posted';
    setTimeout(()=>statusEl.textContent = '', 3000);
  } catch (err) {
    statusEl.textContent = 'Error';
    alert('Post failed: '+err.message);
  }
});

load();
