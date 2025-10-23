export type GwUser = { id: number; api_key: string; label: string | null; created_at: string };
export type LogRow = {
id: number;
user_id: number;
created_at: string;
method: string;
url: string;
status: number;
duration_ms: number;
req_headers: string; // JSON
req_body: string | null; // stringified JSON or raw
res_headers: string; // JSON
res_body: string | null; // string or event stream capture
streamed: number; // 0/1
};