import { existsSync, readFileSync, writeFileSync } from "node:fs";

const [, , current, output] = process.argv;
const original = existsSync(current) ? readFileSync(current, "utf8") : "";

// Retire only the exact SPA fallback shipped by v3. Keep Hostinger's other directives.
const fallback = String.raw`<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteCond %{REQUEST_FILENAME} !-l
  RewriteRule . /index.html [L]
</IfModule>`;
const config = original.replaceAll("\r\n", "\n").replace(fallback, "").trimEnd();
if (/^\s*RewriteRule\s+.*\s+\/?index\.html\b/im.test(config)) {
  throw new Error("An unknown rewrite to index.html remains. Review the site's .htaccess before publishing.");
}
const missing = "ErrorDocument 404 /404.html";
if (/^\s*ErrorDocument\s+404\s+/im.test(config)) {
  if (!/^\s*ErrorDocument\s+404\s+\/404\.html\s*$/im.test(config)) {
    throw new Error("A custom 404 handler already exists. Review .htaccess before publishing.");
  }
  writeFileSync(output, config + "\n");
} else {
  writeFileSync(output, [config, missing].filter(Boolean).join("\n\n") + "\n");
}
