/* WeBringLeads hero: "lead engine" WebGL scene.
   Visitors stream in from the left, the website (glowing hex core) pulls qualified ones in,
   turns them into leads and routes them to Enquiry / Call booked / Order nodes.
   Pointer swirls the traffic, click or tap drops a burst of new visitors. */
(function () {
  var hero = document.getElementById('home'), cv = document.getElementById('hgl');
  if (!hero || !cv) return;
  var gl = cv.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) { hero.classList.add('nogl'); return; }
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
  function prog(v, f) { var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); return p; }

  var BG = prog('attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}', [
    'precision mediump float;',
    'uniform vec2 R,M,C;uniform vec2 N[3];uniform float P[3];uniform float T,MA,CP,S;',
    'float sdHex(vec2 p,float r){const vec3 k=vec3(-.866025404,.5,.577350269);p=abs(p);p-=2.*min(dot(k.xy,p),0.)*k.xy;p-=vec2(clamp(p.x,-k.z*r,k.z*r),r);return length(p)*sign(p.y);}',
    'float seg(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h);}',
    'mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}',
    'void main(){',
    ' vec2 f=gl_FragCoord.xy;vec3 O=vec3(.957,.702,.102);vec3 col=vec3(0.);',
    ' float cell=46.*S;vec2 uv=f/cell;vec2 r=vec2(1.,1.7320508),h=r*.5;',
    ' vec2 a=mod(uv,r)-h,b=mod(uv-h,r)-h;vec2 g=dot(a,a)<dot(b,b)?a:b;',
    ' float e=.5-max(dot(abs(g),normalize(r)),abs(g.x));float line=1.-smoothstep(0.,1.4/cell,e);',
    ' float dm=length(f-M);float spot=MA*exp(-dm*dm/(2.*pow(180.*S,2.)));',
    ' float dc=length(f-C);float halo=exp(-dc*dc/(2.*pow(300.*S,2.)));',
    ' float vy=smoothstep(0.,.3,f.y/R.y)*smoothstep(1.,.75,f.y/R.y);',
    ' col+=line*(.02+.26*spot+.05*halo)*mix(vec3(1.),O,halo*.5)*vy;',
    ' vec2 id=uv-g;float flick=.5+.5*sin(T*2.2+dot(floor(id*3.),vec2(3.1,7.7)));',
    ' col+=vec3(1.)*spot*.035*flick*step(0.,e)*vy;',
    ' col+=O*(.55*exp(-dc/(60.*S))+.09*halo)*(.85+.15*sin(T*1.4)+CP*.7);',
    ' vec2 q=rot(T*.3)*(f-C);col+=O*(1.-smoothstep(0.,1.6*S,abs(sdHex(q,44.*S))-.8*S))*1.3;',
    ' col+=O*.22*(1.-smoothstep(0.,4.*S,sdHex(q,38.*S)));',
    ' vec2 q2=rot(-T*.18)*(f-C);col+=vec3(1.)*(1.-smoothstep(0.,1.6*S,abs(sdHex(q2,82.*S))-.5*S))*(.12+CP*.2);',
    ' vec2 q3=rot(T*.08)*(f-C);col+=vec3(1.)*(1.-smoothstep(0.,1.6*S,abs(sdHex(q3,128.*S))-.4*S))*.06;',
    ' for(int i=0;i<3;i++){',
    '  vec2 n=N[i];float p=P[i];float sg=seg(f,C,n);',
    '  float dash=.5+.5*sin(dot(f-C,normalize(n-C))/(6.*S)-T*6.);',
    '  col+=mix(vec3(.55),O,p)*(1.-smoothstep(0.,1.3*S,sg))*(.06+.14*dash+.5*p);',
    '  vec2 qn=f-n;col+=mix(vec3(.7),O,p)*(1.-smoothstep(0.,1.5*S,abs(sdHex(qn,15.*S))-.6*S))*(.75+p);',
    '  col+=mix(vec3(1.),O,p)*(.06+.6*p)*exp(-length(qn)/(18.*S));}',
    ' float bot=smoothstep(0.,.12,f.y/R.y);',
    ' gl_FragColor=vec4(vec3(.059,.09,.188)+col*bot,1.);}'
  ].join('\n'));

  var PT = prog([
    'attribute vec4 a;uniform vec2 R;uniform float S;varying float t,al;',
    'void main(){vec2 p=a.xy/R*2.-1.;p.y=-p.y;gl_Position=vec4(p,0.,1.);gl_PointSize=(2.6+a.z*2.6)*S;t=a.z;al=a.w;}'
  ].join('\n'), [
    'precision mediump float;varying float t,al;',
    'void main(){float d=length(gl_PointCoord-.5);float m=smoothstep(.5,0.,d);vec3 c=mix(vec3(.86,.85,.8),vec3(1.,.8,.3),t);gl_FragColor=vec4(c*m*al,m*al);}'
  ].join('\n'));

  var quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  var U = {}; ['R', 'M', 'C', 'T', 'MA', 'CP', 'S'].forEach(function (k) { U[k] = gl.getUniformLocation(BG, k); });
  var UN = [0, 1, 2].map(function (i) { return gl.getUniformLocation(BG, 'N[' + i + ']'); });
  var UP = [0, 1, 2].map(function (i) { return gl.getUniformLocation(BG, 'P[' + i + ']'); });
  var UR = gl.getUniformLocation(PT, 'R'), US = gl.getUniformLocation(PT, 'S');

  var N = innerWidth < 700 ? 800 : 1500;
  var X = new Float32Array(N), Y = new Float32Array(N), VX = new Float32Array(N), VY = new Float32Array(N),
    TT = new Float32Array(N), AL = new Float32Array(N), PH = new Uint8Array(N), Q = new Uint8Array(N), ND = new Uint8Array(N);
  var buf = new Float32Array(N * 4), pbuf = gl.createBuffer();
  var W = 1, H = 1, dpr = 1, cx = 0, cy = 0, nodes = [[0, 0], [0, 0], [0, 0]], pulse = [0, 0, 0], cp = 0;
  var mx = -1e4, my = -1e4, ma = 0, inside = false, counts = [0, 0, 0], dirty = false;
  var labels = {}; hero.querySelectorAll('[data-l]').forEach(function (el) { labels[el.getAttribute('data-l')] = el; });
  var nums = hero.querySelectorAll('[data-l] em');

  function spawn(i, init) {
    X[i] = init ? -20 + Math.random() * (cx + 20) : -20 - Math.random() * W * 0.25;
    Y[i] = H * (0.1 + Math.random() * 0.82); VX[i] = 45 + Math.random() * 55; VY[i] = 0;
    TT[i] = 0; PH[i] = 0; Q[i] = Math.random() < 0.42 ? 1 : 0; AL[i] = init ? 0.3 : 0;
  }
  function place(el, x, y) { if (el) el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; }
  function layout() {
    var r = hero.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    var mob = W < 900, off, sp;
    if (mob) { var hx = hero.querySelector('.hx'), hb = hx ? hx.getBoundingClientRect().bottom - r.top : H * 0.6; cx = W * 0.22; off = W * 0.3; sp = 44; cy = Math.min(H - 70, Math.max(H * 0.8, hb + 115)); } else { cx = W * 0.7; cy = H * 0.5; off = Math.min(210, W * 0.14); sp = 105; }
    nodes = [[cx + off, cy - sp], [cx + off * 1.18, cy], [cx + off, cy + sp]];
    place(labels.core, cx, cy + (mob ? 52 : 98));
    for (var i = 0; i < 3; i++) place(labels['n' + i], nodes[i][0] + 24, nodes[i][1]);
  }

  function step(dt) {
    var start = cx - W * 0.6;
    for (var i = 0; i < N; i++) {
      var x = X[i], y = Y[i], dx, dy, d, s;
      if (PH[i] === 0) {
        dx = cx - x; dy = cy - y; d = Math.sqrt(dx * dx + dy * dy) || 1;
        var f = Math.min(1, Math.max(0, (x - start) / (cx - start))); f = f * f * (3 - 2 * f);
        if (Q[i]) {
          VY[i] += (dy * 2.2 * f * f * f - VY[i]) * Math.min(1, dt * 2.5);
          VX[i] += (55 + 170 * f - VX[i]) * Math.min(1, dt * 2);
          if (d < 160) { s = 1 - d / 160; VX[i] += (dx / d * 520 - dy / d * 240) * s * dt; VY[i] += (dy / d * 520 + dx / d * 240) * s * dt; }
          if (d < 24) { PH[i] = 1; ND[i] = (Math.random() * 3) | 0; cp = 1; }
          else if (x > cx + 40) Q[i] = 0;
          AL[i] += (0.34 + 0.6 * f - AL[i]) * Math.min(1, dt * 3);
        } else {
          VY[i] += Math.sin(x * 0.012 + i) * 14 * dt;
          if (d < 190) { s = 1 - d / 190; VY[i] -= dy / d * 460 * s * dt; }
          AL[i] += (0.3 - AL[i]) * Math.min(1, dt * 3);
          if (x > cx + 60) AL[i] *= 1 - Math.min(1, dt * 1.5);
        }
        if (ma > 0.01) {
          var ex = x - mx, ey = y - my, md = Math.sqrt(ex * ex + ey * ey);
          if (md < 150 && md > 0.5) { s = 1 - md / 150; s *= s * ma; VX[i] += (ex / md * 900 - ey / md * 760) * s * dt; VY[i] += (ey / md * 900 + ex / md * 760) * s * dt; }
        }
        if (x > W + 30 || y < -40 || y > H + 40) spawn(i, false);
      } else {
        var n = nodes[ND[i]]; dx = n[0] - x; dy = n[1] - y; d = Math.sqrt(dx * dx + dy * dy) || 1;
        VX[i] += (dx / d * 280 - VX[i]) * Math.min(1, dt * 7); VY[i] += (dy / d * 280 - VY[i]) * Math.min(1, dt * 7);
        TT[i] = Math.min(1, TT[i] + dt * 3); AL[i] = 1;
        if (d < 12) { pulse[ND[i]] = 1; counts[ND[i]]++; dirty = true; spawn(i, false); continue; }
      }
      X[i] += VX[i] * dt; Y[i] += VY[i] * dt;
    }
    for (var k = 0; k < 3; k++) pulse[k] *= 1 - Math.min(1, dt * 3);
    cp *= 1 - Math.min(1, dt * 4);
    ma += ((inside ? 1 : 0) - ma) * Math.min(1, dt * 4);
  }

  function draw(t) {
    gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.BLEND);
    gl.useProgram(BG); gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    var la = gl.getAttribLocation(BG, 'a'); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.T, t); gl.uniform1f(U.S, dpr);
    gl.uniform2f(U.M, mx * dpr, (H - my) * dpr); gl.uniform1f(U.MA, ma);
    gl.uniform2f(U.C, cx * dpr, (H - cy) * dpr); gl.uniform1f(U.CP, cp);
    for (var k = 0; k < 3; k++) { gl.uniform2f(UN[k], nodes[k][0] * dpr, (H - nodes[k][1]) * dpr); gl.uniform1f(UP[k], pulse[k]); }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    for (var i = 0, j = 0; i < N; i++, j += 4) { buf[j] = X[i]; buf[j + 1] = Y[i]; buf[j + 2] = TT[i]; buf[j + 3] = AL[i]; }
    gl.useProgram(PT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    gl.bindBuffer(gl.ARRAY_BUFFER, pbuf); gl.bufferData(gl.ARRAY_BUFFER, buf, gl.DYNAMIC_DRAW);
    var pa = gl.getAttribLocation(PT, 'a'); gl.enableVertexAttribArray(pa); gl.vertexAttribPointer(pa, 4, gl.FLOAT, false, 0, 0);
    gl.uniform2f(UR, W, H); gl.uniform1f(US, dpr);
    gl.drawArrays(gl.POINTS, 0, N);
  }

  function pos(e) { var r = hero.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; }
  hero.addEventListener('pointermove', function (e) { pos(e); inside = e.pointerType === 'mouse' || e.pressure > 0; });
  hero.addEventListener('pointerleave', function () { inside = false; });
  hero.addEventListener('pointerdown', function (e) {
    if (e.target.closest('a,button')) return; pos(e); inside = true;
    for (var c = 0, tries = 0; c < 60 && tries < 600; tries++) {
      var i = (Math.random() * N) | 0; if (PH[i]) continue;
      var a = Math.random() * 6.283, r = Math.random() * 30;
      X[i] = mx + Math.cos(a) * r; Y[i] = my + Math.sin(a) * r; VX[i] = Math.cos(a) * 140 + 60; VY[i] = Math.sin(a) * 140;
      Q[i] = 1; AL[i] = 0.9; c++;
    }
    if (e.pointerType !== 'mouse') setTimeout(function () { inside = false; }, 600);
  });

  var running = false, last = 0, t0 = performance.now(), visible = true;
  function frame(now) {
    if (!running) return;
    var dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    step(dt); draw((now - t0) / 1000);
    if (dirty) { dirty = false; for (var k = 0; k < nums.length; k++) nums[k].textContent = counts[k]; }
    requestAnimationFrame(frame);
  }
  function setRun(v) { if (v === running) return; running = v; if (v) { last = performance.now(); requestAnimationFrame(frame); } }
  layout();
  for (var i0 = 0; i0 < N; i0++) spawn(i0, true);
  for (var wu = 0; wu < 360; wu++) step(1 / 60); /* warm up: stream is already flowing on first paint */
  counts[0] = counts[1] = counts[2] = 0; pulse = [0, 0, 0];
  if (window.ResizeObserver) new ResizeObserver(layout).observe(hero); else addEventListener('resize', layout);
  if (RM) { draw(0); hero.classList.add('gl-on'); return; }
  new IntersectionObserver(function (es) { visible = es[0].isIntersecting; setRun(visible && !document.hidden); }).observe(hero);
  document.addEventListener('visibilitychange', function () { setRun(visible && !document.hidden); });
  draw(0); hero.classList.add('gl-on');
  window.__heroGL = { step: step, draw: draw, counts: counts };
})();
