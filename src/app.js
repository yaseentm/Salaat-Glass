const names = ['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'];
const symbols = ['☼','◉','☀','◒','☾','✦'];
let schedule = [];
let nextIndex = 0;
let dhikr = 0;
let toastTimer;

const $ = id => document.getElementById(id);
const pad = n => String(n).padStart(2,'0');
function showToast(message) {
  const el = $('toast'); el.textContent = message; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}
function cleanTime(value) { return value.split(' ')[0]; }
function todayAt(time) {
  const [h,m] = cleanTime(time).split(':').map(Number);
  const d = new Date(); d.setHours(h,m,0,0); return d;
}
function renderDate() {
  const now = new Date();
  $('weekday').textContent = now.toLocaleDateString('en-US',{weekday:'long'}).toUpperCase();
  $('fullDate').textContent = now.toLocaleDateString('en-US',{day:'numeric',month:'long',year:'numeric'});
}
function renderPrayerCards() {
  $('prayerGrid').innerHTML = names.map((name,i) => `
    <article class="prayer-card glass ${i===nextIndex?'current':''}">
      <span class="prayer-symbol">${symbols[i]}</span><span class="prayer-name">${name}</span>
      <strong>${schedule[i]?.time || '--:--'}</strong><small>${i===nextIndex?'UP NEXT': ['DAWN','SUNRISE','NOON','AFTERNOON','SUNSET','NIGHT'][i]}</small>
    </article>`).join('');
}
function tick() {
  if (!schedule.length) return;
  const now = new Date();
  let target = schedule[nextIndex]?.date;
  if (!target || target <= now) {
    nextIndex = schedule.findIndex(p => p.date > now);
    if (nextIndex < 0) nextIndex = 0;
    target = schedule[nextIndex].date;
    if (target <= now) target = new Date(target.getTime()+86400000);
    renderPrayerCards();
  }
  const diff = Math.max(0,target-now);
  const hours = Math.floor(diff/3600000), minutes = Math.floor(diff%3600000/60000), seconds = Math.floor(diff%60000/1000);
  $('countdown').textContent = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  $('nextPrayer').textContent = names[nextIndex];
}
async function loadTimes() {
  const city = localStorage.getItem('sg-city') || 'Gaziantep';
  const country = localStorage.getItem('sg-country') || 'Türkiye';
  const method = localStorage.getItem('sg-method') || '13';
  $('locationLabel').textContent = city + ', ' + country;
  $('refreshBtn').textContent = '…';
  try {
    const date = new Date();
    const url = `https://api.aladhan.com/v1/timingsByCity/${date.getDate()}-${date.getMonth()+1}-${date.getFullYear()}?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}&method=${method}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Prayer time service unavailable');
    const json = await response.json();
    if (json.code !== 200) throw new Error('Could not load prayer times');
    const data = json.data;
    schedule = names.map(name => ({name,time:cleanTime(data.timings[name]),date:todayAt(data.timings[name])}));
    nextIndex = schedule.findIndex(p => p.date > new Date());
    if (nextIndex < 0) nextIndex = 0;
    $('hijriDate').textContent = data.date.hijri.day + ' ' + data.date.hijri.month.en + ' ' + data.date.hijri.year + ' AH';
    renderPrayerCards(); tick();
    showToast('Prayer times updated');
  } catch (error) {
    showToast('Could not load prayer times. Check your connection.');
    $('nextHint').textContent = 'Connect to the internet and refresh the schedule.';
  } finally { $('refreshBtn').textContent = '↻'; }
}
$('refreshBtn').addEventListener('click',loadTimes);
$('settingsBtn').addEventListener('click',() => {
  $('cityInput').value = localStorage.getItem('sg-city') || 'Gaziantep';
  $('countryInput').value = localStorage.getItem('sg-country') || 'Türkiye';
  $('methodInput').value = localStorage.getItem('sg-method') || '13';
  $('settingsDialog').showModal();
});
$('saveSettings').addEventListener('click',() => {
  const city = $('cityInput').value.trim(), country = $('countryInput').value.trim();
  if (!city || !country) return showToast('Enter a city and country');
  localStorage.setItem('sg-city',city); localStorage.setItem('sg-country',country);
  localStorage.setItem('sg-method',$('methodInput').value);
  $('settingsDialog').close(); loadTimes();
});
$('dhikrBtn').addEventListener('click',() => { dhikr++; $('dhikrCount').textContent = dhikr; });
document.querySelectorAll('.nav-item[data-view]').forEach(btn => btn.addEventListener('click',() => {
  document.querySelectorAll('.nav-item[data-view]').forEach(x=>x.classList.remove('active'));
  btn.classList.add('active');
  if (btn.dataset.view !== 'today') showToast(btn.dataset.view==='qibla'?'Qibla compass is planned for a future update':btn.dataset.view==='adhkar'?'More adhkar are coming in a future update':'Islamic calendar details are coming soon');
}));
$('appVersion').textContent = window.salaatApp?.name || 'Salaat Glass';
renderDate(); loadTimes(); setInterval(tick,1000);