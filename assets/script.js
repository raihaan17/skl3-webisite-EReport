(function(){
  const qs = s => document.querySelector(s);

  const modal = qs('#modal-login');
  const btnOpenLogin = qs('#btn-open-login');
  const closeLogin = qs('#close-login');
  const loginForm = qs('#login-form');
  const btnCreate = qs('#btn-create-account');
  const btnGetStarted = qs('#btn-get-started');
  const dashboard = qs('#dashboard');
  const welcomeName = qs('#welcome-name');
  const btnLogout = qs('#btn-logout');
  const reportForm = qs('#report-form');
  const reportsList = qs('#reports-list');
  const totalReportsEl = qs('#total-reports');
  const pendingReportsEl = qs('#pending-reports');
  const doneReportsEl = qs('#done-reports');
  const imgInput = qs('#report-image');
  const imgPreview = qs('#img-preview');
  const btnClear = qs('#btn-clear-reports');
  const yearEl = qs('#year');

  yearEl.textContent = new Date().getFullYear();

  anime({
    targets: '.brand',
    translateY: [-6,0],
    duration: 1200,
    easing: 'easeOutElastic(1, .8)'
  });

  function currentUser(){ try{ return JSON.parse(localStorage.getItem('ke_user')) }catch(e){return null} }
  function setUser(u){ localStorage.setItem('ke_user', JSON.stringify(u)) }
  function clearUser(){ localStorage.removeItem('ke_user') }

  function getReports(){ return JSON.parse(localStorage.getItem('ke_reports') || '[]') }
  function saveReports(list){ localStorage.setItem('ke_reports', JSON.stringify(list)) }

  function renderReports(){
    const list = getReports();
    reportsList.innerHTML = '';
    list.slice().reverse().forEach(r=>{
      const li = document.createElement('li');
      li.innerHTML = `
        <div style="display:flex;gap:12px;align-items:center">
          ${r.image?`<img src="${r.image}" style="width:64px;height:44px;object-fit:cover;border-radius:8px">`:''}
          <div>
            <div style="font-weight:700">${escapeHtml(r.title)}</div>
            <div style="font-size:12px;color:#9aa4b2">${escapeHtml(r.desc)}</div>
          </div>
        </div>
        <div style="text-align:right">
          <div style="font-size:12px;color:#9aa4b2">${new Date(r.created).toLocaleString()}</div>
          <div style="margin-top:8px">
            <button class="btn ghost small" data-action="toggle" data-id="${r.id}">${r.status}</button>
            <button class="btn ghost small" data-action="del" data-id="${r.id}">Hapus</button>
          </div>
        </div>`;
      reportsList.appendChild(li);
    });
    updateStats();
  }

  function updateStats(){
    const list = getReports();
    totalReportsEl.textContent = list.length;
    pendingReportsEl.textContent = list.filter(r=>r.status==='Menunggu').length;
    doneReportsEl.textContent = list.filter(r=>r.status==='Selesai').length;
    updateChart();
  }

  let reportsChart = null;
  function updateChart(){
    const list = getReports();
    const waiting = list.filter(r=>r.status==='Menunggu').length;
    const done = list.filter(r=>r.status==='Selesai').length;
    const others = list.length - waiting - done;
    const data = [waiting, done, others];
    if(!reportsChart){
      const ctx = document.getElementById('reportsChart').getContext('2d');
      reportsChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: ['Menunggu','Selesai','Lainnya'],
          datasets: [{ data, borderWidth:0 }]
        },
        options: { plugins: { legend:{position:'bottom',labels:{color:'#cfe8ff'}} } }
      });
    } else {
      reportsChart.data.datasets[0].data = data;
      reportsChart.update();
    }
  }

  function escapeHtml(s){
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  btnOpenLogin.addEventListener('click', ()=> modal.classList.remove('hidden'));
  closeLogin.addEventListener('click', ()=> modal.classList.add('hidden'));

  btnCreate.addEventListener('click', ()=>{
    const email = qs('#login-email').value || `user${Date.now()}@demo.local`;
    setUser({name: email.split('@')[0], email});
    alert('Akun demo dibuat — Anda masuk otomatis.');
    modal.classList.add('hidden');
    showDashboard();
  });

  loginForm.addEventListener('submit', e=>{
    e.preventDefault();
    const email = qs('#login-email').value.trim();
    setUser({name: email.split('@')[0], email});
    modal.classList.add('hidden');
    showDashboard();
  });

  function showDashboard(){
    const u = currentUser();
    if(!u) return;
    welcomeName.textContent = u.name || u.email;
    dashboard.classList.remove('hidden');
    anime.timeline().add({targets:'.dash-grid .card', translateY:[20,0], opacity:[0,1], delay: anime.stagger(80)});
    renderReports();
  }

  btnLogout.addEventListener('click', ()=>{
    clearUser();
    dashboard.classList.add('hidden');
    alert('Anda telah keluar.');
  });

  btnGetStarted.addEventListener('click', ()=>{
    if(currentUser()) window.scrollTo({top:dashboard.offsetTop-20, behavior:'smooth'});
    else modal.classList.remove('hidden');
  });

  imgInput.addEventListener('change', e=>{
    const f = e.target.files[0];
    if(!f) return imgPreview.classList.add('hidden');
    const reader = new FileReader();
    reader.onload = ev=>{
      imgPreview.src = ev.target.result;
      imgPreview.classList.remove('hidden');
    }
    reader.readAsDataURL(f);
  });

  reportForm.addEventListener('submit', e=>{
    e.preventDefault();
    const title = qs('#report-title').value.trim();
    const desc = qs('#report-desc').value.trim();
    const image = imgPreview.src || '';
    const reports = getReports();
    const r = { id: 'r_'+Date.now(), title, desc, image, status: 'Menunggu', created: new Date().toISOString() };
    reports.push(r); saveReports(reports);
    anime({targets:'.report-form-card', translateX:[-8,0], duration:400, easing:'easeOutQuad'});
    reportForm.reset(); imgPreview.classList.add('hidden');
    renderReports();
    alert('Laporan berhasil dikirim (demo).');
  });

  reportsList.addEventListener('click', e=>{
    const btn = e.target.closest('button'); if(!btn) return;
    const id = btn.dataset.id, action = btn.dataset.action;
    if(action==='del'){
      let list = getReports(); list = list.filter(r=>r.id!==id); saveReports(list); renderReports();
    } else if(action==='toggle'){
      let list = getReports(); list = list.map(r=> r.id===id ? {...r, status: r.status==='Menunggu'?'Selesai':'Menunggu'} : r );
      saveReports(list); renderReports();
    }
  });

  btnClear.addEventListener('click', ()=>{
    if(confirm('Hapus semua laporan demo?')){ saveReports([]); renderReports(); }
  });

  if(getReports().length===0){
    saveReports([
      {id:'r1',title:'Jalan Rusak',desc:'Lubang besar di depan sekolah',image:'',status:'Menunggu',created:new Date().toISOString()},
      {id:'r2',title:'Lampu Mati',desc:'Lampu jalan padam sejak 2 hari',image:'',status:'Selesai',created:new Date().toISOString()}
    ]);
  }

  if(currentUser()) showDashboard();
  renderReports();
})();

modal.classList.add('hidden');
