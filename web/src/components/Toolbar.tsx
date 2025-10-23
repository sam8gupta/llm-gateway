export type Filters = { method?: string; status?: string; q?: string };


export default function Toolbar({ filters, setFilters, refresh }: { filters: Filters; setFilters: (f: Filters)=>void; refresh: ()=>void }) {
return (
<div style={{ display:'flex', gap:12, alignItems:'center', padding:'12px 0' }}>
<select value={filters.method||''} onChange={e=>setFilters({ ...filters, method: e.target.value || undefined })}>
<option value="">All methods</option>
<option>GET</option>
<option>POST</option>
<option>PUT</option>
<option>DELETE</option>
</select>
<select value={filters.status||''} onChange={e=>setFilters({ ...filters, status: e.target.value || undefined })}>
<option value="">All status</option>
<option value="200">200</option>
<option value="400">400</option>
<option value="401">401</option>
<option value="403">403</option>
<option value="429">429</option>
<option value="500">500</option>
</select>
<input placeholder="Filter by URL substring" value={filters.q||''} onChange={e=>setFilters({ ...filters, q: e.target.value||undefined })} />
<button onClick={refresh}>Refresh</button>
</div>
);
}