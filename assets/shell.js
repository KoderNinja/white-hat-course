/* Shared shell for Ethical Edge platform pages: dark-by-default theme, the app nav, small helpers.
   Usage: <body data-app="dashboard"> + <script src="assets/shell.js"></script> early in <body>. */
(function(){
  var root = document.documentElement, saved = null;
  try{ saved = localStorage.getItem('wh-theme'); }catch(e){}
  root.setAttribute('data-theme', saved === 'light' ? 'light' : 'dark');

  var LINKS = [
    ['dashboard', 'dashboard.html', 'Dashboard', ''],
    ['beginner', 'beginner.html', 'Beginner', 'beg'],
    ['advanced', 'advanced.html', 'Advanced', 'adv'],
    ['labs', 'labs.html', 'Code Labs', ''],
    ['range', 'cyber-range.html', 'Cyber Range', ''],
    ['terminal', 'terminal.html', 'Terminal', ''],
    ['assessments', 'assessments.html', 'Assessments', ''],
    ['achievements', 'achievements.html', 'Achievements', ''],
    ['capstone', 'capstone.html', 'Capstone', '']
  ];

  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }

  function buildNav(){
    var cur = document.body.getAttribute('data-app') || '';
    var nav = document.createElement('nav');
    nav.className = 'app-nav'; nav.setAttribute('aria-label', 'Platform');
    nav.innerHTML = '<div class="app-nav-in">' +
      '<a class="brand" href="index.html"><span class="mark">#</span>Ethical&nbsp;Edge</a>' +
      '<div class="app-links" id="appLinks">' + LINKS.map(function(l){
        return '<a class="' + l[3] + '" href="' + l[1] + '"' + (l[0] === cur ? ' aria-current="page"' : '') + '>' + l[2] + '</a>';
      }).join('') + '</div>' +
      '<div class="app-right"><button class="app-menu-btn" type="button" aria-expanded="false" aria-controls="appLinks">menu</button>' +
      '<button class="theme-btn" id="appTheme" type="button" aria-label="Toggle light or dark theme"></button></div></div>';
    document.body.insertBefore(nav, document.body.firstChild);
    var mb = nav.querySelector('.app-menu-btn');
    mb.addEventListener('click', function(){ var o = nav.classList.toggle('open'); mb.setAttribute('aria-expanded', o ? 'true' : 'false'); });
    var tb = nav.querySelector('#appTheme');
    function lab(){ tb.textContent = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; }
    tb.addEventListener('click', function(){
      var n = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', n); try{ localStorage.setItem('wh-theme', n); }catch(e){} lab();
    });
    lab();
  }

  function toast(msg){
    var t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status');
    t.textContent = msg; document.body.appendChild(t);
    setTimeout(function(){ t.remove(); }, 3800);
  }

  window.EEShell = { esc: esc, toast: toast, links: LINKS };
  if (document.body) buildNav(); else document.addEventListener('DOMContentLoaded', buildNav);
})();
