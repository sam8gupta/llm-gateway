import { useEffect, useState } from 'react';
import { api } from '../api';


export default function LogDetail({ id, onClose }: { id: number; onClose: ()=>void }) {
const [row, setRow] = useState<any>(null);
useEffect(()=>{ api.getLog(id).then(setRow).catch(e=>console.error(e)); }, [id]);
if (!row) return null;


const pretty = (s: string | null) => {
if (!s) return '';
try { return JSON.stringify(JSON.parse(s), null, 2); } catch { return s; }
};


return (
<div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.35)' }} onClick={onClose}>
<div style={{ position:'absolute', right:24, top:24, bottom:24, width:'min(860px, 90vw)', background:'#fff', padding:16, borderRadius:12, overflow:'auto' }} onClick={e=>e.stopPropagation()}>
<div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
<h2>Log #{row.id}</h2>
<button onClick={onClose}>Close</button>
</div>
<div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
<section>
<h3>Request</h3>
<pre><b>{row.method}</b> {row.url}</pre>
<h4>Headers</h4>
<pre>{pretty(row.req_headers)}</pre>
<h4>Body</h4>
<pre>{pretty(row.req_body)}</pre>
</section>
<section>
<h3>Response</h3>
<pre>Status: {row.status} • {row.duration_ms} ms • Streamed: {row.streamed ? 'yes' : 'no'}</pre>
<h4>Headers</h4>
<pre>{pretty(row.res_headers)}</pre>
<h4>Body</h4>
<pre style={{ whiteSpace:'pre-wrap' }}>{row.streamed ? row.res_body : pretty(row.res_body)}</pre>
</section>
</div>
</div>
</div>
);
}