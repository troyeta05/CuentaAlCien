// Aplica el modo claro u oscuro antes de pintar la página para evitar parpadeos.
{try{const t=localStorage.getItem('cuentaalcien.tema'),h=document.documentElement.dataset.theme;const d=t?t==='dark':h?h==='dark':matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dk',d)}catch(e){}}
