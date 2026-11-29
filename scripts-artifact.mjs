// Turns dist/index.html into a page body for sharing as a hosted Artifact
// (the host adds its own <html>/<head>/<body> skeleton).
import { readFileSync, writeFileSync } from 'node:fs';
const html = readFileSync('dist/index.html', 'utf8');
const head = html.match(/<head>([\s\S]*?)<\/head>/)[1].replace(/<meta charset[^>]*>|<meta name="viewport"[^>]*>/g, '');
const body = html.match(/<body>([\s\S]*?)<\/body>/)[1];
writeFileSync('dist/ruang-kita.html', head.trim() + '\n' + body.trim() + '\n');
