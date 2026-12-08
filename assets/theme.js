(function(){
  var root=document.documentElement, btn=document.getElementById('themeBtn'), saved=null;
  try{saved=localStorage.getItem('wh-theme');}catch(e){}
  if(saved==='dark'||saved==='light')root.setAttribute('data-theme',saved);
  if(!btn)return;
  function isDark(){return root.getAttribute('data-theme')==='dark'||(!root.hasAttribute('data-theme')&&window.matchMedia('(prefers-color-scheme: dark)').matches);}
  function label(){btn.textContent=isDark()?'light':'dark';}
  label();
  btn.addEventListener('click',function(){var n=isDark()?'light':'dark';root.setAttribute('data-theme',n);try{localStorage.setItem('wh-theme',n);}catch(e){}label();});
})();
