import { Response } from 'express';


export function initSse(res: Response) {
res.status(200);
res.setHeader('Content-Type', 'text/event-stream');
res.setHeader('Cache-Control', 'no-cache, no-transform');
res.setHeader('Connection', 'keep-alive');
}


export function writeSse(res: Response, data: string) {
res.write(`data: ${data}\n\n`);
}


export function endSse(res: Response) {
res.write('data: [DONE]\n\n');
res.end();
}