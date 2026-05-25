import { useMemo, useState } from 'react';
import { report } from './reportData.js';

const tabs = [
  ['dashboard', 'Dashboard'],
  ['executive', 'Executive'],
  ['bod', 'BOD'],
  ['method', 'Method'],
  ['soc', 'SOC Curves'],
  ['crate', 'C-rate'],
  ['throughput', 'Throughput'],
  ['sohrte', 'SOH & RTE'],
  ['loss', 'Loss Chain'],
  ['st5015', 'ST5015 Sizing'],
  ['pt3', 'PT3 Sizing'],
  ['compare', 'Comparison'],
  ['qa', 'QA / RFQ']
];

function fmt(v, d = 2) {
  const n = Number(v);
  return Number.isFinite(n) ? n.toFixed(d) : v;
}

function Icon({ name }) {
  const paths = {
    battery: 'M20 42h70a12 12 0 0 1 12 12v20a12 12 0 0 1-12 12H20A12 12 0 0 1 8 74V54a12 12 0 0 1 12-12Zm86 14h8v16h-8M24 58h22v12H24m28-12h22v12H52',
    zap: 'M66 6 20 70h34l-8 52 46-68H58L66 6Z',
    grid: 'M16 16h36v36H16Zm60 0h36v36H76ZM16 76h36v36H16Zm60 0h36v36H76Z',
    chart: 'M18 104h92M26 92V58m22 34V36m22 56V68m22 24V22',
    alert: 'M64 14 8 112h112L64 14Zm0 34v30m0 16v4',
    check: 'M18 66 50 98 110 32',
    calc: 'M28 14h72v100H28Zm14 18h44v18H42Zm0 34h12m18 0h12m18 0h12M42 86h12m18 0h12m18 0h12',
    factory: 'M14 106V50l28 18V50l28 18V38h44v68Zm66-46h12v12H80Zm0 24h12v12H80Zm-48 0h12v12H32Z',
    layers: 'M64 12 14 38l50 26 50-26-50-26Zm-38 50 38 20 38-20M26 84l38 20 38-20'
  };
  return <svg viewBox="0 0 128 128" className="icon" aria-hidden="true"><path d={paths[name] || paths.battery} /></svg>;
}

function Section({ title, eyebrow, icon, children }) {
  return (
    <section className="section fade-in">
      <div className="section-head glass">
        <div>
          <div className="eyebrow"><Icon name={icon || 'chart'} />{eyebrow}</div>
          <h2>{title}</h2>
        </div>
        <button className="print-btn" onClick={() => window.print()}>Print / PDF</button>
      </div>
      {children}
    </section>
  );
}

function Metric({ label, value, unit, icon = 'battery', tone = 'cyan' }) {
  return (
    <div className={`metric glass tone-${tone}`}>
      <div className="metric-top"><span>{label}</span><Icon name={icon} /></div>
      <div className="metric-value">{value}<small>{unit}</small></div>
    </div>
  );
}

function Table({ columns, rows, dense = false }) {
  return (
    <div className="table-card glass">
      <div className="table-scroll">
        <table className={dense ? 'dense' : ''}>
          <thead><tr>{columns.map(c => <th key={c}>{c}</th>)}</tr></thead>
          <tbody>
            {rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Formula({ title, formula, result, note }) {
  return (
    <div className="formula glass">
      <div className="formula-title"><Icon name="calc" />{title}</div>
      <pre>{formula}</pre>
      <div className="result">Result: <b>{result}</b></div>
      {note && <p>{note}</p>}
    </div>
  );
}

function LineChart({ data, series, xKey = 'x', yMin, yMax, title }) {
  const width = 820, height = 330, pad = 44;
  const xs = data.map(d => Number(d[xKey]));
  const allY = data.flatMap(d => series.map(s => Number(d[s.key])).filter(Number.isFinite));
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = yMin ?? Math.min(...allY) * 0.95;
  const maxY = yMax ?? Math.max(...allY) * 1.05;
  const sx = x => pad + ((x - minX) / (maxX - minX || 1)) * (width - pad * 2);
  const sy = y => height - pad - ((y - minY) / (maxY - minY || 1)) * (height - pad * 2);
  const makePath = key => data.map((d, i) => `${i ? 'L' : 'M'}${sx(Number(d[xKey]))},${sy(Number(d[key]))}`).join(' ');
  return (
    <div className="chart glass">
      {title && <h3>{title}</h3>}
      <svg viewBox={`0 0 ${width} ${height}`} role="img">
        <g className="grid-lines">
          {[0,1,2,3,4].map(i => <line key={'h'+i} x1={pad} x2={width-pad} y1={pad+i*(height-pad*2)/4} y2={pad+i*(height-pad*2)/4} />)}
          {[0,1,2,3,4,5].map(i => <line key={'v'+i} y1={pad} y2={height-pad} x1={pad+i*(width-pad*2)/5} x2={pad+i*(width-pad*2)/5} />)}
        </g>
        <line className="axis" x1={pad} x2={width-pad} y1={height-pad} y2={height-pad}/>
        <line className="axis" x1={pad} x2={pad} y1={pad} y2={height-pad}/>
        {series.map(s => <path key={s.key} d={makePath(s.key)} stroke={s.color} className="line-path" fill="none" />)}
        {series.map(s => data.map((d, i) => <circle key={s.key+i} cx={sx(Number(d[xKey]))} cy={sy(Number(d[s.key]))} r="3" fill={s.color}/>))}
        <text x={pad} y={height-10} className="tick">{minX}</text>
        <text x={width-pad-24} y={height-10} className="tick">{maxX}</text>
        <text x="8" y={pad+4} className="tick">{fmt(maxY,0)}</text>
        <text x="8" y={height-pad} className="tick">{fmt(minY,0)}</text>
      </svg>
      <div className="legend">{series.map(s => <span key={s.key}><i style={{background:s.color}}/> {s.label}</span>)}</div>
    </div>
  );
}

function BarChart({ data, xKey, bars, title, horizontal = false }) {
  const width = 820, height = 330, pad = 44;
  const max = Math.max(...data.flatMap(d => bars.map(b => Number(d[b.key]) || 0)), 1);
  const groupW = (width - pad * 2) / data.length;
  const barGap = 4;
  const barW = Math.max(6, (groupW - 10) / bars.length - barGap);
  return (
    <div className="chart glass">
      {title && <h3>{title}</h3>}
      <svg viewBox={`0 0 ${width} ${height}`} role="img">
        <g className="grid-lines">{[0,1,2,3,4].map(i => <line key={i} x1={pad} x2={width-pad} y1={pad+i*(height-pad*2)/4} y2={pad+i*(height-pad*2)/4}/>)}</g>
        <line className="axis" x1={pad} x2={width-pad} y1={height-pad} y2={height-pad}/>
        <line className="axis" x1={pad} x2={pad} y1={pad} y2={height-pad}/>
        {data.map((d, i) => bars.map((b, j) => {
          const v = Number(d[b.key]) || 0;
          const h = (v / max) * (height - pad * 2);
          const x = pad + i * groupW + 6 + j * (barW + barGap);
          const y = height - pad - h;
          return <rect key={i+b.key} x={x} y={y} width={barW} height={h} rx="6" fill={b.color} className="bar" />;
        }))}
        {data.map((d, i) => <text key={i} x={pad+i*groupW+groupW/2} y={height-14} className="tick" textAnchor="middle">{String(d[xKey]).slice(0,10)}</text>)}
        <text x="8" y={pad+4} className="tick">{fmt(max,0)}</text>
      </svg>
      <div className="legend">{bars.map(b => <span key={b.key}><i style={{background:b.color}}/> {b.label}</span>)}</div>
    </div>
  );
}

function Donut({ data, title }) {
  const total = data.reduce((a,d)=>a+d.value,0);
  let angle = -90;
  const r = 98, cx = 160, cy = 160;
  const arcs = data.map(d => {
    const start = angle;
    const sweep = d.value/total*360;
    angle += sweep;
    const end = angle;
    const large = sweep > 180 ? 1 : 0;
    const p1 = polar(cx,cy,r,start), p2 = polar(cx,cy,r,end);
    return { ...d, path: `M${p1.x},${p1.y} A${r},${r} 0 ${large} 1 ${p2.x},${p2.y}` };
  });
  return (
    <div className="chart glass donut-card">
      <h3>{title}</h3>
      <div className="donut-layout">
        <svg viewBox="0 0 320 320" className="donut">
          {arcs.map(a => <path key={a.name} d={a.path} stroke={a.color} strokeWidth="38" fill="none" strokeLinecap="round"/>)}
          <text x="160" y="154" textAnchor="middle" className="donut-number">8,760</text>
          <text x="160" y="180" textAnchor="middle" className="donut-text">hours</text>
        </svg>
        <div className="donut-legend">{data.map(d => <div key={d.name}><i style={{background:d.color}}/> <span>{d.name}</span><b>{d.value.toLocaleString()} h</b></div>)}</div>
      </div>
    </div>
  );
}
function polar(cx,cy,r,angle){ const a=(angle-90)*Math.PI/180; return {x:cx+r*Math.cos(a), y:cy+r*Math.sin(a)}; }

function EnergyFlow(){
  const nodes = [
    ['Battery Containers','225 MWh BOL','battery'], ['PCS','56.25 MW','zap'], ['MV Transformer','Step-up','layers'], ['33 kV Switchgear','Collector/RMU','grid'], ['33 kV MV POI','RES MV system','factory']
  ];
  return <div className="flow glass">{nodes.map((n,i)=><div className="flow-node" key={n[0]}><Icon name={n[2]}/><b>{n[0]}</b><span>{n[1]}</span>{i<nodes.length-1&&<em>→</em>}</div>)}</div>;
}


function PowerGauge({ title, value, max, unit, color = '#22d3ee' }) {
  const pct = Math.min(1, Math.max(0, Number(value) / Number(max || 1)));
  const angle = -120 + pct * 240;
  const needle = {
    x: 120 + 72 * Math.cos((angle - 90) * Math.PI / 180),
    y: 120 + 72 * Math.sin((angle - 90) * Math.PI / 180)
  };
  const ticks = [0, .25, .5, .75, 1];
  return (
    <div className="gauge-card glass">
      <h3>{title}</h3>
      <svg viewBox="0 0 240 165" className="gauge-svg">
        <path d="M42 120 A78 78 0 0 1 198 120" className="gauge-bg" />
        <path d="M42 120 A78 78 0 0 1 198 120" className="gauge-arc" style={{ stroke: color, strokeDasharray: `${pct * 245} 245` }} />
        {ticks.map(t => {
          const a = -120 + t * 240;
          const x1 = 120 + 83 * Math.cos((a - 90) * Math.PI / 180);
          const y1 = 120 + 83 * Math.sin((a - 90) * Math.PI / 180);
          const x2 = 120 + 92 * Math.cos((a - 90) * Math.PI / 180);
          const y2 = 120 + 92 * Math.sin((a - 90) * Math.PI / 180);
          return <line key={t} x1={x1} y1={y1} x2={x2} y2={y2} className="gauge-tick" />;
        })}
        <line x1="120" y1="120" x2={needle.x} y2={needle.y} stroke={color} strokeWidth="5" strokeLinecap="round" />
        <circle cx="120" cy="120" r="8" fill={color} />
        <text x="120" y="145" textAnchor="middle" className="gauge-value">{value}{unit}</text>
      </svg>
      <div className="gauge-scale"><span>0</span><span>{max}{unit}</span></div>
    </div>
  );
}

function BatteryBlockVisual() {
  const cases = [
    ['BOD', 45, '#22d3ee'],
    ['EOL 100% DoD', 72, '#22c55e'],
    ['EOL 90% DoD', 80, '#f59e0b']
  ];
  const max = 80;
  return (
    <div className="visual-card glass">
      <div className="visual-head">
        <div><h3>Container / block growth map</h3><p>How day-one bulk oversizing changes physical block quantity.</p></div>
        <span className="pill">ST5015 basis</span>
      </div>
      <div className="block-rows">
        {cases.map(([label, count, color]) => (
          <div className="block-row" key={label}>
            <div className="block-label"><b>{count}</b><span>{label}</span></div>
            <div className="mini-block-grid" style={{ '--block-color': color }}>
              {Array.from({ length: max }).map((_, i) => <i key={i} className={i < count ? 'on' : ''} />)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function EnergyBridge() {
  const items = [
    ['BOL battery', 225.00, '#22d3ee'],
    ['Y20 usable after SOH', 171.09, '#f59e0b'],
    ['Y20 delivered after RTEMV', 129.01, '#fb7185'],
    ['EOL target case', 225.72, '#22c55e']
  ];
  const max = 240;
  return (
    <div className="visual-card glass">
      <div className="visual-head">
        <div><h3>Energy bridge to MV POI</h3><p>Shows why oversizing is required for Year-20 delivery.</p></div>
        <span className="pill warn">EOL audit</span>
      </div>
      <div className="bridge">
        {items.map(([label, value, color]) => (
          <div className="bridge-row" key={label}>
            <span>{label}</span>
            <div className="bridge-track"><b style={{ width: `${value / max * 100}%`, background: color }} /></div>
            <strong>{fmt(value, 2)} MWh</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

function OneLineAnimated() {
  const steps = [
    ['Battery', '225 MWh BOL', 'battery'],
    ['DC Bus', '1500 V class', 'layers'],
    ['PCS', '56.25 MW', 'zap'],
    ['MV Transformer', 'LV/33 kV', 'layers'],
    ['33 kV POI', 'Switchgear', 'grid']
  ];
  return (
    <div className="one-line glass">
      <div className="visual-head">
        <div><h3>Animated single-line boundary</h3><p>Battery limit to 33 kV MV switchgear POI.</p></div>
        <span className="pill">AC-coupled</span>
      </div>
      <svg viewBox="0 0 980 230" className="one-line-svg">
        <defs>
          <linearGradient id="ol" x1="0" x2="1"><stop offset="0%" stopColor="#22d3ee"/><stop offset="55%" stopColor="#22c55e"/><stop offset="100%" stopColor="#facc15"/></linearGradient>
          <filter id="olGlow"><feGaussianBlur stdDeviation="4" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        </defs>
        <path d="M105 112 H875" stroke="url(#ol)" strokeWidth="6" fill="none" className="animated-flow" filter="url(#olGlow)" />
        {steps.map((s, i) => {
          const x = 105 + i * 192.5;
          return (
            <g key={s[0]}>
              <circle cx={x} cy="112" r="52" className="node-circle" />
              <text x={x} y="102" textAnchor="middle" className="node-title">{s[0]}</text>
              <text x={x} y="126" textAnchor="middle" className="node-sub">{s[1]}</text>
            </g>
          );
        })}
      </svg>
      <div className="one-line-notes">
        <span>HV transformer excluded</span>
        <span>MV cable included in RTEMV profile</span>
        <span>EMS may limit oversized power to BOD rating</span>
      </div>
    </div>
  );
}

function SizingScenarioCards() {
  const cards = [
    { name: 'ST5015 BOD', blocks: 45, mwh: 225.675, y20: 141.07, color: '#22d3ee' },
    { name: 'ST5015 EOL', blocks: 72, mwh: 361.08, y20: 225.72, color: '#22c55e' },
    { name: 'PT3.0 BOD', blocks: 33, mwh: 227.83, y20: 142.38, color: '#a78bfa' },
    { name: 'PT3.0 EOL', blocks: 53, mwh: 365.91, y20: 228.67, color: '#f59e0b' }
  ];
  return (
    <div className="scenario-grid">
      {cards.map(c => (
        <div className="scenario glass" key={c.name} style={{ '--accent': c.color }}>
          <div className="scenario-ring">
            <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="46" /><circle cx="60" cy="60" r="46" style={{ strokeDasharray: `${Math.min(1, c.y20 / 225) * 289} 289` }} /></svg>
            <b>{Math.round(c.y20 / 225 * 100)}%</b>
          </div>
          <h3>{c.name}</h3>
          <div className="scenario-kv"><span>Blocks</span><b>{c.blocks}</b><span>DC MWh</span><b>{fmt(c.mwh, 2)}</b><span>Y20 POI</span><b>{fmt(c.y20, 2)} MWh</b></div>
        </div>
      ))}
    </div>
  );
}


function LandingProjectSectors() {
  const sectors = [
    ['Renewable Site', '650 MW Wind + 400 MW Solar PV', 'Wind and PV generation feeding the off-grid energy chain', '#22d3ee'],
    ['Power Transmission', 'OHL / MV interface', 'Electrical transfer and collection infrastructure', '#a78bfa'],
    ['BESS Area', '225 MWh BOL / 56.25 MW', 'Renewable smoothing, short-duration firming and plant support', '#22c55e'],
    ['Water + Hydrogen', 'Desalination + Electrolysis', 'Process loads requiring stable off-grid supply', '#f59e0b'],
    ['Ammonia + Export', 'NH3 synthesis + jetty', 'Plant production, utilities, offsites and export infrastructure', '#fb7185']
  ];
  return (
    <div className="landing-sectors glass">
      <div className="visual-head">
        <div>
          <h3>Project sectors dedicated to the landing page</h3>
          <p>The BESS is positioned as part of the full renewable-to-green-ammonia reliability chain, not as an isolated battery package.</p>
        </div>
        <span className="pill">Ras Shukeir · Egypt</span>
      </div>
      <div className="sector-map">
        {sectors.map((s, i) => (
          <div className="sector-card" key={s[0]} style={{ '--sector': s[3] }}>
            <div className="sector-num">{String(i + 1).padStart(2, '0')}</div>
            <h4>{s[0]}</h4>
            <b>{s[1]}</b>
            <p>{s[2]}</p>
            {i < sectors.length - 1 && <em>→</em>}
          </div>
        ))}
      </div>
    </div>
  );
}

function ProjectContextPanel() {
  const points = [
    'Off-grid green ammonia development in the Ras Shukeir area in Egypt.',
    'Concept includes renewable generation, transmission, BESS, desalinated water, hydrogen production, ammonia synthesis, utilities, offsites and export infrastructure.',
    'BESS is evaluated against plant-support duty, renewable smoothing, short-duration firming and off-grid reliability.',
    'The integrated renewable basis is 650 MW Wind + 400 MW Solar PV supported by a 225 MWh BESS.',
    'BESS battery limit remains 225 MWh BOL with 0.25C charge/discharge design basis, 56.25 MW PCS and 4-hour nominal duration.'
  ];
  return (
    <div className="card glass project-context">
      <div className="visual-head">
        <div><h3>Project overview and BESS role</h3><p>Landing-page narrative linked directly to the BOD basis.</p></div>
        <span className="pill">Project summary</span>
      </div>
      <div className="point-list">
        {points.map((p, i) => <div key={p} className="point"><b>{i + 1}</b><span>{p}</span></div>)}
      </div>
    </div>
  );
}

function ProjectLocationVisual() {
  const zones = [
    ['Renewable Energy Site', 15, 34, '#22d3ee'],
    ['BESS Area', 44, 48, '#22c55e'],
    ['Main Plant Site', 62, 35, '#f59e0b'],
    ['OHL Interface', 47, 18, '#a78bfa'],
    ['Export Jetty', 82, 68, '#fb7185']
  ];
  return (
    <div className="card glass location-visual">
      <div className="visual-head">
        <div><h3>Conceptual project location sectors</h3><p>Illustrative layout for the landing page and BOD context.</p></div>
        <span className="pill warn">Conceptual</span>
      </div>
      <div className="map-box">
        <svg viewBox="0 0 640 360" className="map-svg">
          <defs>
            <linearGradient id="sea" x1="0" x2="1"><stop offset="0%" stopColor="#0e7490"/><stop offset="100%" stopColor="#0f172a"/></linearGradient>
            <linearGradient id="land" x1="0" x2="1"><stop offset="0%" stopColor="#78350f"/><stop offset="100%" stopColor="#1e293b"/></linearGradient>
          </defs>
          <path d="M0 0H640V360H0Z" fill="#020617" />
          <path d="M0 0H245C195 90 220 170 145 235C95 278 68 305 0 330Z" fill="url(#sea)" opacity=".75" />
          <path d="M190 0H640V360H0C110 312 176 262 232 200C288 138 260 78 310 0Z" fill="url(#land)" opacity=".52" />
          <path d="M70 316C166 260 213 212 250 160C282 116 289 58 335 5" stroke="#22d3ee" strokeWidth="3" fill="none" strokeDasharray="10 10" opacity=".55" />
          {zones.map(([name, x, y, color]) => (
            <g key={name}>
              <circle cx={x*6.4} cy={y*3.6} r="18" fill={color} opacity=".18" />
              <circle cx={x*6.4} cy={y*3.6} r="7" fill={color} />
              <text x={x*6.4 + 14} y={y*3.6 + 5} fill="#e2e8f0" fontSize="13" fontWeight="800">{name}</text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

function EnvironmentalStressVisual() {
  const items = [
    ['Ambient temperature', 50, 60, '50°C max', '#f97316'],
    ['Relative humidity', 100, 100, '100% max', '#22d3ee'],
    ['Solar radiation', 1100, 1200, '≥1100 W/m²', '#facc15'],
    ['Wind speed', 35, 45, '35 m/s', '#a78bfa'],
    ['Black bulb temp.', 75.7, 85, '75.7°C', '#fb7185'],
    ['Pollution severity', 50, 60, '≥50 µS', '#22c55e']
  ];
  return (
    <div className="visual-card glass">
      <div className="visual-head">
        <div><h3>Environmental design stress panel</h3><p>Key site conditions that affect cooling, derating, corrosion, filters and O&M.</p></div>
        <span className="pill warn">50°C basis</span>
      </div>
      <div className="stress-grid">
        {items.map(([label, value, max, txt, color]) => (
          <div className="stress-item" key={label}>
            <div className="stress-top"><span>{label}</span><b>{txt}</b></div>
            <div className="stress-track"><i style={{ width: `${Math.min(100, value/max*100)}%`, background: color }} /></div>
          </div>
        ))}
      </div>
    </div>
  );
}

function BODFocusVisuals() {
  const compliance = [
    ['SOC ceiling', 223, 225, 'Max modeled SOC vs BOL limit', '#22d3ee'],
    ['Charge power', 56.0, 56.25, 'Max charge vs PCS envelope', '#22c55e'],
    ['Discharge power', 41.0, 56.25, 'Max discharge vs PCS envelope', '#f59e0b'],
    ['Full plateau', 8128, 8760, 'Hours at observed full plateau', '#a78bfa']
  ];
  return (
    <div className="bod-focus glass">
      <div className="visual-head">
        <div><h3>BOD limit verification at a glance</h3><p>All key checks from the uploaded BOD summary are translated into visual limit bars.</p></div>
        <span className="pill">BOD verified</span>
      </div>
      <div className="bod-bars">
        {compliance.map(([label, value, limit, note, color]) => (
          <div className="bod-bar" key={label}>
            <div className="bod-bar-head"><b>{label}</b><span>{value} / {limit}</span></div>
            <div className="bod-bar-track">
              <i style={{ width: `${Math.min(100, value/limit*100)}%`, background: color }} />
              <em style={{ left: '100%' }} />
            </div>
            <p>{note}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function BODCalculationVisual() {
  const steps = [
    ['225 MWh', 'BOL energy limit'],
    ['× 0.25C', 'design C-rate'],
    ['= 56.25 MW', 'PCS rating'],
    ['÷ 56.25 MW', 'duration equation'],
    ['= 4.0 h', 'nominal duration']
  ];
  return (
    <div className="visual-card glass">
      <div className="visual-head">
        <div><h3>BOD equation chain</h3><p>The calculation path from project battery limit to PCS rating and duration.</p></div>
        <span className="pill">Calculation</span>
      </div>
      <div className="calc-chain">
        {steps.map((s, i) => (
          <div className="calc-step" key={s[0]}>
            <b>{s[0]}</b><span>{s[1]}</span>{i < steps.length - 1 && <em>›</em>}
          </div>
        ))}
      </div>
    </div>
  );
}

function BODConclusionPanel() {
  const conclusions = [
    'Design base ambient temperature is 50°C.',
    'Minimum observed SOC is 19 MWh, equal to 8.4% of the 225 MWh BOL limit.',
    'BESS remains at the observed full plateau of 223 MWh for 8,128 hours, equal to 92.8% of the year.',
    '225 MWh BOL is consistent with the maximum observed SOC of 223 MWh.',
    '56.25 MW PCS is sufficient for the observed hourly profile: 56.0 MW max charge and 41.0 MW max discharge.',
    'Battery is lightly cycled: approximately 0.114 cycles/day.',
    'If minimum emergency reserve, degradation margin, or SOC window is required, it must be added to the project battery limit.'
  ];
  return (
    <div className="card glass conclusion-panel">
      <div className="visual-head">
        <div><h3>BOL battery-limit conclusions</h3><p>Design statements moved into a dedicated BOD visual sector.</p></div>
        <span className="pill">Conclusions</span>
      </div>
      <div className="conclusion-grid">
        {conclusions.map((c, i) => <div className="conclusion" key={c}><b>{String(i+1).padStart(2,'0')}</b><span>{c}</span></div>)}
      </div>
    </div>
  );
}


function Dashboard() {
  const sohRows = report.soh.map(r => ({ year: r[0], soh: r[1], usable: r[2], rte: r[5], delivered: r[6] }));
  const stVsPt = report.comparison.map(r => ({ case: r[0].replace('225 MWh ', '').replace(' at MV POI,', '').slice(0, 16), st: Number(r[1].split(' ')[0]), pt3: Number(r[2].split(' ')[0]) }));
  return (
    <Section title="Main landing dashboard for project sectors and BOD" eyebrow="Landing page · BOD focused" icon="chart">
      <div className="metrics four">
        <Metric label="BOD battery limit" value="225" unit="MWh BOL" icon="battery" />
        <Metric label="PCS power envelope" value="56.25" unit="MW" icon="zap" tone="green" />
        <Metric label="Nominal duration" value="4.0" unit="hours" icon="calc" tone="amber" />
        <Metric label="MV POI" value="33" unit="kV" icon="grid" tone="violet" />
      </div>

      <LandingProjectSectors />

      <div className="two-col">
        <ProjectContextPanel />
        <ProjectLocationVisual />
      </div>

      <div className="two-col">
        <BODFocusVisuals />
        <EnvironmentalStressVisual />
      </div>

      <OneLineAnimated />

      <div className="dashboard-grid">
        <PowerGauge title="Charging utilization" value="56.0" max="56.25" unit=" MW" color="#22c55e" />
        <PowerGauge title="Discharge utilization" value="41.0" max="56.25" unit=" MW" color="#f97316" />
        <PowerGauge title="Year-20 SOH" value="76.04" max="100" unit="%" color="#f59e0b" />
      </div>

      <div className="two-col">
        <LineChart title="SOH, usable MWh and delivered MWh" data={sohRows} xKey="year" yMin={70} yMax={230} series={[
          { key: 'usable', label: 'Usable MWh', color: '#22d3ee' },
          { key: 'delivered', label: 'Delivered MWh', color: '#22c55e' },
          { key: 'soh', label: 'SOH %', color: '#facc15' }
        ]}/>
        <BarChart title="ST5015 vs PowerTitan 3.0 block counts" data={stVsPt} xKey="case" bars={[
          { key: 'st', label: 'ST5015 blocks', color: '#38bdf8' },
          { key: 'pt3', label: 'PT3.0 blocks', color: '#22c55e' }
        ]}/>
      </div>

      <div className="two-col">
        <BatteryBlockVisual />
        <EnergyBridge />
      </div>

      <div className="two-col">
        <BarChart title="Monthly charge/discharge movement" data={report.throughput} xKey="month" bars={[
          { key: 'charge', label: 'Charge MWh', color: '#22d3ee' },
          { key: 'discharge', label: 'Discharge MWh', color: '#f97316' }
        ]}/>
        <Donut title="Annual operating-state split" data={report.operatingState}/>
      </div>

      <SizingScenarioCards />
    </Section>
  );
}


function Executive(){
  const p = report.project;
  return <Section title="Complete BOD calculation report" eyebrow="Full report" icon="chart">
    <div className="metrics four">
      <Metric label="Battery limit" value={p.energyMWh} unit="MWh BOL" icon="battery" />
      <Metric label="PCS rating" value={p.pcsMW} unit="MW" icon="zap" tone="green" />
      <Metric label="Duration" value={p.duration} unit="hours" icon="calc" tone="amber" />
      <Metric label="POI voltage" value="33" unit="kV MV" icon="grid" tone="violet" />
    </div>
    <div className="two-col">
      <div className="card glass"><h3>{p.title}</h3><p>{p.subtitle}</p><div className="kv"><span>Project location</span><b>{p.location}</b><span>Prepared date</span><b>{p.prepared}</b><span>Renewables</span><b>{p.windMW} MW Wind + {p.solarMW} MW Solar</b><span>POI</span><b>{p.poi}</b><span>Frequency</span><b>{p.frequency}</b><span>Records</span><b>{p.records.toLocaleString()} hourly records</b></div></div>
      <div className="card glass"><h3>Tab-by-tab report map</h3><div className="tab-list">{tabs.slice(1).map(([id,label],i)=><a href={`#${id}`} key={id}>{String(i+1).padStart(2,'0')} · {label}<span>›</span></a>)}</div></div>
    </div>
    <EnergyFlow />
  </Section>
}
function BOD(){
  const cRateBars = report.cRate.map(r => ({ item: String(r.item || r[0] || '').replace('Average ', 'Avg ').replace('Maximum ', 'Max '), value: Number(r.value ?? r[1]) || 0 }));
  return (
    <Section title="Dedicated Base of Design sector" eyebrow="BOD · all points and visuals" icon="check">
      <div className="metrics four">
        <Metric label="Max modeled SOC" value="223" unit="MWh"/>
        <Metric label="Min observed SOC" value="19" unit="MWh" tone="amber"/>
        <Metric label="Max charging" value="56.0" unit="MW" tone="green"/>
        <Metric label="Max discharge" value="41.0" unit="MW" tone="violet"/>
      </div>

      <BODCalculationVisual />

      <div className="two-col">
        <BODFocusVisuals />
        <BarChart title="C-rate checks versus 0.25C basis" data={cRateBars} xKey="item" bars={[{key:'value',label:'C-rate',color:'#22c55e'}]} />
      </div>

      <div className="two-col">
        <EnvironmentalStressVisual />
        <Donut title="BOD operating-state split" data={report.operatingState}/>
      </div>

      <Table columns={['Metric','Value','Engineering interpretation']} rows={report.bod}/>

      <div className="two-col">
        <Table columns={['Environmental condition','Design value']} rows={report.environment} dense/>
        <div className="stack">
          <Note>POI is the 33 kV MV switchgear / RES plant MV system. HV transformer and HV cable losses are outside this design boundary.</Note>
          <Note warn>The BOD case applies no minimum SOC operating reserve. If emergency reserve or SOC window is required, the energy limit must be re-sized.</Note>
          <Formula title="PCS rating" formula="225 MWh × 0.25C" result="56.25 MW" />
          <Formula title="Duration" formula="225 MWh / 56.25 MW" result="4.0 h" />
        </div>
      </div>

      <BODConclusionPanel />

      <Table columns={['Verification item','Result','Comment']} rows={report.socSummary}/>
    </Section>
  );
}

function Method(){return <Section title="Input data basis and calculation method" eyebrow="Calculation by calculation" icon="calc"><div className="grid3">{report.formulas.slice(0,6).map(r=><Formula key={r[0]} title={r[0]} formula={r[1]} result={r[2]}/>)}</div><Table columns={['Calculation','Formula / basis','Result']} rows={report.formulas}/><Table columns={['Verification item','Result','Comment']} rows={report.socSummary}/></Section>}
function SOC(){const bars=report.critical.map(r=>({day:r[1], range:r[3]})); return <Section title="SOC profile and critical excursions" eyebrow="SOC curves" icon="chart"><div className="two-col"><LineChart title="SOC duration curve" data={report.socDuration} xKey="x" yMin={0} yMax={230} series={[{key:'soc',label:'SOC MWh',color:'#22d3ee'}]}/><BarChart title="Top 10 critical daily SOC ranges" data={bars} xKey="day" bars={[{key:'range',label:'SOC range MWh',color:'#38bdf8'}]}/></div><Table columns={['Rank','Day','Date','SOC range','Min SOC','Min SOC/BOL','Discharge','Daily EFC']} rows={report.critical} dense/><Note>The BESS remains at the observed full plateau of 223 MWh for 8,128 hours, or 92.8% of the annual record. Only 58 hours fall below 50% of the 225 MWh BOL limit.</Note></Section>}
function CRate(){return <Section title="Charge / discharge power and C-rate assessment" eyebrow="PCS envelope" icon="zap"><div className="metrics four"><Metric label="Design limit" value="0.25" unit="C"/><Metric label="Max charge" value="0.249" unit="C" tone="green"/><Metric label="Max discharge" value="0.182" unit="C" tone="amber"/><Metric label="Annual equivalent" value="0.0048" unit="C" tone="violet"/></div><BarChart title="C-rate compliance against 0.25C envelope" data={report.cRate} xKey="item" bars={[{key:'value',label:'C-rate',color:'#22c55e'}]}/><Note>The maximum observed charging power is 56.0 MW, equivalent to 0.249C, so it remains within the 0.25C / 56.25 MW PCS envelope.</Note></Section>}
function Throughput(){return <Section title="Energy throughput and operating state" eyebrow="Annual duty" icon="chart"><div className="two-col"><BarChart title="Monthly charge and discharge throughput" data={report.throughput} xKey="month" bars={[{key:'charge',label:'Charge MWh',color:'#22d3ee'},{key:'discharge',label:'Discharge MWh',color:'#f97316'}]}/><Donut title="Operating state time share" data={report.operatingState}/></div><Table columns={['Metric','Value']} rows={[['Annual charge throughput','9,394 MWh'],['Annual discharge throughput','9,394 MWh'],['EFC per year','41.75'],['EFC per day','0.114'],['Average discharge per day','25.7 MWh/day'],['Stable hours','8,035 h'],['Charging hours','347 h'],['Discharging hours','378 h']]}/></Section>}
function SOHRTE(){const rows=report.soh.map(r=>({year:r[0],soh:r[1],usable:r[2],orig:r[4],rte:r[5],delivered:r[6]})); return <Section title="SOH degradation, corrected RTEMV and EOL capacity" eyebrow="20-year calculation" icon="chart"><div className="metrics four"><Metric label="Year-20 SOH" value="76.04" unit="%" tone="amber"/><Metric label="Y20 usable" value="171.09" unit="MWh"/><Metric label="Y20 RTEMV" value="75.41" unit="%" tone="green"/><Metric label="Y20 delivered" value="129.01" unit="MWh" tone="red"/></div><div className="two-col"><LineChart title="SOH and usable capacity" data={rows} xKey="year" yMin={70} yMax={230} series={[{key:'usable',label:'Usable MWh',color:'#22d3ee'},{key:'soh',label:'SOH %',color:'#facc15'}]}/><LineChart title="Original RTE vs corrected RTEMV" data={rows} xKey="year" yMin={70} yMax={86} series={[{key:'orig',label:'Original RTE %',color:'#38bdf8'},{key:'rte',label:'Corrected RTEMV %',color:'#f97316'}]}/></div><div className="grid3"><Formula title="EOL capacity" formula="E_capacity,EOL = 225.00 MWh × 1.00 × 76.04%" result="171.09 MWh" note="Capacity loss vs SOL = 225.00 - 171.09 = 53.91 MWh."/><Formula title="MV delivered energy" formula="E_MV,y = Usable capacity_y × RTEMV_y / 100" result="129.01 MWh at Year 20"/><Formula title="EOL oversizing factor" formula="SOH20 × RTEMV20 = 0.7604 × 0.822098" result="0.625124" note="This factor is used for EOL delivered-energy sizing."/></div><Table dense columns={['Year','SOH %','Usable MWh','Capacity loss','Original RTE %','RTEMV %','Delivered MWh','RTE loss','Reduction vs SOL']} rows={report.soh}/></Section>}
function Loss(){return <Section title="MV-side RTE equation and loss-chain boundary" eyebrow="Boundary audit" icon="layers"><EnergyFlow/><div className="grid3"><Formula title="RTEMV definition" formula="RTEMV_y = E_discharge,MV,y / E_charge,MV,y" result="Round-trip efficiency at MV boundary"/><Formula title="Delivered MV energy" formula="MV delivered_y = Usable capacity_y × RTEMV_y / 100" result="Annual MV-side delivered energy"/><Formula title="RTE loss" formula="RTE loss_y = Usable capacity_y × (1 - RTEMV_y / 100)" result="Loss inside defined boundary"/></div><Table columns={['Loss element','Efficiency / treatment','Note']} rows={report.loss}/><Note warn>If the intended metric is one-way discharge energy only, do not apply full round-trip efficiency as a direct multiplier. This report follows the requested RTE recombination basis.</Note></Section>}
function ST5015(){const data=report.st5015.map(r=>({case:r[0], sol:r[6], y20:r[7], blocks:r[2]})); return <Section title="Sungrow ST5015 4-hour sizing and bulk oversizing" eyebrow="Configuration A" icon="battery"><div className="metrics four"><Metric label="Block energy" value="5.015" unit="MWh"/><Metric label="Block power" value="1.25" unit="MW" tone="green"/><Metric label="Base count" value="45" unit="blocks" tone="amber"/><Metric label="EOL count" value="72 / 80" unit="blocks" tone="violet"/></div><div className="two-col"><BarChart title="ST5015 sizing cases" data={data} xKey="case" bars={[{key:'sol',label:'SOL POI MWh',color:'#22d3ee'},{key:'y20',label:'Y20 POI MWh',color:'#22c55e'}]}/><div className="stack"><Formula title="Base SOL count" formula="CEILING(225 MWh / 5.015 MWh)" result="45 blocks" note="Installed DC energy = 45 × 5.015 = 225.675 MWh; installed power = 56.25 MW."/><Formula title="EOL 100% DoD count" formula="CEILING(360.03 MWh / 5.015 MWh)" result="72 blocks" note="Installed DC energy = 361.08 MWh; Year-20 POI ≈ 225.72 MWh."/></div></div><Table dense columns={['Case','Name','Blocks','BOL DC MWh','MW','DoD','SOL POI MWh','Y20 POI MWh','Interpretation']} rows={report.st5015}/></Section>}
function PT3(){const data=report.pt3.map(r=>({case:String(r[1]), sol:r[5], y20:r[7]})); return <Section title="PowerTitan 3.0 sizing and oversizing strategy" eyebrow="PowerTitan 3.0" icon="zap"><div className="metrics four"><Metric label="Block energy" value="6.904" unit="MWh"/><Metric label="Block power" value="1.726" unit="MW" tone="green"/><Metric label="BOD count" value="33" unit="blocks" tone="amber"/><Metric label="EOL count" value="53 / 58" unit="blocks" tone="violet"/></div><div className="two-col"><BarChart title="PowerTitan 3.0 delivered energy cases" data={data} xKey="case" bars={[{key:'sol',label:'SOL POI MWh',color:'#22d3ee'},{key:'y20',label:'Y20 POI MWh',color:'#22c55e'}]}/><div className="stack"><Formula title="Energy requirement blocks" formula="CEILING(225 MWh / 6.904 MWh per block)" result="33 blocks" note="Installed energy = 227.832 MWh; installed power = 56.96 MW."/><Formula title="EOL 90% DoD blocks" formula="CEILING(400.04 MWh / 6.904 MWh)" result="58 blocks" note="Installed energy = 400.43 MWh; Year-20 POI ≈ 225.22 MWh."/></div></div><Table dense columns={['Case','Blocks','Installed DC MWh','Effective DoD','Installed MW','SOL POI MWh','Y20 usable MWh','Y20 POI MWh']} rows={report.pt3}/></Section>}
function Compare(){const data=report.comparison.map(r=>({case:r[0].slice(0,22), st:Number(r[1].split(' ')[0]), pt3:Number(r[2].split(' ')[0])})); return <Section title="ST5015 4h versus PowerTitan 3.0" eyebrow="Comparison" icon="chart"><Table columns={['Design case','ST5015 4h basis','PowerTitan 3.0 basis','Difference']} rows={report.comparison}/><div className="two-col"><BarChart title="Block count comparison" data={data} xKey="case" bars={[{key:'st',label:'ST5015 blocks',color:'#38bdf8'},{key:'pt3',label:'PT3 blocks',color:'#22c55e'}]}/><div className="stack"><Note>For BOD-only 225 MWh / 56.25 MW, ST5015 requires 45 blocks, while PowerTitan 3.0 requires 33 blocks.</Note><Note>For 225 MWh delivered at the 33 kV MV POI in Year 20, PowerTitan 3.0 requires 53 blocks at 100% DoD or 58 blocks at 90% DoD.</Note><Note warn>The EOL delivered-energy target is different from the 225 MWh BOL battery-limit target. It must be clearly stated in the RFQ and warranty guarantee.</Note></div></div></Section>}
function QA(){return <Section title="QA flags, vendor inputs and RFQ readiness" eyebrow="Action list" icon="alert"><div className="qa-grid">{report.qa.map((r,i)=><div className="qa-card glass" key={r[0]}><div className="qa-icon"><Icon name={i===0?'alert':'check'}/></div><h3>{r[0]}</h3><p><b>Issue:</b> {r[1]}</p><p><b>Action:</b> {r[2]}</p></div>)}</div><div className="card glass"><h3>RFQ evidence checklist</h3><ul className="checklist">{['Certified ST5015 / PowerTitan 3.0 datasheets for 50 Hz project variant','RTE guarantee at 33 kV MV POI including auxiliaries and MV transformer losses','20-year SOH degradation table and warranty throughput limits','Ambient derating at 45–50°C and thermal model','Fire safety system, propagation test, gas detection and emergency response plan','MV transformer ratings, impedance, losses, cooling and oil containment','RMU / switchgear single-line diagram, relay philosophy and arc rating','EMS power limiting strategy for oversized block cases','Grid-forming / weak-grid / off-grid plant dynamic models','Layout, access roads, fire spacing and O&M replacement envelope'].map(x=><li key={x}>{x}</li>)}</ul></div></Section>}
function Note({children, warn=false}){return <div className={`note ${warn?'warn':''}`}><Icon name={warn?'alert':'check'}/><span>{children}</span></div>}

function renderTab(active){return {dashboard:<Dashboard/>, executive:<Executive/>, bod:<BOD/>, method:<Method/>, soc:<SOC/>, crate:<CRate/>, throughput:<Throughput/>, sohrte:<SOHRTE/>, loss:<Loss/>, st5015:<ST5015/>, pt3:<PT3/>, compare:<Compare/>, qa:<QA/>}[active] || <Executive/>;}

export default function App() {
  const [active, setActive] = useState('dashboard');
  const [menu, setMenu] = useState(false);
  const activeLabel = useMemo(() => tabs.find(t => t[0] === active)?.[1] || 'Executive', [active]);
  return (
    <div className="app">
      <header className="header">
        <button className="brand" onClick={() => setActive('executive')}>
          <span className="brand-icon"><Icon name="zap" /></span><span><b>BESS Complete Report</b><small>BOD · Sizing · Curves · Calculations</small></span>
        </button>
        <nav className="desktop-tabs">{tabs.map(([id,label])=><button key={id} className={active===id?'active':''} onClick={()=>setActive(id)}>{label}</button>)}</nav>
        <button className="menu-btn" onClick={()=>setMenu(true)}>☰</button>
      </header>
      {menu && <div className="mobile-menu"><button className="close" onClick={()=>setMenu(false)}>×</button>{tabs.map(([id,label])=><button key={id} className={active===id?'active':''} onClick={()=>{setActive(id);setMenu(false)}}>{label}</button>)}</div>}
      <main><div className="active-pill">Current tab: <b>{activeLabel}</b></div>{renderTab(active)}</main>
      <footer><b>Basis:</b> 225 MWh BOL · 0.25C · 56.25 MW PCS · 4h · 33 kV MV POI · 8,760-hour SOC profile · React/Vite Vercel-ready package.</footer>
    </div>
  );
}
