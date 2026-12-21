/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const te = globalThis, de = te.ShadowRoot && (te.ShadyCSS === void 0 || te.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, ce = Symbol(), ge = /* @__PURE__ */ new WeakMap();
let Ae = class {
  constructor(e, i, r) {
    if (this._$cssResult$ = !0, r !== ce) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = i;
  }
  get styleSheet() {
    let e = this.o;
    const i = this.t;
    if (de && e === void 0) {
      const r = i !== void 0 && i.length === 1;
      r && (e = ge.get(i)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), r && ge.set(i, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const Ue = (t) => new Ae(typeof t == "string" ? t : t + "", void 0, ce), K = (t, ...e) => {
  const i = t.length === 1 ? t[0] : e.reduce((r, s, o) => r + ((a) => {
    if (a._$cssResult$ === !0) return a.cssText;
    if (typeof a == "number") return a;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + a + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + t[o + 1], t[0]);
  return new Ae(i, t, ce);
}, qe = (t, e) => {
  if (de) t.adoptedStyleSheets = e.map((i) => i instanceof CSSStyleSheet ? i : i.styleSheet);
  else for (const i of e) {
    const r = document.createElement("style"), s = te.litNonce;
    s !== void 0 && r.setAttribute("nonce", s), r.textContent = i.cssText, t.appendChild(r);
  }
}, me = de ? (t) => t : (t) => t instanceof CSSStyleSheet ? ((e) => {
  let i = "";
  for (const r of e.cssRules) i += r.cssText;
  return Ue(i);
})(t) : t;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Oe, defineProperty: ze, getOwnPropertyDescriptor: Re, getOwnPropertyNames: Ne, getOwnPropertySymbols: Be, getPrototypeOf: We } = Object, oe = globalThis, _e = oe.trustedTypes, Fe = _e ? _e.emptyScript : "", Le = oe.reactiveElementPolyfillSupport, F = (t, e) => t, re = { toAttribute(t, e) {
  switch (e) {
    case Boolean:
      t = t ? Fe : null;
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
} }, pe = (t, e) => !Oe(t, e), ve = { attribute: !0, type: String, converter: re, reflect: !1, useDefault: !1, hasChanged: pe };
Symbol.metadata ??= Symbol("metadata"), oe.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
let O = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ??= []).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, i = ve) {
    if (i.state && (i.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((i = Object.create(i)).wrapped = !0), this.elementProperties.set(e, i), !i.noAccessor) {
      const r = Symbol(), s = this.getPropertyDescriptor(e, r, i);
      s !== void 0 && ze(this.prototype, e, s);
    }
  }
  static getPropertyDescriptor(e, i, r) {
    const { get: s, set: o } = Re(this.prototype, e) ?? { get() {
      return this[i];
    }, set(a) {
      this[i] = a;
    } };
    return { get: s, set(a) {
      const d = s?.call(this);
      o?.call(this, a), this.requestUpdate(e, d, r);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? ve;
  }
  static _$Ei() {
    if (this.hasOwnProperty(F("elementProperties"))) return;
    const e = We(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(F("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(F("properties"))) {
      const i = this.properties, r = [...Ne(i), ...Be(i)];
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
      for (const s of r) i.unshift(me(s));
    } else e !== void 0 && i.push(me(e));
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
    return qe(e, this.constructor.elementStyles), e;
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
      const o = (r.converter?.toAttribute !== void 0 ? r.converter : re).toAttribute(i, r.type);
      this._$Em = e, o == null ? this.removeAttribute(s) : this.setAttribute(s, o), this._$Em = null;
    }
  }
  _$AK(e, i) {
    const r = this.constructor, s = r._$Eh.get(e);
    if (s !== void 0 && this._$Em !== s) {
      const o = r.getPropertyOptions(s), a = typeof o.converter == "function" ? { fromAttribute: o.converter } : o.converter?.fromAttribute !== void 0 ? o.converter : re;
      this._$Em = s;
      const d = a.fromAttribute(i, o.type);
      this[s] = d ?? this._$Ej?.get(s) ?? d, this._$Em = null;
    }
  }
  requestUpdate(e, i, r, s = !1, o) {
    if (e !== void 0) {
      const a = this.constructor;
      if (s === !1 && (o = this[e]), r ??= a.getPropertyOptions(e), !((r.hasChanged ?? pe)(o, i) || r.useDefault && r.reflect && o === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, r)))) return;
      this.C(e, i, r);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, i, { useDefault: r, reflect: s, wrapped: o }, a) {
    r && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, a ?? i ?? this[e]), o !== !0 || a !== void 0) || (this._$AL.has(e) || (this.hasUpdated || r || (i = void 0), this._$AL.set(e, i)), s === !0 && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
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
        for (const [s, o] of this._$Ep) this[s] = o;
        this._$Ep = void 0;
      }
      const r = this.constructor.elementProperties;
      if (r.size > 0) for (const [s, o] of r) {
        const { wrapped: a } = o, d = this[s];
        a !== !0 || this._$AL.has(s) || d === void 0 || this.C(s, void 0, o, d);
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
O.elementStyles = [], O.shadowRootOptions = { mode: "open" }, O[F("elementProperties")] = /* @__PURE__ */ new Map(), O[F("finalized")] = /* @__PURE__ */ new Map(), Le?.({ ReactiveElement: O }), (oe.reactiveElementVersions ??= []).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ue = globalThis, be = (t) => t, se = ue.trustedTypes, xe = se ? se.createPolicy("lit-html", { createHTML: (t) => t }) : void 0, Ce = "$lit$", E = `lit$${Math.random().toFixed(9).slice(2)}$`, Ie = "?" + E, He = `<${Ie}>`, D = document, L = () => D.createComment(""), H = (t) => t === null || typeof t != "object" && typeof t != "function", he = Array.isArray, Ve = (t) => he(t) || typeof t?.[Symbol.iterator] == "function", le = `[ 	
\f\r]`, N = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, we = /-->/g, ye = />/g, C = RegExp(`>|${le}(?:([^\\s"'>=/]+)(${le}*=${le}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), $e = /'/g, ke = /"/g, Te = /^(?:script|style|textarea|title)$/i, Ke = (t) => (e, ...i) => ({ _$litType$: t, strings: e, values: i }), c = Ke(1), z = Symbol.for("lit-noChange"), p = Symbol.for("lit-nothing"), je = /* @__PURE__ */ new WeakMap(), T = D.createTreeWalker(D, 129);
function Me(t, e) {
  if (!he(t) || !t.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return xe !== void 0 ? xe.createHTML(e) : e;
}
const Qe = (t, e) => {
  const i = t.length - 1, r = [];
  let s, o = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", a = N;
  for (let d = 0; d < i; d++) {
    const n = t[d];
    let u, f, l = -1, x = 0;
    for (; x < n.length && (a.lastIndex = x, f = a.exec(n), f !== null); ) x = a.lastIndex, a === N ? f[1] === "!--" ? a = we : f[1] !== void 0 ? a = ye : f[2] !== void 0 ? (Te.test(f[2]) && (s = RegExp("</" + f[2], "g")), a = C) : f[3] !== void 0 && (a = C) : a === C ? f[0] === ">" ? (a = s ?? N, l = -1) : f[1] === void 0 ? l = -2 : (l = a.lastIndex - f[2].length, u = f[1], a = f[3] === void 0 ? C : f[3] === '"' ? ke : $e) : a === ke || a === $e ? a = C : a === we || a === ye ? a = N : (a = C, s = void 0);
    const k = a === C && t[d + 1].startsWith("/>") ? " " : "";
    o += a === N ? n + He : l >= 0 ? (r.push(u), n.slice(0, l) + Ce + n.slice(l) + E + k) : n + E + (l === -2 ? d : k);
  }
  return [Me(t, o + (t[i] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), r];
};
class V {
  constructor({ strings: e, _$litType$: i }, r) {
    let s;
    this.parts = [];
    let o = 0, a = 0;
    const d = e.length - 1, n = this.parts, [u, f] = Qe(e, i);
    if (this.el = V.createElement(u, r), T.currentNode = this.el.content, i === 2 || i === 3) {
      const l = this.el.content.firstChild;
      l.replaceWith(...l.childNodes);
    }
    for (; (s = T.nextNode()) !== null && n.length < d; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const l of s.getAttributeNames()) if (l.endsWith(Ce)) {
          const x = f[a++], k = s.getAttribute(l).split(E), G = /([.?@])?(.*)/.exec(x);
          n.push({ type: 1, index: o, name: G[2], strings: k, ctor: G[1] === "." ? Ze : G[1] === "?" ? Xe : G[1] === "@" ? Ge : ne }), s.removeAttribute(l);
        } else l.startsWith(E) && (n.push({ type: 6, index: o }), s.removeAttribute(l));
        if (Te.test(s.tagName)) {
          const l = s.textContent.split(E), x = l.length - 1;
          if (x > 0) {
            s.textContent = se ? se.emptyScript : "";
            for (let k = 0; k < x; k++) s.append(l[k], L()), T.nextNode(), n.push({ type: 2, index: ++o });
            s.append(l[x], L());
          }
        }
      } else if (s.nodeType === 8) if (s.data === Ie) n.push({ type: 2, index: o });
      else {
        let l = -1;
        for (; (l = s.data.indexOf(E, l + 1)) !== -1; ) n.push({ type: 7, index: o }), l += E.length - 1;
      }
      o++;
    }
  }
  static createElement(e, i) {
    const r = D.createElement("template");
    return r.innerHTML = e, r;
  }
}
function R(t, e, i = t, r) {
  if (e === z) return e;
  let s = r !== void 0 ? i._$Co?.[r] : i._$Cl;
  const o = H(e) ? void 0 : e._$litDirective$;
  return s?.constructor !== o && (s?._$AO?.(!1), o === void 0 ? s = void 0 : (s = new o(t), s._$AT(t, i, r)), r !== void 0 ? (i._$Co ??= [])[r] = s : i._$Cl = s), s !== void 0 && (e = R(t, s._$AS(t, e.values), s, r)), e;
}
class Ye {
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
    const { el: { content: i }, parts: r } = this._$AD, s = (e?.creationScope ?? D).importNode(i, !0);
    T.currentNode = s;
    let o = T.nextNode(), a = 0, d = 0, n = r[0];
    for (; n !== void 0; ) {
      if (a === n.index) {
        let u;
        n.type === 2 ? u = new Q(o, o.nextSibling, this, e) : n.type === 1 ? u = new n.ctor(o, n.name, n.strings, this, e) : n.type === 6 && (u = new Je(o, this, e)), this._$AV.push(u), n = r[++d];
      }
      a !== n?.index && (o = T.nextNode(), a++);
    }
    return T.currentNode = D, s;
  }
  p(e) {
    let i = 0;
    for (const r of this._$AV) r !== void 0 && (r.strings !== void 0 ? (r._$AI(e, r, i), i += r.strings.length - 2) : r._$AI(e[i])), i++;
  }
}
class Q {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(e, i, r, s) {
    this.type = 2, this._$AH = p, this._$AN = void 0, this._$AA = e, this._$AB = i, this._$AM = r, this.options = s, this._$Cv = s?.isConnected ?? !0;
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
    e = R(this, e, i), H(e) ? e === p || e == null || e === "" ? (this._$AH !== p && this._$AR(), this._$AH = p) : e !== this._$AH && e !== z && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : Ve(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== p && H(this._$AH) ? this._$AA.nextSibling.data = e : this.T(D.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    const { values: i, _$litType$: r } = e, s = typeof r == "number" ? this._$AC(e) : (r.el === void 0 && (r.el = V.createElement(Me(r.h, r.h[0]), this.options)), r);
    if (this._$AH?._$AD === s) this._$AH.p(i);
    else {
      const o = new Ye(s, this), a = o.u(this.options);
      o.p(i), this.T(a), this._$AH = o;
    }
  }
  _$AC(e) {
    let i = je.get(e.strings);
    return i === void 0 && je.set(e.strings, i = new V(e)), i;
  }
  k(e) {
    he(this._$AH) || (this._$AH = [], this._$AR());
    const i = this._$AH;
    let r, s = 0;
    for (const o of e) s === i.length ? i.push(r = new Q(this.O(L()), this.O(L()), this, this.options)) : r = i[s], r._$AI(o), s++;
    s < i.length && (this._$AR(r && r._$AB.nextSibling, s), i.length = s);
  }
  _$AR(e = this._$AA.nextSibling, i) {
    for (this._$AP?.(!1, !0, i); e !== this._$AB; ) {
      const r = be(e).nextSibling;
      be(e).remove(), e = r;
    }
  }
  setConnected(e) {
    this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
  }
}
class ne {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, i, r, s, o) {
    this.type = 1, this._$AH = p, this._$AN = void 0, this.element = e, this.name = i, this._$AM = s, this.options = o, r.length > 2 || r[0] !== "" || r[1] !== "" ? (this._$AH = Array(r.length - 1).fill(new String()), this.strings = r) : this._$AH = p;
  }
  _$AI(e, i = this, r, s) {
    const o = this.strings;
    let a = !1;
    if (o === void 0) e = R(this, e, i, 0), a = !H(e) || e !== this._$AH && e !== z, a && (this._$AH = e);
    else {
      const d = e;
      let n, u;
      for (e = o[0], n = 0; n < o.length - 1; n++) u = R(this, d[r + n], i, n), u === z && (u = this._$AH[n]), a ||= !H(u) || u !== this._$AH[n], u === p ? e = p : e !== p && (e += (u ?? "") + o[n + 1]), this._$AH[n] = u;
    }
    a && !s && this.j(e);
  }
  j(e) {
    e === p ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class Ze extends ne {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === p ? void 0 : e;
  }
}
class Xe extends ne {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== p);
  }
}
class Ge extends ne {
  constructor(e, i, r, s, o) {
    super(e, i, r, s, o), this.type = 5;
  }
  _$AI(e, i = this) {
    if ((e = R(this, e, i, 0) ?? p) === z) return;
    const r = this._$AH, s = e === p && r !== p || e.capture !== r.capture || e.once !== r.once || e.passive !== r.passive, o = e !== p && (r === p || s);
    s && this.element.removeEventListener(this.name, this, r), o && this.element.addEventListener(this.name, this, e), this._$AH = e;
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
    R(this, e);
  }
}
const et = ue.litHtmlPolyfillSupport;
et?.(V, Q), (ue.litHtmlVersions ??= []).push("3.3.3");
const tt = (t, e, i) => {
  const r = i?.renderBefore ?? e;
  let s = r._$litPart$;
  if (s === void 0) {
    const o = i?.renderBefore ?? null;
    r._$litPart$ = s = new Q(e.insertBefore(L(), o), o, void 0, i ?? {});
  }
  return s._$AI(t), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const fe = globalThis;
class S extends O {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    const e = super.createRenderRoot();
    return this.renderOptions.renderBefore ??= e.firstChild, e;
  }
  update(e) {
    const i = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = tt(i, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(!0);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(!1);
  }
  render() {
    return z;
  }
}
S._$litElement$ = !0, S.finalized = !0, fe.litElementHydrateSupport?.({ LitElement: S });
const it = fe.litElementPolyfillSupport;
it?.({ LitElement: S });
(fe.litElementVersions ??= []).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Y = (t) => (e, i) => {
  i !== void 0 ? i.addInitializer(() => {
    customElements.define(t, e);
  }) : customElements.define(t, e);
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const rt = { attribute: !0, type: String, converter: re, reflect: !1, hasChanged: pe }, st = (t = rt, e, i) => {
  const { kind: r, metadata: s } = i;
  let o = globalThis.litPropertyMetadata.get(s);
  if (o === void 0 && globalThis.litPropertyMetadata.set(s, o = /* @__PURE__ */ new Map()), r === "setter" && ((t = Object.create(t)).wrapped = !0), o.set(i.name, t), r === "accessor") {
    const { name: a } = i;
    return { set(d) {
      const n = e.get.call(this);
      e.set.call(this, d), this.requestUpdate(a, n, t, !0, d);
    }, init(d) {
      return d !== void 0 && this.C(a, void 0, t, d), d;
    } };
  }
  if (r === "setter") {
    const { name: a } = i;
    return function(d) {
      const n = this[a];
      e.call(this, d), this.requestUpdate(a, n, t, !0, d);
    };
  }
  throw Error("Unsupported decorator location: " + r);
};
function g(t) {
  return (e, i) => typeof i == "object" ? st(t, e, i) : ((r, s, o) => {
    const a = s.hasOwnProperty(o);
    return s.constructor.createProperty(o, r), a ? Object.getOwnPropertyDescriptor(s, o) : void 0;
  })(t, e, i);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function h(t) {
  return g({ ...t, state: !0, attribute: !1 });
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const at = (t, e, i) => (i.configurable = !0, i.enumerable = !0, Reflect.decorate && typeof e != "object" && Object.defineProperty(t, e, i), i);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function Z(t, e) {
  return (i, r, s) => {
    const o = (a) => a.renderRoot?.querySelector(t) ?? null;
    return at(i, r, { get() {
      return o(this);
    } });
  };
}
const ot = 3, nt = 15, lt = 15;
function dt(t) {
  return Number.isFinite(t) ? Math.max(ot, Math.min(nt, Math.round(t))) : 8;
}
function M(t) {
  if (t == null || !Number.isFinite(t))
    return "--:--";
  const e = Math.max(0, Math.floor(t)), i = Math.floor(e / 60), r = e % 60;
  return `${String(i).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}
function ct(t) {
  if (t == null || !Number.isFinite(t))
    return "--:--";
  const e = Math.max(0, Math.ceil(t)), i = Math.floor(e / 60), r = e % 60;
  return `-${String(i).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}
function ie(t) {
  if (t == null || !Number.isFinite(t))
    return "--:--.-";
  const e = Math.max(0, Math.round(t * 10) / 10), i = Math.floor(e / 60), r = Math.floor(e % 60), s = Math.round((e - Math.floor(e)) * 10);
  return s === 10 ? `${i}:${String(r + 1).padStart(2, "0")}.0` : `${i}:${String(r).padStart(2, "0")}.${s}`;
}
function Se(t, e, i) {
  const r = i != null && Number.isFinite(i) && i > 1 ? i - 1 : Math.max(0, t + Math.max(0, e)), s = Math.max(0, Math.min(r, t + e));
  return Math.round(s * 10) / 10;
}
function De(t, e) {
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
    const l = Math.abs(t - f);
    l < s && (s = l, r = f);
  }
  const o = (r - t) / t * 100, a = Math.abs(r - t) / t, d = Math.round(o * 10) / 10, u = `${d > 0 ? "+" : ""}${d.toFixed(1)}%`;
  return a <= 0.12 ? {
    tier: "green",
    deltaPct: d,
    formattedDelta: u,
    recommendedPreset: "club_bass_swap",
    label: "Bass-Swap",
    syncCapable: a <= 0.06,
    normalizedBpmB: r
  } : a <= 0.2 ? {
    tier: "yellow",
    deltaPct: d,
    formattedDelta: u,
    recommendedPreset: "echo_out",
    label: "Echo-Out",
    syncCapable: !1,
    normalizedBpmB: r
  } : {
    tier: "red",
    deltaPct: d,
    formattedDelta: u,
    recommendedPreset: "quick_cut",
    label: "Quick-Cut",
    syncCapable: !1,
    normalizedBpmB: r
  };
}
function pt(t, e = Date.now()) {
  if (!t) return 0;
  const i = Number.isFinite(t.elapsed_time) ? t.elapsed_time : 0;
  if (t.state !== "playing")
    return Math.max(0, i);
  const r = (t.elapsed_time_last_updated || e / 1e3) * 1e3, s = Math.max(0, (e - r) / 1e3), o = Number.isFinite(t.playback_speed) && t.playback_speed > 0 ? t.playback_speed : 1, a = i + s * o;
  return t.duration && t.duration > 0 ? Math.min(t.duration, Math.max(0, a)) : Math.max(0, a);
}
function ut(t, e) {
  return e === "playing" && t !== null && t !== void 0 && Number.isFinite(t) && t <= lt;
}
function I(t) {
  return !t || t.is_seekable === !1 ? !1 : t.duration !== null && t.duration !== void 0 && t.duration > 0;
}
function J(t, e) {
  if (!t) return null;
  if (e) {
    const i = t.queue_items.find((r) => r.queue_item_id === e);
    if (i) return i;
    if (t.deck_b_default?.queue_item_id === e)
      return t.deck_b_default;
  }
  return t.deck_b_default ?? t.queue_items[0] ?? null;
}
function ae(t) {
  return t == null || !Number.isFinite(t) || t <= 0 ? "-- BPM" : `${t.toFixed(1)} BPM`;
}
function y(t) {
  return !t || typeof t != "string" ? !1 : t.startsWith("/api/ma_dj/") ? t.includes("authSig=") : !0;
}
function ht(t) {
  const e = new TextEncoder().encode(t);
  let i = "";
  for (let r = 0; r < e.length; r += 1)
    i += String.fromCharCode(e[r]);
  return btoa(i).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
const X = K`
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
var ft = Object.defineProperty, gt = Object.getOwnPropertyDescriptor, A = (t, e, i, r) => {
  for (var s = r > 1 ? void 0 : r ? gt(e, i) : e, o = t.length - 1, a; o >= 0; o--)
    (a = t[o]) && (s = (r ? a(e, i, s) : a(s)) || s);
  return r && s && ft(e, i, s), s;
};
let j = class extends S {
  constructor() {
    super(...arguments), this.deck = null, this.imageUrl = null, this.crossfadeDuration = 8, this.nowMs = Date.now(), this._seekDragging = !1, this._seekPreviewSec = null;
  }
  _onPlayPause() {
    this.dispatchEvent(new CustomEvent("transport", { detail: "play_pause", bubbles: !0, composed: !0 }));
  }
  _calcSeekPosition(t) {
    const e = this.deck?.duration;
    if (!this.deck?.is_seekable || !e || e <= 0 || !this._phaseBarEl)
      return null;
    const i = this._phaseBarEl.getBoundingClientRect();
    if (i.width <= 0) return null;
    const r = Math.max(0, Math.min(1, (t - i.left) / i.width));
    return Math.round(r * e);
  }
  _onSeekPointerDown(t) {
    if (!this.deck?.is_seekable) return;
    const e = this._calcSeekPosition(t.clientX);
    e !== null && (this._seekDragging = !0, this._seekPreviewSec = e, t.currentTarget.setPointerCapture(t.pointerId));
  }
  _onSeekPointerMove(t) {
    if (!this._seekDragging) return;
    const e = this._calcSeekPosition(t.clientX);
    e !== null && (this._seekPreviewSec = e);
  }
  _onSeekPointerUp(t) {
    if (!this._seekDragging) return;
    this._seekDragging = !1;
    const e = this._calcSeekPosition(t.clientX) ?? this._seekPreviewSec;
    this._seekPreviewSec = null, e !== null && this.dispatchEvent(new CustomEvent("seek", { detail: e, bubbles: !0, composed: !0 }));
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
    const e = pt(t, this.nowMs), i = t.duration && t.duration > 0 ? t.duration : null, r = i !== null ? Math.max(0, i - e) : null, s = ut(r, t.state), o = this._seekDragging && this._seekPreviewSec !== null ? this._seekPreviewSec : e, a = i !== null ? Math.min(100, o / i * 100) : 0, d = i !== null && t.is_seekable ? Math.min(40, this.crossfadeDuration / i * 100) : 0, n = t.state === "playing", u = y(this.imageUrl) ? this.imageUrl : y(t.image_url) ? t.image_url : null;
    return c`
      <section class="deck-card deck-a">
        <div class="deck-top">
          <span class="deck-label">DECK A · ON AIR / LIVE</span>
          <div style="display:flex;align-items:center;gap:6px;">
            <span class="pill ${n ? "on-air" : ""}">
              ${n ? "● ON AIR" : t.state.toUpperCase()}
            </span>
            <button class="transport-btn" @click=${this._onPlayPause} title="Play / Pause">
              ${n ? "❚❚" : "▶"}
            </button>
          </div>
        </div>

        <div class="track-header">
          <div class="cover">
            ${u ? c`<img src=${u} alt=${t.title} />` : "♫"}
          </div>
          <div class="track-meta">
            <div class="track-title" title=${t.title}>${t.title}</div>
            <div class="track-artist" title=${t.artist}>${t.artist || "Unbekannter Interpret"}</div>
            <div class="badges-row">
              <span class="bpm-badge">${ae(t.bpm)}</span>
              ${t.camelot_key ? c`<span class="key-badge">${t.camelot_key}</span>` : p}
              ${t.is_seekable ? p : c`<span class="pill active-amber">LIVE STREAM</span>`}
            </div>
          </div>
        </div>

        <div class="time-display">
          <div>
            <div class="elapsed-label">Restzeit</div>
            <div class="remaining ${s ? "warning" : ""}">
              ${ct(r)}
            </div>
          </div>
          <div class="elapsed-block">
            <span class="elapsed-label">Medienzeit</span>
            <span class="elapsed-val">
              ${M(e)} / ${M(i)}
            </span>
            ${t.seek_offset > 0.5 ? c`<span class="offset-note">Offset +${t.seek_offset.toFixed(1)}s</span>` : p}
          </div>
        </div>

        <div class="phase-bar-wrap">
          <div
            class="phase-bar ${t.is_seekable ? "seekable" : ""}"
            aria-label="Fortschritt und Outro-Zone"
            title=${t.is_seekable ? "Klicken oder ziehen zum Springen im Track" : "Live-Stream (nicht seekbar)"}
            @pointerdown=${this._onSeekPointerDown}
            @pointermove=${this._onSeekPointerMove}
            @pointerup=${this._onSeekPointerUp}
            @pointercancel=${() => {
      this._seekDragging = !1, this._seekPreviewSec = null;
    }}
          >
            <div class="progress-fill" style="width: ${a.toFixed(2)}%"></div>
            ${d > 0 ? c`<div
                  class="outro-zone"
                  style="width: ${d.toFixed(2)}%"
                  title="Crossfade / Outro-Zone (${this.crossfadeDuration}s)"
                ></div>` : p}
            <div class="playhead" style="left: ${a.toFixed(2)}%"></div>
            ${this._seekDragging && this._seekPreviewSec !== null ? c`<span
                  class="seek-preview-label"
                  style="left: ${Math.max(10, Math.min(90, a)).toFixed(2)}%"
                >${M(this._seekPreviewSec)}</span>` : p}
          </div>
          <div class="phase-legend">
            <span>${t.is_seekable ? "TIPPEN / ZIEHEN ZUM SPRINGEN" : "LIVE"}</span>
            <span>${d > 0 ? `OUTRO-ZONE (${this.crossfadeDuration}s)` : "LIVE"}</span>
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
j.styles = [
  X,
  K`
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
        height: 26px;
        border-radius: 6px;
        background: #0d121a;
        border: 1px solid var(--dj-border-strong);
        overflow: hidden;
      }

      .phase-bar.seekable {
        cursor: pointer;
        touch-action: none;
        user-select: none;
      }

      .seek-preview-label {
        position: absolute;
        top: 50%;
        transform: translate(-50%, -50%);
        padding: 1px 5px;
        border-radius: 3px;
        background: rgba(8, 10, 14, 0.9);
        border: 1px solid var(--dj-deck-a);
        color: var(--dj-deck-a);
        font-family: var(--dj-mono);
        font-size: 10px;
        font-weight: 800;
        pointer-events: none;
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
A([
  g({ type: Object })
], j.prototype, "deck", 2);
A([
  g({ type: String })
], j.prototype, "imageUrl", 2);
A([
  g({ type: Number })
], j.prototype, "crossfadeDuration", 2);
A([
  g({ type: Number })
], j.prototype, "nowMs", 2);
A([
  h()
], j.prototype, "_seekDragging", 2);
A([
  h()
], j.prototype, "_seekPreviewSec", 2);
A([
  Z(".phase-bar")
], j.prototype, "_phaseBarEl", 2);
j = A([
  Y("ma-dj-deck-live")
], j);
var mt = Object.defineProperty, _t = Object.getOwnPropertyDescriptor, w = (t, e, i, r) => {
  for (var s = r > 1 ? void 0 : r ? _t(e, i) : e, o = t.length - 1, a; o >= 0; o--)
    (a = t[o]) && (s = (r ? a(e, i, s) : a(s)) || s);
  return r && s && mt(e, i, s), s;
};
const B = "Kein Cue-Point für Live-Streams";
let v = class extends S {
  constructor() {
    super(...arguments), this.track = null, this.deckABpm = null, this.imageUrl = null, this.previewUrl = null, this.waveform = null, this.cuePosition = null, this._previewPlaying = !1, this._previewTime = 0, this._previewVolume = 0.85, this._previewError = null, this._audioDuration = null, this._isDragging = !1, this._loadedTrackId = null, this._pendingSeekTime = null;
  }
  updated(t) {
    if (t.has("track")) {
      const e = this.track?.queue_item_id ?? null;
      e !== this._loadedTrackId && (this._loadedTrackId = e, this.stopPreview(), this._previewTime = 0, this._previewError = null, this._audioDuration = null, this._pendingSeekTime = null, this._audioEl && (this._audioEl.removeAttribute("src"), this._audioEl.load()));
    }
    t.has("previewUrl") && this._previewPlaying && this._audioEl && y(this.previewUrl) && this._audioEl.src !== this.previewUrl && (this._audioEl.src = this.previewUrl, this._audioEl.volume = this._previewVolume, this._audioEl.play().catch((e) => {
      this._previewError = this._formatPlayError(e), this._previewPlaying = !1;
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
  _formatPlayError(t) {
    const e = String(t);
    return e.includes("NotSupportedError") ? "Preview-Quelle wird von diesem Browser oder Provider nicht unterstützt." : e.includes("NotAllowedError") ? "Wiedergabe blockiert – bitte erneut auf CUE LISTEN tippen." : `Preview konnte nicht gestartet werden: ${e}`;
  }
  _getSeekableMax() {
    const t = this._audioEl;
    if (!t) return null;
    if (Number.isFinite(t.duration) && t.duration > 0)
      return t.duration;
    if (t.seekable && t.seekable.length > 0) {
      const e = t.seekable.end(t.seekable.length - 1);
      if (Number.isFinite(e) && e > 0)
        return e;
    }
    return this._audioDuration;
  }
  _applyAudioSeek(t) {
    this._pendingSeekTime = t;
    const e = this._audioEl;
    if (!e || e.readyState < 1) return;
    const i = this._getSeekableMax();
    i !== null && i > 0 && (e.currentTime = Math.max(0, Math.min(t, i)), this._pendingSeekTime = t > i ? t : null);
  }
  _togglePreview() {
    if (!this.track) return;
    if (this._previewPlaying) {
      this.stopPreview();
      return;
    }
    if (this._previewError = null, !y(this.previewUrl)) {
      this.dispatchEvent(
        new CustomEvent("request-preview", { detail: this.track, bubbles: !0, composed: !0 })
      ), this._previewPlaying = !0;
      return;
    }
    const t = this._audioEl;
    t && ((!t.src || !t.src.includes(this.previewUrl)) && (t.src = this.previewUrl), t.volume = this._previewVolume, I(this.track) && this._previewTime > 0 && this._applyAudioSeek(this._previewTime), this._previewPlaying = !0, t.play().catch((e) => {
      this._previewError = this._formatPlayError(e), this._previewPlaying = !1;
    }));
  }
  _onPreviewVolChange(t) {
    const e = Number(t.target.value);
    this._previewVolume = Math.max(0, Math.min(1, e)), this._audioEl && (this._audioEl.volume = this._previewVolume);
  }
  _onAudioMetadata() {
    const t = this._audioEl;
    t && (Number.isFinite(t.duration) && t.duration > 0 && (this._audioDuration = t.duration), this._pendingSeekTime !== null && this._applyAudioSeek(this._pendingSeekTime));
  }
  _onAudioTimeUpdate() {
    this._audioEl && !this._isDragging && (this._previewTime = this._audioEl.currentTime || 0);
  }
  _onAudioEnded() {
    this._previewPlaying = !1;
  }
  _onAudioError() {
    this._previewPlaying = !1, this._previewError = "Audio-Preview konnte nicht geladen werden (Provider oder Netzwerk).";
  }
  _seekFromPointer(t) {
    if (!this.track || !I(this.track) || !this._waveformEl) return;
    const e = this._waveformEl.getBoundingClientRect();
    if (e.width <= 0) return;
    const i = Math.max(0, Math.min(1, (t - e.left) / e.width)), r = this.track.duration ?? 0, s = Math.round(i * r * 10) / 10;
    this._previewTime = s, this._applyAudioSeek(s);
  }
  _onPointerDown(t) {
    !this.track || !I(this.track) || (this._isDragging = !0, t.currentTarget.setPointerCapture(t.pointerId), this._seekFromPointer(t.clientX));
  }
  _onPointerMove(t) {
    this._isDragging && this._seekFromPointer(t.clientX);
  }
  _onPointerUp() {
    this._isDragging = !1;
  }
  _onSetCue() {
    if (!this.track || !I(this.track)) return;
    const t = Math.round(this._previewTime * 10) / 10;
    this._emitCueChange(Se(t, 0, this.track.duration));
  }
  _onNudgeCue(t) {
    if (!this.track || !I(this.track)) return;
    const e = this.cuePosition ?? this._previewTime, i = Se(e, t, this.track.duration);
    this._emitCueChange(i), this._previewTime = i, this._applyAudioSeek(i);
  }
  _onJumpCue() {
    !this.track || !I(this.track) || this.cuePosition === null || (this._previewTime = this.cuePosition, this._applyAudioSeek(this.cuePosition));
  }
  _onClearCue() {
    this._emitCueChange(null);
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
    const e = I(t), i = t.duration && t.duration > 0 ? t.duration : null, r = De(this.deckABpm, t.bpm), s = i !== null ? Math.min(100, this._previewTime / i * 100) : 0, o = i !== null && this.cuePosition !== null ? Math.min(100, this.cuePosition / i * 100) : null, a = !!(this.waveform && this.waveform.length > 0), d = this._audioDuration !== null && i !== null && this._audioDuration + 1 < i ? this._audioDuration : null, n = this.cuePosition ?? this._previewTime, u = d !== null && n > d, f = y(this.imageUrl) ? this.imageUrl : y(t.image_url) ? t.image_url : null;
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
            ${f ? c`<img src=${f} alt=${t.title} />` : "♪"}
          </div>
          <div class="track-meta">
            <div class="track-title" title=${t.title}>${t.title}</div>
            <div class="track-artist" title=${t.artist}>
              ${t.artist || "Unbekannter Interpret"}
            </div>
            <div class="badges-row">
              <span class="bpm-badge">${ae(t.bpm)}</span>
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
            ${ie(this._previewTime)} / ${M(i)}
          </span>
        </div>

        <div class="waveform-wrap">
          <div
            class="waveform ${e ? "" : "disabled"}"
            title=${e ? "Klicken oder ziehen zum Vorhören" : B}
            @pointerdown=${this._onPointerDown}
            @pointermove=${this._onPointerMove}
            @pointerup=${this._onPointerUp}
          >
            ${a ? this.waveform.map((l, x) => {
      const k = x / this.waveform.length * 100;
      return c`<div
                    class="wf-bar ${k <= s ? "played" : ""}"
                    style="height: ${Math.max(12, Math.round(l * 100))}%"
                  ></div>`;
    }) : c`
                  <div class="wf-flat-rail">
                    <div class="wf-rail-ticks"></div>
                    <div class="wf-rail-track">
                      <div class="wf-rail-fill" style="width: ${s.toFixed(2)}%"></div>
                    </div>
                    <span class="wf-rail-label">Scrub-Leiste (keine MA-Analyse)</span>
                  </div>
                `}
            ${o !== null ? c`<div class="wf-cue-pin" style="left: ${o.toFixed(2)}%"></div>` : p}
            <div class="wf-cursor" style="left: ${s.toFixed(2)}%"></div>
          </div>
          ${u ? c`<div class="preview-info">
                Preview-Clip endet bei ${M(d)} (MA-Limit) – Cue-Point
                ${ie(n)} gilt trotzdem für TRANSITION NOW.
              </div>` : p}
          ${this._previewError ? c`<div class="preview-error">${this._previewError}</div>` : p}
        </div>

        <div class="cue-box">
          <div class="cue-header">
            <span>Start ab Drop (Cue-Point)</span>
            <span class="cue-readout ${this.cuePosition === null ? "none" : ""}">
              ${this.cuePosition !== null ? ie(this.cuePosition) : "Auto Intro-Skip"}
            </span>
          </div>

          <div class="cue-main-actions">
            <button
              class="btn-cue primary"
              ?disabled=${!e}
              title=${e ? "Aktuelle Preview-Position als Cue speichern" : B}
              @click=${this._onSetCue}
            >
              SET CUE
            </button>
            <button
              class="btn-cue"
              ?disabled=${!e || this.cuePosition === null}
              title=${e ? "Im Preview zum gesetzten Cue springen" : B}
              @click=${this._onJumpCue}
            >
              JUMP CUE
            </button>
            <button
              class="btn-cue danger"
              ?disabled=${!e || this.cuePosition === null}
              title=${e ? "Cue löschen (Auto Intro-Skip aktiv)" : B}
              @click=${this._onClearCue}
            >
              CLEAR CUE
            </button>
          </div>

          <div class="cue-actions">
            ${[-1, -0.2, 0.2, 1].map(
      (l) => c`
                <button
                  class="btn-cue"
                  ?disabled=${!e}
                  title=${e ? `Cue um ${l > 0 ? `+${l}` : l}s anpassen` : B}
                  @click=${() => this._onNudgeCue(l)}
                >
                  ${l > 0 ? `+${l}` : l}s
                </button>
              `
    )}
          </div>
        </div>

        <audio
          preload="none"
          style="display:none"
          @loadedmetadata=${this._onAudioMetadata}
          @durationchange=${this._onAudioMetadata}
          @timeupdate=${this._onAudioTimeUpdate}
          @ended=${this._onAudioEnded}
          @error=${this._onAudioError}
        ></audio>
      </section>
    `;
  }
};
v.styles = [
  X,
  K`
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

      .wf-flat-rail {
        position: relative;
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
      }

      .wf-rail-track {
        position: relative;
        width: 100%;
        height: 8px;
        border-radius: 4px;
        background: rgba(255, 149, 0, 0.16);
        overflow: hidden;
      }

      .wf-rail-fill {
        height: 100%;
        background: var(--dj-deck-b);
      }

      .wf-rail-ticks {
        position: absolute;
        inset: 0;
        background-image: repeating-linear-gradient(
          90deg,
          rgba(255, 255, 255, 0.08) 0px,
          rgba(255, 255, 255, 0.08) 1px,
          transparent 1px,
          transparent 10%
        );
        pointer-events: none;
      }

      .wf-rail-label {
        position: absolute;
        right: 6px;
        bottom: 3px;
        font-family: var(--dj-mono);
        font-size: 9px;
        color: var(--dj-text-muted);
        pointer-events: none;
      }

      .preview-error {
        font-size: 11px;
        color: var(--dj-red);
      }

      .preview-info {
        font-size: 11px;
        color: var(--dj-yellow);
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
  g({ type: Object })
], v.prototype, "track", 2);
w([
  g({ type: Number })
], v.prototype, "deckABpm", 2);
w([
  g({ type: String })
], v.prototype, "imageUrl", 2);
w([
  g({ type: String })
], v.prototype, "previewUrl", 2);
w([
  g({ type: Array })
], v.prototype, "waveform", 2);
w([
  g({ type: Number })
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
], v.prototype, "_audioDuration", 2);
w([
  h()
], v.prototype, "_isDragging", 2);
w([
  Z("audio")
], v.prototype, "_audioEl", 2);
w([
  Z(".waveform")
], v.prototype, "_waveformEl", 2);
v = w([
  Y("ma-dj-deck-cue")
], v);
var vt = Object.defineProperty, bt = Object.getOwnPropertyDescriptor, U = (t, e, i, r) => {
  for (var s = r > 1 ? void 0 : r ? bt(e, i) : e, o = t.length - 1, a; o >= 0; o--)
    (a = t[o]) && (s = (r ? a(e, i, s) : a(s)) || s);
  return r && s && vt(e, i, s), s;
};
const Pe = [
  { id: "standard", label: "Standard", hint: "Crossfade" },
  { id: "club_bass_swap", label: "Bass-Swap", hint: "Downbeat EQ" },
  { id: "quick_cut", label: "Quick-Cut", hint: "1.5s Drop" },
  { id: "echo_out", label: "Echo-Out", hint: "Delay Tail" }
], xt = [
  { id: "off", label: "Aus" },
  { id: "silence", label: "Stille" },
  { id: "quiet_intro", label: "Leise" },
  { id: "aggressive", label: "Aggressiv" },
  { id: "drum_beat", label: "Drum Beat" }
], wt = [
  { id: "off", label: "Aus" },
  { id: "silence", label: "Stille" },
  { id: "energy_drop", label: "Energy Drop" }
];
let P = class extends S {
  constructor() {
    super(...arguments), this.player = null, this.canTransition = !1, this.cuePosition = null, this.bpmCompat = null, this._buffering = !1, this._debounceTimer = null;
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
    const t = this.config, e = this.player?.volume_level ?? 0, i = this.player?.volume_muted ?? !1, r = t.dj_adaptive_transitions, s = r ? this.bpmCompat?.recommendedPreset ?? null : null, o = Pe.find((a) => a.id === t.dj_transition_preset)?.label ?? t.dj_transition_preset;
    return c`
      <section class="deck-card mixer">
        <div class="mixer-inner">
          <button
            class="transition-btn ${this._buffering ? "buffering" : ""}"
            ?disabled=${!this.canTransition || this._buffering}
            @click=${this._onTransitionClick}
          >
            ${this._buffering ? "Übergang gestartet…" : "TRANSITION NOW"}
            <span class="transition-sub">
              ${this._buffering ? "Doppelklick-Schutz (1,5s)" : this.cuePosition !== null ? `Start ab ${ie(this.cuePosition)}` : "Auto Intro-Skip"}
            </span>
          </button>

          <div class="section-header">
            <span class="section-label">Transition Preset</span>
            ${r ? c`<span class="adaptive-badge">ADAPTIV AKTIV</span>` : ""}
          </div>
          ${r ? c`<div class="adaptive-hint">
                ${s && this.bpmCompat ? `Auto gewählt: ${this.bpmCompat.label} (${this.bpmCompat.formattedDelta})` : `BPM fehlt – Fallback: ${o}`}
              </div>` : ""}
          <div class="presets-grid">
            ${Pe.map((a) => {
      const d = !r && t.dj_transition_preset === a.id, n = r && (s ?? t.dj_transition_preset) === a.id;
      return c`
                <button
                  class="preset-pad ${d ? "active" : ""} ${n ? "auto-active" : ""}"
                  ?disabled=${r}
                  title=${r ? "Deaktiviert solange Adaptive BPM aktiv ist (MA wählt automatisch nach BPM)" : `${a.label} – ${a.hint}`}
                  @click=${() => this._emitConfig({ dj_transition_preset: a.id })}
                >
                  <span class="preset-name">${a.label}</span>
                  <span class="preset-hint">${n ? "AUTO" : a.hint}</span>
                </button>
              `;
    })}
          </div>

          <div class="smart-toggles">
            <button
              class="toggle-chip ${t.dj_adaptive_transitions ? "active" : ""}"
              title="Wählt Preset automatisch nach BPM-Differenz: ≤12% Bass-Swap, ≤20% Echo-Out, >20% Quick-Cut"
              @click=${() => this._emitConfig({ dj_adaptive_transitions: !t.dj_adaptive_transitions })}
            >
              Adaptive BPM
            </button>
            <button
              class="toggle-chip ${t.dj_bpm_sync ? "active" : ""}"
              title="Passt Tempo von Deck B beim Bass-Swap leicht an Deck A an (max. ±6%)"
              @click=${() => this._emitConfig({ dj_bpm_sync: !t.dj_bpm_sync })}
            >
              BPM Sync
            </button>
          </div>
          <div class="adaptive-hint">
            Adaptive: ≤12% Bass-Swap · ≤20% Echo-Out · &gt;20% Quick-Cut · Sync: ±6%
          </div>

          <div class="selects-row">
            <div class="mini-field">
              <label for="intro-select">Intro-Skip</label>
              <select
                id="intro-select"
                .value=${t.dj_intro_skip_mode}
                @change=${(a) => this._emitConfig({
      dj_intro_skip_mode: a.target.value
    })}
              >
                ${xt.map(
      (a) => c`<option value=${a.id} ?selected=${t.dj_intro_skip_mode === a.id}>${a.label}</option>`
    )}
              </select>
            </div>

            <div class="mini-field">
              <label for="outro-select">Outro-Trim</label>
              <select
                id="outro-select"
                .value=${t.dj_outro_trim_mode}
                @change=${(a) => this._emitConfig({
      dj_outro_trim_mode: a.target.value
    })}
              >
                ${wt.map(
      (a) => c`<option value=${a.id} ?selected=${t.dj_outro_trim_mode === a.id}>${a.label}</option>`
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
P.styles = [
  X,
  K`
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

      .section-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
      }

      .section-label {
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.09em;
        text-transform: uppercase;
        color: var(--dj-text-muted);
      }

      .adaptive-badge {
        font-family: var(--dj-mono);
        font-size: 9px;
        font-weight: 800;
        letter-spacing: 0.06em;
        padding: 2px 6px;
        border-radius: 4px;
        border: 1px solid var(--dj-green);
        background: var(--dj-green-dim);
        color: var(--dj-green);
      }

      .adaptive-hint {
        font-size: 10px;
        line-height: 1.3;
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

      .preset-pad:hover:not(:disabled) {
        background: var(--dj-surface-hover);
      }

      .preset-pad:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }

      .preset-pad.active {
        border-color: var(--dj-deck-a);
        background: var(--dj-deck-a-dim);
        color: var(--dj-deck-a);
        box-shadow: inset 0 0 0 1px var(--dj-deck-a);
      }

      .preset-pad.auto-active {
        opacity: 1;
        border-color: var(--dj-green);
        background: var(--dj-green-dim);
        color: var(--dj-green);
        box-shadow: inset 0 0 0 1px var(--dj-green);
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
U([
  g({ type: Object })
], P.prototype, "config", 2);
U([
  g({ type: Object })
], P.prototype, "player", 2);
U([
  g({ type: Boolean })
], P.prototype, "canTransition", 2);
U([
  g({ type: Number })
], P.prototype, "cuePosition", 2);
U([
  g({ type: Object })
], P.prototype, "bpmCompat", 2);
U([
  h()
], P.prototype, "_buffering", 2);
P = U([
  Y("ma-dj-mixer-center")
], P);
var yt = Object.defineProperty, $t = Object.getOwnPropertyDescriptor, $ = (t, e, i, r) => {
  for (var s = r > 1 ? void 0 : r ? $t(e, i) : e, o = t.length - 1, a; o >= 0; o--)
    (a = t[o]) && (s = (r ? a(e, i, s) : a(s)) || s);
  return r && s && yt(e, i, s), s;
};
const q = 68, ee = 28;
let b = class extends S {
  constructor() {
    super(...arguments), this.queueItems = [], this.loadedDeckBId = null, this.searchResults = [], this.playlists = [], this.loadingSearch = !1, this.signedImages = {}, this._activeTab = "queue", this._query = "", this._dragSourceId = null, this._dragSourceIdx = -1, this._dropTargetIdx = null, this._activePlaylistId = null, this._dragPointerId = null, this._lastPointerY = 0, this._autoScrollRaf = null, this._autoScrollTick = () => {
      if (this._dragSourceId === null) {
        this._autoScrollRaf = null;
        return;
      }
      const t = this._scrollEl;
      if (t) {
        const e = t.getBoundingClientRect();
        let i = 0;
        if (this._lastPointerY < e.top + q) {
          const r = Math.max(0, Math.min(1, (e.top + q - this._lastPointerY) / q));
          i = -Math.ceil(r * ee), this._lastPointerY <= e.top && (i = -ee);
        } else if (this._lastPointerY > e.bottom - q) {
          const r = Math.max(0, Math.min(1, (this._lastPointerY - (e.bottom - q)) / q));
          i = Math.ceil(r * ee), this._lastPointerY >= e.bottom && (i = ee);
        }
        i !== 0 && (t.scrollTop += i, this._updateDropTarget());
      }
      this._autoScrollRaf = window.requestAnimationFrame(this._autoScrollTick);
    }, this._onWindowPointerMove = (t) => {
      this._dragPointerId !== t.pointerId || this._dragSourceId === null || (t.preventDefault(), this._lastPointerY = t.clientY, this._updateDropTarget());
    }, this._onWindowPointerUp = (t) => {
      if (this._dragPointerId !== t.pointerId) return;
      const e = this._dragSourceId, i = this._dragSourceIdx, r = this._dropTargetIdx;
      this._stopDrag(), e && r !== null && i >= 0 && r !== i && this.dispatchEvent(
        new CustomEvent("queue-move", {
          detail: { queue_item_id: e, pos_shift: r - i },
          bubbles: !0,
          composed: !0
        })
      );
    }, this._onWindowPointerCancel = () => {
      this._stopDrag();
    };
  }
  disconnectedCallback() {
    this._stopDrag(), super.disconnectedCallback();
  }
  _img(t) {
    if (!t) return null;
    const e = this.signedImages[t] ?? t;
    return y(e) ? e : null;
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
  _updateDropTarget() {
    const t = Array.from(this.renderRoot.querySelectorAll(".track-row[data-queue-idx]"));
    if (t.length === 0) {
      this._dropTargetIdx = null;
      return;
    }
    let e = 0;
    for (const i of t) {
      const r = i.getBoundingClientRect(), s = Number(i.dataset.queueIdx ?? 0), o = r.top + r.height / 2;
      if (this._lastPointerY >= o)
        e = s;
      else {
        e = s;
        break;
      }
    }
    this._dropTargetIdx = Math.max(0, Math.min(this.queueItems.length - 1, e));
  }
  _onHandlePointerDown(t, e, i) {
    i.preventDefault(), i.stopPropagation(), i.currentTarget.setPointerCapture(i.pointerId), this._dragPointerId = i.pointerId, this._dragSourceId = t.queue_item_id, this._dragSourceIdx = e, this._dropTargetIdx = e, this._lastPointerY = i.clientY, window.addEventListener("pointermove", this._onWindowPointerMove), window.addEventListener("pointerup", this._onWindowPointerUp), window.addEventListener("pointercancel", this._onWindowPointerCancel), this._autoScrollRaf === null && (this._autoScrollRaf = window.requestAnimationFrame(this._autoScrollTick));
  }
  _stopDrag() {
    this._autoScrollRaf !== null && (window.cancelAnimationFrame(this._autoScrollRaf), this._autoScrollRaf = null), window.removeEventListener("pointermove", this._onWindowPointerMove), window.removeEventListener("pointerup", this._onWindowPointerUp), window.removeEventListener("pointercancel", this._onWindowPointerCancel), this._dragPointerId = null, this._dragSourceId = null, this._dragSourceIdx = -1, this._dropTargetIdx = null;
  }
  _renderQueueTab() {
    if (this.queueItems.length === 0)
      return c`<div class="empty-hint">Keine kommenden Tracks in der Warteschlange.</div>`;
    const t = this._dragSourceId !== null;
    return c`
      ${t && this._dropTargetIdx !== null ? c`<div class="drag-banner">
            Verschieben → Position #${this._dropTargetIdx + 1} (oben/unten am Rand halten zum schnellen Scrollen)
          </div>` : p}
      <div class="track-list">
        ${this.queueItems.map((e, i) => {
      const r = e.queue_item_id === this.loadedDeckBId, s = e.queue_item_id === this._dragSourceId, o = t && this._dropTargetIdx === i && i < this._dragSourceIdx, a = t && this._dropTargetIdx === i && i > this._dragSourceIdx, d = this._img(e.image_url);
      return c`
            <div
              class="track-row ${r ? "loaded-b" : ""} ${s ? "dragging" : ""} ${o ? "drop-before" : ""} ${a ? "drop-after" : ""}"
              data-queue-idx=${String(i)}
              data-drop-label=${`→ Pos #${i + 1}`}
            >
              <div class="row-main">
                <span
                  class="drag-handle"
                  title="Ziehen zum Umsortieren (am Rand schnell scrollen)"
                  @pointerdown=${(n) => this._onHandlePointerDown(e, i, n)}
                >⋮⋮</span>
                <div class="row-cover">
                  ${d ? c`<img src=${d} alt=${e.title} />` : "♪"}
                </div>
                <div class="row-info">
                  <div class="row-title" title=${e.title}>${e.title}</div>
                  <div class="row-artist" title=${e.artist}>${e.artist || "Unbekannt"}</div>
                </div>
                <div class="row-meta">
                  ${e.bpm ? c`<span class="row-bpm">${ae(e.bpm)}</span>` : p}
                  <span>${M(e.duration)}</span>
                </div>
              </div>
              <div class="row-actions">
                <button
                  class="row-btn deck-b"
                  title="In Deck B zum Vorhören & Cue setzen laden (ändert Queue nicht)"
                  @click=${() => this.dispatchEvent(
        new CustomEvent("load-deck-b", {
          detail: e,
          bubbles: !0,
          composed: !0
        })
      )}
                >
                  In Deck B
                </button>
                <button
                  class="row-btn"
                  title="Direkt nach dem aktuellen Song einreihen"
                  @click=${() => this.dispatchEvent(
        new CustomEvent("queue-play-next", {
          detail: { queue_item_id: e.queue_item_id },
          bubbles: !0,
          composed: !0
        })
      )}
                >
                  ↑ Als Nächstes
                </button>
                <button
                  class="row-btn danger"
                  title="Aus Warteschlange entfernen"
                  aria-label="Entfernen"
                  @click=${() => this.dispatchEvent(
        new CustomEvent("queue-remove", {
          detail: { queue_item_id: e.queue_item_id },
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
          ` : p}

      ${this.searchResults.length === 0 ? c`<div class="empty-hint">
            ${this.loadingSearch ? "Ergebnisse werden geladen…" : "Suche starten oder eine Playlist oben auswählen."}
          </div>` : c`
            <div class="track-list">
              ${this.searchResults.map((t) => {
      const e = this._img(t.image_url);
      return c`
                  <div class="track-row">
                    <div class="row-main">
                      <div class="row-cover">
                        ${e ? c`<img src=${e} alt=${t.title} />` : "♪"}
                      </div>
                      <div class="row-info">
                        <div class="row-title" title=${t.title}>${t.title}</div>
                        <div class="row-artist" title=${t.artist}>${t.artist || "Unbekannt"}</div>
                      </div>
                      <div class="row-meta">
                        ${t.bpm ? c`<span class="row-bpm">${ae(t.bpm)}</span>` : p}
                        <span>${M(t.duration)}</span>
                      </div>
                    </div>
                    <div class="row-actions">
                      <button
                        class="row-btn deck-b"
                        title="Direkt nach dem aktuellen Song einreihen und in Deck B laden"
                        @click=${() => this.dispatchEvent(
        new CustomEvent("search-load-deck-b", {
          detail: t,
          bubbles: !0,
          composed: !0
        })
      )}
                      >
                        In Deck B (Next)
                      </button>
                      <button
                        class="row-btn"
                        title="Hinten an die Warteschlange anhängen"
                        @click=${() => this.dispatchEvent(
        new CustomEvent("search-add-queue", {
          detail: t,
          bubbles: !0,
          composed: !0
        })
      )}
                      >
                        + Warteschlange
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
b.styles = [
  X,
  K`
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
        position: relative;
        padding: 10px 12px;
        max-height: 420px;
        overflow-y: auto;
        overflow-x: hidden;
      }

      .track-list {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      .track-row {
        position: relative;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 10px;
        border-radius: 8px;
        background: var(--dj-surface-elevated);
        border: 1px solid var(--dj-border);
        min-width: 0;
        transition: border-color 120ms ease, background 120ms ease, opacity 120ms ease;
      }

      .track-row.loaded-b {
        border-color: var(--dj-deck-b);
        background: rgba(255, 149, 0, 0.08);
      }

      .track-row.dragging {
        opacity: 0.45;
        border-color: var(--dj-deck-a);
      }

      .track-row.drop-before::before,
      .track-row.drop-after::after {
        content: attr(data-drop-label);
        position: absolute;
        left: 6px;
        right: 6px;
        height: 3px;
        background: var(--dj-deck-a);
        border-radius: 2px;
        box-shadow: 0 0 8px var(--dj-deck-a);
        z-index: 5;
        font-family: var(--dj-mono);
        font-size: 9px;
        font-weight: 800;
        color: #061217;
        text-align: right;
        line-height: 14px;
        pointer-events: none;
      }

      .track-row.drop-before::before {
        top: -5px;
      }

      .track-row.drop-after::after {
        bottom: -5px;
      }

      .row-main {
        display: flex;
        align-items: center;
        gap: 10px;
        flex: 1 1 220px;
        min-width: 0;
      }

      .drag-handle {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 24px;
        height: 36px;
        color: var(--dj-text-muted);
        cursor: grab;
        font-size: 16px;
        user-select: none;
        touch-action: none;
        flex-shrink: 0;
      }

      .drag-handle:active {
        cursor: grabbing;
        color: var(--dj-deck-a);
      }

      .row-cover {
        width: 40px;
        height: 40px;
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
        flex-direction: column;
        align-items: flex-end;
        gap: 2px;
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
        flex-wrap: nowrap;
        align-items: center;
        gap: 6px;
        flex-shrink: 0;
      }

      .row-btn {
        padding: 6px 9px;
        border-radius: 6px;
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
        flex-shrink: 0;
      }

      .drag-banner {
        position: sticky;
        top: 0;
        z-index: 10;
        margin-bottom: 6px;
        padding: 5px 10px;
        border-radius: 6px;
        background: rgba(0, 210, 255, 0.16);
        border: 1px solid var(--dj-deck-a);
        color: var(--dj-deck-a);
        font-family: var(--dj-mono);
        font-size: 11px;
        font-weight: 800;
        text-align: center;
        pointer-events: none;
      }

      @media (max-width: 720px) {
        .tab-body {
          padding: 8px;
        }

        .track-row {
          flex-direction: column;
          align-items: stretch;
          gap: 8px;
          padding: 8px;
        }

        .row-main {
          flex: 1 1 auto;
          gap: 8px;
        }

        .row-actions {
          width: 100%;
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto;
          gap: 6px;
        }

        .row-btn {
          text-align: center;
          overflow: hidden;
          text-overflow: ellipsis;
          padding: 7px 6px;
        }

        .row-btn.danger {
          min-width: 34px;
        }
      }

      /* Search & Playlists */
      .search-bar {
        display: flex;
        gap: 8px;
        margin-bottom: 10px;
      }

      .search-bar input {
        flex: 1;
        min-width: 0;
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
  g({ type: Array })
], b.prototype, "queueItems", 2);
$([
  g({ type: String })
], b.prototype, "loadedDeckBId", 2);
$([
  g({ type: Array })
], b.prototype, "searchResults", 2);
$([
  g({ type: Array })
], b.prototype, "playlists", 2);
$([
  g({ type: Boolean })
], b.prototype, "loadingSearch", 2);
$([
  g({ type: Object })
], b.prototype, "signedImages", 2);
$([
  h()
], b.prototype, "_activeTab", 2);
$([
  h()
], b.prototype, "_query", 2);
$([
  h()
], b.prototype, "_dragSourceId", 2);
$([
  h()
], b.prototype, "_dragSourceIdx", 2);
$([
  h()
], b.prototype, "_dropTargetIdx", 2);
$([
  h()
], b.prototype, "_activePlaylistId", 2);
$([
  Z(".tab-body")
], b.prototype, "_scrollEl", 2);
b = $([
  Y("ma-dj-queue-browser")
], b);
var kt = Object.defineProperty, jt = Object.getOwnPropertyDescriptor, _ = (t, e, i, r) => {
  for (var s = r > 1 ? void 0 : r ? jt(e, i) : e, o = t.length - 1, a; o >= 0; o--)
    (a = t[o]) && (s = (r ? a(e, i, s) : a(s)) || s);
  return r && s && kt(e, i, s), s;
};
const St = {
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
}, W = 3600, Ee = 12e4;
let m = class extends S {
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
      const e = J(this._state, this._manualDeckBId);
      e && e.uri !== this._waveformForUri && (this._waveformForUri = e.uri, this._waveform = null, this._fetchWaveform(e)), e && e.uri !== this._previewForUri && (this._previewSignedUrl = null, this._previewSignedExpiresAt = 0, this._previewForUri = e.uri, this._presignPreviewForTrack(e));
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
  async _signPath(t, e = W) {
    if (!t.startsWith("/api/ma_dj/") || y(t)) return t;
    if (!this.hass?.callWS) return null;
    try {
      const i = await this.hass.callWS({
        type: "auth/sign_path",
        path: t,
        expires: e
      });
      if (i && y(i.path))
        return i.path;
    } catch {
    }
    return null;
  }
  _resolveSafeImageUrl(t) {
    if (!t) return null;
    if (y(t)) return t;
    const e = this._signedImages[t];
    return e && Date.now() < e.expiresAt && y(e.url) ? e.url : null;
  }
  _signVisibleImages() {
    const t = /* @__PURE__ */ new Set();
    this._state?.deck_a?.image_url && t.add(this._state.deck_a.image_url);
    const e = J(this._state, this._manualDeckBId);
    e?.image_url && t.add(e.image_url);
    for (const r of this._state?.queue_items ?? [])
      r.image_url && t.add(r.image_url);
    for (const r of this._searchResults)
      r.image_url && t.add(r.image_url);
    const i = Date.now();
    for (const r of t) {
      if (!r.startsWith("/api/ma_dj/") || y(r) || this._signingImages.has(r))
        continue;
      const s = this._signedImages[r];
      s && i < s.expiresAt - Ee || (this._signingImages.add(r), this._signPath(r, W).then((o) => {
        o && (this._signedImages = {
          ...this._signedImages,
          [r]: {
            url: o,
            expiresAt: Date.now() + W * 1e3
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
  async _presignPreviewForTrack(t) {
    if (!t.uri || !this.hass?.callWS) return;
    const e = { uri: t.uri };
    t.provider && (e.provider = t.provider), t.item_id && (e.item_id = t.item_id);
    const i = `/api/ma_dj/preview?b64=${ht(JSON.stringify(e))}`, r = await this._signPath(i, W);
    if (this._previewForUri === t.uri) {
      if (!r) {
        this._previewSignedUrl = null, this._previewSignedExpiresAt = 0;
        return;
      }
      this._previewSignedUrl = r, this._previewSignedExpiresAt = Date.now() + W * 1e3 - Ee;
    }
  }
  async _onRequestPreview(t) {
    const e = t.detail;
    this._previewForUri = e.uri, await this._presignPreviewForTrack(e), this._previewSignedUrl || (this._wsError = "Preview-URL konnte nicht signiert werden.");
  }
  async _onSeekDeckA(t) {
    const e = this._state?.selected_queue_id;
    if (!(!e || !this.hass?.callWS))
      try {
        await this.hass.callWS({
          type: "ma_dj/seek",
          queue_id: e,
          position: Math.max(0, Math.round(t.detail))
        });
      } catch (i) {
        this._wsError = `Sprung im Track fehlgeschlagen: ${String(i)}`;
      }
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
    const t = this._state?.selected_queue_id, e = J(this._state, this._manualDeckBId);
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
    const t = this._state, e = t?.config ?? St, i = t?.players ?? [], r = i.find((l) => l.queue_id === t?.selected_queue_id) ?? null, s = t?.deck_a ?? null, o = J(t, this._manualDeckBId), a = this._resolveSafeImageUrl(s?.image_url), d = this._resolveSafeImageUrl(o?.image_url), n = this._previewForUri === o?.uri && this._previewSignedUrl && Date.now() < this._previewSignedExpiresAt && y(this._previewSignedUrl) ? this._previewSignedUrl : null, u = {};
    for (const [l, x] of Object.entries(this._signedImages))
      Date.now() < x.expiresAt && y(x.url) && (u[l] = x.url);
    const f = t !== null && !t.connected;
    return c`
      <div class="panel-shell">
        <header class="top-bar">
          <div class="brand-group">
            ${this.narrow ? c`<button class="menu-btn" @click=${this._toggleHaMenu} aria-label="Menü">☰</button>` : p}
            <span class="brand-title">🎧 DJ Desk</span>
          </div>

          <div class="player-selector">
            <select
              .value=${t?.selected_queue_id ?? ""}
              @change=${this._onSelectPlayer}
              aria-label="Ziel-Player wählen"
            >
              ${i.length === 0 ? c`<option value="">Keine Flow-Player verfügbar</option>` : i.map(
      (l) => c`
                      <option value=${l.queue_id} ?selected=${l.queue_id === t?.selected_queue_id}>
                        ${l.display_name}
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
                @change=${(l) => this._onConfigChange({
      crossfade_duration: dt(
        Number(l.target.value)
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
            ` : p}

        <main class="decks-grid">
          <ma-dj-deck-live
            .deck=${s}
            .imageUrl=${a}
            .crossfadeDuration=${e.crossfade_duration}
            .nowMs=${this._nowMs}
            @transport=${this._onTransport}
            @seek=${this._onSeekDeckA}
          ></ma-dj-deck-live>

          <ma-dj-mixer-center
            .config=${e}
            .player=${r}
            .canTransition=${!!(t?.connected && t?.selected_queue_id && o)}
            .cuePosition=${this._cuePosition}
            .bpmCompat=${De(s?.bpm, o?.bpm)}
            @config-change=${(l) => this._onConfigChange(l.detail)}
            @trigger-transition=${this._onTriggerTransition}
            @volume-change=${this._onVolumeChange}
          ></ma-dj-mixer-center>

          <ma-dj-deck-cue
            .track=${o}
            .deckABpm=${s?.bpm ?? null}
            .imageUrl=${d}
            .previewUrl=${n}
            .waveform=${this._waveformForUri === o?.uri ? this._waveform : null}
            .cuePosition=${this._cuePosition}
            @request-preview=${this._onRequestPreview}
            @cue-change=${(l) => {
      this._cuePosition = l.detail;
    }}
          ></ma-dj-deck-cue>
        </main>

        <ma-dj-queue-browser
          .queueItems=${t?.queue_items ?? []}
          .loadedDeckBId=${o?.queue_item_id ?? null}
          .searchResults=${this._searchResults}
          .playlists=${this._playlists}
          .loadingSearch=${this._loadingSearch}
          .signedImages=${u}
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
m.styles = [X];
_([
  g({ attribute: !1 })
], m.prototype, "hass", 2);
_([
  g({ type: Boolean })
], m.prototype, "narrow", 2);
_([
  h()
], m.prototype, "_state", 2);
_([
  h()
], m.prototype, "_wsError", 2);
_([
  h()
], m.prototype, "_nowMs", 2);
_([
  h()
], m.prototype, "_manualDeckBId", 2);
_([
  h()
], m.prototype, "_cuePosition", 2);
_([
  h()
], m.prototype, "_signedImages", 2);
_([
  h()
], m.prototype, "_previewSignedUrl", 2);
_([
  h()
], m.prototype, "_previewSignedExpiresAt", 2);
_([
  h()
], m.prototype, "_previewForUri", 2);
_([
  h()
], m.prototype, "_waveform", 2);
_([
  h()
], m.prototype, "_waveformForUri", 2);
_([
  h()
], m.prototype, "_searchResults", 2);
_([
  h()
], m.prototype, "_playlists", 2);
_([
  h()
], m.prototype, "_loadingSearch", 2);
_([
  Z("ma-dj-deck-cue")
], m.prototype, "_deckCue", 2);
m = _([
  Y("ma-dj-panel")
], m);
export {
  m as MaDjPanel
};
