// Minimal, Nakula-inspired home page. Content comes from the admin-editable settings/offers/faqs.
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';
const split = (s) => String(s || '').split('|').map((x) => x.trim());
const BOOK = '/book.html';

export const homeCss = `<style>
:root{--mut:color-mix(in srgb,var(--txt) 58%,var(--bg));--sub:color-mix(in srgb,var(--txt) 34%,var(--bg))}
*{box-sizing:border-box;margin:0;padding:0}html{scroll-behavior:smooth}
body{font-family:var(--fb),system-ui,sans-serif;color:var(--txt);background:var(--bg);-webkit-font-smoothing:antialiased;line-height:1.55;overflow-x:hidden}
a{color:inherit;text-decoration:none}button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
:focus-visible{outline:2px solid var(--acc);outline-offset:3px}
h1,h2,h3{font-family:var(--fh),var(--fb),sans-serif;font-weight:600;letter-spacing:-.035em;line-height:1}
.sh{width:min(100% - 2.5rem,82rem);margin-inline:auto}
.lb{font-size:.8125rem;font-weight:500;letter-spacing:.06em;text-transform:uppercase;color:var(--mut)}
.pill{display:inline-flex;align-items:center;gap:.7rem;border:1px solid var(--acc);color:var(--acc);border-radius:999px;padding:.9rem 1.6rem;font-size:.9375rem;font-weight:600;transition:background .3s,color .3s,border-color .3s,transform .3s}
.pill svg{width:1rem;height:1rem;transition:transform .3s}.pill:hover{transform:translateY(-1px)}.pill:hover svg{transform:translate(2px,-2px)}
.pill.jl{position:relative;isolation:isolate;overflow:hidden;transition:border-color .3s,box-shadow .35s,filter .35s}
.pill.fill,.oc:hover .pill.jl{position:relative;isolation:isolate;overflow:hidden;border:0;color:#fff;padding:1rem 1.75rem;text-shadow:0 1px 1px rgba(110,28,0,.55);background:radial-gradient(130% 110% at var(--mx,50%) var(--my,0%),#ffc296 0,#ff8236 30%,#f2560e 62%,#c23a04 100%);box-shadow:inset 0 2px 1px rgba(255,238,222,.9),inset 0 -6px 12px rgba(140,32,0,.7),inset 0 0 0 1px rgba(255,255,255,.16),inset 0 10px 18px -8px rgba(255,214,180,.55),0 12px 26px -10px rgba(255,92,20,.85),0 3px 5px rgba(70,16,0,.55);transition:box-shadow .35s,filter .35s;will-change:transform}
.pill.fill:before,.oc:hover .pill.jl:before{content:"";position:absolute;z-index:-1;left:14%;right:14%;top:2px;height:42%;border-radius:999px 999px 60% 60%/999px 999px 100% 100%;background:linear-gradient(rgba(255,255,255,.62),rgba(255,255,255,0));filter:blur(1px);opacity:.8;transform:translateX(calc((var(--mx,50%) - 50%) * .18));transition:opacity .3s}
.pill.fill:after,.oc:hover .pill.jl:after{content:"";position:absolute;z-index:-1;left:20%;right:20%;bottom:2px;height:34%;border-radius:999px;background:radial-gradient(closest-side,rgba(255,206,160,.6),transparent);filter:blur(3px)}
.oc:hover .pill.jl{animation:jelly .75s cubic-bezier(.3,.7,.4,1)}.oc .pill.jl:hover{animation:jelly2 .75s cubic-bezier(.3,.7,.4,1)}
.pill.fill:hover,.oc .pill.jl:hover{animation:jelly .75s cubic-bezier(.3,.7,.4,1);filter:saturate(1.1) brightness(1.06);box-shadow:inset 0 2px 1px rgba(255,238,222,.95),inset 0 -6px 12px rgba(140,32,0,.7),inset 0 0 0 1px rgba(255,255,255,.2),inset 0 10px 18px -8px rgba(255,214,180,.6),0 16px 34px -10px rgba(255,92,20,1),0 3px 5px rgba(70,16,0,.55)}
.pill.fill:hover:before,.oc .pill.jl:hover:before{opacity:.95}.oc:hover .pill.jl{border:1px solid transparent;padding:.9rem 1.6rem;color:#fff}.oc .pill.jl:hover{animation:jelly2 .75s cubic-bezier(.3,.7,.4,1)}.pill.fill:active,.oc .pill.jl:active{animation:none;transform:scale(1.04,.9);transition:transform .08s}
@keyframes jelly2{0%{transform:scale(1,1)}28%{transform:scale(1.1,.86)}44%{transform:scale(.93,1.08)}60%{transform:scale(1.04,.96)}76%{transform:scale(.99,1.02)}100%{transform:scale(1,1)}}
@keyframes jelly{0%{transform:scale(1,1)}28%{transform:scale(1.1,.86)}44%{transform:scale(.93,1.08)}60%{transform:scale(1.04,.96)}76%{transform:scale(.99,1.02)}100%{transform:scale(1,1)}}
.pill.ghost{border-color:rgba(var(--txt-rgb,247,237,229),.22);color:var(--txt);background:rgba(255,255,255,.02)}.pill.ghost:hover{border-color:var(--txt)}
.pill.white{background:#fff;border-color:#fff;color:#111}.pill.white:hover{background:#ffe9dc}
.pill.sm{padding:.6rem 1.25rem;font-size:.875rem}
.rv{opacity:0;transform:translateY(22px);transition:opacity .8s cubic-bezier(.2,.7,.2,1),transform .8s cubic-bezier(.2,.7,.2,1);transition-delay:var(--d,0ms)}.rv.in{opacity:1;transform:none}
html:not(.js) .rv{opacity:1;transform:none}
/* header */
header{position:fixed;inset:0 0 auto;z-index:30;padding:1.1rem 0;background:linear-gradient(var(--bg),transparent);backdrop-filter:blur(2px)}
/*HN*/.hn{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:1rem}
.wmk{display:block;height:1.4rem;aspect-ratio:2029/352;background:var(--txt);-webkit-mask:url(/logo.svg) center/contain no-repeat;mask:url(/logo.svg) center/contain no-repeat}
.hr{display:flex;justify-content:flex-end}.cn{display:flex;gap:2rem;font-size:.9375rem;color:var(--mut)}.cn a{transition:color .2s}.cn a:hover{color:var(--txt)}
/* hero */
.hero{position:relative;min-height:100svh;display:flex;flex-direction:column;justify-content:center;padding:7.5rem 0 6.5rem;overflow:hidden;isolation:isolate;background:var(--bg)}
#hgl{position:absolute;inset:0;width:100%;height:100%;display:block;z-index:-2;opacity:0;transition:opacity .4s}.gl-on #hgl{opacity:1}
.hero:after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(90deg,rgba(10,10,10,.92) 0,rgba(10,10,10,.72) 30%,rgba(10,10,10,0) 54%),linear-gradient(0deg,var(--bg) 0,transparent 16%)}
.hero.nogl{background:radial-gradient(40rem 26rem at 72% 50%,rgba(var(--acc-rgb),.35),transparent 70%),var(--bg)}
.hx{max-width:39rem}
.bd{display:inline-flex;align-items:center;gap:.7rem;padding:.4rem .45rem .4rem 1rem;border:1px solid var(--line);border-radius:999px;background:rgba(255,255,255,.04);backdrop-filter:blur(8px);font-size:.8125rem;color:var(--txt);transition:border-color .3s}.bd:hover{border-color:rgba(255,255,255,.35)}
.bd i{display:inline-grid;place-items:center;width:1.55rem;height:1.55rem;border-radius:50%;background:#fff;color:#0a0a0a}.bd i svg{width:.8rem;height:.8rem}
.bd .dot{width:.45rem;height:.45rem;border-radius:50%;background:#2bd673;animation:pl 2s infinite}@keyframes pl{0%{box-shadow:0 0 0 0 rgba(43,214,115,.6)}70%,100%{box-shadow:0 0 0 .45rem rgba(43,214,115,0)}}
.hero h1{margin-top:1.75rem;font-size:clamp(2.6rem,5.4vw,5.6rem);line-height:1;letter-spacing:-.04em}
.hero h1 span{display:block;padding:.04em 0 .2em;margin:-.04em 0 -.2em;background:linear-gradient(180deg,#fff 25%,#b9b3ae);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent}
.hero h1 span+span{background:linear-gradient(180deg,#9a9a9a,#6f6f6f);-webkit-background-clip:text;background-clip:text}
.hero p{margin-top:1.5rem;max-width:31rem;font-size:clamp(1rem,1.3vw,1.15rem);color:var(--mut)}
.hero .ac{display:flex;flex-wrap:wrap;align-items:center;gap:.8rem;margin-top:2.25rem}
.hlab{position:absolute;inset:0;pointer-events:none;z-index:1}.hlab span{position:absolute;left:0;top:0;white-space:nowrap;font-size:.75rem;line-height:1;padding:.45rem .7rem;border:1px solid var(--line);border-radius:999px;background:rgba(14,14,14,.78);backdrop-filter:blur(6px);color:var(--mut);margin-top:-.9rem;opacity:0;transition:opacity .8s .6s}
.gl-on .hlab span{opacity:1}.hlab span[data-l=core]{margin-left:-3.9rem;margin-top:0;color:var(--txt)}.hlab em{font-style:normal;color:var(--txt);font-variant-numeric:tabular-nums;margin-left:.4rem;font-weight:600}
.hf{position:absolute;left:0;right:0;bottom:1.6rem;z-index:1;display:flex;justify-content:space-between;gap:1rem;font-size:.8125rem;color:rgba(255,255,255,.5)}.hf b{font-weight:500;color:rgba(255,255,255,.82)}.hf .hint:before{content:"";display:inline-block;width:.45rem;height:.45rem;border-radius:50%;background:var(--acc);margin-right:.55rem;box-shadow:0 0 10px var(--acc)}
/* about */
.ab{height:140vh;position:relative}.ab .st{position:sticky;top:0;height:100svh;display:flex;align-items:center}
.ab .gr{display:grid;grid-template-columns:12rem 1fr;gap:2rem;align-items:start}
.sm{font-family:var(--fh),var(--fb),sans-serif;font-weight:500;letter-spacing:-.03em;line-height:1.12;font-size:clamp(1.9rem,3.6vw + .9rem,4.4rem);max-width:22ch}
.sm i{font-style:normal;opacity:.14;transition:opacity .25s}.sm i{color:var(--mut)}.sm i.m{color:var(--txt)}
/* sections */
section.pad{padding:clamp(4.5rem,10vw,9rem) 0}
.hd{display:grid;grid-template-columns:12rem 1fr;gap:2rem;margin-bottom:3.5rem}.hd h2{font-size:clamp(2.1rem,5vw,4.2rem);max-width:16ch}.hd h2 span{color:var(--mut)}.hd h2.flip{color:var(--mut)}.hd h2.flip span{color:var(--txt)}
.of{display:grid;grid-template-columns:1fr 1fr;gap:1.25rem}
.oc{position:relative;display:flex;flex-direction:column;justify-content:space-between;gap:3rem;min-height:30rem;padding:2rem;border:1px solid var(--line);border-radius:1.75rem;background:var(--card);overflow:hidden;transition:border-color .35s,transform .45s cubic-bezier(.2,.8,.2,1)}
.oc:before{content:"";position:absolute;inset:auto -20% -45% -20%;height:70%;background:radial-gradient(closest-side,rgba(255,255,255,.06),transparent);opacity:0;transition:opacity .45s;pointer-events:none}
.oc:hover{border-color:rgba(255,255,255,.2);transform:translateY(-6px);background:#131313}
.oc:after{content:"";position:absolute;inset:0;pointer-events:none;border-radius:inherit;background:radial-gradient(22rem 18rem at var(--cx,50%) var(--cy,30%),rgba(255,255,255,.06),transparent 70%);opacity:0;transition:opacity .4s}.oc:hover:after{opacity:1}
.oc .n{transition:color .3s}.oc:hover .n{color:var(--acc)}.oc li:before{transition:color .3s}.oc:hover li:before{color:var(--txt)}.oc:hover:before{opacity:1}
.oc .n{font-size:.8125rem;color:var(--mut);letter-spacing:.06em}.oc h3{margin-top:1.25rem;font-size:clamp(1.9rem,3.2vw,3rem)}.oc .ds{margin-top:1rem;max-width:30rem;color:var(--mut);font-size:1.0625rem}
.oc ul{list-style:none;margin-top:2rem;display:grid;gap:.1rem}.oc li{display:flex;gap:.75rem;padding:.7rem 0;border-top:1px solid var(--line);font-size:.9375rem}.oc li:before{content:"+";color:var(--sub);font-weight:600}
.oc .bt{margin-top:2rem}
/* process */
.pr{list-style:none}.pr li{display:grid;grid-template-columns:12rem 1fr 1fr;gap:2rem;align-items:baseline;padding:2rem 0;border-top:1px solid var(--line)}.pr li:last-child{border-bottom:1px solid var(--line)}
.pr .s{color:var(--mut);font-size:.8125rem;letter-spacing:.06em;text-transform:uppercase}.pr h3{font-size:clamp(1.5rem,2.6vw,2.3rem)}.pr p{color:var(--mut);max-width:28rem}
/* faq */
.fq{border-top:1px solid var(--line)}.fq details{border-bottom:1px solid var(--line)}.fq summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;gap:1.5rem;align-items:center;padding:1.5rem 0;font-size:clamp(1.05rem,1.6vw,1.35rem);font-weight:500;letter-spacing:-.01em}
.fq summary::-webkit-details-marker{display:none}.fq summary:after{content:"+";font-size:1.6rem;transition:transform .3s;flex:none;color:var(--mut)}.fq details[open] summary:after{transform:rotate(45deg)}
.fq .an{padding:0 0 1.6rem;max-width:44rem;color:var(--mut);font-size:1.0625rem}
.fqg{display:grid;grid-template-columns:12rem 1fr;gap:2rem}
/* cta + footer */
.cta{padding:0 0 clamp(3rem,6vw,5rem)}
.cta .bx{position:relative;overflow:hidden;isolation:isolate;display:grid;grid-template-columns:1.15fr .85fr;gap:3rem;align-items:center;border-radius:2rem;padding:clamp(2.5rem,5vw,4.5rem);background:linear-gradient(135deg,#131313,#0b0b0b 60%);box-shadow:inset 0 0 0 1px rgba(255,255,255,.07)}
.cta .bx:before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(34rem 24rem at 84% 62%,rgba(var(--acc-rgb),.16),transparent 70%)}
.cta .hxp{position:absolute;inset:0;z-index:-1;width:100%;height:100%;-webkit-mask-image:radial-gradient(60% 90% at 80% 50%,#000,transparent);mask-image:radial-gradient(60% 90% at 80% 50%,#000,transparent)}
.cta h2{margin-top:1rem;font-size:clamp(2.1rem,3.9vw,3.6rem);line-height:1.04;max-width:18ch;text-wrap:balance}.cta h2 span{display:block;padding-bottom:.06em;color:#7d7d7d}
.cta p{margin-top:1.25rem;max-width:30rem;color:var(--mut);font-size:1.0625rem}
.cta .tk{list-style:none;display:flex;flex-wrap:wrap;gap:.5rem;margin-top:1.5rem}.cta .tk li{font-size:.8125rem;padding:.4rem .8rem;border:1px solid var(--line);border-radius:999px;color:var(--txt);background:rgba(255,255,255,.03)}
.cta .ac{display:flex;flex-wrap:wrap;gap:.8rem;align-items:center;margin-top:2rem}
.fd{position:relative;height:22rem;overflow:hidden;-webkit-mask-image:linear-gradient(transparent,#000 22%,#000 78%,transparent);mask-image:linear-gradient(transparent,#000 22%,#000 78%,transparent)}
.fd ul{list-style:none;display:grid;gap:.75rem;animation:fd 16s linear infinite}@keyframes fd{to{transform:translateY(calc(-50% - .375rem))}}
.fd li{display:grid;grid-template-columns:auto 1fr auto;gap:.85rem;align-items:center;padding:.9rem 1rem;border-radius:1rem;background:rgba(20,20,20,.85);backdrop-filter:blur(10px);box-shadow:inset 0 0 0 1px rgba(255,255,255,.07)}
.fd li i{display:grid;place-items:center;width:2.3rem;height:2.3rem;border-radius:.7rem;background:rgba(255,255,255,.07);color:#e6e6e6}.fd li i svg{width:1.05rem;height:1.05rem}
.fd b{display:block;font-size:.9rem;font-weight:600}.fd small{display:block;font-size:.78rem;color:var(--mut)}.fd time{font-size:.72rem;color:var(--sub)}
/* portfolio (Nakula-style sticky index) */
.pf{padding:clamp(5rem,10vw,9rem) 0 0}
.pfh{display:flex;justify-content:space-between;align-items:flex-end;gap:1rem;margin-bottom:clamp(3rem,7vw,6rem)}
.mk{font-size:clamp(3rem,11vw,10.5rem);line-height:.9;letter-spacing:-.05em;text-transform:uppercase;display:flex;flex-wrap:wrap;gap:0 .25em}
.mk span{display:inline-block;overflow:hidden;padding-bottom:.04em}.mk span i{display:inline-block;font-style:normal;transform:translateY(105%);transition:transform 1s cubic-bezier(.2,.8,.2,1)}.mk span+span i{transition-delay:.12s;color:#6f6f6f}.mk.in span i{transform:none}
.pfg{display:grid;grid-template-columns:minmax(16rem,25rem) 1fr;gap:clamp(2rem,5vw,5rem)}
.pfs{position:sticky;top:0;height:100svh;display:flex;flex-direction:column;justify-content:space-between;padding:6.5rem 0 3rem}
.pfn{font-family:var(--fh),var(--fb);font-weight:600;font-size:clamp(5rem,9vw,8.5rem);line-height:1;letter-spacing:-.06em;display:flex;align-items:flex-end;color:#3a3a3a}
.pfn b{position:relative;display:inline-block;overflow:hidden;height:1em;font-weight:inherit;color:#5a5a5a}.pfn b span{display:block;transition:transform .7s cubic-bezier(.7,0,.2,1)}
.pfn b span.out{position:absolute;inset:0;transform:translateY(-100%)}.pfn b span.pre{transform:translateY(100%)}.pfn em{font-style:normal;color:var(--acc)}
.pfi{list-style:none;display:grid;gap:.35rem;margin-top:1.5rem;font-size:.8125rem}.pfi li{display:flex;align-items:center;gap:.6rem;color:var(--sub);cursor:pointer;transition:color .3s}.pfi li:before{content:"";width:.6rem;height:1px;background:currentColor;transition:width .4s}
.pfi li.on{color:var(--txt)}.pfi li.on:before{width:1.4rem}
.pfm h3{font-size:clamp(1.9rem,3vw,2.8rem);letter-spacing:-.035em}.pfm p{margin-top:.6rem;max-width:22rem;color:var(--mut)}.pfm small{display:block;margin-top:1rem;font-size:.75rem;letter-spacing:.06em;text-transform:uppercase;color:var(--sub)}
.pfm.sw{animation:pfsw .6s cubic-bezier(.2,.8,.2,1)}@keyframes pfsw{0%{opacity:0;transform:translateY(14px)}100%{opacity:1;transform:none}}
.pfl{display:grid;gap:22vh;padding:6.5rem 0 22vh}
.pfc{display:block;position:relative}.pfc figure{position:relative;aspect-ratio:4/3;border-radius:1.25rem;overflow:hidden;background:#111;clip-path:inset(calc(var(--p,1)*7%) calc(var(--p,1)*9%) round 1.25rem);transition:clip-path .1s linear}
.pfc img,.pfc .mock{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:scale(calc(1 + var(--p,1)*.14));transition:transform .1s linear}
.pfc .go{position:absolute;right:1.25rem;bottom:1.25rem;z-index:2;display:inline-flex;align-items:center;gap:.5rem;padding:.6rem 1rem;border-radius:999px;background:rgba(10,10,10,.7);backdrop-filter:blur(8px);font-size:.8125rem;opacity:0;transform:translateY(8px);transition:opacity .35s,transform .35s}.pfc .go svg{width:.9rem;height:.9rem}
.pfc:hover .go{opacity:1;transform:none}.pfc .cap{display:none}
.smp{position:absolute;left:1.25rem;top:1.25rem;z-index:2;font-size:.6875rem;letter-spacing:.08em;text-transform:uppercase;padding:.35rem .6rem;border-radius:999px;background:rgba(255,255,255,.1);color:#ddd}
.mock{background:radial-gradient(70% 80% at 70% 20%,hsla(var(--h),70%,45%,.5),transparent 70%),linear-gradient(160deg,#1b1b1b,#0d0d0d);display:flex;align-items:center;justify-content:center}
.mock .bw{width:78%;aspect-ratio:16/10;border-radius:.7rem;background:#f4f2ef;box-shadow:0 40px 80px -30px #000,0 0 0 1px rgba(255,255,255,.1);overflow:hidden;display:grid;grid-template-rows:auto 1fr;transform:perspective(1400px) rotateX(8deg) rotateY(-12deg) rotateZ(2deg)}
.mock .tb{display:flex;gap:.3rem;padding:.55rem .7rem;background:#e7e4e0}.mock .tb i{width:.45rem;height:.45rem;border-radius:50%;background:#c9c5c0}
.mock .pg{padding:7% 8%;display:grid;gap:.6rem;align-content:start}.mock .h{height:.9rem;width:62%;border-radius:.3rem;background:#1c1c1c}.mock .h.s{width:40%;height:.9rem}.mock .l{height:.4rem;width:54%;border-radius:.2rem;background:#cfcac4}
.mock .bt{width:22%;height:1.1rem;border-radius:999px;background:hsl(var(--h),80%,52%)}.mock .cs{display:grid;grid-template-columns:repeat(var(--c,3),1fr);gap:.5rem;margin-top:.4rem}.mock .cs b{aspect-ratio:var(--a,1.2);border-radius:.4rem;background:linear-gradient(150deg,hsla(var(--h),60%,60%,.5),#ddd8d2)}
/* footer (Nakula-style) */
.ft{padding:clamp(4rem,8vw,6.5rem) 0 2rem;border-top:1px solid var(--line);background:var(--bg);position:relative;z-index:2}
.ftg{display:grid;grid-template-columns:1.4fr .7fr .7fr 1.1fr;gap:2.5rem}
.ft .lb{font-size:.6875rem}.fr{display:flex;align-items:baseline;gap:1rem}.fr+.fr{margin-top:1.1rem}
.fe{font-family:var(--fh),var(--fb);font-size:clamp(1.4rem,2.4vw,2.2rem);font-weight:500;letter-spacing:-.03em;color:var(--acc);border-bottom:1px solid transparent;transition:border-color .3s}.fe:hover{border-color:var(--acc)}.fp{font-size:1.25rem;font-weight:500}
.fl ul{list-style:none;margin-top:1rem;display:grid;gap:.35rem}.fl a{font-size:1.125rem;color:var(--txt);transition:color .2s}.fl a:hover{color:var(--mut)}.fl a svg{width:.8rem;height:.8rem;margin-left:.3rem;color:var(--mut)}
.fx p{max-width:18rem;color:var(--mut)}.fx .pill{margin-top:1.25rem}.fx .lb{display:block;margin-top:1.5rem}
.fb{display:flex;flex-wrap:wrap;justify-content:space-between;gap:1rem;margin-top:clamp(3rem,6vw,5rem);font-size:.75rem;color:var(--sub);text-transform:uppercase;letter-spacing:.05em}.fb div{display:flex;gap:1.25rem}.fb a:hover,.fb button:hover{color:var(--txt)}.fb button{text-transform:uppercase;letter-spacing:.05em;font-size:.75rem;color:var(--sub)}
.fbd{position:relative;height:clamp(13rem,31vw,30rem);clip-path:inset(0)}
.fbi{position:fixed;left:0;right:0;bottom:0;height:clamp(13rem,31vw,30rem);background:var(--acc);color:#0a0a0a;display:flex;align-items:flex-end;padding-bottom:clamp(1.25rem,3vw,2.5rem)}
.fbr{display:flex;justify-content:space-between;align-items:flex-end;gap:2rem}.fbr .wmk{height:auto;width:min(64vw,62rem);background:#0a0a0a}
.fbr p{font-family:var(--fh),var(--fb);font-size:clamp(1.4rem,3.6vw,3.6rem);font-weight:600;line-height:1;letter-spacing:-.045em;text-align:right;color:#0a0a0a}
/* cookie */
.ck{position:fixed;left:1rem;bottom:1rem;z-index:50;max-width:24rem;padding:1.1rem 1.2rem;border:1px solid var(--line);border-radius:1.1rem;background:var(--card);font-size:.8125rem;color:var(--mut);box-shadow:0 20px 50px -20px #000}.ck[hidden]{display:none}.ck p{margin-bottom:.9rem}.ck a{color:var(--txt);text-decoration:underline}.ck div{display:flex;gap:.5rem}
.ck button{border:1px solid var(--line);border-radius:999px;padding:.5rem 1rem;color:var(--txt);font-size:.75rem}.ck button.a{background:#fff;border-color:#fff;color:#0a0a0a;font-weight:600}
@media(max-width:900px){.pfg{grid-template-columns:1fr}.pfs{display:none}.pfl{gap:3.5rem;padding:0}.pfc .cap{display:block;margin-top:1rem}.pfc .cap b{display:block;font-family:var(--fh),var(--fb);font-size:1.5rem;letter-spacing:-.03em}.pfc .cap span{color:var(--mut);font-size:.9375rem}.pfc .cap small{display:block;margin-top:.35rem;font-size:.7rem;letter-spacing:.06em;text-transform:uppercase;color:var(--sub)}.pfc figure{clip-path:none}.pfc img,.pfc .mock{transform:none}.pfc .go{display:none}.ftg{grid-template-columns:1fr 1fr;gap:2.25rem}.fc,.fx{grid-column:1/-1}.fbr{flex-direction:column;align-items:flex-start;gap:.75rem}.fbr .wmk{width:100%}.fbr p{text-align:left}.of{grid-template-columns:1fr}.oc{min-height:0}.hd,.fqg,.ab .gr{grid-template-columns:1fr;gap:1rem}.pr li{grid-template-columns:1fr;gap:.6rem}.hn{grid-template-columns:1fr auto}.cn{display:none}.hero{justify-content:flex-start;padding:7.5rem 0 14rem}.hero:after{background:linear-gradient(180deg,rgba(10,10,10,.9) 0,rgba(10,10,10,.75) 52%,rgba(10,10,10,0) 70%),linear-gradient(0deg,var(--bg) 0,transparent 10%)}.hf{display:none}.hlab span{font-size:.6875rem;padding:.38rem .6rem}.cta .bx{grid-template-columns:1fr;gap:2rem}.fd{height:15rem}.ab{height:125vh}.wl a{grid-template-columns:1fr auto}.wl a span:nth-child(2){display:none}}
@media(prefers-reduced-motion:reduce){.oc:hover .pill.jl,.oc .pill.jl:hover{animation:none}.mk span i{transform:none;transition:none}.pfc figure{clip-path:none}.pfc img,.pfc .mock{transform:none}.pill.fill:hover{animation:none}.fd ul{animation:none}html{scroll-behavior:auto}.rv{opacity:1;transform:none;transition:none}.sm i{opacity:1!important}.bd .dot{animation:none}}

/* ---- refined look: indigo ink + marigold, flat and quiet ---- */
h1,h2,h3{text-wrap:balance;letter-spacing:-.03em}
.rv{opacity:1!important;transform:none!important;transition:none!important}
.lb,.pr .s,.fb,.smp{text-transform:none!important;letter-spacing:0!important}
.mk{text-transform:none!important;letter-spacing:-.04em!important}
.hd,.fqg{grid-template-columns:1fr!important}.hd>.lb,.fqg>span{display:none!important}
.pill,.pill.fill,.pill.jl,.oc:hover .pill.jl{animation:none!important;text-shadow:none!important;filter:none!important;border-radius:.6rem!important;padding:.9rem 1.5rem!important;font-weight:600}
.pill.fill,.oc:hover .pill.jl,.pill.fill:hover,.oc .pill.jl:hover{background:var(--acc)!important;color:var(--bg)!important;border:1px solid var(--acc)!important;box-shadow:none!important}
.pill.fill:before,.pill.fill:after,.oc:hover .pill.jl:before,.oc:hover .pill.jl:after{display:none!important}
.pill.fill:hover,.oc .pill.jl:hover{background:var(--acc2)!important;border-color:var(--acc2)!important;transform:none}
.pill:hover svg{transform:none}
.pill.ghost{border-color:rgba(var(--txt-rgb),.35);background:none}
.hero:after{background:linear-gradient(90deg,rgba(var(--bg-rgb,15,23,48),.94) 0,rgba(15,23,48,.7) 30%,rgba(15,23,48,0) 54%),linear-gradient(0deg,var(--bg) 0,transparent 16%)}
.hero h1 span,.hero h1 span+span{background:none!important;-webkit-text-fill-color:currentColor!important;color:var(--txt)!important}
.hero h1{font-weight:600;letter-spacing:-.045em}
.bd{border-radius:.5rem;background:rgba(var(--txt-rgb),.06)}.bd i{border-radius:.35rem;background:var(--acc);color:var(--bg)}
.oc{border-radius:.5rem!important;background:var(--surf)!important;transform:none!important}
.oc:hover{background:var(--surf)!important;border-color:var(--acc)!important;transform:none!important}
.oc:before,.oc:after{display:none!important}
.oc .n,.oc:hover .n{color:var(--acc)!important}
.cta .bx{border-radius:.5rem!important;background:var(--surf)!important}.cta .bx:before{display:none}
.fd li{background:var(--card)!important;border:1px solid var(--line);border-radius:.5rem}.fd li i{border-radius:.35rem;background:rgba(var(--acc-rgb),.16);color:var(--acc)}
.pfc figure{border-radius:.5rem}.pfn{color:rgba(var(--txt-rgb),.16)}.pfn b{color:rgba(var(--txt-rgb),.34)}
.fq summary:after{color:var(--acc)}
.fbi,.fbr p{color:var(--bg)}.fbr .wmk{background:var(--bg)}
.ck{border-radius:.5rem}.ck button.a{background:var(--acc);border-color:var(--acc);color:var(--bg)}
a.fe{color:var(--acc)}
</style>`;

function words(text, cls) {
  return String(text || '').split(/\s+/).filter(Boolean).map((w) => `<i${cls ? ` class="${cls}"` : ''}>${esc(w)}</i> `).join('');
}


const SAMPLES = [
  { name: 'Sample corporate site', category: 'Corporate website', year: '2026', desc: 'Placeholder. Add your real projects in Admin, Portfolio.', kind: 'corp', hue: 20 },
  { name: 'Sample online store', category: 'Ecommerce store', year: '2026', desc: 'Placeholder. Add your real projects in Admin, Portfolio.', kind: 'shop', hue: 200 },
  { name: 'Sample service site', category: 'Corporate website', year: '2026', desc: 'Placeholder. Add your real projects in Admin, Portfolio.', kind: 'lead', hue: 150 },
];
function mock(w, i) {
  const k = w.kind || ['corp', 'shop', 'lead'][i % 3], h = w.hue ?? [20, 200, 150][i % 3];
  const cards = k === 'shop' ? '<div class="cs" style="--c:4;--a:.8"><b></b><b></b><b></b><b></b></div>' : k === 'lead' ? '<div class="cs" style="--c:2;--a:2.2"><b></b><b></b></div>' : '<div class="cs"><b></b><b></b><b></b></div>';
  return `<div class="mock" style="--h:${+h || 20}"><div class="bw"><div class="tb"><i></i><i></i><i></i></div><div class="pg"><div class="h"></div><div class="h s"></div><div class="l"></div><div class="bt"></div>${cards}</div></div></div>`;
}
function portfolio(c, preview) {
  let list = (c.works || []).filter((w) => w && w.name), sample = false;
  if (!list.length && preview) { list = SAMPLES; sample = true; }
  if (!list.length) return '';
  const n = String(list.length).padStart(2, '0');
  const items = list.map((w, i) => {
    const href = w.url && /^https?:\/\//.test(w.url) ? esc(w.url) : BOOK, ext = href !== BOOK ? ' target="_blank" rel="noopener"' : '';
    const vis = w.image && /^(https?:\/\/|\/)[^\s"'<>]+$/.test(w.image) ? `<img src="${esc(w.image)}" alt="${esc(w.name)}, ${esc(w.category)} by WeBringLeads" loading="lazy">` : mock(w, i);
    return `<a class="pfc" href="${href}"${ext} data-i="${i}" data-n="${esc(w.name)}" data-d="${esc(w.desc || '')}" data-c="${esc([w.category, w.year].filter(Boolean).join(' · '))}"><figure>${sample ? '<span class="smp">Sample</span>' : ''}${vis}<span class="go">${href === BOOK ? 'Start a project like this' : 'Visit site'}${ARROW}</span></figure><div class="cap"><b>${esc(w.name)}</b><span>${esc(w.desc || '')}</span><small>${esc([w.category, w.year].filter(Boolean).join(' · '))}</small></div></a>`;
  }).join('');
  const f = list[0];
  return `<section class="pf" id="work"><div class="sh pfh"><h2 class="mk"><span><i>Latest</i></span><span><i>work</i></span></h2><span class="lb">(${n})</span></div>
<div class="sh pfg"><aside class="pfs"><div><div class="pfn"><b><span>01</span></b><em>.</em></div><ol class="pfi">${list.map((w, i) => `<li${i ? '' : ' class="on"'} data-go="${i}">${esc(w.name)}</li>`).join('')}</ol></div>
<div class="pfm"><h3>${esc(f.name)}</h3><p>${esc(f.desc || '')}</p><small>${esc([f.category, f.year].filter(Boolean).join(' · '))}</small></div></aside>
<div class="pfl">${items}</div></div></section>`;
}

export function homeBody(c, preview) {
  const S = c.settings, H = S.hero || {}, A = S.about || {}, F = S.footer || {}, B = S.brand || {};
  const name = (S.geo || {}).name || 'WeBringLeads', email = B.email || '';
  const lines = (H.lines && H.lines.length ? H.lines : ['Websites that', 'bring you leads.']);
  const h1 = lines.map((l) => `<span>${esc(l)}</span>`).join('');
  const offers = (c.offers || []).map((o, i) => `<article class="oc rv" style="--d:${i * 120}ms" id="${esc(o.slug || 'offer-' + i)}">
<div><div class="n">0${i + 1}.</div><h3>${esc(o.title)}</h3><p class="ds">${esc(o.desc)}</p>
<ul>${(o.points || []).map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>
<div class="bt"><a class="pill ghost jl" href="${BOOK}" data-offer="${esc(o.slug || '')}">${esc(o.cta || 'Book a call')}${ARROW}</a></div></article>`).join('');
  const works = portfolio(c, preview);
  const steps = (S.process || []).map((p, i) => { const [t, d] = split(p); return `<li class="rv"><span class="s">Step ${i + 1}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`; }).join('');
  const faqs = (c.faqs || []).map((f) => `<details><summary>${esc(f.q)}</summary><div class="an">${esc(f.a)}</div></details>`).join('');
const soc = Object.entries(S.social || {}).filter(([, v]) => /^https?:\/\//.test(v || '')).map(([k, v]) => `<li><a href="${esc(v)}" target="_blank" rel="noopener">${esc({ x: 'X / Twitter', behance: 'Behance', dribbble: 'Dribbble', linkedin: 'LinkedIn', instagram: 'Instagram' }[k] || k)}${ARROW}</a></li>`).join('');
  const phone = (S.geo || {}).phone || '';
  const cta = (F.cta && F.cta.length ? F.cta : ['Have a project in mind?', "Let's get to work."]);
  return `<header><div class="sh hn"><a href="/" aria-label="${esc(name)} home"><span class="wmk"></span></a>
<nav class="cn"><a href="#services">Services</a><a href="#work">Work</a><a href="#process">Process</a><a href="#faq">FAQ</a><a href="/blog">Blog</a></nav>
<div class="hr"><a class="pill ghost sm" href="${BOOK}">${esc(H.cta1 || 'Book a call')}</a></div></div></header>
<main>
<section class="hero" id="home"><canvas id="hgl" aria-hidden="true"></canvas>
<div class="hlab" aria-hidden="true"><span data-l="core">Your website</span><span data-l="n0">Enquiry<em>0</em></span><span data-l="n1">Call booked<em>0</em></span><span data-l="n2">Order<em>0</em></span></div>
<div class="sh"><div class="hx">
<a class="bd rv" href="#services"><span class="dot"></span>${esc(H.eyebrow || 'Available for new projects')}<i>${ARROW}</i></a>
<h1 class="rv" style="--d:80ms">${h1}</h1>
<p class="rv" style="--d:160ms">${esc(H.sub || '')}</p>
<div class="ac rv" style="--d:240ms"><a class="pill fill" href="${BOOK}">${esc(H.cta1 || 'Book a call')}${ARROW}</a><a class="pill ghost" href="#services">${esc(H.cta2 || 'See our services')}</a></div></div></div>
<div class="hf sh"><span>What we build: <b>${esc(H.footer1 || '')}</b> · <b>${esc(H.footer2 || '')}</b></span><span class="hint">Live simulation of visitors becoming leads. Hover to steer the traffic.</span></div></section>
<section class="ab" id="about"><div class="st"><div class="sh gr"><span class="lb">(${esc(A.eyebrow || 'About')})</span><p class="sm" id="sm">${words(A.lead)}${words(A.muted, 'm')}</p></div></div></section>
<section class="pad" id="services"><div class="sh"><div class="hd"><span class="lb rv">(Services)</span><h2 class="rv flip">Two ways we bring you <span>leads and sales.</span></h2></div><div class="of">${offers}</div></div></section>
${works}
<section class="pad" id="process"><div class="sh"><div class="hd"><span class="lb rv">(Process)</span><h2 class="rv">How we <span>work.</span></h2></div><ol class="pr">${steps}</ol></div></section>
<section class="pad" id="faq"><div class="sh"><div class="hd"><span class="lb rv">(FAQ)</span><h2 class="rv">Questions, <span>answered.</span></h2></div><div class="fqg"><span></span><div class="fq rv">${faqs}</div></div></div></section>
<section class="cta" id="contact"><div class="sh"><div class="bx"><svg class="hxp" aria-hidden="true"><defs><pattern id="hxp" width="56" height="100" patternUnits="userSpaceOnUse"><path d="M28 66 0 50V16L28 0l28 16v34L28 66v34" fill="none" stroke="rgba(255,255,255,.07)"/></pattern></defs><rect width="100%" height="100%" fill="url(#hxp)"/></svg><div><span class="lb rv">(Start here)</span><h2 class="rv">${esc(cta[0])}<span>${esc(cta[1] || '')}</span></h2><p class="rv" style="--d:80ms">Tell us about your business on a short call. You leave with a clear plan for your corporate website or ecommerce store.</p><ul class="tk rv" style="--d:120ms"><li>Free intro call</li><li>Clear proposal, no price list</li><li>Corporate or ecommerce</li></ul><div class="ac rv" style="--d:160ms"><a class="pill fill" href="${BOOK}">Book a call${ARROW}</a>${email ? `<a class="pill ghost" href="mailto:${esc(email)}">${esc(email)}</a>` : ''}</div></div><div class="fd rv" aria-hidden="true" style="--d:200ms"><ul><li><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg></i><div><b>New enquiry</b><small>From your contact form</small></div><time style="color:var(--acc)">now</time></li><li><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 10h18"/></svg></i><div><b>Call booked</b><small>Via your website</small></div><time>2m</time></li><li><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h12l-1 13H7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg></i><div><b>Order placed</b><small>From your online store</small></div><time>6m</time></li><li><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.5 7.2L4 20l1-4.3A8 8 0 1 1 21 12Z"/></svg></i><div><b>WhatsApp message</b><small>From a product page</small></div><time>11m</time></li><li><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 13h6M9 17h4"/></svg></i><div><b>Quote request</b><small>From your services page</small></div><time>18m</time></li><li><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg></i><div><b>New enquiry</b><small>From your contact form</small></div><time style="color:var(--acc)">now</time></li><li><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 10h18"/></svg></i><div><b>Call booked</b><small>Via your website</small></div><time>2m</time></li><li><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h12l-1 13H7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg></i><div><b>Order placed</b><small>From your online store</small></div><time>6m</time></li><li><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.5 7.2L4 20l1-4.3A8 8 0 1 1 21 12Z"/></svg></i><div><b>WhatsApp message</b><small>From a product page</small></div><time>11m</time></li><li><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 13h6M9 17h4"/></svg></i><div><b>Quote request</b><small>From your services page</small></div><time>18m</time></li></ul></div></div></div></section>
</main>
<footer class="ft"><div class="sh ftg">
<div class="fc">${email ? `<div class="fr"><span class="lb">(Email)</span><a class="fe" href="mailto:${esc(email)}">${esc(email)}</a></div>` : ''}${phone ? `<div class="fr"><span class="lb">(Phone)</span><a class="fp" href="tel:${esc(phone.replace(/[^+\d]/g, ''))}">${esc(phone)}</a></div>` : ''}</div>
<div class="fl"><span class="lb">(Links)</span><ul><li><a href="#home">Home</a></li><li><a href="#services">Services</a></li>${(c.works || []).length || preview ? '<li><a href="#work">Work</a></li>' : ''}<li><a href="#process">Process</a></li><li><a href="#faq">FAQ</a></li><li><a href="/blog">Blog</a></li></ul></div>
${soc ? `<div class="fl"><span class="lb">(Socials)</span><ul>${soc}</ul></div>` : '<div></div>'}
<div class="fx"><p>${esc(B.tagline || '')}</p><a class="pill ghost sm" href="${BOOK}">Book a call${ARROW}</a><span class="lb" id="clk">India · IST</span></div></div>
<div class="sh fb"><span>© ${new Date().getFullYear()} ${esc(name)}. All rights reserved.</span><div><a href="/privacy">Privacy policy</a><a href="/terms">Terms</a><button id="cks" type="button">Cookie settings</button></div><a href="#home">Back to top ↑</a></div></footer>
<div class="fbd" aria-hidden="true"><div class="fbi"><div class="sh fbr"><span class="wmk"></span><p>Websites that<br>bring you leads.</p></div></div></div>
<div class="ck" id="ck" role="dialog" aria-label="Privacy and cookies" hidden><p id="ckt"></p><div><button id="cke" type="button">Essential only</button><button class="a" id="cka" type="button">Accept all</button></div></div>`;
}

export function homeJs(c) {
  const S = c.settings;
  const cfg = JSON.stringify({ ga: (S.seo || {}).ga || '', ck: S.cookieText || '' }).replace(/</g, '\\u003c');
  return `<script>document.documentElement.classList.add('js')</script><script src="/hero-gl.js" defer></script><script>(function(){var C=${cfg};
var $=function(s){return document.querySelector(s)};
/* jelly buttons: highlight follows the pointer */
document.querySelectorAll('.oc').forEach(function(c){c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();c.style.setProperty('--cx',(e.clientX-r.left)+'px');c.style.setProperty('--cy',(e.clientY-r.top)+'px')})});
document.querySelectorAll('.pill.fill,.pill.jl').forEach(function(b){b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();b.style.setProperty('--mx',((e.clientX-r.left)/r.width*100).toFixed(1)+'%');b.style.setProperty('--my',((e.clientY-r.top)/r.height*100).toFixed(1)+'%')});b.addEventListener('pointerleave',function(){b.style.removeProperty('--mx');b.style.removeProperty('--my')})});
/* footer clock */
var clk=$('#clk');function tick(){try{clk.textContent='India · '+new Intl.DateTimeFormat('en-IN',{hour:'numeric',minute:'2-digit',hour12:true,timeZone:'Asia/Kolkata'}).format(new Date()).toUpperCase()+' IST'}catch(e){}}if(clk){tick();setInterval(tick,30000)}
/* latest work: big title reveal + sticky index that follows the scrolling visuals */
var mk=$('.mk');if(mk){new IntersectionObserver(function(es,o){if(es[0].isIntersecting){mk.classList.add('in');o.disconnect()}},{threshold:.3}).observe(mk)}
var cards=[].slice.call(document.querySelectorAll('.pfc')),pn=$('.pfn b'),pm=$('.pfm'),lis=[].slice.call(document.querySelectorAll('.pfi li')),cur=0;
function setP(i){if(i===cur||!pn)return;var up=i>cur;cur=i;var c=cards[i],old=pn.firstElementChild,nw=document.createElement('span');nw.textContent=String(i+1).padStart(2,'0');
nw.className='pre';nw.style.transform=up?'translateY(100%)':'translateY(-100%)';pn.appendChild(nw);old.classList.add('out');old.style.transform=up?'translateY(-100%)':'translateY(100%)';
requestAnimationFrame(function(){requestAnimationFrame(function(){nw.className='';nw.style.transform=''})});setTimeout(function(){old.remove()},750);
pm.querySelector('h3').textContent=c.dataset.n;pm.querySelector('p').textContent=c.dataset.d;pm.querySelector('small').textContent=c.dataset.c;pm.classList.remove('sw');void pm.offsetWidth;pm.classList.add('sw');
lis.forEach(function(l,k){l.classList.toggle('on',k===i)})}
lis.forEach(function(l,k){l.onclick=function(){cards[k].scrollIntoView({behavior:'smooth',block:'center'})}});
var rq=0;function pf(){rq=0;var vh=innerHeight,best=0,bd=1e9;cards.forEach(function(c,k){var r=c.getBoundingClientRect(),mid=r.top+r.height/2,d=Math.abs(mid-vh/2);if(d<bd){bd=d;best=k}
var p=Math.min(1,Math.max(0,(r.top-vh*.35)/(vh*.6)));c.style.setProperty('--p',p.toFixed(3))});setP(best)}
if(cards.length){addEventListener('scroll',function(){if(!rq)rq=requestAnimationFrame(pf)},{passive:true});addEventListener('resize',pf);pf()}
/* reveal */
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
document.querySelectorAll('.rv').forEach(function(el){io.observe(el)});
/* about statement fills in on scroll */
var ab=$('#about'),w=[].slice.call(document.querySelectorAll('#sm i')),raf=0;
function prog(){raf=0;var r=ab.getBoundingClientRect(),t=Math.min(1,Math.max(0,-r.top/(r.height-innerHeight*.9))),n=w.length;w.forEach(function(el,i){var s=i/n*.8,v=Math.min(1,Math.max(0,(t-s)/.2));el.style.opacity=(.14+.86*v).toFixed(3)})}
if(matchMedia('(prefers-reduced-motion: reduce)').matches){w.forEach(function(el){el.style.opacity=1})}else{addEventListener('scroll',function(){if(!raf)raf=requestAnimationFrame(prog)},{passive:true});addEventListener('resize',prog);prog()}
/* cookie choice (analytics only after consent) */
function ga(id){if(!id||window.__ga)return;window.__ga=1;var s=document.createElement('script');s.async=1;s.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id);document.head.appendChild(s);window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',id)}
var ck=$('#ck');$('#ckt').innerHTML=(C.ck||'We use essential storage to remember your choices. With your consent we also use analytics.').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace('Privacy Policy','<a href="/privacy">Privacy Policy</a>');
function set(v){try{localStorage.setItem('ck',v)}catch(e){}ck.hidden=true;if(v==='all')ga(C.ga)}
$('#cke').onclick=function(){set('ess')};$('#cka').onclick=function(){set('all')};$('#cks').onclick=function(){ck.hidden=false};
var v=null;try{v=localStorage.getItem('ck')}catch(e){}if(!v)ck.hidden=false;else if(v==='all')ga(C.ga);
})()</script>`;
}
