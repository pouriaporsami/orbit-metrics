'use client';
import React, { useState, useEffect, useRef } from 'react';
function useSaved<T>(key: string, initial: T) {
    const [data, set] = useState(initial);
    const [ready, mark] = useState(false);
    useEffect(() => { try {
        const raw = localStorage.getItem(key);
        if (raw)
            set(JSON.parse(raw));
    }
    catch { } mark(true); }, [key]);
    useEffect(() => { if (ready)
        try {
            localStorage.setItem(key, JSON.stringify(data));
        }
        catch { } }, [ready, key, data]);
    return [data, set] as const;
}
const cash = (n: number) => '$' + n.toLocaleString('en-US', { maximumFractionDigits: 2 });
const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
export default function App() {
    const [night, toggle] = useSaved('orbit-night', false), [segment, choose] = useState('All plans'), [index, select] = useState(11), [desc, sort] = useState(true);
    const rows = months.map((month, i) => { const solo = [84, 91, 87, 120, 131, 127, 145, 138, 175, 197, 206, 221][i], team = [10, 16, 21, 19, 25, 28, 26, 39, 46, 41, 58, 61][i], a = segment === 'Teams' ? 0 : solo, b = segment === 'Solo' ? 0 : team; return { month, n: a + b, total: a * 29 + b * 139, i }; });
    const max = Math.max(...rows.map(r => r.total)), current = rows[index], last = rows[index - 1];
    return <main className={night ? 'night' : ''}>
<header>
<strong>Orbit Metrics</strong>
<button onClick={() => toggle(!night)}>{night ? 'Light mode' : 'Dark mode'}</button>
</header>
    <div className="bar">
<h1>Revenue overview</h1>
<span className="tag">2025 · Sample accounts</span>
</div>
<div className="tools">{['All plans', 'Solo', 'Teams'].map(x => <button key={x} onClick={() => choose(x)} className={segment === x ? 'on' : ''}>{x}</button>)}</div>
    <div className="grid mb-6">{[['Monthly recurring revenue', cash(current.total)], ['Paying accounts', current.n], ['Month over month', last ? ((current.total / last.total - 1) * 100).toFixed(1) + '%' : 'N/A']].map(([key, value]) => <article key={key}>
<small>{key} · {current.month}</small>
<div className="big">{value}</div>
</article>)}</div>
    <div className="split mt-6">
<article>
<h2>MRR by month</h2>
<p>Select a month to inspect its accounts.</p>
<div className="bars">{rows.map(r => <button key={r.i} aria-label={r.month + ' ' + cash(r.total)} title={cash(r.total)} onClick={() => select(r.i)} className={r.i === index ? 'active' : ''}>
<i style={{ height: 85 * r.total / max + '%' }}/>{r.month}</button>)}</div>
</article>
    <aside>
<h2>Plan economics</h2>
<div className="big">{cash(current.total / current.n)}</div>
<p>Revenue per account in {current.month}</p>
<div className="hint">Solo $29 / month<br />Teams $139 / month</div>
</aside>
</div>
    <article className="mt-6">
<div className="bar">
<h2>Monthly detail</h2>
<button onClick={() => sort(!desc)}>Revenue {desc ? '↓' : '↑'}</button>
</div>
<table>
<thead>
<tr>
<th>Month</th>
<th>Accounts</th>
<th>MRR</th>
<th>Per account</th></tr></thead>
<tbody>{[...rows].sort((a, b) => (a.total - b.total) * (desc ? -1 : 1)).map(r => <tr key={r.i}>
<td>{r.month}</td>
<td>{r.n}</td>
<td>{cash(r.total)}</td>
<td>{cash(r.total / r.n)}</td></tr>)}</tbody>
</table>
</article>
</main>;
}
