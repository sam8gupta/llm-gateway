import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { ensureDemoUser, requireGwKey } from './auth.js';
import { mountAdmin, mountLogs } from './routes.js';
import { proxyOpenAIResponses, proxyGenericHttp } from './proxy.js';


const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(morgan('dev'));


// Admin (create keys)
mountAdmin(app);


// Health
app.get('/health', (_req, res) => res.json({ ok: true }));


// Authenticated routes
app.use(requireGwKey);


mountLogs(app);


// Proxies
app.post('/proxy/openai/responses', proxyOpenAIResponses);
app.post('/proxy/http', proxyGenericHttp);


const port = Number(process.env.PORT || 4000);
const demo = ensureDemoUser();
app.listen(port, () => {
console.log(`Gateway listening on http://localhost:${port}`);
if (demo) console.log(`Created demo gateway API key: ${demo}`);
});