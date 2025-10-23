import { getGwKey } from './auth';


async function req(path: string, init?: RequestInit) {
const r = await fetch(path, {
...init,
headers: { 'X-GW-API-Key': getGwKey(), 'Content-Type': 'application/json', ...(init?.headers||{}) }
});
if (!r.ok) throw new Error(await r.text());
return r.json();
}


export const api = {
listLogs: (params: { method?: string; status?: number; q?: string; limit?: number } = {}) => {
const qp = new URLSearchParams();
if (params.method) qp.set('method', params.method);
if (params.status != null) qp.set('status', String(params.status));
if (params.q) qp.set('q', params.q);
if (params.limit) qp.set('limit', String(params.limit));
return req(`/api/logs?${qp.toString()}`);
},
getLog: (id: number) => req(`/api/logs/${id}`)
};