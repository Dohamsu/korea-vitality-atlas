import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { expect, test as base } from '@playwright/test';

const projectRoot = process.cwd();
const distDir = join(projectRoot, 'dist');
const publicDir = join(projectRoot, 'public');

const contentTypes: Record<string, string> = {
  '.css': 'text/css',
  '.geojson': 'application/geo+json',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
};

const getContentType = (path: string) => {
  const extension = path.match(/\.[^.]+$/)?.[0] ?? '.html';
  return contentTypes[extension] ?? 'application/octet-stream';
};

const resolveStaticPath = (pathname: string) => {
  if (pathname === '/') return join(distDir, 'index.html');
  if (pathname.startsWith('/assets/')) return join(distDir, pathname);
  if (pathname.startsWith('/data/')) return join(publicDir, pathname);

  return undefined;
};

export const test = base.extend({
  page: async ({ page }, mountFixture) => {
    await page.route('**/*', async (route) => {
      const url = new URL(route.request().url());
      const filePath = resolveStaticPath(url.pathname);

      if (!filePath || !existsSync(filePath)) {
        await route.fulfill({ status: 404, body: 'Not found' });
        return;
      }

      await route.fulfill({
        contentType: getContentType(filePath),
        path: filePath,
      });
    });

    await mountFixture(page);
  },
});

export { expect };
