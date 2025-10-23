import Badge from './Badge';

export default function LogTable({ rows, onOpen }: { rows: any[]; onOpen: (id:number)=>void }) {
  return (
    <div style={{ width: '100%', overflowX: 'auto' }}>
      <table style={{ minWidth: 900, width:'100%', borderCollapse:'collapse' }}>
        <thead>
          <tr>
            <th style={{ textAlign:'left', borderBottom:'1px solid #eee', padding:8 }}>Time</th>
            <th style={{ textAlign:'left', borderBottom:'1px solid #eee', padding:8 }}>Method</th>
            <th style={{ textAlign:'left', borderBottom:'1px solid #eee', padding:8 }}>URL</th>
            <th style={{ textAlign:'right', borderBottom:'1px solid #eee', padding:8 }}>Status</th>
            <th style={{ textAlign:'right', borderBottom:'1px solid #eee', padding:8 }}>Duration</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.id} onClick={()=>onOpen(r.id)} style={{ cursor:'pointer' }}>
              <td style={{ padding:8 }}>{r.created_at}</td>
              <td style={{ padding:8 }}><Badge tone={r.method==='POST'?'blue':'gray'}>{r.method}</Badge></td>
              <td style={{ padding:8, whiteSpace:'nowrap' }}>{r.url}</td>
              <td style={{ padding:8, textAlign:'right' }}><Badge tone={r.status>=200&&r.status<300?'green':'red'}>{r.status}</Badge></td>
              <td style={{ padding:8, textAlign:'right' }}>{r.duration_ms} ms</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
