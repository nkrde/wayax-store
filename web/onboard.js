/* WayaX web: welcome, sign up and log in flows (same rules as the mobile app) */
(function(){
const $=s=>document.querySelector(s);
const LS={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const css=`
#ob{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;font-family:Inter,system-ui,sans-serif;color:#171829;
 background:radial-gradient(40% 50% at 20% 15%,rgba(124,196,190,.45),transparent 70%),radial-gradient(35% 45% at 85% 20%,rgba(178,150,214,.45),transparent 70%),radial-gradient(50% 40% at 50% 100%,rgba(222,190,160,.35),transparent 70%),#cfd3dc;transition:opacity .35s}
#ob.out{opacity:0;pointer-events:none}
#ob .card{width:400px;max-width:calc(100vw - 32px);background:#fff;border-radius:22px;box-shadow:0 24px 70px rgba(23,24,41,.18);padding:32px;position:relative}
#ob .obbr{display:flex!important;flex-direction:row!important;align-items:center;gap:10px;font:700 20px Sora,Inter,sans-serif}#ob .obbr img{height:30px;width:auto;flex:none}
#ob .bars{display:flex;gap:6px;margin:20px 0 22px}#ob .bars i{flex:1;height:3px;border-radius:2px;background:#e6e8ef}#ob .bars i.on{background:#171829}
#ob h2{font:700 21px/1.25 Sora,Inter,sans-serif;margin:0 0 8px}#ob p.d{font-size:13.5px;line-height:1.6;color:#5f6680;margin:0 0 20px}
#ob label{display:block;font:600 12.5px Inter;margin:0 0 6px}#ob .rq{font-style:normal;color:#e0453a;margin-left:3px}#ob .hint{font-size:11.5px;color:#8a90a6;margin:6px 0 0}
#ob .row{display:flex;gap:8px}#ob .cc{width:62px;height:46px;border-radius:12px;background:#f3f4f8;border:1px solid #e3e6ef;display:flex;align-items:center;justify-content:center;font:600 14px Inter}
#ob input{width:100%;height:46px;border-radius:12px;border:1px solid #d9ddec;padding:0 14px;font:500 15px Inter;outline:none;box-sizing:border-box}#ob input:focus{border-color:#171829;box-shadow:0 0 0 3px rgba(23,24,41,.08)}
#ob input.bad{border-color:#e5484d}#ob .err{color:#e5484d;font-size:12px;margin-top:6px;display:none}#ob .err.on{display:block}
#ob .f{margin-bottom:16px}
#ob .btn{width:100%;height:50px;border-radius:13px;border:0;background:#171829;color:#fff;font:600 15px Inter;cursor:pointer;margin-top:12px}#ob .btn:disabled{background:#8a8c94;cursor:default}
#ob .btn.sec{background:#fff;color:#171829;border:1px solid #d9ddec}
#ob .lnk{display:block;width:100%;background:none;border:0;margin-top:12px;font:600 13px Inter;color:#b7791f;cursor:pointer}#ob .lnk.mut{color:#8a90a6;font-weight:500;font-size:12px}
#ob .g{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;height:48px;border-radius:13px;border:1px solid #d9ddec;background:#fff;font:600 14px Inter;cursor:pointer}
#ob .or{display:flex;align-items:center;gap:10px;font-size:12px;color:#9aa0ad;margin:18px 0 12px}#ob .or:before,#ob .or:after{content:'';flex:1;height:1px;background:#e3e6ef}
#ob .two{display:flex;gap:10px}#ob .two .g{height:42px;font-size:13px}
#ob .acct{display:flex;align-items:center;gap:12px;width:100%;padding:14px;border-radius:16px;border:1.5px solid #e3e6ef;background:#fff;cursor:pointer;text-align:left;margin-bottom:10px}
#ob .acct:hover{border-color:#171829}#ob .av{width:40px;height:40px;border-radius:20px;background:#dceefd;color:#175ea1;display:flex;align-items:center;justify-content:center;font:700 16px Sora}
#ob .acct span.t{flex:1;display:flex;flex-direction:column;font-size:12.5px;color:#5f6680}#ob .acct b{font:600 15px Inter;color:#171829}
#ob .linked{display:flex;align-items:center;gap:12px;padding:14px;border-radius:16px;background:#e7f7ef;border:1px solid #b7e4cc;font-size:12.5px;color:#4b5563}#ob .linked b{display:block;font-size:14px;color:#171829}
#ob .welcome{text-align:center}#ob .welcome .tile{width:92px;height:92px;margin:6px auto 18px;border-radius:24px;background:#0b0b10;display:flex;align-items:center;justify-content:center}#ob .welcome .tile img{width:46px}
#ob .welcome h2{font-size:24px}#ob .demo{position:absolute;top:14px;right:16px;font-size:11px;color:#9aa0ad;background:none;border:0;cursor:pointer}
#ob .dlg{position:absolute;inset:0;border-radius:22px;background:rgba(23,24,41,.4);display:flex;align-items:center;justify-content:center;padding:28px}
#ob .dlg .in{width:100%;background:#fafafc;border-radius:18px;overflow:hidden;text-align:center;padding-top:18px}
#ob .dlg .in b{display:block;font:600 15px Inter;padding:0 16px}#ob .dlg .in p{font-size:12.5px;color:#5f6680;padding:6px 16px 14px;margin:0;line-height:1.5}
#ob .dlg .in button{display:block;width:100%;height:44px;border:0;border-top:1px solid #e3e5ec;background:none;color:#0a6cff;font:500 15px Inter;cursor:pointer}
`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+`
#ob .obtop{display:flex;align-items:center;justify-content:space-between}#ob .stp{font:600 12px Inter;color:#8a90a6}
#ob p.eb{font:600 12px Inter;color:#8a90a6;margin:0 0 6px;letter-spacing:.02em}
#ob .note{text-align:center;font-size:11.5px;color:#8a90a6;margin:10px 0 0}
#ob .vchip{display:inline-flex;align-items:center;gap:6px;background:#e7f7ef;border:1px solid #b7e4cc;color:#166a45;border-radius:99px;padding:5px 12px;font:600 12px Inter;margin:0 0 12px}
#ob .g.pri{background:#171829;color:#fff;border-color:#171829}
#ob .otpo{display:flex;justify-content:space-between;margin-top:10px}#ob .lnk2{background:none;border:0;font:600 12.5px Inter;color:#171829;cursor:pointer;padding:0}#ob .lnk2:disabled{color:#9aa0ad;cursor:default}
#ob .nudge{display:flex;gap:8px;background:#fff4f2;border:1px solid #f5c2bb;color:#8a2d22;border-radius:12px;padding:10px 12px;font-size:12.5px;line-height:1.45;margin:-4px 0 6px}#ob .nudge[hidden],#ob [hidden]{display:none!important}
#ob .lgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:6px}#ob .lg{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:10px 12px;border-radius:12px;border:1.5px solid #e3e6ef;background:#fff;cursor:pointer;text-align:left}#ob .lg b{font:600 15px Inter}#ob .lg span{font-size:11.5px;color:#8a90a6}#ob .lg.on{border-color:#171829;box-shadow:0 0 0 3px rgba(23,24,41,.08)}
#ob .wtag{font-style:normal;font-size:10.5px;font-weight:600;color:#166a45;background:#e7f7ef;border-radius:99px;padding:2px 8px}
#ob .dlg .in button[data-loc="0"]{color:#5f6680}
#ob .gps{flex:none;cursor:pointer;border:1px solid #e3e6ef}#ob .gps:hover{background:#eceef4}
/* roomier, easier to read cards */
#ob .card{width:520px;padding:48px 48px 44px;border-radius:28px;max-height:calc(100vh - 32px);overflow:auto;box-sizing:border-box}
#ob .dlg{border-radius:28px}
@media(min-width:600px){#ob .card{zoom:calc(1 / var(--z,1))}}   /* onboarding shows at full size, not the scaled-down app size */
#ob .obbr{font-size:21px;gap:12px}
#ob .bars{margin:22px 0 26px}
#ob p.eb{font-size:12.5px;margin:0 0 8px}
#ob h2{font-size:25px;margin:0 0 10px}
#ob p.d{font-size:14.5px;line-height:1.6;margin:0 0 24px}
#ob label{font-size:13px;margin:0 0 8px}
#ob .f{margin-bottom:18px}
#ob input{height:52px;font-size:15.5px;padding:0 16px}#ob .cc{height:52px;width:68px;font-size:15px}
#ob .btn{height:54px;font-size:15.5px;border-radius:14px;margin-top:16px}
#ob .g{height:52px;font-size:14.5px;border-radius:14px}
#ob .lnk{font-size:13.5px;margin-top:14px}
#ob .acct{padding:16px 18px;margin-bottom:12px}
#ob .linked{padding:16px 18px}
#ob .lgrid{gap:12px;margin-bottom:8px}
#ob .lg{min-height:76px;justify-content:center;gap:4px;padding:16px 18px;border-radius:14px}
#ob .lg b{font-size:16.5px}#ob .lg span{font-size:12.5px}
#ob .welcome .tile{width:104px;height:104px;border-radius:28px;margin:10px auto 22px}#ob .welcome .tile img{width:52px;height:auto}
#ob .welcome h2{font-size:28px}#ob .welcome p.d{max-width:340px;margin:0 auto 28px}
#ob .demo{top:16px;right:18px}
#ob .or{margin:26px 0 18px;font-size:12.5px}
#ob .two{gap:12px}#ob .two .g{height:52px;font-size:14.5px}#ob #oLp{margin-top:12px}
#ob .acct{border-radius:18px}#ob .av{width:44px;height:44px;border-radius:22px}
#ob .btn+.btn{margin-top:12px}
#ob .note{font-size:12.5px;margin-top:14px}#ob .hint{font-size:12px;margin-top:8px}
#ob.dark{background:#000}
#ob .wst{position:absolute;inset:0;--t0:190px;--t1:190px;--up:-128px}
@media(min-width:600px){#ob .wst{zoom:calc(1 / var(--z,1))}}
#ob .wst-tile{position:absolute;left:50%;top:50%;width:var(--t0);height:var(--t0);transform:translate(-50%,-50%);transition:width .9s cubic-bezier(.2,.8,.2,1) .15s,height .9s cubic-bezier(.2,.8,.2,1) .15s,transform .9s cubic-bezier(.2,.8,.2,1) .15s}
#ob .wst.in .wst-tile{width:var(--t1);height:var(--t1);transform:translate(-50%,-50%) translateY(var(--up))}
#ob .wst-ctas{position:absolute;left:50%;top:calc(50% + 4px);width:380px;max-width:calc(100% - 48px);transform:translate(-50%,24px);opacity:0;display:flex;flex-direction:column;gap:12px;transition:opacity .6s ease .6s,transform .6s ease .6s}
#ob .wst.in .wst-ctas{opacity:1;transform:translate(-50%,0)}
#ob .wst button{height:56px;border-radius:28px;border:0;font:600 15.5px Inter,sans-serif;cursor:pointer;transition:filter .15s}
#ob .wst button:hover{filter:brightness(1.08)}
#ob .wst .wp{background:#fff;color:#171829}#ob .wst .ws{background:#1d1d27;color:#fff;border:1px solid #33334a}
#ob .wst .wk{height:28px;background:none;color:#5f6378;font:500 11.5px Inter,sans-serif;letter-spacing:.3px;margin-top:4px}
/* buttons sit where the next step's main button is (same top and width), the logo follows a little */
@media(min-width:600px){#ob .wst{--up:-80px}#ob .wst-ctas{top:calc(50% + 125px);width:424px}}
@media(min-width:600px) and (max-height:760px){#ob .wst-ctas{width:432px}}
@media(max-width:599px){#ob .wst{--t1:178px;--up:-90px}#ob .wst-ctas{top:auto;bottom:40px}}
#wsp{position:fixed;inset:0;z-index:9600;background:#000;transition:opacity .45s}#wsp.out{opacity:0;pointer-events:none}
#wsp video{width:100%;height:100%;object-fit:cover;display:block}
#wsp .wsk{position:absolute;right:max(24px,env(safe-area-inset-right,0px));bottom:max(22px,env(safe-area-inset-bottom,0px));background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);color:#a7abc0;font:500 13px Inter,sans-serif;height:34px;padding:0 16px;border-radius:17px;cursor:pointer}
#wsp .wsk:hover{color:#fff}
@media(max-width:560px){#ob .card{padding:30px 22px 28px;border-radius:22px}#ob h2{font-size:22px}#ob .welcome h2{font-size:24px}#ob .lg{min-height:68px;padding:14px}}
@media(max-height:760px) and (min-width:561px){#ob .card{padding:34px 44px 30px}#ob .lg{min-height:66px;padding:12px 16px}}
`+'</style>');
const G='<svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.7 13.2l7.8 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.5 5.8c4.4-4 6.8-10 6.8-17.2z"/><path fill="#FBBC05" d="M10.5 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.8-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>';
const LOGO='../assets/ai/logo.svg';
const S={flow:'signup',phone:'',gmail:'',gname:'',name:'',age:'',mail:''};
const ob=document.createElement('div');ob.id='ob';document.body.appendChild(ob);
const bars=n=>'<div class="bars">'+[1,2,3,4,5].map(i=>'<i class="'+(i<=n?'on':'')+'"></i>').join('')+'</div>';
const head=n=>'<div class="obbr"><img src="'+LOGO+'" alt="">WayaX</div>'+(n?bars(n):'<div style="height:22px"></div>');
function card(html){ob.classList.remove('dark');ob.innerHTML='<div class="card">'+html+'</div>';const f=ob.querySelector('input');if(f)setTimeout(()=>f.focus(),60);}
const last=()=>LS.get('wxwLast');

const TILE='../assets/web/splash-tile.png?v=1207d',TILE_IMG=new Image();TILE_IMG.src=TILE;   // load the logo tile early so the welcome page never shows an empty slot
const tileReady=()=>Promise.race([TILE_IMG.decode?TILE_IMG.decode().catch(()=>{}):Promise.resolve(),new Promise(r=>setTimeout(r,2500))]);
function welcome(t0){
 /* same layout as the app: black screen, the logo tile rises, the buttons fade in below it */
 ob.classList.add('dark');
 ob.innerHTML='<div class="wst"><img class="wst-tile" src="'+TILE+'" alt="WayaX" onerror="this.onerror=null;this.src=\'../assets/intro2/cine-tile.jpg\'"><div class="wst-ctas">'+
  '<button type="button" class="wp" id="oNew">Get started, it’s free</button><button type="button" class="ws" id="oHave">I already have an account</button>'+
  '<button type="button" class="wk" id="oDemo">Demo · start fresh</button></div></div>';
 const w=ob.querySelector('.wst');if(t0)w.style.setProperty('--t0',t0+'px');
 requestAnimationFrame(()=>requestAnimationFrame(()=>w.classList.add('in')));
 $('#oNew').onclick=()=>{S.flow='signup';S.gmail='';S.gname='';mobile()};
 $('#oHave').onclick=login;
 $('#oDemo').onclick=()=>{try{localStorage.removeItem('wxwLast');localStorage.removeItem('wxwLangSet')}catch(e){}splash(lang)};
}
/* web splash: the 10 s intro, then the first onboarding step */
function splash(next){
 const W=innerWidth,H=innerHeight,big=Math.max(screen.width,screen.height)*(devicePixelRatio||1)>2200;
 const sp=document.createElement('div');sp.id='wsp';
 sp.innerHTML='<video playsinline webkit-playsinline preload="auto" src="../assets/web/wayax-web-splash-'+(big?'2k':'1080')+'.mp4?v=1207d"></video><button type="button" class="wsk">Skip</button>';
 document.body.appendChild(sp);const v=sp.querySelector('video');v.volume=0.3;   // sound at 30% (70% quieter)
 let done=false;
 const end=()=>{if(done)return;done=true;
  const dw=Math.max(W,H*16/9),k=innerWidth<600?(window.UIZ||1):1;   // tile size in the last frame (video fills the screen)
  if(next===welcome){tileReady().then(()=>{welcome(Math.round(dw*350/2560/k));setTimeout(()=>sp.remove(),80)})}
  else{next();sp.classList.add('out');setTimeout(()=>sp.remove(),500)}};
 v.addEventListener('ended',end);v.addEventListener('error',end);sp.querySelector('.wsk').onclick=e=>{e.stopPropagation();end()};
 sp.addEventListener('pointerdown',()=>{v.muted=false});            // first tap turns the sound on
 v.muted=false;const p=v.play();if(p&&p.catch)p.catch(()=>{v.muted=true;v.play().catch(end)});
 setTimeout(()=>{if(!done&&v.currentTime===0)end()},5000);          // never get stuck on a blank screen
}
const N=6;const step=(n,eb)=>'<div class="obtop"><div class="obbr"><img src="'+LOGO+'" alt="">WayaX</div>'+(n?'<span class="stp">'+n+' of '+N+'</span>':'')+'</div>'+(n?'<div class="bars">'+Array.from({length:N},(_,i)=>'<i class="'+(i<n?'on':'')+'"></i>').join('')+'</div>':'<div style="height:22px"></div>')+(eb?'<p class="eb">'+eb+'</p>':'');
const MAIL='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>';
const fmt=p=>'+91 '+p.replace(/(\d{5})(\d{5})/,'$1 $2');
let tick=0;function timer(id){clearInterval(tick);let t=30;const el=$(id);const paint=()=>{if(!el)return;el.disabled=t>0;el.textContent=t>0?'Resend in 00:'+String(t).padStart(2,'0'):'Resend code'};paint();tick=setInterval(()=>{t--;paint();if(t<=0)clearInterval(tick)},1000);}
/* language: same first step as the app (after the intro video) */
function lang(){
 const L=[['English','English'],['हिन्दी','Hindi'],['ગુજરાતી','Gujarati'],['मराठी','Marathi'],['ਪੰਜਾਬੀ','Punjabi'],['ಕನ್ನಡ','Kannada'],['தமிழ்','Tamil'],['తెలుగు','Telugu']];
 let cur='English';try{cur=localStorage.getItem('wxLang')||'English'}catch(e){}
 card(step(0,'Your language')+'<h2>Choose your language</h2><p class="d">You can change this later in the menu.</p><div class="lgrid">'+L.map(([n,e])=>'<button class="lg'+(e===cur?' on':'')+'" data-l="'+e+'"><b>'+n+'</b><span>'+e+'</span></button>').join('')+'</div><button class="btn" id="oLg">Continue</button>');
 ob.querySelectorAll('.lg').forEach(x=>x.onclick=()=>{cur=x.dataset.l;ob.querySelectorAll('.lg').forEach(y=>y.classList.toggle('on',y===x))});
 $('#oLg').onclick=()=>{try{localStorage.setItem('wxLang',cur)}catch(e){}LS.set('wxwLangSet',1);const ll=$('#langL'),f=L.find(x=>x[1]===cur);if(ll&&f)ll.textContent=f[0];welcome()};
}
function mobile(){
 const su=S.flow==='signup';
 card(step(su?1:0,su?'Secure your account':'Welcome back')+'<h2>'+(su?'What’s your mobile number?':'Log in with your mobile number')+'</h2><p class="d">'+(su?'We’ll send a one-time password to verify that it’s really you.':'Enter the number linked to your WayaX account. We’ll send you a one-time password.')+'</p>'+
 '<div class="f"><label for="oPh">Mobile number<em class="rq">*</em></label><div class="row"><span class="cc">+91</span><input id="oPh" inputmode="numeric" placeholder="98765 43210" maxlength="11"></div><p class="err" id="oPe">Enter your mobile number</p><p class="hint">Standard charges may apply.</p></div>'+
 '<button class="btn" id="oSend">Send OTP</button><button class="lnk mut" id="oBack">Back</button>');
 const i=$('#oPh'),b=$('#oSend');i.oninput=()=>{i.value=i.value.replace(/\D/g,'').slice(0,10);i.classList.remove('bad');$('#oPe').classList.remove('on')};
 const go=()=>{if(i.value.length!==10){i.classList.add('bad');$('#oPe').textContent=i.value?'Invalid phone number. Check the digits and country code.':'Enter your mobile number';$('#oPe').classList.add('on');return}S.phone=i.value;otp()};b.onclick=go;i.onkeydown=e=>{if(e.key==='Enter')go()};
 $('#oBack').onclick=su?welcome:login;
}
function codeStep(o){
 card(step(o.n,o.eb)+'<h2>'+o.t+'</h2><p class="d">'+o.d+'</p>'+
 '<div class="f"><input id="oC" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="••••••" style="letter-spacing:8px;font-size:18px;text-align:center" aria-label="6-digit code"><p class="err" id="oCe">'+o.err+'</p>'+
 '<div class="otpo"><button class="lnk2" id="oEd">'+o.edit+'</button><button class="lnk2" id="oRs" disabled>Resend in 00:30</button></div><p class="hint">Use the latest code, or request a new one. Any 6 digits work in this demo, except 000000.</p></div>'+
 '<button class="btn" id="oV" disabled>'+o.btn+'</button>'+(o.note?'<p class="note">'+o.note+'</p>':''));
 timer('#oRs');
 const i=$('#oC'),b=$('#oV');i.oninput=()=>{i.value=i.value.replace(/\D/g,'').slice(0,6);b.disabled=i.value.length!==6;i.classList.remove('bad');$('#oCe').classList.remove('on')};
 const go=()=>{if(b.disabled)return;if(i.value==='000000'){i.classList.add('bad');$('#oCe').classList.add('on');return}clearInterval(tick);o.ok()};
 b.onclick=go;i.onkeydown=e=>{if(e.key==='Enter')go()};$('#oEd').onclick=()=>{clearInterval(tick);o.back()};
 $('#oRs').onclick=()=>{i.value='';b.disabled=true;timer('#oRs');window.toast&&toast(o.resent)};
}
function otp(){
 const su=S.flow==='signup';
 codeStep({n:su?2:0,eb:su?'Verify your number':'Secure log in',t:'Enter your verification code',d:'We sent a 6-digit OTP to '+fmt(S.phone)+'.',err:'Incorrect OTP. Check the code and try again.',edit:'Edit number',btn:su?'Verify &amp; continue':'Verify &amp; log in',note:su?'Next, link your email.':'',resent:'A new OTP is on its way.',back:mobile,ok:()=>su?linkMail():done(true)});
}
/* Link your email: Gmail or any mail (the app adds Apple on iPhone) */
function linkMail(){
 card(step(3,'Stay in the loop')+'<div class="vchip">✓ '+fmt(S.phone)+' verified</div><h2>Link your email</h2><p class="d">For account updates and important messages from WayaX. Gmail also gives you one-tap log in.</p>'+
 '<button class="g pri" id="oGm">'+G+'Continue with Gmail</button><button class="g" id="oMl" style="margin-top:10px">'+MAIL+'Continue with Mail</button><p class="note">Next, your name and age.</p>');
 $('#oGm').onclick=()=>pick('link');$('#oMl').onclick=()=>email();
}
function email(){
 const lg=S.flow==='mail';
 card(step(lg?0:3,lg?'Welcome back':'Stay in the loop')+'<h2>'+(lg?'Log in with your email':'What’s your email address?')+'</h2><p class="d">'+(lg?'Enter the email linked to your WayaX account. We’ll send you a 6-digit code.':'Add your email for account updates and important messages from WayaX.')+'</p>'+
 '<div class="f"><label for="oEm">Email address<em class="rq">*</em></label><input id="oEm" type="email" autocomplete="email" spellcheck="false" placeholder="you@example.com" maxlength="80" value="'+(S.mail||'')+'"><p class="err" id="oEe">Enter your email</p><p class="hint">Your email won’t be shown on your profile.</p></div>'+
 '<button class="btn" id="oEb">Continue</button>'+(lg?'':'<p class="note">Next, verify your email.</p>')+'<button class="lnk mut" id="oEbk">Back</button>');
 const i=$('#oEm');i.oninput=()=>{i.classList.remove('bad');$('#oEe').classList.remove('on')};
 const go=()=>{const v=i.value.trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)){i.classList.add('bad');$('#oEe').textContent=v?'Enter a valid email address':'Enter your email';$('#oEe').classList.add('on');return}S.mail=v;eotp()};
 $('#oEb').onclick=go;i.onkeydown=e=>{if(e.key==='Enter')go()};$('#oEbk').onclick=lg?login:linkMail;
}
function eotp(){
 const lg=S.flow==='mail';
 codeStep({n:lg?0:4,eb:'Verify your email',t:'Enter the code from your email',d:'We sent a 6-digit code to '+S.mail+'.',err:'Incorrect code. Check your email and try again.',edit:'Edit email',btn:lg?'Verify &amp; log in':'Verify &amp; continue',note:lg?'':'Next, we’ll get to know you better.',resent:'A new code is on its way.',back:email,ok:()=>{if(lg){done(true);return}about()}});
}
/* Gmail: the real Google account chooser when a Google client ID is set (meta google-client-id in index.html), the demo chooser otherwise */
const GCID=(document.querySelector('meta[name="google-client-id"]')||{}).content||'';
function pick(mode){ if(GCID) googlePick(mode); else demoPick(mode); }
function googlePick(mode){
 const run=()=>{try{
  const tc=google.accounts.oauth2.initTokenClient({client_id:GCID,scope:'openid email profile',prompt:'select_account',
   callback:r=>{if(!r||!r.access_token){window.toast&&toast('Google sign-in was cancelled.');return}
    fetch('https://www.googleapis.com/oauth2/v3/userinfo',{headers:{Authorization:'Bearer '+r.access_token}}).then(x=>x.json())
     .then(u=>{if(!u||!u.email)throw 0;chosen(mode,u.given_name||u.name||'',u.email)})
     .catch(()=>{window.toast&&toast('Couldn’t read your Google account. Try again.')})},
   error_callback:()=>{}});
  tc.requestAccessToken();
 }catch(e){demoPick(mode)}};
 if(window.google&&google.accounts&&google.accounts.oauth2)return run();
 const sc=document.createElement('script');sc.src='https://accounts.google.com/gsi/client';sc.async=true;sc.onload=run;sc.onerror=()=>demoPick(mode);document.head.appendChild(sc);
}
function chosen(mode,name,mail){
 if(mode==='link'){S.gmail=mail;S.mail=mail;S.gname=name;about();return}
 const l=last(),known=(l&&l.gmail)||'rahul@gmail.com';
 if(mail===known||GCID&&l&&l.gmail===mail){S.name=(l&&l.name)||name||'Rahul';done(true);return}
 card(step(0)+'<h2>No WayaX account for this Gmail</h2><p class="d">'+mail.replace(/[<>&]/g,'')+' isn’t linked to an account. Log in with your mobile number, then link Gmail from Profile.</p><button class="btn" id="oNp">Log in with phone OTP</button><button class="btn sec" id="oNs">Sign up instead</button><button class="lnk mut" id="oNc">Cancel</button>');
 $('#oNp').onclick=()=>{S.flow='login';mobile()};$('#oNs').onclick=()=>{S.flow='signup';S.gmail='';mobile()};$('#oNc').onclick=login;
}
function demoPick(mode){
 const A=[['Rahul','rahul@gmail.com'],['Rahul Work','rahul.work@gmail.com']];
 card('<div class="obbr" style="font-size:16px">'+G+'<span>Choose an account</span></div><p class="d" style="margin:6px 0 18px">to continue to WayaX</p>'+
 A.map((a,k)=>'<button class="acct" data-k="'+k+'"><span class="av">R</span><span class="t"><b>'+a[0]+'</b>'+a[1]+'</span>'+(mode==='login'&&k===0?'<em class="wtag">WayaX account</em>':'')+'</button>').join('')+'<button class="lnk mut" id="oPc">Cancel</button>');
 ob.querySelectorAll('.acct').forEach(b=>b.onclick=()=>{const a=A[+b.dataset.k];chosen(mode,a[0].replace(/ Work$/,''),a[1])});
 $('#oPc').onclick=mode==='link'?linkMail:login;
}
/* name and age, with the minimum-age state (18+) */
function about(){
 card(step(5,'A little about you')+'<h2>Your name and age</h2><p class="d">We use these to personalise WayaX and check that you’re eligible to join.</p>'+
 '<div class="f"><label for="oN">Name<em class="rq">*</em></label><input id="oN" placeholder="Your name" maxlength="40" value="'+(S.gname||'')+'"><p class="hint" id="oNh">'+(S.gname?'From your Google account. You can change it.':'What should we call you?')+'</p><p class="err" id="oNe">Enter your name</p></div>'+
 '<div class="f"><label for="oA">Age<em class="rq">*</em></label><div class="row"><input id="oA" inputmode="numeric" maxlength="3" placeholder="Your age"><span class="cc" style="width:auto;padding:0 14px;font-weight:500;color:#5f6680">years</span></div><p class="hint">Enter your age in completed years.</p><p class="err" id="oAe">Enter your age</p></div>'+
 '<div class="nudge" id="oNg" hidden>You can’t continue setup yet. Entered it by mistake? Review your age.</div>'+
 '<button class="btn" id="oAb">Continue</button><button class="lnk" id="oSup" hidden>Contact support</button><p class="note" id="oAn">Next, we’ll ask to use your location.</p>');
 const n=$('#oN'),a=$('#oA'),b=$('#oAb');let under=false;
 const clear=()=>{under=false;[a,n].forEach(x=>x.classList.remove('bad'));$('#oAe').classList.remove('on');$('#oNe').classList.remove('on');$('#oNg').hidden=true;$('#oSup').hidden=true;b.textContent='Continue';$('#oAn').textContent='Next, we’ll ask to use your location.'};
 n.oninput=()=>{$('#oNh').textContent='What should we call you?';clear()};a.oninput=()=>{a.value=a.value.replace(/\D/g,'').slice(0,3);clear()};if(S.gname)setTimeout(()=>a.focus(),80);
 const go=()=>{if(under){clear();a.select();a.focus();return}
  let bad=0;if(n.value.trim().length<2){n.classList.add('bad');$('#oNe').classList.add('on');bad=1}
  const v=+a.value;if(!a.value||v<1||v>110){a.classList.add('bad');$('#oAe').textContent=a.value?'Enter a valid age':'Enter your age';$('#oAe').classList.add('on');bad=1}
  if(bad)return;
  if(v<18){under=true;a.classList.add('bad');$('#oAe').textContent='You don’t meet the minimum age requirement.';$('#oAe').classList.add('on');$('#oNg').hidden=false;$('#oSup').hidden=false;b.textContent='Review my age';$('#oAn').textContent='Need help? We’re here for you.';a.blur();return}
  S.name=n.value.trim().replace(/^./,c=>c.toUpperCase());S.age=a.value;loc()};
 b.onclick=go;a.onkeydown=e=>{if(e.key==='Enter')go()};$('#oSup').onclick=()=>window.toast&&toast('Support chat is coming soon. Write to us at support@thewaya.com.');
}
/* city: the browser's own location prompt (next to the address bar); if allowed, the nearest city fills in */
const CITIES=[['Mumbai',19.076,72.877],['Delhi',28.614,77.209],['Bengaluru',12.972,77.594],['Hyderabad',17.385,78.487],['Ahmedabad',23.023,72.571],['Chennai',13.083,80.271],['Kolkata',22.573,88.364],['Pune',18.520,73.857],['Jaipur',26.912,75.787],['Surat',21.170,72.831],['Lucknow',26.847,80.947],['Kanpur',26.449,80.332],['Nagpur',21.146,79.088],['Indore',22.720,75.858],['Thane',19.218,72.978],['Bhopal',23.260,77.413],['Visakhapatnam',17.687,83.219],['Patna',25.594,85.138],['Vadodara',22.307,73.181],['Ghaziabad',28.669,77.454],['Ludhiana',30.901,75.857],['Agra',27.177,78.008],['Nashik',19.998,73.790],['Noida',28.535,77.391],['Gurugram',28.459,77.027],['Chandigarh',30.733,76.779],['Coimbatore',11.017,76.956],['Kochi',9.931,76.267],['Thiruvananthapuram',8.524,76.937],['Mysuru',12.296,76.639],['Rajkot',22.303,70.802],['Navi Mumbai',19.033,73.030],['Goa',15.491,73.828],['Bhubaneswar',20.296,85.825],['Guwahati',26.144,91.736],['Dehradun',30.317,78.032],['Raipur',21.251,81.630],['Ranchi',23.344,85.310],['Amritsar',31.634,74.872],['Varanasi',25.318,82.974],['Madurai',9.925,78.120],['Vijayawada',16.506,80.648],['Jodhpur',26.239,73.024],['Udaipur',24.585,73.712],['Mangaluru',12.915,74.856],['Aurangabad',19.876,75.343],['Jabalpur',23.181,79.986],['Gwalior',26.218,78.183],['Kozhikode',11.259,75.780],['Srinagar',34.084,74.797]];
window.WXNEAR=(a,b)=>nearCity(a,b);
function nearCity(lat,lon){let best=null,bd=1e9;CITIES.forEach(([n,a,o])=>{const dx=(o-lon)*Math.cos(lat*Math.PI/180),dy=a-lat,d=Math.sqrt(dx*dx+dy*dy)*111;if(d<bd){bd=d;best=n}});return bd<=80?best+', India':''}
function loc(){
 card(step(6,'Make it local')+'<h2>Where are you based?</h2><p class="d">Your city helps WayaX bring you more relevant news, insights and recommendations.</p>'+
 '<div class="f"><label for="oCt">City or town<em class="rq">*</em></label><div class="row"><input id="oCt" placeholder="e.g. Mumbai, India" maxlength="60"><button type="button" class="cc gps" id="oGps" title="Use my location" aria-label="Use my location"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#171829" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="7.5"/></svg></button></div><p class="err" id="oCte">Enter your city to continue</p><p class="hint" id="oCh">Only your city is needed, not your exact address.</p></div>'+
 '<button class="btn" id="oCb">Continue</button><p class="note">Next, you’re in.</p>');
 const c=$('#oCt'),h=$('#oCh'),HINT=h.textContent;c.oninput=()=>{c.classList.remove('bad');$('#oCte').classList.remove('on')};
 const ask=manual=>{
  if(!navigator.geolocation){if(manual)h.textContent='This browser can’t share location. Type your city instead.';return}
  h.textContent='Asking your browser for your location…';
  navigator.geolocation.getCurrentPosition(p=>{const n=nearCity(p.coords.latitude,p.coords.longitude);
    if(n){c.value=n;c.classList.remove('bad');$('#oCte').classList.remove('on');h.textContent='Filled from your location. You can change it.'}
    else{h.textContent='We couldn’t match a city near you. Type it in.';c.focus()}},
   e=>{h.textContent=e&&e.code===1?'Location is off for this site. Type your city, or allow location from the icon in the address bar.':HINT;c.focus()},
   {enableHighAccuracy:false,timeout:12000,maximumAge:600000});
 };
 $('#oGps').onclick=()=>ask(true);
 setTimeout(()=>ask(false),350);   // the browser shows its own permission prompt near the address bar
 const go=()=>{if(!c.value.trim()){c.classList.add('bad');$('#oCte').classList.add('on');return}S.city=c.value.trim();done(false)};$('#oCb').onclick=go;c.onkeydown=e=>{if(e.key==='Enter')go()};
}
function login(){
 const l=last();S.flow='login';
 card(step(0,'Welcome back')+'<h2>Log in to WayaX</h2><p class="d">Pick up where you left off.</p>'+
 (l?'<button class="acct" id="oSaved"><span class="av">'+(l.name||'R')[0]+'</span><span class="t"><b>Continue as '+(l.name||'Rahul')+'</b>+91 '+(l.phone||'98765 43210').replace(/^(\d{2})\d{3}\s?\d{2}(\d{3})$/,'$1••• ••$2')+' · last used here</span><span style="color:#9aa0ad;font-size:18px">›</span></button><button class="lnk mut" id="oOther" style="margin-top:0">Not you? Use another account</button>':'')+
 '<div class="or">or log in with</div><div class="two"><button class="g" id="oLg">'+G+'Google</button><button class="g" id="oLm">'+MAIL+'Mail</button></div><button class="g" id="oLp">Phone OTP</button>'+
 '<button class="lnk" id="oLn">New to WayaX? Sign up</button><button class="lnk mut" id="oLb">Back</button>');
 if(l){$('#oSaved').onclick=()=>{S.name=l.name||'Rahul';done(true)};$('#oOther').onclick=mobile;}
 $('#oLg').onclick=()=>pick('login');$('#oLm').onclick=()=>{S.flow='mail';S.mail='';email()};$('#oLp').onclick=mobile;$('#oLn').onclick=()=>{S.flow='signup';S.gmail='';S.gname='';mobile()};$('#oLb').onclick=welcome;
}
function setName(nm){const hi=$('#hi');if(hi)hi.textContent=nm?'X, '+nm:'X';const a=$('#acmName');if(a)a.textContent=nm||'Guest';const v=$('#acmAva');if(v)v.textContent=(nm||'G')[0];}
function done(back){
 const l=last()||{};const nm=S.name||l.name||'Rahul';
 LS.set('wxwLast',{name:nm,phone:S.phone||l.phone||'9876543210',gmail:S.gmail||l.gmail||''});LS.set('wxwIn',1);
 if(!back){ /* sign-up details fill Edit profile (email from Google or Mail) */
  const ph=(S.phone||'').replace(/^(\d{5})(\d{5})$/,'$1 $2'),u=Object.assign(LS.get('wxWebUser')||{},{name:nm,age:S.age||'',phone:ph||'98765 43210',email:S.mail||S.gmail||'',city:S.city||''});
  LS.set('wxWebUser',u);if(window.WXST){Object.assign(window.WXST,u)}}
 setName(nm);ob.classList.add('out');setTimeout(()=>ob.remove(),400);
 setTimeout(()=>window.toast&&toast(back?'Welcome back, '+nm:'Welcome, '+nm+' · 3 free AI questions a day for 3 days'),500);
}
/* logout returns to the welcome screen */
const lo=document.getElementById('loYes');if(lo)lo.onclick=()=>{try{const k=localStorage.getItem('wxwLast');localStorage.clear();if(k)localStorage.setItem('wxwLast',k)}catch(e){}location.reload()};
/* start */
if(LS.get('wxwIn')){ob.remove();const l=last();if(l)setName(l.name)}else splash(LS.get('wxwLangSet')?welcome:lang);
window.WXWEB={welcome:()=>{try{localStorage.removeItem('wxwIn')}catch(e){}document.body.appendChild(ob);ob.classList.remove('out');welcome()}};
})();
