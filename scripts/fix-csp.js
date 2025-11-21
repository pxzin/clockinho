import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

const buildDir = 'build';
const htmlPath = join(buildDir, 'index.html');

let html = readFileSync(htmlPath, 'utf-8');

// Extract inline script content (handles tabs/spaces)
const scriptMatch = html.match(/<script>\s*([\s\S]*?)\s*<\/script>/);
if (scriptMatch) {
  let scriptContent = scriptMatch[1].trim();

  // Fix: document.currentScript is null for external scripts
  // Replace with querySelector for the container div (the div with display:contents)
  scriptContent = scriptContent.replace(
    'document.currentScript.parentElement',
    'document.body.querySelector("div[style*=contents]")'
  );

  // Write to external file
  writeFileSync(join(buildDir, 'init.js'), scriptContent);

  // Replace inline script with external script reference
  html = html.replace(
    /<script>\s*[\s\S]*?\s*<\/script>/,
    '<script src="/init.js"></script>'
  );

  writeFileSync(htmlPath, html);
  console.log('CSP fix applied: inline script moved to init.js');
} else {
  console.log('No inline script found to extract');
}
