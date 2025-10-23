export default function Badge({ children, tone = 'gray' }: { children: React.ReactNode; tone?: 'green'|'red'|'gray'|'blue' }) {
const bg = { green:'#DCFCE7', red:'#FEE2E2', gray:'#E5E7EB', blue:'#DBEAFE' }[tone];
const color = { green:'#065F46', red:'#991B1B', gray:'#374151', blue:'#1E3A8A' }[tone];
return <span style={{ background: bg, color, padding:'2px 8px', borderRadius:12, fontSize:12 }}>{children}</span>;
}