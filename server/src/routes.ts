import type { Request, Response } from 'express';
import {db} from './db.js';
import { adminOnly } from './auth.js';


export function mountAdmin(app: any) {
app.post('/admin/api-keys', adminOnly, (req: Request, res: Response) => {
const { api_key, label } = req.body || {};
if (!api_key) return res.status(400).json({ error: 'api_key required' });
try {
db.users.insert(api_key, label);
res.json({ ok: true });
} catch (e: any) {
res.status(400).json({ error: 'insert failed', detail: e.message });
}
});
}


export function mountLogs(app: any) {
// List logs (scoped to caller key)
app.get('/api/logs', (req: Request, res: Response) => {
const user = (req as any).gwUser as { id: number };
const { method, status, q, limit = '100' } = req.query as any;


const clauses: string[] = ['user_id = ?'];
const params: any[] = [user.id];


if (method) { clauses.push('method = ?'); params.push(method); }
if (status) { clauses.push('status = ?'); params.push(Number(status)); }
if (q) { clauses.push('url LIKE ?'); params.push(`%${q}%`); }


const rows = db.logs.listByUser(user.id, {
  method,
  status: status ? Number(status) : undefined,
  q,
  limit: Number(limit),
});


res.json(rows);
});


// Read one
app.get('/api/logs/:id', (req: Request, res: Response) => {
const user = (req as any).gwUser as { id: number };
const id = Number(req.params.id);
const row = db.logs.getById(user.id, id);
if (!row) return res.status(404).json({ error: 'Not found' });
res.json(row);
});
}