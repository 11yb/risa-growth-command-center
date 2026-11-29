(() => {
  const SEED = window.SEED_DATA;
  const STORAGE_KEY = 'risa-growth-command-center-v1';
  const clone = v => JSON.parse(JSON.stringify(v));
  const money = n => '₹' + Math.round(Number(n)||0).toLocaleString('en-IN');
  const lakh = n => '₹' + ((Number(n)||0)/100000).toFixed(2) + 'L';
  const num = n => Math.round(Number(n)||0).toLocaleString('en-IN');
  const pct = n => (Number(n)||0).toFixed(1) + '%';
  const safe = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  let state = loadState();
  const supabaseClient = (window.supabase && window.SUPABASE_CONFIG && window.SUPABASE_CONFIG.url && window.SUPABASE_CONFIG.anonKey)
    ? window.supabase.createClient(window.SUPABASE_CONFIG.url, window.SUPABASE_CONFIG.anonKey) : null;
  let remoteSaveTimer = null;
  let activeView = 'overview';
  let currentFilter = 'All';
  let modalMode = null;
  let editingBetId = null;
  let suggestedTask = null;

  function loadState(){
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.bets) && Array.isArray(parsed.tasks)) return parsed;
      }
    } catch(e) { console.warn('Could not load saved workspace', e); }
    return {
      bets: clone(SEED.bets),
      tasks: [
        {id:1,title:'Sign the first 10 college society partners',description:'Pilot the group-code and group-pass proposition before scaling the partnership list.',owner:'Partnerships lead',due:'T−10 weeks',priority:'High',status:'In progress'},
        {id:2,title:'Build referral invite links and verified check-in rewards',description:'Reward only after the referred friend is admitted and verified.',owner:'Growth PM',due:'T−10 weeks',priority:'High',status:'Not started'},
        {id:3,title:'Set up a 10% holdout for attendance reminders',description:'Measure reconfirmation lift against a no-sequence control group.',owner:'Event operations',due:'T−4 weeks',priority:'High',status:'In progress'},
        {id:4,title:'Recruit 50 ambassadors across nearby NCR campuses',description:'Prioritize campus coverage and quality of registrations over raw sign-ups.',owner:'Campus lead',due:'T−12 weeks',priority:'Medium',status:'Not started'},
        {id:5,title:'Cap paid retargeting at ₹15,000 and stop broad prospecting',description:'Move budget away from low-attendance channels; track cost per registration weekly.',owner:'Performance marketer',due:'T−10 weeks',priority:'Medium',status:'Done'}
      ],
      targetMode:'base',
      nextTaskId:6,
      nextBetId:8
    };
  }
  function saveState(){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    if (supabaseClient) {
      clearTimeout(remoteSaveTimer);
      remoteSaveTimer = setTimeout(async () => {
        const status = document.getElementById('syncStatus');
        try {
          const { error } = await supabaseClient.from('workspace_state').upsert({ id: 'campusfest-yash-demo', payload: state, updated_at: new Date().toISOString() });
          if (error) throw error;
          if (status) status.innerHTML = '<i></i> CLOUD SYNCED';
        } catch (err) {
          console.warn('Remote sync failed; local changes remain saved.', err.message);
          if (status) status.innerHTML = '<i style="background:#d99a32"></i> LOCAL SAVE';
        }
      }, 450);
    }
  }
  async function bootstrapRemoteState(){
    if (!supabaseClient) return;
    const status = document.getElementById('syncStatus');
    try {
      if (status) status.innerHTML = '<i></i> CONNECTING';
      const { data, error } = await supabaseClient.from('workspace_state').select('payload').eq('id','campusfest-yash-demo').maybeSingle();
      if (error) throw error;
      if (data && data.payload && Array.isArray(data.payload.bets) && Array.isArray(data.payload.tasks)) {
        state = data.payload;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } else {
        const { error: insertError } = await supabaseClient.from('workspace_state').upsert({ id:'campusfest-yash-demo', payload:state, updated_at:new Date().toISOString() });
        if (insertError) throw insertError;
      }
      if (status) status.innerHTML = '<i></i> CLOUD SYNCED';
      renderAll();
    } catch (err) {
      console.warn('Supabase is not configured correctly; using local browser storage.', err.message);
      if (status) status.innerHTML = '<i style="background:#d99a32"></i> LOCAL SAVE';
    }
  }
  function budgetTotal(){ return state.bets.reduce((a,b)=>a+(Number(b.budget)||0),0); }
  function projectedContribution(bet){
    const budget = Number(bet.budget)||0;
    if (bet.id === 'B5') return -515 + 51 * (budget / 15000);
    if (bet.id === 'B7') return 0;
    const base = Number(bet.baseBudget)||0;
    if (!base) return 0;
    return Number(bet.contribution||0) * budget / base;
  }
  function projectedAttendees(){ return Math.round(2050 + state.bets.reduce((a,b)=>a+projectedContribution(b),0)); }
  function targetValue(){ return state.targetMode === 'stretch' ? SEED.targets.stretch : SEED.targets.base; }
  function setView(view){
    activeView = view;
    document.querySelectorAll('.view').forEach(x => x.classList.toggle('active', x.id === 'view-' + view));
    document.querySelectorAll('.nav-item').forEach(x => x.classList.toggle('active', x.dataset.view === view));
    const names={overview:'Overview',campaigns:'Campaigns',tasks:'Tasks & execution',copilot:'AI growth analyst'};
    document.getElementById('breadcrumbCurrent').textContent=names[view]||'Overview';
    window.scrollTo({top:0,behavior:'smooth'});
    if(view==='copilot') setTimeout(()=>document.getElementById('chatInput').focus(),100);
  }

  function renderFunnel(){
    const a=SEED.actuals;
    const rows=[
      ['Platform reach*',a.platformReportedReach,'#c6d4e5',a.platformReportedReach/a.platformReportedReach],
      ['Identified external',a.identifiedExternal,'#89a9ce',a.identifiedExternal/a.platformReportedReach],
      ['Registrations',a.registrations,'#5483b8',a.registrations/a.platformReportedReach],
      ['Verified attendees',a.uniqueVerifiedExternalAttendees,'#1c9b76',a.uniqueVerifiedExternalAttendees/a.platformReportedReach]
    ];
    const max=a.platformReportedReach;
    document.getElementById('funnelBars').innerHTML=rows.map(([label,value,color])=>`<div class="funnel-step"><span>${label}</span><div class="funnel-track"><div class="funnel-fill" style="width:${Math.max(8,value/max*100)}%;background:${color}">${label==='Platform reach*'?'Platform events':''}</div></div><strong>${num(value)}</strong></div>`).join('');
  }
  function renderEfficiency(){
    const max=400;
    document.getElementById('efficiencyChart').innerHTML=[...SEED.historicalCampaigns].sort((a,b)=>a.costPerAttendee-b.costPerAttendee).map(c=>{
      const color=c.costPerAttendee<=100?'#35a981':c.costPerAttendee<=240?'#d9a044':'#d45c5c';
      return `<div class="bar-row"><span class="bar-label">${safe(c.name)}</span><div class="bar-track"><div class="bar-fill" style="width:${Math.min(100,c.costPerAttendee/max*100)}%;background:${color}"></div></div><span class="bar-value">₹${Math.round(c.costPerAttendee)}</span></div>`;
    }).join('');
  }
  function renderBudget(){
    const total=budgetTotal();
    const allocated=document.getElementById('allocatedBudget'); if(allocated) allocated.textContent=money(total);
    const totalText=document.getElementById('budgetTotal'); if(totalText) totalText.textContent=lakh(total);
    const center=document.getElementById('budgetCenter'); if(center) center.textContent='₹'+(total/100000).toFixed(1)+'L';
    const donut=document.getElementById('budgetDonut');
    const colors=['#2da982','#4c9bb8','#dba03f','#6e8fb7','#d45b5b','#9aa8ba','#c7d0db'];
    if(donut){let sum=0;const parts=state.bets.map(b=>{const p=total?Math.max(0,b.budget)/total*100:0;const a=sum;sum+=p;return `${colors[state.bets.indexOf(b)]||'#9aa8ba'} ${a}% ${sum}%`;});donut.style.background=`conic-gradient(${parts.join(',')})`;}
    const legend=document.getElementById('budgetLegend');
    if(legend) legend.innerHTML=state.bets.map((b,i)=>`<div class="legend-row"><span class="legend-label"><i style="background:${colors[i%colors.length]}"></i>${safe(b.name)}</span><b>${money(b.budget)}</b></div>`).join('');
    const reserve=state.bets.find(b=>b.id==='B7'); const reserveEl=document.getElementById('reserveAmount'); if(reserveEl) reserveEl.textContent=money(reserve?.budget||0);
  }
  function renderOverview(){
    const a=SEED.actuals, target=targetValue(), projection=projectedAttendees();
    document.getElementById('kpiAttendees').textContent=num(a.uniqueVerifiedExternalAttendees);
    document.getElementById('kpiRegisterRate').textContent=pct(a.identifiedToRegistration*100);
    document.getElementById('kpiSpend').textContent=lakh(a.marketingSpend);
    document.getElementById('kpiCpa').textContent=money(a.marketingSpend/a.uniqueVerifiedExternalAttendees);
    const prog=Math.min(100,a.uniqueVerifiedExternalAttendees/target*100);
    document.getElementById('targetProgressText').textContent=Math.round(prog)+'%';
    document.getElementById('targetProgressLabel').textContent=(state.targetMode==='stretch'?'STRETCH':'BASE')+' TARGET PROGRESS';
    document.getElementById('targetProgressBar').style.width=prog+'%';
    document.getElementById('targetNumber').textContent=num(target);
    const gap=Math.max(0,target-a.uniqueVerifiedExternalAttendees);
    document.getElementById('gapToTarget').textContent=num(gap)+' to go';
    document.getElementById('targetMode').value=state.targetMode;
    renderFunnel();renderEfficiency();renderBudget();
  }
  function renderHistoricalTable(){
    const html=SEED.historicalCampaigns.map(c=>{
      const decision=c.costPerAttendee<=100?['Scale','status-green','cost-good']:c.costPerAttendee<=240?['Fix','status-amber','cost-mid']:['Stop / redesign','status-red','cost-bad'];
      return `<tr><td><strong>${safe(c.name)}</strong><span class="subline">${safe(c.channel)} · ${safe(c.owner)}</span></td><td>${money(c.spend)}</td><td>${num(c.registrations)}</td><td><strong>${num(c.attendees)}</strong></td><td>${pct(c.showRate*100)}</td><td><span class="cost-chip ${decision[2]}">${money(c.costPerAttendee)}</span></td><td><span class="status-badge ${decision[1]}">${decision[0]}</span></td></tr>`;
    }).join('');
    document.getElementById('historicalCampaignRows').innerHTML=html;
  }
  function renderBets(){
    document.getElementById('growthBetRows').innerHTML=state.bets.map(b=>{
      const impact=Math.round(projectedContribution(b));
      const cls=impact>0?'positive':impact<0?'negative':'neutral-impact';
      return `<tr data-bet-row="${safe(b.id)}"><td><strong>${safe(b.name)}</strong><span class="subline">${safe(b.reason)}</span></td><td>${safe(b.owner)}</td><td><input class="bet-input" type="number" min="0" step="1000" value="${Number(b.budget)||0}" data-budget-id="${safe(b.id)}" aria-label="Budget for ${safe(b.name)}"></td><td><strong class="${cls}">${impact>0?'+':''}${num(impact)}</strong><span class="subline">attendees vs 2025 baseline</span></td><td><span class="status-badge ${b.status.includes('Double')?'status-green':b.status.includes('Hold')?'status-amber':'status-amber'}">${safe(b.status)}</span></td><td><button class="bet-edit" data-edit-bet="${safe(b.id)}">Edit</button>${b.id.startsWith('X')?` <button class="bet-delete" data-delete-bet="${safe(b.id)}" title="Delete growth bet">×</button>`:''}</td></tr>`;
    }).join('');
    document.querySelectorAll('[data-budget-id]').forEach(input=>input.addEventListener('change',e=>{
      const bet=state.bets.find(x=>x.id===e.target.dataset.budgetId); if(!bet)return;
      bet.budget=Math.max(0,Number(e.target.value)||0);saveState();renderCampaignSummary();renderBudget();renderOverview();
      toast('Budget updated. Scenario recalculated.');
    }));
    document.querySelectorAll('[data-edit-bet]').forEach(btn=>btn.addEventListener('click',()=>openModal('editBet', btn.dataset.editBet)));
    document.querySelectorAll('[data-delete-bet]').forEach(btn=>btn.addEventListener('click',()=>{
      const id=btn.dataset.deleteBet;state.bets=state.bets.filter(x=>x.id!==id);saveState();renderAll();toast('Growth bet removed.');
    }));
  }
  function renderCampaignSummary(){
    const total=budgetTotal(), proj=projectedAttendees(), cpa=total/Math.max(1,proj);
    document.getElementById('scenarioAttendees').textContent=num(proj)+' projected attendees';
    document.getElementById('scenarioText').textContent=total===300000?'Base scenario at the submitted budget mix.':`Directional scenario at ${money(total)} total planned spend.`;
    document.getElementById('scenarioSpend').textContent=lakh(total);
    document.getElementById('scenarioCpa').textContent=money(cpa);
    document.getElementById('scenarioGap').textContent=num(Math.max(0,SEED.targets.base-proj));
    document.getElementById('budgetTotal').textContent=lakh(total);
  }
  function renderTasks(){
    const all=state.tasks, done=all.filter(t=>t.status==='Done').length, progress=all.filter(t=>t.status==='In progress').length, todo=all.filter(t=>t.status==='Not started').length;
    document.getElementById('taskNavCount').textContent=String(all.filter(t=>t.status!=='Done').length);
    document.getElementById('taskSummary').innerHTML=[['TOTAL TASKS',all.length],['IN PROGRESS',progress],['NOT STARTED',todo],['COMPLETED',done]].map(([l,v])=>`<div class="task-summary-card"><span>${l}</span><b>${v}</b></div>`).join('');
    const tasks=all.filter(t=>currentFilter==='All'||t.status===currentFilter);
    document.getElementById('taskCount').textContent=tasks.length+' tasks';
    document.getElementById('taskList').innerHTML=tasks.length?tasks.map(t=>{
      const s=t.status==='Done'?'done':t.status==='In progress'?'inprogress':'notstarted';
      return `<div class="task-item"><button class="task-check ${s==='done'?'done':''}" data-toggle-task="${t.id}" title="Mark complete">${s==='done'?'✓':''}</button><div><div class="task-name">${safe(t.title)}</div><div class="task-desc">${safe(t.description||'')}</div></div><div class="task-meta"><span>OWNER</span>${safe(t.owner)}</div><div class="task-meta"><span>DUE</span>${safe(t.due)}</div><button class="task-status ${s}" data-cycle-task="${t.id}">${safe(t.status)} ↻</button><button class="task-delete" data-delete-task="${t.id}" title="Delete task">×</button></div>`;
    }).join(''):'<div class="empty-state">No tasks in this filter.</div>';
    document.querySelectorAll('[data-toggle-task]').forEach(btn=>btn.addEventListener('click',()=>{
      const t=state.tasks.find(x=>x.id===Number(btn.dataset.toggleTask));if(!t)return;t.status=t.status==='Done'?'Not started':'Done';saveState();renderTasks();toast('Task status updated.');
    }));
    document.querySelectorAll('[data-cycle-task]').forEach(btn=>btn.addEventListener('click',()=>{
      const t=state.tasks.find(x=>x.id===Number(btn.dataset.cycleTask));if(!t)return;const seq=['Not started','In progress','Done'];t.status=seq[(seq.indexOf(t.status)+1)%seq.length];saveState();renderTasks();toast('Task status updated to '+t.status+'.');
    }));
    document.querySelectorAll('[data-delete-task]').forEach(btn=>btn.addEventListener('click',()=>{state.tasks=state.tasks.filter(x=>x.id!==Number(btn.dataset.deleteTask));saveState();renderTasks();toast('Task deleted.');}));
  }
  function renderAll(){renderOverview();renderHistoricalTable();renderBets();renderCampaignSummary();renderTasks();document.getElementById('contextBetCount').textContent=state.bets.length;}

  function toast(message){const el=document.getElementById('toast');el.textContent=message;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2600);}
  function openModal(mode, betId=null){modalMode=mode;editingBetId=betId;const backdrop=document.getElementById('modalBackdrop'),fields=document.getElementById('modalFields');
    if(mode==='task'){
      document.getElementById('modalTitle').textContent='Create execution task';
      fields.innerHTML=`<div class="form-field"><label>Task title</label><input name="title" required placeholder="e.g. Launch referral invite pilot"></div><div class="form-field"><label>Description</label><textarea name="description" rows="2" placeholder="What needs to happen?"></textarea></div><div class="form-field"><label>Owner</label><input name="owner" required placeholder="Owner or team"></div><div class="form-field"><label>Due</label><input name="due" required placeholder="e.g. T−8 weeks or 2026-12-15"></div><div class="form-field"><label>Priority</label><select name="priority"><option>High</option><option>Medium</option><option>Low</option></select></div>`;
    }else{
      const editing = mode==='editBet' ? state.bets.find(x=>x.id===betId) : null;
      document.getElementById('modalTitle').textContent=editing?'Edit growth bet':'Add a growth bet';
      fields.innerHTML=`<div class="form-field"><label>Growth bet name</label><input name="name" required value="${safe(editing?.name||'')}" placeholder="e.g. Alumni community partners"></div><div class="form-field"><label>Owner</label><input name="owner" required value="${safe(editing?.owner||'')}" placeholder="Owner or team"></div><div class="form-field"><label>Budget (INR)</label><input name="budget" type="number" min="0" step="1000" value="${Number(editing?.budget??10000)}" required></div><div class="form-field"><label>Expected incremental attendees (assumption)</label><input name="contribution" type="number" value="${Number(editing?.contribution||0)}" required></div><div class="form-field"><label>Status / decision</label><select name="status"><option ${editing?.status==='Double down'?'selected':''}>Double down</option><option ${editing?.status==='Double down + holdout'?'selected':''}>Double down + holdout</option><option ${editing?.status==='Test cautiously'?'selected':''}>Test cautiously</option><option ${editing?.status==='Cap at test budget'?'selected':''}>Cap at test budget</option><option ${editing?.status==='Maintain'?'selected':''}>Maintain</option><option ${editing?.status==='Hold'?'selected':''}>Hold</option></select></div><div class="form-field"><label>Why might it work?</label><textarea name="reason" rows="2" placeholder="Describe the hypothesis">${safe(editing?.reason||'')}</textarea></div>`;
    }
    backdrop.classList.add('open');backdrop.setAttribute('aria-hidden','false');
  }
  function closeModal(){document.getElementById('modalBackdrop').classList.remove('open');document.getElementById('modalBackdrop').setAttribute('aria-hidden','true');modalMode=null;editingBetId=null;}
  document.getElementById('modalForm').addEventListener('submit',e=>{
    e.preventDefault();const form=new FormData(e.target),v=Object.fromEntries(form.entries());
    if(modalMode==='task'){
      state.tasks.unshift({id:state.nextTaskId++,title:v.title,description:v.description,owner:v.owner,due:v.due,priority:v.priority,status:'Not started'});
      saveState();renderTasks();document.getElementById('taskNavCount').textContent=state.tasks.filter(t=>t.status!=='Done').length;toast('Task created and saved.');
    }else if(modalMode==='bet'){
      const id='X'+state.nextBetId++;
      state.bets.push({id,name:v.name,owner:v.owner,budget:Number(v.budget)||0,baseBudget:Number(v.budget)||1,contribution:Number(v.contribution)||0,reason:v.reason||'User-created planning assumption.',kpi:'Define a pilot KPI',status:'Test cautiously'});
      saveState();renderAll();toast('Growth bet added. Assumption is labelled.');
    }else if(modalMode==='editBet'){
      const bet=state.bets.find(x=>x.id===editingBetId);
      if(bet){bet.name=v.name;bet.owner=v.owner;bet.budget=Math.max(0,Number(v.budget)||0);bet.contribution=Number(v.contribution)||0;bet.reason=v.reason||'';bet.status=v.status||'Test cautiously';saveState();renderAll();toast('Growth bet details updated.');}
    }
    closeModal();
  });

  // Local, data-grounded copilot. A Vercel/server Node endpoint can upgrade this to Gemini when a server-side key is configured.
  function localCopilot(question){
    const q=question.toLowerCase(), a=SEED.actuals, target=targetValue(), proj=projectedAttendees();
    const sorted=[...SEED.historicalCampaigns].sort((x,y)=>x.costPerAttendee-y.costPerAttendee);
    let answer='', task=null;
    if(q.includes('lowest')||q.includes('best cost')||q.includes('most efficient')){
      const c=sorted[0];answer=`**Student Referrals** had the lowest historical cost per attributed verified attendee: **${money(c.costPerAttendee)}**. It produced ${num(c.attendees)} attributed attendees from ${num(c.registrations)} attributed registrations, with a ${pct(c.showRate*100)} show rate, on ${money(c.spend)} spend.\n\nThe next most efficient channels were Organic Search (${money(sorted[1].costPerAttendee)}) and College Partnerships (${money(sorted[2].costPerAttendee)}). These are historical attributed results, not proof that every additional rupee will generate the same return.`;
    }else if(q.includes('compare')||q.includes('underperform')||q.includes('scale or stop')||q.includes('which campaign')){
      answer='**Historical efficiency, best to worst:**\n'+sorted.map((c,i)=>`${i+1}. ${c.name}: ${money(c.costPerAttendee)} per attendee · ${pct(c.showRate*100)} show rate`).join('\n')+'\n\n**Decision:** Scale/test referrals, organic and college partnerships; monitor ambassadors/community; stop broad paid prospecting and flat-fee creator posts. Paid Social and Creator Partners each showed a 50% attendance rate and cost ₹274–₹337 per attributed attendee. Keep only a capped, high-intent retargeting experiment.';
    }else if(q.includes('gap')||q.includes('how many more')||q.includes('target')){
      const gap=Math.max(0,target-a.uniqueVerifiedExternalAttendees);answer=`The selected ${state.targetMode} target is **${num(target)} attendees**. The historical baseline is **${num(a.uniqueVerifiedExternalAttendees)}**, so the gap is **${num(gap)} additional unique attendees**.\n\nThe current budget scenario models approximately **${num(proj)} attendees**. That is a planning projection based on the submitted strategy bridge; it is not observed performance.`;
    }else if(q.includes('show')||q.includes('attendance conversion')||q.includes('conversion')){
      answer=`The historical overall registration-to-attendance conversion was **${pct(a.historicalRegistrationToAttendance*100)}** (${num(a.uniqueVerifiedExternalAttendees)} unique verified external attendees ÷ ${num(a.registrations)} registration records).\n\nThere is meaningful channel variation: College Partnerships ${pct(85.6)}, Community Groups ${pct(82.5)}, Student Referrals ${pct(78.6)}, Organic Search ${pct(78.0)}, Campus Ambassadors ${pct(75.0)}, Paid Social ${pct(50.0)} and Creator Partners ${pct(50.0)}.\n\nThe next test should use a 10% holdout for reconfirmation reminders. Compare verified show-up rates between the reminder group and holdout before claiming incremental lift.`;
    }else if(q.includes('increase')||q.includes('what-if')||q.includes('what if')||q.includes('simulate')){
      const betMatch=state.bets.find(b=>q.includes(b.name.toLowerCase().split(' ')[0]))||state.bets[0];
      const amountMatch=question.match(/(?:₹|rs\.?\s*)?([0-9][0-9,]*)\s*(?:k|thousand)?/i);
      let amount=amountMatch?Number(amountMatch[1].replace(/,/g,'')):10000;if(question.toLowerCase().includes('k')&&amount<1000)amount*=1000; if(amount<1000&&amountMatch)amount*=1000;
      const old=projectedAttendees(); const temp=clone(state.bets);const b=temp.find(x=>x.id===betMatch.id);b.budget+=amount;
      const next=Math.round(2050+temp.reduce((s,x)=>s+projectedContribution(x),0));
      answer=`**Directional what-if: add ${money(amount)} to ${betMatch.name}.**\n\nThe modelled contribution for this bet changes from ${Math.round(projectedContribution(betMatch))} to ${Math.round(projectedContribution(b))} attendees. Total projected attendance moves from **${num(old)} to ${num(next)}** (about ${next-old>0?'+':''}${num(next-old)}).\n\nThis assumes a linear relationship between budget and the deck's planning contribution. It is not a causal estimate. Run a capped pilot and use a holdout before committing the money.`;
      task={title:`Run a ${money(amount)} budget pilot for ${betMatch.name}`,description:'Validate the directional budget scenario with a controlled pilot and report cost per verified attendee before scaling.',owner:betMatch.owner,due:'T−6 weeks',priority:'High'};
    }else if(q.includes('priorit')||q.includes('next best')||q.includes('what should')||q.includes('recommend')){
      answer=`**Priority 1: referral engine.** It is the lowest-cost historical channel at ${money(sorted[0].costPerAttendee)} per attributed attendee. Launch unique invite links and reward only verified check-ins.\n\n**Priority 2: society partnerships.** College Partnerships delivered ${pct(85.6)} show rate at ${money(80.52)} per attendee. Pilot 10 societies before scaling.\n\n**Priority 3: show-up programme.** Use a 10% holdout to test whether T−7/T−2/T−0 reminders create additional verified attendance.\n\nI would not scale broad paid social or flat-fee creators without evidence of incremental attendance.`;
      task={title:'Launch a 10-society partnership pilot',description:'Recruit 10 Delhi NCR college societies, assign group codes and track registrations plus verified show rate per society.',owner:'Partnerships lead',due:'T−10 weeks',priority:'High'};
    }else if(q.includes('task')||q.includes('create a task')){
      answer='I recommend turning the referral experiment into a trackable task: create unique invite links, test priority-entry versus merchandise rewards, and pay the reward only after a verified check-in. I can add that task below; it will not be saved until you confirm.';
      task={title:'A/B test referral rewards on verified check-ins',description:'Compare priority-entry versus merchandise rewards using unique referral links. Attribute one referred person once and reward only after admitted + verified check-in.',owner:'Growth PM',due:'T−10 weeks',priority:'High'};
    }else if(q.includes('data')||q.includes('reach')||q.includes('registration')||q.includes('spend')){
      answer=`From the supplied synthetic 2025 workbook: **${num(a.identifiedExternal)}** identified external people, **${num(a.registrations)}** registrations, **${num(a.uniqueVerifiedExternalAttendees)}** unique verified external attendees and **${money(a.marketingSpend)}** marketing spend.\n\nIdentified-to-registration conversion was ${pct(a.identifiedToRegistration*100)}. Registration-to-attendance conversion was ${pct(a.historicalRegistrationToAttendance*100)}. Summed platform-reported reach was ${num(a.platformReportedReach)} and landing sessions were ${num(a.landingSessions)}; neither is a globally unique-person count.`;
    }else{
      answer='I cannot answer that reliably from the current workspace data. The attendee workbook contains historical aggregate reach, registrations, campaign spend, attributed check-ins and the proposed growth plan, but it does not contain that specific information. Please reframe the question around a campaign, funnel metric, budget, target or task. I will not invent a number.';
    }
    return {answer,task};
  }
  function appendMessage(role,text,task=null){
    const wrap=document.createElement('div');wrap.className='message '+role;
    const avatar=document.createElement('div');avatar.className='message-avatar';avatar.textContent=role==='assistant'?'✳':'YB';
    const bubble=document.createElement('div');bubble.className='message-bubble';
    const body=document.createElement('p');body.style.whiteSpace='pre-line';body.textContent=text.replace(/\*\*/g,'');
    bubble.appendChild(body);
    if(task){
      const card=document.createElement('div');card.style.cssText='margin-top:9px;padding:10px;border:1px solid #cfe9dc;background:#f0f8f4;border-radius:8px';
      const title=document.createElement('b');title.style.cssText='display:block;font-size:10px;color:#2c6f59';title.textContent='Suggested task · awaiting your confirmation';
      const desc=document.createElement('p');desc.textContent=task.title+' · Owner: '+task.owner+' · Due: '+task.due;desc.style.cssText='font-size:9px;line-height:1.5;color:#5d786f;margin:5px 0';
      const btn=document.createElement('button');btn.className='primary-button';btn.style.cssText='padding:7px 10px;font-size:9px';btn.textContent='Confirm & create task';
      btn.addEventListener('click',()=>{state.tasks.unshift({id:state.nextTaskId++, ...task, status:'Not started'});saveState();renderTasks();toast('Confirmed: task created.');btn.disabled=true;btn.textContent='✓ Task created';});
      card.append(title,desc,btn);bubble.appendChild(card);
    }
    const time=document.createElement('span');time.className='message-time';time.textContent=role==='assistant'?'GROUNDED IN CURRENT WORKSPACE':'YOU';bubble.appendChild(time);wrap.append(avatar,bubble);document.getElementById('chatMessages').appendChild(wrap);document.getElementById('chatMessages').scrollTop=999999;
  }
  async function askCopilot(question){
    appendMessage('user',question);
    const messages=document.getElementById('chatMessages');const typing=document.createElement('div');typing.className='message assistant';typing.innerHTML='<div class="message-avatar">✳</div><div class="message-bubble"><p>Checking current workspace data…</p></div>';messages.appendChild(typing);messages.scrollTop=999999;
    let result=null;
    try{
      const snapshot={actuals:SEED.actuals,historicalCampaigns:SEED.historicalCampaigns,bets:state.bets,tasks:state.tasks,projectedAttendees:projectedAttendees(),selectedTarget:targetValue(),targetMode:state.targetMode};
      const res=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question,snapshot})});
      if(res.ok){const data=await res.json();if(data&&data.answer) result={answer:data.answer,task:data.task||null};}
    }catch(e){ /* local demo mode */ }
    if(!result) result=localCopilot(question);
    typing.remove();appendMessage('assistant',result.answer,result.task||null);
  }

  // Navigation and global events.
  document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
  document.querySelectorAll('[data-goto]').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.goto)));
  document.getElementById('targetMode').addEventListener('change',e=>{state.targetMode=e.target.value;saveState();renderOverview();toast('Scenario target updated.');});
  document.getElementById('resetDemo').addEventListener('click',()=>{if(confirm('Reset all local demo edits and restore the original seeded workspace?')){localStorage.removeItem(STORAGE_KEY);state=loadState();renderAll();toast('Demo workspace reset.');}});
  document.getElementById('addBetBtn').addEventListener('click',()=>openModal('bet'));
  document.getElementById('addTaskBtn').addEventListener('click',()=>openModal('task'));
  document.getElementById('closeModal').addEventListener('click',closeModal);
  document.getElementById('cancelModal').addEventListener('click',closeModal);
  document.getElementById('modalBackdrop').addEventListener('click',e=>{if(e.target.id==='modalBackdrop')closeModal();});
  document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{currentFilter=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(x=>x.classList.toggle('selected',x===b));renderTasks();}));
  document.querySelectorAll('[data-prompt]').forEach(b=>b.addEventListener('click',()=>{setView('copilot');document.getElementById('chatInput').value=b.dataset.prompt;document.getElementById('chatForm').requestSubmit();}));
  document.getElementById('chatForm').addEventListener('submit',e=>{e.preventDefault();const input=document.getElementById('chatInput');const q=input.value.trim();if(!q)return;input.value='';askCopilot(q);});
  document.getElementById('clearChat').addEventListener('click',()=>{document.getElementById('chatMessages').innerHTML='';appendMessage('assistant','Chat cleared. Ask a question about the current campaign, funnel, budget or task data.');});
  renderAll();
  bootstrapRemoteState();
})();
