const API_BASE = '/api';
let token = localStorage.getItem('token') || null;
let reminders = [];
const authControls = document.getElementById('authControls');
const content = document.getElementById('content');
const beep = document.getElementById('beep');
const lastAlert = new Map(); // key: reminderId -> last 'HH:MM'

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers['Authorization'] = 'Bearer ' + token;
  const res = await fetch(API_BASE + path, { ...options, headers });
  if (!res.ok) {
    const msg = (await res.json().catch(() => ({}))).message || res.statusText;
    throw new Error(msg);
  }
  return res.json();
}

function renderAuthControls() {
  if (token) {
    authControls.innerHTML = \`
      <button class="px-3 py-2 rounded bg-gray-200 hover:bg-gray-300" id="logoutBtn">Logout</button>
    \`;
    document.getElementById('logoutBtn').onclick = () => {
      localStorage.removeItem('token'); token = null; render();
    };
  } else {
    authControls.innerHTML = \`
      <button class="px-3 py-2 rounded bg-blue-600 text-white hover:bg-blue-700" id="loginViewBtn">Login</button>
      <button class="px-3 py-2 rounded bg-gray-200 hover:bg-gray-300" id="registerViewBtn">Register</button>
    \`;
    document.getElementById('loginViewBtn').onclick = () => renderLogin();
    document.getElementById('registerViewBtn').onclick = () => renderRegister();
  }
}

function dayBadge(d) {
  return ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d];
}

function renderLogin() {
  content.innerHTML = \`
    <div class="bg-white rounded-2xl shadow p-6">
      <h2 class="text-xl font-semibold mb-4">Login</h2>
      <form id="loginForm" class="space-y-3">
        <input class="w-full border rounded p-2" placeholder="Email" type="email" name="email" required />
        <input class="w-full border rounded p-2" placeholder="Password" type="password" name="password" required />
        <button class="w-full py-2 rounded bg-blue-600 text-white hover:bg-blue-700">Login</button>
      </form>
      <p class="text-sm text-gray-600 mt-3">No account? <a href="#" id="toRegister" class="text-blue-600">Register</a></p>
    </div>\`;
  document.getElementById('toRegister').onclick = (e) => { e.preventDefault(); renderRegister(); };
  document.getElementById('loginForm').onsubmit = async (e) => {
    e.preventDefault();
    const form = new FormData(e.target);
    try {
      const data = await request('/auth/login', { method: 'POST', body: JSON.stringify(Object.fromEntries(form)) });
      token = data.token; localStorage.setItem('token', token); render();
    } catch (err) { alert(err.message); }
  };
}

function renderRegister() {
  content.innerHTML = \`
    <div class="bg-white rounded-2xl shadow p-6">
      <h2 class="text-xl font-semibold mb-4">Register</h2>
      <form id="registerForm" class="space-y-3">
        <input class="w-full border rounded p-2" placeholder="Name (optional)" type="text" name="name" />
        <input class="w-full border rounded p-2" placeholder="Email" type="email" name="email" required />
        <input class="w-full border rounded p-2" placeholder="Password" type="password" name="password" required />
        <button class="w-full py-2 rounded bg-blue-600 text-white hover:bg-blue-700">Create Account</button>
      </form>
      <p class="text-sm text-gray-600 mt-3">Have an account? <a href="#" id="toLogin" class="text-blue-600">Login</a></p>
    </div>\`;
  document.getElementById('toLogin').onclick = (e) => { e.preventDefault(); renderLogin(); };
  document.getElementById('registerForm').onsubmit = async (e) => {
    e.preventDefault();
    const form = new FormData(e.target);
    try {
      const data = await request('/auth/register', { method: 'POST', body: JSON.stringify(Object.fromEntries(form)) });
      token = data.token; localStorage.setItem('token', token); render();
    } catch (err) { alert(err.message); }
  };
}

async function loadReminders() {
  reminders = await request('/reminders');
}

function renderDashboard() {
  const cards = reminders.map(r => \`
    <div class="p-4 border rounded-xl flex items-center justify-between">
      <div>
        <div class="font-semibold">\${r.name} <span class="text-gray-500 text-sm">\${r.dosage || ''}</span></div>
        <div class="text-sm text-gray-600">Time: \${r.time} \${r.repeatDays.length ? '· ' + r.repeatDays.map(dayBadge).join(',') : '· daily'}</div>
        <div class="text-xs \${r.active ? 'text-green-600' : 'text-gray-500'}">\${r.active ? 'Active' : 'Inactive'}</div>
      </div>
      <div class="space-x-2">
        <button class="px-3 py-1 rounded bg-gray-200 hover:bg-gray-300" onclick="toggleActive('\${r._id}', \${!r.active})">\${r.active ? 'Pause' : 'Resume'}</button>
        <button class="px-3 py-1 rounded bg-red-600 text-white hover:bg-red-700" onclick="deleteReminder('\${r._id}')">Delete</button>
      </div>
    </div>\`).join('');

  content.innerHTML = \`
    <div class="grid md:grid-cols-3 gap-6">
      <div class="md:col-span-1 bg-white p-6 rounded-2xl shadow">
        <h2 class="text-lg font-semibold mb-3">Add Reminder</h2>
        <form id="addForm" class="space-y-3">
          <input class="w-full border rounded p-2" placeholder="Medicine name" name="name" required />
          <input class="w-full border rounded p-2" placeholder="Dosage (e.g., 1 tablet)" name="dosage" />
          <input class="w-full border rounded p-2" type="time" name="time" required />
          <label class="text-sm text-gray-700">Repeat on days (leave empty for daily):</label>
          <div class="flex flex-wrap gap-2">
            \${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d,i)=>\`
              <label class="inline-flex items-center gap-1 text-sm">
                <input type="checkbox" name="repeatDays" value="\${i}" />
                \${d}
              </label>\`).join('')}
          </div>
          <label class="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" name="active" checked /> Active
          </label>
          <button class="w-full py-2 rounded bg-blue-600 text-white hover:bg-blue-700">Save</button>
        </form>
        <div class="mt-4 text-sm text-gray-600">
          <button id="enableNotifs" class="px-3 py-2 rounded bg-gray-100 hover:bg-gray-200">Enable Notifications</button>
        </div>
      </div>
      <div class="md:col-span-2 bg-white p-6 rounded-2xl shadow">
        <h2 class="text-lg font-semibold mb-4">Your Reminders</h2>
        <div class="space-y-3">\${cards || '<div class="text-gray-500">No reminders yet.</div>'}</div>
      </div>
    </div>\`;

  document.getElementById('enableNotifs').onclick = async () => {
    if (Notification.permission !== 'granted') await Notification.requestPermission();
    alert('Notifications permission: ' + Notification.permission);
  };

  document.getElementById('addForm').onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const body = {
      name: fd.get('name'),
      dosage: fd.get('dosage'),
      time: fd.get('time'),
      repeatDays: fd.getAll('repeatDays').map(Number),
      active: fd.get('active') === 'on'
    };
    try {
      await request('/reminders', { method: 'POST', body: JSON.stringify(body) });
      await loadReminders(); renderDashboard();
    } catch (err) { alert(err.message); }
  };
}

async function toggleActive(id, active) {
  try {
    await request('/reminders/' + id, { method: 'PUT', body: JSON.stringify({ active }) });
    await loadReminders(); renderDashboard();
  } catch (err) { alert(err.message); }
}

async function deleteReminder(id) {
  if (!confirm('Delete this reminder?')) return;
  try {
    await request('/reminders/' + id, { method: 'DELETE' });
    await loadReminders(); renderDashboard();
  } catch (err) { alert(err.message); }
}

async function render() {
  renderAuthControls();
  if (!token) return renderLogin();
  try {
    await loadReminders();
    renderDashboard();
  } catch (err) {
    alert('Session expired. Please login again.');
    localStorage.removeItem('token'); token = null; render();
  }
}

function nowHHMM() {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return { hhmm: hh + ':' + mm, day: d.getDay() };
}

function notify(rem) {
  const title = 'Medication Reminder';
  const body = rem.name + (rem.dosage ? ' – ' + rem.dosage : '');
  if (Notification.permission === 'granted') {
    new Notification(title, { body });
  }
  try { beep.currentTime = 0; beep.play(); } catch(e) {}
  alert(title + '\n' + body);
}

function startTicker() {
  setInterval(() => {
    if (!token) return;
    const { hhmm, day } = nowHHMM();
    reminders.forEach(r => {
      if (!r.active) return;
      const last = lastAlert.get(r._id);
      const dayOk = !r.repeatDays.length || r.repeatDays.includes(day);
      if (dayOk && r.time === hhmm && last !== hhmm) {
        lastAlert.set(r._id, hhmm);
        notify(r);
      }
    });
  }, 30 * 1000); // check every 30s
}

// Initial
(async () => {
  if (Notification.permission === 'default') {
    // ask politely later via button
  }
  render();
  startTicker();
})();
