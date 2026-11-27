var e=[1,2,3],t={1:`龙`,2:`和`,3:`虎`},n={1:2,2:45,3:2},r=13,i=.9,a=1/r;function o(e){let t=a*(1-e+e*a),n=(1-t)/2;return{1:n,2:t,3:n}}var s=o(i);function c(e,t,a=i){let o=1+Math.floor(t()*r),s=1+Math.floor(t()*r),c=o===s&&t()<a,l=c?1+Math.floor(t()*r):o,u=c?1+Math.floor(t()*r):s,d=1+Math.floor(t()*2),f=1+Math.floor(t()*2),p=l>u?1:l<u?3:2;return{initialDragon:o,initialTiger:s,redrawn:c,dragon:l,tiger:u,dragonSuit:d,tigerSuit:f,winner:p,payout:p===e.outcome?Math.round(e.stake*n[p]):0}}var l=1e8;function u(t,r){return e.reduce((e,i)=>e+r[i]*t[i]*n[i],0)}function d(t,n){let r=t[1]+t[2]+t[3];if(e.some(e=>!Number.isSafeInteger(t[e])||t[e]<0||t[e]>1e8)||r===0)return{ok:!1,reason:`stakes`};if(n!==null&&(!Number.isFinite(n)||n<0))return{ok:!1,reason:`target`};let a=u(t,o(0))/r,s=u(t,o(1))/r,c=Math.min(a,s),l=Math.max(a,s),d=1e-12;if(n!==null&&(n<c-d||n>l+d))return{ok:!1,reason:`range`,min:c,max:l};let f=i;n!==null&&l-c>d&&(f=Math.max(0,Math.min(1,(n-a)/(s-a))));let p=o(f),m=u(t,p)/r;return{ok:!0,stakes:t,total:r,redraw:f,distribution:p,expected:m,min:c,max:l}}var f=new Intl.NumberFormat(`zh-CN`),p=new Intl.NumberFormat(`zh-CN`,{style:`percent`,minimumFractionDigits:4,maximumFractionDigits:4}),m={1:`A`,11:`J`,12:`Q`,13:`K`},h=e=>m[e]??String(e);function g(r){return e.map(e=>`<tr>
    <th scope="row">${t[e]}</th>
    <td>${n[e]}×</td><td>${r?p.format(r.distribution[e]):`—`}</td>
    <td>${r?p.format(r.distribution[e]*n[e]):`—`}</td>
    <td data-count="${e}">—</td><td data-rate="${e}">—</td>
  </tr>`).join(``)}function _(r){r.innerHTML=`<div class="dt-sim">
    <section class="dt-panel dt-tuning"><h3>全场 RTP 调控</h3>
      <div class="dt-inputs">
        <label class="dt-label">开奖规则<select name="mode"><option value="target">按目标 RTP 调概率</option><option value="server">服务端原规则</option></select></label>
        <label class="dt-label">目标全场 RTP（%）<input name="target" type="number" value="95" min="0" step="any" required></label>
        ${e.map(e=>`<label class="dt-label">${t[e]} · 全场每局投注额<input name="field-${e}" type="number" min="0" max="${l}" step="1" required value="${e===2?1e3:4500}"></label>`).join(``)}
      </div>
      <p class="dt-message" data-allocation></p>
      <p class="dt-message" data-calibration role="status"></p>
    </section>
    <div class="dt-panel dt-settings">
      <p class="dt-note">龙、虎独立抽取 A 至 K，A 为 1，K 为 13。首抽同点时按当前重抽率重抽双方各一张，最多一次。</p>
      <label class="dt-label">单项模拟投注<select name="outcome">
        ${e.map(e=>`<option value="${e}">${t[e]} · ${n[e]} 倍</option>`).join(``)}
      </select></label>
      <label class="dt-label">单项每局金币<select name="stake">
        ${[100,500,1e3,5e3].map(e=>`<option value="${e}">${f.format(e)}</option>`).join(``)}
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
            <option value="10000">1 万局</option><option value="100000" selected>10 万局</option><option value="1000000">100 万局</option>
          </select></label>
          <label class="dt-label">随机种子<input name="seed" type="number" min="0" max="4294967295" step="1" value="2026" required></label>
        </div><div class="dt-actions"><button class="action" data-run>运行批量模拟</button>
          <button class="action dt-secondary" type="button" data-stop disabled>停止</button>
        </div></form>
        <p class="dt-message" data-status role="status">相同种子和设置可复现同一批结果。</p>
        <h4>全场统计</h4><dl class="dt-summary">
          <div><dt>总投注</dt><dd data-field-staked>—</dd></div><div><dt>总派彩</dt><dd data-field-paid>—</dd></div>
          <div><dt>实测全场 RTP</dt><dd data-field-rtp>—</dd></div>
        </dl>
        <h4>所选单项统计</h4><dl class="dt-summary">
          <div><dt>总投注</dt><dd data-staked>—</dd></div><div><dt>总派彩</dt><dd data-paid>—</dd></div>
          <div><dt>实测返还率</dt><dd data-rtp>—</dd></div><div><dt>重抽局数</dt><dd data-redraws>—</dd></div>
        </dl>
      </section>
    </div>
    <section class="dt-panel"><h3>开奖结果分布</h3>
      <div class="dt-scroll"><table class="dt-table" aria-label="当前规则理论概率与本批实测结果">
        <thead><tr><th scope="col">结果</th><th scope="col">含本金倍数</th><th scope="col">理论概率</th>
        <th scope="col">押该项理论返还率</th><th scope="col">本批次数</th><th scope="col">实测占比</th></tr></thead>
        <tbody>${g(null)}</tbody>
      </table></div>
      <p class="dt-note">押中才派彩。返还率 = 总派彩 ÷ 总投注。每局按设定的三项金额同时计算全场派彩，所选单项另行统计。</p>
    </section>
  </div>`;let i=e=>r.querySelector(e),a=i(`[name=outcome]`),o=i(`[name=stake]`),m=i(`[name=rounds]`),_=i(`[name=seed]`),v=i(`[data-run]`),y=i(`[data-stop]`),b=i(`[data-status]`),x=()=>({outcome:Number(a.value),stake:Number(o.value)}),S=i(`[name=mode]`),C=i(`[name=target]`),w=e.map(e=>i(`[name=field-${e}]`)),T=i(`[data-deal]`),E=null,D;T.onclick=()=>{if(!E)return;let e=x(),n=c(e,Math.random,E.redraw);i(`[data-dragon]`).textContent=h(n.dragon),i(`[data-tiger]`).textContent=h(n.tiger);let r=`首抽龙 ${h(n.initialDragon)}、虎 ${h(n.initialTiger)}`,a=`直接结算`;n.redrawn?a=`重抽为龙 ${h(n.dragon)}、虎 ${h(n.tiger)}`:n.initialDragon===n.initialTiger&&(a=`保留首抽同点`),i(`[data-round]`).textContent=`${r}，${a}。结果为${t[n.winner]}。模拟押${t[e.outcome]} ${f.format(e.stake)}，派彩 ${f.format(n.payout)}，净收益 ${f.format(n.payout-e.stake)}。`};function O(){D?.terminate(),D=void 0,v.disabled=!E,y.disabled=!0}function k(t,n,r){let a=t.completed*r.total,o=u(r.stakes,t.counts);i(`[data-field-staked]`).textContent=f.format(a),i(`[data-field-paid]`).textContent=f.format(o),i(`[data-field-rtp]`).textContent=a?p.format(o/a):`—`;let s=t.completed*n.stake;i(`[data-staked]`).textContent=f.format(s),i(`[data-paid]`).textContent=f.format(t.totalPayout),i(`[data-rtp]`).textContent=s?p.format(t.totalPayout/s):`—`,i(`[data-redraws]`).textContent=f.format(t.redrawn);for(let n of e)i(`[data-count="${n}"]`).textContent=f.format(t.counts[n]),i(`[data-rate="${n}"]`).textContent=t.completed?p.format(t.counts[n]/t.completed):`—`}function A(){C.disabled=S.value===`server`;let n=w.map(e=>e.valueAsNumber),a={1:n[0],2:n[1],3:n[2]},o=d(a,C.disabled?null:C.valueAsNumber/100);E=o.ok?o:null,O(),T.disabled=!E;let c=i(`[data-allocation]`);if(c.textContent=``,o.ok||o.reason!==`stakes`){let n=a[1]+a[2]+a[3];c.textContent=e.map(e=>`${t[e]}占 ${p.format(a[e]/n)}`).join(` · `)+`。按此分布，服务端原规则的全场理论 RTP 为 ${p.format(u(a,s)/n)}。`}let m=i(`[data-calibration]`);m.classList.toggle(`dt-invalid`,!o.ok),m.textContent=o.ok?`首抽同点重抽率 ${p.format(o.redraw)} · 全场理论 RTP ${p.format(o.expected)}。此投注分布可调范围为 ${p.format(o.min)} 至 ${p.format(o.max)}。`:o.reason===`range`?`目标超出当前投注分布的可调范围（${p.format(o.min)} 至 ${p.format(o.max)}）。请调整目标或投注额。`:o.reason===`stakes`?`每个投注额须为 0 至 ${f.format(l)} 的整数，且至少一项大于 0。`:`请输入大于或等于 0 的有效目标百分比。`,i(`tbody`).innerHTML=g(E);for(let e of r.querySelectorAll(`dd, [data-dragon], [data-tiger]`))e.textContent=`—`;i(`[data-round]`).textContent=`发牌后查看首抽、重抽和本局派彩。`,b.textContent=`相同种子和设置可复现同一批结果。`}S.onchange=A;for(let e of[C,...w])e.oninput=A;return A(),i(`[data-batch]`).onsubmit=e=>{if(e.preventDefault(),D||!E||!_.reportValidity())return;let n=E,r={...x(),redrawChance:n.redraw,rounds:Number(m.value),seed:_.valueAsNumber},i=`押${t[r.outcome]} ${f.format(r.stake)} · 种子 ${r.seed}`,a=0,o=e=>`${e} · ${f.format(a)} / ${f.format(r.rounds)} 局 · ${i}`,s=()=>{O(),b.textContent=o(`运行失败，请重试`)};k({completed:0,counts:{1:0,2:0,3:0},redrawn:0,totalPayout:0},r,n);try{let e=new Worker(new URL(new URL(`batch.worker-DD54GFr0.js`,import.meta.url).href,``+import.meta.url),{type:`module`});D=e,v.disabled=!0,y.disabled=!1,b.textContent=o(`运行中`),e.onmessage=({data:t})=>{if(D!==e)return;a=t.completed,k(t,r,n);let i=a===r.rounds;b.textContent=o(i?`已完成`:`运行中`),i&&O()},e.onerror=e.onmessageerror=()=>{D===e&&s()},y.onclick=()=>{O(),b.textContent=o(`已停止`)},e.postMessage(r)}catch{s()}},O}export{_ as mount};