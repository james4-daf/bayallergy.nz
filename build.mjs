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

let html = readFileSync(join(root, 'src/index.html'), 'utf8');

// Keep or drop <!--name-->...<!--/name--> blocks (or /*name*/.../*/name*/ inside CSS and scripts).
const block = (name, keep) => {
  html = html.replace(new RegExp(`(?:<!--|/\\*)${name}(?:-->|\\*/)([\\s\\S]*?)(?:<!--|/\\*)/${name}(?:-->|\\*/)`, 'g'), (_, body) => keep ? body : '');
};
block('launched', launched);
block('before', !launched);
block('maori', maori);
if (!maori) html = html.replace(/ data-mi="[^"]*"/g, '');

// {{signup:id}} is the "Register your interest" button that opens into an email box.
html = html.replace(/\{\{signup:(\w+)\}\}/g, (_, id) => `<div class="signup" id="signup-${id}">
        <button class="btn go" type="button" aria-expanded="false" aria-controls="form-${id}">Register your interest</button>
        <form id="form-${id}" hidden novalidate>
          <label for="email-${id}">Your email address</label>
          <div class="field"><input id="email-${id}" name="email" type="email" autocomplete="email" inputmode="email" maxlength="254" aria-describedby="use-${id}" required><button class="btn go" type="submit">Save</button></div>
          <p class="use" id="use-${id}">We'll only use this to send you updates about Bay Allergy. You can unsubscribe at any time.</p>
        </form>
        <p class="msg" role="status"></p>
      </div>`);

if (accountId && formId && !/^\d+ \d+$/.test(`${accountId} ${formId}`)) throw new Error('mailerlite accountId and formId must be numbers');
html = html
  .replaceAll('{{questionnaireUrl}}', config.questionnaireUrl)
  .replaceAll('{{signupUrl}}', accountId && formId ? `https://assets.mailerlite.com/jsonp/${accountId}/forms/${formId}/subscribe` : '');

const left = html.match(/\{\{[^}]*\}\}|(?:<!--|\/\*)\/?(?:launched|before|maori)(?:-->|\*\/)/);
if (left) throw new Error(`Unprocessed marker in src/index.html: ${left[0]}`);

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(root, 'public'), out, { recursive: true });
writeFileSync(join(out, 'index.html'), html);
console.log(`Built ${out} (${launched ? 'launched' : 'coming soon'}, sign-up ${accountId && formId ? 'connected' : 'NOT connected'})`);
