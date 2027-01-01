/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Re = globalThis, wt = Re.ShadowRoot && (Re.ShadyCSS === void 0 || Re.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, yt = Symbol(), jt = /* @__PURE__ */ new WeakMap();
let yi = class {
  constructor(t, i, r) {
    if (this._$cssResult$ = !0, r !== yt) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = i;
  }
  get styleSheet() {
    let t = this.o;
    const i = this.t;
    if (wt && t === void 0) {
      const r = i !== void 0 && i.length === 1;
      r && (t = jt.get(i)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), r && jt.set(i, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const Ri = (e) => new yi(typeof e == "string" ? e : e + "", void 0, yt), me = (e, ...t) => {
  const i = e.length === 1 ? e[0] : t.reduce((r, s, a) => r + ((n) => {
    if (n._$cssResult$ === !0) return n.cssText;
    if (typeof n == "number") return n;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + n + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + e[a + 1], e[0]);
  return new yi(i, e, yt);
}, Fi = (e, t) => {
  if (wt) e.adoptedStyleSheets = t.map((i) => i instanceof CSSStyleSheet ? i : i.styleSheet);
  else for (const i of t) {
    const r = document.createElement("style"), s = Re.litNonce;
    s !== void 0 && r.setAttribute("nonce", s), r.textContent = i.cssText, e.appendChild(r);
  }
}, Bt = wt ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((t) => {
  let i = "";
  for (const r of t.cssRules) i += r.cssText;
  return Ri(i);
})(e) : e;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Ni, defineProperty: Ui, getOwnPropertyDescriptor: Oi, getOwnPropertyNames: zi, getOwnPropertySymbols: Wi, getPrototypeOf: Hi } = Object, Oe = globalThis, It = Oe.trustedTypes, Qi = It ? It.emptyScript : "", Vi = Oe.reactiveElementPolyfillSupport, Ae = (e, t) => e, Fe = { toAttribute(e, t) {
  switch (t) {
    case Boolean:
      e = e ? Qi : null;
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
} }, kt = (e, t) => !Ni(e, t), Mt = { attribute: !0, type: String, converter: Fe, reflect: !1, useDefault: !1, hasChanged: kt };
Symbol.metadata ??= Symbol("metadata"), Oe.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
let ge = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ??= []).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, i = Mt) {
    if (i.state && (i.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((i = Object.create(i)).wrapped = !0), this.elementProperties.set(t, i), !i.noAccessor) {
      const r = Symbol(), s = this.getPropertyDescriptor(t, r, i);
      s !== void 0 && Ui(this.prototype, t, s);
    }
  }
  static getPropertyDescriptor(t, i, r) {
    const { get: s, set: a } = Oi(this.prototype, t) ?? { get() {
      return this[i];
    }, set(n) {
      this[i] = n;
    } };
    return { get: s, set(n) {
      const o = s?.call(this);
      a?.call(this, n), this.requestUpdate(t, o, r);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(t) {
    return this.elementProperties.get(t) ?? Mt;
  }
  static _$Ei() {
    if (this.hasOwnProperty(Ae("elementProperties"))) return;
    const t = Hi(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(Ae("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(Ae("properties"))) {
      const i = this.properties, r = [...zi(i), ...Wi(i)];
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
      for (const s of r) i.unshift(Bt(s));
    } else t !== void 0 && i.push(Bt(t));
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
    return Fi(t, this.constructor.elementStyles), t;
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
      const a = (r.converter?.toAttribute !== void 0 ? r.converter : Fe).toAttribute(i, r.type);
      this._$Em = t, a == null ? this.removeAttribute(s) : this.setAttribute(s, a), this._$Em = null;
    }
  }
  _$AK(t, i) {
    const r = this.constructor, s = r._$Eh.get(t);
    if (s !== void 0 && this._$Em !== s) {
      const a = r.getPropertyOptions(s), n = typeof a.converter == "function" ? { fromAttribute: a.converter } : a.converter?.fromAttribute !== void 0 ? a.converter : Fe;
      this._$Em = s;
      const o = n.fromAttribute(i, a.type);
      this[s] = o ?? this._$Ej?.get(s) ?? o, this._$Em = null;
    }
  }
  requestUpdate(t, i, r, s = !1, a) {
    if (t !== void 0) {
      const n = this.constructor;
      if (s === !1 && (a = this[t]), r ??= n.getPropertyOptions(t), !((r.hasChanged ?? kt)(a, i) || r.useDefault && r.reflect && a === this._$Ej?.get(t) && !this.hasAttribute(n._$Eu(t, r)))) return;
      this.C(t, i, r);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(t, i, { useDefault: r, reflect: s, wrapped: a }, n) {
    r && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(t) && (this._$Ej.set(t, n ?? i ?? this[t]), a !== !0 || n !== void 0) || (this._$AL.has(t) || (this.hasUpdated || r || (i = void 0), this._$AL.set(t, i)), s === !0 && this._$Em !== t && (this._$Eq ??= /* @__PURE__ */ new Set()).add(t));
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
        const { wrapped: n } = a, o = this[s];
        n !== !0 || this._$AL.has(s) || o === void 0 || this.C(s, void 0, a, o);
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
ge.elementStyles = [], ge.shadowRootOptions = { mode: "open" }, ge[Ae("elementProperties")] = /* @__PURE__ */ new Map(), ge[Ae("finalized")] = /* @__PURE__ */ new Map(), Vi?.({ ReactiveElement: ge }), (Oe.reactiveElementVersions ??= []).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const xt = globalThis, Dt = (e) => e, Ne = xt.trustedTypes, Lt = Ne ? Ne.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, ki = "$lit$", re = `lit$${Math.random().toFixed(9).slice(2)}$`, xi = "?" + re, Gi = `<${xi}>`, ne = document, Pe = () => ne.createComment(""), Ce = (e) => e === null || typeof e != "object" && typeof e != "function", $t = Array.isArray, Ki = (e) => $t(e) || typeof e?.[Symbol.iterator] == "function", Ge = `[ 	
\f\r]`, ye = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, qt = /-->/g, Rt = />/g, se = RegExp(`>|${Ge}(?:([^\\s"'>=/]+)(${Ge}*=${Ge}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Ft = /'/g, Nt = /"/g, $i = /^(?:script|style|textarea|title)$/i, Yi = (e) => (t, ...i) => ({ _$litType$: e, strings: t, values: i }), u = Yi(1), oe = Symbol.for("lit-noChange"), b = Symbol.for("lit-nothing"), Ut = /* @__PURE__ */ new WeakMap(), ae = ne.createTreeWalker(ne, 129);
function Si(e, t) {
  if (!$t(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Lt !== void 0 ? Lt.createHTML(t) : t;
}
const Ji = (e, t) => {
  const i = e.length - 1, r = [];
  let s, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", n = ye;
  for (let o = 0; o < i; o++) {
    const l = e[o];
    let d, p, f = -1, g = 0;
    for (; g < l.length && (n.lastIndex = g, p = n.exec(l), p !== null); ) g = n.lastIndex, n === ye ? p[1] === "!--" ? n = qt : p[1] !== void 0 ? n = Rt : p[2] !== void 0 ? ($i.test(p[2]) && (s = RegExp("</" + p[2], "g")), n = se) : p[3] !== void 0 && (n = se) : n === se ? p[0] === ">" ? (n = s ?? ye, f = -1) : p[1] === void 0 ? f = -2 : (f = n.lastIndex - p[2].length, d = p[1], n = p[3] === void 0 ? se : p[3] === '"' ? Nt : Ft) : n === Nt || n === Ft ? n = se : n === qt || n === Rt ? n = ye : (n = se, s = void 0);
    const h = n === se && e[o + 1].startsWith("/>") ? " " : "";
    a += n === ye ? l + Gi : f >= 0 ? (r.push(d), l.slice(0, f) + ki + l.slice(f) + re + h) : l + re + (f === -2 ? o : h);
  }
  return [Si(e, a + (e[i] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
};
class Ee {
  constructor({ strings: t, _$litType$: i }, r) {
    let s;
    this.parts = [];
    let a = 0, n = 0;
    const o = t.length - 1, l = this.parts, [d, p] = Ji(t, i);
    if (this.el = Ee.createElement(d, r), ae.currentNode = this.el.content, i === 2 || i === 3) {
      const f = this.el.content.firstChild;
      f.replaceWith(...f.childNodes);
    }
    for (; (s = ae.nextNode()) !== null && l.length < o; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const f of s.getAttributeNames()) if (f.endsWith(ki)) {
          const g = p[n++], h = s.getAttribute(f).split(re), x = /([.?@])?(.*)/.exec(g);
          l.push({ type: 1, index: a, name: x[2], strings: h, ctor: x[1] === "." ? Xi : x[1] === "?" ? er : x[1] === "@" ? tr : ze }), s.removeAttribute(f);
        } else f.startsWith(re) && (l.push({ type: 6, index: a }), s.removeAttribute(f));
        if ($i.test(s.tagName)) {
          const f = s.textContent.split(re), g = f.length - 1;
          if (g > 0) {
            s.textContent = Ne ? Ne.emptyScript : "";
            for (let h = 0; h < g; h++) s.append(f[h], Pe()), ae.nextNode(), l.push({ type: 2, index: ++a });
            s.append(f[g], Pe());
          }
        }
      } else if (s.nodeType === 8) if (s.data === xi) l.push({ type: 2, index: a });
      else {
        let f = -1;
        for (; (f = s.data.indexOf(re, f + 1)) !== -1; ) l.push({ type: 7, index: a }), f += re.length - 1;
      }
      a++;
    }
  }
  static createElement(t, i) {
    const r = ne.createElement("template");
    return r.innerHTML = t, r;
  }
}
function be(e, t, i = e, r) {
  if (t === oe) return t;
  let s = r !== void 0 ? i._$Co?.[r] : i._$Cl;
  const a = Ce(t) ? void 0 : t._$litDirective$;
  return s?.constructor !== a && (s?._$AO?.(!1), a === void 0 ? s = void 0 : (s = new a(e), s._$AT(e, i, r)), r !== void 0 ? (i._$Co ??= [])[r] = s : i._$Cl = s), s !== void 0 && (t = be(e, s._$AS(e, t.values), s, r)), t;
}
class Zi {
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
    const { el: { content: i }, parts: r } = this._$AD, s = (t?.creationScope ?? ne).importNode(i, !0);
    ae.currentNode = s;
    let a = ae.nextNode(), n = 0, o = 0, l = r[0];
    for (; l !== void 0; ) {
      if (n === l.index) {
        let d;
        l.type === 2 ? d = new Be(a, a.nextSibling, this, t) : l.type === 1 ? d = new l.ctor(a, l.name, l.strings, this, t) : l.type === 6 && (d = new ir(a, this, t)), this._$AV.push(d), l = r[++o];
      }
      n !== l?.index && (a = ae.nextNode(), n++);
    }
    return ae.currentNode = ne, s;
  }
  p(t) {
    let i = 0;
    for (const r of this._$AV) r !== void 0 && (r.strings !== void 0 ? (r._$AI(t, r, i), i += r.strings.length - 2) : r._$AI(t[i])), i++;
  }
}
class Be {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t, i, r, s) {
    this.type = 2, this._$AH = b, this._$AN = void 0, this._$AA = t, this._$AB = i, this._$AM = r, this.options = s, this._$Cv = s?.isConnected ?? !0;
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
    t = be(this, t, i), Ce(t) ? t === b || t == null || t === "" ? (this._$AH !== b && this._$AR(), this._$AH = b) : t !== this._$AH && t !== oe && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : Ki(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== b && Ce(this._$AH) ? this._$AA.nextSibling.data = t : this.T(ne.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    const { values: i, _$litType$: r } = t, s = typeof r == "number" ? this._$AC(t) : (r.el === void 0 && (r.el = Ee.createElement(Si(r.h, r.h[0]), this.options)), r);
    if (this._$AH?._$AD === s) this._$AH.p(i);
    else {
      const a = new Zi(s, this), n = a.u(this.options);
      a.p(i), this.T(n), this._$AH = a;
    }
  }
  _$AC(t) {
    let i = Ut.get(t.strings);
    return i === void 0 && Ut.set(t.strings, i = new Ee(t)), i;
  }
  k(t) {
    $t(this._$AH) || (this._$AH = [], this._$AR());
    const i = this._$AH;
    let r, s = 0;
    for (const a of t) s === i.length ? i.push(r = new Be(this.O(Pe()), this.O(Pe()), this, this.options)) : r = i[s], r._$AI(a), s++;
    s < i.length && (this._$AR(r && r._$AB.nextSibling, s), i.length = s);
  }
  _$AR(t = this._$AA.nextSibling, i) {
    for (this._$AP?.(!1, !0, i); t !== this._$AB; ) {
      const r = Dt(t).nextSibling;
      Dt(t).remove(), t = r;
    }
  }
  setConnected(t) {
    this._$AM === void 0 && (this._$Cv = t, this._$AP?.(t));
  }
}
class ze {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, i, r, s, a) {
    this.type = 1, this._$AH = b, this._$AN = void 0, this.element = t, this.name = i, this._$AM = s, this.options = a, r.length > 2 || r[0] !== "" || r[1] !== "" ? (this._$AH = Array(r.length - 1).fill(new String()), this.strings = r) : this._$AH = b;
  }
  _$AI(t, i = this, r, s) {
    const a = this.strings;
    let n = !1;
    if (a === void 0) t = be(this, t, i, 0), n = !Ce(t) || t !== this._$AH && t !== oe, n && (this._$AH = t);
    else {
      const o = t;
      let l, d;
      for (t = a[0], l = 0; l < a.length - 1; l++) d = be(this, o[r + l], i, l), d === oe && (d = this._$AH[l]), n ||= !Ce(d) || d !== this._$AH[l], d === b ? t = b : t !== b && (t += (d ?? "") + a[l + 1]), this._$AH[l] = d;
    }
    n && !s && this.j(t);
  }
  j(t) {
    t === b ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
}
class Xi extends ze {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === b ? void 0 : t;
  }
}
class er extends ze {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== b);
  }
}
class tr extends ze {
  constructor(t, i, r, s, a) {
    super(t, i, r, s, a), this.type = 5;
  }
  _$AI(t, i = this) {
    if ((t = be(this, t, i, 0) ?? b) === oe) return;
    const r = this._$AH, s = t === b && r !== b || t.capture !== r.capture || t.once !== r.once || t.passive !== r.passive, a = t !== b && (r === b || s);
    s && this.element.removeEventListener(this.name, this, r), a && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class ir {
  constructor(t, i, r) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = i, this.options = r;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    be(this, t);
  }
}
const rr = xt.litHtmlPolyfillSupport;
rr?.(Ee, Be), (xt.litHtmlVersions ??= []).push("3.3.3");
const sr = (e, t, i) => {
  const r = i?.renderBefore ?? t;
  let s = r._$litPart$;
  if (s === void 0) {
    const a = i?.renderBefore ?? null;
    r._$litPart$ = s = new Be(t.insertBefore(Pe(), a), a, void 0, i ?? {});
  }
  return s._$AI(e), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const St = globalThis;
let G = class extends ge {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    const t = super.createRenderRoot();
    return this.renderOptions.renderBefore ??= t.firstChild, t;
  }
  update(t) {
    const i = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = sr(i, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(!0);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(!1);
  }
  render() {
    return oe;
  }
};
G._$litElement$ = !0, G.finalized = !0, St.litElementHydrateSupport?.({ LitElement: G });
const ar = St.litElementPolyfillSupport;
ar?.({ LitElement: G });
(St.litElementVersions ??= []).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const _e = (e) => (t, i) => {
  i !== void 0 ? i.addInitializer(() => {
    customElements.define(e, t);
  }) : customElements.define(e, t);
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const nr = { attribute: !0, type: String, converter: Fe, reflect: !1, hasChanged: kt }, or = (e = nr, t, i) => {
  const { kind: r, metadata: s } = i;
  let a = globalThis.litPropertyMetadata.get(s);
  if (a === void 0 && globalThis.litPropertyMetadata.set(s, a = /* @__PURE__ */ new Map()), r === "setter" && ((e = Object.create(e)).wrapped = !0), a.set(i.name, e), r === "accessor") {
    const { name: n } = i;
    return { set(o) {
      const l = t.get.call(this);
      t.set.call(this, o), this.requestUpdate(n, l, e, !0, o);
    }, init(o) {
      return o !== void 0 && this.C(n, void 0, e, o), o;
    } };
  }
  if (r === "setter") {
    const { name: n } = i;
    return function(o) {
      const l = this[n];
      t.call(this, o), this.requestUpdate(n, l, e, !0, o);
    };
  }
  throw Error("Unsupported decorator location: " + r);
};
function v(e) {
  return (t, i) => typeof i == "object" ? or(e, t, i) : ((r, s, a) => {
    const n = s.hasOwnProperty(a);
    return s.constructor.createProperty(a, r), n ? Object.getOwnPropertyDescriptor(s, a) : void 0;
  })(e, t, i);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function m(e) {
  return v({ ...e, state: !0, attribute: !1 });
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const lr = (e, t, i) => (i.configurable = !0, i.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(e, t, i), i);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function le(e, t) {
  return (i, r, s) => {
    const a = (n) => n.renderRoot?.querySelector(e) ?? null;
    return lr(i, r, { get() {
      return a(this);
    } });
  };
}
const dr = {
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
}, cr = {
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
function ur(e, t) {
  const i = typeof e == "string" ? e.trim() : "", r = typeof t == "string" ? t.trim() : "";
  return (i || r).toLowerCase().startsWith("de") ? "de" : "en";
}
function q(e) {
  return e === "de" ? dr : cr;
}
const pr = 3, hr = 15, Ti = 15, Te = 30;
function fr(e) {
  return Number.isFinite(e) ? Math.max(pr, Math.min(hr, Math.round(e))) : 8;
}
function Me(e) {
  return Number.isFinite(e) ? Math.max(0, Math.min(100, Math.round(e))) : 0;
}
function ee(e) {
  if (e == null || !Number.isFinite(e))
    return "--:--";
  const t = Math.max(0, Math.floor(e)), i = Math.floor(t / 60), r = t % 60;
  return `${String(i).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}
function Ai(e) {
  if (e == null || !Number.isFinite(e))
    return "--:--";
  const t = Math.max(0, Math.ceil(e)), i = Math.floor(t / 60), r = t % 60;
  return `-${String(i).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}
function je(e) {
  if (e == null || !Number.isFinite(e))
    return "--:--.-";
  const t = Math.max(0, Math.round(e * 10) / 10), i = Math.floor(t / 60), r = Math.floor(t % 60), s = Math.round((t - Math.floor(t)) * 10);
  return s === 10 ? `${i}:${String(r + 1).padStart(2, "0")}.0` : `${i}:${String(r).padStart(2, "0")}.${s}`;
}
function Ot(e, t, i) {
  const r = i != null && Number.isFinite(i) && i > 5 ? i - 4 : i != null && Number.isFinite(i) && i > 1 ? i - 1 : Math.max(0, e + Math.max(0, t)), s = Math.max(0, Math.min(r, e + t));
  return Math.round(s * 10) / 10;
}
function gr(e, t = 48) {
  const i = e.length;
  if (i === 0 || t <= 0) return [];
  const r = Math.min(t, i), s = [];
  let a = 0;
  for (let n = 0; n < r; n += 1) {
    const o = Math.floor(n * i / r), l = Math.max(o + 1, Math.floor((n + 1) * i / r));
    let d = 0, p = 0;
    for (let g = o; g < l && g < i; g += 1) {
      const h = e[g];
      d += h * h, p += 1;
    }
    const f = p > 0 ? Math.sqrt(d / p) : 0;
    s.push(f), f > a && (a = f);
  }
  return s.map((n) => {
    if (a <= 0) return 0.06;
    const o = Math.max(0.06, Math.min(1, n / a));
    return Math.round(o * 1e3) / 1e3;
  });
}
function br(e, t = "de") {
  const i = q(t).flowStatus;
  switch (e) {
    case "accepted":
      return null;
    case "hard_cut":
      return {
        status: "hard_cut",
        kind: "info",
        message: i.hard_cut
      };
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
function De(e, t, i = 2) {
  const r = Number.isFinite(e) ? Math.max(0, e) : 0;
  if (r <= i) return 0;
  let s = Math.floor(r) - i;
  return t != null && Number.isFinite(t) && t > 5 && (s = Math.min(s, Math.max(0, Math.floor(t) - 5))), Math.max(0, s);
}
function pe(e, t, i) {
  return i !== null && Number.isFinite(i) && i > 0 && e >= t && e < t + i - 0.1;
}
function Pi(e, t) {
  if (!e || !Number.isFinite(e.durationSec) || e.durationSec <= 0)
    return { active: !1, remainingSec: 0, progressPct: 0 };
  const i = Math.max(0, (t - e.startedAtMs) / 1e3), r = Math.max(0, e.durationSec - i);
  return {
    active: r > 0,
    remainingSec: r,
    progressPct: Math.min(100, i / e.durationSec * 100)
  };
}
function Ci(e, t, i = "de") {
  if (e == null || t === null || t === void 0 || !Number.isFinite(e) || !Number.isFinite(t) || e <= 0 || t <= 0)
    return {
      tier: "neutral",
      deltaPct: null,
      formattedDelta: "N/A",
      recommendedPreset: null,
      label: q(i).bpm.missing,
      syncCapable: !1,
      normalizedBpmB: null
    };
  const r = [t, t * 2, t / 2];
  let s = r[0], a = Math.abs(e - s);
  for (const f of r.slice(1)) {
    const g = Math.abs(e - f);
    g < a && (a = g, s = f);
  }
  const n = (s - e) / e * 100, o = Math.abs(s - e) / e, l = Math.round(n * 10) / 10, p = `${l > 0 ? "+" : ""}${l.toFixed(1)}%`;
  return o <= 0.12 ? {
    tier: "green",
    deltaPct: l,
    formattedDelta: p,
    recommendedPreset: "club_bass_swap",
    label: "Bass-Swap",
    syncCapable: o <= 0.06,
    normalizedBpmB: s
  } : o <= 0.2 ? {
    tier: "yellow",
    deltaPct: l,
    formattedDelta: p,
    recommendedPreset: "echo_out",
    label: "Echo-Out",
    syncCapable: !1,
    normalizedBpmB: s
  } : {
    tier: "red",
    deltaPct: l,
    formattedDelta: p,
    recommendedPreset: "quick_cut",
    label: "Quick-Cut",
    syncCapable: !1,
    normalizedBpmB: s
  };
}
function Tt(e, t = Date.now()) {
  if (!e) return 0;
  const i = Number.isFinite(e.elapsed_time) ? e.elapsed_time : 0;
  if (e.state !== "playing")
    return Math.max(0, i);
  const r = (e.elapsed_time_last_updated || t / 1e3) * 1e3, s = Math.max(0, (t - r) / 1e3), a = Number.isFinite(e.playback_speed) && e.playback_speed > 0 ? e.playback_speed : 1, n = i + s * a;
  return e.duration && e.duration > 0 ? Math.min(e.duration, Math.max(0, n)) : Math.max(0, n);
}
function mr(e, t) {
  return t === "playing" && e !== null && e !== void 0 && Number.isFinite(e) && e <= Ti;
}
function X(e) {
  return !e || e.is_seekable === !1 ? !1 : e.duration !== null && e.duration !== void 0 && e.duration > 0;
}
function ke(e, t) {
  if (!e) return null;
  const i = e.active_transition?.target_item_id ?? null;
  if (i && (!t || t === i) && e.deck_b_default?.queue_item_id === i)
    return e.deck_b_default;
  if (t) {
    const r = e.queue_items.find((s) => s.queue_item_id === t);
    if (r) return r;
    if (e.deck_b_default?.queue_item_id === t)
      return e.deck_b_default;
  }
  return e.deck_b_default ?? e.queue_items[0] ?? null;
}
function Ue(e) {
  return e == null || !Number.isFinite(e) || e <= 0 ? "-- BPM" : `${e.toFixed(1)} BPM`;
}
function z(e) {
  return !e || typeof e != "string" ? !1 : e.includes("/api/ma_dj/guest/image") ? !0 : e.includes("/api/ma_dj/") ? e.includes("authSig=") : !0;
}
const Ei = "https://ma-dj.vs-net.uk";
function _r(e, t, i = `${Ei}/guest`) {
  const r = String(e || "").trim(), s = i.replace(/\/+$/, ""), a = new URLSearchParams();
  r && a.set("token", r);
  const n = typeof t == "string" ? t.trim().replace(/\/+$/, "") : "";
  if (n && /^https:\/\//i.test(n))
    try {
      const l = new URL(n).origin, d = new URL(s).origin;
      l !== d && a.set("ha", l);
    } catch {
    }
  const o = a.toString();
  return o ? `${s}?${o}` : s;
}
function vr(e, t) {
  const i = String(t || "").trim().replace(/\/+$/, ""), r = new URLSearchParams();
  e && r.set("token", e.trim());
  const s = r.toString();
  return `${i}/ma-dj-app/guest${s ? `?${s}` : ""}`;
}
function wr(e, t = `${Ei}/`) {
  const i = t.endsWith("/") ? t : `${t}/`, r = typeof e == "string" ? e.trim().replace(/\/+$/, "") : "";
  if (r && /^https:\/\//i.test(r))
    try {
      return `${i}?ha=${encodeURIComponent(new URL(r).origin)}`;
    } catch {
    }
  return i;
}
function yr(e) {
  const t = new TextEncoder().encode(e);
  let i = "";
  for (let r = 0; r < t.length; r += 1)
    i += String.fromCharCode(t[r]);
  return btoa(i).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
const ve = me`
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
var kr = Object.defineProperty, xr = Object.getOwnPropertyDescriptor, K = (e, t, i, r) => {
  for (var s = r > 1 ? void 0 : r ? xr(t, i) : t, a = e.length - 1, n; a >= 0; a--)
    (n = e[a]) && (s = (r ? n(t, i, s) : n(s)) || s);
  return r && s && kr(t, i, s), s;
};
let H = class extends G {
  constructor() {
    super(...arguments), this.lang = "de", this.deck = null, this.imageUrl = null, this.crossfadeDuration = 8, this.nowMs = Date.now(), this._seekDragging = !1, this._seekPreviewSec = null, this._brokenImageUrl = null;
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
    const e = q(this.lang).deckLive, t = this.deck;
    if (!t)
      return u`
        <section class="deck-card deck-a">
          <div class="deck-top">
            <span class="deck-label">DECK A · LIVE</span>
            <span class="pill">IDLE</span>
          </div>
          <div class="empty-state">${e.empty}</div>
        </section>
      `;
    const i = Tt(t, this.nowMs), r = t.duration && t.duration > 0 ? t.duration : null, s = r !== null ? Math.max(0, r - i) : null, a = mr(s, t.state), n = this._seekDragging && this._seekPreviewSec !== null ? this._seekPreviewSec : i, o = r !== null ? Math.min(100, n / r * 100) : 0, l = r !== null && t.is_seekable ? Math.min(40, this.crossfadeDuration / r * 100) : 0, d = t.state === "playing", p = !!(t.is_live || !t.is_seekable), f = z(this.imageUrl) ? this.imageUrl : z(t.image_url) ? t.image_url : null, g = f && f !== this._brokenImageUrl ? f : null;
    return u`
      <section class="deck-card deck-a">
        <div class="deck-top">
          <span class="deck-label">DECK A · ON AIR / LIVE</span>
          <span class="pill ${d ? "on-air" : ""}">
            ${d ? "● ON AIR" : t.state.toUpperCase()}
          </span>
        </div>

        <div class="track-header">
          <div class="cover">
            ${g ? u`<img src=${g} alt=${t.title} @error=${() => {
      this._brokenImageUrl = g;
    }} />` : "♫"}
          </div>
          <div class="track-meta">
            <div class="track-title" title=${t.title}>${t.title}</div>
            <div class="track-artist" title=${t.artist}>${t.artist || e.unknownArtist}</div>
            ${p && t.stream_title ? u`<div class="stream-title" title=${t.stream_title}>♫ ${t.stream_title}</div>` : b}
            <div class="badges-row">
              <span class="bpm-badge">${Ue(t.bpm)}</span>
              ${t.camelot_key ? u`<span class="key-badge">${t.camelot_key}</span>` : b}
              ${p ? u`<span class="pill on-air">● LIVE</span>` : b}
            </div>
          </div>
        </div>

        <div class="time-display">
          <div>
            ${p ? u`<div class="live-time-badge">● LIVE</div>` : u`
                  <div class="elapsed-label">${e.remaining}</div>
                  <div class="remaining ${a ? "warning" : ""}">
                    ${Ai(s)}
                  </div>
                `}
          </div>
          <div class="elapsed-block">
            <span class="elapsed-label">${e.elapsed}</span>
            <span class="elapsed-val">
              ${p ? ee(i) : `${ee(i)} / ${ee(r)}`}
            </span>
            ${t.seek_offset > 0.5 ? u`<span class="offset-note">Offset +${t.seek_offset.toFixed(1)}s</span>` : b}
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
            <div class="progress-fill" style="width: ${o.toFixed(2)}%"></div>
            ${l > 0 ? u`<div
                  class="outro-zone"
                  style="width: ${l.toFixed(2)}%"
                  title=${e.outroZoneTitle(this.crossfadeDuration)}
                ></div>` : b}
            <div class="playhead" style="left: ${o.toFixed(2)}%"></div>
            ${this._seekDragging && this._seekPreviewSec !== null ? u`<span
                  class="seek-preview-label"
                  style="left: ${Math.max(10, Math.min(90, o)).toFixed(2)}%"
                >${ee(this._seekPreviewSec)}</span>` : b}
          </div>
          <div class="phase-legend">
            <span>${t.is_seekable ? e.tapDragToSeek : "LIVE"}</span>
            <span>${l > 0 ? e.outroZoneLegend(this.crossfadeDuration) : "LIVE"}</span>
          </div>
        </div>

        <button
          type="button"
          class="transport-btn ${d ? "playing" : "paused"}"
          @click=${this._onPlayPause}
          title=${d ? e.pauseTitle : e.playTitle}
          aria-label=${d ? e.pauseTitle : e.playTitle}
        >
          <span class="transport-icon">${d ? "❚❚" : "▶"}</span>
          <span>${d ? e.pauseLabel : e.playLabel}</span>
        </button>

        <div class="status-pills">
          <span class="pill ${t.intro_skipped ? "active-yellow" : ""}">INTRO SKIPPED</span>
          <span class="pill ${t.outro_armed ? "active-amber" : ""}">OUTRO ARMED</span>
          <span class="pill ${t.flow_active ? "active-green" : ""}">FLOW ACTIVE</span>
        </div>
      </section>
    `;
  }
};
H.styles = [
  ve,
  me`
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

      .live-time-badge {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-family: var(--dj-mono);
        font-size: 26px;
        font-weight: 900;
        letter-spacing: 0.08em;
        color: #ff6b63;
        background: var(--dj-red-dim);
        border: 1px solid var(--dj-red);
        border-radius: 8px;
        padding: 4px 12px;
        animation: blink-red 1.4s ease-in-out infinite;
      }

      .stream-title {
        font-size: 12px;
        font-weight: 600;
        color: var(--dj-deck-a);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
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
        width: 100%;
        min-height: 46px;
        padding: 10px 16px;
        border-radius: 10px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        font-family: var(--dj-mono);
        font-size: 14px;
        font-weight: 900;
        letter-spacing: 0.1em;
        cursor: pointer;
        touch-action: manipulation;
        transition: transform 90ms ease, filter 120ms ease, box-shadow 140ms ease;
      }

      .transport-btn:hover {
        filter: brightness(1.08);
      }

      .transport-btn:active {
        transform: scale(0.98);
      }

      .transport-btn.paused {
        border: 2px solid var(--dj-green);
        background: linear-gradient(180deg, #34d85e 0%, #20a844 100%);
        color: #051409;
        box-shadow: 0 4px 16px rgba(48, 209, 88, 0.35);
      }

      .transport-btn.playing {
        border: 2px solid var(--dj-deck-a);
        background: linear-gradient(
          180deg,
          rgba(0, 210, 255, 0.28) 0%,
          rgba(0, 210, 255, 0.14) 100%
        );
        color: var(--dj-deck-a);
        box-shadow: 0 0 18px rgba(0, 210, 255, 0.25);
      }

      .transport-icon {
        font-size: 16px;
        line-height: 1;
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
K([
  v({ type: String })
], H.prototype, "lang", 2);
K([
  v({ type: Object })
], H.prototype, "deck", 2);
K([
  v({ type: String })
], H.prototype, "imageUrl", 2);
K([
  v({ type: Number })
], H.prototype, "crossfadeDuration", 2);
K([
  v({ type: Number })
], H.prototype, "nowMs", 2);
K([
  m()
], H.prototype, "_seekDragging", 2);
K([
  m()
], H.prototype, "_seekPreviewSec", 2);
K([
  m()
], H.prototype, "_brokenImageUrl", 2);
K([
  le(".phase-bar")
], H.prototype, "_phaseBarEl", 2);
H = K([
  _e("ma-dj-deck-live")
], H);
var $r = Object.defineProperty, Sr = Object.getOwnPropertyDescriptor, U = (e, t, i, r) => {
  for (var s = r > 1 ? void 0 : r ? Sr(t, i) : t, a = e.length - 1, n; a >= 0; a--)
    (n = e[a]) && (s = (r ? n(t, i, s) : n(s)) || s);
  return r && s && $r(t, i, s), s;
};
let N = class extends G {
  constructor() {
    super(...arguments), this.lang = "de", this.track = null, this.deckABpm = null, this.imageUrl = null, this.previewUrl = null, this.previewWindowStart = 0, this.previewRequestToken = 0, this.waveform = null, this.cuePosition = null, this.alreadyBuffered = !1, this.guestModeEnabled = !1, this.deckBLocked = !1, this._previewPlaying = !1, this._previewLoading = !1, this._previewTime = 0, this._previewVolume = 0.85, this._previewError = null, this._audioDuration = null, this._windowStartSec = 0, this._localWaveform = null, this._isDragging = !1, this._brokenImageUrl = null, this._loadedTrackId = null, this._pendingSeekTime = null, this._desiredTargetTime = null, this._wasPlayingBeforeDrag = !1, this._audioCtx = null, this._gainNode = null, this._sourceNode = null, this._decodedBuffer = null, this._decodedForUrl = null, this._fetchAbort = null, this._playStartCtxTime = 0, this._playStartOffset = 0, this._rafId = null, this._useHtmlAudioFallback = !1, this._tickWebAudio = () => {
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
    (e.has("previewUrl") || e.has("previewRequestToken")) && (this._previewLoading || this._previewPlaying) && z(this.previewUrl) && (this._isLiveTrack() ? this._startLiveAudio(this.previewUrl) : this._useHtmlAudioFallback ? (this._windowStartSec = this.previewWindowStart, this._startHtmlAudioFallback(this.previewUrl)) : this._decodedForUrl !== this.previewUrl && this._loadAndStartPreview());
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
      duration: Te,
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
    const s = Math.max(0, r.duration - 0.05), a = Math.max(0, Math.min(e - this._windowStartSec, s)), n = t.createBufferSource();
    n.buffer = r, n.connect(i), n.onended = () => {
      if (this._sourceNode === n) {
        this._sourceNode = null, this._rafId !== null && (window.cancelAnimationFrame(this._rafId), this._rafId = null);
        const o = this._windowStartSec + r.duration;
        this._previewTime = o;
        const l = this.track?.duration ?? null;
        if (this.track && X(this.track) && l !== null && o < l - 1 && !document.hidden) {
          this._requestPreviewWindow(Math.floor(o), o);
          return;
        }
        this._previewPlaying = !1;
      }
    }, this._sourceNode = n, this._playStartCtxTime = t.currentTime, this._playStartOffset = a, this._previewTime = this._windowStartSec + a, this._previewPlaying = !0, n.start(0, a), this._rafId = window.requestAnimationFrame(this._tickWebAudio);
  }
  _startHtmlAudioFallback(e) {
    const t = this._audioEl;
    if (!t) return;
    (!t.src || !t.src.includes(e)) && (t.src = e), t.volume = this._previewVolume;
    const i = this._desiredTargetTime ?? this._previewTime;
    this._desiredTargetTime = null, X(this.track) && i > this._windowStartSec && this._applyAudioSeek(i), this._previewLoading = !1, this._previewPlaying = !0, t.play().catch((r) => {
      this._previewError = this._formatPlayError(r), this._previewPlaying = !1;
    });
  }
  async _loadAndStartPreview() {
    const e = this.previewUrl, t = this._loadedTrackId;
    if (!z(e)) return;
    const i = this._ensureAudioContext();
    if (!i) {
      this._useHtmlAudioFallback = !0, this._windowStartSec = this.previewWindowStart, this._startHtmlAudioFallback(e);
      return;
    }
    if (this._decodedBuffer && this._decodedForUrl === e) {
      this._previewLoading = !1;
      const s = this._desiredTargetTime ?? this._previewTime;
      this._desiredTargetTime = null;
      const a = pe(s, this._windowStartSec, this._decodedBuffer.duration) ? s : this._windowStartSec;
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
          this._fetchAbort = null, this._previewLoading = !1, this._previewPlaying = !1, this._previewError = q(this.lang).deckCue.errSeekUnsupported;
          return;
        }
        throw new Error(`HTTP ${s.status}`);
      }
      const a = s.headers.get("X-Preview-Start"), n = a !== null && Number.isFinite(Number(a)) ? Math.max(0, Number(a)) : this.previewWindowStart, o = await s.arrayBuffer();
      if (this._loadedTrackId !== t || !this._previewLoading || r.signal.aborted)
        return;
      const l = await i.decodeAudioData(o);
      if (this._loadedTrackId !== t || !this._previewLoading || r.signal.aborted)
        return;
      this._decodedBuffer = l, this._decodedForUrl = e, this._windowStartSec = n, this._audioDuration = l.duration, this._localWaveform = gr(l.getChannelData(0), 48), this._previewLoading = !1, this._fetchAbort = null;
      const d = this._desiredTargetTime ?? this._previewTime;
      this._desiredTargetTime = null;
      const p = pe(d, n, l.duration) ? d : n;
      this._startBufferAt(p);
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
    const t = q(this.lang).deckCue, i = String(e);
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
      if (pe(e, this._windowStartSec, this._decodedBuffer.duration))
        this._previewPlaying ? this._startBufferAt(e) : this._previewTime = e;
      else if (t && (this._previewPlaying || this._previewLoading)) {
        const n = De(e, this.track?.duration);
        this._requestPreviewWindow(n, e);
      } else
        this._previewTime = e;
      return;
    }
    if (t && (this._previewPlaying || this._previewLoading) && !pe(e, this._windowStartSec, i)) {
      const n = De(e, this.track?.duration);
      this._requestPreviewWindow(n, e);
      return;
    }
    const r = Math.max(0, e - this._windowStartSec);
    this._pendingSeekTime = r;
    const s = this._audioEl;
    if (!s || s.readyState < 1) return;
    const a = this._getSeekableMax();
    a !== null && a > 0 && (s.currentTime = Math.max(0, Math.min(r, a)), this._pendingSeekTime = r > a ? r : null);
  }
  _isLiveTrack() {
    return !!(this.track && (this.track.is_live || !X(this.track)));
  }
  _startLiveAudio(e) {
    const t = this._audioEl;
    t && ((!t.src || !t.src.includes(e)) && (t.src = e), t.volume = this._previewVolume, this._previewLoading = !0, this._previewPlaying = !1, this._previewError = null, t.play().catch((i) => {
      this._previewError = this._formatPlayError(i), this._previewLoading = !1, this._previewPlaying = !1;
    }));
  }
  _togglePreview() {
    if (!this.track || this.track.can_preview === !1) return;
    if (this._previewPlaying || this._previewLoading) {
      this.stopPreview();
      return;
    }
    if (this._previewError = null, this._isLiveTrack()) {
      z(this.previewUrl) ? this._startLiveAudio(this.previewUrl) : this._requestPreviewWindow(0, 0);
      return;
    }
    if (this._ensureAudioContext(), this._decodedBuffer && !this._useHtmlAudioFallback && pe(this._previewTime, this._windowStartSec, this._decodedBuffer.duration)) {
      this._startBufferAt(this._previewTime);
      return;
    }
    const e = De(this._previewTime, this.track.duration);
    if (z(this.previewUrl) && this.previewWindowStart === e) {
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
  _onAudioPlaying() {
    this._previewLoading = !1, this._previewPlaying = !0;
  }
  _onAudioEnded() {
    this._previewLoading = !1, this._previewPlaying = !1;
  }
  _onAudioError() {
    this._previewLoading = !1, this._previewPlaying = !1, this._previewError = q(this.lang).deckCue.errAudioLoad;
  }
  _seekFromPointer(e, t) {
    if (!this.track || !X(this.track) || !this._waveformEl) return;
    const i = this._waveformEl.getBoundingClientRect();
    if (i.width <= 0) return;
    const r = Math.max(0, Math.min(1, (e - i.left) / i.width)), s = this.track.duration ?? 0, a = Math.round(r * s * 10) / 10;
    this._previewTime = a, this._applyAudioSeek(a, t);
  }
  _onPointerDown(e) {
    !this.track || !X(this.track) || (this._wasPlayingBeforeDrag = this._previewPlaying || this._previewLoading, this._wasPlayingBeforeDrag && this._ensureAudioContext(), this._isDragging = !0, e.currentTarget.setPointerCapture(e.pointerId), this._seekFromPointer(e.clientX, !1));
  }
  _onPointerMove(e) {
    this._isDragging && this._seekFromPointer(e.clientX, !1);
  }
  _onPointerUp() {
    if (!this._isDragging) return;
    this._isDragging = !1;
    const e = this._wasPlayingBeforeDrag;
    if (this._wasPlayingBeforeDrag = !1, e && this.track && !pe(
      this._previewTime,
      this._windowStartSec,
      this._decodedBuffer?.duration ?? this._audioDuration
    )) {
      const t = De(this._previewTime, this.track.duration);
      this._requestPreviewWindow(t, this._previewTime);
    }
  }
  _onPointerCancel() {
    this._isDragging = !1, this._wasPlayingBeforeDrag = !1;
  }
  _onSetCue() {
    if (!this.track || !X(this.track)) return;
    const e = Math.round(this._previewTime * 10) / 10;
    this._emitCueChange(Ot(e, 0, this.track.duration));
  }
  _onNudgeCue(e) {
    if (!this.track || !X(this.track)) return;
    const t = this.cuePosition ?? this._previewTime, i = Ot(t, e, this.track.duration);
    this._emitCueChange(i), this._previewTime = i, this._applyAudioSeek(i);
  }
  _onJumpCue() {
    !this.track || !X(this.track) || this.cuePosition === null || (this._previewTime = this.cuePosition, this._applyAudioSeek(this.cuePosition));
  }
  _onClearCue() {
    this._emitCueChange(null);
  }
  render() {
    const e = q(this.lang).deckCue, t = q(this.lang).mixer.autoIntroSkip, i = this.track;
    if (!i)
      return u`
        <section class="deck-card deck-b">
          <div class="deck-top">
            <span class="deck-label">DECK B · CUE / PREVIEW</span>
            <span class="pill">EMPTY</span>
          </div>
          <div class="empty-state">${e.empty}</div>
          <audio style="display:none"></audio>
        </section>
      `;
    const r = X(i), s = !!(i.is_live || !r), a = i.can_preview === !1, n = i.source_warning || e.singleStreamBlocked, o = !s && i.duration && i.duration > 0 ? i.duration : null, l = Ci(this.deckABpm, i.bpm, this.lang), d = o !== null ? Math.min(100, this._previewTime / o * 100) : 0, p = o !== null && this.cuePosition !== null ? Math.min(100, this.cuePosition / o * 100) : null, f = !!(this.waveform && this.waveform.length > 0), g = !!(!f && this._localWaveform && this._localWaveform.length > 0 && this._audioDuration !== null && o !== null), h = o !== null && o > 0 ? Math.max(0, Math.min(100, this._windowStartSec / o * 100)) : 0, x = o !== null && o > 0 && this._audioDuration !== null ? Math.max(4, Math.min(100 - h, this._audioDuration / o * 100)) : 0, c = z(this.imageUrl) ? this.imageUrl : z(i.image_url) ? i.image_url : null, D = c && c !== this._brokenImageUrl ? c : null;
    return u`
      <section class="deck-card deck-b">
        <div class="deck-top">
          <span class="deck-label">DECK B · CUE / PREVIEW</span>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            ${this.guestModeEnabled || this.deckBLocked ? u`<button
                  type="button"
                  class="pill ${this.deckBLocked ? "active-amber" : ""}"
                  style="cursor:pointer;"
                  title=${q(this.lang).guestHost.deckBLockTitle}
                  @click=${() => this.dispatchEvent(
      new CustomEvent("toggle-deck-b-lock", { bubbles: !0, composed: !0 })
    )}
                >
                  ${this.deckBLocked ? `🔒 ${q(this.lang).guestHost.deckBLocked}` : `🔓 ${q(this.lang).guestHost.deckBLock}`}
                </button>` : b}
            ${this.alreadyBuffered ? u`<span class="pill active-green">${e.buffered}</span>` : b}
            <span class="pill ${this._previewPlaying ? "active-amber" : ""}">
              ${this._previewLoading ? e.loading : this._previewPlaying ? e.previewing : e.ready}
            </span>
          </div>
        </div>

        <div class="track-header">
          <div class="cover">
            ${D ? u`<img src=${D} alt=${i.title} @error=${() => {
      this._brokenImageUrl = D;
    }} />` : "♪"}
          </div>
          <div class="track-meta">
            <div class="track-title" title=${i.title}>${i.title}</div>
            <div class="track-artist" title=${i.artist}>
              ${i.artist || e.unknownArtist}
            </div>
            <div class="badges-row">
              ${s ? u`<span class="pill on-air">● LIVE</span>` : u`
                    <span class="bpm-badge">${Ue(i.bpm)}</span>
                    <span
                      class="bpm-diff ${l.tier}"
                      title=${l.recommendedPreset ? e.recommended(l.label) : e.bpmAnalysisPending}
                    >
                      ${l.formattedDelta} · ${l.label}
                    </span>
                  `}
            </div>
          </div>
        </div>

        <div class="preview-row">
          <button
            class="cue-listen-btn ${this._previewPlaying ? "playing" : ""}"
            ?disabled=${a}
            @click=${this._togglePreview}
            title=${a ? n : e.cueListenTitle}
          >
            ${this._previewLoading ? u`<span class="spinner-dot"></span> ${s ? e.connectingLiveStream : e.loading}` : this._previewPlaying ? e.stopCue : e.cueListen}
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
            ${s ? "LIVE" : `${je(this._previewTime)} / ${ee(o)}`}
          </span>
        </div>

        ${a ? u`<div class="preview-info" role="alert">⚠ ${n}</div>` : b}

        ${s ? u`
              <div class="live-status-bar">● ${e.liveStreamNoCue}</div>
              ${this._previewError ? u`<div class="preview-error">${this._previewError}</div>` : b}
            ` : u`
              <div class="waveform-wrap">
                <div
                  class="waveform ${r ? "" : "disabled"}"
                  title=${r ? e.scrubTooltip : e.liveStreamTooltip}
                  @pointerdown=${this._onPointerDown}
                  @pointermove=${this._onPointerMove}
                  @pointerup=${this._onPointerUp}
                  @pointercancel=${this._onPointerCancel}
                >
                  ${f ? u`
                        ${this.waveform.map((_, A) => {
      const $ = A / this.waveform.length * 100;
      return u`<div
                            class="wf-bar ${$ <= d ? "played" : ""}"
                            style="height: ${Math.max(12, Math.round(_ * 100))}%"
                          ></div>`;
    })}
                        ${x > 0 ? u`<div
                              class="wf-window-highlight"
                              style="left: ${h.toFixed(2)}%; width: ${x.toFixed(2)}%"
                            ></div>` : b}
                      ` : g && this._localWaveform && this._audioDuration !== null ? u`
                          <div class="wf-flat-rail">
                            <div class="wf-rail-ticks"></div>
                            <div class="wf-rail-track">
                              <div class="wf-rail-fill" style="width: ${d.toFixed(2)}%"></div>
                            </div>
                            <div
                              class="wf-window-bars"
                              style="left: ${h.toFixed(2)}%; width: ${x.toFixed(2)}%"
                            >
                              ${this._localWaveform.map((_, A) => {
      const $ = h + A / this._localWaveform.length * x;
      return u`<div
                                  class="wf-bar ${$ <= d ? "played" : ""}"
                                  style="height: ${Math.max(12, Math.round(_ * 100))}%"
                                ></div>`;
    })}
                            </div>
                            <span class="wf-rail-label">
                              ${e.windowLabel(
      ee(this._windowStartSec),
      ee(this._windowStartSec + this._audioDuration)
    )}
                            </span>
                          </div>
                        ` : u`
                          <div class="wf-flat-rail">
                            <div class="wf-rail-ticks"></div>
                            <div class="wf-rail-track">
                              <div class="wf-rail-fill" style="width: ${d.toFixed(2)}%"></div>
                            </div>
                            <span class="wf-rail-label">${e.emptyRailHint}</span>
                          </div>
                        `}
                  ${p !== null ? u`<div class="wf-cue-pin" style="left: ${p.toFixed(2)}%"></div>` : b}
                  <div class="wf-cursor" style="left: ${d.toFixed(2)}%"></div>
                </div>
                ${this._previewError ? u`<div class="preview-error">${this._previewError}</div>` : b}
              </div>

              <div class="cue-box">
                <div class="cue-header">
                  <span>${e.cueSectionTitle}</span>
                  <span class="cue-readout ${this.cuePosition === null ? "none" : ""}">
                    ${this.cuePosition !== null ? je(this.cuePosition) : t}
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
                  ${[-1, -0.2, 0.2, 1].map((_) => {
      const A = _ > 0 ? `+${_}` : String(_);
      return u`
                      <button
                        class="btn-cue"
                        ?disabled=${!r}
                        title=${r ? e.nudgeCueTooltip(A) : e.liveStreamTooltip}
                        @click=${() => this._onNudgeCue(_)}
                      >
                        ${A}s
                      </button>
                    `;
    })}
                </div>
              </div>
            `}

        <audio
          preload="none"
          style="display:none"
          @loadedmetadata=${this._onAudioMetadata}
          @durationchange=${this._onAudioMetadata}
          @timeupdate=${this._onAudioTimeUpdate}
          @playing=${this._onAudioPlaying}
          @ended=${this._onAudioEnded}
          @error=${this._onAudioError}
        ></audio>
      </section>
    `;
  }
};
N.styles = [
  ve,
  me`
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

      .live-status-bar {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 12px 10px;
        border-radius: 8px;
        border: 1px solid rgba(255, 59, 48, 0.55);
        background: var(--dj-red-dim);
        color: #ff8e88;
        font-family: var(--dj-mono);
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }

      .cue-listen-btn:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }

      .spinner-dot {
        display: inline-block;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        border: 2px solid currentColor;
        border-top-color: transparent;
        animation: dj-spin 0.8s linear infinite;
      }

      @keyframes dj-spin {
        to {
          transform: rotate(360deg);
        }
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
U([
  v({ type: String })
], N.prototype, "lang", 2);
U([
  v({ type: Object })
], N.prototype, "track", 2);
U([
  v({ type: Number })
], N.prototype, "deckABpm", 2);
U([
  v({ type: String })
], N.prototype, "imageUrl", 2);
U([
  v({ type: String })
], N.prototype, "previewUrl", 2);
U([
  v({ type: Number })
], N.prototype, "previewWindowStart", 2);
U([
  v({ type: Number })
], N.prototype, "previewRequestToken", 2);
U([
  v({ type: Array })
], N.prototype, "waveform", 2);
U([
  v({ type: Number })
], N.prototype, "cuePosition", 2);
U([
  v({ type: Boolean })
], N.prototype, "alreadyBuffered", 2);
U([
  v({ type: Boolean })
], N.prototype, "guestModeEnabled", 2);
U([
  v({ type: Boolean })
], N.prototype, "deckBLocked", 2);
U([
  m()
], N.prototype, "_previewPlaying", 2);
U([
  m()
], N.prototype, "_previewLoading", 2);
U([
  m()
], N.prototype, "_previewTime", 2);
U([
  m()
], N.prototype, "_previewVolume", 2);
U([
  m()
], N.prototype, "_previewError", 2);
U([
  m()
], N.prototype, "_audioDuration", 2);
U([
  m()
], N.prototype, "_windowStartSec", 2);
U([
  m()
], N.prototype, "_localWaveform", 2);
U([
  m()
], N.prototype, "_isDragging", 2);
U([
  m()
], N.prototype, "_brokenImageUrl", 2);
U([
  le("audio")
], N.prototype, "_audioEl", 2);
U([
  le(".waveform")
], N.prototype, "_waveformEl", 2);
N = U([
  _e("ma-dj-deck-cue")
], N);
var Tr = Object.defineProperty, Ar = Object.getOwnPropertyDescriptor, W = (e, t, i, r) => {
  for (var s = r > 1 ? void 0 : r ? Ar(t, i) : t, a = e.length - 1, n; a >= 0; a--)
    (n = e[a]) && (s = (r ? n(t, i, s) : n(s)) || s);
  return r && s && Tr(t, i, s), s;
};
const zt = [
  { id: "standard", label: "Standard", hint: "Crossfade" },
  { id: "club_bass_swap", label: "Bass-Swap", hint: "Downbeat EQ" },
  { id: "quick_cut", label: "Quick-Cut", hint: "1.5s Drop" },
  { id: "echo_out", label: "Echo-Out", hint: "Delay Tail" }
], Pr = [
  "off",
  "silence",
  "quiet_intro",
  "aggressive",
  "drum_beat"
], Cr = ["off", "silence", "energy_drop"];
let O = class extends G {
  constructor() {
    super(...arguments), this.lang = "de", this.player = null, this.canTransition = !1, this.cuePosition = null, this.bpmCompat = null, this.activeTransition = null, this.nowMs = Date.now(), this.deckA = null, this.deckB = null, this.deckBAlreadyBuffered = !1, this.transitionPending = !1, this.transitionAcceptedLock = !1, this.transitionFeedback = null, this._optimisticVolume = null, this._optimisticVolTimer = null, this._lastPlayerId = null;
  }
  disconnectedCallback() {
    this._clearOptimisticVolume(), super.disconnectedCallback();
  }
  updated(e) {
    if (e.has("player")) {
      const t = this.player?.queue_id ?? null;
      t !== this._lastPlayerId ? (this._lastPlayerId = t, this._clearOptimisticVolume()) : this._optimisticVolume !== null && this.player?.volume_level !== null && this.player?.volume_level !== void 0 && Me(this.player.volume_level) === this._optimisticVolume && this._clearOptimisticVolume();
    }
  }
  getTransitionButtonElement() {
    return this.renderRoot.querySelector(".transition-btn");
  }
  _clearOptimisticVolume() {
    this._optimisticVolTimer !== null && (window.clearTimeout(this._optimisticVolTimer), this._optimisticVolTimer = null), this._optimisticVolume = null;
  }
  _setVolumeLevel(e) {
    const t = Me(e);
    this._optimisticVolume = t, this._optimisticVolTimer !== null && window.clearTimeout(this._optimisticVolTimer), this._optimisticVolTimer = window.setTimeout(() => {
      this._optimisticVolume = null, this._optimisticVolTimer = null;
    }, 3e3), this.dispatchEvent(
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
    const t = Me(Number(e.target.value));
    this._optimisticVolume = t, this._optimisticVolTimer !== null && window.clearTimeout(this._optimisticVolTimer), this._optimisticVolTimer = window.setTimeout(() => {
      this._clearOptimisticVolume();
    }, 4e3);
  }
  _onVolumeChange(e) {
    this._setVolumeLevel(Number(e.target.value));
  }
  _onVolumeStep(e) {
    if (!this.player) return;
    const t = this._optimisticVolume ?? this.player.volume_level;
    t == null || !Number.isFinite(t) || this._setVolumeLevel(t + e);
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
    const e = q(this.lang).mixer, t = this.config, i = this._optimisticVolume ?? this.player?.volume_level, s = i != null && Number.isFinite(i) ? Me(i) : null, a = this.player?.volume_muted ?? !1, n = t.dj_adaptive_transitions, o = n ? this.bpmCompat?.recommendedPreset ?? null : null, l = zt.find((L) => L.id === t.dj_transition_preset)?.label ?? t.dj_transition_preset, d = Pi(this.activeTransition, this.nowMs), p = this.deckA && this.deckA.state === "playing" && this.deckA.flow_active && this.player?.crossfade_enabled && this.deckA.duration && this.deckA.duration > 0 ? Math.max(0, this.deckA.duration - Tt(this.deckA, this.nowMs)) : null, f = !d.active && p !== null && p > t.crossfade_duration && p <= t.crossfade_duration + 15, g = !d.active && p !== null && p > 0 && p <= t.crossfade_duration, h = !!(this.deckA?.is_live || this.deckB?.is_live), x = !!(this.deckA && this.deckB && (this.deckB.transition_mode === "hard_cut" || !this.deckA.flow_active || !t.dj_mode_enabled || !this.player?.crossfade_enabled || !t.crossfade_on_skip || h && !t.dj_live_transitions)), c = t.dj_mode_enabled && !t.crossfade_on_skip, D = !!(this.player && !this.player.crossfade_enabled), _ = h && t.dj_mode_enabled && !t.dj_live_transitions, A = !!(this.deckA?.is_live && !this.deckA?.flow_active && t.dj_mode_enabled && t.dj_live_transitions), $ = this.deckBAlreadyBuffered && this.cuePosition === null, S = this.transitionPending || this.transitionAcceptedLock;
    return u`
      <section class="deck-card mixer">
        <div class="mixer-inner">
          <button
            class="transition-btn ${S ? "buffering" : ""}"
            ?disabled=${!this.canTransition || S}
            @click=${this._onTransitionClick}
          >
            ${this.transitionPending ? e.checkingTransition : this.transitionAcceptedLock ? e.transitionStarted : e.transitionNow}
            <span class="transition-sub">
              ${this.transitionPending ? e.waitingForServer : this.transitionAcceptedLock ? e.doubleTapGuard : x ? this.cuePosition !== null && !this.deckB?.is_live ? e.directSwitchAt(je(this.cuePosition)) : e.directSwitchSub : h ? e.liveTransitionSub : this.cuePosition !== null ? e.startAt(je(this.cuePosition)) : e.autoIntroSkip}
            </span>
          </button>

          ${this.transitionFeedback ? u`
                <div
                  class="diag-chip ${this.transitionFeedback.kind === "info" ? "info" : this.transitionFeedback.kind === "error" ? "error" : ""}"
                  role="alert"
                >
                  ${this.transitionFeedback.message}
                </div>
              ` : ""}

          ${d.active && this.activeTransition ? u`
                <div class="transition-status active" role="status">
                  <div class="ts-top">
                    <span>${this.activeTransition.isLiveTarget ? e.bannerLiveBuffering : e.bannerStarted}</span>
                    <span class="ts-countdown">~${Math.ceil(d.remainingSec)}s</span>
                  </div>
                  <div class="ts-target" title=${this.activeTransition.targetTitle}>
                    → ${this.activeTransition.targetTitle}
                  </div>
                  <div class="ts-bar">
                    <div class="ts-bar-fill" style="width: ${d.progressPct.toFixed(1)}%"></div>
                  </div>
                </div>
              ` : g && p !== null ? u`
                  <div class="transition-status crossfading" role="status">
                    <div class="ts-top">
                      <span>${e.bannerCrossfading}</span>
                      <span class="ts-countdown">${e.remainingShort(Math.ceil(p))}</span>
                    </div>
                    <div class="ts-bar">
                      <div
                        class="ts-bar-fill"
                        style="width: ${Math.min(
      100,
      (t.crossfade_duration - p) / Math.max(1, t.crossfade_duration) * 100
    ).toFixed(1)}%"
                      ></div>
                    </div>
                  </div>
                ` : f && p !== null ? u`
                    <div class="transition-status armed" role="status">
                      <div class="ts-top">
                        <span>${e.bannerAutoCrossfadeIn}</span>
                        <span class="ts-countdown">${Math.ceil(p - t.crossfade_duration)}s</span>
                      </div>
                    </div>
                  ` : ""}

          ${c || D || _ || A || $ ? u`
                <div class="diag-list">
                  ${A ? u`
                        <div class="diag-chip info">
                          ${e.infoRadioNoFlow}
                        </div>
                      ` : ""}
                  ${_ ? u`
                        <button
                          class="diag-chip"
                          @click=${() => this._emitConfig({ dj_live_transitions: !0 })}
                        >
                          ${e.warnLiveTransitionsOff}
                        </button>
                      ` : ""}
                  ${c ? u`
                        <button
                          class="diag-chip"
                          @click=${() => this._emitConfig({ crossfade_on_skip: !0 })}
                        >
                          ${e.warnSkipCrossfade}
                        </button>
                      ` : ""}
                  ${D ? u`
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
                  ${$ ? u`
                        <div class="diag-chip info">
                          ${e.infoDeckBBuffered}
                        </div>
                      ` : ""}
                </div>
              ` : ""}

          <div class="section-header">
            <span class="section-label">${e.transitionPreset}</span>
            ${n ? u`<span class="adaptive-badge">${e.adaptiveActive}</span>` : ""}
          </div>
          ${n ? u`<div class="adaptive-hint">
                ${o && this.bpmCompat ? e.autoSelected(this.bpmCompat.label, this.bpmCompat.formattedDelta) : e.bpmMissingFallback(l)}
              </div>` : ""}
          <div class="presets-grid">
            ${zt.map((L) => {
      const y = !n && t.dj_transition_preset === L.id, T = n && (o ?? t.dj_transition_preset) === L.id;
      return u`
                <button
                  class="preset-pad ${y ? "active" : ""} ${T ? "auto-active" : ""}"
                  ?disabled=${n}
                  title=${n ? e.presetDisabledTooltip : `${L.label} – ${L.hint}`}
                  @click=${() => this._emitConfig({ dj_transition_preset: L.id })}
                >
                  <span class="preset-name">${L.label}</span>
                  <span class="preset-hint">${T ? "AUTO" : L.hint}</span>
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
                @change=${(L) => this._emitConfig({
      dj_intro_skip_mode: L.target.value
    })}
              >
                ${Pr.map(
      (L) => u`<option value=${L} ?selected=${t.dj_intro_skip_mode === L}>${e.introOptions[L]}</option>`
    )}
              </select>
            </div>

            <div class="mini-field">
              <label for="outro-select">${e.outroTrimLabel}</label>
              <select
                id="outro-select"
                .value=${t.dj_outro_trim_mode}
                @change=${(L) => this._emitConfig({
      dj_outro_trim_mode: L.target.value
    })}
              >
                ${Cr.map(
      (L) => u`<option value=${L} ?selected=${t.dj_outro_trim_mode === L}>${e.outroOptions[L]}</option>`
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
                .value=${String(s ?? 0)}
                ?disabled=${!this.player || s === null}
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
                  ?disabled=${!this.player || s === null || s <= 0}
                  title=${e.volumeDownLabel}
                  aria-label=${e.volumeDownLabel}
                  @click=${() => this._onVolumeStep(-1)}
                >−</button>
                <span class="vol-value">${s !== null ? `${s}%` : "--%"}</span>
                <button
                  type="button"
                  class="vol-step-btn"
                  ?disabled=${!this.player || s === null || s >= 100}
                  title=${e.volumeUpLabel}
                  aria-label=${e.volumeUpLabel}
                  @click=${() => this._onVolumeStep(1)}
                >+</button>
              </div>
              <button
                class="mute-btn ${a ? "muted" : ""}"
                ?disabled=${!this.player}
                title=${a ? e.unmuteTitle : e.muteTitle}
                @click=${this._onMuteToggle}
              >
                ${a ? e.mutedBtn : e.muteBtn}
              </button>
            </div>
          </div>
        </div>
      </section>
    `;
  }
};
O.styles = [
  ve,
  me`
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
W([
  v({ type: String })
], O.prototype, "lang", 2);
W([
  v({ type: Object })
], O.prototype, "config", 2);
W([
  v({ type: Object })
], O.prototype, "player", 2);
W([
  v({ type: Boolean })
], O.prototype, "canTransition", 2);
W([
  v({ type: Number })
], O.prototype, "cuePosition", 2);
W([
  v({ type: Object })
], O.prototype, "bpmCompat", 2);
W([
  v({ type: Object })
], O.prototype, "activeTransition", 2);
W([
  v({ type: Number })
], O.prototype, "nowMs", 2);
W([
  v({ type: Object })
], O.prototype, "deckA", 2);
W([
  v({ type: Object })
], O.prototype, "deckB", 2);
W([
  v({ type: Boolean })
], O.prototype, "deckBAlreadyBuffered", 2);
W([
  v({ type: Boolean })
], O.prototype, "transitionPending", 2);
W([
  v({ type: Boolean })
], O.prototype, "transitionAcceptedLock", 2);
W([
  v({ type: Object })
], O.prototype, "transitionFeedback", 2);
W([
  m()
], O.prototype, "_optimisticVolume", 2);
O = W([
  _e("ma-dj-mixer-center")
], O);
var Er = Object.defineProperty, jr = Object.getOwnPropertyDescriptor, M = (e, t, i, r) => {
  for (var s = r > 1 ? void 0 : r ? jr(t, i) : t, a = e.length - 1, n; a >= 0; a--)
    (n = e[a]) && (s = (r ? n(t, i, s) : n(s)) || s);
  return r && s && Er(t, i, s), s;
};
const he = 68, Le = 28, xe = 200;
let B = class extends G {
  constructor() {
    super(...arguments), this.lang = "de", this.queueItems = [], this.loadedDeckBId = null, this.stagedCount = 0, this.searchResults = [], this.playlists = [], this.providers = [], this.browseFolders = [], this.browseBreadcrumbs = [], this.radioGenres = [], this.musicGenres = [], this.radioProviderId = null, this.loadingSearch = !1, this.signedImages = {}, this.proxyBaseUrl = "", this.guestModeEnabled = !1, this.hasDeckA = !1, this.hasQueueSelected = !1, this.shuffleEnabled = !1, this.repeatMode = "off", this.isDynamicQueue = !1, this.isPlaying = !1, this.busyQueueAction = !1, this.queueFeedback = null, this._activeTab = "queue", this._searchMode = "all", this._selectedProvider = "", this._radioSubView = "search", this._playlistSubView = "library", this._genreFilter = "", this._activeGenreTag = null, this._selectedGenreId = "", this._yearFromInput = "", this._yearToInput = "", this._query = "", this._dragSourceId = null, this._dragSourceIdx = -1, this._dropTargetIdx = null, this._activePlaylistId = null, this._confirmClearQueue = !1, this._visibleQueueLimit = xe, this._brokenImages = /* @__PURE__ */ new Set(), this._dragPointerId = null, this._lastPointerY = 0, this._autoScrollRaf = null, this._autoScrollTick = () => {
      if (this._dragSourceId === null) {
        this._autoScrollRaf = null;
        return;
      }
      const e = this._scrollEl;
      if (e) {
        const t = e.getBoundingClientRect();
        let i = 0;
        if (this._lastPointerY < t.top + he) {
          const r = Math.max(0, Math.min(1, (t.top + he - this._lastPointerY) / he));
          i = -Math.ceil(r * Le), this._lastPointerY <= t.top && (i = -Le);
        } else if (this._lastPointerY > t.bottom - he) {
          const r = Math.max(0, Math.min(1, (this._lastPointerY - (t.bottom - he)) / he));
          i = Math.ceil(r * Le), this._lastPointerY >= t.bottom && (i = Le);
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
  updated(e) {
    e.has("proxyBaseUrl") && this._brokenImages.size > 0 && (this._brokenImages = /* @__PURE__ */ new Set());
  }
  _img(e) {
    if (!e) return null;
    let t = this.signedImages[e] ?? e;
    return !z(t) || (t.startsWith("/api/ma_dj/") && this.proxyBaseUrl && (t = `${this.proxyBaseUrl.replace(/\/+$/, "")}${t}`), this._brokenImages.has(t)) ? null : t;
  }
  _onImageError(e) {
    if (this._brokenImages.has(e)) return;
    const t = new Set(this._brokenImages);
    t.add(e), this._brokenImages = t;
  }
  _switchTab(e) {
    this._activeTab = e, this._confirmClearQueue = !1, e === "search" && (this.playlists.length === 0 && this.dispatchEvent(new CustomEvent("load-playlists", { bubbles: !0, composed: !0 })), this.musicGenres.length === 0 && this.dispatchEvent(new CustomEvent("load-music-genres", { bubbles: !0, composed: !0 })));
  }
  _getSearchMediaTypes() {
    return this._searchMode === "playlists" ? ["playlist"] : this._searchMode === "radio" ? ["radio"] : this._searchMode === "tracks" ? ["track", "playlist", "album"] : ["track", "radio", "playlist", "album"];
  }
  _emitEnqueueContainer(e) {
    this.dispatchEvent(
      new CustomEvent("enqueue-container", { detail: e, bubbles: !0, composed: !0 })
    );
  }
  _getVisibleProviders() {
    return this._searchMode === "radio" ? this.providers.filter((e) => e.is_radio_provider) : this._searchMode === "tracks" || this._searchMode === "playlists" ? this.providers.filter((e) => !e.is_radio_provider) : this.providers;
  }
  _findRadioBrowserProviderId() {
    return this.radioProviderId ?? this.providers.find((e) => e.domain === "radiobrowser")?.instance_id ?? null;
  }
  _parseYearInput(e) {
    const t = e.trim();
    if (!/^\d{4}$/.test(t)) return null;
    const i = Number(t);
    return i >= 1900 && i <= 2099 ? i : null;
  }
  _resolveYearFilter() {
    const e = this._parseYearInput(this._yearFromInput), t = this._parseYearInput(this._yearToInput);
    return e !== null && t !== null ? { yearFrom: Math.min(e, t), yearTo: Math.max(e, t) } : e !== null ? { yearFrom: e, yearTo: e } : t !== null ? { yearFrom: null, yearTo: t } : { yearFrom: null, yearTo: null };
  }
  _hasActiveSearchFilters() {
    const { yearFrom: e, yearTo: t } = this._resolveYearFilter();
    return !!this._selectedGenreId || e !== null || t !== null;
  }
  _activeDecade() {
    const e = [1970, 1980, 1990, 2e3, 2010, 2020];
    for (const t of e)
      if (this._yearFromInput.trim() === String(t) && this._yearToInput.trim() === String(t + 9))
        return t;
    return null;
  }
  _emitSearch() {
    const e = this._query.trim(), t = this._hasActiveSearchFilters();
    if (!e && !t) return;
    this._activePlaylistId = null, this._activeGenreTag = null;
    const i = this._selectedGenreId ? this.musicGenres.find((n) => String(n.id) === this._selectedGenreId) ?? null : null, { yearFrom: r, yearTo: s } = this._resolveYearFilter(), a = {
      query: e,
      mediaTypes: this._getSearchMediaTypes(),
      providers: this._selectedProvider ? [this._selectedProvider] : []
    };
    i && (a.genreId = i.id, a.genre = i.name), r !== null && (a.yearFrom = r), s !== null && (a.yearTo = s), this.dispatchEvent(new CustomEvent("search-tracks", { detail: a, bubbles: !0, composed: !0 }));
  }
  _onSelectMusicGenre(e) {
    this._selectedGenreId = e, this._query.trim() || this._hasActiveSearchFilters() ? (this._playlistSubView = "search", this._emitSearch()) : (this._playlistSubView = "library", this.dispatchEvent(new CustomEvent("browse-reset", { bubbles: !0, composed: !0 })));
  }
  _onToggleDecade(e) {
    if (this._activeDecade() === e) {
      this._yearFromInput = "", this._yearToInput = "", this._query.trim() || this._hasActiveSearchFilters() ? this._emitSearch() : (this._playlistSubView = "library", this.dispatchEvent(new CustomEvent("browse-reset", { bubbles: !0, composed: !0 })));
      return;
    }
    this._yearFromInput = String(e), this._yearToInput = String(e + 9), this._playlistSubView = "search", this._emitSearch();
  }
  _onResetSearchFilters() {
    this._selectedGenreId = "", this._yearFromInput = "", this._yearToInput = "", this._query.trim() ? this._emitSearch() : (this._playlistSubView = "library", this.dispatchEvent(new CustomEvent("browse-reset", { bubbles: !0, composed: !0 })));
  }
  _switchSearchMode(e) {
    const t = q(this.lang).queue;
    if (this._searchMode = e, this._activePlaylistId = null, e === "playlists") {
      this._selectedProvider && this._selectedProvider !== "library" && this.providers.some(
        (i) => i.instance_id === this._selectedProvider && i.is_radio_provider
      ) && (this._selectedProvider = ""), this.playlists.length === 0 && this.dispatchEvent(new CustomEvent("load-playlists", { bubbles: !0, composed: !0 })), this._query.trim() || this._hasActiveSearchFilters() ? (this._playlistSubView = "search", this._emitSearch()) : (this._playlistSubView = "library", this.dispatchEvent(new CustomEvent("browse-reset", { bubbles: !0, composed: !0 })));
      return;
    }
    if (e === "radio") {
      this._selectedProvider && this._selectedProvider !== "library" && !this.providers.some(
        (i) => i.instance_id === this._selectedProvider && i.is_radio_provider
      ) && (this._selectedProvider = ""), this._query.trim() ? (this._radioSubView = "search", this._emitSearch()) : (this._radioSubView = "library", this.dispatchEvent(
        new CustomEvent("load-library-radios", { bubbles: !0, composed: !0 })
      ));
      return;
    }
    if (e === "browse") {
      this.dispatchEvent(
        new CustomEvent("browse-path", {
          detail: { path: "root", label: t.modeBrowse, reset: !0 },
          bubbles: !0,
          composed: !0
        })
      );
      return;
    }
    e === "tracks" && this._selectedProvider && this._selectedProvider !== "library" && this.providers.some((i) => i.instance_id === this._selectedProvider && i.is_radio_provider) && (this._selectedProvider = ""), (this._query.trim() || this._hasActiveSearchFilters()) && this._emitSearch();
  }
  _onSelectProviderFilter(e) {
    this._selectedProvider = e, (this._query.trim() || this._hasActiveSearchFilters()) && (this._radioSubView = "search", this._playlistSubView = "search", this._emitSearch());
  }
  _onSearchSubmit(e) {
    e.preventDefault(), this._radioSubView = "search", this._playlistSubView = "search", this._emitSearch();
  }
  _onPlaylistSubView(e) {
    if (this._playlistSubView = e, e === "library") {
      this._activePlaylistId = null, this.dispatchEvent(new CustomEvent("browse-reset", { bubbles: !0, composed: !0 })), this.playlists.length === 0 && this.dispatchEvent(new CustomEvent("load-playlists", { bubbles: !0, composed: !0 }));
      return;
    }
    (this._query.trim() || this._hasActiveSearchFilters()) && this._emitSearch();
  }
  _onBrowseSelectedProvider(e) {
    this._searchMode = "browse", this.dispatchEvent(
      new CustomEvent("browse-path", {
        detail: { path: `${e.instance_id}://`, label: e.name, reset: !0 },
        bubbles: !0,
        composed: !0
      })
    );
  }
  _onRadioSubView(e) {
    const t = q(this.lang).queue;
    if (this._radioSubView = e, this._activeGenreTag = null, e === "library") {
      this.dispatchEvent(
        new CustomEvent("load-library-radios", { bubbles: !0, composed: !0 })
      );
      return;
    }
    const i = this._findRadioBrowserProviderId();
    if (e === "popular" && i) {
      this.dispatchEvent(
        new CustomEvent("browse-path", {
          detail: { path: `${i}://popularity/popular`, label: t.radioPopular, reset: !0 },
          bubbles: !0,
          composed: !0
        })
      );
      return;
    }
    e === "genres" && this.radioGenres.length === 0 && this.dispatchEvent(
      new CustomEvent("load-radio-genres", { bubbles: !0, composed: !0 })
    );
  }
  _onGenreClick(e) {
    this._activeGenreTag = e.tag, this.dispatchEvent(
      new CustomEvent("browse-path", {
        detail: { path: e.path, label: e.name, reset: !0 },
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
    const e = q(this.lang).queue, t = this.isDynamicQueue ? e.dynamicLockedTitle : void 0, i = [
      { mode: "off", label: e.repeatOff, title: e.repeatOffTitle },
      { mode: "one", label: e.repeatOne, title: e.repeatOneTitle },
      { mode: "all", label: e.repeatAll, title: e.repeatAllTitle }
    ], r = this.hasQueueSelected ? u`
          <div class="queue-controls-bar">
            <button
              type="button"
              class="queue-ctrl-btn ${this.shuffleEnabled ? "active" : ""}"
              data-queue-shuffle
              aria-pressed=${String(this.shuffleEnabled)}
              title=${t ?? e.shuffleTitle}
              ?disabled=${this.busyQueueAction || this.isDynamicQueue}
              @click=${() => this.dispatchEvent(
      new CustomEvent("queue-shuffle", {
        detail: { shuffle_enabled: !this.shuffleEnabled },
        bubbles: !0,
        composed: !0
      })
    )}
            >
              ${this.shuffleEnabled ? e.shuffleOn : e.shuffleOff}
            </button>
            <div class="repeat-group" role="group" aria-label=${e.repeatLabel}>
              <span class="repeat-label">${e.repeatLabel}:</span>
              ${i.map(
      (d) => u`
                  <button
                    type="button"
                    class="queue-ctrl-btn ${this.repeatMode === d.mode ? "active" : ""}"
                    data-repeat-mode=${d.mode}
                    aria-pressed=${String(this.repeatMode === d.mode)}
                    title=${t ?? d.title}
                    ?disabled=${this.busyQueueAction || this.isDynamicQueue}
                    @click=${() => this.dispatchEvent(
        new CustomEvent("queue-repeat", {
          detail: { repeat_mode: d.mode },
          bubbles: !0,
          composed: !0
        })
      )}
                  >
                    ${d.label}
                  </button>
                `
    )}
            </div>
            ${this.stagedCount > 0 ? u`
                  <button
                    type="button"
                    class="queue-ctrl-btn active set-reset-btn"
                    data-clear-set
                    title=${e.setResetTitle}
                    ?disabled=${this.busyQueueAction}
                    @click=${() => this.dispatchEvent(
      new CustomEvent("queue-clear-set", {
        bubbles: !0,
        composed: !0
      })
    )}
                  >
                    ${e.setResetChip(this.stagedCount)}
                  </button>
                ` : b}
          </div>
        ` : b, s = this._confirmClearQueue ? u`
          <div class="clear-confirm-bar" role="alertdialog" aria-label=${e.clearQueueTitle}>
            <span>${this.isPlaying ? e.clearConfirmPlaying : e.clearConfirmIdle}</span>
            <div class="clear-confirm-actions">
              <button
                type="button"
                class="row-btn danger"
                ?disabled=${this.busyQueueAction}
                @click=${() => {
      this._confirmClearQueue = !1, this.dispatchEvent(new CustomEvent("queue-clear", { bubbles: !0, composed: !0 }));
    }}
              >
                ${e.clearConfirmYes}
              </button>
              <button
                type="button"
                class="row-btn"
                @click=${() => {
      this._confirmClearQueue = !1;
    }}
              >
                ${e.clearConfirmCancel}
              </button>
            </div>
          </div>
        ` : b;
    if (this.queueItems.length === 0)
      return u`${r}${s}<div class="empty-hint">${e.emptyQueue}</div>`;
    const a = this._dragSourceId !== null, n = this.queueItems.length <= xe ? xe : this._visibleQueueLimit, o = this.queueItems.slice(0, n), l = this.queueItems.length - o.length;
    return u`
      ${r}
      ${s}
      ${a && this._dropTargetIdx !== null ? u`<div class="drag-banner">
            ${e.dragBanner(this._dropTargetIdx + 1)}
          </div>` : b}
      <div class="track-list">
        ${o.map((d, p) => {
      const f = d.queue_item_id === this.loadedDeckBId, g = d.queue_item_id === this._dragSourceId, h = a && this._dropTargetIdx === p && p < this._dragSourceIdx, x = a && this._dropTargetIdx === p && p > this._dragSourceIdx, c = this._img(d.image_url), D = !!(this.guestModeEnabled || d.pinned);
      return u`
            <div
              class="track-row queue-row ${D ? "has-pin" : ""} ${f ? "loaded-b" : ""} ${g ? "dragging" : ""} ${h ? "drop-before" : ""} ${x ? "drop-after" : ""}"
              data-queue-idx=${String(p)}
              data-drop-label=${`→ Pos #${p + 1}`}
            >
              <div class="row-main">
                <span
                  class="drag-handle"
                  title=${e.dragHandleTitle}
                  @pointerdown=${(_) => this._onHandlePointerDown(d, p, _)}
                >⋮⋮</span>
                <div class="row-cover">
                  ${c ? u`<img src=${c} alt=${d.title} @error=${() => this._onImageError(c)} />` : "♪"}
                </div>
                <div class="row-info">
                  <div class="row-title" title=${d.title}>${d.title}</div>
                  <div class="row-artist" title=${d.artist}>${d.artist || e.unknownArtist}</div>
                </div>
                <div class="row-meta">
                  ${d.set_position ? u`<span class="pill set-pill" data-set-badge>
                        ${e.setBadge(d.set_position)}
                      </span>` : b}
                  ${d.vote_count && d.vote_count > 0 ? u`<span class="pill active-green" style="padding:2px 6px;font-size:10px;">
                        👍 ${d.vote_count}
                      </span>` : b}
                  ${d.is_live || d.media_type === "radio" ? u`<span class="pill on-air" style="padding:2px 6px;font-size:10px;">LIVE</span>` : u`
                        ${d.bpm ? u`<span class="row-bpm">${Ue(d.bpm)}</span>` : b}
                        <span>${ee(d.duration)}</span>
                      `}
                </div>
              </div>
              <div class="row-actions">
                ${D ? u`
                      <button
                        class="row-btn pin-btn ${d.pinned ? "deck-b" : ""}"
                        title=${d.pinned ? e.unpinTitle : e.pinTitle}
                        aria-label=${d.pinned ? e.unpinTitle : e.pinTitle}
                        @click=${() => this.dispatchEvent(
        new CustomEvent("queue-pin-toggle", {
          detail: { queue_item_id: d.queue_item_id, pinned: !d.pinned },
          bubbles: !0,
          composed: !0
        })
      )}
                      >
                        ${d.pinned ? "📌" : "📍"}
                      </button>
                    ` : b}
                <button
                  class="row-btn deck-b"
                  title=${e.loadDeckBTitle}
                  @click=${() => this.dispatchEvent(
        new CustomEvent("load-deck-b", {
          detail: d,
          bubbles: !0,
          composed: !0
        })
      )}
                >
                  ${e.loadDeckB}
                </button>
                <button
                  class="row-btn stage-btn"
                  data-stage-next
                  title=${e.stageNextTitle}
                  @click=${() => this.dispatchEvent(
        new CustomEvent("queue-stage-next", {
          detail: { queue_item_id: d.queue_item_id, title: d.title },
          bubbles: !0,
          composed: !0
        })
      )}
                >
                  ${e.stageNext}
                </button>
                <button
                  class="row-btn danger"
                  title=${e.removeTitle}
                  aria-label=${e.removeAriaLabel}
                  @click=${() => this.dispatchEvent(
        new CustomEvent("queue-remove", {
          detail: { queue_item_id: d.queue_item_id },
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
      ${l > 0 ? u`
            <div class="load-more-bar">
              <button
                type="button"
                class="row-btn"
                data-queue-load-more
                @click=${() => {
      this._visibleQueueLimit = n + xe;
    }}
              >
                ${e.showMoreQueue(Math.min(xe, l), l)}
              </button>
              <button
                type="button"
                class="row-btn deck-b"
                data-queue-show-all
                @click=${() => {
      this._visibleQueueLimit = this.queueItems.length;
    }}
              >
                ${e.showAllQueue(this.queueItems.length)}
              </button>
            </div>
          ` : b}
    `;
  }
  _renderSearchTab() {
    const e = q(this.lang).queue, t = this._searchMode === "all" || this._searchMode === "tracks" || this._searchMode === "radio" || this._searchMode === "playlists", i = this._getVisibleProviders(), r = t && (i.length > 0 || this._searchMode !== "radio"), s = this._selectedProvider ? this.providers.find((c) => c.instance_id === this._selectedProvider) ?? null : null, a = this._findRadioBrowserProviderId(), n = this._genreFilter.trim().toLowerCase(), o = n ? this.radioGenres.filter(
      (c) => c.name.toLowerCase().includes(n) || c.tag.toLowerCase().includes(n)
    ) : this.radioGenres, l = this._searchMode === "browse" && this.browseFolders.length > 0, d = this._searchMode === "playlists" && this._playlistSubView === "library" && this.browseBreadcrumbs.length === 0, p = this.browseBreadcrumbs.length > 0 ? this.browseBreadcrumbs[this.browseBreadcrumbs.length - 1] : null, f = this.searchResults.filter(
      (c) => !c.is_container && c.media_type !== "playlist" && c.media_type !== "album" && !!c.uri
    ).map((c) => c.uri), g = !!(p && (p.isPlayable && p.uri || f.length > 0)), h = (c) => {
      p && (p.isPlayable && p.uri ? this._emitEnqueueContainer({ uri: p.uri, label: p.label, option: c }) : f.length > 0 && this._emitEnqueueContainer({ uris: f, label: p.label, option: c }));
    }, x = this._searchMode === "radio" ? e.emptyRadioHint : this._searchMode === "playlists" ? e.emptyPlaylistSearchHint : this._searchMode === "browse" ? e.emptyBrowseHint : e.emptySearchHint;
    return u`
      <div class="mode-pills" role="tablist">
        <button
          type="button"
          class="mode-pill ${this._searchMode === "all" ? "active" : ""}"
          @click=${() => this._switchSearchMode("all")}
        >${e.modeAll}</button>
        <button
          type="button"
          class="mode-pill ${this._searchMode === "tracks" ? "active" : ""}"
          @click=${() => this._switchSearchMode("tracks")}
        >${e.modeTracks}</button>
        <button
          type="button"
          class="mode-pill ${this._searchMode === "radio" ? "active" : ""}"
          @click=${() => this._switchSearchMode("radio")}
        >${e.modeRadio}</button>
        <button
          type="button"
          class="mode-pill ${this._searchMode === "playlists" ? "active" : ""}"
          @click=${() => this._switchSearchMode("playlists")}
        >${e.modePlaylists}</button>
        <button
          type="button"
          class="mode-pill ${this._searchMode === "browse" ? "active" : ""}"
          @click=${() => this._switchSearchMode("browse")}
        >${e.modeBrowse}</button>
      </div>

      ${t ? u`
            <div class="search-bar" role="search">
              <input
                type="search"
                placeholder=${this._searchMode === "playlists" ? e.playlistSearchPlaceholder : e.searchPlaceholder}
                .value=${this._query}
                @input=${(c) => {
      this._query = c.target.value, this._searchMode === "playlists" && !this._query.trim() && !this._hasActiveSearchFilters() && this._playlistSubView === "search" && this.browseBreadcrumbs.length === 0 && (this._playlistSubView = "library");
    }}
                @keydown=${(c) => {
      c.key === "Enter" && (c.preventDefault(), this._onSearchSubmit(c));
    }}
              />
              <button class="search-btn" type="button" @click=${this._onSearchSubmit}>
                ${this.loadingSearch ? e.searching : e.search}
              </button>
            </div>
          ` : b}

      ${this._searchMode === "all" || this._searchMode === "tracks" || this._searchMode === "playlists" ? u`
            <div class="search-filters">
              ${u`
                <select
                  class="filter-select"
                  aria-label=${e.filterGenreAria}
                  .value=${this._selectedGenreId}
                  @change=${(c) => this._onSelectMusicGenre(c.target.value)}
                >
                  <option value="">${e.filterGenreAll}</option>
                  ${this.musicGenres.map(
      (c) => u`
                      <option value=${String(c.id)} ?selected=${this._selectedGenreId === String(c.id)}>
                        ${c.name}
                      </option>
                    `
    )}
                </select>
              `}
              <div class="year-range">
                <input
                  type="number"
                  class="year-input"
                  min="1900"
                  max="2099"
                  step="1"
                  placeholder=${e.yearFromPlaceholder}
                  aria-label=${e.yearFromAria}
                  .value=${this._yearFromInput}
                  @input=${(c) => {
      this._yearFromInput = c.target.value;
    }}
                  @keydown=${(c) => {
      c.key === "Enter" && (c.preventDefault(), this._onSearchSubmit(c));
    }}
                />
                <span class="year-sep">–</span>
                <input
                  type="number"
                  class="year-input year-to"
                  min="1900"
                  max="2099"
                  step="1"
                  placeholder=${e.yearToPlaceholder}
                  aria-label=${e.yearToAria}
                  .value=${this._yearToInput}
                  @input=${(c) => {
      this._yearToInput = c.target.value;
    }}
                  @keydown=${(c) => {
      c.key === "Enter" && (c.preventDefault(), this._onSearchSubmit(c));
    }}
                />
              </div>
              ${this._hasActiveSearchFilters() ? u`
                    <button
                      type="button"
                      class="filter-reset-btn"
                      title=${e.filterResetTitle}
                      @click=${this._onResetSearchFilters}
                    >${e.filterReset}</button>
                  ` : b}
            </div>
            <div class="decade-strip">
              ${[1970, 1980, 1990, 2e3, 2010, 2020].map(
      (c) => u`
                  <button
                    type="button"
                    class="playlist-chip ${this._activeDecade() === c ? "active" : ""}"
                    @click=${() => this._onToggleDecade(c)}
                  >${e.decadeLabel(c)}</button>
                `
    )}
            </div>
          ` : b}

      ${r ? u`
            <div class="provider-strip">
              <button
                type="button"
                class="provider-chip ${this._selectedProvider === "" ? "active" : ""}"
                @click=${() => this._onSelectProviderFilter("")}
              >${e.sourceAll}</button>
              <button
                type="button"
                class="provider-chip ${this._selectedProvider === "library" ? "active" : ""}"
                @click=${() => this._onSelectProviderFilter("library")}
              >${e.sourceLibrary}</button>
              ${i.map(
      (c) => u`
                  <button
                    type="button"
                    class="provider-chip ${this._selectedProvider === c.instance_id ? "active" : ""}"
                    @click=${() => this._onSelectProviderFilter(c.instance_id)}
                  >${c.name}</button>
                `
    )}
              ${s && s.supports_browse && !this._query.trim() ? u`
                    <button
                      type="button"
                      class="row-btn deck-b"
                      @click=${() => this._onBrowseSelectedProvider(s)}
                    >${e.browseProviderBtn(s.name)}</button>
                  ` : b}
            </div>
          ` : b}

      ${this._searchMode === "radio" ? u`
            <div class="radio-quick-bar">
              <button
                type="button"
                class="playlist-chip ${this._radioSubView === "library" ? "active" : ""}"
                @click=${() => this._onRadioSubView("library")}
              >${e.radioLibrary}</button>
              ${a ? u`
                    <button
                      type="button"
                      class="playlist-chip ${this._radioSubView === "popular" ? "active" : ""}"
                      @click=${() => this._onRadioSubView("popular")}
                    >${e.radioPopular}</button>
                    <button
                      type="button"
                      class="playlist-chip ${this._radioSubView === "genres" ? "active" : ""}"
                      @click=${() => this._onRadioSubView("genres")}
                    >${e.radioGenres}</button>
                  ` : b}
            </div>
            ${this._radioSubView === "genres" ? a ? u`
                    <input
                      type="search"
                      class="genre-filter"
                      placeholder=${e.genreFilterPlaceholder}
                      .value=${this._genreFilter}
                      @input=${(c) => {
      this._genreFilter = c.target.value;
    }}
                    />
                    <div class="genre-strip">
                      ${o.slice(0, 60).map(
      (c) => u`
                          <button
                            type="button"
                            class="playlist-chip ${this._activeGenreTag === c.tag ? "active" : ""}"
                            @click=${() => this._onGenreClick(c)}
                          >${c.name}</button>
                        `
    )}
                    </div>
                  ` : u`<div class="empty-hint">${e.noGenresAvailable}</div>` : b}
          ` : b}

      ${this._searchMode === "playlists" ? u`
            <div class="radio-quick-bar">
              <button
                type="button"
                class="playlist-chip ${this._playlistSubView === "library" && this.browseBreadcrumbs.length === 0 ? "active" : ""}"
                @click=${() => this._onPlaylistSubView("library")}
              >${e.playlistsLibrary}</button>
              ${this._playlistSubView === "search" || this._query.trim().length > 0 || this._hasActiveSearchFilters() ? u`
                    <button
                      type="button"
                      class="playlist-chip ${this._playlistSubView === "search" ? "active" : ""}"
                      @click=${() => this._onPlaylistSubView("search")}
                    >${e.playlistsSearchResults}</button>
                  ` : b}
            </div>
          ` : b}

      ${d ? this.playlists.length === 0 ? u`<div class="empty-hint">
              ${this.loadingSearch ? e.loadingResults : e.emptyPlaylistsHint}
            </div>` : u`
              <div class="track-list">
                ${this.playlists.map((c) => {
      const D = this._img(c.image_url);
      return u`
                    <div class="track-row ${this._activePlaylistId === c.item_id ? "loaded-b" : ""}">
                      <div class="row-main">
                        <div class="row-cover">
                          ${D ? u`<img src=${D} alt=${c.name} @error=${() => this._onImageError(D)} />` : "♫"}
                        </div>
                        <div class="row-info">
                          <div class="row-title" title=${c.name}>${c.name}</div>
                        </div>
                        <div class="row-meta">
                          <span class="pill" style="padding:2px 6px;font-size:10px;">
                            ${e.playlistBadge}
                          </span>
                        </div>
                      </div>
                      <div class="row-actions">
                        <button
                          type="button"
                          class="row-btn"
                          title=${e.containerAddQueueTitle}
                          ?disabled=${!c.uri || this.busyQueueAction}
                          @click=${() => this._emitEnqueueContainer({
        uri: c.uri,
        label: c.name,
        option: "add"
      })}
                        >${e.containerAddQueue}</button>
                        <button
                          type="button"
                          class="row-btn"
                          title=${e.containerPlayNextTitle}
                          ?disabled=${!c.uri || this.busyQueueAction}
                          @click=${() => this._emitEnqueueContainer({
        uri: c.uri,
        label: c.name,
        option: "next"
      })}
                        >${e.containerPlayNext}</button>
                        <button
                          type="button"
                          class="row-btn deck-b"
                          @click=${() => this._onPlaylistClick(c)}
                        >${e.openContainer}</button>
                      </div>
                    </div>
                  `;
    })}
              </div>
            ` : b}

      ${this.browseBreadcrumbs.length > 0 ? u`
            <div class="breadcrumb-bar">
              <button
                type="button"
                class="row-btn"
                @click=${() => {
      this._activePlaylistId = null, this.dispatchEvent(new CustomEvent("browse-back", { bubbles: !0, composed: !0 }));
    }}
              >${e.backBtn}</button>
              <span class="breadcrumb-label">
                ${this.browseBreadcrumbs.map((c) => c.label).join(" / ")}
              </span>
              ${g ? u`
                    <div class="breadcrumb-actions">
                      <button
                        type="button"
                        class="row-btn"
                        title=${e.containerAddQueueTitle}
                        ?disabled=${this.busyQueueAction}
                        @click=${() => h("add")}
                      >${e.addAllInView}</button>
                      <button
                        type="button"
                        class="row-btn deck-b"
                        title=${e.containerPlayNextTitle}
                        ?disabled=${this.busyQueueAction}
                        @click=${() => h("next")}
                      >${e.playAllNextInView}</button>
                    </div>
                  ` : b}
            </div>
          ` : b}

      ${l ? u`
            <div class="track-list" style="margin-bottom: ${this.searchResults.length > 0 ? "8px" : "0"}">
              ${this.browseFolders.map((c) => {
      const D = this._img(c.image_url), _ = !!(c.is_playable && c.uri), A = () => {
        this.dispatchEvent(
          new CustomEvent("browse-path", {
            detail: {
              path: c.path,
              label: c.name,
              uri: c.uri ?? null,
              isPlayable: c.is_playable,
              reset: !1
            },
            bubbles: !0,
            composed: !0
          })
        );
      };
      return u`
                  <div class="track-row folder-row" @click=${A}>
                    <div class="row-main">
                      <div class="row-cover">
                        ${D ? u`<img src=${D} alt=${c.name} @error=${() => this._onImageError(D)} />` : "📂"}
                      </div>
                      <div class="row-info">
                        <div class="row-title" title=${c.name}>${c.name}</div>
                      </div>
                      <div class="row-meta">
                        <span class="pill" style="padding:2px 6px;font-size:10px;">
                          ${e.folderBadge}
                        </span>
                      </div>
                    </div>
                    <div class="row-actions">
                      ${_ ? u`
                            <button
                              type="button"
                              class="row-btn"
                              title=${e.containerAddQueueTitle}
                              ?disabled=${this.busyQueueAction}
                              @click=${($) => {
        $.stopPropagation(), this._emitEnqueueContainer({
          uri: c.uri,
          label: c.name,
          option: "add"
        });
      }}
                            >${e.containerAddQueue}</button>
                            <button
                              type="button"
                              class="row-btn"
                              title=${e.containerPlayNextTitle}
                              ?disabled=${this.busyQueueAction}
                              @click=${($) => {
        $.stopPropagation(), this._emitEnqueueContainer({
          uri: c.uri,
          label: c.name,
          option: "next"
        });
      }}
                            >${e.containerPlayNext}</button>
                          ` : b}
                      <button
                        type="button"
                        class="row-btn ${_ ? "deck-b" : ""}"
                        @click=${($) => {
        $.stopPropagation(), A();
      }}
                      >${e.openContainer}</button>
                    </div>
                  </div>
                `;
    })}
            </div>
          ` : b}

      ${d ? b : this.searchResults.length === 0 && !l ? u`<div class="empty-hint">
              ${this.loadingSearch ? e.loadingResults : x}
            </div>` : this.searchResults.length > 0 ? u`
              <div class="track-list">
                ${this.searchResults.map((c) => {
      const D = this._img(c.image_url), _ = !!(c.is_container || c.media_type === "playlist" || c.media_type === "album");
      return u`
                    <div class="track-row">
                      <div class="row-main">
                        <div class="row-cover">
                          ${D ? u`<img src=${D} alt=${c.title} @error=${() => this._onImageError(D)} />` : _ ? "♫" : c.media_type === "radio" ? "📻" : "♪"}
                        </div>
                        <div class="row-info">
                          <div class="row-title" title=${c.title}>
                            ${c.title}
                            ${c.provider_name ? u`<span class="provider-badge">${c.provider_name}</span>` : b}
                          </div>
                          <div class="row-artist" title=${c.artist}>
                            ${c.artist || e.unknownArtist}
                          </div>
                        </div>
                        <div class="row-meta">
                          ${_ ? u`
                                ${c.year ? u`<span class="year-badge">${c.year}</span>` : b}
                                <span class="pill" style="padding:2px 6px;font-size:10px;">
                                  ${c.media_type === "album" ? e.albumBadge : e.playlistBadge}
                                </span>
                              ` : c.is_live || c.media_type === "radio" ? u`<span class="pill on-air" style="padding:2px 6px;font-size:10px;">LIVE</span>` : u`
                                  ${c.year ? u`<span class="year-badge">${c.year}</span>` : b}
                                  ${c.bpm ? u`<span class="row-bpm">${Ue(c.bpm)}</span>` : b}
                                  <span>${ee(c.duration)}</span>
                                `}
                        </div>
                      </div>
                      <div class="row-actions">
                        ${_ ? u`
                              <button
                                type="button"
                                class="row-btn"
                                title=${e.containerAddQueueTitle}
                                ?disabled=${!c.uri || this.busyQueueAction}
                                @click=${() => this._emitEnqueueContainer({
        uri: c.uri,
        label: c.title,
        option: "add"
      })}
                              >${e.containerAddQueue}</button>
                              <button
                                type="button"
                                class="row-btn"
                                title=${e.containerPlayNextTitle}
                                ?disabled=${!c.uri || this.busyQueueAction}
                                @click=${() => this._emitEnqueueContainer({
        uri: c.uri,
        label: c.title,
        option: "next"
      })}
                              >${e.containerPlayNext}</button>
                              <button
                                type="button"
                                class="row-btn deck-b"
                                @click=${() => this.dispatchEvent(
        new CustomEvent(
          c.media_type === "album" ? "select-album" : "select-playlist",
          { detail: c, bubbles: !0, composed: !0 }
        )
      )}
                              >${e.openContainer}</button>
                            ` : u`
                              <button
                                type="button"
                                class="row-btn deck-b"
                                title=${e.searchLoadDeckBTitle}
                                @click=${() => this.dispatchEvent(
        new CustomEvent("search-load-deck-b", {
          detail: c,
          bubbles: !0,
          composed: !0
        })
      )}
                              >
                                ${e.searchLoadDeckB}
                              </button>
                              <button
                                type="button"
                                class="row-btn stage-btn"
                                data-search-stage-next
                                title=${e.searchStageNextTitle}
                                @click=${() => this.dispatchEvent(
        new CustomEvent("search-stage-next", {
          detail: c,
          bubbles: !0,
          composed: !0
        })
      )}
                              >
                                ${e.searchStageNext}
                              </button>
                              <button
                                type="button"
                                class="row-btn"
                                title=${e.searchAddQueueTitle}
                                @click=${() => this.dispatchEvent(
        new CustomEvent("search-add-queue", {
          detail: c,
          bubbles: !0,
          composed: !0
        })
      )}
                              >
                                ${e.searchAddQueue}
                              </button>
                            `}
                      </div>
                    </div>
                  `;
    })}
              </div>
            ` : b}
    `;
  }
  render() {
    const e = q(this.lang).queue, t = this._activeTab === "queue" && (this.queueItems.length > 0 || this.hasDeckA && !this.isPlaying);
    return u`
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
          ${t ? u`
                <button
                  type="button"
                  class="row-btn danger clear-queue-btn"
                  title=${e.clearQueueTitle}
                  ?disabled=${this.busyQueueAction}
                  @click=${() => {
      this._confirmClearQueue = !0;
    }}
                >${e.clearQueue}</button>
              ` : b}
        </div>
        <div class="tab-body">
          ${this._activeTab === "queue" ? this._renderQueueTab() : this._renderSearchTab()}
        </div>
      </section>
      ${this.queueFeedback ? u`
            <div class="queue-toast ${this.queueFeedback.kind}" role="status" aria-live="polite">
              ${this.queueFeedback.message}
            </div>
          ` : b}
    `;
  }
};
B.styles = [
  ve,
  me`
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

      .row-btn.stage-btn {
        border-color: rgba(0, 210, 255, 0.5);
        color: var(--dj-deck-a);
      }

      .set-pill {
        padding: 2px 6px;
        font-size: 10px;
        border-color: rgba(0, 210, 255, 0.6);
        background: var(--dj-deck-a-dim);
        color: var(--dj-deck-a);
      }

      .set-reset-btn {
        margin-left: auto;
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
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }

        .track-row.queue-row .row-actions {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto;
        }

        .track-row.queue-row.has-pin .row-actions {
          grid-template-columns: auto minmax(0, 1fr) minmax(0, 1fr) auto;
        }

        .row-btn.pin-btn {
          min-width: 34px;
        }

        .row-actions .row-btn {
          flex: 1 1 auto;
          text-align: center;
          overflow: hidden;
          text-overflow: ellipsis;
          padding: 7px 6px;
        }

        .row-btn.danger {
          min-width: 34px;
        }
      }

      .clear-queue-btn {
        margin-left: auto;
        margin-bottom: 6px;
        padding: 5px 10px;
      }

      .clear-queue-btn:disabled,
      .row-btn:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }

      .queue-toast {
        position: fixed;
        left: 50%;
        bottom: max(18px, calc(env(safe-area-inset-bottom, 0px) + 12px));
        transform: translateX(-50%);
        z-index: 60;
        pointer-events: none;
        max-width: min(520px, calc(100vw - 24px));
        width: max-content;
        padding: 10px 16px;
        border-radius: 10px;
        font-size: 12px;
        font-weight: 700;
        line-height: 1.35;
        text-align: center;
        background: rgba(15, 20, 29, 0.94);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        border: 1px solid var(--dj-border-strong);
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.55);
        animation: queue-toast-in 0.16s ease-out;
      }

      .queue-toast.ok {
        border-color: rgba(48, 209, 88, 0.55);
        color: #8ff0a4;
      }

      .queue-toast.error {
        border-color: rgba(255, 59, 48, 0.6);
        color: #ff9c97;
      }

      @keyframes queue-toast-in {
        from {
          opacity: 0;
          transform: translate(-50%, 8px);
        }
        to {
          opacity: 1;
          transform: translate(-50%, 0);
        }
      }

      .clear-confirm-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 8px;
        padding: 8px 10px;
        border-radius: 8px;
        border: 1px solid rgba(255, 59, 48, 0.5);
        background: rgba(255, 59, 48, 0.14);
        color: var(--dj-text);
        font-size: 12px;
        font-weight: 600;
      }

      .clear-confirm-actions {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-shrink: 0;
      }

      .queue-controls-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
        margin-bottom: 8px;
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--dj-border);
        background: var(--dj-surface-elevated);
      }

      .queue-ctrl-btn {
        padding: 5px 10px;
        border-radius: 999px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface);
        color: var(--dj-text-muted);
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        transition: all 120ms ease;
      }

      .queue-ctrl-btn.active {
        border-color: var(--dj-deck-a);
        background: var(--dj-deck-a-dim);
        color: var(--dj-deck-a);
      }

      .queue-ctrl-btn:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }

      .repeat-group {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 4px;
      }

      .repeat-label {
        font-size: 11px;
        font-weight: 700;
        color: var(--dj-text-muted);
        margin-right: 2px;
      }

      .load-more-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 8px;
        margin-top: 8px;
        padding: 6px 0 2px;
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

      .mode-pills,
      .provider-strip,
      .radio-quick-bar,
      .genre-strip {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 8px;
      }

      .mode-pill,
      .provider-chip {
        padding: 5px 10px;
        border-radius: 999px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface-elevated);
        color: var(--dj-text-muted);
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        transition: all 120ms ease;
      }

      .mode-pill.active {
        border-color: var(--dj-deck-a);
        background: var(--dj-deck-a-dim);
        color: var(--dj-deck-a);
      }

      .provider-chip.active {
        border-color: var(--dj-deck-b);
        background: var(--dj-deck-b-dim);
        color: var(--dj-deck-b);
      }

      .provider-badge {
        display: inline-flex;
        align-items: center;
        padding: 1px 6px;
        margin-left: 6px;
        border-radius: 4px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface);
        color: var(--dj-text-muted);
        font-family: var(--dj-mono);
        font-size: 9px;
        font-weight: 700;
        letter-spacing: 0.03em;
        vertical-align: middle;
      }

      .breadcrumb-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
        margin-bottom: 8px;
        padding: 6px 8px;
        border-radius: 7px;
        background: var(--dj-surface-elevated);
        border: 1px solid var(--dj-border);
        min-width: 0;
      }

      .breadcrumb-label {
        flex: 1 1 120px;
        min-width: 0;
        font-size: 12px;
        font-weight: 700;
        color: var(--dj-text);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .breadcrumb-actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        flex-shrink: 0;
      }

      .folder-row {
        cursor: pointer;
      }

      .folder-row:hover {
        border-color: var(--dj-deck-a);
      }

      .genre-filter {
        width: 100%;
        min-width: 0;
        margin-bottom: 8px;
        background: var(--dj-surface-elevated);
        border: 1px solid var(--dj-border-strong);
        border-radius: 7px;
        padding: 6px 10px;
        font-size: 12px;
        outline: none;
      }

      .genre-filter:focus {
        border-color: var(--dj-deck-b);
      }

      .search-filters {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        margin-bottom: 8px;
      }

      .filter-select {
        flex: 1 1 150px;
        min-width: 120px;
        max-width: 240px;
        background: var(--dj-surface-elevated);
        border: 1px solid var(--dj-border-strong);
        border-radius: 7px;
        color: var(--dj-text);
        padding: 6px 10px;
        font-size: 12px;
        outline: none;
      }

      .filter-select:focus,
      .year-input:focus {
        border-color: var(--dj-deck-a);
      }

      .year-range {
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }

      .year-input {
        width: 82px;
        min-width: 0;
        background: var(--dj-surface-elevated);
        border: 1px solid var(--dj-border-strong);
        border-radius: 7px;
        color: var(--dj-text);
        padding: 6px 8px;
        font-size: 12px;
        font-family: var(--dj-mono);
        outline: none;
      }

      .year-input.year-to {
        width: 64px;
      }

      .year-sep {
        color: var(--dj-text-muted);
        font-size: 12px;
      }

      .filter-reset-btn {
        padding: 6px 10px;
        border-radius: 7px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface-elevated);
        color: var(--dj-text-muted);
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
      }

      .filter-reset-btn:hover {
        border-color: var(--dj-danger);
        color: var(--dj-danger);
      }

      .decade-strip {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
        margin-bottom: 8px;
      }

      .year-badge {
        display: inline-flex;
        align-items: center;
        padding: 1px 5px;
        border-radius: 4px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface);
        color: var(--dj-text-muted);
        font-family: var(--dj-mono);
        font-size: 10px;
        font-weight: 700;
      }

      .empty-hint {
        padding: 20px;
        text-align: center;
        color: var(--dj-text-muted);
        font-size: 13px;
      }
    `
];
M([
  v({ type: String })
], B.prototype, "lang", 2);
M([
  v({ type: Array })
], B.prototype, "queueItems", 2);
M([
  v({ type: String })
], B.prototype, "loadedDeckBId", 2);
M([
  v({ type: Number })
], B.prototype, "stagedCount", 2);
M([
  v({ type: Array })
], B.prototype, "searchResults", 2);
M([
  v({ type: Array })
], B.prototype, "playlists", 2);
M([
  v({ type: Array })
], B.prototype, "providers", 2);
M([
  v({ type: Array })
], B.prototype, "browseFolders", 2);
M([
  v({ type: Array })
], B.prototype, "browseBreadcrumbs", 2);
M([
  v({ type: Array })
], B.prototype, "radioGenres", 2);
M([
  v({ type: Array })
], B.prototype, "musicGenres", 2);
M([
  v({ type: String })
], B.prototype, "radioProviderId", 2);
M([
  v({ type: Boolean })
], B.prototype, "loadingSearch", 2);
M([
  v({ type: Object })
], B.prototype, "signedImages", 2);
M([
  v({ type: String })
], B.prototype, "proxyBaseUrl", 2);
M([
  v({ type: Boolean })
], B.prototype, "guestModeEnabled", 2);
M([
  v({ type: Boolean })
], B.prototype, "hasDeckA", 2);
M([
  v({ type: Boolean })
], B.prototype, "hasQueueSelected", 2);
M([
  v({ type: Boolean })
], B.prototype, "shuffleEnabled", 2);
M([
  v({ type: String })
], B.prototype, "repeatMode", 2);
M([
  v({ type: Boolean })
], B.prototype, "isDynamicQueue", 2);
M([
  v({ type: Boolean })
], B.prototype, "isPlaying", 2);
M([
  v({ type: Boolean })
], B.prototype, "busyQueueAction", 2);
M([
  v({ type: Object })
], B.prototype, "queueFeedback", 2);
M([
  m()
], B.prototype, "_activeTab", 2);
M([
  m()
], B.prototype, "_searchMode", 2);
M([
  m()
], B.prototype, "_selectedProvider", 2);
M([
  m()
], B.prototype, "_radioSubView", 2);
M([
  m()
], B.prototype, "_playlistSubView", 2);
M([
  m()
], B.prototype, "_genreFilter", 2);
M([
  m()
], B.prototype, "_activeGenreTag", 2);
M([
  m()
], B.prototype, "_selectedGenreId", 2);
M([
  m()
], B.prototype, "_yearFromInput", 2);
M([
  m()
], B.prototype, "_yearToInput", 2);
M([
  m()
], B.prototype, "_query", 2);
M([
  m()
], B.prototype, "_dragSourceId", 2);
M([
  m()
], B.prototype, "_dragSourceIdx", 2);
M([
  m()
], B.prototype, "_dropTargetIdx", 2);
M([
  m()
], B.prototype, "_activePlaylistId", 2);
M([
  m()
], B.prototype, "_confirmClearQueue", 2);
M([
  m()
], B.prototype, "_visibleQueueLimit", 2);
M([
  m()
], B.prototype, "_brokenImages", 2);
M([
  le(".tab-body")
], B.prototype, "_scrollEl", 2);
B = M([
  _e("ma-dj-queue-browser")
], B);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Br = { CHILD: 2 }, Ir = (e) => (...t) => ({ _$litDirective$: e, values: t });
class Mr {
  constructor(t) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(t, i, r) {
    this._$Ct = t, this._$AM = i, this._$Ci = r;
  }
  _$AS(t, i) {
    return this.update(t, i);
  }
  update(t, i) {
    return this.render(...i);
  }
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
class _t extends Mr {
  constructor(t) {
    if (super(t), this.it = b, t.type !== Br.CHILD) throw Error(this.constructor.directiveName + "() can only be used in child bindings");
  }
  render(t) {
    if (t === b || t == null) return this._t = void 0, this.it = t;
    if (t === oe) return t;
    if (typeof t != "string") throw Error(this.constructor.directiveName + "() called with a non-string value");
    if (t === this.it) return this._t;
    this.it = t;
    const i = [t];
    return i.raw = i, this._t = { _$litType$: this.constructor.resultType, strings: i, values: [] };
  }
}
_t.directiveName = "unsafeHTML", _t.resultType = 1;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
class vt extends _t {
}
vt.directiveName = "unsafeSVG", vt.resultType = 2;
const Wt = Ir(vt);
function Dr(e) {
  return e && e.__esModule && Object.prototype.hasOwnProperty.call(e, "default") ? e.default : e;
}
var fe = {}, Ke, Ht;
function Lr() {
  return Ht || (Ht = 1, Ke = function() {
    return typeof Promise == "function" && Promise.prototype && Promise.prototype.then;
  }), Ke;
}
var Ye = {}, ie = {}, Qt;
function de() {
  if (Qt) return ie;
  Qt = 1;
  let e;
  const t = [
    0,
    // Not used
    26,
    44,
    70,
    100,
    134,
    172,
    196,
    242,
    292,
    346,
    404,
    466,
    532,
    581,
    655,
    733,
    815,
    901,
    991,
    1085,
    1156,
    1258,
    1364,
    1474,
    1588,
    1706,
    1828,
    1921,
    2051,
    2185,
    2323,
    2465,
    2611,
    2761,
    2876,
    3034,
    3196,
    3362,
    3532,
    3706
  ];
  return ie.getSymbolSize = function(r) {
    if (!r) throw new Error('"version" cannot be null or undefined');
    if (r < 1 || r > 40) throw new Error('"version" should be in range from 1 to 40');
    return r * 4 + 17;
  }, ie.getSymbolTotalCodewords = function(r) {
    return t[r];
  }, ie.getBCHDigit = function(i) {
    let r = 0;
    for (; i !== 0; )
      r++, i >>>= 1;
    return r;
  }, ie.setToSJISFunction = function(r) {
    if (typeof r != "function")
      throw new Error('"toSJISFunc" is not a valid function.');
    e = r;
  }, ie.isKanjiModeEnabled = function() {
    return typeof e < "u";
  }, ie.toSJIS = function(r) {
    return e(r);
  }, ie;
}
var Je = {}, Vt;
function At() {
  return Vt || (Vt = 1, (function(e) {
    e.L = { bit: 1 }, e.M = { bit: 0 }, e.Q = { bit: 3 }, e.H = { bit: 2 };
    function t(i) {
      if (typeof i != "string")
        throw new Error("Param is not a string");
      switch (i.toLowerCase()) {
        case "l":
        case "low":
          return e.L;
        case "m":
        case "medium":
          return e.M;
        case "q":
        case "quartile":
          return e.Q;
        case "h":
        case "high":
          return e.H;
        default:
          throw new Error("Unknown EC Level: " + i);
      }
    }
    e.isValid = function(r) {
      return r && typeof r.bit < "u" && r.bit >= 0 && r.bit < 4;
    }, e.from = function(r, s) {
      if (e.isValid(r))
        return r;
      try {
        return t(r);
      } catch {
        return s;
      }
    };
  })(Je)), Je;
}
var Ze, Gt;
function qr() {
  if (Gt) return Ze;
  Gt = 1;
  function e() {
    this.buffer = [], this.length = 0;
  }
  return e.prototype = {
    get: function(t) {
      const i = Math.floor(t / 8);
      return (this.buffer[i] >>> 7 - t % 8 & 1) === 1;
    },
    put: function(t, i) {
      for (let r = 0; r < i; r++)
        this.putBit((t >>> i - r - 1 & 1) === 1);
    },
    getLengthInBits: function() {
      return this.length;
    },
    putBit: function(t) {
      const i = Math.floor(this.length / 8);
      this.buffer.length <= i && this.buffer.push(0), t && (this.buffer[i] |= 128 >>> this.length % 8), this.length++;
    }
  }, Ze = e, Ze;
}
var Xe, Kt;
function Rr() {
  if (Kt) return Xe;
  Kt = 1;
  function e(t) {
    if (!t || t < 1)
      throw new Error("BitMatrix size must be defined and greater than 0");
    this.size = t, this.data = new Uint8Array(t * t), this.reservedBit = new Uint8Array(t * t);
  }
  return e.prototype.set = function(t, i, r, s) {
    const a = t * this.size + i;
    this.data[a] = r, s && (this.reservedBit[a] = !0);
  }, e.prototype.get = function(t, i) {
    return this.data[t * this.size + i];
  }, e.prototype.xor = function(t, i, r) {
    this.data[t * this.size + i] ^= r;
  }, e.prototype.isReserved = function(t, i) {
    return this.reservedBit[t * this.size + i];
  }, Xe = e, Xe;
}
var et = {}, Yt;
function Fr() {
  return Yt || (Yt = 1, (function(e) {
    const t = de().getSymbolSize;
    e.getRowColCoords = function(r) {
      if (r === 1) return [];
      const s = Math.floor(r / 7) + 2, a = t(r), n = a === 145 ? 26 : Math.ceil((a - 13) / (2 * s - 2)) * 2, o = [a - 7];
      for (let l = 1; l < s - 1; l++)
        o[l] = o[l - 1] - n;
      return o.push(6), o.reverse();
    }, e.getPositions = function(r) {
      const s = [], a = e.getRowColCoords(r), n = a.length;
      for (let o = 0; o < n; o++)
        for (let l = 0; l < n; l++)
          o === 0 && l === 0 || // top-left
          o === 0 && l === n - 1 || // bottom-left
          o === n - 1 && l === 0 || s.push([a[o], a[l]]);
      return s;
    };
  })(et)), et;
}
var tt = {}, Jt;
function Nr() {
  if (Jt) return tt;
  Jt = 1;
  const e = de().getSymbolSize, t = 7;
  return tt.getPositions = function(r) {
    const s = e(r);
    return [
      // top-left
      [0, 0],
      // top-right
      [s - t, 0],
      // bottom-left
      [0, s - t]
    ];
  }, tt;
}
var it = {}, Zt;
function Ur() {
  return Zt || (Zt = 1, (function(e) {
    e.Patterns = {
      PATTERN000: 0,
      PATTERN001: 1,
      PATTERN010: 2,
      PATTERN011: 3,
      PATTERN100: 4,
      PATTERN101: 5,
      PATTERN110: 6,
      PATTERN111: 7
    };
    const t = {
      N1: 3,
      N2: 3,
      N3: 40,
      N4: 10
    };
    e.isValid = function(s) {
      return s != null && s !== "" && !isNaN(s) && s >= 0 && s <= 7;
    }, e.from = function(s) {
      return e.isValid(s) ? parseInt(s, 10) : void 0;
    }, e.getPenaltyN1 = function(s) {
      const a = s.size;
      let n = 0, o = 0, l = 0, d = null, p = null;
      for (let f = 0; f < a; f++) {
        o = l = 0, d = p = null;
        for (let g = 0; g < a; g++) {
          let h = s.get(f, g);
          h === d ? o++ : (o >= 5 && (n += t.N1 + (o - 5)), d = h, o = 1), h = s.get(g, f), h === p ? l++ : (l >= 5 && (n += t.N1 + (l - 5)), p = h, l = 1);
        }
        o >= 5 && (n += t.N1 + (o - 5)), l >= 5 && (n += t.N1 + (l - 5));
      }
      return n;
    }, e.getPenaltyN2 = function(s) {
      const a = s.size;
      let n = 0;
      for (let o = 0; o < a - 1; o++)
        for (let l = 0; l < a - 1; l++) {
          const d = s.get(o, l) + s.get(o, l + 1) + s.get(o + 1, l) + s.get(o + 1, l + 1);
          (d === 4 || d === 0) && n++;
        }
      return n * t.N2;
    }, e.getPenaltyN3 = function(s) {
      const a = s.size;
      let n = 0, o = 0, l = 0;
      for (let d = 0; d < a; d++) {
        o = l = 0;
        for (let p = 0; p < a; p++)
          o = o << 1 & 2047 | s.get(d, p), p >= 10 && (o === 1488 || o === 93) && n++, l = l << 1 & 2047 | s.get(p, d), p >= 10 && (l === 1488 || l === 93) && n++;
      }
      return n * t.N3;
    }, e.getPenaltyN4 = function(s) {
      let a = 0;
      const n = s.data.length;
      for (let l = 0; l < n; l++) a += s.data[l];
      return Math.abs(Math.ceil(a * 100 / n / 5) - 10) * t.N4;
    };
    function i(r, s, a) {
      switch (r) {
        case e.Patterns.PATTERN000:
          return (s + a) % 2 === 0;
        case e.Patterns.PATTERN001:
          return s % 2 === 0;
        case e.Patterns.PATTERN010:
          return a % 3 === 0;
        case e.Patterns.PATTERN011:
          return (s + a) % 3 === 0;
        case e.Patterns.PATTERN100:
          return (Math.floor(s / 2) + Math.floor(a / 3)) % 2 === 0;
        case e.Patterns.PATTERN101:
          return s * a % 2 + s * a % 3 === 0;
        case e.Patterns.PATTERN110:
          return (s * a % 2 + s * a % 3) % 2 === 0;
        case e.Patterns.PATTERN111:
          return (s * a % 3 + (s + a) % 2) % 2 === 0;
        default:
          throw new Error("bad maskPattern:" + r);
      }
    }
    e.applyMask = function(s, a) {
      const n = a.size;
      for (let o = 0; o < n; o++)
        for (let l = 0; l < n; l++)
          a.isReserved(l, o) || a.xor(l, o, i(s, l, o));
    }, e.getBestMask = function(s, a) {
      const n = Object.keys(e.Patterns).length;
      let o = 0, l = 1 / 0;
      for (let d = 0; d < n; d++) {
        a(d), e.applyMask(d, s);
        const p = e.getPenaltyN1(s) + e.getPenaltyN2(s) + e.getPenaltyN3(s) + e.getPenaltyN4(s);
        e.applyMask(d, s), p < l && (l = p, o = d);
      }
      return o;
    };
  })(it)), it;
}
var qe = {}, Xt;
function ji() {
  if (Xt) return qe;
  Xt = 1;
  const e = At(), t = [
    // L  M  Q  H
    1,
    1,
    1,
    1,
    1,
    1,
    1,
    1,
    1,
    1,
    2,
    2,
    1,
    2,
    2,
    4,
    1,
    2,
    4,
    4,
    2,
    4,
    4,
    4,
    2,
    4,
    6,
    5,
    2,
    4,
    6,
    6,
    2,
    5,
    8,
    8,
    4,
    5,
    8,
    8,
    4,
    5,
    8,
    11,
    4,
    8,
    10,
    11,
    4,
    9,
    12,
    16,
    4,
    9,
    16,
    16,
    6,
    10,
    12,
    18,
    6,
    10,
    17,
    16,
    6,
    11,
    16,
    19,
    6,
    13,
    18,
    21,
    7,
    14,
    21,
    25,
    8,
    16,
    20,
    25,
    8,
    17,
    23,
    25,
    9,
    17,
    23,
    34,
    9,
    18,
    25,
    30,
    10,
    20,
    27,
    32,
    12,
    21,
    29,
    35,
    12,
    23,
    34,
    37,
    12,
    25,
    34,
    40,
    13,
    26,
    35,
    42,
    14,
    28,
    38,
    45,
    15,
    29,
    40,
    48,
    16,
    31,
    43,
    51,
    17,
    33,
    45,
    54,
    18,
    35,
    48,
    57,
    19,
    37,
    51,
    60,
    19,
    38,
    53,
    63,
    20,
    40,
    56,
    66,
    21,
    43,
    59,
    70,
    22,
    45,
    62,
    74,
    24,
    47,
    65,
    77,
    25,
    49,
    68,
    81
  ], i = [
    // L  M  Q  H
    7,
    10,
    13,
    17,
    10,
    16,
    22,
    28,
    15,
    26,
    36,
    44,
    20,
    36,
    52,
    64,
    26,
    48,
    72,
    88,
    36,
    64,
    96,
    112,
    40,
    72,
    108,
    130,
    48,
    88,
    132,
    156,
    60,
    110,
    160,
    192,
    72,
    130,
    192,
    224,
    80,
    150,
    224,
    264,
    96,
    176,
    260,
    308,
    104,
    198,
    288,
    352,
    120,
    216,
    320,
    384,
    132,
    240,
    360,
    432,
    144,
    280,
    408,
    480,
    168,
    308,
    448,
    532,
    180,
    338,
    504,
    588,
    196,
    364,
    546,
    650,
    224,
    416,
    600,
    700,
    224,
    442,
    644,
    750,
    252,
    476,
    690,
    816,
    270,
    504,
    750,
    900,
    300,
    560,
    810,
    960,
    312,
    588,
    870,
    1050,
    336,
    644,
    952,
    1110,
    360,
    700,
    1020,
    1200,
    390,
    728,
    1050,
    1260,
    420,
    784,
    1140,
    1350,
    450,
    812,
    1200,
    1440,
    480,
    868,
    1290,
    1530,
    510,
    924,
    1350,
    1620,
    540,
    980,
    1440,
    1710,
    570,
    1036,
    1530,
    1800,
    570,
    1064,
    1590,
    1890,
    600,
    1120,
    1680,
    1980,
    630,
    1204,
    1770,
    2100,
    660,
    1260,
    1860,
    2220,
    720,
    1316,
    1950,
    2310,
    750,
    1372,
    2040,
    2430
  ];
  return qe.getBlocksCount = function(s, a) {
    switch (a) {
      case e.L:
        return t[(s - 1) * 4 + 0];
      case e.M:
        return t[(s - 1) * 4 + 1];
      case e.Q:
        return t[(s - 1) * 4 + 2];
      case e.H:
        return t[(s - 1) * 4 + 3];
      default:
        return;
    }
  }, qe.getTotalCodewordsCount = function(s, a) {
    switch (a) {
      case e.L:
        return i[(s - 1) * 4 + 0];
      case e.M:
        return i[(s - 1) * 4 + 1];
      case e.Q:
        return i[(s - 1) * 4 + 2];
      case e.H:
        return i[(s - 1) * 4 + 3];
      default:
        return;
    }
  }, qe;
}
var rt = {}, $e = {}, ei;
function Or() {
  if (ei) return $e;
  ei = 1;
  const e = new Uint8Array(512), t = new Uint8Array(256);
  return (function() {
    let r = 1;
    for (let s = 0; s < 255; s++)
      e[s] = r, t[r] = s, r <<= 1, r & 256 && (r ^= 285);
    for (let s = 255; s < 512; s++)
      e[s] = e[s - 255];
  })(), $e.log = function(r) {
    if (r < 1) throw new Error("log(" + r + ")");
    return t[r];
  }, $e.exp = function(r) {
    return e[r];
  }, $e.mul = function(r, s) {
    return r === 0 || s === 0 ? 0 : e[t[r] + t[s]];
  }, $e;
}
var ti;
function zr() {
  return ti || (ti = 1, (function(e) {
    const t = Or();
    e.mul = function(r, s) {
      const a = new Uint8Array(r.length + s.length - 1);
      for (let n = 0; n < r.length; n++)
        for (let o = 0; o < s.length; o++)
          a[n + o] ^= t.mul(r[n], s[o]);
      return a;
    }, e.mod = function(r, s) {
      let a = new Uint8Array(r);
      for (; a.length - s.length >= 0; ) {
        const n = a[0];
        for (let l = 0; l < s.length; l++)
          a[l] ^= t.mul(s[l], n);
        let o = 0;
        for (; o < a.length && a[o] === 0; ) o++;
        a = a.slice(o);
      }
      return a;
    }, e.generateECPolynomial = function(r) {
      let s = new Uint8Array([1]);
      for (let a = 0; a < r; a++)
        s = e.mul(s, new Uint8Array([1, t.exp(a)]));
      return s;
    };
  })(rt)), rt;
}
var st, ii;
function Wr() {
  if (ii) return st;
  ii = 1;
  const e = zr();
  function t(i) {
    this.genPoly = void 0, this.degree = i, this.degree && this.initialize(this.degree);
  }
  return t.prototype.initialize = function(r) {
    this.degree = r, this.genPoly = e.generateECPolynomial(this.degree);
  }, t.prototype.encode = function(r) {
    if (!this.genPoly)
      throw new Error("Encoder not initialized");
    const s = new Uint8Array(r.length + this.degree);
    s.set(r);
    const a = e.mod(s, this.genPoly), n = this.degree - a.length;
    if (n > 0) {
      const o = new Uint8Array(this.degree);
      return o.set(a, n), o;
    }
    return a;
  }, st = t, st;
}
var at = {}, nt = {}, ot = {}, ri;
function Bi() {
  return ri || (ri = 1, ot.isValid = function(t) {
    return !isNaN(t) && t >= 1 && t <= 40;
  }), ot;
}
var V = {}, si;
function Ii() {
  if (si) return V;
  si = 1;
  const e = "[0-9]+", t = "[A-Z $%*+\\-./:]+";
  let i = "(?:[u3000-u303F]|[u3040-u309F]|[u30A0-u30FF]|[uFF00-uFFEF]|[u4E00-u9FAF]|[u2605-u2606]|[u2190-u2195]|u203B|[u2010u2015u2018u2019u2025u2026u201Cu201Du2225u2260]|[u0391-u0451]|[u00A7u00A8u00B1u00B4u00D7u00F7])+";
  i = i.replace(/u/g, "\\u");
  const r = "(?:(?![A-Z0-9 $%*+\\-./:]|" + i + `)(?:.|[\r
]))+`;
  V.KANJI = new RegExp(i, "g"), V.BYTE_KANJI = new RegExp("[^A-Z0-9 $%*+\\-./:]+", "g"), V.BYTE = new RegExp(r, "g"), V.NUMERIC = new RegExp(e, "g"), V.ALPHANUMERIC = new RegExp(t, "g");
  const s = new RegExp("^" + i + "$"), a = new RegExp("^" + e + "$"), n = new RegExp("^[A-Z0-9 $%*+\\-./:]+$");
  return V.testKanji = function(l) {
    return s.test(l);
  }, V.testNumeric = function(l) {
    return a.test(l);
  }, V.testAlphanumeric = function(l) {
    return n.test(l);
  }, V;
}
var ai;
function ce() {
  return ai || (ai = 1, (function(e) {
    const t = Bi(), i = Ii();
    e.NUMERIC = {
      id: "Numeric",
      bit: 1,
      ccBits: [10, 12, 14]
    }, e.ALPHANUMERIC = {
      id: "Alphanumeric",
      bit: 2,
      ccBits: [9, 11, 13]
    }, e.BYTE = {
      id: "Byte",
      bit: 4,
      ccBits: [8, 16, 16]
    }, e.KANJI = {
      id: "Kanji",
      bit: 8,
      ccBits: [8, 10, 12]
    }, e.MIXED = {
      bit: -1
    }, e.getCharCountIndicator = function(a, n) {
      if (!a.ccBits) throw new Error("Invalid mode: " + a);
      if (!t.isValid(n))
        throw new Error("Invalid version: " + n);
      return n >= 1 && n < 10 ? a.ccBits[0] : n < 27 ? a.ccBits[1] : a.ccBits[2];
    }, e.getBestModeForData = function(a) {
      return i.testNumeric(a) ? e.NUMERIC : i.testAlphanumeric(a) ? e.ALPHANUMERIC : i.testKanji(a) ? e.KANJI : e.BYTE;
    }, e.toString = function(a) {
      if (a && a.id) return a.id;
      throw new Error("Invalid mode");
    }, e.isValid = function(a) {
      return a && a.bit && a.ccBits;
    };
    function r(s) {
      if (typeof s != "string")
        throw new Error("Param is not a string");
      switch (s.toLowerCase()) {
        case "numeric":
          return e.NUMERIC;
        case "alphanumeric":
          return e.ALPHANUMERIC;
        case "kanji":
          return e.KANJI;
        case "byte":
          return e.BYTE;
        default:
          throw new Error("Unknown mode: " + s);
      }
    }
    e.from = function(a, n) {
      if (e.isValid(a))
        return a;
      try {
        return r(a);
      } catch {
        return n;
      }
    };
  })(nt)), nt;
}
var ni;
function Hr() {
  return ni || (ni = 1, (function(e) {
    const t = de(), i = ji(), r = At(), s = ce(), a = Bi(), n = 7973, o = t.getBCHDigit(n);
    function l(g, h, x) {
      for (let c = 1; c <= 40; c++)
        if (h <= e.getCapacity(c, x, g))
          return c;
    }
    function d(g, h) {
      return s.getCharCountIndicator(g, h) + 4;
    }
    function p(g, h) {
      let x = 0;
      return g.forEach(function(c) {
        const D = d(c.mode, h);
        x += D + c.getBitsLength();
      }), x;
    }
    function f(g, h) {
      for (let x = 1; x <= 40; x++)
        if (p(g, x) <= e.getCapacity(x, h, s.MIXED))
          return x;
    }
    e.from = function(h, x) {
      return a.isValid(h) ? parseInt(h, 10) : x;
    }, e.getCapacity = function(h, x, c) {
      if (!a.isValid(h))
        throw new Error("Invalid QR Code version");
      typeof c > "u" && (c = s.BYTE);
      const D = t.getSymbolTotalCodewords(h), _ = i.getTotalCodewordsCount(h, x), A = (D - _) * 8;
      if (c === s.MIXED) return A;
      const $ = A - d(c, h);
      switch (c) {
        case s.NUMERIC:
          return Math.floor($ / 10 * 3);
        case s.ALPHANUMERIC:
          return Math.floor($ / 11 * 2);
        case s.KANJI:
          return Math.floor($ / 13);
        case s.BYTE:
        default:
          return Math.floor($ / 8);
      }
    }, e.getBestVersionForData = function(h, x) {
      let c;
      const D = r.from(x, r.M);
      if (Array.isArray(h)) {
        if (h.length > 1)
          return f(h, D);
        if (h.length === 0)
          return 1;
        c = h[0];
      } else
        c = h;
      return l(c.mode, c.getLength(), D);
    }, e.getEncodedBits = function(h) {
      if (!a.isValid(h) || h < 7)
        throw new Error("Invalid QR Code version");
      let x = h << 12;
      for (; t.getBCHDigit(x) - o >= 0; )
        x ^= n << t.getBCHDigit(x) - o;
      return h << 12 | x;
    };
  })(at)), at;
}
var lt = {}, oi;
function Qr() {
  if (oi) return lt;
  oi = 1;
  const e = de(), t = 1335, i = 21522, r = e.getBCHDigit(t);
  return lt.getEncodedBits = function(a, n) {
    const o = a.bit << 3 | n;
    let l = o << 10;
    for (; e.getBCHDigit(l) - r >= 0; )
      l ^= t << e.getBCHDigit(l) - r;
    return (o << 10 | l) ^ i;
  }, lt;
}
var dt = {}, ct, li;
function Vr() {
  if (li) return ct;
  li = 1;
  const e = ce();
  function t(i) {
    this.mode = e.NUMERIC, this.data = i.toString();
  }
  return t.getBitsLength = function(r) {
    return 10 * Math.floor(r / 3) + (r % 3 ? r % 3 * 3 + 1 : 0);
  }, t.prototype.getLength = function() {
    return this.data.length;
  }, t.prototype.getBitsLength = function() {
    return t.getBitsLength(this.data.length);
  }, t.prototype.write = function(r) {
    let s, a, n;
    for (s = 0; s + 3 <= this.data.length; s += 3)
      a = this.data.substr(s, 3), n = parseInt(a, 10), r.put(n, 10);
    const o = this.data.length - s;
    o > 0 && (a = this.data.substr(s), n = parseInt(a, 10), r.put(n, o * 3 + 1));
  }, ct = t, ct;
}
var ut, di;
function Gr() {
  if (di) return ut;
  di = 1;
  const e = ce(), t = [
    "0",
    "1",
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
    "9",
    "A",
    "B",
    "C",
    "D",
    "E",
    "F",
    "G",
    "H",
    "I",
    "J",
    "K",
    "L",
    "M",
    "N",
    "O",
    "P",
    "Q",
    "R",
    "S",
    "T",
    "U",
    "V",
    "W",
    "X",
    "Y",
    "Z",
    " ",
    "$",
    "%",
    "*",
    "+",
    "-",
    ".",
    "/",
    ":"
  ];
  function i(r) {
    this.mode = e.ALPHANUMERIC, this.data = r;
  }
  return i.getBitsLength = function(s) {
    return 11 * Math.floor(s / 2) + 6 * (s % 2);
  }, i.prototype.getLength = function() {
    return this.data.length;
  }, i.prototype.getBitsLength = function() {
    return i.getBitsLength(this.data.length);
  }, i.prototype.write = function(s) {
    let a;
    for (a = 0; a + 2 <= this.data.length; a += 2) {
      let n = t.indexOf(this.data[a]) * 45;
      n += t.indexOf(this.data[a + 1]), s.put(n, 11);
    }
    this.data.length % 2 && s.put(t.indexOf(this.data[a]), 6);
  }, ut = i, ut;
}
var pt, ci;
function Kr() {
  if (ci) return pt;
  ci = 1;
  const e = ce();
  function t(i) {
    this.mode = e.BYTE, typeof i == "string" ? this.data = new TextEncoder().encode(i) : this.data = new Uint8Array(i);
  }
  return t.getBitsLength = function(r) {
    return r * 8;
  }, t.prototype.getLength = function() {
    return this.data.length;
  }, t.prototype.getBitsLength = function() {
    return t.getBitsLength(this.data.length);
  }, t.prototype.write = function(i) {
    for (let r = 0, s = this.data.length; r < s; r++)
      i.put(this.data[r], 8);
  }, pt = t, pt;
}
var ht, ui;
function Yr() {
  if (ui) return ht;
  ui = 1;
  const e = ce(), t = de();
  function i(r) {
    this.mode = e.KANJI, this.data = r;
  }
  return i.getBitsLength = function(s) {
    return s * 13;
  }, i.prototype.getLength = function() {
    return this.data.length;
  }, i.prototype.getBitsLength = function() {
    return i.getBitsLength(this.data.length);
  }, i.prototype.write = function(r) {
    let s;
    for (s = 0; s < this.data.length; s++) {
      let a = t.toSJIS(this.data[s]);
      if (a >= 33088 && a <= 40956)
        a -= 33088;
      else if (a >= 57408 && a <= 60351)
        a -= 49472;
      else
        throw new Error(
          "Invalid SJIS character: " + this.data[s] + `
Make sure your charset is UTF-8`
        );
      a = (a >>> 8 & 255) * 192 + (a & 255), r.put(a, 13);
    }
  }, ht = i, ht;
}
var ft = { exports: {} }, pi;
function Jr() {
  return pi || (pi = 1, (function(e) {
    var t = {
      single_source_shortest_paths: function(i, r, s) {
        var a = {}, n = {};
        n[r] = 0;
        var o = t.PriorityQueue.make();
        o.push(r, 0);
        for (var l, d, p, f, g, h, x, c, D; !o.empty(); ) {
          l = o.pop(), d = l.value, f = l.cost, g = i[d] || {};
          for (p in g)
            g.hasOwnProperty(p) && (h = g[p], x = f + h, c = n[p], D = typeof n[p] > "u", (D || c > x) && (n[p] = x, o.push(p, x), a[p] = d));
        }
        if (typeof s < "u" && typeof n[s] > "u") {
          var _ = ["Could not find a path from ", r, " to ", s, "."].join("");
          throw new Error(_);
        }
        return a;
      },
      extract_shortest_path_from_predecessor_list: function(i, r) {
        for (var s = [], a = r; a; )
          s.push(a), i[a], a = i[a];
        return s.reverse(), s;
      },
      find_path: function(i, r, s) {
        var a = t.single_source_shortest_paths(i, r, s);
        return t.extract_shortest_path_from_predecessor_list(
          a,
          s
        );
      },
      /**
       * A very naive priority queue implementation.
       */
      PriorityQueue: {
        make: function(i) {
          var r = t.PriorityQueue, s = {}, a;
          i = i || {};
          for (a in r)
            r.hasOwnProperty(a) && (s[a] = r[a]);
          return s.queue = [], s.sorter = i.sorter || r.default_sorter, s;
        },
        default_sorter: function(i, r) {
          return i.cost - r.cost;
        },
        /**
         * Add a new item to the queue and ensure the highest priority element
         * is at the front of the queue.
         */
        push: function(i, r) {
          var s = { value: i, cost: r };
          this.queue.push(s), this.queue.sort(this.sorter);
        },
        /**
         * Return the highest priority element in the queue.
         */
        pop: function() {
          return this.queue.shift();
        },
        empty: function() {
          return this.queue.length === 0;
        }
      }
    };
    e.exports = t;
  })(ft)), ft.exports;
}
var hi;
function Zr() {
  return hi || (hi = 1, (function(e) {
    const t = ce(), i = Vr(), r = Gr(), s = Kr(), a = Yr(), n = Ii(), o = de(), l = Jr();
    function d(_) {
      return unescape(encodeURIComponent(_)).length;
    }
    function p(_, A, $) {
      const S = [];
      let L;
      for (; (L = _.exec($)) !== null; )
        S.push({
          data: L[0],
          index: L.index,
          mode: A,
          length: L[0].length
        });
      return S;
    }
    function f(_) {
      const A = p(n.NUMERIC, t.NUMERIC, _), $ = p(n.ALPHANUMERIC, t.ALPHANUMERIC, _);
      let S, L;
      return o.isKanjiModeEnabled() ? (S = p(n.BYTE, t.BYTE, _), L = p(n.KANJI, t.KANJI, _)) : (S = p(n.BYTE_KANJI, t.BYTE, _), L = []), A.concat($, S, L).sort(function(T, C) {
        return T.index - C.index;
      }).map(function(T) {
        return {
          data: T.data,
          mode: T.mode,
          length: T.length
        };
      });
    }
    function g(_, A) {
      switch (A) {
        case t.NUMERIC:
          return i.getBitsLength(_);
        case t.ALPHANUMERIC:
          return r.getBitsLength(_);
        case t.KANJI:
          return a.getBitsLength(_);
        case t.BYTE:
          return s.getBitsLength(_);
      }
    }
    function h(_) {
      return _.reduce(function(A, $) {
        const S = A.length - 1 >= 0 ? A[A.length - 1] : null;
        return S && S.mode === $.mode ? (A[A.length - 1].data += $.data, A) : (A.push($), A);
      }, []);
    }
    function x(_) {
      const A = [];
      for (let $ = 0; $ < _.length; $++) {
        const S = _[$];
        switch (S.mode) {
          case t.NUMERIC:
            A.push([
              S,
              { data: S.data, mode: t.ALPHANUMERIC, length: S.length },
              { data: S.data, mode: t.BYTE, length: S.length }
            ]);
            break;
          case t.ALPHANUMERIC:
            A.push([
              S,
              { data: S.data, mode: t.BYTE, length: S.length }
            ]);
            break;
          case t.KANJI:
            A.push([
              S,
              { data: S.data, mode: t.BYTE, length: d(S.data) }
            ]);
            break;
          case t.BYTE:
            A.push([
              { data: S.data, mode: t.BYTE, length: d(S.data) }
            ]);
        }
      }
      return A;
    }
    function c(_, A) {
      const $ = {}, S = { start: {} };
      let L = ["start"];
      for (let y = 0; y < _.length; y++) {
        const T = _[y], C = [];
        for (let k = 0; k < T.length; k++) {
          const j = T[k], P = "" + y + k;
          C.push(P), $[P] = { node: j, lastCount: 0 }, S[P] = {};
          for (let E = 0; E < L.length; E++) {
            const w = L[E];
            $[w] && $[w].node.mode === j.mode ? (S[w][P] = g($[w].lastCount + j.length, j.mode) - g($[w].lastCount, j.mode), $[w].lastCount += j.length) : ($[w] && ($[w].lastCount = j.length), S[w][P] = g(j.length, j.mode) + 4 + t.getCharCountIndicator(j.mode, A));
          }
        }
        L = C;
      }
      for (let y = 0; y < L.length; y++)
        S[L[y]].end = 0;
      return { map: S, table: $ };
    }
    function D(_, A) {
      let $;
      const S = t.getBestModeForData(_);
      if ($ = t.from(A, S), $ !== t.BYTE && $.bit < S.bit)
        throw new Error('"' + _ + '" cannot be encoded with mode ' + t.toString($) + `.
 Suggested mode is: ` + t.toString(S));
      switch ($ === t.KANJI && !o.isKanjiModeEnabled() && ($ = t.BYTE), $) {
        case t.NUMERIC:
          return new i(_);
        case t.ALPHANUMERIC:
          return new r(_);
        case t.KANJI:
          return new a(_);
        case t.BYTE:
          return new s(_);
      }
    }
    e.fromArray = function(A) {
      return A.reduce(function($, S) {
        return typeof S == "string" ? $.push(D(S, null)) : S.data && $.push(D(S.data, S.mode)), $;
      }, []);
    }, e.fromString = function(A, $) {
      const S = f(A, o.isKanjiModeEnabled()), L = x(S), y = c(L, $), T = l.find_path(y.map, "start", "end"), C = [];
      for (let k = 1; k < T.length - 1; k++)
        C.push(y.table[T[k]].node);
      return e.fromArray(h(C));
    }, e.rawSplit = function(A) {
      return e.fromArray(
        f(A, o.isKanjiModeEnabled())
      );
    };
  })(dt)), dt;
}
var fi;
function Xr() {
  if (fi) return Ye;
  fi = 1;
  const e = de(), t = At(), i = qr(), r = Rr(), s = Fr(), a = Nr(), n = Ur(), o = ji(), l = Wr(), d = Hr(), p = Qr(), f = ce(), g = Zr();
  function h(y, T) {
    const C = y.size, k = a.getPositions(T);
    for (let j = 0; j < k.length; j++) {
      const P = k[j][0], E = k[j][1];
      for (let w = -1; w <= 7; w++)
        if (!(P + w <= -1 || C <= P + w))
          for (let I = -1; I <= 7; I++)
            E + I <= -1 || C <= E + I || (w >= 0 && w <= 6 && (I === 0 || I === 6) || I >= 0 && I <= 6 && (w === 0 || w === 6) || w >= 2 && w <= 4 && I >= 2 && I <= 4 ? y.set(P + w, E + I, !0, !0) : y.set(P + w, E + I, !1, !0));
    }
  }
  function x(y) {
    const T = y.size;
    for (let C = 8; C < T - 8; C++) {
      const k = C % 2 === 0;
      y.set(C, 6, k, !0), y.set(6, C, k, !0);
    }
  }
  function c(y, T) {
    const C = s.getPositions(T);
    for (let k = 0; k < C.length; k++) {
      const j = C[k][0], P = C[k][1];
      for (let E = -2; E <= 2; E++)
        for (let w = -2; w <= 2; w++)
          E === -2 || E === 2 || w === -2 || w === 2 || E === 0 && w === 0 ? y.set(j + E, P + w, !0, !0) : y.set(j + E, P + w, !1, !0);
    }
  }
  function D(y, T) {
    const C = y.size, k = d.getEncodedBits(T);
    let j, P, E;
    for (let w = 0; w < 18; w++)
      j = Math.floor(w / 3), P = w % 3 + C - 8 - 3, E = (k >> w & 1) === 1, y.set(j, P, E, !0), y.set(P, j, E, !0);
  }
  function _(y, T, C) {
    const k = y.size, j = p.getEncodedBits(T, C);
    let P, E;
    for (P = 0; P < 15; P++)
      E = (j >> P & 1) === 1, P < 6 ? y.set(P, 8, E, !0) : P < 8 ? y.set(P + 1, 8, E, !0) : y.set(k - 15 + P, 8, E, !0), P < 8 ? y.set(8, k - P - 1, E, !0) : P < 9 ? y.set(8, 15 - P - 1 + 1, E, !0) : y.set(8, 15 - P - 1, E, !0);
    y.set(k - 8, 8, 1, !0);
  }
  function A(y, T) {
    const C = y.size;
    let k = -1, j = C - 1, P = 7, E = 0;
    for (let w = C - 1; w > 0; w -= 2)
      for (w === 6 && w--; ; ) {
        for (let I = 0; I < 2; I++)
          if (!y.isReserved(j, w - I)) {
            let te = !1;
            E < T.length && (te = (T[E] >>> P & 1) === 1), y.set(j, w - I, te), P--, P === -1 && (E++, P = 7);
          }
        if (j += k, j < 0 || C <= j) {
          j -= k, k = -k;
          break;
        }
      }
  }
  function $(y, T, C) {
    const k = new i();
    C.forEach(function(I) {
      k.put(I.mode.bit, 4), k.put(I.getLength(), f.getCharCountIndicator(I.mode, y)), I.write(k);
    });
    const j = e.getSymbolTotalCodewords(y), P = o.getTotalCodewordsCount(y, T), E = (j - P) * 8;
    for (k.getLengthInBits() + 4 <= E && k.put(0, 4); k.getLengthInBits() % 8 !== 0; )
      k.putBit(0);
    const w = (E - k.getLengthInBits()) / 8;
    for (let I = 0; I < w; I++)
      k.put(I % 2 ? 17 : 236, 8);
    return S(k, y, T);
  }
  function S(y, T, C) {
    const k = e.getSymbolTotalCodewords(T), j = o.getTotalCodewordsCount(T, C), P = k - j, E = o.getBlocksCount(T, C), w = k % E, I = E - w, te = Math.floor(k / E), we = Math.floor(P / E), Di = we + 1, Pt = te - we, Li = new l(Pt);
    let We = 0;
    const Ie = new Array(E), Ct = new Array(E);
    let He = 0;
    const qi = new Uint8Array(y.buffer);
    for (let ue = 0; ue < E; ue++) {
      const Ve = ue < I ? we : Di;
      Ie[ue] = qi.slice(We, We + Ve), Ct[ue] = Li.encode(Ie[ue]), We += Ve, He = Math.max(He, Ve);
    }
    const Qe = new Uint8Array(k);
    let Et = 0, J, Z;
    for (J = 0; J < He; J++)
      for (Z = 0; Z < E; Z++)
        J < Ie[Z].length && (Qe[Et++] = Ie[Z][J]);
    for (J = 0; J < Pt; J++)
      for (Z = 0; Z < E; Z++)
        Qe[Et++] = Ct[Z][J];
    return Qe;
  }
  function L(y, T, C, k) {
    let j;
    if (Array.isArray(y))
      j = g.fromArray(y);
    else if (typeof y == "string") {
      let te = T;
      if (!te) {
        const we = g.rawSplit(y);
        te = d.getBestVersionForData(we, C);
      }
      j = g.fromString(y, te || 40);
    } else
      throw new Error("Invalid data");
    const P = d.getBestVersionForData(j, C);
    if (!P)
      throw new Error("The amount of data is too big to be stored in a QR Code");
    if (!T)
      T = P;
    else if (T < P)
      throw new Error(
        `
The chosen QR Code version cannot contain this amount of data.
Minimum version required to store current data is: ` + P + `.
`
      );
    const E = $(T, C, j), w = e.getSymbolSize(T), I = new r(w);
    return h(I, T), x(I), c(I, T), _(I, C, 0), T >= 7 && D(I, T), A(I, E), isNaN(k) && (k = n.getBestMask(
      I,
      _.bind(null, I, C)
    )), n.applyMask(k, I), _(I, C, k), {
      modules: I,
      version: T,
      errorCorrectionLevel: C,
      maskPattern: k,
      segments: j
    };
  }
  return Ye.create = function(T, C) {
    if (typeof T > "u" || T === "")
      throw new Error("No input text");
    let k = t.M, j, P;
    return typeof C < "u" && (k = t.from(C.errorCorrectionLevel, t.M), j = d.from(C.version), P = n.from(C.maskPattern), C.toSJISFunc && e.setToSJISFunction(C.toSJISFunc)), L(T, j, k, P);
  }, Ye;
}
var gt = {}, bt = {}, gi;
function Mi() {
  return gi || (gi = 1, (function(e) {
    function t(i) {
      if (typeof i == "number" && (i = i.toString()), typeof i != "string")
        throw new Error("Color should be defined as hex string");
      let r = i.slice().replace("#", "").split("");
      if (r.length < 3 || r.length === 5 || r.length > 8)
        throw new Error("Invalid hex color: " + i);
      (r.length === 3 || r.length === 4) && (r = Array.prototype.concat.apply([], r.map(function(a) {
        return [a, a];
      }))), r.length === 6 && r.push("F", "F");
      const s = parseInt(r.join(""), 16);
      return {
        r: s >> 24 & 255,
        g: s >> 16 & 255,
        b: s >> 8 & 255,
        a: s & 255,
        hex: "#" + r.slice(0, 6).join("")
      };
    }
    e.getOptions = function(r) {
      r || (r = {}), r.color || (r.color = {});
      const s = typeof r.margin > "u" || r.margin === null || r.margin < 0 ? 4 : r.margin, a = r.width && r.width >= 21 ? r.width : void 0, n = r.scale || 4;
      return {
        width: a,
        scale: a ? 4 : n,
        margin: s,
        color: {
          dark: t(r.color.dark || "#000000ff"),
          light: t(r.color.light || "#ffffffff")
        },
        type: r.type,
        rendererOpts: r.rendererOpts || {}
      };
    }, e.getScale = function(r, s) {
      return s.width && s.width >= r + s.margin * 2 ? s.width / (r + s.margin * 2) : s.scale;
    }, e.getImageWidth = function(r, s) {
      const a = e.getScale(r, s);
      return Math.floor((r + s.margin * 2) * a);
    }, e.qrToImageData = function(r, s, a) {
      const n = s.modules.size, o = s.modules.data, l = e.getScale(n, a), d = Math.floor((n + a.margin * 2) * l), p = a.margin * l, f = [a.color.light, a.color.dark];
      for (let g = 0; g < d; g++)
        for (let h = 0; h < d; h++) {
          let x = (g * d + h) * 4, c = a.color.light;
          if (g >= p && h >= p && g < d - p && h < d - p) {
            const D = Math.floor((g - p) / l), _ = Math.floor((h - p) / l);
            c = f[o[D * n + _] ? 1 : 0];
          }
          r[x++] = c.r, r[x++] = c.g, r[x++] = c.b, r[x] = c.a;
        }
    };
  })(bt)), bt;
}
var bi;
function es() {
  return bi || (bi = 1, (function(e) {
    const t = Mi();
    function i(s, a, n) {
      s.clearRect(0, 0, a.width, a.height), a.style || (a.style = {}), a.height = n, a.width = n, a.style.height = n + "px", a.style.width = n + "px";
    }
    function r() {
      try {
        return document.createElement("canvas");
      } catch {
        throw new Error("You need to specify a canvas element");
      }
    }
    e.render = function(a, n, o) {
      let l = o, d = n;
      typeof l > "u" && (!n || !n.getContext) && (l = n, n = void 0), n || (d = r()), l = t.getOptions(l);
      const p = t.getImageWidth(a.modules.size, l), f = d.getContext("2d"), g = f.createImageData(p, p);
      return t.qrToImageData(g.data, a, l), i(f, d, p), f.putImageData(g, 0, 0), d;
    }, e.renderToDataURL = function(a, n, o) {
      let l = o;
      typeof l > "u" && (!n || !n.getContext) && (l = n, n = void 0), l || (l = {});
      const d = e.render(a, n, l), p = l.type || "image/png", f = l.rendererOpts || {};
      return d.toDataURL(p, f.quality);
    };
  })(gt)), gt;
}
var mt = {}, mi;
function ts() {
  if (mi) return mt;
  mi = 1;
  const e = Mi();
  function t(s, a) {
    const n = s.a / 255, o = a + '="' + s.hex + '"';
    return n < 1 ? o + " " + a + '-opacity="' + n.toFixed(2).slice(1) + '"' : o;
  }
  function i(s, a, n) {
    let o = s + a;
    return typeof n < "u" && (o += " " + n), o;
  }
  function r(s, a, n) {
    let o = "", l = 0, d = !1, p = 0;
    for (let f = 0; f < s.length; f++) {
      const g = Math.floor(f % a), h = Math.floor(f / a);
      !g && !d && (d = !0), s[f] ? (p++, f > 0 && g > 0 && s[f - 1] || (o += d ? i("M", g + n, 0.5 + h + n) : i("m", l, 0), l = 0, d = !1), g + 1 < a && s[f + 1] || (o += i("h", p), p = 0)) : l++;
    }
    return o;
  }
  return mt.render = function(a, n, o) {
    const l = e.getOptions(n), d = a.modules.size, p = a.modules.data, f = d + l.margin * 2, g = l.color.light.a ? "<path " + t(l.color.light, "fill") + ' d="M0 0h' + f + "v" + f + 'H0z"/>' : "", h = "<path " + t(l.color.dark, "stroke") + ' d="' + r(p, d, l.margin) + '"/>', x = 'viewBox="0 0 ' + f + " " + f + '"', D = '<svg xmlns="http://www.w3.org/2000/svg" ' + (l.width ? 'width="' + l.width + '" height="' + l.width + '" ' : "") + x + ' shape-rendering="crispEdges">' + g + h + `</svg>
`;
    return typeof o == "function" && o(null, D), D;
  }, mt;
}
var _i;
function is() {
  if (_i) return fe;
  _i = 1;
  const e = Lr(), t = Xr(), i = es(), r = ts();
  function s(a, n, o, l, d) {
    const p = [].slice.call(arguments, 1), f = p.length, g = typeof p[f - 1] == "function";
    if (!g && !e())
      throw new Error("Callback required as last argument");
    if (g) {
      if (f < 2)
        throw new Error("Too few arguments provided");
      f === 2 ? (d = o, o = n, n = l = void 0) : f === 3 && (n.getContext && typeof d > "u" ? (d = l, l = void 0) : (d = l, l = o, o = n, n = void 0));
    } else {
      if (f < 1)
        throw new Error("Too few arguments provided");
      return f === 1 ? (o = n, n = l = void 0) : f === 2 && !n.getContext && (l = o, o = n, n = void 0), new Promise(function(h, x) {
        try {
          const c = t.create(o, l);
          h(a(c, n, l));
        } catch (c) {
          x(c);
        }
      });
    }
    try {
      const h = t.create(o, l);
      d(null, a(h, n, l));
    } catch (h) {
      d(h);
    }
  }
  return fe.create = t.create, fe.toCanvas = s.bind(null, i.render), fe.toDataURL = s.bind(null, i.renderToDataURL), fe.toString = s.bind(null, function(a, n, o) {
    return r.render(a, o);
  }), fe;
}
var rs = is();
const ss = /* @__PURE__ */ Dr(rs);
function as(e) {
  const t = String(e || "");
  if (!t) return "";
  const r = ss.create(t, { errorCorrectionLevel: "M" }).modules, s = r.size, a = 2, n = s + a * 2, o = [];
  for (let l = 0; l < s; l += 1)
    for (let d = 0; d < s; d += 1)
      r.get(d, l) && o.push(`M${d + a},${l + a}h1v1h-1z`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="QR Code"><rect width="${n}" height="${n}" fill="#ffffff"/><path d="${o.join("")}" fill="#080a0e"/></svg>`;
}
var ns = Object.defineProperty, os = Object.getOwnPropertyDescriptor, Y = (e, t, i, r) => {
  for (var s = r > 1 ? void 0 : r ? os(t, i) : t, a = e.length - 1, n; a >= 0; a--)
    (n = e[a]) && (s = (r ? n(t, i, s) : n(s)) || s);
  return r && s && ns(t, i, s), s;
};
let Q = class extends G {
  constructor() {
    super(...arguments), this.lang = "de", this.haOrigin = "", this.pwaContext = null, this.initialTab = "session", this._tab = "session", this._copied = !1, this._fullscreenQr = !1, this._showInstallHelp = !1;
  }
  connectedCallback() {
    super.connectedCallback(), this._tab = this.initialTab;
  }
  _emitConfig(e) {
    this.dispatchEvent(
      new CustomEvent("guest-config-change", { detail: e, bubbles: !0, composed: !0 })
    );
  }
  _emitClose() {
    this.dispatchEvent(new CustomEvent("close", { bubbles: !0, composed: !0 }));
  }
  _onCopyLink(e) {
    navigator.clipboard?.writeText(e).then(() => {
      this._copied = !0, window.setTimeout(() => {
        this._copied = !1;
      }, 2e3);
    });
  }
  _onRotateToken() {
    const e = q(this.lang).guestHost;
    window.confirm(e.rotateConfirm) && this.dispatchEvent(new CustomEvent("guest-rotate-token", { bubbles: !0, composed: !0 }));
  }
  _onInboxAction(e, t, i) {
    this.dispatchEvent(
      new CustomEvent("guest-inbox-action", {
        detail: { inbox_id: e, decision: t, action: i },
        bubbles: !0,
        composed: !0
      })
    );
  }
  _renderSessionTab(e, t, i) {
    const r = q(this.lang).guestHost, s = this.guest;
    return u`
      <div class="master-row">
        <div>
          <div style="font-weight:800;font-size:14px;">${r.masterLabel}</div>
          ${s.expires_at ? u`<div class="hint">${r.expiresAt(s.expires_at.replace("T", " ").slice(0, 16) + " UTC")}</div>` : b}
        </div>
        <button
          type="button"
          class="switch-btn ${s.enabled ? "active" : ""}"
          @click=${() => this._emitConfig({ enabled: !s.enabled })}
        >
          ${s.enabled ? `● ${r.masterOn}` : r.masterOff}
        </button>
      </div>

      <div class="qr-grid">
        <div class="qr-box">${Wt(i)}</div>
        <div class="qr-info">
          <div class="hint">${r.qrHint}</div>
          <div class="url-box">${e}</div>
          <div class="actions-row">
            <button type="button" class="action-btn primary" @click=${() => this._onCopyLink(e)}>
              ${this._copied ? `✓ ${r.copied}` : `📋 ${r.copyLink}`}
            </button>
            <button type="button" class="action-btn amber" @click=${() => this._fullscreenQr = !0}>
              ⛶ ${r.fullscreenQr}
            </button>
          </div>
          ${t ? u`<div class="hint">
                ${r.localFallbackLabel}
                <a href=${t} target="_blank" rel="noopener" style="color:var(--dj-deck-a);word-break:break-all;">
                  ${t}
                </a>
              </div>` : b}
        </div>
      </div>

      <div class="field-row">
        <div class="field">
          <label for="guest-party-name">${r.partyNameLabel}</label>
          <input
            id="guest-party-name"
            type="text"
            maxlength="60"
            .value=${s.party_name}
            @change=${(a) => this._emitConfig({ party_name: a.target.value })}
          />
        </div>
        <div class="field">
          <label for="guest-expire">${r.autoExpireLabel}</label>
          <select
            id="guest-expire"
            .value=${String(s.auto_expire_hours)}
            @change=${(a) => this._emitConfig({
      auto_expire_hours: Number(a.target.value)
    })}
          >
            <option value="0">${r.expireOff}</option>
            ${[4, 8, 12, 24].map(
      (a) => u`<option value=${String(a)}>${r.expireHours(a)}</option>`
    )}
          </select>
        </div>
      </div>

      <div class="field">
        <label for="guest-public-ha">${r.publicHaUrlLabel}</label>
        <input
          id="guest-public-ha"
          type="url"
          placeholder=${r.publicHaUrlPlaceholder}
          .value=${s.public_ha_url || ""}
          @change=${(a) => this._emitConfig({ public_ha_url: a.target.value })}
        />
        <span class="hint">${r.publicHaUrlHint}</span>
      </div>

      <div class="actions-row">
        <button type="button" class="action-btn danger" @click=${this._onRotateToken}>
          🔄 ${r.rotateToken}
        </button>
      </div>
    `;
  }
  _renderPermissionsTab() {
    const e = q(this.lang).guestHost, t = this.guest, i = [
      { key: "guest_allow_queue_add", title: e.permQueueAdd, desc: e.permQueueAddDesc },
      { key: "guest_require_approval", title: e.permRequireApproval, desc: e.permRequireApprovalDesc },
      { key: "guest_allow_play_next", title: e.permPlayNext, desc: e.permPlayNextDesc },
      { key: "guest_allow_load_deck_b", title: e.permLoadDeckB, desc: e.permLoadDeckBDesc },
      { key: "guest_allow_skip", title: e.permSkip, desc: e.permSkipDesc }
    ];
    return u`
      ${i.map((r) => {
      const s = !!t.permissions[r.key];
      return u`
          <div class="perm-item">
            <div>
              <div class="perm-title">${r.title}</div>
              <div class="perm-desc">${r.desc}</div>
            </div>
            <button
              type="button"
              class="switch-btn ${s ? "active" : ""}"
              @click=${() => this._emitConfig({ [r.key]: !s })}
            >
              ${s ? e.masterOn : e.masterOff}
            </button>
          </div>
        `;
    })}

      <div class="field-row">
        <div class="field">
          <label for="cd-req">${e.cooldownReqLabel} (${e.secondsSuffix})</label>
          <input
            id="cd-req"
            type="number"
            min="0"
            max="3600"
            .value=${String(t.cooldowns.request_cooldown_seconds)}
            @change=${(r) => this._emitConfig({
      cooldowns: { request_cooldown_seconds: Number(r.target.value) }
    })}
          />
        </div>
        <div class="field">
          <label for="cd-min">${e.cooldownSkipMinLabel} (${e.secondsSuffix})</label>
          <input
            id="cd-min"
            type="number"
            min="0"
            max="600"
            .value=${String(t.cooldowns.skip_track_min_elapsed_seconds)}
            @change=${(r) => this._emitConfig({
      cooldowns: {
        skip_track_min_elapsed_seconds: Number(r.target.value)
      }
    })}
          />
        </div>
        <div class="field">
          <label for="cd-glob">${e.cooldownSkipGlobalLabel} (${e.secondsSuffix})</label>
          <input
            id="cd-glob"
            type="number"
            min="0"
            max="3600"
            .value=${String(t.cooldowns.skip_global_cooldown_seconds)}
            @change=${(r) => this._emitConfig({
      cooldowns: {
        skip_global_cooldown_seconds: Number(r.target.value)
      }
    })}
          />
        </div>
        <div class="field">
          <label for="cd-guest">${e.cooldownSkipGuestLabel} (${e.secondsSuffix})</label>
          <input
            id="cd-guest"
            type="number"
            min="0"
            max="7200"
            .value=${String(t.cooldowns.skip_guest_cooldown_seconds)}
            @change=${(r) => this._emitConfig({
      cooldowns: {
        skip_guest_cooldown_seconds: Number(r.target.value)
      }
    })}
          />
        </div>
      </div>
    `;
  }
  _renderInboxTab() {
    const e = q(this.lang).guestHost, t = this.guest.inbox ?? [];
    return t.length === 0 ? u`<div class="empty-hint">${e.inboxEmpty}</div>` : u`
      ${t.map(
      (i) => u`
          <div class="inbox-item">
            <div class="inbox-top">
              <div class="inbox-meta">
                <div class="inbox-title">${i.title}</div>
                <div class="inbox-artist">${i.artist} · ${i.requested_action}</div>
              </div>
            </div>
            <div class="actions-row">
              <button
                type="button"
                class="action-btn green"
                @click=${() => this._onInboxAction(i.inbox_id, "approve", "add")}
              >
                ${e.inboxApproveAdd}
              </button>
              <button
                type="button"
                class="action-btn primary"
                @click=${() => this._onInboxAction(i.inbox_id, "approve", "play_next")}
              >
                ${e.inboxApproveNext}
              </button>
              <button
                type="button"
                class="action-btn amber"
                @click=${() => this._onInboxAction(i.inbox_id, "approve", "load_deck_b")}
              >
                ${e.inboxApproveDeckB}
              </button>
              <button
                type="button"
                class="action-btn danger"
                @click=${() => this._onInboxAction(i.inbox_id, "reject")}
              >
                ${e.inboxReject}
              </button>
            </div>
          </div>
        `
    )}
    `;
  }
  async _onPwaInstallClick() {
    this.pwaContext?.canPromptInstall && this.pwaContext.promptInstall ? await this.pwaContext.promptInstall() || (this._showInstallHelp = !0) : this._showInstallHelp = !0;
  }
  _renderPwaTab() {
    const e = q(this.lang).guestHost, t = this.guest.resolved_public_ha_url || this.guest.public_ha_url || this.haOrigin, i = wr(t), r = this.haOrigin ? `${this.haOrigin.replace(/\/+$/, "")}/ma-dj-app/` : "/ma-dj-app/", s = this.pwaContext;
    if (s) {
      const a = this._showInstallHelp || s.isIos && !s.canPromptInstall;
      return u`
        <div class="pwa-card">
          <h3>✓ ${e.pwaConnectedTitle}</h3>
          ${s.haBaseUrl ? u`<div class="url-box">${s.haBaseUrl}</div>` : b}
          ${s.isStandalone ? u`<div class="hint" style="color:var(--dj-green);font-weight:700;">
                ✓ ${e.pwaRunningStandalone}
              </div>` : u`
                <div class="hint" style="font-size:13px;">${e.pwaInstallCardDesc}</div>
                <div class="actions-row">
                  <button
                    type="button"
                    class="action-btn green"
                    data-pwa-install
                    @click=${() => void this._onPwaInstallClick()}
                  >
                    ⬇️ ${e.pwaInstallBtn}
                  </button>
                </div>
                ${a ? u`<div class="hint">
                      ${s.isIos ? e.pwaIosHint : e.pwaBrowserInstallHint}
                    </div>` : b}
              `}
          <div class="actions-row">
            ${s.mode === "same_origin" ? u`
                  <a class="action-btn primary" href=${i} target="_blank" rel="noopener">
                    🚀 ${e.pwaOpenHosted}
                  </a>
                ` : b}
            ${s.logoutOAuth ? u`
                  <button
                    type="button"
                    class="action-btn danger"
                    @click=${() => void s.logoutOAuth?.()}
                  >
                    ${e.pwaLogout}
                  </button>
                ` : b}
          </div>
        </div>
      `;
    }
    return u`
      <div class="pwa-card">
        <h3>${e.pwaTitle}</h3>
        <div class="hint" style="font-size:13px;">${e.pwaDesc}</div>
        <div class="actions-row">
          <a class="action-btn primary" href=${i} target="_blank" rel="noopener">
            🚀 ${e.pwaOpenHosted}
          </a>
        </div>
        <div class="hint">
          <a href=${r} target="_blank" rel="noopener" style="color:var(--dj-deck-a);">
            ${e.pwaLocalLink}
          </a>
        </div>
      </div>
    `;
  }
  render() {
    const e = q(this.lang).guestHost, t = this.guest, i = t.resolved_public_ha_url || t.public_ha_url || "", r = _r(t.party_token, i), s = this.haOrigin ? vr(t.party_token, this.haOrigin) : "", a = as(r), n = t.inbox?.length ?? 0;
    return this._fullscreenQr ? u`
        <div class="fullscreen-qr" role="dialog" aria-modal="true">
          <h2>${t.party_name}</h2>
          <div class="fullscreen-qr-box">${Wt(a)}</div>
          <div class="url-box">${r}</div>
          <button
            type="button"
            class="action-btn primary"
            @click=${() => this._fullscreenQr = !1}
          >
            ${e.exitFullscreen}
          </button>
        </div>
      ` : u`
      <div
        class="modal-card"
        role="dialog"
        aria-modal="true"
        @click=${(o) => o.stopPropagation()}
      >
        <header class="modal-head">
          <div class="modal-title-wrap">
            <h2 class="modal-title">📱 ${e.modalTitle}</h2>
            <span class="pill ${t.enabled ? "active-green" : ""}">
              ${t.enabled ? e.statusActive(t.active_guest_count) : e.statusOff}
            </span>
          </div>
          <button
            type="button"
            class="close-btn"
            aria-label=${e.close}
            @click=${this._emitClose}
          >
            ✕
          </button>
        </header>

        <div class="tabs-bar">
          <button
            class="tab-btn ${this._tab === "session" ? "active" : ""}"
            @click=${() => this._tab = "session"}
          >
            ${e.tabSession}
          </button>
          <button
            class="tab-btn ${this._tab === "permissions" ? "active" : ""}"
            @click=${() => this._tab = "permissions"}
          >
            ${e.tabPermissions}
          </button>
          <button
            class="tab-btn ${this._tab === "inbox" ? "active" : ""}"
            @click=${() => this._tab = "inbox"}
          >
            ${e.tabInbox}
            ${n > 0 ? u`<span class="inbox-badge">${n}</span>` : b}
          </button>
          <button
            class="tab-btn ${this._tab === "pwa" ? "active" : ""}"
            @click=${() => this._tab = "pwa"}
          >
            ${e.tabPwa}
          </button>
        </div>

        <div class="modal-body">
          ${this._tab === "session" ? this._renderSessionTab(r, s, a) : this._tab === "permissions" ? this._renderPermissionsTab() : this._tab === "inbox" ? this._renderInboxTab() : this._renderPwaTab()}
        </div>
      </div>
    `;
  }
};
Q.styles = [
  ve,
  me`
      :host {
        position: fixed;
        inset: 0;
        z-index: 900;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        background: rgba(4, 6, 10, 0.78);
        backdrop-filter: blur(6px);
        min-height: 0;
      }

      .modal-card {
        width: 100%;
        max-width: 680px;
        max-height: 90dvh;
        display: flex;
        flex-direction: column;
        background: var(--dj-surface);
        border: 1px solid var(--dj-border-strong);
        border-top: 3px solid var(--dj-deck-a);
        border-radius: 14px;
        overflow: hidden;
        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.7);
      }

      .modal-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 14px 16px;
        background: var(--dj-surface-elevated);
        border-bottom: 1px solid var(--dj-border);
      }

      .modal-title-wrap {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
      }

      .modal-title {
        font-size: 16px;
        font-weight: 800;
        margin: 0;
      }

      .close-btn {
        width: 34px;
        height: 34px;
        border-radius: 8px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface);
        font-size: 16px;
        cursor: pointer;
      }

      .tabs-bar {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        padding: 8px 12px 0;
        border-bottom: 1px solid var(--dj-border);
        background: var(--dj-surface-elevated);
      }

      .tab-btn {
        padding: 8px 12px;
        border: none;
        border-bottom: 2px solid transparent;
        background: transparent;
        color: var(--dj-text-muted);
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }

      .tab-btn.active {
        color: var(--dj-deck-a);
        border-bottom-color: var(--dj-deck-a);
      }

      .inbox-badge {
        background: var(--dj-deck-b);
        color: #111;
        font-family: var(--dj-mono);
        font-size: 10px;
        font-weight: 900;
        padding: 1px 6px;
        border-radius: 999px;
      }

      .modal-body {
        padding: 16px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }

      .master-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 12px 14px;
        border-radius: 10px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface-elevated);
      }

      .switch-btn {
        padding: 9px 16px;
        border-radius: 8px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface);
        font-family: var(--dj-mono);
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
      }

      .switch-btn.active {
        border-color: var(--dj-green);
        background: var(--dj-green-dim);
        color: var(--dj-green);
      }

      .qr-grid {
        display: grid;
        grid-template-columns: 200px minmax(0, 1fr);
        gap: 16px;
        align-items: start;
      }

      @media (max-width: 600px) {
        .qr-grid {
          grid-template-columns: minmax(0, 1fr);
          justify-items: center;
        }
      }

      .qr-box {
        width: 200px;
        height: 200px;
        background: #fff;
        padding: 10px;
        border-radius: 12px;
        border: 2px solid var(--dj-deck-a);
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .qr-box svg {
        width: 100%;
        height: 100%;
        display: block;
      }

      .qr-info {
        display: flex;
        flex-direction: column;
        gap: 10px;
        width: 100%;
        min-width: 0;
      }

      .url-box {
        font-family: var(--dj-mono);
        font-size: 11px;
        background: #0c1018;
        border: 1px solid var(--dj-border);
        border-radius: 8px;
        padding: 8px 10px;
        word-break: break-all;
        color: var(--dj-deck-a);
      }

      .actions-row {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }

      .action-btn {
        padding: 8px 12px;
        border-radius: 8px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface-elevated);
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        text-decoration: none;
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }

      .action-btn.primary {
        border-color: var(--dj-deck-a);
        background: var(--dj-deck-a-dim);
        color: var(--dj-deck-a);
      }

      .action-btn.amber {
        border-color: var(--dj-deck-b);
        background: var(--dj-deck-b-dim);
        color: var(--dj-deck-b);
      }

      .action-btn.danger {
        border-color: rgba(255, 59, 48, 0.6);
        background: var(--dj-red-dim);
        color: #ff9c97;
      }

      .action-btn.green {
        border-color: var(--dj-green);
        background: var(--dj-green-dim);
        color: var(--dj-green);
      }

      .field-row {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }

      @media (max-width: 560px) {
        .field-row {
          grid-template-columns: minmax(0, 1fr);
        }
      }

      .field {
        display: flex;
        flex-direction: column;
        gap: 5px;
      }

      .field label {
        font-size: 11px;
        font-weight: 700;
        color: var(--dj-text-muted);
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }

      .field input,
      .field select {
        background: var(--dj-surface-elevated);
        border: 1px solid var(--dj-border-strong);
        border-radius: 8px;
        padding: 8px 10px;
        font-size: 13px;
        outline: none;
      }

      .hint {
        font-size: 11px;
        color: var(--dj-text-muted);
        line-height: 1.4;
      }

      .perm-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 10px 12px;
        border-radius: 9px;
        border: 1px solid var(--dj-border);
        background: var(--dj-surface-elevated);
      }

      .perm-title {
        font-size: 13px;
        font-weight: 700;
      }

      .perm-desc {
        font-size: 11px;
        color: var(--dj-text-muted);
        margin-top: 2px;
      }

      .inbox-item {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 10px 12px;
        border-radius: 9px;
        border: 1px solid var(--dj-border);
        background: var(--dj-surface-elevated);
      }

      .inbox-top {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
      }

      .inbox-meta {
        flex: 1;
        min-width: 0;
      }

      .inbox-title {
        font-size: 13px;
        font-weight: 700;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .inbox-artist {
        font-size: 11px;
        color: var(--dj-text-muted);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .empty-hint {
        padding: 24px 12px;
        text-align: center;
        font-size: 13px;
        color: var(--dj-text-muted);
      }

      .pwa-card {
        display: flex;
        flex-direction: column;
        gap: 12px;
        padding: 16px;
        border-radius: 10px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface-elevated);
      }

      .pwa-card h3 {
        margin: 0;
        font-size: 15px;
        color: var(--dj-deck-a);
      }

      .fullscreen-qr {
        position: fixed;
        inset: 0;
        z-index: 1000;
        background: #080a0e;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 20px;
        padding: 24px;
      }

      .fullscreen-qr-box {
        width: min(82vw, 72vh, 520px);
        height: min(82vw, 72vh, 520px);
        background: #fff;
        padding: 20px;
        border-radius: 20px;
        border: 4px solid var(--dj-deck-a);
      }

      .fullscreen-qr-box svg {
        width: 100%;
        height: 100%;
        display: block;
      }

      .fullscreen-qr h2 {
        margin: 0;
        font-size: clamp(22px, 4vw, 34px);
        text-align: center;
      }
    `
];
Y([
  v({ type: String })
], Q.prototype, "lang", 2);
Y([
  v({ type: Object })
], Q.prototype, "guest", 2);
Y([
  v({ type: String })
], Q.prototype, "haOrigin", 2);
Y([
  v({ type: Object })
], Q.prototype, "pwaContext", 2);
Y([
  v({ type: String })
], Q.prototype, "initialTab", 2);
Y([
  m()
], Q.prototype, "_tab", 2);
Y([
  m()
], Q.prototype, "_copied", 2);
Y([
  m()
], Q.prototype, "_fullscreenQr", 2);
Y([
  m()
], Q.prototype, "_showInstallHelp", 2);
Q = Y([
  _e("ma-dj-guest-modal")
], Q);
var ls = Object.defineProperty, ds = Object.getOwnPropertyDescriptor, F = (e, t, i, r) => {
  for (var s = r > 1 ? void 0 : r ? ds(t, i) : t, a = e.length - 1, n; a >= 0; a--)
    (n = e[a]) && (s = (r ? n(t, i, s) : n(s)) || s);
  return r && s && ls(t, i, s), s;
};
const vi = {
  dj_mode_enabled: !1,
  flow_master_limiter: !1,
  crossfade_on_skip: !1,
  crossfade_duration: 8,
  dj_transition_preset: "standard",
  dj_adaptive_transitions: !1,
  dj_bpm_sync: !1,
  dj_intro_skip_mode: "off",
  dj_intro_skip_max_seconds: 20,
  dj_outro_trim_mode: "off",
  dj_live_transitions: !1
}, Se = 3600, wi = 12e4;
let R = class extends G {
  constructor() {
    super(...arguments), this.narrow = !1, this._state = null, this._guestModalOpen = !1, this._guestModalTab = "session", this._guestDeckBToast = null, this._wsError = null, this._nowMs = Date.now(), this._manualDeckBId = null, this._cuePosition = null, this._signedImages = {}, this._previewSignedUrl = null, this._previewSignedExpiresAt = 0, this._previewForUri = null, this._previewWindowStart = 0, this._previewRequestToken = 0, this._waveform = null, this._waveformForUri = null, this._searchResults = [], this._playlists = [], this._browseFolders = [], this._browseBreadcrumbs = [], this._radioGenres = [], this._musicGenres = [], this._radioProviderId = null, this._loadingSearch = !1, this._busyQueueAction = !1, this._queueFeedback = null, this._activeTransition = null, this._transitionPending = !1, this._transitionAcceptedLock = !1, this._transitionFeedback = null, this._mixerTransitionVisible = !0, this._unsubState = null, this._transitionObserver = null, this._observedTransitionEl = null, this._tickInterval = null, this._acceptLockTimer = null, this._feedbackTimer = null, this._subscribing = !1, this._signingImages = /* @__PURE__ */ new Set(), this._previewSignSeq = 0, this._activeDeckBItemId = null, this._seenGuestDeckBNoticeId = null, this._guestToastTimer = null, this._queueFeedbackTimer = null, this._lastWakeRefreshMs = 0, this._savedSearchResults = null, this._onWakeResume = () => {
      if (!document.hidden) {
        if (this.hass?.connection && !this._unsubState && !this._subscribing)
          this._ensureSubscribed();
        else if (this._unsubState && this.hass?.callWS) {
          const e = Date.now();
          e - this._lastWakeRefreshMs >= 5e3 && (this._lastWakeRefreshMs = e, this.hass.callWS({ type: "ma_dj/refresh_players" }).catch(() => {
          }));
        }
      }
    };
  }
  get _lang() {
    const e = typeof navigator < "u" ? navigator.language : void 0;
    return ur(this.hass?.language ?? this.hass?.locale?.language, e);
  }
  connectedCallback() {
    super.connectedCallback(), this._tickInterval = window.setInterval(() => {
      const e = Date.now();
      if (this._nowMs = e, this._activeTransition) {
        const t = this._state?.active_transition ? 45e3 : 2500;
        e > this._activeTransition.startedAtMs + this._activeTransition.durationSec * 1e3 + t && (this._activeTransition = null);
      }
    }, 250), window.addEventListener("online", this._onWakeResume), document.addEventListener("visibilitychange", this._onWakeResume), this._ensureSubscribed();
  }
  disconnectedCallback() {
    window.removeEventListener("online", this._onWakeResume), document.removeEventListener("visibilitychange", this._onWakeResume), this._tickInterval !== null && (window.clearInterval(this._tickInterval), this._tickInterval = null), this._acceptLockTimer !== null && (window.clearTimeout(this._acceptLockTimer), this._acceptLockTimer = null), this._feedbackTimer !== null && (window.clearTimeout(this._feedbackTimer), this._feedbackTimer = null), this._guestToastTimer !== null && (window.clearTimeout(this._guestToastTimer), this._guestToastTimer = null), this._queueFeedbackTimer !== null && (window.clearTimeout(this._queueFeedbackTimer), this._queueFeedbackTimer = null), this._transitionObserver && (this._transitionObserver.disconnect(), this._transitionObserver = null, this._observedTransitionEl = null), this._unsubState && (this._unsubState(), this._unsubState = null), super.disconnectedCallback();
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
  _showQueueFeedback(e, t = 4500) {
    this._queueFeedbackTimer !== null && (window.clearTimeout(this._queueFeedbackTimer), this._queueFeedbackTimer = null), this._queueFeedback = e, this._queueFeedbackTimer = window.setTimeout(() => {
      this._queueFeedback = null, this._queueFeedbackTimer = null;
    }, t);
  }
  _attachTransitionObserver() {
    if (typeof IntersectionObserver > "u") return;
    const e = this._mixerCenter?.getTransitionButtonElement() ?? null;
    !e || e === this._observedTransitionEl || (this._transitionObserver && this._transitionObserver.disconnect(), this._transitionObserver = new IntersectionObserver(
      (t) => {
        const i = t[t.length - 1];
        i && (this._mixerTransitionVisible = i.isIntersecting);
      },
      { threshold: 0.05 }
    ), this._transitionObserver.observe(e), this._observedTransitionEl = e);
  }
  _scrollToMixer() {
    this._mixerCenter?.scrollIntoView?.({ behavior: "smooth", block: "center" });
  }
  updated(e) {
    if (this._attachTransitionObserver(), this._playerSelect && this._state) {
      const t = this._state.selected_queue_id ?? "";
      this._playerSelect.value !== t && (this._playerSelect.value = t);
    }
    if (e.has("hass") && this.hass && !this._unsubState && !this._subscribing && this._ensureSubscribed(), e.has("_state") && this._state) {
      this._signVisibleImages();
      const t = ke(this._state, this._manualDeckBId);
      t && t.uri !== this._waveformForUri && (this._waveformForUri = t.uri, this._waveform = null, !t.is_live && t.is_seekable && this._fetchWaveform(t)), t && t.uri !== this._previewForUri && (this._previewSignedUrl = null, this._previewSignedExpiresAt = 0, this._previewWindowStart = 0, this._previewForUri = t.uri, t.can_preview !== !1 && this._presignPreviewForTrack(t, 0, Te));
    }
  }
  async _ensureSubscribed() {
    if (!(!this.hass?.connection || this._subscribing || this._unsubState)) {
      this._subscribing = !0, this._wsError = null;
      try {
        this._unsubState = await this.hass.connection.subscribeMessage(
          (e) => {
            this._state = e, this._wsError = null;
            const t = e.active_transition;
            if (t && t.target_item_id) {
              const n = typeof t.elapsed == "number" && Number.isFinite(t.elapsed) ? Date.now() - Math.round(Math.max(0, t.elapsed) * 1e3) : Math.round(t.started_at * 1e3), o = this._activeTransition?.targetQueueItemId === t.target_item_id ? this._activeTransition.startedAtMs : n;
              this._activeTransition = {
                targetQueueItemId: t.target_item_id,
                targetTitle: t.target_title || "",
                startedAtMs: o,
                durationSec: t.duration,
                isLiveTarget: !!t.is_live_target
              };
            } else "active_transition" in e && e.active_transition === null && (this._activeTransition = null);
            const i = this._manualDeckBId, r = e.selected_deck_b_id ?? null;
            r !== i && (this._manualDeckBId = r, this._cuePosition = null), this._manualDeckBId && e.deck_a?.queue_item_id === this._manualDeckBId && (this._manualDeckBId = null, this._cuePosition = null);
            const s = e.guest?.guest_deck_b_notice;
            s && s.id && s.id !== this._seenGuestDeckBNoticeId && (this._seenGuestDeckBNoticeId = s.id, s.queue_item_id && !e.guest?.deck_b_locked && (this._manualDeckBId = s.queue_item_id, this._cuePosition = null), this._guestDeckBToast = q(this._lang).guestHost.guestLoadedDeckBToast(
              s.title || "Track"
            ), this._guestToastTimer !== null && window.clearTimeout(this._guestToastTimer), this._guestToastTimer = window.setTimeout(() => {
              this._guestDeckBToast = null, this._guestToastTimer = null;
            }, 6e3));
            const a = ke(e, this._manualDeckBId)?.queue_item_id ?? null;
            a !== this._activeDeckBItemId && (this._activeDeckBItemId = a, this._cuePosition = null);
          },
          { type: "ma_dj/subscribe_state" }
        );
      } catch (e) {
        this._wsError = q(this._lang).errors.wsFailed(String(e));
      } finally {
        this._subscribing = !1;
      }
    }
  }
  _prefixProxyUrl(e) {
    return e.startsWith("/api/ma_dj/") && this.pwaContext?.mode === "hosted" && this.pwaContext.haBaseUrl ? `${this.pwaContext.haBaseUrl.replace(/\/+$/, "")}${e}` : e;
  }
  async _signPath(e, t = Se) {
    if (!e.startsWith("/api/ma_dj/")) return e;
    if (z(e)) return this._prefixProxyUrl(e);
    if (!this.hass?.callWS) return null;
    try {
      const i = await this.hass.callWS({
        type: "auth/sign_path",
        path: e,
        expires: t
      });
      if (i && z(i.path))
        return this._prefixProxyUrl(i.path);
    } catch {
    }
    return null;
  }
  _resolveSafeImageUrl(e) {
    if (!e) return null;
    if (z(e)) return this._prefixProxyUrl(e);
    const t = this._signedImages[e];
    return t && Date.now() < t.expiresAt && z(t.url) ? this._prefixProxyUrl(t.url) : null;
  }
  _signVisibleImages() {
    const e = /* @__PURE__ */ new Set();
    this._state?.deck_a?.image_url && e.add(this._state.deck_a.image_url);
    const t = ke(this._state, this._manualDeckBId);
    t?.image_url && e.add(t.image_url);
    for (const r of this._state?.queue_items ?? [])
      r.image_url && e.add(r.image_url);
    for (const r of this._searchResults)
      r.image_url && e.add(r.image_url);
    for (const r of this._browseFolders)
      r.image_url && e.add(r.image_url);
    const i = Date.now();
    for (const r of e) {
      if (!r.startsWith("/api/ma_dj/") || z(r) || this._signingImages.has(r))
        continue;
      const s = this._signedImages[r];
      s && i < s.expiresAt - wi || (this._signingImages.add(r), this._signPath(r, Se).then((a) => {
        a && (this._signedImages = {
          ...this._signedImages,
          [r]: {
            url: a,
            expiresAt: Date.now() + Se * 1e3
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
  async _presignPreviewForTrack(e, t = 0, i = Te) {
    if (!e.uri || !this.hass?.callWS || e.can_preview === !1) return;
    const r = !!(e.is_live || e.media_type === "radio"), s = r ? 0 : Math.max(0, Math.floor(t)), a = r ? 600 : Math.max(5, Math.min(45, Math.round(i)));
    this._previewSignSeq += 1;
    const n = this._previewSignSeq, o = {
      uri: e.uri,
      start: s,
      duration: a
    };
    r && (o.live = 1), e.provider && (o.provider = e.provider), e.item_id && (o.item_id = e.item_id);
    const l = `/api/ma_dj/preview?b64=${yr(JSON.stringify(o))}`, d = await this._signPath(l, Se);
    if (!(n !== this._previewSignSeq || this._previewForUri !== e.uri)) {
      if (!d) {
        this._previewSignedUrl = null, this._previewSignedExpiresAt = 0;
        return;
      }
      this._previewSignedUrl = d, this._previewWindowStart = s, this._previewSignedExpiresAt = Date.now() + Se * 1e3 - wi, this._previewRequestToken += 1;
    }
  }
  async _onRequestPreview(e) {
    const t = e.detail, i = "track" in t, r = i ? t.track : t, s = i ? t.start : 0, a = i ? t.duration ?? Te : Te;
    this._previewForUri = r.uri, await this._presignPreviewForTrack(r, s, a), this._previewSignedUrl || (this._wsError = q(this._lang).errors.previewSignFailed);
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
        this._wsError = q(this._lang).errors.seekFailed(String(i));
      }
  }
  async _onConfigChange(e) {
    if (this.hass?.callWS)
      try {
        await this.hass.callWS({ type: "ma_dj/set_config", values: e });
      } catch (t) {
        this._wsError = q(this._lang).errors.configSaveFailed(String(t));
      }
  }
  async _onSelectPlayer(e) {
    const t = e.target.value;
    !t || !this.hass?.callWS || (this._manualDeckBId = null, this._activeDeckBItemId = null, this._cuePosition = null, this._activeTransition = null, this._clearTransitionFeedback(), this._deckCue?.stopPreview(), await this.hass.callWS({ type: "ma_dj/select_player", queue_id: t }));
  }
  async _onEnableQueueCrossfade() {
    const e = this._state?.selected_queue_id;
    if (!(!e || !this.hass?.callWS))
      try {
        await this.hass.callWS({ type: "ma_dj/set_crossfade", queue_id: e, enabled: !0 });
      } catch (t) {
        this._wsError = q(this._lang).errors.enableCrossfadeFailed(String(t));
      }
  }
  async _onTriggerTransition() {
    const e = this._state?.selected_queue_id, t = this._state?.deck_a ?? null, i = ke(this._state, this._manualDeckBId);
    if (!e || !t || !i || this._transitionPending || this._transitionAcceptedLock || !this.hass?.callWS)
      return;
    this._deckCue?.stopPreview(), this._transitionPending = !0, this._clearTransitionFeedback();
    const r = {
      type: "ma_dj/trigger_transition",
      queue_id: e,
      source_item_id: t.queue_item_id,
      queue_item_id: i.queue_item_id
    };
    this._cuePosition !== null && i.is_seekable && !i.is_live && (r.seek_position = this._cuePosition);
    try {
      const s = await this.hass.callWS(r);
      if (s?.status === "accepted") {
        const a = this._state?.config ?? vi, n = !!i.is_live, o = n || !!t.is_live, l = !a.dj_adaptive_transitions && a.dj_transition_preset === "quick_cut" ? 2 : o ? Math.min(a.crossfade_duration, 6) : a.crossfade_duration;
        this._activeTransition = {
          targetQueueItemId: i.queue_item_id,
          targetTitle: i.title,
          startedAtMs: Date.now(),
          durationSec: l,
          isLiveTarget: n
        }, this._manualDeckBId = null, this._cuePosition = null, this._setAcceptedLock();
      } else s?.status === "hard_cut" ? (this._activeTransition = null, this._manualDeckBId = null, this._cuePosition = null, this._setAcceptedLock(), this._showTransitionFeedback({
        status: "hard_cut",
        kind: "info",
        message: q(this._lang).mixer.hardCutStarted(i.title)
      })) : this._showTransitionFeedback(br(s?.status, this._lang));
    } catch {
      this._showTransitionFeedback({
        status: "error",
        kind: "error",
        message: q(this._lang).errors.transitionCommandFailed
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
  async _onLoadDeckB(e) {
    const t = this._state?.selected_queue_id, i = e.detail.queue_item_id;
    if (this._activeTransition && i !== this._activeTransition.targetQueueItemId && (this._activeTransition = null), this._manualDeckBId = i, this._activeDeckBItemId = i, this._cuePosition = null, this._clearTransitionFeedback(), !t || !this.hass?.callWS) return;
    const r = q(this._lang).queue;
    try {
      await this.hass.callWS({
        type: "ma_dj/queue_action",
        action: "load_deck_b",
        queue_id: t,
        queue_item_id: i
      }), this._showQueueFeedback({
        kind: "ok",
        message: r.loadedDeckBFeedback(e.detail.title)
      });
    } catch (s) {
      this._showQueueFeedback(
        {
          kind: "error",
          message: r.actionFailed(String(s))
        },
        6e3
      );
    }
  }
  async _onQueueStageNext(e) {
    const t = this._state?.selected_queue_id;
    if (!t || !this.hass?.callWS) return;
    const i = q(this._lang).queue;
    try {
      const r = await this.hass.callWS({
        type: "ma_dj/queue_action",
        action: "stage_next",
        queue_id: t,
        queue_item_id: e.detail.queue_item_id
      });
      this._showQueueFeedback({
        kind: "ok",
        message: i.stagedFeedback(e.detail.title, r?.set_position ?? null)
      });
    } catch (r) {
      this._showQueueFeedback(
        {
          kind: "error",
          message: i.actionFailed(String(r))
        },
        6e3
      );
    }
  }
  async _onQueueClearSet() {
    const e = this._state?.selected_queue_id;
    !e || !this.hass?.callWS || await this.hass.callWS({
      type: "ma_dj/queue_action",
      action: "clear_set",
      queue_id: e
    });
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
    !t || !this.hass?.callWS || (this._manualDeckBId === e.detail.queue_item_id && (this._manualDeckBId = null, this._activeDeckBItemId = null, this._cuePosition = null), await this.hass.callWS({
      type: "ma_dj/queue_action",
      action: "remove",
      queue_id: t,
      queue_item_id: e.detail.queue_item_id
    }));
  }
  async _onSearchTracks(e) {
    if (!this.hass?.callWS) return;
    const t = e.detail, i = typeof t == "string" ? t : t.query, r = typeof t == "string" ? ["track", "radio"] : t.mediaTypes, s = typeof t == "string" ? [] : t.providers, a = typeof t == "string" ? null : t.genreId ?? null, n = typeof t == "string" ? null : t.genre ?? null, o = typeof t == "string" ? null : t.yearFrom ?? null, l = typeof t == "string" ? null : t.yearTo ?? null;
    this._browseFolders = [], this._browseBreadcrumbs = [], this._savedSearchResults = null, this._loadingSearch = !0;
    try {
      const d = {
        type: "ma_dj/queue_action",
        action: "search",
        query: i,
        media_types: r,
        limit: 30
      };
      s.length > 0 && (d.providers = s), a !== null && a !== "" && (d.genre_id = a), n && (d.genre = n), o !== null && (d.year_from = o), l !== null && (d.year_to = l);
      const p = await this.hass.callWS(d);
      this._searchResults = p?.tracks ?? [], this._signVisibleImages();
    } finally {
      this._loadingSearch = !1;
    }
  }
  async _onLoadMusicGenres() {
    if (this.hass?.callWS)
      try {
        const e = await this.hass.callWS({
          type: "ma_dj/queue_action",
          action: "music_genres"
        });
        this._musicGenres = e?.genres ?? [];
      } catch {
        this._musicGenres = [];
      }
  }
  async _onLoadLibraryRadios() {
    if (this.hass?.callWS) {
      this._browseFolders = [], this._browseBreadcrumbs = [], this._savedSearchResults = null, this._loadingSearch = !0;
      try {
        const e = await this.hass.callWS({
          type: "ma_dj/queue_action",
          action: "radios",
          limit: 50
        });
        this._searchResults = e?.tracks ?? [], e?.radio_provider_id && (this._radioProviderId = e.radio_provider_id), this._signVisibleImages();
      } finally {
        this._loadingSearch = !1;
      }
    }
  }
  async _onLoadRadioGenres() {
    if (this.hass?.callWS)
      try {
        const e = await this.hass.callWS({
          type: "ma_dj/queue_action",
          action: "radio_genres"
        });
        this._radioGenres = e?.genres ?? [], e?.provider && (this._radioProviderId = e.provider);
      } catch {
        this._radioGenres = [];
      }
  }
  async _onBrowsePath(e) {
    if (!this.hass?.callWS) return;
    const { path: t, label: i, uri: r, isPlayable: s, reset: a } = e.detail;
    this._loadingSearch = !0;
    try {
      const n = await this.hass.callWS({
        type: "ma_dj/queue_action",
        action: "browse",
        path: t,
        limit: 100
      });
      this._browseFolders = n?.folders ?? [], this._searchResults = n?.tracks ?? [];
      const o = {
        label: i,
        path: t,
        uri: r ?? null,
        isPlayable: !!s
      };
      a ? (this._savedSearchResults = null, this._browseBreadcrumbs = [o]) : this._browseBreadcrumbs = [...this._browseBreadcrumbs, o], this._signVisibleImages();
    } finally {
      this._loadingSearch = !1;
    }
  }
  _onBrowseReset() {
    this._browseFolders = [], this._browseBreadcrumbs = [], this._searchResults = [], this._savedSearchResults = null;
  }
  async _onBrowseBack() {
    if (this._browseBreadcrumbs.length <= 1) {
      if (this._savedSearchResults !== null) {
        this._searchResults = this._savedSearchResults, this._savedSearchResults = null, this._browseFolders = [], this._browseBreadcrumbs = [], this._signVisibleImages();
        return;
      }
      this._onBrowseReset();
      return;
    }
    const e = this._browseBreadcrumbs.slice(0, -1), t = e[e.length - 1];
    this._browseBreadcrumbs = e.slice(0, -1), await this._onBrowsePath(
      new CustomEvent("browse-path", {
        detail: {
          path: t.path,
          label: t.label,
          uri: t.uri,
          isPlayable: t.isPlayable,
          reset: !1
        }
      })
    );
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
    if (!this.hass?.callWS) return;
    const t = e.detail;
    if (!t.item_id || !t.provider) return;
    const i = "name" in t ? t.name : t.title, r = !("name" in t);
    this._loadingSearch = !0;
    try {
      const s = await this.hass.callWS({
        type: "ma_dj/queue_action",
        action: "playlist_tracks",
        item_id: t.item_id,
        provider: t.provider
      });
      this._browseFolders = [];
      const a = {
        label: i,
        path: t.uri,
        uri: t.uri,
        isPlayable: !0
      };
      r && this._browseBreadcrumbs.length === 0 && this._searchResults.length > 0 && (this._savedSearchResults = [...this._searchResults]), r ? this._browseBreadcrumbs = [...this._browseBreadcrumbs, a] : this._browseBreadcrumbs = [a], this._searchResults = s?.tracks ?? [], this._signVisibleImages();
    } finally {
      this._loadingSearch = !1;
    }
  }
  async _onSelectAlbum(e) {
    if (!this.hass?.callWS) return;
    const t = e.detail;
    if (!(!t.item_id || !t.provider)) {
      this._loadingSearch = !0;
      try {
        const i = await this.hass.callWS({
          type: "ma_dj/queue_action",
          action: "album_tracks",
          item_id: t.item_id,
          provider: t.provider
        });
        this._browseFolders = [], this._browseBreadcrumbs.length === 0 && this._searchResults.length > 0 && (this._savedSearchResults = [...this._searchResults]), this._browseBreadcrumbs = [
          ...this._browseBreadcrumbs,
          { label: t.title, path: t.uri, uri: t.uri, isPlayable: !0 }
        ], this._searchResults = i?.tracks ?? [], this._signVisibleImages();
      } finally {
        this._loadingSearch = !1;
      }
    }
  }
  async _onQueueClear() {
    const e = this._state?.selected_queue_id;
    if (!(!e || !this.hass?.callWS)) {
      this._deckCue?.stopPreview(), this._manualDeckBId = null, this._activeDeckBItemId = null, this._cuePosition = null, this._activeTransition = null, this._clearTransitionFeedback(), this._busyQueueAction = !0;
      try {
        const t = await this.hass.callWS({
          type: "ma_dj/queue_action",
          action: "clear",
          queue_id: e
        }), i = q(this._lang).queue;
        this._showQueueFeedback({
          kind: "ok",
          message: t?.kept_current ? i.queueClearedKeepingDeckA : i.queueCleared
        });
      } catch (t) {
        this._showQueueFeedback(
          {
            kind: "error",
            message: q(this._lang).queue.actionFailed(String(t))
          },
          6e3
        );
      } finally {
        this._busyQueueAction = !1;
      }
    }
  }
  async _onQueueShuffle(e) {
    const t = this._state?.selected_queue_id;
    if (!(!t || !this.hass?.callWS))
      try {
        await this.hass.callWS({
          type: "ma_dj/queue_action",
          action: "shuffle",
          queue_id: t,
          shuffle_enabled: e.detail.shuffle_enabled
        });
      } catch (i) {
        this._showQueueFeedback(
          {
            kind: "error",
            message: q(this._lang).queue.actionFailed(String(i))
          },
          6e3
        );
      }
  }
  async _onQueueRepeat(e) {
    const t = this._state?.selected_queue_id;
    if (!(!t || !this.hass?.callWS))
      try {
        await this.hass.callWS({
          type: "ma_dj/queue_action",
          action: "repeat",
          queue_id: t,
          repeat_mode: e.detail.repeat_mode
        });
      } catch (i) {
        this._showQueueFeedback(
          {
            kind: "error",
            message: q(this._lang).queue.actionFailed(String(i))
          },
          6e3
        );
      }
  }
  async _onEnqueueContainer(e) {
    const t = this._state?.selected_queue_id;
    if (!t || !this.hass?.callWS) return;
    const { uri: i, uris: r, label: s, option: a } = e.detail;
    if (!i && (!r || r.length === 0)) return;
    this._busyQueueAction = !0;
    const n = q(this._lang).queue;
    try {
      const o = {
        type: "ma_dj/queue_action",
        action: a === "next" ? "play_next" : "add",
        queue_id: t
      };
      i ? o.uri = i : r && r.length > 0 && (o.uris = r), await this.hass.callWS(o), this._showQueueFeedback({
        kind: "ok",
        message: a === "next" ? n.addedNextFeedback(s) : n.addedToQueueFeedback(s)
      });
    } catch (o) {
      this._showQueueFeedback(
        {
          kind: "error",
          message: n.actionFailed(String(o))
        },
        6e3
      );
    } finally {
      this._busyQueueAction = !1;
    }
  }
  async _onSearchLoadDeckB(e) {
    const t = this._state?.selected_queue_id;
    if (!t || !this.hass?.callWS) return;
    const i = q(this._lang).queue;
    this._cuePosition = null, this._clearTransitionFeedback();
    try {
      const r = await this.hass.callWS({
        type: "ma_dj/queue_action",
        action: "load_deck_b",
        queue_id: t,
        uri: e.detail.uri
      });
      r?.queue_item_id && (this._manualDeckBId = r.queue_item_id, this._activeDeckBItemId = r.queue_item_id), this._showQueueFeedback({
        kind: "ok",
        message: i.loadedDeckBFeedback(e.detail.title)
      });
    } catch (r) {
      this._showQueueFeedback(
        {
          kind: "error",
          message: i.actionFailed(String(r))
        },
        6e3
      );
    }
  }
  async _onSearchStageNext(e) {
    const t = this._state?.selected_queue_id;
    if (!t || !this.hass?.callWS) return;
    const i = q(this._lang).queue;
    try {
      const r = await this.hass.callWS({
        type: "ma_dj/queue_action",
        action: "stage_next",
        queue_id: t,
        uri: e.detail.uri
      });
      this._showQueueFeedback({
        kind: "ok",
        message: i.stagedFeedback(e.detail.title, r?.set_position ?? null)
      });
    } catch (r) {
      this._showQueueFeedback(
        {
          kind: "error",
          message: i.actionFailed(String(r))
        },
        6e3
      );
    }
  }
  async _onSearchAddQueue(e) {
    const t = this._state?.selected_queue_id;
    if (!t || !this.hass?.callWS) return;
    const i = q(this._lang).queue;
    try {
      await this.hass.callWS({
        type: "ma_dj/queue_action",
        action: "add",
        queue_id: t,
        uri: e.detail.uri
      }), this._showQueueFeedback({
        kind: "ok",
        message: i.addedToQueueFeedback(e.detail.title)
      });
    } catch (r) {
      this._showQueueFeedback(
        {
          kind: "error",
          message: i.actionFailed(String(r))
        },
        6e3
      );
    }
  }
  _toggleHaMenu() {
    this.dispatchEvent(new CustomEvent("hass-toggle-menu", { bubbles: !0, composed: !0 }));
  }
  _openGuestModal(e = "session") {
    this._guestModalTab = e, this._guestModalOpen = !0;
  }
  async _onGuestConfigChange(e) {
    if (this.hass?.callWS)
      try {
        await this.hass.callWS({ type: "ma_dj/guest_config_set", values: e.detail });
      } catch (t) {
        this._wsError = q(this._lang).errors.configSaveFailed(String(t));
      }
  }
  async _onGuestRotateToken() {
    this.hass?.callWS && await this.hass.callWS({ type: "ma_dj/guest_rotate_token" });
  }
  async _onGuestInboxAction(e) {
    if (!this.hass?.callWS) return;
    const t = {
      type: "ma_dj/guest_inbox_action",
      inbox_id: e.detail.inbox_id,
      decision: e.detail.decision
    };
    e.detail.action && (t.action = e.detail.action), await this.hass.callWS(t);
  }
  async _onToggleDeckBLock() {
    const e = !!this._state?.guest?.deck_b_locked;
    this.hass?.callWS && await this.hass.callWS({
      type: "ma_dj/guest_config_set",
      values: { deck_b_locked: !e }
    });
  }
  async _onQueuePinToggle(e) {
    this.hass?.callWS && await this.hass.callWS({
      type: "ma_dj/queue_pin_item",
      queue_item_id: e.detail.queue_item_id,
      pinned: e.detail.pinned
    });
  }
  render() {
    const e = this._lang, t = q(e), i = this._state, r = i?.config ?? vi, s = i?.players ?? [], a = s.find((w) => w.queue_id === i?.selected_queue_id) ?? null, n = i?.deck_a ?? null, o = ke(i, this._manualDeckBId), l = this._resolveSafeImageUrl(n?.image_url), d = this._resolveSafeImageUrl(o?.image_url), p = this._previewForUri === o?.uri && this._previewSignedUrl && Date.now() < this._previewSignedExpiresAt && z(this._previewSignedUrl) ? this._previewSignedUrl : null, f = {};
    for (const [w, I] of Object.entries(this._signedImages))
      Date.now() < I.expiresAt && z(I.url) && (f[w] = this._prefixProxyUrl(I.url));
    const g = this.pwaContext?.mode === "hosted" && this.pwaContext.haBaseUrl ? this.pwaContext.haBaseUrl.replace(/\/+$/, "") : "", h = i?.guest ?? null, x = h?.inbox?.length ?? 0, c = this.hasAttribute("standalone-pwa"), D = this.pwaContext?.haBaseUrl || (typeof window < "u" ? window.location.origin : ""), _ = i !== null && !i.connected, A = i?.index_in_buffer !== null && i?.index_in_buffer !== void 0 && o?.index !== null && o?.index !== void 0 && o.index <= i.index_in_buffer && o.queue_item_id !== n?.queue_item_id, $ = !!(i?.connected && i?.selected_queue_id && n && o && n.queue_item_id !== o.queue_item_id && (o.can_transition !== !1 || o.can_hard_cut !== !1)), S = Pi(this._activeTransition, this._nowMs), L = this._transitionPending || this._transitionAcceptedLock, y = n && !n.is_live && n.duration && n.duration > 0 ? Math.max(0, n.duration - Tt(n, this._nowMs)) : null, T = y !== null && y <= Ti, C = !!(n?.is_live || o?.is_live), k = !!(n && o && (o.transition_mode === "hard_cut" || !n.flow_active || !r.dj_mode_enabled || !a?.crossfade_enabled || !r.crossfade_on_skip || C && !r.dj_live_transitions)), j = !this._mixerTransitionVisible && !!(n && o && n.queue_item_id !== o.queue_item_id || S.active), P = this._cuePosition !== null && o?.is_seekable && !o?.is_live ? t.mixer.stickyCueBadge(je(this._cuePosition)) : o?.is_live ? "LIVE" : k ? t.mixer.stickyHardCutBadge : t.mixer.stickyAutoBadge, E = S.active ? `${this._activeTransition?.isLiveTarget ? "📡" : "🌊"} ${Math.ceil(S.remainingSec)}s` : this._transitionPending ? "⏳ …" : this._transitionAcceptedLock ? "✓ …" : k ? t.mixer.stickyCutBtn : t.mixer.stickyMixBtn;
    return u`
      <div class="panel-shell">
        ${j ? u`
              <div class="sticky-transition-anchor">
                <div class="sticky-transition-bar ${S.active ? "active-transition" : ""}">
                  <button
                    type="button"
                    class="sticky-info-btn"
                    title=${t.mixer.stickyJumpToMixerTitle}
                    @click=${this._scrollToMixer}
                  >
                    <span class="sticky-deck-a ${n?.is_live ? "live" : T ? "warn" : ""}">
                      ${n?.is_live ? "● LIVE" : Ai(y)}
                    </span>
                    <span class="sticky-deck-b">
                      <span class="sticky-deck-b-title">
                        → ${o?.title ?? this._activeTransition?.targetTitle ?? ""}
                      </span>
                      <span class="sticky-deck-b-sub">${P}</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    class="sticky-mix-btn ${L || S.active ? "buffering" : ""}"
                    data-sticky-transition
                    ?disabled=${!$ || L}
                    @click=${this._onTriggerTransition}
                  >
                    ${E}
                  </button>
                </div>
                ${this._transitionFeedback ? u`
                      <div class="sticky-feedback ${this._transitionFeedback.kind}" role="status">
                        ${this._transitionFeedback.message}
                      </div>
                    ` : b}
              </div>
            ` : b}
        <header class="top-bar">
          <div class="brand-group">
            ${this.narrow && !c ? u`<button class="menu-btn" @click=${this._toggleHaMenu} aria-label=${t.topBar.menuAriaLabel}>☰</button>` : b}
            <span class="brand-title">🎧 DJ Desk</span>
          </div>

          <div class="player-selector">
            <div style="flex:1;min-width:0;">
              <select
                .value=${i?.selected_queue_id ?? ""}
                @change=${this._onSelectPlayer}
                aria-label=${t.topBar.selectPlayerAriaLabel}
              >
                ${s.length === 0 ? u`<option value="">${t.topBar.noPlayers}</option>` : s.map(
      (w) => u`
                        <option value=${w.queue_id} ?selected=${w.queue_id === i?.selected_queue_id}>
                          ${w.display_name}
                        </option>
                      `
    )}
              </select>
            </div>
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

            <button
              class="limiter-btn ${r.dj_live_transitions ? "active" : ""}"
              @click=${() => this._onConfigChange({ dj_live_transitions: !r.dj_live_transitions })}
              title=${t.topBar.liveTransitionsTitle}
            >
              <span class="led-dot"></span>
              ${t.topBar.liveTransitions}
            </button>

            <div class="cf-slider-wrap">
              <span>CF</span>
              <input
                type="range"
                min="3"
                max="15"
                step="1"
                .value=${String(r.crossfade_duration)}
                @change=${(w) => this._onConfigChange({
      crossfade_duration: fr(
        Number(w.target.value)
      )
    })}
                aria-label=${t.topBar.crossfadeAriaLabel}
              />
              <span class="cf-val">${r.crossfade_duration}s</span>
            </div>

            ${h ? u`
                  <button
                    class="limiter-btn ${h.enabled ? "active" : ""}"
                    style=${h.enabled ? "border-color:var(--dj-green);color:var(--dj-green);" : ""}
                    @click=${() => this._openGuestModal("session")}
                  >
                    <span>📱</span>
                    <span>${t.guestHost.topBtnLabel}</span>
                    <span style="font-family:var(--dj-mono);font-size:10px;opacity:0.9;">
                      ${h.enabled ? t.guestHost.statusActive(h.active_guest_count) : t.guestHost.statusOff}
                    </span>
                    ${x > 0 ? u`<span
                          style="background:var(--dj-deck-b);color:#111;border-radius:999px;padding:0 6px;font-size:10px;font-weight:900;"
                        >${x}</span>` : b}
                  </button>
                ` : b}
            <button
              class="limiter-btn"
              style=${this.pwaContext && !this.pwaContext.isStandalone && this.pwaContext.canPromptInstall ? "border-color:var(--dj-green);color:var(--dj-green);" : ""}
              @click=${() => this._openGuestModal("pwa")}
              title=${t.guestHost.pwaTitle}
            >
              <span>⬇️</span>
              <span>${t.guestHost.pwaTopBtn}</span>
            </button>
          </div>
        </header>

        ${this._guestDeckBToast ? u`
              <div
                class="reconnect-banner"
                style="background:var(--dj-deck-b-dim);border-color:var(--dj-deck-b);color:var(--dj-text);"
                role="status"
              >
                <span>🎵 ${this._guestDeckBToast}</span>
                <button
                  type="button"
                  style="background:none;border:none;color:inherit;cursor:pointer;font-weight:800;"
                  @click=${() => {
      this._guestDeckBToast = null, this.hass?.callWS?.({
        type: "ma_dj/guest_config_set",
        values: { dismiss_deck_b_notice: !0 }
      });
    }}
                >
                  ✕
                </button>
              </div>
            ` : b}

        ${_ || this._wsError ? u`
              <div class="reconnect-banner" role="alert">
                <span>
                  <strong>${t.banner.disconnectedTitle}</strong>
                  ${this._wsError ? this._wsError : t.banner.reconnecting(i?.reconnect_attempt ?? 1)}
                  ${i?.last_error ? ` – ${i.last_error}` : ""}
                </span>
              </div>
            ` : b}

        <main class="decks-grid">
          <ma-dj-deck-live
            .lang=${e}
            .deck=${n}
            .imageUrl=${l}
            .crossfadeDuration=${r.crossfade_duration}
            .nowMs=${this._nowMs}
            @transport=${this._onTransport}
            @seek=${this._onSeekDeckA}
          ></ma-dj-deck-live>

          <ma-dj-mixer-center
            .lang=${e}
            .config=${r}
            .player=${a}
            .canTransition=${$}
            .cuePosition=${this._cuePosition}
            .bpmCompat=${Ci(n?.bpm, o?.bpm, e)}
            .activeTransition=${this._activeTransition}
            .nowMs=${this._nowMs}
            .deckA=${n}
            .deckB=${o}
            .deckBAlreadyBuffered=${A}
            .transitionPending=${this._transitionPending}
            .transitionAcceptedLock=${this._transitionAcceptedLock}
            .transitionFeedback=${this._transitionFeedback}
            @config-change=${(w) => this._onConfigChange(w.detail)}
            @trigger-transition=${this._onTriggerTransition}
            @enable-queue-crossfade=${this._onEnableQueueCrossfade}
            @volume-change=${this._onVolumeChange}
          ></ma-dj-mixer-center>

          <ma-dj-deck-cue
            .lang=${e}
            .track=${o}
            .deckABpm=${n?.bpm ?? null}
            .imageUrl=${d}
            .previewUrl=${p}
            .previewWindowStart=${this._previewWindowStart}
            .previewRequestToken=${this._previewRequestToken}
            .waveform=${this._waveformForUri === o?.uri ? this._waveform : null}
            .cuePosition=${this._cuePosition}
            .alreadyBuffered=${A}
            .guestModeEnabled=${!!h?.enabled}
            .deckBLocked=${!!h?.deck_b_locked}
            @toggle-deck-b-lock=${this._onToggleDeckBLock}
            @request-preview=${this._onRequestPreview}
            @cue-change=${(w) => {
      this._cuePosition = w.detail, this._clearTransitionFeedback();
    }}
          ></ma-dj-deck-cue>
        </main>

        <ma-dj-queue-browser
          .lang=${e}
          .queueItems=${i?.queue_items ?? []}
          .loadedDeckBId=${o?.queue_item_id ?? null}
          .stagedCount=${i?.staged_count ?? 0}
          .searchResults=${this._searchResults}
          .playlists=${this._playlists}
          .providers=${i?.providers ?? []}
          .browseFolders=${this._browseFolders}
          .browseBreadcrumbs=${this._browseBreadcrumbs}
          .radioGenres=${this._radioGenres}
          .musicGenres=${this._musicGenres}
          .radioProviderId=${this._radioProviderId}
          .loadingSearch=${this._loadingSearch}
          .signedImages=${f}
          .proxyBaseUrl=${g}
          .guestModeEnabled=${!!h?.enabled}
          .hasDeckA=${!!n}
          .hasQueueSelected=${!!i?.selected_queue_id}
          .shuffleEnabled=${!!(i?.shuffle_enabled ?? a?.shuffle_enabled)}
          .repeatMode=${i?.repeat_mode ?? a?.repeat_mode ?? "off"}
          .isDynamicQueue=${!!(i?.is_dynamic ?? a?.is_dynamic)}
          .isPlaying=${n?.state === "playing"}
          .busyQueueAction=${this._busyQueueAction}
          .queueFeedback=${this._queueFeedback}
          @queue-pin-toggle=${this._onQueuePinToggle}
          @load-deck-b=${this._onLoadDeckB}
          @queue-stage-next=${this._onQueueStageNext}
          @queue-clear-set=${this._onQueueClearSet}
          @queue-play-next=${this._onQueuePlayNext}
          @queue-move=${this._onQueueMove}
          @queue-remove=${this._onQueueRemove}
          @queue-clear=${this._onQueueClear}
          @queue-shuffle=${this._onQueueShuffle}
          @queue-repeat=${this._onQueueRepeat}
          @enqueue-container=${this._onEnqueueContainer}
          @search-tracks=${this._onSearchTracks}
          @load-library-radios=${this._onLoadLibraryRadios}
          @load-radio-genres=${this._onLoadRadioGenres}
          @load-music-genres=${this._onLoadMusicGenres}
          @browse-path=${this._onBrowsePath}
          @browse-back=${this._onBrowseBack}
          @browse-reset=${this._onBrowseReset}
          @load-playlists=${this._onLoadPlaylists}
          @select-playlist=${this._onSelectPlaylist}
          @select-album=${this._onSelectAlbum}
          @search-load-deck-b=${this._onSearchLoadDeckB}
          @search-stage-next=${this._onSearchStageNext}
          @search-add-queue=${this._onSearchAddQueue}
        ></ma-dj-queue-browser>

        ${this._guestModalOpen && h ? u`
              <ma-dj-guest-modal
                .lang=${e}
                .guest=${h}
                .haOrigin=${D}
                .pwaContext=${this.pwaContext ?? null}
                .initialTab=${this._guestModalTab}
                @click=${() => this._guestModalOpen = !1}
                @close=${() => this._guestModalOpen = !1}
                @guest-config-change=${this._onGuestConfigChange}
                @guest-rotate-token=${this._onGuestRotateToken}
                @guest-inbox-action=${this._onGuestInboxAction}
              ></ma-dj-guest-modal>
            ` : b}
      </div>
    `;
  }
};
R.styles = [ve];
F([
  v({ attribute: !1 })
], R.prototype, "hass", 2);
F([
  v({ attribute: !1 })
], R.prototype, "pwaContext", 2);
F([
  v({ type: Boolean })
], R.prototype, "narrow", 2);
F([
  m()
], R.prototype, "_state", 2);
F([
  m()
], R.prototype, "_guestModalOpen", 2);
F([
  m()
], R.prototype, "_guestModalTab", 2);
F([
  m()
], R.prototype, "_guestDeckBToast", 2);
F([
  m()
], R.prototype, "_wsError", 2);
F([
  m()
], R.prototype, "_nowMs", 2);
F([
  m()
], R.prototype, "_manualDeckBId", 2);
F([
  m()
], R.prototype, "_cuePosition", 2);
F([
  m()
], R.prototype, "_signedImages", 2);
F([
  m()
], R.prototype, "_previewSignedUrl", 2);
F([
  m()
], R.prototype, "_previewSignedExpiresAt", 2);
F([
  m()
], R.prototype, "_previewForUri", 2);
F([
  m()
], R.prototype, "_previewWindowStart", 2);
F([
  m()
], R.prototype, "_previewRequestToken", 2);
F([
  m()
], R.prototype, "_waveform", 2);
F([
  m()
], R.prototype, "_waveformForUri", 2);
F([
  m()
], R.prototype, "_searchResults", 2);
F([
  m()
], R.prototype, "_playlists", 2);
F([
  m()
], R.prototype, "_browseFolders", 2);
F([
  m()
], R.prototype, "_browseBreadcrumbs", 2);
F([
  m()
], R.prototype, "_radioGenres", 2);
F([
  m()
], R.prototype, "_musicGenres", 2);
F([
  m()
], R.prototype, "_radioProviderId", 2);
F([
  m()
], R.prototype, "_loadingSearch", 2);
F([
  m()
], R.prototype, "_busyQueueAction", 2);
F([
  m()
], R.prototype, "_queueFeedback", 2);
F([
  m()
], R.prototype, "_activeTransition", 2);
F([
  m()
], R.prototype, "_transitionPending", 2);
F([
  m()
], R.prototype, "_transitionAcceptedLock", 2);
F([
  m()
], R.prototype, "_transitionFeedback", 2);
F([
  m()
], R.prototype, "_mixerTransitionVisible", 2);
F([
  le("ma-dj-deck-cue")
], R.prototype, "_deckCue", 2);
F([
  le("ma-dj-mixer-center")
], R.prototype, "_mixerCenter", 2);
F([
  le(".player-selector select")
], R.prototype, "_playerSelect", 2);
R = F([
  _e("ma-dj-panel")
], R);
export {
  R as MaDjPanel
};
