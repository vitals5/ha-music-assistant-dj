/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const De = globalThis, vt = De.ShadowRoot && (De.ShadyCSS === void 0 || De.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, wt = Symbol(), Ct = /* @__PURE__ */ new WeakMap();
let vi = class {
  constructor(t, i, r) {
    if (this._$cssResult$ = !0, r !== wt) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = i;
  }
  get styleSheet() {
    let t = this.o;
    const i = this.t;
    if (vt && t === void 0) {
      const r = i !== void 0 && i.length === 1;
      r && (t = Ct.get(i)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), r && Ct.set(i, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const Mi = (e) => new vi(typeof e == "string" ? e : e + "", void 0, wt), be = (e, ...t) => {
  const i = e.length === 1 ? e[0] : t.reduce((r, s, n) => r + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + e[n + 1], e[0]);
  return new vi(i, e, wt);
}, Ii = (e, t) => {
  if (vt) e.adoptedStyleSheets = t.map((i) => i instanceof CSSStyleSheet ? i : i.styleSheet);
  else for (const i of t) {
    const r = document.createElement("style"), s = De.litNonce;
    s !== void 0 && r.setAttribute("nonce", s), r.textContent = i.cssText, e.appendChild(r);
  }
}, jt = vt ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((t) => {
  let i = "";
  for (const r of t.cssRules) i += r.cssText;
  return Mi(i);
})(e) : e;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Di, defineProperty: Ri, getOwnPropertyDescriptor: Ni, getOwnPropertyNames: qi, getOwnPropertySymbols: Fi, getPrototypeOf: Ui } = Object, Ue = globalThis, Et = Ue.trustedTypes, Oi = Et ? Et.emptyScript : "", zi = Ue.reactiveElementPolyfillSupport, $e = (e, t) => e, Re = { toAttribute(e, t) {
  switch (t) {
    case Boolean:
      e = e ? Oi : null;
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
} }, yt = (e, t) => !Di(e, t), Bt = { attribute: !0, type: String, converter: Re, reflect: !1, useDefault: !1, hasChanged: yt };
Symbol.metadata ??= Symbol("metadata"), Ue.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
let fe = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ??= []).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, i = Bt) {
    if (i.state && (i.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((i = Object.create(i)).wrapped = !0), this.elementProperties.set(t, i), !i.noAccessor) {
      const r = Symbol(), s = this.getPropertyDescriptor(t, r, i);
      s !== void 0 && Ri(this.prototype, t, s);
    }
  }
  static getPropertyDescriptor(t, i, r) {
    const { get: s, set: n } = Ni(this.prototype, t) ?? { get() {
      return this[i];
    }, set(o) {
      this[i] = o;
    } };
    return { get: s, set(o) {
      const a = s?.call(this);
      n?.call(this, o), this.requestUpdate(t, a, r);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(t) {
    return this.elementProperties.get(t) ?? Bt;
  }
  static _$Ei() {
    if (this.hasOwnProperty($e("elementProperties"))) return;
    const t = Ui(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty($e("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty($e("properties"))) {
      const i = this.properties, r = [...qi(i), ...Fi(i)];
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
      for (const s of r) i.unshift(jt(s));
    } else t !== void 0 && i.push(jt(t));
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
    return Ii(t, this.constructor.elementStyles), t;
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
      const n = (r.converter?.toAttribute !== void 0 ? r.converter : Re).toAttribute(i, r.type);
      this._$Em = t, n == null ? this.removeAttribute(s) : this.setAttribute(s, n), this._$Em = null;
    }
  }
  _$AK(t, i) {
    const r = this.constructor, s = r._$Eh.get(t);
    if (s !== void 0 && this._$Em !== s) {
      const n = r.getPropertyOptions(s), o = typeof n.converter == "function" ? { fromAttribute: n.converter } : n.converter?.fromAttribute !== void 0 ? n.converter : Re;
      this._$Em = s;
      const a = o.fromAttribute(i, n.type);
      this[s] = a ?? this._$Ej?.get(s) ?? a, this._$Em = null;
    }
  }
  requestUpdate(t, i, r, s = !1, n) {
    if (t !== void 0) {
      const o = this.constructor;
      if (s === !1 && (n = this[t]), r ??= o.getPropertyOptions(t), !((r.hasChanged ?? yt)(n, i) || r.useDefault && r.reflect && n === this._$Ej?.get(t) && !this.hasAttribute(o._$Eu(t, r)))) return;
      this.C(t, i, r);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(t, i, { useDefault: r, reflect: s, wrapped: n }, o) {
    r && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(t) && (this._$Ej.set(t, o ?? i ?? this[t]), n !== !0 || o !== void 0) || (this._$AL.has(t) || (this.hasUpdated || r || (i = void 0), this._$AL.set(t, i)), s === !0 && this._$Em !== t && (this._$Eq ??= /* @__PURE__ */ new Set()).add(t));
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
        for (const [s, n] of this._$Ep) this[s] = n;
        this._$Ep = void 0;
      }
      const r = this.constructor.elementProperties;
      if (r.size > 0) for (const [s, n] of r) {
        const { wrapped: o } = n, a = this[s];
        o !== !0 || this._$AL.has(s) || a === void 0 || this.C(s, void 0, n, a);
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
fe.elementStyles = [], fe.shadowRootOptions = { mode: "open" }, fe[$e("elementProperties")] = /* @__PURE__ */ new Map(), fe[$e("finalized")] = /* @__PURE__ */ new Map(), zi?.({ ReactiveElement: fe }), (Ue.reactiveElementVersions ??= []).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const kt = globalThis, Lt = (e) => e, Ne = kt.trustedTypes, Mt = Ne ? Ne.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, wi = "$lit$", re = `lit$${Math.random().toFixed(9).slice(2)}$`, yi = "?" + re, Hi = `<${yi}>`, oe = document, Se = () => oe.createComment(""), Te = (e) => e === null || typeof e != "object" && typeof e != "function", xt = Array.isArray, Wi = (e) => xt(e) || typeof e?.[Symbol.iterator] == "function", Ge = `[ 	
\f\r]`, we = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, It = /-->/g, Dt = />/g, se = RegExp(`>|${Ge}(?:([^\\s"'>=/]+)(${Ge}*=${Ge}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Rt = /'/g, Nt = /"/g, ki = /^(?:script|style|textarea|title)$/i, Vi = (e) => (t, ...i) => ({ _$litType$: e, strings: t, values: i }), u = Vi(1), ae = Symbol.for("lit-noChange"), b = Symbol.for("lit-nothing"), qt = /* @__PURE__ */ new WeakMap(), ne = oe.createTreeWalker(oe, 129);
function xi(e, t) {
  if (!xt(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Mt !== void 0 ? Mt.createHTML(t) : t;
}
const Gi = (e, t) => {
  const i = e.length - 1, r = [];
  let s, n = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = we;
  for (let a = 0; a < i; a++) {
    const l = e[a];
    let c, d, p = -1, h = 0;
    for (; h < l.length && (o.lastIndex = h, d = o.exec(l), d !== null); ) h = o.lastIndex, o === we ? d[1] === "!--" ? o = It : d[1] !== void 0 ? o = Dt : d[2] !== void 0 ? (ki.test(d[2]) && (s = RegExp("</" + d[2], "g")), o = se) : d[3] !== void 0 && (o = se) : o === se ? d[0] === ">" ? (o = s ?? we, p = -1) : d[1] === void 0 ? p = -2 : (p = o.lastIndex - d[2].length, c = d[1], o = d[3] === void 0 ? se : d[3] === '"' ? Nt : Rt) : o === Nt || o === Rt ? o = se : o === It || o === Dt ? o = we : (o = se, s = void 0);
    const f = o === se && e[a + 1].startsWith("/>") ? " " : "";
    n += o === we ? l + Hi : p >= 0 ? (r.push(c), l.slice(0, p) + wi + l.slice(p) + re + f) : l + re + (p === -2 ? a : f);
  }
  return [xi(e, n + (e[i] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
};
class Ae {
  constructor({ strings: t, _$litType$: i }, r) {
    let s;
    this.parts = [];
    let n = 0, o = 0;
    const a = t.length - 1, l = this.parts, [c, d] = Gi(t, i);
    if (this.el = Ae.createElement(c, r), ne.currentNode = this.el.content, i === 2 || i === 3) {
      const p = this.el.content.firstChild;
      p.replaceWith(...p.childNodes);
    }
    for (; (s = ne.nextNode()) !== null && l.length < a; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const p of s.getAttributeNames()) if (p.endsWith(wi)) {
          const h = d[o++], f = s.getAttribute(p).split(re), w = /([.?@])?(.*)/.exec(h);
          l.push({ type: 1, index: n, name: w[2], strings: f, ctor: w[1] === "." ? Ki : w[1] === "?" ? Ji : w[1] === "@" ? Yi : Oe }), s.removeAttribute(p);
        } else p.startsWith(re) && (l.push({ type: 6, index: n }), s.removeAttribute(p));
        if (ki.test(s.tagName)) {
          const p = s.textContent.split(re), h = p.length - 1;
          if (h > 0) {
            s.textContent = Ne ? Ne.emptyScript : "";
            for (let f = 0; f < h; f++) s.append(p[f], Se()), ne.nextNode(), l.push({ type: 2, index: ++n });
            s.append(p[h], Se());
          }
        }
      } else if (s.nodeType === 8) if (s.data === yi) l.push({ type: 2, index: n });
      else {
        let p = -1;
        for (; (p = s.data.indexOf(re, p + 1)) !== -1; ) l.push({ type: 7, index: n }), p += re.length - 1;
      }
      n++;
    }
  }
  static createElement(t, i) {
    const r = oe.createElement("template");
    return r.innerHTML = t, r;
  }
}
function ge(e, t, i = e, r) {
  if (t === ae) return t;
  let s = r !== void 0 ? i._$Co?.[r] : i._$Cl;
  const n = Te(t) ? void 0 : t._$litDirective$;
  return s?.constructor !== n && (s?._$AO?.(!1), n === void 0 ? s = void 0 : (s = new n(e), s._$AT(e, i, r)), r !== void 0 ? (i._$Co ??= [])[r] = s : i._$Cl = s), s !== void 0 && (t = ge(e, s._$AS(e, t.values), s, r)), t;
}
class Qi {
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
    const { el: { content: i }, parts: r } = this._$AD, s = (t?.creationScope ?? oe).importNode(i, !0);
    ne.currentNode = s;
    let n = ne.nextNode(), o = 0, a = 0, l = r[0];
    for (; l !== void 0; ) {
      if (o === l.index) {
        let c;
        l.type === 2 ? c = new Pe(n, n.nextSibling, this, t) : l.type === 1 ? c = new l.ctor(n, l.name, l.strings, this, t) : l.type === 6 && (c = new Zi(n, this, t)), this._$AV.push(c), l = r[++a];
      }
      o !== l?.index && (n = ne.nextNode(), o++);
    }
    return ne.currentNode = oe, s;
  }
  p(t) {
    let i = 0;
    for (const r of this._$AV) r !== void 0 && (r.strings !== void 0 ? (r._$AI(t, r, i), i += r.strings.length - 2) : r._$AI(t[i])), i++;
  }
}
class Pe {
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
    t = ge(this, t, i), Te(t) ? t === b || t == null || t === "" ? (this._$AH !== b && this._$AR(), this._$AH = b) : t !== this._$AH && t !== ae && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : Wi(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== b && Te(this._$AH) ? this._$AA.nextSibling.data = t : this.T(oe.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    const { values: i, _$litType$: r } = t, s = typeof r == "number" ? this._$AC(t) : (r.el === void 0 && (r.el = Ae.createElement(xi(r.h, r.h[0]), this.options)), r);
    if (this._$AH?._$AD === s) this._$AH.p(i);
    else {
      const n = new Qi(s, this), o = n.u(this.options);
      n.p(i), this.T(o), this._$AH = n;
    }
  }
  _$AC(t) {
    let i = qt.get(t.strings);
    return i === void 0 && qt.set(t.strings, i = new Ae(t)), i;
  }
  k(t) {
    xt(this._$AH) || (this._$AH = [], this._$AR());
    const i = this._$AH;
    let r, s = 0;
    for (const n of t) s === i.length ? i.push(r = new Pe(this.O(Se()), this.O(Se()), this, this.options)) : r = i[s], r._$AI(n), s++;
    s < i.length && (this._$AR(r && r._$AB.nextSibling, s), i.length = s);
  }
  _$AR(t = this._$AA.nextSibling, i) {
    for (this._$AP?.(!1, !0, i); t !== this._$AB; ) {
      const r = Lt(t).nextSibling;
      Lt(t).remove(), t = r;
    }
  }
  setConnected(t) {
    this._$AM === void 0 && (this._$Cv = t, this._$AP?.(t));
  }
}
class Oe {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, i, r, s, n) {
    this.type = 1, this._$AH = b, this._$AN = void 0, this.element = t, this.name = i, this._$AM = s, this.options = n, r.length > 2 || r[0] !== "" || r[1] !== "" ? (this._$AH = Array(r.length - 1).fill(new String()), this.strings = r) : this._$AH = b;
  }
  _$AI(t, i = this, r, s) {
    const n = this.strings;
    let o = !1;
    if (n === void 0) t = ge(this, t, i, 0), o = !Te(t) || t !== this._$AH && t !== ae, o && (this._$AH = t);
    else {
      const a = t;
      let l, c;
      for (t = n[0], l = 0; l < n.length - 1; l++) c = ge(this, a[r + l], i, l), c === ae && (c = this._$AH[l]), o ||= !Te(c) || c !== this._$AH[l], c === b ? t = b : t !== b && (t += (c ?? "") + n[l + 1]), this._$AH[l] = c;
    }
    o && !s && this.j(t);
  }
  j(t) {
    t === b ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
}
class Ki extends Oe {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === b ? void 0 : t;
  }
}
class Ji extends Oe {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== b);
  }
}
class Yi extends Oe {
  constructor(t, i, r, s, n) {
    super(t, i, r, s, n), this.type = 5;
  }
  _$AI(t, i = this) {
    if ((t = ge(this, t, i, 0) ?? b) === ae) return;
    const r = this._$AH, s = t === b && r !== b || t.capture !== r.capture || t.once !== r.once || t.passive !== r.passive, n = t !== b && (r === b || s);
    s && this.element.removeEventListener(this.name, this, r), n && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class Zi {
  constructor(t, i, r) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = i, this.options = r;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    ge(this, t);
  }
}
const Xi = kt.litHtmlPolyfillSupport;
Xi?.(Ae, Pe), (kt.litHtmlVersions ??= []).push("3.3.3");
const er = (e, t, i) => {
  const r = i?.renderBefore ?? t;
  let s = r._$litPart$;
  if (s === void 0) {
    const n = i?.renderBefore ?? null;
    r._$litPart$ = s = new Pe(t.insertBefore(Se(), n), n, void 0, i ?? {});
  }
  return s._$AI(e), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const $t = globalThis;
let Q = class extends fe {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    const t = super.createRenderRoot();
    return this.renderOptions.renderBefore ??= t.firstChild, t;
  }
  update(t) {
    const i = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = er(i, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(!0);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(!1);
  }
  render() {
    return ae;
  }
};
Q._$litElement$ = !0, Q.finalized = !0, $t.litElementHydrateSupport?.({ LitElement: Q });
const tr = $t.litElementPolyfillSupport;
tr?.({ LitElement: Q });
($t.litElementVersions ??= []).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const me = (e) => (t, i) => {
  i !== void 0 ? i.addInitializer(() => {
    customElements.define(e, t);
  }) : customElements.define(e, t);
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ir = { attribute: !0, type: String, converter: Re, reflect: !1, hasChanged: yt }, rr = (e = ir, t, i) => {
  const { kind: r, metadata: s } = i;
  let n = globalThis.litPropertyMetadata.get(s);
  if (n === void 0 && globalThis.litPropertyMetadata.set(s, n = /* @__PURE__ */ new Map()), r === "setter" && ((e = Object.create(e)).wrapped = !0), n.set(i.name, e), r === "accessor") {
    const { name: o } = i;
    return { set(a) {
      const l = t.get.call(this);
      t.set.call(this, a), this.requestUpdate(o, l, e, !0, a);
    }, init(a) {
      return a !== void 0 && this.C(o, void 0, e, a), a;
    } };
  }
  if (r === "setter") {
    const { name: o } = i;
    return function(a) {
      const l = this[o];
      t.call(this, a), this.requestUpdate(o, l, e, !0, a);
    };
  }
  throw Error("Unsupported decorator location: " + r);
};
function k(e) {
  return (t, i) => typeof i == "object" ? rr(e, t, i) : ((r, s, n) => {
    const o = s.hasOwnProperty(n);
    return s.constructor.createProperty(n, r), o ? Object.getOwnPropertyDescriptor(s, n) : void 0;
  })(e, t, i);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function x(e) {
  return k({ ...e, state: !0, attribute: !1 });
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const sr = (e, t, i) => (i.configurable = !0, i.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(e, t, i), i);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function Ce(e, t) {
  return (i, r, s) => {
    const n = (o) => o.renderRoot?.querySelector(e) ?? null;
    return sr(i, r, { get() {
      return n(this);
    } });
  };
}
const nr = {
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
    browseProviderBtn: (e) => `📂 ${e} durchsuchen`,
    backBtn: "← Zurück",
    openContainer: "Öffnen →",
    albumBadge: "ALBUM",
    playlistBadge: "PLAYLIST",
    searchLoadDeckBTitle: "Direkt nach dem aktuellen Song einreihen und in Deck B laden",
    searchLoadDeckB: "In Deck B (Next)",
    searchAddQueueTitle: "Hinten an die Warteschlange anhängen",
    searchAddQueue: "+ Warteschlange",
    pinTitle: "Position fixieren (Voting sortiert diesen Track nicht um)",
    unpinTitle: "Fixierung aufheben"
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
}, or = {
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
    browseProviderBtn: (e) => `📂 Browse ${e}`,
    backBtn: "← Back",
    openContainer: "Open →",
    albumBadge: "ALBUM",
    playlistBadge: "PLAYLIST",
    searchLoadDeckBTitle: "Queue directly after current track and load into Deck B",
    searchLoadDeckB: "Load Deck B (Next)",
    searchAddQueueTitle: "Append to end of queue",
    searchAddQueue: "+ Add to Queue",
    pinTitle: "Pin position (guest votes will not reorder this track)",
    unpinTitle: "Unpin position"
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
function ar(e, t) {
  const i = typeof e == "string" ? e.trim() : "", r = typeof t == "string" ? t.trim() : "";
  return (i || r).toLowerCase().startsWith("de") ? "de" : "en";
}
function I(e) {
  return e === "de" ? nr : or;
}
const lr = 3, dr = 15, cr = 15, xe = 30;
function ur(e) {
  return Number.isFinite(e) ? Math.max(lr, Math.min(dr, Math.round(e))) : 8;
}
function Ee(e) {
  return Number.isFinite(e) ? Math.max(0, Math.min(100, Math.round(e))) : 0;
}
function Z(e) {
  if (e == null || !Number.isFinite(e))
    return "--:--";
  const t = Math.max(0, Math.floor(e)), i = Math.floor(t / 60), r = t % 60;
  return `${String(i).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}
function pr(e) {
  if (e == null || !Number.isFinite(e))
    return "--:--";
  const t = Math.max(0, Math.ceil(e)), i = Math.floor(t / 60), r = t % 60;
  return `-${String(i).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}
function qe(e) {
  if (e == null || !Number.isFinite(e))
    return "--:--.-";
  const t = Math.max(0, Math.round(e * 10) / 10), i = Math.floor(t / 60), r = Math.floor(t % 60), s = Math.round((t - Math.floor(t)) * 10);
  return s === 10 ? `${i}:${String(r + 1).padStart(2, "0")}.0` : `${i}:${String(r).padStart(2, "0")}.${s}`;
}
function Ft(e, t, i) {
  const r = i != null && Number.isFinite(i) && i > 5 ? i - 4 : i != null && Number.isFinite(i) && i > 1 ? i - 1 : Math.max(0, e + Math.max(0, t)), s = Math.max(0, Math.min(r, e + t));
  return Math.round(s * 10) / 10;
}
function hr(e, t = 48) {
  const i = e.length;
  if (i === 0 || t <= 0) return [];
  const r = Math.min(t, i), s = [];
  let n = 0;
  for (let o = 0; o < r; o += 1) {
    const a = Math.floor(o * i / r), l = Math.max(a + 1, Math.floor((o + 1) * i / r));
    let c = 0, d = 0;
    for (let h = a; h < l && h < i; h += 1) {
      const f = e[h];
      c += f * f, d += 1;
    }
    const p = d > 0 ? Math.sqrt(c / d) : 0;
    s.push(p), p > n && (n = p);
  }
  return s.map((o) => {
    if (n <= 0) return 0.06;
    const a = Math.max(0.06, Math.min(1, o / n));
    return Math.round(a * 1e3) / 1e3;
  });
}
function fr(e, t = "de") {
  const i = I(t).flowStatus;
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
function Be(e, t, i = 2) {
  const r = Number.isFinite(e) ? Math.max(0, e) : 0;
  if (r <= i) return 0;
  let s = Math.floor(r) - i;
  return t != null && Number.isFinite(t) && t > 5 && (s = Math.min(s, Math.max(0, Math.floor(t) - 5))), Math.max(0, s);
}
function ue(e, t, i) {
  return i !== null && Number.isFinite(i) && i > 0 && e >= t && e < t + i - 0.1;
}
function gr(e, t) {
  if (!e || !Number.isFinite(e.durationSec) || e.durationSec <= 0)
    return { active: !1, remainingSec: 0, progressPct: 0 };
  const i = Math.max(0, (t - e.startedAtMs) / 1e3), r = Math.max(0, e.durationSec - i);
  return {
    active: r > 0,
    remainingSec: r,
    progressPct: Math.min(100, i / e.durationSec * 100)
  };
}
function $i(e, t, i = "de") {
  if (e == null || t === null || t === void 0 || !Number.isFinite(e) || !Number.isFinite(t) || e <= 0 || t <= 0)
    return {
      tier: "neutral",
      deltaPct: null,
      formattedDelta: "N/A",
      recommendedPreset: null,
      label: I(i).bpm.missing,
      syncCapable: !1,
      normalizedBpmB: null
    };
  const r = [t, t * 2, t / 2];
  let s = r[0], n = Math.abs(e - s);
  for (const p of r.slice(1)) {
    const h = Math.abs(e - p);
    h < n && (n = h, s = p);
  }
  const o = (s - e) / e * 100, a = Math.abs(s - e) / e, l = Math.round(o * 10) / 10, d = `${l > 0 ? "+" : ""}${l.toFixed(1)}%`;
  return a <= 0.12 ? {
    tier: "green",
    deltaPct: l,
    formattedDelta: d,
    recommendedPreset: "club_bass_swap",
    label: "Bass-Swap",
    syncCapable: a <= 0.06,
    normalizedBpmB: s
  } : a <= 0.2 ? {
    tier: "yellow",
    deltaPct: l,
    formattedDelta: d,
    recommendedPreset: "echo_out",
    label: "Echo-Out",
    syncCapable: !1,
    normalizedBpmB: s
  } : {
    tier: "red",
    deltaPct: l,
    formattedDelta: d,
    recommendedPreset: "quick_cut",
    label: "Quick-Cut",
    syncCapable: !1,
    normalizedBpmB: s
  };
}
function Si(e, t = Date.now()) {
  if (!e) return 0;
  const i = Number.isFinite(e.elapsed_time) ? e.elapsed_time : 0;
  if (e.state !== "playing")
    return Math.max(0, i);
  const r = (e.elapsed_time_last_updated || t / 1e3) * 1e3, s = Math.max(0, (t - r) / 1e3), n = Number.isFinite(e.playback_speed) && e.playback_speed > 0 ? e.playback_speed : 1, o = i + s * n;
  return e.duration && e.duration > 0 ? Math.min(e.duration, Math.max(0, o)) : Math.max(0, o);
}
function br(e, t) {
  return t === "playing" && e !== null && e !== void 0 && Number.isFinite(e) && e <= cr;
}
function Y(e) {
  return !e || e.is_seekable === !1 ? !1 : e.duration !== null && e.duration !== void 0 && e.duration > 0;
}
function Le(e, t) {
  if (!e) return null;
  if (t) {
    const i = e.queue_items.find((r) => r.queue_item_id === t);
    if (i) return i;
    if (e.deck_b_default?.queue_item_id === t)
      return e.deck_b_default;
  }
  return e.deck_b_default ?? e.queue_items[0] ?? null;
}
function Fe(e) {
  return e == null || !Number.isFinite(e) || e <= 0 ? "-- BPM" : `${e.toFixed(1)} BPM`;
}
function z(e) {
  return !e || typeof e != "string" ? !1 : e.includes("/api/ma_dj/guest/image") ? !0 : e.includes("/api/ma_dj/") ? e.includes("authSig=") : !0;
}
const Ti = "https://ma-dj.vs-net.uk";
function mr(e, t, i = `${Ti}/guest`) {
  const r = String(e || "").trim(), s = i.replace(/\/+$/, ""), n = new URLSearchParams();
  r && n.set("token", r);
  const o = typeof t == "string" ? t.trim().replace(/\/+$/, "") : "";
  if (o && /^https:\/\//i.test(o))
    try {
      const l = new URL(o).origin, c = new URL(s).origin;
      l !== c && n.set("ha", l);
    } catch {
    }
  const a = n.toString();
  return a ? `${s}?${a}` : s;
}
function _r(e, t) {
  const i = String(t || "").trim().replace(/\/+$/, ""), r = new URLSearchParams();
  e && r.set("token", e.trim());
  const s = r.toString();
  return `${i}/ma-dj-app/guest${s ? `?${s}` : ""}`;
}
function vr(e, t = `${Ti}/`) {
  const i = t.endsWith("/") ? t : `${t}/`, r = typeof e == "string" ? e.trim().replace(/\/+$/, "") : "";
  if (r && /^https:\/\//i.test(r))
    try {
      return `${i}?ha=${encodeURIComponent(new URL(r).origin)}`;
    } catch {
    }
  return i;
}
function wr(e) {
  const t = new TextEncoder().encode(e);
  let i = "";
  for (let r = 0; r < t.length; r += 1)
    i += String.fromCharCode(t[r]);
  return btoa(i).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
const _e = be`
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
var yr = Object.defineProperty, kr = Object.getOwnPropertyDescriptor, X = (e, t, i, r) => {
  for (var s = r > 1 ? void 0 : r ? kr(t, i) : t, n = e.length - 1, o; n >= 0; n--)
    (o = e[n]) && (s = (r ? o(t, i, s) : o(s)) || s);
  return r && s && yr(t, i, s), s;
};
let W = class extends Q {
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
    const e = I(this.lang).deckLive, t = this.deck;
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
    const i = Si(t, this.nowMs), r = t.duration && t.duration > 0 ? t.duration : null, s = r !== null ? Math.max(0, r - i) : null, n = br(s, t.state), o = this._seekDragging && this._seekPreviewSec !== null ? this._seekPreviewSec : i, a = r !== null ? Math.min(100, o / r * 100) : 0, l = r !== null && t.is_seekable ? Math.min(40, this.crossfadeDuration / r * 100) : 0, c = t.state === "playing", d = !!(t.is_live || !t.is_seekable), p = z(this.imageUrl) ? this.imageUrl : z(t.image_url) ? t.image_url : null;
    return u`
      <section class="deck-card deck-a">
        <div class="deck-top">
          <span class="deck-label">DECK A · ON AIR / LIVE</span>
          <span class="pill ${c ? "on-air" : ""}">
            ${c ? "● ON AIR" : t.state.toUpperCase()}
          </span>
        </div>

        <div class="track-header">
          <div class="cover">
            ${p ? u`<img src=${p} alt=${t.title} />` : "♫"}
          </div>
          <div class="track-meta">
            <div class="track-title" title=${t.title}>${t.title}</div>
            <div class="track-artist" title=${t.artist}>${t.artist || e.unknownArtist}</div>
            ${d && t.stream_title ? u`<div class="stream-title" title=${t.stream_title}>♫ ${t.stream_title}</div>` : b}
            <div class="badges-row">
              <span class="bpm-badge">${Fe(t.bpm)}</span>
              ${t.camelot_key ? u`<span class="key-badge">${t.camelot_key}</span>` : b}
              ${d ? u`<span class="pill on-air">● LIVE</span>` : b}
            </div>
          </div>
        </div>

        <div class="time-display">
          <div>
            ${d ? u`<div class="live-time-badge">● LIVE</div>` : u`
                  <div class="elapsed-label">${e.remaining}</div>
                  <div class="remaining ${n ? "warning" : ""}">
                    ${pr(s)}
                  </div>
                `}
          </div>
          <div class="elapsed-block">
            <span class="elapsed-label">${e.elapsed}</span>
            <span class="elapsed-val">
              ${d ? Z(i) : `${Z(i)} / ${Z(r)}`}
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
            <div class="progress-fill" style="width: ${a.toFixed(2)}%"></div>
            ${l > 0 ? u`<div
                  class="outro-zone"
                  style="width: ${l.toFixed(2)}%"
                  title=${e.outroZoneTitle(this.crossfadeDuration)}
                ></div>` : b}
            <div class="playhead" style="left: ${a.toFixed(2)}%"></div>
            ${this._seekDragging && this._seekPreviewSec !== null ? u`<span
                  class="seek-preview-label"
                  style="left: ${Math.max(10, Math.min(90, a)).toFixed(2)}%"
                >${Z(this._seekPreviewSec)}</span>` : b}
          </div>
          <div class="phase-legend">
            <span>${t.is_seekable ? e.tapDragToSeek : "LIVE"}</span>
            <span>${l > 0 ? e.outroZoneLegend(this.crossfadeDuration) : "LIVE"}</span>
          </div>
        </div>

        <button
          type="button"
          class="transport-btn ${c ? "playing" : "paused"}"
          @click=${this._onPlayPause}
          title=${c ? e.pauseTitle : e.playTitle}
          aria-label=${c ? e.pauseTitle : e.playTitle}
        >
          <span class="transport-icon">${c ? "❚❚" : "▶"}</span>
          <span>${c ? e.pauseLabel : e.playLabel}</span>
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
W.styles = [
  _e,
  be`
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
X([
  k({ type: String })
], W.prototype, "lang", 2);
X([
  k({ type: Object })
], W.prototype, "deck", 2);
X([
  k({ type: String })
], W.prototype, "imageUrl", 2);
X([
  k({ type: Number })
], W.prototype, "crossfadeDuration", 2);
X([
  k({ type: Number })
], W.prototype, "nowMs", 2);
X([
  x()
], W.prototype, "_seekDragging", 2);
X([
  x()
], W.prototype, "_seekPreviewSec", 2);
X([
  Ce(".phase-bar")
], W.prototype, "_phaseBarEl", 2);
W = X([
  me("ma-dj-deck-live")
], W);
var xr = Object.defineProperty, $r = Object.getOwnPropertyDescriptor, F = (e, t, i, r) => {
  for (var s = r > 1 ? void 0 : r ? $r(t, i) : t, n = e.length - 1, o; n >= 0; n--)
    (o = e[n]) && (s = (r ? o(t, i, s) : o(s)) || s);
  return r && s && xr(t, i, s), s;
};
let N = class extends Q {
  constructor() {
    super(...arguments), this.lang = "de", this.track = null, this.deckABpm = null, this.imageUrl = null, this.previewUrl = null, this.previewWindowStart = 0, this.previewRequestToken = 0, this.waveform = null, this.cuePosition = null, this.alreadyBuffered = !1, this.guestModeEnabled = !1, this.deckBLocked = !1, this._previewPlaying = !1, this._previewLoading = !1, this._previewTime = 0, this._previewVolume = 0.85, this._previewError = null, this._audioDuration = null, this._windowStartSec = 0, this._localWaveform = null, this._isDragging = !1, this._loadedTrackId = null, this._pendingSeekTime = null, this._desiredTargetTime = null, this._wasPlayingBeforeDrag = !1, this._audioCtx = null, this._gainNode = null, this._sourceNode = null, this._decodedBuffer = null, this._decodedForUrl = null, this._fetchAbort = null, this._playStartCtxTime = 0, this._playStartOffset = 0, this._rafId = null, this._useHtmlAudioFallback = !1, this._tickWebAudio = () => {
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
      duration: xe,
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
    const s = Math.max(0, r.duration - 0.05), n = Math.max(0, Math.min(e - this._windowStartSec, s)), o = t.createBufferSource();
    o.buffer = r, o.connect(i), o.onended = () => {
      if (this._sourceNode === o) {
        this._sourceNode = null, this._rafId !== null && (window.cancelAnimationFrame(this._rafId), this._rafId = null);
        const a = this._windowStartSec + r.duration;
        this._previewTime = a;
        const l = this.track?.duration ?? null;
        if (this.track && Y(this.track) && l !== null && a < l - 1 && !document.hidden) {
          this._requestPreviewWindow(Math.floor(a), a);
          return;
        }
        this._previewPlaying = !1;
      }
    }, this._sourceNode = o, this._playStartCtxTime = t.currentTime, this._playStartOffset = n, this._previewTime = this._windowStartSec + n, this._previewPlaying = !0, o.start(0, n), this._rafId = window.requestAnimationFrame(this._tickWebAudio);
  }
  _startHtmlAudioFallback(e) {
    const t = this._audioEl;
    if (!t) return;
    (!t.src || !t.src.includes(e)) && (t.src = e), t.volume = this._previewVolume;
    const i = this._desiredTargetTime ?? this._previewTime;
    this._desiredTargetTime = null, Y(this.track) && i > this._windowStartSec && this._applyAudioSeek(i), this._previewLoading = !1, this._previewPlaying = !0, t.play().catch((r) => {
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
      const n = ue(s, this._windowStartSec, this._decodedBuffer.duration) ? s : this._windowStartSec;
      this._startBufferAt(n);
      return;
    }
    this._fetchAbort && (this._fetchAbort.abort(), this._fetchAbort = null);
    const r = new AbortController();
    this._fetchAbort = r, this._previewLoading = !0, this._previewError = null;
    try {
      const s = await fetch(e, { signal: r.signal });
      if (!s.ok) {
        if (s.status === 400) {
          this._fetchAbort = null, this._previewLoading = !1, this._previewPlaying = !1, this._previewError = I(this.lang).deckCue.errSeekUnsupported;
          return;
        }
        throw new Error(`HTTP ${s.status}`);
      }
      const n = s.headers.get("X-Preview-Start"), o = n !== null && Number.isFinite(Number(n)) ? Math.max(0, Number(n)) : this.previewWindowStart, a = await s.arrayBuffer();
      if (this._loadedTrackId !== t || !this._previewLoading || r.signal.aborted)
        return;
      const l = await i.decodeAudioData(a);
      if (this._loadedTrackId !== t || !this._previewLoading || r.signal.aborted)
        return;
      this._decodedBuffer = l, this._decodedForUrl = e, this._windowStartSec = o, this._audioDuration = l.duration, this._localWaveform = hr(l.getChannelData(0), 48), this._previewLoading = !1, this._fetchAbort = null;
      const c = this._desiredTargetTime ?? this._previewTime;
      this._desiredTargetTime = null;
      const d = ue(c, o, l.duration) ? c : o;
      this._startBufferAt(d);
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
    const t = I(this.lang).deckCue, i = String(e);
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
      if (ue(e, this._windowStartSec, this._decodedBuffer.duration))
        this._previewPlaying ? this._startBufferAt(e) : this._previewTime = e;
      else if (t && (this._previewPlaying || this._previewLoading)) {
        const o = Be(e, this.track?.duration);
        this._requestPreviewWindow(o, e);
      } else
        this._previewTime = e;
      return;
    }
    if (t && (this._previewPlaying || this._previewLoading) && !ue(e, this._windowStartSec, i)) {
      const o = Be(e, this.track?.duration);
      this._requestPreviewWindow(o, e);
      return;
    }
    const r = Math.max(0, e - this._windowStartSec);
    this._pendingSeekTime = r;
    const s = this._audioEl;
    if (!s || s.readyState < 1) return;
    const n = this._getSeekableMax();
    n !== null && n > 0 && (s.currentTime = Math.max(0, Math.min(r, n)), this._pendingSeekTime = r > n ? r : null);
  }
  _isLiveTrack() {
    return !!(this.track && (this.track.is_live || !Y(this.track)));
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
    if (this._ensureAudioContext(), this._decodedBuffer && !this._useHtmlAudioFallback && ue(this._previewTime, this._windowStartSec, this._decodedBuffer.duration)) {
      this._startBufferAt(this._previewTime);
      return;
    }
    const e = Be(this._previewTime, this.track.duration);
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
    this._previewLoading = !1, this._previewPlaying = !1, this._previewError = I(this.lang).deckCue.errAudioLoad;
  }
  _seekFromPointer(e, t) {
    if (!this.track || !Y(this.track) || !this._waveformEl) return;
    const i = this._waveformEl.getBoundingClientRect();
    if (i.width <= 0) return;
    const r = Math.max(0, Math.min(1, (e - i.left) / i.width)), s = this.track.duration ?? 0, n = Math.round(r * s * 10) / 10;
    this._previewTime = n, this._applyAudioSeek(n, t);
  }
  _onPointerDown(e) {
    !this.track || !Y(this.track) || (this._wasPlayingBeforeDrag = this._previewPlaying || this._previewLoading, this._wasPlayingBeforeDrag && this._ensureAudioContext(), this._isDragging = !0, e.currentTarget.setPointerCapture(e.pointerId), this._seekFromPointer(e.clientX, !1));
  }
  _onPointerMove(e) {
    this._isDragging && this._seekFromPointer(e.clientX, !1);
  }
  _onPointerUp() {
    if (!this._isDragging) return;
    this._isDragging = !1;
    const e = this._wasPlayingBeforeDrag;
    if (this._wasPlayingBeforeDrag = !1, e && this.track && !ue(
      this._previewTime,
      this._windowStartSec,
      this._decodedBuffer?.duration ?? this._audioDuration
    )) {
      const t = Be(this._previewTime, this.track.duration);
      this._requestPreviewWindow(t, this._previewTime);
    }
  }
  _onPointerCancel() {
    this._isDragging = !1, this._wasPlayingBeforeDrag = !1;
  }
  _onSetCue() {
    if (!this.track || !Y(this.track)) return;
    const e = Math.round(this._previewTime * 10) / 10;
    this._emitCueChange(Ft(e, 0, this.track.duration));
  }
  _onNudgeCue(e) {
    if (!this.track || !Y(this.track)) return;
    const t = this.cuePosition ?? this._previewTime, i = Ft(t, e, this.track.duration);
    this._emitCueChange(i), this._previewTime = i, this._applyAudioSeek(i);
  }
  _onJumpCue() {
    !this.track || !Y(this.track) || this.cuePosition === null || (this._previewTime = this.cuePosition, this._applyAudioSeek(this.cuePosition));
  }
  _onClearCue() {
    this._emitCueChange(null);
  }
  render() {
    const e = I(this.lang).deckCue, t = I(this.lang).mixer.autoIntroSkip, i = this.track;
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
    const r = Y(i), s = !!(i.is_live || !r), n = i.can_preview === !1, o = i.source_warning || e.singleStreamBlocked, a = !s && i.duration && i.duration > 0 ? i.duration : null, l = $i(this.deckABpm, i.bpm, this.lang), c = a !== null ? Math.min(100, this._previewTime / a * 100) : 0, d = a !== null && this.cuePosition !== null ? Math.min(100, this.cuePosition / a * 100) : null, p = !!(this.waveform && this.waveform.length > 0), h = !!(!p && this._localWaveform && this._localWaveform.length > 0 && this._audioDuration !== null && a !== null), f = a !== null && a > 0 ? Math.max(0, Math.min(100, this._windowStartSec / a * 100)) : 0, w = a !== null && a > 0 && this._audioDuration !== null ? Math.max(4, Math.min(100 - f, this._audioDuration / a * 100)) : 0, j = z(this.imageUrl) ? this.imageUrl : z(i.image_url) ? i.image_url : null;
    return u`
      <section class="deck-card deck-b">
        <div class="deck-top">
          <span class="deck-label">DECK B · CUE / PREVIEW</span>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            ${this.guestModeEnabled || this.deckBLocked ? u`<button
                  type="button"
                  class="pill ${this.deckBLocked ? "active-amber" : ""}"
                  style="cursor:pointer;"
                  title=${I(this.lang).guestHost.deckBLockTitle}
                  @click=${() => this.dispatchEvent(
      new CustomEvent("toggle-deck-b-lock", { bubbles: !0, composed: !0 })
    )}
                >
                  ${this.deckBLocked ? `🔒 ${I(this.lang).guestHost.deckBLocked}` : `🔓 ${I(this.lang).guestHost.deckBLock}`}
                </button>` : b}
            ${this.alreadyBuffered ? u`<span class="pill active-green">${e.buffered}</span>` : b}
            <span class="pill ${this._previewPlaying ? "active-amber" : ""}">
              ${this._previewLoading ? e.loading : this._previewPlaying ? e.previewing : e.ready}
            </span>
          </div>
        </div>

        <div class="track-header">
          <div class="cover">
            ${j ? u`<img src=${j} alt=${i.title} />` : "♪"}
          </div>
          <div class="track-meta">
            <div class="track-title" title=${i.title}>${i.title}</div>
            <div class="track-artist" title=${i.artist}>
              ${i.artist || e.unknownArtist}
            </div>
            <div class="badges-row">
              ${s ? u`<span class="pill on-air">● LIVE</span>` : u`
                    <span class="bpm-badge">${Fe(i.bpm)}</span>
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
            ?disabled=${n}
            @click=${this._togglePreview}
            title=${n ? o : e.cueListenTitle}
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
            ${s ? "LIVE" : `${qe(this._previewTime)} / ${Z(a)}`}
          </span>
        </div>

        ${n ? u`<div class="preview-info" role="alert">⚠ ${o}</div>` : b}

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
                  ${p ? u`
                        ${this.waveform.map((M, v) => {
      const m = v / this.waveform.length * 100;
      return u`<div
                            class="wf-bar ${m <= c ? "played" : ""}"
                            style="height: ${Math.max(12, Math.round(M * 100))}%"
                          ></div>`;
    })}
                        ${w > 0 ? u`<div
                              class="wf-window-highlight"
                              style="left: ${f.toFixed(2)}%; width: ${w.toFixed(2)}%"
                            ></div>` : b}
                      ` : h && this._localWaveform && this._audioDuration !== null ? u`
                          <div class="wf-flat-rail">
                            <div class="wf-rail-ticks"></div>
                            <div class="wf-rail-track">
                              <div class="wf-rail-fill" style="width: ${c.toFixed(2)}%"></div>
                            </div>
                            <div
                              class="wf-window-bars"
                              style="left: ${f.toFixed(2)}%; width: ${w.toFixed(2)}%"
                            >
                              ${this._localWaveform.map((M, v) => {
      const m = f + v / this._localWaveform.length * w;
      return u`<div
                                  class="wf-bar ${m <= c ? "played" : ""}"
                                  style="height: ${Math.max(12, Math.round(M * 100))}%"
                                ></div>`;
    })}
                            </div>
                            <span class="wf-rail-label">
                              ${e.windowLabel(
      Z(this._windowStartSec),
      Z(this._windowStartSec + this._audioDuration)
    )}
                            </span>
                          </div>
                        ` : u`
                          <div class="wf-flat-rail">
                            <div class="wf-rail-ticks"></div>
                            <div class="wf-rail-track">
                              <div class="wf-rail-fill" style="width: ${c.toFixed(2)}%"></div>
                            </div>
                            <span class="wf-rail-label">${e.emptyRailHint}</span>
                          </div>
                        `}
                  ${d !== null ? u`<div class="wf-cue-pin" style="left: ${d.toFixed(2)}%"></div>` : b}
                  <div class="wf-cursor" style="left: ${c.toFixed(2)}%"></div>
                </div>
                ${this._previewError ? u`<div class="preview-error">${this._previewError}</div>` : b}
              </div>

              <div class="cue-box">
                <div class="cue-header">
                  <span>${e.cueSectionTitle}</span>
                  <span class="cue-readout ${this.cuePosition === null ? "none" : ""}">
                    ${this.cuePosition !== null ? qe(this.cuePosition) : t}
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
                  ${[-1, -0.2, 0.2, 1].map((M) => {
      const v = M > 0 ? `+${M}` : String(M);
      return u`
                      <button
                        class="btn-cue"
                        ?disabled=${!r}
                        title=${r ? e.nudgeCueTooltip(v) : e.liveStreamTooltip}
                        @click=${() => this._onNudgeCue(M)}
                      >
                        ${v}s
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
  _e,
  be`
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
F([
  k({ type: String })
], N.prototype, "lang", 2);
F([
  k({ type: Object })
], N.prototype, "track", 2);
F([
  k({ type: Number })
], N.prototype, "deckABpm", 2);
F([
  k({ type: String })
], N.prototype, "imageUrl", 2);
F([
  k({ type: String })
], N.prototype, "previewUrl", 2);
F([
  k({ type: Number })
], N.prototype, "previewWindowStart", 2);
F([
  k({ type: Number })
], N.prototype, "previewRequestToken", 2);
F([
  k({ type: Array })
], N.prototype, "waveform", 2);
F([
  k({ type: Number })
], N.prototype, "cuePosition", 2);
F([
  k({ type: Boolean })
], N.prototype, "alreadyBuffered", 2);
F([
  k({ type: Boolean })
], N.prototype, "guestModeEnabled", 2);
F([
  k({ type: Boolean })
], N.prototype, "deckBLocked", 2);
F([
  x()
], N.prototype, "_previewPlaying", 2);
F([
  x()
], N.prototype, "_previewLoading", 2);
F([
  x()
], N.prototype, "_previewTime", 2);
F([
  x()
], N.prototype, "_previewVolume", 2);
F([
  x()
], N.prototype, "_previewError", 2);
F([
  x()
], N.prototype, "_audioDuration", 2);
F([
  x()
], N.prototype, "_windowStartSec", 2);
F([
  x()
], N.prototype, "_localWaveform", 2);
F([
  x()
], N.prototype, "_isDragging", 2);
F([
  Ce("audio")
], N.prototype, "_audioEl", 2);
F([
  Ce(".waveform")
], N.prototype, "_waveformEl", 2);
N = F([
  me("ma-dj-deck-cue")
], N);
var Sr = Object.defineProperty, Tr = Object.getOwnPropertyDescriptor, H = (e, t, i, r) => {
  for (var s = r > 1 ? void 0 : r ? Tr(t, i) : t, n = e.length - 1, o; n >= 0; n--)
    (o = e[n]) && (s = (r ? o(t, i, s) : o(s)) || s);
  return r && s && Sr(t, i, s), s;
};
const Ut = [
  { id: "standard", label: "Standard", hint: "Crossfade" },
  { id: "club_bass_swap", label: "Bass-Swap", hint: "Downbeat EQ" },
  { id: "quick_cut", label: "Quick-Cut", hint: "1.5s Drop" },
  { id: "echo_out", label: "Echo-Out", hint: "Delay Tail" }
], Ar = [
  "off",
  "silence",
  "quiet_intro",
  "aggressive",
  "drum_beat"
], Pr = ["off", "silence", "energy_drop"];
let O = class extends Q {
  constructor() {
    super(...arguments), this.lang = "de", this.player = null, this.canTransition = !1, this.cuePosition = null, this.bpmCompat = null, this.activeTransition = null, this.nowMs = Date.now(), this.deckA = null, this.deckB = null, this.deckBAlreadyBuffered = !1, this.transitionPending = !1, this.transitionAcceptedLock = !1, this.transitionFeedback = null, this._optimisticVolume = null, this._optimisticVolTimer = null, this._lastPlayerId = null;
  }
  disconnectedCallback() {
    this._clearOptimisticVolume(), super.disconnectedCallback();
  }
  updated(e) {
    if (e.has("player")) {
      const t = this.player?.queue_id ?? null;
      t !== this._lastPlayerId ? (this._lastPlayerId = t, this._clearOptimisticVolume()) : this._optimisticVolume !== null && this.player?.volume_level !== null && this.player?.volume_level !== void 0 && Ee(this.player.volume_level) === this._optimisticVolume && this._clearOptimisticVolume();
    }
  }
  _clearOptimisticVolume() {
    this._optimisticVolTimer !== null && (window.clearTimeout(this._optimisticVolTimer), this._optimisticVolTimer = null), this._optimisticVolume = null;
  }
  _setVolumeLevel(e) {
    const t = Ee(e);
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
    const t = Ee(Number(e.target.value));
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
    const e = I(this.lang).mixer, t = this.config, i = Ee(this._optimisticVolume ?? this.player?.volume_level ?? 0), r = this.player?.volume_muted ?? !1, s = t.dj_adaptive_transitions, n = s ? this.bpmCompat?.recommendedPreset ?? null : null, o = Ut.find((g) => g.id === t.dj_transition_preset)?.label ?? t.dj_transition_preset, a = gr(this.activeTransition, this.nowMs), l = this.deckA && this.deckA.state === "playing" && this.deckA.flow_active && this.player?.crossfade_enabled && this.deckA.duration && this.deckA.duration > 0 ? Math.max(0, this.deckA.duration - Si(this.deckA, this.nowMs)) : null, c = !a.active && l !== null && l > t.crossfade_duration && l <= t.crossfade_duration + 15, d = !a.active && l !== null && l > 0 && l <= t.crossfade_duration, p = !!(this.deckA?.is_live || this.deckB?.is_live), h = !!(this.deckA && this.deckB && (this.deckB.transition_mode === "hard_cut" || !this.deckA.flow_active || !t.dj_mode_enabled || !this.player?.crossfade_enabled || !t.crossfade_on_skip || p && !t.dj_live_transitions)), f = t.dj_mode_enabled && !t.crossfade_on_skip, w = !!(this.player && !this.player.crossfade_enabled), j = p && t.dj_mode_enabled && !t.dj_live_transitions, M = !!(this.deckA?.is_live && !this.deckA?.flow_active && t.dj_mode_enabled && t.dj_live_transitions), v = this.deckBAlreadyBuffered && this.cuePosition === null, m = this.transitionPending || this.transitionAcceptedLock;
    return u`
      <section class="deck-card mixer">
        <div class="mixer-inner">
          <button
            class="transition-btn ${m ? "buffering" : ""}"
            ?disabled=${!this.canTransition || m}
            @click=${this._onTransitionClick}
          >
            ${this.transitionPending ? e.checkingTransition : this.transitionAcceptedLock ? e.transitionStarted : e.transitionNow}
            <span class="transition-sub">
              ${this.transitionPending ? e.waitingForServer : this.transitionAcceptedLock ? e.doubleTapGuard : h ? this.cuePosition !== null && !this.deckB?.is_live ? e.directSwitchAt(qe(this.cuePosition)) : e.directSwitchSub : p ? e.liveTransitionSub : this.cuePosition !== null ? e.startAt(qe(this.cuePosition)) : e.autoIntroSkip}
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

          ${a.active && this.activeTransition ? u`
                <div class="transition-status active" role="status">
                  <div class="ts-top">
                    <span>${this.activeTransition.isLiveTarget ? e.bannerLiveBuffering : e.bannerStarted}</span>
                    <span class="ts-countdown">~${Math.ceil(a.remainingSec)}s</span>
                  </div>
                  <div class="ts-target" title=${this.activeTransition.targetTitle}>
                    → ${this.activeTransition.targetTitle}
                  </div>
                  <div class="ts-bar">
                    <div class="ts-bar-fill" style="width: ${a.progressPct.toFixed(1)}%"></div>
                  </div>
                </div>
              ` : d && l !== null ? u`
                  <div class="transition-status crossfading" role="status">
                    <div class="ts-top">
                      <span>${e.bannerCrossfading}</span>
                      <span class="ts-countdown">${e.remainingShort(Math.ceil(l))}</span>
                    </div>
                    <div class="ts-bar">
                      <div
                        class="ts-bar-fill"
                        style="width: ${Math.min(
      100,
      (t.crossfade_duration - l) / Math.max(1, t.crossfade_duration) * 100
    ).toFixed(1)}%"
                      ></div>
                    </div>
                  </div>
                ` : c && l !== null ? u`
                    <div class="transition-status armed" role="status">
                      <div class="ts-top">
                        <span>${e.bannerAutoCrossfadeIn}</span>
                        <span class="ts-countdown">${Math.ceil(l - t.crossfade_duration)}s</span>
                      </div>
                    </div>
                  ` : ""}

          ${f || w || j || M || v ? u`
                <div class="diag-list">
                  ${M ? u`
                        <div class="diag-chip info">
                          ${e.infoRadioNoFlow}
                        </div>
                      ` : ""}
                  ${j ? u`
                        <button
                          class="diag-chip"
                          @click=${() => this._emitConfig({ dj_live_transitions: !0 })}
                        >
                          ${e.warnLiveTransitionsOff}
                        </button>
                      ` : ""}
                  ${f ? u`
                        <button
                          class="diag-chip"
                          @click=${() => this._emitConfig({ crossfade_on_skip: !0 })}
                        >
                          ${e.warnSkipCrossfade}
                        </button>
                      ` : ""}
                  ${w ? u`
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
                  ${v ? u`
                        <div class="diag-chip info">
                          ${e.infoDeckBBuffered}
                        </div>
                      ` : ""}
                </div>
              ` : ""}

          <div class="section-header">
            <span class="section-label">${e.transitionPreset}</span>
            ${s ? u`<span class="adaptive-badge">${e.adaptiveActive}</span>` : ""}
          </div>
          ${s ? u`<div class="adaptive-hint">
                ${n && this.bpmCompat ? e.autoSelected(this.bpmCompat.label, this.bpmCompat.formattedDelta) : e.bpmMissingFallback(o)}
              </div>` : ""}
          <div class="presets-grid">
            ${Ut.map((g) => {
      const C = !s && t.dj_transition_preset === g.id, U = s && (n ?? t.dj_transition_preset) === g.id;
      return u`
                <button
                  class="preset-pad ${C ? "active" : ""} ${U ? "auto-active" : ""}"
                  ?disabled=${s}
                  title=${s ? e.presetDisabledTooltip : `${g.label} – ${g.hint}`}
                  @click=${() => this._emitConfig({ dj_transition_preset: g.id })}
                >
                  <span class="preset-name">${g.label}</span>
                  <span class="preset-hint">${U ? "AUTO" : g.hint}</span>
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
                ${Ar.map(
      (g) => u`<option value=${g} ?selected=${t.dj_intro_skip_mode === g}>${e.introOptions[g]}</option>`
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
                ${Pr.map(
      (g) => u`<option value=${g} ?selected=${t.dj_outro_trim_mode === g}>${e.outroOptions[g]}</option>`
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
O.styles = [
  _e,
  be`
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
H([
  k({ type: String })
], O.prototype, "lang", 2);
H([
  k({ type: Object })
], O.prototype, "config", 2);
H([
  k({ type: Object })
], O.prototype, "player", 2);
H([
  k({ type: Boolean })
], O.prototype, "canTransition", 2);
H([
  k({ type: Number })
], O.prototype, "cuePosition", 2);
H([
  k({ type: Object })
], O.prototype, "bpmCompat", 2);
H([
  k({ type: Object })
], O.prototype, "activeTransition", 2);
H([
  k({ type: Number })
], O.prototype, "nowMs", 2);
H([
  k({ type: Object })
], O.prototype, "deckA", 2);
H([
  k({ type: Object })
], O.prototype, "deckB", 2);
H([
  k({ type: Boolean })
], O.prototype, "deckBAlreadyBuffered", 2);
H([
  k({ type: Boolean })
], O.prototype, "transitionPending", 2);
H([
  k({ type: Boolean })
], O.prototype, "transitionAcceptedLock", 2);
H([
  k({ type: Object })
], O.prototype, "transitionFeedback", 2);
H([
  x()
], O.prototype, "_optimisticVolume", 2);
O = H([
  me("ma-dj-mixer-center")
], O);
var Cr = Object.defineProperty, jr = Object.getOwnPropertyDescriptor, q = (e, t, i, r) => {
  for (var s = r > 1 ? void 0 : r ? jr(t, i) : t, n = e.length - 1, o; n >= 0; n--)
    (o = e[n]) && (s = (r ? o(t, i, s) : o(s)) || s);
  return r && s && Cr(t, i, s), s;
};
const pe = 68, Me = 28;
let R = class extends Q {
  constructor() {
    super(...arguments), this.lang = "de", this.queueItems = [], this.loadedDeckBId = null, this.searchResults = [], this.playlists = [], this.providers = [], this.browseFolders = [], this.browseBreadcrumbs = [], this.radioGenres = [], this.radioProviderId = null, this.loadingSearch = !1, this.signedImages = {}, this.guestModeEnabled = !1, this._activeTab = "queue", this._searchMode = "all", this._selectedProvider = "", this._radioSubView = "search", this._genreFilter = "", this._activeGenreTag = null, this._query = "", this._dragSourceId = null, this._dragSourceIdx = -1, this._dropTargetIdx = null, this._activePlaylistId = null, this._dragPointerId = null, this._lastPointerY = 0, this._autoScrollRaf = null, this._autoScrollTick = () => {
      if (this._dragSourceId === null) {
        this._autoScrollRaf = null;
        return;
      }
      const e = this._scrollEl;
      if (e) {
        const t = e.getBoundingClientRect();
        let i = 0;
        if (this._lastPointerY < t.top + pe) {
          const r = Math.max(0, Math.min(1, (t.top + pe - this._lastPointerY) / pe));
          i = -Math.ceil(r * Me), this._lastPointerY <= t.top && (i = -Me);
        } else if (this._lastPointerY > t.bottom - pe) {
          const r = Math.max(0, Math.min(1, (this._lastPointerY - (t.bottom - pe)) / pe));
          i = Math.ceil(r * Me), this._lastPointerY >= t.bottom && (i = Me);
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
    return z(t) ? t : null;
  }
  _switchTab(e) {
    this._activeTab = e, e === "search" && this.playlists.length === 0 && this.dispatchEvent(new CustomEvent("load-playlists", { bubbles: !0, composed: !0 }));
  }
  _getSearchMediaTypes() {
    return this._searchMode === "radio" ? ["radio"] : this._searchMode === "tracks" ? ["track", "playlist", "album"] : ["track", "radio"];
  }
  _getVisibleProviders() {
    return this._searchMode === "radio" ? this.providers.filter((e) => e.is_radio_provider) : this._searchMode === "tracks" ? this.providers.filter((e) => !e.is_radio_provider) : this.providers;
  }
  _findRadioBrowserProviderId() {
    return this.radioProviderId ?? this.providers.find((e) => e.domain === "radiobrowser")?.instance_id ?? null;
  }
  _emitSearch() {
    const e = this._query.trim();
    if (!e) return;
    this._activePlaylistId = null, this._activeGenreTag = null;
    const t = {
      query: e,
      mediaTypes: this._getSearchMediaTypes(),
      providers: this._selectedProvider ? [this._selectedProvider] : []
    };
    this.dispatchEvent(new CustomEvent("search-tracks", { detail: t, bubbles: !0, composed: !0 }));
  }
  _switchSearchMode(e) {
    const t = I(this.lang).queue;
    if (this._searchMode = e, this._activePlaylistId = null, e === "playlists") {
      this.playlists.length === 0 && this.dispatchEvent(new CustomEvent("load-playlists", { bubbles: !0, composed: !0 }));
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
    e === "tracks" && this._selectedProvider && this._selectedProvider !== "library" && this.providers.some((i) => i.instance_id === this._selectedProvider && i.is_radio_provider) && (this._selectedProvider = ""), this._query.trim() && this._emitSearch();
  }
  _onSelectProviderFilter(e) {
    this._selectedProvider = e, this._query.trim() && this._emitSearch();
  }
  _onSearchSubmit(e) {
    e.preventDefault(), this._radioSubView = "search", this._emitSearch();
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
    const t = I(this.lang).queue;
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
      const r = i.getBoundingClientRect(), s = Number(i.dataset.queueIdx ?? 0), n = r.top + r.height / 2;
      if (this._lastPointerY >= n)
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
    const e = I(this.lang).queue;
    if (this.queueItems.length === 0)
      return u`<div class="empty-hint">${e.emptyQueue}</div>`;
    const t = this._dragSourceId !== null;
    return u`
      ${t && this._dropTargetIdx !== null ? u`<div class="drag-banner">
            ${e.dragBanner(this._dropTargetIdx + 1)}
          </div>` : b}
      <div class="track-list">
        ${this.queueItems.map((i, r) => {
      const s = i.queue_item_id === this.loadedDeckBId, n = i.queue_item_id === this._dragSourceId, o = t && this._dropTargetIdx === r && r < this._dragSourceIdx, a = t && this._dropTargetIdx === r && r > this._dragSourceIdx, l = this._img(i.image_url);
      return u`
            <div
              class="track-row ${s ? "loaded-b" : ""} ${n ? "dragging" : ""} ${o ? "drop-before" : ""} ${a ? "drop-after" : ""}"
              data-queue-idx=${String(r)}
              data-drop-label=${`→ Pos #${r + 1}`}
            >
              <div class="row-main">
                <span
                  class="drag-handle"
                  title=${e.dragHandleTitle}
                  @pointerdown=${(c) => this._onHandlePointerDown(i, r, c)}
                >⋮⋮</span>
                <div class="row-cover">
                  ${l ? u`<img src=${l} alt=${i.title} />` : "♪"}
                </div>
                <div class="row-info">
                  <div class="row-title" title=${i.title}>${i.title}</div>
                  <div class="row-artist" title=${i.artist}>${i.artist || e.unknownArtist}</div>
                </div>
                <div class="row-meta">
                  ${i.vote_count && i.vote_count > 0 ? u`<span class="pill active-green" style="padding:2px 6px;font-size:10px;">
                        👍 ${i.vote_count}
                      </span>` : b}
                  ${i.is_live || i.media_type === "radio" ? u`<span class="pill on-air" style="padding:2px 6px;font-size:10px;">LIVE</span>` : u`
                        ${i.bpm ? u`<span class="row-bpm">${Fe(i.bpm)}</span>` : b}
                        <span>${Z(i.duration)}</span>
                      `}
                </div>
              </div>
              <div class="row-actions">
                ${this.guestModeEnabled || i.pinned ? u`
                      <button
                        class="row-btn ${i.pinned ? "deck-b" : ""}"
                        title=${i.pinned ? e.unpinTitle : e.pinTitle}
                        aria-label=${i.pinned ? e.unpinTitle : e.pinTitle}
                        @click=${() => this.dispatchEvent(
        new CustomEvent("queue-pin-toggle", {
          detail: { queue_item_id: i.queue_item_id, pinned: !i.pinned },
          bubbles: !0,
          composed: !0
        })
      )}
                      >
                        ${i.pinned ? "📌" : "📍"}
                      </button>
                    ` : b}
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
    const e = I(this.lang).queue, t = this._searchMode === "all" || this._searchMode === "tracks" || this._searchMode === "radio", i = this._getVisibleProviders(), r = t && (i.length > 0 || this._searchMode !== "radio"), s = this._selectedProvider ? this.providers.find((d) => d.instance_id === this._selectedProvider) ?? null : null, n = this._findRadioBrowserProviderId(), o = this._genreFilter.trim().toLowerCase(), a = o ? this.radioGenres.filter(
      (d) => d.name.toLowerCase().includes(o) || d.tag.toLowerCase().includes(o)
    ) : this.radioGenres, l = this._searchMode === "browse" && this.browseFolders.length > 0, c = this._searchMode === "radio" ? e.emptyRadioHint : this._searchMode === "browse" ? e.emptyBrowseHint : e.emptySearchHint;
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
                placeholder=${e.searchPlaceholder}
                .value=${this._query}
                @input=${(d) => {
      this._query = d.target.value;
    }}
                @keydown=${(d) => {
      d.key === "Enter" && (d.preventDefault(), this._onSearchSubmit(d));
    }}
              />
              <button class="search-btn" type="button" @click=${this._onSearchSubmit}>
                ${this.loadingSearch ? e.searching : e.search}
              </button>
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
      (d) => u`
                  <button
                    type="button"
                    class="provider-chip ${this._selectedProvider === d.instance_id ? "active" : ""}"
                    @click=${() => this._onSelectProviderFilter(d.instance_id)}
                  >${d.name}</button>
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
              ${n ? u`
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
            ${this._radioSubView === "genres" ? n ? u`
                    <input
                      type="search"
                      class="genre-filter"
                      placeholder=${e.genreFilterPlaceholder}
                      .value=${this._genreFilter}
                      @input=${(d) => {
      this._genreFilter = d.target.value;
    }}
                    />
                    <div class="genre-strip">
                      ${a.slice(0, 60).map(
      (d) => u`
                          <button
                            type="button"
                            class="playlist-chip ${this._activeGenreTag === d.tag ? "active" : ""}"
                            @click=${() => this._onGenreClick(d)}
                          >${d.name}</button>
                        `
    )}
                    </div>
                  ` : u`<div class="empty-hint">${e.noGenresAvailable}</div>` : b}
          ` : b}

      ${this._searchMode === "playlists" && this.playlists.length > 0 ? u`
            <div class="playlist-strip">
              ${this.playlists.map(
      (d) => u`
                  <button
                    type="button"
                    class="playlist-chip ${this._activePlaylistId === d.item_id ? "active" : ""}"
                    @click=${() => this._onPlaylistClick(d)}
                  >
                    ♫ ${d.name}
                  </button>
                `
    )}
            </div>
          ` : b}

      ${this.browseBreadcrumbs.length > 0 ? u`
            <div class="breadcrumb-bar">
              <button
                type="button"
                class="row-btn"
                @click=${() => this.dispatchEvent(new CustomEvent("browse-back", { bubbles: !0, composed: !0 }))}
              >${e.backBtn}</button>
              <span class="breadcrumb-label">
                ${this.browseBreadcrumbs.map((d) => d.label).join(" / ")}
              </span>
            </div>
          ` : b}

      ${l ? u`
            <div class="track-list" style="margin-bottom: ${this.searchResults.length > 0 ? "8px" : "0"}">
              ${this.browseFolders.map((d) => {
      const p = this._img(d.image_url);
      return u`
                  <div
                    class="track-row folder-row"
                    @click=${() => this.dispatchEvent(
        new CustomEvent("browse-path", {
          detail: { path: d.path, label: d.name, reset: !1 },
          bubbles: !0,
          composed: !0
        })
      )}
                  >
                    <div class="row-main">
                      <div class="row-cover">
                        ${p ? u`<img src=${p} alt=${d.name} />` : "📂"}
                      </div>
                      <div class="row-info">
                        <div class="row-title" title=${d.name}>${d.name}</div>
                      </div>
                    </div>
                    <div class="row-actions">
                      <button
                        type="button"
                        class="row-btn"
                        @click=${(h) => {
        h.stopPropagation(), this.dispatchEvent(
          new CustomEvent("browse-path", {
            detail: { path: d.path, label: d.name, reset: !1 },
            bubbles: !0,
            composed: !0
          })
        );
      }}
                      >${e.openContainer}</button>
                    </div>
                  </div>
                `;
    })}
            </div>
          ` : b}

      ${this.searchResults.length === 0 && !l ? u`<div class="empty-hint">
            ${this.loadingSearch ? e.loadingResults : c}
          </div>` : this.searchResults.length > 0 ? u`
              <div class="track-list">
                ${this.searchResults.map((d) => {
      const p = this._img(d.image_url), h = !!(d.is_container || d.media_type === "playlist" || d.media_type === "album");
      return u`
                    <div class="track-row">
                      <div class="row-main">
                        <div class="row-cover">
                          ${p ? u`<img src=${p} alt=${d.title} />` : h ? "♫" : d.media_type === "radio" ? "📻" : "♪"}
                        </div>
                        <div class="row-info">
                          <div class="row-title" title=${d.title}>
                            ${d.title}
                            ${d.provider_name ? u`<span class="provider-badge">${d.provider_name}</span>` : b}
                          </div>
                          <div class="row-artist" title=${d.artist}>
                            ${d.artist || e.unknownArtist}
                          </div>
                        </div>
                        <div class="row-meta">
                          ${h ? u`<span class="pill" style="padding:2px 6px;font-size:10px;">
                                ${d.media_type === "album" ? e.albumBadge : e.playlistBadge}
                              </span>` : d.is_live || d.media_type === "radio" ? u`<span class="pill on-air" style="padding:2px 6px;font-size:10px;">LIVE</span>` : u`
                                  ${d.bpm ? u`<span class="row-bpm">${Fe(d.bpm)}</span>` : b}
                                  <span>${Z(d.duration)}</span>
                                `}
                        </div>
                      </div>
                      <div class="row-actions">
                        ${h ? u`
                              <button
                                type="button"
                                class="row-btn deck-b"
                                @click=${() => this.dispatchEvent(
        new CustomEvent(
          d.media_type === "album" ? "select-album" : "select-playlist",
          { detail: d, bubbles: !0, composed: !0 }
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
          detail: d,
          bubbles: !0,
          composed: !0
        })
      )}
                              >
                                ${e.searchLoadDeckB}
                              </button>
                              <button
                                type="button"
                                class="row-btn"
                                title=${e.searchAddQueueTitle}
                                @click=${() => this.dispatchEvent(
        new CustomEvent("search-add-queue", {
          detail: d,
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
    const e = I(this.lang).queue;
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
        </div>
        <div class="tab-body">
          ${this._activeTab === "queue" ? this._renderQueueTab() : this._renderSearchTab()}
        </div>
      </section>
    `;
  }
};
R.styles = [
  _e,
  be`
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
        font-size: 12px;
        font-weight: 700;
        color: var(--dj-text);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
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

      .empty-hint {
        padding: 20px;
        text-align: center;
        color: var(--dj-text-muted);
        font-size: 13px;
      }
    `
];
q([
  k({ type: String })
], R.prototype, "lang", 2);
q([
  k({ type: Array })
], R.prototype, "queueItems", 2);
q([
  k({ type: String })
], R.prototype, "loadedDeckBId", 2);
q([
  k({ type: Array })
], R.prototype, "searchResults", 2);
q([
  k({ type: Array })
], R.prototype, "playlists", 2);
q([
  k({ type: Array })
], R.prototype, "providers", 2);
q([
  k({ type: Array })
], R.prototype, "browseFolders", 2);
q([
  k({ type: Array })
], R.prototype, "browseBreadcrumbs", 2);
q([
  k({ type: Array })
], R.prototype, "radioGenres", 2);
q([
  k({ type: String })
], R.prototype, "radioProviderId", 2);
q([
  k({ type: Boolean })
], R.prototype, "loadingSearch", 2);
q([
  k({ type: Object })
], R.prototype, "signedImages", 2);
q([
  k({ type: Boolean })
], R.prototype, "guestModeEnabled", 2);
q([
  x()
], R.prototype, "_activeTab", 2);
q([
  x()
], R.prototype, "_searchMode", 2);
q([
  x()
], R.prototype, "_selectedProvider", 2);
q([
  x()
], R.prototype, "_radioSubView", 2);
q([
  x()
], R.prototype, "_genreFilter", 2);
q([
  x()
], R.prototype, "_activeGenreTag", 2);
q([
  x()
], R.prototype, "_query", 2);
q([
  x()
], R.prototype, "_dragSourceId", 2);
q([
  x()
], R.prototype, "_dragSourceIdx", 2);
q([
  x()
], R.prototype, "_dropTargetIdx", 2);
q([
  x()
], R.prototype, "_activePlaylistId", 2);
q([
  Ce(".tab-body")
], R.prototype, "_scrollEl", 2);
R = q([
  me("ma-dj-queue-browser")
], R);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Er = { CHILD: 2 }, Br = (e) => (...t) => ({ _$litDirective$: e, values: t });
class Lr {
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
class mt extends Lr {
  constructor(t) {
    if (super(t), this.it = b, t.type !== Er.CHILD) throw Error(this.constructor.directiveName + "() can only be used in child bindings");
  }
  render(t) {
    if (t === b || t == null) return this._t = void 0, this.it = t;
    if (t === ae) return t;
    if (typeof t != "string") throw Error(this.constructor.directiveName + "() called with a non-string value");
    if (t === this.it) return this._t;
    this.it = t;
    const i = [t];
    return i.raw = i, this._t = { _$litType$: this.constructor.resultType, strings: i, values: [] };
  }
}
mt.directiveName = "unsafeHTML", mt.resultType = 1;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
class _t extends mt {
}
_t.directiveName = "unsafeSVG", _t.resultType = 2;
const Ot = Br(_t);
function Mr(e) {
  return e && e.__esModule && Object.prototype.hasOwnProperty.call(e, "default") ? e.default : e;
}
var he = {}, Qe, zt;
function Ir() {
  return zt || (zt = 1, Qe = function() {
    return typeof Promise == "function" && Promise.prototype && Promise.prototype.then;
  }), Qe;
}
var Ke = {}, ie = {}, Ht;
function le() {
  if (Ht) return ie;
  Ht = 1;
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
var Je = {}, Wt;
function St() {
  return Wt || (Wt = 1, (function(e) {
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
var Ye, Vt;
function Dr() {
  if (Vt) return Ye;
  Vt = 1;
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
  }, Ye = e, Ye;
}
var Ze, Gt;
function Rr() {
  if (Gt) return Ze;
  Gt = 1;
  function e(t) {
    if (!t || t < 1)
      throw new Error("BitMatrix size must be defined and greater than 0");
    this.size = t, this.data = new Uint8Array(t * t), this.reservedBit = new Uint8Array(t * t);
  }
  return e.prototype.set = function(t, i, r, s) {
    const n = t * this.size + i;
    this.data[n] = r, s && (this.reservedBit[n] = !0);
  }, e.prototype.get = function(t, i) {
    return this.data[t * this.size + i];
  }, e.prototype.xor = function(t, i, r) {
    this.data[t * this.size + i] ^= r;
  }, e.prototype.isReserved = function(t, i) {
    return this.reservedBit[t * this.size + i];
  }, Ze = e, Ze;
}
var Xe = {}, Qt;
function Nr() {
  return Qt || (Qt = 1, (function(e) {
    const t = le().getSymbolSize;
    e.getRowColCoords = function(r) {
      if (r === 1) return [];
      const s = Math.floor(r / 7) + 2, n = t(r), o = n === 145 ? 26 : Math.ceil((n - 13) / (2 * s - 2)) * 2, a = [n - 7];
      for (let l = 1; l < s - 1; l++)
        a[l] = a[l - 1] - o;
      return a.push(6), a.reverse();
    }, e.getPositions = function(r) {
      const s = [], n = e.getRowColCoords(r), o = n.length;
      for (let a = 0; a < o; a++)
        for (let l = 0; l < o; l++)
          a === 0 && l === 0 || // top-left
          a === 0 && l === o - 1 || // bottom-left
          a === o - 1 && l === 0 || s.push([n[a], n[l]]);
      return s;
    };
  })(Xe)), Xe;
}
var et = {}, Kt;
function qr() {
  if (Kt) return et;
  Kt = 1;
  const e = le().getSymbolSize, t = 7;
  return et.getPositions = function(r) {
    const s = e(r);
    return [
      // top-left
      [0, 0],
      // top-right
      [s - t, 0],
      // bottom-left
      [0, s - t]
    ];
  }, et;
}
var tt = {}, Jt;
function Fr() {
  return Jt || (Jt = 1, (function(e) {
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
      const n = s.size;
      let o = 0, a = 0, l = 0, c = null, d = null;
      for (let p = 0; p < n; p++) {
        a = l = 0, c = d = null;
        for (let h = 0; h < n; h++) {
          let f = s.get(p, h);
          f === c ? a++ : (a >= 5 && (o += t.N1 + (a - 5)), c = f, a = 1), f = s.get(h, p), f === d ? l++ : (l >= 5 && (o += t.N1 + (l - 5)), d = f, l = 1);
        }
        a >= 5 && (o += t.N1 + (a - 5)), l >= 5 && (o += t.N1 + (l - 5));
      }
      return o;
    }, e.getPenaltyN2 = function(s) {
      const n = s.size;
      let o = 0;
      for (let a = 0; a < n - 1; a++)
        for (let l = 0; l < n - 1; l++) {
          const c = s.get(a, l) + s.get(a, l + 1) + s.get(a + 1, l) + s.get(a + 1, l + 1);
          (c === 4 || c === 0) && o++;
        }
      return o * t.N2;
    }, e.getPenaltyN3 = function(s) {
      const n = s.size;
      let o = 0, a = 0, l = 0;
      for (let c = 0; c < n; c++) {
        a = l = 0;
        for (let d = 0; d < n; d++)
          a = a << 1 & 2047 | s.get(c, d), d >= 10 && (a === 1488 || a === 93) && o++, l = l << 1 & 2047 | s.get(d, c), d >= 10 && (l === 1488 || l === 93) && o++;
      }
      return o * t.N3;
    }, e.getPenaltyN4 = function(s) {
      let n = 0;
      const o = s.data.length;
      for (let l = 0; l < o; l++) n += s.data[l];
      return Math.abs(Math.ceil(n * 100 / o / 5) - 10) * t.N4;
    };
    function i(r, s, n) {
      switch (r) {
        case e.Patterns.PATTERN000:
          return (s + n) % 2 === 0;
        case e.Patterns.PATTERN001:
          return s % 2 === 0;
        case e.Patterns.PATTERN010:
          return n % 3 === 0;
        case e.Patterns.PATTERN011:
          return (s + n) % 3 === 0;
        case e.Patterns.PATTERN100:
          return (Math.floor(s / 2) + Math.floor(n / 3)) % 2 === 0;
        case e.Patterns.PATTERN101:
          return s * n % 2 + s * n % 3 === 0;
        case e.Patterns.PATTERN110:
          return (s * n % 2 + s * n % 3) % 2 === 0;
        case e.Patterns.PATTERN111:
          return (s * n % 3 + (s + n) % 2) % 2 === 0;
        default:
          throw new Error("bad maskPattern:" + r);
      }
    }
    e.applyMask = function(s, n) {
      const o = n.size;
      for (let a = 0; a < o; a++)
        for (let l = 0; l < o; l++)
          n.isReserved(l, a) || n.xor(l, a, i(s, l, a));
    }, e.getBestMask = function(s, n) {
      const o = Object.keys(e.Patterns).length;
      let a = 0, l = 1 / 0;
      for (let c = 0; c < o; c++) {
        n(c), e.applyMask(c, s);
        const d = e.getPenaltyN1(s) + e.getPenaltyN2(s) + e.getPenaltyN3(s) + e.getPenaltyN4(s);
        e.applyMask(c, s), d < l && (l = d, a = c);
      }
      return a;
    };
  })(tt)), tt;
}
var Ie = {}, Yt;
function Ai() {
  if (Yt) return Ie;
  Yt = 1;
  const e = St(), t = [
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
  return Ie.getBlocksCount = function(s, n) {
    switch (n) {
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
  }, Ie.getTotalCodewordsCount = function(s, n) {
    switch (n) {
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
  }, Ie;
}
var it = {}, ye = {}, Zt;
function Ur() {
  if (Zt) return ye;
  Zt = 1;
  const e = new Uint8Array(512), t = new Uint8Array(256);
  return (function() {
    let r = 1;
    for (let s = 0; s < 255; s++)
      e[s] = r, t[r] = s, r <<= 1, r & 256 && (r ^= 285);
    for (let s = 255; s < 512; s++)
      e[s] = e[s - 255];
  })(), ye.log = function(r) {
    if (r < 1) throw new Error("log(" + r + ")");
    return t[r];
  }, ye.exp = function(r) {
    return e[r];
  }, ye.mul = function(r, s) {
    return r === 0 || s === 0 ? 0 : e[t[r] + t[s]];
  }, ye;
}
var Xt;
function Or() {
  return Xt || (Xt = 1, (function(e) {
    const t = Ur();
    e.mul = function(r, s) {
      const n = new Uint8Array(r.length + s.length - 1);
      for (let o = 0; o < r.length; o++)
        for (let a = 0; a < s.length; a++)
          n[o + a] ^= t.mul(r[o], s[a]);
      return n;
    }, e.mod = function(r, s) {
      let n = new Uint8Array(r);
      for (; n.length - s.length >= 0; ) {
        const o = n[0];
        for (let l = 0; l < s.length; l++)
          n[l] ^= t.mul(s[l], o);
        let a = 0;
        for (; a < n.length && n[a] === 0; ) a++;
        n = n.slice(a);
      }
      return n;
    }, e.generateECPolynomial = function(r) {
      let s = new Uint8Array([1]);
      for (let n = 0; n < r; n++)
        s = e.mul(s, new Uint8Array([1, t.exp(n)]));
      return s;
    };
  })(it)), it;
}
var rt, ei;
function zr() {
  if (ei) return rt;
  ei = 1;
  const e = Or();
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
    const n = e.mod(s, this.genPoly), o = this.degree - n.length;
    if (o > 0) {
      const a = new Uint8Array(this.degree);
      return a.set(n, o), a;
    }
    return n;
  }, rt = t, rt;
}
var st = {}, nt = {}, ot = {}, ti;
function Pi() {
  return ti || (ti = 1, ot.isValid = function(t) {
    return !isNaN(t) && t >= 1 && t <= 40;
  }), ot;
}
var G = {}, ii;
function Ci() {
  if (ii) return G;
  ii = 1;
  const e = "[0-9]+", t = "[A-Z $%*+\\-./:]+";
  let i = "(?:[u3000-u303F]|[u3040-u309F]|[u30A0-u30FF]|[uFF00-uFFEF]|[u4E00-u9FAF]|[u2605-u2606]|[u2190-u2195]|u203B|[u2010u2015u2018u2019u2025u2026u201Cu201Du2225u2260]|[u0391-u0451]|[u00A7u00A8u00B1u00B4u00D7u00F7])+";
  i = i.replace(/u/g, "\\u");
  const r = "(?:(?![A-Z0-9 $%*+\\-./:]|" + i + `)(?:.|[\r
]))+`;
  G.KANJI = new RegExp(i, "g"), G.BYTE_KANJI = new RegExp("[^A-Z0-9 $%*+\\-./:]+", "g"), G.BYTE = new RegExp(r, "g"), G.NUMERIC = new RegExp(e, "g"), G.ALPHANUMERIC = new RegExp(t, "g");
  const s = new RegExp("^" + i + "$"), n = new RegExp("^" + e + "$"), o = new RegExp("^[A-Z0-9 $%*+\\-./:]+$");
  return G.testKanji = function(l) {
    return s.test(l);
  }, G.testNumeric = function(l) {
    return n.test(l);
  }, G.testAlphanumeric = function(l) {
    return o.test(l);
  }, G;
}
var ri;
function de() {
  return ri || (ri = 1, (function(e) {
    const t = Pi(), i = Ci();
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
    }, e.getCharCountIndicator = function(n, o) {
      if (!n.ccBits) throw new Error("Invalid mode: " + n);
      if (!t.isValid(o))
        throw new Error("Invalid version: " + o);
      return o >= 1 && o < 10 ? n.ccBits[0] : o < 27 ? n.ccBits[1] : n.ccBits[2];
    }, e.getBestModeForData = function(n) {
      return i.testNumeric(n) ? e.NUMERIC : i.testAlphanumeric(n) ? e.ALPHANUMERIC : i.testKanji(n) ? e.KANJI : e.BYTE;
    }, e.toString = function(n) {
      if (n && n.id) return n.id;
      throw new Error("Invalid mode");
    }, e.isValid = function(n) {
      return n && n.bit && n.ccBits;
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
    e.from = function(n, o) {
      if (e.isValid(n))
        return n;
      try {
        return r(n);
      } catch {
        return o;
      }
    };
  })(nt)), nt;
}
var si;
function Hr() {
  return si || (si = 1, (function(e) {
    const t = le(), i = Ai(), r = St(), s = de(), n = Pi(), o = 7973, a = t.getBCHDigit(o);
    function l(h, f, w) {
      for (let j = 1; j <= 40; j++)
        if (f <= e.getCapacity(j, w, h))
          return j;
    }
    function c(h, f) {
      return s.getCharCountIndicator(h, f) + 4;
    }
    function d(h, f) {
      let w = 0;
      return h.forEach(function(j) {
        const M = c(j.mode, f);
        w += M + j.getBitsLength();
      }), w;
    }
    function p(h, f) {
      for (let w = 1; w <= 40; w++)
        if (d(h, w) <= e.getCapacity(w, f, s.MIXED))
          return w;
    }
    e.from = function(f, w) {
      return n.isValid(f) ? parseInt(f, 10) : w;
    }, e.getCapacity = function(f, w, j) {
      if (!n.isValid(f))
        throw new Error("Invalid QR Code version");
      typeof j > "u" && (j = s.BYTE);
      const M = t.getSymbolTotalCodewords(f), v = i.getTotalCodewordsCount(f, w), m = (M - v) * 8;
      if (j === s.MIXED) return m;
      const g = m - c(j, f);
      switch (j) {
        case s.NUMERIC:
          return Math.floor(g / 10 * 3);
        case s.ALPHANUMERIC:
          return Math.floor(g / 11 * 2);
        case s.KANJI:
          return Math.floor(g / 13);
        case s.BYTE:
        default:
          return Math.floor(g / 8);
      }
    }, e.getBestVersionForData = function(f, w) {
      let j;
      const M = r.from(w, r.M);
      if (Array.isArray(f)) {
        if (f.length > 1)
          return p(f, M);
        if (f.length === 0)
          return 1;
        j = f[0];
      } else
        j = f;
      return l(j.mode, j.getLength(), M);
    }, e.getEncodedBits = function(f) {
      if (!n.isValid(f) || f < 7)
        throw new Error("Invalid QR Code version");
      let w = f << 12;
      for (; t.getBCHDigit(w) - a >= 0; )
        w ^= o << t.getBCHDigit(w) - a;
      return f << 12 | w;
    };
  })(st)), st;
}
var at = {}, ni;
function Wr() {
  if (ni) return at;
  ni = 1;
  const e = le(), t = 1335, i = 21522, r = e.getBCHDigit(t);
  return at.getEncodedBits = function(n, o) {
    const a = n.bit << 3 | o;
    let l = a << 10;
    for (; e.getBCHDigit(l) - r >= 0; )
      l ^= t << e.getBCHDigit(l) - r;
    return (a << 10 | l) ^ i;
  }, at;
}
var lt = {}, dt, oi;
function Vr() {
  if (oi) return dt;
  oi = 1;
  const e = de();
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
    let s, n, o;
    for (s = 0; s + 3 <= this.data.length; s += 3)
      n = this.data.substr(s, 3), o = parseInt(n, 10), r.put(o, 10);
    const a = this.data.length - s;
    a > 0 && (n = this.data.substr(s), o = parseInt(n, 10), r.put(o, a * 3 + 1));
  }, dt = t, dt;
}
var ct, ai;
function Gr() {
  if (ai) return ct;
  ai = 1;
  const e = de(), t = [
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
    let n;
    for (n = 0; n + 2 <= this.data.length; n += 2) {
      let o = t.indexOf(this.data[n]) * 45;
      o += t.indexOf(this.data[n + 1]), s.put(o, 11);
    }
    this.data.length % 2 && s.put(t.indexOf(this.data[n]), 6);
  }, ct = i, ct;
}
var ut, li;
function Qr() {
  if (li) return ut;
  li = 1;
  const e = de();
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
  }, ut = t, ut;
}
var pt, di;
function Kr() {
  if (di) return pt;
  di = 1;
  const e = de(), t = le();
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
      let n = t.toSJIS(this.data[s]);
      if (n >= 33088 && n <= 40956)
        n -= 33088;
      else if (n >= 57408 && n <= 60351)
        n -= 49472;
      else
        throw new Error(
          "Invalid SJIS character: " + this.data[s] + `
Make sure your charset is UTF-8`
        );
      n = (n >>> 8 & 255) * 192 + (n & 255), r.put(n, 13);
    }
  }, pt = i, pt;
}
var ht = { exports: {} }, ci;
function Jr() {
  return ci || (ci = 1, (function(e) {
    var t = {
      single_source_shortest_paths: function(i, r, s) {
        var n = {}, o = {};
        o[r] = 0;
        var a = t.PriorityQueue.make();
        a.push(r, 0);
        for (var l, c, d, p, h, f, w, j, M; !a.empty(); ) {
          l = a.pop(), c = l.value, p = l.cost, h = i[c] || {};
          for (d in h)
            h.hasOwnProperty(d) && (f = h[d], w = p + f, j = o[d], M = typeof o[d] > "u", (M || j > w) && (o[d] = w, a.push(d, w), n[d] = c));
        }
        if (typeof s < "u" && typeof o[s] > "u") {
          var v = ["Could not find a path from ", r, " to ", s, "."].join("");
          throw new Error(v);
        }
        return n;
      },
      extract_shortest_path_from_predecessor_list: function(i, r) {
        for (var s = [], n = r; n; )
          s.push(n), i[n], n = i[n];
        return s.reverse(), s;
      },
      find_path: function(i, r, s) {
        var n = t.single_source_shortest_paths(i, r, s);
        return t.extract_shortest_path_from_predecessor_list(
          n,
          s
        );
      },
      /**
       * A very naive priority queue implementation.
       */
      PriorityQueue: {
        make: function(i) {
          var r = t.PriorityQueue, s = {}, n;
          i = i || {};
          for (n in r)
            r.hasOwnProperty(n) && (s[n] = r[n]);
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
  })(ht)), ht.exports;
}
var ui;
function Yr() {
  return ui || (ui = 1, (function(e) {
    const t = de(), i = Vr(), r = Gr(), s = Qr(), n = Kr(), o = Ci(), a = le(), l = Jr();
    function c(v) {
      return unescape(encodeURIComponent(v)).length;
    }
    function d(v, m, g) {
      const C = [];
      let U;
      for (; (U = v.exec(g)) !== null; )
        C.push({
          data: U[0],
          index: U.index,
          mode: m,
          length: U[0].length
        });
      return C;
    }
    function p(v) {
      const m = d(o.NUMERIC, t.NUMERIC, v), g = d(o.ALPHANUMERIC, t.ALPHANUMERIC, v);
      let C, U;
      return a.isKanjiModeEnabled() ? (C = d(o.BYTE, t.BYTE, v), U = d(o.KANJI, t.KANJI, v)) : (C = d(o.BYTE_KANJI, t.BYTE, v), U = []), m.concat(g, C, U).sort(function(A, T) {
        return A.index - T.index;
      }).map(function(A) {
        return {
          data: A.data,
          mode: A.mode,
          length: A.length
        };
      });
    }
    function h(v, m) {
      switch (m) {
        case t.NUMERIC:
          return i.getBitsLength(v);
        case t.ALPHANUMERIC:
          return r.getBitsLength(v);
        case t.KANJI:
          return n.getBitsLength(v);
        case t.BYTE:
          return s.getBitsLength(v);
      }
    }
    function f(v) {
      return v.reduce(function(m, g) {
        const C = m.length - 1 >= 0 ? m[m.length - 1] : null;
        return C && C.mode === g.mode ? (m[m.length - 1].data += g.data, m) : (m.push(g), m);
      }, []);
    }
    function w(v) {
      const m = [];
      for (let g = 0; g < v.length; g++) {
        const C = v[g];
        switch (C.mode) {
          case t.NUMERIC:
            m.push([
              C,
              { data: C.data, mode: t.ALPHANUMERIC, length: C.length },
              { data: C.data, mode: t.BYTE, length: C.length }
            ]);
            break;
          case t.ALPHANUMERIC:
            m.push([
              C,
              { data: C.data, mode: t.BYTE, length: C.length }
            ]);
            break;
          case t.KANJI:
            m.push([
              C,
              { data: C.data, mode: t.BYTE, length: c(C.data) }
            ]);
            break;
          case t.BYTE:
            m.push([
              { data: C.data, mode: t.BYTE, length: c(C.data) }
            ]);
        }
      }
      return m;
    }
    function j(v, m) {
      const g = {}, C = { start: {} };
      let U = ["start"];
      for (let y = 0; y < v.length; y++) {
        const A = v[y], T = [];
        for (let _ = 0; _ < A.length; _++) {
          const E = A[_], $ = "" + y + _;
          T.push($), g[$] = { node: E, lastCount: 0 }, C[$] = {};
          for (let P = 0; P < U.length; P++) {
            const S = U[P];
            g[S] && g[S].node.mode === E.mode ? (C[S][$] = h(g[S].lastCount + E.length, E.mode) - h(g[S].lastCount, E.mode), g[S].lastCount += E.length) : (g[S] && (g[S].lastCount = E.length), C[S][$] = h(E.length, E.mode) + 4 + t.getCharCountIndicator(E.mode, m));
          }
        }
        U = T;
      }
      for (let y = 0; y < U.length; y++)
        C[U[y]].end = 0;
      return { map: C, table: g };
    }
    function M(v, m) {
      let g;
      const C = t.getBestModeForData(v);
      if (g = t.from(m, C), g !== t.BYTE && g.bit < C.bit)
        throw new Error('"' + v + '" cannot be encoded with mode ' + t.toString(g) + `.
 Suggested mode is: ` + t.toString(C));
      switch (g === t.KANJI && !a.isKanjiModeEnabled() && (g = t.BYTE), g) {
        case t.NUMERIC:
          return new i(v);
        case t.ALPHANUMERIC:
          return new r(v);
        case t.KANJI:
          return new n(v);
        case t.BYTE:
          return new s(v);
      }
    }
    e.fromArray = function(m) {
      return m.reduce(function(g, C) {
        return typeof C == "string" ? g.push(M(C, null)) : C.data && g.push(M(C.data, C.mode)), g;
      }, []);
    }, e.fromString = function(m, g) {
      const C = p(m, a.isKanjiModeEnabled()), U = w(C), y = j(U, g), A = l.find_path(y.map, "start", "end"), T = [];
      for (let _ = 1; _ < A.length - 1; _++)
        T.push(y.table[A[_]].node);
      return e.fromArray(f(T));
    }, e.rawSplit = function(m) {
      return e.fromArray(
        p(m, a.isKanjiModeEnabled())
      );
    };
  })(lt)), lt;
}
var pi;
function Zr() {
  if (pi) return Ke;
  pi = 1;
  const e = le(), t = St(), i = Dr(), r = Rr(), s = Nr(), n = qr(), o = Fr(), a = Ai(), l = zr(), c = Hr(), d = Wr(), p = de(), h = Yr();
  function f(y, A) {
    const T = y.size, _ = n.getPositions(A);
    for (let E = 0; E < _.length; E++) {
      const $ = _[E][0], P = _[E][1];
      for (let S = -1; S <= 7; S++)
        if (!($ + S <= -1 || T <= $ + S))
          for (let B = -1; B <= 7; B++)
            P + B <= -1 || T <= P + B || (S >= 0 && S <= 6 && (B === 0 || B === 6) || B >= 0 && B <= 6 && (S === 0 || S === 6) || S >= 2 && S <= 4 && B >= 2 && B <= 4 ? y.set($ + S, P + B, !0, !0) : y.set($ + S, P + B, !1, !0));
    }
  }
  function w(y) {
    const A = y.size;
    for (let T = 8; T < A - 8; T++) {
      const _ = T % 2 === 0;
      y.set(T, 6, _, !0), y.set(6, T, _, !0);
    }
  }
  function j(y, A) {
    const T = s.getPositions(A);
    for (let _ = 0; _ < T.length; _++) {
      const E = T[_][0], $ = T[_][1];
      for (let P = -2; P <= 2; P++)
        for (let S = -2; S <= 2; S++)
          P === -2 || P === 2 || S === -2 || S === 2 || P === 0 && S === 0 ? y.set(E + P, $ + S, !0, !0) : y.set(E + P, $ + S, !1, !0);
    }
  }
  function M(y, A) {
    const T = y.size, _ = c.getEncodedBits(A);
    let E, $, P;
    for (let S = 0; S < 18; S++)
      E = Math.floor(S / 3), $ = S % 3 + T - 8 - 3, P = (_ >> S & 1) === 1, y.set(E, $, P, !0), y.set($, E, P, !0);
  }
  function v(y, A, T) {
    const _ = y.size, E = d.getEncodedBits(A, T);
    let $, P;
    for ($ = 0; $ < 15; $++)
      P = (E >> $ & 1) === 1, $ < 6 ? y.set($, 8, P, !0) : $ < 8 ? y.set($ + 1, 8, P, !0) : y.set(_ - 15 + $, 8, P, !0), $ < 8 ? y.set(8, _ - $ - 1, P, !0) : $ < 9 ? y.set(8, 15 - $ - 1 + 1, P, !0) : y.set(8, 15 - $ - 1, P, !0);
    y.set(_ - 8, 8, 1, !0);
  }
  function m(y, A) {
    const T = y.size;
    let _ = -1, E = T - 1, $ = 7, P = 0;
    for (let S = T - 1; S > 0; S -= 2)
      for (S === 6 && S--; ; ) {
        for (let B = 0; B < 2; B++)
          if (!y.isReserved(E, S - B)) {
            let te = !1;
            P < A.length && (te = (A[P] >>> $ & 1) === 1), y.set(E, S - B, te), $--, $ === -1 && (P++, $ = 7);
          }
        if (E += _, E < 0 || T <= E) {
          E -= _, _ = -_;
          break;
        }
      }
  }
  function g(y, A, T) {
    const _ = new i();
    T.forEach(function(B) {
      _.put(B.mode.bit, 4), _.put(B.getLength(), p.getCharCountIndicator(B.mode, y)), B.write(_);
    });
    const E = e.getSymbolTotalCodewords(y), $ = a.getTotalCodewordsCount(y, A), P = (E - $) * 8;
    for (_.getLengthInBits() + 4 <= P && _.put(0, 4); _.getLengthInBits() % 8 !== 0; )
      _.putBit(0);
    const S = (P - _.getLengthInBits()) / 8;
    for (let B = 0; B < S; B++)
      _.put(B % 2 ? 17 : 236, 8);
    return C(_, y, A);
  }
  function C(y, A, T) {
    const _ = e.getSymbolTotalCodewords(A), E = a.getTotalCodewordsCount(A, T), $ = _ - E, P = a.getBlocksCount(A, T), S = _ % P, B = P - S, te = Math.floor(_ / P), ve = Math.floor($ / P), Ei = ve + 1, Tt = te - ve, Bi = new l(Tt);
    let ze = 0;
    const je = new Array(P), At = new Array(P);
    let He = 0;
    const Li = new Uint8Array(y.buffer);
    for (let ce = 0; ce < P; ce++) {
      const Ve = ce < B ? ve : Ei;
      je[ce] = Li.slice(ze, ze + Ve), At[ce] = Bi.encode(je[ce]), ze += Ve, He = Math.max(He, Ve);
    }
    const We = new Uint8Array(_);
    let Pt = 0, K, J;
    for (K = 0; K < He; K++)
      for (J = 0; J < P; J++)
        K < je[J].length && (We[Pt++] = je[J][K]);
    for (K = 0; K < Tt; K++)
      for (J = 0; J < P; J++)
        We[Pt++] = At[J][K];
    return We;
  }
  function U(y, A, T, _) {
    let E;
    if (Array.isArray(y))
      E = h.fromArray(y);
    else if (typeof y == "string") {
      let te = A;
      if (!te) {
        const ve = h.rawSplit(y);
        te = c.getBestVersionForData(ve, T);
      }
      E = h.fromString(y, te || 40);
    } else
      throw new Error("Invalid data");
    const $ = c.getBestVersionForData(E, T);
    if (!$)
      throw new Error("The amount of data is too big to be stored in a QR Code");
    if (!A)
      A = $;
    else if (A < $)
      throw new Error(
        `
The chosen QR Code version cannot contain this amount of data.
Minimum version required to store current data is: ` + $ + `.
`
      );
    const P = g(A, T, E), S = e.getSymbolSize(A), B = new r(S);
    return f(B, A), w(B), j(B, A), v(B, T, 0), A >= 7 && M(B, A), m(B, P), isNaN(_) && (_ = o.getBestMask(
      B,
      v.bind(null, B, T)
    )), o.applyMask(_, B), v(B, T, _), {
      modules: B,
      version: A,
      errorCorrectionLevel: T,
      maskPattern: _,
      segments: E
    };
  }
  return Ke.create = function(A, T) {
    if (typeof A > "u" || A === "")
      throw new Error("No input text");
    let _ = t.M, E, $;
    return typeof T < "u" && (_ = t.from(T.errorCorrectionLevel, t.M), E = c.from(T.version), $ = o.from(T.maskPattern), T.toSJISFunc && e.setToSJISFunction(T.toSJISFunc)), U(A, E, _, $);
  }, Ke;
}
var ft = {}, gt = {}, hi;
function ji() {
  return hi || (hi = 1, (function(e) {
    function t(i) {
      if (typeof i == "number" && (i = i.toString()), typeof i != "string")
        throw new Error("Color should be defined as hex string");
      let r = i.slice().replace("#", "").split("");
      if (r.length < 3 || r.length === 5 || r.length > 8)
        throw new Error("Invalid hex color: " + i);
      (r.length === 3 || r.length === 4) && (r = Array.prototype.concat.apply([], r.map(function(n) {
        return [n, n];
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
      const s = typeof r.margin > "u" || r.margin === null || r.margin < 0 ? 4 : r.margin, n = r.width && r.width >= 21 ? r.width : void 0, o = r.scale || 4;
      return {
        width: n,
        scale: n ? 4 : o,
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
      const n = e.getScale(r, s);
      return Math.floor((r + s.margin * 2) * n);
    }, e.qrToImageData = function(r, s, n) {
      const o = s.modules.size, a = s.modules.data, l = e.getScale(o, n), c = Math.floor((o + n.margin * 2) * l), d = n.margin * l, p = [n.color.light, n.color.dark];
      for (let h = 0; h < c; h++)
        for (let f = 0; f < c; f++) {
          let w = (h * c + f) * 4, j = n.color.light;
          if (h >= d && f >= d && h < c - d && f < c - d) {
            const M = Math.floor((h - d) / l), v = Math.floor((f - d) / l);
            j = p[a[M * o + v] ? 1 : 0];
          }
          r[w++] = j.r, r[w++] = j.g, r[w++] = j.b, r[w] = j.a;
        }
    };
  })(gt)), gt;
}
var fi;
function Xr() {
  return fi || (fi = 1, (function(e) {
    const t = ji();
    function i(s, n, o) {
      s.clearRect(0, 0, n.width, n.height), n.style || (n.style = {}), n.height = o, n.width = o, n.style.height = o + "px", n.style.width = o + "px";
    }
    function r() {
      try {
        return document.createElement("canvas");
      } catch {
        throw new Error("You need to specify a canvas element");
      }
    }
    e.render = function(n, o, a) {
      let l = a, c = o;
      typeof l > "u" && (!o || !o.getContext) && (l = o, o = void 0), o || (c = r()), l = t.getOptions(l);
      const d = t.getImageWidth(n.modules.size, l), p = c.getContext("2d"), h = p.createImageData(d, d);
      return t.qrToImageData(h.data, n, l), i(p, c, d), p.putImageData(h, 0, 0), c;
    }, e.renderToDataURL = function(n, o, a) {
      let l = a;
      typeof l > "u" && (!o || !o.getContext) && (l = o, o = void 0), l || (l = {});
      const c = e.render(n, o, l), d = l.type || "image/png", p = l.rendererOpts || {};
      return c.toDataURL(d, p.quality);
    };
  })(ft)), ft;
}
var bt = {}, gi;
function es() {
  if (gi) return bt;
  gi = 1;
  const e = ji();
  function t(s, n) {
    const o = s.a / 255, a = n + '="' + s.hex + '"';
    return o < 1 ? a + " " + n + '-opacity="' + o.toFixed(2).slice(1) + '"' : a;
  }
  function i(s, n, o) {
    let a = s + n;
    return typeof o < "u" && (a += " " + o), a;
  }
  function r(s, n, o) {
    let a = "", l = 0, c = !1, d = 0;
    for (let p = 0; p < s.length; p++) {
      const h = Math.floor(p % n), f = Math.floor(p / n);
      !h && !c && (c = !0), s[p] ? (d++, p > 0 && h > 0 && s[p - 1] || (a += c ? i("M", h + o, 0.5 + f + o) : i("m", l, 0), l = 0, c = !1), h + 1 < n && s[p + 1] || (a += i("h", d), d = 0)) : l++;
    }
    return a;
  }
  return bt.render = function(n, o, a) {
    const l = e.getOptions(o), c = n.modules.size, d = n.modules.data, p = c + l.margin * 2, h = l.color.light.a ? "<path " + t(l.color.light, "fill") + ' d="M0 0h' + p + "v" + p + 'H0z"/>' : "", f = "<path " + t(l.color.dark, "stroke") + ' d="' + r(d, c, l.margin) + '"/>', w = 'viewBox="0 0 ' + p + " " + p + '"', M = '<svg xmlns="http://www.w3.org/2000/svg" ' + (l.width ? 'width="' + l.width + '" height="' + l.width + '" ' : "") + w + ' shape-rendering="crispEdges">' + h + f + `</svg>
`;
    return typeof a == "function" && a(null, M), M;
  }, bt;
}
var bi;
function ts() {
  if (bi) return he;
  bi = 1;
  const e = Ir(), t = Zr(), i = Xr(), r = es();
  function s(n, o, a, l, c) {
    const d = [].slice.call(arguments, 1), p = d.length, h = typeof d[p - 1] == "function";
    if (!h && !e())
      throw new Error("Callback required as last argument");
    if (h) {
      if (p < 2)
        throw new Error("Too few arguments provided");
      p === 2 ? (c = a, a = o, o = l = void 0) : p === 3 && (o.getContext && typeof c > "u" ? (c = l, l = void 0) : (c = l, l = a, a = o, o = void 0));
    } else {
      if (p < 1)
        throw new Error("Too few arguments provided");
      return p === 1 ? (a = o, o = l = void 0) : p === 2 && !o.getContext && (l = a, a = o, o = void 0), new Promise(function(f, w) {
        try {
          const j = t.create(a, l);
          f(n(j, o, l));
        } catch (j) {
          w(j);
        }
      });
    }
    try {
      const f = t.create(a, l);
      c(null, n(f, o, l));
    } catch (f) {
      c(f);
    }
  }
  return he.create = t.create, he.toCanvas = s.bind(null, i.render), he.toDataURL = s.bind(null, i.renderToDataURL), he.toString = s.bind(null, function(n, o, a) {
    return r.render(n, a);
  }), he;
}
var is = ts();
const rs = /* @__PURE__ */ Mr(is);
function ss(e) {
  const t = String(e || "");
  if (!t) return "";
  const r = rs.create(t, { errorCorrectionLevel: "M" }).modules, s = r.size, n = 2, o = s + n * 2, a = [];
  for (let l = 0; l < s; l += 1)
    for (let c = 0; c < s; c += 1)
      r.get(c, l) && a.push(`M${c + n},${l + n}h1v1h-1z`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${o} ${o}" shape-rendering="crispEdges" role="img" aria-label="QR Code"><rect width="${o}" height="${o}" fill="#ffffff"/><path d="${a.join("")}" fill="#080a0e"/></svg>`;
}
var ns = Object.defineProperty, os = Object.getOwnPropertyDescriptor, ee = (e, t, i, r) => {
  for (var s = r > 1 ? void 0 : r ? os(t, i) : t, n = e.length - 1, o; n >= 0; n--)
    (o = e[n]) && (s = (r ? o(t, i, s) : o(s)) || s);
  return r && s && ns(t, i, s), s;
};
let V = class extends Q {
  constructor() {
    super(...arguments), this.lang = "de", this.haOrigin = "", this.pwaContext = null, this.initialTab = "session", this._tab = "session", this._copied = !1, this._fullscreenQr = !1;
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
    const e = I(this.lang).guestHost;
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
    const r = I(this.lang).guestHost, s = this.guest;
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
        <div class="qr-box">${Ot(i)}</div>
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
            @change=${(n) => this._emitConfig({ party_name: n.target.value })}
          />
        </div>
        <div class="field">
          <label for="guest-expire">${r.autoExpireLabel}</label>
          <select
            id="guest-expire"
            .value=${String(s.auto_expire_hours)}
            @change=${(n) => this._emitConfig({
      auto_expire_hours: Number(n.target.value)
    })}
          >
            <option value="0">${r.expireOff}</option>
            ${[4, 8, 12, 24].map(
      (n) => u`<option value=${String(n)}>${r.expireHours(n)}</option>`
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
          @change=${(n) => this._emitConfig({ public_ha_url: n.target.value })}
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
    const e = I(this.lang).guestHost, t = this.guest, i = [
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
    const e = I(this.lang).guestHost, t = this.guest.inbox ?? [];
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
  _renderPwaTab() {
    const e = I(this.lang).guestHost, t = this.guest.resolved_public_ha_url || this.guest.public_ha_url || this.haOrigin, i = vr(t), r = this.haOrigin ? `${this.haOrigin.replace(/\/+$/, "")}/ma-dj-app/` : "/ma-dj-app/";
    return u`
      <div class="pwa-card">
        <h3>${e.pwaTitle}</h3>
        <div class="hint" style="font-size:13px;">${e.pwaDesc}</div>
        <div class="actions-row">
          <a class="action-btn primary" href=${i} target="_blank" rel="noopener">
            🚀 ${e.pwaOpenHosted}
          </a>
          ${this.pwaContext?.canPromptInstall ? u`
                <button
                  type="button"
                  class="action-btn green"
                  @click=${() => void this.pwaContext?.promptInstall?.()}
                >
                  ⬇️ ${e.pwaInstallBtn}
                </button>
              ` : b}
          ${this.pwaContext?.logoutOAuth ? u`
                <button
                  type="button"
                  class="action-btn danger"
                  @click=${() => void this.pwaContext?.logoutOAuth?.()}
                >
                  ${e.pwaLogout}
                </button>
              ` : b}
        </div>
        ${this.pwaContext?.isIos && !this.pwaContext.isStandalone ? u`<div class="hint">${e.pwaIosHint}</div>` : b}
        <div class="hint">
          <a href=${r} target="_blank" rel="noopener" style="color:var(--dj-deck-a);">
            ${e.pwaLocalLink}
          </a>
        </div>
      </div>
    `;
  }
  render() {
    const e = I(this.lang).guestHost, t = this.guest, i = t.resolved_public_ha_url || t.public_ha_url || "", r = mr(t.party_token, i), s = this.haOrigin ? _r(t.party_token, this.haOrigin) : "", n = ss(r), o = t.inbox?.length ?? 0;
    return this._fullscreenQr ? u`
        <div class="fullscreen-qr" role="dialog" aria-modal="true">
          <h2>${t.party_name}</h2>
          <div class="fullscreen-qr-box">${Ot(n)}</div>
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
        @click=${(a) => a.stopPropagation()}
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
            ${o > 0 ? u`<span class="inbox-badge">${o}</span>` : b}
          </button>
          <button
            class="tab-btn ${this._tab === "pwa" ? "active" : ""}"
            @click=${() => this._tab = "pwa"}
          >
            ${e.tabPwa}
          </button>
        </div>

        <div class="modal-body">
          ${this._tab === "session" ? this._renderSessionTab(r, s, n) : this._tab === "permissions" ? this._renderPermissionsTab() : this._tab === "inbox" ? this._renderInboxTab() : this._renderPwaTab()}
        </div>
      </div>
    `;
  }
};
V.styles = [
  _e,
  be`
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
ee([
  k({ type: String })
], V.prototype, "lang", 2);
ee([
  k({ type: Object })
], V.prototype, "guest", 2);
ee([
  k({ type: String })
], V.prototype, "haOrigin", 2);
ee([
  k({ type: Object })
], V.prototype, "pwaContext", 2);
ee([
  k({ type: String })
], V.prototype, "initialTab", 2);
ee([
  x()
], V.prototype, "_tab", 2);
ee([
  x()
], V.prototype, "_copied", 2);
ee([
  x()
], V.prototype, "_fullscreenQr", 2);
V = ee([
  me("ma-dj-guest-modal")
], V);
var as = Object.defineProperty, ls = Object.getOwnPropertyDescriptor, D = (e, t, i, r) => {
  for (var s = r > 1 ? void 0 : r ? ls(t, i) : t, n = e.length - 1, o; n >= 0; n--)
    (o = e[n]) && (s = (r ? o(t, i, s) : o(s)) || s);
  return r && s && as(t, i, s), s;
};
const mi = {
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
}, ke = 3600, _i = 12e4;
let L = class extends Q {
  constructor() {
    super(...arguments), this.narrow = !1, this._state = null, this._guestModalOpen = !1, this._guestModalTab = "session", this._guestDeckBToast = null, this._wsError = null, this._nowMs = Date.now(), this._manualDeckBId = null, this._cuePosition = null, this._signedImages = {}, this._previewSignedUrl = null, this._previewSignedExpiresAt = 0, this._previewForUri = null, this._previewWindowStart = 0, this._previewRequestToken = 0, this._waveform = null, this._waveformForUri = null, this._searchResults = [], this._playlists = [], this._browseFolders = [], this._browseBreadcrumbs = [], this._radioGenres = [], this._radioProviderId = null, this._loadingSearch = !1, this._activeTransition = null, this._transitionPending = !1, this._transitionAcceptedLock = !1, this._transitionFeedback = null, this._unsubState = null, this._tickInterval = null, this._acceptLockTimer = null, this._feedbackTimer = null, this._subscribing = !1, this._signingImages = /* @__PURE__ */ new Set(), this._previewSignSeq = 0, this._seenGuestDeckBNoticeId = null, this._guestToastTimer = null, this._onWakeResume = () => {
      document.hidden || this.hass?.connection && !this._unsubState && !this._subscribing && this._ensureSubscribed();
    };
  }
  get _lang() {
    const e = typeof navigator < "u" ? navigator.language : void 0;
    return ar(this.hass?.language ?? this.hass?.locale?.language, e);
  }
  connectedCallback() {
    super.connectedCallback(), this._tickInterval = window.setInterval(() => {
      const e = Date.now();
      this._nowMs = e, this._activeTransition && e > this._activeTransition.startedAtMs + this._activeTransition.durationSec * 1e3 + 2500 && (this._activeTransition = null);
    }, 250), window.addEventListener("online", this._onWakeResume), document.addEventListener("visibilitychange", this._onWakeResume), this._ensureSubscribed();
  }
  disconnectedCallback() {
    window.removeEventListener("online", this._onWakeResume), document.removeEventListener("visibilitychange", this._onWakeResume), this._tickInterval !== null && (window.clearInterval(this._tickInterval), this._tickInterval = null), this._acceptLockTimer !== null && (window.clearTimeout(this._acceptLockTimer), this._acceptLockTimer = null), this._feedbackTimer !== null && (window.clearTimeout(this._feedbackTimer), this._feedbackTimer = null), this._guestToastTimer !== null && (window.clearTimeout(this._guestToastTimer), this._guestToastTimer = null), this._unsubState && (this._unsubState(), this._unsubState = null), super.disconnectedCallback();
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
      const t = Le(this._state, this._manualDeckBId);
      t && t.uri !== this._waveformForUri && (this._waveformForUri = t.uri, this._waveform = null, !t.is_live && t.is_seekable && this._fetchWaveform(t)), t && t.uri !== this._previewForUri && (this._previewSignedUrl = null, this._previewSignedExpiresAt = 0, this._previewWindowStart = 0, this._previewForUri = t.uri, t.can_preview !== !1 && this._presignPreviewForTrack(t, 0, xe));
    }
  }
  async _ensureSubscribed() {
    if (!(!this.hass?.connection || this._subscribing || this._unsubState)) {
      this._subscribing = !0, this._wsError = null;
      try {
        this._unsubState = await this.hass.connection.subscribeMessage(
          (e) => {
            this._state = e, this._wsError = null;
            const t = this._manualDeckBId, i = e.selected_deck_b_id ?? null;
            i !== t && (this._manualDeckBId = i, this._cuePosition = null), this._manualDeckBId && e.deck_a?.queue_item_id === this._manualDeckBId && (this._manualDeckBId = null, this._cuePosition = null);
            const r = e.guest?.guest_deck_b_notice;
            r && r.id && r.id !== this._seenGuestDeckBNoticeId && (this._seenGuestDeckBNoticeId = r.id, r.queue_item_id && !e.guest?.deck_b_locked && (this._manualDeckBId = r.queue_item_id, this._cuePosition = null), this._guestDeckBToast = I(this._lang).guestHost.guestLoadedDeckBToast(
              r.title || "Track"
            ), this._guestToastTimer !== null && window.clearTimeout(this._guestToastTimer), this._guestToastTimer = window.setTimeout(() => {
              this._guestDeckBToast = null, this._guestToastTimer = null;
            }, 6e3));
          },
          { type: "ma_dj/subscribe_state" }
        );
      } catch (e) {
        this._wsError = I(this._lang).errors.wsFailed(String(e));
      } finally {
        this._subscribing = !1;
      }
    }
  }
  _prefixProxyUrl(e) {
    return e.startsWith("/api/ma_dj/") && this.pwaContext?.mode === "hosted" && this.pwaContext.haBaseUrl ? `${this.pwaContext.haBaseUrl.replace(/\/+$/, "")}${e}` : e;
  }
  async _signPath(e, t = ke) {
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
    const t = Le(this._state, this._manualDeckBId);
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
      s && i < s.expiresAt - _i || (this._signingImages.add(r), this._signPath(r, ke).then((n) => {
        n && (this._signedImages = {
          ...this._signedImages,
          [r]: {
            url: n,
            expiresAt: Date.now() + ke * 1e3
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
  async _presignPreviewForTrack(e, t = 0, i = xe) {
    if (!e.uri || !this.hass?.callWS || e.can_preview === !1) return;
    const r = !!(e.is_live || e.media_type === "radio"), s = r ? 0 : Math.max(0, Math.floor(t)), n = r ? 600 : Math.max(5, Math.min(45, Math.round(i)));
    this._previewSignSeq += 1;
    const o = this._previewSignSeq, a = {
      uri: e.uri,
      start: s,
      duration: n
    };
    r && (a.live = 1), e.provider && (a.provider = e.provider), e.item_id && (a.item_id = e.item_id);
    const l = `/api/ma_dj/preview?b64=${wr(JSON.stringify(a))}`, c = await this._signPath(l, ke);
    if (!(o !== this._previewSignSeq || this._previewForUri !== e.uri)) {
      if (!c) {
        this._previewSignedUrl = null, this._previewSignedExpiresAt = 0;
        return;
      }
      this._previewSignedUrl = c, this._previewWindowStart = s, this._previewSignedExpiresAt = Date.now() + ke * 1e3 - _i, this._previewRequestToken += 1;
    }
  }
  async _onRequestPreview(e) {
    const t = e.detail, i = "track" in t, r = i ? t.track : t, s = i ? t.start : 0, n = i ? t.duration ?? xe : xe;
    this._previewForUri = r.uri, await this._presignPreviewForTrack(r, s, n), this._previewSignedUrl || (this._wsError = I(this._lang).errors.previewSignFailed);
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
        this._wsError = I(this._lang).errors.seekFailed(String(i));
      }
  }
  async _onConfigChange(e) {
    if (this.hass?.callWS)
      try {
        await this.hass.callWS({ type: "ma_dj/set_config", values: e });
      } catch (t) {
        this._wsError = I(this._lang).errors.configSaveFailed(String(t));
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
        this._wsError = I(this._lang).errors.enableCrossfadeFailed(String(t));
      }
  }
  async _onTriggerTransition() {
    const e = this._state?.selected_queue_id, t = this._state?.deck_a ?? null, i = Le(this._state, this._manualDeckBId);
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
        const n = this._state?.config ?? mi, o = !!i.is_live, a = o || !!t.is_live, l = !n.dj_adaptive_transitions && n.dj_transition_preset === "quick_cut" ? 2 : a ? Math.min(n.crossfade_duration, 6) : n.crossfade_duration;
        this._activeTransition = {
          targetQueueItemId: i.queue_item_id,
          targetTitle: i.title,
          startedAtMs: Date.now(),
          durationSec: l,
          isLiveTarget: o
        }, this._manualDeckBId = null, this._cuePosition = null, this._setAcceptedLock();
      } else s?.status === "hard_cut" ? (this._activeTransition = null, this._manualDeckBId = null, this._cuePosition = null, this._setAcceptedLock(), this._showTransitionFeedback({
        status: "hard_cut",
        kind: "info",
        message: I(this._lang).mixer.hardCutStarted(i.title)
      })) : this._showTransitionFeedback(fr(s?.status, this._lang));
    } catch {
      this._showTransitionFeedback({
        status: "error",
        kind: "error",
        message: I(this._lang).errors.transitionCommandFailed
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
    const t = e.detail.queue_item_id;
    this._manualDeckBId = t, this._cuePosition = null, this._clearTransitionFeedback(), this.hass?.callWS?.({
      type: "ma_dj/set_deck_b",
      queue_item_id: t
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
    !t || !this.hass?.callWS || (this._manualDeckBId === e.detail.queue_item_id && (this._manualDeckBId = null, this._cuePosition = null), await this.hass.callWS({
      type: "ma_dj/queue_action",
      action: "remove",
      queue_id: t,
      queue_item_id: e.detail.queue_item_id
    }));
  }
  async _onSearchTracks(e) {
    if (!this.hass?.callWS) return;
    const t = e.detail, i = typeof t == "string" ? t : t.query, r = typeof t == "string" ? ["track", "radio"] : t.mediaTypes, s = typeof t == "string" ? [] : t.providers;
    this._browseFolders = [], this._browseBreadcrumbs = [], this._loadingSearch = !0;
    try {
      const n = {
        type: "ma_dj/queue_action",
        action: "search",
        query: i,
        media_types: r,
        limit: 30
      };
      s.length > 0 && (n.providers = s);
      const o = await this.hass.callWS(n);
      this._searchResults = o?.tracks ?? [], this._signVisibleImages();
    } finally {
      this._loadingSearch = !1;
    }
  }
  async _onLoadLibraryRadios() {
    if (this.hass?.callWS) {
      this._browseFolders = [], this._browseBreadcrumbs = [], this._loadingSearch = !0;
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
    const { path: t, label: i, reset: r } = e.detail;
    this._loadingSearch = !0;
    try {
      const s = await this.hass.callWS({
        type: "ma_dj/queue_action",
        action: "browse",
        path: t,
        limit: 100
      });
      this._browseFolders = s?.folders ?? [], this._searchResults = s?.tracks ?? [], r ? this._browseBreadcrumbs = [{ label: i, path: t }] : this._browseBreadcrumbs = [...this._browseBreadcrumbs, { label: i, path: t }], this._signVisibleImages();
    } finally {
      this._loadingSearch = !1;
    }
  }
  async _onBrowseBack() {
    if (this._browseBreadcrumbs.length <= 1) {
      this._browseFolders = [], this._browseBreadcrumbs = [], this._searchResults = [];
      return;
    }
    const e = this._browseBreadcrumbs.slice(0, -1), t = e[e.length - 1];
    this._browseBreadcrumbs = e.slice(0, -1), await this._onBrowsePath(
      new CustomEvent("browse-path", {
        detail: { path: t.path, label: t.label, reset: !1 }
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
      r && (this._browseFolders = [], this._browseBreadcrumbs = [
        ...this._browseBreadcrumbs,
        { label: i, path: t.uri }
      ]), this._searchResults = s?.tracks ?? [], this._signVisibleImages();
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
        this._browseFolders = [], this._browseBreadcrumbs = [
          ...this._browseBreadcrumbs,
          { label: t.title, path: t.uri }
        ], this._searchResults = i?.tracks ?? [], this._signVisibleImages();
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
    i?.queue_item_id && (this._manualDeckBId = i.queue_item_id, this._cuePosition = null, this.hass.callWS({
      type: "ma_dj/set_deck_b",
      queue_item_id: i.queue_item_id
    }));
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
  _openGuestModal(e = "session") {
    this._guestModalTab = e, this._guestModalOpen = !0;
  }
  async _onGuestConfigChange(e) {
    if (this.hass?.callWS)
      try {
        await this.hass.callWS({ type: "ma_dj/guest_config_set", values: e.detail });
      } catch (t) {
        this._wsError = I(this._lang).errors.configSaveFailed(String(t));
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
    const e = this._lang, t = I(e), i = this._state, r = i?.config ?? mi, s = i?.players ?? [], n = s.find((m) => m.queue_id === i?.selected_queue_id) ?? null, o = i?.deck_a ?? null, a = Le(i, this._manualDeckBId), l = this._resolveSafeImageUrl(o?.image_url), c = this._resolveSafeImageUrl(a?.image_url), d = this._previewForUri === a?.uri && this._previewSignedUrl && Date.now() < this._previewSignedExpiresAt && z(this._previewSignedUrl) ? this._previewSignedUrl : null, p = {};
    for (const [m, g] of Object.entries(this._signedImages))
      Date.now() < g.expiresAt && z(g.url) && (p[m] = this._prefixProxyUrl(g.url));
    const h = i?.guest ?? null, f = h?.inbox?.length ?? 0, w = this.hasAttribute("standalone-pwa"), j = this.pwaContext?.haBaseUrl || (typeof window < "u" ? window.location.origin : ""), M = i !== null && !i.connected, v = i?.index_in_buffer !== null && i?.index_in_buffer !== void 0 && a?.index !== null && a?.index !== void 0 && a.index <= i.index_in_buffer && a.queue_item_id !== o?.queue_item_id;
    return u`
      <div class="panel-shell">
        <header class="top-bar">
          <div class="brand-group">
            ${this.narrow && !w ? u`<button class="menu-btn" @click=${this._toggleHaMenu} aria-label=${t.topBar.menuAriaLabel}>☰</button>` : b}
            <span class="brand-title">🎧 DJ Desk</span>
          </div>

          <div class="player-selector">
            <select
              .value=${i?.selected_queue_id ?? ""}
              @change=${this._onSelectPlayer}
              aria-label=${t.topBar.selectPlayerAriaLabel}
            >
              ${s.length === 0 ? u`<option value="">${t.topBar.noPlayers}</option>` : s.map(
      (m) => u`
                      <option value=${m.queue_id} ?selected=${m.queue_id === i?.selected_queue_id}>
                        ${m.display_name}
                      </option>
                    `
    )}
            </select>
            <span class="badge-flow ${n?.flow_mode ? "" : "off"}">
              ${n?.flow_mode ? "FLOW" : "XFADE"}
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
                @change=${(m) => this._onConfigChange({
      crossfade_duration: ur(
        Number(m.target.value)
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
                    ${f > 0 ? u`<span
                          style="background:var(--dj-deck-b);color:#111;border-radius:999px;padding:0 6px;font-size:10px;font-weight:900;"
                        >${f}</span>` : b}
                  </button>
                ` : b}
            <button
              class="limiter-btn"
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

        ${M || this._wsError ? u`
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
            .deck=${o}
            .imageUrl=${l}
            .crossfadeDuration=${r.crossfade_duration}
            .nowMs=${this._nowMs}
            @transport=${this._onTransport}
            @seek=${this._onSeekDeckA}
          ></ma-dj-deck-live>

          <ma-dj-mixer-center
            .lang=${e}
            .config=${r}
            .player=${n}
            .canTransition=${!!(i?.connected && i?.selected_queue_id && o && a && o.queue_item_id !== a.queue_item_id && (a.can_transition !== !1 || a.can_hard_cut !== !1))}
            .cuePosition=${this._cuePosition}
            .bpmCompat=${$i(o?.bpm, a?.bpm, e)}
            .activeTransition=${this._activeTransition}
            .nowMs=${this._nowMs}
            .deckA=${o}
            .deckB=${a}
            .deckBAlreadyBuffered=${v}
            .transitionPending=${this._transitionPending}
            .transitionAcceptedLock=${this._transitionAcceptedLock}
            .transitionFeedback=${this._transitionFeedback}
            @config-change=${(m) => this._onConfigChange(m.detail)}
            @trigger-transition=${this._onTriggerTransition}
            @enable-queue-crossfade=${this._onEnableQueueCrossfade}
            @volume-change=${this._onVolumeChange}
          ></ma-dj-mixer-center>

          <ma-dj-deck-cue
            .lang=${e}
            .track=${a}
            .deckABpm=${o?.bpm ?? null}
            .imageUrl=${c}
            .previewUrl=${d}
            .previewWindowStart=${this._previewWindowStart}
            .previewRequestToken=${this._previewRequestToken}
            .waveform=${this._waveformForUri === a?.uri ? this._waveform : null}
            .cuePosition=${this._cuePosition}
            .alreadyBuffered=${v}
            .guestModeEnabled=${!!h?.enabled}
            .deckBLocked=${!!h?.deck_b_locked}
            @toggle-deck-b-lock=${this._onToggleDeckBLock}
            @request-preview=${this._onRequestPreview}
            @cue-change=${(m) => {
      this._cuePosition = m.detail, this._clearTransitionFeedback();
    }}
          ></ma-dj-deck-cue>
        </main>

        <ma-dj-queue-browser
          .lang=${e}
          .queueItems=${i?.queue_items ?? []}
          .loadedDeckBId=${a?.queue_item_id ?? null}
          .searchResults=${this._searchResults}
          .playlists=${this._playlists}
          .providers=${i?.providers ?? []}
          .browseFolders=${this._browseFolders}
          .browseBreadcrumbs=${this._browseBreadcrumbs}
          .radioGenres=${this._radioGenres}
          .radioProviderId=${this._radioProviderId}
          .loadingSearch=${this._loadingSearch}
          .signedImages=${p}
          .guestModeEnabled=${!!h?.enabled}
          @queue-pin-toggle=${this._onQueuePinToggle}
          @load-deck-b=${this._onLoadDeckB}
          @queue-play-next=${this._onQueuePlayNext}
          @queue-move=${this._onQueueMove}
          @queue-remove=${this._onQueueRemove}
          @search-tracks=${this._onSearchTracks}
          @load-library-radios=${this._onLoadLibraryRadios}
          @load-radio-genres=${this._onLoadRadioGenres}
          @browse-path=${this._onBrowsePath}
          @browse-back=${this._onBrowseBack}
          @load-playlists=${this._onLoadPlaylists}
          @select-playlist=${this._onSelectPlaylist}
          @select-album=${this._onSelectAlbum}
          @search-load-deck-b=${this._onSearchLoadDeckB}
          @search-add-queue=${this._onSearchAddQueue}
        ></ma-dj-queue-browser>

        ${this._guestModalOpen && h ? u`
              <ma-dj-guest-modal
                .lang=${e}
                .guest=${h}
                .haOrigin=${j}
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
L.styles = [_e];
D([
  k({ attribute: !1 })
], L.prototype, "hass", 2);
D([
  k({ attribute: !1 })
], L.prototype, "pwaContext", 2);
D([
  k({ type: Boolean })
], L.prototype, "narrow", 2);
D([
  x()
], L.prototype, "_state", 2);
D([
  x()
], L.prototype, "_guestModalOpen", 2);
D([
  x()
], L.prototype, "_guestModalTab", 2);
D([
  x()
], L.prototype, "_guestDeckBToast", 2);
D([
  x()
], L.prototype, "_wsError", 2);
D([
  x()
], L.prototype, "_nowMs", 2);
D([
  x()
], L.prototype, "_manualDeckBId", 2);
D([
  x()
], L.prototype, "_cuePosition", 2);
D([
  x()
], L.prototype, "_signedImages", 2);
D([
  x()
], L.prototype, "_previewSignedUrl", 2);
D([
  x()
], L.prototype, "_previewSignedExpiresAt", 2);
D([
  x()
], L.prototype, "_previewForUri", 2);
D([
  x()
], L.prototype, "_previewWindowStart", 2);
D([
  x()
], L.prototype, "_previewRequestToken", 2);
D([
  x()
], L.prototype, "_waveform", 2);
D([
  x()
], L.prototype, "_waveformForUri", 2);
D([
  x()
], L.prototype, "_searchResults", 2);
D([
  x()
], L.prototype, "_playlists", 2);
D([
  x()
], L.prototype, "_browseFolders", 2);
D([
  x()
], L.prototype, "_browseBreadcrumbs", 2);
D([
  x()
], L.prototype, "_radioGenres", 2);
D([
  x()
], L.prototype, "_radioProviderId", 2);
D([
  x()
], L.prototype, "_loadingSearch", 2);
D([
  x()
], L.prototype, "_activeTransition", 2);
D([
  x()
], L.prototype, "_transitionPending", 2);
D([
  x()
], L.prototype, "_transitionAcceptedLock", 2);
D([
  x()
], L.prototype, "_transitionFeedback", 2);
D([
  Ce("ma-dj-deck-cue")
], L.prototype, "_deckCue", 2);
L = D([
  me("ma-dj-panel")
], L);
export {
  L as MaDjPanel
};
