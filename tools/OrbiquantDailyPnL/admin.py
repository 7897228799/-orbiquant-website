#!/usr/bin/env python3
# ORBIQUANT_MANUAL_PNL_SERVER_V1 / AUTO_STATS_V2 - PRIVATE, 127.0.0.1 ONLY
"""Private local dashboard for manual daily backtest result publishing.
No broker integration, no strategy execution, no external web listeners.
"""
import argparse
import csv
import io
import json
import os
import secrets
import sqlite3
import subprocess
import sys
import time
import webbrowser
from datetime import date, datetime, timedelta, timezone
from decimal import Decimal, InvalidOperation
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Lock
from urllib.parse import parse_qs, urlsplit

NAMES = ('ThetaShield', 'TrendArmor', 'Decaymax', 'SleepTight')
SLUGS = {name.casefold(): name for name in NAMES}
IST = timezone(timedelta(hours=5, minutes=30))
LOCAL_PORT = 8768
LOCK = Lock()


def today_ist():
    return datetime.now(IST).date()


def parse_date(value):
    if not isinstance(value, str) or len(value) != 10:
        raise ValueError('Date must be YYYY-MM-DD')
    try:
        parsed = date.fromisoformat(value)
    except ValueError:
        raise ValueError('Invalid date') from None
    if parsed.isoformat() != value or parsed > today_ist():
        raise ValueError('Future dates are not accepted')
    if parsed.weekday() >= 5:
        raise ValueError('Saturday and Sunday are not trading days')
    return parsed


def parse_record(row):
    # Column and case aliases intentionally limited: no guessing or generated results.
    clean = {str(k).strip().casefold().replace('_', ''): v for k, v in row.items() if k is not None}
    stamp = str(clean.get('date', '')).strip()
    parse_date(stamp)
    strategy = SLUGS.get(str(clean.get('strategy', '')).strip().casefold())
    if strategy is None:
        raise ValueError('Unknown strategy; choose one of the four ORBIQUANT strategies')
    source = str(clean.get('source', 'backtest') or 'backtest').strip().casefold()
    if source not in ('backtest', 'paper'):
        raise ValueError('Source must be backtest or paper')
    status = str(clean.get('status', 'result') or 'result').strip().casefold().replace(' ', '_')
    if status not in ('result', 'no_trade', 'missing_data'):
        raise ValueError('Status must be result, no_trade or missing_data')
    raw = clean.get('netpnl', clean.get('pnl', ''))
    if status in ('no_trade','missing_data'):
        amount = Decimal('0.00')
    else:
        try:
            amount = Decimal(str(raw).strip().replace(',', ''))
            if not amount.is_finite() or abs(amount) > 100000000 or amount.as_tuple().exponent < -2:
                raise InvalidOperation()
        except (InvalidOperation, ValueError):
            raise ValueError('NetPnL must be a finite number with <= 2 decimals') from None
        amount = amount.quantize(Decimal('0.01'))
    return {'date': stamp, 'strategy': strategy, 'net_pnl': str(amount), 'status': status, 'source': source}


def connect_db(path):
    path.parent.mkdir(parents=True, exist_ok=True)
    db = sqlite3.connect(str(path), timeout=20)
    db.execute('PRAGMA journal_mode=WAL')
    db.execute('''CREATE TABLE IF NOT EXISTS daily_results (
      date TEXT NOT NULL, strategy TEXT NOT NULL, net_pnl TEXT NOT NULL,
      status TEXT NOT NULL, source TEXT NOT NULL, updated_at TEXT NOT NULL,
      PRIMARY KEY(date, strategy))''')
    db.execute('''CREATE TABLE IF NOT EXISTS audit (
      id INTEGER PRIMARY KEY AUTOINCREMENT, date TEXT, strategy TEXT,
      old_json TEXT, new_json TEXT, changed_at TEXT)''')
    db.commit()
    return db


def upsert(db, item):
    stamp = datetime.now(IST).isoformat()
    old = db.execute('SELECT date,strategy,net_pnl,status,source FROM daily_results WHERE date=? AND strategy=?',
                     (item['date'], item['strategy'])).fetchone()
    if old and old[4] != item['source']:
        raise ValueError('This date/strategy already has a different data source; existing record preserved.')
    db.execute('''INSERT INTO daily_results(date,strategy,net_pnl,status,source,updated_at)
      VALUES(?,?,?,?,?,?) ON CONFLICT(date,strategy) DO UPDATE SET
      net_pnl=excluded.net_pnl, status=excluded.status, source=excluded.source, updated_at=excluded.updated_at''',
      (item['date'], item['strategy'], item['net_pnl'], item['status'], item['source'], stamp))
    old_entry = dict(zip(('date','strategy','net_pnl','status','source'), old)) if old else None
    db.execute('INSERT INTO audit(date,strategy,old_json,new_json,changed_at) VALUES(?,?,?,?,?)',
               (item['date'],item['strategy'],json.dumps(old_entry),json.dumps(item),stamp))


def publish_records(db, json_path):
    """Reject same-day publication server-side, regardless of UI calendar or clock locale."""
    cutoff = (today_ist() - timedelta(days=1)).isoformat()
    rows = db.execute('''SELECT date, strategy, net_pnl, status, source FROM daily_results
                         WHERE date<=? ORDER BY date, strategy''', (cutoff,)).fetchall()
    records = [dict(date=d,strategy=s,net_pnl=float(p),status=status,source=source)
               for d,s,p,status,source in rows]
    payload = {'schema': 1, 'published_as_of_ist': datetime.now(IST).isoformat(),
               'disclosure': 'Manually supplied historical backtest/paper results, not independently verified.',
               'records': records}
    json_path.parent.mkdir(parents=True, exist_ok=True)
    tmp = json_path.with_name('.orbiquant-pnl-' + secrets.token_hex(6) + '.tmp')
    try:
        tmp.write_text(json.dumps(payload,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
        os.replace(tmp, json_path)
    finally:
        tmp.unlink(missing_ok=True)
    return len(records)


def import_csv(db, text):
    if len(text.encode('utf-8')) > 2_000_000:
        raise ValueError('CSV too large (maximum 2 MB)')
    reader = csv.DictReader(io.StringIO(text.lstrip('\ufeff')))
    if not reader.fieldnames or not {'date','strategy'}.issubset({s.strip().lower() for s in reader.fieldnames}):
        raise ValueError('CSV requires Date, Strategy and NetPnL columns')
    rows = []
    for line, row in enumerate(reader, start=2):
        if line > 20002:
            raise ValueError('Maximum 20,000 rows per import')
        try:
            rows.append(parse_record(row))
        except ValueError as err:
            raise ValueError(f'CSV row {line}: {err}') from None
    if not rows:
        raise ValueError('CSV contains no records')
    with db:
        for row in rows:
            upsert(db, row)
    return len(rows)



SEED = [['2025-12-02', 'result', '3449.77'], ['2025-12-09', 'result', '-2202.37'], ['2025-12-16', 'result', '1534.06'], ['2025-12-23', 'no_trade', '0.00'], ['2025-12-30', 'result', '250.52'], ['2026-01-06', 'result', '166.21'], ['2026-01-13', 'result', '-238.43'], ['2026-01-20', 'result', '2898.31'], ['2026-01-27', 'result', '-2050.81'], ['2026-02-03', 'result', '2485.12'], ['2026-02-10', 'result', '-1977.63'], ['2026-02-17', 'result', '2502.20'], ['2026-02-24', 'result', '3319.07'], ['2026-03-02', 'result', '-1892.31'], ['2026-03-10', 'no_trade', '0.00'], ['2026-03-17', 'result', '3233.07'], ['2026-03-24', 'result', '2978.01'], ['2026-03-30', 'no_trade', '0.00'], ['2026-04-07', 'result', '3768.47'], ['2026-04-13', 'result', '3703.46'], ['2026-04-21', 'result', '2765.47'], ['2026-04-28', 'result', '1466.65'], ['2026-05-05', 'result', '-2215.69'], ['2026-05-12', 'result', '2656.47'], ['2026-05-19', 'no_trade', '0.00'], ['2026-05-26', 'result', '-3002.11'], ['2026-06-02', 'result', '-2361.63'], ['2026-06-09', 'result', '-2182.69'], ['2026-06-16', 'result', '765.29'], ['2026-06-23', 'result', '-3283.67'], ['2026-06-30', 'no_trade', '0.00'], ['2026-07-07', 'result', '-1864.34'], ['2026-07-14', 'result', '823.81'], ['2026-07-21', 'result', '397.89'], ['2026-07-28', 'no_trade', '0.00'], ['2026-08-04', 'result', '282.35'], ['2026-08-11', 'result', '11.97'], ['2026-08-18', 'result', '493.85'], ['2026-08-25', 'result', '-2357.75'], ['2026-09-01', 'result', '-1975.22'], ['2026-09-08', 'result', '1388.81'], ['2026-09-15', 'result', '2662.64'], ['2026-09-22', 'result', '1450.93'], ['2026-09-29', 'no_trade', '0.00'], ['2026-10-06', 'result', '2524.05'], ['2026-10-13', 'result', '3037.09'], ['2026-10-19', 'result', '2429.45'], ['2026-10-27', 'no_trade', '0.00'], ['2026-11-03', 'result', '2753.33'], ['2026-11-09', 'missing_data', '0.00'], ['2026-11-17', 'result', '-2214.46'], ['2026-11-23', 'result', '3330.05']]

def seed_trendarmor(db):
    db.execute('CREATE TABLE IF NOT EXISTS oq_meta (key TEXT PRIMARY KEY,value TEXT NOT NULL)')
    row=db.execute("SELECT value FROM oq_meta WHERE key='trendarmor_v2_seed'").fetchone()
    if row: return row[0]
    old=db.execute("SELECT date,status,net_pnl,source FROM daily_results WHERE strategy='TrendArmor'").fetchall()
    expected={d:(st,Decimal(p),'backtest') for d,st,p in SEED}
    # Never merge different TrendArmor research versions without review.
    if any(d not in expected or (st,Decimal(p),src)!=expected[d] for d,st,p,src in old):
        return 'TrendArmor existing records differ from V2 Excel. Existing records kept; automatic Excel import skipped to avoid mixing versions.'
    existing={x[0] for x in old}
    with db:
        for d,st,p in SEED:
            if d not in existing: upsert(db,parse_record(dict(date=d,strategy='TrendArmor',status=st,net_pnl=p,source='backtest')))
        db.execute("INSERT INTO oq_meta VALUES ('trendarmor_v2_seed',?)",('TrendArmor V2 Excel imported once: 52 sessions including 8 no trade and 1 missing data.',))
    return 'TrendArmor V2 Excel imported once: 52 sessions including 8 no trade and 1 missing data.'

def summarize(rows):
    p=[Decimal(x[2]) for x in rows if x[3]=='result']
    total=sum(p,Decimal(0)); gains=sum((v for v in p if v>0),Decimal(0)); losses=-sum((v for v in p if v<0),Decimal(0))
    wins=sum(v>0 for v in p); losing=sum(v<0 for v in p); n=len(p)
    equity=peak=dd=Decimal(0)
    for v in p:
        equity+=v;peak=max(peak,equity);dd=max(dd,peak-equity)
    return dict(net=float(total),days=n,wins=wins,losses=losing,flat=n-wins-losing,winrate=100*wins/n if n else None,
      average=float(total/n) if n else None,avgwin=float(gains/wins) if wins else None,avgloss=float(-losses/losing) if losing else None,
      pf=float(gains/losses) if losses else None,drawdown=float(dd),best=float(max(p)) if p else None,worst=float(min(p)) if p else None,
      no_trade=sum(x[3]=='no_trade' for x in rows),missing=sum(x[3]=='missing_data' for x in rows),
      avg_recorded=float(total/(n+sum(x[3]=='no_trade' for x in rows))) if n+sum(x[3]=='no_trade' for x in rows) else None)

def stats(db,source):
    if source not in ('backtest','paper'):raise ValueError('Invalid source')
    rows=db.execute('SELECT date,strategy,net_pnl,status,source FROM daily_results WHERE source=? ORDER BY date,strategy',(source,)).fetchall()
    result={}
    for name in NAMES:
        rr=[r for r in rows if r[1]==name]; months={}; weekdays={}
        for r in rr:
            months.setdefault(r[0][:7],[]).append(r)
            weekdays.setdefault(date.fromisoformat(r[0]).strftime('%A'),[]).append(r)
        result[name]={'overall':summarize(rr),'months':[{ 'label':k,**summarize(v)} for k,v in sorted(months.items())],
          'weekdays':[{'label':k,**summarize(weekdays[k])} for k in ('Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday') if k in weekdays]}
    return result

HTML = r'''<!doctype html><html lang="en"><head><meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/><title>ORBIQUANT • Private Daily P&amp;L</title>
<style>
:root{color-scheme:dark;font:15px system-ui,Arial;background:#090b0e;color:#f4f4f7}
*{box-sizing:border-box}body{margin:0 auto;max-width:1050px;padding:22px 16px 80px}
h1{margin:0;font-size:1.9rem}h2{font-size:1.08rem;margin:0 0 14px}.muted{color:#b0b0ba}
header{padding:20px 0 24px;border-bottom:1px solid #34343c;display:flex;justify-content:space-between;align-items:center;gap:15px;flex-wrap:wrap}
.brand{color:#ff983e;font-size:.82rem;font-weight:900;letter-spacing:.16em}
.pill{border:1px solid #6b491f;border-radius:30px;padding:8px 12px;color:#ffd5a5}
.panel{border:1px solid #33343d;background:#15171d;border-radius:16px;padding:22px;margin-top:20px}
label{display:block;font-weight:650;font-size:.86rem;color:#ddd}input,select{margin-top:8px;background:#0d0f14;color:#fff;border:1px solid #555663;border-radius:8px;padding:12px;width:100%;font:inherit}
input:focus,select:focus{outline:2px solid #ff983e}button{cursor:pointer;padding:12px 16px;background:#ff8b2b;color:#18100b;border:0;border-radius:9px;font-weight:800;font:inherit}
button.secondary{background:#292b35;color:#fff;border:1px solid #53545b}button:disabled{opacity:.6;cursor:not-allowed}
.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.row{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.row>*{flex:1}.actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:17px}.actions button{flex:1;min-width:180px}
small{color:#bdbfc9}.status{margin-top:15px;padding:12px;border-radius:8px;background:#252025;min-height:43px;white-space:pre-wrap}
.status.good{background:#163725;color:#acf4c6}.status.bad{background:#3d1c1f;color:#ffc6cc}
#history{width:100%;border-collapse:collapse;text-align:left}#history th,#history td{padding:9px 7px;border-bottom:1px solid #32333b;font-size:.83rem}
.pos{color:#8af0a5}.neg{color:#ffa1a1}code{color:#ffb97b}
@media(max-width:760px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:450px){.grid{grid-template-columns:1fr}}
.statcard{padding:14px;background:#101218;border:1px solid #34343c;border-radius:12px;min-width:0}.statcard h3{font-size:1rem;color:#ffb97b;margin:0 0 12px}.statcard div{display:flex;flex-direction:column;gap:2px;margin:10px 0}.statcard strong{font-size:1rem;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}#breakdown{width:100%;border-collapse:collapse;text-align:left}#breakdown th,#breakdown td{padding:10px;border-bottom:1px solid #32333b;white-space:nowrap}</style></head><body>
<header><div><div class="brand">ORBIQUANT • PRIVATE ADMIN</div><h1>Daily Performance</h1>
<p class="muted">Enter historical results. Never paste broker tokens or strategy source code here.</p></div>
<div class="pill">LOCAL COMPUTER ONLY</div></header>
<section class="panel"><h2>Manual Daily Update</h2>
<div class="row"><label>Trading date<input type="date" id="date"/></label>
<label>Data source<select id="source"><option value="backtest">Historical backtest</option><option value="paper">Paper-trading result</option></select></label></div>
<div id="inputs" class="grid" style="margin-top:20px"></div>
<p class="muted">Enter amount as signed INR Net P&amp;L (+profit / −loss), including costs. Blank = leave unchanged. Set status to No Trade when appropriate.</p>
<div class="actions"><button id="save">Save Daily Results</button><button class="secondary" id="reload">Load selected date</button></div>
<div id="message" class="status">No results are connected to a broker. All values are manually supplied.</div></section>
<section class="panel"><h2>Import Existing Backtests</h2>
<p class="muted">CSV header: <code>Date,Strategy,NetPnL,Source,Status</code> • Date YYYY-MM-DD • Source backtest/paper • Status result/no_trade/missing_data. Last two fields optional.</p>
<input type="file" accept=".csv,text/csv" id="file" aria-label="Choose backtest CSV"/>
<div class="actions"><button id="import">Import CSV</button><button class="secondary" id="template">Download CSV template</button></div></section>
<section class="panel"><h2>Automatic Strategy Statistics</h2><p class="muted">Net daily results only. Win rate and average exclude no-trade and missing dates; zero results count as flat. Historical backtest and paper data are kept separate. Drawdown is based on session-end cumulative P&amp;L, not intraday equity.</p>
<div id="overview" class="grid"></div><div class="row" style="margin-top:16px"><label>Strategy breakdown<select id="detailStrategy"></select></label><label>Group by<select id="group"><option value="months">Month</option><option value="weekdays">Weekday</option></select></label></div><div id="detail" style="overflow-x:auto;margin-top:12px"></div></section>
<section class="panel"><h2>Private research</h2><p class="muted">These manually entered, unverified results stay on this computer. Public publishing and full-site deployment are disabled to protect your working login and website.</p></section>
<section class="panel"><h2>Most Recent Results</h2><div style="overflow-x:auto"><table id="history"><thead><tr><th>Date</th><th>Strategy</th><th>Net P&amp;L</th><th>Source</th><th>Status</th></tr></thead><tbody></tbody></table></div></section>
<script>
const TOKEN = '__CSRF_TOKEN__';
const strategies=['TrendArmor','ThetaShield','Decaymax','SleepTight'];
const box=document.getElementById('inputs');
strategies.forEach((name,i)=>{const el=document.createElement('label');el.textContent=name==='Decaymax'?'DecayMax':name;
const select=document.createElement('select');select.id='st'+i;[['result','Net result'],['no_trade','No Trade'],['missing_data','Data unavailable'],['skip','Leave unchanged']].forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;select.append(o)});
const input=document.createElement('input');input.id='p'+i;input.placeholder='e.g. -450.00';input.inputMode='decimal';input.setAttribute('aria-label',name+' net P&L');
el.append(select,input);box.append(el)});
const $=id=>document.getElementById(id); const disp=(id,msg,good=true)=>{const n=$(id);n.textContent=msg;n.className='status '+(good?'good':'bad')};
async function api(path,method='GET',data){const options={method,headers:{'X-Orbiquant-Local-Token':TOKEN}};
if(data!==undefined){options.body=typeof data==='string'?data:JSON.stringify(data);options.headers['Content-Type']=typeof data==='string'?'text/csv':'application/json'}
const response=await fetch(path,options);const result=await response.json();if(!response.ok)throw Error(result.error||'Request failed');return result}
const day=()=>new Date(Date.now()+330*60000).toISOString().slice(0,10);$('date').value=day();$('date').max=day();
async function refresh(){try{const value=$('date').value;const r=await api('/api/records?date='+encodeURIComponent(value));
strategies.forEach((name,i)=>{let row=r.records.find(x=>x.strategy===name&&x.source===$('source').value);$('st'+i).value=row?.status||'result';$('p'+i).value=row?.status==='result'?row.net_pnl:''});await history();await refreshStats();}
catch(e){disp('message',e.message,false)}}
async function history(){const r=await api('/api/recent');const tbody=document.querySelector('#history tbody');tbody.replaceChildren();
r.records.forEach(x=>{const tr=document.createElement('tr');[x.date,x.strategy,x.status==='no_trade'?'No Trade':x.status==='missing_data'?'Data unavailable':Number(x.net_pnl).toLocaleString('en-IN',{minimumFractionDigits:2}),x.source,x.status].forEach((v,j)=>{const td=document.createElement('td');td.textContent=v;if(j===2&&x.status==='result')td.className=Number(x.net_pnl)>=0?'pos':'neg';tr.append(td)});tbody.append(tr)})}
$('date').addEventListener('change',refresh);$('source').addEventListener('change',refresh);$('reload').addEventListener('click',refresh);
$('save').addEventListener('click',async()=>{try{const records=[];strategies.forEach((name,i)=>{const status=$('st'+i).value;const val=$('p'+i).value.trim();if(status==='no_trade'||status==='missing_data'||(status==='result'&&val!==''))records.push({date:$('date').value,strategy:name,net_pnl:val,source:$('source').value,status})});if(!records.length)throw Error('Enter at least one value or set No Trade');const result=await api('/api/save','POST',{records});disp('message',result.message);await refresh()}catch(e){disp('message',e.message,false)}});
$('import').addEventListener('click',async()=>{try{const file=$('file').files[0];if(!file)throw Error('Choose a CSV first');const out=await api('/api/import','POST',await file.text());disp('message',out.message);await refresh()}catch(e){disp('message',e.message,false)}});
$('template').addEventListener('click',()=>{const data='Date,Strategy,NetPnL,Source,Status\n';const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'text/csv'}));a.download='orbiquant-backtest-template.csv';a.click();URL.revokeObjectURL(a.href)});
let statsData={};
const rupee=v=>v==null?'—':Number(v).toLocaleString('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2});
const pct=v=>v==null?'—':Number(v).toFixed(2)+'%';
const labels=[['Net P&L','net',rupee],['Average traded day','average',rupee],['Average recorded day','avg_recorded',rupee],['Win rate','winrate',pct],['Traded days','days',String],['Wins / losses / flat','counts',String],['Average win','avgwin',rupee],['Average loss','avgloss',rupee],['Profit factor','pf',v=>v==null?'—':v.toFixed(2)],['Max session drawdown','drawdown',rupee],['Best day','best',rupee],['Worst day','worst',rupee],['No trade / missing','excluded',String]];
function fields(o){return {...o,counts:[o.wins,o.losses,o.flat].join(' / '),excluded:[o.no_trade,o.missing].join(' / ')}}
strategies.forEach(n=>{const opt=document.createElement('option');opt.value=n;opt.textContent=n==='Decaymax'?'DecayMax':n;$('detailStrategy').append(opt)});
function renderDetail(){const a=statsData[$('detailStrategy').value]?.[$('group').value]||[];const table=document.createElement('table');table.id='breakdown';const header=document.createElement('tr');['Period','Net P&L','Traded days','Average / traded day','Win rate'].forEach(v=>{const c=document.createElement('th');c.textContent=v;header.append(c)});table.append(header);a.forEach(r=>{const tr=document.createElement('tr');[r.label,rupee(r.net),r.days,rupee(r.average),pct(r.winrate)].forEach(v=>{const td=document.createElement('td');td.textContent=v;tr.append(td)});table.append(tr)});$('detail').replaceChildren(table);}
async function refreshStats(){statsData=await api('/api/stats?source='+encodeURIComponent($('source').value));$('overview').replaceChildren();for(const n of strategies){const o=fields(statsData[n].overall);const card=document.createElement('article');card.className='statcard';const h=document.createElement('h3');h.textContent=n==='Decaymax'?'DecayMax':n;card.append(h);for(const [label,key,fmt] of labels){const item=document.createElement('div');const l=document.createElement('small');l.textContent=label;const v=document.createElement('strong');v.textContent=fmt(o[key]);if(key==='net'||key==='average')v.className=o[key]<0?'neg':'pos';item.append(l,v);card.append(item)}$('overview').append(card)}renderDetail();}
$('detailStrategy').addEventListener('change',renderDetail);$('group').addEventListener('change',renderDetail);
refresh();
</script></body></html>'''


def create_handler(db_path, frontend, csrf):
    class Handler(BaseHTTPRequestHandler):
        def log_message(self, fmt, *args):
            print('%s %s' % (self.log_date_time_string(), fmt % args))

        def json_reply(self, code, data):
            data = json.dumps(data, ensure_ascii=False).encode('utf-8')
            self.send_response(code)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_header('Content-Length', str(len(data)))
            self.send_header('Cache-Control', 'no-store')
            self.send_header('X-Content-Type-Options', 'nosniff')
            self.end_headers()
            self.wfile.write(data)

        def allowed(self):
            return self.headers.get('Host', '') in (f'127.0.0.1:{LOCAL_PORT}', f'localhost:{LOCAL_PORT}')

        def do_GET(self):
            if not self.allowed():
                return self.json_reply(403, {'error':'Local requests only'})
            uri = urlsplit(self.path)
            if uri.path == '/':
                html = HTML.replace('__CSRF_TOKEN__', csrf).encode('utf-8')
                self.send_response(200)
                self.send_header('Content-Type', 'text/html; charset=utf-8')
                self.send_header('Content-Length', str(len(html)))
                self.send_header('Cache-Control', 'no-store')
                self.send_header('X-Frame-Options', 'DENY')
                self.send_header('X-Content-Type-Options', 'nosniff')
                self.end_headers()
                return self.wfile.write(html)
            if uri.path not in ('/api/records', '/api/recent', '/api/stats'):
                return self.json_reply(404, {'error':'Not found'})
            if self.headers.get('X-Orbiquant-Local-Token') != csrf:
                return self.json_reply(403, {'error':'Access denied'})
            try:
                with LOCK:
                    db = connect_db(db_path)
                    try:
                        if uri.path == '/api/stats':
                            return self.json_reply(200,stats(db,parse_qs(uri.query).get('source',['backtest'])[0]))
                        if uri.path == '/api/records':
                            dt = parse_qs(uri.query).get('date', [''])[0]
                            parse_date(dt)
                            rows = db.execute('SELECT date,strategy,net_pnl,status,source FROM daily_results WHERE date=?', (dt,)).fetchall()
                        else:
                            rows = db.execute('SELECT date,strategy,net_pnl,status,source FROM daily_results ORDER BY date DESC,strategy LIMIT 40').fetchall()
                    finally:
                        db.close()
                return self.json_reply(200, {'records':[dict(date=d,strategy=s,net_pnl=p,status=st,source=src) for d,s,p,st,src in rows]})
            except ValueError as err:
                return self.json_reply(400, {'error': str(err)})

        def do_POST(self):
            if not self.allowed() or self.headers.get('X-Orbiquant-Local-Token') != csrf:
                return self.json_reply(403, {'error': 'Access denied'})
            if self.path not in ('/api/save','/api/import'):
                return self.json_reply(404, {'error': 'Not found'})
            try:
                length = int(self.headers.get('Content-Length', '0'))
                if length < 0 or length > 2_000_000:
                    raise ValueError('Request too large')
                raw = self.rfile.read(length)
                with LOCK:
                    db = connect_db(db_path)
                    try:
                        if self.path == '/api/save':
                            obj = json.loads(raw)
                            rows = obj.get('records')
                            if not isinstance(rows, list) or not rows or len(rows)>4:
                                raise ValueError('Submit one to four results')
                            clean = [parse_record(row) for row in rows]
                            if len({(x['date'],x['strategy']) for x in clean}) != len(clean):
                                raise ValueError('Duplicate strategy/date submitted')
                            with db:
                                for x in clean: upsert(db,x)
                            return self.json_reply(200, {'message':f'Saved {len(clean)} results. Statistics updated automatically.'})
                        if self.path == '/api/import':
                            count=import_csv(db,raw.decode('utf-8-sig'))
                            return self.json_reply(200, {'message':f'Imported {count} CSV rows. Statistics updated automatically.'})
                    finally:
                        db.close()
            except (ValueError, KeyError, json.JSONDecodeError, UnicodeDecodeError) as err:
                return self.json_reply(400, {'error':str(err)})
            except (RuntimeError, subprocess.TimeoutExpired) as err:
                return self.json_reply(500, {'error':str(err)})
            except Exception as err:
                # Do not return secrets from traceback/errors to browser.
                print('Local admin error:',type(err).__name__)
                return self.json_reply(500, {'error':'Local operation failed; see terminal.'})
    return Handler


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--root',required=True)
    args=parser.parse_args()
    root=Path(args.root).resolve()
    frontend=root/'frontend'
    if not (frontend/'package.json').is_file():
        raise SystemExit('This is not the ORBIQUANT project folder')
    db_path=root/'tools'/'OrbiquantDailyPnL'/'private'/'results.sqlite3'
    d=connect_db(db_path)
    try: print(seed_trendarmor(d))
    finally: d.close()
    csrf=secrets.token_hex(24)
    Handler=create_handler(db_path,frontend,csrf)
    url=f'http://127.0.0.1:{LOCAL_PORT}/'
    try:
        server=ThreadingHTTPServer(('127.0.0.1',LOCAL_PORT), Handler)
    except OSError:
        raise SystemExit('Port 8768 is busy. Close the other ORBIQUANT Admin window first.')
    print('Private ORBIQUANT Admin:',url)
    print('Only accessible from this computer. Ctrl+C to close. No broker tokens needed.')
    webbrowser.open(url)
    try: server.serve_forever()
    except KeyboardInterrupt: pass
    finally: server.server_close()

if __name__=='__main__':main()
