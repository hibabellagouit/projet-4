const API = () => window.API_URL;

async function api(path, options = {}) {
  const res = await fetch(`${API()}${path}`, {
    credentials: 'include',
    ...options,
    headers: options.headers,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || res.statusText);
  return data;
}

const $ = (id) => document.getElementById(id);

function showApp(loggedIn, username = '') {
  $('auth-section').classList.toggle('hidden', loggedIn);
  $('app-section').classList.toggle('hidden', !loggedIn);
  $('btn-logout').classList.toggle('hidden', !loggedIn);
  $('user-info').textContent = loggedIn ? `Connecté : ${username}` : '';
}

async function checkSession() {
  try {
    const me = await api('/api/auth/me');
    showApp(true, me.username);
    loadRepos();
  } catch {
    showApp(false);
  }
}

$('btn-login').onclick = async () => {
  $('auth-error').textContent = '';
  try {
    const u = await api('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: $('username').value,
        password: $('password').value,
      }),
    });
    showApp(true, u.username);
    loadRepos();
  } catch (e) {
    $('auth-error').textContent = e.message;
  }
};

$('btn-register').onclick = async () => {
  $('auth-error').textContent = '';
  try {
    const u = await api('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: $('username').value,
        password: $('password').value,
      }),
    });
    showApp(true, u.username);
    loadRepos();
  } catch (e) {
    $('auth-error').textContent = e.message;
  }
};

$('btn-logout').onclick = async () => {
  await api('/api/auth/logout', { method: 'POST' });
  showApp(false);
  $('repo-detail').classList.add('hidden');
};

$('btn-create-repo').onclick = async () => {
  try {
    await api('/api/repos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: $('repo-name').value.trim() }),
    });
    $('repo-name').value = '';
    loadRepos();
  } catch (e) {
    alert(e.message);
  }
};

let currentRepo = null;

async function loadRepos() {
  const repos = await api('/api/repos');
  const list = $('repo-list');
  list.innerHTML = repos
    .map(
      (r) =>
        `<li data-name="${r.name}">${r.name}${r.filename ? ` (${r.filename})` : ''}</li>`
    )
    .join('');
  list.querySelectorAll('li').forEach((li) => {
    li.onclick = () => openRepo(li.dataset.name);
  });
}

async function openRepo(name) {
  currentRepo = name;
  $('repo-detail').classList.remove('hidden');
  $('detail-title').textContent = name;
  loadHistory();
}

async function loadHistory() {
  const versions = await api(`/api/repos/${currentRepo}/history`);
  const list = $('history-list');
  list.innerHTML = versions
    .map(
      (v) =>
        `<li>${new Date(v.created_at).toLocaleString()} — ${v.filename}
         <button data-id="${v.id}">Restaurer</button></li>`
    )
    .join('');
  list.querySelectorAll('button').forEach((btn) => {
    btn.onclick = async () => {
      await api(`/api/repos/${currentRepo}/restore/${btn.dataset.id}`, {
        method: 'POST',
      });
      loadHistory();
      loadRepos();
      alert('Version restaurée');
    };
  });
}

$('btn-upload').onclick = async () => {
  const file = $('file-input').files[0];
  if (!file) return alert('Choisissez un fichier');
  const fd = new FormData();
  fd.append('file', file);
  const res = await fetch(`${API()}/api/repos/${currentRepo}/upload`, {
    method: 'POST',
    credentials: 'include',
    body: fd,
  });
  if (!res.ok) {
    const err = await res.json();
    return alert(err.error || 'Erreur upload');
  }
  $('file-input').value = '';
  loadHistory();
  loadRepos();
};

checkSession();
