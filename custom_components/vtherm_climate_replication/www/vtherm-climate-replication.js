const xe = ["top_tab", "tab_page", "global_page", "global_widget", "general_config", "thermostat_config", "thermostat_widget"], ot = [1, 2, 3, "full"], at = [1, 2, 3];
class ct extends Error {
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
const dt = ["top_tab", "tab_page", "global_page", "general_config", "thermostat_config"], lt = ["tab_page", "global_page", "global_widget", "general_config", "thermostat_config", "thermostat_widget"], re = ["first", "last", "before", "after", "replace", "remove"], ht = ["order", "priority", "position", "weight"];
function A(r) {
  return typeof r == "object" && r !== null && !Array.isArray(r);
}
function E(r) {
  return typeof r == "string" && r.trim() !== "";
}
function _(r) {
  return typeof r == "string" ? JSON.stringify(r) : String(r);
}
function ut(r, e, t) {
  if (!A(r))
    return t.push({ path: e, message: "The placement must be an object with one form: first, last, before, after, replace or remove" }), !1;
  const i = Object.keys(r), s = i.filter((a) => !re.includes(a));
  for (const a of s)
    t.push({ path: `${e}.${a}`, message: `Unknown placement form '${a}', expected one of ${re.join(", ")}. A numeric order is not supported` });
  const n = i.filter((a) => re.includes(a));
  if (n.length !== 1)
    return t.push({ path: e, message: `A placement has exactly one form, found ${n.length === 0 ? "none" : n.join(" and ")}` }), !1;
  const o = n[0], h = r[o];
  return (o === "first" || o === "last") && h !== !0 ? (t.push({ path: `${e}.${o}`, message: `The value of '${o}' must be true, got ${_(h)}` }), !1) : o !== "first" && o !== "last" && !E(h) ? (t.push({ path: `${e}.${o}`, message: `The value of '${o}' must be the identifier of a contribution, got ${_(h)}` }), !1) : s.length === 0;
}
function Te(r, e, t, i) {
  e in r && !E(r[e]) && i.push({ path: `${t}.${e}`, message: `'${e}' must be a non-empty string, got ${_(r[e])}` });
}
function se(r, e, t, i, s) {
  E(r[e]) || i.push({ path: `${t}.${e}`, message: `'${e}' is required: ${s}` });
}
const V = ["general_config", "thermostat_config"];
function pt(r, e, t, i) {
  V.includes(r) ? e !== "component" && e !== "dashboard" && i.push({ path: t, message: `'save_actions' must be "component" or "dashboard", got ${_(e)}` }) : i.push({ path: t, message: `'save_actions' is only accepted by the contributions of ${V.join(" and ")}` });
}
function Se(r, e, t, i, s) {
  V.includes(r) ? s !== void 0 && i.push({ path: `${t}.${e}`, message: s }) : i.push({ path: `${t}.${e}`, message: `'${e}' is only accepted by the contributions of ${V.join(" and ")}` });
}
const Oe = ["global_widget", "thermostat_widget"], Ce = ["columns", "rows"];
function ft(r, e, t, i) {
  if (!Oe.includes(r)) {
    i.push({ path: t, message: `'size' is only accepted by the contributions of ${Oe.join(" and ")}` });
    return;
  }
  if (!A(e)) {
    i.push({ path: t, message: `'size' must be an object with 'columns' and 'rows', got ${_(e)}` });
    return;
  }
  for (const s of Object.keys(e).filter((n) => !Ce.includes(n)))
    i.push({ path: `${t}.${s}`, message: `Unknown key '${s}' of 'size', expected ${Ce.join(" or ")}` });
  "columns" in e && !ot.includes(e.columns) && i.push({ path: `${t}.columns`, message: `'columns' must be 1, 2, 3 or "full", got ${_(e.columns)}` }), "rows" in e && !at.includes(e.rows) && i.push({ path: `${t}.rows`, message: `'rows' must be 1, 2 or 3, got ${_(e.rows)}` });
}
function mt(r, e, t, i, s) {
  if (!A(t)) {
    s.push({ path: i, message: "A contribution must be an object" });
    return;
  }
  const n = `${r}.`, o = t.id;
  E(o) ? (!o.startsWith(n) || o.length === n.length) && s.push({ path: `${i}.id`, message: `The identifier ${_(o)} must start with the identifier of the plugin and a dot, followed by a name (${n}<name>)` }) : s.push({ path: `${i}.id`, message: "'id' is required and must be a non-empty string" });
  for (const a of ht)
    a in t && s.push({ path: `${i}.${a}`, message: "A numeric order is not supported, declare the position with 'placement'" });
  let h = !1;
  return "placement" in t && (ut(t.placement, `${i}.placement`, s), h = A(t.placement) && "remove" in t.placement), "on_missing" in t && t.on_missing !== "last" && t.on_missing !== "skip" && s.push({ path: `${i}.on_missing`, message: `'on_missing' must be "last" or "skip", got ${_(t.on_missing)}` }), "visible" in t && typeof t.visible != "function" && s.push({ path: `${i}.visible`, message: "'visible' must be a function" }), h || (dt.includes(e) && se(t, "title", i, s, "the key of the title in the translation catalog of the plugin"), lt.includes(e) && se(t, "component", i, s, "the tag name of the custom element"), e === "tab_page" && se(t, "tab", i, s, "the identifier of the top tab where the entry is shown"), e === "top_tab" && "zone" in t && t.zone !== "start" && t.zone !== "end" && s.push({ path: `${i}.zone`, message: `'zone' must be "start" or "end", got ${_(t.zone)}` }), "save_actions" in t && pt(e, t.save_actions, `${i}.save_actions`, s), "status" in t && Se(e, "status", i, s, typeof t.status == "function" ? void 0 : "'status' must be a function"), "feature" in t && Se(e, "feature", i, s, E(t.feature) ? void 0 : "'feature' must be a non-empty string: the key of the value that turns the feature on"), "size" in t && ft(e, t.size, `${i}.size`, s), Te(t, "icon", i, s), Te(t, "group", i, s)), E(o) ? o : void 0;
}
function gt(r) {
  const e = [];
  if (!A(r))
    return [{ path: "definition", message: "The definition must be an object with an 'id' and 'contributions'" }];
  const t = r.id;
  E(t) || e.push({ path: "id", message: "'id' is required and must be a non-empty string" });
  const i = r.translations;
  (!A(i) || !A(i.english)) && e.push({ path: "translations", message: "'translations' is required and must be made with defineTranslations: a plugin needs at least an English catalog" });
  const s = r.contributions;
  if (!A(s))
    return e.push({ path: "contributions", message: "'contributions' is required and must be an object with the contributions by hook" }), e;
  for (const [n, o] of Object.entries(s)) {
    if (!xe.includes(n)) {
      e.push({ path: `contributions.${n}`, message: `Unknown hook '${n}', expected one of ${xe.join(", ")}` });
      continue;
    }
    if (!Array.isArray(o)) {
      e.push({ path: `contributions.${n}`, message: "The contributions of a hook must be a list" });
      continue;
    }
    const h = /* @__PURE__ */ new Map();
    o.forEach((a, l) => {
      const d = `contributions.${n}[${l}]`, u = mt(E(t) ? t : "", n, a, d, e);
      if (u !== void 0) {
        const m = h.get(u);
        m !== void 0 ? e.push({ path: `${d}.id`, message: `The identifier ${_(u)} is already used by contributions.${n}[${m}]` }) : h.set(u, l);
      }
    });
  }
  return e;
}
function _t(r) {
  const e = gt(r);
  if (e.length > 0)
    throw new ct(e);
}
class $t extends Error {
  constructor() {
    super("The Versatile Thermostat dashboard was not found in this page: window.VThermUiPluginRegistry is missing. A plugin module must be loaded by the dashboard."), this.name = "DashboardNotFoundError";
  }
}
const yt = "VThermUiPluginRegistry";
function bt() {
  const r = globalThis[yt];
  if (r === void 0)
    throw new $t();
  return r;
}
function vt(r) {
  _t(r), bt().register(r);
}
function oe(r) {
  return r.trim().toLowerCase().replace(/_/g, "-");
}
function Pe(r) {
  const e = oe(r), t = e.split("-")[0] ?? e;
  return [...new Set([e, t, "en"].filter((i) => i !== ""))];
}
function wt(r) {
  return typeof r == "function";
}
function At(r) {
  const e = Object.keys(r), t = r.default, i = Object.prototype.toString.call(r) === "[object Module]" && "default" in r, s = e.length === 1 && e[0] === "default" && typeof t == "object" && t !== null && typeof t.other != "string";
  return i || s ? t : r;
}
function Et(r, e, t) {
  const i = new Intl.PluralRules(e).select(t);
  return r[i] ?? r.other;
}
function xt(r, e = {}) {
  const t = /* @__PURE__ */ new Map([["en", r]]), i = /* @__PURE__ */ new Map();
  for (const [l, d] of Object.entries(e))
    wt(d) ? i.set(oe(l), d) : t.set(oe(l), d);
  const s = [], n = /* @__PURE__ */ new Set();
  let o = "en";
  const h = (l) => {
    const d = `${l.code}|${l.language}|${l.key}|${l.detail ?? ""}`;
    n.has(d) || (n.add(d), s.push(l));
  }, a = (l, d, u = {}) => {
    const m = Pe(l);
    for (const g of m) {
      const b = t.get(g)?.[d];
      if (b === void 0)
        continue;
      g === "en" && m.some((v) => v !== "en" && t.has(v)) && h({ code: "fallback", language: l, key: d });
      let ie;
      if (typeof b == "string")
        ie = b;
      else {
        const v = u.count;
        typeof v != "number" && h({ code: "missing_param", language: l, key: d, detail: "count" }), ie = Et(b, g, typeof v == "number" ? v : Number.NaN);
      }
      return ie.replace(/\{(\w+)\}/g, (v, Ae) => {
        const Ee = u[Ae];
        return Ee === void 0 ? (h({ code: "missing_param", language: l, key: d, detail: Ae }), v) : String(Ee);
      });
    }
    return h({ code: "missing_key", language: l, key: d }), d;
  };
  return {
    english: r,
    catalogs: e,
    t: (l, d) => a(o, l, d),
    get language() {
      return o;
    },
    async setLanguage(l) {
      o = l, await Promise.all(Pe(l).filter((d) => i.has(d) && !t.has(d)).map(async (d) => {
        try {
          const u = await i.get(d)();
          t.set(d, At(u));
        } catch (u) {
          i.delete(d), h({ code: "load_failed", language: d, key: "", detail: u instanceof Error ? u.message : String(u) });
        }
      }));
    },
    resolve: a,
    get warnings() {
      return s;
    }
  };
}
const Tt = {
  features: "core:features"
}, St = "versatile_thermostat", Re = Object.freeze({ deviceId: void 0, entities: Object.freeze([]), climate: void 0, byKey: Object.freeze({}) });
function Ot(r, e) {
  const t = r.devices, i = r.entities;
  if (t === void 0 || i === void 0 || typeof e != "string" || e === "")
    return Re;
  const s = Object.values(t).find((a) => (a.identifiers ?? []).some((l) => l[0] === St && l[1] === e));
  if (s === void 0)
    return Re;
  const n = [], o = {};
  let h;
  for (const a of Object.values(i)) {
    if (a.device_id !== s.id)
      continue;
    const l = a.entity_id.slice(0, Math.max(0, a.entity_id.indexOf("."))), d = typeof a.translation_key == "string" && a.translation_key !== "" ? a.translation_key : void 0;
    n.push({ entityId: a.entity_id, domain: l, translationKey: d, platform: a.platform }), d !== void 0 && !(d in o) && (o[d] = a.entity_id), l === "climate" && h === void 0 && (h = a.entity_id);
  }
  return { deviceId: s.id, entities: n, climate: h, byKey: o };
}
const Ct = ["sensor", "binary_sensor"];
function Ne(r) {
  const e = r.domains ?? [], t = r.device_classes ?? [];
  if (t.length === 0)
    return e.length === 0 ? void 0 : [{ domain: [...e] }];
  const i = r.device_class_domains ?? Ct, s = e.length === 0 ? [...i] : e.filter((o) => i.includes(o)), n = e.filter((o) => !i.includes(o));
  return [
    ...s.length === 0 ? [] : [{ domain: s, device_class: [...t] }],
    ...n.length === 0 ? [] : [{ domain: n }]
  ];
}
function N(r, e) {
  return e === void 0 ? {} : { [r]: e };
}
function Pt(r) {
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
      return { entity: { ...N("filter", Ne(r)) } };
    case "entity_list":
      return { entity: { multiple: !0, reorder: r.reorder ?? !0, ...N("filter", Ne(r)) } };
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
const q = globalThis, ue = q.ShadowRoot && (q.ShadyCSS === void 0 || q.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, pe = /* @__PURE__ */ Symbol(), Ue = /* @__PURE__ */ new WeakMap();
let We = class {
  constructor(e, t, i) {
    if (this._$cssResult$ = !0, i !== pe) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (ue && e === void 0) {
      const i = t !== void 0 && t.length === 1;
      i && (e = Ue.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), i && Ue.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const Rt = (r) => new We(typeof r == "string" ? r : r + "", void 0, pe), fe = (r, ...e) => {
  const t = r.length === 1 ? r[0] : e.reduce((i, s, n) => i + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + r[n + 1], r[0]);
  return new We(t, r, pe);
}, Nt = (r, e) => {
  if (ue) r.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const i = document.createElement("style"), s = q.litNonce;
    s !== void 0 && i.setAttribute("nonce", s), i.textContent = t.cssText, r.appendChild(i);
  }
}, ke = ue ? (r) => r : (r) => r instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const i of e.cssRules) t += i.cssText;
  return Rt(t);
})(r) : r;
const { is: Ut, defineProperty: kt, getOwnPropertyDescriptor: It, getOwnPropertyNames: Mt, getOwnPropertySymbols: Lt, getPrototypeOf: Ht } = Object, ee = globalThis, Ie = ee.trustedTypes, jt = Ie ? Ie.emptyScript : "", Dt = ee.reactiveElementPolyfillSupport, I = (r, e) => r, ae = { toAttribute(r, e) {
  switch (e) {
    case Boolean:
      r = r ? jt : null;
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
} }, Ye = (r, e) => !Ut(r, e), Me = { attribute: !0, type: String, converter: ae, reflect: !1, useDefault: !1, hasChanged: Ye };
Symbol.metadata ??= /* @__PURE__ */ Symbol("metadata"), ee.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
let P = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ??= []).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = Me) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const i = /* @__PURE__ */ Symbol(), s = this.getPropertyDescriptor(e, i, t);
      s !== void 0 && kt(this.prototype, e, s);
    }
  }
  static getPropertyDescriptor(e, t, i) {
    const { get: s, set: n } = It(this.prototype, e) ?? { get() {
      return this[t];
    }, set(o) {
      this[t] = o;
    } };
    return { get: s, set(o) {
      const h = s?.call(this);
      n?.call(this, o), this.requestUpdate(e, h, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? Me;
  }
  static _$Ei() {
    if (this.hasOwnProperty(I("elementProperties"))) return;
    const e = Ht(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(I("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(I("properties"))) {
      const t = this.properties, i = [...Mt(t), ...Lt(t)];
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
      for (const s of i) t.unshift(ke(s));
    } else e !== void 0 && t.push(ke(e));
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
    return Nt(e, this.constructor.elementStyles), e;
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
      const n = (i.converter?.toAttribute !== void 0 ? i.converter : ae).toAttribute(t, i.type);
      this._$Em = e, n == null ? this.removeAttribute(s) : this.setAttribute(s, n), this._$Em = null;
    }
  }
  _$AK(e, t) {
    const i = this.constructor, s = i._$Eh.get(e);
    if (s !== void 0 && this._$Em !== s) {
      const n = i.getPropertyOptions(s), o = typeof n.converter == "function" ? { fromAttribute: n.converter } : n.converter?.fromAttribute !== void 0 ? n.converter : ae;
      this._$Em = s;
      const h = o.fromAttribute(t, n.type);
      this[s] = h ?? this._$Ej?.get(s) ?? h, this._$Em = null;
    }
  }
  requestUpdate(e, t, i, s = !1, n) {
    if (e !== void 0) {
      const o = this.constructor;
      if (s === !1 && (n = this[e]), i ??= o.getPropertyOptions(e), !((i.hasChanged ?? Ye)(n, t) || i.useDefault && i.reflect && n === this._$Ej?.get(e) && !this.hasAttribute(o._$Eu(e, i)))) return;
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
        const { wrapped: o } = n, h = this[s];
        o !== !0 || this._$AL.has(s) || h === void 0 || this.C(s, void 0, n, h);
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
P.elementStyles = [], P.shadowRootOptions = { mode: "open" }, P[I("elementProperties")] = /* @__PURE__ */ new Map(), P[I("finalized")] = /* @__PURE__ */ new Map(), Dt?.({ ReactiveElement: P }), (ee.reactiveElementVersions ??= []).push("2.1.2");
const me = globalThis, Le = (r) => r, F = me.trustedTypes, He = F ? F.createPolicy("lit-html", { createHTML: (r) => r }) : void 0, Ze = "$lit$", w = `lit$${Math.random().toFixed(9).slice(2)}$`, Je = "?" + w, zt = `<${Je}>`, S = document, L = () => S.createComment(""), H = (r) => r === null || typeof r != "object" && typeof r != "function", ge = Array.isArray, Bt = (r) => ge(r) || typeof r?.[Symbol.iterator] == "function", ne = `[ 	
\f\r]`, U = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, je = /-->/g, De = />/g, x = RegExp(`>|${ne}(?:([^\\s"'>=/]+)(${ne}*=${ne}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), ze = /'/g, Be = /"/g, Qe = /^(?:script|style|textarea|title)$/i, qt = (r) => (e, ...t) => ({ _$litType$: r, strings: e, values: t }), p = qt(1), $ = /* @__PURE__ */ Symbol.for("lit-noChange"), f = /* @__PURE__ */ Symbol.for("lit-nothing"), qe = /* @__PURE__ */ new WeakMap(), T = S.createTreeWalker(S, 129);
function Xe(r, e) {
  if (!ge(r) || !r.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return He !== void 0 ? He.createHTML(e) : e;
}
const Gt = (r, e) => {
  const t = r.length - 1, i = [];
  let s, n = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", o = U;
  for (let h = 0; h < t; h++) {
    const a = r[h];
    let l, d, u = -1, m = 0;
    for (; m < a.length && (o.lastIndex = m, d = o.exec(a), d !== null); ) m = o.lastIndex, o === U ? d[1] === "!--" ? o = je : d[1] !== void 0 ? o = De : d[2] !== void 0 ? (Qe.test(d[2]) && (s = RegExp("</" + d[2], "g")), o = x) : d[3] !== void 0 && (o = x) : o === x ? d[0] === ">" ? (o = s ?? U, u = -1) : d[1] === void 0 ? u = -2 : (u = o.lastIndex - d[2].length, l = d[1], o = d[3] === void 0 ? x : d[3] === '"' ? Be : ze) : o === Be || o === ze ? o = x : o === je || o === De ? o = U : (o = x, s = void 0);
    const g = o === x && r[h + 1].startsWith("/>") ? " " : "";
    n += o === U ? a + zt : u >= 0 ? (i.push(l), a.slice(0, u) + Ze + a.slice(u) + w + g) : a + w + (u === -2 ? h : g);
  }
  return [Xe(r, n + (r[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), i];
};
class j {
  constructor({ strings: e, _$litType$: t }, i) {
    let s;
    this.parts = [];
    let n = 0, o = 0;
    const h = e.length - 1, a = this.parts, [l, d] = Gt(e, t);
    if (this.el = j.createElement(l, i), T.currentNode = this.el.content, t === 2 || t === 3) {
      const u = this.el.content.firstChild;
      u.replaceWith(...u.childNodes);
    }
    for (; (s = T.nextNode()) !== null && a.length < h; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const u of s.getAttributeNames()) if (u.endsWith(Ze)) {
          const m = d[o++], g = s.getAttribute(u).split(w), b = /([.?@])?(.*)/.exec(m);
          a.push({ type: 1, index: n, name: b[2], strings: g, ctor: b[1] === "." ? Ft : b[1] === "?" ? Kt : b[1] === "@" ? Wt : te }), s.removeAttribute(u);
        } else u.startsWith(w) && (a.push({ type: 6, index: n }), s.removeAttribute(u));
        if (Qe.test(s.tagName)) {
          const u = s.textContent.split(w), m = u.length - 1;
          if (m > 0) {
            s.textContent = F ? F.emptyScript : "";
            for (let g = 0; g < m; g++) s.append(u[g], L()), T.nextNode(), a.push({ type: 2, index: ++n });
            s.append(u[m], L());
          }
        }
      } else if (s.nodeType === 8) if (s.data === Je) a.push({ type: 2, index: n });
      else {
        let u = -1;
        for (; (u = s.data.indexOf(w, u + 1)) !== -1; ) a.push({ type: 7, index: n }), u += w.length - 1;
      }
      n++;
    }
  }
  static createElement(e, t) {
    const i = S.createElement("template");
    return i.innerHTML = e, i;
  }
}
function R(r, e, t = r, i) {
  if (e === $) return e;
  let s = i !== void 0 ? t._$Co?.[i] : t._$Cl;
  const n = H(e) ? void 0 : e._$litDirective$;
  return s?.constructor !== n && (s?._$AO?.(!1), n === void 0 ? s = void 0 : (s = new n(r), s._$AT(r, t, i)), i !== void 0 ? (t._$Co ??= [])[i] = s : t._$Cl = s), s !== void 0 && (e = R(r, s._$AS(r, e.values), s, i)), e;
}
class Vt {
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
    T.currentNode = s;
    let n = T.nextNode(), o = 0, h = 0, a = i[0];
    for (; a !== void 0; ) {
      if (o === a.index) {
        let l;
        a.type === 2 ? l = new D(n, n.nextSibling, this, e) : a.type === 1 ? l = new a.ctor(n, a.name, a.strings, this, e) : a.type === 6 && (l = new Yt(n, this, e)), this._$AV.push(l), a = i[++h];
      }
      o !== a?.index && (n = T.nextNode(), o++);
    }
    return T.currentNode = S, s;
  }
  p(e) {
    let t = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(e, i, t), t += i.strings.length - 2) : i._$AI(e[t])), t++;
  }
}
class D {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(e, t, i, s) {
    this.type = 2, this._$AH = f, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = i, this.options = s, this._$Cv = s?.isConnected ?? !0;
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
    e = R(this, e, t), H(e) ? e === f || e == null || e === "" ? (this._$AH !== f && this._$AR(), this._$AH = f) : e !== this._$AH && e !== $ && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : Bt(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== f && H(this._$AH) ? this._$AA.nextSibling.data = e : this.T(S.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    const { values: t, _$litType$: i } = e, s = typeof i == "number" ? this._$AC(e) : (i.el === void 0 && (i.el = j.createElement(Xe(i.h, i.h[0]), this.options)), i);
    if (this._$AH?._$AD === s) this._$AH.p(t);
    else {
      const n = new Vt(s, this), o = n.u(this.options);
      n.p(t), this.T(o), this._$AH = n;
    }
  }
  _$AC(e) {
    let t = qe.get(e.strings);
    return t === void 0 && qe.set(e.strings, t = new j(e)), t;
  }
  k(e) {
    ge(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let i, s = 0;
    for (const n of e) s === t.length ? t.push(i = new D(this.O(L()), this.O(L()), this, this.options)) : i = t[s], i._$AI(n), s++;
    s < t.length && (this._$AR(i && i._$AB.nextSibling, s), t.length = s);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    for (this._$AP?.(!1, !0, t); e !== this._$AB; ) {
      const i = Le(e).nextSibling;
      Le(e).remove(), e = i;
    }
  }
  setConnected(e) {
    this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
  }
}
class te {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, i, s, n) {
    this.type = 1, this._$AH = f, this._$AN = void 0, this.element = e, this.name = t, this._$AM = s, this.options = n, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = f;
  }
  _$AI(e, t = this, i, s) {
    const n = this.strings;
    let o = !1;
    if (n === void 0) e = R(this, e, t, 0), o = !H(e) || e !== this._$AH && e !== $, o && (this._$AH = e);
    else {
      const h = e;
      let a, l;
      for (e = n[0], a = 0; a < n.length - 1; a++) l = R(this, h[i + a], t, a), l === $ && (l = this._$AH[a]), o ||= !H(l) || l !== this._$AH[a], l === f ? e = f : e !== f && (e += (l ?? "") + n[a + 1]), this._$AH[a] = l;
    }
    o && !s && this.j(e);
  }
  j(e) {
    e === f ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class Ft extends te {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === f ? void 0 : e;
  }
}
class Kt extends te {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== f);
  }
}
class Wt extends te {
  constructor(e, t, i, s, n) {
    super(e, t, i, s, n), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = R(this, e, t, 0) ?? f) === $) return;
    const i = this._$AH, s = e === f && i !== f || e.capture !== i.capture || e.once !== i.once || e.passive !== i.passive, n = e !== f && (i === f || s);
    s && this.element.removeEventListener(this.name, this, i), n && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class Yt {
  constructor(e, t, i) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    R(this, e);
  }
}
const Zt = me.litHtmlPolyfillSupport;
Zt?.(j, D), (me.litHtmlVersions ??= []).push("3.3.3");
const Jt = (r, e, t) => {
  const i = t?.renderBefore ?? e;
  let s = i._$litPart$;
  if (s === void 0) {
    const n = t?.renderBefore ?? null;
    i._$litPart$ = s = new D(e.insertBefore(L(), n), n, void 0, t ?? {});
  }
  return s._$AI(r), s;
};
const _e = globalThis;
let M = class extends P {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    const e = super.createRenderRoot();
    return this.renderOptions.renderBefore ??= e.firstChild, e;
  }
  update(e) {
    const t = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Jt(t, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(!0);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(!1);
  }
  render() {
    return $;
  }
};
M._$litElement$ = !0, M.finalized = !0, _e.litElementHydrateSupport?.({ LitElement: M });
const Qt = _e.litElementPolyfillSupport;
Qt?.({ LitElement: M });
(_e.litElementVersions ??= []).push("4.2.2");
const et = {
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
  // -- The global widget of the Dashboard > Overview page ---
  "overview.title": "Replications",
  "overview.empty": "No replication is configured yet.",
  "overview.unavailable": "The replications are not readable yet: the devices of Home Assistant are not available.",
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
}, Xt = {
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
  // -- The global widget of the Dashboard > Overview page ---
  "overview.title": "Réplications",
  "overview.empty": "Aucune réplication n'est encore configurée.",
  "overview.unavailable": "Les réplications ne sont pas encore lisibles : les appareils de Home Assistant ne sont pas disponibles.",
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
}, K = xt(et, { fr: Xt }), c = K.t;
function tt(r) {
  return Object.hasOwn(et, r);
}
function ce(r) {
  return tt(r) ? c(r) : void 0;
}
function k(r, e) {
  return tt(r) ? c(r) : c(e);
}
const ve = class ve extends M {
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
    e === void 0 || e === K.language || K.setLanguage(e).then(() => {
      this.requestUpdate();
    });
  }
};
ve.properties = {
  hass: { attribute: !1 },
  narrow: { attribute: !1, type: Boolean }
};
let O = ve;
const ei = "vtherm_climate_replication/target/get", ti = "vtherm_climate_replication/target/save";
async function ii(r, e) {
  return r.callWS({
    type: ei,
    entry_id: e
  });
}
async function ri(r, e, t) {
  return r.callWS({
    type: ti,
    entry_id: e,
    target_climate: t
  });
}
function G(r) {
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
const si = "vtherm_climate_replication", ni = "replication", oi = "physical_climate", ai = "target_climate", ci = ["unavailable", "unknown"];
function di(r, e) {
  try {
    return Ot(r, e);
  } catch {
    return { deviceId: void 0, entities: [], climate: void 0, byKey: {} };
  }
}
function li(r, e) {
  return di(r, e).climate;
}
function Ge(r) {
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
function W(r, e) {
  if (e === void 0 || e === "")
    return Ge(e ?? "");
  const t = r.states[e];
  if (t === void 0 || ci.includes(t.state))
    return Ge(e);
  const i = t.attributes;
  return {
    entityId: e,
    available: !0,
    mode: t.state,
    preset: Y(i, "preset"),
    setpoint: Fe(i, "temperature"),
    temperature: Fe(i, "current_temperature"),
    unit: Y(i, "temperature_unit") ?? r.config?.unit_system?.temperature
  };
}
function hi(r) {
  if (r !== void 0) {
    if (r.state === "on")
      return !0;
    if (r.state === "off")
      return !1;
  }
}
function ui(r) {
  for (const e of r ?? [])
    if (e[0] === si && e[1] !== "")
      return e[1];
}
function it(r, e, t) {
  const i = r.entities;
  if (i === void 0)
    return;
  const s = `${t}.`;
  let n;
  for (const o of Object.values(i))
    if (!(o.device_id !== e || !o.entity_id.startsWith(s))) {
      if (o.translation_key === ni)
        return o.entity_id;
      n === void 0 && (n = o.entity_id);
    }
  return n;
}
function pi(r, e) {
  return it(r, e, "sensor");
}
function fi(r, e) {
  return it(r, e, "switch");
}
function mi(r, e, t, i) {
  if (typeof e == "string" && e !== "")
    return e;
  const s = t === void 0 ? void 0 : r.states[t]?.attributes.friendly_name;
  return typeof s == "string" && s !== "" ? s : i;
}
function $e(r) {
  const e = r.devices;
  if (e === void 0 || r.entities === void 0)
    return;
  const t = [];
  for (const i of Object.values(e)) {
    const s = ui(i.identifiers);
    if (s === void 0)
      continue;
    const n = pi(r, i.id), o = n === void 0 ? void 0 : r.states[n];
    t.push({
      entryId: s,
      name: mi(r, i.name, n, s),
      sensor: n,
      switch: fi(r, i.id),
      physicalClimate: Y(o?.attributes, oi),
      targetClimate: Y(o?.attributes, ai),
      enabled: hi(o)
    });
  }
  return t.sort(
    (i, s) => i.name.localeCompare(s.name, r.language)
  );
}
function ye(r, e) {
  if (e === "")
    return [];
  const t = li(r, e);
  return t === void 0 ? [] : ($e(r) ?? []).filter((s) => s.targetClimate === t);
}
function Ve(r, e) {
  return ye(r, e).length > 0;
}
function gi(r) {
  if (r === void 0)
    return !1;
  const e = r.trim();
  return e !== "" && Number.isFinite(Number(e));
}
function Fe(r, e) {
  const t = r?.[e];
  if (typeof t == "number" && Number.isFinite(t))
    return t;
  if (typeof t == "string" && gi(t))
    return Number(t);
}
function Y(r, e) {
  const t = r?.[e];
  if (typeof t == "string" && t !== "")
    return t;
}
const z = "error.unknown", _i = "target_climate", $i = Pt({
  type: "entity",
  domains: ["climate"]
}), Q = class Q extends O {
  constructor() {
    super(), this._states = [], this._loaded = !1, this._reading = !1, this._busy = !1, this._loadIfNeeded = async () => {
      this.hass === void 0 || this._reading || this._loadedThermostatId !== this.thermostatId && await this._load();
    }, this._load = async () => {
      const e = this.hass;
      e !== void 0 && (this._reading = !0, this._loadError = void 0, this._states = ye(e, this.thermostatId).map((t) => ({
        replication: t,
        payload: void 0,
        value: "",
        errors: {},
        notice: void 0,
        pending: void 0
      })), this.requestUpdate(), await Promise.all(
        this._states.map(async (t) => {
          try {
            const i = await ii(e, t.replication.entryId);
            t.payload = i, t.value = i.target_climate;
          } catch (i) {
            this._loadError = k(
              `error.${G(i) ?? ""}`,
              z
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
            text: c(t ? "card.enabledDone" : "card.disabledDone")
          };
        } catch (n) {
          e.notice = {
            kind: "error",
            text: k(`error.${G(n) ?? ""}`, z)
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
          const o = await ri(i, n, s);
          e.payload = o, this._states[t] = e, o.saved ? (e.errors = {}, e.pending = void 0, e.value = o.target_climate, e.notice = { kind: "success", text: c("card.targetSaved") }) : (e.pending = void 0, e.errors = o.errors);
        } catch (o) {
          e.notice = {
            kind: "error",
            text: k(`error.${G(o) ?? ""}`, z)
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
    return this.hass === void 0 ? f : p`<ha-card>
      <div class="card-content">${this._renderBody()}</div>
      ${this._renderActions()}
    </ha-card>`;
  }
  _renderBody() {
    const e = p`<h2>${c("contribution.card.title")}</h2>`;
    return this._loadError !== void 0 ? p`${e}<p class="error">${this._loadError}</p>` : this._loaded ? this._states.length === 0 ? p`${e}<p>${c("card.empty")}</p>` : p`${e}
      ${this._states.map((t, i) => this._renderState(t, i))}` : p`${e}<p>${c("card.loading")}</p>`;
  }
  _renderState(e, t) {
    const i = this._states.length > 1 ? p`<h3>${c("card.replication", { name: e.replication.name })}</h3>` : f;
    return p`<div class="replication" data-index=${t}>
      ${i} ${this._renderNotice(e)} ${this._renderEnabled(e)}
      ${this._renderPhysical(e)} ${this._renderTarget(e, t)}
      ${this._renderConfirmation(e)}
    </div>`;
  }
  _renderNotice(e) {
    const t = e.notice;
    return t === void 0 ? f : p`<div class="notice ${t.kind}">${t.text}</div>`;
  }
  _renderEnabled(e) {
    const t = this.hass, i = e.replication.switch, n = (i === void 0 ? void 0 : t?.states[i])?.state === "on";
    return p`<h3>${c("card.enabled")}</h3>
      <div class="row">
        <ha-switch
          .checked=${n}
          .disabled=${this._disabled || i === void 0}
          @change=${(o) => this._onEnabledChanged(e, o)}
        ></ha-switch>
        <span>${c(n ? "widget.on" : "widget.off")}</span>
      </div>
      ${this._isAdmin ? f : p`<p class="error">${c("card.readOnly")}</p>`}`;
  }
  _renderPhysical(e) {
    const t = e.payload?.physical_climate ?? "";
    return p`<h3>${c("card.physical")}</h3>
      <p class="value">${t === "" ? c("common.missing") : t}</p>
      <p>${c("card.physicalFrozen")}</p>`;
  }
  _renderTarget(e, t) {
    const i = e.errors[_i];
    return p`<div class="field">
      <ha-selector
        .hass=${this.hass}
        .label=${c("card.target")}
        .value=${e.value}
        .selector=${$i}
        .disabled=${this._disabled}
        @value-changed=${(s) => this._onTargetChanged(e, t, s)}
      ></ha-selector>
      ${i === void 0 ? f : p`<div class="error">
            ${k(`error.${i}`, z)}
          </div>`}
    </div>`;
  }
  _renderConfirmation(e) {
    const t = e.pending;
    if (t === void 0)
      return f;
    const i = this._nameOf(t);
    return p`<div class="notice error">
      ${c("card.confirm", { target: i })}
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
      return p`<div class="card-actions">
        <button class="primary" @click=${this._load}>${c("card.retry")}</button>
      </div>`;
    const e = this._states.map((t, i) => ({ state: t, index: i })).filter((t) => t.state.pending !== void 0);
    return e.length === 0 ? p`<div class="card-actions"></div>` : p`<div class="card-actions">
      ${e.map(
      (t) => p`<button @click=${() => this._cancelPending(t.state)}>
            ${c("card.cancel")}
          </button>
          <button
            class="primary"
            ?disabled=${this._busy || !this._isAdmin}
            @click=${() => this._confirmTarget(t.state, t.index)}
          >
            ${c("card.confirmAction")}
          </button>`
    )}
    </div>`;
  }
};
Q.styles = fe`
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
  `, Q.properties = {
  ...O.properties,
  thermostatId: { attribute: !1, type: String }
};
let de = Q;
const C = { ATTRIBUTE: 1, PROPERTY: 3, BOOLEAN_ATTRIBUTE: 4 }, yi = (r) => (...e) => ({ _$litDirective$: r, values: e });
class bi {
  constructor(e) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(e, t, i) {
    this._$Ct = e, this._$AM = t, this._$Ci = i;
  }
  _$AS(e, t) {
    return this.update(e, t);
  }
  update(e, t) {
    return this.render(...t);
  }
}
const vi = (r) => r.strings === void 0, wi = {}, Ai = (r, e = wi) => r._$AH = e;
const Ei = yi(class extends bi {
  constructor(r) {
    if (super(r), r.type !== C.PROPERTY && r.type !== C.ATTRIBUTE && r.type !== C.BOOLEAN_ATTRIBUTE) throw Error("The `live` directive is not allowed on child or event bindings");
    if (!vi(r)) throw Error("`live` bindings can only contain a single expression");
  }
  render(r) {
    return r;
  }
  update(r, [e]) {
    if (e === $ || e === f) return e;
    const t = r.element, i = r.name;
    if (r.type === C.PROPERTY) {
      if (e === t[i]) return $;
    } else if (r.type === C.BOOLEAN_ATTRIBUTE) {
      if (!!e === t.hasAttribute(i)) return $;
    } else if (r.type === C.ATTRIBUTE && t.getAttribute(i) === e + "") return $;
    return Ai(r), e;
  }
});
function y() {
  return c("common.missing");
}
function xi(r) {
  return typeof r == "number" && Number.isFinite(r);
}
function Ti(r, e, t = 1) {
  if (!xi(r))
    return y();
  try {
    return new Intl.NumberFormat(e.locale?.language ?? e.language, {
      maximumFractionDigits: t
    }).format(r);
  } catch {
    return String(r);
  }
}
function Z(r, e, t) {
  const i = Ti(r, e, 1);
  return i === y() ? i : typeof t == "string" && t !== "" ? `${i} ${t}` : i;
}
function Si(r) {
  return r === void 0 ? y() : c(r ? "widget.on" : "widget.off");
}
function J(r) {
  return r === void 0 ? y() : ce(`mode.${r}`) ?? r;
}
function Ke(r) {
  if (r === void 0)
    return y();
  const e = r.split("_");
  let t = "";
  for (; e.length > 1; ) {
    const s = e[e.length - 1], n = s === void 0 ? void 0 : ce(`preset.${s}`);
    if (n === void 0)
      break;
    t = `${n}${t}`, e.pop();
  }
  const i = e.join("_");
  return `${ce(`preset.${i}`) ?? i}${t}`;
}
const Oi = "error.unknown", we = class we extends O {
  constructor() {
    super(...arguments), this._pending = /* @__PURE__ */ new Set(), this._errors = /* @__PURE__ */ new Map(), this._onEnabledChanged = (e, t) => {
      t.stopPropagation();
      const i = t.target.checked === !0;
      this._setEnabled(e, i);
    }, this._setEnabled = async (e, t) => {
      const i = this.hass, s = e.switch;
      if (i === void 0 || s === void 0 || !this._isAdmin)
        return;
      const n = e.entryId;
      if (!this._pending.has(n)) {
        this._pending.add(n), this._errors.delete(n), this.requestUpdate();
        try {
          await i.callService("switch", t ? "turn_on" : "turn_off", {
            entity_id: s
          });
        } catch (o) {
          this._errors.set(
            n,
            k(`error.${G(o) ?? ""}`, Oi)
          );
        } finally {
          this._pending.delete(n), this.requestUpdate();
        }
      }
    };
  }
  /** Whether this account may write. A refusal is drawn rather than hidden. */
  get _isAdmin() {
    return this.hass?.user?.is_admin === !0;
  }
  render() {
    const e = this.hass;
    return e === void 0 ? f : p`<h2>${c("overview.title")}</h2>
      ${this._body(e)}`;
  }
  _body(e) {
    const t = $e(e);
    if (t === void 0)
      return this._notice(c("overview.unavailable"));
    if (t.length === 0)
      return this._notice(c("overview.empty"));
    const i = this._isAdmin ? f : p`<p class="error">${c("card.readOnly")}</p>`;
    return p`${i}
      <div class="table${this.narrow ? " narrow" : ""}">
        <table>
          <thead>
            <tr>
              <th>${c("widget.source")}</th>
              <th>${c("widget.target")}</th>
              <th>${c("widget.setpoint")}</th>
              <th>${c("widget.temperature")}</th>
              <th>${c("widget.physicalMode")}</th>
              <th>${c("widget.targetMode")}</th>
              <th>${c("widget.enabled")}</th>
            </tr>
          </thead>
          <tbody>
            ${t.map((s) => this._row(e, s))}
          </tbody>
        </table>
      </div>`;
  }
  /** The explanation drawn in place of the table. */
  _notice(e) {
    return p`<p>${e}</p>`;
  }
  _row(e, t) {
    const i = W(e, t.physicalClimate), s = W(e, t.targetClimate);
    return p`<tr data-entry-id=${t.entryId}>
      ${this._labelCell(e, i, "widget.source")}
      ${this._labelCell(e, s, "widget.target")}
      ${this._valueCell(
      s,
      Z(s.setpoint, e, s.unit),
      "widget.setpoint"
    )}
      ${this._valueCell(
      s,
      Z(s.temperature, e, s.unit),
      "widget.temperature"
    )}
      ${this._valueCell(i, J(i.mode), "widget.physicalMode")}
      ${this._valueCell(s, J(s.mode), "widget.targetMode")}
      ${this._enabledCell(e, t)}
    </tr>`;
  }
  _labelCell(e, t, i) {
    return this._cell(this._label(e, t), i, t.available);
  }
  _valueCell(e, t, i) {
    return this._cell(e.available ? t : y(), i, e.available);
  }
  /**
   * One cell of the table.
   *
   * The header of the column is repeated on the cell itself, so that a narrow
   * screen turning the row into a block of values keeps naming each of them.
   */
  _cell(e, t, i) {
    return p`<td
      data-label=${c(t)}
      class=${i ? f : "missing"}
    >
      ${e}
    </td>`;
  }
  /** The name a climate is shown under: its friendly name, else its identifier. */
  _label(e, t) {
    if (t.entityId === "")
      return y();
    const i = e.states[t.entityId]?.attributes.friendly_name;
    return typeof i == "string" && i !== "" ? i : t.entityId;
  }
  _enabledCell(e, t) {
    const i = t.switch, s = i === void 0 ? !1 : e.states[i]?.state === "on", n = this._errors.get(t.entryId);
    return p`<td class="enabled" data-label=${c("widget.enabled")}>
      <ha-switch
        .checked=${Ei(s)}
        .disabled=${!this._isAdmin || i === void 0 || this._pending.has(t.entryId)}
        @change=${(o) => this._onEnabledChanged(t, o)}
      ></ha-switch>
      <span>${c(s ? "widget.on" : "widget.off")}</span>
      ${n === void 0 ? f : p`<div class="error">${n}</div>`}
    </td>`;
  }
};
we.styles = fe`
    /* No ha-card rule here, on purpose: the dashboard draws the card around a
       widget, and a card drawn inside it would nest one frame in another. */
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
    p {
      margin: 0;
      color: var(--secondary-text-color);
    }
    /* The seven columns of the table do not fit a phone: the table scrolls
       inside this box, so the Overview page itself never gains a wide scrollbar. */
    .table {
      overflow-x: auto;
    }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    th,
    td {
      padding: 8px;
      text-align: left;
      vertical-align: middle;
      white-space: nowrap;
    }
    thead th {
      font-size: 0.75rem;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--secondary-text-color);
      border-bottom: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
    }
    /* The separator only shows between two rows: a single replication draws no
       line under itself. */
    tbody tr + tr td {
      border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
    }
    td.missing {
      color: var(--secondary-text-color);
    }
    /* On a narrow screen the seven columns of a row no longer fit side by side:
       the table stops being a table and each row becomes a block of labelled
       values, so nothing overflows and nothing is hidden. */
    .narrow table,
    .narrow thead,
    .narrow tbody,
    .narrow tr,
    .narrow th,
    .narrow td {
      display: block;
    }
    .narrow thead {
      /* The header is repeated in front of every value instead. */
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
    .narrow tbody tr {
      padding: 8px 0;
    }
    .narrow tbody tr + tr {
      border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
    }
    .narrow tbody tr + tr td {
      border-top: none;
    }
    .narrow td {
      display: grid;
      grid-template-columns: minmax(8rem, 40%) 1fr;
      gap: 8px;
      padding: 4px 0;
      white-space: normal;
    }
    .narrow td::before {
      content: attr(data-label);
      font-size: 0.75rem;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--secondary-text-color);
    }
    td.enabled ha-switch {
      vertical-align: middle;
      margin-right: 8px;
    }
    .error {
      color: var(--error-color);
      font-size: 0.875rem;
      margin-top: 4px;
      white-space: normal;
    }
  `;
let le = we;
const X = class X extends O {
  constructor() {
    super(), this.thermostatId = "";
  }
  render() {
    const e = this.hass;
    if (e === void 0 || this.thermostatId === "")
      return p``;
    if ($e(e) === void 0)
      return this._notice(c("widget.unavailable"));
    const i = ye(e, this.thermostatId);
    return i.length === 0 ? this._notice(c("widget.unavailable")) : p`
      <h2>${c("widget.title")}</h2>
      ${i.map((s) => this._replication(e, s))}
    `;
  }
  /** The explanation drawn in the same frame as the content it replaces. */
  _notice(e) {
    return p`<p>${e}</p>`;
  }
  _replication(e, t) {
    const i = W(e, t.physicalClimate), s = W(e, t.targetClimate);
    return p`
      <h3>${t.name}</h3>
      <dl class=${this.narrow ? "narrow" : f}>
        ${this._entry(c("widget.source"), this._climateLabel(e, i))}
        ${this._entry(c("widget.target"), this._climateLabel(e, s))}
        ${this._entry(c("widget.physicalMode"), this._available(i, J(i.mode)))}
        ${this._entry(c("widget.physicalPreset"), this._available(i, Ke(i.preset)))}
        ${this._entry(c("widget.targetMode"), this._available(s, J(s.mode)))}
        ${this._entry(c("widget.targetPreset"), this._available(s, Ke(s.preset)))}
        ${this._entry(
      c("widget.setpoint"),
      this._available(s, Z(s.setpoint, e, s.unit))
    )}
        ${this._entry(
      c("widget.temperature"),
      this._available(s, Z(s.temperature, e, s.unit))
    )}
        ${this._entry(c("widget.enabled"), Si(t.enabled))}
      </dl>
    `;
  }
  /** The name a climate is shown under: its friendly name, else its identifier. */
  _climateLabel(e, t) {
    if (t.entityId === "")
      return y();
    const i = e.states[t.entityId]?.attributes.friendly_name;
    return typeof i == "string" && i !== "" ? i : t.entityId;
  }
  /** Hide a value read off a climate that publishes nothing usable. */
  _available(e, t) {
    return e.available ? t : y();
  }
  _entry(e, t) {
    return p`<dt>${e}</dt><dd class=${t === y() ? "missing" : f}>${t}</dd>`;
  }
};
X.properties = {
  ...O.properties,
  thermostatId: { attribute: !1, type: String }
}, X.styles = fe`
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
let he = X;
const B = "vtherm_climate_replication", rt = "vtherm-replication-widget", st = "vtherm-replication-config", nt = "vtherm-replication-overview";
function be(r, e) {
  customElements.get(r) === void 0 && customElements.define(r, e);
}
be(rt, he);
be(st, de);
be(nt, le);
vt({
  id: B,
  translations: K,
  contributions: {
    global_widget: [
      {
        id: `${B}.widget.overview`,
        component: nt,
        // Seven columns need the full row of the Overview grid on desktop while
        // still stacking cleanly to a single column on narrow screens.
        size: { columns: "full" },
        placement: { last: !0 }
      }
    ],
    thermostat_widget: [
      {
        id: `${B}.widget.replications`,
        component: rt,
        size: { columns: 1, rows: 2 },
        placement: { last: !0 },
        // A thermostat that no replication writes to must show no empty slot:
        // the condition is the target climate naming it.
        visible: ({ hass: r, thermostatId: e }) => Ve(r, e)
      }
    ],
    thermostat_config: [
      {
        id: `${B}.config.replications`,
        title: "contribution.card.title",
        icon: "mdi:content-copy",
        group: Tt.features,
        component: st,
        placement: { last: !0 },
        // The card owns its whole cycle, so the footer of the tab must not draw
        // a save button for settings it does not hold.
        save_actions: "component",
        // A thermostat that no replication writes to has nothing to configure.
        visible: ({ hass: r, thermostatId: e }) => Ve(r, e)
      }
    ]
  }
});
