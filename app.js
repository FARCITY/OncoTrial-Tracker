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
  mountTopics();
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
  comparison(rows)+panel('登记记录 · 按最近更新排序',a.map(r=>'<article><div class="row"><a href="https://clinicaltrials.gov/study/'+r.nct+'" target="_blank" rel="noopener">'+r.nct+' ↗</a><button data-star="'+r.nct+'">'+(stars.has(r.nct)?'★ 已关注':'☆ 关注')+'</button></div><p><b>'+esc(r.title)+'</b></p><mark>'+esc(r.status)+'</mark>　<small>'+esc(r.phase)+'　更新 '+esc(r.updated)+'</small>'+trialNote(r.nct)+'</article>').join('')||'没有符合条件的记录。关注筛选仅覆盖当前数据集。')};
}

const IS_PAPER=false;
function topicPapers(index){
  return TOPICS.papers.filter(p=>!index||p.group===index-1);
}
function topicIDs(index){
  return [...new Set(topicPapers(index).flatMap(p=>p.ids))];
}
function topicTrials(index){
  return TOPICS.sample.filter(r=>topicIDs(index).includes(r.nct));
}
function topicMatrix(index){
  return topicPapers(index).flatMap(p=>(p.ids.length?p.ids:['']).map(id=>({
    topic:TOPICS.groupNames[p.group],pmid:p.pmid,nct:id,study_design:p.design,
    question:p.question,pubmed:'https://pubmed.ncbi.nlm.nih.gov/'+p.pmid+'/',
    registration:id?'https://clinicaltrials.gov/study/'+id:''
  })));
}
function paperTags(id){
  const p=TOPICS.papers.find(r=>r.pmid===id);
  return p?[p.label,p.design,p.question,...p.ids].join(' · '):'';
}
function paperNote(id){
  const p=TOPICS.papers.find(r=>r.pmid===id);
  if(!p)return '';
  const links=p.ids.map(x=>'<a target="_blank" rel="noopener" href="https://clinicaltrials.gov/study/'+x+'">'+x+' ↗</a>').join('　');
  return '<div class="study"><b>'+esc(p.label)+'</b>　'+esc(p.design)+'<p>'+esc(p.question)+'</p>'+(links||'摘要未列出登记号')+'</div>';
}
function trialNote(id){
  const items=TOPICS.papers.filter(p=>p.ids.includes(id));
  if(!items.length)return '';
  return '<div class="study">相关报告 · '+items.map(p=>'<a target="_blank" rel="noopener" href="https://pubmed.ncbi.nlm.nih.gov/'+p.pmid+'/">'+p.date.slice(0,4)+' '+esc(p.label)+' ↗</a>').join('　')+'</div>';
}
async function topicOnline(index){
  const articles=topicPapers(index);
  if(IS_PAPER){
    const query='SRC:MED AND ('+articles.map(p=>'EXT_ID:'+p.pmid).join(' OR ')+')';
    const list=unpack(await getJSON(api,{query,format:'json',pageSize:15,resultType:'core'}));
    const matched=articles.map(p=>list.find(r=>r.pmid===p.pmid)||p);
    check(matched.some(r=>r.abstract),'未获取到摘要');
    return [matched,'Europe PMC · 已返回 '+count(matched,r=>r.abstract)+' / '+articles.length+' 篇摘要，缺失项保留题录'];
  }
  const ids=topicIDs(index);
  const params={'filter.ids':ids.join(','),fields:'NCTId,BriefTitle,OverallStatus,Phase,LastUpdatePostDate'};
  let j;
  try{j=await getJSON(api,params);}catch{j=await getJSON(api.replace('www.',''),params);}
  const list=unpack(j);
  check(ids.every(id=>list.some(r=>r.nct===id))&&ids.length===list.length,'部分登记未返回，未替换当前列表');
  return [list,'ClinicalTrials.gov · 按专题登记号实时查询'];
}
function mountTopics(){
  const selected=()=>Number($('topic').value);
  const describe=()=>{
    const k=selected();
    $('topicInfo').textContent='所选范围 · '+topicPapers(k).length+' 篇论文 / '+topicIDs(k).length+' 个登记号。'+
    (IS_PAPER?'专题不受普通检索日期限制，留意同一登记号下的人群重叠。':'部分记录的 UNKNOWN 表示状态不明，请核对登记日期。')+' 对照表按所选范围导出。';
  };
  describe();$('topic').onchange=describe;
  $('topicExport').onclick=()=>save('evidence-map.csv',csv(topicMatrix(selected())));
  const apply=(rows,label,k)=>{
    $('find').value='';
    if(IS_PAPER)$('reading').value='全部';
    else{$('only').checked=false;$('recruit').checked=false;}
    loadData(rows,label+' · '+(TOPICS.groupNames[k-1]||'全部主题'));
  };
  $('topicLoad').onclick=()=>run(()=>{
    const k=selected();
    apply(IS_PAPER?topicPapers(k).map(({pmid,title,date,journal,abstract})=>({pmid,title,date,journal,abstract})):topicTrials(k),'专题快照 · 2026-12-23',k);
  });
  $('topicFetch').onclick=()=>run(async()=>{
    const k=selected(),id=++requestId;
    $('topicFetch').disabled=true;setStatus('正在核对公开记录…');
    try{const [rows,label]=await topicOnline(k);if(id===requestId)apply(rows,label,k);}
    catch(e){if(id===requestId)throw e;}
    finally{$('topicFetch').disabled=false;}
  });
}
