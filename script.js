(() => {
  const letterScreen = document.getElementById('letter-screen');
  const bouquetScreen = document.getElementById('bouquet-screen');
  const button = document.getElementById('open-button');
  const canvas = document.getElementById('bouquet');
  const ctx = canvas.getContext('2d');

  let w = 0, h = 0, startedAt = 0, raf = 0;
  const TAU = Math.PI * 2;
  const flowers = [];

  // Procedurally arranged flowers: lilies at the top, roses in the middle,
  // leaves and a tied wrapping at the base. The whole bouquet rotates.
  function buildFlowers() {
    flowers.length = 0;
    const lilies = [
      [-.48,-.43,.10],[-.18,-.58,.08],[.18,-.58,.08],[.48,-.42,.10],
      [-.02,-.30,.10],[-.34,-.25,.075],[.34,-.24,.075]
    ];
    lilies.forEach((p,i) => flowers.push({type:'lily',x:p[0],y:p[1],z:(i%3)*.08,size:p[2],phase:i*.8}));
    const roses = [
      [-.43,-.08,.09],[-.22,-.02,.105],[0,-.10,.11],[.23,-.02,.105],[.43,-.08,.09],
      [-.31,.15,.09],[-.10,.16,.09],[.13,.16,.09],[.34,.15,.09]
    ];
    roses.forEach((p,i) => flowers.push({type:'rose',x:p[0],y:p[1],z:(i%4)*.07,size:p[2],phase:i*1.7}));
    for (let i=0;i<18;i++) {
      const side = i%2 ? 1 : -1;
      flowers.push({type:'leaf',x:side*(.16+(i%5)*.075),y:.12+(i%6)*.075,z:i*.012,size:.12+(i%3)*.018,phase:i*.4});
    }
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = canvas.getBoundingClientRect();
    w = Math.max(1, r.width); h = Math.max(1, r.height);
    canvas.width = Math.round(w*dpr); canvas.height = Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  window.addEventListener('resize', resize);

  function project(x,y,z,angle,scale) {
    const X = x*Math.cos(angle)-z*Math.sin(angle);
    const Z = x*Math.sin(angle)+z*Math.cos(angle);
    const perspective = 1/(1+Z*.20);
    return {x:w*.5 + X*scale*perspective, y:h*.52 + y*scale*perspective, s:scale*perspective, z:Z};
  }

  function petal(x,y,angle,rx,ry,color,edge) {
    ctx.save(); ctx.translate(x,y); ctx.rotate(angle);
    const g = ctx.createLinearGradient(-rx,0,rx,0);
    g.addColorStop(0,edge); g.addColorStop(.48,color); g.addColorStop(1,edge);
    ctx.fillStyle=g; ctx.strokeStyle='rgba(120,35,75,.28)'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(0,0);
    ctx.bezierCurveTo(-rx*.95,-ry*.38,-rx*.72,-ry,0,-ry);
    ctx.bezierCurveTo(rx*.72,-ry,rx*.95,-ry*.38,0,0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawLily(f,p,scale,turn) {
    const x=p.x,y=p.y,s=f.size*scale;
    const colors=['#fff4f8','#f6b1d0','#f7dce8','#f8c0d8','#fff0f5','#f4a6c9'];
    for(let i=0;i<6;i++) {
      const a=i*TAU/6 + f.phase*.12 + turn*.10;
      petal(x,y,a,s*.62,s*1.35,colors[i],i%2?'#d95b98':'#e8a0bd');
    }
    ctx.fillStyle='#b51d61';
    ctx.beginPath();ctx.arc(x,y,s*.18,0,TAU);ctx.fill();
    for(let i=0;i<5;i++){
      const a=i*TAU/5+turn*.08;
      ctx.strokeStyle='#e6d7a2';ctx.lineWidth=Math.max(1,s*.045);
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a)*s*.7,y+Math.sin(a)*s*.7);ctx.stroke();
      ctx.fillStyle='#a84b28';ctx.beginPath();ctx.arc(x+Math.cos(a)*s*.72,y+Math.sin(a)*s*.72,s*.075,0,TAU);ctx.fill();
    }
    // Fine pink speckles in the lily throat.
    ctx.fillStyle='rgba(130,15,65,.55)';
    for(let i=0;i<9;i++){const a=i*2.4;ctx.beginPath();ctx.arc(x+Math.cos(a)*s*.24,y+Math.sin(a)*s*.24,s*.025,0,TAU);ctx.fill();}
  }

  function drawRose(f,p,scale) {
    const x=p.x,y=p.y,s=f.size*scale;
    const shades=['#f5a0a8','#e87991','#f8c4ad','#d95778'];
    for(let ring=3;ring>=0;ring--){
      const n=ring===3?7:ring===2?6:ring===1?5:4;
      const rad=s*(.58-ring*.105);
      for(let i=0;i<n;i++){
        const a=i*TAU/n+f.phase+ring*.42;
        petal(x+Math.cos(a)*rad*.38,y+Math.sin(a)*rad*.30,a,rad*.55,rad*.78,shades[(i+ring)%shades.length],'#a93d5b');
      }
    }
    ctx.fillStyle='#a92d52';ctx.beginPath();ctx.arc(x,y,s*.13,0,TAU);ctx.fill();
  }

  function drawLeaf(f,p,scale,angle) {
    const x=p.x,y=p.y,s=f.size*scale;
    ctx.save();ctx.translate(x,y);ctx.rotate((f.x>0?-.7:.7)+Math.sin(angle+f.phase)*.08);
    const g=ctx.createLinearGradient(-s,0,s,0);g.addColorStop(0,'#173d2c');g.addColorStop(.5,'#70a65b');g.addColorStop(1,'#234b30');
    ctx.fillStyle=g;ctx.strokeStyle='#173a28';ctx.lineWidth=1.2;
    ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(s*.4,-s*.95,s,-s*1.25);ctx.quadraticCurveTo(s*.8,-s*.15,0,0);ctx.fill();ctx.stroke();
    ctx.strokeStyle='rgba(220,235,180,.45)';ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(s*.45,-s*.5,s,-s*1.25);ctx.stroke();
    ctx.restore();
  }

  function drawRibbon(scale,angle) {
    const sway=Math.sin(angle)*scale*.018;
    ctx.save();
    ctx.lineCap='round';
    ctx.strokeStyle='#e8c6bb';ctx.lineWidth=scale*.055;
    ctx.beginPath();ctx.moveTo(w*.5-scale*.12,h*.72);ctx.bezierCurveTo(w*.5-scale*.48,h*.78,w*.5-scale*.44,h*.91,w*.5-scale*.18,h*.88);ctx.stroke();
    ctx.beginPath();ctx.moveTo(w*.5+scale*.12,h*.72);ctx.bezierCurveTo(w*.5+scale*.48,h*.78,w*.5+scale*.44,h*.91,w*.5+scale*.18,h*.88);ctx.stroke();
    ctx.fillStyle='#f4d8d0';ctx.strokeStyle='#b9858c';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(w*.5,h*.69);ctx.quadraticCurveTo(w*.5-scale*.2+sway,h*.62,w*.5-scale*.32,h*.72);ctx.quadraticCurveTo(w*.5-scale*.2,h*.81,w*.5,h*.75);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.moveTo(w*.5,h*.69);ctx.quadraticCurveTo(w*.5+scale*.2+sway,h*.62,w*.5+scale*.32,h*.72);ctx.quadraticCurveTo(w*.5+scale*.2,h*.81,w*.5,h*.75);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.ellipse(w*.5,h*.72,scale*.09,scale*.065,0,0,TAU);ctx.fill();ctx.stroke();
    ctx.restore();
  }

  function drawButterfly(t,scale) {
    const x=w*.5+Math.sin(t*.8)*scale*.43, y=h*.30+Math.cos(t*1.2)*scale*.09;
    const flap=Math.abs(Math.sin(t*13))*.8+.15;
    ctx.save();ctx.translate(x,y);ctx.fillStyle='#35a9ed';ctx.strokeStyle='#142b66';ctx.lineWidth=2;
    ctx.beginPath();ctx.ellipse(-scale*.055,0,scale*.07,scale*.13, -.4,0,TAU);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.ellipse(scale*.055,0,scale*.07,scale*.13,.4,0,TAU);ctx.fill();ctx.stroke();
    ctx.fillStyle='#83dcff';
    ctx.beginPath();ctx.ellipse(-scale*.08,-scale*.02,scale*.045,scale*.08,-.4,0,TAU);ctx.fill();
    ctx.beginPath();ctx.ellipse(scale*.08,-scale*.02,scale*.045,scale*.08,.4,0,TAU);ctx.fill();
    ctx.strokeStyle='#202b55';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-scale*.09);ctx.lineTo(0,scale*.1);ctx.stroke();
    ctx.restore();
  }

  function draw(t) {
    ctx.clearRect(0,0,w,h);
    const intro=Math.min(1,t/2.4);
    const scale=Math.min(w*.92,h*.90)*.72;
    const angle=t*.48;
    // soft halo
    const halo=ctx.createRadialGradient(w*.5,h*.47,scale*.05,w*.5,h*.47,scale*.78);
    halo.addColorStop(0,'rgba(255,190,218,.15)');halo.addColorStop(1,'rgba(255,190,218,0)');
    ctx.fillStyle=halo;ctx.fillRect(0,0,w,h);

    ctx.save();
    ctx.translate(w*.5,h*.5);ctx.scale(intro,intro);ctx.translate(-w*.5,-h*.5);
    // stems and paper cone
    ctx.strokeStyle='#416c43';ctx.lineWidth=Math.max(2,scale*.012);
    for(let i=0;i<12;i++){
      const x=w*.5+(i-5.5)*scale*.018;
      ctx.beginPath();ctx.moveTo(x,h*.45);ctx.quadraticCurveTo(x+(i-5)*scale*.025,h*.60,w*.5+(i-5)*scale*.012,h*.78);ctx.stroke();
    }
    ctx.fillStyle='#d9a5a5';ctx.strokeStyle='#f1d0c9';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(w*.5-scale*.39,h*.43);ctx.quadraticCurveTo(w*.5,h*.60,w*.5+scale*.39,h*.43);ctx.lineTo(w*.5+scale*.16,h*.83);ctx.quadraticCurveTo(w*.5,h*.88,w*.5-scale*.16,h*.83);ctx.closePath();ctx.fill();ctx.stroke();

    // Sort by depth to give the bouquet a rotating, layered look.
    const projected=flowers.map(f=>{
      const x=f.x*Math.cos(angle)-f.z*Math.sin(angle);
      const z=f.x*Math.sin(angle)+f.z*Math.cos(angle);
      return {f,p:{x:w*.5+x*scale*.72,y:h*.50+f.y*scale*.78-z*scale*.05},z};
    }).sort((a,b)=>a.z-b.z);
    projected.filter(o=>o.f.type==='leaf').forEach(o=>drawLeaf(o.f,o.p,scale,angle));
    projected.filter(o=>o.f.type!=='leaf').forEach(o=>{
      if(o.f.type==='lily')drawLily(o.f,o.p,scale,angle);else drawRose(o.f,o.p,scale);
    });
    drawRibbon(scale,angle);
    drawButterfly(t,scale);
    ctx.restore();

    // tiny floating sparkles
    for(let i=0;i<24;i++){
      const a=i*2.399+t*.25, r=scale*(.47+(i%4)*.055);
      const x=w*.5+Math.cos(a)*r, y=h*.48+Math.sin(a)*r*.55;
      ctx.fillStyle=`rgba(255,220,238,${.22+.25*(.5+.5*Math.sin(t*2+i))})`;
      ctx.beginPath();ctx.arc(x,y,1.2+(i%3)*.6,0,TAU);ctx.fill();
    }
    raf=requestAnimationFrame(drawFrame);
  }
  function drawFrame(now) { draw((now-startedAt)/1000); }

  button.addEventListener('click',()=>{
    button.disabled=true;
    const msg=document.createElement('p');
    msg.className='transition-message';
    msg.textContent='En güzel çiçekler bile senin gülüşün kadar güzel değil. ❤️';
    document.querySelector('.letter-wrap').appendChild(msg);
    setTimeout(()=>{
      letterScreen.classList.add('fade-out');
      setTimeout(()=>{
        letterScreen.classList.add('hidden');
        bouquetScreen.classList.remove('hidden');
        resize(); startedAt=performance.now(); cancelAnimationFrame(raf); raf=requestAnimationFrame(drawFrame);
      },850);
    },1500);
  });
  buildFlowers();
})();
