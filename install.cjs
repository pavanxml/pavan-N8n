const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');

const resolveFromN8n = createRequire('/usr/local/lib/node_modules/n8n/package.json');
const dist = path.join(path.dirname(resolveFromN8n.resolve('n8n-editor-ui')), 'dist');
fs.accessSync(path.join(dist, 'index.html'));
const name = process.env.GOOGLE_SITE_FILE;
if (!name || !/^google[a-f0-9]{16}\.html$/.test(name)) {
  throw new Error('Missing or invalid Search Console filename');
}
fs.writeFileSync(path.join(dist, name), 'google-site-verification: ' + name);
fs.cpSync(path.join(__dirname, 'public'), dist, { recursive: true });
