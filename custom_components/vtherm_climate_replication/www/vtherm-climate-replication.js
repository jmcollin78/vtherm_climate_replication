const ge = ["top_tab", "tab_page", "global_page", "global_widget", "general_config", "thermostat_config", "thermostat_widget"], it = [1, 2, 3, "full"], rt = [1, 2, 3];
class st extends Error {
  /** The problems of the definition. */
  issues;
  /**
   * @param issues - The problems of the definition.
   */
  constructor(e) {
    super(`The plugin definition is not valid:
${e.map((t) => `  ${t.path}: ${t.message}`).join(`
`)}`), this.name = "UiPluginValidationError", this.issues = e;
  }
}
const nt = ["top_tab", "tab_page", "global_page", "general_config", "thermostat_config"], ot = ["tab_page", "global_page", "global_widget", "general_config", "thermostat_config", "thermostat_widget"], J = ["first", "last", "before", "after", "replace", "remove"], at = ["order", "priority", "position", "weight"];
function v(r) {
  return typeof r == "object" && r !== null && !Array.isArray(r);
}
function w(r) {
  return typeof r == "string" && r.trim() !== "";
}
function _(r) {
  return typeof r == "string" ? JSON.stringify(r) : String(r);
}
function ct(r, e, t) {
  if (!v(r))
    return t.push({ path: e, message: "The placement must be an object with one form: first, last, before, after, replace or remove" }), !1;
  const i = Object.keys(r), s = i.filter((a) => !J.includes(a));
  for (const a of s)
    t.push({ path: `${e}.${a}`, message: `Unknown placement form '${a}', expected one of ${J.join(", ")}. A numeric order is not supported` });
  const n = i.filter((a) => J.includes(a));
  if (n.length !== 1)
    return t.push({ path: e, message: `A placement has exactly one form, found ${n.length === 0 ? "none" : n.join(" and ")}` }), !1;
  const o = n[0], l = r[o];
  return (o === "first" || o === "last") && l !== !0 ? (t.push({ path: `${e}.${o}`, message: `The value of '${o}' must be true, got ${_(l)}` }), !1) : o !== "first" && o !== "last" && !w(l) ? (t.push({ path: `${e}.${o}`, message: `The value of '${o}' must be the identifier of a contribution, got ${_(l)}` }), !1) : s.length === 0;
}
function _e(r, e, t, i) {
  e in r && !w(r[e]) && i.push({ path: `${t}.${e}`, message: `'${e}' must be a non-empty string, got ${_(r[e])}` });
}
function Q(r, e, t, i, s) {
  w(r[e]) || i.push({ path: `${t}.${e}`, message: `'${e}' is required: ${s}` });
}
const q = ["general_config", "thermostat_config"];
function dt(r, e, t, i) {
  q.includes(r) ? e !== "component" && e !== "dashboard" && i.push({ path: t, message: `'save_actions' must be "component" or "dashboard", got ${_(e)}` }) : i.push({ path: t, message: `'save_actions' is only accepted by the contributions of ${q.join(" and ")}` });
}
function $e(r, e, t, i, s) {
  q.includes(r) ? s !== void 0 && i.push({ path: `${t}.${e}`, message: s }) : i.push({ path: `${t}.${e}`, message: `'${e}' is only accepted by the contributions of ${q.join(" and ")}` });
}
const ye = ["global_widget", "thermostat_widget"], be = ["columns", "rows"];
function lt(r, e, t, i) {
  if (!ye.includes(r)) {
    i.push({ path: t, message: `'size' is only accepted by the contributions of ${ye.join(" and ")}` });
    return;
  }
  if (!v(e)) {
    i.push({ path: t, message: `'size' must be an object with 'columns' and 'rows', got ${_(e)}` });
    return;
  }
  for (const s of Object.keys(e).filter((n) => !be.includes(n)))
    i.push({ path: `${t}.${s}`, message: `Unknown key '${s}' of 'size', expected ${be.join(" or ")}` });
  "columns" in e && !it.includes(e.columns) && i.push({ path: `${t}.columns`, message: `'columns' must be 1, 2, 3 or "full", got ${_(e.columns)}` }), "rows" in e && !rt.includes(e.rows) && i.push({ path: `${t}.rows`, message: `'rows' must be 1, 2 or 3, got ${_(e.rows)}` });
}
function ht(r, e, t, i, s) {
  if (!v(t)) {
    s.push({ path: i, message: "A contribution must be an object" });
    return;
  }
  const n = `${r}.`, o = t.id;
  w(o) ? (!o.startsWith(n) || o.length === n.length) && s.push({ path: `${i}.id`, message: `The identifier ${_(o)} must start with the identifier of the plugin and a dot, followed by a name (${n}<name>)` }) : s.push({ path: `${i}.id`, message: "'id' is required and must be a non-empty string" });
  for (const a of at)
    a in t && s.push({ path: `${i}.${a}`, message: "A numeric order is not supported, declare the position with 'placement'" });
  let l = !1;
  return "placement" in t && (ct(t.placement, `${i}.placement`, s), l = v(t.placement) && "remove" in t.placement), "on_missing" in t && t.on_missing !== "last" && t.on_missing !== "skip" && s.push({ path: `${i}.on_missing`, message: `'on_missing' must be "last" or "skip", got ${_(t.on_missing)}` }), "visible" in t && typeof t.visible != "function" && s.push({ path: `${i}.visible`, message: "'visible' must be a function" }), l || (nt.includes(e) && Q(t, "title", i, s, "the key of the title in the translation catalog of the plugin"), ot.includes(e) && Q(t, "component", i, s, "the tag name of the custom element"), e === "tab_page" && Q(t, "tab", i, s, "the identifier of the top tab where the entry is shown"), e === "top_tab" && "zone" in t && t.zone !== "start" && t.zone !== "end" && s.push({ path: `${i}.zone`, message: `'zone' must be "start" or "end", got ${_(t.zone)}` }), "save_actions" in t && dt(e, t.save_actions, `${i}.save_actions`, s), "status" in t && $e(e, "status", i, s, typeof t.status == "function" ? void 0 : "'status' must be a function"), "feature" in t && $e(e, "feature", i, s, w(t.feature) ? void 0 : "'feature' must be a non-empty string: the key of the value that turns the feature on"), "size" in t && lt(e, t.size, `${i}.size`, s), _e(t, "icon", i, s), _e(t, "group", i, s)), w(o) ? o : void 0;
}
function ut(r) {
  const e = [];
  if (!v(r))
    return [{ path: "definition", message: "The definition must be an object with an 'id' and 'contributions'" }];
  const t = r.id;
  w(t) || e.push({ path: "id", message: "'id' is required and must be a non-empty string" });
  const i = r.translations;
  (!v(i) || !v(i.english)) && e.push({ path: "translations", message: "'translations' is required and must be made with defineTranslations: a plugin needs at least an English catalog" });
  const s = r.contributions;
  if (!v(s))
    return e.push({ path: "contributions", message: "'contributions' is required and must be an object with the contributions by hook" }), e;
  for (const [n, o] of Object.entries(s)) {
    if (!ge.includes(n)) {
      e.push({ path: `contributions.${n}`, message: `Unknown hook '${n}', expected one of ${ge.join(", ")}` });
      continue;
    }
    if (!Array.isArray(o)) {
      e.push({ path: `contributions.${n}`, message: "The contributions of a hook must be a list" });
      continue;
    }
    const l = /* @__PURE__ */ new Map();
    o.forEach((a, d) => {
      const c = `contributions.${n}[${d}]`, h = ht(w(t) ? t : "", n, a, c, e);
      if (h !== void 0) {
        const m = l.get(h);
        m !== void 0 ? e.push({ path: `${c}.id`, message: `The identifier ${_(h)} is already used by contributions.${n}[${m}]` }) : l.set(h, d);
      }
    });
  }
  return e;
}
function pt(r) {
  const e = ut(r);
  if (e.length > 0)
    throw new st(e);
}
class ft extends Error {
  constructor() {
    super("The Versatile Thermostat dashboard was not found in this page: window.VThermUiPluginRegistry is missing. A plugin module must be loaded by the dashboard."), this.name = "DashboardNotFoundError";
  }
}
const mt = "VThermUiPluginRegistry";
function gt() {
  const r = globalThis[mt];
  if (r === void 0)
    throw new ft();
  return r;
}
function _t(r) {
  pt(r), gt().register(r);
}
function ie(r) {
  return r.trim().toLowerCase().replace(/_/g, "-");
}
function ve(r) {
  const e = ie(r), t = e.split("-")[0] ?? e;
  return [...new Set([e, t, "en"].filter((i) => i !== ""))];
}
function $t(r) {
  return typeof r == "function";
}
function yt(r) {
  const e = Object.keys(r), t = r.default, i = Object.prototype.toString.call(r) === "[object Module]" && "default" in r, s = e.length === 1 && e[0] === "default" && typeof t == "object" && t !== null && typeof t.other != "string";
  return i || s ? t : r;
}
function bt(r, e, t) {
  const i = new Intl.PluralRules(e).select(t);
  return r[i] ?? r.other;
}
function vt(r, e = {}) {
  const t = /* @__PURE__ */ new Map([["en", r]]), i = /* @__PURE__ */ new Map();
  for (const [d, c] of Object.entries(e))
    $t(c) ? i.set(ie(d), c) : t.set(ie(d), c);
  const s = [], n = /* @__PURE__ */ new Set();
  let o = "en";
  const l = (d) => {
    const c = `${d.code}|${d.language}|${d.key}|${d.detail ?? ""}`;
    n.has(c) || (n.add(c), s.push(d));
  }, a = (d, c, h = {}) => {
    const m = ve(d);
    for (const g of m) {
      const $ = t.get(g)?.[c];
      if ($ === void 0)
        continue;
      g === "en" && m.some((y) => y !== "en" && t.has(y)) && l({ code: "fallback", language: d, key: c });
      let Z;
      if (typeof $ == "string")
        Z = $;
      else {
        const y = h.count;
        typeof y != "number" && l({ code: "missing_param", language: d, key: c, detail: "count" }), Z = bt($, g, typeof y == "number" ? y : Number.NaN);
      }
      return Z.replace(/\{(\w+)\}/g, (y, fe) => {
        const me = h[fe];
        return me === void 0 ? (l({ code: "missing_param", language: d, key: c, detail: fe }), y) : String(me);
      });
    }
    return l({ code: "missing_key", language: d, key: c }), c;
  };
  return {
    english: r,
    catalogs: e,
    t: (d, c) => a(o, d, c),
    get language() {
      return o;
    },
    async setLanguage(d) {
      o = d, await Promise.all(ve(d).filter((c) => i.has(c) && !t.has(c)).map(async (c) => {
        try {
          const h = await i.get(c)();
          t.set(c, yt(h));
        } catch (h) {
          i.delete(c), l({ code: "load_failed", language: c, key: "", detail: h instanceof Error ? h.message : String(h) });
        }
      }));
    },
    resolve: a,
    get warnings() {
      return s;
    }
  };
}
const wt = {
  features: "core:features"
}, At = "versatile_thermostat", we = Object.freeze({ deviceId: void 0, entities: Object.freeze([]), climate: void 0, byKey: Object.freeze({}) });
function Et(r, e) {
  const t = r.devices, i = r.entities;
  if (t === void 0 || i === void 0 || typeof e != "string" || e === "")
    return we;
  const s = Object.values(t).find((a) => (a.identifiers ?? []).some((d) => d[0] === At && d[1] === e));
  if (s === void 0)
    return we;
  const n = [], o = {};
  let l;
  for (const a of Object.values(i)) {
    if (a.device_id !== s.id)
      continue;
    const d = a.entity_id.slice(0, Math.max(0, a.entity_id.indexOf("."))), c = typeof a.translation_key == "string" && a.translation_key !== "" ? a.translation_key : void 0;
    n.push({ entityId: a.entity_id, domain: d, translationKey: c, platform: a.platform }), c !== void 0 && !(c in o) && (o[c] = a.entity_id), d === "climate" && l === void 0 && (l = a.entity_id);
  }
  return { deviceId: s.id, entities: n, climate: l, byKey: o };
}
const xt = ["sensor", "binary_sensor"];
function Ae(r) {
  const e = r.domains ?? [], t = r.device_classes ?? [];
  if (t.length === 0)
    return e.length === 0 ? void 0 : [{ domain: [...e] }];
  const i = r.device_class_domains ?? xt, s = e.length === 0 ? [...i] : e.filter((o) => i.includes(o)), n = e.filter((o) => !i.includes(o));
  return [
    ...s.length === 0 ? [] : [{ domain: s, device_class: [...t] }],
    ...n.length === 0 ? [] : [{ domain: n }]
  ];
}
function N(r, e) {
  return e === void 0 ? {} : { [r]: e };
}
function St(r) {
  switch (r.type) {
    case "boolean":
      return { boolean: {} };
    case "number":
    case "integer":
      return {
        number: {
          ...N("min", r.min),
          ...N("max", r.max),
          step: r.step ?? "any",
          mode: "box",
          ...N("unit_of_measurement", r.unit)
        }
      };
    case "text":
      return { text: r.multiline === !0 ? { multiline: !0 } : {} };
    case "text_list":
      return { text: { multiple: !0 } };
    case "entity":
      return { entity: { ...N("filter", Ae(r)) } };
    case "entity_list":
      return { entity: { multiple: !0, reorder: r.reorder ?? !0, ...N("filter", Ae(r)) } };
    case "select":
      return { select: { options: r.options.map((e) => ({ value: e.value, label: e.label })), mode: r.mode ?? "dropdown" } };
    case "duration":
      return { duration: {} };
    case "time":
      return { time: {} };
    case "template":
      return { template: {} };
  }
}
const z = globalThis, ae = z.ShadowRoot && (z.ShadyCSS === void 0 || z.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, ce = /* @__PURE__ */ Symbol(), Ee = /* @__PURE__ */ new WeakMap();
let qe = class {
  constructor(e, t, i) {
    if (this._$cssResult$ = !0, i !== ce) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (ae && e === void 0) {
      const i = t !== void 0 && t.length === 1;
      i && (e = Ee.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), i && Ee.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const Tt = (r) => new qe(typeof r == "string" ? r : r + "", void 0, ce), Be = (r, ...e) => {
  const t = r.length === 1 ? r[0] : e.reduce((i, s, n) => i + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + r[n + 1], r[0]);
  return new qe(t, r, ce);
}, Ot = (r, e) => {
  if (ae) r.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const i = document.createElement("style"), s = z.litNonce;
    s !== void 0 && i.setAttribute("nonce", s), i.textContent = t.cssText, r.appendChild(i);
  }
}, xe = ae ? (r) => r : (r) => r instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const i of e.cssRules) t += i.cssText;
  return Tt(t);
})(r) : r;
const { is: Ct, defineProperty: Pt, getOwnPropertyDescriptor: Nt, getOwnPropertyNames: Ut, getOwnPropertySymbols: Rt, getPrototypeOf: kt } = Object, K = globalThis, Se = K.trustedTypes, Mt = Se ? Se.emptyScript : "", It = K.reactiveElementPolyfillSupport, R = (r, e) => r, re = { toAttribute(r, e) {
  switch (e) {
    case Boolean:
      r = r ? Mt : null;
      break;
    case Object:
    case Array:
      r = r == null ? r : JSON.stringify(r);
  }
  return r;
}, fromAttribute(r, e) {
  let t = r;
  switch (e) {
    case Boolean:
      t = r !== null;
      break;
    case Number:
      t = r === null ? null : Number(r);
      break;
    case Object:
    case Array:
      try {
        t = JSON.parse(r);
      } catch {
        t = null;
      }
  }
  return t;
} }, Ge = (r, e) => !Ct(r, e), Te = { attribute: !0, type: String, converter: re, reflect: !1, useDefault: !1, hasChanged: Ge };
Symbol.metadata ??= /* @__PURE__ */ Symbol("metadata"), K.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
let T = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ??= []).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = Te) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const i = /* @__PURE__ */ Symbol(), s = this.getPropertyDescriptor(e, i, t);
      s !== void 0 && Pt(this.prototype, e, s);
    }
  }
  static getPropertyDescriptor(e, t, i) {
    const { get: s, set: n } = Nt(this.prototype, e) ?? { get() {
      return this[t];
    }, set(o) {
      this[t] = o;
    } };
    return { get: s, set(o) {
      const l = s?.call(this);
      n?.call(this, o), this.requestUpdate(e, l, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? Te;
  }
  static _$Ei() {
    if (this.hasOwnProperty(R("elementProperties"))) return;
    const e = kt(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(R("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(R("properties"))) {
      const t = this.properties, i = [...Ut(t), ...Rt(t)];
      for (const s of i) this.createProperty(s, t[s]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const t = litPropertyMetadata.get(e);
      if (t !== void 0) for (const [i, s] of t) this.elementProperties.set(i, s);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t, i] of this.elementProperties) {
      const s = this._$Eu(t, i);
      s !== void 0 && this._$Eh.set(s, t);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const t = [];
    if (Array.isArray(e)) {
      const i = new Set(e.flat(1 / 0).reverse());
      for (const s of i) t.unshift(xe(s));
    } else e !== void 0 && t.push(xe(e));
    return t;
  }
  static _$Eu(e, t) {
    const i = t.attribute;
    return i === !1 ? void 0 : typeof i == "string" ? i : typeof e == "string" ? e.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((e) => e(this));
  }
  addController(e) {
    (this._$EO ??= /* @__PURE__ */ new Set()).add(e), this.renderRoot !== void 0 && this.isConnected && e.hostConnected?.();
  }
  removeController(e) {
    this._$EO?.delete(e);
  }
  _$E_() {
    const e = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
    for (const i of t.keys()) this.hasOwnProperty(i) && (e.set(i, this[i]), delete this[i]);
    e.size > 0 && (this._$Ep = e);
  }
  createRenderRoot() {
    const e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return Ot(e, this.constructor.elementStyles), e;
  }
  connectedCallback() {
    this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((e) => e.hostConnected?.());
  }
  enableUpdating(e) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((e) => e.hostDisconnected?.());
  }
  attributeChangedCallback(e, t, i) {
    this._$AK(e, i);
  }
  _$ET(e, t) {
    const i = this.constructor.elementProperties.get(e), s = this.constructor._$Eu(e, i);
    if (s !== void 0 && i.reflect === !0) {
      const n = (i.converter?.toAttribute !== void 0 ? i.converter : re).toAttribute(t, i.type);
      this._$Em = e, n == null ? this.removeAttribute(s) : this.setAttribute(s, n), this._$Em = null;
    }
  }
  _$AK(e, t) {
    const i = this.constructor, s = i._$Eh.get(e);
    if (s !== void 0 && this._$Em !== s) {
      const n = i.getPropertyOptions(s), o = typeof n.converter == "function" ? { fromAttribute: n.converter } : n.converter?.fromAttribute !== void 0 ? n.converter : re;
      this._$Em = s;
      const l = o.fromAttribute(t, n.type);
      this[s] = l ?? this._$Ej?.get(s) ?? l, this._$Em = null;
    }
  }
  requestUpdate(e, t, i, s = !1, n) {
    if (e !== void 0) {
      const o = this.constructor;
      if (s === !1 && (n = this[e]), i ??= o.getPropertyOptions(e), !((i.hasChanged ?? Ge)(n, t) || i.useDefault && i.reflect && n === this._$Ej?.get(e) && !this.hasAttribute(o._$Eu(e, i)))) return;
      this.C(e, t, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: i, reflect: s, wrapped: n }, o) {
    i && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, o ?? t ?? this[e]), n !== !0 || o !== void 0) || (this._$AL.has(e) || (this.hasUpdated || i || (t = void 0), this._$AL.set(e, t)), s === !0 && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (t) {
      Promise.reject(t);
    }
    const e = this.scheduleUpdate();
    return e != null && await e, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
        for (const [s, n] of this._$Ep) this[s] = n;
        this._$Ep = void 0;
      }
      const i = this.constructor.elementProperties;
      if (i.size > 0) for (const [s, n] of i) {
        const { wrapped: o } = n, l = this[s];
        o !== !0 || this._$AL.has(s) || l === void 0 || this.C(s, void 0, n, l);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), this._$EO?.forEach((i) => i.hostUpdate?.()), this.update(t)) : this._$EM();
    } catch (i) {
      throw e = !1, this._$EM(), i;
    }
    e && this._$AE(t);
  }
  willUpdate(e) {
  }
  _$AE(e) {
    this._$EO?.forEach((t) => t.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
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
  shouldUpdate(e) {
    return !0;
  }
  update(e) {
    this._$Eq &&= this._$Eq.forEach((t) => this._$ET(t, this[t])), this._$EM();
  }
  updated(e) {
  }
  firstUpdated(e) {
  }
};
T.elementStyles = [], T.shadowRootOptions = { mode: "open" }, T[R("elementProperties")] = /* @__PURE__ */ new Map(), T[R("finalized")] = /* @__PURE__ */ new Map(), It?.({ ReactiveElement: T }), (K.reactiveElementVersions ??= []).push("2.1.2");
const de = globalThis, Oe = (r) => r, B = de.trustedTypes, Ce = B ? B.createPolicy("lit-html", { createHTML: (r) => r }) : void 0, Fe = "$lit$", b = `lit$${Math.random().toFixed(9).slice(2)}$`, Ve = "?" + b, Lt = `<${Ve}>`, S = document, M = () => S.createComment(""), I = (r) => r === null || typeof r != "object" && typeof r != "function", le = Array.isArray, jt = (r) => le(r) || typeof r?.[Symbol.iterator] == "function", X = `[ 	
\f\r]`, U = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Pe = /-->/g, Ne = />/g, E = RegExp(`>|${X}(?:([^\\s"'>=/]+)(${X}*=${X}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Ue = /'/g, Re = /"/g, We = /^(?:script|style|textarea|title)$/i, Ht = (r) => (e, ...t) => ({ _$litType$: r, strings: e, values: t }), f = Ht(1), O = /* @__PURE__ */ Symbol.for("lit-noChange"), p = /* @__PURE__ */ Symbol.for("lit-nothing"), ke = /* @__PURE__ */ new WeakMap(), x = S.createTreeWalker(S, 129);
function Ke(r, e) {
  if (!le(r) || !r.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Ce !== void 0 ? Ce.createHTML(e) : e;
}
const Dt = (r, e) => {
  const t = r.length - 1, i = [];
  let s, n = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", o = U;
  for (let l = 0; l < t; l++) {
    const a = r[l];
    let d, c, h = -1, m = 0;
    for (; m < a.length && (o.lastIndex = m, c = o.exec(a), c !== null); ) m = o.lastIndex, o === U ? c[1] === "!--" ? o = Pe : c[1] !== void 0 ? o = Ne : c[2] !== void 0 ? (We.test(c[2]) && (s = RegExp("</" + c[2], "g")), o = E) : c[3] !== void 0 && (o = E) : o === E ? c[0] === ">" ? (o = s ?? U, h = -1) : c[1] === void 0 ? h = -2 : (h = o.lastIndex - c[2].length, d = c[1], o = c[3] === void 0 ? E : c[3] === '"' ? Re : Ue) : o === Re || o === Ue ? o = E : o === Pe || o === Ne ? o = U : (o = E, s = void 0);
    const g = o === E && r[l + 1].startsWith("/>") ? " " : "";
    n += o === U ? a + Lt : h >= 0 ? (i.push(d), a.slice(0, h) + Fe + a.slice(h) + b + g) : a + b + (h === -2 ? l : g);
  }
  return [Ke(r, n + (r[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), i];
};
class L {
  constructor({ strings: e, _$litType$: t }, i) {
    let s;
    this.parts = [];
    let n = 0, o = 0;
    const l = e.length - 1, a = this.parts, [d, c] = Dt(e, t);
    if (this.el = L.createElement(d, i), x.currentNode = this.el.content, t === 2 || t === 3) {
      const h = this.el.content.firstChild;
      h.replaceWith(...h.childNodes);
    }
    for (; (s = x.nextNode()) !== null && a.length < l; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const h of s.getAttributeNames()) if (h.endsWith(Fe)) {
          const m = c[o++], g = s.getAttribute(h).split(b), $ = /([.?@])?(.*)/.exec(m);
          a.push({ type: 1, index: n, name: $[2], strings: g, ctor: $[1] === "." ? qt : $[1] === "?" ? Bt : $[1] === "@" ? Gt : Y }), s.removeAttribute(h);
        } else h.startsWith(b) && (a.push({ type: 6, index: n }), s.removeAttribute(h));
        if (We.test(s.tagName)) {
          const h = s.textContent.split(b), m = h.length - 1;
          if (m > 0) {
            s.textContent = B ? B.emptyScript : "";
            for (let g = 0; g < m; g++) s.append(h[g], M()), x.nextNode(), a.push({ type: 2, index: ++n });
            s.append(h[m], M());
          }
        }
      } else if (s.nodeType === 8) if (s.data === Ve) a.push({ type: 2, index: n });
      else {
        let h = -1;
        for (; (h = s.data.indexOf(b, h + 1)) !== -1; ) a.push({ type: 7, index: n }), h += b.length - 1;
      }
      n++;
    }
  }
  static createElement(e, t) {
    const i = S.createElement("template");
    return i.innerHTML = e, i;
  }
}
function C(r, e, t = r, i) {
  if (e === O) return e;
  let s = i !== void 0 ? t._$Co?.[i] : t._$Cl;
  const n = I(e) ? void 0 : e._$litDirective$;
  return s?.constructor !== n && (s?._$AO?.(!1), n === void 0 ? s = void 0 : (s = new n(r), s._$AT(r, t, i)), i !== void 0 ? (t._$Co ??= [])[i] = s : t._$Cl = s), s !== void 0 && (e = C(r, s._$AS(r, e.values), s, i)), e;
}
class zt {
  constructor(e, t) {
    this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = t;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(e) {
    const { el: { content: t }, parts: i } = this._$AD, s = (e?.creationScope ?? S).importNode(t, !0);
    x.currentNode = s;
    let n = x.nextNode(), o = 0, l = 0, a = i[0];
    for (; a !== void 0; ) {
      if (o === a.index) {
        let d;
        a.type === 2 ? d = new j(n, n.nextSibling, this, e) : a.type === 1 ? d = new a.ctor(n, a.name, a.strings, this, e) : a.type === 6 && (d = new Ft(n, this, e)), this._$AV.push(d), a = i[++l];
      }
      o !== a?.index && (n = x.nextNode(), o++);
    }
    return x.currentNode = S, s;
  }
  p(e) {
    let t = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(e, i, t), t += i.strings.length - 2) : i._$AI(e[t])), t++;
  }
}
class j {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(e, t, i, s) {
    this.type = 2, this._$AH = p, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = i, this.options = s, this._$Cv = s?.isConnected ?? !0;
  }
  get parentNode() {
    let e = this._$AA.parentNode;
    const t = this._$AM;
    return t !== void 0 && e?.nodeType === 11 && (e = t.parentNode), e;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(e, t = this) {
    e = C(this, e, t), I(e) ? e === p || e == null || e === "" ? (this._$AH !== p && this._$AR(), this._$AH = p) : e !== this._$AH && e !== O && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : jt(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== p && I(this._$AH) ? this._$AA.nextSibling.data = e : this.T(S.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    const { values: t, _$litType$: i } = e, s = typeof i == "number" ? this._$AC(e) : (i.el === void 0 && (i.el = L.createElement(Ke(i.h, i.h[0]), this.options)), i);
    if (this._$AH?._$AD === s) this._$AH.p(t);
    else {
      const n = new zt(s, this), o = n.u(this.options);
      n.p(t), this.T(o), this._$AH = n;
    }
  }
  _$AC(e) {
    let t = ke.get(e.strings);
    return t === void 0 && ke.set(e.strings, t = new L(e)), t;
  }
  k(e) {
    le(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let i, s = 0;
    for (const n of e) s === t.length ? t.push(i = new j(this.O(M()), this.O(M()), this, this.options)) : i = t[s], i._$AI(n), s++;
    s < t.length && (this._$AR(i && i._$AB.nextSibling, s), t.length = s);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    for (this._$AP?.(!1, !0, t); e !== this._$AB; ) {
      const i = Oe(e).nextSibling;
      Oe(e).remove(), e = i;
    }
  }
  setConnected(e) {
    this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
  }
}
class Y {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, i, s, n) {
    this.type = 1, this._$AH = p, this._$AN = void 0, this.element = e, this.name = t, this._$AM = s, this.options = n, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = p;
  }
  _$AI(e, t = this, i, s) {
    const n = this.strings;
    let o = !1;
    if (n === void 0) e = C(this, e, t, 0), o = !I(e) || e !== this._$AH && e !== O, o && (this._$AH = e);
    else {
      const l = e;
      let a, d;
      for (e = n[0], a = 0; a < n.length - 1; a++) d = C(this, l[i + a], t, a), d === O && (d = this._$AH[a]), o ||= !I(d) || d !== this._$AH[a], d === p ? e = p : e !== p && (e += (d ?? "") + n[a + 1]), this._$AH[a] = d;
    }
    o && !s && this.j(e);
  }
  j(e) {
    e === p ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class qt extends Y {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === p ? void 0 : e;
  }
}
class Bt extends Y {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== p);
  }
}
class Gt extends Y {
  constructor(e, t, i, s, n) {
    super(e, t, i, s, n), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = C(this, e, t, 0) ?? p) === O) return;
    const i = this._$AH, s = e === p && i !== p || e.capture !== i.capture || e.once !== i.once || e.passive !== i.passive, n = e !== p && (i === p || s);
    s && this.element.removeEventListener(this.name, this, i), n && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class Ft {
  constructor(e, t, i) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    C(this, e);
  }
}
const Vt = de.litHtmlPolyfillSupport;
Vt?.(L, j), (de.litHtmlVersions ??= []).push("3.3.3");
const Wt = (r, e, t) => {
  const i = t?.renderBefore ?? e;
  let s = i._$litPart$;
  if (s === void 0) {
    const n = t?.renderBefore ?? null;
    i._$litPart$ = s = new j(e.insertBefore(M(), n), n, void 0, t ?? {});
  }
  return s._$AI(r), s;
};
const he = globalThis;
class k extends T {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    const e = super.createRenderRoot();
    return this.renderOptions.renderBefore ??= e.firstChild, e;
  }
  update(e) {
    const t = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Wt(t, this.renderRoot, this.renderOptions);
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
k._$litElement$ = !0, k.finalized = !0, he.litElementHydrateSupport?.({ LitElement: k });
const Kt = he.litElementPolyfillSupport;
Kt?.({ LitElement: k });
(he.litElementVersions ??= []).push("4.2.2");
const Ye = {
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
}, Yt = {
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
}, G = vt(Ye, { fr: Yt }), u = G.t;
function Ze(r) {
  return Object.hasOwn(Ye, r);
}
function se(r) {
  return Ze(r) ? u(r) : void 0;
}
function H(r, e) {
  return Ze(r) ? u(r) : u(e);
}
const pe = class pe extends k {
  constructor() {
    super(), this.narrow = !1;
  }
  connectedCallback() {
    super.connectedCallback(), this._syncLanguage();
  }
  updated(e) {
    super.updated(e), e.has("hass") && this._syncLanguage();
  }
  /**
   * Adopt the language of the dashboard.
   *
   * The catalogs are loaded by `defineTranslations`; `setLanguage` is
   * asynchronous so that a catalog declared as a lazy loader is fetched, which
   * is why the redraw waits for it.
   */
  _syncLanguage() {
    const e = this.hass?.language;
    e === void 0 || e === G.language || G.setLanguage(e).then(() => {
      this.requestUpdate();
    });
  }
};
pe.properties = {
  hass: { attribute: !1 },
  narrow: { attribute: !1, type: Boolean }
};
let P = pe;
const Zt = "vtherm_climate_replication/target/get", Jt = "vtherm_climate_replication/target/save";
async function Qt(r, e) {
  return r.callWS({
    type: Zt,
    entry_id: e
  });
}
async function Xt(r, e, t) {
  return r.callWS({
    type: Jt,
    entry_id: e,
    target_climate: t
  });
}
function ee(r) {
  if (typeof r != "object" || r === null)
    return;
  const e = r, t = e.code;
  if (typeof t == "string" && t !== "")
    return t;
  const i = e.data;
  if (typeof i == "object" && i !== null) {
    const s = i.code;
    if (typeof s == "string" && s !== "")
      return s;
  }
}
const ei = "vtherm_climate_replication", ti = "replication", ii = "physical_climate", ri = "target_climate", si = ["unavailable", "unknown"];
function ni(r, e) {
  try {
    return Et(r, e);
  } catch {
    return { deviceId: void 0, entities: [], climate: void 0, byKey: {} };
  }
}
function oi(r, e) {
  return ni(r, e).climate;
}
function Me(r) {
  return {
    entityId: r,
    available: !1,
    mode: void 0,
    preset: void 0,
    setpoint: void 0,
    temperature: void 0,
    unit: void 0
  };
}
function Ie(r, e) {
  if (e === void 0 || e === "")
    return Me(e ?? "");
  const t = r.states[e];
  if (t === void 0 || si.includes(t.state))
    return Me(e);
  const i = t.attributes;
  return {
    entityId: e,
    available: !0,
    mode: t.state,
    preset: F(i, "preset"),
    setpoint: je(i, "temperature"),
    temperature: je(i, "current_temperature"),
    unit: F(i, "temperature_unit") ?? r.config?.unit_system?.temperature
  };
}
function ai(r) {
  if (r !== void 0) {
    if (r.state === "on")
      return !0;
    if (r.state === "off")
      return !1;
  }
}
function ci(r) {
  for (const e of r ?? [])
    if (e[0] === ei && e[1] !== "")
      return e[1];
}
function Je(r, e, t) {
  const i = r.entities;
  if (i === void 0)
    return;
  const s = `${t}.`;
  let n;
  for (const o of Object.values(i))
    if (!(o.device_id !== e || !o.entity_id.startsWith(s))) {
      if (o.translation_key === ti)
        return o.entity_id;
      n === void 0 && (n = o.entity_id);
    }
  return n;
}
function di(r, e) {
  return Je(r, e, "sensor");
}
function li(r, e) {
  return Je(r, e, "switch");
}
function hi(r, e, t, i) {
  if (typeof e == "string" && e !== "")
    return e;
  const s = t === void 0 ? void 0 : r.states[t]?.attributes.friendly_name;
  return typeof s == "string" && s !== "" ? s : i;
}
function Qe(r) {
  const e = r.devices;
  if (e === void 0 || r.entities === void 0)
    return;
  const t = [];
  for (const i of Object.values(e)) {
    const s = ci(i.identifiers);
    if (s === void 0)
      continue;
    const n = di(r, i.id), o = n === void 0 ? void 0 : r.states[n];
    t.push({
      entryId: s,
      name: hi(r, i.name, n, s),
      sensor: n,
      switch: li(r, i.id),
      physicalClimate: F(o?.attributes, ii),
      targetClimate: F(o?.attributes, ri),
      enabled: ai(o)
    });
  }
  return t.sort(
    (i, s) => i.name.localeCompare(s.name, r.language)
  );
}
function ue(r, e) {
  if (e === "")
    return [];
  const t = oi(r, e);
  return t === void 0 ? [] : (Qe(r) ?? []).filter((s) => s.targetClimate === t);
}
function Le(r, e) {
  return ue(r, e).length > 0;
}
function ui(r) {
  if (r === void 0)
    return !1;
  const e = r.trim();
  return e !== "" && Number.isFinite(Number(e));
}
function je(r, e) {
  const t = r?.[e];
  if (typeof t == "number" && Number.isFinite(t))
    return t;
  if (typeof t == "string" && ui(t))
    return Number(t);
}
function F(r, e) {
  const t = r?.[e];
  if (typeof t == "string" && t !== "")
    return t;
}
const D = "error.unknown", pi = "target_climate", fi = St({
  type: "entity",
  domains: ["climate"]
}), V = class V extends P {
  constructor() {
    super(), this._states = [], this._loaded = !1, this._reading = !1, this._busy = !1, this._loadIfNeeded = async () => {
      this.hass === void 0 || this._reading || this._loadedThermostatId !== this.thermostatId && await this._load();
    }, this._load = async () => {
      const e = this.hass;
      e !== void 0 && (this._reading = !0, this._loadError = void 0, this._states = ue(e, this.thermostatId).map((t) => ({
        replication: t,
        payload: void 0,
        value: "",
        errors: {},
        notice: void 0,
        pending: void 0
      })), this.requestUpdate(), await Promise.all(
        this._states.map(async (t) => {
          try {
            const i = await Qt(e, t.replication.entryId);
            t.payload = i, t.value = i.target_climate;
          } catch (i) {
            this._loadError = H(
              `error.${ee(i) ?? ""}`,
              D
            );
          }
          this.requestUpdate();
        })
      ), this._reading = !1, this._loaded = !0, this._loadedThermostatId = this.thermostatId, this.requestUpdate());
    }, this._onEnabledChanged = (e, t) => {
      t.stopPropagation();
      const i = t.target.checked === !0;
      this._setEnabled(e, i);
    }, this._setEnabled = async (e, t) => {
      const i = this.hass, s = e.replication.switch;
      if (!(i === void 0 || s === void 0 || this._disabled)) {
        this._busy = !0, e.notice = void 0, this.requestUpdate();
        try {
          await i.callService("switch", t ? "turn_on" : "turn_off", {
            entity_id: s
          }), e.notice = {
            kind: "success",
            text: u(t ? "card.enabledDone" : "card.disabledDone")
          };
        } catch (n) {
          e.notice = {
            kind: "error",
            text: H(`error.${ee(n) ?? ""}`, D)
          };
        } finally {
          this._busy = !1, this.requestUpdate();
        }
      }
    }, this._onTargetChanged = (e, t, i) => {
      i.stopPropagation(), this._states[t] = e;
      const s = i.detail.value;
      if (!(typeof s != "string" || s === "")) {
        if (s === e.payload?.target_climate) {
          e.value = s, e.pending = void 0, e.errors = {}, this.requestUpdate();
          return;
        }
        e.value = s, e.errors = {}, e.notice = void 0, e.pending = s, this.requestUpdate();
      }
    }, this._cancelPending = (e) => {
      e.pending = void 0, e.value = e.payload?.target_climate ?? "", this.requestUpdate();
    }, this._confirmTarget = async (e, t) => {
      const i = this.hass, s = e.pending, n = e.replication.entryId;
      if (!(i === void 0 || s === void 0 || this._disabled)) {
        this._busy = !0, e.notice = void 0, this.requestUpdate();
        try {
          const o = await Xt(i, n, s);
          e.payload = o, this._states[t] = e, o.saved ? (e.errors = {}, e.pending = void 0, e.value = o.target_climate, e.notice = { kind: "success", text: u("card.targetSaved") }) : (e.pending = void 0, e.errors = o.errors);
        } catch (o) {
          e.notice = {
            kind: "error",
            text: H(`error.${ee(o) ?? ""}`, D)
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
    const e = f`<h2>${u("contribution.card.title")}</h2>`;
    return this._loadError !== void 0 ? f`${e}<p class="error">${this._loadError}</p>` : this._loaded ? this._states.length === 0 ? f`${e}<p>${u("card.empty")}</p>` : f`${e}
      ${this._states.map((t, i) => this._renderState(t, i))}` : f`${e}<p>${u("card.loading")}</p>`;
  }
  _renderState(e, t) {
    const i = this._states.length > 1 ? f`<h3>${u("card.replication", { name: e.replication.name })}</h3>` : p;
    return f`<div class="replication" data-index=${t}>
      ${i} ${this._renderNotice(e)} ${this._renderEnabled(e)}
      ${this._renderPhysical(e)} ${this._renderTarget(e, t)}
      ${this._renderConfirmation(e)}
    </div>`;
  }
  _renderNotice(e) {
    const t = e.notice;
    return t === void 0 ? p : f`<div class="notice ${t.kind}">${t.text}</div>`;
  }
  _renderEnabled(e) {
    const t = this.hass, i = e.replication.switch, n = (i === void 0 ? void 0 : t?.states[i])?.state === "on";
    return f`<h3>${u("card.enabled")}</h3>
      <div class="row">
        <ha-switch
          .checked=${n}
          .disabled=${this._disabled || i === void 0}
          @change=${(o) => this._onEnabledChanged(e, o)}
        ></ha-switch>
        <span>${u(n ? "widget.on" : "widget.off")}</span>
      </div>
      ${this._isAdmin ? p : f`<p class="error">${u("card.readOnly")}</p>`}`;
  }
  _renderPhysical(e) {
    const t = e.payload?.physical_climate ?? "";
    return f`<h3>${u("card.physical")}</h3>
      <p class="value">${t === "" ? u("common.missing") : t}</p>
      <p>${u("card.physicalFrozen")}</p>`;
  }
  _renderTarget(e, t) {
    const i = e.errors[pi];
    return f`<div class="field">
      <ha-selector
        .hass=${this.hass}
        .label=${u("card.target")}
        .value=${e.value}
        .selector=${fi}
        .disabled=${this._disabled}
        @value-changed=${(s) => this._onTargetChanged(e, t, s)}
      ></ha-selector>
      ${i === void 0 ? p : f`<div class="error">
            ${H(`error.${i}`, D)}
          </div>`}
    </div>`;
  }
  _renderConfirmation(e) {
    const t = e.pending;
    if (t === void 0)
      return p;
    const i = this._nameOf(t);
    return f`<div class="notice error">
      ${u("card.confirm", { target: i })}
    </div>`;
  }
  /** The name the user reads for a climate, falling back to its entity id. */
  _nameOf(e) {
    const i = this.hass?.states[e]?.attributes.friendly_name;
    return typeof i == "string" && i !== "" ? i : e;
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
    const e = this._states.map((t, i) => ({ state: t, index: i })).filter((t) => t.state.pending !== void 0);
    return e.length === 0 ? f`<div class="card-actions"></div>` : f`<div class="card-actions">
      ${e.map(
      (t) => f`<button @click=${() => this._cancelPending(t.state)}>
            ${u("card.cancel")}
          </button>
          <button
            class="primary"
            ?disabled=${this._busy || !this._isAdmin}
            @click=${() => this._confirmTarget(t.state, t.index)}
          >
            ${u("card.confirmAction")}
          </button>`
    )}
    </div>`;
  }
};
V.styles = Be`
    /* The section sits where a native configuration section sits. The dashboard
       adds no frame around a plugin's contribution, so this element draws the
       padding a native section draws around its card. */
    :host {
      display: block;
      box-sizing: border-box;
      padding: 16px;
      color: var(--primary-text-color);
    }
    /* The frame is a ha-card, as in the native sections of the dashboard: the
       background, the border and the rounded corners are read from the tokens
       the dashboard gives its own cards, so a theme change reaches the section
       and the frame stays the frame of the tabs around it. The width is the one
       of a native section, up to a width that stays readable. A version of Home
       Assistant without ha-card still renders the content, only without the
       frame. */
    ha-card {
      display: block;
      max-width: 1240px;
      background: var(--ha-card-background, var(--card-background-color));
      border-width: var(--ha-card-border-width, 1px);
      border-style: solid;
      border-color: var(--ha-card-border-color, var(--divider-color));
      border-radius: var(--ha-card-border-radius, 8px);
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
let ne = V;
function A() {
  return u("common.missing");
}
function mi(r) {
  return typeof r == "number" && Number.isFinite(r);
}
function gi(r, e, t = 1) {
  if (!mi(r))
    return A();
  try {
    return new Intl.NumberFormat(e.locale?.language ?? e.language, {
      maximumFractionDigits: t
    }).format(r);
  } catch {
    return String(r);
  }
}
function He(r, e, t) {
  const i = gi(r, e, 1);
  return i === A() ? i : typeof t == "string" && t !== "" ? `${i} ${t}` : i;
}
function _i(r) {
  return r === void 0 ? A() : u(r ? "widget.on" : "widget.off");
}
function De(r) {
  return r === void 0 ? A() : se(`mode.${r}`) ?? r;
}
function ze(r) {
  if (r === void 0)
    return A();
  const e = r.split("_");
  let t = "";
  for (; e.length > 1; ) {
    const s = e[e.length - 1], n = s === void 0 ? void 0 : se(`preset.${s}`);
    if (n === void 0)
      break;
    t = `${n}${t}`, e.pop();
  }
  const i = e.join("_");
  return `${se(`preset.${i}`) ?? i}${t}`;
}
const W = class W extends P {
  constructor() {
    super(), this.thermostatId = "";
  }
  render() {
    const e = this.hass;
    if (e === void 0 || this.thermostatId === "")
      return f``;
    if (Qe(e) === void 0)
      return this._notice(u("widget.unavailable"));
    const i = ue(e, this.thermostatId);
    return i.length === 0 ? this._notice(u("widget.unavailable")) : f`
      <h2>${u("widget.title")}</h2>
      ${i.map((s) => this._replication(e, s))}
    `;
  }
  /** The explanation drawn in the same frame as the content it replaces. */
  _notice(e) {
    return f`<p>${e}</p>`;
  }
  _replication(e, t) {
    const i = Ie(e, t.physicalClimate), s = Ie(e, t.targetClimate);
    return f`
      <h3>${t.name}</h3>
      <dl class=${this.narrow ? "narrow" : p}>
        ${this._entry(u("widget.source"), this._climateLabel(e, i))}
        ${this._entry(u("widget.target"), this._climateLabel(e, s))}
        ${this._entry(u("widget.physicalMode"), this._available(i, De(i.mode)))}
        ${this._entry(u("widget.physicalPreset"), this._available(i, ze(i.preset)))}
        ${this._entry(u("widget.targetMode"), this._available(s, De(s.mode)))}
        ${this._entry(u("widget.targetPreset"), this._available(s, ze(s.preset)))}
        ${this._entry(
      u("widget.setpoint"),
      this._available(s, He(s.setpoint, e, s.unit))
    )}
        ${this._entry(
      u("widget.temperature"),
      this._available(s, He(s.temperature, e, s.unit))
    )}
        ${this._entry(u("widget.enabled"), _i(t.enabled))}
      </dl>
    `;
  }
  /** The name a climate is shown under: its friendly name, else its identifier. */
  _climateLabel(e, t) {
    if (t.entityId === "")
      return A();
    const i = e.states[t.entityId]?.attributes.friendly_name;
    return typeof i == "string" && i !== "" ? i : t.entityId;
  }
  /** Hide a value read off a climate that publishes nothing usable. */
  _available(e, t) {
    return e.available ? t : A();
  }
  _entry(e, t) {
    return f`<dt>${e}</dt><dd class=${t === A() ? "missing" : p}>${t}</dd>`;
  }
};
W.properties = {
  ...P.properties,
  thermostatId: { attribute: !1, type: String }
}, W.styles = Be`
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
let oe = W;
const te = "vtherm_climate_replication", Xe = "vtherm-replication-widget", et = "vtherm-replication-config";
function tt(r, e) {
  customElements.get(r) === void 0 && customElements.define(r, e);
}
tt(Xe, oe);
tt(et, ne);
_t({
  id: te,
  translations: G,
  contributions: {
    thermostat_widget: [
      {
        id: `${te}.widget.replications`,
        component: Xe,
        size: { columns: 1, rows: 2 },
        placement: { last: !0 },
        // A thermostat that no replication writes to must show no empty slot:
        // the condition is the target climate naming it.
        visible: ({ hass: r, thermostatId: e }) => Le(r, e)
      }
    ],
    thermostat_config: [
      {
        id: `${te}.config.replications`,
        title: "contribution.card.title",
        icon: "mdi:content-copy",
        group: wt.features,
        component: et,
        placement: { last: !0 },
        // The card owns its whole cycle, so the footer of the tab must not draw
        // a save button for settings it does not hold.
        save_actions: "component",
        // A thermostat that no replication writes to has nothing to configure.
        visible: ({ hass: r, thermostatId: e }) => Le(r, e)
      }
    ]
  }
});
