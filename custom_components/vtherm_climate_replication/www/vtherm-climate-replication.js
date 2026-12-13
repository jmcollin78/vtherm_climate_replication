const gt = ["top_tab", "tab_page", "global_page", "global_widget", "general_config", "thermostat_config", "thermostat_widget"], ie = [1, 2, 3, "full"], se = [1, 2, 3];
class re extends Error {
  /** The problems of the definition. */
  issues;
  /**
   * @param issues - The problems of the definition.
   */
  constructor(t) {
    super(`The plugin definition is not valid:
${t.map((e) => `  ${e.path}: ${e.message}`).join(`
`)}`), this.name = "UiPluginValidationError", this.issues = t;
  }
}
const ne = ["top_tab", "tab_page", "global_page", "general_config", "thermostat_config"], oe = ["tab_page", "global_page", "global_widget", "general_config", "thermostat_config", "thermostat_widget"], J = ["first", "last", "before", "after", "replace", "remove"], ae = ["order", "priority", "position", "weight"];
function b(s) {
  return typeof s == "object" && s !== null && !Array.isArray(s);
}
function w(s) {
  return typeof s == "string" && s.trim() !== "";
}
function _(s) {
  return typeof s == "string" ? JSON.stringify(s) : String(s);
}
function ce(s, t, e) {
  if (!b(s))
    return e.push({ path: t, message: "The placement must be an object with one form: first, last, before, after, replace or remove" }), !1;
  const i = Object.keys(s), r = i.filter((a) => !J.includes(a));
  for (const a of r)
    e.push({ path: `${t}.${a}`, message: `Unknown placement form '${a}', expected one of ${J.join(", ")}. A numeric order is not supported` });
  const n = i.filter((a) => J.includes(a));
  if (n.length !== 1)
    return e.push({ path: t, message: `A placement has exactly one form, found ${n.length === 0 ? "none" : n.join(" and ")}` }), !1;
  const o = n[0], l = s[o];
  return (o === "first" || o === "last") && l !== !0 ? (e.push({ path: `${t}.${o}`, message: `The value of '${o}' must be true, got ${_(l)}` }), !1) : o !== "first" && o !== "last" && !w(l) ? (e.push({ path: `${t}.${o}`, message: `The value of '${o}' must be the identifier of a contribution, got ${_(l)}` }), !1) : r.length === 0;
}
function _t(s, t, e, i) {
  t in s && !w(s[t]) && i.push({ path: `${e}.${t}`, message: `'${t}' must be a non-empty string, got ${_(s[t])}` });
}
function Q(s, t, e, i, r) {
  w(s[t]) || i.push({ path: `${e}.${t}`, message: `'${t}' is required: ${r}` });
}
const q = ["general_config", "thermostat_config"];
function de(s, t, e, i) {
  q.includes(s) ? t !== "component" && t !== "dashboard" && i.push({ path: e, message: `'save_actions' must be "component" or "dashboard", got ${_(t)}` }) : i.push({ path: e, message: `'save_actions' is only accepted by the contributions of ${q.join(" and ")}` });
}
function $t(s, t, e, i, r) {
  q.includes(s) ? r !== void 0 && i.push({ path: `${e}.${t}`, message: r }) : i.push({ path: `${e}.${t}`, message: `'${t}' is only accepted by the contributions of ${q.join(" and ")}` });
}
const yt = ["global_widget", "thermostat_widget"], vt = ["columns", "rows"];
function le(s, t, e, i) {
  if (!yt.includes(s)) {
    i.push({ path: e, message: `'size' is only accepted by the contributions of ${yt.join(" and ")}` });
    return;
  }
  if (!b(t)) {
    i.push({ path: e, message: `'size' must be an object with 'columns' and 'rows', got ${_(t)}` });
    return;
  }
  for (const r of Object.keys(t).filter((n) => !vt.includes(n)))
    i.push({ path: `${e}.${r}`, message: `Unknown key '${r}' of 'size', expected ${vt.join(" or ")}` });
  "columns" in t && !ie.includes(t.columns) && i.push({ path: `${e}.columns`, message: `'columns' must be 1, 2, 3 or "full", got ${_(t.columns)}` }), "rows" in t && !se.includes(t.rows) && i.push({ path: `${e}.rows`, message: `'rows' must be 1, 2 or 3, got ${_(t.rows)}` });
}
function he(s, t, e, i, r) {
  if (!b(e)) {
    r.push({ path: i, message: "A contribution must be an object" });
    return;
  }
  const n = `${s}.`, o = e.id;
  w(o) ? (!o.startsWith(n) || o.length === n.length) && r.push({ path: `${i}.id`, message: `The identifier ${_(o)} must start with the identifier of the plugin and a dot, followed by a name (${n}<name>)` }) : r.push({ path: `${i}.id`, message: "'id' is required and must be a non-empty string" });
  for (const a of ae)
    a in e && r.push({ path: `${i}.${a}`, message: "A numeric order is not supported, declare the position with 'placement'" });
  let l = !1;
  return "placement" in e && (ce(e.placement, `${i}.placement`, r), l = b(e.placement) && "remove" in e.placement), "on_missing" in e && e.on_missing !== "last" && e.on_missing !== "skip" && r.push({ path: `${i}.on_missing`, message: `'on_missing' must be "last" or "skip", got ${_(e.on_missing)}` }), "visible" in e && typeof e.visible != "function" && r.push({ path: `${i}.visible`, message: "'visible' must be a function" }), l || (ne.includes(t) && Q(e, "title", i, r, "the key of the title in the translation catalog of the plugin"), oe.includes(t) && Q(e, "component", i, r, "the tag name of the custom element"), t === "tab_page" && Q(e, "tab", i, r, "the identifier of the top tab where the entry is shown"), t === "top_tab" && "zone" in e && e.zone !== "start" && e.zone !== "end" && r.push({ path: `${i}.zone`, message: `'zone' must be "start" or "end", got ${_(e.zone)}` }), "save_actions" in e && de(t, e.save_actions, `${i}.save_actions`, r), "status" in e && $t(t, "status", i, r, typeof e.status == "function" ? void 0 : "'status' must be a function"), "feature" in e && $t(t, "feature", i, r, w(e.feature) ? void 0 : "'feature' must be a non-empty string: the key of the value that turns the feature on"), "size" in e && le(t, e.size, `${i}.size`, r), _t(e, "icon", i, r), _t(e, "group", i, r)), w(o) ? o : void 0;
}
function ue(s) {
  const t = [];
  if (!b(s))
    return [{ path: "definition", message: "The definition must be an object with an 'id' and 'contributions'" }];
  const e = s.id;
  w(e) || t.push({ path: "id", message: "'id' is required and must be a non-empty string" });
  const i = s.translations;
  (!b(i) || !b(i.english)) && t.push({ path: "translations", message: "'translations' is required and must be made with defineTranslations: a plugin needs at least an English catalog" });
  const r = s.contributions;
  if (!b(r))
    return t.push({ path: "contributions", message: "'contributions' is required and must be an object with the contributions by hook" }), t;
  for (const [n, o] of Object.entries(r)) {
    if (!gt.includes(n)) {
      t.push({ path: `contributions.${n}`, message: `Unknown hook '${n}', expected one of ${gt.join(", ")}` });
      continue;
    }
    if (!Array.isArray(o)) {
      t.push({ path: `contributions.${n}`, message: "The contributions of a hook must be a list" });
      continue;
    }
    const l = /* @__PURE__ */ new Map();
    o.forEach((a, d) => {
      const c = `contributions.${n}[${d}]`, h = he(w(e) ? e : "", n, a, c, t);
      if (h !== void 0) {
        const m = l.get(h);
        m !== void 0 ? t.push({ path: `${c}.id`, message: `The identifier ${_(h)} is already used by contributions.${n}[${m}]` }) : l.set(h, d);
      }
    });
  }
  return t;
}
function pe(s) {
  const t = ue(s);
  if (t.length > 0)
    throw new re(t);
}
class fe extends Error {
  constructor() {
    super("The Versatile Thermostat dashboard was not found in this page: window.VThermUiPluginRegistry is missing. A plugin module must be loaded by the dashboard."), this.name = "DashboardNotFoundError";
  }
}
const me = "VThermUiPluginRegistry";
function ge() {
  const s = globalThis[me];
  if (s === void 0)
    throw new fe();
  return s;
}
function _e(s) {
  pe(s), ge().register(s);
}
function it(s) {
  return s.trim().toLowerCase().replace(/_/g, "-");
}
function bt(s) {
  const t = it(s), e = t.split("-")[0] ?? t;
  return [...new Set([t, e, "en"].filter((i) => i !== ""))];
}
function $e(s) {
  return typeof s == "function";
}
function ye(s) {
  const t = Object.keys(s), e = s.default, i = Object.prototype.toString.call(s) === "[object Module]" && "default" in s, r = t.length === 1 && t[0] === "default" && typeof e == "object" && e !== null && typeof e.other != "string";
  return i || r ? e : s;
}
function ve(s, t, e) {
  const i = new Intl.PluralRules(t).select(e);
  return s[i] ?? s.other;
}
function be(s, t = {}) {
  const e = /* @__PURE__ */ new Map([["en", s]]), i = /* @__PURE__ */ new Map();
  for (const [d, c] of Object.entries(t))
    $e(c) ? i.set(it(d), c) : e.set(it(d), c);
  const r = [], n = /* @__PURE__ */ new Set();
  let o = "en";
  const l = (d) => {
    const c = `${d.code}|${d.language}|${d.key}|${d.detail ?? ""}`;
    n.has(c) || (n.add(c), r.push(d));
  }, a = (d, c, h = {}) => {
    const m = bt(d);
    for (const g of m) {
      const $ = e.get(g)?.[c];
      if ($ === void 0)
        continue;
      g === "en" && m.some((y) => y !== "en" && e.has(y)) && l({ code: "fallback", language: d, key: c });
      let Z;
      if (typeof $ == "string")
        Z = $;
      else {
        const y = h.count;
        typeof y != "number" && l({ code: "missing_param", language: d, key: c, detail: "count" }), Z = ve($, g, typeof y == "number" ? y : Number.NaN);
      }
      return Z.replace(/\{(\w+)\}/g, (y, ft) => {
        const mt = h[ft];
        return mt === void 0 ? (l({ code: "missing_param", language: d, key: c, detail: ft }), y) : String(mt);
      });
    }
    return l({ code: "missing_key", language: d, key: c }), c;
  };
  return {
    english: s,
    catalogs: t,
    t: (d, c) => a(o, d, c),
    get language() {
      return o;
    },
    async setLanguage(d) {
      o = d, await Promise.all(bt(d).filter((c) => i.has(c) && !e.has(c)).map(async (c) => {
        try {
          const h = await i.get(c)();
          e.set(c, ye(h));
        } catch (h) {
          i.delete(c), l({ code: "load_failed", language: c, key: "", detail: h instanceof Error ? h.message : String(h) });
        }
      }));
    },
    resolve: a,
    get warnings() {
      return r;
    }
  };
}
const we = {
  features: "core:features"
}, Ae = "versatile_thermostat", wt = Object.freeze({ deviceId: void 0, entities: Object.freeze([]), climate: void 0, byKey: Object.freeze({}) });
function Ee(s, t) {
  const e = s.devices, i = s.entities;
  if (e === void 0 || i === void 0 || typeof t != "string" || t === "")
    return wt;
  const r = Object.values(e).find((a) => (a.identifiers ?? []).some((d) => d[0] === Ae && d[1] === t));
  if (r === void 0)
    return wt;
  const n = [], o = {};
  let l;
  for (const a of Object.values(i)) {
    if (a.device_id !== r.id)
      continue;
    const d = a.entity_id.slice(0, Math.max(0, a.entity_id.indexOf("."))), c = typeof a.translation_key == "string" && a.translation_key !== "" ? a.translation_key : void 0;
    n.push({ entityId: a.entity_id, domain: d, translationKey: c, platform: a.platform }), c !== void 0 && !(c in o) && (o[c] = a.entity_id), d === "climate" && l === void 0 && (l = a.entity_id);
  }
  return { deviceId: r.id, entities: n, climate: l, byKey: o };
}
const xe = ["sensor", "binary_sensor"];
function At(s) {
  const t = s.domains ?? [], e = s.device_classes ?? [];
  if (e.length === 0)
    return t.length === 0 ? void 0 : [{ domain: [...t] }];
  const i = s.device_class_domains ?? xe, r = t.length === 0 ? [...i] : t.filter((o) => i.includes(o)), n = t.filter((o) => !i.includes(o));
  return [
    ...r.length === 0 ? [] : [{ domain: r, device_class: [...e] }],
    ...n.length === 0 ? [] : [{ domain: n }]
  ];
}
function N(s, t) {
  return t === void 0 ? {} : { [s]: t };
}
function Se(s) {
  switch (s.type) {
    case "boolean":
      return { boolean: {} };
    case "number":
    case "integer":
      return {
        number: {
          ...N("min", s.min),
          ...N("max", s.max),
          step: s.step ?? "any",
          mode: "box",
          ...N("unit_of_measurement", s.unit)
        }
      };
    case "text":
      return { text: s.multiline === !0 ? { multiline: !0 } : {} };
    case "text_list":
      return { text: { multiple: !0 } };
    case "entity":
      return { entity: { ...N("filter", At(s)) } };
    case "entity_list":
      return { entity: { multiple: !0, reorder: s.reorder ?? !0, ...N("filter", At(s)) } };
    case "select":
      return { select: { options: s.options.map((t) => ({ value: t.value, label: t.label })), mode: s.mode ?? "dropdown" } };
    case "duration":
      return { duration: {} };
    case "time":
      return { time: {} };
    case "template":
      return { template: {} };
  }
}
const z = globalThis, at = z.ShadowRoot && (z.ShadyCSS === void 0 || z.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, ct = /* @__PURE__ */ Symbol(), Et = /* @__PURE__ */ new WeakMap();
let qt = class {
  constructor(t, e, i) {
    if (this._$cssResult$ = !0, i !== ct) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = e;
  }
  get styleSheet() {
    let t = this.o;
    const e = this.t;
    if (at && t === void 0) {
      const i = e !== void 0 && e.length === 1;
      i && (t = Et.get(e)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), i && Et.set(e, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const Te = (s) => new qt(typeof s == "string" ? s : s + "", void 0, ct), Bt = (s, ...t) => {
  const e = s.length === 1 ? s[0] : t.reduce((i, r, n) => i + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(r) + s[n + 1], s[0]);
  return new qt(e, s, ct);
}, Oe = (s, t) => {
  if (at) s.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
  else for (const e of t) {
    const i = document.createElement("style"), r = z.litNonce;
    r !== void 0 && i.setAttribute("nonce", r), i.textContent = e.cssText, s.appendChild(i);
  }
}, xt = at ? (s) => s : (s) => s instanceof CSSStyleSheet ? ((t) => {
  let e = "";
  for (const i of t.cssRules) e += i.cssText;
  return Te(e);
})(s) : s;
const { is: Ce, defineProperty: Pe, getOwnPropertyDescriptor: Ne, getOwnPropertyNames: Ue, getOwnPropertySymbols: Re, getPrototypeOf: Me } = Object, K = globalThis, St = K.trustedTypes, ke = St ? St.emptyScript : "", Ie = K.reactiveElementPolyfillSupport, R = (s, t) => s, st = { toAttribute(s, t) {
  switch (t) {
    case Boolean:
      s = s ? ke : null;
      break;
    case Object:
    case Array:
      s = s == null ? s : JSON.stringify(s);
  }
  return s;
}, fromAttribute(s, t) {
  let e = s;
  switch (t) {
    case Boolean:
      e = s !== null;
      break;
    case Number:
      e = s === null ? null : Number(s);
      break;
    case Object:
    case Array:
      try {
        e = JSON.parse(s);
      } catch {
        e = null;
      }
  }
  return e;
} }, Gt = (s, t) => !Ce(s, t), Tt = { attribute: !0, type: String, converter: st, reflect: !1, useDefault: !1, hasChanged: Gt };
Symbol.metadata ??= /* @__PURE__ */ Symbol("metadata"), K.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
let T = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ??= []).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, e = Tt) {
    if (e.state && (e.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((e = Object.create(e)).wrapped = !0), this.elementProperties.set(t, e), !e.noAccessor) {
      const i = /* @__PURE__ */ Symbol(), r = this.getPropertyDescriptor(t, i, e);
      r !== void 0 && Pe(this.prototype, t, r);
    }
  }
  static getPropertyDescriptor(t, e, i) {
    const { get: r, set: n } = Ne(this.prototype, t) ?? { get() {
      return this[e];
    }, set(o) {
      this[e] = o;
    } };
    return { get: r, set(o) {
      const l = r?.call(this);
      n?.call(this, o), this.requestUpdate(t, l, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(t) {
    return this.elementProperties.get(t) ?? Tt;
  }
  static _$Ei() {
    if (this.hasOwnProperty(R("elementProperties"))) return;
    const t = Me(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(R("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(R("properties"))) {
      const e = this.properties, i = [...Ue(e), ...Re(e)];
      for (const r of i) this.createProperty(r, e[r]);
    }
    const t = this[Symbol.metadata];
    if (t !== null) {
      const e = litPropertyMetadata.get(t);
      if (e !== void 0) for (const [i, r] of e) this.elementProperties.set(i, r);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [e, i] of this.elementProperties) {
      const r = this._$Eu(e, i);
      r !== void 0 && this._$Eh.set(r, e);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(t) {
    const e = [];
    if (Array.isArray(t)) {
      const i = new Set(t.flat(1 / 0).reverse());
      for (const r of i) e.unshift(xt(r));
    } else t !== void 0 && e.push(xt(t));
    return e;
  }
  static _$Eu(t, e) {
    const i = e.attribute;
    return i === !1 ? void 0 : typeof i == "string" ? i : typeof t == "string" ? t.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((t) => this.enableUpdating = t), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((t) => t(this));
  }
  addController(t) {
    (this._$EO ??= /* @__PURE__ */ new Set()).add(t), this.renderRoot !== void 0 && this.isConnected && t.hostConnected?.();
  }
  removeController(t) {
    this._$EO?.delete(t);
  }
  _$E_() {
    const t = /* @__PURE__ */ new Map(), e = this.constructor.elementProperties;
    for (const i of e.keys()) this.hasOwnProperty(i) && (t.set(i, this[i]), delete this[i]);
    t.size > 0 && (this._$Ep = t);
  }
  createRenderRoot() {
    const t = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return Oe(t, this.constructor.elementStyles), t;
  }
  connectedCallback() {
    this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((t) => t.hostConnected?.());
  }
  enableUpdating(t) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((t) => t.hostDisconnected?.());
  }
  attributeChangedCallback(t, e, i) {
    this._$AK(t, i);
  }
  _$ET(t, e) {
    const i = this.constructor.elementProperties.get(t), r = this.constructor._$Eu(t, i);
    if (r !== void 0 && i.reflect === !0) {
      const n = (i.converter?.toAttribute !== void 0 ? i.converter : st).toAttribute(e, i.type);
      this._$Em = t, n == null ? this.removeAttribute(r) : this.setAttribute(r, n), this._$Em = null;
    }
  }
  _$AK(t, e) {
    const i = this.constructor, r = i._$Eh.get(t);
    if (r !== void 0 && this._$Em !== r) {
      const n = i.getPropertyOptions(r), o = typeof n.converter == "function" ? { fromAttribute: n.converter } : n.converter?.fromAttribute !== void 0 ? n.converter : st;
      this._$Em = r;
      const l = o.fromAttribute(e, n.type);
      this[r] = l ?? this._$Ej?.get(r) ?? l, this._$Em = null;
    }
  }
  requestUpdate(t, e, i, r = !1, n) {
    if (t !== void 0) {
      const o = this.constructor;
      if (r === !1 && (n = this[t]), i ??= o.getPropertyOptions(t), !((i.hasChanged ?? Gt)(n, e) || i.useDefault && i.reflect && n === this._$Ej?.get(t) && !this.hasAttribute(o._$Eu(t, i)))) return;
      this.C(t, e, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(t, e, { useDefault: i, reflect: r, wrapped: n }, o) {
    i && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(t) && (this._$Ej.set(t, o ?? e ?? this[t]), n !== !0 || o !== void 0) || (this._$AL.has(t) || (this.hasUpdated || i || (e = void 0), this._$AL.set(t, e)), r === !0 && this._$Em !== t && (this._$Eq ??= /* @__PURE__ */ new Set()).add(t));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (e) {
      Promise.reject(e);
    }
    const t = this.scheduleUpdate();
    return t != null && await t, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
        for (const [r, n] of this._$Ep) this[r] = n;
        this._$Ep = void 0;
      }
      const i = this.constructor.elementProperties;
      if (i.size > 0) for (const [r, n] of i) {
        const { wrapped: o } = n, l = this[r];
        o !== !0 || this._$AL.has(r) || l === void 0 || this.C(r, void 0, n, l);
      }
    }
    let t = !1;
    const e = this._$AL;
    try {
      t = this.shouldUpdate(e), t ? (this.willUpdate(e), this._$EO?.forEach((i) => i.hostUpdate?.()), this.update(e)) : this._$EM();
    } catch (i) {
      throw t = !1, this._$EM(), i;
    }
    t && this._$AE(e);
  }
  willUpdate(t) {
  }
  _$AE(t) {
    this._$EO?.forEach((e) => e.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(t)), this.updated(t);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(t) {
    return !0;
  }
  update(t) {
    this._$Eq &&= this._$Eq.forEach((e) => this._$ET(e, this[e])), this._$EM();
  }
  updated(t) {
  }
  firstUpdated(t) {
  }
};
T.elementStyles = [], T.shadowRootOptions = { mode: "open" }, T[R("elementProperties")] = /* @__PURE__ */ new Map(), T[R("finalized")] = /* @__PURE__ */ new Map(), Ie?.({ ReactiveElement: T }), (K.reactiveElementVersions ??= []).push("2.1.2");
const dt = globalThis, Ot = (s) => s, B = dt.trustedTypes, Ct = B ? B.createPolicy("lit-html", { createHTML: (s) => s }) : void 0, Ft = "$lit$", v = `lit$${Math.random().toFixed(9).slice(2)}$`, Vt = "?" + v, Le = `<${Vt}>`, S = document, k = () => S.createComment(""), I = (s) => s === null || typeof s != "object" && typeof s != "function", lt = Array.isArray, je = (s) => lt(s) || typeof s?.[Symbol.iterator] == "function", X = `[ 	
\f\r]`, U = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Pt = /-->/g, Nt = />/g, E = RegExp(`>|${X}(?:([^\\s"'>=/]+)(${X}*=${X}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Ut = /'/g, Rt = /"/g, Wt = /^(?:script|style|textarea|title)$/i, He = (s) => (t, ...e) => ({ _$litType$: s, strings: t, values: e }), f = He(1), O = /* @__PURE__ */ Symbol.for("lit-noChange"), p = /* @__PURE__ */ Symbol.for("lit-nothing"), Mt = /* @__PURE__ */ new WeakMap(), x = S.createTreeWalker(S, 129);
function Kt(s, t) {
  if (!lt(s) || !s.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Ct !== void 0 ? Ct.createHTML(t) : t;
}
const De = (s, t) => {
  const e = s.length - 1, i = [];
  let r, n = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = U;
  for (let l = 0; l < e; l++) {
    const a = s[l];
    let d, c, h = -1, m = 0;
    for (; m < a.length && (o.lastIndex = m, c = o.exec(a), c !== null); ) m = o.lastIndex, o === U ? c[1] === "!--" ? o = Pt : c[1] !== void 0 ? o = Nt : c[2] !== void 0 ? (Wt.test(c[2]) && (r = RegExp("</" + c[2], "g")), o = E) : c[3] !== void 0 && (o = E) : o === E ? c[0] === ">" ? (o = r ?? U, h = -1) : c[1] === void 0 ? h = -2 : (h = o.lastIndex - c[2].length, d = c[1], o = c[3] === void 0 ? E : c[3] === '"' ? Rt : Ut) : o === Rt || o === Ut ? o = E : o === Pt || o === Nt ? o = U : (o = E, r = void 0);
    const g = o === E && s[l + 1].startsWith("/>") ? " " : "";
    n += o === U ? a + Le : h >= 0 ? (i.push(d), a.slice(0, h) + Ft + a.slice(h) + v + g) : a + v + (h === -2 ? l : g);
  }
  return [Kt(s, n + (s[e] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), i];
};
class L {
  constructor({ strings: t, _$litType$: e }, i) {
    let r;
    this.parts = [];
    let n = 0, o = 0;
    const l = t.length - 1, a = this.parts, [d, c] = De(t, e);
    if (this.el = L.createElement(d, i), x.currentNode = this.el.content, e === 2 || e === 3) {
      const h = this.el.content.firstChild;
      h.replaceWith(...h.childNodes);
    }
    for (; (r = x.nextNode()) !== null && a.length < l; ) {
      if (r.nodeType === 1) {
        if (r.hasAttributes()) for (const h of r.getAttributeNames()) if (h.endsWith(Ft)) {
          const m = c[o++], g = r.getAttribute(h).split(v), $ = /([.?@])?(.*)/.exec(m);
          a.push({ type: 1, index: n, name: $[2], strings: g, ctor: $[1] === "." ? qe : $[1] === "?" ? Be : $[1] === "@" ? Ge : Y }), r.removeAttribute(h);
        } else h.startsWith(v) && (a.push({ type: 6, index: n }), r.removeAttribute(h));
        if (Wt.test(r.tagName)) {
          const h = r.textContent.split(v), m = h.length - 1;
          if (m > 0) {
            r.textContent = B ? B.emptyScript : "";
            for (let g = 0; g < m; g++) r.append(h[g], k()), x.nextNode(), a.push({ type: 2, index: ++n });
            r.append(h[m], k());
          }
        }
      } else if (r.nodeType === 8) if (r.data === Vt) a.push({ type: 2, index: n });
      else {
        let h = -1;
        for (; (h = r.data.indexOf(v, h + 1)) !== -1; ) a.push({ type: 7, index: n }), h += v.length - 1;
      }
      n++;
    }
  }
  static createElement(t, e) {
    const i = S.createElement("template");
    return i.innerHTML = t, i;
  }
}
function C(s, t, e = s, i) {
  if (t === O) return t;
  let r = i !== void 0 ? e._$Co?.[i] : e._$Cl;
  const n = I(t) ? void 0 : t._$litDirective$;
  return r?.constructor !== n && (r?._$AO?.(!1), n === void 0 ? r = void 0 : (r = new n(s), r._$AT(s, e, i)), i !== void 0 ? (e._$Co ??= [])[i] = r : e._$Cl = r), r !== void 0 && (t = C(s, r._$AS(s, t.values), r, i)), t;
}
class ze {
  constructor(t, e) {
    this._$AV = [], this._$AN = void 0, this._$AD = t, this._$AM = e;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t) {
    const { el: { content: e }, parts: i } = this._$AD, r = (t?.creationScope ?? S).importNode(e, !0);
    x.currentNode = r;
    let n = x.nextNode(), o = 0, l = 0, a = i[0];
    for (; a !== void 0; ) {
      if (o === a.index) {
        let d;
        a.type === 2 ? d = new j(n, n.nextSibling, this, t) : a.type === 1 ? d = new a.ctor(n, a.name, a.strings, this, t) : a.type === 6 && (d = new Fe(n, this, t)), this._$AV.push(d), a = i[++l];
      }
      o !== a?.index && (n = x.nextNode(), o++);
    }
    return x.currentNode = S, r;
  }
  p(t) {
    let e = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(t, i, e), e += i.strings.length - 2) : i._$AI(t[e])), e++;
  }
}
class j {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t, e, i, r) {
    this.type = 2, this._$AH = p, this._$AN = void 0, this._$AA = t, this._$AB = e, this._$AM = i, this.options = r, this._$Cv = r?.isConnected ?? !0;
  }
  get parentNode() {
    let t = this._$AA.parentNode;
    const e = this._$AM;
    return e !== void 0 && t?.nodeType === 11 && (t = e.parentNode), t;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t, e = this) {
    t = C(this, t, e), I(t) ? t === p || t == null || t === "" ? (this._$AH !== p && this._$AR(), this._$AH = p) : t !== this._$AH && t !== O && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : je(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== p && I(this._$AH) ? this._$AA.nextSibling.data = t : this.T(S.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    const { values: e, _$litType$: i } = t, r = typeof i == "number" ? this._$AC(t) : (i.el === void 0 && (i.el = L.createElement(Kt(i.h, i.h[0]), this.options)), i);
    if (this._$AH?._$AD === r) this._$AH.p(e);
    else {
      const n = new ze(r, this), o = n.u(this.options);
      n.p(e), this.T(o), this._$AH = n;
    }
  }
  _$AC(t) {
    let e = Mt.get(t.strings);
    return e === void 0 && Mt.set(t.strings, e = new L(t)), e;
  }
  k(t) {
    lt(this._$AH) || (this._$AH = [], this._$AR());
    const e = this._$AH;
    let i, r = 0;
    for (const n of t) r === e.length ? e.push(i = new j(this.O(k()), this.O(k()), this, this.options)) : i = e[r], i._$AI(n), r++;
    r < e.length && (this._$AR(i && i._$AB.nextSibling, r), e.length = r);
  }
  _$AR(t = this._$AA.nextSibling, e) {
    for (this._$AP?.(!1, !0, e); t !== this._$AB; ) {
      const i = Ot(t).nextSibling;
      Ot(t).remove(), t = i;
    }
  }
  setConnected(t) {
    this._$AM === void 0 && (this._$Cv = t, this._$AP?.(t));
  }
}
class Y {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, e, i, r, n) {
    this.type = 1, this._$AH = p, this._$AN = void 0, this.element = t, this.name = e, this._$AM = r, this.options = n, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = p;
  }
  _$AI(t, e = this, i, r) {
    const n = this.strings;
    let o = !1;
    if (n === void 0) t = C(this, t, e, 0), o = !I(t) || t !== this._$AH && t !== O, o && (this._$AH = t);
    else {
      const l = t;
      let a, d;
      for (t = n[0], a = 0; a < n.length - 1; a++) d = C(this, l[i + a], e, a), d === O && (d = this._$AH[a]), o ||= !I(d) || d !== this._$AH[a], d === p ? t = p : t !== p && (t += (d ?? "") + n[a + 1]), this._$AH[a] = d;
    }
    o && !r && this.j(t);
  }
  j(t) {
    t === p ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
}
class qe extends Y {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === p ? void 0 : t;
  }
}
class Be extends Y {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== p);
  }
}
class Ge extends Y {
  constructor(t, e, i, r, n) {
    super(t, e, i, r, n), this.type = 5;
  }
  _$AI(t, e = this) {
    if ((t = C(this, t, e, 0) ?? p) === O) return;
    const i = this._$AH, r = t === p && i !== p || t.capture !== i.capture || t.once !== i.once || t.passive !== i.passive, n = t !== p && (i === p || r);
    r && this.element.removeEventListener(this.name, this, i), n && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class Fe {
  constructor(t, e, i) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = e, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    C(this, t);
  }
}
const Ve = dt.litHtmlPolyfillSupport;
Ve?.(L, j), (dt.litHtmlVersions ??= []).push("3.3.3");
const We = (s, t, e) => {
  const i = e?.renderBefore ?? t;
  let r = i._$litPart$;
  if (r === void 0) {
    const n = e?.renderBefore ?? null;
    i._$litPart$ = r = new j(t.insertBefore(k(), n), n, void 0, e ?? {});
  }
  return r._$AI(s), r;
};
const ht = globalThis;
class M extends T {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    const t = super.createRenderRoot();
    return this.renderOptions.renderBefore ??= t.firstChild, t;
  }
  update(t) {
    const e = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = We(e, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(!0);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(!1);
  }
  render() {
    return O;
  }
}
M._$litElement$ = !0, M.finalized = !0, ht.litElementHydrateSupport?.({ LitElement: M });
const Ke = ht.litElementPolyfillSupport;
Ke?.({ LitElement: M });
(ht.litElementVersions ??= []).push("4.2.2");
const Yt = {
  // -- The dash shown in place of a value that is not available ---
  "common.missing": "—",
  // -- The widget of the target thermostat tab ---
  "widget.title": "Replications",
  "widget.source": "Source thermostat",
  "widget.target": "Target thermostat",
  "widget.physicalMode": "Source mode",
  "widget.physicalPreset": "Source preset",
  "widget.targetMode": "Target mode",
  "widget.targetPreset": "Target preset",
  "widget.setpoint": "Setpoint",
  "widget.temperature": "Current temperature",
  "widget.enabled": "Replication",
  "widget.on": "Enabled",
  "widget.off": "Disabled",
  // -- Explanations drawn in the same frame as the content they replace ---
  "widget.unavailable": "The thermostat entities are not available yet.",
  // -- The configuration card of the target thermostat tab ---
  "contribution.card.title": "Climate replication",
  "card.loading": "Reading the replication…",
  "card.empty": "No replication writes to this thermostat.",
  "card.replication": "Replication {name}",
  "card.enabled": "Replication",
  "card.physical": "Source thermostat",
  "card.physicalFrozen": "The source thermostat cannot be changed once the replication exists.",
  "card.target": "Target thermostat",
  "card.targetSaved": "The target thermostat was changed.",
  "card.enabledDone": "The replication is enabled.",
  "card.disabledDone": "The replication is disabled.",
  "card.confirm": "Change the target thermostat to {target}? The replication stops writing to the current target.",
  "card.confirmAction": "Change the target",
  "card.cancel": "Cancel",
  "card.retry": "Retry",
  "card.readOnly": "Only an administrator can change a replication.",
  // -- The refusals of the integration, by the code it answers ---
  "error.same_climate": "The target must differ from the source thermostat.",
  "error.target_in_use": "Another replication already writes to this thermostat.",
  "error.no_entry": "This replication no longer exists.",
  "error.unknown_entity": "This entity does not exist.",
  "error.unknown": "The change was refused.",
  // -- The modes a climate publishes ---
  "mode.off": "Off",
  "mode.heat": "Heat",
  "mode.cool": "Cool",
  "mode.heat_cool": "Heat and cool",
  "mode.auto": "Auto",
  "mode.dry": "Dry",
  "mode.fan_only": "Fan only",
  // -- The presets of a Versatile Thermostat, and their modifiers ---
  "preset.none": "None",
  "preset.frost": "Frost protect",
  "preset.eco": "Eco",
  "preset.comfort": "Comfort",
  "preset.boost": "Boost",
  "preset.safety": "Safety",
  "preset.power": "Power",
  "preset.activity": "Activity",
  "preset.ac": " (AC)",
  "preset.away": " (away)"
}, Ye = {
  "common.missing": "—",
  "widget.title": "Réplications",
  "widget.source": "Thermostat physique",
  "widget.target": "Thermostat cible",
  "widget.physicalMode": "Mode physique",
  "widget.physicalPreset": "Préréglage physique",
  "widget.targetMode": "Mode cible",
  "widget.targetPreset": "Préréglage cible",
  "widget.setpoint": "Consigne",
  "widget.temperature": "Température courante",
  "widget.enabled": "Réplication",
  "widget.on": "Activée",
  "widget.off": "Désactivée",
  "widget.unavailable": "Les entités du thermostat ne sont pas encore disponibles.",
  // -- The configuration card of the target thermostat tab ---
  "contribution.card.title": "Réplication de climat",
  "card.loading": "Lecture de la réplication…",
  "card.empty": "Aucune réplication n'écrit vers ce thermostat.",
  "card.replication": "Réplication {name}",
  "card.enabled": "Réplication",
  "card.physical": "Thermostat source",
  "card.physicalFrozen": "Le thermostat source ne peut plus être changé une fois la réplication créée.",
  "card.target": "Thermostat cible",
  "card.targetSaved": "Le thermostat cible a été changé.",
  "card.enabledDone": "La réplication est activée.",
  "card.disabledDone": "La réplication est désactivée.",
  "card.confirm": "Changer le thermostat cible pour {target} ? La réplication cessera d'écrire vers la cible actuelle.",
  "card.confirmAction": "Changer la cible",
  "card.cancel": "Annuler",
  "card.retry": "Réessayer",
  "card.readOnly": "Seul un administrateur peut modifier une réplication.",
  // -- The refusals of the integration, by the code it answers ---
  "error.same_climate": "La cible doit être différente du thermostat source.",
  "error.target_in_use": "Une autre réplication écrit déjà vers ce thermostat.",
  "error.no_entry": "Cette réplication n'existe plus.",
  "error.unknown_entity": "Cette entité n'existe pas.",
  "error.unknown": "Le changement a été refusé.",
  "mode.off": "Arrêté",
  "mode.heat": "Chauffage",
  "mode.cool": "Climatisation",
  "mode.heat_cool": "Chauffage et climatisation",
  "mode.auto": "Auto",
  "mode.dry": "Déshumidification",
  "mode.fan_only": "Ventilation seule",
  "preset.none": "Aucun",
  "preset.frost": "Hors-gel",
  "preset.eco": "Eco",
  "preset.comfort": "Confort",
  "preset.boost": "Renforcé",
  "preset.safety": "Sécurité",
  "preset.power": "Délestage",
  "preset.activity": "Activité",
  "preset.ac": " (clim)",
  "preset.away": " (absence)"
}, G = be(Yt, { fr: Ye }), u = G.t;
function Zt(s) {
  return Object.hasOwn(Yt, s);
}
function rt(s) {
  return Zt(s) ? u(s) : void 0;
}
function H(s, t) {
  return Zt(s) ? u(s) : u(t);
}
const pt = class pt extends M {
  constructor() {
    super(), this.narrow = !1;
  }
  connectedCallback() {
    super.connectedCallback(), this._syncLanguage();
  }
  updated(t) {
    super.updated(t), t.has("hass") && this._syncLanguage();
  }
  /**
   * Adopt the language of the dashboard.
   *
   * The catalogs are loaded by `defineTranslations`; `setLanguage` is
   * asynchronous so that a catalog declared as a lazy loader is fetched, which
   * is why the redraw waits for it.
   */
  _syncLanguage() {
    const t = this.hass?.language;
    t === void 0 || t === G.language || G.setLanguage(t).then(() => {
      this.requestUpdate();
    });
  }
};
pt.properties = {
  hass: { attribute: !1 },
  narrow: { attribute: !1, type: Boolean }
};
let P = pt;
const Ze = "vtherm_climate_replication/target/get", Je = "vtherm_climate_replication/target/save";
async function Qe(s, t) {
  return s.callWS({
    type: Ze,
    entry_id: t
  });
}
async function Xe(s, t, e) {
  return s.callWS({
    type: Je,
    entry_id: t,
    target_climate: e
  });
}
function tt(s) {
  if (typeof s != "object" || s === null)
    return;
  const t = s, e = t.code;
  if (typeof e == "string" && e !== "")
    return e;
  const i = t.data;
  if (typeof i == "object" && i !== null) {
    const r = i.code;
    if (typeof r == "string" && r !== "")
      return r;
  }
}
const ti = "vtherm_climate_replication", ei = "replication", ii = "physical_climate", si = "target_climate", ri = ["unavailable", "unknown"];
function ni(s, t) {
  try {
    return Ee(s, t);
  } catch {
    return { deviceId: void 0, entities: [], climate: void 0, byKey: {} };
  }
}
function oi(s, t) {
  return ni(s, t).climate;
}
function kt(s) {
  return {
    entityId: s,
    available: !1,
    mode: void 0,
    preset: void 0,
    setpoint: void 0,
    temperature: void 0,
    unit: void 0
  };
}
function It(s, t) {
  if (t === void 0 || t === "")
    return kt(t ?? "");
  const e = s.states[t];
  if (e === void 0 || ri.includes(e.state))
    return kt(t);
  const i = e.attributes;
  return {
    entityId: t,
    available: !0,
    mode: e.state,
    preset: F(i, "preset"),
    setpoint: jt(i, "temperature"),
    temperature: jt(i, "current_temperature"),
    unit: F(i, "temperature_unit") ?? s.config?.unit_system?.temperature
  };
}
function ai(s) {
  if (s !== void 0) {
    if (s.state === "on")
      return !0;
    if (s.state === "off")
      return !1;
  }
}
function ci(s) {
  for (const t of s ?? [])
    if (t[0] === ti && t[1] !== "")
      return t[1];
}
function Jt(s, t, e) {
  const i = s.entities;
  if (i === void 0)
    return;
  const r = `${e}.`;
  let n;
  for (const o of Object.values(i))
    if (!(o.device_id !== t || !o.entity_id.startsWith(r))) {
      if (o.translation_key === ei)
        return o.entity_id;
      n === void 0 && (n = o.entity_id);
    }
  return n;
}
function di(s, t) {
  return Jt(s, t, "sensor");
}
function li(s, t) {
  return Jt(s, t, "switch");
}
function hi(s, t, e, i) {
  if (typeof t == "string" && t !== "")
    return t;
  const r = e === void 0 ? void 0 : s.states[e]?.attributes.friendly_name;
  return typeof r == "string" && r !== "" ? r : i;
}
function Qt(s) {
  const t = s.devices;
  if (t === void 0 || s.entities === void 0)
    return;
  const e = [];
  for (const i of Object.values(t)) {
    const r = ci(i.identifiers);
    if (r === void 0)
      continue;
    const n = di(s, i.id), o = n === void 0 ? void 0 : s.states[n];
    e.push({
      entryId: r,
      name: hi(s, i.name, n, r),
      sensor: n,
      switch: li(s, i.id),
      physicalClimate: F(o?.attributes, ii),
      targetClimate: F(o?.attributes, si),
      enabled: ai(o)
    });
  }
  return e.sort(
    (i, r) => i.name.localeCompare(r.name, s.language)
  );
}
function ut(s, t) {
  if (t === "")
    return [];
  const e = oi(s, t);
  return e === void 0 ? [] : (Qt(s) ?? []).filter((r) => r.targetClimate === e);
}
function Lt(s, t) {
  return ut(s, t).length > 0;
}
function ui(s) {
  if (s === void 0)
    return !1;
  const t = s.trim();
  return t !== "" && Number.isFinite(Number(t));
}
function jt(s, t) {
  const e = s?.[t];
  if (typeof e == "number" && Number.isFinite(e))
    return e;
  if (typeof e == "string" && ui(e))
    return Number(e);
}
function F(s, t) {
  const e = s?.[t];
  if (typeof e == "string" && e !== "")
    return e;
}
const D = "error.unknown", pi = "target_climate", fi = Se({
  type: "entity",
  domains: ["climate"]
}), V = class V extends P {
  constructor() {
    super(), this._states = [], this._loaded = !1, this._reading = !1, this._busy = !1, this._loadIfNeeded = async () => {
      this.hass === void 0 || this._reading || this._loadedThermostatId !== this.thermostatId && await this._load();
    }, this._load = async () => {
      const t = this.hass;
      t !== void 0 && (this._reading = !0, this._loadError = void 0, this._states = ut(t, this.thermostatId).map((e) => ({
        replication: e,
        payload: void 0,
        value: "",
        errors: {},
        notice: void 0,
        pending: void 0
      })), this.requestUpdate(), await Promise.all(
        this._states.map(async (e) => {
          try {
            const i = await Qe(t, e.replication.entryId);
            e.payload = i, e.value = i.target_climate;
          } catch (i) {
            this._loadError = H(
              `error.${tt(i) ?? ""}`,
              D
            );
          }
          this.requestUpdate();
        })
      ), this._reading = !1, this._loaded = !0, this._loadedThermostatId = this.thermostatId, this.requestUpdate());
    }, this._onEnabledChanged = (t, e) => {
      e.stopPropagation();
      const i = e.target.checked === !0;
      this._setEnabled(t, i);
    }, this._setEnabled = async (t, e) => {
      const i = this.hass, r = t.replication.switch;
      if (!(i === void 0 || r === void 0 || this._disabled)) {
        this._busy = !0, t.notice = void 0, this.requestUpdate();
        try {
          await i.callService("switch", e ? "turn_on" : "turn_off", {
            entity_id: r
          }), t.notice = {
            kind: "success",
            text: u(e ? "card.enabledDone" : "card.disabledDone")
          };
        } catch (n) {
          t.notice = {
            kind: "error",
            text: H(`error.${tt(n) ?? ""}`, D)
          };
        } finally {
          this._busy = !1, this.requestUpdate();
        }
      }
    }, this._onTargetChanged = (t, e, i) => {
      i.stopPropagation(), this._states[e] = t;
      const r = i.detail.value;
      if (!(typeof r != "string" || r === "")) {
        if (r === t.payload?.target_climate) {
          t.value = r, t.pending = void 0, t.errors = {}, this.requestUpdate();
          return;
        }
        t.value = r, t.errors = {}, t.notice = void 0, t.pending = r, this.requestUpdate();
      }
    }, this._cancelPending = (t) => {
      t.pending = void 0, t.value = t.payload?.target_climate ?? "", this.requestUpdate();
    }, this._confirmTarget = async (t, e) => {
      const i = this.hass, r = t.pending, n = t.replication.entryId;
      if (!(i === void 0 || r === void 0 || this._disabled)) {
        this._busy = !0, t.notice = void 0, this.requestUpdate();
        try {
          const o = await Xe(i, n, r);
          t.payload = o, this._states[e] = t, o.saved ? (t.errors = {}, t.pending = void 0, t.value = o.target_climate, t.notice = { kind: "success", text: u("card.targetSaved") }) : (t.pending = void 0, t.errors = o.errors);
        } catch (o) {
          t.notice = {
            kind: "error",
            text: H(`error.${tt(o) ?? ""}`, D)
          };
        } finally {
          this._busy = !1, this.requestUpdate();
        }
      }
    }, this.thermostatId = "";
  }
  connectedCallback() {
    super.connectedCallback(), this._loadIfNeeded();
  }
  updated() {
    this._loadIfNeeded();
  }
  /** Whether this account may write. A refusal is drawn rather than hidden. */
  get _isAdmin() {
    return this.hass?.user?.is_admin === !0;
  }
  get _disabled() {
    return this._busy || !this._isAdmin;
  }
  render() {
    return this.hass === void 0 ? p : f`<ha-card>
      <div class="card-content">${this._renderBody()}</div>
      ${this._renderActions()}
    </ha-card>`;
  }
  _renderBody() {
    const t = f`<h2>${u("contribution.card.title")}</h2>`;
    return this._loadError !== void 0 ? f`${t}<p class="error">${this._loadError}</p>` : this._loaded ? this._states.length === 0 ? f`${t}<p>${u("card.empty")}</p>` : f`${t}
      ${this._states.map((e, i) => this._renderState(e, i))}` : f`${t}<p>${u("card.loading")}</p>`;
  }
  _renderState(t, e) {
    const i = this._states.length > 1 ? f`<h3>${u("card.replication", { name: t.replication.name })}</h3>` : p;
    return f`<div class="replication" data-index=${e}>
      ${i} ${this._renderNotice(t)} ${this._renderEnabled(t)}
      ${this._renderPhysical(t)} ${this._renderTarget(t, e)}
      ${this._renderConfirmation(t)}
    </div>`;
  }
  _renderNotice(t) {
    const e = t.notice;
    return e === void 0 ? p : f`<div class="notice ${e.kind}">${e.text}</div>`;
  }
  _renderEnabled(t) {
    const e = this.hass, i = t.replication.switch, n = (i === void 0 ? void 0 : e?.states[i])?.state === "on";
    return f`<h3>${u("card.enabled")}</h3>
      <div class="row">
        <ha-switch
          .checked=${n}
          .disabled=${this._disabled || i === void 0}
          @change=${(o) => this._onEnabledChanged(t, o)}
        ></ha-switch>
        <span>${u(n ? "widget.on" : "widget.off")}</span>
      </div>
      ${this._isAdmin ? p : f`<p class="error">${u("card.readOnly")}</p>`}`;
  }
  _renderPhysical(t) {
    const e = t.payload?.physical_climate ?? "";
    return f`<h3>${u("card.physical")}</h3>
      <p class="value">${e === "" ? u("common.missing") : e}</p>
      <p>${u("card.physicalFrozen")}</p>`;
  }
  _renderTarget(t, e) {
    const i = t.errors[pi];
    return f`<div class="field">
      <ha-selector
        .hass=${this.hass}
        .label=${u("card.target")}
        .value=${t.value}
        .selector=${fi}
        .disabled=${this._disabled}
        @value-changed=${(r) => this._onTargetChanged(t, e, r)}
      ></ha-selector>
      ${i === void 0 ? p : f`<div class="error">
            ${H(`error.${i}`, D)}
          </div>`}
    </div>`;
  }
  _renderConfirmation(t) {
    const e = t.pending;
    if (e === void 0)
      return p;
    const i = this._nameOf(e);
    return f`<div class="notice error">
      ${u("card.confirm", { target: i })}
    </div>`;
  }
  /** The name the user reads for a climate, falling back to its entity id. */
  _nameOf(t) {
    const i = this.hass?.states[t]?.attributes.friendly_name;
    return typeof i == "string" && i !== "" ? i : t;
  }
  /**
   * The action row of the card.
   *
   * The row is drawn in every state so that the surface does not change shape
   * when the card goes from loading to loaded. It holds the retry of the error
   * state and the confirmation of a pending target, right-aligned as the
   * dashboard aligns the actions of its own sections.
   */
  _renderActions() {
    if (this._loadError !== void 0)
      return f`<div class="card-actions">
        <button class="primary" @click=${this._load}>${u("card.retry")}</button>
      </div>`;
    const t = this._states.map((e, i) => ({ state: e, index: i })).filter((e) => e.state.pending !== void 0);
    return t.length === 0 ? f`<div class="card-actions"></div>` : f`<div class="card-actions">
      ${t.map(
      (e) => f`<button @click=${() => this._cancelPending(e.state)}>
            ${u("card.cancel")}
          </button>
          <button
            class="primary"
            ?disabled=${this._busy || !this._isAdmin}
            @click=${() => this._confirmTarget(e.state, e.index)}
          >
            ${u("card.confirmAction")}
          </button>`
    )}
    </div>`;
  }
};
V.styles = Bt`
    /* The section sits where a native configuration section sits. The dashboard
       adds no frame around a plugin's contribution, so this element draws the
       padding a native section draws around its card. */
    :host {
      display: block;
      box-sizing: border-box;
      padding: 16px;
      color: var(--primary-text-color);
    }
    /* The card uses the width of the page, up to a width that stays readable,
       as the card of a native section does. */
    ha-card {
      display: block;
      max-width: 1240px;
    }
    h2 {
      font-size: 1.125rem;
      font-weight: 500;
      margin: 0 0 4px;
    }
    h3 {
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--secondary-text-color);
      margin: 16px 0 4px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    h3:first-of-type {
      margin-top: 0;
    }
    p {
      margin: 0 0 12px;
      color: var(--secondary-text-color);
    }
    .value {
      margin: 0 0 4px;
      color: var(--primary-text-color);
      overflow-wrap: anywhere;
    }
    .row {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;
    }
    .row ha-switch {
      flex: none;
    }
    .field {
      margin-bottom: 12px;
      min-width: 0;
    }
    .error {
      color: var(--error-color);
      font-size: 0.875rem;
      margin: 4px 0 0;
    }
    .notice {
      border-radius: var(--ha-card-border-radius, 8px);
      padding: 8px 12px;
      margin: 12px 0;
      font-size: 0.875rem;
    }
    .notice.success {
      color: var(--success-color, var(--primary-color));
      border: 1px solid var(--success-color, var(--primary-color));
    }
    .notice.error {
      color: var(--error-color);
      border: 1px solid var(--error-color);
    }
    /* The separator only shows between two replications: a single one draws no
       line under itself. */
    .replication + .replication {
      border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
      margin-top: 16px;
      padding-top: 16px;
    }
    .card-content {
      padding: 16px;
    }
    .card-actions {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 8px;
      padding: 8px 16px 16px;
    }
  `, V.properties = {
  ...P.properties,
  thermostatId: { attribute: !1, type: String }
};
let nt = V;
function A() {
  return u("common.missing");
}
function mi(s) {
  return typeof s == "number" && Number.isFinite(s);
}
function gi(s, t, e = 1) {
  if (!mi(s))
    return A();
  try {
    return new Intl.NumberFormat(t.locale?.language ?? t.language, {
      maximumFractionDigits: e
    }).format(s);
  } catch {
    return String(s);
  }
}
function Ht(s, t, e) {
  const i = gi(s, t, 1);
  return i === A() ? i : typeof e == "string" && e !== "" ? `${i} ${e}` : i;
}
function _i(s) {
  return s === void 0 ? A() : u(s ? "widget.on" : "widget.off");
}
function Dt(s) {
  return s === void 0 ? A() : rt(`mode.${s}`) ?? s;
}
function zt(s) {
  if (s === void 0)
    return A();
  const t = s.split("_");
  let e = "";
  for (; t.length > 1; ) {
    const r = t[t.length - 1], n = r === void 0 ? void 0 : rt(`preset.${r}`);
    if (n === void 0)
      break;
    e = `${n}${e}`, t.pop();
  }
  const i = t.join("_");
  return `${rt(`preset.${i}`) ?? i}${e}`;
}
const W = class W extends P {
  constructor() {
    super(), this.thermostatId = "";
  }
  render() {
    const t = this.hass;
    if (t === void 0 || this.thermostatId === "")
      return f``;
    if (Qt(t) === void 0)
      return this._notice(u("widget.unavailable"));
    const i = ut(t, this.thermostatId);
    return i.length === 0 ? this._notice(u("widget.unavailable")) : f`
      <h2>${u("widget.title")}</h2>
      ${i.map((r) => this._replication(t, r))}
    `;
  }
  /** The explanation drawn in the same frame as the content it replaces. */
  _notice(t) {
    return f`<p>${t}</p>`;
  }
  _replication(t, e) {
    const i = It(t, e.physicalClimate), r = It(t, e.targetClimate);
    return f`
      <h3>${e.name}</h3>
      <dl class=${this.narrow ? "narrow" : p}>
        ${this._entry(u("widget.source"), this._climateLabel(t, i))}
        ${this._entry(u("widget.target"), this._climateLabel(t, r))}
        ${this._entry(u("widget.physicalMode"), this._available(i, Dt(i.mode)))}
        ${this._entry(u("widget.physicalPreset"), this._available(i, zt(i.preset)))}
        ${this._entry(u("widget.targetMode"), this._available(r, Dt(r.mode)))}
        ${this._entry(u("widget.targetPreset"), this._available(r, zt(r.preset)))}
        ${this._entry(
      u("widget.setpoint"),
      this._available(r, Ht(r.setpoint, t, r.unit))
    )}
        ${this._entry(
      u("widget.temperature"),
      this._available(r, Ht(r.temperature, t, r.unit))
    )}
        ${this._entry(u("widget.enabled"), _i(e.enabled))}
      </dl>
    `;
  }
  /** The name a climate is shown under: its friendly name, else its identifier. */
  _climateLabel(t, e) {
    if (e.entityId === "")
      return A();
    const i = t.states[e.entityId]?.attributes.friendly_name;
    return typeof i == "string" && i !== "" ? i : e.entityId;
  }
  /** Hide a value read off a climate that publishes nothing usable. */
  _available(t, e) {
    return t.available ? e : A();
  }
  _entry(t, e) {
    return f`<dt>${t}</dt><dd class=${e === A() ? "missing" : p}>${e}</dd>`;
  }
};
W.properties = {
  ...P.properties,
  thermostatId: { attribute: !1, type: String }
}, W.styles = Bt`
    /* The dashboard draws the card around a widget: this element only adds the
       padding of that card, so that the title of the widget sits at the same
       distance from the border as the title of a native one. No border and no
       <ha-card> of its own, so that contributions sit side by side. */
    :host {
      display: block;
      box-sizing: border-box;
      padding: 16px;
      color: var(--primary-text-color);
    }
    h2 {
      font-size: 1rem;
      font-weight: 500;
      margin: 0 0 8px;
    }
    h3 {
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--secondary-text-color);
      margin: 12px 0 4px;
    }
    h3:first-of-type {
      margin-top: 0;
    }
    dl {
      display: grid;
      grid-template-columns: max-content 1fr;
      gap: 4px 12px;
      margin: 0;
    }
    /* On a narrow screen the label and its value stack, so that a long entity
       name never pushes the value out of the width of the card. */
    dl.narrow {
      grid-template-columns: 1fr;
      gap: 0;
    }
    dl.narrow dt {
      margin-top: 4px;
    }
    dl.narrow dd {
      text-align: left;
    }
    dt {
      color: var(--secondary-text-color);
    }
    dd {
      margin: 0;
      text-align: right;
      overflow-wrap: anywhere;
    }
    dd.missing {
      color: var(--secondary-text-color);
    }
    p {
      margin: 0;
      color: var(--secondary-text-color);
    }
  `;
let ot = W;
const et = "vtherm_climate_replication", Xt = "vtherm-replication-widget", te = "vtherm-replication-config";
function ee(s, t) {
  customElements.get(s) === void 0 && customElements.define(s, t);
}
ee(Xt, ot);
ee(te, nt);
_e({
  id: et,
  translations: G,
  contributions: {
    thermostat_widget: [
      {
        id: `${et}.widget.replications`,
        component: Xt,
        size: { columns: 1, rows: 2 },
        placement: { last: !0 },
        // A thermostat that no replication writes to must show no empty slot:
        // the condition is the target climate naming it.
        visible: ({ hass: s, thermostatId: t }) => Lt(s, t)
      }
    ],
    thermostat_config: [
      {
        id: `${et}.config.replications`,
        title: "contribution.card.title",
        icon: "mdi:content-copy",
        group: we.features,
        component: te,
        placement: { last: !0 },
        // The card owns its whole cycle, so the footer of the tab must not draw
        // a save button for settings it does not hold.
        save_actions: "component",
        // A thermostat that no replication writes to has nothing to configure.
        visible: ({ hass: s, thermostatId: t }) => Lt(s, t)
      }
    ]
  }
});
