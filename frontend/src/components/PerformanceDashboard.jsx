import {useEffect,useMemo,useState} from 'react';
import {Link} from 'react-router-dom';
import Brand from './Brand';
import { apiUrl } from '../lib/api';
import '../performance.css';

const money=(n)=>n==null?'—':(n<0?'-₹':'₹')+Math.abs(n).toLocaleString('en-IN',{maximumFractionDigits:2,minimumFractionDigits:2});
const pct=n=>n==null?'—':n.toFixed(1)+'%';
const num=n=>n==null?'—':n.toLocaleString('en-IN');
const today=()=>new Date().toISOString().slice(0,10);
function parseCSV(text){
  const rows=[];let row=[],field='',quoted=false;
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(c==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++}else quoted=!quoted}
    else if(c===','&&!quoted){row.push(field);field=''}
    else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&text[i+1]==='\n')i++;row.push(field);if(row.some(x=>x.trim()))rows.push(row);row=[];field=''}
    else field+=c;
  }
  row.push(field);if(row.some(x=>x.trim()))rows.push(row);
  if(quoted)throw Error('CSV mein unclosed quote hai.');
  if(rows.length<2)throw Error('CSV empty hai; header + trades chahiye.');
  const head=rows.shift().map(x=>x.trim().toLowerCase());
  for(const col of ['trade_date','symbol','net_pnl'])if(!head.includes(col))throw Error(`Missing column: ${col}. Format: trade_date,symbol,net_pnl,broker`);
  if(rows.length>5000)throw Error('Maximum 5000 rows per import.');
  return rows.map((r,i)=>{
    const get=k=>r[head.indexOf(k)]?.trim()||'';
    const amount=Number(get('net_pnl'));
    if(!/^\d{4}-\d{2}-\d{2}$/.test(get('trade_date'))||!Number.isFinite(amount)||!get('symbol'))throw Error(`Row ${i+2}: date YYYY-MM-DD, symbol aur numeric net_pnl required.`);
    return {trade_date:get('trade_date'),symbol:get('symbol'),net_pnl:amount,broker:head.includes('broker')?get('broker')||'Unspecified':'Unspecified'};
  });
}
function compute(trades){
  const arr=[...trades].sort((a,b)=>a.trade_date.localeCompare(b.trade_date));
  const wins=arr.filter(t=>t.net_pnl>0), losses=arr.filter(t=>t.net_pnl<0);
  const sum=x=>x.reduce((s,t)=>s+Number(t.net_pnl),0);
  const profit=sum(wins),loss=-sum(losses);let cur=0;
  const equity=arr.map(t=>({date:t.trade_date,value:Math.round((cur+=Number(t.net_pnl))*100)/100}));
  const months={};const days={};
  for(const t of arr){const m=t.trade_date.slice(0,7);months[m]=(months[m]||0)+Number(t.net_pnl);days[t.trade_date]=(days[t.trade_date]||0)+Number(t.net_pnl)}
  const monthRanks=Object.entries(months).sort((a,b)=>b[1]-a[1]);
  const dates=Object.entries(days).sort((a,b)=>a[0].localeCompare(b[0]));
  return {n:arr.length,pnl:sum(arr),wins:wins.length,losses:losses.length,winRate:(wins.length+losses.length)?100*wins.length/(wins.length+losses.length):null,
  avgWin:wins.length?profit/wins.length:null,avgLoss:losses.length?-loss/losses.length:null,profitFactor:loss>0?profit/loss:null,
  maxWin:wins.length?Math.max(...wins.map(t=>t.net_pnl)):null,maxLoss:losses.length?Math.min(...losses.map(t=>t.net_pnl)):null,
  bestTrade:[...arr].sort((a,b)=>b.net_pnl-a.net_pnl)[0]||null,bestMonth:monthRanks[0]||null,
  equity,months,days,dates:dates.slice(-7)};
}
function EquityChart({points}){
  if(!points.length)return <div className="perf-empty">Real trade CSV import karne par cumulative P&L curve dikhegi.</div>;
  const vals=[0,...points.map(p=>p.value)],lo=Math.min(...vals),hi=Math.max(...vals),range=Math.max(hi-lo,1),w=740,h=225,pad=22;
  const x=i=>pad+(w-2*pad)*(i/(Math.max(points.length-1,1)));
  const y=v=>pad+(h-2*pad)*(hi-v)/range;
  const poly=points.map((p,i)=>`${x(i)},${y(p.value)}`).join(' ');
  return <svg className="perf-chart" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" role="img" aria-label="Cumulative net P and L from uploaded trades">
    {[0,.25,.5,.75,1].map(f=><line key={f} x1="0" x2={w} y1={pad+(h-2*pad)*f} y2={pad+(h-2*pad)*f} stroke="#ffffff17"/>) }
    <line x1="0" y1={y(0)} x2={w} y2={y(0)} stroke="#ffffff36" strokeDasharray="5 6"/>
    <polyline points={poly} fill="none" stroke={points.at(-1).value>=0?'#63e8a6':'#ff7d70'} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke"/>
    <circle cx={x(points.length-1)} cy={y(points.at(-1).value)} r="5" fill="#ff952c"/>
  </svg>;
}
const years=[2024,2025,2026,2027];
export default function PerformanceDashboard(){
  const [all,setAll]=useState([]);const [status,setStatus]=useState('Loading imported trades…');const [busy,setBusy]=useState(false);
  const [filter,setFilter]=useState('all');const [year,setYear]=useState(new Date().getFullYear());const [csvName,setCsvName]=useState('');
  const refresh=async()=>{const res=await fetch(apiUrl('/api/performance'),{credentials:'include'});if(!res.ok)throw Error('Session expired. Sign in again.');const d=await res.json();setAll(d.trades||[]);setStatus(d.trades?.length?'Showing imported, unverified CSV trade data.':'No trades imported. Upload your actual broker trade report CSV.');};
  useEffect(()=>{refresh().catch(e=>setStatus(e.message))},[]);
  const importFile=async e=>{
    const file=e.target.files?.[0];if(!file)return;setBusy(true);setCsvName(file.name);
    try{if(file.size>1_000_000)throw Error('CSV limit 1MB.');const trades=parseCSV(await file.text());
      if(!window.confirm(`Replace previous imported trades with ${trades.length} rows from ${file.name}? Use only actual NET P&L after all charges.`))return;
      const r=await fetch(apiUrl('/api/performance/import'),{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({trades,confirm_net_after_costs:true})});const data=await r.json();if(!r.ok)throw Error(data.detail||'Import failed');await refresh();setStatus(`${data.imported_count} net-P&L trades imported from ${file.name}. Data is NOT independently broker-verified.`);
    }catch(ex){setStatus(ex.message)}finally{setBusy(false);e.target.value=''};
  };
  const current=useMemo(()=>{
    const d=new Date(),ds=t=>new Date(t.trade_date+'T12:00:00');
    return all.filter(t=>{if(filter==='today')return t.trade_date===today();if(filter==='week'){let s=new Date(d);s.setDate(d.getDate()-6);return ds(t)>=s}if(filter==='month')return t.trade_date.slice(0,7)===today().slice(0,7);return true})
  },[all,filter]);
  const s=useMemo(()=>compute(current),[current]);
  const months=Array.from({length:12},(_,i)=>{const k=`${year}-${String(i+1).padStart(2,'0')}`;return {label:new Date(year,i).toLocaleString('en-US',{month:'short'}).toUpperCase(),value:s.months[k]||0,hasData:Object.hasOwn(s.months,k)}});
  const kpis=[['Net P&L',money(s.n?s.pnl:null)],['Win Rate',pct(s.winRate)],['No. of Trades',num(s.n)],['Average Win',money(s.avgWin)],['Average Loss',money(s.avgLoss)],['Biggest Win',money(s.maxWin)],['Biggest Loss',money(s.maxLoss)],['Profit Factor',s.profitFactor==null?'—':s.profitFactor.toFixed(2)+'×']];
  return <div className="perf-shell"><aside className="perf-sidebar"><Link to="/"><Brand/></Link><div className="perf-subhead">YOUR WORKSPACE</div><Link to="/account">◎ &nbsp; Account</Link><Link to="/performance" className="perf-selected">▤ &nbsp; Performance</Link><Link to="/markets">⌁ &nbsp; Market Explorer</Link><Link to="/brokers">◇ &nbsp; Brokers</Link><Link to="/">⌂ &nbsp; Homepage</Link><p>Analytics from your imported trade records, not advertised strategy returns.</p></aside>
    <main className="perf-main"><div className="perf-top"><span className="perf-kicker">ORBIQUANT / PERSONAL ANALYTICS</span><Link to="/account">My account ↗</Link></div>
      <div className="perf-heading"><div><span className="perf-kicker">ACTUAL IMPORTED TRADE DATA</span><h1>Performance <em>Statistics.</em></h1><p>No fictitious returns. Results are calculated exclusively from your uploaded CSV.</p></div><label className="perf-upload">{busy?'Importing…':'↑ Import Broker CSV'}<input type="file" accept=".csv,text/csv" disabled={busy} onChange={importFile} hidden/></label></div>
      <div className="perf-note" role="status">{status} {csvName&&`· Last selected file: ${csvName}`}</div>
      <div className="perf-tabs">{[['all','All'],['today','Today'],['week','Last 7 Days'],['month','This Month']].map(([k,v])=><button key={k} type="button" className={filter===k?'active':''} onClick={()=>setFilter(k)}>{v}</button>)}<span>Net realized P&L (after costs) · User-supplied, not independently verified</span></div>
      <section className="perf-overview"><div className="perf-panel"><div className="perf-panel-title"><b>Overview</b><span className={s.pnl>=0?'up':'down'}>{s.n?money(s.pnl):'No data'}</span></div><EquityChart points={s.equity}/><p className="perf-footnote">Cumulative net profit & loss, not account equity. Results do not establish future returns.</p></div><div className="perf-kpis">{kpis.map(([k,v])=><div key={k} className="perf-kpi"><small>{k}</small><strong>{v}</strong></div>)}</div></section>
      <section className="perf-insights"><h2>Insights from imported trades</h2><div className="perf-insight-grid"><div className="perf-panel"><span className="perf-kicker">MOST PROFITABLE TRADE</span><h3>{s.bestTrade?.net_pnl>0?s.bestTrade.symbol:'—'}</h3><strong className="up">{s.bestTrade?.net_pnl>0?money(s.bestTrade.net_pnl):'No profitable trades'}</strong><p>{s.bestTrade?.net_pnl>0?s.bestTrade.trade_date:'Based on actual uploaded results'}</p></div><div className="perf-panel"><span className="perf-kicker">BEST MONTH</span><h3>{s.bestMonth?.[1]>0?s.bestMonth[0]:'—'}</h3><strong className="up">{s.bestMonth?.[1]>0?money(s.bestMonth[1]):'No positive months'}</strong><p>Monthly net realized P&L</p></div><div className="perf-panel perf-days"><span className="perf-kicker">LAST 7 RECORDED TRADING DAYS</span><div className="perf-day-bars">{s.dates.length?s.dates.map(([d,v])=><div key={d} className="perf-day"><span title={money(v)} style={{height:`${Math.max(4,Math.min(80,Math.abs(v)/(Math.max(...s.dates.map(x=>Math.abs(x[1])),1))*80))}px`,background:v>=0?'#43d98a':'#f0726c'}}/><small>{d.slice(5)}</small></div>):<p>No records</p>}</div></div></div></section>
      <section className="perf-panel perf-calendar"><div className="perf-panel-title"><h2>Profit & Loss Calendar</h2><div className="perf-year">{[year-1,year,year+1].map(y=><button type="button" key={y} className={y===year?'active':''} onClick={()=>setYear(y)}>{y}</button>)}</div></div><div className="perf-months">{months.map(m=><div key={m.label} className={'perf-month '+(m.hasData?(m.value>=0?'gain':'loss'):'none')}><strong>{m.label} {year}</strong><span>{m.hasData?money(m.value):'No trades'}</span></div>)}</div></section>
      <div className="perf-data-privacy"><b>Data transparency:</b> This view shows your imported CSV only. Not synced with brokers, not independently verified, and not Orbiquant's advertised strategy performance. No orders or payment transactions are executed here. <Link to="/markets">View permitted market quotes ↗</Link></div>
    </main></div>;
}
