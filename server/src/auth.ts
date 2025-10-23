import { Request, Response, NextFunction } from 'express';
import { db } from './db.js';


const findUser = (api_key: string) => db.users.findByKey(api_key);
const createUser = (api_key: string, label?: string) => db.users.insert(api_key, label);


export function requireGwKey(req: Request, res: Response, next: NextFunction) {
const key = req.header('X-GW-API-Key');
if (!key) return res.status(401).json({ error: 'Missing X-GW-API-Key' });
const user = findUser(key);

if (!user) return res.status(401).json({ error: 'Invalid gateway API key' });
(req as any).gwUser = user; // attach for downstream
next();
}


export function ensureDemoUser(): string {
// Create a demo key if DB is empty
const count = db.users.all().length;
if (count === 0) {
const demoKey = 'gw_demo_' + Math.random().toString(36).slice(2);
createUser(demoKey, 'Demo Key');
return demoKey;
}
return '';
}


export function adminOnly(req: Request, res: Response, next: NextFunction) {
const hdr = req.header('X-Admin-Key');
if (!process.env.GATEWAY_ADMIN_KEY || hdr !== process.env.GATEWAY_ADMIN_KEY) {
return res.status(403).json({ error: 'Forbidden' });
}
next();
}