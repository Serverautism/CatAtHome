// Visual editor, shown in the language of Home Assistant
import { COATS } from './coats.js';
import { ENVIRONMENTS } from './environments.js';
import { HOUSES } from './houses.js';
import { DEFAULTS } from './config.js';
import { TEXT, texts } from './editor-text.js';

export class CatAtHomeEditor extends HTMLElement {
  setConfig(c) { this._c = c; this._render(); }
  set hass(h) { this._h = h; if (this._f) this._f.hass = h; else this._render(); }
  _render() {
    if (!this._h || !this._c) return; const L = (this._L = texts(this._h));
    if (!this._f) {
      this._f = document.createElement('ha-form'); this._f.computeLabel = (s) => this._L[s.name] || s.title || s.name; this._f.computeHelper = (s) => this._L.help[s.name]; this.append(this._f);
      this._f.addEventListener('value-changed', (e) => {
        e.stopPropagation(); const v = { ...this._c, ...e.detail.value }; for (const k of Object.keys(v)) if (k in DEFAULTS && JSON.stringify(v[k]) === JSON.stringify(DEFAULTS[k]) && !(k in this._c)) delete v[k]; if (!v.card || !Object.keys(v.card).length) delete v.card; this._c = v;
        this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: v }, bubbles: true, composed: true }));
      });
    }
    const sel = (name, keys) => ({ name, selector: { select: { mode: 'dropdown', options: keys.map((k) => ({ value: k, label: L.o[k] || k })) } } }), n = (name, min, max) => ({ name, selector: { number: { min, max, mode: 'box' } } }), b = (name) => ({ name, selector: { boolean: {} } });
    this._f.hass = this._h; this._f.data = { ...DEFAULTS, ...this._c }; this._f.schema = [
      { name: 'entity', selector: { entity: { domain: 'weather' } } }, { type: 'grid', name: '', schema: [sel('cat', Object.keys(COATS)), sel('environment', Object.keys(ENVIRONMENTS)), sel('house', [...Object.keys(HOUSES), 'none']), sel('season', ['auto', 'spring', 'summer', 'autumn', 'winter'])] },
      b('roam'), b('toys'), { type: 'grid', name: '', schema: [n('sleep_from', 0, 24), n('sleep_to', 0, 24)] },
      { type: 'expandable', name: '', title: L.link, flatten: true, schema: [{ name: 'house_lights', selector: { entity: { multiple: true, domain: ['light', 'switch', 'group', 'input_boolean'] } } }, { name: 'house_heating', selector: { entity: { multiple: true, domain: ['climate', 'binary_sensor', 'switch', 'input_boolean', 'light'] } } }] },
      { type: 'expandable', name: '', title: L.size, flatten: true, schema: [n('pixel_size', 0, 6), n('ground_height', 0, 400), n('height', 0, 1200), b('shade')] }, { name: 'card', selector: { object: {} } },
    ];
  }
}
