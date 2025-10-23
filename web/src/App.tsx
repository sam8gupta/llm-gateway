import { useEffect, useState } from 'react';
import Login from './components/Login';
import LogTable from './components/LogTable';
import Toolbar, { Filters } from './components/Toolbar';
import LogDetail from './components/LogDetail';
import { api } from './api';
import { getGwKey } from './auth';


export default function App() {
const [authed, setAuthed] = useState(!!getGwKey());
const [rows, setRows] = useState<any[]>([]);
const [filters, setFilters] = useState<Filters>({});
const [openId, setOpenId] = useState<number|undefined>();


const load = () => {
api.listLogs({ method: filters.method, q: filters.q, status: filters.status ? Number(filters.status) : undefined })
.then(setRows)
.catch(err => alert('Failed to load logs: ' + err.message));
};


useEffect(()=>{ if (authed) load(); }, [authed, JSON.stringify(filters)]);


if (!authed) return <Login onReady={()=>setAuthed(true)} />;


return (
<div style={{ maxWidth:1200, margin:'0 auto', padding:24, overflowX:'hidden' }}>
  <style>{`
    pre { white-space: pre; overflow: auto; }
  `}</style>
<header style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
<h1>Gateway Logs</h1>
<button onClick={load}>Reload</button>
</header>
<Toolbar filters={filters} setFilters={setFilters} refresh={load} />
<LogTable rows={rows} onOpen={(id)=>setOpenId(id)} />
{openId && <LogDetail id={openId} onClose={()=>setOpenId(undefined)} />}
</div>
);
}