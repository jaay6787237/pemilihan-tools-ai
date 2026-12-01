import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ServerAlternativeRepository } from './src/repositories/ServerAlternativeRepository';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getArgValue(flag: string): string | undefined {
  const index = process.argv.indexOf(flag);
  if (index !== -1 && index + 1 < process.argv.length) {
    return process.argv[index + 1];
  }
  const prefix = `${flag}=`;
  const matched = process.argv.find((arg) => arg.startsWith(prefix));
  return matched ? matched.slice(prefix.length) : undefined;
}

function resolvePort(): number {
  const cliPort = Number(getArgValue('--port'));
  if (Number.isInteger(cliPort) && cliPort > 0) {
    return cliPort;
  }

  const isProd = process.env.NODE_ENV === 'production';
  const envPort = Number(process.env.PORT);
  const nginxPort = Number(process.env.NGINX_PORT);

  if (!isProd && envPort > 0 && envPort === nginxPort) {
    return Number(process.env.DEFAULT_APP_PORT) || 3000;
  }

  if (Number.isInteger(envPort) && envPort > 0) {
    return envPort;
  }

  return Number(process.env.DEFAULT_APP_PORT) || 3000;
}

function resolveHost(): string {
  return getArgValue('--host') || '0.0.0.0';
}

async function createApp() {
  const app = express();
  const repo = new ServerAlternativeRepository();

  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, storageMode: repo.getStorageMode() });
  });

  app.get('/api/alternatives', async (_req: Request, res: Response) => {
    try {
      const result = await repo.findAll();
      res.json(result);
    } catch (error) {
      console.error('GET /api/alternatives error:', error);
      res.status(500).json({ error: 'Gagal mengambil data alternatif tools AI.' });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vitePromise = import('vite').then(({ createServer: createViteServer }) =>
      createViteServer({
        server: {
          middlewareMode: true,
          allowedHosts: true,
        },
        appType: 'spa',
      }),
    );

    vitePromise.catch((err) => {
      console.error('Failed to initialize Vite dev middleware:', err);
    });

    app.use(async (req: Request, res: Response, next: NextFunction) => {
      try {
        const vite = await vitePromise;
        vite.middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build belum tersedia.');
      }
    });
  }

  const port = resolvePort();
  const host = resolveHost();
  app.listen(port, host, () => {
    console.log(`Server SPK AI berjalan pada http://${host}:${port}`);
  });
}

createApp();
