export function safeStringify(obj: any) {
try { return JSON.stringify(obj); } catch { return String(obj); }
}


export function pickHeaders(h: Record<string, any>) {
// Avoid logging extremely sensitive upstream auth; keep client headers for debugging.
const clone: Record<string, string> = {};
for (const [k, v] of Object.entries(h || {})) {
if (k.toLowerCase() === 'authorization') continue;
clone[k] = Array.isArray(v) ? v.join(', ') : String(v);
}
return clone;
}