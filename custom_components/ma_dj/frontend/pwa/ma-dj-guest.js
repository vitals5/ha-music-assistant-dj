/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const R = globalThis, U = R.ShadowRoot && (R.ShadyCSS === void 0 || R.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, z = Symbol(), W = /* @__PURE__ */ new WeakMap();
let ce = class {
  constructor(t, r, i) {
    if (this._$cssResult$ = !0, i !== z) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = r;
  }
  get styleSheet() {
    let t = this.o;
    const r = this.t;
    if (U && t === void 0) {
      const i = r !== void 0 && r.length === 1;
      i && (t = W.get(r)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), i && W.set(r, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const be = (e) => new ce(typeof e == "string" ? e : e + "", void 0, z), pe = (e, ...t) => {
  const r = e.length === 1 ? e[0] : t.reduce((i, s, a) => i + ((n) => {
    if (n._$cssResult$ === !0) return n.cssText;
    if (typeof n == "number") return n;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + n + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + e[a + 1], e[0]);
  return new ce(r, e, z);
}, me = (e, t) => {
  if (U) e.adoptedStyleSheets = t.map((r) => r instanceof CSSStyleSheet ? r : r.styleSheet);
  else for (const r of t) {
    const i = document.createElement("style"), s = R.litNonce;
    s !== void 0 && i.setAttribute("nonce", s), i.textContent = r.cssText, e.appendChild(i);
  }
}, V = U ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((t) => {
  let r = "";
  for (const i of t.cssRules) r += i.cssText;
  return be(r);
})(e) : e;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: ke, defineProperty: ve, getOwnPropertyDescriptor: ye, getOwnPropertyNames: _e, getOwnPropertySymbols: we, getPrototypeOf: xe } = Object, I = globalThis, K = I.trustedTypes, Ae = K ? K.emptyScript : "", Se = I.reactiveElementPolyfillSupport, C = (e, t) => e, N = { toAttribute(e, t) {
  switch (t) {
    case Boolean:
      e = e ? Ae : null;
      break;
    case Object:
    case Array:
      e = e == null ? e : JSON.stringify(e);
  }
  return e;
}, fromAttribute(e, t) {
  let r = e;
  switch (t) {
    case Boolean:
      r = e !== null;
      break;
    case Number:
      r = e === null ? null : Number(e);
      break;
    case Object:
    case Array:
      try {
        r = JSON.parse(e);
      } catch {
        r = null;
      }
  }
  return r;
} }, F = (e, t) => !ke(e, t), J = { attribute: !0, type: String, converter: N, reflect: !1, useDefault: !1, hasChanged: F };
Symbol.metadata ??= Symbol("metadata"), I.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
let A = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ??= []).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, r = J) {
    if (r.state && (r.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((r = Object.create(r)).wrapped = !0), this.elementProperties.set(t, r), !r.noAccessor) {
      const i = Symbol(), s = this.getPropertyDescriptor(t, i, r);
      s !== void 0 && ve(this.prototype, t, s);
    }
  }
  static getPropertyDescriptor(t, r, i) {
    const { get: s, set: a } = ye(this.prototype, t) ?? { get() {
      return this[r];
    }, set(n) {
      this[r] = n;
    } };
    return { get: s, set(n) {
      const d = s?.call(this);
      a?.call(this, n), this.requestUpdate(t, d, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(t) {
    return this.elementProperties.get(t) ?? J;
  }
  static _$Ei() {
    if (this.hasOwnProperty(C("elementProperties"))) return;
    const t = xe(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(C("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(C("properties"))) {
      const r = this.properties, i = [..._e(r), ...we(r)];
      for (const s of i) this.createProperty(s, r[s]);
    }
    const t = this[Symbol.metadata];
    if (t !== null) {
      const r = litPropertyMetadata.get(t);
      if (r !== void 0) for (const [i, s] of r) this.elementProperties.set(i, s);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [r, i] of this.elementProperties) {
      const s = this._$Eu(r, i);
      s !== void 0 && this._$Eh.set(s, r);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(t) {
    const r = [];
    if (Array.isArray(t)) {
      const i = new Set(t.flat(1 / 0).reverse());
      for (const s of i) r.unshift(V(s));
    } else t !== void 0 && r.push(V(t));
    return r;
  }
  static _$Eu(t, r) {
    const i = r.attribute;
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
    const t = /* @__PURE__ */ new Map(), r = this.constructor.elementProperties;
    for (const i of r.keys()) this.hasOwnProperty(i) && (t.set(i, this[i]), delete this[i]);
    t.size > 0 && (this._$Ep = t);
  }
  createRenderRoot() {
    const t = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return me(t, this.constructor.elementStyles), t;
  }
  connectedCallback() {
    this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((t) => t.hostConnected?.());
  }
  enableUpdating(t) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((t) => t.hostDisconnected?.());
  }
  attributeChangedCallback(t, r, i) {
    this._$AK(t, i);
  }
  _$ET(t, r) {
    const i = this.constructor.elementProperties.get(t), s = this.constructor._$Eu(t, i);
    if (s !== void 0 && i.reflect === !0) {
      const a = (i.converter?.toAttribute !== void 0 ? i.converter : N).toAttribute(r, i.type);
      this._$Em = t, a == null ? this.removeAttribute(s) : this.setAttribute(s, a), this._$Em = null;
    }
  }
  _$AK(t, r) {
    const i = this.constructor, s = i._$Eh.get(t);
    if (s !== void 0 && this._$Em !== s) {
      const a = i.getPropertyOptions(s), n = typeof a.converter == "function" ? { fromAttribute: a.converter } : a.converter?.fromAttribute !== void 0 ? a.converter : N;
      this._$Em = s;
      const d = n.fromAttribute(r, a.type);
      this[s] = d ?? this._$Ej?.get(s) ?? d, this._$Em = null;
    }
  }
  requestUpdate(t, r, i, s = !1, a) {
    if (t !== void 0) {
      const n = this.constructor;
      if (s === !1 && (a = this[t]), i ??= n.getPropertyOptions(t), !((i.hasChanged ?? F)(a, r) || i.useDefault && i.reflect && a === this._$Ej?.get(t) && !this.hasAttribute(n._$Eu(t, i)))) return;
      this.C(t, r, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(t, r, { useDefault: i, reflect: s, wrapped: a }, n) {
    i && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(t) && (this._$Ej.set(t, n ?? r ?? this[t]), a !== !0 || n !== void 0) || (this._$AL.has(t) || (this.hasUpdated || i || (r = void 0), this._$AL.set(t, r)), s === !0 && this._$Em !== t && (this._$Eq ??= /* @__PURE__ */ new Set()).add(t));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (r) {
      Promise.reject(r);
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
        for (const [s, a] of this._$Ep) this[s] = a;
        this._$Ep = void 0;
      }
      const i = this.constructor.elementProperties;
      if (i.size > 0) for (const [s, a] of i) {
        const { wrapped: n } = a, d = this[s];
        n !== !0 || this._$AL.has(s) || d === void 0 || this.C(s, void 0, a, d);
      }
    }
    let t = !1;
    const r = this._$AL;
    try {
      t = this.shouldUpdate(r), t ? (this.willUpdate(r), this._$EO?.forEach((i) => i.hostUpdate?.()), this.update(r)) : this._$EM();
    } catch (i) {
      throw t = !1, this._$EM(), i;
    }
    t && this._$AE(r);
  }
  willUpdate(t) {
  }
  _$AE(t) {
    this._$EO?.forEach((r) => r.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(t)), this.updated(t);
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
    this._$Eq &&= this._$Eq.forEach((r) => this._$ET(r, this[r])), this._$EM();
  }
  updated(t) {
  }
  firstUpdated(t) {
  }
};
A.elementStyles = [], A.shadowRootOptions = { mode: "open" }, A[C("elementProperties")] = /* @__PURE__ */ new Map(), A[C("finalized")] = /* @__PURE__ */ new Map(), Se?.({ ReactiveElement: A }), (I.reactiveElementVersions ??= []).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const q = globalThis, Z = (e) => e, M = q.trustedTypes, Y = M ? M.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, ue = "$lit$", v = `lit$${Math.random().toFixed(9).slice(2)}$`, he = "?" + v, $e = `<${he}>`, w = document, B = () => w.createComment(""), j = (e) => e === null || typeof e != "object" && typeof e != "function", Q = Array.isArray, Te = (e) => Q(e) || typeof e?.[Symbol.iterator] == "function", H = `[ 	
\f\r]`, T = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, X = /-->/g, ee = />/g, y = RegExp(`>|${H}(?:([^\\s"'>=/]+)(${H}*=${H}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), te = /'/g, re = /"/g, ge = /^(?:script|style|textarea|title)$/i, Ce = (e) => (t, ...r) => ({ _$litType$: e, strings: t, values: r }), c = Ce(1), S = Symbol.for("lit-noChange"), l = Symbol.for("lit-nothing"), ie = /* @__PURE__ */ new WeakMap(), _ = w.createTreeWalker(w, 129);
function fe(e, t) {
  if (!Q(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Y !== void 0 ? Y.createHTML(t) : t;
}
const Pe = (e, t) => {
  const r = e.length - 1, i = [];
  let s, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", n = T;
  for (let d = 0; d < r; d++) {
    const o = e[d];
    let p, g, u = -1, m = 0;
    for (; m < o.length && (n.lastIndex = m, g = n.exec(o), g !== null); ) m = n.lastIndex, n === T ? g[1] === "!--" ? n = X : g[1] !== void 0 ? n = ee : g[2] !== void 0 ? (ge.test(g[2]) && (s = RegExp("</" + g[2], "g")), n = y) : g[3] !== void 0 && (n = y) : n === y ? g[0] === ">" ? (n = s ?? T, u = -1) : g[1] === void 0 ? u = -2 : (u = n.lastIndex - g[2].length, p = g[1], n = g[3] === void 0 ? y : g[3] === '"' ? re : te) : n === re || n === te ? n = y : n === X || n === ee ? n = T : (n = y, s = void 0);
    const k = n === y && e[d + 1].startsWith("/>") ? " " : "";
    a += n === T ? o + $e : u >= 0 ? (i.push(p), o.slice(0, u) + ue + o.slice(u) + v + k) : o + v + (u === -2 ? d : k);
  }
  return [fe(e, a + (e[r] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), i];
};
class E {
  constructor({ strings: t, _$litType$: r }, i) {
    let s;
    this.parts = [];
    let a = 0, n = 0;
    const d = t.length - 1, o = this.parts, [p, g] = Pe(t, r);
    if (this.el = E.createElement(p, i), _.currentNode = this.el.content, r === 2 || r === 3) {
      const u = this.el.content.firstChild;
      u.replaceWith(...u.childNodes);
    }
    for (; (s = _.nextNode()) !== null && o.length < d; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const u of s.getAttributeNames()) if (u.endsWith(ue)) {
          const m = g[n++], k = s.getAttribute(u).split(v), L = /([.?@])?(.*)/.exec(m);
          o.push({ type: 1, index: a, name: L[2], strings: k, ctor: L[1] === "." ? je : L[1] === "?" ? Ee : L[1] === "@" ? De : O }), s.removeAttribute(u);
        } else u.startsWith(v) && (o.push({ type: 6, index: a }), s.removeAttribute(u));
        if (ge.test(s.tagName)) {
          const u = s.textContent.split(v), m = u.length - 1;
          if (m > 0) {
            s.textContent = M ? M.emptyScript : "";
            for (let k = 0; k < m; k++) s.append(u[k], B()), _.nextNode(), o.push({ type: 2, index: ++a });
            s.append(u[m], B());
          }
        }
      } else if (s.nodeType === 8) if (s.data === he) o.push({ type: 2, index: a });
      else {
        let u = -1;
        for (; (u = s.data.indexOf(v, u + 1)) !== -1; ) o.push({ type: 7, index: a }), u += v.length - 1;
      }
      a++;
    }
  }
  static createElement(t, r) {
    const i = w.createElement("template");
    return i.innerHTML = t, i;
  }
}
function $(e, t, r = e, i) {
  if (t === S) return t;
  let s = i !== void 0 ? r._$Co?.[i] : r._$Cl;
  const a = j(t) ? void 0 : t._$litDirective$;
  return s?.constructor !== a && (s?._$AO?.(!1), a === void 0 ? s = void 0 : (s = new a(e), s._$AT(e, r, i)), i !== void 0 ? (r._$Co ??= [])[i] = s : r._$Cl = s), s !== void 0 && (t = $(e, s._$AS(e, t.values), s, i)), t;
}
class Be {
  constructor(t, r) {
    this._$AV = [], this._$AN = void 0, this._$AD = t, this._$AM = r;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t) {
    const { el: { content: r }, parts: i } = this._$AD, s = (t?.creationScope ?? w).importNode(r, !0);
    _.currentNode = s;
    let a = _.nextNode(), n = 0, d = 0, o = i[0];
    for (; o !== void 0; ) {
      if (n === o.index) {
        let p;
        o.type === 2 ? p = new D(a, a.nextSibling, this, t) : o.type === 1 ? p = new o.ctor(a, o.name, o.strings, this, t) : o.type === 6 && (p = new Le(a, this, t)), this._$AV.push(p), o = i[++d];
      }
      n !== o?.index && (a = _.nextNode(), n++);
    }
    return _.currentNode = w, s;
  }
  p(t) {
    let r = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(t, i, r), r += i.strings.length - 2) : i._$AI(t[r])), r++;
  }
}
class D {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t, r, i, s) {
    this.type = 2, this._$AH = l, this._$AN = void 0, this._$AA = t, this._$AB = r, this._$AM = i, this.options = s, this._$Cv = s?.isConnected ?? !0;
  }
  get parentNode() {
    let t = this._$AA.parentNode;
    const r = this._$AM;
    return r !== void 0 && t?.nodeType === 11 && (t = r.parentNode), t;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t, r = this) {
    t = $(this, t, r), j(t) ? t === l || t == null || t === "" ? (this._$AH !== l && this._$AR(), this._$AH = l) : t !== this._$AH && t !== S && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : Te(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== l && j(this._$AH) ? this._$AA.nextSibling.data = t : this.T(w.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    const { values: r, _$litType$: i } = t, s = typeof i == "number" ? this._$AC(t) : (i.el === void 0 && (i.el = E.createElement(fe(i.h, i.h[0]), this.options)), i);
    if (this._$AH?._$AD === s) this._$AH.p(r);
    else {
      const a = new Be(s, this), n = a.u(this.options);
      a.p(r), this.T(n), this._$AH = a;
    }
  }
  _$AC(t) {
    let r = ie.get(t.strings);
    return r === void 0 && ie.set(t.strings, r = new E(t)), r;
  }
  k(t) {
    Q(this._$AH) || (this._$AH = [], this._$AR());
    const r = this._$AH;
    let i, s = 0;
    for (const a of t) s === r.length ? r.push(i = new D(this.O(B()), this.O(B()), this, this.options)) : i = r[s], i._$AI(a), s++;
    s < r.length && (this._$AR(i && i._$AB.nextSibling, s), r.length = s);
  }
  _$AR(t = this._$AA.nextSibling, r) {
    for (this._$AP?.(!1, !0, r); t !== this._$AB; ) {
      const i = Z(t).nextSibling;
      Z(t).remove(), t = i;
    }
  }
  setConnected(t) {
    this._$AM === void 0 && (this._$Cv = t, this._$AP?.(t));
  }
}
class O {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, r, i, s, a) {
    this.type = 1, this._$AH = l, this._$AN = void 0, this.element = t, this.name = r, this._$AM = s, this.options = a, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = l;
  }
  _$AI(t, r = this, i, s) {
    const a = this.strings;
    let n = !1;
    if (a === void 0) t = $(this, t, r, 0), n = !j(t) || t !== this._$AH && t !== S, n && (this._$AH = t);
    else {
      const d = t;
      let o, p;
      for (t = a[0], o = 0; o < a.length - 1; o++) p = $(this, d[i + o], r, o), p === S && (p = this._$AH[o]), n ||= !j(p) || p !== this._$AH[o], p === l ? t = l : t !== l && (t += (p ?? "") + a[o + 1]), this._$AH[o] = p;
    }
    n && !s && this.j(t);
  }
  j(t) {
    t === l ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
}
class je extends O {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === l ? void 0 : t;
  }
}
class Ee extends O {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== l);
  }
}
class De extends O {
  constructor(t, r, i, s, a) {
    super(t, r, i, s, a), this.type = 5;
  }
  _$AI(t, r = this) {
    if ((t = $(this, t, r, 0) ?? l) === S) return;
    const i = this._$AH, s = t === l && i !== l || t.capture !== i.capture || t.once !== i.once || t.passive !== i.passive, a = t !== l && (i === l || s);
    s && this.element.removeEventListener(this.name, this, i), a && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class Le {
  constructor(t, r, i) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = r, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    $(this, t);
  }
}
const Re = q.litHtmlPolyfillSupport;
Re?.(E, D), (q.litHtmlVersions ??= []).push("3.3.3");
const Ne = (e, t, r) => {
  const i = r?.renderBefore ?? t;
  let s = i._$litPart$;
  if (s === void 0) {
    const a = r?.renderBefore ?? null;
    i._$litPart$ = s = new D(t.insertBefore(B(), a), a, void 0, r ?? {});
  }
  return s._$AI(e), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const G = globalThis;
class P extends A {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    const t = super.createRenderRoot();
    return this.renderOptions.renderBefore ??= t.firstChild, t;
  }
  update(t) {
    const r = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = Ne(r, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(!0);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(!1);
  }
  render() {
    return S;
  }
}
P._$litElement$ = !0, P.finalized = !0, G.litElementHydrateSupport?.({ LitElement: P });
const Me = G.litElementPolyfillSupport;
Me?.({ LitElement: P });
(G.litElementVersions ??= []).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Ie = (e) => (t, r) => {
  r !== void 0 ? r.addInitializer(() => {
    customElements.define(e, t);
  }) : customElements.define(e, t);
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Oe = { attribute: !0, type: String, converter: N, reflect: !1, hasChanged: F }, He = (e = Oe, t, r) => {
  const { kind: i, metadata: s } = r;
  let a = globalThis.litPropertyMetadata.get(s);
  if (a === void 0 && globalThis.litPropertyMetadata.set(s, a = /* @__PURE__ */ new Map()), i === "setter" && ((e = Object.create(e)).wrapped = !0), a.set(r.name, e), i === "accessor") {
    const { name: n } = r;
    return { set(d) {
      const o = t.get.call(this);
      t.set.call(this, d), this.requestUpdate(n, o, e, !0, d);
    }, init(d) {
      return d !== void 0 && this.C(n, void 0, e, d), d;
    } };
  }
  if (i === "setter") {
    const { name: n } = r;
    return function(d) {
      const o = this[n];
      t.call(this, d), this.requestUpdate(n, o, e, !0, d);
    };
  }
  throw Error("Unsupported decorator location: " + i);
};
function Ue(e) {
  return (t, r) => typeof r == "object" ? He(e, t, r) : ((i, s, a) => {
    const n = s.hasOwnProperty(a);
    return s.constructor.createProperty(a, i), n ? Object.getOwnPropertyDescriptor(s, a) : void 0;
  })(e, t, r);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function b(e) {
  return Ue({ ...e, state: !0, attribute: !1 });
}
const ze = {
  topBar: {
    menuAriaLabel: "Menü",
    selectPlayerAriaLabel: "Ziel-Player wählen",
    noPlayers: "Keine Flow-Player verfügbar",
    djMode: "DJ-Modus",
    on: "AN",
    off: "AUS",
    limiterTitle: "Flow Master Limiter",
    liveTransitions: "Live (Radio)",
    liveTransitionsTitle: "Live-Übergänge für Internetradio & Echtzeit-Streams",
    crossfadeAriaLabel: "Crossfade-Dauer in Sekunden"
  },
  banner: {
    disconnectedTitle: "Verbindung unterbrochen:",
    reconnecting: (e) => `Music-Assistant-Server nicht erreichbar (Versuch ${e}). Reconnect läuft…`
  },
  errors: {
    wsFailed: (e) => `HA-WebSocket-Fehler: ${e}`,
    previewSignFailed: "Preview-URL konnte nicht signiert werden.",
    seekFailed: (e) => `Sprung im Track fehlgeschlagen: ${e}`,
    configSaveFailed: (e) => `Konfiguration konnte nicht gespeichert werden: ${e}`,
    enableCrossfadeFailed: (e) => `Queue-Crossfade konnte nicht aktiviert werden: ${e}`,
    transitionCommandFailed: "Übergang konnte nicht gestartet werden (Befehl fehlgeschlagen – kein Hard-Skip-Fallback)."
  },
  flowStatus: {
    hard_cut: "Direkter Wechsel (Hard Cut) zu Deck B gestartet – Flow-Übergang war nicht aktiv.",
    already_buffered: "Übergang für diesen Track läuft bereits im Flow-Puffer – bestehender Übergang bleibt unverändert.",
    source_changed: "Deck A hat gewechselt – Wiedergabestatus wurde aktualisiert.",
    busy: "Es läuft bereits ein anderer Übergang – Status aktualisiert, bitte kurz warten.",
    not_ready: "Flow-Übergang momentan nicht bereit (Wiedergabe, DJ-Modus oder Skip-Crossfade prüfen) – Status aktualisiert.",
    unavailable: "Ziel-Track ist nicht verfügbar – bitte einen anderen Track für Deck B wählen.",
    invalid_cue: "Ungültiger Cue-Point für diesen Track – bitte Cue anpassen oder löschen.",
    not_mixable: "Dieser Track kann nicht gemixt werden – bitte Auswahl prüfen.",
    fallback: "Übergang wurde vom Server abgelehnt (kein Hard-Skip-Fallback)."
  },
  bpm: {
    missing: "BPM fehlt"
  },
  deckLive: {
    empty: "Kein aktiver Track auf Deck A",
    playPauseTitle: "Play / Pause",
    playLabel: "PLAY",
    pauseLabel: "PAUSE",
    playTitle: "Wiedergabe starten",
    pauseTitle: "Wiedergabe pausieren",
    unknownArtist: "Unbekannter Interpret",
    remaining: "Restzeit",
    elapsed: "Medienzeit",
    phaseBarAriaLabel: "Fortschritt und Outro-Zone",
    seekTooltip: "Klicken oder ziehen zum Springen im Track",
    liveNotSeekableTooltip: "Live-Stream (nicht seekbar)",
    outroZoneTitle: (e) => `Crossfade / Outro-Zone (${e}s)`,
    tapDragToSeek: "TIPPEN / ZIEHEN ZUM SPRINGEN",
    outroZoneLegend: (e) => `OUTRO-ZONE (${e}s)`
  },
  mixer: {
    checkingTransition: "Prüfe Übergang…",
    transitionStarted: "Übergang gestartet…",
    transitionNow: "TRANSITION NOW",
    waitingForServer: "Warte auf Server…",
    doubleTapGuard: "Doppelklick-Schutz (1,5s)",
    startAt: (e) => `Start ab ${e}`,
    autoIntroSkip: "Auto Intro-Skip",
    bannerStarted: "⚡ ÜBERGANG GESTARTET",
    bannerLiveBuffering: "📡 PUFFERE LIVESTREAM & ÜBERBLENDE…",
    bannerCrossfading: "🌊 CROSSFADE LÄUFT",
    remainingShort: (e) => `NOCH ${e}s`,
    bannerAutoCrossfadeIn: "⏱ AUTO-CROSSFADE IN",
    warnSkipCrossfade: "⚠ Skip-Crossfade: AUS – aktivieren",
    warnQueueCrossfade: "⚠ Queue-Crossfade: AUS – aktivieren",
    warnLiveTransitionsOff: "⚠ Live-Übergänge (Radio): AUS – aktivieren",
    liveTransitionSub: "Live-Übergang (Radio)",
    directSwitchSub: "Direkter Wechsel (kein Flow)",
    directSwitchAt: (e) => `Direkt ab ${e} (Hard Cut)`,
    infoRadioNoFlow: "ℹ Radio läuft außerhalb des Flow-Modus → TRANSITION NOW wechselt direkt (Hard Cut). Für weiches Überblenden Radio neu starten, während „Live (Radio)“ aktiv ist.",
    hardCutStarted: (e) => `⚡ Direkter Wechsel (Hard Cut) zu „${e}“ gestartet (kein Flow aktiv).`,
    infoDeckBBuffered: "✓ Deck B ist bereits im Flow-Puffer (Übergang läuft bereits)",
    transitionPreset: "Transition Preset",
    adaptiveActive: "ADAPTIV AKTIV",
    autoSelected: (e, t) => `Auto gewählt: ${e} (${t})`,
    bpmMissingFallback: (e) => `BPM fehlt – Fallback: ${e}`,
    presetDisabledTooltip: "Deaktiviert solange Adaptive Crossfade aktiv ist (MA wählt automatisch nach BPM)",
    adaptiveCrossfadeTooltip: "Wählt Preset automatisch nach BPM-Differenz: ≤12% Bass-Swap, ≤20% Echo-Out, >20% Quick-Cut",
    bpmSyncTooltip: "Passt Tempo von Deck B beim Bass-Swap leicht an Deck A an (max. ±6%)",
    smartTogglesHint: "Adaptive Crossfade: ≤12% Bass-Swap · ≤20% Echo-Out · >20% Quick-Cut · BPM Sync: ±6%",
    introSkipLabel: "Intro-Skip",
    outroTrimLabel: "Outro-Trim",
    introOptions: {
      off: "Aus",
      silence: "Stille",
      quiet_intro: "Leise",
      aggressive: "Aggressiv",
      drum_beat: "Drum Beat"
    },
    outroOptions: {
      off: "Aus",
      silence: "Stille",
      energy_drop: "Energy Drop"
    },
    masterLabel: "MASTER",
    masterVolumeAriaLabel: "Master-Lautstärke",
    volumeDownLabel: "Lautstärke -1%",
    volumeUpLabel: "Lautstärke +1%",
    muteTitle: "Stummschalten",
    unmuteTitle: "Stummschaltung aufheben",
    mutedBtn: "🔇 MUTED",
    muteBtn: "🔊 MUTE",
    stickyMixBtn: "⚡ MIX",
    stickyCutBtn: "⚡ CUT",
    stickyJumpToMixerTitle: "Zum Mixer & Deck A scrollen",
    stickyCueBadge: (e) => `CUE ${e}`,
    stickyAutoBadge: "AUTO",
    stickyHardCutBadge: "HARD CUT"
  },
  deckCue: {
    empty: "Kein nächster Track in der Warteschlange",
    buffered: "IM PUFFER",
    loading: "⏳ LÄDT…",
    previewing: "🎧 PREVIEWING",
    ready: "READY",
    unknownArtist: "Unbekannter Interpret",
    recommended: (e) => `Empfohlen: ${e}`,
    bpmAnalysisPending: "BPM-Analyse ausstehend",
    cueListenTitle: "Nur lokal im Browser vorhören",
    stopCue: "🎧 STOP CUE",
    cueListen: "🎧 CUE LISTEN",
    previewVolumeAriaLabel: "Preview-Lautstärke",
    liveStreamTooltip: "Kein Cue-Point für Live-Streams",
    liveStreamNoCue: "LIVE STREAM – KEIN CUE-POINT",
    connectingLiveStream: "Verbinde Livestream…",
    singleStreamBlocked: "Vorhören nicht möglich – Quelle erlaubt nur einen Stream",
    scrubTooltip: "Klicken oder ziehen zum Vorhören",
    windowLabel: (e, t) => `Fenster ${e}–${t} · überall vorspulbar`,
    emptyRailHint: "Überall tippen/ziehen · CUE LISTEN hört ab Cursor vor",
    cueSectionTitle: "Start ab Drop (Cue-Point)",
    setCueTooltip: "Aktuelle Preview-Position als Cue speichern",
    jumpCueTooltip: "Im Preview zum gesetzten Cue springen",
    clearCueTooltip: "Cue löschen (Auto Intro-Skip aktiv)",
    nudgeCueTooltip: (e) => `Cue um ${e}s anpassen`,
    errSeekUnsupported: "Diese Quelle unterstützt kein Vorhören ab einer späteren Position.",
    errNotSupported: "Preview-Quelle wird von diesem Browser oder Provider nicht unterstützt.",
    errNotAllowed: "Wiedergabe blockiert – bitte erneut auf CUE LISTEN tippen.",
    errGeneric: (e) => `Preview konnte nicht gestartet werden: ${e}`,
    errAudioLoad: "Audio-Preview konnte nicht geladen werden (Provider oder Netzwerk)."
  },
  queue: {
    tabQueue: "Warteschlange",
    tabSearch: "Suche & Quellen",
    emptyQueue: "Keine kommenden Tracks in der Warteschlange.",
    dragBanner: (e) => `Verschieben → Position #${e} (oben/unten am Rand halten zum schnellen Scrollen)`,
    dragHandleTitle: "Ziehen zum Umsortieren (am Rand schnell scrollen)",
    unknownArtist: "Unbekannt",
    loadDeckBTitle: "Auf Platz #1 verschieben und in Deck B laden",
    loadDeckB: "In Deck B",
    stageNextTitle: "Direkt nach dem zuletzt eingereihten Song (bzw. Deck B) einreihen",
    stageNext: "+ Einreihen",
    setBadge: (e) => `SET #${e}`,
    setResetChip: (e) => `Set: ${e} · ✕`,
    setResetTitle: "Set-Cursor zurücksetzen (nächstes „+ Einreihen“ wieder direkt nach Deck B)",
    playNextTitle: "Direkt nach dem aktuellen Song einreihen",
    playNext: "↑ Als Nächstes",
    removeTitle: "Aus Warteschlange entfernen",
    removeAriaLabel: "Entfernen",
    searchPlaceholder: "Track, Interpret, Genre oder Jahr suchen…",
    playlistSearchPlaceholder: "Playlist suchen (z. B. YouTube Music, Spotify, Bibliothek)…",
    searching: "Suche…",
    search: "Suchen",
    loadingResults: "Ergebnisse werden geladen…",
    emptySearchHint: "Suche starten, Genre/Jahr wählen oder oben eine Quelle bzw. Playlist öffnen.",
    emptyRadioHint: "Radiosender per Name oder Genre suchen – oder oben „Meine Radios“, „Beliebt“ bzw. „Genres“ wählen.",
    emptyPlaylistSearchHint: "Keine passenden Playlists gefunden – anderen Suchbegriff oder Quelle wählen.",
    emptyBrowseHint: "Quelle oder Ordner oben auswählen zum Durchsuchen.",
    modeAll: "Alle",
    modeTracks: "🎵 Tracks",
    modeRadio: "📻 Radio",
    modePlaylists: "📋 Playlists",
    modeBrowse: "📂 Quellen",
    sourceAll: "Alle Quellen",
    sourceLibrary: "Bibliothek",
    radioLibrary: "⭐ Meine Radios",
    radioPopular: "🔥 Beliebt",
    radioGenres: "🏷️ Genres",
    playlistsLibrary: "⭐ Meine Playlists",
    playlistsSearchResults: "🔍 Suchergebnisse",
    genreFilterPlaceholder: "Genre filtern (z. B. House, Techno, 80s)…",
    noGenresAvailable: "Keine RadioBrowser-Genres verfügbar (RadioBrowser-Provider in MA prüfen).",
    filterGenreAll: "Alle Genres",
    filterGenreAria: "Genre filtern",
    yearFromPlaceholder: "Jahr / von",
    yearToPlaceholder: "bis",
    yearFromAria: "Jahr oder Startjahr",
    yearToAria: "Endjahr (optional)",
    filterReset: "✕ Filter",
    filterResetTitle: "Genre- und Jahresfilter zurücksetzen",
    decadeLabel: (e) => e < 2e3 ? `${e % 100}er` : `${e}er`,
    browseProviderBtn: (e) => `📂 ${e} durchsuchen`,
    backBtn: "← Zurück",
    openContainer: "Öffnen →",
    albumBadge: "ALBUM",
    playlistBadge: "PLAYLIST",
    searchLoadDeckBTitle: "Auf Platz #1 einfügen und in Deck B laden",
    searchLoadDeckB: "In Deck B",
    searchStageNextTitle: "Direkt nach dem zuletzt eingereihten Song (bzw. Deck B) einfügen",
    searchStageNext: "+ Einreihen",
    searchAddQueueTitle: "Hinten an die Warteschlange anhängen",
    searchAddQueue: "+ Queue",
    pinTitle: "Position fixieren (Voting sortiert diesen Track nicht um)",
    unpinTitle: "Fixierung aufheben",
    clearQueue: "🗑 Leeren",
    clearQueueTitle: "Warteschlange und Deck B leeren (Deck A läuft weiter)",
    clearConfirmPlaying: "Warteschlange und Deck B leeren? Das aktuelle Lied auf Deck A läuft weiter.",
    clearConfirmIdle: "Komplette Warteschlange wirklich leeren?",
    clearConfirmYes: "Ja, leeren",
    clearConfirmCancel: "Abbrechen",
    queueCleared: "Warteschlange geleert.",
    queueClearedKeepingDeckA: "Warteschlange & Deck B geleert – Deck A läuft weiter.",
    containerAddQueue: "+ Warteschlange",
    containerAddQueueTitle: "Alle Titel hinten an die Warteschlange anhängen",
    containerPlayNext: "↑ Als Nächstes",
    containerPlayNextTitle: "Alle Titel direkt nach dem aktuellen Song einreihen",
    addAllInView: "+ Alle in Queue",
    playAllNextInView: "↑ Alle als Nächstes",
    emptyPlaylistsHint: "Keine Playlists in der Bibliothek gefunden.",
    folderBadge: "ORDNER",
    addedToQueueFeedback: (e) => `„${e}“ zur Warteschlange hinzugefügt.`,
    addedNextFeedback: (e) => `„${e}“ als Nächstes eingereiht.`,
    loadedDeckBFeedback: (e) => `„${e}“ in Deck B (Platz #1) geladen.`,
    stagedFeedback: (e, t) => t ? `„${e}“ als Set #${t} eingereiht.` : `„${e}“ ins Set eingereiht.`,
    actionFailed: (e) => `Aktion fehlgeschlagen: ${e}`,
    shuffleOn: "🔀 Shuffle: AN",
    shuffleOff: "🔀 Shuffle: AUS",
    shuffleTitle: "Zufallswiedergabe umschalten",
    dynamicLockedTitle: "Im dynamischen Mix-Modus fest vorgegeben",
    repeatLabel: "Wiederholen",
    repeatOff: "Keine",
    repeatOne: "🔂 1 Track",
    repeatAll: "🔁 Alle",
    repeatOffTitle: "Wiederholen aus",
    repeatOneTitle: "Aktuellen Track wiederholen",
    repeatAllTitle: "Komplette Warteschlange wiederholen",
    showMoreQueue: (e, t) => `+ ${e} weitere anzeigen (noch ${t})`,
    showAllQueue: (e) => `Alle ${e} anzeigen`
  },
  guestHost: {
    topBtnLabel: "Gäste",
    statusOff: "AUS",
    statusActive: (e) => `AKTIV · ${e} ${e === 1 ? "Gast" : "Gäste"}`,
    modalTitle: "Gästemodus & App",
    close: "Schließen",
    tabSession: "Session & QR",
    tabPermissions: "Rechte & Limits",
    tabInbox: "Inbox",
    tabPwa: "PWA App",
    masterLabel: "Gästemodus (QR-Code)",
    masterOn: "AKTIV",
    masterOff: "AUS",
    partyNameLabel: "Party-Titel",
    autoExpireLabel: "Automatisches Ablaufdatum",
    expireOff: "Kein Ablauf",
    expireHours: (e) => `Nach ${e} Std.`,
    expiresAt: (e) => `Läuft ab: ${e}`,
    publicHaUrlLabel: "Öffentliche Home-Assistant-URL (HTTPS)",
    publicHaUrlHint: "Optional, falls Home Assistant nicht automatisch erkannt wird. Wird als Ziel-API an den QR-Code angehängt.",
    publicHaUrlPlaceholder: "https://ha.beispiel.de",
    qrHint: "Mit der Smartphone-Kamera scannen – kein Home-Assistant-Login erforderlich.",
    copyLink: "Link kopieren",
    copied: "Kopiert!",
    fullscreenQr: "Vollbild-QR",
    exitFullscreen: "Schließen",
    localFallbackLabel: "Lokaler WLAN-Link:",
    rotateToken: "Token rotieren / Alle trennen",
    rotateConfirm: "Neues Token erzeugen, alle Gäste trennen sowie Votes und Inbox leeren?",
    permQueueAdd: "Warteschlange erweitern",
    permQueueAddDesc: "Gäste dürfen Songs suchen, anhängen oder bestehende hochvoten.",
    permRequireApproval: "Inbox-Modus (Freigabe nötig)",
    permRequireApprovalDesc: "Wünsche landen zuerst in der Host-Inbox statt direkt in der Queue.",
    permPlayNext: "Als Nächstes einreihen (Play Next)",
    permPlayNextDesc: "Gäste dürfen Tracks direkt hinter Deck A einreihen.",
    permLoadDeckB: "In Deck B laden",
    permLoadDeckBDesc: "Gäste dürfen Tracks direkt als nächstes Übergangsziel vorbereiten.",
    permSkip: "Skip / Transition Now",
    permSkipDesc: "Gäste dürfen sanft per Crossfade (Flow-Skip) zum nächsten Track springen.",
    cooldownReqLabel: "Wunsch-Cooldown pro Gast",
    cooldownSkipMinLabel: "Mindestlaufzeit vor Skip",
    cooldownSkipGlobalLabel: "Globaler Skip-Cooldown",
    cooldownSkipGuestLabel: "Persönlicher Skip-Cooldown",
    secondsSuffix: "s",
    inboxEmpty: "Keine offenen Songwünsche in der Inbox.",
    inboxApproveAdd: "+ Queue",
    inboxApproveNext: "Als Nächstes",
    inboxApproveDeckB: "In Deck B",
    inboxReject: "Ablehnen",
    deckBLock: "Deck B Sperre",
    deckBLocked: "Deck B Gesperrt",
    deckBLockTitle: "Verhindert, dass Gäste Deck B während des Vorhörens überschreiben",
    guestLoadedDeckBToast: (e) => `Gast hat „${e}“ in Deck B geladen`,
    pwaTitle: "Eigenständige PWA (ma-dj.vs-net.uk)",
    pwaDesc: "Öffne das DJ Desk auf ma-dj.vs-net.uk, um es als eigene App neben der Home-Assistant-App auf iPhone, iPad, Android und Desktop zu installieren – ohne manuelles CORS-Setup oder Token.",
    pwaOpenHosted: "In PWA öffnen (ma-dj.vs-net.uk)",
    pwaInstallBtn: "App installieren",
    pwaConnectedTitle: "Mit Home Assistant verbunden",
    pwaRunningStandalone: "Als App installiert (Standalone-Modus).",
    pwaInstallCardDesc: "Installiere DJ Desk direkt als eigenständige App auf diesem Gerät.",
    pwaBrowserInstallHint: "Falls kein automatisches Installationsfenster erscheint, öffne das Browser-Menü (⋮ / ☰) und wähle „App installieren“ bzw. „Zum Startbildschirm hinzufügen“.",
    pwaIosHint: "Auf iPhone / iPad in Safari auf „Teilen“ tippen und „Zum Home-Bildschirm“ wählen.",
    pwaLocalLink: "Alternativ lokal auf Home Assistant (/ma-dj-app/)",
    pwaLogout: "Abmelden",
    pwaTopBtn: "PWA"
  },
  guestApp: {
    loading: "Party-Session wird verbunden…",
    connecting: "Verbinde…",
    endedTitle: "Party-Session beendet",
    endedDesc: "Die Party-Session ist beendet oder der QR-Code ist abgelaufen.",
    retry: "Erneut versuchen",
    nowPlaying: "Läuft gerade",
    upNext: "Als Nächstes bereit",
    deckBLockedHint: "Host hört Deck B gerade vor",
    emptyQueue: "Keine kommenden Tracks in der Warteschlange.",
    emptyDeckA: "Aktuell läuft kein Track.",
    skipBtn: "SKIP / NÄCHSTER SONG",
    skipping: "Übergang läuft…",
    skipCooldown: (e) => `Skip verfügbar in ${e}`,
    tabSearch: "Wünschen",
    tabQueue: "Queue & Votes",
    searchPlaceholder: "Song oder Interpret suchen…",
    searchBtn: "Suchen",
    searching: "Suche…",
    searchHint: "Suche nach einem Song und reihe ihn in die Party-Queue ein.",
    noResults: "Keine passenden Tracks gefunden.",
    addQueue: "+ Warteschlange",
    suggest: "Vorschlagen",
    playNext: "Als Nächstes",
    loadDeckB: "In Deck B",
    reqCooldown: (e) => `Nächster Wunsch in ${e}`,
    addedMsg: "Zur Warteschlange hinzugefügt!",
    pendingMsg: "Vorschlag an den Host gesendet!",
    playNextMsg: "Als nächster Track eingereiht!",
    loadedDeckBMsg: "In Deck B vorbereitet!",
    upvotedExistingMsg: "Schon in der Queue – automatisch hochgevotet!",
    alreadyInInboxMsg: "Liegt bereits in der Host-Inbox.",
    deckBLockedMsg: "Deck B ist gerade vom Host gesperrt.",
    pinnedBadge: "FIXIERT",
    deckBBadge: "DECK B",
    vote: "Vote",
    voted: "Gevotet",
    offlineBanner: "Verbindung wird wiederhergestellt…"
  }
}, Fe = {
  topBar: {
    menuAriaLabel: "Menu",
    selectPlayerAriaLabel: "Select target player",
    noPlayers: "No flow players available",
    djMode: "DJ Mode",
    on: "ON",
    off: "OFF",
    limiterTitle: "Flow Master Limiter",
    liveTransitions: "Live (Radio)",
    liveTransitionsTitle: "Live transitions for internet radio & realtime streams",
    crossfadeAriaLabel: "Crossfade duration in seconds"
  },
  banner: {
    disconnectedTitle: "Connection lost:",
    reconnecting: (e) => `Music Assistant server unreachable (attempt ${e}). Reconnecting…`
  },
  errors: {
    wsFailed: (e) => `HA WebSocket error: ${e}`,
    previewSignFailed: "Could not sign preview URL.",
    seekFailed: (e) => `Track seek failed: ${e}`,
    configSaveFailed: (e) => `Could not save configuration: ${e}`,
    enableCrossfadeFailed: (e) => `Could not enable queue crossfade: ${e}`,
    transitionCommandFailed: "Transition could not be started (command failed – no hard-skip fallback)."
  },
  flowStatus: {
    hard_cut: "Direct switch (Hard Cut) to Deck B started – Flow transition was not active.",
    already_buffered: "Transition for this track is already in the flow buffer – keeping the existing transition.",
    source_changed: "Deck A changed – playback state has been refreshed.",
    busy: "Another transition is already in progress – state refreshed, please wait briefly.",
    not_ready: "Flow transition is currently not ready (check playback, DJ mode, or skip crossfade) – state refreshed.",
    unavailable: "Target track is unavailable – please pick another track for Deck B.",
    invalid_cue: "Invalid cue point for this track – please adjust or clear the cue.",
    not_mixable: "This track cannot be mixed – please check your selection.",
    fallback: "Transition was rejected by the server (no hard-skip fallback)."
  },
  bpm: {
    missing: "BPM missing"
  },
  deckLive: {
    empty: "No active track on Deck A",
    playPauseTitle: "Play / Pause",
    playLabel: "PLAY",
    pauseLabel: "PAUSE",
    playTitle: "Start playback",
    pauseTitle: "Pause playback",
    unknownArtist: "Unknown Artist",
    remaining: "Remaining",
    elapsed: "Elapsed",
    phaseBarAriaLabel: "Progress and outro zone",
    seekTooltip: "Click or drag to seek within the track",
    liveNotSeekableTooltip: "Live stream (not seekable)",
    outroZoneTitle: (e) => `Crossfade / Outro zone (${e}s)`,
    tapDragToSeek: "TAP / DRAG TO SEEK",
    outroZoneLegend: (e) => `OUTRO ZONE (${e}s)`
  },
  mixer: {
    checkingTransition: "Checking transition…",
    transitionStarted: "Transition started…",
    transitionNow: "TRANSITION NOW",
    waitingForServer: "Waiting for server…",
    doubleTapGuard: "Double-tap guard (1.5s)",
    startAt: (e) => `Start at ${e}`,
    autoIntroSkip: "Auto Intro-Skip",
    bannerStarted: "⚡ TRANSITION STARTED",
    bannerLiveBuffering: "📡 BUFFERING LIVE STREAM & BLENDING…",
    bannerCrossfading: "🌊 CROSSFADING",
    remainingShort: (e) => `${e}s LEFT`,
    bannerAutoCrossfadeIn: "⏱ AUTO-CROSSFADE IN",
    warnSkipCrossfade: "⚠ Skip Crossfade: OFF – Enable",
    warnQueueCrossfade: "⚠ Queue Crossfade: OFF – Enable",
    warnLiveTransitionsOff: "⚠ Live Transitions (Radio): OFF – Enable",
    liveTransitionSub: "Live Transition (Radio)",
    directSwitchSub: "Direct switch (no Flow)",
    directSwitchAt: (e) => `Direct at ${e} (Hard Cut)`,
    infoRadioNoFlow: "ℹ Radio is playing outside Flow mode → TRANSITION NOW switches directly (Hard Cut). Restart the radio with “Live (Radio)” enabled for smooth blending.",
    hardCutStarted: (e) => `⚡ Direct switch (Hard Cut) to “${e}” started (Flow not active).`,
    infoDeckBBuffered: "✓ Deck B is already in flow buffer (transition in progress)",
    transitionPreset: "Transition Preset",
    adaptiveActive: "ADAPTIVE ON",
    autoSelected: (e, t) => `Auto selected: ${e} (${t})`,
    bpmMissingFallback: (e) => `BPM missing – fallback: ${e}`,
    presetDisabledTooltip: "Disabled while Adaptive Crossfade is active (MA selects automatically by BPM)",
    adaptiveCrossfadeTooltip: "Automatically selects preset by BPM delta: ≤12% Bass-Swap, ≤20% Echo-Out, >20% Quick-Cut",
    bpmSyncTooltip: "Gently adjusts Deck B tempo during Bass-Swap to match Deck A (max ±6%)",
    smartTogglesHint: "Adaptive Crossfade: ≤12% Bass-Swap · ≤20% Echo-Out · >20% Quick-Cut · BPM Sync: ±6%",
    introSkipLabel: "Intro Skip",
    outroTrimLabel: "Outro Trim",
    introOptions: {
      off: "Off",
      silence: "Silence",
      quiet_intro: "Quiet",
      aggressive: "Aggressive",
      drum_beat: "Drum Beat"
    },
    outroOptions: {
      off: "Off",
      silence: "Silence",
      energy_drop: "Energy Drop"
    },
    masterLabel: "MASTER",
    masterVolumeAriaLabel: "Master volume",
    volumeDownLabel: "Volume -1%",
    volumeUpLabel: "Volume +1%",
    muteTitle: "Mute",
    unmuteTitle: "Unmute",
    mutedBtn: "🔇 MUTED",
    muteBtn: "🔊 MUTE",
    stickyMixBtn: "⚡ MIX",
    stickyCutBtn: "⚡ CUT",
    stickyJumpToMixerTitle: "Scroll to Mixer & Deck A",
    stickyCueBadge: (e) => `CUE ${e}`,
    stickyAutoBadge: "AUTO",
    stickyHardCutBadge: "HARD CUT"
  },
  deckCue: {
    empty: "No upcoming track in queue",
    buffered: "BUFFERED",
    loading: "⏳ LOADING…",
    previewing: "🎧 PREVIEWING",
    ready: "READY",
    unknownArtist: "Unknown Artist",
    recommended: (e) => `Recommended: ${e}`,
    bpmAnalysisPending: "BPM analysis pending",
    cueListenTitle: "Preview locally in browser only",
    stopCue: "🎧 STOP CUE",
    cueListen: "🎧 CUE LISTEN",
    previewVolumeAriaLabel: "Preview volume",
    liveStreamTooltip: "No cue point for live streams",
    liveStreamNoCue: "LIVE STREAM – NO CUE POINT",
    connectingLiveStream: "Connecting live stream…",
    singleStreamBlocked: "Preview unavailable – source allows only one stream",
    scrubTooltip: "Click or drag to preview",
    windowLabel: (e, t) => `Window ${e}–${t} · seekable anywhere`,
    emptyRailHint: "Tap/drag anywhere · CUE LISTEN previews from cursor",
    cueSectionTitle: "Start at Drop (Cue Point)",
    setCueTooltip: "Save current preview position as cue point",
    jumpCueTooltip: "Jump preview to saved cue point",
    clearCueTooltip: "Clear cue point (Auto Intro-Skip active)",
    nudgeCueTooltip: (e) => `Nudge cue by ${e}s`,
    errSeekUnsupported: "This source does not support previewing from a later position.",
    errNotSupported: "Preview source is not supported by this browser or provider.",
    errNotAllowed: "Playback blocked – please tap CUE LISTEN again.",
    errGeneric: (e) => `Preview could not be started: ${e}`,
    errAudioLoad: "Audio preview could not be loaded (provider or network)."
  },
  queue: {
    tabQueue: "Up Next",
    tabSearch: "Search & Sources",
    emptyQueue: "No upcoming tracks in queue.",
    dragBanner: (e) => `Move → Position #${e} (hold near top/bottom edge to fast-scroll)`,
    dragHandleTitle: "Drag to reorder (hold near edge to fast-scroll)",
    unknownArtist: "Unknown",
    loadDeckBTitle: "Move to #1 and load into Deck B",
    loadDeckB: "To Deck B",
    stageNextTitle: "Line up right after the last staged track (or Deck B)",
    stageNext: "+ Add to Set",
    setBadge: (e) => `SET #${e}`,
    setResetChip: (e) => `Set: ${e} · ✕`,
    setResetTitle: 'Reset set cursor (next "+ Add to Set" goes right after Deck B)',
    playNextTitle: "Move directly after the current track",
    playNext: "↑ Play Next",
    removeTitle: "Remove from queue",
    removeAriaLabel: "Remove",
    searchPlaceholder: "Search track, artist, genre, or year…",
    playlistSearchPlaceholder: "Search playlists (e.g. YouTube Music, Spotify, library)…",
    searching: "Searching…",
    search: "Search",
    loadingResults: "Loading results…",
    emptySearchHint: "Start a search, pick a genre/year, or open a source or playlist above.",
    emptyRadioHint: "Search stations by name or genre – or pick My Radios, Popular, or Genres above.",
    emptyPlaylistSearchHint: "No matching playlists found – try another search term or source.",
    emptyBrowseHint: "Select a source or folder above to browse.",
    modeAll: "All",
    modeTracks: "🎵 Tracks",
    modeRadio: "📻 Radio",
    modePlaylists: "📋 Playlists",
    modeBrowse: "📂 Sources",
    sourceAll: "All sources",
    sourceLibrary: "Library",
    radioLibrary: "⭐ My Radios",
    radioPopular: "🔥 Popular",
    radioGenres: "🏷️ Genres",
    playlistsLibrary: "⭐ My Playlists",
    playlistsSearchResults: "🔍 Search Results",
    genreFilterPlaceholder: "Filter genre (e.g. House, Techno, 80s)…",
    noGenresAvailable: "No RadioBrowser genres available (check RadioBrowser provider in MA).",
    filterGenreAll: "All genres",
    filterGenreAria: "Filter by genre",
    yearFromPlaceholder: "Year / from",
    yearToPlaceholder: "to",
    yearFromAria: "Year or start year",
    yearToAria: "End year (optional)",
    filterReset: "✕ Clear",
    filterResetTitle: "Reset genre and year filters",
    decadeLabel: (e) => e < 2e3 ? `${e % 100}s` : `${e}s`,
    browseProviderBtn: (e) => `📂 Browse ${e}`,
    backBtn: "← Back",
    openContainer: "Open →",
    albumBadge: "ALBUM",
    playlistBadge: "PLAYLIST",
    searchLoadDeckBTitle: "Insert at #1 and load into Deck B",
    searchLoadDeckB: "To Deck B",
    searchStageNextTitle: "Insert right after the last staged track (or Deck B)",
    searchStageNext: "+ Add to Set",
    searchAddQueueTitle: "Append to end of queue",
    searchAddQueue: "+ Queue",
    pinTitle: "Pin position (guest votes will not reorder this track)",
    unpinTitle: "Unpin position",
    clearQueue: "🗑 Clear",
    clearQueueTitle: "Clear queue and Deck B (Deck A keeps playing)",
    clearConfirmPlaying: "Clear the queue and Deck B? The current track on Deck A will keep playing.",
    clearConfirmIdle: "Clear the entire queue?",
    clearConfirmYes: "Yes, clear",
    clearConfirmCancel: "Cancel",
    queueCleared: "Queue cleared.",
    queueClearedKeepingDeckA: "Queue & Deck B cleared – Deck A keeps playing.",
    containerAddQueue: "+ Add to Queue",
    containerAddQueueTitle: "Append all tracks to end of queue",
    containerPlayNext: "↑ Play Next",
    containerPlayNextTitle: "Insert all tracks directly after the current track",
    addAllInView: "+ Add All",
    playAllNextInView: "↑ All Next",
    emptyPlaylistsHint: "No playlists found in library.",
    folderBadge: "FOLDER",
    addedToQueueFeedback: (e) => `Added “${e}” to queue.`,
    addedNextFeedback: (e) => `Queued “${e}” to play next.`,
    loadedDeckBFeedback: (e) => `Loaded “${e}” into Deck B (#1).`,
    stagedFeedback: (e, t) => t ? `Lined up “${e}” as Set #${t}.` : `Added “${e}” to set.`,
    actionFailed: (e) => `Action failed: ${e}`,
    shuffleOn: "🔀 Shuffle: ON",
    shuffleOff: "🔀 Shuffle: OFF",
    shuffleTitle: "Toggle shuffle",
    dynamicLockedTitle: "Locked while queue is in dynamic mix mode",
    repeatLabel: "Repeat",
    repeatOff: "Off",
    repeatOne: "🔂 1 Track",
    repeatAll: "🔁 All",
    repeatOffTitle: "Repeat off",
    repeatOneTitle: "Repeat current track",
    repeatAllTitle: "Repeat entire queue",
    showMoreQueue: (e, t) => `Show ${e} more (${t} left)`,
    showAllQueue: (e) => `Show all ${e}`
  },
  guestHost: {
    topBtnLabel: "Guests",
    statusOff: "OFF",
    statusActive: (e) => `ACTIVE · ${e} ${e === 1 ? "guest" : "guests"}`,
    modalTitle: "Guest Mode & App",
    close: "Close",
    tabSession: "Session & QR",
    tabPermissions: "Permissions",
    tabInbox: "Inbox",
    tabPwa: "PWA App",
    masterLabel: "Guest Mode (QR Code)",
    masterOn: "ACTIVE",
    masterOff: "OFF",
    partyNameLabel: "Party title",
    autoExpireLabel: "Auto-expire",
    expireOff: "No expiration",
    expireHours: (e) => `After ${e}h`,
    expiresAt: (e) => `Expires: ${e}`,
    publicHaUrlLabel: "Public Home Assistant URL (HTTPS)",
    publicHaUrlHint: "Optional if Home Assistant external URL is not auto-detected. Appended to the QR code so guests can reach the API.",
    publicHaUrlPlaceholder: "https://ha.example.com",
    qrHint: "Scan with any smartphone camera – no Home Assistant login required.",
    copyLink: "Copy link",
    copied: "Copied!",
    fullscreenQr: "Fullscreen QR",
    exitFullscreen: "Close",
    localFallbackLabel: "Local Wi-Fi link:",
    rotateToken: "Rotate token / Disconnect all",
    rotateConfirm: "Generate a new party token, disconnect all guests, and clear votes & inbox?",
    permQueueAdd: "Add to queue",
    permQueueAddDesc: "Guests can search tracks and append them (or upvote existing ones).",
    permRequireApproval: "Inbox approval mode",
    permRequireApprovalDesc: "Requests land in your host inbox for approval instead of joining directly.",
    permPlayNext: "Play Next",
    permPlayNextDesc: "Guests can insert a song directly after Deck A.",
    permLoadDeckB: "Load into Deck B",
    permLoadDeckBDesc: "Guests can prepare a song directly as the next Deck B transition target.",
    permSkip: "Skip / Transition Now",
    permSkipDesc: "Guests can trigger a smooth crossfade flow skip onto Deck B.",
    cooldownReqLabel: "Request cooldown per guest",
    cooldownSkipMinLabel: "Min track time before skip",
    cooldownSkipGlobalLabel: "Global skip cooldown",
    cooldownSkipGuestLabel: "Per-guest skip cooldown",
    secondsSuffix: "s",
    inboxEmpty: "No pending song requests in the inbox.",
    inboxApproveAdd: "+ Queue",
    inboxApproveNext: "Play Next",
    inboxApproveDeckB: "Deck B",
    inboxReject: "Reject",
    deckBLock: "Deck B Lock",
    deckBLocked: "Deck B Locked",
    deckBLockTitle: "Prevent guests from overwriting Deck B while cueing",
    guestLoadedDeckBToast: (e) => `Guest loaded “${e}” into Deck B`,
    pwaTitle: "Standalone PWA (ma-dj.vs-net.uk)",
    pwaDesc: "Open DJ Desk on ma-dj.vs-net.uk to install it alongside the Home Assistant app on iPhone, iPad, Android, and desktop – zero manual CORS or tokens.",
    pwaOpenHosted: "Open in PWA (ma-dj.vs-net.uk)",
    pwaInstallBtn: "Install app",
    pwaConnectedTitle: "Connected to Home Assistant",
    pwaRunningStandalone: "Installed as app (standalone mode).",
    pwaInstallCardDesc: "Install DJ Desk directly as a standalone app on this device.",
    pwaBrowserInstallHint: "If no automatic install prompt appears, open your browser menu (⋮ / ☰) and choose “Install app” or “Add to Home screen”.",
    pwaIosHint: "On iPhone / iPad, tap Share in Safari and choose “Add to Home Screen”.",
    pwaLocalLink: "Or open locally on Home Assistant (/ma-dj-app/)",
    pwaLogout: "Sign out",
    pwaTopBtn: "PWA"
  },
  guestApp: {
    loading: "Connecting to party session…",
    connecting: "Connecting…",
    endedTitle: "Party session ended",
    endedDesc: "The party session has ended or this QR code has expired.",
    retry: "Try again",
    nowPlaying: "Now Playing",
    upNext: "Ready Up Next",
    deckBLockedHint: "Host is cueing Deck B",
    emptyQueue: "No upcoming tracks in queue.",
    emptyDeckA: "Nothing playing right now.",
    skipBtn: "SKIP / NEXT TRACK",
    skipping: "Transitioning…",
    skipCooldown: (e) => `Skip available in ${e}`,
    tabSearch: "Request",
    tabQueue: "Queue & Votes",
    searchPlaceholder: "Search tracks or artists…",
    searchBtn: "Search",
    searching: "Searching…",
    searchHint: "Search for a track and add it to the party queue.",
    noResults: "No matching tracks found.",
    addQueue: "+ Add to Queue",
    suggest: "Suggest",
    playNext: "Play Next",
    loadDeckB: "Load Deck B",
    reqCooldown: (e) => `Next request in ${e}`,
    addedMsg: "Added to queue!",
    pendingMsg: "Request sent to the host!",
    playNextMsg: "Queued to play next!",
    loadedDeckBMsg: "Prepared on Deck B!",
    upvotedExistingMsg: "Already in queue – automatically upvoted!",
    alreadyInInboxMsg: "Already waiting in host inbox.",
    deckBLockedMsg: "Deck B is currently locked by the host.",
    pinnedBadge: "PINNED",
    deckBBadge: "DECK B",
    vote: "Vote",
    voted: "Voted",
    offlineBanner: "Reconnecting…"
  }
};
function qe(e, t) {
  return (typeof t == "string" ? t.trim() : "").toLowerCase().startsWith("de") ? "de" : "en";
}
function x(e) {
  return e === "de" ? ze : Fe;
}
function se(e) {
  if (e == null || !Number.isFinite(e))
    return "--:--";
  const t = Math.max(0, Math.floor(e)), r = Math.floor(t / 60), i = t % 60;
  return `${String(r).padStart(2, "0")}:${String(i).padStart(2, "0")}`;
}
function ae(e) {
  const t = Math.max(0, Math.ceil(e));
  if (t < 60) return `${t}s`;
  const r = Math.floor(t / 60), i = t % 60;
  return i > 0 ? `${r}m ${i}s` : `${r}m`;
}
const Qe = pe`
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
    max-width: 100%;
    overflow-x: clip;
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
    width: 100%;
    min-width: 0;
    max-width: 1680px;
    margin: 0 auto;
    overflow-x: clip;
  }

  /* Top Bar */
  .top-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    max-width: 100%;
    min-width: 0;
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
    min-width: 0;
    max-width: 100%;
  }

  .player-selector select {
    width: 100%;
    min-width: 0;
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
    width: 100%;
    min-width: 0;
  }

  .decks-grid > * {
    min-width: 0;
    max-width: 100%;
  }

  @media (max-width: 1040px) {
    .decks-grid {
      grid-template-columns: minmax(0, 1fr);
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
    width: 100%;
    max-width: 100%;
    min-width: 0;
    overflow: hidden;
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

  /* Sticky Mini-Transition-Bar */
  .sticky-transition-anchor {
    position: sticky;
    top: 8px;
    z-index: 40;
    height: 0;
    overflow: visible;
    pointer-events: none;
    margin-bottom: -12px;
  }

  :host([standalone-pwa]) .sticky-transition-anchor {
    top: max(8px, env(safe-area-inset-top));
  }

  .sticky-transition-bar {
    position: relative;
    pointer-events: auto;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 7px 10px;
    border-radius: 10px;
    background: rgba(17, 21, 29, 0.94);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border: 1px solid rgba(255, 149, 0, 0.5);
    box-shadow: 0 10px 26px rgba(0, 0, 0, 0.65);
  }

  .sticky-transition-bar.active-transition {
    border-color: var(--dj-green);
  }

  .sticky-info-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1 1 auto;
    min-width: 0;
    background: transparent;
    border: none;
    padding: 0;
    text-align: left;
    cursor: pointer;
  }

  .sticky-deck-a {
    font-family: var(--dj-mono);
    font-size: 12px;
    font-weight: 800;
    padding: 4px 7px;
    border-radius: 6px;
    background: var(--dj-deck-a-dim);
    border: 1px solid rgba(0, 210, 255, 0.4);
    color: var(--dj-deck-a);
    white-space: nowrap;
    flex-shrink: 0;
    font-variant-numeric: tabular-nums;
  }

  .sticky-deck-a.warn {
    animation: blink-red 0.9s infinite;
    border-color: var(--dj-red);
    background: var(--dj-red-dim);
  }

  .sticky-deck-a.live {
    border-color: var(--dj-red);
    background: var(--dj-red-dim);
    color: #ff6961;
  }

  .sticky-deck-b {
    display: flex;
    flex-direction: column;
    min-width: 0;
    flex: 1 1 auto;
  }

  .sticky-deck-b-title {
    font-size: 12px;
    font-weight: 800;
    color: var(--dj-text);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .sticky-deck-b-sub {
    font-family: var(--dj-mono);
    font-size: 10px;
    font-weight: 700;
    color: var(--dj-deck-b);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .sticky-mix-btn {
    flex-shrink: 0;
    min-width: 84px;
    padding: 9px 12px;
    border-radius: 8px;
    border: 1px solid rgba(255, 255, 255, 0.14);
    background: linear-gradient(180deg, #ffab2e 0%, #e67e00 100%);
    color: #120900;
    font-size: 12px;
    font-weight: 900;
    letter-spacing: 0.04em;
    cursor: pointer;
    white-space: nowrap;
    touch-action: manipulation;
  }

  .sticky-mix-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .sticky-mix-btn.buffering {
    animation: pulse-buffer 1.1s ease-in-out infinite;
  }

  .sticky-feedback {
    pointer-events: auto;
    margin-top: 6px;
    padding: 6px 10px;
    border-radius: 8px;
    font-size: 11px;
    font-weight: 700;
    background: rgba(17, 21, 29, 0.96);
    border: 1px solid var(--dj-border-strong);
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.45);
  }

  .sticky-feedback.error {
    border-color: var(--dj-red);
    color: #ff9c97;
  }

  .sticky-feedback.warning {
    border-color: var(--dj-yellow);
    color: var(--dj-yellow);
  }

  .sticky-feedback.info {
    border-color: var(--dj-deck-a);
    color: var(--dj-deck-a);
  }
`;
var Ge = Object.defineProperty, We = Object.getOwnPropertyDescriptor, f = (e, t, r, i) => {
  for (var s = i > 1 ? void 0 : i ? We(t, r) : t, a = e.length - 1, n; a >= 0; a--)
    (n = e[a]) && (s = (i ? n(t, r, s) : n(s)) || s);
  return i && s && Ge(t, r, s), s;
};
const ne = "ma_dj_guest_token_v1", oe = "ma_dj_guest_party_v1", de = "ma_dj_guest_ha_v1", le = "ma_dj_guest_lang_v1";
let h = class extends P {
  constructor() {
    super(...arguments), this._lang = "en", this._status = "loading", this._errorMessage = null, this._state = null, this._sseConnected = !1, this._activeTab = "search", this._query = "", this._searching = !1, this._searchResults = [], this._skipping = !1, this._toast = null, this._nowMs = Date.now(), this._reqCooldown = 0, this._skipCooldown = 0, this._apiBase = "", this._partyToken = "", this._guestToken = "", this._eventSource = null, this._pollTimer = null, this._tickTimer = null, this._toastTimer = null, this._lastSseActivityAtMs = 0, this._lastFetchAtMs = 0, this._onWakeResume = () => {
      if (document.hidden || this._status !== "ready") return;
      this._fetchState();
      const e = Date.now() - this._lastSseActivityAtMs > 18e3, t = !this._eventSource || this._eventSource.readyState === EventSource.CLOSED;
      (e || t) && this._openEventSource();
    };
  }
  connectedCallback() {
    super.connectedCallback();
    const e = sessionStorage.getItem(le);
    this._lang = e === "de" || e === "en" ? e : qe(void 0, typeof navigator < "u" ? navigator.language : "en"), this._tickTimer = window.setInterval(() => {
      this._nowMs = Date.now(), this._reqCooldown > 0 && (this._reqCooldown = Math.max(0, this._reqCooldown - 1)), this._skipCooldown > 0 && (this._skipCooldown = Math.max(0, this._skipCooldown - 1));
    }, 1e3), window.addEventListener("online", this._onWakeResume), window.addEventListener("focus", this._onWakeResume), document.addEventListener("visibilitychange", this._onWakeResume), this._bootstrap();
  }
  disconnectedCallback() {
    window.removeEventListener("online", this._onWakeResume), window.removeEventListener("focus", this._onWakeResume), document.removeEventListener("visibilitychange", this._onWakeResume), this._closeStreams(), this._tickTimer !== null && (window.clearInterval(this._tickTimer), this._tickTimer = null), this._toastTimer !== null && (window.clearTimeout(this._toastTimer), this._toastTimer = null), super.disconnectedCallback();
  }
  _closeStreams() {
    this._eventSource && (this._eventSource.close(), this._eventSource = null), this._pollTimer !== null && (window.clearInterval(this._pollTimer), this._pollTimer = null);
  }
  _showToast(e, t = "ok") {
    this._toastTimer !== null && window.clearTimeout(this._toastTimer), this._toast = { msg: e, kind: t }, this._toastTimer = window.setTimeout(() => {
      this._toast = null, this._toastTimer = null;
    }, 4500);
  }
  _toggleLang() {
    this._lang = this._lang === "de" ? "en" : "de", sessionStorage.setItem(le, this._lang);
  }
  _applyState(e) {
    this._state = e, this._reqCooldown = e.cooldowns?.request_retry_after ?? 0, this._skipCooldown = e.cooldowns?.skip_retry_after ?? 0, e.active || (this._status = "ended", this._closeStreams());
  }
  _resolveImg(e) {
    return e ? e.startsWith("/") && this._apiBase ? `${this._apiBase}${e}` : e : null;
  }
  _authHeaders() {
    const e = {};
    return this._partyToken && (e["X-Party-Token"] = this._partyToken), this._guestToken && (e["X-Guest-Token"] = this._guestToken), e;
  }
  async _bootstrap() {
    this._status = "loading", this._errorMessage = null;
    const e = new URLSearchParams(window.location.search), t = this.getAttribute("data-same-origin") === "true", r = e.get("token")?.trim() || "", i = e.get("ha")?.trim() || "";
    if (r ? (this._partyToken = r, sessionStorage.setItem(oe, r)) : this._partyToken = sessionStorage.getItem(oe) || "", i && /^https:\/\//i.test(i))
      try {
        this._apiBase = new URL(i).origin, sessionStorage.setItem(de, this._apiBase);
      } catch {
      }
    else t ? this._apiBase = "" : this._apiBase = sessionStorage.getItem(de) || "";
    if (this._guestToken = sessionStorage.getItem(ne) || "", !this._partyToken) {
      this._status = "ended";
      return;
    }
    try {
      const s = await fetch(
        `${this._apiBase}/api/ma_dj/guest/session?token=${encodeURIComponent(this._partyToken)}`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            ...this._authHeaders()
          },
          body: JSON.stringify({ token: this._partyToken })
        }
      );
      if (s.status === 401 || s.status === 403) {
        this._status = "ended";
        return;
      }
      if (!s.ok) {
        const n = await s.json().catch(() => ({}));
        this._errorMessage = String(n?.message || `HTTP ${s.status}`), this._status = "ended";
        return;
      }
      const a = await s.json();
      typeof a?.guest_token == "string" && a.guest_token && (this._guestToken = a.guest_token, sessionStorage.setItem(ne, this._guestToken)), a?.state && this._applyState(a.state), this._status = "ready", this._startEvents();
    } catch {
      this._errorMessage = x(this._lang).guestApp.endedDesc, this._status = "ended";
    }
  }
  _openEventSource() {
    this._eventSource && (this._eventSource.close(), this._eventSource = null);
    const e = new URLSearchParams();
    this._partyToken && e.set("token", this._partyToken), this._guestToken && e.set("guest_token", this._guestToken);
    const t = `${this._apiBase}/api/ma_dj/guest/events?${e.toString()}`;
    try {
      const r = new EventSource(t, { withCredentials: !0 });
      this._eventSource = r, r.onopen = () => {
        this._sseConnected = !0, this._lastSseActivityAtMs = Date.now();
      }, r.addEventListener("ping", () => {
        this._sseConnected = !0, this._lastSseActivityAtMs = Date.now();
      }), r.addEventListener("state", (i) => {
        const s = Date.now();
        this._sseConnected = !0, this._lastSseActivityAtMs = s, this._lastFetchAtMs = s;
        try {
          const a = JSON.parse(i.data);
          this._applyState(a);
        } catch {
        }
      }), r.addEventListener("session_ended", () => {
        this._sseConnected = !1, this._status = "ended", this._closeStreams();
      }), r.onerror = () => {
        this._sseConnected = !1;
      };
    } catch {
      this._sseConnected = !1;
    }
  }
  _startEvents() {
    this._closeStreams(), this._lastFetchAtMs = Date.now(), this._lastSseActivityAtMs = Date.now(), this._openEventSource(), this._pollTimer = window.setInterval(() => {
      if (this._status !== "ready") return;
      const e = Date.now(), t = !this._sseConnected || e - this._lastSseActivityAtMs > 22e3, r = e - this._lastFetchAtMs >= 1e4;
      (t || r) && this._fetchState(), t && (!this._eventSource || this._eventSource.readyState === EventSource.CLOSED || e - this._lastSseActivityAtMs > 22e3) && this._openEventSource();
    }, 3e3);
  }
  async _fetchState() {
    this._lastFetchAtMs = Date.now();
    try {
      const e = await fetch(`${this._apiBase}/api/ma_dj/guest/state`, {
        credentials: "include",
        headers: this._authHeaders()
      });
      if (e.status === 401 || e.status === 403) {
        this._status = "ended", this._closeStreams();
        return;
      }
      if (e.ok) {
        const t = await e.json();
        this._applyState(t);
      }
    } catch {
    }
  }
  async _onSearch(e) {
    e.preventDefault();
    const t = this._query.trim();
    if (t) {
      this._searching = !0;
      try {
        const r = await fetch(
          `${this._apiBase}/api/ma_dj/guest/search?q=${encodeURIComponent(t)}`,
          {
            credentials: "include",
            headers: this._authHeaders()
          }
        );
        if (r.status === 401 || r.status === 403) {
          this._status = "ended", this._closeStreams();
          return;
        }
        const i = await r.json();
        if (!r.ok) {
          this._showToast(String(i?.message || `HTTP ${r.status}`), "error");
          return;
        }
        this._searchResults = i?.tracks ?? [];
      } catch {
        this._showToast(x(this._lang).guestApp.offlineBanner, "error");
      } finally {
        this._searching = !1;
      }
    }
  }
  async _onRequest(e, t) {
    const r = x(this._lang).guestApp;
    try {
      const i = await fetch(`${this._apiBase}/api/ma_dj/guest/request`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...this._authHeaders()
        },
        body: JSON.stringify({
          uri: e.uri,
          action: t,
          title: e.title,
          artist: e.artist,
          image_url: e.image_url,
          duration: e.duration
        })
      }), s = await i.json().catch(() => ({}));
      if (i.status === 401) {
        this._status = "ended", this._closeStreams();
        return;
      }
      if (!i.ok) {
        typeof s?.retry_after == "number" && (this._reqCooldown = s.retry_after), this._showToast(
          i.status === 409 ? r.deckBLockedMsg : String(s?.message || `HTTP ${i.status}`),
          "error"
        );
        return;
      }
      switch (s?.status) {
        case "upvoted_existing":
          this._showToast(r.upvotedExistingMsg);
          break;
        case "already_in_inbox":
          this._showToast(r.alreadyInInboxMsg);
          break;
        case "pending_approval":
          this._showToast(r.pendingMsg);
          break;
        case "play_next":
          this._showToast(r.playNextMsg);
          break;
        case "loaded_deck_b":
          this._showToast(r.loadedDeckBMsg);
          break;
        default:
          this._showToast(r.addedMsg);
          break;
      }
      this._fetchState();
    } catch {
      this._showToast(r.offlineBanner, "error");
    }
  }
  async _onVote(e) {
    try {
      const t = await fetch(`${this._apiBase}/api/ma_dj/guest/vote`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...this._authHeaders()
        },
        body: JSON.stringify({ queue_item_id: e })
      });
      if (t.status === 401 || t.status === 403) {
        this._status = "ended", this._closeStreams();
        return;
      }
      t.ok && this._fetchState();
    } catch {
      this._showToast(x(this._lang).guestApp.offlineBanner, "error");
    }
  }
  async _onSkip() {
    const e = x(this._lang).guestApp;
    this._skipping = !0;
    try {
      const t = await fetch(`${this._apiBase}/api/ma_dj/guest/skip`, {
        method: "POST",
        credentials: "include",
        headers: this._authHeaders()
      }), r = await t.json().catch(() => ({}));
      if (t.status === 401) {
        this._status = "ended", this._closeStreams();
        return;
      }
      if (!t.ok) {
        typeof r?.retry_after == "number" && (this._skipCooldown = r.retry_after), this._showToast(String(r?.message || `HTTP ${t.status}`), "error");
        return;
      }
      r?.status === "accepted" ? this._showToast(e.skipping) : this._showToast(String(r?.status || "not_ready"), "error"), this._fetchState();
    } finally {
      window.setTimeout(() => {
        this._skipping = !1;
      }, 1500);
    }
  }
  render() {
    const e = x(this._lang).guestApp;
    if (this._status === "loading")
      return c`
        <div class="guest-shell">
          <div class="center-screen">
            <div style="font-size:32px;">🎧</div>
            <div>${e.loading}</div>
          </div>
        </div>
      `;
    if (this._status === "ended" || !this._state)
      return c`
        <div class="guest-shell">
          <div class="center-screen">
            <div class="center-card">
              <div style="font-size:34px;margin-bottom:8px;">🔒</div>
              <h2 style="margin:0 0 8px;">${e.endedTitle}</h2>
              <p style="margin:0 0 16px;color:var(--dj-text-muted);font-size:13px;">
                ${this._errorMessage || e.endedDesc}
              </p>
              <button class="act-btn primary" @click=${() => void this._bootstrap()}>
                ${e.retry}
              </button>
            </div>
          </div>
        </div>
      `;
    const t = this._state, r = t.permissions, i = t.deck_a, s = t.deck_b, a = this._resolveImg(i?.image_url), n = this._resolveImg(s?.image_url);
    let d = 0;
    if (i && i.duration && i.duration > 0) {
      const o = i.elapsed_time || 0, p = i.state === "playing" && i.elapsed_time_last_updated ? o + Math.max(0, this._nowMs / 1e3 - i.elapsed_time_last_updated) * (i.playback_speed || 1) : o;
      d = Math.min(100, Math.max(0, p / i.duration * 100));
    }
    return c`
      <div class="guest-shell">
        <header class="guest-header">
          <div class="party-brand">
            <span class="status-dot ${t.connected ? "live" : ""}"></span>
            <span class="party-title">${t.party_name}</span>
          </div>
          <button type="button" class="lang-btn" @click=${this._toggleLang}>
            ${this._lang === "de" ? "EN" : "DE"}
          </button>
        </header>

        ${t.connected ? l : c`<div class="toast error">${e.offlineBanner}</div>`}
        ${this._toast ? c`<div class="toast ${this._toast.kind === "error" ? "error" : ""}">${this._toast.msg}</div>` : l}

        <section class="now-card">
          <div class="section-kicker">● ${e.nowPlaying}</div>
          ${i ? c`
                <div class="deck-row">
                  <div class="guest-cover">
                    ${a ? c`<img src=${a} alt=${i.title} />` : "♫"}
                  </div>
                  <div class="meta-col">
                    <div class="track-title">${i.title}</div>
                    <div class="track-artist">${i.artist}</div>
                  </div>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" style="width:${d.toFixed(1)}%"></div>
                </div>
              ` : c`<div style="color:var(--dj-text-muted);font-size:13px;">${e.emptyDeckA}</div>`}

          ${s ? c`
                <div class="up-next-box">
                  <div class="section-kicker amber">
                    ${e.upNext}
                    ${t.deck_b_locked ? ` · 🔒 ${e.deckBLockedHint}` : ""}
                  </div>
                  <div class="deck-row">
                    <div class="guest-cover sm">
                      ${n ? c`<img src=${n} alt=${s.title} />` : "♪"}
                    </div>
                    <div class="meta-col">
                      <div class="track-title" style="font-size:13px;">${s.title}</div>
                      <div class="track-artist">${s.artist}</div>
                    </div>
                  </div>
                </div>
              ` : l}

          ${r.guest_allow_skip ? c`
                <button
                  type="button"
                  class="skip-btn"
                  ?disabled=${this._skipping || this._skipCooldown > 0 || !i || !s}
                  @click=${() => void this._onSkip()}
                >
                  ${this._skipping ? e.skipping : this._skipCooldown > 0 ? e.skipCooldown(ae(this._skipCooldown)) : e.skipBtn}
                </button>
              ` : l}
        </section>

        <section class="tabs-card">
          <div class="tabs-bar">
            <button
              class="tab-btn ${this._activeTab === "search" ? "active" : ""}"
              @click=${() => this._activeTab = "search"}
            >
              🔍 ${e.tabSearch}
            </button>
            <button
              class="tab-btn ${this._activeTab === "queue" ? "active" : ""}"
              @click=${() => this._activeTab = "queue"}
            >
              🔥 ${e.tabQueue} (${t.queue_items.length})
            </button>
          </div>

          <div class="tabs-body">
            ${this._activeTab === "search" ? c`
                  <form class="search-form" @submit=${this._onSearch}>
                    <input
                      type="search"
                      placeholder=${e.searchPlaceholder}
                      .value=${this._query}
                      @input=${(o) => {
      this._query = o.target.value;
    }}
                    />
                    <button type="submit">
                      ${this._searching ? e.searching : e.searchBtn}
                    </button>
                  </form>
                  ${this._reqCooldown > 0 ? c`<div class="toast" style="border-color:var(--dj-deck-b);background:var(--dj-deck-b-dim);color:var(--dj-deck-b);">
                        ⏱ ${e.reqCooldown(ae(this._reqCooldown))}
                      </div>` : l}
                  ${this._searchResults.length === 0 ? c`<div style="padding:18px 8px;text-align:center;font-size:13px;color:var(--dj-text-muted);">
                        ${this._searching ? e.searching : this._query ? e.noResults : e.searchHint}
                      </div>` : c`
                        <div class="track-list">
                          ${this._searchResults.map((o) => {
      const p = this._resolveImg(o.image_url);
      return c`
                              <div class="item-card">
                                <div class="deck-row">
                                  <div class="guest-cover sm">
                                    ${p ? c`<img src=${p} alt=${o.title} />` : "♪"}
                                  </div>
                                  <div class="meta-col">
                                    <div class="track-title" style="font-size:13px;">${o.title}</div>
                                    <div class="track-artist">
                                      ${o.artist}
                                      ${o.duration ? ` · ${se(o.duration)}` : ""}
                                    </div>
                                  </div>
                                </div>
                                <div class="action-bar">
                                  ${r.guest_allow_queue_add ? c`<button
                                        type="button"
                                        class="act-btn primary"
                                        @click=${() => void this._onRequest(o, "add")}
                                      >
                                        ${r.guest_require_approval ? e.suggest : e.addQueue}
                                      </button>` : l}
                                  ${r.guest_allow_play_next ? c`<button
                                        type="button"
                                        class="act-btn"
                                        @click=${() => void this._onRequest(o, "play_next")}
                                      >
                                        ↑ ${e.playNext}
                                      </button>` : l}
                                  ${r.guest_allow_load_deck_b ? c`<button
                                        type="button"
                                        class="act-btn amber"
                                        ?disabled=${t.deck_b_locked}
                                        @click=${() => void this._onRequest(o, "load_deck_b")}
                                      >
                                        ${e.loadDeckB}
                                      </button>` : l}
                                </div>
                              </div>
                            `;
    })}
                        </div>
                      `}
                ` : t.queue_items.length === 0 ? c`<div style="padding:18px 8px;text-align:center;font-size:13px;color:var(--dj-text-muted);">
                    ${e.emptyQueue}
                  </div>` : c`
                    <div class="track-list">
                      ${t.queue_items.map((o) => {
      const p = this._resolveImg(o.image_url);
      return c`
                          <div class="item-card ${o.is_deck_b ? "deck-b" : ""}">
                            <div class="deck-row">
                              <div class="guest-cover sm">
                                ${p ? c`<img src=${p} alt=${o.title} />` : "♪"}
                              </div>
                              <div class="meta-col">
                                <div class="track-title" style="font-size:13px;">
                                  ${o.is_deck_b ? c`<span class="pill active-amber" style="padding:1px 5px;font-size:9px;margin-right:4px;">${e.deckBBadge}</span>` : l}
                                  ${o.pinned ? c`<span class="pill" style="padding:1px 5px;font-size:9px;margin-right:4px;">📌 ${e.pinnedBadge}</span>` : l}
                                  ${o.title}
                                </div>
                                <div class="track-artist">
                                  ${o.artist}
                                  ${o.duration ? ` · ${se(o.duration)}` : ""}
                                </div>
                              </div>
                              ${o.can_vote ? c`
                                    <button
                                      type="button"
                                      class="vote-btn ${o.user_voted ? "voted" : ""}"
                                      @click=${() => void this._onVote(o.queue_item_id)}
                                    >
                                      ${o.user_voted ? "👍" : "♡"} ${o.vote_count}
                                    </button>
                                  ` : l}
                            </div>
                          </div>
                        `;
    })}
                    </div>
                  `}
          </div>
        </section>
      </div>
    `;
  }
};
h.styles = [
  Qe,
  pe`
      :host {
        min-height: 100dvh;
        width: 100%;
        background: var(--dj-bg);
      }

      .guest-shell {
        max-width: 560px;
        margin: 0 auto;
        min-height: 100dvh;
        padding: max(12px, env(safe-area-inset-top)) 12px max(24px, env(safe-area-inset-bottom));
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .guest-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        background: var(--dj-surface);
        border: 1px solid var(--dj-border);
        border-radius: 12px;
        padding: 10px 14px;
      }

      .party-brand {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
      }

      .status-dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: var(--dj-red);
        flex-shrink: 0;
      }

      .status-dot.live {
        background: var(--dj-green);
        box-shadow: 0 0 8px var(--dj-green);
      }

      .party-title {
        font-size: 16px;
        font-weight: 800;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .lang-btn {
        padding: 5px 9px;
        border-radius: 7px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface-elevated);
        font-family: var(--dj-mono);
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
      }

      .now-card {
        background: var(--dj-surface);
        border: 1px solid var(--dj-border);
        border-top: 3px solid var(--dj-deck-a);
        border-radius: 12px;
        padding: 12px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .section-kicker {
        font-family: var(--dj-mono);
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: var(--dj-deck-a);
      }

      .section-kicker.amber {
        color: var(--dj-deck-b);
      }

      .deck-row {
        display: flex;
        align-items: center;
        gap: 12px;
        min-width: 0;
      }

      .guest-cover {
        width: 56px;
        height: 56px;
        border-radius: 8px;
        background: var(--dj-surface-elevated);
        border: 1px solid var(--dj-border);
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 22px;
        color: var(--dj-text-muted);
        flex-shrink: 0;
      }

      .guest-cover.sm {
        width: 40px;
        height: 40px;
        font-size: 16px;
      }

      .guest-cover img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }

      .meta-col {
        flex: 1;
        min-width: 0;
      }

      .track-title {
        font-size: 15px;
        font-weight: 800;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .track-artist {
        font-size: 12px;
        color: var(--dj-text-muted);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .progress-track {
        width: 100%;
        height: 6px;
        border-radius: 999px;
        background: #0d121a;
        overflow: hidden;
      }

      .progress-fill {
        height: 100%;
        background: linear-gradient(90deg, rgba(0, 210, 255, 0.5), var(--dj-deck-a));
        transition: width 250ms linear;
      }

      .up-next-box {
        border-top: 1px solid var(--dj-border);
        padding-top: 10px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      .skip-btn {
        width: 100%;
        padding: 12px;
        border-radius: 10px;
        border: 2px solid var(--dj-deck-b);
        background: linear-gradient(180deg, #ff9f1a 0%, #d96b00 100%);
        color: #100900;
        font-family: var(--dj-mono);
        font-size: 13px;
        font-weight: 900;
        letter-spacing: 0.06em;
        cursor: pointer;
      }

      .skip-btn:disabled {
        background: var(--dj-surface-elevated);
        color: var(--dj-text-muted);
        border-color: var(--dj-border-strong);
        cursor: not-allowed;
      }

      .tabs-card {
        background: var(--dj-surface);
        border: 1px solid var(--dj-border);
        border-radius: 12px;
        overflow: hidden;
        flex: 1;
        display: flex;
        flex-direction: column;
      }

      .tabs-bar {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        background: var(--dj-surface-elevated);
        border-bottom: 1px solid var(--dj-border);
      }

      .tab-btn {
        padding: 11px 8px;
        border: none;
        border-bottom: 2px solid transparent;
        background: transparent;
        color: var(--dj-text-muted);
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
      }

      .tab-btn.active {
        color: var(--dj-deck-a);
        border-bottom-color: var(--dj-deck-a);
      }

      .tabs-body {
        padding: 12px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .search-form {
        display: flex;
        gap: 8px;
      }

      .search-form input {
        flex: 1;
        min-width: 0;
        padding: 10px 12px;
        border-radius: 9px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface-elevated);
        font-size: 14px;
        outline: none;
      }

      .search-form button {
        padding: 10px 14px;
        border-radius: 9px;
        border: 1px solid var(--dj-deck-a);
        background: var(--dj-deck-a-dim);
        color: var(--dj-deck-a);
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
      }

      .track-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .item-card {
        background: var(--dj-surface-elevated);
        border: 1px solid var(--dj-border);
        border-radius: 10px;
        padding: 9px 10px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .item-card.deck-b {
        border-color: var(--dj-deck-b);
        background: rgba(255, 149, 0, 0.08);
      }

      .action-bar {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }

      .act-btn {
        flex: 1 1 auto;
        padding: 8px 10px;
        border-radius: 7px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface);
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        text-align: center;
      }

      .act-btn.primary {
        border-color: var(--dj-deck-a);
        background: var(--dj-deck-a-dim);
        color: var(--dj-deck-a);
      }

      .act-btn.amber {
        border-color: var(--dj-deck-b);
        background: var(--dj-deck-b-dim);
        color: var(--dj-deck-b);
      }

      .act-btn:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }

      .vote-btn {
        padding: 6px 10px;
        border-radius: 8px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface);
        font-family: var(--dj-mono);
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
        flex-shrink: 0;
        white-space: nowrap;
      }

      .vote-btn.voted {
        border-color: var(--dj-green);
        background: var(--dj-green-dim);
        color: var(--dj-green);
      }

      .toast {
        padding: 9px 12px;
        border-radius: 9px;
        border: 1px solid var(--dj-green);
        background: var(--dj-green-dim);
        color: var(--dj-green);
        font-size: 12px;
        font-weight: 700;
        text-align: center;
      }

      .toast.error {
        border-color: var(--dj-red);
        background: var(--dj-red-dim);
        color: #ff9c97;
      }

      .center-screen {
        min-height: 80dvh;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        gap: 14px;
        padding: 24px;
      }

      .center-card {
        background: var(--dj-surface);
        border: 1px solid var(--dj-border-strong);
        border-top: 3px solid var(--dj-red);
        border-radius: 14px;
        padding: 24px;
        max-width: 380px;
        width: 100%;
      }
    `
];
f([
  b()
], h.prototype, "_lang", 2);
f([
  b()
], h.prototype, "_status", 2);
f([
  b()
], h.prototype, "_errorMessage", 2);
f([
  b()
], h.prototype, "_state", 2);
f([
  b()
], h.prototype, "_sseConnected", 2);
f([
  b()
], h.prototype, "_activeTab", 2);
f([
  b()
], h.prototype, "_query", 2);
f([
  b()
], h.prototype, "_searching", 2);
f([
  b()
], h.prototype, "_searchResults", 2);
f([
  b()
], h.prototype, "_skipping", 2);
f([
  b()
], h.prototype, "_toast", 2);
f([
  b()
], h.prototype, "_nowMs", 2);
f([
  b()
], h.prototype, "_reqCooldown", 2);
f([
  b()
], h.prototype, "_skipCooldown", 2);
h = f([
  Ie("ma-dj-guest-app")
], h);
export {
  h as MaDjGuestApp
};
