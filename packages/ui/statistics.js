import {periodSummary,bucketSeries,dayNumber} from '../analytics/summary.js';
import {icon} from './icons.js';
const ns='http://www.w3.org/2000/svg';
export function statisticsView({state,pet,days,type,onReports,onPeriod,onType,onAdd,onHistory,el,button,t}){
 const summary=periodSummary(state,pet.id,days),locale=state.settings.lang;
 const n=v=>new Intl.NumberFormat(locale,{maximumFractionDigits:2}).format(v);
 const recordLabel=count=>t(count===1?'statsEntry':'statsEntries');
 const date=day=>new Intl.DateTimeFormat(locale,{day:'numeric',month:'short'}).format(new Date(day+'T12:00:00'));
 const fullDate=day=>new Intl.DateTimeFormat(locale,{dateStyle:'medium'}).format(new Date(day+'T12:00:00'));
 const unit=k=>({food:'g',water:'ml',weight:'kg',expense:'EUR'})[k];
 const amount=(value,k)=>value===null?'—':k==='expense'?new Intl.NumberFormat(locale,{style:'currency',currency:'EUR'}).format(value/100):`${n(value)} ${unit(k)}`;
 const card=(...children)=>el('section',{class:'card stats-card'},...children);
 const metric=summary.metrics[type];
 const heading=(label,subtitle,action)=>el('div',{class:'stats-card-heading'},el('div',{},el('h2',{},label),subtitle?el('p',{class:'muted'},subtitle):null),action);
 const toolbar=el('section',{class:'stats-intro'},el('div',{},el('span',{class:'stats-eyebrow'},t('statsDiary')),el('h1',{},t('stats')),el('p',{},pet.name+' · '+t('statsSubtitle')),button([t('reportOpen'),icon('arrow')],onReports,'text-button')),el('img',{class:'stats-miko',src:'../../assets/branding/miko-reports.webp',alt:'',width:90,height:96}));
 const filters=el('div',{class:'stats-filters',role:'group','aria-label':t('range')},[7,30,90,365].map(value=>button(`${value} ${t('days')}`,()=>onPeriod(value),value===days?'selected':'')));
 filters.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String([7,30,90,365][i]===days)));
 const overview=el('div',{class:'stats-overview'},el('p',{},icon('appointment'),fullDate(summary.start)+' – '+fullDate(summary.end)),el('span',{},n(summary.count)+' '+recordLabel(summary.count)));
 const metricCards=el('div',{class:'stats-metric-grid'},['weight','food','water','expense'].map(k=>{
  const m=summary.metrics[k],delta=m.change===null?t(k==='weight'?'statsMoreWeights':'statsNoComparison'):`${m.change>0?'+':''}${amount(m.change,k)}${m.percent===null?'':` (${m.percent>0?'+':''}${n(m.percent)}%)`}`;
  return el('article',{class:`stats-metric ${k}`},el('div',{class:'stats-metric-label'},el('span',{class:`icon-tile ${k}`},icon(k)),el('span',{},t(k))),el('strong',{},amount(m.value,k)),el('span',{class:'stats-metric-count'},n(m.count)+' '+recordLabel(m.count)),el('p',{class:'stats-delta'},delta),el('small',{},t(k==='weight'?'statsInPeriod':'statsPreviousPeriod')));
 }));
 const tabs=el('div',{class:'stats-chart-tabs',role:'group','aria-label':t('kind')},['weight','food','water','expense'].map(k=>{const b=button([icon(k),t(k)],()=>onType(k),type===k?'selected':'');b.setAttribute('aria-pressed',String(type===k));return b;}));
 const chart=drawChart(metric,type,summary,{el,t,n,date,fullDate,amount});
 const daily=metric.daily.filter(x=>x.value!==null);
 const details=daily.length?el('details',{class:'stats-data'},el('summary',{},t('statsViewData')+' · '+n(daily.length)),el('div',{class:'stats-data-scroll'},el('table',{},el('caption',{class:'sr'},t(type)+' · '+t('statsDailyValues')),el('thead',{},el('tr',{},el('th',{scope:'col'},t('statsDay')),el('th',{scope:'col'},t('value')))),el('tbody',{},daily.map(item=>el('tr',{},el('td',{},fullDate(item.day)),el('td',{},amount(item.value,type)))))))):null;
 const trend=card(heading(t(type==='weight'?'weightTrend':'statsRecordedAmounts'),t(type==='weight'?'statsWeightMethod':'statsAmountsMethod')),tabs,el('div',{class:'stats-chart-summary'},el('div',{},el('small',{},t(type==='weight'?'lastWeight':'statsPeriodTotal')),el('strong',{},amount(metric.value,type))),el('span',{},`${metric.days} / ${days} `+t('statsMeasuredDays'))),chart,el('div',{class:'stats-chart-legend'},el('span',{},el('i',{class:'legend-observed'}),t('statsRecorded')),type!=='weight'?el('span',{},el('i',{class:'legend-missing'}),t('statsNoMeasurement')):null),details);
 const diary=card(heading(t('statsDiaryOverview')),el('div',{class:'stats-diary-numbers'},el('div',{},el('strong',{},String(summary.activeDays)),el('span',{},t('statsDaysWithEntries'))),el('div',{},el('strong',{},String(summary.completed)),el('span',{},t('statsCompletedCare')))),el('p',{class:'stats-explanation'},t('statsMissingNotice')));
 const categories=card(heading(t('statsCategories'),t('statsCategoriesHelp'),button([t('viewAll'),icon('arrow')],()=>onHistory('all'),'text-button')),summary.categories.length?el('div',{class:'stats-category-list'},summary.categories.map(item=>{
  const b=button([el('span',{class:'stats-category-name'},icon(item.type),t(item.type)),el('b',{},String(item.count)),el('span',{class:'stats-category-track','aria-hidden':'true'},el('i',{style:`width:${item.count/summary.count*100}%`}))],()=>onHistory(item.type),'stats-category');b.setAttribute('aria-label',`${t(item.type)}: ${item.count} ${recordLabel(item.count)}`);return b;
 })):el('div',{class:'empty-state'},el('span',{class:'empty-paw'},icon('paw')),el('p',{class:'muted'},t('none'))));
 const empty=summary.count===0&&summary.completed===0?el('section',{class:'stats-empty'},icon('sparkle'),el('div',{},el('h2',{},t('statsEmptyTitle')),el('p',{},t('statsEmptyBody'))),button([icon('add'),t('add')],()=>onAdd(type))):null;
 return [toolbar,filters,overview,empty,metricCards,el('div',{class:'stats-layout'},trend,el('div',{},diary,categories)),el('p',{class:'stats-footnote'},icon('shield'),t('medical'))].filter(Boolean);
}
function drawChart(metric,type,summary,{el,t,n,date,fullDate,amount}){
 const svg=document.createElementNS(ns,'svg');for(const[k,v]of Object.entries({viewBox:'0 0 560 240',class:'chart stats-chart',role:'img','aria-label':`${t(type)} · ${date(summary.start)} – ${date(summary.end)} · ${metric.days} ${t('statsMeasuredDays')}`}))svg.setAttribute(k,v);
 const shape=(tag,attrs,text)=>{const node=document.createElementNS(ns,tag);for(const[k,v]of Object.entries(attrs))node.setAttribute(k,v);if(text!==undefined)node.textContent=text;svg.append(node);return node;};
 const axis=v=>new Intl.NumberFormat(document.documentElement.lang,{notation:'compact',maximumFractionDigits:1}).format(v);
 const observed=metric.daily.filter(x=>x.value!==null),x0=57,x1=540,y0=23,y1=196;
 if(!observed.length)return el('div',{class:'stats-chart-empty'},icon(type),el('p',{},t('statsNoMeasurement')),el('small',{},t('statsStartChart')));
 const series=type==='weight'?observed:bucketSeries(metric.daily),values=series.filter(x=>x.value!==null).map(x=>x.value);
 let lo=type==='weight'?Math.min(...values):0,hi=Math.max(...values);
 if(type==='weight'){const pad=Math.max((hi-lo)*.2,.1);lo=Math.max(0,lo-pad);hi+=pad;}else hi=hi||1;
 const y=value=>y1-(value-lo)/(hi-lo)*(y1-y0);
 for(let i=0;i<4;i++){const value=lo+(hi-lo)*i/3,cy=y(value);shape('line',{x1:x0,y1:cy,x2:x1,y2:cy,class:'stats-grid-line'});shape('text',{x:x0-9,y:cy+4,'text-anchor':'end',class:'stats-axis'},type==='weight'?n(value):axis(type==='expense'?value/100:value));}
 shape('text',{x:x0,y:12,class:'stats-axis'},({food:'g',water:'ml',weight:'kg',expense:'EUR'})[type]);
 if(type==='weight'){
  const x=day=>x0+(summary.days===1?.5:(dayNumber(day)-dayNumber(summary.start))/(summary.days-1))*(x1-x0);
  const points=observed.map(item=>[x(item.day),y(item.value)]);
  if(points.length>1){shape('path',{d:`M${points[0][0]},${y1} L${points.map(p=>p.join(',')).join(' L')} L${points.at(-1)[0]},${y1} Z`,class:'stats-area'});shape('polyline',{points:points.map(p=>p.join(',')).join(' '),class:'stats-line'});}
  observed.forEach((item,i)=>{const p=points[i],dot=shape('circle',{cx:p[0],cy:p[1],r:observed.length>90?2:4,class:'stats-dot'}),title=document.createElementNS(ns,'title');title.textContent=`${fullDate(item.day)} · ${amount(item.value,type)}`;dot.append(title);});
 }else{
  const width=(x1-x0)/series.length;
  series.forEach((item,i)=>{const x=x0+width*i+width*.2,w=width*.6;let mark;if(item.value===null){mark=shape('rect',{x,y:y1-8,width:w,height:8,rx:3,class:'stats-bar-missing'});}else if(item.value===0){mark=shape('circle',{cx:x+w/2,cy:y1,r:3,class:'stats-dot'});}else{mark=shape('rect',{x,y:y(item.value),width:w,height:y1-y(item.value),rx:5,class:'stats-bar'});}const title=document.createElementNS(ns,'title');title.textContent=`${fullDate(item.start)} – ${fullDate(item.end)}: ${item.value===null?t('statsNoMeasurement'):amount(item.value,type)} · ${item.observed}/${item.total} ${t('statsMeasuredDays')}`;mark.append(title);});
 }
 for(const [day,x,anchor]of [[summary.start,x0,'start'],[summary.end,x1,'end']])shape('text',{x,y:224,'text-anchor':anchor,class:'stats-axis'},date(day));
 return svg;
}
