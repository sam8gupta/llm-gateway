import fs from 'fs';
import path from 'path';

export type LogRow = {
  id: number;
  user_id: number;
  created_at: string;
  method: string;
  url: string;
  status: number;
  duration_ms: number;
  req_headers: string;
  req_body: string | null;
  res_headers: string;
  res_body: string | null;
  streamed: number;
};

export type UserRow = {
  id: number;
  api_key: string;
  label: string | null;
  created_at: string;
};

type DbFile = {
  users: UserRow[];
  logs: LogRow[];
};

const DB_PATH = path.join(process.cwd(), 'gateway.json');

let data: DbFile = { users: [], logs: [] };

// Load from disk
if (fs.existsSync(DB_PATH)) {
  try {
    data = JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
  } catch {
    console.warn('Failed to parse DB file, starting fresh.');
  }
}

// Persist helper
function save() {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

export const db = {
  users: {
    all(): UserRow[] {
      return data.users;
    },
    findByKey(api_key: string): UserRow | undefined {
      return data.users.find(u => u.api_key === api_key);
    },
    insert(api_key: string, label?: string): UserRow {
      const row: UserRow = {
        id: data.users.length + 1,
        api_key,
        label: label || null,
        created_at: new Date().toISOString(),
      };
      data.users.push(row);
      save();
      return row;
    },
  },

  logs: {
    insert(row: Omit<LogRow, 'id' | 'created_at'>): LogRow {
      const log: LogRow = {
        ...row,
        id: data.logs.length + 1,
        created_at: new Date().toISOString(),
      };
      data.logs.push(log);
      save();
      return log;
    },
    listByUser(user_id: number, filters?: { method?: string; status?: number; q?: string; limit?: number }): LogRow[] {
      let logs = data.logs.filter(l => l.user_id === user_id);
      if (filters?.method) logs = logs.filter(l => l.method === filters.method);
      if (filters?.status) logs = logs.filter(l => l.status === filters.status);
      if (filters?.q) logs = logs.filter(l => l.url.includes(filters.q!));
      logs = logs.sort((a, b) => b.id - a.id);
      if (filters?.limit) logs = logs.slice(0, filters.limit);
      return logs;
    },
    getById(user_id: number, id: number): LogRow | undefined {
      return data.logs.find(l => l.user_id === user_id && l.id === id);
    },
  },
};
