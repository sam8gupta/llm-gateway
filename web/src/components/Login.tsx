import { useState } from 'react';
import { getGwKey, setGwKey, clearGwKey } from '../auth';


export default function Login({ onReady }: { onReady: () => void }) {
const [key, setKey] = useState(getGwKey());
return (
<div style={{ height:'100vh', display:'grid', placeItems:'center' }}>
<div style={{ width:420, padding:24, border:'1px solid #e5e7eb', borderRadius:16 }}>
<h1>LLM Gateway</h1>
<p>Enter your <b>Gateway API Key</b> (not your OpenAI key).</p>
<input value={key} onChange={e=>setKey(e.target.value)} placeholder="gw_..." style={{ width:'100%', padding:8, margin:'12px 0' }} />
<div style={{ display:'flex', gap:8 }}>
<button onClick={()=>{ setGwKey(key.trim()); onReady(); }} style={{ padding:'8px 12px' }}>Continue</button>
<button onClick={()=>{ clearGwKey(); setKey(''); }} style={{ padding:'8px 12px' }}>Clear</button>
</div>
</div>
</div>
);
}