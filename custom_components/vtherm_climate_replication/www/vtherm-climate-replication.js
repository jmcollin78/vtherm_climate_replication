const ct = ["top_tab", "tab_page", "global_page", "global_widget", "general_config", "thermostat_config", "thermostat_widget"], Vt = [1, 2, 3, "full"], qt = [1, 2, 3];
class Kt extends Error {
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
const Ft = ["top_tab", "tab_page", "global_page", "general_config", "thermostat_config"], Wt = ["tab_page", "global_page", "global_widget", "general_config", "thermostat_config", "thermostat_widget"], W = ["first", "last", "before", "after", "replace", "remove"], Gt = ["order", "priority", "position", "weight"];
function b(s) {
  return typeof s == "object" && s !== null && !Array.isArray(s);
}
function v(s) {
  return typeof s == "string" && s.trim() !== "";
}
function m(s) {
  return typeof s == "string" ? JSON.stringify(s) : String(s);
}
function Yt(s, t, e) {
  if (!b(s))
    return e.push({ path: t, message: "The placement must be an object with one form: first, last, before, after, replace or remove" }), !1;
  const i = Object.keys(s), n = i.filter((a) => !W.includes(a));
  for (const a of n)
    e.push({ path: `${t}.${a}`, message: `Unknown placement form '${a}', expected one of ${W.join(", ")}. A numeric order is not supported` });
  const r = i.filter((a) => W.includes(a));
  if (r.length !== 1)
    return e.push({ path: t, message: `A placement has exactly one form, found ${r.length === 0 ? "none" : r.join(" and ")}` }), !1;
  const o = r[0], d = s[o];
  return (o === "first" || o === "last") && d !== !0 ? (e.push({ path: `${t}.${o}`, message: `The value of '${o}' must be true, got ${m(d)}` }), !1) : o !== "first" && o !== "last" && !v(d) ? (e.push({ path: `${t}.${o}`, message: `The value of '${o}' must be the identifier of a contribution, got ${m(d)}` }), !1) : n.length === 0;
}
function lt(s, t, e, i) {
  t in s && !v(s[t]) && i.push({ path: `${e}.${t}`, message: `'${t}' must be a non-empty string, got ${m(s[t])}` });
}
function G(s, t, e, i, n) {
  v(s[t]) || i.push({ path: `${e}.${t}`, message: `'${t}' is required: ${n}` });
}
const k = ["general_config", "thermostat_config"];
function Zt(s, t, e, i) {
  k.includes(s) ? t !== "component" && t !== "dashboard" && i.push({ path: e, message: `'save_actions' must be "component" or "dashboard", got ${m(t)}` }) : i.push({ path: e, message: `'save_actions' is only accepted by the contributions of ${k.join(" and ")}` });
}
function dt(s, t, e, i, n) {
  k.includes(s) ? n !== void 0 && i.push({ path: `${e}.${t}`, message: n }) : i.push({ path: `${e}.${t}`, message: `'${t}' is only accepted by the contributions of ${k.join(" and ")}` });
}
const ht = ["global_widget", "thermostat_widget"], ut = ["columns", "rows"];
function Jt(s, t, e, i) {
  if (!ht.includes(s)) {
    i.push({ path: e, message: `'size' is only accepted by the contributions of ${ht.join(" and ")}` });
    return;
  }
  if (!b(t)) {
    i.push({ path: e, message: `'size' must be an object with 'columns' and 'rows', got ${m(t)}` });
    return;
  }
  for (const n of Object.keys(t).filter((r) => !ut.includes(r)))
    i.push({ path: `${e}.${n}`, message: `Unknown key '${n}' of 'size', expected ${ut.join(" or ")}` });
  "columns" in t && !Vt.includes(t.columns) && i.push({ path: `${e}.columns`, message: `'columns' must be 1, 2, 3 or "full", got ${m(t.columns)}` }), "rows" in t && !qt.includes(t.rows) && i.push({ path: `${e}.rows`, message: `'rows' must be 1, 2 or 3, got ${m(t.rows)}` });
}
function Qt(s, t, e, i, n) {
  if (!b(e)) {
    n.push({ path: i, message: "A contribution must be an object" });
    return;
  }
  const r = `${s}.`, o = e.id;
  v(o) ? (!o.startsWith(r) || o.length === r.length) && n.push({ path: `${i}.id`, message: `The identifier ${m(o)} must start with the identifier of the plugin and a dot, followed by a name (${r}<name>)` }) : n.push({ path: `${i}.id`, message: "'id' is required and must be a non-empty string" });
  for (const a of Gt)
    a in e && n.push({ path: `${i}.${a}`, message: "A numeric order is not supported, declare the position with 'placement'" });
  let d = !1;
  return "placement" in e && (Yt(e.placement, `${i}.placement`, n), d = b(e.placement) && "remove" in e.placement), "on_missing" in e && e.on_missing !== "last" && e.on_missing !== "skip" && n.push({ path: `${i}.on_missing`, message: `'on_missing' must be "last" or "skip", got ${m(e.on_missing)}` }), "visible" in e && typeof e.visible != "function" && n.push({ path: `${i}.visible`, message: "'visible' must be a function" }), d || (Ft.includes(t) && G(e, "title", i, n, "the key of the title in the translation catalog of the plugin"), Wt.includes(t) && G(e, "component", i, n, "the tag name of the custom element"), t === "tab_page" && G(e, "tab", i, n, "the identifier of the top tab where the entry is shown"), t === "top_tab" && "zone" in e && e.zone !== "start" && e.zone !== "end" && n.push({ path: `${i}.zone`, message: `'zone' must be "start" or "end", got ${m(e.zone)}` }), "save_actions" in e && Zt(t, e.save_actions, `${i}.save_actions`, n), "status" in e && dt(t, "status", i, n, typeof e.status == "function" ? void 0 : "'status' must be a function"), "feature" in e && dt(t, "feature", i, n, v(e.feature) ? void 0 : "'feature' must be a non-empty string: the key of the value that turns the feature on"), "size" in e && Jt(t, e.size, `${i}.size`, n), lt(e, "icon", i, n), lt(e, "group", i, n)), v(o) ? o : void 0;
}
function Xt(s) {
  const t = [];
  if (!b(s))
    return [{ path: "definition", message: "The definition must be an object with an 'id' and 'contributions'" }];
  const e = s.id;
  v(e) || t.push({ path: "id", message: "'id' is required and must be a non-empty string" });
  const i = s.translations;
  (!b(i) || !b(i.english)) && t.push({ path: "translations", message: "'translations' is required and must be made with defineTranslations: a plugin needs at least an English catalog" });
  const n = s.contributions;
  if (!b(n))
    return t.push({ path: "contributions", message: "'contributions' is required and must be an object with the contributions by hook" }), t;
  for (const [r, o] of Object.entries(n)) {
    if (!ct.includes(r)) {
      t.push({ path: `contributions.${r}`, message: `Unknown hook '${r}', expected one of ${ct.join(", ")}` });
      continue;
    }
    if (!Array.isArray(o)) {
      t.push({ path: `contributions.${r}`, message: "The contributions of a hook must be a list" });
      continue;
    }
    const d = /* @__PURE__ */ new Map();
    o.forEach((a, l) => {
      const c = `contributions.${r}[${l}]`, h = Qt(v(e) ? e : "", r, a, c, t);
      if (h !== void 0) {
        const p = d.get(h);
        p !== void 0 ? t.push({ path: `${c}.id`, message: `The identifier ${m(h)} is already used by contributions.${r}[${p}]` }) : d.set(h, l);
      }
    });
  }
  return t;
}
function te(s) {
  const t = Xt(s);
  if (t.length > 0)
    throw new Kt(t);
}
class ee extends Error {
  constructor() {
    super("The Versatile Thermostat dashboard was not found in this page: window.VThermUiPluginRegistry is missing. A plugin module must be loaded by the dashboard."), this.name = "DashboardNotFoundError";
  }
}
const ie = "VThermUiPluginRegistry";
function se() {
  const s = globalThis[ie];
  if (s === void 0)
    throw new ee();
  return s;
}
function ne(s) {
  te(s), se().register(s);
}
function Z(s) {
  return s.trim().toLowerCase().replace(/_/g, "-");
}
function ft(s) {
  const t = Z(s), e = t.split("-")[0] ?? t;
  return [...new Set([t, e, "en"].filter((i) => i !== ""))];
}
function re(s) {
  return typeof s == "function";
}
function oe(s) {
  const t = Object.keys(s), e = s.default, i = Object.prototype.toString.call(s) === "[object Module]" && "default" in s, n = t.length === 1 && t[0] === "default" && typeof e == "object" && e !== null && typeof e.other != "string";
  return i || n ? e : s;
}
function ae(s, t, e) {
  const i = new Intl.PluralRules(t).select(e);
  return s[i] ?? s.other;
}
function ce(s, t = {}) {
  const e = /* @__PURE__ */ new Map([["en", s]]), i = /* @__PURE__ */ new Map();
  for (const [l, c] of Object.entries(t))
    re(c) ? i.set(Z(l), c) : e.set(Z(l), c);
  const n = [], r = /* @__PURE__ */ new Set();
  let o = "en";
  const d = (l) => {
    const c = `${l.code}|${l.language}|${l.key}|${l.detail ?? ""}`;
    r.has(c) || (r.add(c), n.push(l));
  }, a = (l, c, h = {}) => {
    const p = ft(l);
    for (const g of p) {
      const $ = e.get(g)?.[c];
      if ($ === void 0)
        continue;
      g === "en" && p.some((_) => _ !== "en" && e.has(_)) && d({ code: "fallback", language: l, key: c });
      let F;
      if (typeof $ == "string")
        F = $;
      else {
        const _ = h.count;
        typeof _ != "number" && d({ code: "missing_param", language: l, key: c, detail: "count" }), F = ae($, g, typeof _ == "number" ? _ : Number.NaN);
      }
      return F.replace(/\{(\w+)\}/g, (_, ot) => {
        const at = h[ot];
        return at === void 0 ? (d({ code: "missing_param", language: l, key: c, detail: ot }), _) : String(at);
      });
    }
    return d({ code: "missing_key", language: l, key: c }), c;
  };
  return {
    english: s,
    catalogs: t,
    t: (l, c) => a(o, l, c),
    get language() {
      return o;
    },
    async setLanguage(l) {
      o = l, await Promise.all(ft(l).filter((c) => i.has(c) && !e.has(c)).map(async (c) => {
        try {
          const h = await i.get(c)();
          e.set(c, oe(h));
        } catch (h) {
          i.delete(c), d({ code: "load_failed", language: c, key: "", detail: h instanceof Error ? h.message : String(h) });
        }
      }));
    },
    resolve: a,
    get warnings() {
      return n;
    }
  };
}
const le = "versatile_thermostat", pt = Object.freeze({ deviceId: void 0, entities: Object.freeze([]), climate: void 0, byKey: Object.freeze({}) });
function de(s, t) {
  const e = s.devices, i = s.entities;
  if (e === void 0 || i === void 0 || typeof t != "string" || t === "")
    return pt;
  const n = Object.values(e).find((a) => (a.identifiers ?? []).some((l) => l[0] === le && l[1] === t));
  if (n === void 0)
    return pt;
  const r = [], o = {};
  let d;
  for (const a of Object.values(i)) {
    if (a.device_id !== n.id)
      continue;
    const l = a.entity_id.slice(0, Math.max(0, a.entity_id.indexOf("."))), c = typeof a.translation_key == "string" && a.translation_key !== "" ? a.translation_key : void 0;
    r.push({ entityId: a.entity_id, domain: l, translationKey: c, platform: a.platform }), c !== void 0 && !(c in o) && (o[c] = a.entity_id), l === "climate" && d === void 0 && (d = a.entity_id);
  }
  return { deviceId: n.id, entities: r, climate: d, byKey: o };
}
const he = "vtherm_climate_replication", ue = "replication", fe = "physical_climate", pe = "target_climate", ge = ["unavailable", "unknown"];
function me(s, t) {
  try {
    return de(s, t);
  } catch {
    return { deviceId: void 0, entities: [], climate: void 0, byKey: {} };
  }
}
function $e(s, t) {
  return me(s, t).climate;
}
function gt(s) {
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
function mt(s, t) {
  if (t === void 0 || t === "")
    return gt(t ?? "");
  const e = s.states[t];
  if (e === void 0 || ge.includes(e.state))
    return gt(t);
  const i = e.attributes;
  return {
    entityId: t,
    available: !0,
    mode: e.state,
    preset: L(i, "preset"),
    setpoint: $t(i, "temperature"),
    temperature: $t(i, "current_temperature"),
    unit: L(i, "temperature_unit") ?? s.config?.unit_system?.temperature
  };
}
function _e(s) {
  if (s !== void 0) {
    if (s.state === "on")
      return !0;
    if (s.state === "off")
      return !1;
  }
}
function ye(s) {
  for (const t of s ?? [])
    if (t[0] === he && t[1] !== "")
      return t[1];
}
function be(s, t) {
  const e = s.entities;
  if (e === void 0)
    return;
  let i;
  for (const n of Object.values(e))
    if (n.device_id === t) {
      if (n.translation_key === ue)
        return n.entity_id;
      i === void 0 && n.entity_id.startsWith("sensor.") && (i = n.entity_id);
    }
  return i;
}
function ve(s, t, e, i) {
  if (typeof t == "string" && t !== "")
    return t;
  const n = e === void 0 ? void 0 : s.states[e]?.attributes.friendly_name;
  return typeof n == "string" && n !== "" ? n : i;
}
function Ut(s) {
  const t = s.devices;
  if (t === void 0 || s.entities === void 0)
    return;
  const e = [];
  for (const i of Object.values(t)) {
    const n = ye(i.identifiers);
    if (n === void 0)
      continue;
    const r = be(s, i.id), o = r === void 0 ? void 0 : s.states[r];
    e.push({
      entryId: n,
      name: ve(s, i.name, r, n),
      sensor: r,
      physicalClimate: L(o?.attributes, fe),
      targetClimate: L(o?.attributes, pe),
      enabled: _e(o)
    });
  }
  return e.sort(
    (i, n) => i.name.localeCompare(n.name, s.language)
  );
}
function Rt(s, t) {
  if (t === "")
    return [];
  const e = $e(s, t);
  return e === void 0 ? [] : (Ut(s) ?? []).filter((n) => n.targetClimate === e);
}
function we(s, t) {
  return Rt(s, t).length > 0;
}
function Ae(s) {
  if (s === void 0)
    return !1;
  const t = s.trim();
  return t !== "" && Number.isFinite(Number(t));
}
function $t(s, t) {
  const e = s?.[t];
  if (typeof e == "number" && Number.isFinite(e))
    return e;
  if (typeof e == "string" && Ae(e))
    return Number(e);
}
function L(s, t) {
  const e = s?.[t];
  if (typeof e == "string" && e !== "")
    return e;
}
const I = globalThis, tt = I.ShadowRoot && (I.ShadyCSS === void 0 || I.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, et = /* @__PURE__ */ Symbol(), _t = /* @__PURE__ */ new WeakMap();
let Ht = class {
  constructor(t, e, i) {
    if (this._$cssResult$ = !0, i !== et) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = e;
  }
  get styleSheet() {
    let t = this.o;
    const e = this.t;
    if (tt && t === void 0) {
      const i = e !== void 0 && e.length === 1;
      i && (t = _t.get(e)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), i && _t.set(e, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const Ee = (s) => new Ht(typeof s == "string" ? s : s + "", void 0, et), Se = (s, ...t) => {
  const e = s.length === 1 ? s[0] : t.reduce((i, n, r) => i + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(n) + s[r + 1], s[0]);
  return new Ht(e, s, et);
}, Oe = (s, t) => {
  if (tt) s.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
  else for (const e of t) {
    const i = document.createElement("style"), n = I.litNonce;
    n !== void 0 && i.setAttribute("nonce", n), i.textContent = e.cssText, s.appendChild(i);
  }
}, yt = tt ? (s) => s : (s) => s instanceof CSSStyleSheet ? ((t) => {
  let e = "";
  for (const i of t.cssRules) e += i.cssText;
  return Ee(e);
})(s) : s;
const { is: Te, defineProperty: Ce, getOwnPropertyDescriptor: xe, getOwnPropertyNames: Pe, getOwnPropertySymbols: Ne, getPrototypeOf: Me } = Object, q = globalThis, bt = q.trustedTypes, Ue = bt ? bt.emptyScript : "", Re = q.reactiveElementPolyfillSupport, N = (s, t) => s, J = { toAttribute(s, t) {
  switch (t) {
    case Boolean:
      s = s ? Ue : null;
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
} }, jt = (s, t) => !Te(s, t), vt = { attribute: !0, type: String, converter: J, reflect: !1, useDefault: !1, hasChanged: jt };
Symbol.metadata ??= /* @__PURE__ */ Symbol("metadata"), q.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
let O = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ??= []).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, e = vt) {
    if (e.state && (e.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((e = Object.create(e)).wrapped = !0), this.elementProperties.set(t, e), !e.noAccessor) {
      const i = /* @__PURE__ */ Symbol(), n = this.getPropertyDescriptor(t, i, e);
      n !== void 0 && Ce(this.prototype, t, n);
    }
  }
  static getPropertyDescriptor(t, e, i) {
    const { get: n, set: r } = xe(this.prototype, t) ?? { get() {
      return this[e];
    }, set(o) {
      this[e] = o;
    } };
    return { get: n, set(o) {
      const d = n?.call(this);
      r?.call(this, o), this.requestUpdate(t, d, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(t) {
    return this.elementProperties.get(t) ?? vt;
  }
  static _$Ei() {
    if (this.hasOwnProperty(N("elementProperties"))) return;
    const t = Me(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(N("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(N("properties"))) {
      const e = this.properties, i = [...Pe(e), ...Ne(e)];
      for (const n of i) this.createProperty(n, e[n]);
    }
    const t = this[Symbol.metadata];
    if (t !== null) {
      const e = litPropertyMetadata.get(t);
      if (e !== void 0) for (const [i, n] of e) this.elementProperties.set(i, n);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [e, i] of this.elementProperties) {
      const n = this._$Eu(e, i);
      n !== void 0 && this._$Eh.set(n, e);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(t) {
    const e = [];
    if (Array.isArray(t)) {
      const i = new Set(t.flat(1 / 0).reverse());
      for (const n of i) e.unshift(yt(n));
    } else t !== void 0 && e.push(yt(t));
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
    const i = this.constructor.elementProperties.get(t), n = this.constructor._$Eu(t, i);
    if (n !== void 0 && i.reflect === !0) {
      const r = (i.converter?.toAttribute !== void 0 ? i.converter : J).toAttribute(e, i.type);
      this._$Em = t, r == null ? this.removeAttribute(n) : this.setAttribute(n, r), this._$Em = null;
    }
  }
  _$AK(t, e) {
    const i = this.constructor, n = i._$Eh.get(t);
    if (n !== void 0 && this._$Em !== n) {
      const r = i.getPropertyOptions(n), o = typeof r.converter == "function" ? { fromAttribute: r.converter } : r.converter?.fromAttribute !== void 0 ? r.converter : J;
      this._$Em = n;
      const d = o.fromAttribute(e, r.type);
      this[n] = d ?? this._$Ej?.get(n) ?? d, this._$Em = null;
    }
  }
  requestUpdate(t, e, i, n = !1, r) {
    if (t !== void 0) {
      const o = this.constructor;
      if (n === !1 && (r = this[t]), i ??= o.getPropertyOptions(t), !((i.hasChanged ?? jt)(r, e) || i.useDefault && i.reflect && r === this._$Ej?.get(t) && !this.hasAttribute(o._$Eu(t, i)))) return;
      this.C(t, e, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(t, e, { useDefault: i, reflect: n, wrapped: r }, o) {
    i && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(t) && (this._$Ej.set(t, o ?? e ?? this[t]), r !== !0 || o !== void 0) || (this._$AL.has(t) || (this.hasUpdated || i || (e = void 0), this._$AL.set(t, e)), n === !0 && this._$Em !== t && (this._$Eq ??= /* @__PURE__ */ new Set()).add(t));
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
        for (const [n, r] of this._$Ep) this[n] = r;
        this._$Ep = void 0;
      }
      const i = this.constructor.elementProperties;
      if (i.size > 0) for (const [n, r] of i) {
        const { wrapped: o } = r, d = this[n];
        o !== !0 || this._$AL.has(n) || d === void 0 || this.C(n, void 0, r, d);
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
O.elementStyles = [], O.shadowRootOptions = { mode: "open" }, O[N("elementProperties")] = /* @__PURE__ */ new Map(), O[N("finalized")] = /* @__PURE__ */ new Map(), Re?.({ ReactiveElement: O }), (q.reactiveElementVersions ??= []).push("2.1.2");
const it = globalThis, wt = (s) => s, D = it.trustedTypes, At = D ? D.createPolicy("lit-html", { createHTML: (s) => s }) : void 0, It = "$lit$", y = `lit$${Math.random().toFixed(9).slice(2)}$`, kt = "?" + y, He = `<${kt}>`, S = document, U = () => S.createComment(""), R = (s) => s === null || typeof s != "object" && typeof s != "function", st = Array.isArray, je = (s) => st(s) || typeof s?.[Symbol.iterator] == "function", Y = `[ 	
\f\r]`, x = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Et = /-->/g, St = />/g, A = RegExp(`>|${Y}(?:([^\\s"'>=/]+)(${Y}*=${Y}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Ot = /'/g, Tt = /"/g, Lt = /^(?:script|style|textarea|title)$/i, Ie = (s) => (t, ...e) => ({ _$litType$: s, strings: t, values: e }), P = Ie(1), T = /* @__PURE__ */ Symbol.for("lit-noChange"), u = /* @__PURE__ */ Symbol.for("lit-nothing"), Ct = /* @__PURE__ */ new WeakMap(), E = S.createTreeWalker(S, 129);
function Dt(s, t) {
  if (!st(s) || !s.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return At !== void 0 ? At.createHTML(t) : t;
}
const ke = (s, t) => {
  const e = s.length - 1, i = [];
  let n, r = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = x;
  for (let d = 0; d < e; d++) {
    const a = s[d];
    let l, c, h = -1, p = 0;
    for (; p < a.length && (o.lastIndex = p, c = o.exec(a), c !== null); ) p = o.lastIndex, o === x ? c[1] === "!--" ? o = Et : c[1] !== void 0 ? o = St : c[2] !== void 0 ? (Lt.test(c[2]) && (n = RegExp("</" + c[2], "g")), o = A) : c[3] !== void 0 && (o = A) : o === A ? c[0] === ">" ? (o = n ?? x, h = -1) : c[1] === void 0 ? h = -2 : (h = o.lastIndex - c[2].length, l = c[1], o = c[3] === void 0 ? A : c[3] === '"' ? Tt : Ot) : o === Tt || o === Ot ? o = A : o === Et || o === St ? o = x : (o = A, n = void 0);
    const g = o === A && s[d + 1].startsWith("/>") ? " " : "";
    r += o === x ? a + He : h >= 0 ? (i.push(l), a.slice(0, h) + It + a.slice(h) + y + g) : a + y + (h === -2 ? d : g);
  }
  return [Dt(s, r + (s[e] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), i];
};
class H {
  constructor({ strings: t, _$litType$: e }, i) {
    let n;
    this.parts = [];
    let r = 0, o = 0;
    const d = t.length - 1, a = this.parts, [l, c] = ke(t, e);
    if (this.el = H.createElement(l, i), E.currentNode = this.el.content, e === 2 || e === 3) {
      const h = this.el.content.firstChild;
      h.replaceWith(...h.childNodes);
    }
    for (; (n = E.nextNode()) !== null && a.length < d; ) {
      if (n.nodeType === 1) {
        if (n.hasAttributes()) for (const h of n.getAttributeNames()) if (h.endsWith(It)) {
          const p = c[o++], g = n.getAttribute(h).split(y), $ = /([.?@])?(.*)/.exec(p);
          a.push({ type: 1, index: r, name: $[2], strings: g, ctor: $[1] === "." ? De : $[1] === "?" ? ze : $[1] === "@" ? Be : K }), n.removeAttribute(h);
        } else h.startsWith(y) && (a.push({ type: 6, index: r }), n.removeAttribute(h));
        if (Lt.test(n.tagName)) {
          const h = n.textContent.split(y), p = h.length - 1;
          if (p > 0) {
            n.textContent = D ? D.emptyScript : "";
            for (let g = 0; g < p; g++) n.append(h[g], U()), E.nextNode(), a.push({ type: 2, index: ++r });
            n.append(h[p], U());
          }
        }
      } else if (n.nodeType === 8) if (n.data === kt) a.push({ type: 2, index: r });
      else {
        let h = -1;
        for (; (h = n.data.indexOf(y, h + 1)) !== -1; ) a.push({ type: 7, index: r }), h += y.length - 1;
      }
      r++;
    }
  }
  static createElement(t, e) {
    const i = S.createElement("template");
    return i.innerHTML = t, i;
  }
}
function C(s, t, e = s, i) {
  if (t === T) return t;
  let n = i !== void 0 ? e._$Co?.[i] : e._$Cl;
  const r = R(t) ? void 0 : t._$litDirective$;
  return n?.constructor !== r && (n?._$AO?.(!1), r === void 0 ? n = void 0 : (n = new r(s), n._$AT(s, e, i)), i !== void 0 ? (e._$Co ??= [])[i] = n : e._$Cl = n), n !== void 0 && (t = C(s, n._$AS(s, t.values), n, i)), t;
}
class Le {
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
    const { el: { content: e }, parts: i } = this._$AD, n = (t?.creationScope ?? S).importNode(e, !0);
    E.currentNode = n;
    let r = E.nextNode(), o = 0, d = 0, a = i[0];
    for (; a !== void 0; ) {
      if (o === a.index) {
        let l;
        a.type === 2 ? l = new j(r, r.nextSibling, this, t) : a.type === 1 ? l = new a.ctor(r, a.name, a.strings, this, t) : a.type === 6 && (l = new Ve(r, this, t)), this._$AV.push(l), a = i[++d];
      }
      o !== a?.index && (r = E.nextNode(), o++);
    }
    return E.currentNode = S, n;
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
  constructor(t, e, i, n) {
    this.type = 2, this._$AH = u, this._$AN = void 0, this._$AA = t, this._$AB = e, this._$AM = i, this.options = n, this._$Cv = n?.isConnected ?? !0;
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
    t = C(this, t, e), R(t) ? t === u || t == null || t === "" ? (this._$AH !== u && this._$AR(), this._$AH = u) : t !== this._$AH && t !== T && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : je(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== u && R(this._$AH) ? this._$AA.nextSibling.data = t : this.T(S.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    const { values: e, _$litType$: i } = t, n = typeof i == "number" ? this._$AC(t) : (i.el === void 0 && (i.el = H.createElement(Dt(i.h, i.h[0]), this.options)), i);
    if (this._$AH?._$AD === n) this._$AH.p(e);
    else {
      const r = new Le(n, this), o = r.u(this.options);
      r.p(e), this.T(o), this._$AH = r;
    }
  }
  _$AC(t) {
    let e = Ct.get(t.strings);
    return e === void 0 && Ct.set(t.strings, e = new H(t)), e;
  }
  k(t) {
    st(this._$AH) || (this._$AH = [], this._$AR());
    const e = this._$AH;
    let i, n = 0;
    for (const r of t) n === e.length ? e.push(i = new j(this.O(U()), this.O(U()), this, this.options)) : i = e[n], i._$AI(r), n++;
    n < e.length && (this._$AR(i && i._$AB.nextSibling, n), e.length = n);
  }
  _$AR(t = this._$AA.nextSibling, e) {
    for (this._$AP?.(!1, !0, e); t !== this._$AB; ) {
      const i = wt(t).nextSibling;
      wt(t).remove(), t = i;
    }
  }
  setConnected(t) {
    this._$AM === void 0 && (this._$Cv = t, this._$AP?.(t));
  }
}
class K {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, e, i, n, r) {
    this.type = 1, this._$AH = u, this._$AN = void 0, this.element = t, this.name = e, this._$AM = n, this.options = r, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = u;
  }
  _$AI(t, e = this, i, n) {
    const r = this.strings;
    let o = !1;
    if (r === void 0) t = C(this, t, e, 0), o = !R(t) || t !== this._$AH && t !== T, o && (this._$AH = t);
    else {
      const d = t;
      let a, l;
      for (t = r[0], a = 0; a < r.length - 1; a++) l = C(this, d[i + a], e, a), l === T && (l = this._$AH[a]), o ||= !R(l) || l !== this._$AH[a], l === u ? t = u : t !== u && (t += (l ?? "") + r[a + 1]), this._$AH[a] = l;
    }
    o && !n && this.j(t);
  }
  j(t) {
    t === u ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
}
class De extends K {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === u ? void 0 : t;
  }
}
class ze extends K {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== u);
  }
}
class Be extends K {
  constructor(t, e, i, n, r) {
    super(t, e, i, n, r), this.type = 5;
  }
  _$AI(t, e = this) {
    if ((t = C(this, t, e, 0) ?? u) === T) return;
    const i = this._$AH, n = t === u && i !== u || t.capture !== i.capture || t.once !== i.once || t.passive !== i.passive, r = t !== u && (i === u || n);
    n && this.element.removeEventListener(this.name, this, i), r && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class Ve {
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
const qe = it.litHtmlPolyfillSupport;
qe?.(H, j), (it.litHtmlVersions ??= []).push("3.3.3");
const Ke = (s, t, e) => {
  const i = e?.renderBefore ?? t;
  let n = i._$litPart$;
  if (n === void 0) {
    const r = e?.renderBefore ?? null;
    i._$litPart$ = n = new j(t.insertBefore(U(), r), r, void 0, e ?? {});
  }
  return n._$AI(s), n;
};
const nt = globalThis;
class M extends O {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    const t = super.createRenderRoot();
    return this.renderOptions.renderBefore ??= t.firstChild, t;
  }
  update(t) {
    const e = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = Ke(e, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(!0);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(!1);
  }
  render() {
    return T;
  }
}
M._$litElement$ = !0, M.finalized = !0, nt.litElementHydrateSupport?.({ LitElement: M });
const Fe = nt.litElementPolyfillSupport;
Fe?.({ LitElement: M });
(nt.litElementVersions ??= []).push("4.2.2");
const zt = {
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
}, We = {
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
}, z = ce(zt, { fr: We }), f = z.t;
function Ge(s) {
  return Object.hasOwn(zt, s);
}
function Q(s) {
  return Ge(s) ? f(s) : void 0;
}
const rt = class rt extends M {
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
    t === void 0 || t === z.language || z.setLanguage(t).then(() => {
      this.requestUpdate();
    });
  }
};
rt.properties = {
  hass: { attribute: !1 },
  narrow: { attribute: !1, type: Boolean }
};
let B = rt;
function w() {
  return f("common.missing");
}
function Ye(s) {
  return typeof s == "number" && Number.isFinite(s);
}
function Ze(s, t, e = 1) {
  if (!Ye(s))
    return w();
  try {
    return new Intl.NumberFormat(t.locale?.language ?? t.language, {
      maximumFractionDigits: e
    }).format(s);
  } catch {
    return String(s);
  }
}
function xt(s, t, e) {
  const i = Ze(s, t, 1);
  return i === w() ? i : typeof e == "string" && e !== "" ? `${i} ${e}` : i;
}
function Je(s) {
  return s === void 0 ? w() : f(s ? "widget.on" : "widget.off");
}
function Pt(s) {
  return s === void 0 ? w() : Q(`mode.${s}`) ?? s;
}
function Nt(s) {
  if (s === void 0)
    return w();
  const t = s.split("_");
  let e = "";
  for (; t.length > 1; ) {
    const n = t[t.length - 1], r = n === void 0 ? void 0 : Q(`preset.${n}`);
    if (r === void 0)
      break;
    e = `${r}${e}`, t.pop();
  }
  const i = t.join("_");
  return `${Q(`preset.${i}`) ?? i}${e}`;
}
const V = class V extends B {
  constructor() {
    super(), this.thermostatId = "";
  }
  render() {
    const t = this.hass;
    if (t === void 0 || this.thermostatId === "")
      return P``;
    if (Ut(t) === void 0)
      return this._notice(f("widget.unavailable"));
    const i = Rt(t, this.thermostatId);
    return i.length === 0 ? this._notice(f("widget.unavailable")) : P`
      <h2>${f("widget.title")}</h2>
      ${i.map((n) => this._replication(t, n))}
    `;
  }
  /** The explanation drawn in the same frame as the content it replaces. */
  _notice(t) {
    return P`<p>${t}</p>`;
  }
  _replication(t, e) {
    const i = mt(t, e.physicalClimate), n = mt(t, e.targetClimate);
    return P`
      <h3>${e.name}</h3>
      <dl class=${this.narrow ? "narrow" : u}>
        ${this._entry(f("widget.source"), this._climateLabel(t, i))}
        ${this._entry(f("widget.target"), this._climateLabel(t, n))}
        ${this._entry(f("widget.physicalMode"), this._available(i, Pt(i.mode)))}
        ${this._entry(f("widget.physicalPreset"), this._available(i, Nt(i.preset)))}
        ${this._entry(f("widget.targetMode"), this._available(n, Pt(n.mode)))}
        ${this._entry(f("widget.targetPreset"), this._available(n, Nt(n.preset)))}
        ${this._entry(
      f("widget.setpoint"),
      this._available(n, xt(n.setpoint, t, n.unit))
    )}
        ${this._entry(
      f("widget.temperature"),
      this._available(n, xt(n.temperature, t, n.unit))
    )}
        ${this._entry(f("widget.enabled"), Je(e.enabled))}
      </dl>
    `;
  }
  /** The name a climate is shown under: its friendly name, else its identifier. */
  _climateLabel(t, e) {
    if (e.entityId === "")
      return w();
    const i = t.states[e.entityId]?.attributes.friendly_name;
    return typeof i == "string" && i !== "" ? i : e.entityId;
  }
  /** Hide a value read off a climate that publishes nothing usable. */
  _available(t, e) {
    return t.available ? e : w();
  }
  _entry(t, e) {
    return P`<dt>${t}</dt><dd class=${e === w() ? "missing" : u}>${e}</dd>`;
  }
};
V.properties = {
  ...B.properties,
  thermostatId: { attribute: !1, type: String }
}, V.styles = Se`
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
let X = V;
const Mt = "vtherm_climate_replication", Bt = "vtherm-replication-widget";
function Qe(s, t) {
  customElements.get(s) === void 0 && customElements.define(s, t);
}
Qe(Bt, X);
ne({
  id: Mt,
  translations: z,
  contributions: {
    thermostat_widget: [
      {
        id: `${Mt}.widget.replications`,
        component: Bt,
        size: { columns: 1, rows: 2 },
        placement: { last: !0 },
        // A thermostat that no replication writes to must show no empty slot:
        // the condition is the target climate naming it.
        visible: ({ hass: s, thermostatId: t }) => we(s, t)
      }
    ]
  }
});
