/* ===== WayaX plans & AI usage on the web =====
   Same state, presets, rules and copy as the app (preview.html "Plans & AI usage flows"),
   laid out for the web: sidebar widget, third-screen pages, centred popups, banner over the search bar. */
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const KEY = 'wxWebPlan';
  const PRESETS = {
    trial:{plan:'trial',day:1,used:0,pct:0}, trial80:{plan:'trial',day:3,used:2,pct:67}, trial100:{plan:'trial',day:3,used:3,pct:100}, trialEnded:{plan:'ended',day:3,used:3,pct:100},
    quarterly:{plan:'quarterly',pct:31}, yearly:{plan:'yearly',pct:62}, yearlyLimit:{plan:'yearly',pct:100},
    yearlyTopup:{plan:'yearly',pct:100,pack:200,tuUsed:122}, combo:{plan:'combo',pct:31}, lapsed:{plan:'lapsed',pct:0}, none:{plan:'none',pct:0}
  };
  const DEMO = [['trial','Free · day 1, 0 of 3 used'],['trial80','Free · 2 of 3 used (banner)'],['trial100','Free · today’s 3 used'],['trialEnded','Free · 3 free days over (locked)'],['nextday','Free · move to the next day'],
    ['quarterly','Migrated · Believer Quarterly'],['yearly','WayaX · Yearly'],['yearlyLimit','WayaX · monthly limit hit'],['yearlyTopup','WayaX · top-up in use'],
    ['combo','Combo · Equity + FnO'],['lapsed','Lapsed Believer'],['none','No plan'],['push','Monthly reset · push notification']];
  // the app's three user flows (preview.html START): new user, migrated subscriber, WayaX user
  const START = { new:{ plan:'trial', day:1, used:0, pct:0, welcome:1 }, migration:{ plan:'quarterly', pct:2, upgraded:1 }, pro:{ plan:'yearly', pct:31 } };
  const FLOWS = [['new','New user','Free for 3 days: 3 AI questions a day'],['migration','Migrated subscriber','Existing Believer, plan now includes WayaX AI'],['pro','Full WayaX user','Yearly plan, 31% of this month used']];
  let firstRun = false;
  let S = load();
  function load(){ try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.plan) return s; } catch (e) {} firstRun = true; return Object.assign({ answers:0 }, START.new); }
  function save(){ try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  const PAID = { quarterly:1, yearly:1, combo:1 };
  const isPaid = () => !!PAID[S.plan], ownTopup = () => isPaid() && S.pack > 0, hasTopup = () => ownTopup() && S.auto !== false;  // top-ups: separate from the plan, used only when switched on, valid to plan end + 7 days
  const total = () => !hasTopup() ? Math.min(100, Math.round(S.pct)) : Math.min(100, Math.round((100 + (S.tuUsed || 0)) / (100 + S.pack) * 100));
  const atLimit = () => (S.plan === 'trial' && (S.used || 0) >= 3) || (isPaid() && S.pct >= 100 && !(hasTopup() && (S.tuUsed || 0) < S.pack));
  const blocked = () => atLimit() || ['ended','lapsed','none'].includes(S.plan);
  const PLANS = { quarterly:['Quarterly','₹4,500','Believer till 30 Jan 2027','Paid ₹4,500 on 30 Oct 2026'], yearly:['Yearly','₹6,500','Believer till 30 Aug 2027','Paid ₹6,500 on 30 Aug 2026'],
    combo:['Combo Plan','₹15,000','Believer till 30 Aug 2027','Paid ₹15,000 on 30 Aug 2026'] };
  const tone = () => hasTopup() ? ['#19b7ac','#cbf5ef'] : atLimit() ? ['#edb168','#fae6d0'] : ['#a05ec8','#ecd3fd'];
  const C = 2 * Math.PI;
  let pack = 200, xSel = null, xApps = { eq:1 }, cycle = 'yearly';
  function ring(size, sw, pct, fg, bg, r){ r = r || (size - sw) / 2; const L = C * r, off = L * (1 - Math.max(0, Math.min(100, pct)) / 100);
    return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}"><circle cx="${size/2}" cy="${size/2}" r="${r}" stroke="${bg}" stroke-width="${sw}"/>`
      + (pct > 0 ? `<circle cx="${size/2}" cy="${size/2}" r="${r}" stroke="${fg}" stroke-width="${sw}" stroke-dasharray="${L}" stroke-dashoffset="${off}"/>` : '') + '</svg>'; }
  function ringW(size, sw, pct, fg, bg){ const r = (size - sw) / 2, L = C * r, off = L * (1 - Math.max(0, Math.min(100, pct)) / 100);
    return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" style="transform:rotate(-90deg)"><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${bg}" stroke-width="${sw}"/>`
      + (pct > 0 ? `<circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${fg}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${off}"/>` : '') + '</svg>'; }
  /* ---------- sidebar: plan button + usage widget ---------- */
  function paintSide(){
    const trial = S.plan === 'trial', noplan = !isPaid() && !trial, [fg, bg] = tone(), t = total();
    const val = noplan ? '—' : hasTopup() ? '+' + Math.round(S.pack - (S.tuUsed || 0)) + '%' : t + '%';
    const sub = noplan ? (S.plan === 'ended' ? 'Free questions are over' : S.plan === 'lapsed' ? 'Plan ended' : 'No active plan') : trial ? (atLimit() ? 'Free · used up today' : `Free · ${100 - total()}% left today`) : hasTopup() ? 'Using top-up' : atLimit() ? 'Limit reached · resets ' + RM() : 'Resets '+RM();
    const cls = hasTopup() ? 'tu' : atLimit() ? 'full' : t >= 80 ? 'warn' : '';
    const dl = Math.max(0, 3 - (S.day || 1)), planL = trial ? [dl ? 'Free · ends ' + dd(-dl) : 'Free · last day today','Subscribe'] : isPaid() ? [`Believer · ${PLANS[S.plan][0]}`,'Manage'] : ['Become a Waya Believer','Subscribe'];
    $('.qfull').innerHTML = `<div class="wu ${cls}"><span class="wu-r">${ringW(40, 5, noplan ? 0 : t, fg, noplan ? '#3a3a44' : 'rgba(255,255,255,.1)')}<b>${val}</b></span>
      <span class="wu-t"><b>AI Usage${noplan ? '<em>See Plans</em>' : ''}</b><span>${sub}</span></span><img class="wu-c" src="fx/chev-right-nav.svg" alt=""></div>
      <div class="wu-p"><span>${planL[0]}</span><b>${planL[1]} ›</b></div>`;
    const ringOn = (S.answers || 0) > 0 || S.shown;
    $('.qmini').innerHTML = ringOn ? `${ringW(44, 4, noplan ? 0 : t, fg, 'rgba(255,255,255,.1)')}<b>${val}</b>` : `${ringW(44, 4, 0, fg, 'rgba(255,255,255,.1)')}<b style="opacity:.6">AI</b>`;
    $('.qmini').title = 'AI Usage · ' + sub;
    $$('.wcount');
  }

  /* ---------- pages and sheets: the app's own templates (preview.html) ---------- */
  const MO=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const RD=()=>{const d=new Date();d.setDate(d.getDate()+1);return d.getDate()+' '+MO[d.getMonth()]};
  const RM=()=>{const d=new Date();return '1 '+MO[(d.getMonth()+1)%12]};
  const dd = (n, y) => { const d = new Date(); d.setDate(d.getDate() - n); return d.getDate() + ' ' + MO[d.getMonth()] + (y ? ' ' + d.getFullYear() : ''); };   // n days ago (negative: ahead)
  const sh = $('#wxSheet');
  function sheet(html, ns){ sh.classList.toggle('ns', !!ns); sh.innerHTML = '<button class="shx" data-close aria-label="Close">✕</button>' + html; $('#wxSheetHost').classList.add('on'); }
  const NSART={"sub": "<div aria-hidden=\"true\" style=\"position: absolute; inset: 0 0 auto 0; height: 330px; background: radial-gradient(60% 70% at 12% 8%, #8b7bff 0%, rgba(139,123,255,0) 62%), radial-gradient(55% 60% at 92% 4%, #ff9ec0 0%, rgba(255,158,192,0) 60%), radial-gradient(70% 60% at 58% 62%, #7de8da 0%, rgba(125,232,218,0) 62%), repeating-linear-gradient(135deg, rgba(255,255,255,0.22) 0 1px, rgba(255,255,255,0) 1px 14px), #cfc6ff; -webkit-mask-image: linear-gradient(#000 35%, rgba(0,0,0,0) 100%); mask-image: linear-gradient(#000 35%, rgba(0,0,0,0) 100%)\"></div><div aria-hidden=\"true\" style=\"position: absolute; inset: 0 0 auto 0; height: 260px; background: radial-gradient(rgba(255,255,255,0.6) 1px, rgba(255,255,255,0) 1.6px) 0 0 / 18px 18px; -webkit-mask-image: linear-gradient(#000 20%, rgba(0,0,0,0) 90%); mask-image: linear-gradient(#000 20%, rgba(0,0,0,0) 90%)\"></div>", "unl": "<div aria-hidden=\"true\" style=\"position: absolute; inset: 0 0 auto 0; height: 340px; background: radial-gradient(60% 70% at 14% 8%, #6d8bff 0%, rgba(109,139,255,0) 62%), radial-gradient(55% 60% at 90% 6%, #b07cff 0%, rgba(176,124,255,0) 60%), radial-gradient(70% 60% at 50% 70%, #8fe3ff 0%, rgba(143,227,255,0) 62%), repeating-conic-gradient(from 0deg at 50% 120%, rgba(255,255,255,0.16) 0deg 3deg, rgba(255,255,255,0) 3deg 12deg), #b9c4ff; -webkit-mask-image: linear-gradient(#000 35%, rgba(0,0,0,0) 100%); mask-image: linear-gradient(#000 35%, rgba(0,0,0,0) 100%)\"></div>", "ren": "<div aria-hidden=\"true\" style=\"position: absolute; inset: 0 0 auto 0; height: 330px; background: radial-gradient(60% 70% at 10% 8%, #ff7aa8 0%, rgba(255,122,168,0) 62%), radial-gradient(55% 60% at 92% 8%, #ffb86b 0%, rgba(255,184,107,0) 60%), radial-gradient(70% 60% at 52% 66%, #d6a4ff 0%, rgba(214,164,255,0) 62%), repeating-linear-gradient(0deg, rgba(255,255,255,0.18) 0 1px, rgba(255,255,255,0) 1px 16px), repeating-linear-gradient(90deg, rgba(255,255,255,0.18) 0 1px, rgba(255,255,255,0) 1px 16px), #ffc4d8; -webkit-mask-image: linear-gradient(#000 35%, rgba(0,0,0,0) 100%); mask-image: linear-gradient(#000 35%, rgba(0,0,0,0) 100%)\"></div>", "top": "<div aria-hidden=\"true\" style=\"position: absolute; inset: 0 0 auto 0; height: 330px; background: radial-gradient(60% 70% at 10% 6%, #3dd6c3 0%, rgba(61,214,195,0) 62%), radial-gradient(55% 60% at 94% 8%, #7cc4ff 0%, rgba(124,196,255,0) 60%), radial-gradient(70% 60% at 50% 70%, #c6f5a8 0%, rgba(198,245,168,0) 62%), repeating-radial-gradient(circle at 80% 0%, rgba(255,255,255,0.25) 0 1px, rgba(255,255,255,0) 1px 18px), #b6ece4; -webkit-mask-image: linear-gradient(#000 35%, rgba(0,0,0,0) 100%); mask-image: linear-gradient(#000 35%, rgba(0,0,0,0) 100%)\"></div>", "wel": "<div aria-hidden=\"true\" style=\"position: absolute; inset: 0 0 auto 0; height: 340px; background: radial-gradient(60% 70% at 12% 8%, #ffd25e 0%, rgba(255,210,94,0) 62%), radial-gradient(55% 60% at 92% 6%, #8ef0b9 0%, rgba(142,240,185,0) 60%), radial-gradient(70% 60% at 50% 66%, #ffaf7a 0%, rgba(255,175,122,0) 62%), repeating-conic-gradient(from 0deg at 50% 50%, rgba(255,255,255,0.2) 0deg 4deg, rgba(255,255,255,0) 4deg 15deg), #ffe6a6; -webkit-mask-image: linear-gradient(#000 35%, rgba(0,0,0,0) 100%); mask-image: linear-gradient(#000 35%, rgba(0,0,0,0) 100%)\"></div>", "gst": "<div aria-hidden=\"true\" style=\"position: absolute; inset: 0 0 auto 0; height: 330px; background: radial-gradient(60% 70% at 8% 10%, #ffb37a 0%, rgba(255,179,122,0) 62%), radial-gradient(55% 60% at 92% 6%, #c9a6ff 0%, rgba(201,166,255,0) 60%), radial-gradient(70% 60% at 55% 66%, #ffd86b 0%, rgba(255,216,107,0) 62%), repeating-linear-gradient(45deg, rgba(255,255,255,0.2) 0 1px, rgba(255,255,255,0) 1px 12px), #ffd9c2; -webkit-mask-image: linear-gradient(#000 35%, rgba(0,0,0,0) 100%); mask-image: linear-gradient(#000 35%, rgba(0,0,0,0) 100%)\"></div>"};
  const NSIC={"sub": "<div style=\"width: 76px; height: 76px; border-radius: 24px; background: #ffffff; box-shadow: 0 16px 40px rgba(76,56,201,0.28); display: flex; align-items: center; justify-content: center\"><svg width=\"36\" height=\"36\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#6c5ce7\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 3l1.9 4.6L18.5 9l-4.6 1.9L12 15.5l-1.9-4.6L5.5 9l4.6-1.4z\"/><path d=\"M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z\"/></svg></div>", "unl": "<div style=\"width: 76px; height: 76px; border-radius: 24px; background: #ffffff; box-shadow: 0 16px 40px rgba(59,91,219,0.28); display: flex; align-items: center; justify-content: center\"><svg width=\"34\" height=\"34\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#3b5bdb\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"5\" y=\"11\" width=\"14\" height=\"10\" rx=\"2\"/><path d=\"M8 11V8a4 4 0 0 1 7.5-2\"/></svg></div>", "ren": "<div style=\"width: 76px; height: 76px; border-radius: 24px; background: #ffffff; box-shadow: 0 16px 40px rgba(190,24,93,0.25); display: flex; align-items: center; justify-content: center\"><svg width=\"34\" height=\"34\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#db2777\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 12a9 9 0 0 1 15.5-6.2L21 8\"/><path d=\"M21 3v5h-5\"/><path d=\"M21 12a9 9 0 0 1-15.5 6.2L3 16\"/><path d=\"M3 21v-5h5\"/></svg></div>", "top": "<div style=\"width: 76px; height: 76px; border-radius: 24px; background: #ffffff; box-shadow: 0 16px 40px rgba(15,118,110,0.28); display: flex; align-items: center; justify-content: center\"><svg width=\"34\" height=\"34\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#0f9e8f\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M13 2L4 14h7l-1 8 9-12h-7z\"/></svg></div>", "wel": "<div style=\"width: 76px; height: 76px; border-radius: 24px; background: #ffffff; box-shadow: 0 16px 40px rgba(161,98,7,0.28); display: flex; align-items: center; justify-content: center\"><svg width=\"36\" height=\"36\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#d99a0b\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"9\" r=\"6\"/><path d=\"M8.5 14L7 22l5-3 5 3-1.5-8\"/></svg></div>", "gst": "<div style=\"width: 76px; height: 76px; border-radius: 24px; background: #ffffff; box-shadow: 0 16px 40px rgba(180,83,9,0.25); display: flex; align-items: center; justify-content: center\"><svg width=\"34\" height=\"34\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#e07a1f\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"10\" cy=\"8\" r=\"4\"/><path d=\"M3 21a7 7 0 0 1 14 0\"/><path d=\"M19 8v6M16 11h6\"/></svg></div>"};
  NSART.mig = '<div aria-hidden="true" style="position: absolute; inset: 0 0 auto 0; height: 340px; background: radial-gradient(60% 70% at 10% 8%, #b49bff 0%, rgba(180,155,255,0) 62%), radial-gradient(55% 60% at 92% 4%, #7fe7dc 0%, rgba(127,231,220,0) 60%), radial-gradient(70% 60% at 50% 70%, #f6a6d6 0%, rgba(246,166,214,0) 62%), repeating-conic-gradient(from 0deg at 50% 50%, rgba(255,255,255,0.2) 0deg 4deg, rgba(255,255,255,0) 4deg 15deg), #e6ddff; -webkit-mask-image: linear-gradient(#000 35%, rgba(0,0,0,0) 100%); mask-image: linear-gradient(#000 35%, rgba(0,0,0,0) 100%)"></div>'; NSIC.mig = '<div style="width: 76px; height: 76px; border-radius: 24px; background: #ffffff; box-shadow: 0 16px 40px rgba(91,69,214,0.28); display: flex; align-items: center; justify-content: center"><img src="../assets/ob/wayax-logo.svg" alt="" style="width:34px;height:auto"></div>';
  const closeSheet = () => $('#wxSheetHost').classList.remove('on');
  $('#wxSheetHost').addEventListener('click', e => { if (e.target.id === 'wxSheetHost') closeSheet(); });
  const openPro = () => openView('xpl'), goPlan = () => openView('plan'), goUsage = () => openView('aiu');
  const chev = c => `<svg viewBox="0 0 8 14" fill="none"><path d="M1 1l6 6-6 6" stroke="${c||'#9aa0ad'}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const star = c => `<svg viewBox="0 0 24 24" fill="none"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" stroke="${c||'#171829'}" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
  const tick = '<svg viewBox="0 0 18 18" fill="none"><path d="M3.5 9.5l3.5 3.5 7.5-8" stroke="#1f9d6b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const back = '<svg viewBox="0 0 14 14" fill="none"><path d="M7 2L2 7l5 5M12 2L7 7l5 5" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const gauge = '<svg class="wu-ic" viewBox="0 0 24 24" fill="none"><path d="M4 16a8 8 0 1 1 16 0" stroke="#5f6680" stroke-width="1.8" stroke-linecap="round"/><path d="M12 16l3.5-4.5" stroke="#5f6680" stroke-width="1.8" stroke-linecap="round"/></svg>';

  const tiles = (on) => `<div class="wx-tiles">
      <button data-pack="67"${on===67?' class="on"':''}><span class="k">+67%</span><span class="v">₹99</span><span class="d">Base pack</span></button>
      <button data-pack="200"${on===200?' class="on"':''}><span class="mp">MOST POPULAR</span><span class="k">+200%</span><span class="v">₹199</span><span class="d">3× the ₹99 pack</span><span class="sv">Save 33%</span></button>
      <button data-pack="670"${on===670?' class="on"':''}><span class="k">+670%</span><span class="v">₹499</span><span class="d">10× the ₹99 pack</span><span class="sv">Save 50%</span></button></div><p class="wx-carry" style="margin:10px 2px 0;font:400 11.5px/16px Inter,sans-serif;color:#5f6680">↻ Anything left over moves to your next plan or top-up.</p>`;
  function buyBlock(onPlan){
    if (hasTopup() && !onPlan) return `<div class="wx-row"><h3 style="font-size:16px">Top-ups</h3><small>Valid till 14 Mar</small></div>
      <div class="wx-buy tu"><div class="h">Top-up in use<small>+${S.pack}% pack</small></div><p>WayaX is using your top-up.</p><p>Your monthly limit is used up.</p>${bar()}
      <div class="mt"><span>+${S.pack}% top-up bought 14 Feb</span><span>Valid till 14 Mar</span></div></div>
      <div class="wx-row wx-tg"><span>Use top-ups at limit</span><i class="${S.auto !== false ? '' : 'off'}" data-auto2></i></div>`;
    return `<div class="wx-row"><h3 style="font-size:16px">Buy AI Top Ups</h3><small>${onPlan ? 'AI Usage' : 'Valid till your subscription ends'}</small></div>
      <div class="wx-buy"><div class="h">No top-up yet<small>Balance 0%</small></div>${onPlan ? '' : '<p>Used only after your monthly limit runs out.</p>'}${tiles(200)}</div>`;
  }
  const tbar = () => { const u = S.pack ? Math.round(Math.min(S.pack, S.tuUsed || 0) / S.pack * 100) : 0; return `<div class="wx-ub"><div class="h"><span>Used ${u}%</span><em>Left ${100 - u}%</em></div><div class="tr"><i style="width:${u}%"></i></div></div>`; };
  const bar = () => `<div class="wx-ub"><div class="h"><span>Used ${total()}%</span><em>Left ${100 - total()}%</em></div><div class="tr"><i style="width:${total()}%"></i></div></div>`;
  function renderPlan(){
    // Plan pages · every plan state (canvas "Active plan · …" frames)
    const el = $('#plan'), lapsed = S.plan === 'lapsed', none = !isPaid() && !lapsed, tu = hasTopup(), full = S.pct >= 100;
    const P = PLANS[S.plan] || PLANS.quarterly, pp = Math.min(100, Math.round(S.pct || 0));
    const chip = (t,bg,c) => `<span style="align-self:flex-start;font:700 11px Inter,sans-serif;letter-spacing:1.2px;padding:6px 10px;border-radius:99px;background:${bg};color:${c}">${t}</span>`;
    const row = (l,v) => `<div style="display:flex;justify-content:space-between;font:400 14px Inter,sans-serif;padding-top:10px;border-top:1px solid #eef0f4"><span style="color:#6b7080">${l}</span><b style="font-weight:600;color:#171829">${v}</b></div>`;
    const usage = `<b data-go="aiu" style="display:flex;justify-content:space-between;align-items:center;padding-top:12px;border-top:1px solid #e3d6f2;font:600 15px Inter,sans-serif;color:#5b45d6;cursor:pointer">View AI usage<span>›</span></b>`;
    const CRD = { 67:'400', 200:'1,200', 670:'4,020' };
    const tile = (v,pr,l,sv,pop) => `<button data-topup="${v}" class="tu-t" style="position:relative;flex:1;border:2px solid ${pop ? 'rgba(20,184,166,.18)' : '#e3e5ec'};border-radius:14px;background:#fff;padding:18px 6px 12px;display:flex;flex-direction:column;align-items:center;gap:5px;font-family:Inter,sans-serif;color:#171829;transition:border-color .2s">${pop ? '<span style="position:absolute;top:-10px;left:50%;transform:translateX(-50%);background:#14b8a6;color:#fff;font:700 9px Inter,sans-serif;padding:3px 7px;border-radius:6px;white-space:nowrap">MOST POPULAR</span>' : ''}<span style="font:600 12px Inter,sans-serif;color:#0f766e">+${v}%</span><b style="font:700 20px Sora,sans-serif">${pr}</b><span style="font-size:11px;color:#6b7080">${l}</span>${sv ? `<span style="font:600 11px Inter,sans-serif;color:#0f766e;background:#e3f6f3;padding:3px 6px;border-radius:6px">${sv}</span>` : '<span style="height:21px"></span>'}<span style="margin-top:6px;width:calc(100% - 12px);height:30px;border-radius:15px;border:1px solid #d9dce6;display:flex;align-items:center;justify-content:center;font:600 12.5px Inter,sans-serif;color:#171829">Buy</span></button>`;
    const tiles = `<div style="display:flex;gap:8px;padding-top:6px">${tile(67,'₹99','Base pack','',0)}${tile(200,'₹199','3× ₹99 pack','Save 33%',1)}${tile(670,'₹499','10× ₹99 pack','Save 50%',0)}</div>`;
    const note = `<span style="font:400 12px Inter,sans-serif;color:#4b5060">Unused credits get rolled over. Valid till your subscription ends.</span>`;
    const card = (h,bd,bg) => `<section style="background:${bg};border:1.5px solid ${bd};border-radius:22px;padding:18px;display:flex;flex-direction:column;gap:12px">${h}</section>`;
    let hd, body, cta;
    if (none) {
      hd = ['WayaX','Calls, AI and portfolio tools'];
      body = chip('NO PLAN','#eceef3','#4b5060') + card(`<b style="font:700 20px Sora,sans-serif;color:#171829">You don’t have a plan yet</b><span style="font:400 14px Inter,sans-serif;color:#4b5060">Get Waya research calls and WayaX AI with WayaX.</span>`,'#e6e8ef','#fff');
      cta = ['Subscribe to WayaX','data-pro'];
    } else if (lapsed) {
      hd = ['Your plan has ended','Renew to keep your benefits'];
      body = chip('PLAN · ENDED','#fdecec','#b42318') + card(`<div style="display:flex;flex-direction:column;gap:6px"><b style="font:700 22px Sora,sans-serif;color:#171829">Quarterly</b><span style="font:400 14px Inter,sans-serif;color:#4b5060">Ended 1 Dec 2026</span><span style="font:400 14px Inter,sans-serif;color:#4b5060">WayaX and AI are paused</span></div>${row('Last paid','₹4,500 on 30 Oct 2026')}${usage}`,'#f3c7c3','#fff8f7')
        + (S.pack > 0 ? chip('TOP-UPS','#e3f6f3','#0f766e') + card(`<div style="display:flex;justify-content:space-between"><b style="font:700 16px Inter,sans-serif">${Math.max(0, 100 - Math.round((S.tuUsed || 0) / S.pack * 100))}% top-up saved</b><span style="font-size:13px;color:#6b7080">Till 26 Mar</span></div><span style="font-size:13px;color:#4b5060">Renew to use it again.</span>${note}`,'#9fe3d9','#f6fdfc') : '');
      cta = ['Renew plan','data-renew'];
    } else {
      hd = ['You’re a Waya Believer','Enjoy your benefits'];
      const col = full ? '#e0912b' : '#2e98ed';
      // plan colours match Explore plans: Quarterly blue, Yearly peach, Combo lavender [bg, border, divider, link]
      const th = S.plan === 'yearly' ? ['#fff','#f1c58f','#f3e3cc','#8a5a12'] : S.plan === 'combo' ? ['#fff','#d9c3f0','#ece2f7','#6b3fa0'] : ['#fff','#6cb0ef','#d6e8f9','#1f5f99'];
      const apps = S.plan === 'combo' ? `<div style="display:flex;gap:8px"><span style="font:600 12px Inter,sans-serif;padding:6px 10px;border-radius:99px;background:#fff;border:1px solid #e2cdf3">Waya Equity</span><span style="font:600 12px Inter,sans-serif;padding:6px 10px;border-radius:99px;background:#fff;border:1px solid #e2cdf3">Waya FnO</span></div>` : '';
      const u = tu ? Math.min(100, Math.round((S.tuUsed || 0) / S.pack * 100)) : 0;
      body = chip('ACTIVE PLAN','#e3f0fc','#1f5f99') + card(`<div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><div style="display:flex;flex-direction:column;gap:6px"><b style="font:700 22px Sora,sans-serif;color:#171829">${S.plan === 'combo' ? 'Combo Yearly' : P[0]}</b><span style="font:400 14px Inter,sans-serif;color:#4b5060">${P[2]}</span>${full ? '<span style="font:400 14px Inter,sans-serif;color:#4b5060">Monthly limit reached</span>' : ''}<span style="font:400 14px Inter,sans-serif;color:#4b5060">AI resets ${RM()}</span></div>
          <div style="flex:none;width:96px;height:96px;border-radius:50%;background:conic-gradient(${col} 0 ${pp}%,#eef0f4 ${pp}% 100%);display:flex;align-items:center;justify-content:center"><div style="width:76px;height:76px;border-radius:50%;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center"><b style="font:700 20px Sora,sans-serif;color:#171829">${pp}%</b><span style="font-size:10px;color:#6b7080">used</span></div></div></div>
          ${apps}${row('Paid', P[3].replace(/^Paid /,''))}${row('Top-up', tu ? '+' + S.pack + '% pack, ' + (S.auto === false ? 'paused' : full ? 'in use' : 'ready') : 'None')}${usage.replace('#e3d6f2', th[2]).replace('color:#5b45d6', 'color:' + th[3])}`.replace(/border-top:1px solid #eef0f4/g, 'border-top:1px solid ' + th[2]), th[1], th[0])
        + chip('TOP-UPS','#e3f6f3','#0f766e')
        + card(tu ? `<div style="display:flex;justify-content:space-between"><b style="font:700 16px Inter,sans-serif">+${S.pack}% pack ${full && S.auto !== false ? 'in use' : 'ready'}</b><span style="font-size:13px;color:#6b7080">Till 7 Nov 2027</span></div><div style="display:flex;justify-content:space-between"><b style="font-size:14px">${u}% used</b><b style="font-size:14px;color:#0f766e">${100 - u}% left</b></div><div style="height:10px;border-radius:5px;background:#e3f6f3;display:flex"><span style="width:${u}%;border-radius:5px;background:#14b8a6"></span></div><span style="font-size:13px;color:#4b5060">Add more any time.</span>${tiles}${note}`
            : `<div style="display:flex;justify-content:space-between"><b style="font:700 16px Inter,sans-serif">No top-up yet</b><span style="font-size:13px;color:#6b7080">Balance 0%</span></div><span style="font-size:13px;color:#4b5060">Can use after your monthly limit.</span>${tiles}${note}`,'#9fe3d9','#f6fdfc');
      cta = ['Renew plan','data-pro'];
    }
    el.innerHTML = `<header class="wx-hd ctr"><button class="wx-bk" aria-label="Back">${back}</button><h1>${hd[0]}</h1><p>${hd[1]}</p></header>
      <div class="wx-sheet pl" style="background:#f4f5f9;gap:14px;padding-bottom:calc(110px + var(--sb, 0px))">${body}
        <button data-pro style="display:flex;justify-content:space-between;align-items:center;padding:16px 18px;border-radius:18px;background:#fff;border:1.5px solid #e6e8ef;font:600 16px Inter,sans-serif;color:#171829">Explore all plans<span>›</span></button>
      </div><div class="wx-ft"><button ${cta[1]}>${cta[0]}</button></div>`;
  }


  /* ---------- 4 · AI Usage page (Figma 1220:4675, 1227:6045 top-up in use, 1220:4917 chat sheet) ---------- */
  const AU = {
    chip:(t,bg,c)=>`<span style="font:700 11px Inter,sans-serif;letter-spacing:1.2px;padding:6px 10px;border-radius:99px;background:${bg};color:${c}">${t}</span>`,
    card:(h,st)=>`<section style="background:#fff;border-radius:22px;padding:18px;display:flex;flex-direction:column;gap:12px;${st||''}">${h}</section>`,
    top:(l,r)=>`<div style="align-self:stretch;display:flex;justify-content:space-between;align-items:center">${l}<span style="font:400 12px Inter,sans-serif;color:#6b7080">${r}</span></div>`,
    ring:(p,col)=>`<div style="width:188px;height:188px;border-radius:50%;background:conic-gradient(${col} 0 ${p}%,#ececf3 ${p}% 100%);display:flex;align-items:center;justify-content:center"><div style="width:152px;height:152px;border-radius:50%;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px"><b style="font:700 40px Sora,sans-serif;color:#171829">${p}%</b><span style="font:400 14px Inter,sans-serif;color:#6b7080">used</span></div></div>`,
    btn:(t,a,dark)=>`<button ${a} style="display:flex;align-items:center;justify-content:center;height:44px;border-radius:14px;${dark?'background:#171829;color:#fff;border:0':'background:#fff;border:1.5px solid #d9dce6;color:#171829'};font:600 14px Inter,sans-serif">${t}</button>`,
    row:(d,s,v,c)=>`<div style="display:flex;justify-content:space-between;align-items:center;padding:12px 0;border-top:1px solid #eef0f4"><span style="display:flex;flex-direction:column;gap:2px"><b style="font:700 14px Inter,sans-serif;color:#171829">${d}</b><span style="font:400 12px Inter,sans-serif;color:#6b7080">${s}</span></span><b style="font:700 14px Inter,sans-serif;color:${c||'#5b45d6'}">${v}</b></div>`
  };
  function renderUsage(){
    const el = $('#aiu'), trial = S.plan === 'trial', lapsed = S.plan === 'lapsed', own = S.pack > 0, on = true;
    if (!trial && !lapsed && !isPaid()) { openView('xpl'); return; }
    const pp = Math.min(100, Math.round(S.pct)), C2 = AU;
    let plan, tu = '', hist;
    if (trial) {
      plan = C2.card(C2.top(C2.chip('FREE · TODAY','#e3f0fc','#1f5f99'),'Resets '+RD()) + `<div style="align-self:center">${C2.ring(pp, pp >= 100 ? '#e0912b' : '#2e98ed')}</div><p style="margin:0;text-align:center;font:600 16px Inter,sans-serif;color:#171829">${100 - pp}% left today</p>`, 'align-items:stretch')
        + C2.card(C2.top(C2.chip('WAYAX','#fff3dc','#8a5a12'),'') + `<b style="font:600 16px Inter,sans-serif;color:#171829">${atLimit() ? 'Keep asking today' : 'Unlimited questions every month'}</b>` + C2.btn('Subscribe','data-sub',1));
      hist = [[dd(0) + ' · Today', (S.used||0) + ' of 3 questions', pp + '%'], [dd(1),'3 of 3 questions','100%'], [dd(2),'1 of 3 questions','33%']];
    } else if (lapsed) {
      plan = C2.card(C2.top(C2.chip('PLAN · ENDED','#fdecec','#b42318'),'Ended 1 Dec') + `<b style="font:600 16px Inter,sans-serif;color:#171829">Renew to get your monthly limit back</b>` + C2.btn('Renew plan','data-renew',1));
      hist = [[dd(0) + ' · Today','Nifty outlook · top-up','15%'],[dd(1),'HDFC Bank check · top-up','30%'],[dd(4),'My portfolio review · plan','9%']];
    } else {
      const nm = S.plan === 'combo' ? 'COMBO' : PLANS[S.plan][0].toUpperCase(), full = pp >= 100;
      plan = C2.card(C2.top(C2.chip('PLAN · ' + nm,'#e3f0fc','#1f5f99'),'Resets '+RM()) + `<div style="align-self:center">${C2.ring(pp, full ? '#e0912b' : '#2e98ed')}</div><p style="margin:0;text-align:center;font:600 16px Inter,sans-serif;color:#171829">${full ? 'Monthly limit reached' : (100 - pp) + '% left this month'}</p>`);
      hist = [[dd(0) + ' · Today','ICICI Bank deep dive' + (own && full ? ' · top-up' : ''),'4%'],[dd(1),'Stock ideas for the month','6%'],[dd(4),'My portfolio review','9%'],[dd(8),'Nifty outlook','3%']];
    }
    if (!trial) {
      if (own) { const used = Math.min(S.pack, Math.round(S.tuUsed || 0)), u = Math.round(used / S.pack * 100), inUse = on && (S.pct >= 100 || lapsed);
        tu = C2.card(C2.top(C2.chip('TOP-UPS · ' + (on ? (inUse ? 'IN USE' : 'READY') : 'PAUSED'),'#e3f6f3','#0f766e'), lapsed ? '5 days left' : '+' + S.pack + '% pack')
          + `<div style="display:flex;justify-content:space-between"><b style="font:700 15px Inter,sans-serif">${u}% used</b><b style="font:700 15px Inter,sans-serif;color:#0f766e">${100 - u}% left</b></div><div style="height:10px;border-radius:5px;background:#e3f6f3"><div style="width:${u}%;height:10px;border-radius:5px;background:#14b8a6"></div></div>`
          + `<p style="margin:0;font:400 13.5px/1.45 Inter,sans-serif;color:#6b7080">Top-up will only be used after your monthly limit is exhausted.</p>`
          + `<p style="margin:0;font:400 12px Inter,sans-serif;color:#6b7080">${lapsed ? 'Usable till 8 Dec' : on ? 'Valid till your subscription ends' : 'Saved for later. Valid till your subscription ends'}</p>`, 'border:2px solid #9fe3d9'); }
      else if (!lapsed) tu = pp >= 100
        ? C2.card(C2.top(C2.chip('TOP-UPS','#e3f6f3','#0f766e'),'None yet') + `<p style="margin:0;font:600 16px Inter,sans-serif;color:#171829">Keep asking with a top-up</p><p style="margin:0;font:400 13.5px/1.45 Inter,sans-serif;color:#6b7080">Top-up will only be used after your monthly limit is exhausted.</p>` + C2.btn('Buy a top-up','data-topup',1), 'border:2px solid #9fe3d9')
        : `<span style="align-self:flex-start;font:700 11px Inter,sans-serif;letter-spacing:1.2px;padding:6px 10px;border-radius:99px;background:#e3f6f3;color:#0f766e">TOP-UPS</span><div style="background:#fff;border:0;border-radius:22px;padding:18px;display:flex;flex-direction:column;gap:12px"><div style="display:flex;justify-content:space-between;align-items:baseline"><b style="font:700 16px Inter,sans-serif;color:#171829">No top-up yet</b><span style="font-size:13px;color:#6b7080">Balance 0%</span></div><span style="font-size:13px;color:#4b5060">Can use after your monthly limit.</span><div style="display:flex;gap:8px;padding-top:6px"><button type="button" data-topup="67" class="tu-t" style="position:relative;flex:1;min-width:0;border:2px solid #e3e5ec;border-radius:14px;background:#fff;padding:18px 4px 12px;display:flex;flex-direction:column;align-items:center;gap:4px;font-family:Inter,sans-serif;cursor:pointer"><span style="font:600 12px Inter,sans-serif;color:#0f766e">+67%</span><b style="font:700 20px Sora,Inter,sans-serif;color:#171829">₹99</b><span style="font-size:11px;color:#6b7080">Base pack</span><span style="height:21px"></span><span style="margin-top:auto;width:calc(100% - 12px);height:30px;border-radius:15px;border:1px solid #d9dce6;display:flex;align-items:center;justify-content:center;font:600 12.5px Inter,sans-serif;color:#171829">Buy</span></button><button type="button" data-topup="200" class="tu-t" style="position:relative;flex:1;min-width:0;border:2px solid rgba(20,184,166,.18);border-radius:14px;background:#fff;padding:18px 4px 12px;display:flex;flex-direction:column;align-items:center;gap:4px;font-family:Inter,sans-serif;cursor:pointer"><span style="position:absolute;top:-10px;left:50%;transform:translateX(-50%);background:#14b8a6;color:#fff;font:700 9px Inter,sans-serif;padding:3px 7px;border-radius:6px;white-space:nowrap">MOST POPULAR</span><span style="font:600 12px Inter,sans-serif;color:#0f766e">+200%</span><b style="font:700 20px Sora,Inter,sans-serif;color:#171829">₹199</b><span style="font-size:11px;color:#6b7080">3× ₹99 pack</span><span style="font:600 11px Inter,sans-serif;color:#0f766e;background:#e3f6f3;padding:3px 6px;border-radius:6px">Save 33%</span><span style="margin-top:auto;width:calc(100% - 12px);height:30px;border-radius:15px;border:1px solid #d9dce6;display:flex;align-items:center;justify-content:center;font:600 12.5px Inter,sans-serif;color:#171829">Buy</span></button><button type="button" data-topup="670" class="tu-t" style="position:relative;flex:1;min-width:0;border:2px solid #e3e5ec;border-radius:14px;background:#fff;padding:18px 4px 12px;display:flex;flex-direction:column;align-items:center;gap:4px;font-family:Inter,sans-serif;cursor:pointer"><span style="font:600 12px Inter,sans-serif;color:#0f766e">+670%</span><b style="font:700 20px Sora,Inter,sans-serif;color:#171829">₹499</b><span style="font-size:11px;color:#6b7080">10× ₹99 pack</span><span style="font:600 11px Inter,sans-serif;color:#0f766e;background:#e3f6f3;padding:3px 6px;border-radius:6px">Save 50%</span><span style="margin-top:auto;width:calc(100% - 12px);height:30px;border-radius:15px;border:1px solid #d9dce6;display:flex;align-items:center;justify-content:center;font:600 12.5px Inter,sans-serif;color:#171829">Buy</span></button></div><span style="font-size:12px;color:#4b5060">Unused credits get rolled over. Valid till your subscription ends.</span></div>`;
    }
    const hc = '#1f5f99';
    el.innerHTML = `<header class="wx-hd ctr"><button class="wx-bk" aria-label="Back">${back}</button><h1>AI Usage</h1><p>${trial ? 'Your free questions' : lapsed ? 'Your plan has ended' : 'Your monthly limit'}</p></header>
      <div class="wx-sheet pl" style="background:#f4f5f9;padding-bottom:calc(40px + var(--sb, 0px));gap:12px">${plan}${tu}
        ${C2.card(`<span style="align-self:flex-start;font:700 11px Inter,sans-serif;letter-spacing:1.2px;padding:6px 10px;border-radius:99px;background:#eceef3;color:#4b5060">USAGE HISTORY</span><div>${hist.map(h => C2.row(h[0], h[1], h[2], / top-up/.test(h[1]) ? '#0f766e' : hc)).join('')}</div>`, 'gap:8px;padding-bottom:6px')}
      </div>`;
  }

  const qIc = '<svg width="26" height="26" viewBox="0 0 26 26"><circle cx="13" cy="6" r="4" fill="#3c87c7"/><circle cx="6" cy="13" r="4" fill="#6bb6f3"/><circle cx="20" cy="13" r="4" fill="#6bb6f3"/><circle cx="13" cy="20" r="4" fill="#3c87c7"/></svg>';
  const yIc = '<svg width="26" height="26" viewBox="0 0 26 26"><circle cx="13" cy="6" r="4" fill="#a5651d"/><circle cx="6" cy="13" r="4" fill="#edb168"/><circle cx="20" cy="13" r="4" fill="#edb168"/><circle cx="13" cy="20" r="4" fill="#a5651d"/></svg>';
  const wck = '<svg viewBox="0 0 16 16" fill="none"><path d="M3 8.5l3.2 3.2L13 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function renderExplore(){
    const el = $('#xpl'); const has = S.plan === 'trial' || isPaid(), P = PLANS[S.plan]; el.classList.toggle('ns', !has);
    if (xSel == null) xSel = S.plan === 'yearly' ? 'yearly' : (S.plan === 'quarterly' || S.plan === 'trial') ? 'quarterly' : '';
    const cur = '';   // Explore plans lists plans only: no current plan, no top-ups
    const pl = (k, c, ic, n, m, pr) => `<button class="xp-pl ${c}${xSel === k ? ' on' : ''}" data-pl="${k}"><span class="ic">${ic}</span><span class="tx"><b>${n}</b>Recommendations + AI<span>${m}</span></span><span class="pr">${pr}</span></button>`;
    const ap = (k, img, n, p, o, bt, rt) => `<button class="xp-ap${xApps[k] ? ' on' : ''}" data-ap="${k}"><img src="${img}" alt=""><span class="n">${n}</span><span class="p">${p}</span><s>${o}</s><span class="ck" style="color:${xApps[k] ? '#fff' : '#8a4baf'}">${wck}</span><span class="bt">${bt}</span><span class="rt">${rt} Rated ★★★★★</span></button>`;
    el.innerHTML = `<header class="wx-hd ctr"><button class="wx-bk" aria-label="Back">${back}</button><h1>Explore plans</h1></header>
      <div class="wx-sheet" style="gap:20px">${cur}
        <div style="display:flex;flex-direction:column;gap:16px"><h3 class="xp-h">WayaX plans</h3>${pl('quarterly','q',qIc,'Quarterly','3 months','₹2500')}${pl('yearly','y',yIc,'Yearly','12 months','₹4500')}</div>
        <div style="display:flex;flex-direction:column;gap:16px"><h3 class="xp-h" style="padding:0 11px">What WayaX includes</h3><div class="xp-inc">${['Waya research calls: today, weekly, open and exited','WayaX AI: company questions, stock ideas, Waya Score','Portfolio review and rebalancing','Financial model from your Excel'].map(x => `<div>${tick}${x}</div>`).join('')}</div></div>
        <div class="xp-cb"><div class="xp-cbx"><h4>Combo Yearly plans</h4><div><div class="p1">Pick 2 or 3 apps</div><div class="p2">the more you add, the less each costs</div></div>
          <div class="xp-apps">${ap('eq','../assets/apps/icon.svg','Waya Equity','₹3,000','₹4,500','Current App','4.5')}${ap('fno','../assets/apps/icon-mcx.svg','Waya FnO','₹5,000','₹20,000','INSTALL','4.7')}${ap('mcx','../assets/apps/icon-mcx.svg','Waya MCX','₹7,500','₹12,000','INSTALL','3.7')}</div>
          <div class="nt">Note: A minimum of 2 subscriptions is required to create a Combo Yearly Plan. If Waya Equity Basic is already subscribed, Equity will be pre-selected automatically when creating the Combo Plan.</div></div></div>
      </div><div class="wx-ft"><button data-cta>${S.plan === 'trial' ? 'Subscribe' : 'Upgrade / Renew'}</button></div>`;
  }
  const NSC = { mig:['#5b45d6','#faf8ff','#ede7fc'], sub:['#6c5ce7','#f6f3ff','#efeaff'], unl:['#3b5bdb','#f1f4ff','#e8edff'], ren:['#db2777','#fff1f6','#ffe4ee'], top:['#0f766e','#effbf9','#e3f6f3'], wel:['#b7791f','#fffaf0','#fdf0d5'] };
  function nsheet(k, body){ const c = NSC[k]; sheet(`<div class="ns-art">${NSART[k]}</div><div class="ns-in" style="--ac:${c[0]};--acb:${c[1]};--tb:${c[2]}"><div class="ic">${NSIC[k]}</div>${body}</div>`, 1); }
  const nsck = a => '<div class="ns-ck">' + a.map(x => `<div><i>✓</i>${x}</div>`).join('') + '</div>';
  const nspl = () => `<div class="ns-pl"><button data-cy="quarterly"${cycle==='quarterly'?' class="on"':''}><span>Quarterly</span><b>₹4,500</b></button><button data-cy="yearly"${cycle==='yearly'?' class="on"':''}><span>Yearly · best value</span><b>₹6,500</b></button></div>`;
  function openProSheet(kind){
    kind = kind || (S.plan === 'ended' ? 'ended' : S.plan === 'lapsed' ? 'lapsed' : (S.plan === 'trial' && atLimit()) ? 'daily' : 'pro');
    const pr = cycle === 'yearly' ? '₹6,500' : '₹4,500';
    if (kind === 'ended') nsheet('unl', `<h2 class="ns-t">Your free questions are over</h2><p class="ns-s">Please subscribe to WayaX for unlimited questions + In-house A-Grade Research for Swing trades and Multibaggers!</p>${nsck(['Monthly AI limit','Swing, Multibagger, Baskets, PMS','Alerts on new calls'])}${nspl()}<button class="ns-cta" data-buy="${cycle}">Subscribe to WayaX</button><button class="ns-sec" data-all>See all plans</button>`);
    else if (kind === 'lapsed') nsheet('ren', `<h2 class="ns-t">Your plan has ended</h2><p class="ns-s">Renew to get your monthly limit back.</p>${nspl()}<button class="ns-cta" data-buy="${cycle}">Renew · ${pr}</button><button class="ns-sec" data-close>Not now</button>`);
    else nsheet('sub', `<h2 class="ns-t">${kind === 'daily' ? 'You’ve used today’s free questions' : 'Get WayaX'}</h2><p class="ns-s">Get WayaX for a full monthly limit.</p>${nsck(['Monthly AI limit','Every In House call','Top-ups when you need more'])}${nspl()}<button class="ns-cta" data-buy="${cycle}">Subscribe · ${pr}</button><button class="ns-sec" data-close>Not now</button>`);
    sh.dataset.kind = kind;
  }
  function openTopups(p){
    pack = p || pack;
    const row = (k, l, d, pr) => `<button class="ns-op${pack===k?' on':''}" data-pk="${k}"><span>${l}<small>${d}</small></span><b>${pr}</b></button>`;
    const pr = { 67:'₹99', 200:'₹199', 670:'₹499' }[pack];
    nsheet('top', `<h2 class="ns-t">Add a top-up</h2><p class="ns-s">Can use after your monthly limit.</p>${row(67,'+67%','400 credits · base pack','₹99')}${row(200,'+200%','1,200 credits · most popular · save 33%','₹199')}${row(670,'+670%','4,020 credits · save 50%','₹499')}
      <p class="ns-n">Valid till your subscription ends</p><button class="ns-cta" data-pay>Pay ${pr}</button><button class="ns-sec" data-close>Not now</button>`);
    sh.dataset.kind = 'topup';
  }
  function openTopTray(p){
    pack = p;
    const d = { 67:['₹99','Base pack','','400'], 200:['₹199','3× ₹99 pack','Save 33%','1,200'], 670:['₹499','10× ₹99 pack','Save 50%','4,020'] }[p];
    const ln = { 67:'+67% gives you about two-thirds of your 600 monthly credits.', 200:'+200% gives you 2× your 600 monthly credits.', 670:'+670% gives you about 6.7× your 600 monthly credits.' }[p];
    sheet(`<h3>+${p}% top-up</h3><p class="sm" style="margin:0 0 12px">${ln}</p><div class="ls"><div><span>Price</span><b>${d[0]}</b></div><div><span>Credits</span><b>${d[3]} credits</b></div><div><span>Pack</span><b>${d[1]}${d[2] ? ' · ' + d[2] : ''}</b></div><div><span>Use</span><b>After your monthly limit</b></div><div><span>Valid</span><b>Till your subscription ends</b></div></div>
      <p class="sm">Unused credits get rolled over.</p><button class="cta" data-pay>Buy top-up · ${d[0]}</button>`);
    sh.dataset.kind = 'topup';
  }
  function openWelcome(){
    const till = dd(S.plan === 'quarterly' ? -91 : -365, 1), nm = PLANS[S.plan] ? PLANS[S.plan][0] : 'Yearly';
    nsheet('wel', `<h2 class="ns-t">You’re a Waya Believer</h2><p class="ns-s">WayaX is active.</p><div class="ns-ls"><div><span>Plan</span><b>${nm}</b></div><div><span>AI limit resets</span><b>${RM()}</b></div><div><span>Believer till</span><b>${till}</b></div></div><button class="ns-cta" data-close>Start asking</button>`);
    sh.dataset.kind = 'welcome';
  }
  function openUpgraded(){   // migration: existing Believers get WayaX AI in their plan
    const P = PLANS[S.plan] || PLANS.quarterly;
    nsheet('mig', `<span style="align-self:center;font:700 11px Inter,sans-serif;letter-spacing:1.2px;padding:6px 10px;border-radius:99px;background:rgba(255,255,255,.75);color:#171829;margin-top:14px">NEW IN YOUR PLAN</span>`.replace('','') + `<h2 class="ns-t">Your plan now includes WayaX AI</h2><p class="ns-s">You’re a Waya Believer.<br>Ask anything about stocks, right here.</p>
      <div class="ns-ls" style="background:#faf8ff;border-color:#e4dcfb"><div><span>Plan</span><b>${P[0]}</b></div><div style="border-color:#ede7fc"><span>Believer till</span><b>${P[2].replace('Believer till ','')}</b></div><div style="border-color:#ede7fc"><span>WayaX AI</span><b>Monthly limit included</b></div></div>
      <span style="align-self:center;display:flex;align-items:center;gap:8px;font:600 14px Inter,sans-serif;color:#15803d;background:#dcfce7;padding:8px 14px;border-radius:99px;margin-top:4px"><svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8.5l3.2 3.2L13 5" stroke="#15803d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Nothing to pay today</span>
      <button class="ns-cta" data-close>Try WayaX AI</button><button class="ns-sec" data-mplan style="color:#5b45d6;font-weight:600">View my plan</button>`);
    sh.dataset.kind = 'upgraded';
  }
  const QS = { 'Nifty outlook':[['Is Nifty in a bull phase?','Mon 11:30','0.7%'],['Bear / Base / Bull for Nifty 50','Mon 11:42','1.3%'],['Compare HDFC and ICICI','Mon 12:05','2%']],
    'Watchlist review':[['Review my watchlist','Mon 17:10','2%'],['Rebalance suggestions for my watchlist','Mon 17:25','6%']] };
  function openChatUse(name){
    const q = QS[name] || [[name,'Today 10:12','0.7%']], sum = q.reduce((a, x) => a + parseFloat(x[2]), 0);
    sheet(`<div class="wx-row" style="display:flex;justify-content:space-between;align-items:center"><h3 style="font-size:16px;margin:0">${name}</h3><span class="sm" style="margin:0">Monday</span></div>
      <div class="cs"><div>This chat used<b>${name === 'Nifty outlook' ? '4' : +sum.toFixed(1)}%</b></div><div>Questions<b>${q.length}</b></div><div>Of this month<b>${name === 'Nifty outlook' ? '6.5' : +(sum * 1.6).toFixed(1)}%</b></div></div>
      <h3 style="font-size:14px;margin:0">Usage per question</h3>
      ${q.map((x, i) => `<div class="cq"><i>${i + 1}</i><div>${x[0]}<span>${x[1]}</span></div><b>${x[2]}</b></div>`).join('')}
      <button class="ol" data-close>Open this chat</button>`);
    sh.dataset.kind = 'chat';
  }

  function openDemo(){ sheet(`<h3>Demo flows</h3><p class="sm">Start a user flow from the beginning, or jump to any plan state.</p>`
      + FLOWS.map(f => `<button class="item" data-flow="${f[0]}">${f[1]} <span>${f[2]}</span></button>`).join('')
      + `<p class="sm" style="margin-top:10px">Plan state</p>` + DEMO.map(d => `<button class="item" data-st="${d[0]}">${d[1]}</button>`).join('')); sh.dataset.kind = 'demo'; }
  function openPick(){ sheet(`<h3>Who is signing in?</h3><p class="sm">Pick a user to start that flow.</p>` + FLOWS.map(f => `<button class="item" data-flow="${f[0]}">${f[1]} <span>${f[2]}</span></button>`).join('')); sh.dataset.kind = 'pick'; }
  function startFlow(k){ S = Object.assign({ answers:0 }, START[k]); save(); closeSheet(); closeView(); resetChat(); refresh(); arrive(); }
  function arrive(){
    if (S.welcome) { S.welcome = 0; save(); setTimeout(() => wxToast('Welcome · you get 3 free AI questions each day'), 700); }
    if (S.upgraded) { S.upgraded = 0; save(); setTimeout(openUpgraded, 700); }
    if (S.plan === 'ended' && !S.endShown) { S.endShown = 1; save(); setTimeout(() => wxToast('Your free questions are over · subscribe to WayaX for unlimited questions'), 700); }
    if (S.plan === 'lapsed' && !S.endShown) { S.endShown = 1; save(); setTimeout(() => wxToast('Your WayaX plan has ended · top-ups saved till 26 Mar'), 700); }
  }
  sh.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('[data-close]')) { closeSheet(); if (sh.dataset.kind === 'chat') { const n = $('#wxSheet h3').textContent; let i = CHATS.findIndex(c => c[0] === n); if (i < 0) { CHATS.unshift([n, 'Mon']); i = 0; } if (t.closest('.ol')) window.openChat(i); } return; }
    const fl = t.closest('[data-flow]'); if (fl) { startFlow(fl.dataset.flow); return; }
    const st = t.closest('[data-st]'); if (st) { closeSheet(); if (st.dataset.st === 'push') { const p = $('#wxPush'); p.querySelector('p').textContent = 'Your monthly AI usage is reset. You’re back to 100% till ' + RM() + '.'; p.classList.add('on'); return; }
      if (st.dataset.st === 'nextday') { if (S.plan !== 'trial') S = { plan:'trial', day:0, used:0, pct:0, answers:1 }; if ((S.day || 1) >= 3) { S.plan = 'ended'; S.endShown = 1; save(); refresh(); freePush(); return; }
        S.day = (S.day || 1) + 1; S.used = 0; S.pct = 0; S.dis80 = 0; save(); refresh(); wxToast('You get 3 free questions today · or subscribe to WayaX for unlimited'); return; }
      S = Object.assign({ answers:1, shown:1 }, PRESETS[st.dataset.st]); save(); refresh(); if (S.plan === 'ended') S.endShown = 1;
      if (S.plan === 'ended' || S.plan === 'lapsed') setTimeout(() => wxToast(S.plan === 'ended' ? 'Your free questions are over · subscribe to WayaX' : 'Your WayaX plan has ended'), 300); return; }
    const cy = t.closest('[data-cy]'); if (cy) { cycle = cy.dataset.cy; openProSheet(sh.dataset.kind); return; }
    const pk = t.closest('[data-pk]'); if (pk) { openTopups(+pk.dataset.pk); return; }
    if (t.closest('[data-auto]')) { S.auto = S.auto === false; save(); refresh(); openTopups(); return; }
    const by = t.closest('[data-buy]');
    if (by) { Object.assign(S, { plan:by.dataset.buy, pct:0, pack:0, tuUsed:0 }); save(); closeSheet(); refresh(); setTimeout(openWelcome, 320); return; }
    if (t.closest('[data-all]')) { closeSheet(); openPro(); return; }
    if (t.closest('[data-mplan]')) { closeSheet(); goPlan(); return; }
    if (t.closest('[data-pay]')) { S.pack = (S.pack || 0) + pack; S.tuUsed = S.tuUsed || 0; save(); closeSheet(); refresh(); wxToast('+' + pack + '% top-up added · used after your monthly limit'); }
  });
  ['plan','aiu','xpl'].forEach(id => $('#' + id).addEventListener('click', e => {
    const t = e.target;
    if (t.closest('.wx-bk')) { closeView(); return; }
    if (id === 'xpl') {
      if (t.closest('[data-cur]')) { goPlan(); return; }
      const pl = t.closest('[data-pl]'); if (pl) { xSel = pl.dataset.pl; renderExplore(); return; }
      const ap = t.closest('[data-ap]'); if (ap) { const k = ap.dataset.ap; if (k !== 'eq') xApps[k] = !xApps[k]; renderExplore(); return; }
      const pk = t.closest('[data-pack]'); if (pk) { $$('#xpl [data-pack]').forEach(x => x.classList.toggle('on', x === pk)); pack = +pk.dataset.pack; return; }
      if (t.closest('[data-cta]')) { const combo = Object.values(xApps).filter(Boolean).length >= 2 && (xApps.fno || xApps.mcx); const k = xSel || (combo ? 'combo' : '');
        if (!k) { wxToast('Pick Quarterly, Yearly or a Combo first'); return; }
        Object.assign(S, { plan:k, pct:0, pack:0, tuUsed:0 }); save(); refresh(); goPlan(); setTimeout(openWelcome, 400); }
      return; }
    const ch = t.closest('[data-chat]'); if (ch) { openChatUse(ch.dataset.chat); return; }
    const pk = t.closest('[data-pack]'); if (pk) { $$('#' + id + ' [data-pack]').forEach(x => x.classList.toggle('on', x === pk)); pack = +pk.dataset.pack; return; }
    if (t.closest('[data-auto2]')) { S.auto = S.auto === false; save(); refresh(); renderUsage(); window.toast && toast(S.auto ? 'Top-ups on' : 'Top-ups paused'); return; }
    if (t.closest('[data-apps]')) { window.openPage && openPage('apps'); return; }
    if (t.closest('[data-subsheet]') || t.closest('[data-sub]')) { openProSheet(); return; }
    if (t.closest('.tu-t')) { const tb = t.closest('.tu-t'); tb.parentNode.querySelectorAll('.tu-t').forEach(x => x.style.borderColor = x.querySelector('span[style*="MOST"]') ? 'rgba(20,184,166,.18)' : '#e3e5ec'); tb.style.borderColor = '#14b8a6'; }
    if (t.closest('[data-topup]')) { const v = +t.closest('[data-topup]').dataset.topup; if (v) openTopTray(v); else openTopups(200); return; }
    if (t.closest('[data-renew]')) { openProSheet('lapsed'); return; }
    if (t.closest('[data-go="aiu"]')) { goUsage(); return; }
    if (t.closest('[data-pro]')) { openPro(); return; }
    if (t.closest('[data-cta]')) { if (id === 'aiu' && ownTopup()) { S.pack = (S.pack || 0) + pack; save(); refresh(); wxToast('+' + pack + '% top-up added'); } else openPro(); }
  }));

  /* ---------- banner over the search bar, toast, push ---------- */
  function paintBanner(){
    const b = $('#wxBn'); let h = '', cls = '';
    const fl = 3 - (S.used || 0);
    if ($('#wxToast').classList.contains('on')) { b.className = 'wxbn'; b.innerHTML = ''; return; }
    if (S.plan === 'trial' && fl <= 0) { cls = 'dk'; h = `<span class="t">You’ve used today’s 3 free questions</span><span class="m">Subscribe to WayaX for unlimited questions.</span><span class="sp"></span><button class="b" data-b="pro">Subscribe</button>`; }
    else if (S.plan === 'trial' && fl === 1 && !S.dis80) { cls = 'lt'; h = `<span class="t">1 free question left today</span><span class="m">Get unlimited questions with WayaX</span><span class="sp"></span><button class="lk" data-b="pro">Subscribe</button>`; }
    else if (isPaid() && atLimit()) { cls = 'dk'; h = `<span class="t">Monthly limit reached.</span><span class="m">Resets ${RM()}.</span><span class="sp"></span><button class="b" data-b="topup">Buy top-ups</button>`; }
    // free days over or plan ended: no banner; asking a question opens the sheet
    if (cls === 'dk' && S.disDk === S.plan + S.pct + (S.day || '')) h = '';
    if (h) h += '<button class="x" data-b="x" aria-label="Dismiss">✕</button>';
    b.className = 'wxbn ' + cls + (h ? ' on' : ''); b.innerHTML = h;
    $('#ask').classList.toggle('locked', blocked());
  }
  $('#wxBn').addEventListener('click', e => { const k = e.target.closest('[data-b]'); if (!k) return;
    if (k.dataset.b === 'x') { if ($('#wxBn').classList.contains('dk')) S.disDk = S.plan + S.pct + (S.day || ''); else S.dis80 = 1; save(); paintBanner(); }
    else if (k.dataset.b === 'topup') openTopups(200); else if (S.plan === 'trial' || S.plan === 'ended') openProSheet(); else openView('xpl'); });
  let tT;
  function wxToast(text){ const t = $('#wxToast'); t.innerHTML = '<i class="tk"><svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10.5" stroke="rgba(94,224,184,.35)" stroke-width="1.5"/><path d="M7.5 12.4l3 3 6-6.6" stroke="#5ee0b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><svg class="spin" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10.5" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="11 55"/></svg></i><span></span><button aria-label="Close">✕</button>';
    t.querySelector('span').textContent = text; t.querySelector('button').onclick = () => { t.classList.remove('on'); paintBanner(); }; t.classList.add('on'); paintBanner(); clearTimeout(tT); tT = setTimeout(() => { t.classList.remove('on'); paintBanner(); }, 5200); }
  function showPush(){ $('#wxPush').classList.add('on'); }
  function freePush(){ const p = $('#wxPush'); p.querySelector('p').textContent = 'Your 3 free days are over. Subscribe to WayaX for unlimited questions and calls.'; p.classList.add('on'); }
  $('#wxPush').addEventListener('click', () => { $('#wxPush').classList.remove('on'); if (S.plan === 'ended') { openProSheet('ended'); return; } if (!isPaid()) S.plan = 'yearly'; S.pct = 0; S.dis80 = 0; S.pack = 0; S.tuUsed = 0; save(); refresh(); closeView(); resetChat(); setTimeout(() => wxToast('Welcome back · your monthly limit is fresh'), 300); });

  /* ---------- hooks into the chat ---------- */
  window.planGate = () => { if (!blocked()) return false; if (isPaid()) openTopups(200); else if (S.plan === 'trial' || S.plan === 'ended') openProSheet(); else openView('xpl'); return true; };
  document.addEventListener('wx:answer', () => {
    S.answers = (S.answers || 0) + 1;
    if (S.plan === 'trial') { S.used = Math.min(3, (S.used || 0) + 1); S.pct = Math.round(S.used / 3 * 100);
      if (S.used === 3) setTimeout(() => wxToast((S.day || 1) >= 3 ? 'That was your last free question · subscribe to WayaX for unlimited questions' : 'You’ve used today’s 3 free questions · Subscribe to WayaX for unlimited questions'), 400); }
    else if (hasTopup() && S.pct >= 100) S.tuUsed = Math.min(S.pack, (S.tuUsed || 0) + 8);
    else if (isPaid()) S.pct = Math.min(100, S.pct + 6);
    save(); refresh();
  });
  window.onViewOpen = v => { if (v === 'aiu') renderUsage(); if (v === 'plan') { if (S.plan === 'trial' || S.plan === 'ended') { openView('xpl'); return; } renderPlan(); } if (v === 'xpl') renderExplore(); };
  function refresh(){
    paintSide(); paintBanner();
    const r = $('#research'); if (r) r.classList.toggle('unsub', !isPaid()); window.WXRS && WXRS.paint();
    if (shell.classList.contains('panel') && window.onViewOpen) onViewOpen(pnlEl.dataset.v);
  }
  $('.quota').addEventListener('click', () => openView(isPaid() || S.plan === 'trial' ? 'aiu' : 'xpl'));
  $$('[data-sub]').forEach(b => b.addEventListener('click', () => openView(isPaid() || S.plan === 'trial' ? 'plan' : 'xpl')));
  $('#rlUnlock') && $('#rlUnlock').addEventListener('click', () => openView('xpl'));
  $('#demoBtn').addEventListener('click', openDemo);
  window.WXPLAN = { get state(){ return S; }, pro: () => openPro(), set(k){ S = Object.assign({ answers:1 }, PRESETS[k]); save(); refresh(); }, openTopups, openProSheet, openUpgraded };
  refresh();
  if (firstRun) save(); else arrive();   // first visit: the onboarding (onboard.js) runs instead of the user picker
})();
