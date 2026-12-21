/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const X = globalThis, oe = X.ShadowRoot && (X.ShadyCSS === void 0 || X.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, ne = Symbol(), he = /* @__PURE__ */ new WeakMap();
let Se = class {
  constructor(e, i, r) {
    if (this._$cssResult$ = !0, r !== ne) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = i;
  }
  get styleSheet() {
    let e = this.o;
    const i = this.t;
    if (oe && e === void 0) {
      const r = i !== void 0 && i.length === 1;
      r && (e = he.get(i)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), r && he.set(i, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const Me = (t) => new Se(typeof t == "string" ? t : t + "", void 0, ne), H = (t, ...e) => {
  const i = t.length === 1 ? t[0] : e.reduce((r, s, a) => r + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + t[a + 1], t[0]);
  return new Se(i, t, ne);
}, Ie = (t, e) => {
  if (oe) t.adoptedStyleSheets = e.map((i) => i instanceof CSSStyleSheet ? i : i.styleSheet);
  else for (const i of e) {
    const r = document.createElement("style"), s = X.litNonce;
    s !== void 0 && r.setAttribute("nonce", s), r.textContent = i.cssText, t.appendChild(r);
  }
}, fe = oe ? (t) => t : (t) => t instanceof CSSStyleSheet ? ((e) => {
  let i = "";
  for (const r of e.cssRules) i += r.cssText;
  return Me(i);
})(t) : t;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Te, defineProperty: De, getOwnPropertyDescriptor: Ue, getOwnPropertyNames: qe, getOwnPropertySymbols: Oe, getPrototypeOf: Ne } = Object, ie = globalThis, me = ie.trustedTypes, Re = me ? me.emptyScript : "", ze = ie.reactiveElementPolyfillSupport, z = (t, e) => t, Y = { toAttribute(t, e) {
  switch (e) {
    case Boolean:
      t = t ? Re : null;
      break;
    case Object:
    case Array:
      t = t == null ? t : JSON.stringify(t);
  }
  return t;
}, fromAttribute(t, e) {
  let i = t;
  switch (e) {
    case Boolean:
      i = t !== null;
      break;
    case Number:
      i = t === null ? null : Number(t);
      break;
    case Object:
    case Array:
      try {
        i = JSON.parse(t);
      } catch {
        i = null;
      }
  }
  return i;
} }, le = (t, e) => !Te(t, e), ge = { attribute: !0, type: String, converter: Y, reflect: !1, useDefault: !1, hasChanged: le };
Symbol.metadata ??= Symbol("metadata"), ie.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
let T = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ??= []).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, i = ge) {
    if (i.state && (i.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((i = Object.create(i)).wrapped = !0), this.elementProperties.set(e, i), !i.noAccessor) {
      const r = Symbol(), s = this.getPropertyDescriptor(e, r, i);
      s !== void 0 && De(this.prototype, e, s);
    }
  }
  static getPropertyDescriptor(e, i, r) {
    const { get: s, set: a } = Ue(this.prototype, e) ?? { get() {
      return this[i];
    }, set(o) {
      this[i] = o;
    } };
    return { get: s, set(o) {
      const l = s?.call(this);
      a?.call(this, o), this.requestUpdate(e, l, r);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? ge;
  }
  static _$Ei() {
    if (this.hasOwnProperty(z("elementProperties"))) return;
    const e = Ne(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(z("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(z("properties"))) {
      const i = this.properties, r = [...qe(i), ...Oe(i)];
      for (const s of r) this.createProperty(s, i[s]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const i = litPropertyMetadata.get(e);
      if (i !== void 0) for (const [r, s] of i) this.elementProperties.set(r, s);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [i, r] of this.elementProperties) {
      const s = this._$Eu(i, r);
      s !== void 0 && this._$Eh.set(s, i);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const i = [];
    if (Array.isArray(e)) {
      const r = new Set(e.flat(1 / 0).reverse());
      for (const s of r) i.unshift(fe(s));
    } else e !== void 0 && i.push(fe(e));
    return i;
  }
  static _$Eu(e, i) {
    const r = i.attribute;
    return r === !1 ? void 0 : typeof r == "string" ? r : typeof e == "string" ? e.toLowerCase() : void 0;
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
    const e = /* @__PURE__ */ new Map(), i = this.constructor.elementProperties;
    for (const r of i.keys()) this.hasOwnProperty(r) && (e.set(r, this[r]), delete this[r]);
    e.size > 0 && (this._$Ep = e);
  }
  createRenderRoot() {
    const e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return Ie(e, this.constructor.elementStyles), e;
  }
  connectedCallback() {
    this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((e) => e.hostConnected?.());
  }
  enableUpdating(e) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((e) => e.hostDisconnected?.());
  }
  attributeChangedCallback(e, i, r) {
    this._$AK(e, r);
  }
  _$ET(e, i) {
    const r = this.constructor.elementProperties.get(e), s = this.constructor._$Eu(e, r);
    if (s !== void 0 && r.reflect === !0) {
      const a = (r.converter?.toAttribute !== void 0 ? r.converter : Y).toAttribute(i, r.type);
      this._$Em = e, a == null ? this.removeAttribute(s) : this.setAttribute(s, a), this._$Em = null;
    }
  }
  _$AK(e, i) {
    const r = this.constructor, s = r._$Eh.get(e);
    if (s !== void 0 && this._$Em !== s) {
      const a = r.getPropertyOptions(s), o = typeof a.converter == "function" ? { fromAttribute: a.converter } : a.converter?.fromAttribute !== void 0 ? a.converter : Y;
      this._$Em = s;
      const l = o.fromAttribute(i, a.type);
      this[s] = l ?? this._$Ej?.get(s) ?? l, this._$Em = null;
    }
  }
  requestUpdate(e, i, r, s = !1, a) {
    if (e !== void 0) {
      const o = this.constructor;
      if (s === !1 && (a = this[e]), r ??= o.getPropertyOptions(e), !((r.hasChanged ?? le)(a, i) || r.useDefault && r.reflect && a === this._$Ej?.get(e) && !this.hasAttribute(o._$Eu(e, r)))) return;
      this.C(e, i, r);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, i, { useDefault: r, reflect: s, wrapped: a }, o) {
    r && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, o ?? i ?? this[e]), a !== !0 || o !== void 0) || (this._$AL.has(e) || (this.hasUpdated || r || (i = void 0), this._$AL.set(e, i)), s === !0 && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (i) {
      Promise.reject(i);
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
        for (const [s, a] of this._$Ep) this[s] = a;
        this._$Ep = void 0;
      }
      const r = this.constructor.elementProperties;
      if (r.size > 0) for (const [s, a] of r) {
        const { wrapped: o } = a, l = this[s];
        o !== !0 || this._$AL.has(s) || l === void 0 || this.C(s, void 0, a, l);
      }
    }
    let e = !1;
    const i = this._$AL;
    try {
      e = this.shouldUpdate(i), e ? (this.willUpdate(i), this._$EO?.forEach((r) => r.hostUpdate?.()), this.update(i)) : this._$EM();
    } catch (r) {
      throw e = !1, this._$EM(), r;
    }
    e && this._$AE(i);
  }
  willUpdate(e) {
  }
  _$AE(e) {
    this._$EO?.forEach((i) => i.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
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
    this._$Eq &&= this._$Eq.forEach((i) => this._$ET(i, this[i])), this._$EM();
  }
  updated(e) {
  }
  firstUpdated(e) {
  }
};
T.elementStyles = [], T.shadowRootOptions = { mode: "open" }, T[z("elementProperties")] = /* @__PURE__ */ new Map(), T[z("finalized")] = /* @__PURE__ */ new Map(), ze?.({ ReactiveElement: T }), (ie.reactiveElementVersions ??= []).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const de = globalThis, _e = (t) => t, ee = de.trustedTypes, ve = ee ? ee.createPolicy("lit-html", { createHTML: (t) => t }) : void 0, Ee = "$lit$", S = `lit$${Math.random().toFixed(9).slice(2)}$`, Pe = "?" + S, Be = `<${Pe}>`, M = document, B = () => M.createComment(""), F = (t) => t === null || typeof t != "object" && typeof t != "function", ce = Array.isArray, Fe = (t) => ce(t) || typeof t?.[Symbol.iterator] == "function", se = `[ 	
\f\r]`, O = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, be = /-->/g, xe = />/g, P = RegExp(`>|${se}(?:([^\\s"'>=/]+)(${se}*=${se}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), we = /'/g, ye = /"/g, Ae = /^(?:script|style|textarea|title)$/i, We = (t) => (e, ...i) => ({ _$litType$: t, strings: e, values: i }), c = We(1), D = Symbol.for("lit-noChange"), u = Symbol.for("lit-nothing"), $e = /* @__PURE__ */ new WeakMap(), C = M.createTreeWalker(M, 129);
function Ce(t, e) {
  if (!ce(t) || !t.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return ve !== void 0 ? ve.createHTML(e) : e;
}
const Le = (t, e) => {
  const i = t.length - 1, r = [];
  let s, a = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", o = O;
  for (let l = 0; l < i; l++) {
    const n = t[l];
    let p, f, d = -1, y = 0;
    for (; y < n.length && (o.lastIndex = y, f = o.exec(n), f !== null); ) y = o.lastIndex, o === O ? f[1] === "!--" ? o = be : f[1] !== void 0 ? o = xe : f[2] !== void 0 ? (Ae.test(f[2]) && (s = RegExp("</" + f[2], "g")), o = P) : f[3] !== void 0 && (o = P) : o === P ? f[0] === ">" ? (o = s ?? O, d = -1) : f[1] === void 0 ? d = -2 : (d = o.lastIndex - f[2].length, p = f[1], o = f[3] === void 0 ? P : f[3] === '"' ? ye : we) : o === ye || o === we ? o = P : o === be || o === xe ? o = O : (o = P, s = void 0);
    const j = o === P && t[l + 1].startsWith("/>") ? " " : "";
    a += o === O ? n + Be : d >= 0 ? (r.push(p), n.slice(0, d) + Ee + n.slice(d) + S + j) : n + S + (d === -2 ? l : j);
  }
  return [Ce(t, a + (t[i] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), r];
};
class W {
  constructor({ strings: e, _$litType$: i }, r) {
    let s;
    this.parts = [];
    let a = 0, o = 0;
    const l = e.length - 1, n = this.parts, [p, f] = Le(e, i);
    if (this.el = W.createElement(p, r), C.currentNode = this.el.content, i === 2 || i === 3) {
      const d = this.el.content.firstChild;
      d.replaceWith(...d.childNodes);
    }
    for (; (s = C.nextNode()) !== null && n.length < l; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const d of s.getAttributeNames()) if (d.endsWith(Ee)) {
          const y = f[o++], j = s.getAttribute(d).split(S), Z = /([.?@])?(.*)/.exec(y);
          n.push({ type: 1, index: a, name: Z[2], strings: j, ctor: Z[1] === "." ? Ve : Z[1] === "?" ? Ke : Z[1] === "@" ? Qe : re }), s.removeAttribute(d);
        } else d.startsWith(S) && (n.push({ type: 6, index: a }), s.removeAttribute(d));
        if (Ae.test(s.tagName)) {
          const d = s.textContent.split(S), y = d.length - 1;
          if (y > 0) {
            s.textContent = ee ? ee.emptyScript : "";
            for (let j = 0; j < y; j++) s.append(d[j], B()), C.nextNode(), n.push({ type: 2, index: ++a });
            s.append(d[y], B());
          }
        }
      } else if (s.nodeType === 8) if (s.data === Pe) n.push({ type: 2, index: a });
      else {
        let d = -1;
        for (; (d = s.data.indexOf(S, d + 1)) !== -1; ) n.push({ type: 7, index: a }), d += S.length - 1;
      }
      a++;
    }
  }
  static createElement(e, i) {
    const r = M.createElement("template");
    return r.innerHTML = e, r;
  }
}
function U(t, e, i = t, r) {
  if (e === D) return e;
  let s = r !== void 0 ? i._$Co?.[r] : i._$Cl;
  const a = F(e) ? void 0 : e._$litDirective$;
  return s?.constructor !== a && (s?._$AO?.(!1), a === void 0 ? s = void 0 : (s = new a(t), s._$AT(t, i, r)), r !== void 0 ? (i._$Co ??= [])[r] = s : i._$Cl = s), s !== void 0 && (e = U(t, s._$AS(t, e.values), s, r)), e;
}
class He {
  constructor(e, i) {
    this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = i;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(e) {
    const { el: { content: i }, parts: r } = this._$AD, s = (e?.creationScope ?? M).importNode(i, !0);
    C.currentNode = s;
    let a = C.nextNode(), o = 0, l = 0, n = r[0];
    for (; n !== void 0; ) {
      if (o === n.index) {
        let p;
        n.type === 2 ? p = new V(a, a.nextSibling, this, e) : n.type === 1 ? p = new n.ctor(a, n.name, n.strings, this, e) : n.type === 6 && (p = new Je(a, this, e)), this._$AV.push(p), n = r[++l];
      }
      o !== n?.index && (a = C.nextNode(), o++);
    }
    return C.currentNode = M, s;
  }
  p(e) {
    let i = 0;
    for (const r of this._$AV) r !== void 0 && (r.strings !== void 0 ? (r._$AI(e, r, i), i += r.strings.length - 2) : r._$AI(e[i])), i++;
  }
}
class V {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(e, i, r, s) {
    this.type = 2, this._$AH = u, this._$AN = void 0, this._$AA = e, this._$AB = i, this._$AM = r, this.options = s, this._$Cv = s?.isConnected ?? !0;
  }
  get parentNode() {
    let e = this._$AA.parentNode;
    const i = this._$AM;
    return i !== void 0 && e?.nodeType === 11 && (e = i.parentNode), e;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(e, i = this) {
    e = U(this, e, i), F(e) ? e === u || e == null || e === "" ? (this._$AH !== u && this._$AR(), this._$AH = u) : e !== this._$AH && e !== D && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : Fe(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== u && F(this._$AH) ? this._$AA.nextSibling.data = e : this.T(M.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    const { values: i, _$litType$: r } = e, s = typeof r == "number" ? this._$AC(e) : (r.el === void 0 && (r.el = W.createElement(Ce(r.h, r.h[0]), this.options)), r);
    if (this._$AH?._$AD === s) this._$AH.p(i);
    else {
      const a = new He(s, this), o = a.u(this.options);
      a.p(i), this.T(o), this._$AH = a;
    }
  }
  _$AC(e) {
    let i = $e.get(e.strings);
    return i === void 0 && $e.set(e.strings, i = new W(e)), i;
  }
  k(e) {
    ce(this._$AH) || (this._$AH = [], this._$AR());
    const i = this._$AH;
    let r, s = 0;
    for (const a of e) s === i.length ? i.push(r = new V(this.O(B()), this.O(B()), this, this.options)) : r = i[s], r._$AI(a), s++;
    s < i.length && (this._$AR(r && r._$AB.nextSibling, s), i.length = s);
  }
  _$AR(e = this._$AA.nextSibling, i) {
    for (this._$AP?.(!1, !0, i); e !== this._$AB; ) {
      const r = _e(e).nextSibling;
      _e(e).remove(), e = r;
    }
  }
  setConnected(e) {
    this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
  }
}
class re {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, i, r, s, a) {
    this.type = 1, this._$AH = u, this._$AN = void 0, this.element = e, this.name = i, this._$AM = s, this.options = a, r.length > 2 || r[0] !== "" || r[1] !== "" ? (this._$AH = Array(r.length - 1).fill(new String()), this.strings = r) : this._$AH = u;
  }
  _$AI(e, i = this, r, s) {
    const a = this.strings;
    let o = !1;
    if (a === void 0) e = U(this, e, i, 0), o = !F(e) || e !== this._$AH && e !== D, o && (this._$AH = e);
    else {
      const l = e;
      let n, p;
      for (e = a[0], n = 0; n < a.length - 1; n++) p = U(this, l[r + n], i, n), p === D && (p = this._$AH[n]), o ||= !F(p) || p !== this._$AH[n], p === u ? e = u : e !== u && (e += (p ?? "") + a[n + 1]), this._$AH[n] = p;
    }
    o && !s && this.j(e);
  }
  j(e) {
    e === u ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class Ve extends re {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === u ? void 0 : e;
  }
}
class Ke extends re {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== u);
  }
}
class Qe extends re {
  constructor(e, i, r, s, a) {
    super(e, i, r, s, a), this.type = 5;
  }
  _$AI(e, i = this) {
    if ((e = U(this, e, i, 0) ?? u) === D) return;
    const r = this._$AH, s = e === u && r !== u || e.capture !== r.capture || e.once !== r.once || e.passive !== r.passive, a = e !== u && (r === u || s);
    s && this.element.removeEventListener(this.name, this, r), a && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class Je {
  constructor(e, i, r) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = i, this.options = r;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    U(this, e);
  }
}
const Ze = de.litHtmlPolyfillSupport;
Ze?.(W, V), (de.litHtmlVersions ??= []).push("3.3.3");
const Ge = (t, e, i) => {
  const r = i?.renderBefore ?? e;
  let s = r._$litPart$;
  if (s === void 0) {
    const a = i?.renderBefore ?? null;
    r._$litPart$ = s = new V(e.insertBefore(B(), a), a, void 0, i ?? {});
  }
  return s._$AI(t), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ue = globalThis;
class k extends T {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    const e = super.createRenderRoot();
    return this.renderOptions.renderBefore ??= e.firstChild, e;
  }
  update(e) {
    const i = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Ge(i, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(!0);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(!1);
  }
  render() {
    return D;
  }
}
k._$litElement$ = !0, k.finalized = !0, ue.litElementHydrateSupport?.({ LitElement: k });
const Xe = ue.litElementPolyfillSupport;
Xe?.({ LitElement: k });
(ue.litElementVersions ??= []).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const K = (t) => (e, i) => {
  i !== void 0 ? i.addInitializer(() => {
    customElements.define(t, e);
  }) : customElements.define(t, e);
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Ye = { attribute: !0, type: String, converter: Y, reflect: !1, hasChanged: le }, et = (t = Ye, e, i) => {
  const { kind: r, metadata: s } = i;
  let a = globalThis.litPropertyMetadata.get(s);
  if (a === void 0 && globalThis.litPropertyMetadata.set(s, a = /* @__PURE__ */ new Map()), r === "setter" && ((t = Object.create(t)).wrapped = !0), a.set(i.name, t), r === "accessor") {
    const { name: o } = i;
    return { set(l) {
      const n = e.get.call(this);
      e.set.call(this, l), this.requestUpdate(o, n, t, !0, l);
    }, init(l) {
      return l !== void 0 && this.C(o, void 0, t, l), l;
    } };
  }
  if (r === "setter") {
    const { name: o } = i;
    return function(l) {
      const n = this[o];
      e.call(this, l), this.requestUpdate(o, n, t, !0, l);
    };
  }
  throw Error("Unsupported decorator location: " + r);
};
function m(t) {
  return (e, i) => typeof i == "object" ? et(t, e, i) : ((r, s, a) => {
    const o = s.hasOwnProperty(a);
    return s.constructor.createProperty(a, r), o ? Object.getOwnPropertyDescriptor(s, a) : void 0;
  })(t, e, i);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function h(t) {
  return m({ ...t, state: !0, attribute: !1 });
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const tt = (t, e, i) => (i.configurable = !0, i.enumerable = !0, Reflect.decorate && typeof e != "object" && Object.defineProperty(t, e, i), i);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function pe(t, e) {
  return (i, r, s) => {
    const a = (o) => o.renderRoot?.querySelector(t) ?? null;
    return tt(i, r, { get() {
      return a(this);
    } });
  };
}
const it = 3, rt = 15, st = 15;
function at(t) {
  return Number.isFinite(t) ? Math.max(it, Math.min(rt, Math.round(t))) : 8;
}
function L(t) {
  if (t == null || !Number.isFinite(t))
    return "--:--";
  const e = Math.max(0, Math.floor(t)), i = Math.floor(e / 60), r = e % 60;
  return `${String(i).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}
function ot(t) {
  if (t == null || !Number.isFinite(t))
    return "--:--";
  const e = Math.max(0, Math.ceil(t)), i = Math.floor(e / 60), r = e % 60;
  return `-${String(i).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}
function ae(t) {
  if (t == null || !Number.isFinite(t))
    return "--:--.-";
  const e = Math.max(0, Math.round(t * 10) / 10), i = Math.floor(e / 60), r = Math.floor(e % 60), s = Math.round((e - Math.floor(e)) * 10);
  return s === 10 ? `${i}:${String(r + 1).padStart(2, "0")}.0` : `${i}:${String(r).padStart(2, "0")}.${s}`;
}
function ke(t, e, i) {
  const r = i != null && Number.isFinite(i) && i > 1 ? i - 1 : Math.max(0, t + Math.max(0, e)), s = Math.max(0, Math.min(r, t + e));
  return Math.round(s * 10) / 10;
}
function nt(t, e) {
  if (t == null || e === null || e === void 0 || !Number.isFinite(t) || !Number.isFinite(e) || t <= 0 || e <= 0)
    return {
      tier: "neutral",
      deltaPct: null,
      formattedDelta: "N/A",
      recommendedPreset: null,
      label: "BPM fehlt",
      syncCapable: !1,
      normalizedBpmB: null
    };
  const i = [e, e * 2, e / 2];
  let r = i[0], s = Math.abs(t - r);
  for (const f of i.slice(1)) {
    const d = Math.abs(t - f);
    d < s && (s = d, r = f);
  }
  const a = (r - t) / t * 100, o = Math.abs(r - t) / t, l = Math.round(a * 10) / 10, p = `${l > 0 ? "+" : ""}${l.toFixed(1)}%`;
  return o <= 0.12 ? {
    tier: "green",
    deltaPct: l,
    formattedDelta: p,
    recommendedPreset: "club_bass_swap",
    label: "Bass-Swap",
    syncCapable: o <= 0.06,
    normalizedBpmB: r
  } : o <= 0.2 ? {
    tier: "yellow",
    deltaPct: l,
    formattedDelta: p,
    recommendedPreset: "echo_out",
    label: "Echo-Out",
    syncCapable: !1,
    normalizedBpmB: r
  } : {
    tier: "red",
    deltaPct: l,
    formattedDelta: p,
    recommendedPreset: "quick_cut",
    label: "Quick-Cut",
    syncCapable: !1,
    normalizedBpmB: r
  };
}
function lt(t, e = Date.now()) {
  if (!t) return 0;
  const i = Number.isFinite(t.elapsed_time) ? t.elapsed_time : 0;
  if (t.state !== "playing")
    return Math.max(0, i);
  const r = (t.elapsed_time_last_updated || e / 1e3) * 1e3, s = Math.max(0, (e - r) / 1e3), a = Number.isFinite(t.playback_speed) && t.playback_speed > 0 ? t.playback_speed : 1, o = i + s * a;
  return t.duration && t.duration > 0 ? Math.min(t.duration, Math.max(0, o)) : Math.max(0, o);
}
function dt(t, e) {
  return e === "playing" && t !== null && t !== void 0 && Number.isFinite(t) && t <= st;
}
function A(t) {
  return !t || t.is_seekable === !1 ? !1 : t.duration !== null && t.duration !== void 0 && t.duration > 0;
}
function G(t, e) {
  if (!t) return null;
  if (e) {
    const i = t.queue_items.find((r) => r.queue_item_id === e);
    if (i) return i;
    if (t.deck_b_default?.queue_item_id === e)
      return t.deck_b_default;
  }
  return t.deck_b_default ?? t.queue_items[0] ?? null;
}
function te(t) {
  return t == null || !Number.isFinite(t) || t <= 0 ? "-- BPM" : `${t.toFixed(1)} BPM`;
}
function b(t) {
  return !t || typeof t != "string" ? !1 : t.startsWith("/api/ma_dj/") ? t.includes("authSig=") : !0;
}
function ct(t) {
  const e = new TextEncoder().encode(t);
  let i = "";
  for (let r = 0; r < e.length; r += 1)
    i += String.fromCharCode(e[r]);
  return btoa(i).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
const Q = H`
  :host {
    --dj-bg: #080a0e;
    --dj-surface: #11151d;
    --dj-surface-elevated: #19202c;
    --dj-surface-hover: #212a3a;
    --dj-border: #263144;
    --dj-border-strong: #35455e;
    --dj-text: #eef3fb;
    --dj-text-muted: #8b9ab2;
    --dj-deck-a: #00d2ff;
    --dj-deck-a-dim: rgba(0, 210, 255, 0.14);
    --dj-deck-b: #ff9500;
    --dj-deck-b-dim: rgba(255, 149, 0, 0.15);
    --dj-red: #ff3b30;
    --dj-red-dim: rgba(255, 59, 48, 0.18);
    --dj-green: #30d158;
    --dj-green-dim: rgba(48, 209, 88, 0.16);
    --dj-yellow: #ffd60a;
    --dj-yellow-dim: rgba(255, 214, 10, 0.16);
    --dj-mono: 'JetBrains Mono', 'SFMono-Regular', ui-monospace, Menlo, Monaco, Consolas, monospace;
    --dj-sans: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;

    display: block;
    box-sizing: border-box;
    background: var(--dj-bg);
    color: var(--dj-text);
    font-family: var(--dj-sans);
    min-height: 100vh;
    width: 100%;
  }

  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  button,
  input,
  select {
    font-family: inherit;
    color: inherit;
  }

  .panel-shell {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 12px;
    min-height: 100vh;
    max-width: 1680px;
    margin: 0 auto;
  }

  /* Top Bar */
  .top-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    background: var(--dj-surface);
    border: 1px solid var(--dj-border);
    border-radius: 10px;
    padding: 10px 14px;
  }

  .brand-group {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }

  .menu-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border-radius: 8px;
    border: 1px solid var(--dj-border);
    background: var(--dj-surface-elevated);
    cursor: pointer;
    font-size: 18px;
  }

  .brand-title {
    font-weight: 800;
    letter-spacing: 0.08em;
    font-size: 14px;
    text-transform: uppercase;
    white-space: nowrap;
  }

  .player-selector {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1 1 220px;
    max-width: 380px;
  }

  .player-selector select {
    width: 100%;
    background: var(--dj-surface-elevated);
    border: 1px solid var(--dj-border-strong);
    border-radius: 8px;
    padding: 8px 10px;
    font-size: 13px;
    font-weight: 600;
    outline: none;
    cursor: pointer;
  }

  .badge-flow {
    font-family: var(--dj-mono);
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.08em;
    padding: 4px 7px;
    border-radius: 4px;
    border: 1px solid var(--dj-green);
    color: var(--dj-green);
    background: var(--dj-green-dim);
    white-space: nowrap;
  }

  .badge-flow.off {
    border-color: var(--dj-border-strong);
    color: var(--dj-text-muted);
    background: transparent;
  }

  .top-controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
  }

  .master-toggle {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 14px;
    border-radius: 8px;
    border: 1px solid var(--dj-border-strong);
    background: var(--dj-surface-elevated);
    font-weight: 800;
    font-size: 12px;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    cursor: pointer;
    transition: all 140ms ease;
  }

  .master-toggle.active {
    border-color: var(--dj-green);
    background: var(--dj-green-dim);
    color: var(--dj-green);
    box-shadow: 0 0 14px rgba(48, 209, 88, 0.25);
  }

  .limiter-btn {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 8px 11px;
    border-radius: 8px;
    border: 1px solid var(--dj-border);
    background: var(--dj-surface-elevated);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    cursor: pointer;
  }

  .led-dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: #3a4458;
    display: inline-block;
  }

  .limiter-btn.active {
    border-color: var(--dj-yellow);
    color: var(--dj-yellow);
  }

  .limiter-btn.active .led-dot {
    background: var(--dj-yellow);
    box-shadow: 0 0 8px var(--dj-yellow);
  }

  .cf-slider-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.04em;
    color: var(--dj-text-muted);
    background: var(--dj-surface-elevated);
    border: 1px solid var(--dj-border);
    border-radius: 8px;
    padding: 5px 10px;
  }

  .cf-slider-wrap input[type='range'] {
    width: 96px;
    accent-color: var(--dj-deck-a);
    cursor: pointer;
  }

  .cf-val {
    font-family: var(--dj-mono);
    color: var(--dj-text);
    font-variant-numeric: tabular-nums;
    min-width: 28px;
    text-align: right;
  }

  /* Reconnect Banner */
  .reconnect-banner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 14px;
    border-radius: 8px;
    background: var(--dj-red-dim);
    border: 1px solid var(--dj-red);
    color: #ffd6d4;
    font-size: 13px;
    font-weight: 600;
  }

  .reconnect-banner strong {
    color: #fff;
  }

  /* Main 2-Deck + Mixer Grid */
  .decks-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 270px minmax(0, 1fr);
    gap: 12px;
    align-items: stretch;
  }

  @media (max-width: 1040px) {
    .decks-grid {
      grid-template-columns: 1fr;
    }
  }

  /* Shared card styling for decks & mixer */
  .deck-card {
    background: var(--dj-surface);
    border: 1px solid var(--dj-border);
    border-radius: 12px;
    padding: 14px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
  }

  .deck-card.deck-a {
    border-top: 3px solid var(--dj-deck-a);
  }

  .deck-card.deck-b {
    border-top: 3px solid var(--dj-deck-b);
  }

  .deck-card.mixer {
    border-top: 3px solid #6b7b96;
  }

  .pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-family: var(--dj-mono);
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.08em;
    padding: 4px 8px;
    border-radius: 999px;
    text-transform: uppercase;
    border: 1px solid var(--dj-border-strong);
    color: var(--dj-text-muted);
    background: rgba(255, 255, 255, 0.02);
  }

  .pill.on-air {
    border-color: var(--dj-red);
    background: var(--dj-red-dim);
    color: #ff6961;
  }

  .pill.active-cyan {
    border-color: var(--dj-deck-a);
    background: var(--dj-deck-a-dim);
    color: var(--dj-deck-a);
  }

  .pill.active-amber {
    border-color: var(--dj-deck-b);
    background: var(--dj-deck-b-dim);
    color: var(--dj-deck-b);
  }

  .pill.active-green {
    border-color: var(--dj-green);
    background: var(--dj-green-dim);
    color: var(--dj-green);
  }

  .pill.active-yellow {
    border-color: var(--dj-yellow);
    background: var(--dj-yellow-dim);
    color: var(--dj-yellow);
  }

  .cover {
    width: 68px;
    height: 68px;
    border-radius: 8px;
    background: var(--dj-surface-elevated);
    border: 1px solid var(--dj-border);
    overflow: hidden;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--dj-text-muted);
    font-size: 26px;
  }

  .cover img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  @keyframes blink-red {
    0%,
    100% {
      color: var(--dj-red);
      text-shadow: 0 0 18px rgba(255, 59, 48, 0.65);
    }
    50% {
      color: #ff9c97;
      text-shadow: none;
    }
  }

  @keyframes pulse-buffer {
    0%,
    100% {
      box-shadow: 0 0 0 0 rgba(255, 149, 0, 0.45);
      opacity: 1;
    }
    50% {
      box-shadow: 0 0 22px 4px rgba(255, 149, 0, 0.25);
      opacity: 0.82;
    }
  }
`;
var ut = Object.defineProperty, pt = Object.getOwnPropertyDescriptor, J = (t, e, i, r) => {
  for (var s = r > 1 ? void 0 : r ? pt(e, i) : e, a = t.length - 1, o; a >= 0; a--)
    (o = t[a]) && (s = (r ? o(e, i, s) : o(s)) || s);
  return r && s && ut(e, i, s), s;
};
let I = class extends k {
  constructor() {
    super(...arguments), this.deck = null, this.imageUrl = null, this.crossfadeDuration = 8, this.nowMs = Date.now();
  }
  _onPlayPause() {
    this.dispatchEvent(new CustomEvent("transport", { detail: "play_pause", bubbles: !0, composed: !0 }));
  }
  render() {
    const t = this.deck;
    if (!t)
      return c`
        <section class="deck-card deck-a">
          <div class="deck-top">
            <span class="deck-label">DECK A · LIVE</span>
            <span class="pill">IDLE</span>
          </div>
          <div class="empty-state">Kein aktiver Track auf Deck A</div>
        </section>
      `;
    const e = lt(t, this.nowMs), i = t.duration && t.duration > 0 ? t.duration : null, r = i !== null ? Math.max(0, i - e) : null, s = dt(r, t.state), a = i !== null ? Math.min(100, e / i * 100) : 0, o = i !== null && t.is_seekable ? Math.min(40, this.crossfadeDuration / i * 100) : 0, l = t.state === "playing", n = b(this.imageUrl) ? this.imageUrl : b(t.image_url) ? t.image_url : null;
    return c`
      <section class="deck-card deck-a">
        <div class="deck-top">
          <span class="deck-label">DECK A · ON AIR / LIVE</span>
          <div style="display:flex;align-items:center;gap:6px;">
            <span class="pill ${l ? "on-air" : ""}">
              ${l ? "● ON AIR" : t.state.toUpperCase()}
            </span>
            <button class="transport-btn" @click=${this._onPlayPause} title="Play / Pause">
              ${l ? "❚❚" : "▶"}
            </button>
          </div>
        </div>

        <div class="track-header">
          <div class="cover">
            ${n ? c`<img src=${n} alt=${t.title} />` : "♫"}
          </div>
          <div class="track-meta">
            <div class="track-title" title=${t.title}>${t.title}</div>
            <div class="track-artist" title=${t.artist}>${t.artist || "Unbekannter Interpret"}</div>
            <div class="badges-row">
              <span class="bpm-badge">${te(t.bpm)}</span>
              ${t.camelot_key ? c`<span class="key-badge">${t.camelot_key}</span>` : u}
              ${t.is_seekable ? u : c`<span class="pill active-amber">LIVE STREAM</span>`}
            </div>
          </div>
        </div>

        <div class="time-display">
          <div>
            <div class="elapsed-label">Restzeit</div>
            <div class="remaining ${s ? "warning" : ""}">
              ${ot(r)}
            </div>
          </div>
          <div class="elapsed-block">
            <span class="elapsed-label">Medienzeit</span>
            <span class="elapsed-val">
              ${L(e)} / ${L(i)}
            </span>
            ${t.seek_offset > 0.5 ? c`<span class="offset-note">Offset +${t.seek_offset.toFixed(1)}s</span>` : u}
          </div>
        </div>

        <div class="phase-bar-wrap">
          <div class="phase-bar" aria-label="Fortschritt und Outro-Zone">
            <div class="progress-fill" style="width: ${a.toFixed(2)}%"></div>
            ${o > 0 ? c`<div
                  class="outro-zone"
                  style="width: ${o.toFixed(2)}%"
                  title="Crossfade / Outro-Zone (${this.crossfadeDuration}s)"
                ></div>` : u}
            <div class="playhead" style="left: ${a.toFixed(2)}%"></div>
          </div>
          <div class="phase-legend">
            <span>START</span>
            <span>${o > 0 ? `OUTRO-ZONE (${this.crossfadeDuration}s)` : "LIVE"}</span>
          </div>
        </div>

        <div class="status-pills">
          <span class="pill ${t.intro_skipped ? "active-yellow" : ""}">INTRO SKIPPED</span>
          <span class="pill ${t.outro_armed ? "active-amber" : ""}">OUTRO ARMED</span>
          <span class="pill ${t.flow_active ? "active-green" : ""}">FLOW ACTIVE</span>
        </div>
      </section>
    `;
  }
};
I.styles = [
  Q,
  H`
      :host {
        display: block;
        min-height: 0;
      }

      .deck-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }

      .deck-label {
        font-family: var(--dj-mono);
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.12em;
        color: var(--dj-deck-a);
      }

      .track-header {
        display: flex;
        align-items: center;
        gap: 12px;
        min-width: 0;
      }

      .track-meta {
        flex: 1 1 auto;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .track-title {
        font-size: 18px;
        font-weight: 800;
        line-height: 1.2;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .track-artist {
        font-size: 13px;
        color: var(--dj-text-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .badges-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        margin-top: 2px;
      }

      .bpm-badge {
        font-family: var(--dj-mono);
        font-size: 12px;
        font-weight: 800;
        color: var(--dj-deck-a);
        background: var(--dj-deck-a-dim);
        border: 1px solid var(--dj-deck-a);
        border-radius: 5px;
        padding: 2px 7px;
        font-variant-numeric: tabular-nums;
      }

      .key-badge {
        font-family: var(--dj-mono);
        font-size: 11px;
        font-weight: 700;
        color: var(--dj-text);
        background: var(--dj-surface-elevated);
        border: 1px solid var(--dj-border-strong);
        border-radius: 5px;
        padding: 2px 6px;
      }

      .time-display {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: 12px;
        background: var(--dj-surface-elevated);
        border: 1px solid var(--dj-border);
        border-radius: 10px;
        padding: 12px 14px;
      }

      .remaining {
        font-family: var(--dj-mono);
        font-size: 40px;
        font-weight: 900;
        line-height: 1;
        letter-spacing: -0.02em;
        font-variant-numeric: tabular-nums;
        color: var(--dj-text);
      }

      .remaining.warning {
        animation: blink-red 0.75s ease-in-out infinite;
      }

      .elapsed-block {
        text-align: right;
        display: flex;
        flex-direction: column;
        gap: 3px;
      }

      .elapsed-label {
        font-size: 10px;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--dj-text-muted);
      }

      .elapsed-val {
        font-family: var(--dj-mono);
        font-size: 16px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        color: var(--dj-deck-a);
      }

      .offset-note {
        font-family: var(--dj-mono);
        font-size: 10px;
        color: var(--dj-yellow);
      }

      .phase-bar-wrap {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      .phase-bar {
        position: relative;
        height: 22px;
        border-radius: 6px;
        background: #0d121a;
        border: 1px solid var(--dj-border-strong);
        overflow: hidden;
      }

      .progress-fill {
        position: absolute;
        top: 0;
        left: 0;
        bottom: 0;
        background: linear-gradient(90deg, rgba(0, 210, 255, 0.25), rgba(0, 210, 255, 0.65));
        transition: width 220ms linear;
      }

      .outro-zone {
        position: absolute;
        top: 0;
        right: 0;
        bottom: 0;
        background: repeating-linear-gradient(
          -45deg,
          rgba(255, 59, 48, 0.22),
          rgba(255, 59, 48, 0.22) 6px,
          rgba(255, 149, 0, 0.22) 6px,
          rgba(255, 149, 0, 0.22) 12px
        );
        border-left: 2px solid var(--dj-red);
      }

      .playhead {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 2px;
        background: #fff;
        box-shadow: 0 0 6px #fff;
      }

      .phase-legend {
        display: flex;
        justify-content: space-between;
        font-family: var(--dj-mono);
        font-size: 10px;
        color: var(--dj-text-muted);
      }

      .status-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: auto;
      }

      .transport-btn {
        padding: 5px 10px;
        border-radius: 6px;
        border: 1px solid var(--dj-deck-a);
        background: var(--dj-deck-a-dim);
        color: var(--dj-deck-a);
        font-family: var(--dj-mono);
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
        letter-spacing: 0.05em;
      }

      .empty-state {
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 180px;
        color: var(--dj-text-muted);
        font-size: 14px;
        background: var(--dj-surface-elevated);
        border: 1px dashed var(--dj-border-strong);
        border-radius: 10px;
      }
    `
];
J([
  m({ type: Object })
], I.prototype, "deck", 2);
J([
  m({ type: String })
], I.prototype, "imageUrl", 2);
J([
  m({ type: Number })
], I.prototype, "crossfadeDuration", 2);
J([
  m({ type: Number })
], I.prototype, "nowMs", 2);
I = J([
  K("ma-dj-deck-live")
], I);
var ht = Object.defineProperty, ft = Object.getOwnPropertyDescriptor, w = (t, e, i, r) => {
  for (var s = r > 1 ? void 0 : r ? ft(e, i) : e, a = t.length - 1, o; a >= 0; a--)
    (o = t[a]) && (s = (r ? o(e, i, s) : o(s)) || s);
  return r && s && ht(e, i, s), s;
};
const N = "Kein Cue-Point für Live-Streams", mt = 72;
let v = class extends k {
  constructor() {
    super(...arguments), this.track = null, this.deckABpm = null, this.imageUrl = null, this.previewUrl = null, this.waveform = null, this.cuePosition = null, this._previewPlaying = !1, this._previewTime = 0, this._previewVolume = 0.85, this._previewError = null, this._isDragging = !1, this._loadedTrackId = null;
  }
  updated(t) {
    if (t.has("track")) {
      const e = this.track?.queue_item_id ?? null;
      e !== this._loadedTrackId && (this._loadedTrackId = e, this.stopPreview(), this._previewTime = 0, this._previewError = null);
    }
    t.has("previewUrl") && this._previewPlaying && this._audioEl && b(this.previewUrl) && this._audioEl.src !== this.previewUrl && (this._audioEl.src = this.previewUrl, this._audioEl.volume = this._previewVolume, this._audioEl.play().catch((e) => {
      this._previewError = `Preview konnte nicht gestartet werden: ${String(e)}`, this._previewPlaying = !1;
    }));
  }
  disconnectedCallback() {
    this.stopPreview(), super.disconnectedCallback();
  }
  stopPreview() {
    this._audioEl && this._audioEl.pause(), this._previewPlaying = !1;
  }
  _emitCueChange(t) {
    this.dispatchEvent(
      new CustomEvent("cue-change", { detail: t, bubbles: !0, composed: !0 })
    );
  }
  async _togglePreview() {
    if (this.track) {
      if (this._previewPlaying) {
        this.stopPreview();
        return;
      }
      if (this._previewError = null, !b(this.previewUrl)) {
        this.dispatchEvent(
          new CustomEvent("request-preview", { detail: this.track, bubbles: !0, composed: !0 })
        ), this._previewPlaying = !0;
        return;
      }
      if (this._audioEl) {
        (!this._audioEl.src || !this._audioEl.src.includes(this.previewUrl)) && (this._audioEl.src = this.previewUrl), this._audioEl.volume = this._previewVolume, A(this.track) && this._previewTime > 0 && Number.isFinite(this._audioEl.duration) && (this._audioEl.currentTime = Math.min(this._previewTime, this._audioEl.duration));
        try {
          await this._audioEl.play(), this._previewPlaying = !0;
        } catch (t) {
          this._previewError = `Preview konnte nicht gestartet werden: ${String(t)}`, this._previewPlaying = !1;
        }
      }
    }
  }
  _onPreviewVolChange(t) {
    const e = Number(t.target.value);
    this._previewVolume = Math.max(0, Math.min(1, e)), this._audioEl && (this._audioEl.volume = this._previewVolume);
  }
  _onAudioTimeUpdate() {
    this._audioEl && !this._isDragging && (this._previewTime = this._audioEl.currentTime || 0);
  }
  _onAudioEnded() {
    this._previewPlaying = !1;
  }
  _onAudioError() {
    this._previewPlaying = !1, this._previewError = "Audio-Preview stream konnte nicht geladen werden.";
  }
  _seekFromPointer(t) {
    if (!this.track || !A(this.track) || !this._waveformEl) return;
    const e = this._waveformEl.getBoundingClientRect();
    if (e.width <= 0) return;
    const i = Math.max(0, Math.min(1, (t - e.left) / e.width)), r = this.track.duration ?? 0, s = Math.round(i * r * 10) / 10;
    this._previewTime = s, this._audioEl && this._audioEl.readyState >= 1 && Number.isFinite(this._audioEl.duration) && (this._audioEl.currentTime = Math.min(s, this._audioEl.duration));
  }
  _onPointerDown(t) {
    !this.track || !A(this.track) || (this._isDragging = !0, t.currentTarget.setPointerCapture(t.pointerId), this._seekFromPointer(t.clientX));
  }
  _onPointerMove(t) {
    this._isDragging && this._seekFromPointer(t.clientX);
  }
  _onPointerUp() {
    this._isDragging = !1;
  }
  _onSetCue() {
    if (!this.track || !A(this.track)) return;
    const t = Math.round(this._previewTime * 10) / 10;
    this._emitCueChange(ke(t, 0, this.track.duration));
  }
  _onNudgeCue(t) {
    if (!this.track || !A(this.track)) return;
    const e = this.cuePosition ?? this._previewTime, i = ke(e, t, this.track.duration);
    this._emitCueChange(i), this._previewTime = i, this._audioEl && this._audioEl.readyState >= 1 && Number.isFinite(this._audioEl.duration) && (this._audioEl.currentTime = Math.min(i, this._audioEl.duration));
  }
  _onJumpCue() {
    !this.track || !A(this.track) || this.cuePosition === null || (this._previewTime = this.cuePosition, this._audioEl && this._audioEl.readyState >= 1 && Number.isFinite(this._audioEl.duration) && (this._audioEl.currentTime = Math.min(this.cuePosition, this._audioEl.duration)));
  }
  _onClearCue() {
    this._emitCueChange(null);
  }
  _getBars() {
    return this.waveform && this.waveform.length > 0 ? this.waveform : Array.from({ length: mt }, (t, e) => {
      const i = 0.28 + 0.45 * Math.abs(Math.sin(e * 0.37) * Math.cos(e * 0.13));
      return Math.min(0.95, i);
    });
  }
  render() {
    const t = this.track;
    if (!t)
      return c`
        <section class="deck-card deck-b">
          <div class="deck-top">
            <span class="deck-label">DECK B · CUE / PREVIEW</span>
            <span class="pill">EMPTY</span>
          </div>
          <div class="empty-state">Kein nächster Track in der Warteschlange</div>
          <audio style="display:none"></audio>
        </section>
      `;
    const e = A(t), i = t.duration && t.duration > 0 ? t.duration : null, r = nt(this.deckABpm, t.bpm), s = i !== null ? Math.min(100, this._previewTime / i * 100) : 0, a = i !== null && this.cuePosition !== null ? Math.min(100, this.cuePosition / i * 100) : null, o = this._getBars(), l = b(this.imageUrl) ? this.imageUrl : b(t.image_url) ? t.image_url : null;
    return c`
      <section class="deck-card deck-b">
        <div class="deck-top">
          <span class="deck-label">DECK B · CUE / PREVIEW</span>
          <span class="pill ${this._previewPlaying ? "active-amber" : ""}">
            ${this._previewPlaying ? "🎧 PREVIEWING" : "READY"}
          </span>
        </div>

        <div class="track-header">
          <div class="cover">
            ${l ? c`<img src=${l} alt=${t.title} />` : "♪"}
          </div>
          <div class="track-meta">
            <div class="track-title" title=${t.title}>${t.title}</div>
            <div class="track-artist" title=${t.artist}>
              ${t.artist || "Unbekannter Interpret"}
            </div>
            <div class="badges-row">
              <span class="bpm-badge">${te(t.bpm)}</span>
              <span
                class="bpm-diff ${r.tier}"
                title=${r.recommendedPreset ? `Empfohlen: ${r.label}` : "BPM-Analyse ausstehend"}
              >
                ${r.formattedDelta} · ${r.label}
              </span>
            </div>
          </div>
        </div>

        <div class="preview-row">
          <button
            class="cue-listen-btn ${this._previewPlaying ? "playing" : ""}"
            @click=${this._togglePreview}
            title="Nur lokal im Browser vorhören"
          >
            🎧 ${this._previewPlaying ? "STOP CUE" : "CUE LISTEN"}
          </button>
          <div class="preview-vol">
            <span>VOL</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              .value=${String(this._previewVolume)}
              @input=${this._onPreviewVolChange}
              aria-label="Preview-Lautstärke"
            />
          </div>
          <span class="preview-time">
            ${ae(this._previewTime)} / ${L(i)}
          </span>
        </div>

        <div class="waveform-wrap">
          <div
            class="waveform ${e ? "" : "disabled"}"
            title=${e ? "Klicken oder ziehen zum Vorhören" : N}
            @pointerdown=${this._onPointerDown}
            @pointermove=${this._onPointerMove}
            @pointerup=${this._onPointerUp}
          >
            ${o.map((n, p) => {
      const f = p / o.length * 100;
      return c`<div
                class="wf-bar ${f <= s ? "played" : ""}"
                style="height: ${Math.max(12, Math.round(n * 100))}%"
              ></div>`;
    })}
            ${a !== null ? c`<div class="wf-cue-pin" style="left: ${a.toFixed(2)}%"></div>` : u}
            <div class="wf-cursor" style="left: ${s.toFixed(2)}%"></div>
          </div>
          ${this._previewError ? c`<div class="preview-error">${this._previewError}</div>` : u}
        </div>

        <div class="cue-box">
          <div class="cue-header">
            <span>Start ab Drop (Cue-Point)</span>
            <span class="cue-readout ${this.cuePosition === null ? "none" : ""}">
              ${this.cuePosition !== null ? ae(this.cuePosition) : "Auto Intro-Skip"}
            </span>
          </div>

          <div class="cue-main-actions">
            <button
              class="btn-cue primary"
              ?disabled=${!e}
              title=${e ? "Aktuelle Preview-Position als Cue speichern" : N}
              @click=${this._onSetCue}
            >
              SET CUE
            </button>
            <button
              class="btn-cue"
              ?disabled=${!e || this.cuePosition === null}
              title=${e ? "Im Preview zum gesetzten Cue springen" : N}
              @click=${this._onJumpCue}
            >
              JUMP CUE
            </button>
            <button
              class="btn-cue danger"
              ?disabled=${!e || this.cuePosition === null}
              title=${e ? "Cue löschen (Auto Intro-Skip aktiv)" : N}
              @click=${this._onClearCue}
            >
              CLEAR CUE
            </button>
          </div>

          <div class="cue-actions">
            ${[-1, -0.2, 0.2, 1].map(
      (n) => c`
                <button
                  class="btn-cue"
                  ?disabled=${!e}
                  title=${e ? `Cue um ${n > 0 ? `+${n}` : n}s anpassen` : N}
                  @click=${() => this._onNudgeCue(n)}
                >
                  ${n > 0 ? `+${n}` : n}s
                </button>
              `
    )}
          </div>
        </div>

        <audio
          preload="none"
          style="display:none"
          @timeupdate=${this._onAudioTimeUpdate}
          @ended=${this._onAudioEnded}
          @error=${this._onAudioError}
        ></audio>
      </section>
    `;
  }
};
v.styles = [
  Q,
  H`
      :host {
        display: block;
        min-height: 0;
      }

      .deck-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }

      .deck-label {
        font-family: var(--dj-mono);
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.12em;
        color: var(--dj-deck-b);
      }

      .track-header {
        display: flex;
        align-items: center;
        gap: 12px;
        min-width: 0;
      }

      .track-meta {
        flex: 1 1 auto;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .track-title {
        font-size: 18px;
        font-weight: 800;
        line-height: 1.2;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .track-artist {
        font-size: 13px;
        color: var(--dj-text-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .badges-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        margin-top: 2px;
      }

      .bpm-badge {
        font-family: var(--dj-mono);
        font-size: 12px;
        font-weight: 800;
        color: var(--dj-deck-b);
        background: var(--dj-deck-b-dim);
        border: 1px solid var(--dj-deck-b);
        border-radius: 5px;
        padding: 2px 7px;
        font-variant-numeric: tabular-nums;
      }

      .bpm-diff {
        font-family: var(--dj-mono);
        font-size: 11px;
        font-weight: 800;
        border-radius: 5px;
        padding: 2px 7px;
        font-variant-numeric: tabular-nums;
        border: 1px solid var(--dj-border-strong);
        color: var(--dj-text-muted);
      }

      .bpm-diff.green {
        color: var(--dj-green);
        border-color: var(--dj-green);
        background: var(--dj-green-dim);
      }

      .bpm-diff.yellow {
        color: var(--dj-yellow);
        border-color: var(--dj-yellow);
        background: var(--dj-yellow-dim);
      }

      .bpm-diff.red {
        color: var(--dj-red);
        border-color: var(--dj-red);
        background: var(--dj-red-dim);
      }

      /* Preview Audio Row */
      .preview-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px;
        background: var(--dj-surface-elevated);
        border: 1px solid var(--dj-border);
        border-radius: 8px;
        padding: 8px 10px;
      }

      .cue-listen-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 8px 12px;
        border-radius: 7px;
        border: 1px solid var(--dj-deck-b);
        background: transparent;
        color: var(--dj-deck-b);
        font-family: var(--dj-mono);
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.06em;
        cursor: pointer;
        transition: all 140ms ease;
      }

      .cue-listen-btn.playing {
        background: var(--dj-deck-b);
        color: #111;
        box-shadow: 0 0 14px rgba(255, 149, 0, 0.35);
      }

      .preview-vol {
        display: flex;
        align-items: center;
        gap: 6px;
        flex: 1 1 120px;
        font-size: 11px;
        color: var(--dj-text-muted);
      }

      .preview-vol input[type='range'] {
        width: 100%;
        accent-color: var(--dj-deck-b);
        cursor: pointer;
      }

      .preview-time {
        font-family: var(--dj-mono);
        font-size: 12px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        color: var(--dj-deck-b);
      }

      /* Interactive Waveform / Scrub bar */
      .waveform-wrap {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .waveform {
        position: relative;
        height: 56px;
        border-radius: 8px;
        background: #0c1018;
        border: 1px solid var(--dj-border-strong);
        display: flex;
        align-items: center;
        gap: 1px;
        padding: 4px 2px;
        cursor: pointer;
        user-select: none;
        touch-action: none;
        overflow: hidden;
      }

      .waveform.disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }

      .wf-bar {
        flex: 1 1 0;
        border-radius: 1px;
        background: rgba(255, 149, 0, 0.28);
        min-height: 4px;
      }

      .wf-bar.played {
        background: var(--dj-deck-b);
      }

      .wf-cursor {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 2px;
        background: #ffffff;
        box-shadow: 0 0 6px #ffffff;
        pointer-events: none;
      }

      .wf-cue-pin {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 2px;
        background: var(--dj-green);
        box-shadow: 0 0 8px var(--dj-green);
        pointer-events: none;
      }

      .wf-cue-pin::before {
        content: 'CUE';
        position: absolute;
        top: 2px;
        left: 3px;
        font-family: var(--dj-mono);
        font-size: 9px;
        font-weight: 900;
        color: #08150c;
        background: var(--dj-green);
        padding: 1px 3px;
        border-radius: 2px;
      }

      .preview-error {
        font-size: 11px;
        color: var(--dj-red);
      }

      /* Cue Point Controls */
      .cue-box {
        display: flex;
        flex-direction: column;
        gap: 8px;
        background: var(--dj-surface-elevated);
        border: 1px solid var(--dj-border);
        border-radius: 9px;
        padding: 10px;
        margin-top: auto;
      }

      .cue-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--dj-text-muted);
      }

      .cue-readout {
        font-family: var(--dj-mono);
        font-size: 13px;
        font-weight: 800;
        color: var(--dj-green);
        font-variant-numeric: tabular-nums;
      }

      .cue-readout.none {
        color: var(--dj-text-muted);
        font-weight: 600;
      }

      .cue-actions {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 6px;
      }

      .cue-main-actions {
        display: grid;
        grid-template-columns: 1.4fr 1fr 1fr;
        gap: 6px;
      }

      .btn-cue {
        padding: 7px 8px;
        border-radius: 6px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface);
        font-family: var(--dj-mono);
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
        transition: background 120ms ease, border-color 120ms ease;
      }

      .btn-cue:hover:not(:disabled) {
        background: var(--dj-surface-hover);
      }

      .btn-cue.primary {
        border-color: var(--dj-green);
        background: var(--dj-green-dim);
        color: var(--dj-green);
      }

      .btn-cue.danger {
        border-color: rgba(255, 59, 48, 0.55);
        color: #ff8e88;
      }

      .btn-cue:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }

      .empty-state {
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 180px;
        color: var(--dj-text-muted);
        font-size: 14px;
        background: var(--dj-surface-elevated);
        border: 1px dashed var(--dj-border-strong);
        border-radius: 10px;
      }
    `
];
w([
  m({ type: Object })
], v.prototype, "track", 2);
w([
  m({ type: Number })
], v.prototype, "deckABpm", 2);
w([
  m({ type: String })
], v.prototype, "imageUrl", 2);
w([
  m({ type: String })
], v.prototype, "previewUrl", 2);
w([
  m({ type: Array })
], v.prototype, "waveform", 2);
w([
  m({ type: Number })
], v.prototype, "cuePosition", 2);
w([
  h()
], v.prototype, "_previewPlaying", 2);
w([
  h()
], v.prototype, "_previewTime", 2);
w([
  h()
], v.prototype, "_previewVolume", 2);
w([
  h()
], v.prototype, "_previewError", 2);
w([
  h()
], v.prototype, "_isDragging", 2);
w([
  pe("audio")
], v.prototype, "_audioEl", 2);
w([
  pe(".waveform")
], v.prototype, "_waveformEl", 2);
v = w([
  K("ma-dj-deck-cue")
], v);
var gt = Object.defineProperty, _t = Object.getOwnPropertyDescriptor, q = (t, e, i, r) => {
  for (var s = r > 1 ? void 0 : r ? _t(e, i) : e, a = t.length - 1, o; a >= 0; a--)
    (o = t[a]) && (s = (r ? o(e, i, s) : o(s)) || s);
  return r && s && gt(e, i, s), s;
};
const vt = [
  { id: "standard", label: "Standard", hint: "Crossfade" },
  { id: "club_bass_swap", label: "Bass-Swap", hint: "Downbeat EQ" },
  { id: "quick_cut", label: "Quick-Cut", hint: "1.5s Drop" },
  { id: "echo_out", label: "Echo-Out", hint: "Delay Tail" }
], bt = [
  { id: "off", label: "Aus" },
  { id: "silence", label: "Stille" },
  { id: "quiet_intro", label: "Leise" },
  { id: "aggressive", label: "Aggressiv" },
  { id: "drum_beat", label: "Drum Beat" }
], xt = [
  { id: "off", label: "Aus" },
  { id: "silence", label: "Stille" },
  { id: "energy_drop", label: "Energy Drop" }
];
let E = class extends k {
  constructor() {
    super(...arguments), this.player = null, this.canTransition = !1, this.cuePosition = null, this._buffering = !1, this._debounceTimer = null;
  }
  disconnectedCallback() {
    this._debounceTimer !== null && (window.clearTimeout(this._debounceTimer), this._debounceTimer = null), super.disconnectedCallback();
  }
  _emitConfig(t) {
    this.dispatchEvent(
      new CustomEvent("config-change", { detail: t, bubbles: !0, composed: !0 })
    );
  }
  _onTransitionClick() {
    !this.canTransition || this._buffering || (this._buffering = !0, this.dispatchEvent(
      new CustomEvent("trigger-transition", { bubbles: !0, composed: !0 })
    ), this._debounceTimer = window.setTimeout(() => {
      this._buffering = !1, this._debounceTimer = null;
    }, 1500));
  }
  _onVolumeChange(t) {
    const e = Number(t.target.value);
    this.dispatchEvent(
      new CustomEvent("volume-change", {
        detail: { volume_level: e },
        bubbles: !0,
        composed: !0
      })
    );
  }
  _onMuteToggle() {
    const t = !(this.player?.volume_muted ?? !1);
    this.dispatchEvent(
      new CustomEvent("volume-change", {
        detail: { volume_muted: t },
        bubbles: !0,
        composed: !0
      })
    );
  }
  render() {
    const t = this.config, e = this.player?.volume_level ?? 0, i = this.player?.volume_muted ?? !1;
    return c`
      <section class="deck-card mixer">
        <div class="mixer-inner">
          <button
            class="transition-btn ${this._buffering ? "buffering" : ""}"
            ?disabled=${!this.canTransition || this._buffering}
            @click=${this._onTransitionClick}
          >
            ${this._buffering ? "Übergang im Puffer…" : "TRANSITION NOW"}
            <span class="transition-sub">
              ${this._buffering ? "Bitte warten (Debounce 1.5s)" : this.cuePosition !== null ? `Start ab ${ae(this.cuePosition)}` : "Auto Intro-Skip"}
            </span>
          </button>

          <div class="section-label">Transition Preset</div>
          <div class="presets-grid">
            ${vt.map(
      (r) => c`
                <button
                  class="preset-pad ${t.dj_transition_preset === r.id ? "active" : ""}"
                  @click=${() => this._emitConfig({ dj_transition_preset: r.id })}
                >
                  <span class="preset-name">${r.label}</span>
                  <span class="preset-hint">${r.hint}</span>
                </button>
              `
    )}
          </div>

          <div class="smart-toggles">
            <button
              class="toggle-chip ${t.dj_adaptive_transitions ? "active" : ""}"
              @click=${() => this._emitConfig({ dj_adaptive_transitions: !t.dj_adaptive_transitions })}
            >
              Adaptive BPM
            </button>
            <button
              class="toggle-chip ${t.dj_bpm_sync ? "active" : ""}"
              @click=${() => this._emitConfig({ dj_bpm_sync: !t.dj_bpm_sync })}
            >
              BPM Sync
            </button>
          </div>

          <div class="selects-row">
            <div class="mini-field">
              <label for="intro-select">Intro-Skip</label>
              <select
                id="intro-select"
                .value=${t.dj_intro_skip_mode}
                @change=${(r) => this._emitConfig({
      dj_intro_skip_mode: r.target.value
    })}
              >
                ${bt.map(
      (r) => c`<option value=${r.id} ?selected=${t.dj_intro_skip_mode === r.id}>${r.label}</option>`
    )}
              </select>
            </div>

            <div class="mini-field">
              <label for="outro-select">Outro-Trim</label>
              <select
                id="outro-select"
                .value=${t.dj_outro_trim_mode}
                @change=${(r) => this._emitConfig({
      dj_outro_trim_mode: r.target.value
    })}
              >
                ${xt.map(
      (r) => c`<option value=${r.id} ?selected=${t.dj_outro_trim_mode === r.id}>${r.label}</option>`
    )}
              </select>
            </div>
          </div>

          <div class="volume-section">
            <div class="fader-wrap">
              <span class="section-label">MASTER</span>
              <input
                class="fader-vertical"
                type="range"
                min="0"
                max="100"
                step="1"
                .value=${String(e)}
                @change=${this._onVolumeChange}
                aria-label="Master Volume"
              />
            </div>
            <div class="vol-controls">
              <span class="vol-value">${e}%</span>
              <button class="mute-btn ${i ? "muted" : ""}" @click=${this._onMuteToggle}>
                ${i ? "🔇 MUTED" : "🔊 MUTE"}
              </button>
            </div>
          </div>
        </div>
      </section>
    `;
  }
};
E.styles = [
  Q,
  H`
      :host {
        display: block;
        min-height: 0;
      }

      .mixer-inner {
        display: flex;
        flex-direction: column;
        gap: 12px;
        height: 100%;
      }

      .transition-btn {
        width: 100%;
        padding: 16px 12px;
        border-radius: 10px;
        border: 2px solid var(--dj-deck-b);
        background: linear-gradient(180deg, #ff9f1a 0%, #d96b00 100%);
        color: #100900;
        font-family: var(--dj-mono);
        font-size: 15px;
        font-weight: 900;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        cursor: pointer;
        box-shadow: 0 4px 16px rgba(255, 149, 0, 0.3);
        transition: transform 90ms ease, filter 120ms ease;
      }

      .transition-btn:hover:not(:disabled) {
        filter: brightness(1.08);
      }

      .transition-btn:active:not(:disabled) {
        transform: scale(0.98);
      }

      .transition-btn.buffering {
        background: var(--dj-deck-b-dim);
        color: var(--dj-deck-b);
        animation: pulse-buffer 0.9s ease-in-out infinite;
        cursor: wait;
      }

      .transition-btn:disabled:not(.buffering) {
        opacity: 0.4;
        cursor: not-allowed;
        box-shadow: none;
      }

      .transition-sub {
        display: block;
        margin-top: 4px;
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.04em;
        opacity: 0.85;
      }

      .section-label {
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.09em;
        text-transform: uppercase;
        color: var(--dj-text-muted);
      }

      .presets-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 6px;
      }

      .preset-pad {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2px;
        padding: 10px 6px;
        border-radius: 8px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface-elevated);
        cursor: pointer;
        transition: all 120ms ease;
      }

      .preset-pad:hover {
        background: var(--dj-surface-hover);
      }

      .preset-pad.active {
        border-color: var(--dj-deck-a);
        background: var(--dj-deck-a-dim);
        color: var(--dj-deck-a);
        box-shadow: inset 0 0 0 1px var(--dj-deck-a);
      }

      .preset-name {
        font-size: 12px;
        font-weight: 800;
      }

      .preset-hint {
        font-family: var(--dj-mono);
        font-size: 9px;
        color: var(--dj-text-muted);
      }

      .smart-toggles {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 6px;
      }

      .toggle-chip {
        padding: 7px 6px;
        border-radius: 7px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface-elevated);
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        text-align: center;
      }

      .toggle-chip.active {
        border-color: var(--dj-green);
        background: var(--dj-green-dim);
        color: var(--dj-green);
      }

      .selects-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 6px;
      }

      .mini-field {
        display: flex;
        flex-direction: column;
        gap: 3px;
      }

      .mini-field label {
        font-size: 10px;
        font-weight: 700;
        color: var(--dj-text-muted);
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }

      .mini-field select {
        background: var(--dj-surface-elevated);
        border: 1px solid var(--dj-border-strong);
        border-radius: 6px;
        padding: 5px 6px;
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
      }

      .volume-section {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        background: var(--dj-surface-elevated);
        border: 1px solid var(--dj-border);
        border-radius: 9px;
        padding: 10px;
        margin-top: auto;
      }

      .fader-wrap {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
        flex: 1;
      }

      .fader-vertical {
        -webkit-appearance: slider-vertical;
        writing-mode: vertical-lr;
        direction: rtl;
        width: 28px;
        height: 86px;
        accent-color: var(--dj-deck-a);
        cursor: pointer;
      }

      .vol-controls {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        flex: 1;
      }

      .vol-value {
        font-family: var(--dj-mono);
        font-size: 20px;
        font-weight: 900;
        font-variant-numeric: tabular-nums;
      }

      .mute-btn {
        width: 100%;
        padding: 8px;
        border-radius: 7px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface);
        font-family: var(--dj-mono);
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
      }

      .mute-btn.muted {
        border-color: var(--dj-red);
        background: var(--dj-red-dim);
        color: #ff8079;
      }
    `
];
q([
  m({ type: Object })
], E.prototype, "config", 2);
q([
  m({ type: Object })
], E.prototype, "player", 2);
q([
  m({ type: Boolean })
], E.prototype, "canTransition", 2);
q([
  m({ type: Number })
], E.prototype, "cuePosition", 2);
q([
  h()
], E.prototype, "_buffering", 2);
E = q([
  K("ma-dj-mixer-center")
], E);
var wt = Object.defineProperty, yt = Object.getOwnPropertyDescriptor, $ = (t, e, i, r) => {
  for (var s = r > 1 ? void 0 : r ? yt(e, i) : e, a = t.length - 1, o; a >= 0; a--)
    (o = t[a]) && (s = (r ? o(e, i, s) : o(s)) || s);
  return r && s && wt(e, i, s), s;
};
let x = class extends k {
  constructor() {
    super(...arguments), this.queueItems = [], this.loadedDeckBId = null, this.searchResults = [], this.playlists = [], this.loadingSearch = !1, this.signedImages = {}, this._activeTab = "queue", this._query = "", this._dragSourceId = null, this._dragOverId = null, this._activePlaylistId = null;
  }
  _img(t) {
    if (!t) return null;
    const e = this.signedImages[t] ?? t;
    return b(e) ? e : null;
  }
  _switchTab(t) {
    this._activeTab = t, t === "search" && this.playlists.length === 0 && this.dispatchEvent(new CustomEvent("load-playlists", { bubbles: !0, composed: !0 }));
  }
  _onSearchSubmit(t) {
    t.preventDefault(), this._activePlaylistId = null, this.dispatchEvent(
      new CustomEvent("search-tracks", {
        detail: this._query.trim(),
        bubbles: !0,
        composed: !0
      })
    );
  }
  _onPlaylistClick(t) {
    this._activePlaylistId = t.item_id, this.dispatchEvent(
      new CustomEvent("select-playlist", { detail: t, bubbles: !0, composed: !0 })
    );
  }
  _onDragStart(t, e) {
    this._dragSourceId = t, e.dataTransfer && (e.dataTransfer.effectAllowed = "move", e.dataTransfer.setData("text/plain", t));
  }
  _onDragOver(t, e) {
    e.preventDefault(), this._dragSourceId && this._dragSourceId !== t && (this._dragOverId = t);
  }
  _onDrop(t, e) {
    e.preventDefault();
    const i = this._dragSourceId;
    if (this._dragSourceId = null, this._dragOverId = null, !i || i === t.queue_item_id) return;
    const r = this.queueItems.findIndex((a) => a.queue_item_id === i), s = this.queueItems.findIndex((a) => a.queue_item_id === t.queue_item_id);
    r === -1 || s === -1 || this.dispatchEvent(
      new CustomEvent("queue-move", {
        detail: { queue_item_id: i, pos_shift: s - r },
        bubbles: !0,
        composed: !0
      })
    );
  }
  _onDragEnd() {
    this._dragSourceId = null, this._dragOverId = null;
  }
  _renderQueueTab() {
    return this.queueItems.length === 0 ? c`<div class="empty-hint">Keine kommenden Tracks in der Warteschlange.</div>` : c`
      <div class="track-list">
        ${this.queueItems.map((t) => {
      const e = t.queue_item_id === this.loadedDeckBId, i = this._img(t.image_url);
      return c`
            <div
              class="track-row ${e ? "loaded-b" : ""} ${this._dragOverId === t.queue_item_id ? "drag-over" : ""}"
              draggable="true"
              @dragstart=${(r) => this._onDragStart(t.queue_item_id, r)}
              @dragover=${(r) => this._onDragOver(t.queue_item_id, r)}
              @drop=${(r) => this._onDrop(t, r)}
              @dragend=${this._onDragEnd}
            >
              <span class="drag-handle" title="Per Drag & Drop sortieren">⋮⋮</span>
              <div class="row-cover">
                ${i ? c`<img src=${i} alt=${t.title} />` : "♪"}
              </div>
              <div class="row-info">
                <div class="row-title">${t.title}</div>
                <div class="row-artist">${t.artist || "Unbekannt"}</div>
              </div>
              <div class="row-meta">
                ${t.bpm ? c`<span class="row-bpm">${te(t.bpm)}</span>` : u}
                <span>${L(t.duration)}</span>
              </div>
              <div class="row-actions">
                <button
                  class="row-btn deck-b"
                  @click=${() => this.dispatchEvent(
        new CustomEvent("load-deck-b", {
          detail: t,
          bubbles: !0,
          composed: !0
        })
      )}
                >
                  In Deck B laden
                </button>
                <button
                  class="row-btn"
                  @click=${() => this.dispatchEvent(
        new CustomEvent("queue-play-next", {
          detail: { queue_item_id: t.queue_item_id },
          bubbles: !0,
          composed: !0
        })
      )}
                >
                  Als Nächstes
                </button>
                <button
                  class="row-btn danger"
                  title="Entfernen"
                  @click=${() => this.dispatchEvent(
        new CustomEvent("queue-remove", {
          detail: { queue_item_id: t.queue_item_id },
          bubbles: !0,
          composed: !0
        })
      )}
                >
                  ✕
                </button>
              </div>
            </div>
          `;
    })}
      </div>
    `;
  }
  _renderSearchTab() {
    return c`
      <form class="search-bar" @submit=${this._onSearchSubmit}>
        <input
          type="search"
          placeholder="Track oder Interpret über alle MA-Provider suchen…"
          .value=${this._query}
          @input=${(t) => {
      this._query = t.target.value;
    }}
        />
        <button class="search-btn" type="submit">
          ${this.loadingSearch ? "Suche…" : "Suchen"}
        </button>
      </form>

      ${this.playlists.length > 0 ? c`
            <div class="playlist-strip">
              ${this.playlists.map(
      (t) => c`
                  <button
                    class="playlist-chip ${this._activePlaylistId === t.item_id ? "active" : ""}"
                    @click=${() => this._onPlaylistClick(t)}
                  >
                    ♫ ${t.name}
                  </button>
                `
    )}
            </div>
          ` : u}

      ${this.searchResults.length === 0 ? c`<div class="empty-hint">
            ${this.loadingSearch ? "Ergebnisse werden geladen…" : "Suche starten oder eine Playlist oben auswählen."}
          </div>` : c`
            <div class="track-list">
              ${this.searchResults.map((t) => {
      const e = this._img(t.image_url);
      return c`
                  <div class="track-row">
                    <div class="row-cover">
                      ${e ? c`<img src=${e} alt=${t.title} />` : "♪"}
                    </div>
                    <div class="row-info">
                      <div class="row-title">${t.title}</div>
                      <div class="row-artist">${t.artist || "Unbekannt"}</div>
                    </div>
                    <div class="row-meta">
                      ${t.bpm ? c`<span class="row-bpm">${te(t.bpm)}</span>` : u}
                      <span>${L(t.duration)}</span>
                    </div>
                    <div class="row-actions">
                      <button
                        class="row-btn deck-b"
                        @click=${() => this.dispatchEvent(
        new CustomEvent("search-load-deck-b", {
          detail: t,
          bubbles: !0,
          composed: !0
        })
      )}
                      >
                        In Deck B laden (Play Next)
                      </button>
                      <button
                        class="row-btn"
                        @click=${() => this.dispatchEvent(
        new CustomEvent("search-add-queue", {
          detail: t,
          bubbles: !0,
          composed: !0
        })
      )}
                      >
                        An Warteschlange anhängen
                      </button>
                    </div>
                  </div>
                `;
    })}
            </div>
          `}
    `;
  }
  render() {
    return c`
      <section class="browser-card">
        <div class="tabs-bar">
          <button
            class="tab-btn ${this._activeTab === "queue" ? "active" : ""}"
            @click=${() => this._switchTab("queue")}
          >
            Warteschlange
            <span class="tab-count">${this.queueItems.length}</span>
          </button>
          <button
            class="tab-btn ${this._activeTab === "search" ? "active" : ""}"
            @click=${() => this._switchTab("search")}
          >
            Suche &amp; Playlists
          </button>
        </div>
        <div class="tab-body">
          ${this._activeTab === "queue" ? this._renderQueueTab() : this._renderSearchTab()}
        </div>
      </section>
    `;
  }
};
x.styles = [
  Q,
  H`
      :host {
        display: block;
      }

      .browser-card {
        background: var(--dj-surface);
        border: 1px solid var(--dj-border);
        border-radius: 12px;
        overflow: hidden;
      }

      .tabs-bar {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 8px 12px 0;
        border-bottom: 1px solid var(--dj-border);
        background: var(--dj-surface-elevated);
      }

      .tab-btn {
        padding: 9px 14px;
        border: none;
        border-bottom: 2px solid transparent;
        background: transparent;
        color: var(--dj-text-muted);
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        transition: all 120ms ease;
      }

      .tab-btn.active {
        color: var(--dj-deck-a);
        border-bottom-color: var(--dj-deck-a);
      }

      .tab-count {
        font-family: var(--dj-mono);
        font-size: 11px;
        margin-left: 6px;
        color: var(--dj-text-muted);
      }

      .tab-body {
        padding: 10px 12px;
        max-height: 360px;
        overflow-y: auto;
      }

      .track-list {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      .track-row {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 7px 9px;
        border-radius: 8px;
        background: var(--dj-surface-elevated);
        border: 1px solid var(--dj-border);
        transition: border-color 120ms ease, background 120ms ease;
      }

      .track-row.loaded-b {
        border-color: var(--dj-deck-b);
        background: rgba(255, 149, 0, 0.08);
      }

      .track-row.drag-over {
        border-color: var(--dj-deck-a);
        border-style: dashed;
      }

      .drag-handle {
        color: var(--dj-text-muted);
        cursor: grab;
        font-size: 14px;
        user-select: none;
        padding: 0 2px;
      }

      .row-cover {
        width: 38px;
        height: 38px;
        border-radius: 5px;
        background: var(--dj-surface);
        overflow: hidden;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        color: var(--dj-text-muted);
      }

      .row-cover img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .row-info {
        flex: 1 1 auto;
        min-width: 0;
      }

      .row-title {
        font-size: 13px;
        font-weight: 700;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .row-artist {
        font-size: 11px;
        color: var(--dj-text-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .row-meta {
        display: flex;
        align-items: center;
        gap: 8px;
        font-family: var(--dj-mono);
        font-size: 11px;
        color: var(--dj-text-muted);
        font-variant-numeric: tabular-nums;
        flex-shrink: 0;
      }

      .row-bpm {
        color: var(--dj-deck-a);
        font-weight: 700;
      }

      .row-actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 5px;
        flex-shrink: 0;
      }

      .row-btn {
        padding: 5px 8px;
        border-radius: 5px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface);
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
      }

      .row-btn:hover {
        background: var(--dj-surface-hover);
      }

      .row-btn.deck-b {
        border-color: var(--dj-deck-b);
        color: var(--dj-deck-b);
        background: var(--dj-deck-b-dim);
      }

      .row-btn.danger {
        color: #ff8e88;
        border-color: rgba(255, 59, 48, 0.45);
      }

      /* Search & Playlists */
      .search-bar {
        display: flex;
        gap: 8px;
        margin-bottom: 10px;
      }

      .search-bar input {
        flex: 1;
        background: var(--dj-surface-elevated);
        border: 1px solid var(--dj-border-strong);
        border-radius: 8px;
        padding: 8px 12px;
        font-size: 13px;
        outline: none;
      }

      .search-bar input:focus {
        border-color: var(--dj-deck-a);
      }

      .search-btn {
        padding: 8px 14px;
        border-radius: 8px;
        border: 1px solid var(--dj-deck-a);
        background: var(--dj-deck-a-dim);
        color: var(--dj-deck-a);
        font-weight: 800;
        font-size: 12px;
        cursor: pointer;
      }

      .playlist-strip {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 10px;
      }

      .playlist-chip {
        padding: 6px 10px;
        border-radius: 999px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface-elevated);
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
      }

      .playlist-chip.active {
        border-color: var(--dj-deck-b);
        color: var(--dj-deck-b);
        background: var(--dj-deck-b-dim);
      }

      .empty-hint {
        padding: 20px;
        text-align: center;
        color: var(--dj-text-muted);
        font-size: 13px;
      }
    `
];
$([
  m({ type: Array })
], x.prototype, "queueItems", 2);
$([
  m({ type: String })
], x.prototype, "loadedDeckBId", 2);
$([
  m({ type: Array })
], x.prototype, "searchResults", 2);
$([
  m({ type: Array })
], x.prototype, "playlists", 2);
$([
  m({ type: Boolean })
], x.prototype, "loadingSearch", 2);
$([
  m({ type: Object })
], x.prototype, "signedImages", 2);
$([
  h()
], x.prototype, "_activeTab", 2);
$([
  h()
], x.prototype, "_query", 2);
$([
  h()
], x.prototype, "_dragSourceId", 2);
$([
  h()
], x.prototype, "_dragOverId", 2);
$([
  h()
], x.prototype, "_activePlaylistId", 2);
x = $([
  K("ma-dj-queue-browser")
], x);
var $t = Object.defineProperty, kt = Object.getOwnPropertyDescriptor, _ = (t, e, i, r) => {
  for (var s = r > 1 ? void 0 : r ? kt(e, i) : e, a = t.length - 1, o; a >= 0; a--)
    (o = t[a]) && (s = (r ? o(e, i, s) : o(s)) || s);
  return r && s && $t(e, i, s), s;
};
const jt = {
  dj_mode_enabled: !1,
  flow_master_limiter: !1,
  crossfade_on_skip: !1,
  crossfade_duration: 8,
  dj_transition_preset: "standard",
  dj_adaptive_transitions: !1,
  dj_bpm_sync: !1,
  dj_intro_skip_mode: "off",
  dj_intro_skip_max_seconds: 20,
  dj_outro_trim_mode: "off"
}, R = 3600, je = 12e4;
let g = class extends k {
  constructor() {
    super(...arguments), this.narrow = !1, this._state = null, this._wsError = null, this._nowMs = Date.now(), this._manualDeckBId = null, this._cuePosition = null, this._signedImages = {}, this._previewSignedUrl = null, this._previewSignedExpiresAt = 0, this._previewForUri = null, this._waveform = null, this._waveformForUri = null, this._searchResults = [], this._playlists = [], this._loadingSearch = !1, this._unsubState = null, this._tickInterval = null, this._subscribing = !1, this._signingImages = /* @__PURE__ */ new Set();
  }
  connectedCallback() {
    super.connectedCallback(), this._tickInterval = window.setInterval(() => {
      this._nowMs = Date.now();
    }, 250), this._ensureSubscribed();
  }
  disconnectedCallback() {
    this._tickInterval !== null && (window.clearInterval(this._tickInterval), this._tickInterval = null), this._unsubState && (this._unsubState(), this._unsubState = null), super.disconnectedCallback();
  }
  updated(t) {
    if (t.has("hass") && this.hass && !this._unsubState && !this._subscribing && this._ensureSubscribed(), t.has("_state") && this._state) {
      this._signVisibleImages();
      const e = G(this._state, this._manualDeckBId);
      e && e.uri !== this._waveformForUri && (this._waveformForUri = e.uri, this._waveform = null, this._fetchWaveform(e)), e && e.uri !== this._previewForUri && (this._previewSignedUrl = null, this._previewSignedExpiresAt = 0, this._previewForUri = null);
    }
  }
  async _ensureSubscribed() {
    if (!(!this.hass?.connection || this._subscribing || this._unsubState)) {
      this._subscribing = !0, this._wsError = null;
      try {
        this._unsubState = await this.hass.connection.subscribeMessage(
          (t) => {
            this._state = t, this._wsError = null, this._manualDeckBId && t.deck_a?.queue_item_id === this._manualDeckBId && (this._manualDeckBId = null, this._cuePosition = null);
          },
          { type: "ma_dj/subscribe_state" }
        );
      } catch (t) {
        this._wsError = `HA-WebSocket-Fehler: ${String(t)}`;
      } finally {
        this._subscribing = !1;
      }
    }
  }
  async _signPath(t, e = R) {
    if (!t.startsWith("/api/ma_dj/") || b(t)) return t;
    if (!this.hass?.callWS) return null;
    try {
      const i = await this.hass.callWS({
        type: "auth/sign_path",
        path: t,
        expires: e
      });
      if (i && b(i.path))
        return i.path;
    } catch {
    }
    return null;
  }
  _resolveSafeImageUrl(t) {
    if (!t) return null;
    if (b(t)) return t;
    const e = this._signedImages[t];
    return e && Date.now() < e.expiresAt && b(e.url) ? e.url : null;
  }
  _signVisibleImages() {
    const t = /* @__PURE__ */ new Set();
    this._state?.deck_a?.image_url && t.add(this._state.deck_a.image_url);
    const e = G(this._state, this._manualDeckBId);
    e?.image_url && t.add(e.image_url);
    for (const r of this._state?.queue_items ?? [])
      r.image_url && t.add(r.image_url);
    for (const r of this._searchResults)
      r.image_url && t.add(r.image_url);
    const i = Date.now();
    for (const r of t) {
      if (!r.startsWith("/api/ma_dj/") || b(r) || this._signingImages.has(r))
        continue;
      const s = this._signedImages[r];
      s && i < s.expiresAt - je || (this._signingImages.add(r), this._signPath(r, R).then((a) => {
        a && (this._signedImages = {
          ...this._signedImages,
          [r]: {
            url: a,
            expiresAt: Date.now() + R * 1e3
          }
        }), this._signingImages.delete(r);
      }));
    }
  }
  async _fetchWaveform(t) {
    if (!(!this.hass?.callWS || !t.uri || !t.is_seekable))
      try {
        const e = await this.hass.callWS({
          type: "ma_dj/get_waveform",
          uri: t.uri,
          provider: t.provider ?? void 0,
          item_id: t.item_id ?? void 0
        });
        this._waveformForUri === t.uri && (this._waveform = e?.waveform ?? null);
      } catch {
      }
  }
  async _onRequestPreview(t) {
    const e = t.detail, i = { uri: e.uri };
    e.provider && (i.provider = e.provider), e.item_id && (i.item_id = e.item_id);
    const r = `/api/ma_dj/preview?b64=${ct(JSON.stringify(i))}`, s = await this._signPath(r, R);
    if (!s) {
      this._wsError = "Preview-URL konnte nicht signiert werden.", this._previewSignedUrl = null, this._previewSignedExpiresAt = 0, this._previewForUri = null;
      return;
    }
    this._previewForUri = e.uri, this._previewSignedUrl = s, this._previewSignedExpiresAt = Date.now() + R * 1e3 - je;
  }
  async _onConfigChange(t) {
    if (this.hass?.callWS)
      try {
        await this.hass.callWS({ type: "ma_dj/set_config", values: t });
      } catch (e) {
        this._wsError = `Konfiguration konnte nicht gespeichert werden: ${String(e)}`;
      }
  }
  async _onSelectPlayer(t) {
    const e = t.target.value;
    !e || !this.hass?.callWS || (this._manualDeckBId = null, this._cuePosition = null, this._deckCue?.stopPreview(), await this.hass.callWS({ type: "ma_dj/select_player", queue_id: e }));
  }
  async _onTriggerTransition() {
    const t = this._state?.selected_queue_id, e = G(this._state, this._manualDeckBId);
    if (!t || !e || !this.hass?.callWS) return;
    this._deckCue?.stopPreview();
    const i = {
      type: "ma_dj/trigger_transition",
      queue_id: t,
      queue_item_id: e.queue_item_id
    };
    this._cuePosition !== null && e.is_seekable && (i.seek_position = this._cuePosition);
    try {
      await this.hass.callWS(i), this._manualDeckBId = null, this._cuePosition = null;
    } catch (r) {
      this._wsError = `Übergang fehlgeschlagen: ${String(r)}`;
    }
  }
  async _onVolumeChange(t) {
    const e = this._state?.selected_queue_id;
    !e || !this.hass?.callWS || await this.hass.callWS({
      type: "ma_dj/set_volume",
      player_id: e,
      ...t.detail
    });
  }
  async _onTransport(t) {
    const e = this._state?.selected_queue_id;
    !e || !this.hass?.callWS || await this.hass.callWS({
      type: "ma_dj/transport",
      queue_id: e,
      command: t.detail
    });
  }
  _onLoadDeckB(t) {
    this._manualDeckBId = t.detail.queue_item_id, this._cuePosition = null;
  }
  async _onQueuePlayNext(t) {
    const e = this._state?.selected_queue_id;
    !e || !this.hass?.callWS || await this.hass.callWS({
      type: "ma_dj/queue_action",
      action: "play_next",
      queue_id: e,
      queue_item_id: t.detail.queue_item_id
    });
  }
  async _onQueueMove(t) {
    const e = this._state?.selected_queue_id;
    !e || !this.hass?.callWS || await this.hass.callWS({
      type: "ma_dj/queue_action",
      action: "move",
      queue_id: e,
      queue_item_id: t.detail.queue_item_id,
      pos_shift: t.detail.pos_shift
    });
  }
  async _onQueueRemove(t) {
    const e = this._state?.selected_queue_id;
    !e || !this.hass?.callWS || (this._manualDeckBId === t.detail.queue_item_id && (this._manualDeckBId = null, this._cuePosition = null), await this.hass.callWS({
      type: "ma_dj/queue_action",
      action: "remove",
      queue_id: e,
      queue_item_id: t.detail.queue_item_id
    }));
  }
  async _onSearchTracks(t) {
    if (this.hass?.callWS) {
      this._loadingSearch = !0;
      try {
        const e = await this.hass.callWS({
          type: "ma_dj/queue_action",
          action: "search",
          query: t.detail,
          limit: 25
        });
        this._searchResults = e?.tracks ?? [], this._signVisibleImages();
      } finally {
        this._loadingSearch = !1;
      }
    }
  }
  async _onLoadPlaylists() {
    if (!this.hass?.callWS) return;
    const t = await this.hass.callWS({
      type: "ma_dj/queue_action",
      action: "playlists"
    });
    this._playlists = t?.playlists ?? [];
  }
  async _onSelectPlaylist(t) {
    if (this.hass?.callWS) {
      this._loadingSearch = !0;
      try {
        const e = await this.hass.callWS({
          type: "ma_dj/queue_action",
          action: "playlist_tracks",
          item_id: t.detail.item_id,
          provider: t.detail.provider
        });
        this._searchResults = e?.tracks ?? [], this._signVisibleImages();
      } finally {
        this._loadingSearch = !1;
      }
    }
  }
  async _onSearchLoadDeckB(t) {
    const e = this._state?.selected_queue_id;
    if (!e || !this.hass?.callWS) return;
    const i = await this.hass.callWS({
      type: "ma_dj/queue_action",
      action: "play_next",
      queue_id: e,
      uri: t.detail.uri
    });
    i?.queue_item_id && (this._manualDeckBId = i.queue_item_id, this._cuePosition = null);
  }
  async _onSearchAddQueue(t) {
    const e = this._state?.selected_queue_id;
    !e || !this.hass?.callWS || await this.hass.callWS({
      type: "ma_dj/queue_action",
      action: "add",
      queue_id: e,
      uri: t.detail.uri
    });
  }
  _toggleHaMenu() {
    this.dispatchEvent(new CustomEvent("hass-toggle-menu", { bubbles: !0, composed: !0 }));
  }
  render() {
    const t = this._state, e = t?.config ?? jt, i = t?.players ?? [], r = i.find((d) => d.queue_id === t?.selected_queue_id) ?? null, s = t?.deck_a ?? null, a = G(t, this._manualDeckBId), o = this._resolveSafeImageUrl(s?.image_url), l = this._resolveSafeImageUrl(a?.image_url), n = this._previewForUri === a?.uri && this._previewSignedUrl && Date.now() < this._previewSignedExpiresAt && b(this._previewSignedUrl) ? this._previewSignedUrl : null, p = {};
    for (const [d, y] of Object.entries(this._signedImages))
      Date.now() < y.expiresAt && b(y.url) && (p[d] = y.url);
    const f = t !== null && !t.connected;
    return c`
      <div class="panel-shell">
        <header class="top-bar">
          <div class="brand-group">
            ${this.narrow ? c`<button class="menu-btn" @click=${this._toggleHaMenu} aria-label="Menü">☰</button>` : u}
            <span class="brand-title">🎧 DJ Desk</span>
          </div>

          <div class="player-selector">
            <select
              .value=${t?.selected_queue_id ?? ""}
              @change=${this._onSelectPlayer}
              aria-label="Ziel-Player wählen"
            >
              ${i.length === 0 ? c`<option value="">Keine Flow-Player verfügbar</option>` : i.map(
      (d) => c`
                      <option value=${d.queue_id} ?selected=${d.queue_id === t?.selected_queue_id}>
                        ${d.display_name}
                      </option>
                    `
    )}
            </select>
            <span class="badge-flow ${r?.flow_mode ? "" : "off"}">
              ${r?.flow_mode ? "FLOW" : "XFADE"}
            </span>
          </div>

          <div class="top-controls">
            <button
              class="master-toggle ${e.dj_mode_enabled ? "active" : ""}"
              @click=${() => this._onConfigChange({ dj_mode_enabled: !e.dj_mode_enabled })}
            >
              DJ-Modus: ${e.dj_mode_enabled ? "AN" : "AUS"}
            </button>

            <button
              class="limiter-btn ${e.flow_master_limiter ? "active" : ""}"
              @click=${() => this._onConfigChange({ flow_master_limiter: !e.flow_master_limiter })}
              title="Flow Master Limiter"
            >
              <span class="led-dot"></span>
              Limiter
            </button>

            <div class="cf-slider-wrap">
              <span>CF</span>
              <input
                type="range"
                min="3"
                max="15"
                step="1"
                .value=${String(e.crossfade_duration)}
                @change=${(d) => this._onConfigChange({
      crossfade_duration: at(
        Number(d.target.value)
      )
    })}
                aria-label="Crossfade-Dauer in Sekunden"
              />
              <span class="cf-val">${e.crossfade_duration}s</span>
            </div>
          </div>
        </header>

        ${f || this._wsError ? c`
              <div class="reconnect-banner" role="alert">
                <span>
                  <strong>Verbindung unterbrochen:</strong>
                  ${this._wsError ? this._wsError : `Music-Assistant-Server nicht erreichbar (Versuch ${t?.reconnect_attempt ?? 1}). Reconnect läuft…`}
                  ${t?.last_error ? ` – ${t.last_error}` : ""}
                </span>
              </div>
            ` : u}

        <main class="decks-grid">
          <ma-dj-deck-live
            .deck=${s}
            .imageUrl=${o}
            .crossfadeDuration=${e.crossfade_duration}
            .nowMs=${this._nowMs}
            @transport=${this._onTransport}
          ></ma-dj-deck-live>

          <ma-dj-mixer-center
            .config=${e}
            .player=${r}
            .canTransition=${!!(t?.connected && t?.selected_queue_id && a)}
            .cuePosition=${this._cuePosition}
            @config-change=${(d) => this._onConfigChange(d.detail)}
            @trigger-transition=${this._onTriggerTransition}
            @volume-change=${this._onVolumeChange}
          ></ma-dj-mixer-center>

          <ma-dj-deck-cue
            .track=${a}
            .deckABpm=${s?.bpm ?? null}
            .imageUrl=${l}
            .previewUrl=${n}
            .waveform=${this._waveformForUri === a?.uri ? this._waveform : null}
            .cuePosition=${this._cuePosition}
            @request-preview=${this._onRequestPreview}
            @cue-change=${(d) => {
      this._cuePosition = d.detail;
    }}
          ></ma-dj-deck-cue>
        </main>

        <ma-dj-queue-browser
          .queueItems=${t?.queue_items ?? []}
          .loadedDeckBId=${a?.queue_item_id ?? null}
          .searchResults=${this._searchResults}
          .playlists=${this._playlists}
          .loadingSearch=${this._loadingSearch}
          .signedImages=${p}
          @load-deck-b=${this._onLoadDeckB}
          @queue-play-next=${this._onQueuePlayNext}
          @queue-move=${this._onQueueMove}
          @queue-remove=${this._onQueueRemove}
          @search-tracks=${this._onSearchTracks}
          @load-playlists=${this._onLoadPlaylists}
          @select-playlist=${this._onSelectPlaylist}
          @search-load-deck-b=${this._onSearchLoadDeckB}
          @search-add-queue=${this._onSearchAddQueue}
        ></ma-dj-queue-browser>
      </div>
    `;
  }
};
g.styles = [Q];
_([
  m({ attribute: !1 })
], g.prototype, "hass", 2);
_([
  m({ type: Boolean })
], g.prototype, "narrow", 2);
_([
  h()
], g.prototype, "_state", 2);
_([
  h()
], g.prototype, "_wsError", 2);
_([
  h()
], g.prototype, "_nowMs", 2);
_([
  h()
], g.prototype, "_manualDeckBId", 2);
_([
  h()
], g.prototype, "_cuePosition", 2);
_([
  h()
], g.prototype, "_signedImages", 2);
_([
  h()
], g.prototype, "_previewSignedUrl", 2);
_([
  h()
], g.prototype, "_previewSignedExpiresAt", 2);
_([
  h()
], g.prototype, "_previewForUri", 2);
_([
  h()
], g.prototype, "_waveform", 2);
_([
  h()
], g.prototype, "_waveformForUri", 2);
_([
  h()
], g.prototype, "_searchResults", 2);
_([
  h()
], g.prototype, "_playlists", 2);
_([
  h()
], g.prototype, "_loadingSearch", 2);
_([
  pe("ma-dj-deck-cue")
], g.prototype, "_deckCue", 2);
g = _([
  K("ma-dj-panel")
], g);
export {
  g as MaDjPanel
};
