// Load with defer in the portfolio head.
(() => {
  'use strict';
  const clock = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: 'numeric', day: 'numeric',
    hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23'
  });
  let active = '', timer, cleanup;
  function update() {
    clearTimeout(timer);
    const now = new Date();
    const {year,month,day,hour,minute,second} = Object.fromEntries(
      clock.formatToParts(now).map(p => [p.type, Number(p.value)]));
    const season = month === 12 && day >= 10 ? 'Christmas' :
                   month === 1 && day <= 10 ? 'New Year ' + year : '';
    if (active !== season) {
      cleanup?.();
      active = season;
      cleanup = season ? decorate(season) : null;
    }
    const untilMidnight = 86400 - hour*3600 - minute*60 - second;
    timer = setTimeout(update, untilMidnight*1000 - now.getMilliseconds() + 30);
  }

  function decorate(season) {
    const christmas = season === 'Christmas';
    const host = document.createElement('div');
    host.id = 'sr-holidays';
    host.style.pointerEvents = 'none';
    const shadow = host.attachShadow({mode:'open'});
    const greeting = christmas ? 'Merry Christmas' : 'Happy ' + season;
    shadow.innerHTML = `
      <style>
        :host {display:block;pointer-events:none}
        canvas {position:fixed;inset:0;width:100%;height:100%;z-index:990;pointer-events:none}
        .wish {display:flex;align-items:center;justify-content:center;gap:10px;
          font:600 clamp(14px,3.9vw,18px)/1.4 'Outfit',sans-serif;
          letter-spacing:.035em;color:#ffe2a2;margin:0 auto 10px;text-align:center}
        svg {width:29px;height:26px;flex:none}
        svg:last-child {transform:scaleX(-1)}
      </style>
      <canvas aria-hidden="true"></canvas>
      <div class="wish"></div>`;
    const motif = `<svg aria-hidden="true" viewBox="0 0 32 28">${christmas ?
      '<path fill="#49c49a" d="M25 21Q10 22 3 9Q15 8 25 21M24 19Q15 12 19 1Q27 8 24 19"/><g fill="#ff6369"><circle cx="23" cy="19" r="3.5"/><circle cx="29" cy="16" r="3"/><circle cx="28" cy="23" r="3"/></g>' :
      '<path fill="#ffda86" d="M19 1Q20 12 30 14Q20 15 19 27Q17 15 8 14Q17 12 19 1M6 1L7 5L11 6L7 7L6 11L5 7L1 6L5 5Z"/>'}</svg>`;
    shadow.querySelector('.wish').innerHTML = motif + greeting + motif;
    const title = document.querySelector('.profile-content h1');
    if (title) title.before(host);
    else document.body.prepend(host);

    const canvas = shadow.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return () => host.remove();
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const random = Math.random;
    let w,h,particles,frame,last,time=0;
    function reset() {
      cancelAnimationFrame(frame);
      w = innerWidth;
      h = innerHeight;
      const scale = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(w*scale);
      canvas.height = Math.round(h*scale);
      ctx.setTransform(scale,0,0,scale,0,0);
      particles = Array.from({length: Math.min(105, Math.ceil(w*h/11500))}, () => ({
        x:random()*w, y:random()*(h+20), r:.65+random()*1.45,
        speed:13+random()*26, phase:random()*6.28, alpha:.24+random()*.56
      }));
      last = performance.now();
      draw(last);
    }
    function draw(now) {
      const dt = Math.min(.05,(now-last)/1000);
      last = now;
      time += dt;
      ctx.clearRect(0,0,w,h);
      if (christmas) {
        const span = w / Math.max(2,Math.round(w/185));
        ctx.strokeStyle = '#326156';
        ctx.beginPath();
        ctx.moveTo(0,0);
        for(let i=0;i<w-.1;i+=span) ctx.quadraticCurveTo(i+span/2,20,i+span,0);
        ctx.stroke();
        for(let i=0;i<w-.1;i+=span) {
          for(let j=0;j<5;j++) {
            const u=(j+.5)/5;
            ctx.fillStyle=ctx.shadowColor=['#ffd68f','#ff7775','#81efca','#ffdf96','#8cdffe'][j];
            ctx.shadowBlur=8;
            ctx.beginPath();
            ctx.ellipse(i+span*u,40*u*(1-u)+3,2.2,3.5,0,0,Math.PI*2);
            ctx.fill();
          }
        }
        ctx.shadowBlur=0;
      }
      for(const p of particles) {
        p.y=(p.y+dt*p.speed*(christmas?1:.35))%(h+20);
        const x=p.x+12*Math.sin(time*.65+p.phase), y=p.y-10;
        ctx.globalAlpha=p.alpha;
        ctx.fillStyle='#effaff';
        ctx.beginPath();
        if(christmas) ctx.arc(x,y,p.r,0,Math.PI*2);
        else {
          ctx.fillStyle=p.phase<4?'#ffd587':'#96f6ff';
          const r=p.r*(1.3+.8*Math.sin(time*1.6+p.phase));
          for(let i=0;i<8;i++){
            const a=i*Math.PI/4, length=i%2?r*.29:r;
            ctx.lineTo(x+length*Math.cos(a),y+length*Math.sin(a));
          }
        }
        ctx.fill();
      }
      ctx.globalAlpha=1;
      if(!reduced.matches && !document.hidden) frame=requestAnimationFrame(draw);
    }
    reset();
    window.addEventListener('resize',reset);
    reduced.addEventListener('change',reset);
    document.addEventListener('visibilitychange',reset);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize',reset);
      reduced.removeEventListener('change',reset);
      document.removeEventListener('visibilitychange',reset);
      host.remove();
    };
  }
  window.addEventListener('pageshow',update);
  document.addEventListener('visibilitychange',update);
  update();
})();
