// Builds dist/ from src/index.html and public/. No dependencies. Usage: node build.mjs [outDir] [--launched]
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import config from './site.config.mjs';

const root = import.meta.dirname;
const args = process.argv.slice(2);
const out = join(root, args.find(a => !a.startsWith('--')) ?? 'dist');
const launched = config.launched || args.includes('--launched');
const maori = launched && config.maoriApproved;
const { accountId, formId } = config.mailerlite;
const connected = Boolean(accountId && formId);
const mailto = 'mailto:hello@bayallergy.co.nz?subject=Register%20my%20interest&amp;body=Hi%20Bay%20Allergy%2C%0A%0APlease%20let%20me%20know%20when%20bookings%20open.%0A%0AName%3A%20';

let html = readFileSync(join(root, 'src/index.html'), 'utf8');

// Keep or drop <!--name-->...<!--/name--> blocks (or /*name*/.../*/name*/ inside CSS and scripts).
const block = (name, keep) => {
  html = html.replace(new RegExp(`(?:<!--|/\\*)${name}(?:-->|\\*/)([\\s\\S]*?)(?:<!--|/\\*)/${name}(?:-->|\\*/)`, 'g'), (_, body) => keep ? body : '');
};
block('launched', launched);
block('before', !launched);
block('maori', maori);
block('emailbox', connected);
block('mailto', !connected);
if (!maori) html = html.replace(/ data-mi="[^"]*"/g, '');

// {{signup:id}} is the "Register your interest" button. It opens an email box once MailerLite is connected, and a new email until then.
html = html.replace(/\{\{signup:(\w+)\}\}/g, (_, id) => !connected ? `<a class="btn go" href="${mailto}">Register your interest</a>` : `<div class="signup" id="signup-${id}">
        <button class="btn go" type="button" aria-expanded="false" aria-controls="form-${id}">Register your interest</button>
        <form id="form-${id}" hidden novalidate>
          <label for="email-${id}">Your email address</label>
          <div class="field"><input id="email-${id}" name="email" type="email" autocomplete="email" inputmode="email" maxlength="254" aria-describedby="use-${id}" required><button class="btn go" type="submit">Save</button></div>
          <p class="use" id="use-${id}">We'll only use this to send you updates about Bay Allergy. You can unsubscribe at any time.</p>
        </form>
        <p class="msg" role="status"></p>
      </div>`);

if (connected && !/^\d+ \d+$/.test(`${accountId} ${formId}`)) throw new Error('mailerlite accountId and formId must be numbers');
html = html
  .replaceAll('{{mailto}}', mailto)
  .replaceAll('{{questionnaireUrl}}', config.questionnaireUrl)
  .replaceAll('{{signupUrl}}', connected ? `https://assets.mailerlite.com/jsonp/${accountId}/forms/${formId}/subscribe` : '');

const left = html.match(/\{\{[^}]*\}\}|(?:<!--|\/\*)\/?(?:launched|before|maori|emailbox|mailto)(?:-->|\*\/)/);
if (left) throw new Error(`Unprocessed marker in src/index.html: ${left[0]}`);

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(root, 'public'), out, { recursive: true });
writeFileSync(join(out, 'index.html'), html);
console.log(`Built ${out} (${launched ? 'launched' : 'coming soon'}, sign-up ${connected ? 'by email box' : 'by mailto link'})`);
