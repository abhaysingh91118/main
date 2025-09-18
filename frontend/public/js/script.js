document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.nav__toggle');
  const menu = document.getElementById('primary-menu');
  const yearEl = document.getElementById('year');

  // Authentication elements
  const accountLink = document.getElementById('accountLink'); // Profile/User button
  const loginLink = document.getElementById('loginLink');     // Login button
  const logoutLink = document.getElementById('logoutLink');   // Logout button (optional in nav)
  const logoutInProfileBtn = document.getElementById('logoutInProfileBtn'); // Logout inside profile page

  // Dev bypass: ?bypassAuth=1
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('bypassAuth') === '1') {
      localStorage.setItem('userToken', 'dev-bypass-token');
      if (!localStorage.getItem('userEmail')) localStorage.setItem('userEmail', 'dev@example.com');
      if (!localStorage.getItem('userName')) localStorage.setItem('userName', 'Developer User');
      localStorage.setItem('rememberMe', 'true');

      const url = new URL(window.location.href);
      url.searchParams.delete('bypassAuth');
      window.history.replaceState({}, '', url.toString());
    }
  } catch (_) {}

  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // 🔑 Function to update nav buttons based on login state
  function updateAuthUI() {
    const loggedIn = !!localStorage.getItem('userToken');
    if (loggedIn) {
      if (loginLink) loginLink.style.display = 'none';
      if (accountLink) {
        accountLink.style.display = 'inline-block';
        accountLink.textContent = 'User Profile';
      }
      if (logoutLink) logoutLink.style.display = 'inline-block';
    } else {
      if (loginLink) loginLink.style.display = 'inline-block';
      if (accountLink) accountLink.style.display = 'none';
      if (logoutLink) logoutLink.style.display = 'none';
    }
  }

  // Run once on page load
  updateAuthUI();

  // 🔑 Handle logout
  function logoutUser() {
    localStorage.removeItem('userToken');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userName');
    localStorage.removeItem('rememberMe');
    updateAuthUI();
    
    // If we're on a page other than the home page, redirect to home
    if (!window.location.pathname.endsWith('index.php')) {
      window.location.href = '../../index.php';
    }
  }

  if (logoutLink) logoutLink.addEventListener('click', (e) => {
    e.preventDefault();
    logoutUser();
  });

  if (logoutInProfileBtn) logoutInProfileBtn.addEventListener('click', (e) => {
    e.preventDefault();
    logoutUser();
    window.location.href = '../../index.php'; // redirect after logout
  });

  // --- Nav menu toggle ---
  if (toggle && menu) {
    const setState = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      menu.classList.toggle('is-open', open);
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      document.body.style.overflow = open ? 'hidden' : 'auto';
    };
    toggle.addEventListener('click', () => {
      const isOpen = menu.classList.contains('is-open');
      setState(!isOpen);
    });
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setState(false)));
  }
});
document.addEventListener('DOMContentLoaded',()=>{
  const toggle=document.querySelector('.nav__toggle');
  const menu=document.getElementById('primary-menu');
  const yearEl=document.getElementById('year');
  
  // Authentication elements
  const accountLink = document.getElementById('accountLink');
  const loginLink = document.getElementById('loginLink');
  const logoutLink = document.getElementById('logoutLink');
  const logoutInProfileBtn = document.getElementById('logoutInProfileBtn');

  // Dev bypass: add ?bypassAuth=1 to URL to simulate a logged-in user
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('bypassAuth') === '1') {
      // Seed dummy auth data
      localStorage.setItem('userToken','dev-bypass-token');
      if (!localStorage.getItem('userEmail')) localStorage.setItem('userEmail','dev@example.com');
      if (!localStorage.getItem('userName')) localStorage.setItem('userName','Developer User');
      // Optionally remember across visits
      localStorage.setItem('rememberMe','true');
      // Clean URL (remove query param) without reloading
      const url = new URL(window.location.href);
      url.searchParams.delete('bypassAuth');
      window.history.replaceState({},'',url.toString());
    }
  } catch(_) {}

  if(yearEl){yearEl.textContent=new Date().getFullYear();}
  // Determine app root (e.g., /main) for robust absolute paths
  const pathParts = window.location.pathname.split('/').filter(Boolean);
  const mainIdx = pathParts.indexOf('main');
  const APP_ROOT = mainIdx !== -1 ? '/' + pathParts.slice(0, mainIdx + 1).join('/') : '';
  const urlFromRoot = (p)=> `${APP_ROOT}${p.startsWith('/')? p : '/' + p}`;


  if(toggle&&menu){
    const setState=(open)=>{
      toggle.setAttribute('aria-expanded',String(open));
      menu.classList.toggle('is-open',open);
      toggle.setAttribute('aria-label',open? 'Close menu':'Open menu');
      document.body.style.overflow= open? 'hidden':'auto';
    };
    toggle.addEventListener('click',()=>{
      const isOpen=menu.classList.contains('is-open');
      setState(!isOpen);
    });
    menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setState(false)));
  }

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(link=>{
    link.addEventListener('click',e=>{
      const id=link.getAttribute('href');
      if(id && id.length>1){
        const target=document.querySelector(id);
        if(target){
          e.preventDefault();
          target.scrollIntoView({behavior:'smooth',block:'start'});
        }
      }
    });
  });

  // Profile: avatar upload and localStorage persistence
  const form=document.getElementById('profileForm');
  const avatarInput=document.getElementById('avatarInput');
  const avatarBtn=document.getElementById('avatarBtn');
  const avatarImg=document.getElementById('avatarImg');
  const displayName=document.getElementById('displayName');
  const displayEmail=document.getElementById('displayEmail');

  const STORAGE_KEY='spower.profile.v1';
  
  // Country -> dial code mapping (minimal set; extend as needed)
  const COUNTRY_DIAL_CODES = {
    'india': '+91',
    'united states': '+1', 'usa': '+1', 'us': '+1',
    'united kingdom': '+44', 'uk': '+44',
    'canada': '+1',
    'australia': '+61',
    'germany': '+49',
    'france': '+33',
    'italy': '+39',
    'spain': '+34',
    'china': '+86',
    'japan': '+81',
    'pakistan': '+92',
    'bangladesh': '+880',
    'nepal': '+977',
    'sri lanka': '+94',
  };

  function getDialCodeForCountry(countryName){
    if(!countryName) return '';
    const key = String(countryName).trim().toLowerCase();
    return COUNTRY_DIAL_CODES[key] || '';
  }

  // Auto-prefix phone with country dial code in profile modal
  const profileCountryInput = form ? form.elements.namedItem('Country') : null;
  const profilePhoneInput = form ? form.elements.namedItem('phone') : null;
  function maybePrefixPhoneWithDialCode(phoneEl, countryEl){
    if(!phoneEl || !countryEl) return;
    const dial = getDialCodeForCountry(countryEl.value);
    if(!dial) return;
    const val = phoneEl.value.trim();
    if(!val){
      phoneEl.value = `${dial} `;
      return;
    }
    if(!val.startsWith('+')){
      phoneEl.value = `${dial} ${val}`;
      return;
    }
    // If starts with + but not with correct dial, don't override user's input
  }
  if(profileCountryInput){
    ['change','blur'].forEach(evt=>profileCountryInput.addEventListener(evt,()=>{
      maybePrefixPhoneWithDialCode(profilePhoneInput, profileCountryInput);
    }));
  }
  const API_BASE_URL = 'http://localhost:3000/api';

  // Load profile from database
  const loadProfile=async()=>{
    try{
      // Check if user is logged in
      const token = localStorage.getItem('userToken');
      const email = localStorage.getItem('userEmail');
      
      if(token && email && email !== 'you@example.com') {
        // Try to load from database with authentication
        const response = await fetch(`${API_BASE_URL}/profile/${encodeURIComponent(email)}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if(response.ok) {
          const data = await response.json();
          if(data && data.email) {
            // Load from database
            if(form){
              // Map database fields to form fields
              const fieldMapping = {
                'first_name': 'FirstName',
                'last_name': 'Last Name',
                'phone': 'phone',
                'address': 'Address',
                'email': 'Email',
                'education': 'Education',
                'country': 'Country',
                'state': 'State'
              };
              
              Object.entries(fieldMapping).forEach(([dbField, formField])=>{
                const input=form.elements.namedItem(formField);
                if(input && 'value' in input && data[dbField]){ 
                  input.value=data[dbField]; 
                }
              });
            }
            if(data.avatar_path){ 
              avatarImg.src = data.avatar_path.startsWith('http') ? data.avatar_path : `${API_BASE_URL}/${data.avatar_path}`;
            }
            const name=[data.first_name||'',data.last_name||''].filter(Boolean).join(' ');
            displayName.textContent=name||'Your name';
            displayEmail.textContent=data.email||'you@example.com';
            return;
          }
        }
      }
      
      // Fallback to localStorage
      const raw=localStorage.getItem(STORAGE_KEY);
      if(!raw) return;
      const data=JSON.parse(raw);
      if(form){
        Object.entries(data.fields||{}).forEach(([k,v])=>{
          const input=form.elements.namedItem(k);
          if(input && 'value' in input){ input.value=v; }
        });
      }
      if(data.avatar){ avatarImg.src=data.avatar; }
      if(data.fields){
        const name=[data.fields.firstName||'',data.fields.surname||''].filter(Boolean).join(' ');
        displayName.textContent=name||'Your name';
        displayEmail.textContent=data.fields.email||'you@example.com';
      }
    }catch(e){ 
      console.error('Failed to load profile',e);
      // Fallback to localStorage on error
      const raw=localStorage.getItem(STORAGE_KEY);
      if(raw) {
        const data=JSON.parse(raw);
        if(data.fields){
          const name=[data.fields.firstName||'',data.fields.surname||''].filter(Boolean).join(' ');
          displayName.textContent=name||'Your name';
          displayEmail.textContent=data.fields.email||'you@example.com';
        }
      }
    }
  };

  // Save profile to database
  const saveProfile=async(avatarDataUrl)=>{
    if(!form) return;
    const fields={};
    Array.from(form.elements).forEach(el=>{
      if(el.name){ fields[el.name]=el.value; }
    });
    
    const name=[fields.firstName||'',fields.surname||''].filter(Boolean).join(' ');
    displayName.textContent=name||'Your name';
    displayEmail.textContent=fields.email||'you@example.com';
    
    // Check if user is logged in
    const token = localStorage.getItem('userToken');
    
    if(token) {
      try {
        // Save to database with authentication
        const formData = new FormData();
        
        // Map form fields to database fields
        const fieldMapping = {
          'FirstName': 'first_name',
          'Last Name': 'last_name',
          'phone': 'phone',
          'Address': 'address',
          'Email': 'email',
          'Education': 'education',
          'Country': 'country',
          'State': 'state'
        };
        
        Object.entries(fieldMapping).forEach(([formField, dbField]) => {
          if(fields[formField]) {
            formData.append(dbField, fields[formField]);
          }
        });
        
        if(avatarDataUrl) {
          // Convert data URL to file for upload
          const response = await fetch(avatarDataUrl);
          const blob = await response.blob();
          const file = new File([blob], 'avatar.jpg', { type: 'image/jpeg' });
          formData.append('avatar', file);
        }
        
        const response = await fetch(`${API_BASE_URL}/profile`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          },
          body: formData
        });
        
        if(response.ok) {
          const result = await response.json();
          console.log('Profile saved to database:', result);
          
          // Update stored user info
          if(fields.email) {
            localStorage.setItem('userEmail', fields.email);
          }
          if(name) {
            localStorage.setItem('userName', name);
          }
        } else {
          throw new Error('Failed to save to database');
        }
      } catch(error) {
        console.error('Database save failed, using localStorage:', error);
        // Fallback to localStorage
        const existing=JSON.parse(localStorage.getItem(STORAGE_KEY)||'{}');
        const payload={
          fields,
          avatar: avatarDataUrl!==undefined ? avatarDataUrl : existing.avatar
        };
        localStorage.setItem(STORAGE_KEY,JSON.stringify(payload));
      }
    } else {
      // User not logged in, save to localStorage only
      const existing=JSON.parse(localStorage.getItem(STORAGE_KEY)||'{}');
      const payload={
        fields,
        avatar: avatarDataUrl!==undefined ? avatarDataUrl : existing.avatar
      };
      localStorage.setItem(STORAGE_KEY,JSON.stringify(payload));
    }
  };

  if(avatarBtn && avatarInput){
    avatarBtn.addEventListener('click',()=>avatarInput.click());
    avatarInput.addEventListener('change',()=>{
      const file=avatarInput.files && avatarInput.files[0];
      if(!file) return;
      const reader=new FileReader();
      reader.onload=()=>{
        const dataUrl=reader.result;
        avatarImg.src=dataUrl;
        saveProfile(dataUrl);
      };
      reader.readAsDataURL(file);
    });
  }

  // Modal logic for Profile
  const accountLinks=document.querySelectorAll('a[href="#account"], .account');
  const modal=document.getElementById('accountModal');
  const closeEls=modal? modal.querySelectorAll('[data-close],[data-cancel]') : [];
  const openModal=()=>{
    if(!modal) return;
    modal.classList.add('is-open');
    document.body.classList.add('modal-open');
    // focus first input after open
    setTimeout(()=>{
      const first=form && form.querySelector('input');
      if(first) first.focus();
    },10);
  };
  const closeModal=()=>{
    if(!modal) return;
    modal.classList.remove('is-open');
    document.body.classList.remove('modal-open');
    const home=document.getElementById('home');
    if(home) home.scrollIntoView({behavior:'smooth',block:'start'});
  };

  accountLinks.forEach(l=>{
    l.addEventListener('click',e=>{ e.preventDefault(); openModal(); });
  });
  closeEls.forEach(el=>el.addEventListener('click',closeModal));
  if(modal){
    modal.addEventListener('click',e=>{ if(e.target.matches('.modal__backdrop')) closeModal(); });
    document.addEventListener('keydown',e=>{ if(e.key==='Escape'&& modal.classList.contains('is-open')) closeModal(); });
  }

  if(form){
    form.addEventListener('submit',e=>{ e.preventDefault(); saveProfile(); closeModal(); });
    form.addEventListener('reset',()=>{
      localStorage.removeItem(STORAGE_KEY);
      avatarImg.removeAttribute('src');
      displayName.textContent='Your name';
      displayEmail.textContent='you@example.com';
    });
  }

  loadProfile();

  // Authentication functions
  async function checkAuthStatus() {
    // First, try backend session
    try {
      const res = await fetch(urlFromRoot('/backend/session.php'), { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        if (data && data.authenticated) {
          accountLink.style.display = 'block';
          loginLink.style.display = 'none';
          if (logoutLink) logoutLink.style.display = 'none';
          accountLink.textContent = 'User Profile';
          return;
        }
      }
    } catch (_) {}

    // Fallback to localStorage (e.g., dev bypass)
    const token = localStorage.getItem('userToken');
    const userEmail = localStorage.getItem('userEmail');
    if (token && userEmail) {
      accountLink.style.display = 'block';
      loginLink.style.display = 'none';
      if (logoutLink) logoutLink.style.display = 'none';
      accountLink.textContent = 'User Profile';
    } else {
      accountLink.style.display = 'none';
      loginLink.style.display = 'block';
      if (logoutLink) logoutLink.style.display = 'none';
    }
  }

  // Logout function
  function logout() {
    // Clear browser-side state
    localStorage.removeItem('userToken');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userName');
    localStorage.removeItem('rememberMe');
    localStorage.removeItem('spower.profile.v1');

    // Also clear server-side PHP session
    fetch(urlFromRoot('/backend/logout.php'), { credentials: 'include' })
      .catch(()=>{})
      .finally(()=>{
        checkAuthStatus();
        if (window.location.pathname.endsWith('index.php') || window.location.pathname === '/' ) {
          window.location.reload();
        } else {
          window.location.href = urlFromRoot('/frontend/index.php');
        }
      });
  }

  // Logout event listener
  if (logoutLink) {
    logoutLink.addEventListener('click', (e) => {
      e.preventDefault();
      logout();
    });
  }

  // Logout inside profile modal
  if (logoutInProfileBtn) {
    logoutInProfileBtn.addEventListener('click', (e) => {
      e.preventDefault();
      logout();
    });
  }

  // Check authentication status on page load
  checkAuthStatus();

  // Contact form submission
  const contactForm = document.querySelector('.contact-form');
  if(contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(contactForm);
      const data = {
        name: formData.get('name') || contactForm.querySelector('input[type="text"]').value,
        email: formData.get('email') || contactForm.querySelector('input[type="email"]').value,
        message: formData.get('message') || contactForm.querySelector('textarea').value
      };
      
      try {
        const response = await fetch(`${API_BASE_URL}/contact`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data)
        });
        
        if(response.ok) {
          alert('Message sent successfully!');
          contactForm.reset();
        } else {
          throw new Error('Failed to send message');
        }
      } catch(error) {
        console.error('Error sending message:', error);
        alert('Failed to send message. Please try again.');
      }
    });
  }

  // Weather modal wiring
  const weatherModal=document.getElementById('weatherModal');
  const weatherLinks=document.querySelectorAll('a[href="#weather"]');
  const weatherCloseEls=weatherModal? weatherModal.querySelectorAll('[data-close],[data-cancel]') : [];
  const openWeather=()=>{ if(!weatherModal) return; weatherModal.classList.add('is-open'); document.body.classList.add('modal-open'); };
  const closeWeather=()=>{ if(!weatherModal) return; weatherModal.classList.remove('is-open'); document.body.classList.remove('modal-open'); document.getElementById('home').scrollIntoView({behavior:'smooth'}); };
  weatherLinks.forEach(l=>l.addEventListener('click',e=>{e.preventDefault(); openWeather();}));
  weatherCloseEls.forEach(el=>el.addEventListener('click',closeWeather));
  if(weatherModal){
    weatherModal.addEventListener('click',e=>{ if(e.target.matches('.modal__backdrop')) closeWeather(); });
    document.addEventListener('keydown',e=>{ if(e.key==='Escape'&& weatherModal.classList.contains('is-open')) closeWeather(); });
  }

  // Weather search and geolocation
  const searchForm=document.getElementById('weatherSearch');
  const queryInput=document.getElementById('weatherQuery');
  const resultsEl=document.getElementById('weatherResults');
  const useMyLocationBtn=document.getElementById('useMyLocation');

  const geocodeCity=async(query)=>{
    const url=`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`;
    const res=await fetch(url);
    const data=await res.json();
    if(!data.results || !data.results.length) throw new Error('Place not found');
    const c=data.results[0];
    return {lat:c.latitude, lon:c.longitude, name:`${c.name}, ${c.country}`};
  };

  const fetchWeather=async({lat,lon,name})=>{
    const params=new URLSearchParams({
      latitude:String(lat),
      longitude:String(lon),
      current:"temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,cloud_cover,wind_speed_10m",
      hourly:"temperature_2m,precipitation_probability,rain,cloud_cover,wind_speed_10m",
      daily:"temperature_2m_max,temperature_2m_min,precipitation_probability_max",
      timezone:"auto"
    });
    const url=`https://api.open-meteo.com/v1/forecast?${params.toString()}`;
    const res=await fetch(url);
    const wx=await res.json();
    renderWeather({name, wx});
  };

  const renderWeather=({name,wx})=>{
    const cur=wx.current;
    const daily=wx.daily;
    const hourly=wx.hourly;
    resultsEl.innerHTML=`
      <div class="weather__summary">
        <div class="weather__card">
          <h4>${name}</h4>
          <div style="font-size:40px;font-weight:700">${Math.round(cur.temperature_2m)}°C</div>
          <div class="weather__grid" style="margin-top:10px">
            <div class="weather__metric"><strong>Feels</strong><div>${Math.round(cur.apparent_temperature)}°C</div></div>
            <div class="weather__metric"><strong>Humidity</strong><div>${cur.relative_humidity_2m}%</div></div>
            <div class="weather__metric"><strong>Wind</strong><div>${Math.round(cur.wind_speed_10m)} km/h</div></div>
          </div>
        </div>
        <div class="weather__card">
          <h4>3‑Day Forecast</h4>
          <div class="weather__grid">
            ${daily.time.slice(0,3).map((t,i)=>{
              const max=daily.temperature_2m_max[i];
              const min=daily.temperature_2m_min[i];
              const pop=daily.precipitation_probability_max[i];
              const date=new Date(t);
              const day=date.toLocaleDateString(undefined,{weekday:'short'});
              return `<div class="weather__metric"><strong>${day}</strong><div>${Math.round(max)}° / ${Math.round(min)}°</div><small>Rain ${pop??0}%</small></div>`;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  };

  const handleSearch=async(q)=>{
    try{
      resultsEl.innerHTML='<div class="weather__placeholder">Loading...</div>';
      const loc=await geocodeCity(q);
      await fetchWeather(loc);
    }catch(err){
      resultsEl.innerHTML=`<div class="weather__placeholder">${err.message||'Failed to load weather'}</div>`;
    }
  };

  if(searchForm){
    searchForm.addEventListener('submit',e=>{ e.preventDefault(); const q=queryInput.value.trim(); if(q) handleSearch(q); });
  }
  if(useMyLocationBtn){
    useMyLocationBtn.addEventListener('click',async()=>{
      if(!navigator.geolocation){ resultsEl.innerHTML='<div class="weather__placeholder">Geolocation not supported.</div>'; return; }
      resultsEl.innerHTML='<div class="weather__placeholder">Getting your location…</div>';
      navigator.geolocation.getCurrentPosition(async(pos)=>{
        const lat=pos.coords.latitude; const lon=pos.coords.longitude;
        await fetchWeather({lat,lon,name:'Current location'});
      },(err)=>{
        resultsEl.innerHTML='<div class="weather__placeholder">Permission denied. Try search instead.</div>';
      },{enableHighAccuracy:true,timeout:10000});
    });
  }
});




//forgot password

document.addEventListener('DOMContentLoaded', function() {
  const emailForm = document.getElementById('emailForm');
  const resetForm = document.getElementById('resetForm');
  const errorMessage = document.getElementById('errorMessage');
  const successMessage = document.getElementById('successMessage');
  
  // Step elements
  const step1 = document.getElementById('step1');
  const step2 = document.getElementById('step2');
  const step3 = document.getElementById('step3');
  const step1Dot = document.getElementById('step1Dot');
  const step2Dot = document.getElementById('step2Dot');
  const step3Dot = document.getElementById('step3Dot');
  
  // Buttons
  const sendButton = document.getElementById('sendButton');
  const resendButton = document.getElementById('resendButton');
  const resetButton = document.getElementById('resetButton');
  
  let userEmail = '';
  let resetToken = '';

  // Show error message
  function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
    successMessage.style.display = 'none';
  }

  // Show success message
  function showSuccess(message) {
    successMessage.textContent = message;
    successMessage.style.display = 'block';
    errorMessage.style.display = 'none';
  }

  // Hide messages
  function hideMessages() {
    errorMessage.style.display = 'none';
    successMessage.style.display = 'none';
  }

  // Set loading state
  function setLoading(buttonId, loading) {
    const button = document.getElementById(buttonId);
    const text = document.getElementById(buttonId.replace('Button', 'Text'));
    const loadingEl = document.getElementById(buttonId.replace('Button', 'Loading'));
    
    if (loading) {
      button.disabled = true;
      text.style.display = 'none';
      loadingEl.classList.add('show');
    } else {
      button.disabled = false;
      text.style.display = 'block';
      loadingEl.classList.remove('show');
    }
  }

  // Go to step
  function goToStep(stepNumber) {
    // Hide all steps
    document.querySelectorAll('.step').forEach(step => step.classList.remove('active'));
    document.querySelectorAll('.step-dot').forEach(dot => {
      dot.classList.remove('active', 'completed');
    });

    // Show current step
    document.getElementById(`step${stepNumber}`).classList.add('active');
    
    // Update dots
    for (let i = 1; i <= stepNumber; i++) {
      const dot = document.getElementById(`step${i}Dot`);
      if (i < stepNumber) {
        dot.classList.add('completed');
      } else if (i === stepNumber) {
        dot.classList.add('active');
      }
    }
  }

  // Check URL for reset token
  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get('token');
  const email = urlParams.get('email');

  if (token && email) {
    // User came from email link
    resetToken = token;
    userEmail = email;
    goToStep(3);
  }

  // Step 1: Send reset email
  emailForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    hideMessages();
    setLoading('sendButton', true);

    const formData = new FormData(emailForm);
    userEmail = formData.get('email');

    try {
      const response = await fetch('http://localhost:3000/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: userEmail })
      });

      const result = await response.json();

      if (response.ok) {
        showSuccess('Password reset link sent to your email!');
        goToStep(2);
      } else {
        showError(result.message || 'Failed to send reset email. Please try again.');
      }
    } catch (error) {
      console.error('Forgot password error:', error);
      showError('Network error. Please check your connection and try again.');
    } finally {
      setLoading('sendButton', false);
    }
  });

  // Resend email
  resendButton.addEventListener('click', async function() {
    hideMessages();
    setLoading('resendButton', true);

    try {
      const response = await fetch('http://localhost:3000/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: userEmail })
      });

      const result = await response.json();

      if (response.ok) {
        showSuccess('Password reset link sent again!');
      } else {
        showError(result.message || 'Failed to resend email. Please try again.');
      }
    } catch (error) {
      console.error('Resend error:', error);
      showError('Network error. Please try again.');
    } finally {
      setLoading('resendButton', false);
    }
  });

  // Step 3: Reset password
  resetForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    hideMessages();
    setLoading('resetButton', true);

    const formData = new FormData(resetForm);
    const newPassword = formData.get('newPassword');
    const confirmPassword = formData.get('confirmNewPassword');

    if (newPassword !== confirmPassword) {
      showError('Passwords do not match');
      setLoading('resetButton', false);
      return;
    }

    if (newPassword.length < 8) {
      showError('Password must be at least 8 characters long');
      setLoading('resetButton', false);
      return;
    }

    try {
      const response = await fetch('http://localhost:3000/api/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          token: resetToken, 
          email: userEmail,
          newPassword: newPassword 
        })
      });

      const result = await response.json();

      if (response.ok) {
        showSuccess('Password reset successfully! Redirecting to login...');
        setTimeout(() => {
          window.location.href = 'login.html';
        }, 2000);
      } else {
        showError(result.message || 'Failed to reset password. Please try again.');
      }
    } catch (error) {
      console.error('Reset password error:', error);
      showError('Network error. Please check your connection and try again.');
    } finally {
      setLoading('resetButton', false);
    }
  });
});