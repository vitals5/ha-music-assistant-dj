/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const N = globalThis, U = N.ShadowRoot && (N.ShadyCSS === void 0 || N.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, F = Symbol(), W = /* @__PURE__ */ new WeakMap();
let ce = class {
  constructor(e, s, i) {
    if (this._$cssResult$ = !0, i !== F) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = s;
  }
  get styleSheet() {
    let e = this.o;
    const s = this.t;
    if (U && e === void 0) {
      const i = s !== void 0 && s.length === 1;
      i && (e = W.get(s)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), i && W.set(s, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const fe = (t) => new ce(typeof t == "string" ? t : t + "", void 0, F), pe = (t, ...e) => {
  const s = t.length === 1 ? t[0] : e.reduce((i, r, a) => i + ((n) => {
    if (n._$cssResult$ === !0) return n.cssText;
    if (typeof n == "number") return n;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + n + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(r) + t[a + 1], t[0]);
  return new ce(s, t, F);
}, me = (t, e) => {
  if (U) t.adoptedStyleSheets = e.map((s) => s instanceof CSSStyleSheet ? s : s.styleSheet);
  else for (const s of e) {
    const i = document.createElement("style"), r = N.litNonce;
    r !== void 0 && i.setAttribute("nonce", r), i.textContent = s.cssText, t.appendChild(i);
  }
}, V = U ? (t) => t : (t) => t instanceof CSSStyleSheet ? ((e) => {
  let s = "";
  for (const i of e.cssRules) s += i.cssText;
  return fe(s);
})(t) : t;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: ve, defineProperty: ke, getOwnPropertyDescriptor: _e, getOwnPropertyNames: we, getOwnPropertySymbols: ye, getPrototypeOf: xe } = Object, I = globalThis, K = I.trustedTypes, Ae = K ? K.emptyScript : "", Se = I.reactiveElementPolyfillSupport, C = (t, e) => t, R = { toAttribute(t, e) {
  switch (e) {
    case Boolean:
      t = t ? Ae : null;
      break;
    case Object:
    case Array:
      t = t == null ? t : JSON.stringify(t);
  }
  return t;
}, fromAttribute(t, e) {
  let s = t;
  switch (e) {
    case Boolean:
      s = t !== null;
      break;
    case Number:
      s = t === null ? null : Number(t);
      break;
    case Object:
    case Array:
      try {
        s = JSON.parse(t);
      } catch {
        s = null;
      }
  }
  return s;
} }, z = (t, e) => !ve(t, e), Z = { attribute: !0, type: String, converter: R, reflect: !1, useDefault: !1, hasChanged: z };
Symbol.metadata ??= Symbol("metadata"), I.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
let A = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ??= []).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, s = Z) {
    if (s.state && (s.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((s = Object.create(s)).wrapped = !0), this.elementProperties.set(e, s), !s.noAccessor) {
      const i = Symbol(), r = this.getPropertyDescriptor(e, i, s);
      r !== void 0 && ke(this.prototype, e, r);
    }
  }
  static getPropertyDescriptor(e, s, i) {
    const { get: r, set: a } = _e(this.prototype, e) ?? { get() {
      return this[s];
    }, set(n) {
      this[s] = n;
    } };
    return { get: r, set(n) {
      const d = r?.call(this);
      a?.call(this, n), this.requestUpdate(e, d, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? Z;
  }
  static _$Ei() {
    if (this.hasOwnProperty(C("elementProperties"))) return;
    const e = xe(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(C("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(C("properties"))) {
      const s = this.properties, i = [...we(s), ...ye(s)];
      for (const r of i) this.createProperty(r, s[r]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const s = litPropertyMetadata.get(e);
      if (s !== void 0) for (const [i, r] of s) this.elementProperties.set(i, r);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [s, i] of this.elementProperties) {
      const r = this._$Eu(s, i);
      r !== void 0 && this._$Eh.set(r, s);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const s = [];
    if (Array.isArray(e)) {
      const i = new Set(e.flat(1 / 0).reverse());
      for (const r of i) s.unshift(V(r));
    } else e !== void 0 && s.push(V(e));
    return s;
  }
  static _$Eu(e, s) {
    const i = s.attribute;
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
    const e = /* @__PURE__ */ new Map(), s = this.constructor.elementProperties;
    for (const i of s.keys()) this.hasOwnProperty(i) && (e.set(i, this[i]), delete this[i]);
    e.size > 0 && (this._$Ep = e);
  }
  createRenderRoot() {
    const e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return me(e, this.constructor.elementStyles), e;
  }
  connectedCallback() {
    this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((e) => e.hostConnected?.());
  }
  enableUpdating(e) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((e) => e.hostDisconnected?.());
  }
  attributeChangedCallback(e, s, i) {
    this._$AK(e, i);
  }
  _$ET(e, s) {
    const i = this.constructor.elementProperties.get(e), r = this.constructor._$Eu(e, i);
    if (r !== void 0 && i.reflect === !0) {
      const a = (i.converter?.toAttribute !== void 0 ? i.converter : R).toAttribute(s, i.type);
      this._$Em = e, a == null ? this.removeAttribute(r) : this.setAttribute(r, a), this._$Em = null;
    }
  }
  _$AK(e, s) {
    const i = this.constructor, r = i._$Eh.get(e);
    if (r !== void 0 && this._$Em !== r) {
      const a = i.getPropertyOptions(r), n = typeof a.converter == "function" ? { fromAttribute: a.converter } : a.converter?.fromAttribute !== void 0 ? a.converter : R;
      this._$Em = r;
      const d = n.fromAttribute(s, a.type);
      this[r] = d ?? this._$Ej?.get(r) ?? d, this._$Em = null;
    }
  }
  requestUpdate(e, s, i, r = !1, a) {
    if (e !== void 0) {
      const n = this.constructor;
      if (r === !1 && (a = this[e]), i ??= n.getPropertyOptions(e), !((i.hasChanged ?? z)(a, s) || i.useDefault && i.reflect && a === this._$Ej?.get(e) && !this.hasAttribute(n._$Eu(e, i)))) return;
      this.C(e, s, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, s, { useDefault: i, reflect: r, wrapped: a }, n) {
    i && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, n ?? s ?? this[e]), a !== !0 || n !== void 0) || (this._$AL.has(e) || (this.hasUpdated || i || (s = void 0), this._$AL.set(e, s)), r === !0 && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (s) {
      Promise.reject(s);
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
        for (const [r, a] of this._$Ep) this[r] = a;
        this._$Ep = void 0;
      }
      const i = this.constructor.elementProperties;
      if (i.size > 0) for (const [r, a] of i) {
        const { wrapped: n } = a, d = this[r];
        n !== !0 || this._$AL.has(r) || d === void 0 || this.C(r, void 0, a, d);
      }
    }
    let e = !1;
    const s = this._$AL;
    try {
      e = this.shouldUpdate(s), e ? (this.willUpdate(s), this._$EO?.forEach((i) => i.hostUpdate?.()), this.update(s)) : this._$EM();
    } catch (i) {
      throw e = !1, this._$EM(), i;
    }
    e && this._$AE(s);
  }
  willUpdate(e) {
  }
  _$AE(e) {
    this._$EO?.forEach((s) => s.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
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
    this._$Eq &&= this._$Eq.forEach((s) => this._$ET(s, this[s])), this._$EM();
  }
  updated(e) {
  }
  firstUpdated(e) {
  }
};
A.elementStyles = [], A.shadowRootOptions = { mode: "open" }, A[C("elementProperties")] = /* @__PURE__ */ new Map(), A[C("finalized")] = /* @__PURE__ */ new Map(), Se?.({ ReactiveElement: A }), (I.reactiveElementVersions ??= []).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const q = globalThis, J = (t) => t, M = q.trustedTypes, Y = M ? M.createPolicy("lit-html", { createHTML: (t) => t }) : void 0, ue = "$lit$", k = `lit$${Math.random().toFixed(9).slice(2)}$`, he = "?" + k, $e = `<${he}>`, y = document, E = () => y.createComment(""), j = (t) => t === null || typeof t != "object" && typeof t != "function", Q = Array.isArray, Te = (t) => Q(t) || typeof t?.[Symbol.iterator] == "function", H = `[ 	
\f\r]`, T = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, X = /-->/g, ee = />/g, _ = RegExp(`>|${H}(?:([^\\s"'>=/]+)(${H}*=${H}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), te = /'/g, se = /"/g, ge = /^(?:script|style|textarea|title)$/i, Ce = (t) => (e, ...s) => ({ _$litType$: t, strings: e, values: s }), c = Ce(1), S = Symbol.for("lit-noChange"), l = Symbol.for("lit-nothing"), ie = /* @__PURE__ */ new WeakMap(), w = y.createTreeWalker(y, 129);
function be(t, e) {
  if (!Q(t) || !t.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Y !== void 0 ? Y.createHTML(e) : e;
}
const Pe = (t, e) => {
  const s = t.length - 1, i = [];
  let r, a = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", n = T;
  for (let d = 0; d < s; d++) {
    const o = t[d];
    let p, g, u = -1, m = 0;
    for (; m < o.length && (n.lastIndex = m, g = n.exec(o), g !== null); ) m = n.lastIndex, n === T ? g[1] === "!--" ? n = X : g[1] !== void 0 ? n = ee : g[2] !== void 0 ? (ge.test(g[2]) && (r = RegExp("</" + g[2], "g")), n = _) : g[3] !== void 0 && (n = _) : n === _ ? g[0] === ">" ? (n = r ?? T, u = -1) : g[1] === void 0 ? u = -2 : (u = n.lastIndex - g[2].length, p = g[1], n = g[3] === void 0 ? _ : g[3] === '"' ? se : te) : n === se || n === te ? n = _ : n === X || n === ee ? n = T : (n = _, r = void 0);
    const v = n === _ && t[d + 1].startsWith("/>") ? " " : "";
    a += n === T ? o + $e : u >= 0 ? (i.push(p), o.slice(0, u) + ue + o.slice(u) + k + v) : o + k + (u === -2 ? d : v);
  }
  return [be(t, a + (t[s] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), i];
};
class B {
  constructor({ strings: e, _$litType$: s }, i) {
    let r;
    this.parts = [];
    let a = 0, n = 0;
    const d = e.length - 1, o = this.parts, [p, g] = Pe(e, s);
    if (this.el = B.createElement(p, i), w.currentNode = this.el.content, s === 2 || s === 3) {
      const u = this.el.content.firstChild;
      u.replaceWith(...u.childNodes);
    }
    for (; (r = w.nextNode()) !== null && o.length < d; ) {
      if (r.nodeType === 1) {
        if (r.hasAttributes()) for (const u of r.getAttributeNames()) if (u.endsWith(ue)) {
          const m = g[n++], v = r.getAttribute(u).split(k), D = /([.?@])?(.*)/.exec(m);
          o.push({ type: 1, index: a, name: D[2], strings: v, ctor: D[1] === "." ? je : D[1] === "?" ? Be : D[1] === "@" ? Le : O }), r.removeAttribute(u);
        } else u.startsWith(k) && (o.push({ type: 6, index: a }), r.removeAttribute(u));
        if (ge.test(r.tagName)) {
          const u = r.textContent.split(k), m = u.length - 1;
          if (m > 0) {
            r.textContent = M ? M.emptyScript : "";
            for (let v = 0; v < m; v++) r.append(u[v], E()), w.nextNode(), o.push({ type: 2, index: ++a });
            r.append(u[m], E());
          }
        }
      } else if (r.nodeType === 8) if (r.data === he) o.push({ type: 2, index: a });
      else {
        let u = -1;
        for (; (u = r.data.indexOf(k, u + 1)) !== -1; ) o.push({ type: 7, index: a }), u += k.length - 1;
      }
      a++;
    }
  }
  static createElement(e, s) {
    const i = y.createElement("template");
    return i.innerHTML = e, i;
  }
}
function $(t, e, s = t, i) {
  if (e === S) return e;
  let r = i !== void 0 ? s._$Co?.[i] : s._$Cl;
  const a = j(e) ? void 0 : e._$litDirective$;
  return r?.constructor !== a && (r?._$AO?.(!1), a === void 0 ? r = void 0 : (r = new a(t), r._$AT(t, s, i)), i !== void 0 ? (s._$Co ??= [])[i] = r : s._$Cl = r), r !== void 0 && (e = $(t, r._$AS(t, e.values), r, i)), e;
}
class Ee {
  constructor(e, s) {
    this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = s;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(e) {
    const { el: { content: s }, parts: i } = this._$AD, r = (e?.creationScope ?? y).importNode(s, !0);
    w.currentNode = r;
    let a = w.nextNode(), n = 0, d = 0, o = i[0];
    for (; o !== void 0; ) {
      if (n === o.index) {
        let p;
        o.type === 2 ? p = new L(a, a.nextSibling, this, e) : o.type === 1 ? p = new o.ctor(a, o.name, o.strings, this, e) : o.type === 6 && (p = new De(a, this, e)), this._$AV.push(p), o = i[++d];
      }
      n !== o?.index && (a = w.nextNode(), n++);
    }
    return w.currentNode = y, r;
  }
  p(e) {
    let s = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(e, i, s), s += i.strings.length - 2) : i._$AI(e[s])), s++;
  }
}
class L {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(e, s, i, r) {
    this.type = 2, this._$AH = l, this._$AN = void 0, this._$AA = e, this._$AB = s, this._$AM = i, this.options = r, this._$Cv = r?.isConnected ?? !0;
  }
  get parentNode() {
    let e = this._$AA.parentNode;
    const s = this._$AM;
    return s !== void 0 && e?.nodeType === 11 && (e = s.parentNode), e;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(e, s = this) {
    e = $(this, e, s), j(e) ? e === l || e == null || e === "" ? (this._$AH !== l && this._$AR(), this._$AH = l) : e !== this._$AH && e !== S && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : Te(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== l && j(this._$AH) ? this._$AA.nextSibling.data = e : this.T(y.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    const { values: s, _$litType$: i } = e, r = typeof i == "number" ? this._$AC(e) : (i.el === void 0 && (i.el = B.createElement(be(i.h, i.h[0]), this.options)), i);
    if (this._$AH?._$AD === r) this._$AH.p(s);
    else {
      const a = new Ee(r, this), n = a.u(this.options);
      a.p(s), this.T(n), this._$AH = a;
    }
  }
  _$AC(e) {
    let s = ie.get(e.strings);
    return s === void 0 && ie.set(e.strings, s = new B(e)), s;
  }
  k(e) {
    Q(this._$AH) || (this._$AH = [], this._$AR());
    const s = this._$AH;
    let i, r = 0;
    for (const a of e) r === s.length ? s.push(i = new L(this.O(E()), this.O(E()), this, this.options)) : i = s[r], i._$AI(a), r++;
    r < s.length && (this._$AR(i && i._$AB.nextSibling, r), s.length = r);
  }
  _$AR(e = this._$AA.nextSibling, s) {
    for (this._$AP?.(!1, !0, s); e !== this._$AB; ) {
      const i = J(e).nextSibling;
      J(e).remove(), e = i;
    }
  }
  setConnected(e) {
    this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
  }
}
class O {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, s, i, r, a) {
    this.type = 1, this._$AH = l, this._$AN = void 0, this.element = e, this.name = s, this._$AM = r, this.options = a, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = l;
  }
  _$AI(e, s = this, i, r) {
    const a = this.strings;
    let n = !1;
    if (a === void 0) e = $(this, e, s, 0), n = !j(e) || e !== this._$AH && e !== S, n && (this._$AH = e);
    else {
      const d = e;
      let o, p;
      for (e = a[0], o = 0; o < a.length - 1; o++) p = $(this, d[i + o], s, o), p === S && (p = this._$AH[o]), n ||= !j(p) || p !== this._$AH[o], p === l ? e = l : e !== l && (e += (p ?? "") + a[o + 1]), this._$AH[o] = p;
    }
    n && !r && this.j(e);
  }
  j(e) {
    e === l ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class je extends O {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === l ? void 0 : e;
  }
}
class Be extends O {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== l);
  }
}
class Le extends O {
  constructor(e, s, i, r, a) {
    super(e, s, i, r, a), this.type = 5;
  }
  _$AI(e, s = this) {
    if ((e = $(this, e, s, 0) ?? l) === S) return;
    const i = this._$AH, r = e === l && i !== l || e.capture !== i.capture || e.once !== i.once || e.passive !== i.passive, a = e !== l && (i === l || r);
    r && this.element.removeEventListener(this.name, this, i), a && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class De {
  constructor(e, s, i) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = s, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    $(this, e);
  }
}
const Ne = q.litHtmlPolyfillSupport;
Ne?.(B, L), (q.litHtmlVersions ??= []).push("3.3.3");
const Re = (t, e, s) => {
  const i = s?.renderBefore ?? e;
  let r = i._$litPart$;
  if (r === void 0) {
    const a = s?.renderBefore ?? null;
    i._$litPart$ = r = new L(e.insertBefore(E(), a), a, void 0, s ?? {});
  }
  return r._$AI(t), r;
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
    const e = super.createRenderRoot();
    return this.renderOptions.renderBefore ??= e.firstChild, e;
  }
  update(e) {
    const s = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Re(s, this.renderRoot, this.renderOptions);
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
const Ie = (t) => (e, s) => {
  s !== void 0 ? s.addInitializer(() => {
    customElements.define(t, e);
  }) : customElements.define(t, e);
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Oe = { attribute: !0, type: String, converter: R, reflect: !1, hasChanged: z }, He = (t = Oe, e, s) => {
  const { kind: i, metadata: r } = s;
  let a = globalThis.litPropertyMetadata.get(r);
  if (a === void 0 && globalThis.litPropertyMetadata.set(r, a = /* @__PURE__ */ new Map()), i === "setter" && ((t = Object.create(t)).wrapped = !0), a.set(s.name, t), i === "accessor") {
    const { name: n } = s;
    return { set(d) {
      const o = e.get.call(this);
      e.set.call(this, d), this.requestUpdate(n, o, t, !0, d);
    }, init(d) {
      return d !== void 0 && this.C(n, void 0, t, d), d;
    } };
  }
  if (i === "setter") {
    const { name: n } = s;
    return function(d) {
      const o = this[n];
      e.call(this, d), this.requestUpdate(n, o, t, !0, d);
    };
  }
  throw Error("Unsupported decorator location: " + i);
};
function Ue(t) {
  return (e, s) => typeof s == "object" ? He(t, e, s) : ((i, r, a) => {
    const n = r.hasOwnProperty(a);
    return r.constructor.createProperty(a, i), n ? Object.getOwnPropertyDescriptor(r, a) : void 0;
  })(t, e, s);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function f(t) {
  return Ue({ ...t, state: !0, attribute: !1 });
}
const Fe = {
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
    reconnecting: (t) => `Music-Assistant-Server nicht erreichbar (Versuch ${t}). Reconnect läuft…`
  },
  errors: {
    wsFailed: (t) => `HA-WebSocket-Fehler: ${t}`,
    previewSignFailed: "Preview-URL konnte nicht signiert werden.",
    seekFailed: (t) => `Sprung im Track fehlgeschlagen: ${t}`,
    configSaveFailed: (t) => `Konfiguration konnte nicht gespeichert werden: ${t}`,
    enableCrossfadeFailed: (t) => `Queue-Crossfade konnte nicht aktiviert werden: ${t}`,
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
    outroZoneTitle: (t) => `Crossfade / Outro-Zone (${t}s)`,
    tapDragToSeek: "TIPPEN / ZIEHEN ZUM SPRINGEN",
    outroZoneLegend: (t) => `OUTRO-ZONE (${t}s)`
  },
  mixer: {
    checkingTransition: "Prüfe Übergang…",
    transitionStarted: "Übergang gestartet…",
    transitionNow: "TRANSITION NOW",
    waitingForServer: "Warte auf Server…",
    doubleTapGuard: "Doppelklick-Schutz (1,5s)",
    startAt: (t) => `Start ab ${t}`,
    autoIntroSkip: "Auto Intro-Skip",
    bannerStarted: "⚡ ÜBERGANG GESTARTET",
    bannerLiveBuffering: "📡 PUFFERE LIVESTREAM & ÜBERBLENDE…",
    bannerCrossfading: "🌊 CROSSFADE LÄUFT",
    remainingShort: (t) => `NOCH ${t}s`,
    bannerAutoCrossfadeIn: "⏱ AUTO-CROSSFADE IN",
    warnSkipCrossfade: "⚠ Skip-Crossfade: AUS – aktivieren",
    warnQueueCrossfade: "⚠ Queue-Crossfade: AUS – aktivieren",
    warnLiveTransitionsOff: "⚠ Live-Übergänge (Radio): AUS – aktivieren",
    liveTransitionSub: "Live-Übergang (Radio)",
    directSwitchSub: "Direkter Wechsel (kein Flow)",
    directSwitchAt: (t) => `Direkt ab ${t} (Hard Cut)`,
    infoRadioNoFlow: "ℹ Radio läuft außerhalb des Flow-Modus → TRANSITION NOW wechselt direkt (Hard Cut). Für weiches Überblenden Radio neu starten, während „Live (Radio)“ aktiv ist.",
    hardCutStarted: (t) => `⚡ Direkter Wechsel (Hard Cut) zu „${t}“ gestartet (kein Flow aktiv).`,
    infoDeckBBuffered: "✓ Deck B ist bereits im Flow-Puffer (Übergang läuft bereits)",
    transitionPreset: "Transition Preset",
    adaptiveActive: "ADAPTIV AKTIV",
    autoSelected: (t, e) => `Auto gewählt: ${t} (${e})`,
    bpmMissingFallback: (t) => `BPM fehlt – Fallback: ${t}`,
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
    muteBtn: "🔊 MUTE"
  },
  deckCue: {
    empty: "Kein nächster Track in der Warteschlange",
    buffered: "IM PUFFER",
    loading: "⏳ LÄDT…",
    previewing: "🎧 PREVIEWING",
    ready: "READY",
    unknownArtist: "Unbekannter Interpret",
    recommended: (t) => `Empfohlen: ${t}`,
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
    windowLabel: (t, e) => `Fenster ${t}–${e} · überall vorspulbar`,
    emptyRailHint: "Überall tippen/ziehen · CUE LISTEN hört ab Cursor vor",
    cueSectionTitle: "Start ab Drop (Cue-Point)",
    setCueTooltip: "Aktuelle Preview-Position als Cue speichern",
    jumpCueTooltip: "Im Preview zum gesetzten Cue springen",
    clearCueTooltip: "Cue löschen (Auto Intro-Skip aktiv)",
    nudgeCueTooltip: (t) => `Cue um ${t}s anpassen`,
    errSeekUnsupported: "Diese Quelle unterstützt kein Vorhören ab einer späteren Position.",
    errNotSupported: "Preview-Quelle wird von diesem Browser oder Provider nicht unterstützt.",
    errNotAllowed: "Wiedergabe blockiert – bitte erneut auf CUE LISTEN tippen.",
    errGeneric: (t) => `Preview konnte nicht gestartet werden: ${t}`,
    errAudioLoad: "Audio-Preview konnte nicht geladen werden (Provider oder Netzwerk)."
  },
  queue: {
    tabQueue: "Warteschlange",
    tabSearch: "Suche & Quellen",
    emptyQueue: "Keine kommenden Tracks in der Warteschlange.",
    dragBanner: (t) => `Verschieben → Position #${t} (oben/unten am Rand halten zum schnellen Scrollen)`,
    dragHandleTitle: "Ziehen zum Umsortieren (am Rand schnell scrollen)",
    unknownArtist: "Unbekannt",
    loadDeckBTitle: "In Deck B zum Vorhören & Cue setzen laden (ändert Queue nicht)",
    loadDeckB: "In Deck B",
    playNextTitle: "Direkt nach dem aktuellen Song einreihen",
    playNext: "↑ Als Nächstes",
    removeTitle: "Aus Warteschlange entfernen",
    removeAriaLabel: "Entfernen",
    searchPlaceholder: "Track, Interpret, Radio oder Genre suchen…",
    searching: "Suche…",
    search: "Suchen",
    loadingResults: "Ergebnisse werden geladen…",
    emptySearchHint: "Suche starten, Quelle filtern oder oben eine Playlist bzw. Radio wählen.",
    emptyRadioHint: "Radiosender per Name oder Genre suchen – oder oben „Meine Radios“, „Beliebt“ bzw. „Genres“ wählen.",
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
    genreFilterPlaceholder: "Genre filtern (z. B. House, Techno, 80s)…",
    noGenresAvailable: "Keine RadioBrowser-Genres verfügbar (RadioBrowser-Provider in MA prüfen).",
    browseProviderBtn: (t) => `📂 ${t} durchsuchen`,
    backBtn: "← Zurück",
    openContainer: "Öffnen →",
    albumBadge: "ALBUM",
    playlistBadge: "PLAYLIST",
    searchLoadDeckBTitle: "Direkt nach dem aktuellen Song einreihen und in Deck B laden",
    searchLoadDeckB: "In Deck B (Next)",
    searchAddQueueTitle: "Hinten an die Warteschlange anhängen",
    searchAddQueue: "+ Warteschlange",
    pinTitle: "Position fixieren (Voting sortiert diesen Track nicht um)",
    unpinTitle: "Fixierung aufheben",
    clearQueue: "🗑 Leeren",
    clearQueueTitle: "Komplette Warteschlange leeren",
    clearConfirmPlaying: "Warteschlange wirklich leeren? Die aktuelle Wiedergabe auf Deck A wird gestoppt.",
    clearConfirmIdle: "Komplette Warteschlange wirklich leeren?",
    clearConfirmYes: "Ja, leeren",
    clearConfirmCancel: "Abbrechen",
    queueCleared: "Warteschlange geleert.",
    containerAddQueue: "+ Warteschlange",
    containerAddQueueTitle: "Alle Titel hinten an die Warteschlange anhängen",
    containerPlayNext: "↑ Als Nächstes",
    containerPlayNextTitle: "Alle Titel direkt nach dem aktuellen Song einreihen",
    addAllInView: "+ Alle in Queue",
    playAllNextInView: "↑ Alle als Nächstes",
    emptyPlaylistsHint: "Keine Playlists in der Bibliothek gefunden.",
    folderBadge: "ORDNER",
    addedToQueueFeedback: (t) => `„${t}“ zur Warteschlange hinzugefügt.`,
    addedNextFeedback: (t) => `„${t}“ als Nächstes eingereiht.`,
    actionFailed: (t) => `Aktion fehlgeschlagen: ${t}`
  },
  guestHost: {
    topBtnLabel: "Gäste",
    statusOff: "AUS",
    statusActive: (t) => `AKTIV · ${t} ${t === 1 ? "Gast" : "Gäste"}`,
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
    expireHours: (t) => `Nach ${t} Std.`,
    expiresAt: (t) => `Läuft ab: ${t}`,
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
    guestLoadedDeckBToast: (t) => `Gast hat „${t}“ in Deck B geladen`,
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
    skipCooldown: (t) => `Skip verfügbar in ${t}`,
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
    reqCooldown: (t) => `Nächster Wunsch in ${t}`,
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
}, ze = {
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
    reconnecting: (t) => `Music Assistant server unreachable (attempt ${t}). Reconnecting…`
  },
  errors: {
    wsFailed: (t) => `HA WebSocket error: ${t}`,
    previewSignFailed: "Could not sign preview URL.",
    seekFailed: (t) => `Track seek failed: ${t}`,
    configSaveFailed: (t) => `Could not save configuration: ${t}`,
    enableCrossfadeFailed: (t) => `Could not enable queue crossfade: ${t}`,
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
    outroZoneTitle: (t) => `Crossfade / Outro zone (${t}s)`,
    tapDragToSeek: "TAP / DRAG TO SEEK",
    outroZoneLegend: (t) => `OUTRO ZONE (${t}s)`
  },
  mixer: {
    checkingTransition: "Checking transition…",
    transitionStarted: "Transition started…",
    transitionNow: "TRANSITION NOW",
    waitingForServer: "Waiting for server…",
    doubleTapGuard: "Double-tap guard (1.5s)",
    startAt: (t) => `Start at ${t}`,
    autoIntroSkip: "Auto Intro-Skip",
    bannerStarted: "⚡ TRANSITION STARTED",
    bannerLiveBuffering: "📡 BUFFERING LIVE STREAM & BLENDING…",
    bannerCrossfading: "🌊 CROSSFADING",
    remainingShort: (t) => `${t}s LEFT`,
    bannerAutoCrossfadeIn: "⏱ AUTO-CROSSFADE IN",
    warnSkipCrossfade: "⚠ Skip Crossfade: OFF – Enable",
    warnQueueCrossfade: "⚠ Queue Crossfade: OFF – Enable",
    warnLiveTransitionsOff: "⚠ Live Transitions (Radio): OFF – Enable",
    liveTransitionSub: "Live Transition (Radio)",
    directSwitchSub: "Direct switch (no Flow)",
    directSwitchAt: (t) => `Direct at ${t} (Hard Cut)`,
    infoRadioNoFlow: "ℹ Radio is playing outside Flow mode → TRANSITION NOW switches directly (Hard Cut). Restart the radio with “Live (Radio)” enabled for smooth blending.",
    hardCutStarted: (t) => `⚡ Direct switch (Hard Cut) to “${t}” started (Flow not active).`,
    infoDeckBBuffered: "✓ Deck B is already in flow buffer (transition in progress)",
    transitionPreset: "Transition Preset",
    adaptiveActive: "ADAPTIVE ON",
    autoSelected: (t, e) => `Auto selected: ${t} (${e})`,
    bpmMissingFallback: (t) => `BPM missing – fallback: ${t}`,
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
    muteBtn: "🔊 MUTE"
  },
  deckCue: {
    empty: "No upcoming track in queue",
    buffered: "BUFFERED",
    loading: "⏳ LOADING…",
    previewing: "🎧 PREVIEWING",
    ready: "READY",
    unknownArtist: "Unknown Artist",
    recommended: (t) => `Recommended: ${t}`,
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
    windowLabel: (t, e) => `Window ${t}–${e} · seekable anywhere`,
    emptyRailHint: "Tap/drag anywhere · CUE LISTEN previews from cursor",
    cueSectionTitle: "Start at Drop (Cue Point)",
    setCueTooltip: "Save current preview position as cue point",
    jumpCueTooltip: "Jump preview to saved cue point",
    clearCueTooltip: "Clear cue point (Auto Intro-Skip active)",
    nudgeCueTooltip: (t) => `Nudge cue by ${t}s`,
    errSeekUnsupported: "This source does not support previewing from a later position.",
    errNotSupported: "Preview source is not supported by this browser or provider.",
    errNotAllowed: "Playback blocked – please tap CUE LISTEN again.",
    errGeneric: (t) => `Preview could not be started: ${t}`,
    errAudioLoad: "Audio preview could not be loaded (provider or network)."
  },
  queue: {
    tabQueue: "Up Next",
    tabSearch: "Search & Sources",
    emptyQueue: "No upcoming tracks in queue.",
    dragBanner: (t) => `Move → Position #${t} (hold near top/bottom edge to fast-scroll)`,
    dragHandleTitle: "Drag to reorder (hold near edge to fast-scroll)",
    unknownArtist: "Unknown",
    loadDeckBTitle: "Load into Deck B for preview & cueing (does not change queue)",
    loadDeckB: "Load Deck B",
    playNextTitle: "Move directly after the current track",
    playNext: "↑ Play Next",
    removeTitle: "Remove from queue",
    removeAriaLabel: "Remove",
    searchPlaceholder: "Search track, artist, radio, or genre…",
    searching: "Searching…",
    search: "Search",
    loadingResults: "Loading results…",
    emptySearchHint: "Start a search, filter by source, or choose a playlist or radio above.",
    emptyRadioHint: "Search stations by name or genre – or pick My Radios, Popular, or Genres above.",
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
    genreFilterPlaceholder: "Filter genre (e.g. House, Techno, 80s)…",
    noGenresAvailable: "No RadioBrowser genres available (check RadioBrowser provider in MA).",
    browseProviderBtn: (t) => `📂 Browse ${t}`,
    backBtn: "← Back",
    openContainer: "Open →",
    albumBadge: "ALBUM",
    playlistBadge: "PLAYLIST",
    searchLoadDeckBTitle: "Queue directly after current track and load into Deck B",
    searchLoadDeckB: "Load Deck B (Next)",
    searchAddQueueTitle: "Append to end of queue",
    searchAddQueue: "+ Add to Queue",
    pinTitle: "Pin position (guest votes will not reorder this track)",
    unpinTitle: "Unpin position",
    clearQueue: "🗑 Clear",
    clearQueueTitle: "Clear entire queue",
    clearConfirmPlaying: "Clear the entire queue? Current playback on Deck A will be stopped.",
    clearConfirmIdle: "Clear the entire queue?",
    clearConfirmYes: "Yes, clear",
    clearConfirmCancel: "Cancel",
    queueCleared: "Queue cleared.",
    containerAddQueue: "+ Add to Queue",
    containerAddQueueTitle: "Append all tracks to end of queue",
    containerPlayNext: "↑ Play Next",
    containerPlayNextTitle: "Insert all tracks directly after the current track",
    addAllInView: "+ Add All",
    playAllNextInView: "↑ All Next",
    emptyPlaylistsHint: "No playlists found in library.",
    folderBadge: "FOLDER",
    addedToQueueFeedback: (t) => `Added “${t}” to queue.`,
    addedNextFeedback: (t) => `Queued “${t}” to play next.`,
    actionFailed: (t) => `Action failed: ${t}`
  },
  guestHost: {
    topBtnLabel: "Guests",
    statusOff: "OFF",
    statusActive: (t) => `ACTIVE · ${t} ${t === 1 ? "guest" : "guests"}`,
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
    expireHours: (t) => `After ${t}h`,
    expiresAt: (t) => `Expires: ${t}`,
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
    guestLoadedDeckBToast: (t) => `Guest loaded “${t}” into Deck B`,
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
    skipCooldown: (t) => `Skip available in ${t}`,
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
    reqCooldown: (t) => `Next request in ${t}`,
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
function qe(t, e) {
  return (typeof e == "string" ? e.trim() : "").toLowerCase().startsWith("de") ? "de" : "en";
}
function x(t) {
  return t === "de" ? Fe : ze;
}
function re(t) {
  if (t == null || !Number.isFinite(t))
    return "--:--";
  const e = Math.max(0, Math.floor(t)), s = Math.floor(e / 60), i = e % 60;
  return `${String(s).padStart(2, "0")}:${String(i).padStart(2, "0")}`;
}
function ae(t) {
  const e = Math.max(0, Math.ceil(t));
  if (e < 60) return `${e}s`;
  const s = Math.floor(e / 60), i = e % 60;
  return i > 0 ? `${s}m ${i}s` : `${s}m`;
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
`;
var Ge = Object.defineProperty, We = Object.getOwnPropertyDescriptor, b = (t, e, s, i) => {
  for (var r = i > 1 ? void 0 : i ? We(e, s) : e, a = t.length - 1, n; a >= 0; a--)
    (n = t[a]) && (r = (i ? n(e, s, r) : n(r)) || r);
  return i && r && Ge(e, s, r), r;
};
const ne = "ma_dj_guest_token_v1", oe = "ma_dj_guest_party_v1", de = "ma_dj_guest_ha_v1", le = "ma_dj_guest_lang_v1";
let h = class extends P {
  constructor() {
    super(...arguments), this._lang = "en", this._status = "loading", this._errorMessage = null, this._state = null, this._sseConnected = !1, this._activeTab = "search", this._query = "", this._searching = !1, this._searchResults = [], this._skipping = !1, this._toast = null, this._nowMs = Date.now(), this._reqCooldown = 0, this._skipCooldown = 0, this._apiBase = "", this._partyToken = "", this._guestToken = "", this._eventSource = null, this._pollTimer = null, this._tickTimer = null, this._toastTimer = null, this._lastSseActivityAtMs = 0, this._lastFetchAtMs = 0, this._onWakeResume = () => {
      if (document.hidden || this._status !== "ready") return;
      this._fetchState();
      const t = Date.now() - this._lastSseActivityAtMs > 18e3, e = !this._eventSource || this._eventSource.readyState === EventSource.CLOSED;
      (t || e) && this._openEventSource();
    };
  }
  connectedCallback() {
    super.connectedCallback();
    const t = sessionStorage.getItem(le);
    this._lang = t === "de" || t === "en" ? t : qe(void 0, typeof navigator < "u" ? navigator.language : "en"), this._tickTimer = window.setInterval(() => {
      this._nowMs = Date.now(), this._reqCooldown > 0 && (this._reqCooldown = Math.max(0, this._reqCooldown - 1)), this._skipCooldown > 0 && (this._skipCooldown = Math.max(0, this._skipCooldown - 1));
    }, 1e3), window.addEventListener("online", this._onWakeResume), window.addEventListener("focus", this._onWakeResume), document.addEventListener("visibilitychange", this._onWakeResume), this._bootstrap();
  }
  disconnectedCallback() {
    window.removeEventListener("online", this._onWakeResume), window.removeEventListener("focus", this._onWakeResume), document.removeEventListener("visibilitychange", this._onWakeResume), this._closeStreams(), this._tickTimer !== null && (window.clearInterval(this._tickTimer), this._tickTimer = null), this._toastTimer !== null && (window.clearTimeout(this._toastTimer), this._toastTimer = null), super.disconnectedCallback();
  }
  _closeStreams() {
    this._eventSource && (this._eventSource.close(), this._eventSource = null), this._pollTimer !== null && (window.clearInterval(this._pollTimer), this._pollTimer = null);
  }
  _showToast(t, e = "ok") {
    this._toastTimer !== null && window.clearTimeout(this._toastTimer), this._toast = { msg: t, kind: e }, this._toastTimer = window.setTimeout(() => {
      this._toast = null, this._toastTimer = null;
    }, 4500);
  }
  _toggleLang() {
    this._lang = this._lang === "de" ? "en" : "de", sessionStorage.setItem(le, this._lang);
  }
  _applyState(t) {
    this._state = t, this._reqCooldown = t.cooldowns?.request_retry_after ?? 0, this._skipCooldown = t.cooldowns?.skip_retry_after ?? 0, t.active || (this._status = "ended", this._closeStreams());
  }
  _resolveImg(t) {
    return t ? t.startsWith("/") && this._apiBase ? `${this._apiBase}${t}` : t : null;
  }
  _authHeaders() {
    const t = {};
    return this._partyToken && (t["X-Party-Token"] = this._partyToken), this._guestToken && (t["X-Guest-Token"] = this._guestToken), t;
  }
  async _bootstrap() {
    this._status = "loading", this._errorMessage = null;
    const t = new URLSearchParams(window.location.search), e = this.getAttribute("data-same-origin") === "true", s = t.get("token")?.trim() || "", i = t.get("ha")?.trim() || "";
    if (s ? (this._partyToken = s, sessionStorage.setItem(oe, s)) : this._partyToken = sessionStorage.getItem(oe) || "", i && /^https:\/\//i.test(i))
      try {
        this._apiBase = new URL(i).origin, sessionStorage.setItem(de, this._apiBase);
      } catch {
      }
    else e ? this._apiBase = "" : this._apiBase = sessionStorage.getItem(de) || "";
    if (this._guestToken = sessionStorage.getItem(ne) || "", !this._partyToken) {
      this._status = "ended";
      return;
    }
    try {
      const r = await fetch(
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
      if (r.status === 401 || r.status === 403) {
        this._status = "ended";
        return;
      }
      if (!r.ok) {
        const n = await r.json().catch(() => ({}));
        this._errorMessage = String(n?.message || `HTTP ${r.status}`), this._status = "ended";
        return;
      }
      const a = await r.json();
      typeof a?.guest_token == "string" && a.guest_token && (this._guestToken = a.guest_token, sessionStorage.setItem(ne, this._guestToken)), a?.state && this._applyState(a.state), this._status = "ready", this._startEvents();
    } catch {
      this._errorMessage = x(this._lang).guestApp.endedDesc, this._status = "ended";
    }
  }
  _openEventSource() {
    this._eventSource && (this._eventSource.close(), this._eventSource = null);
    const t = new URLSearchParams();
    this._partyToken && t.set("token", this._partyToken), this._guestToken && t.set("guest_token", this._guestToken);
    const e = `${this._apiBase}/api/ma_dj/guest/events?${t.toString()}`;
    try {
      const s = new EventSource(e, { withCredentials: !0 });
      this._eventSource = s, s.onopen = () => {
        this._sseConnected = !0, this._lastSseActivityAtMs = Date.now();
      }, s.addEventListener("ping", () => {
        this._sseConnected = !0, this._lastSseActivityAtMs = Date.now();
      }), s.addEventListener("state", (i) => {
        const r = Date.now();
        this._sseConnected = !0, this._lastSseActivityAtMs = r, this._lastFetchAtMs = r;
        try {
          const a = JSON.parse(i.data);
          this._applyState(a);
        } catch {
        }
      }), s.addEventListener("session_ended", () => {
        this._sseConnected = !1, this._status = "ended", this._closeStreams();
      }), s.onerror = () => {
        this._sseConnected = !1;
      };
    } catch {
      this._sseConnected = !1;
    }
  }
  _startEvents() {
    this._closeStreams(), this._lastFetchAtMs = Date.now(), this._lastSseActivityAtMs = Date.now(), this._openEventSource(), this._pollTimer = window.setInterval(() => {
      if (this._status !== "ready") return;
      const t = Date.now(), e = !this._sseConnected || t - this._lastSseActivityAtMs > 22e3, s = t - this._lastFetchAtMs >= 1e4;
      (e || s) && this._fetchState(), e && (!this._eventSource || this._eventSource.readyState === EventSource.CLOSED || t - this._lastSseActivityAtMs > 22e3) && this._openEventSource();
    }, 3e3);
  }
  async _fetchState() {
    this._lastFetchAtMs = Date.now();
    try {
      const t = await fetch(`${this._apiBase}/api/ma_dj/guest/state`, {
        credentials: "include",
        headers: this._authHeaders()
      });
      if (t.status === 401 || t.status === 403) {
        this._status = "ended", this._closeStreams();
        return;
      }
      if (t.ok) {
        const e = await t.json();
        this._applyState(e);
      }
    } catch {
    }
  }
  async _onSearch(t) {
    t.preventDefault();
    const e = this._query.trim();
    if (e) {
      this._searching = !0;
      try {
        const s = await fetch(
          `${this._apiBase}/api/ma_dj/guest/search?q=${encodeURIComponent(e)}`,
          {
            credentials: "include",
            headers: this._authHeaders()
          }
        );
        if (s.status === 401 || s.status === 403) {
          this._status = "ended", this._closeStreams();
          return;
        }
        const i = await s.json();
        if (!s.ok) {
          this._showToast(String(i?.message || `HTTP ${s.status}`), "error");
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
  async _onRequest(t, e) {
    const s = x(this._lang).guestApp;
    try {
      const i = await fetch(`${this._apiBase}/api/ma_dj/guest/request`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...this._authHeaders()
        },
        body: JSON.stringify({
          uri: t.uri,
          action: e,
          title: t.title,
          artist: t.artist,
          image_url: t.image_url,
          duration: t.duration
        })
      }), r = await i.json().catch(() => ({}));
      if (i.status === 401) {
        this._status = "ended", this._closeStreams();
        return;
      }
      if (!i.ok) {
        typeof r?.retry_after == "number" && (this._reqCooldown = r.retry_after), this._showToast(
          i.status === 409 ? s.deckBLockedMsg : String(r?.message || `HTTP ${i.status}`),
          "error"
        );
        return;
      }
      switch (r?.status) {
        case "upvoted_existing":
          this._showToast(s.upvotedExistingMsg);
          break;
        case "already_in_inbox":
          this._showToast(s.alreadyInInboxMsg);
          break;
        case "pending_approval":
          this._showToast(s.pendingMsg);
          break;
        case "play_next":
          this._showToast(s.playNextMsg);
          break;
        case "loaded_deck_b":
          this._showToast(s.loadedDeckBMsg);
          break;
        default:
          this._showToast(s.addedMsg);
          break;
      }
      this._fetchState();
    } catch {
      this._showToast(s.offlineBanner, "error");
    }
  }
  async _onVote(t) {
    try {
      const e = await fetch(`${this._apiBase}/api/ma_dj/guest/vote`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...this._authHeaders()
        },
        body: JSON.stringify({ queue_item_id: t })
      });
      if (e.status === 401 || e.status === 403) {
        this._status = "ended", this._closeStreams();
        return;
      }
      e.ok && this._fetchState();
    } catch {
      this._showToast(x(this._lang).guestApp.offlineBanner, "error");
    }
  }
  async _onSkip() {
    const t = x(this._lang).guestApp;
    this._skipping = !0;
    try {
      const e = await fetch(`${this._apiBase}/api/ma_dj/guest/skip`, {
        method: "POST",
        credentials: "include",
        headers: this._authHeaders()
      }), s = await e.json().catch(() => ({}));
      if (e.status === 401) {
        this._status = "ended", this._closeStreams();
        return;
      }
      if (!e.ok) {
        typeof s?.retry_after == "number" && (this._skipCooldown = s.retry_after), this._showToast(String(s?.message || `HTTP ${e.status}`), "error");
        return;
      }
      s?.status === "accepted" ? this._showToast(t.skipping) : this._showToast(String(s?.status || "not_ready"), "error"), this._fetchState();
    } finally {
      window.setTimeout(() => {
        this._skipping = !1;
      }, 1500);
    }
  }
  render() {
    const t = x(this._lang).guestApp;
    if (this._status === "loading")
      return c`
        <div class="guest-shell">
          <div class="center-screen">
            <div style="font-size:32px;">🎧</div>
            <div>${t.loading}</div>
          </div>
        </div>
      `;
    if (this._status === "ended" || !this._state)
      return c`
        <div class="guest-shell">
          <div class="center-screen">
            <div class="center-card">
              <div style="font-size:34px;margin-bottom:8px;">🔒</div>
              <h2 style="margin:0 0 8px;">${t.endedTitle}</h2>
              <p style="margin:0 0 16px;color:var(--dj-text-muted);font-size:13px;">
                ${this._errorMessage || t.endedDesc}
              </p>
              <button class="act-btn primary" @click=${() => void this._bootstrap()}>
                ${t.retry}
              </button>
            </div>
          </div>
        </div>
      `;
    const e = this._state, s = e.permissions, i = e.deck_a, r = e.deck_b, a = this._resolveImg(i?.image_url), n = this._resolveImg(r?.image_url);
    let d = 0;
    if (i && i.duration && i.duration > 0) {
      const o = i.elapsed_time || 0, p = i.state === "playing" && i.elapsed_time_last_updated ? o + Math.max(0, this._nowMs / 1e3 - i.elapsed_time_last_updated) * (i.playback_speed || 1) : o;
      d = Math.min(100, Math.max(0, p / i.duration * 100));
    }
    return c`
      <div class="guest-shell">
        <header class="guest-header">
          <div class="party-brand">
            <span class="status-dot ${e.connected ? "live" : ""}"></span>
            <span class="party-title">${e.party_name}</span>
          </div>
          <button type="button" class="lang-btn" @click=${this._toggleLang}>
            ${this._lang === "de" ? "EN" : "DE"}
          </button>
        </header>

        ${e.connected ? l : c`<div class="toast error">${t.offlineBanner}</div>`}
        ${this._toast ? c`<div class="toast ${this._toast.kind === "error" ? "error" : ""}">${this._toast.msg}</div>` : l}

        <section class="now-card">
          <div class="section-kicker">● ${t.nowPlaying}</div>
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
              ` : c`<div style="color:var(--dj-text-muted);font-size:13px;">${t.emptyDeckA}</div>`}

          ${r ? c`
                <div class="up-next-box">
                  <div class="section-kicker amber">
                    ${t.upNext}
                    ${e.deck_b_locked ? ` · 🔒 ${t.deckBLockedHint}` : ""}
                  </div>
                  <div class="deck-row">
                    <div class="guest-cover sm">
                      ${n ? c`<img src=${n} alt=${r.title} />` : "♪"}
                    </div>
                    <div class="meta-col">
                      <div class="track-title" style="font-size:13px;">${r.title}</div>
                      <div class="track-artist">${r.artist}</div>
                    </div>
                  </div>
                </div>
              ` : l}

          ${s.guest_allow_skip ? c`
                <button
                  type="button"
                  class="skip-btn"
                  ?disabled=${this._skipping || this._skipCooldown > 0 || !i || !r}
                  @click=${() => void this._onSkip()}
                >
                  ${this._skipping ? t.skipping : this._skipCooldown > 0 ? t.skipCooldown(ae(this._skipCooldown)) : t.skipBtn}
                </button>
              ` : l}
        </section>

        <section class="tabs-card">
          <div class="tabs-bar">
            <button
              class="tab-btn ${this._activeTab === "search" ? "active" : ""}"
              @click=${() => this._activeTab = "search"}
            >
              🔍 ${t.tabSearch}
            </button>
            <button
              class="tab-btn ${this._activeTab === "queue" ? "active" : ""}"
              @click=${() => this._activeTab = "queue"}
            >
              🔥 ${t.tabQueue} (${e.queue_items.length})
            </button>
          </div>

          <div class="tabs-body">
            ${this._activeTab === "search" ? c`
                  <form class="search-form" @submit=${this._onSearch}>
                    <input
                      type="search"
                      placeholder=${t.searchPlaceholder}
                      .value=${this._query}
                      @input=${(o) => {
      this._query = o.target.value;
    }}
                    />
                    <button type="submit">
                      ${this._searching ? t.searching : t.searchBtn}
                    </button>
                  </form>
                  ${this._reqCooldown > 0 ? c`<div class="toast" style="border-color:var(--dj-deck-b);background:var(--dj-deck-b-dim);color:var(--dj-deck-b);">
                        ⏱ ${t.reqCooldown(ae(this._reqCooldown))}
                      </div>` : l}
                  ${this._searchResults.length === 0 ? c`<div style="padding:18px 8px;text-align:center;font-size:13px;color:var(--dj-text-muted);">
                        ${this._searching ? t.searching : this._query ? t.noResults : t.searchHint}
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
                                      ${o.duration ? ` · ${re(o.duration)}` : ""}
                                    </div>
                                  </div>
                                </div>
                                <div class="action-bar">
                                  ${s.guest_allow_queue_add ? c`<button
                                        type="button"
                                        class="act-btn primary"
                                        @click=${() => void this._onRequest(o, "add")}
                                      >
                                        ${s.guest_require_approval ? t.suggest : t.addQueue}
                                      </button>` : l}
                                  ${s.guest_allow_play_next ? c`<button
                                        type="button"
                                        class="act-btn"
                                        @click=${() => void this._onRequest(o, "play_next")}
                                      >
                                        ↑ ${t.playNext}
                                      </button>` : l}
                                  ${s.guest_allow_load_deck_b ? c`<button
                                        type="button"
                                        class="act-btn amber"
                                        ?disabled=${e.deck_b_locked}
                                        @click=${() => void this._onRequest(o, "load_deck_b")}
                                      >
                                        ${t.loadDeckB}
                                      </button>` : l}
                                </div>
                              </div>
                            `;
    })}
                        </div>
                      `}
                ` : e.queue_items.length === 0 ? c`<div style="padding:18px 8px;text-align:center;font-size:13px;color:var(--dj-text-muted);">
                    ${t.emptyQueue}
                  </div>` : c`
                    <div class="track-list">
                      ${e.queue_items.map((o) => {
      const p = this._resolveImg(o.image_url);
      return c`
                          <div class="item-card ${o.is_deck_b ? "deck-b" : ""}">
                            <div class="deck-row">
                              <div class="guest-cover sm">
                                ${p ? c`<img src=${p} alt=${o.title} />` : "♪"}
                              </div>
                              <div class="meta-col">
                                <div class="track-title" style="font-size:13px;">
                                  ${o.is_deck_b ? c`<span class="pill active-amber" style="padding:1px 5px;font-size:9px;margin-right:4px;">${t.deckBBadge}</span>` : l}
                                  ${o.pinned ? c`<span class="pill" style="padding:1px 5px;font-size:9px;margin-right:4px;">📌 ${t.pinnedBadge}</span>` : l}
                                  ${o.title}
                                </div>
                                <div class="track-artist">
                                  ${o.artist}
                                  ${o.duration ? ` · ${re(o.duration)}` : ""}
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
b([
  f()
], h.prototype, "_lang", 2);
b([
  f()
], h.prototype, "_status", 2);
b([
  f()
], h.prototype, "_errorMessage", 2);
b([
  f()
], h.prototype, "_state", 2);
b([
  f()
], h.prototype, "_sseConnected", 2);
b([
  f()
], h.prototype, "_activeTab", 2);
b([
  f()
], h.prototype, "_query", 2);
b([
  f()
], h.prototype, "_searching", 2);
b([
  f()
], h.prototype, "_searchResults", 2);
b([
  f()
], h.prototype, "_skipping", 2);
b([
  f()
], h.prototype, "_toast", 2);
b([
  f()
], h.prototype, "_nowMs", 2);
b([
  f()
], h.prototype, "_reqCooldown", 2);
b([
  f()
], h.prototype, "_skipCooldown", 2);
h = b([
  Ie("ma-dj-guest-app")
], h);
export {
  h as MaDjGuestApp
};
