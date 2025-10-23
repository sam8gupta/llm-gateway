import fetch, { Headers } from 'node-fetch';
import type { Request, Response } from 'express';
import {db , type LogRow} from './db.js';
import { safeStringify, pickHeaders } from './utils.js';
import { initSse } from './sse.js';

const insertLog = (log: Omit<LogRow, 'id' | 'created_at'>) => db.logs.insert(log);


/** Body contract for the generic proxy */
type GenericProxyBody = {
  url: string;
  method?: string;
  headers?: Record<string, string>;
  body?: any;               // string or JSON-serializable
  stream?: boolean;         // request SSE passthrough if upstream is SSE
};

export async function proxyOpenAIResponses(req: Request, res: Response) {
  const user = (req as any).gwUser as { id: number };
  const start = Date.now();

  const upstreamUrl = 'https://api.openai.com/v1/responses';
  const incomingBody = req.body ?? {};
  const wantsStream =
    !!(incomingBody as any)?.stream ||
    (req.header('Accept') || '').includes('text/event-stream');

  const headers = new Headers({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
  });

  let status = 0;
  let resHeaders: Record<string, string> = {};
  let captured = '';

  try {
    const upstream = await fetch(upstreamUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(incomingBody),
    });

    status = upstream.status;
    upstream.headers.forEach((v, k) => { resHeaders[k] = v; });

    const isSse =
      upstream.headers.get('content-type')?.includes('text/event-stream') &&
      wantsStream;

    if (isSse) {
      initSse(res);
      const nodeStream = upstream.body; // Node.js Readable
  if (!nodeStream) {
    res.end();
  } else {
    for await (const chunk of nodeStream as any) {
      const text =
        typeof chunk === 'string' ? chunk : Buffer.from(chunk).toString('utf8');
      captured += text;
      res.write(text);
    }
    res.end();
  }
    } else {
      const bodyText = await upstream.text();
      captured = bodyText;
      for (const [k, v] of Object.entries(resHeaders)) {
        res.setHeader(k, v as any);
      }
      res.status(status).send(bodyText);
    }
  } catch (err: any) {
    status = status || 502;
    captured = safeStringify({ error: err?.message || String(err) });
    res.status(502).json({ error: 'Upstream error', detail: err?.message });
  } finally {
    const duration = Date.now() - start;
    try {
              insertLog({
  user_id: user.id,
  method: req.method,
  url: upstreamUrl,
  status,
  duration_ms: duration,
  req_headers: safeStringify(pickHeaders(req.headers as any)),
  req_body: typeof req.body === 'string' ? req.body : safeStringify(req.body),
  res_headers: safeStringify(resHeaders),
  res_body: captured,
  streamed: wantsStream ? 1 : 0,
});
    } catch (e) { console.error('log insert failed', e); }
  }
}

/** Generic HTTP proxy with optional SSE passthrough */
export async function proxyGenericHttp(req: Request, res: Response) {
  const user = (req as any).gwUser as { id: number };
  const start = Date.now();

  const { url, method = 'GET', headers = {}, body, stream } =
    (req.body as GenericProxyBody) ?? {};

  if (!url) {
    return res.status(400).json({ error: 'Missing url' });
  }

  let status = 0;
  let resHeaders: Record<string, string> = {};
  let captured = '';

  try {
    const upstream = await fetch(url, {
      method,
      headers,
      body: body == null
        ? undefined
        : (typeof body === 'string' ? body : JSON.stringify(body)),
    });

    status = upstream.status;
    upstream.headers.forEach((v, k) => { resHeaders[k] = v; });

    const isSse =
      !!stream &&
      upstream.headers.get('content-type')?.includes('text/event-stream');

    if (isSse) {
      initSse(res);
      const nodeStream = upstream.body; // Node.js Readable
  if (!nodeStream) {
    res.end();
  } else {
    for await (const chunk of nodeStream as any) {
      const text =
        typeof chunk === 'string' ? chunk : Buffer.from(chunk).toString('utf8');
      captured += text;
      res.write(text);
    }
    res.end();
}
    } else {
      const text = await upstream.text();
      captured = text;
      for (const [k, v] of Object.entries(resHeaders)) {
        res.setHeader(k, v as any);
      }
      res.status(status).send(text);
    }
  } catch (err: any) {
    status = status || 502;
    captured = safeStringify({ error: err?.message || String(err) });
    res.status(502).json({ error: 'Upstream error', detail: err?.message });
  } finally {
    const duration = Date.now() - start;
    try {
        insertLog({
  user_id: user.id,
  method: req.method,
  url: url,
  status,
  duration_ms: duration,
  req_headers: safeStringify(pickHeaders(req.headers as any)),
  req_body: typeof req.body === 'string' ? req.body : safeStringify(req.body),
  res_headers: safeStringify(resHeaders),
  res_body: captured,
  streamed: stream ? 1 : 0,
});
      
    } catch (e) { console.error('log insert failed', e); }
  }
}
