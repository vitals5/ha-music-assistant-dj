/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const oe = globalThis, fe = oe.ShadowRoot && (oe.ShadyCSS === void 0 || oe.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, me = Symbol(), xe = /* @__PURE__ */ new WeakMap();
let Le = class {
  constructor(t, i, r) {
    if (this._$cssResult$ = !0, r !== me) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = i;
  }
  get styleSheet() {
    let t = this.o;
    const i = this.t;
    if (fe && t === void 0) {
      const r = i !== void 0 && i.length === 1;
      r && (t = xe.get(i)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), r && xe.set(i, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const ze = (e) => new Le(typeof e == "string" ? e : e + "", void 0, me), Y = (e, ...t) => {
  const i = e.length === 1 ? e[0] : t.reduce((r, s, a) => r + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + e[a + 1], e[0]);
  return new Le(i, e, me);
}, Ve = (e, t) => {
  if (fe) e.adoptedStyleSheets = t.map((i) => i instanceof CSSStyleSheet ? i : i.styleSheet);
  else for (const i of t) {
    const r = document.createElement("style"), s = oe.litNonce;
    s !== void 0 && r.setAttribute("nonce", s), r.textContent = i.cssText, e.appendChild(r);
  }
}, ke = fe ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((t) => {
  let i = "";
  for (const r of t.cssRules) i += r.cssText;
  return ze(i);
})(e) : e;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: He, defineProperty: Qe, getOwnPropertyDescriptor: Ge, getOwnPropertyNames: Ze, getOwnPropertySymbols: Ke, getPrototypeOf: Ye } = Object, ce = globalThis, ye = ce.trustedTypes, Je = ye ? ye.emptyScript : "", Xe = ce.reactiveElementPolyfillSupport, Q = (e, t) => e, ne = { toAttribute(e, t) {
  switch (t) {
    case Boolean:
      e = e ? Je : null;
      break;
    case Object:
    case Array:
      e = e == null ? e : JSON.stringify(e);
  }
  return e;
}, fromAttribute(e, t) {
  let i = e;
  switch (t) {
    case Boolean:
      i = e !== null;
      break;
    case Number:
      i = e === null ? null : Number(e);
      break;
    case Object:
    case Array:
      try {
        i = JSON.parse(e);
      } catch {
        i = null;
      }
  }
  return i;
} }, ge = (e, t) => !He(e, t), $e = { attribute: !0, type: String, converter: ne, reflect: !1, useDefault: !1, hasChanged: ge };
Symbol.metadata ??= Symbol("metadata"), ce.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
let O = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ??= []).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, i = $e) {
    if (i.state && (i.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((i = Object.create(i)).wrapped = !0), this.elementProperties.set(t, i), !i.noAccessor) {
      const r = Symbol(), s = this.getPropertyDescriptor(t, r, i);
      s !== void 0 && Qe(this.prototype, t, s);
    }
  }
  static getPropertyDescriptor(t, i, r) {
    const { get: s, set: a } = Ge(this.prototype, t) ?? { get() {
      return this[i];
    }, set(o) {
      this[i] = o;
    } };
    return { get: s, set(o) {
      const l = s?.call(this);
      a?.call(this, o), this.requestUpdate(t, l, r);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(t) {
    return this.elementProperties.get(t) ?? $e;
  }
  static _$Ei() {
    if (this.hasOwnProperty(Q("elementProperties"))) return;
    const t = Ye(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(Q("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(Q("properties"))) {
      const i = this.properties, r = [...Ze(i), ...Ke(i)];
      for (const s of r) this.createProperty(s, i[s]);
    }
    const t = this[Symbol.metadata];
    if (t !== null) {
      const i = litPropertyMetadata.get(t);
      if (i !== void 0) for (const [r, s] of i) this.elementProperties.set(r, s);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [i, r] of this.elementProperties) {
      const s = this._$Eu(i, r);
      s !== void 0 && this._$Eh.set(s, i);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(t) {
    const i = [];
    if (Array.isArray(t)) {
      const r = new Set(t.flat(1 / 0).reverse());
      for (const s of r) i.unshift(ke(s));
    } else t !== void 0 && i.push(ke(t));
    return i;
  }
  static _$Eu(t, i) {
    const r = i.attribute;
    return r === !1 ? void 0 : typeof r == "string" ? r : typeof t == "string" ? t.toLowerCase() : void 0;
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
    const t = /* @__PURE__ */ new Map(), i = this.constructor.elementProperties;
    for (const r of i.keys()) this.hasOwnProperty(r) && (t.set(r, this[r]), delete this[r]);
    t.size > 0 && (this._$Ep = t);
  }
  createRenderRoot() {
    const t = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return Ve(t, this.constructor.elementStyles), t;
  }
  connectedCallback() {
    this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((t) => t.hostConnected?.());
  }
  enableUpdating(t) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((t) => t.hostDisconnected?.());
  }
  attributeChangedCallback(t, i, r) {
    this._$AK(t, r);
  }
  _$ET(t, i) {
    const r = this.constructor.elementProperties.get(t), s = this.constructor._$Eu(t, r);
    if (s !== void 0 && r.reflect === !0) {
      const a = (r.converter?.toAttribute !== void 0 ? r.converter : ne).toAttribute(i, r.type);
      this._$Em = t, a == null ? this.removeAttribute(s) : this.setAttribute(s, a), this._$Em = null;
    }
  }
  _$AK(t, i) {
    const r = this.constructor, s = r._$Eh.get(t);
    if (s !== void 0 && this._$Em !== s) {
      const a = r.getPropertyOptions(s), o = typeof a.converter == "function" ? { fromAttribute: a.converter } : a.converter?.fromAttribute !== void 0 ? a.converter : ne;
      this._$Em = s;
      const l = o.fromAttribute(i, a.type);
      this[s] = l ?? this._$Ej?.get(s) ?? l, this._$Em = null;
    }
  }
  requestUpdate(t, i, r, s = !1, a) {
    if (t !== void 0) {
      const o = this.constructor;
      if (s === !1 && (a = this[t]), r ??= o.getPropertyOptions(t), !((r.hasChanged ?? ge)(a, i) || r.useDefault && r.reflect && a === this._$Ej?.get(t) && !this.hasAttribute(o._$Eu(t, r)))) return;
      this.C(t, i, r);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(t, i, { useDefault: r, reflect: s, wrapped: a }, o) {
    r && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(t) && (this._$Ej.set(t, o ?? i ?? this[t]), a !== !0 || o !== void 0) || (this._$AL.has(t) || (this.hasUpdated || r || (i = void 0), this._$AL.set(t, i)), s === !0 && this._$Em !== t && (this._$Eq ??= /* @__PURE__ */ new Set()).add(t));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (i) {
      Promise.reject(i);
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
      const r = this.constructor.elementProperties;
      if (r.size > 0) for (const [s, a] of r) {
        const { wrapped: o } = a, l = this[s];
        o !== !0 || this._$AL.has(s) || l === void 0 || this.C(s, void 0, a, l);
      }
    }
    let t = !1;
    const i = this._$AL;
    try {
      t = this.shouldUpdate(i), t ? (this.willUpdate(i), this._$EO?.forEach((r) => r.hostUpdate?.()), this.update(i)) : this._$EM();
    } catch (r) {
      throw t = !1, this._$EM(), r;
    }
    t && this._$AE(i);
  }
  willUpdate(t) {
  }
  _$AE(t) {
    this._$EO?.forEach((i) => i.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(t)), this.updated(t);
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
    this._$Eq &&= this._$Eq.forEach((i) => this._$ET(i, this[i])), this._$EM();
  }
  updated(t) {
  }
  firstUpdated(t) {
  }
};
O.elementStyles = [], O.shadowRootOptions = { mode: "open" }, O[Q("elementProperties")] = /* @__PURE__ */ new Map(), O[Q("finalized")] = /* @__PURE__ */ new Map(), Xe?.({ ReactiveElement: O }), (ce.reactiveElementVersions ??= []).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const _e = globalThis, Se = (e) => e, le = _e.trustedTypes, je = le ? le.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, Ne = "$lit$", I = `lit$${Math.random().toFixed(9).slice(2)}$`, Fe = "?" + I, et = `<${Fe}>`, F = document, G = () => F.createComment(""), Z = (e) => e === null || typeof e != "object" && typeof e != "function", ve = Array.isArray, tt = (e) => ve(e) || typeof e?.[Symbol.iterator] == "function", pe = `[ 	
\f\r]`, z = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Te = /-->/g, Ae = />/g, L = RegExp(`>|${pe}(?:([^\\s"'>=/]+)(${pe}*=${pe}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Pe = /'/g, Ce = /"/g, qe = /^(?:script|style|textarea|title)$/i, it = (e) => (t, ...i) => ({ _$litType$: e, strings: t, values: i }), d = it(1), R = Symbol.for("lit-noChange"), m = Symbol.for("lit-nothing"), Ee = /* @__PURE__ */ new WeakMap(), N = F.createTreeWalker(F, 129);
function Ue(e, t) {
  if (!ve(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return je !== void 0 ? je.createHTML(t) : t;
}
const rt = (e, t) => {
  const i = e.length - 1, r = [];
  let s, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = z;
  for (let l = 0; l < i; l++) {
    const n = e[l];
    let f, u, c = -1, w = 0;
    for (; w < n.length && (o.lastIndex = w, u = o.exec(n), u !== null); ) w = o.lastIndex, o === z ? u[1] === "!--" ? o = Te : u[1] !== void 0 ? o = Ae : u[2] !== void 0 ? (qe.test(u[2]) && (s = RegExp("</" + u[2], "g")), o = L) : u[3] !== void 0 && (o = L) : o === L ? u[0] === ">" ? (o = s ?? z, c = -1) : u[1] === void 0 ? c = -2 : (c = o.lastIndex - u[2].length, f = u[1], o = u[3] === void 0 ? L : u[3] === '"' ? Ce : Pe) : o === Ce || o === Pe ? o = L : o === Te || o === Ae ? o = z : (o = L, s = void 0);
    const v = o === L && e[l + 1].startsWith("/>") ? " " : "";
    a += o === z ? n + et : c >= 0 ? (r.push(f), n.slice(0, c) + Ne + n.slice(c) + I + v) : n + I + (c === -2 ? l : v);
  }
  return [Ue(e, a + (e[i] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
};
class K {
  constructor({ strings: t, _$litType$: i }, r) {
    let s;
    this.parts = [];
    let a = 0, o = 0;
    const l = t.length - 1, n = this.parts, [f, u] = rt(t, i);
    if (this.el = K.createElement(f, r), N.currentNode = this.el.content, i === 2 || i === 3) {
      const c = this.el.content.firstChild;
      c.replaceWith(...c.childNodes);
    }
    for (; (s = N.nextNode()) !== null && n.length < l; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const c of s.getAttributeNames()) if (c.endsWith(Ne)) {
          const w = u[o++], v = s.getAttribute(c).split(I), _ = /([.?@])?(.*)/.exec(w);
          n.push({ type: 1, index: a, name: _[2], strings: v, ctor: _[1] === "." ? at : _[1] === "?" ? ot : _[1] === "@" ? nt : ue }), s.removeAttribute(c);
        } else c.startsWith(I) && (n.push({ type: 6, index: a }), s.removeAttribute(c));
        if (qe.test(s.tagName)) {
          const c = s.textContent.split(I), w = c.length - 1;
          if (w > 0) {
            s.textContent = le ? le.emptyScript : "";
            for (let v = 0; v < w; v++) s.append(c[v], G()), N.nextNode(), n.push({ type: 2, index: ++a });
            s.append(c[w], G());
          }
        }
      } else if (s.nodeType === 8) if (s.data === Fe) n.push({ type: 2, index: a });
      else {
        let c = -1;
        for (; (c = s.data.indexOf(I, c + 1)) !== -1; ) n.push({ type: 7, index: a }), c += I.length - 1;
      }
      a++;
    }
  }
  static createElement(t, i) {
    const r = F.createElement("template");
    return r.innerHTML = t, r;
  }
}
function W(e, t, i = e, r) {
  if (t === R) return t;
  let s = r !== void 0 ? i._$Co?.[r] : i._$Cl;
  const a = Z(t) ? void 0 : t._$litDirective$;
  return s?.constructor !== a && (s?._$AO?.(!1), a === void 0 ? s = void 0 : (s = new a(e), s._$AT(e, i, r)), r !== void 0 ? (i._$Co ??= [])[r] = s : i._$Cl = s), s !== void 0 && (t = W(e, s._$AS(e, t.values), s, r)), t;
}
class st {
  constructor(t, i) {
    this._$AV = [], this._$AN = void 0, this._$AD = t, this._$AM = i;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t) {
    const { el: { content: i }, parts: r } = this._$AD, s = (t?.creationScope ?? F).importNode(i, !0);
    N.currentNode = s;
    let a = N.nextNode(), o = 0, l = 0, n = r[0];
    for (; n !== void 0; ) {
      if (o === n.index) {
        let f;
        n.type === 2 ? f = new J(a, a.nextSibling, this, t) : n.type === 1 ? f = new n.ctor(a, n.name, n.strings, this, t) : n.type === 6 && (f = new lt(a, this, t)), this._$AV.push(f), n = r[++l];
      }
      o !== n?.index && (a = N.nextNode(), o++);
    }
    return N.currentNode = F, s;
  }
  p(t) {
    let i = 0;
    for (const r of this._$AV) r !== void 0 && (r.strings !== void 0 ? (r._$AI(t, r, i), i += r.strings.length - 2) : r._$AI(t[i])), i++;
  }
}
class J {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t, i, r, s) {
    this.type = 2, this._$AH = m, this._$AN = void 0, this._$AA = t, this._$AB = i, this._$AM = r, this.options = s, this._$Cv = s?.isConnected ?? !0;
  }
  get parentNode() {
    let t = this._$AA.parentNode;
    const i = this._$AM;
    return i !== void 0 && t?.nodeType === 11 && (t = i.parentNode), t;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t, i = this) {
    t = W(this, t, i), Z(t) ? t === m || t == null || t === "" ? (this._$AH !== m && this._$AR(), this._$AH = m) : t !== this._$AH && t !== R && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : tt(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== m && Z(this._$AH) ? this._$AA.nextSibling.data = t : this.T(F.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    const { values: i, _$litType$: r } = t, s = typeof r == "number" ? this._$AC(t) : (r.el === void 0 && (r.el = K.createElement(Ue(r.h, r.h[0]), this.options)), r);
    if (this._$AH?._$AD === s) this._$AH.p(i);
    else {
      const a = new st(s, this), o = a.u(this.options);
      a.p(i), this.T(o), this._$AH = a;
    }
  }
  _$AC(t) {
    let i = Ee.get(t.strings);
    return i === void 0 && Ee.set(t.strings, i = new K(t)), i;
  }
  k(t) {
    ve(this._$AH) || (this._$AH = [], this._$AR());
    const i = this._$AH;
    let r, s = 0;
    for (const a of t) s === i.length ? i.push(r = new J(this.O(G()), this.O(G()), this, this.options)) : r = i[s], r._$AI(a), s++;
    s < i.length && (this._$AR(r && r._$AB.nextSibling, s), i.length = s);
  }
  _$AR(t = this._$AA.nextSibling, i) {
    for (this._$AP?.(!1, !0, i); t !== this._$AB; ) {
      const r = Se(t).nextSibling;
      Se(t).remove(), t = r;
    }
  }
  setConnected(t) {
    this._$AM === void 0 && (this._$Cv = t, this._$AP?.(t));
  }
}
class ue {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, i, r, s, a) {
    this.type = 1, this._$AH = m, this._$AN = void 0, this.element = t, this.name = i, this._$AM = s, this.options = a, r.length > 2 || r[0] !== "" || r[1] !== "" ? (this._$AH = Array(r.length - 1).fill(new String()), this.strings = r) : this._$AH = m;
  }
  _$AI(t, i = this, r, s) {
    const a = this.strings;
    let o = !1;
    if (a === void 0) t = W(this, t, i, 0), o = !Z(t) || t !== this._$AH && t !== R, o && (this._$AH = t);
    else {
      const l = t;
      let n, f;
      for (t = a[0], n = 0; n < a.length - 1; n++) f = W(this, l[r + n], i, n), f === R && (f = this._$AH[n]), o ||= !Z(f) || f !== this._$AH[n], f === m ? t = m : t !== m && (t += (f ?? "") + a[n + 1]), this._$AH[n] = f;
    }
    o && !s && this.j(t);
  }
  j(t) {
    t === m ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
}
class at extends ue {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === m ? void 0 : t;
  }
}
class ot extends ue {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== m);
  }
}
class nt extends ue {
  constructor(t, i, r, s, a) {
    super(t, i, r, s, a), this.type = 5;
  }
  _$AI(t, i = this) {
    if ((t = W(this, t, i, 0) ?? m) === R) return;
    const r = this._$AH, s = t === m && r !== m || t.capture !== r.capture || t.once !== r.once || t.passive !== r.passive, a = t !== m && (r === m || s);
    s && this.element.removeEventListener(this.name, this, r), a && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class lt {
  constructor(t, i, r) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = i, this.options = r;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    W(this, t);
  }
}
const dt = _e.litHtmlPolyfillSupport;
dt?.(K, J), (_e.litHtmlVersions ??= []).push("3.3.3");
const ct = (e, t, i) => {
  const r = i?.renderBefore ?? t;
  let s = r._$litPart$;
  if (s === void 0) {
    const a = i?.renderBefore ?? null;
    r._$litPart$ = s = new J(t.insertBefore(G(), a), a, void 0, i ?? {});
  }
  return s._$AI(e), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const be = globalThis;
class E extends O {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    const t = super.createRenderRoot();
    return this.renderOptions.renderBefore ??= t.firstChild, t;
  }
  update(t) {
    const i = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = ct(i, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(!0);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(!1);
  }
  render() {
    return R;
  }
}
E._$litElement$ = !0, E.finalized = !0, be.litElementHydrateSupport?.({ LitElement: E });
const ut = be.litElementPolyfillSupport;
ut?.({ LitElement: E });
(be.litElementVersions ??= []).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const X = (e) => (t, i) => {
  i !== void 0 ? i.addInitializer(() => {
    customElements.define(e, t);
  }) : customElements.define(e, t);
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const pt = { attribute: !0, type: String, converter: ne, reflect: !1, hasChanged: ge }, ht = (e = pt, t, i) => {
  const { kind: r, metadata: s } = i;
  let a = globalThis.litPropertyMetadata.get(s);
  if (a === void 0 && globalThis.litPropertyMetadata.set(s, a = /* @__PURE__ */ new Map()), r === "setter" && ((e = Object.create(e)).wrapped = !0), a.set(i.name, e), r === "accessor") {
    const { name: o } = i;
    return { set(l) {
      const n = t.get.call(this);
      t.set.call(this, l), this.requestUpdate(o, n, e, !0, l);
    }, init(l) {
      return l !== void 0 && this.C(o, void 0, e, l), l;
    } };
  }
  if (r === "setter") {
    const { name: o } = i;
    return function(l) {
      const n = this[o];
      t.call(this, l), this.requestUpdate(o, n, e, !0, l);
    };
  }
  throw Error("Unsupported decorator location: " + r);
};
function p(e) {
  return (t, i) => typeof i == "object" ? ht(e, t, i) : ((r, s, a) => {
    const o = s.hasOwnProperty(a);
    return s.constructor.createProperty(a, r), o ? Object.getOwnPropertyDescriptor(s, a) : void 0;
  })(e, t, i);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function h(e) {
  return p({ ...e, state: !0, attribute: !1 });
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ft = (e, t, i) => (i.configurable = !0, i.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(e, t, i), i);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function ee(e, t) {
  return (i, r, s) => {
    const a = (o) => o.renderRoot?.querySelector(e) ?? null;
    return ft(i, r, { get() {
      return a(this);
    } });
  };
}
const mt = {
  topBar: {
    menuAriaLabel: "Menü",
    selectPlayerAriaLabel: "Ziel-Player wählen",
    noPlayers: "Keine Flow-Player verfügbar",
    djMode: "DJ-Modus",
    on: "AN",
    off: "AUS",
    limiterTitle: "Flow Master Limiter",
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
    bannerCrossfading: "🌊 CROSSFADE LÄUFT",
    remainingShort: (e) => `NOCH ${e}s`,
    bannerAutoCrossfadeIn: "⏱ AUTO-CROSSFADE IN",
    warnSkipCrossfade: "⚠ Skip-Crossfade: AUS – aktivieren",
    warnQueueCrossfade: "⚠ Queue-Crossfade: AUS – aktivieren",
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
    muteBtn: "🔊 MUTE"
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
    tabSearch: "Suche & Playlists",
    emptyQueue: "Keine kommenden Tracks in der Warteschlange.",
    dragBanner: (e) => `Verschieben → Position #${e} (oben/unten am Rand halten zum schnellen Scrollen)`,
    dragHandleTitle: "Ziehen zum Umsortieren (am Rand schnell scrollen)",
    unknownArtist: "Unbekannt",
    loadDeckBTitle: "In Deck B zum Vorhören & Cue setzen laden (ändert Queue nicht)",
    loadDeckB: "In Deck B",
    playNextTitle: "Direkt nach dem aktuellen Song einreihen",
    playNext: "↑ Als Nächstes",
    removeTitle: "Aus Warteschlange entfernen",
    removeAriaLabel: "Entfernen",
    searchPlaceholder: "Track oder Interpret über alle MA-Provider suchen…",
    searching: "Suche…",
    search: "Suchen",
    loadingResults: "Ergebnisse werden geladen…",
    emptySearchHint: "Suche starten oder eine Playlist oben auswählen.",
    searchLoadDeckBTitle: "Direkt nach dem aktuellen Song einreihen und in Deck B laden",
    searchLoadDeckB: "In Deck B (Next)",
    searchAddQueueTitle: "Hinten an die Warteschlange anhängen",
    searchAddQueue: "+ Warteschlange"
  }
}, gt = {
  topBar: {
    menuAriaLabel: "Menu",
    selectPlayerAriaLabel: "Select target player",
    noPlayers: "No flow players available",
    djMode: "DJ Mode",
    on: "ON",
    off: "OFF",
    limiterTitle: "Flow Master Limiter",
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
    bannerCrossfading: "🌊 CROSSFADING",
    remainingShort: (e) => `${e}s LEFT`,
    bannerAutoCrossfadeIn: "⏱ AUTO-CROSSFADE IN",
    warnSkipCrossfade: "⚠ Skip Crossfade: OFF – Enable",
    warnQueueCrossfade: "⚠ Queue Crossfade: OFF – Enable",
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
    muteBtn: "🔊 MUTE"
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
    tabSearch: "Search & Playlists",
    emptyQueue: "No upcoming tracks in queue.",
    dragBanner: (e) => `Move → Position #${e} (hold near top/bottom edge to fast-scroll)`,
    dragHandleTitle: "Drag to reorder (hold near edge to fast-scroll)",
    unknownArtist: "Unknown",
    loadDeckBTitle: "Load into Deck B for preview & cueing (does not change queue)",
    loadDeckB: "Load Deck B",
    playNextTitle: "Move directly after the current track",
    playNext: "↑ Play Next",
    removeTitle: "Remove from queue",
    removeAriaLabel: "Remove",
    searchPlaceholder: "Search tracks or artists across all MA providers…",
    searching: "Searching…",
    search: "Search",
    loadingResults: "Loading results…",
    emptySearchHint: "Start a search or select a playlist above.",
    searchLoadDeckBTitle: "Queue directly after current track and load into Deck B",
    searchLoadDeckB: "Load Deck B (Next)",
    searchAddQueueTitle: "Append to end of queue",
    searchAddQueue: "+ Add to Queue"
  }
};
function _t(e, t) {
  const i = typeof e == "string" ? e.trim() : "", r = typeof t == "string" ? t.trim() : "";
  return (i || r).toLowerCase().startsWith("de") ? "de" : "en";
}
function $(e) {
  return e === "de" ? mt : gt;
}
const vt = 3, bt = 15, wt = 15, H = 30;
function xt(e) {
  return Number.isFinite(e) ? Math.max(vt, Math.min(bt, Math.round(e))) : 8;
}
function ie(e) {
  return Number.isFinite(e) ? Math.max(0, Math.min(100, Math.round(e))) : 0;
}
function B(e) {
  if (e == null || !Number.isFinite(e))
    return "--:--";
  const t = Math.max(0, Math.floor(e)), i = Math.floor(t / 60), r = t % 60;
  return `${String(i).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}
function kt(e) {
  if (e == null || !Number.isFinite(e))
    return "--:--";
  const t = Math.max(0, Math.ceil(e)), i = Math.floor(t / 60), r = t % 60;
  return `-${String(i).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}
function he(e) {
  if (e == null || !Number.isFinite(e))
    return "--:--.-";
  const t = Math.max(0, Math.round(e * 10) / 10), i = Math.floor(t / 60), r = Math.floor(t % 60), s = Math.round((t - Math.floor(t)) * 10);
  return s === 10 ? `${i}:${String(r + 1).padStart(2, "0")}.0` : `${i}:${String(r).padStart(2, "0")}.${s}`;
}
function De(e, t, i) {
  const r = i != null && Number.isFinite(i) && i > 5 ? i - 4 : i != null && Number.isFinite(i) && i > 1 ? i - 1 : Math.max(0, e + Math.max(0, t)), s = Math.max(0, Math.min(r, e + t));
  return Math.round(s * 10) / 10;
}
function yt(e, t = 48) {
  const i = e.length;
  if (i === 0 || t <= 0) return [];
  const r = Math.min(t, i), s = [];
  let a = 0;
  for (let o = 0; o < r; o += 1) {
    const l = Math.floor(o * i / r), n = Math.max(l + 1, Math.floor((o + 1) * i / r));
    let f = 0, u = 0;
    for (let w = l; w < n && w < i; w += 1) {
      const v = e[w];
      f += v * v, u += 1;
    }
    const c = u > 0 ? Math.sqrt(f / u) : 0;
    s.push(c), c > a && (a = c);
  }
  return s.map((o) => {
    if (a <= 0) return 0.06;
    const l = Math.max(0.06, Math.min(1, o / a));
    return Math.round(l * 1e3) / 1e3;
  });
}
function $t(e, t = "de") {
  const i = $(t).flowStatus;
  switch (e) {
    case "accepted":
      return null;
    case "already_buffered":
      return {
        status: "already_buffered",
        kind: "info",
        message: i.already_buffered
      };
    case "source_changed":
      return {
        status: "source_changed",
        kind: "warn",
        message: i.source_changed
      };
    case "busy":
      return {
        status: "busy",
        kind: "warn",
        message: i.busy
      };
    case "not_ready":
      return {
        status: "not_ready",
        kind: "warn",
        message: i.not_ready
      };
    case "unavailable":
      return {
        status: "unavailable",
        kind: "error",
        message: i.unavailable
      };
    case "invalid_cue":
      return {
        status: "invalid_cue",
        kind: "error",
        message: i.invalid_cue
      };
    case "not_mixable":
      return {
        status: "not_mixable",
        kind: "error",
        message: i.not_mixable
      };
    default:
      return {
        status: "error",
        kind: "error",
        message: i.fallback
      };
  }
}
function re(e, t, i = 2) {
  const r = Number.isFinite(e) ? Math.max(0, e) : 0;
  if (r <= i) return 0;
  let s = Math.floor(r) - i;
  return t != null && Number.isFinite(t) && t > 5 && (s = Math.min(s, Math.max(0, Math.floor(t) - 5))), Math.max(0, s);
}
function q(e, t, i) {
  return i !== null && Number.isFinite(i) && i > 0 && e >= t && e < t + i - 0.1;
}
function St(e, t) {
  if (!e || !Number.isFinite(e.durationSec) || e.durationSec <= 0)
    return { active: !1, remainingSec: 0, progressPct: 0 };
  const i = Math.max(0, (t - e.startedAtMs) / 1e3), r = Math.max(0, e.durationSec - i);
  return {
    active: r > 0,
    remainingSec: r,
    progressPct: Math.min(100, i / e.durationSec * 100)
  };
}
function Oe(e, t, i = "de") {
  if (e == null || t === null || t === void 0 || !Number.isFinite(e) || !Number.isFinite(t) || e <= 0 || t <= 0)
    return {
      tier: "neutral",
      deltaPct: null,
      formattedDelta: "N/A",
      recommendedPreset: null,
      label: $(i).bpm.missing,
      syncCapable: !1,
      normalizedBpmB: null
    };
  const r = [t, t * 2, t / 2];
  let s = r[0], a = Math.abs(e - s);
  for (const c of r.slice(1)) {
    const w = Math.abs(e - c);
    w < a && (a = w, s = c);
  }
  const o = (s - e) / e * 100, l = Math.abs(s - e) / e, n = Math.round(o * 10) / 10, u = `${n > 0 ? "+" : ""}${n.toFixed(1)}%`;
  return l <= 0.12 ? {
    tier: "green",
    deltaPct: n,
    formattedDelta: u,
    recommendedPreset: "club_bass_swap",
    label: "Bass-Swap",
    syncCapable: l <= 0.06,
    normalizedBpmB: s
  } : l <= 0.2 ? {
    tier: "yellow",
    deltaPct: n,
    formattedDelta: u,
    recommendedPreset: "echo_out",
    label: "Echo-Out",
    syncCapable: !1,
    normalizedBpmB: s
  } : {
    tier: "red",
    deltaPct: n,
    formattedDelta: u,
    recommendedPreset: "quick_cut",
    label: "Quick-Cut",
    syncCapable: !1,
    normalizedBpmB: s
  };
}
function Re(e, t = Date.now()) {
  if (!e) return 0;
  const i = Number.isFinite(e.elapsed_time) ? e.elapsed_time : 0;
  if (e.state !== "playing")
    return Math.max(0, i);
  const r = (e.elapsed_time_last_updated || t / 1e3) * 1e3, s = Math.max(0, (t - r) / 1e3), a = Number.isFinite(e.playback_speed) && e.playback_speed > 0 ? e.playback_speed : 1, o = i + s * a;
  return e.duration && e.duration > 0 ? Math.min(e.duration, Math.max(0, o)) : Math.max(0, o);
}
function jt(e, t) {
  return t === "playing" && e !== null && e !== void 0 && Number.isFinite(e) && e <= wt;
}
function M(e) {
  return !e || e.is_seekable === !1 ? !1 : e.duration !== null && e.duration !== void 0 && e.duration > 0;
}
function se(e, t) {
  if (!e) return null;
  if (t) {
    const i = e.queue_items.find((r) => r.queue_item_id === t);
    if (i) return i;
    if (e.deck_b_default?.queue_item_id === t)
      return e.deck_b_default;
  }
  return e.deck_b_default ?? e.queue_items[0] ?? null;
}
function de(e) {
  return e == null || !Number.isFinite(e) || e <= 0 ? "-- BPM" : `${e.toFixed(1)} BPM`;
}
function T(e) {
  return !e || typeof e != "string" ? !1 : e.startsWith("/api/ma_dj/") ? e.includes("authSig=") : !0;
}
function Tt(e) {
  const t = new TextEncoder().encode(e);
  let i = "";
  for (let r = 0; r < t.length; r += 1)
    i += String.fromCharCode(t[r]);
  return btoa(i).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
const te = Y`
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
var At = Object.defineProperty, Pt = Object.getOwnPropertyDescriptor, D = (e, t, i, r) => {
  for (var s = r > 1 ? void 0 : r ? Pt(t, i) : t, a = e.length - 1, o; a >= 0; a--)
    (o = e[a]) && (s = (r ? o(t, i, s) : o(s)) || s);
  return r && s && At(t, i, s), s;
};
let C = class extends E {
  constructor() {
    super(...arguments), this.lang = "de", this.deck = null, this.imageUrl = null, this.crossfadeDuration = 8, this.nowMs = Date.now(), this._seekDragging = !1, this._seekPreviewSec = null;
  }
  _onPlayPause() {
    this.dispatchEvent(new CustomEvent("transport", { detail: "play_pause", bubbles: !0, composed: !0 }));
  }
  _calcSeekPosition(e) {
    const t = this.deck?.duration;
    if (!this.deck?.is_seekable || !t || t <= 0 || !this._phaseBarEl)
      return null;
    const i = this._phaseBarEl.getBoundingClientRect();
    if (i.width <= 0) return null;
    const r = Math.max(0, Math.min(1, (e - i.left) / i.width));
    return Math.round(r * t);
  }
  _onSeekPointerDown(e) {
    if (!this.deck?.is_seekable) return;
    const t = this._calcSeekPosition(e.clientX);
    t !== null && (this._seekDragging = !0, this._seekPreviewSec = t, e.currentTarget.setPointerCapture(e.pointerId));
  }
  _onSeekPointerMove(e) {
    if (!this._seekDragging) return;
    const t = this._calcSeekPosition(e.clientX);
    t !== null && (this._seekPreviewSec = t);
  }
  _onSeekPointerUp(e) {
    if (!this._seekDragging) return;
    this._seekDragging = !1;
    const t = this._calcSeekPosition(e.clientX) ?? this._seekPreviewSec;
    this._seekPreviewSec = null, t !== null && this.dispatchEvent(new CustomEvent("seek", { detail: t, bubbles: !0, composed: !0 }));
  }
  render() {
    const e = $(this.lang).deckLive, t = this.deck;
    if (!t)
      return d`
        <section class="deck-card deck-a">
          <div class="deck-top">
            <span class="deck-label">DECK A · LIVE</span>
            <span class="pill">IDLE</span>
          </div>
          <div class="empty-state">${e.empty}</div>
        </section>
      `;
    const i = Re(t, this.nowMs), r = t.duration && t.duration > 0 ? t.duration : null, s = r !== null ? Math.max(0, r - i) : null, a = jt(s, t.state), o = this._seekDragging && this._seekPreviewSec !== null ? this._seekPreviewSec : i, l = r !== null ? Math.min(100, o / r * 100) : 0, n = r !== null && t.is_seekable ? Math.min(40, this.crossfadeDuration / r * 100) : 0, f = t.state === "playing", u = T(this.imageUrl) ? this.imageUrl : T(t.image_url) ? t.image_url : null;
    return d`
      <section class="deck-card deck-a">
        <div class="deck-top">
          <span class="deck-label">DECK A · ON AIR / LIVE</span>
          <div style="display:flex;align-items:center;gap:6px;">
            <span class="pill ${f ? "on-air" : ""}">
              ${f ? "● ON AIR" : t.state.toUpperCase()}
            </span>
            <button class="transport-btn" @click=${this._onPlayPause} title=${e.playPauseTitle}>
              ${f ? "❚❚" : "▶"}
            </button>
          </div>
        </div>

        <div class="track-header">
          <div class="cover">
            ${u ? d`<img src=${u} alt=${t.title} />` : "♫"}
          </div>
          <div class="track-meta">
            <div class="track-title" title=${t.title}>${t.title}</div>
            <div class="track-artist" title=${t.artist}>${t.artist || e.unknownArtist}</div>
            <div class="badges-row">
              <span class="bpm-badge">${de(t.bpm)}</span>
              ${t.camelot_key ? d`<span class="key-badge">${t.camelot_key}</span>` : m}
              ${t.is_seekable ? m : d`<span class="pill active-amber">LIVE STREAM</span>`}
            </div>
          </div>
        </div>

        <div class="time-display">
          <div>
            <div class="elapsed-label">${e.remaining}</div>
            <div class="remaining ${a ? "warning" : ""}">
              ${kt(s)}
            </div>
          </div>
          <div class="elapsed-block">
            <span class="elapsed-label">${e.elapsed}</span>
            <span class="elapsed-val">
              ${B(i)} / ${B(r)}
            </span>
            ${t.seek_offset > 0.5 ? d`<span class="offset-note">Offset +${t.seek_offset.toFixed(1)}s</span>` : m}
          </div>
        </div>

        <div class="phase-bar-wrap">
          <div
            class="phase-bar ${t.is_seekable ? "seekable" : ""}"
            aria-label=${e.phaseBarAriaLabel}
            title=${t.is_seekable ? e.seekTooltip : e.liveNotSeekableTooltip}
            @pointerdown=${this._onSeekPointerDown}
            @pointermove=${this._onSeekPointerMove}
            @pointerup=${this._onSeekPointerUp}
            @pointercancel=${() => {
      this._seekDragging = !1, this._seekPreviewSec = null;
    }}
          >
            <div class="progress-fill" style="width: ${l.toFixed(2)}%"></div>
            ${n > 0 ? d`<div
                  class="outro-zone"
                  style="width: ${n.toFixed(2)}%"
                  title=${e.outroZoneTitle(this.crossfadeDuration)}
                ></div>` : m}
            <div class="playhead" style="left: ${l.toFixed(2)}%"></div>
            ${this._seekDragging && this._seekPreviewSec !== null ? d`<span
                  class="seek-preview-label"
                  style="left: ${Math.max(10, Math.min(90, l)).toFixed(2)}%"
                >${B(this._seekPreviewSec)}</span>` : m}
          </div>
          <div class="phase-legend">
            <span>${t.is_seekable ? e.tapDragToSeek : "LIVE"}</span>
            <span>${n > 0 ? e.outroZoneLegend(this.crossfadeDuration) : "LIVE"}</span>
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
C.styles = [
  te,
  Y`
      :host {
        display: block;
        min-height: 0;
        min-width: 0;
        max-width: 100%;
      }

      .deck-top {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        min-width: 0;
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
        white-space: normal;
        overflow: hidden;
        overflow-wrap: anywhere;
        word-break: break-word;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
      }

      .track-artist {
        font-size: 13px;
        color: var(--dj-text-muted);
        white-space: normal;
        overflow: hidden;
        overflow-wrap: anywhere;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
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
        flex-wrap: wrap;
        align-items: flex-end;
        justify-content: space-between;
        gap: 12px;
        min-width: 0;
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
        flex-wrap: wrap;
        justify-content: space-between;
        gap: 6px;
        font-family: var(--dj-mono);
        font-size: 10px;
        color: var(--dj-text-muted);
      }

      @media (max-width: 480px) {
        .remaining {
          font-size: 32px;
        }

        .elapsed-val {
          font-size: 14px;
        }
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
D([
  p({ type: String })
], C.prototype, "lang", 2);
D([
  p({ type: Object })
], C.prototype, "deck", 2);
D([
  p({ type: String })
], C.prototype, "imageUrl", 2);
D([
  p({ type: Number })
], C.prototype, "crossfadeDuration", 2);
D([
  p({ type: Number })
], C.prototype, "nowMs", 2);
D([
  h()
], C.prototype, "_seekDragging", 2);
D([
  h()
], C.prototype, "_seekPreviewSec", 2);
D([
  ee(".phase-bar")
], C.prototype, "_phaseBarEl", 2);
C = D([
  X("ma-dj-deck-live")
], C);
var Ct = Object.defineProperty, Et = Object.getOwnPropertyDescriptor, y = (e, t, i, r) => {
  for (var s = r > 1 ? void 0 : r ? Et(t, i) : t, a = e.length - 1, o; a >= 0; a--)
    (o = e[a]) && (s = (r ? o(t, i, s) : o(s)) || s);
  return r && s && Ct(t, i, s), s;
};
let x = class extends E {
  constructor() {
    super(...arguments), this.lang = "de", this.track = null, this.deckABpm = null, this.imageUrl = null, this.previewUrl = null, this.previewWindowStart = 0, this.previewRequestToken = 0, this.waveform = null, this.cuePosition = null, this.alreadyBuffered = !1, this._previewPlaying = !1, this._previewLoading = !1, this._previewTime = 0, this._previewVolume = 0.85, this._previewError = null, this._audioDuration = null, this._windowStartSec = 0, this._localWaveform = null, this._isDragging = !1, this._loadedTrackId = null, this._pendingSeekTime = null, this._desiredTargetTime = null, this._wasPlayingBeforeDrag = !1, this._audioCtx = null, this._gainNode = null, this._sourceNode = null, this._decodedBuffer = null, this._decodedForUrl = null, this._fetchAbort = null, this._playStartCtxTime = 0, this._playStartOffset = 0, this._rafId = null, this._useHtmlAudioFallback = !1, this._tickWebAudio = () => {
      if (!this._previewPlaying || !this._audioCtx || !this._decodedBuffer) {
        this._rafId = null;
        return;
      }
      if (!this._isDragging) {
        const e = Math.max(0, this._audioCtx.currentTime - this._playStartCtxTime);
        this._previewTime = Math.min(
          this._windowStartSec + this._decodedBuffer.duration,
          this._windowStartSec + this._playStartOffset + e
        );
      }
      this._rafId = window.requestAnimationFrame(this._tickWebAudio);
    };
  }
  updated(e) {
    if (e.has("track")) {
      const t = this.track?.queue_item_id ?? null;
      t !== this._loadedTrackId && (this._loadedTrackId = t, this.stopPreview(), this._previewTime = 0, this._previewError = null, this._audioDuration = null, this._windowStartSec = 0, this._pendingSeekTime = null, this._desiredTargetTime = null, this._wasPlayingBeforeDrag = !1, this._decodedBuffer = null, this._decodedForUrl = null, this._localWaveform = null, this._useHtmlAudioFallback = !1, this._audioEl && (this._audioEl.removeAttribute("src"), this._audioEl.load()));
    }
    (e.has("previewUrl") || e.has("previewRequestToken")) && (this._previewLoading || this._previewPlaying) && T(this.previewUrl) && (this._useHtmlAudioFallback ? (this._windowStartSec = this.previewWindowStart, this._startHtmlAudioFallback(this.previewUrl)) : this._decodedForUrl !== this.previewUrl && this._loadAndStartPreview());
  }
  disconnectedCallback() {
    this.stopPreview(), this._audioCtx && (this._audioCtx.close().catch(() => {
    }), this._audioCtx = null, this._gainNode = null), super.disconnectedCallback();
  }
  _ensureAudioContext() {
    const e = window.AudioContext || window.webkitAudioContext;
    return e ? (this._audioCtx || (this._audioCtx = new e(), this._gainNode = this._audioCtx.createGain(), this._gainNode.gain.value = this._previewVolume, this._gainNode.connect(this._audioCtx.destination)), this._audioCtx.state === "suspended" && this._audioCtx.resume().catch(() => {
    }), this._audioCtx) : null;
  }
  _stopSourceNode() {
    if (this._rafId !== null && (window.cancelAnimationFrame(this._rafId), this._rafId = null), this._sourceNode) {
      this._sourceNode.onended = null;
      try {
        this._sourceNode.stop();
      } catch {
      }
      try {
        this._sourceNode.disconnect();
      } catch {
      }
      this._sourceNode = null;
    }
  }
  _requestPreviewWindow(e, t) {
    if (!this.track) return;
    this._fetchAbort && (this._fetchAbort.abort(), this._fetchAbort = null), this._stopSourceNode(), this._audioEl && (this._audioEl.pause(), (this._audioEl.hasAttribute("src") || this._audioEl.src) && (this._audioEl.removeAttribute("src"), this._audioEl.load())), this._desiredTargetTime = t, this._previewTime = t, this._previewLoading = !0, this._previewPlaying = !1, this._previewError = null;
    const i = {
      track: this.track,
      start: Math.max(0, Math.floor(e)),
      duration: H,
      targetTime: t
    };
    this.dispatchEvent(
      new CustomEvent("request-preview", { detail: i, bubbles: !0, composed: !0 })
    );
  }
  _startBufferAt(e) {
    const t = this._audioCtx, i = this._gainNode, r = this._decodedBuffer;
    if (!t || !i || !r) return;
    this._stopSourceNode(), t.state === "suspended" && t.resume().catch(() => {
    });
    const s = Math.max(0, r.duration - 0.05), a = Math.max(0, Math.min(e - this._windowStartSec, s)), o = t.createBufferSource();
    o.buffer = r, o.connect(i), o.onended = () => {
      if (this._sourceNode === o) {
        this._sourceNode = null, this._rafId !== null && (window.cancelAnimationFrame(this._rafId), this._rafId = null);
        const l = this._windowStartSec + r.duration;
        this._previewTime = l;
        const n = this.track?.duration ?? null;
        if (this.track && M(this.track) && n !== null && l < n - 1 && !document.hidden) {
          this._requestPreviewWindow(Math.floor(l), l);
          return;
        }
        this._previewPlaying = !1;
      }
    }, this._sourceNode = o, this._playStartCtxTime = t.currentTime, this._playStartOffset = a, this._previewTime = this._windowStartSec + a, this._previewPlaying = !0, o.start(0, a), this._rafId = window.requestAnimationFrame(this._tickWebAudio);
  }
  _startHtmlAudioFallback(e) {
    const t = this._audioEl;
    if (!t) return;
    (!t.src || !t.src.includes(e)) && (t.src = e), t.volume = this._previewVolume;
    const i = this._desiredTargetTime ?? this._previewTime;
    this._desiredTargetTime = null, M(this.track) && i > this._windowStartSec && this._applyAudioSeek(i), this._previewLoading = !1, this._previewPlaying = !0, t.play().catch((r) => {
      this._previewError = this._formatPlayError(r), this._previewPlaying = !1;
    });
  }
  async _loadAndStartPreview() {
    const e = this.previewUrl, t = this._loadedTrackId;
    if (!T(e)) return;
    const i = this._ensureAudioContext();
    if (!i) {
      this._useHtmlAudioFallback = !0, this._windowStartSec = this.previewWindowStart, this._startHtmlAudioFallback(e);
      return;
    }
    if (this._decodedBuffer && this._decodedForUrl === e) {
      this._previewLoading = !1;
      const s = this._desiredTargetTime ?? this._previewTime;
      this._desiredTargetTime = null;
      const a = q(s, this._windowStartSec, this._decodedBuffer.duration) ? s : this._windowStartSec;
      this._startBufferAt(a);
      return;
    }
    this._fetchAbort && (this._fetchAbort.abort(), this._fetchAbort = null);
    const r = new AbortController();
    this._fetchAbort = r, this._previewLoading = !0, this._previewError = null;
    try {
      const s = await fetch(e, { signal: r.signal });
      if (!s.ok) {
        if (s.status === 400) {
          this._fetchAbort = null, this._previewLoading = !1, this._previewPlaying = !1, this._previewError = $(this.lang).deckCue.errSeekUnsupported;
          return;
        }
        throw new Error(`HTTP ${s.status}`);
      }
      const a = s.headers.get("X-Preview-Start"), o = a !== null && Number.isFinite(Number(a)) ? Math.max(0, Number(a)) : this.previewWindowStart, l = await s.arrayBuffer();
      if (this._loadedTrackId !== t || !this._previewLoading || r.signal.aborted)
        return;
      const n = await i.decodeAudioData(l);
      if (this._loadedTrackId !== t || !this._previewLoading || r.signal.aborted)
        return;
      this._decodedBuffer = n, this._decodedForUrl = e, this._windowStartSec = o, this._audioDuration = n.duration, this._localWaveform = yt(n.getChannelData(0), 48), this._previewLoading = !1, this._fetchAbort = null;
      const f = this._desiredTargetTime ?? this._previewTime;
      this._desiredTargetTime = null;
      const u = q(f, o, n.duration) ? f : o;
      this._startBufferAt(u);
    } catch (s) {
      if (s instanceof DOMException && s.name === "AbortError" || this._loadedTrackId !== t || !this._previewLoading)
        return;
      this._fetchAbort = null, this._useHtmlAudioFallback = !0, this._windowStartSec = this.previewWindowStart, this._startHtmlAudioFallback(e);
    }
  }
  stopPreview() {
    this._fetchAbort && (this._fetchAbort.abort(), this._fetchAbort = null), this._stopSourceNode(), this._audioEl && (this._audioEl.pause(), (this._audioEl.hasAttribute("src") || this._audioEl.src) && (this._audioEl.removeAttribute("src"), this._audioEl.load())), this._previewLoading = !1, this._previewPlaying = !1;
  }
  _emitCueChange(e) {
    this.dispatchEvent(
      new CustomEvent("cue-change", { detail: e, bubbles: !0, composed: !0 })
    );
  }
  _formatPlayError(e) {
    const t = $(this.lang).deckCue, i = String(e);
    return i.includes("NotSupportedError") ? t.errNotSupported : i.includes("NotAllowedError") ? t.errNotAllowed : t.errGeneric(i);
  }
  _getSeekableMax() {
    const e = this._audioEl;
    if (!e) return null;
    if (Number.isFinite(e.duration) && e.duration > 0)
      return e.duration;
    if (e.seekable && e.seekable.length > 0) {
      const t = e.seekable.end(e.seekable.length - 1);
      if (Number.isFinite(t) && t > 0)
        return t;
    }
    return this._audioDuration;
  }
  _applyAudioSeek(e, t = !0) {
    const i = this._decodedBuffer?.duration ?? this._audioDuration;
    if (this._decodedBuffer && !this._useHtmlAudioFallback) {
      if (q(e, this._windowStartSec, this._decodedBuffer.duration))
        this._previewPlaying ? this._startBufferAt(e) : this._previewTime = e;
      else if (t && (this._previewPlaying || this._previewLoading)) {
        const o = re(e, this.track?.duration);
        this._requestPreviewWindow(o, e);
      } else
        this._previewTime = e;
      return;
    }
    if (t && (this._previewPlaying || this._previewLoading) && !q(e, this._windowStartSec, i)) {
      const o = re(e, this.track?.duration);
      this._requestPreviewWindow(o, e);
      return;
    }
    const r = Math.max(0, e - this._windowStartSec);
    this._pendingSeekTime = r;
    const s = this._audioEl;
    if (!s || s.readyState < 1) return;
    const a = this._getSeekableMax();
    a !== null && a > 0 && (s.currentTime = Math.max(0, Math.min(r, a)), this._pendingSeekTime = r > a ? r : null);
  }
  _togglePreview() {
    if (!this.track) return;
    if (this._previewPlaying || this._previewLoading) {
      this.stopPreview();
      return;
    }
    if (this._previewError = null, this._ensureAudioContext(), this._decodedBuffer && !this._useHtmlAudioFallback && q(this._previewTime, this._windowStartSec, this._decodedBuffer.duration)) {
      this._startBufferAt(this._previewTime);
      return;
    }
    const e = re(this._previewTime, this.track.duration);
    if (T(this.previewUrl) && this.previewWindowStart === e) {
      this._desiredTargetTime = this._previewTime, this._useHtmlAudioFallback ? (this._windowStartSec = this.previewWindowStart, this._startHtmlAudioFallback(this.previewUrl)) : this._loadAndStartPreview();
      return;
    }
    this._requestPreviewWindow(e, this._previewTime);
  }
  _onPreviewVolChange(e) {
    const t = Number(e.target.value);
    this._previewVolume = Math.max(0, Math.min(1, t)), this._gainNode && (this._gainNode.gain.value = this._previewVolume), this._audioEl && (this._audioEl.volume = this._previewVolume);
  }
  _onAudioMetadata() {
    const e = this._audioEl;
    if (e && (Number.isFinite(e.duration) && e.duration > 0 && (this._audioDuration = e.duration), this._pendingSeekTime !== null && e.readyState >= 1)) {
      const t = this._getSeekableMax();
      t !== null && t > 0 && (e.currentTime = Math.max(0, Math.min(this._pendingSeekTime, t)), this._pendingSeekTime = null);
    }
  }
  _onAudioTimeUpdate() {
    this._audioEl && !this._isDragging && (this._previewTime = this._windowStartSec + (this._audioEl.currentTime || 0));
  }
  _onAudioEnded() {
    this._previewPlaying = !1;
  }
  _onAudioError() {
    this._previewPlaying = !1, this._previewError = $(this.lang).deckCue.errAudioLoad;
  }
  _seekFromPointer(e, t) {
    if (!this.track || !M(this.track) || !this._waveformEl) return;
    const i = this._waveformEl.getBoundingClientRect();
    if (i.width <= 0) return;
    const r = Math.max(0, Math.min(1, (e - i.left) / i.width)), s = this.track.duration ?? 0, a = Math.round(r * s * 10) / 10;
    this._previewTime = a, this._applyAudioSeek(a, t);
  }
  _onPointerDown(e) {
    !this.track || !M(this.track) || (this._wasPlayingBeforeDrag = this._previewPlaying || this._previewLoading, this._wasPlayingBeforeDrag && this._ensureAudioContext(), this._isDragging = !0, e.currentTarget.setPointerCapture(e.pointerId), this._seekFromPointer(e.clientX, !1));
  }
  _onPointerMove(e) {
    this._isDragging && this._seekFromPointer(e.clientX, !1);
  }
  _onPointerUp() {
    if (!this._isDragging) return;
    this._isDragging = !1;
    const e = this._wasPlayingBeforeDrag;
    if (this._wasPlayingBeforeDrag = !1, e && this.track && !q(
      this._previewTime,
      this._windowStartSec,
      this._decodedBuffer?.duration ?? this._audioDuration
    )) {
      const t = re(this._previewTime, this.track.duration);
      this._requestPreviewWindow(t, this._previewTime);
    }
  }
  _onPointerCancel() {
    this._isDragging = !1, this._wasPlayingBeforeDrag = !1;
  }
  _onSetCue() {
    if (!this.track || !M(this.track)) return;
    const e = Math.round(this._previewTime * 10) / 10;
    this._emitCueChange(De(e, 0, this.track.duration));
  }
  _onNudgeCue(e) {
    if (!this.track || !M(this.track)) return;
    const t = this.cuePosition ?? this._previewTime, i = De(t, e, this.track.duration);
    this._emitCueChange(i), this._previewTime = i, this._applyAudioSeek(i);
  }
  _onJumpCue() {
    !this.track || !M(this.track) || this.cuePosition === null || (this._previewTime = this.cuePosition, this._applyAudioSeek(this.cuePosition));
  }
  _onClearCue() {
    this._emitCueChange(null);
  }
  render() {
    const e = $(this.lang).deckCue, t = $(this.lang).mixer.autoIntroSkip, i = this.track;
    if (!i)
      return d`
        <section class="deck-card deck-b">
          <div class="deck-top">
            <span class="deck-label">DECK B · CUE / PREVIEW</span>
            <span class="pill">EMPTY</span>
          </div>
          <div class="empty-state">${e.empty}</div>
          <audio style="display:none"></audio>
        </section>
      `;
    const r = M(i), s = i.duration && i.duration > 0 ? i.duration : null, a = Oe(this.deckABpm, i.bpm, this.lang), o = s !== null ? Math.min(100, this._previewTime / s * 100) : 0, l = s !== null && this.cuePosition !== null ? Math.min(100, this.cuePosition / s * 100) : null, n = !!(this.waveform && this.waveform.length > 0), f = !!(!n && this._localWaveform && this._localWaveform.length > 0 && this._audioDuration !== null && s !== null), u = s !== null && s > 0 ? Math.max(0, Math.min(100, this._windowStartSec / s * 100)) : 0, c = s !== null && s > 0 && this._audioDuration !== null ? Math.max(4, Math.min(100 - u, this._audioDuration / s * 100)) : 0, w = T(this.imageUrl) ? this.imageUrl : T(i.image_url) ? i.image_url : null;
    return d`
      <section class="deck-card deck-b">
        <div class="deck-top">
          <span class="deck-label">DECK B · CUE / PREVIEW</span>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            ${this.alreadyBuffered ? d`<span class="pill active-green">${e.buffered}</span>` : m}
            <span class="pill ${this._previewPlaying ? "active-amber" : ""}">
              ${this._previewLoading ? e.loading : this._previewPlaying ? e.previewing : e.ready}
            </span>
          </div>
        </div>

        <div class="track-header">
          <div class="cover">
            ${w ? d`<img src=${w} alt=${i.title} />` : "♪"}
          </div>
          <div class="track-meta">
            <div class="track-title" title=${i.title}>${i.title}</div>
            <div class="track-artist" title=${i.artist}>
              ${i.artist || e.unknownArtist}
            </div>
            <div class="badges-row">
              <span class="bpm-badge">${de(i.bpm)}</span>
              <span
                class="bpm-diff ${a.tier}"
                title=${a.recommendedPreset ? e.recommended(a.label) : e.bpmAnalysisPending}
              >
                ${a.formattedDelta} · ${a.label}
              </span>
            </div>
          </div>
        </div>

        <div class="preview-row">
          <button
            class="cue-listen-btn ${this._previewPlaying ? "playing" : ""}"
            @click=${this._togglePreview}
            title=${e.cueListenTitle}
          >
            ${this._previewLoading ? e.loading : this._previewPlaying ? e.stopCue : e.cueListen}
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
              aria-label=${e.previewVolumeAriaLabel}
            />
          </div>
          <span class="preview-time">
            ${he(this._previewTime)} / ${B(s)}
          </span>
        </div>

        <div class="waveform-wrap">
          <div
            class="waveform ${r ? "" : "disabled"}"
            title=${r ? e.scrubTooltip : e.liveStreamTooltip}
            @pointerdown=${this._onPointerDown}
            @pointermove=${this._onPointerMove}
            @pointerup=${this._onPointerUp}
            @pointercancel=${this._onPointerCancel}
          >
            ${n ? d`
                  ${this.waveform.map((v, _) => {
      const g = _ / this.waveform.length * 100;
      return d`<div
                      class="wf-bar ${g <= o ? "played" : ""}"
                      style="height: ${Math.max(12, Math.round(v * 100))}%"
                    ></div>`;
    })}
                  ${c > 0 ? d`<div
                        class="wf-window-highlight"
                        style="left: ${u.toFixed(2)}%; width: ${c.toFixed(2)}%"
                      ></div>` : m}
                ` : f && this._localWaveform && this._audioDuration !== null ? d`
                    <div class="wf-flat-rail">
                      <div class="wf-rail-ticks"></div>
                      <div class="wf-rail-track">
                        <div class="wf-rail-fill" style="width: ${o.toFixed(2)}%"></div>
                      </div>
                      <div
                        class="wf-window-bars"
                        style="left: ${u.toFixed(2)}%; width: ${c.toFixed(2)}%"
                      >
                        ${this._localWaveform.map((v, _) => {
      const g = u + _ / this._localWaveform.length * c;
      return d`<div
                            class="wf-bar ${g <= o ? "played" : ""}"
                            style="height: ${Math.max(12, Math.round(v * 100))}%"
                          ></div>`;
    })}
                      </div>
                      <span class="wf-rail-label">
                        ${e.windowLabel(
      B(this._windowStartSec),
      B(this._windowStartSec + this._audioDuration)
    )}
                      </span>
                    </div>
                  ` : d`
                    <div class="wf-flat-rail">
                      <div class="wf-rail-ticks"></div>
                      <div class="wf-rail-track">
                        <div class="wf-rail-fill" style="width: ${o.toFixed(2)}%"></div>
                      </div>
                      <span class="wf-rail-label">${e.emptyRailHint}</span>
                    </div>
                  `}
            ${l !== null ? d`<div class="wf-cue-pin" style="left: ${l.toFixed(2)}%"></div>` : m}
            <div class="wf-cursor" style="left: ${o.toFixed(2)}%"></div>
          </div>
          ${this._previewError ? d`<div class="preview-error">${this._previewError}</div>` : m}
        </div>

        <div class="cue-box">
          <div class="cue-header">
            <span>${e.cueSectionTitle}</span>
            <span class="cue-readout ${this.cuePosition === null ? "none" : ""}">
              ${this.cuePosition !== null ? he(this.cuePosition) : t}
            </span>
          </div>

          <div class="cue-main-actions">
            <button
              class="btn-cue primary"
              ?disabled=${!r}
              title=${r ? e.setCueTooltip : e.liveStreamTooltip}
              @click=${this._onSetCue}
            >
              SET CUE
            </button>
            <button
              class="btn-cue"
              ?disabled=${!r || this.cuePosition === null}
              title=${r ? e.jumpCueTooltip : e.liveStreamTooltip}
              @click=${this._onJumpCue}
            >
              JUMP CUE
            </button>
            <button
              class="btn-cue danger"
              ?disabled=${!r || this.cuePosition === null}
              title=${r ? e.clearCueTooltip : e.liveStreamTooltip}
              @click=${this._onClearCue}
            >
              CLEAR CUE
            </button>
          </div>

          <div class="cue-actions">
            ${[-1, -0.2, 0.2, 1].map((v) => {
      const _ = v > 0 ? `+${v}` : String(v);
      return d`
                <button
                  class="btn-cue"
                  ?disabled=${!r}
                  title=${r ? e.nudgeCueTooltip(_) : e.liveStreamTooltip}
                  @click=${() => this._onNudgeCue(v)}
                >
                  ${_}s
                </button>
              `;
    })}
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
x.styles = [
  te,
  Y`
      :host {
        display: block;
        min-height: 0;
        min-width: 0;
        max-width: 100%;
      }

      .deck-top {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        min-width: 0;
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
        white-space: normal;
        overflow: hidden;
        overflow-wrap: anywhere;
        word-break: break-word;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
      }

      .track-artist {
        font-size: 13px;
        color: var(--dj-text-muted);
        white-space: normal;
        overflow: hidden;
        overflow-wrap: anywhere;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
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

      .wf-split {
        position: relative;
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        min-width: 0;
      }

      .wf-local-bars {
        height: 100%;
        display: flex;
        align-items: center;
        gap: 1px;
        flex-shrink: 0;
        min-width: 16px;
        border-right: 1px dashed rgba(255, 149, 0, 0.7);
        padding-right: 2px;
      }

      .wf-rest-rail {
        position: relative;
        flex: 1 1 0;
        height: 100%;
        display: flex;
        align-items: center;
        padding-left: 4px;
        min-width: 0;
        overflow: hidden;
      }

      .wf-clip-tag {
        position: absolute;
        left: 6px;
        bottom: 3px;
        font-family: var(--dj-mono);
        font-size: 9px;
        color: var(--dj-text-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: calc(100% - 10px);
        pointer-events: none;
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

      .wf-window-highlight {
        position: absolute;
        top: 0;
        bottom: 0;
        background: rgba(255, 149, 0, 0.12);
        border-left: 1px dashed rgba(255, 149, 0, 0.75);
        border-right: 1px dashed rgba(255, 149, 0, 0.75);
        pointer-events: none;
      }

      .wf-window-bars {
        position: absolute;
        top: 4px;
        bottom: 4px;
        display: flex;
        align-items: center;
        gap: 1px;
        padding: 0 2px;
        background: rgba(255, 149, 0, 0.08);
        border-left: 1px dashed rgba(255, 149, 0, 0.75);
        border-right: 1px dashed rgba(255, 149, 0, 0.75);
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
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: calc(100% - 12px);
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
y([
  p({ type: String })
], x.prototype, "lang", 2);
y([
  p({ type: Object })
], x.prototype, "track", 2);
y([
  p({ type: Number })
], x.prototype, "deckABpm", 2);
y([
  p({ type: String })
], x.prototype, "imageUrl", 2);
y([
  p({ type: String })
], x.prototype, "previewUrl", 2);
y([
  p({ type: Number })
], x.prototype, "previewWindowStart", 2);
y([
  p({ type: Number })
], x.prototype, "previewRequestToken", 2);
y([
  p({ type: Array })
], x.prototype, "waveform", 2);
y([
  p({ type: Number })
], x.prototype, "cuePosition", 2);
y([
  p({ type: Boolean })
], x.prototype, "alreadyBuffered", 2);
y([
  h()
], x.prototype, "_previewPlaying", 2);
y([
  h()
], x.prototype, "_previewLoading", 2);
y([
  h()
], x.prototype, "_previewTime", 2);
y([
  h()
], x.prototype, "_previewVolume", 2);
y([
  h()
], x.prototype, "_previewError", 2);
y([
  h()
], x.prototype, "_audioDuration", 2);
y([
  h()
], x.prototype, "_windowStartSec", 2);
y([
  h()
], x.prototype, "_localWaveform", 2);
y([
  h()
], x.prototype, "_isDragging", 2);
y([
  ee("audio")
], x.prototype, "_audioEl", 2);
y([
  ee(".waveform")
], x.prototype, "_waveformEl", 2);
x = y([
  X("ma-dj-deck-cue")
], x);
var Dt = Object.defineProperty, Mt = Object.getOwnPropertyDescriptor, A = (e, t, i, r) => {
  for (var s = r > 1 ? void 0 : r ? Mt(t, i) : t, a = e.length - 1, o; a >= 0; a--)
    (o = e[a]) && (s = (r ? o(t, i, s) : o(s)) || s);
  return r && s && Dt(t, i, s), s;
};
const Me = [
  { id: "standard", label: "Standard", hint: "Crossfade" },
  { id: "club_bass_swap", label: "Bass-Swap", hint: "Downbeat EQ" },
  { id: "quick_cut", label: "Quick-Cut", hint: "1.5s Drop" },
  { id: "echo_out", label: "Echo-Out", hint: "Delay Tail" }
], It = [
  "off",
  "silence",
  "quiet_intro",
  "aggressive",
  "drum_beat"
], Bt = ["off", "silence", "energy_drop"];
let S = class extends E {
  constructor() {
    super(...arguments), this.lang = "de", this.player = null, this.canTransition = !1, this.cuePosition = null, this.bpmCompat = null, this.activeTransition = null, this.nowMs = Date.now(), this.deckA = null, this.deckBAlreadyBuffered = !1, this.transitionPending = !1, this.transitionAcceptedLock = !1, this.transitionFeedback = null, this._optimisticVolume = null, this._optimisticVolTimer = null, this._lastPlayerId = null;
  }
  disconnectedCallback() {
    this._clearOptimisticVolume(), super.disconnectedCallback();
  }
  updated(e) {
    if (e.has("player")) {
      const t = this.player?.queue_id ?? null;
      t !== this._lastPlayerId ? (this._lastPlayerId = t, this._clearOptimisticVolume()) : this._optimisticVolume !== null && this.player?.volume_level !== null && this.player?.volume_level !== void 0 && ie(this.player.volume_level) === this._optimisticVolume && this._clearOptimisticVolume();
    }
  }
  _clearOptimisticVolume() {
    this._optimisticVolTimer !== null && (window.clearTimeout(this._optimisticVolTimer), this._optimisticVolTimer = null), this._optimisticVolume = null;
  }
  _setVolumeLevel(e) {
    const t = ie(e);
    this._optimisticVolume = t, this._optimisticVolTimer !== null && window.clearTimeout(this._optimisticVolTimer), this._optimisticVolTimer = window.setTimeout(() => {
      this._optimisticVolume = null, this._optimisticVolTimer = null;
    }, 1500), this.dispatchEvent(
      new CustomEvent("volume-change", {
        detail: { volume_level: t },
        bubbles: !0,
        composed: !0
      })
    );
  }
  _emitConfig(e) {
    this.dispatchEvent(
      new CustomEvent("config-change", { detail: e, bubbles: !0, composed: !0 })
    );
  }
  _onTransitionClick() {
    !this.canTransition || this.transitionPending || this.transitionAcceptedLock || this.dispatchEvent(
      new CustomEvent("trigger-transition", { bubbles: !0, composed: !0 })
    );
  }
  _onVolumeInput(e) {
    const t = ie(Number(e.target.value));
    this._optimisticVolume = t, this._optimisticVolTimer !== null && (window.clearTimeout(this._optimisticVolTimer), this._optimisticVolTimer = null);
  }
  _onVolumeChange(e) {
    this._setVolumeLevel(Number(e.target.value));
  }
  _onVolumeStep(e) {
    if (!this.player) return;
    const t = this._optimisticVolume ?? this.player.volume_level ?? 0;
    this._setVolumeLevel(t + e);
  }
  _onMuteToggle() {
    const e = !(this.player?.volume_muted ?? !1);
    this.dispatchEvent(
      new CustomEvent("volume-change", {
        detail: { volume_muted: e },
        bubbles: !0,
        composed: !0
      })
    );
  }
  render() {
    const e = $(this.lang).mixer, t = this.config, i = ie(this._optimisticVolume ?? this.player?.volume_level ?? 0), r = this.player?.volume_muted ?? !1, s = t.dj_adaptive_transitions, a = s ? this.bpmCompat?.recommendedPreset ?? null : null, o = Me.find((g) => g.id === t.dj_transition_preset)?.label ?? t.dj_transition_preset, l = St(this.activeTransition, this.nowMs), n = this.deckA && this.deckA.state === "playing" && this.deckA.flow_active && this.player?.crossfade_enabled && this.deckA.duration && this.deckA.duration > 0 ? Math.max(0, this.deckA.duration - Re(this.deckA, this.nowMs)) : null, f = !l.active && n !== null && n > t.crossfade_duration && n <= t.crossfade_duration + 15, u = !l.active && n !== null && n > 0 && n <= t.crossfade_duration, c = t.dj_mode_enabled && !t.crossfade_on_skip, w = !!(this.player && !this.player.crossfade_enabled), v = this.deckBAlreadyBuffered && this.cuePosition === null, _ = this.transitionPending || this.transitionAcceptedLock;
    return d`
      <section class="deck-card mixer">
        <div class="mixer-inner">
          <button
            class="transition-btn ${_ ? "buffering" : ""}"
            ?disabled=${!this.canTransition || _}
            @click=${this._onTransitionClick}
          >
            ${this.transitionPending ? e.checkingTransition : this.transitionAcceptedLock ? e.transitionStarted : e.transitionNow}
            <span class="transition-sub">
              ${this.transitionPending ? e.waitingForServer : this.transitionAcceptedLock ? e.doubleTapGuard : this.cuePosition !== null ? e.startAt(he(this.cuePosition)) : e.autoIntroSkip}
            </span>
          </button>

          ${this.transitionFeedback ? d`
                <div
                  class="diag-chip ${this.transitionFeedback.kind === "info" ? "info" : this.transitionFeedback.kind === "error" ? "error" : ""}"
                  role="alert"
                >
                  ${this.transitionFeedback.message}
                </div>
              ` : ""}

          ${l.active && this.activeTransition ? d`
                <div class="transition-status active" role="status">
                  <div class="ts-top">
                    <span>${e.bannerStarted}</span>
                    <span class="ts-countdown">~${Math.ceil(l.remainingSec)}s</span>
                  </div>
                  <div class="ts-target" title=${this.activeTransition.targetTitle}>
                    → ${this.activeTransition.targetTitle}
                  </div>
                  <div class="ts-bar">
                    <div class="ts-bar-fill" style="width: ${l.progressPct.toFixed(1)}%"></div>
                  </div>
                </div>
              ` : u && n !== null ? d`
                  <div class="transition-status crossfading" role="status">
                    <div class="ts-top">
                      <span>${e.bannerCrossfading}</span>
                      <span class="ts-countdown">${e.remainingShort(Math.ceil(n))}</span>
                    </div>
                    <div class="ts-bar">
                      <div
                        class="ts-bar-fill"
                        style="width: ${Math.min(
      100,
      (t.crossfade_duration - n) / Math.max(1, t.crossfade_duration) * 100
    ).toFixed(1)}%"
                      ></div>
                    </div>
                  </div>
                ` : f && n !== null ? d`
                    <div class="transition-status armed" role="status">
                      <div class="ts-top">
                        <span>${e.bannerAutoCrossfadeIn}</span>
                        <span class="ts-countdown">${Math.ceil(n - t.crossfade_duration)}s</span>
                      </div>
                    </div>
                  ` : ""}

          ${c || w || v ? d`
                <div class="diag-list">
                  ${c ? d`
                        <button
                          class="diag-chip"
                          @click=${() => this._emitConfig({ crossfade_on_skip: !0 })}
                        >
                          ${e.warnSkipCrossfade}
                        </button>
                      ` : ""}
                  ${w ? d`
                        <button
                          class="diag-chip"
                          @click=${() => this.dispatchEvent(
      new CustomEvent("enable-queue-crossfade", {
        bubbles: !0,
        composed: !0
      })
    )}
                        >
                          ${e.warnQueueCrossfade}
                        </button>
                      ` : ""}
                  ${v ? d`
                        <div class="diag-chip info">
                          ${e.infoDeckBBuffered}
                        </div>
                      ` : ""}
                </div>
              ` : ""}

          <div class="section-header">
            <span class="section-label">${e.transitionPreset}</span>
            ${s ? d`<span class="adaptive-badge">${e.adaptiveActive}</span>` : ""}
          </div>
          ${s ? d`<div class="adaptive-hint">
                ${a && this.bpmCompat ? e.autoSelected(this.bpmCompat.label, this.bpmCompat.formattedDelta) : e.bpmMissingFallback(o)}
              </div>` : ""}
          <div class="presets-grid">
            ${Me.map((g) => {
      const We = !s && t.dj_transition_preset === g.id, we = s && (a ?? t.dj_transition_preset) === g.id;
      return d`
                <button
                  class="preset-pad ${We ? "active" : ""} ${we ? "auto-active" : ""}"
                  ?disabled=${s}
                  title=${s ? e.presetDisabledTooltip : `${g.label} – ${g.hint}`}
                  @click=${() => this._emitConfig({ dj_transition_preset: g.id })}
                >
                  <span class="preset-name">${g.label}</span>
                  <span class="preset-hint">${we ? "AUTO" : g.hint}</span>
                </button>
              `;
    })}
          </div>

          <div class="smart-toggles">
            <button
              class="toggle-chip ${t.dj_adaptive_transitions ? "active" : ""}"
              title=${e.adaptiveCrossfadeTooltip}
              @click=${() => this._emitConfig({ dj_adaptive_transitions: !t.dj_adaptive_transitions })}
            >
              Adaptive Crossfade
            </button>
            <button
              class="toggle-chip ${t.dj_bpm_sync ? "active" : ""}"
              title=${e.bpmSyncTooltip}
              @click=${() => this._emitConfig({ dj_bpm_sync: !t.dj_bpm_sync })}
            >
              BPM Sync
            </button>
          </div>
          <div class="adaptive-hint">${e.smartTogglesHint}</div>

          <div class="selects-row">
            <div class="mini-field">
              <label for="intro-select">${e.introSkipLabel}</label>
              <select
                id="intro-select"
                .value=${t.dj_intro_skip_mode}
                @change=${(g) => this._emitConfig({
      dj_intro_skip_mode: g.target.value
    })}
              >
                ${It.map(
      (g) => d`<option value=${g} ?selected=${t.dj_intro_skip_mode === g}>${e.introOptions[g]}</option>`
    )}
              </select>
            </div>

            <div class="mini-field">
              <label for="outro-select">${e.outroTrimLabel}</label>
              <select
                id="outro-select"
                .value=${t.dj_outro_trim_mode}
                @change=${(g) => this._emitConfig({
      dj_outro_trim_mode: g.target.value
    })}
              >
                ${Bt.map(
      (g) => d`<option value=${g} ?selected=${t.dj_outro_trim_mode === g}>${e.outroOptions[g]}</option>`
    )}
              </select>
            </div>
          </div>

          <div class="volume-section">
            <div class="fader-wrap">
              <span class="section-label">${e.masterLabel}</span>
              <input
                class="fader-vertical"
                type="range"
                min="0"
                max="100"
                step="1"
                .value=${String(i)}
                @input=${this._onVolumeInput}
                @change=${this._onVolumeChange}
                aria-label=${e.masterVolumeAriaLabel}
              />
            </div>
            <div class="vol-controls">
              <div class="vol-stepper">
                <button
                  type="button"
                  class="vol-step-btn"
                  ?disabled=${!this.player || i <= 0}
                  title=${e.volumeDownLabel}
                  aria-label=${e.volumeDownLabel}
                  @click=${() => this._onVolumeStep(-1)}
                >−</button>
                <span class="vol-value">${i}%</span>
                <button
                  type="button"
                  class="vol-step-btn"
                  ?disabled=${!this.player || i >= 100}
                  title=${e.volumeUpLabel}
                  aria-label=${e.volumeUpLabel}
                  @click=${() => this._onVolumeStep(1)}
                >+</button>
              </div>
              <button
                class="mute-btn ${r ? "muted" : ""}"
                title=${r ? e.unmuteTitle : e.muteTitle}
                @click=${this._onMuteToggle}
              >
                ${r ? e.mutedBtn : e.muteBtn}
              </button>
            </div>
          </div>
        </div>
      </section>
    `;
  }
};
S.styles = [
  te,
  Y`
      :host {
        display: block;
        min-height: 0;
        min-width: 0;
        max-width: 100%;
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

      .transition-status {
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding: 9px 10px;
        border-radius: 8px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface-elevated);
      }

      .transition-status.active {
        border-color: var(--dj-green);
        background: var(--dj-green-dim);
        animation: pulse-buffer 1.1s ease-in-out infinite;
      }

      .transition-status.armed {
        border-color: var(--dj-deck-a);
        background: var(--dj-deck-a-dim);
      }

      .transition-status.crossfading {
        border-color: var(--dj-deck-b);
        background: var(--dj-deck-b-dim);
      }

      .ts-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-family: var(--dj-mono);
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.06em;
      }

      .ts-countdown {
        font-size: 14px;
        font-weight: 900;
        font-variant-numeric: tabular-nums;
      }

      .ts-target {
        font-size: 11px;
        color: var(--dj-text);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .ts-bar {
        width: 100%;
        height: 5px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.12);
        overflow: hidden;
      }

      .ts-bar-fill {
        height: 100%;
        background: var(--dj-green);
        transition: width 220ms linear;
      }

      .transition-status.crossfading .ts-bar-fill {
        background: var(--dj-deck-b);
      }

      .diag-list {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      .diag-chip {
        width: 100%;
        text-align: left;
        padding: 6px 8px;
        border-radius: 6px;
        border: 1px solid var(--dj-yellow);
        background: var(--dj-yellow-dim);
        color: var(--dj-yellow);
        font-size: 10px;
        font-weight: 700;
        line-height: 1.3;
      }

      button.diag-chip {
        cursor: pointer;
      }

      button.diag-chip:hover {
        filter: brightness(1.08);
      }

      .diag-chip.info {
        border-color: var(--dj-deck-a);
        background: var(--dj-deck-a-dim);
        color: var(--dj-deck-a);
      }

      .diag-chip.error {
        border-color: var(--dj-red);
        background: var(--dj-red-dim);
        color: #ff8e88;
      }

      .presets-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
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
        grid-template-columns: repeat(2, minmax(0, 1fr));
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
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 6px;
      }

      .mini-field {
        display: flex;
        flex-direction: column;
        gap: 3px;
        min-width: 0;
        width: 100%;
      }

      .mini-field label {
        font-size: 10px;
        font-weight: 700;
        color: var(--dj-text-muted);
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }

      .mini-field select {
        width: 100%;
        min-width: 0;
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
        flex: 1.4;
        min-width: 0;
      }

      .vol-stepper {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        width: 100%;
      }

      .vol-step-btn {
        min-width: 36px;
        height: 34px;
        border-radius: 7px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface);
        color: var(--dj-text);
        font-family: var(--dj-mono);
        font-size: 18px;
        font-weight: 800;
        line-height: 1;
        cursor: pointer;
        touch-action: manipulation;
        transition: border-color 120ms ease, background 120ms ease, color 120ms ease;
      }

      .vol-step-btn:hover:not(:disabled) {
        border-color: var(--dj-deck-a);
        background: var(--dj-deck-a-dim);
        color: var(--dj-deck-a);
      }

      .vol-step-btn:active:not(:disabled) {
        transform: scale(0.95);
      }

      .vol-step-btn:disabled {
        opacity: 0.35;
        cursor: not-allowed;
      }

      .vol-value {
        min-width: 54px;
        text-align: center;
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
A([
  p({ type: String })
], S.prototype, "lang", 2);
A([
  p({ type: Object })
], S.prototype, "config", 2);
A([
  p({ type: Object })
], S.prototype, "player", 2);
A([
  p({ type: Boolean })
], S.prototype, "canTransition", 2);
A([
  p({ type: Number })
], S.prototype, "cuePosition", 2);
A([
  p({ type: Object })
], S.prototype, "bpmCompat", 2);
A([
  p({ type: Object })
], S.prototype, "activeTransition", 2);
A([
  p({ type: Number })
], S.prototype, "nowMs", 2);
A([
  p({ type: Object })
], S.prototype, "deckA", 2);
A([
  p({ type: Boolean })
], S.prototype, "deckBAlreadyBuffered", 2);
A([
  p({ type: Boolean })
], S.prototype, "transitionPending", 2);
A([
  p({ type: Boolean })
], S.prototype, "transitionAcceptedLock", 2);
A([
  p({ type: Object })
], S.prototype, "transitionFeedback", 2);
A([
  h()
], S.prototype, "_optimisticVolume", 2);
S = A([
  X("ma-dj-mixer-center")
], S);
var Lt = Object.defineProperty, Nt = Object.getOwnPropertyDescriptor, P = (e, t, i, r) => {
  for (var s = r > 1 ? void 0 : r ? Nt(t, i) : t, a = e.length - 1, o; a >= 0; a--)
    (o = e[a]) && (s = (r ? o(t, i, s) : o(s)) || s);
  return r && s && Lt(t, i, s), s;
};
const U = 68, ae = 28;
let j = class extends E {
  constructor() {
    super(...arguments), this.lang = "de", this.queueItems = [], this.loadedDeckBId = null, this.searchResults = [], this.playlists = [], this.loadingSearch = !1, this.signedImages = {}, this._activeTab = "queue", this._query = "", this._dragSourceId = null, this._dragSourceIdx = -1, this._dropTargetIdx = null, this._activePlaylistId = null, this._dragPointerId = null, this._lastPointerY = 0, this._autoScrollRaf = null, this._autoScrollTick = () => {
      if (this._dragSourceId === null) {
        this._autoScrollRaf = null;
        return;
      }
      const e = this._scrollEl;
      if (e) {
        const t = e.getBoundingClientRect();
        let i = 0;
        if (this._lastPointerY < t.top + U) {
          const r = Math.max(0, Math.min(1, (t.top + U - this._lastPointerY) / U));
          i = -Math.ceil(r * ae), this._lastPointerY <= t.top && (i = -ae);
        } else if (this._lastPointerY > t.bottom - U) {
          const r = Math.max(0, Math.min(1, (this._lastPointerY - (t.bottom - U)) / U));
          i = Math.ceil(r * ae), this._lastPointerY >= t.bottom && (i = ae);
        }
        i !== 0 && (e.scrollTop += i, this._updateDropTarget());
      }
      this._autoScrollRaf = window.requestAnimationFrame(this._autoScrollTick);
    }, this._onWindowPointerMove = (e) => {
      this._dragPointerId !== e.pointerId || this._dragSourceId === null || (e.preventDefault(), this._lastPointerY = e.clientY, this._updateDropTarget());
    }, this._onWindowPointerUp = (e) => {
      if (this._dragPointerId !== e.pointerId) return;
      const t = this._dragSourceId, i = this._dragSourceIdx, r = this._dropTargetIdx;
      this._stopDrag(), t && r !== null && i >= 0 && r !== i && this.dispatchEvent(
        new CustomEvent("queue-move", {
          detail: { queue_item_id: t, pos_shift: r - i },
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
  _img(e) {
    if (!e) return null;
    const t = this.signedImages[e] ?? e;
    return T(t) ? t : null;
  }
  _switchTab(e) {
    this._activeTab = e, e === "search" && this.playlists.length === 0 && this.dispatchEvent(new CustomEvent("load-playlists", { bubbles: !0, composed: !0 }));
  }
  _onSearchSubmit(e) {
    e.preventDefault(), this._activePlaylistId = null, this.dispatchEvent(
      new CustomEvent("search-tracks", {
        detail: this._query.trim(),
        bubbles: !0,
        composed: !0
      })
    );
  }
  _onPlaylistClick(e) {
    this._activePlaylistId = e.item_id, this.dispatchEvent(
      new CustomEvent("select-playlist", { detail: e, bubbles: !0, composed: !0 })
    );
  }
  _updateDropTarget() {
    const e = Array.from(this.renderRoot.querySelectorAll(".track-row[data-queue-idx]"));
    if (e.length === 0) {
      this._dropTargetIdx = null;
      return;
    }
    let t = 0;
    for (const i of e) {
      const r = i.getBoundingClientRect(), s = Number(i.dataset.queueIdx ?? 0), a = r.top + r.height / 2;
      if (this._lastPointerY >= a)
        t = s;
      else {
        t = s;
        break;
      }
    }
    this._dropTargetIdx = Math.max(0, Math.min(this.queueItems.length - 1, t));
  }
  _onHandlePointerDown(e, t, i) {
    i.preventDefault(), i.stopPropagation(), i.currentTarget.setPointerCapture(i.pointerId), this._dragPointerId = i.pointerId, this._dragSourceId = e.queue_item_id, this._dragSourceIdx = t, this._dropTargetIdx = t, this._lastPointerY = i.clientY, window.addEventListener("pointermove", this._onWindowPointerMove), window.addEventListener("pointerup", this._onWindowPointerUp), window.addEventListener("pointercancel", this._onWindowPointerCancel), this._autoScrollRaf === null && (this._autoScrollRaf = window.requestAnimationFrame(this._autoScrollTick));
  }
  _stopDrag() {
    this._autoScrollRaf !== null && (window.cancelAnimationFrame(this._autoScrollRaf), this._autoScrollRaf = null), window.removeEventListener("pointermove", this._onWindowPointerMove), window.removeEventListener("pointerup", this._onWindowPointerUp), window.removeEventListener("pointercancel", this._onWindowPointerCancel), this._dragPointerId = null, this._dragSourceId = null, this._dragSourceIdx = -1, this._dropTargetIdx = null;
  }
  _renderQueueTab() {
    const e = $(this.lang).queue;
    if (this.queueItems.length === 0)
      return d`<div class="empty-hint">${e.emptyQueue}</div>`;
    const t = this._dragSourceId !== null;
    return d`
      ${t && this._dropTargetIdx !== null ? d`<div class="drag-banner">
            ${e.dragBanner(this._dropTargetIdx + 1)}
          </div>` : m}
      <div class="track-list">
        ${this.queueItems.map((i, r) => {
      const s = i.queue_item_id === this.loadedDeckBId, a = i.queue_item_id === this._dragSourceId, o = t && this._dropTargetIdx === r && r < this._dragSourceIdx, l = t && this._dropTargetIdx === r && r > this._dragSourceIdx, n = this._img(i.image_url);
      return d`
            <div
              class="track-row ${s ? "loaded-b" : ""} ${a ? "dragging" : ""} ${o ? "drop-before" : ""} ${l ? "drop-after" : ""}"
              data-queue-idx=${String(r)}
              data-drop-label=${`→ Pos #${r + 1}`}
            >
              <div class="row-main">
                <span
                  class="drag-handle"
                  title=${e.dragHandleTitle}
                  @pointerdown=${(f) => this._onHandlePointerDown(i, r, f)}
                >⋮⋮</span>
                <div class="row-cover">
                  ${n ? d`<img src=${n} alt=${i.title} />` : "♪"}
                </div>
                <div class="row-info">
                  <div class="row-title" title=${i.title}>${i.title}</div>
                  <div class="row-artist" title=${i.artist}>${i.artist || e.unknownArtist}</div>
                </div>
                <div class="row-meta">
                  ${i.bpm ? d`<span class="row-bpm">${de(i.bpm)}</span>` : m}
                  <span>${B(i.duration)}</span>
                </div>
              </div>
              <div class="row-actions">
                <button
                  class="row-btn deck-b"
                  title=${e.loadDeckBTitle}
                  @click=${() => this.dispatchEvent(
        new CustomEvent("load-deck-b", {
          detail: i,
          bubbles: !0,
          composed: !0
        })
      )}
                >
                  ${e.loadDeckB}
                </button>
                <button
                  class="row-btn"
                  title=${e.playNextTitle}
                  @click=${() => this.dispatchEvent(
        new CustomEvent("queue-play-next", {
          detail: { queue_item_id: i.queue_item_id },
          bubbles: !0,
          composed: !0
        })
      )}
                >
                  ${e.playNext}
                </button>
                <button
                  class="row-btn danger"
                  title=${e.removeTitle}
                  aria-label=${e.removeAriaLabel}
                  @click=${() => this.dispatchEvent(
        new CustomEvent("queue-remove", {
          detail: { queue_item_id: i.queue_item_id },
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
    const e = $(this.lang).queue;
    return d`
      <form class="search-bar" @submit=${this._onSearchSubmit}>
        <input
          type="search"
          placeholder=${e.searchPlaceholder}
          .value=${this._query}
          @input=${(t) => {
      this._query = t.target.value;
    }}
        />
        <button class="search-btn" type="submit">
          ${this.loadingSearch ? e.searching : e.search}
        </button>
      </form>

      ${this.playlists.length > 0 ? d`
            <div class="playlist-strip">
              ${this.playlists.map(
      (t) => d`
                  <button
                    class="playlist-chip ${this._activePlaylistId === t.item_id ? "active" : ""}"
                    @click=${() => this._onPlaylistClick(t)}
                  >
                    ♫ ${t.name}
                  </button>
                `
    )}
            </div>
          ` : m}

      ${this.searchResults.length === 0 ? d`<div class="empty-hint">
            ${this.loadingSearch ? e.loadingResults : e.emptySearchHint}
          </div>` : d`
            <div class="track-list">
              ${this.searchResults.map((t) => {
      const i = this._img(t.image_url);
      return d`
                  <div class="track-row">
                    <div class="row-main">
                      <div class="row-cover">
                        ${i ? d`<img src=${i} alt=${t.title} />` : "♪"}
                      </div>
                      <div class="row-info">
                        <div class="row-title" title=${t.title}>${t.title}</div>
                        <div class="row-artist" title=${t.artist}>${t.artist || e.unknownArtist}</div>
                      </div>
                      <div class="row-meta">
                        ${t.bpm ? d`<span class="row-bpm">${de(t.bpm)}</span>` : m}
                        <span>${B(t.duration)}</span>
                      </div>
                    </div>
                    <div class="row-actions">
                      <button
                        class="row-btn deck-b"
                        title=${e.searchLoadDeckBTitle}
                        @click=${() => this.dispatchEvent(
        new CustomEvent("search-load-deck-b", {
          detail: t,
          bubbles: !0,
          composed: !0
        })
      )}
                      >
                        ${e.searchLoadDeckB}
                      </button>
                      <button
                        class="row-btn"
                        title=${e.searchAddQueueTitle}
                        @click=${() => this.dispatchEvent(
        new CustomEvent("search-add-queue", {
          detail: t,
          bubbles: !0,
          composed: !0
        })
      )}
                      >
                        ${e.searchAddQueue}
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
    const e = $(this.lang).queue;
    return d`
      <section class="browser-card">
        <div class="tabs-bar">
          <button
            class="tab-btn ${this._activeTab === "queue" ? "active" : ""}"
            @click=${() => this._switchTab("queue")}
          >
            ${e.tabQueue}
            <span class="tab-count">${this.queueItems.length}</span>
          </button>
          <button
            class="tab-btn ${this._activeTab === "search" ? "active" : ""}"
            @click=${() => this._switchTab("search")}
          >
            ${e.tabSearch}
          </button>
        </div>
        <div class="tab-body">
          ${this._activeTab === "queue" ? this._renderQueueTab() : this._renderSearchTab()}
        </div>
      </section>
    `;
  }
};
j.styles = [
  te,
  Y`
      :host {
        display: block;
        min-width: 0;
        max-width: 100%;
      }

      .browser-card {
        width: 100%;
        max-width: 100%;
        min-width: 0;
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
P([
  p({ type: String })
], j.prototype, "lang", 2);
P([
  p({ type: Array })
], j.prototype, "queueItems", 2);
P([
  p({ type: String })
], j.prototype, "loadedDeckBId", 2);
P([
  p({ type: Array })
], j.prototype, "searchResults", 2);
P([
  p({ type: Array })
], j.prototype, "playlists", 2);
P([
  p({ type: Boolean })
], j.prototype, "loadingSearch", 2);
P([
  p({ type: Object })
], j.prototype, "signedImages", 2);
P([
  h()
], j.prototype, "_activeTab", 2);
P([
  h()
], j.prototype, "_query", 2);
P([
  h()
], j.prototype, "_dragSourceId", 2);
P([
  h()
], j.prototype, "_dragSourceIdx", 2);
P([
  h()
], j.prototype, "_dropTargetIdx", 2);
P([
  h()
], j.prototype, "_activePlaylistId", 2);
P([
  ee(".tab-body")
], j.prototype, "_scrollEl", 2);
j = P([
  X("ma-dj-queue-browser")
], j);
var Ft = Object.defineProperty, qt = Object.getOwnPropertyDescriptor, k = (e, t, i, r) => {
  for (var s = r > 1 ? void 0 : r ? qt(t, i) : t, a = e.length - 1, o; a >= 0; a--)
    (o = e[a]) && (s = (r ? o(t, i, s) : o(s)) || s);
  return r && s && Ft(t, i, s), s;
};
const Ie = {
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
}, V = 3600, Be = 12e4;
let b = class extends E {
  constructor() {
    super(...arguments), this.narrow = !1, this._state = null, this._wsError = null, this._nowMs = Date.now(), this._manualDeckBId = null, this._cuePosition = null, this._signedImages = {}, this._previewSignedUrl = null, this._previewSignedExpiresAt = 0, this._previewForUri = null, this._previewWindowStart = 0, this._previewRequestToken = 0, this._waveform = null, this._waveformForUri = null, this._searchResults = [], this._playlists = [], this._loadingSearch = !1, this._activeTransition = null, this._transitionPending = !1, this._transitionAcceptedLock = !1, this._transitionFeedback = null, this._unsubState = null, this._tickInterval = null, this._acceptLockTimer = null, this._feedbackTimer = null, this._subscribing = !1, this._signingImages = /* @__PURE__ */ new Set(), this._previewSignSeq = 0;
  }
  get _lang() {
    const e = typeof navigator < "u" ? navigator.language : void 0;
    return _t(this.hass?.language ?? this.hass?.locale?.language, e);
  }
  connectedCallback() {
    super.connectedCallback(), this._tickInterval = window.setInterval(() => {
      const e = Date.now();
      this._nowMs = e, this._activeTransition && e > this._activeTransition.startedAtMs + this._activeTransition.durationSec * 1e3 + 2500 && (this._activeTransition = null);
    }, 250), this._ensureSubscribed();
  }
  disconnectedCallback() {
    this._tickInterval !== null && (window.clearInterval(this._tickInterval), this._tickInterval = null), this._acceptLockTimer !== null && (window.clearTimeout(this._acceptLockTimer), this._acceptLockTimer = null), this._feedbackTimer !== null && (window.clearTimeout(this._feedbackTimer), this._feedbackTimer = null), this._unsubState && (this._unsubState(), this._unsubState = null), super.disconnectedCallback();
  }
  _setAcceptedLock() {
    this._acceptLockTimer !== null && window.clearTimeout(this._acceptLockTimer), this._transitionAcceptedLock = !0, this._acceptLockTimer = window.setTimeout(() => {
      this._transitionAcceptedLock = !1, this._acceptLockTimer = null;
    }, 1500);
  }
  _clearTransitionFeedback() {
    this._feedbackTimer !== null && (window.clearTimeout(this._feedbackTimer), this._feedbackTimer = null), this._transitionFeedback = null;
  }
  _showTransitionFeedback(e) {
    this._clearTransitionFeedback(), e && (this._transitionFeedback = e, this._feedbackTimer = window.setTimeout(() => {
      this._transitionFeedback = null, this._feedbackTimer = null;
    }, 7e3));
  }
  updated(e) {
    if (e.has("hass") && this.hass && !this._unsubState && !this._subscribing && this._ensureSubscribed(), e.has("_state") && this._state) {
      this._signVisibleImages();
      const t = se(this._state, this._manualDeckBId);
      t && t.uri !== this._waveformForUri && (this._waveformForUri = t.uri, this._waveform = null, this._fetchWaveform(t)), t && t.uri !== this._previewForUri && (this._previewSignedUrl = null, this._previewSignedExpiresAt = 0, this._previewWindowStart = 0, this._previewForUri = t.uri, this._presignPreviewForTrack(t, 0, H));
    }
  }
  async _ensureSubscribed() {
    if (!(!this.hass?.connection || this._subscribing || this._unsubState)) {
      this._subscribing = !0, this._wsError = null;
      try {
        this._unsubState = await this.hass.connection.subscribeMessage(
          (e) => {
            this._state = e, this._wsError = null, this._manualDeckBId && e.deck_a?.queue_item_id === this._manualDeckBId && (this._manualDeckBId = null, this._cuePosition = null);
          },
          { type: "ma_dj/subscribe_state" }
        );
      } catch (e) {
        this._wsError = $(this._lang).errors.wsFailed(String(e));
      } finally {
        this._subscribing = !1;
      }
    }
  }
  async _signPath(e, t = V) {
    if (!e.startsWith("/api/ma_dj/") || T(e)) return e;
    if (!this.hass?.callWS) return null;
    try {
      const i = await this.hass.callWS({
        type: "auth/sign_path",
        path: e,
        expires: t
      });
      if (i && T(i.path))
        return i.path;
    } catch {
    }
    return null;
  }
  _resolveSafeImageUrl(e) {
    if (!e) return null;
    if (T(e)) return e;
    const t = this._signedImages[e];
    return t && Date.now() < t.expiresAt && T(t.url) ? t.url : null;
  }
  _signVisibleImages() {
    const e = /* @__PURE__ */ new Set();
    this._state?.deck_a?.image_url && e.add(this._state.deck_a.image_url);
    const t = se(this._state, this._manualDeckBId);
    t?.image_url && e.add(t.image_url);
    for (const r of this._state?.queue_items ?? [])
      r.image_url && e.add(r.image_url);
    for (const r of this._searchResults)
      r.image_url && e.add(r.image_url);
    const i = Date.now();
    for (const r of e) {
      if (!r.startsWith("/api/ma_dj/") || T(r) || this._signingImages.has(r))
        continue;
      const s = this._signedImages[r];
      s && i < s.expiresAt - Be || (this._signingImages.add(r), this._signPath(r, V).then((a) => {
        a && (this._signedImages = {
          ...this._signedImages,
          [r]: {
            url: a,
            expiresAt: Date.now() + V * 1e3
          }
        }), this._signingImages.delete(r);
      }));
    }
  }
  async _fetchWaveform(e) {
    if (!(!this.hass?.callWS || !e.uri || !e.is_seekable))
      try {
        const t = await this.hass.callWS({
          type: "ma_dj/get_waveform",
          uri: e.uri,
          provider: e.provider ?? void 0,
          item_id: e.item_id ?? void 0
        });
        this._waveformForUri === e.uri && (this._waveform = t?.waveform ?? null);
      } catch {
      }
  }
  async _presignPreviewForTrack(e, t = 0, i = H) {
    if (!e.uri || !this.hass?.callWS) return;
    const r = Math.max(0, Math.floor(t)), s = Math.max(5, Math.min(45, Math.round(i)));
    this._previewSignSeq += 1;
    const a = this._previewSignSeq, o = {
      uri: e.uri,
      start: r,
      duration: s
    };
    e.provider && (o.provider = e.provider), e.item_id && (o.item_id = e.item_id);
    const l = `/api/ma_dj/preview?b64=${Tt(JSON.stringify(o))}`, n = await this._signPath(l, V);
    if (!(a !== this._previewSignSeq || this._previewForUri !== e.uri)) {
      if (!n) {
        this._previewSignedUrl = null, this._previewSignedExpiresAt = 0;
        return;
      }
      this._previewSignedUrl = n, this._previewWindowStart = r, this._previewSignedExpiresAt = Date.now() + V * 1e3 - Be, this._previewRequestToken += 1;
    }
  }
  async _onRequestPreview(e) {
    const t = e.detail, i = "track" in t, r = i ? t.track : t, s = i ? t.start : 0, a = i ? t.duration ?? H : H;
    this._previewForUri = r.uri, await this._presignPreviewForTrack(r, s, a), this._previewSignedUrl || (this._wsError = $(this._lang).errors.previewSignFailed);
  }
  async _onSeekDeckA(e) {
    const t = this._state?.selected_queue_id;
    if (!(!t || !this.hass?.callWS))
      try {
        await this.hass.callWS({
          type: "ma_dj/seek",
          queue_id: t,
          position: Math.max(0, Math.round(e.detail))
        });
      } catch (i) {
        this._wsError = $(this._lang).errors.seekFailed(String(i));
      }
  }
  async _onConfigChange(e) {
    if (this.hass?.callWS)
      try {
        await this.hass.callWS({ type: "ma_dj/set_config", values: e });
      } catch (t) {
        this._wsError = $(this._lang).errors.configSaveFailed(String(t));
      }
  }
  async _onSelectPlayer(e) {
    const t = e.target.value;
    !t || !this.hass?.callWS || (this._manualDeckBId = null, this._cuePosition = null, this._activeTransition = null, this._clearTransitionFeedback(), this._deckCue?.stopPreview(), await this.hass.callWS({ type: "ma_dj/select_player", queue_id: t }));
  }
  async _onEnableQueueCrossfade() {
    const e = this._state?.selected_queue_id;
    if (!(!e || !this.hass?.callWS))
      try {
        await this.hass.callWS({ type: "ma_dj/set_crossfade", queue_id: e, enabled: !0 });
      } catch (t) {
        this._wsError = $(this._lang).errors.enableCrossfadeFailed(String(t));
      }
  }
  async _onTriggerTransition() {
    const e = this._state?.selected_queue_id, t = this._state?.deck_a ?? null, i = se(this._state, this._manualDeckBId);
    if (!e || !t || !i || this._transitionPending || this._transitionAcceptedLock || !this.hass?.callWS)
      return;
    this._deckCue?.stopPreview(), this._transitionPending = !0, this._clearTransitionFeedback();
    const r = {
      type: "ma_dj/trigger_transition",
      queue_id: e,
      source_item_id: t.queue_item_id,
      queue_item_id: i.queue_item_id
    };
    this._cuePosition !== null && i.is_seekable && (r.seek_position = this._cuePosition);
    try {
      const s = await this.hass.callWS(r);
      if (s?.status === "accepted") {
        const a = this._state?.config ?? Ie, o = !a.dj_adaptive_transitions && a.dj_transition_preset === "quick_cut" ? 2 : a.crossfade_duration;
        this._activeTransition = {
          targetQueueItemId: i.queue_item_id,
          targetTitle: i.title,
          startedAtMs: Date.now(),
          durationSec: o
        }, this._manualDeckBId = null, this._cuePosition = null, this._setAcceptedLock();
      } else
        this._showTransitionFeedback($t(s?.status, this._lang));
    } catch {
      this._showTransitionFeedback({
        status: "error",
        kind: "error",
        message: $(this._lang).errors.transitionCommandFailed
      });
    } finally {
      this._transitionPending = !1;
    }
  }
  async _onVolumeChange(e) {
    const t = this._state?.selected_queue_id;
    !t || !this.hass?.callWS || await this.hass.callWS({
      type: "ma_dj/set_volume",
      player_id: t,
      ...e.detail
    });
  }
  async _onTransport(e) {
    const t = this._state?.selected_queue_id;
    !t || !this.hass?.callWS || await this.hass.callWS({
      type: "ma_dj/transport",
      queue_id: t,
      command: e.detail
    });
  }
  _onLoadDeckB(e) {
    this._manualDeckBId = e.detail.queue_item_id, this._cuePosition = null, this._clearTransitionFeedback();
  }
  async _onQueuePlayNext(e) {
    const t = this._state?.selected_queue_id;
    !t || !this.hass?.callWS || await this.hass.callWS({
      type: "ma_dj/queue_action",
      action: "play_next",
      queue_id: t,
      queue_item_id: e.detail.queue_item_id
    });
  }
  async _onQueueMove(e) {
    const t = this._state?.selected_queue_id;
    !t || !this.hass?.callWS || await this.hass.callWS({
      type: "ma_dj/queue_action",
      action: "move",
      queue_id: t,
      queue_item_id: e.detail.queue_item_id,
      pos_shift: e.detail.pos_shift
    });
  }
  async _onQueueRemove(e) {
    const t = this._state?.selected_queue_id;
    !t || !this.hass?.callWS || (this._manualDeckBId === e.detail.queue_item_id && (this._manualDeckBId = null, this._cuePosition = null), await this.hass.callWS({
      type: "ma_dj/queue_action",
      action: "remove",
      queue_id: t,
      queue_item_id: e.detail.queue_item_id
    }));
  }
  async _onSearchTracks(e) {
    if (this.hass?.callWS) {
      this._loadingSearch = !0;
      try {
        const t = await this.hass.callWS({
          type: "ma_dj/queue_action",
          action: "search",
          query: e.detail,
          limit: 25
        });
        this._searchResults = t?.tracks ?? [], this._signVisibleImages();
      } finally {
        this._loadingSearch = !1;
      }
    }
  }
  async _onLoadPlaylists() {
    if (!this.hass?.callWS) return;
    const e = await this.hass.callWS({
      type: "ma_dj/queue_action",
      action: "playlists"
    });
    this._playlists = e?.playlists ?? [];
  }
  async _onSelectPlaylist(e) {
    if (this.hass?.callWS) {
      this._loadingSearch = !0;
      try {
        const t = await this.hass.callWS({
          type: "ma_dj/queue_action",
          action: "playlist_tracks",
          item_id: e.detail.item_id,
          provider: e.detail.provider
        });
        this._searchResults = t?.tracks ?? [], this._signVisibleImages();
      } finally {
        this._loadingSearch = !1;
      }
    }
  }
  async _onSearchLoadDeckB(e) {
    const t = this._state?.selected_queue_id;
    if (!t || !this.hass?.callWS) return;
    const i = await this.hass.callWS({
      type: "ma_dj/queue_action",
      action: "play_next",
      queue_id: t,
      uri: e.detail.uri
    });
    i?.queue_item_id && (this._manualDeckBId = i.queue_item_id, this._cuePosition = null);
  }
  async _onSearchAddQueue(e) {
    const t = this._state?.selected_queue_id;
    !t || !this.hass?.callWS || await this.hass.callWS({
      type: "ma_dj/queue_action",
      action: "add",
      queue_id: t,
      uri: e.detail.uri
    });
  }
  _toggleHaMenu() {
    this.dispatchEvent(new CustomEvent("hass-toggle-menu", { bubbles: !0, composed: !0 }));
  }
  render() {
    const e = this._lang, t = $(e), i = this._state, r = i?.config ?? Ie, s = i?.players ?? [], a = s.find((_) => _.queue_id === i?.selected_queue_id) ?? null, o = i?.deck_a ?? null, l = se(i, this._manualDeckBId), n = this._resolveSafeImageUrl(o?.image_url), f = this._resolveSafeImageUrl(l?.image_url), u = this._previewForUri === l?.uri && this._previewSignedUrl && Date.now() < this._previewSignedExpiresAt && T(this._previewSignedUrl) ? this._previewSignedUrl : null, c = {};
    for (const [_, g] of Object.entries(this._signedImages))
      Date.now() < g.expiresAt && T(g.url) && (c[_] = g.url);
    const w = i !== null && !i.connected, v = i?.index_in_buffer !== null && i?.index_in_buffer !== void 0 && l?.index !== null && l?.index !== void 0 && l.index <= i.index_in_buffer && l.queue_item_id !== o?.queue_item_id;
    return d`
      <div class="panel-shell">
        <header class="top-bar">
          <div class="brand-group">
            ${this.narrow ? d`<button class="menu-btn" @click=${this._toggleHaMenu} aria-label=${t.topBar.menuAriaLabel}>☰</button>` : m}
            <span class="brand-title">🎧 DJ Desk</span>
          </div>

          <div class="player-selector">
            <select
              .value=${i?.selected_queue_id ?? ""}
              @change=${this._onSelectPlayer}
              aria-label=${t.topBar.selectPlayerAriaLabel}
            >
              ${s.length === 0 ? d`<option value="">${t.topBar.noPlayers}</option>` : s.map(
      (_) => d`
                      <option value=${_.queue_id} ?selected=${_.queue_id === i?.selected_queue_id}>
                        ${_.display_name}
                      </option>
                    `
    )}
            </select>
            <span class="badge-flow ${a?.flow_mode ? "" : "off"}">
              ${a?.flow_mode ? "FLOW" : "XFADE"}
            </span>
          </div>

          <div class="top-controls">
            <button
              class="master-toggle ${r.dj_mode_enabled ? "active" : ""}"
              @click=${() => this._onConfigChange({ dj_mode_enabled: !r.dj_mode_enabled })}
            >
              ${t.topBar.djMode}: ${r.dj_mode_enabled ? t.topBar.on : t.topBar.off}
            </button>

            <button
              class="limiter-btn ${r.flow_master_limiter ? "active" : ""}"
              @click=${() => this._onConfigChange({ flow_master_limiter: !r.flow_master_limiter })}
              title=${t.topBar.limiterTitle}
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
                .value=${String(r.crossfade_duration)}
                @change=${(_) => this._onConfigChange({
      crossfade_duration: xt(
        Number(_.target.value)
      )
    })}
                aria-label=${t.topBar.crossfadeAriaLabel}
              />
              <span class="cf-val">${r.crossfade_duration}s</span>
            </div>
          </div>
        </header>

        ${w || this._wsError ? d`
              <div class="reconnect-banner" role="alert">
                <span>
                  <strong>${t.banner.disconnectedTitle}</strong>
                  ${this._wsError ? this._wsError : t.banner.reconnecting(i?.reconnect_attempt ?? 1)}
                  ${i?.last_error ? ` – ${i.last_error}` : ""}
                </span>
              </div>
            ` : m}

        <main class="decks-grid">
          <ma-dj-deck-live
            .lang=${e}
            .deck=${o}
            .imageUrl=${n}
            .crossfadeDuration=${r.crossfade_duration}
            .nowMs=${this._nowMs}
            @transport=${this._onTransport}
            @seek=${this._onSeekDeckA}
          ></ma-dj-deck-live>

          <ma-dj-mixer-center
            .lang=${e}
            .config=${r}
            .player=${a}
            .canTransition=${!!(i?.connected && i?.selected_queue_id && o && l && o.queue_item_id !== l.queue_item_id)}
            .cuePosition=${this._cuePosition}
            .bpmCompat=${Oe(o?.bpm, l?.bpm, e)}
            .activeTransition=${this._activeTransition}
            .nowMs=${this._nowMs}
            .deckA=${o}
            .deckBAlreadyBuffered=${v}
            .transitionPending=${this._transitionPending}
            .transitionAcceptedLock=${this._transitionAcceptedLock}
            .transitionFeedback=${this._transitionFeedback}
            @config-change=${(_) => this._onConfigChange(_.detail)}
            @trigger-transition=${this._onTriggerTransition}
            @enable-queue-crossfade=${this._onEnableQueueCrossfade}
            @volume-change=${this._onVolumeChange}
          ></ma-dj-mixer-center>

          <ma-dj-deck-cue
            .lang=${e}
            .track=${l}
            .deckABpm=${o?.bpm ?? null}
            .imageUrl=${f}
            .previewUrl=${u}
            .previewWindowStart=${this._previewWindowStart}
            .previewRequestToken=${this._previewRequestToken}
            .waveform=${this._waveformForUri === l?.uri ? this._waveform : null}
            .cuePosition=${this._cuePosition}
            .alreadyBuffered=${v}
            @request-preview=${this._onRequestPreview}
            @cue-change=${(_) => {
      this._cuePosition = _.detail, this._clearTransitionFeedback();
    }}
          ></ma-dj-deck-cue>
        </main>

        <ma-dj-queue-browser
          .lang=${e}
          .queueItems=${i?.queue_items ?? []}
          .loadedDeckBId=${l?.queue_item_id ?? null}
          .searchResults=${this._searchResults}
          .playlists=${this._playlists}
          .loadingSearch=${this._loadingSearch}
          .signedImages=${c}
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
b.styles = [te];
k([
  p({ attribute: !1 })
], b.prototype, "hass", 2);
k([
  p({ type: Boolean })
], b.prototype, "narrow", 2);
k([
  h()
], b.prototype, "_state", 2);
k([
  h()
], b.prototype, "_wsError", 2);
k([
  h()
], b.prototype, "_nowMs", 2);
k([
  h()
], b.prototype, "_manualDeckBId", 2);
k([
  h()
], b.prototype, "_cuePosition", 2);
k([
  h()
], b.prototype, "_signedImages", 2);
k([
  h()
], b.prototype, "_previewSignedUrl", 2);
k([
  h()
], b.prototype, "_previewSignedExpiresAt", 2);
k([
  h()
], b.prototype, "_previewForUri", 2);
k([
  h()
], b.prototype, "_previewWindowStart", 2);
k([
  h()
], b.prototype, "_previewRequestToken", 2);
k([
  h()
], b.prototype, "_waveform", 2);
k([
  h()
], b.prototype, "_waveformForUri", 2);
k([
  h()
], b.prototype, "_searchResults", 2);
k([
  h()
], b.prototype, "_playlists", 2);
k([
  h()
], b.prototype, "_loadingSearch", 2);
k([
  h()
], b.prototype, "_activeTransition", 2);
k([
  h()
], b.prototype, "_transitionPending", 2);
k([
  h()
], b.prototype, "_transitionAcceptedLock", 2);
k([
  h()
], b.prototype, "_transitionFeedback", 2);
k([
  ee("ma-dj-deck-cue")
], b.prototype, "_deckCue", 2);
b = k([
  X("ma-dj-panel")
], b);
export {
  b as MaDjPanel
};
