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
function setup(){
  try{stars=new Set(JSON.parse(localStorage.getItem(NAME)||'[]'));}catch{}
  $('view').onclick=e=>{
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
  panel('登记记录 · 按最近更新排序',a.map(r=>'<article><div class="row"><a href="https://clinicaltrials.gov/study/'+r.nct+'" target="_blank" rel="noopener">'+r.nct+' ↗</a><button data-star="'+r.nct+'">'+(stars.has(r.nct)?'★ 已关注':'☆ 关注')+'</button></div><p><b>'+esc(r.title)+'</b></p><mark>'+esc(r.status)+'</mark>　<small>'+esc(r.phase)+'　更新 '+esc(r.updated)+'</small></article>').join('')||'没有符合条件的记录。关注筛选仅覆盖当前数据集。')};
}

