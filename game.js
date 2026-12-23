(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const $ = id => document.getElementById(id);
  const scoreEl = $('score'), bestEl = $('best'), airtimeEl = $('airtime');
  const startScreen = $('startScreen'), overScreen = $('gameOverScreen');
  const countdown = $('countdown');
  let W=0,H=0,dpr=1,raf=0,last=0,mode='menu',score=0,best=Number(localStorage.getItem('moto-best')||0);
  let bike,worldX=0,speed=0,air=0,airFrames=0,particles=[],terrain=[],soundOn=false,audioCtx=null;
  const input={left:false,right:false};
  bestEl.textContent=String(best).padStart(4,'0');

  function resize(){
    const r=canvas.getBoundingClientRect(); dpr=Math.min(devicePixelRatio||1,2);
    W=Math.max(1,r.width); H=Math.max(1,r.height);
    canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    if(!terrain.length)makeTerrain();
    draw();
  }
  function groundY(x){
    const base=H*.75;
    return base+Math.sin(x*.006)*H*.045+Math.sin(x*.014+1.4)*H*.018+Math.sin(x*.0022)*H*.035;
  }
  function makeTerrain(){
    terrain=[];for(let x=0;x<W+100;x+=8)terrain.push({x,y:groundY(x)});
  }
  function bikeReset(){bike={x:W*.28,y:groundY(worldX+W*.28)-23,angle:-.05,rot:0,vy:0,grounded:true,wheel:0};}
  function start(){
    cancelAnimationFrame(raf);score=0;worldX=0;speed=3.1;air=0;airFrames=0;particles=[];bikeReset();
    scoreEl.textContent='0000';startScreen.classList.add('hidden');overScreen.classList.add('hidden');
    mode='count';let n=3;countdown.classList.remove('hidden');countdown.textContent=n;
    const timer=setInterval(()=>{n--;if(n<=0){clearInterval(timer);countdown.classList.add('hidden');mode='play';last=performance.now();raf=requestAnimationFrame(loop);}else countdown.textContent=n;},500);
  }
  function end(){
    if(mode!=='play')return;mode='over';cancelAnimationFrame(raf);
    const final=Math.floor(score);if(final>best){best=final;localStorage.setItem('moto-best',String(best));}
    $('finalScore').textContent=String(final).padStart(4,'0');$('finalBest').textContent=String(best).padStart(4,'0');bestEl.textContent=String(best).padStart(4,'0');
    overScreen.classList.remove('hidden');playTone(110,.18);
  }
  function loop(now){
    if(mode!=='play')return;const dt=Math.min((now-last)/16.67,2);last=now;
    update(dt);draw();raf=requestAnimationFrame(loop);
  }
  function update(dt){
    speed=Math.min(6.6,speed+.0015*dt);worldX+=speed*dt;score+=speed*.13*dt;
    const gy=groundY(worldX+bike.x);
    if(input.left)bike.rot-=.055*dt;if(input.right)bike.rot+=.055*dt;
    bike.rot*=Math.pow(.985,dt);
    if(bike.grounded){bike.y=gy-22;bike.vy=0;bike.angle+=(Math.atan2(groundY(worldX+bike.x+12)-groundY(worldX+bike.x-12),24)-bike.angle)*.16*dt;
      if(Math.abs(bike.rot)>.12){bike.grounded=false;bike.vy=-4.4-Math.min(2,Math.abs(bike.rot)*2);bike.angle+=bike.rot*.12;bike.rot=0;air=0;airFrames=0;playTone(240,.05);}
    }else{
      bike.vy+=.19*dt;bike.y+=bike.vy*dt;bike.angle+=bike.rot*.055*dt;air+=dt/60;airFrames+=dt;
      if(bike.y>=gy-22&&bike.vy>0){
        bike.y=gy-22;bike.vy=0;bike.grounded=true;
        const aligned=Math.abs(normalize(bike.angle-Math.atan2(groundY(worldX+bike.x+12)-groundY(worldX+bike.x-12),24)));
        if(aligned>1.05){end();return;}
        score+=Math.min(100,Math.floor(air*35));playTone(360,.06);
        for(let i=0;i<8;i++)particles.push({x:bike.x,y:gy,vx:(Math.random()-.5)*3,vy:-Math.random()*2,life:1});
      }
    }
    const a=normalize(bike.angle);if(!bike.grounded&&Math.abs(a)>Math.PI*.93&&bike.y>H*.25){end();return;}
    particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=.025*dt;});particles=particles.filter(p=>p.life>0);
    scoreEl.textContent=String(Math.floor(score)).padStart(4,'0');airtimeEl.innerHTML='AIRTIME <b>'+air.toFixed(1)+'</b>';
  }
  function normalize(a){while(a>Math.PI)a-=Math.PI*2;while(a< -Math.PI)a+=Math.PI*2;return a;}
  function line(x1,y1,x2,y2,color,width){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
  function draw(){
    if(!W||!H)return;ctx.clearRect(0,0,W,H);
    const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#1c2028');bg.addColorStop(1,'#111318');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
    // distant track lights
    for(let i=0;i<7;i++){const x=((i*137-worldX*.18)%(W+80)+W+80)%(W+80)-20;ctx.fillStyle='#ffffff08';ctx.fillRect(x,H*.15,1,H*.4);}
    // horizon glow
    const glow=ctx.createRadialGradient(W*.72,H*.55,5,W*.72,H*.55,W*.55);glow.addColorStop(0,'#d8ff3e0d');glow.addColorStop(1,'#d8ff3e00');ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
    // terrain
    ctx.beginPath();ctx.moveTo(0,H);for(let x=0;x<=W+8;x+=8)ctx.lineTo(x,groundY(worldX+x));ctx.lineTo(W,H);ctx.closePath();ctx.fillStyle='#24282e';ctx.fill();
    ctx.beginPath();for(let x=0;x<=W+8;x+=8){const y=groundY(worldX+x);x===0?ctx.moveTo(x,y):ctx.lineTo(x,y);}ctx.strokeStyle='#d8ff3e';ctx.lineWidth=2;ctx.stroke();
    // subtle ground dashes
    for(let i=0;i<15;i++){const x=((i*59-worldX*1.7)%(W+40)+W+40)%(W+40);const y=groundY(worldX+x)+17;line(x,y,x+12,y,'#ffffff0d',2);}
    particles.forEach(p=>{ctx.globalAlpha=p.life;ctx.fillStyle='#d8ff3e';ctx.fillRect(p.x,p.y,3,3);});ctx.globalAlpha=1;
    if(bike)drawBike();
    // decorative corner markers
    ctx.fillStyle='#ffffff14';ctx.fillRect(18,H-18,24,2);ctx.fillRect(18,H-18,2,12);
  }
  function drawBike(){
    const x=bike.x,y=bike.y;ctx.save();ctx.translate(x,y);ctx.rotate(bike.angle);
    const wheelR=10;
    // wheels
    for(const wx of [-19,20]){ctx.beginPath();ctx.arc(wx,8,wheelR,0,Math.PI*2);ctx.fillStyle='#111318';ctx.fill();ctx.strokeStyle='#e7e9e4';ctx.lineWidth=2.5;ctx.stroke();ctx.beginPath();ctx.arc(wx,8,2,0,Math.PI*2);ctx.fillStyle='#d8ff3e';ctx.fill();}
    // frame
    line(-19,8,-5,-5,'#d8ff3e',3);line(-5,-5,20,8,'#d8ff3e',3);line(-19,8,9,8,'#d8ff3e',3);
    line(-5,-5,5,-12,'#e7e9e4',3);line(5,-12,16,-11,'#e7e9e4',3);line(16,-11,20,8,'#d8ff3e',2);
    // seat + handlebar
    line(-10,-9,3,-9,'#e7e9e4',3);line(14,-12,20,-16,'#e7e9e4',2.5);
    // rider
    ctx.fillStyle='#d8ff3e';ctx.beginPath();ctx.arc(-1,-19,5,0,Math.PI*2);ctx.fill();
    line(-1,-14,7,-7,'#f4f4f1',4);line(1,-12,-8,-4,'#f4f4f1',3);
    ctx.restore();
  }
  function playTone(freq,duration){if(!soundOn)return;try{audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.frequency.value=freq;o.type='sine';g.gain.setValueAtTime(.035,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+duration);}catch(e){}}
  function bindHold(id,key){const el=$(id);const down=e=>{e.preventDefault();input[key]=true;};const up=e=>{e.preventDefault();input[key]=false;};el.addEventListener('pointerdown',down);['pointerup','pointercancel','pointerleave'].forEach(ev=>el.addEventListener(ev,up));}
  bindHold('leftControl','left');bindHold('rightControl','right');
  $('startButton').addEventListener('click',start);$('retryButton').addEventListener('click',start);
  $('homeButton').addEventListener('click',()=>{mode='menu';overScreen.classList.add('hidden');startScreen.classList.remove('hidden');bikeReset();draw();});
  $('soundButton').addEventListener('click',()=>{soundOn=!soundOn;$('soundButton').textContent=soundOn?'♫':'♪';$('soundButton').style.color=soundOn?'var(--accent)':'var(--text)';if(soundOn)playTone(440,.08);});
  window.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key.toLowerCase()==='a')input.left=true;if(e.key==='ArrowRight'||e.key.toLowerCase()==='d')input.right=true;if((e.key===' '||e.key==='Enter')&&mode==='menu')start();});
  window.addEventListener('keyup',e=>{if(e.key==='ArrowLeft'||e.key.toLowerCase()==='a')input.left=false;if(e.key==='ArrowRight'||e.key.toLowerCase()==='d')input.right=false;});
  window.addEventListener('blur',()=>{input.left=false;input.right=false;});
  new ResizeObserver(resize).observe(canvas);
  resize();bikeReset();draw();
})();