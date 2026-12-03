import{t as e}from"./simulator-BcvJ8oyv.js";import{n as t,t as n}from"./index-BOasmJEO.js";var r=[1,2,3],i={1:`龙`,2:`和`,3:`虎`},a={1:2,2:45,3:2},o=.9,s=1e8,c={mode:`target`,targetRtpPercent:95,fieldStakes:{1:4500,2:1e3,3:4500},outcome:1,stakeOptions:[100,500,1e3,5e3],roundOptions:[1e4,1e5,1e6],rounds:1e5,seed:2026,playerBalance:1e5,systemBalance:1e6},l=1/13;function u(e){let t=l*(1-e+e*l),n=(1-t)/2;return{1:n,2:t,3:n}}var d=u(o);function f(e,t,n=o){let r=1+Math.floor(t()*13),i=1+Math.floor(t()*13),s=r===i&&t()<n,c=s?1+Math.floor(t()*13):r,l=s?1+Math.floor(t()*13):i,u=1+Math.floor(t()*2),d=1+Math.floor(t()*2),f=c>l?1:c<l?3:2;return{initialDragon:r,initialTiger:i,redrawn:s,dragon:c,tiger:l,dragonSuit:u,tigerSuit:d,winner:f,payout:f===e.outcome?Math.round(e.stake*a[f]):0}}var p=class{bet;field;player;system;completed=0;played=0;maxDrawdown=0;longestWin=0;longestLoss=0;peak;streak=0;constructor(e,t,n,r){this.bet=e,this.field=t,this.player=new Float64Array(e.rounds+1),this.system=new Float64Array(e.rounds+1),this.player[0]=this.peak=n,this.system[0]=r}append(e){for(let t of e){let e=t,n=++this.completed;this.system[n]=this.system[n-1]+this.field.total-this.field.stakes[e]*a[e];let r=this.player[n-1];if(r>=this.bet.stake){this.played++;let t=this.bet.outcome===e,n=t?Math.round(this.bet.stake*a[e]):0;r+=n-this.bet.stake,this.peak=Math.max(this.peak,r),this.maxDrawdown=Math.max(this.maxDrawdown,this.peak-r),this.streak=t?Math.max(0,this.streak)+1:Math.min(0,this.streak)-1,this.longestWin=Math.max(this.longestWin,this.streak),this.longestLoss=Math.max(this.longestLoss,-this.streak)}this.player[n]=r}}fieldRtp(e){if(e===0)return NaN;let t=e*this.field.total;return(t+this.system[0]-this.system[e])/t}},m=e=>Math.round(e).toLocaleString(`zh-CN`),h=e=>(e*100).toFixed(2)+`%`,g=[{key:`player`,name:`玩家余额`,unit:`金币`,color:`#087a69`,reference:`按单项 RTP 推算`},{key:`system`,name:`系统余额`,unit:`金币`,color:`#a55d28`,reference:`全场理论余额`},{key:`rtp`,name:`全场累计 RTP`,unit:`%`,color:`#5464b2`,reference:`全场理论 RTP`}];function _(t){t.innerHTML=`<div class="dt-trend-head"><h3>资金走势</h3>
      <label class="dt-label">观察范围<select name="trend-window">
        <option value="first">前 200 局</option><option value="recent">最近 1,000 局</option><option value="all">全程</option>
      </select></label></div>
    <p class="dt-note" data-session role="status">运行批量模拟后，可按局查看余额与返还率。</p>
    <div class="dt-trend-grid" hidden>${g.map(e=>`<figure class="dt-chart">
      <figcaption><strong>${e.name}</strong><small>${e.unit}</small></figcaption>
      <div class="dt-legend"><span style="--series:${e.color}">实测</span><span>${e.reference}</span></div>
      <canvas tabindex="0" role="img" aria-label="${e.name}曲线，左右方向键查看逐局数值"></canvas>
      <p class="dt-readout"></p></figure>`).join(``)}</div>
    <p class="dt-message" data-sequences></p><p class="dt-note" data-player-reference hidden>玩家图的参考线按实际累计投注额和该项理论返还率推算，可能低于零。实测余额不足一注时，玩家停投。</p>`;let n=t.querySelector(`.dt-trend-grid`),r=t.querySelector(`select`),o=t.querySelector(`[data-session]`),s=t.querySelector(`[data-sequences]`),c=t.querySelector(`[data-player-reference]`),l=Array.from(n.querySelectorAll(`figure`),t=>e(t.querySelector(`canvas`),t.querySelector(`.dt-readout`))),u=null,d;function f(){if(d=void 0,c.hidden=!u,!u){n.hidden=!0,o.textContent=`运行批量模拟后，可按局查看余额与返还率。`,s.textContent=``,l.forEach(e=>e.show(null));return}let e=u;n.hidden=!1;let t=r.value===`recent`?Math.max(0,e.completed-1e3):0,f=r.value===`first`?Math.min(200,e.completed):e.completed,p=e.field.distribution[e.bet.outcome]*a[e.bet.outcome],_=[{value:t=>e.player[t],reference:t=>e.player[0]+Math.min(t,e.played)*e.bet.stake*(p-1),format:m,color:g[0].color},{value:t=>e.system[t],reference:t=>e.system[0]+t*e.field.total*(1-e.field.expected),format:m,color:g[1].color},{value:t=>e.fieldRtp(t),reference:()=>e.field.expected,format:h,color:g[2].color}];l.forEach((e,n)=>e.show({from:t,to:f,series:_[n]}));let v=e.player[e.completed]<e.bet.stake?`，余额不足以下一注，已停投`:``;o.textContent=`当前显示第 ${m(t)}～${m(f)} 局。全场已开奖 ${m(e.completed)} 局，种子 ${e.bet.seed}。样本玩家每局押${i[e.bet.outcome]} ${m(e.bet.stake)}，已投 ${m(e.played)} 局${v}。`,s.textContent=`全批期末玩家余额 ${m(e.player[e.completed])} · 系统余额 ${m(e.system[e.completed])} · 玩家最大回撤 ${m(e.maxDrawdown)} 金币 · 最长连赢 ${e.longestWin} 局 · 最长连输 ${e.longestLoss} 局。`}function p(){d===void 0&&(d=requestAnimationFrame(f))}return r.onchange=p,{set(e){u=e,p()},refresh:p,dispose(){d!==void 0&&cancelAnimationFrame(d),u=null,l.forEach(e=>e.dispose())}}}function v(e,t){return r.reduce((n,r)=>n+t[r]*e[r]*a[r],0)}function y(e,t){let n=e[1]+e[2]+e[3];if(r.some(t=>!Number.isSafeInteger(e[t])||e[t]<0||e[t]>1e8)||n===0)return{ok:!1,reason:`stakes`};if(t!==null&&(!Number.isFinite(t)||t<0))return{ok:!1,reason:`target`};let i=v(e,u(0))/n,a=v(e,u(1))/n,s=Math.min(i,a),c=Math.max(i,a),l=1e-12;if(t!==null&&(t<s-l||t>c+l))return{ok:!1,reason:`range`,min:s,max:c};let d=o;t!==null&&c-s>l&&(d=Math.max(0,Math.min(1,(t-i)/(a-i))));let f=u(d),p=v(e,f)/n;return{ok:!0,stakes:e,total:n,redraw:d,distribution:f,expected:p,min:s,max:c}}var b=new Intl.NumberFormat(`zh-CN`),x=new Intl.NumberFormat(`zh-CN`,{style:`percent`,minimumFractionDigits:4,maximumFractionDigits:4}),S={1:`A`,11:`J`,12:`Q`,13:`K`},C=e=>S[e]??String(e);function w(e){return r.map(t=>`<tr>
    <th scope="row">${i[t]}</th>
    <td>${a[t]}×</td><td>${e?x.format(e.distribution[t]):`—`}</td>
    <td>${e?x.format(e.distribution[t]*a[t]):`—`}</td>
    <td data-count="${t}">—</td><td data-rate="${t}">—</td>
  </tr>`).join(``)}function T(e,o){e.innerHTML=`<div class="dt-sim">
    <section class="dt-panel dt-tuning"><h3>全场 RTP 调控</h3>
      <div class="dt-inputs">
        <label class="dt-label">开奖规则<select name="mode"><option value="target"${c.mode===`target`?` selected`:``}>按目标 RTP 调概率</option><option value="server"${c.mode===`server`?` selected`:``}>固定重抽率</option></select></label>
        <label class="dt-label">目标全场 RTP（%）<input name="target" type="number" value="${c.targetRtpPercent}" min="0" step="any" required></label>
        ${r.map(e=>`<label class="dt-label">${i[e]} · 全场每局投注额<input name="field-${e}" type="number" min="0" max="${s}" step="1" required value="${c.fieldStakes[e]}"></label>`).join(``)}
      </div>
      <div class="dt-actions"><button type="button" class="action dt-secondary" data-reset-settings>恢复全部默认参数</button></div>
      <p class="dt-message" data-allocation></p>
      <p class="dt-message" data-calibration role="status"></p>
    </section>
    <div class="dt-panel dt-settings">
      <p class="dt-note">龙、虎各自从 1 至 13 等概率抽取一个点数。首抽同点时按当前重抽率重抽双方各一张，最多一次。</p>
      <label class="dt-label">单项模拟投注<select name="outcome">
        ${r.map(e=>`<option value="${e}"${e===c.outcome?` selected`:``}>${i[e]} · ${a[e]} 倍</option>`).join(``)}
      </select></label>
      <label class="dt-label">单项每局金币<select name="stake">
        ${c.stakeOptions.map(e=>`<option value="${e}">${b.format(e)}</option>`).join(``)}
      </select></label>
    </div>
    <div class="dt-columns">
      <section class="dt-panel"><h3>单局发牌</h3>
        <div class="dt-hand"><span>龙<b data-dragon>—</b></span><span>虎<b data-tiger>—</b></span></div>
        <button type="button" class="action" data-deal>模拟一局</button>
        <p class="dt-message" data-round role="status">发牌后查看首抽、重抽和本局派彩。</p>
      </section>
      <section class="dt-panel"><h3>批量模拟</h3>
        <form data-batch><div class="dt-inputs">
          <label class="dt-label">模拟局数<select name="rounds">
            ${c.roundOptions.map(e=>`<option value="${e}"${e===c.rounds?` selected`:``}>${e%1e4==0?e/1e4+` 万`:b.format(e)}局</option>`).join(``)}
          </select></label>
          <label class="dt-label">随机种子<input name="seed" type="number" min="0" max="4294967295" step="1" value="${c.seed}" required></label>
          <label class="dt-label">玩家起始余额<input type="number" name="player-start" min="0" max="1000000000000" step="1" value="${c.playerBalance}" required></label>
          <label class="dt-label">系统起始余额<input type="number" name="system-start" min="0" max="1000000000000" step="1" value="${c.systemBalance}" required></label>
        </div><div class="dt-actions"><button class="action" data-run>运行批量模拟</button>
          <button class="action dt-secondary" type="button" data-stop disabled>停止</button>
        </div></form>
        <p class="dt-message" data-status role="status">相同种子和设置可复现同一批结果。</p>
        <h4>全场统计</h4><dl class="dt-summary">
          <div><dt>总投注</dt><dd data-field-staked>—</dd></div><div><dt>总派彩</dt><dd data-field-paid>—</dd></div>
          <div><dt>实测全场 RTP</dt><dd data-field-rtp>—</dd></div>
        </dl>
        <h4>单项对照（全程下注）</h4><dl class="dt-summary">
          <div><dt>总投注</dt><dd data-staked>—</dd></div><div><dt>总派彩</dt><dd data-paid>—</dd></div>
          <div><dt>实测返还率</dt><dd data-rtp>—</dd></div><div><dt>重抽局数</dt><dd data-redraws>—</dd></div>
        </dl>
      </section>
    </div>
    <section class="dt-panel" data-trends></section>
    <p class="dt-note">样本玩家单独试算，使用同一批开奖结果，余额不足时停投。系统按设定的全场投注与派彩逐局记账。系统负余额表示资金缺口。</p>
    <section class="dt-panel"><h3>开奖结果分布</h3>
      <div class="dt-scroll"><table class="dt-table" aria-label="当前规则理论概率与本批实测结果">
        <thead><tr><th scope="col">结果</th><th scope="col">含本金倍数</th><th scope="col">理论概率</th>
        <th scope="col">押该项理论返还率</th><th scope="col">本批次数</th><th scope="col">实测占比</th></tr></thead>
        <tbody>${w(null)}</tbody>
      </table></div>
      <p class="dt-note">押中才派彩。返还率 = 总派彩 ÷ 总投注。每局按设定的三项金额同时计算全场派彩，所选单项另行统计。</p>
    </section>
  </div>`;let l=t=>e.querySelector(t),u=l(`[name=outcome]`),m=l(`[name=stake]`),h=l(`[name=rounds]`),g=l(`[name=seed]`),S=l(`[data-run]`),T=l(`[data-stop]`),E=l(`[data-status]`),D=()=>({outcome:Number(u.value),stake:Number(m.value)}),O=l(`[name=mode]`),k=l(`[name=target]`),A=r.map(e=>l(`[name=field-${e}]`)),j=l(`[data-deal]`),M=null,N,P=_(l(`[data-trends]`)),F=l(`[name=player-start]`),I=l(`[name=system-start]`);j.onclick=()=>{if(!M)return;let e=D(),t=f(e,Math.random,M.redraw);l(`[data-dragon]`).textContent=C(t.dragon),l(`[data-tiger]`).textContent=C(t.tiger);let n=`首抽龙 ${C(t.initialDragon)}、虎 ${C(t.initialTiger)}`,r=`直接结算`;t.redrawn?r=`重抽为龙 ${C(t.dragon)}、虎 ${C(t.tiger)}`:t.initialDragon===t.initialTiger&&(r=`保留首抽同点`),l(`[data-round]`).textContent=`${n}，${r}。结果为${i[t.winner]}。模拟押${i[e.outcome]} ${b.format(e.stake)}，派彩 ${b.format(t.payout)}，净收益 ${b.format(t.payout-e.stake)}。`};function L(){N?.terminate(),N=void 0,S.disabled=!M,T.disabled=!0}function R(e,t,n){let i=e.completed*n.total,a=v(n.stakes,e.counts);l(`[data-field-staked]`).textContent=b.format(i),l(`[data-field-paid]`).textContent=b.format(a),l(`[data-field-rtp]`).textContent=i?x.format(a/i):`—`;let o=e.completed*t.stake;l(`[data-staked]`).textContent=b.format(o),l(`[data-paid]`).textContent=b.format(e.totalPayout),l(`[data-rtp]`).textContent=o?x.format(e.totalPayout/o):`—`,l(`[data-redraws]`).textContent=b.format(e.redrawn);for(let t of r)l(`[data-count="${t}"]`).textContent=b.format(e.counts[t]),l(`[data-rate="${t}"]`).textContent=e.completed?x.format(e.counts[t]/e.completed):`—`}function z(){k.disabled=O.value===`server`;let t=A.map(e=>e.valueAsNumber),n={1:t[0],2:t[1],3:t[2]},a=y(n,k.disabled?null:k.valueAsNumber/100);M=a.ok?a:null,L(),P.set(null),j.disabled=!M;let o=l(`[data-allocation]`);if(o.textContent=``,a.ok||a.reason!==`stakes`){let e=n[1]+n[2]+n[3];o.textContent=r.map(t=>`${i[t]}占 ${x.format(n[t]/e)}`).join(` · `)+`。按此分布，固定重抽率的全场理论 RTP 为 ${x.format(v(n,d)/e)}。`}let c=l(`[data-calibration]`);c.classList.toggle(`dt-invalid`,!a.ok),c.textContent=a.ok?`首抽同点重抽率 ${x.format(a.redraw)} · 全场理论 RTP ${x.format(a.expected)}。此投注分布可调范围为 ${x.format(a.min)} 至 ${x.format(a.max)}。`:a.reason===`range`?`目标超出当前投注分布的可调范围（${x.format(a.min)} 至 ${x.format(a.max)}）。请调整目标或投注额。`:a.reason===`stakes`?`每个投注额须为 0 至 ${b.format(s)} 的整数，且至少一项大于 0。`:`请输入大于或等于 0 的有效目标百分比。`,l(`tbody`).innerHTML=w(M);for(let t of e.querySelectorAll(`dd, [data-dragon], [data-tiger]`))t.textContent=`—`;l(`[data-round]`).textContent=`发牌后查看首抽、重抽和本局派彩。`,E.textContent=`相同种子和设置可复现同一批结果。`}let B=n(e,o);l(`[data-reset-settings]`).onclick=()=>{t(e,o),z()},O.onchange=z;for(let e of[k,...A])e.oninput=z;z();let V=l(`[data-batch]`);return V.onsubmit=e=>{if(e.preventDefault(),N||!M||!V.reportValidity())return;let t=M,n={...D(),redrawChance:t.redraw,rounds:Number(h.value),seed:g.valueAsNumber},r=new p(n,t,F.valueAsNumber,I.valueAsNumber);P.set(r);let a=`押${i[n.outcome]} ${b.format(n.stake)} · 种子 ${n.seed}`,o=0,s=e=>`${e} · ${b.format(o)} / ${b.format(n.rounds)} 局 · ${a}`,c=()=>{L(),E.textContent=s(`运行失败，请重试`)};R({completed:0,counts:{1:0,2:0,3:0},redrawn:0,totalPayout:0},n,t);try{let e=new Worker(new URL(new URL(`batch.worker-Cl1dtGHS.js`,import.meta.url).href,``+import.meta.url),{type:`module`});N=e,S.disabled=!0,T.disabled=!1,E.textContent=s(`运行中`),e.onmessage=({data:i})=>{if(N!==e)return;r.append(i.winners),P.refresh(),o=i.completed,R(i,n,t);let a=o===n.rounds;E.textContent=s(a?`已完成`:`运行中`),a&&L()},e.onerror=e.onmessageerror=()=>{N===e&&c()},T.onclick=()=>{L(),E.textContent=s(`已停止`)},e.postMessage(n)}catch{c()}},()=>{B(),L(),P.dispose()}}export{T as mount};