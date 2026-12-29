// Home screen installation: one tap where the browser offers it, exact steps elsewhere.
import { html, Icon, Btn, Card } from '../ui/kit.js';
import { emit, status } from '../core/store.js';
import { toast } from '../ui/state.js';

const KEY = 'ascend-install-hidden', ua = navigator.userAgent;
const ios = /iPhone|iPad|iPod/.test(ua) || /Macintosh/.test(ua) && navigator.maxTouchPoints > 1, phone = ios || /Android/.test(ua);
let offer = null, done = false, hidden = false;
try { hidden = !!localStorage.getItem(KEY); } catch {}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; emit(); });
addEventListener('appinstalled', () => { offer = null; done = true; toast('ASCEND is on your home screen'); });
const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const install = async () => { const o = offer; offer = null; o.prompt(); await o.userChoice; emit(); };
const hide = () => { hidden = true; try { localStorage.setItem(KEY, '1'); } catch {} emit(); };

// where: 'setup', 'today' (phones only, can be hidden) or 'preferences' (always there until installed)
export const InstallCard = ({ where }) => {
  if (status.backend?.kind !== 'local' || installed() || done || where !== 'preferences' && !phone && !offer || where === 'today' && hidden) return null;
  return html`<${Card} cls="install" title="Put ASCEND on your home screen">
    ${offer ? html`<p>Opens full screen, like any other app, and works offline.</p><${Btn} kind="main wide" icon="down" onClick=${install}>Install app</${Btn}>`
      : ios ? html`<ol><li>Tap Share <svg class="ic" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M8 10H5v11h14V10h-3"/></svg> in Safari. If you do not see it, tap the three dots first.</li><li>Choose <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>, then open ASCEND from its icon.</li></ol>`
      : phone ? html`<ol><li>Open this page in Chrome and tap the three dots.</li><li>Choose <b>Install app</b> or <b>Add to Home screen</b>.</li><li>Open ASCEND from its icon.</li></ol>`
      : html`<p>Open this page on your phone and the steps appear here.</p>`}
    ${where === 'setup' && ios && html`<p class="muted">Do this before you start: on iPhone the home screen app keeps its own data, separate from Safari.</p>`}
    ${where !== 'setup' && ios && html`<p class="muted">The home screen app starts empty on iPhone. Save a backup in Preferences first, then restore it there.</p>`}
    ${where === 'today' && html`<${Btn} kind="quiet" onClick=${hide}>Not now</${Btn}>`}</${Card}>`;
};
