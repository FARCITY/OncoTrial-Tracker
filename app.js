const api='https://www.clinicaltrials.gov/api/v2/studies';
function unpack(j){
  return j.studies.map(({protocolSection:p})=>({
    nct:p.identificationModule.nctId,title:p.identificationModule.briefTitle,
    status:p.statusModule.overallStatus,phase:(p.designModule?.phases??[]).join(' / ')||'—',
    updated:p.statusModule.lastUpdatePostDateStruct?.date??'—'
  }));
}
async function online(){
  const term=$('term').value.trim();check(term,'请输入检索词');
  const params={'query.cond':'cancer','query.term':term,sort:'LastUpdatePostDate:desc',pageSize:'50',fields:'NCTId,BriefTitle,OverallStatus,Phase,LastUpdatePostDate'};
  let j;
  try{j=await getJSON(api,params);}catch{j=await getJSON(api.replace('www.',''),params);}
  return [unpack(j),'ClinicalTrials.gov · cancer / '+term+' · 最近更新的前 50 条以内'];
}
let stars=new Set();
let baseline=null;
function snapshotDiff(before,after){
  const old=new Map(before.map(r=>[r.nct,r])),now=new Map(after.map(r=>[r.nct,r]));
  const changes=[];
  for(const id of new Set([...now.keys(),...old.keys()])){
    const a=old.get(id),b=now.get(id);
    let kind;
    if(!a)kind='本次新增命中';
    else if(!b)kind='本次未命中';
    else if(a.status!==b.status)kind='状态变化';
    else if(['updated','phase','title'].some(k=>a[k]!==b[k]))kind='登记更新';
    else continue;
    changes.push({nct:id,change:kind,previous:a?.status||'',current:b?.status||'',before_date:a?.updated||'',after_date:b?.updated||'',title:(b||a).title});
  }
  return changes;
}
function comparison(rows){
  let body='<div class="row"><button id="pin">设当前全表为基线</button>';
  if(!baseline)return panel('两次检索对比',body+'</div><small>先固定一次检索或导入的完整列表，再重新检索或导入第二份 CSV。基线仅在当前页面保留。</small>');
  const changes=snapshotDiff(baseline.rows,rows);
  const n=count(changes,r=>r.change==='状态变化');
  body+='<button id="clearBase">清除基线</button><button id="diff" '+(changes.length?'':'disabled')+'>导出变化 CSV</button></div>'+
    '<p class="sub">基线 · '+esc(baseline.label)+' （'+baseline.rows.length+' 条）</p><p>共 '+changes.length+' 条差异，其中 '+n+' 条登记状态变化。</p>'+
    '<small>比较两份完整列表，不受下方结果筛选影响。请保持查询条件一致。未命中可能因排序或条数限制，不能据此认定试验终止。</small>';
  if(changes.length)body+=table(['登记号','变化类型','原状态','现状态','原更新日','现更新日'],changes.map(c=>Object.values(c).slice(0,6)));
  return panel('两次检索对比',body);
}
function setup(){
  try{stars=new Set(JSON.parse(localStorage.getItem(NAME)||'[]'));}catch{}
  $('view').onclick=e=>{
    if(e.target.id==='pin'){baseline={label:origin,rows:data.slice()};refresh();return;}
    if(e.target.id==='clearBase'){baseline=null;refresh();return;}
    if(e.target.id==='diff'){run(()=>save('trial-changes.csv',csv(snapshotDiff(baseline.rows,data))));return;}
    const id=e.target.dataset.star;
    if(!id)return;
    stars.has(id)?stars.delete(id):stars.add(id);
    refresh();
    try{localStorage.setItem(NAME,JSON.stringify([...stars]));}catch{setStatus('浏览器未允许存储，关注仅在本次打开时有效');}
  };
}

function render(rows){
  unique(rows,'nct');
  check(rows.every(r=>/^NCT\d{8}$/.test(r.nct)&&r.status&&r.title&&r.updated),'请按模板检查 NCT、状态、标题及日期');
  const a=rows.filter(r=>(!$('only').checked||stars.has(r.nct))&&(!$('recruit').checked||r.status==='RECRUITING')&&r.title.toLowerCase().includes($('find').value.trim().toLowerCase())).sort((a,b)=>b.updated.localeCompare(a.updated));
  return {rows:a,html:cards([['匹配试验',a.length],['正在招募',count(a,r=>r.status==='RECRUITING')],['列表内已关注',count(a,r=>stars.has(r.nct))]])+
  comparison(rows)+panel('登记记录 · 按最近更新排序',a.map(r=>'<article><div class="row"><a href="https://clinicaltrials.gov/study/'+r.nct+'" target="_blank" rel="noopener">'+r.nct+' ↗</a><button data-star="'+r.nct+'">'+(stars.has(r.nct)?'★ 已关注':'☆ 关注')+'</button></div><p><b>'+esc(r.title)+'</b></p><mark>'+esc(r.status)+'</mark>　<small>'+esc(r.phase)+'　更新 '+esc(r.updated)+'</small></article>').join('')||'没有符合条件的记录。关注筛选仅覆盖当前数据集。')};
}
