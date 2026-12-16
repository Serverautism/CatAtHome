import { CatAtHomeCard } from './card.js';
import { CatAtHomeEditor } from './editor.js';
if (!customElements.get('cat-at-home-card')) {
  customElements.define('cat-at-home-card', CatAtHomeCard); customElements.define('cat-at-home-card-editor', CatAtHomeEditor);
  (window.customCards ||= []).push({ type: 'cat-at-home-card', name: 'Cat at Home', preview: true, description: 'A living pixel cat as the background of any card: weather, sun, petting, feeding and roaming.', documentationURL: 'https://github.com/Serverautism/CatAtHome' });
  console.info(`%c CAT AT HOME %c ${__VERSION__} `, 'background:#f29a45;color:#2a1a12;font-weight:700', 'background:#2a1a12;color:#f29a45');
}
