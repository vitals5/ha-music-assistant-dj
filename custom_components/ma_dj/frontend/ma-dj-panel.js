/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Me = globalThis, _t = Me.ShadowRoot && (Me.ShadyCSS === void 0 || Me.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, wt = Symbol(), Ct = /* @__PURE__ */ new WeakMap();
let _i = class {
  constructor(t, i, r) {
    if (this._$cssResult$ = !0, r !== wt) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = i;
  }
  get styleSheet() {
    let t = this.o;
    const i = this.t;
    if (_t && t === void 0) {
      const r = i !== void 0 && i.length === 1;
      r && (t = Ct.get(i)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), r && Ct.set(i, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const Di = (e) => new _i(typeof e == "string" ? e : e + "", void 0, wt), me = (e, ...t) => {
  const i = e.length === 1 ? e[0] : t.reduce((r, n, s) => r + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(n) + e[s + 1], e[0]);
  return new _i(i, e, wt);
}, Ii = (e, t) => {
  if (_t) e.adoptedStyleSheets = t.map((i) => i instanceof CSSStyleSheet ? i : i.styleSheet);
  else for (const i of t) {
    const r = document.createElement("style"), n = Me.litNonce;
    n !== void 0 && r.setAttribute("nonce", n), r.textContent = i.cssText, e.appendChild(r);
  }
}, Et = _t ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((t) => {
  let i = "";
  for (const r of t.cssRules) i += r.cssText;
  return Di(i);
})(e) : e;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Mi, defineProperty: Ni, getOwnPropertyDescriptor: Ri, getOwnPropertyNames: qi, getOwnPropertySymbols: Ui, getPrototypeOf: Fi } = Object, Ue = globalThis, jt = Ue.trustedTypes, Oi = jt ? jt.emptyScript : "", zi = Ue.reactiveElementPolyfillSupport, $e = (e, t) => e, Ne = { toAttribute(e, t) {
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
} }, xt = (e, t) => !Mi(e, t), Bt = { attribute: !0, type: String, converter: Ne, reflect: !1, useDefault: !1, hasChanged: xt };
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
      const r = Symbol(), n = this.getPropertyDescriptor(t, r, i);
      n !== void 0 && Ni(this.prototype, t, n);
    }
  }
  static getPropertyDescriptor(t, i, r) {
    const { get: n, set: s } = Ri(this.prototype, t) ?? { get() {
      return this[i];
    }, set(o) {
      this[i] = o;
    } };
    return { get: n, set(o) {
      const a = n?.call(this);
      s?.call(this, o), this.requestUpdate(t, a, r);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(t) {
    return this.elementProperties.get(t) ?? Bt;
  }
  static _$Ei() {
    if (this.hasOwnProperty($e("elementProperties"))) return;
    const t = Fi(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty($e("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty($e("properties"))) {
      const i = this.properties, r = [...qi(i), ...Ui(i)];
      for (const n of r) this.createProperty(n, i[n]);
    }
    const t = this[Symbol.metadata];
    if (t !== null) {
      const i = litPropertyMetadata.get(t);
      if (i !== void 0) for (const [r, n] of i) this.elementProperties.set(r, n);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [i, r] of this.elementProperties) {
      const n = this._$Eu(i, r);
      n !== void 0 && this._$Eh.set(n, i);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(t) {
    const i = [];
    if (Array.isArray(t)) {
      const r = new Set(t.flat(1 / 0).reverse());
      for (const n of r) i.unshift(Et(n));
    } else t !== void 0 && i.push(Et(t));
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
    const r = this.constructor.elementProperties.get(t), n = this.constructor._$Eu(t, r);
    if (n !== void 0 && r.reflect === !0) {
      const s = (r.converter?.toAttribute !== void 0 ? r.converter : Ne).toAttribute(i, r.type);
      this._$Em = t, s == null ? this.removeAttribute(n) : this.setAttribute(n, s), this._$Em = null;
    }
  }
  _$AK(t, i) {
    const r = this.constructor, n = r._$Eh.get(t);
    if (n !== void 0 && this._$Em !== n) {
      const s = r.getPropertyOptions(n), o = typeof s.converter == "function" ? { fromAttribute: s.converter } : s.converter?.fromAttribute !== void 0 ? s.converter : Ne;
      this._$Em = n;
      const a = o.fromAttribute(i, s.type);
      this[n] = a ?? this._$Ej?.get(n) ?? a, this._$Em = null;
    }
  }
  requestUpdate(t, i, r, n = !1, s) {
    if (t !== void 0) {
      const o = this.constructor;
      if (n === !1 && (s = this[t]), r ??= o.getPropertyOptions(t), !((r.hasChanged ?? xt)(s, i) || r.useDefault && r.reflect && s === this._$Ej?.get(t) && !this.hasAttribute(o._$Eu(t, r)))) return;
      this.C(t, i, r);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(t, i, { useDefault: r, reflect: n, wrapped: s }, o) {
    r && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(t) && (this._$Ej.set(t, o ?? i ?? this[t]), s !== !0 || o !== void 0) || (this._$AL.has(t) || (this.hasUpdated || r || (i = void 0), this._$AL.set(t, i)), n === !0 && this._$Em !== t && (this._$Eq ??= /* @__PURE__ */ new Set()).add(t));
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
        for (const [n, s] of this._$Ep) this[n] = s;
        this._$Ep = void 0;
      }
      const r = this.constructor.elementProperties;
      if (r.size > 0) for (const [n, s] of r) {
        const { wrapped: o } = s, a = this[n];
        o !== !0 || this._$AL.has(n) || a === void 0 || this.C(n, void 0, s, a);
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
const kt = globalThis, Lt = (e) => e, Re = kt.trustedTypes, Dt = Re ? Re.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, wi = "$lit$", re = `lit$${Math.random().toFixed(9).slice(2)}$`, xi = "?" + re, Wi = `<${xi}>`, oe = document, Se = () => oe.createComment(""), Te = (e) => e === null || typeof e != "object" && typeof e != "function", yt = Array.isArray, Hi = (e) => yt(e) || typeof e?.[Symbol.iterator] == "function", Ve = `[ 	
\f\r]`, we = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, It = /-->/g, Mt = />/g, ne = RegExp(`>|${Ve}(?:([^\\s"'>=/]+)(${Ve}*=${Ve}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Nt = /'/g, Rt = /"/g, ki = /^(?:script|style|textarea|title)$/i, Vi = (e) => (t, ...i) => ({ _$litType$: e, strings: t, values: i }), u = Vi(1), ae = Symbol.for("lit-noChange"), w = Symbol.for("lit-nothing"), qt = /* @__PURE__ */ new WeakMap(), se = oe.createTreeWalker(oe, 129);
function yi(e, t) {
  if (!yt(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Dt !== void 0 ? Dt.createHTML(t) : t;
}
const Qi = (e, t) => {
  const i = e.length - 1, r = [];
  let n, s = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = we;
  for (let a = 0; a < i; a++) {
    const l = e[a];
    let d, c, p = -1, h = 0;
    for (; h < l.length && (o.lastIndex = h, c = o.exec(l), c !== null); ) h = o.lastIndex, o === we ? c[1] === "!--" ? o = It : c[1] !== void 0 ? o = Mt : c[2] !== void 0 ? (ki.test(c[2]) && (n = RegExp("</" + c[2], "g")), o = ne) : c[3] !== void 0 && (o = ne) : o === ne ? c[0] === ">" ? (o = n ?? we, p = -1) : c[1] === void 0 ? p = -2 : (p = o.lastIndex - c[2].length, d = c[1], o = c[3] === void 0 ? ne : c[3] === '"' ? Rt : Nt) : o === Rt || o === Nt ? o = ne : o === It || o === Mt ? o = we : (o = ne, n = void 0);
    const f = o === ne && e[a + 1].startsWith("/>") ? " " : "";
    s += o === we ? l + Wi : p >= 0 ? (r.push(d), l.slice(0, p) + wi + l.slice(p) + re + f) : l + re + (p === -2 ? a : f);
  }
  return [yi(e, s + (e[i] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
};
class Ae {
  constructor({ strings: t, _$litType$: i }, r) {
    let n;
    this.parts = [];
    let s = 0, o = 0;
    const a = t.length - 1, l = this.parts, [d, c] = Qi(t, i);
    if (this.el = Ae.createElement(d, r), se.currentNode = this.el.content, i === 2 || i === 3) {
      const p = this.el.content.firstChild;
      p.replaceWith(...p.childNodes);
    }
    for (; (n = se.nextNode()) !== null && l.length < a; ) {
      if (n.nodeType === 1) {
        if (n.hasAttributes()) for (const p of n.getAttributeNames()) if (p.endsWith(wi)) {
          const h = c[o++], f = n.getAttribute(p).split(re), v = /([.?@])?(.*)/.exec(h);
          l.push({ type: 1, index: s, name: v[2], strings: f, ctor: v[1] === "." ? Ki : v[1] === "?" ? Ji : v[1] === "@" ? Yi : Fe }), n.removeAttribute(p);
        } else p.startsWith(re) && (l.push({ type: 6, index: s }), n.removeAttribute(p));
        if (ki.test(n.tagName)) {
          const p = n.textContent.split(re), h = p.length - 1;
          if (h > 0) {
            n.textContent = Re ? Re.emptyScript : "";
            for (let f = 0; f < h; f++) n.append(p[f], Se()), se.nextNode(), l.push({ type: 2, index: ++s });
            n.append(p[h], Se());
          }
        }
      } else if (n.nodeType === 8) if (n.data === xi) l.push({ type: 2, index: s });
      else {
        let p = -1;
        for (; (p = n.data.indexOf(re, p + 1)) !== -1; ) l.push({ type: 7, index: s }), p += re.length - 1;
      }
      s++;
    }
  }
  static createElement(t, i) {
    const r = oe.createElement("template");
    return r.innerHTML = t, r;
  }
}
function ge(e, t, i = e, r) {
  if (t === ae) return t;
  let n = r !== void 0 ? i._$Co?.[r] : i._$Cl;
  const s = Te(t) ? void 0 : t._$litDirective$;
  return n?.constructor !== s && (n?._$AO?.(!1), s === void 0 ? n = void 0 : (n = new s(e), n._$AT(e, i, r)), r !== void 0 ? (i._$Co ??= [])[r] = n : i._$Cl = n), n !== void 0 && (t = ge(e, n._$AS(e, t.values), n, r)), t;
}
class Gi {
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
    const { el: { content: i }, parts: r } = this._$AD, n = (t?.creationScope ?? oe).importNode(i, !0);
    se.currentNode = n;
    let s = se.nextNode(), o = 0, a = 0, l = r[0];
    for (; l !== void 0; ) {
      if (o === l.index) {
        let d;
        l.type === 2 ? d = new Pe(s, s.nextSibling, this, t) : l.type === 1 ? d = new l.ctor(s, l.name, l.strings, this, t) : l.type === 6 && (d = new Zi(s, this, t)), this._$AV.push(d), l = r[++a];
      }
      o !== l?.index && (s = se.nextNode(), o++);
    }
    return se.currentNode = oe, n;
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
  constructor(t, i, r, n) {
    this.type = 2, this._$AH = w, this._$AN = void 0, this._$AA = t, this._$AB = i, this._$AM = r, this.options = n, this._$Cv = n?.isConnected ?? !0;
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
    t = ge(this, t, i), Te(t) ? t === w || t == null || t === "" ? (this._$AH !== w && this._$AR(), this._$AH = w) : t !== this._$AH && t !== ae && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : Hi(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== w && Te(this._$AH) ? this._$AA.nextSibling.data = t : this.T(oe.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    const { values: i, _$litType$: r } = t, n = typeof r == "number" ? this._$AC(t) : (r.el === void 0 && (r.el = Ae.createElement(yi(r.h, r.h[0]), this.options)), r);
    if (this._$AH?._$AD === n) this._$AH.p(i);
    else {
      const s = new Gi(n, this), o = s.u(this.options);
      s.p(i), this.T(o), this._$AH = s;
    }
  }
  _$AC(t) {
    let i = qt.get(t.strings);
    return i === void 0 && qt.set(t.strings, i = new Ae(t)), i;
  }
  k(t) {
    yt(this._$AH) || (this._$AH = [], this._$AR());
    const i = this._$AH;
    let r, n = 0;
    for (const s of t) n === i.length ? i.push(r = new Pe(this.O(Se()), this.O(Se()), this, this.options)) : r = i[n], r._$AI(s), n++;
    n < i.length && (this._$AR(r && r._$AB.nextSibling, n), i.length = n);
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
class Fe {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, i, r, n, s) {
    this.type = 1, this._$AH = w, this._$AN = void 0, this.element = t, this.name = i, this._$AM = n, this.options = s, r.length > 2 || r[0] !== "" || r[1] !== "" ? (this._$AH = Array(r.length - 1).fill(new String()), this.strings = r) : this._$AH = w;
  }
  _$AI(t, i = this, r, n) {
    const s = this.strings;
    let o = !1;
    if (s === void 0) t = ge(this, t, i, 0), o = !Te(t) || t !== this._$AH && t !== ae, o && (this._$AH = t);
    else {
      const a = t;
      let l, d;
      for (t = s[0], l = 0; l < s.length - 1; l++) d = ge(this, a[r + l], i, l), d === ae && (d = this._$AH[l]), o ||= !Te(d) || d !== this._$AH[l], d === w ? t = w : t !== w && (t += (d ?? "") + s[l + 1]), this._$AH[l] = d;
    }
    o && !n && this.j(t);
  }
  j(t) {
    t === w ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
}
class Ki extends Fe {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === w ? void 0 : t;
  }
}
class Ji extends Fe {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== w);
  }
}
class Yi extends Fe {
  constructor(t, i, r, n, s) {
    super(t, i, r, n, s), this.type = 5;
  }
  _$AI(t, i = this) {
    if ((t = ge(this, t, i, 0) ?? w) === ae) return;
    const r = this._$AH, n = t === w && r !== w || t.capture !== r.capture || t.once !== r.once || t.passive !== r.passive, s = t !== w && (r === w || n);
    n && this.element.removeEventListener(this.name, this, r), s && this.element.addEventListener(this.name, this, t), this._$AH = t;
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
  let n = r._$litPart$;
  if (n === void 0) {
    const s = i?.renderBefore ?? null;
    r._$litPart$ = n = new Pe(t.insertBefore(Se(), s), s, void 0, i ?? {});
  }
  return n._$AI(e), n;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const $t = globalThis;
let G = class extends fe {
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
G._$litElement$ = !0, G.finalized = !0, $t.litElementHydrateSupport?.({ LitElement: G });
const tr = $t.litElementPolyfillSupport;
tr?.({ LitElement: G });
($t.litElementVersions ??= []).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const be = (e) => (t, i) => {
  i !== void 0 ? i.addInitializer(() => {
    customElements.define(e, t);
  }) : customElements.define(e, t);
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ir = { attribute: !0, type: String, converter: Ne, reflect: !1, hasChanged: xt }, rr = (e = ir, t, i) => {
  const { kind: r, metadata: n } = i;
  let s = globalThis.litPropertyMetadata.get(n);
  if (s === void 0 && globalThis.litPropertyMetadata.set(n, s = /* @__PURE__ */ new Map()), r === "setter" && ((e = Object.create(e)).wrapped = !0), s.set(i.name, e), r === "accessor") {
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
function S(e) {
  return (t, i) => typeof i == "object" ? rr(e, t, i) : ((r, n, s) => {
    const o = n.hasOwnProperty(s);
    return n.constructor.createProperty(s, r), o ? Object.getOwnPropertyDescriptor(n, s) : void 0;
  })(e, t, i);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function j(e) {
  return S({ ...e, state: !0, attribute: !1 });
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const nr = (e, t, i) => (i.configurable = !0, i.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(e, t, i), i);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function Ce(e, t) {
  return (i, r, n) => {
    const s = (o) => o.renderRoot?.querySelector(e) ?? null;
    return nr(i, r, { get() {
      return s(this);
    } });
  };
}
const sr = {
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
function D(e) {
  return e === "de" ? sr : or;
}
const lr = 3, dr = 15, cr = 15, ye = 30;
function ur(e) {
  return Number.isFinite(e) ? Math.max(lr, Math.min(dr, Math.round(e))) : 8;
}
function je(e) {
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
function mt(e) {
  if (e == null || !Number.isFinite(e))
    return "--:--.-";
  const t = Math.max(0, Math.round(e * 10) / 10), i = Math.floor(t / 60), r = Math.floor(t % 60), n = Math.round((t - Math.floor(t)) * 10);
  return n === 10 ? `${i}:${String(r + 1).padStart(2, "0")}.0` : `${i}:${String(r).padStart(2, "0")}.${n}`;
}
function Ut(e, t, i) {
  const r = i != null && Number.isFinite(i) && i > 5 ? i - 4 : i != null && Number.isFinite(i) && i > 1 ? i - 1 : Math.max(0, e + Math.max(0, t)), n = Math.max(0, Math.min(r, e + t));
  return Math.round(n * 10) / 10;
}
function hr(e, t = 48) {
  const i = e.length;
  if (i === 0 || t <= 0) return [];
  const r = Math.min(t, i), n = [];
  let s = 0;
  for (let o = 0; o < r; o += 1) {
    const a = Math.floor(o * i / r), l = Math.max(a + 1, Math.floor((o + 1) * i / r));
    let d = 0, c = 0;
    for (let h = a; h < l && h < i; h += 1) {
      const f = e[h];
      d += f * f, c += 1;
    }
    const p = c > 0 ? Math.sqrt(d / c) : 0;
    n.push(p), p > s && (s = p);
  }
  return n.map((o) => {
    if (s <= 0) return 0.06;
    const a = Math.max(0.06, Math.min(1, o / s));
    return Math.round(a * 1e3) / 1e3;
  });
}
function fr(e, t = "de") {
  const i = D(t).flowStatus;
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
function Be(e, t, i = 2) {
  const r = Number.isFinite(e) ? Math.max(0, e) : 0;
  if (r <= i) return 0;
  let n = Math.floor(r) - i;
  return t != null && Number.isFinite(t) && t > 5 && (n = Math.min(n, Math.max(0, Math.floor(t) - 5))), Math.max(0, n);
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
      label: D(i).bpm.missing,
      syncCapable: !1,
      normalizedBpmB: null
    };
  const r = [t, t * 2, t / 2];
  let n = r[0], s = Math.abs(e - n);
  for (const p of r.slice(1)) {
    const h = Math.abs(e - p);
    h < s && (s = h, n = p);
  }
  const o = (n - e) / e * 100, a = Math.abs(n - e) / e, l = Math.round(o * 10) / 10, c = `${l > 0 ? "+" : ""}${l.toFixed(1)}%`;
  return a <= 0.12 ? {
    tier: "green",
    deltaPct: l,
    formattedDelta: c,
    recommendedPreset: "club_bass_swap",
    label: "Bass-Swap",
    syncCapable: a <= 0.06,
    normalizedBpmB: n
  } : a <= 0.2 ? {
    tier: "yellow",
    deltaPct: l,
    formattedDelta: c,
    recommendedPreset: "echo_out",
    label: "Echo-Out",
    syncCapable: !1,
    normalizedBpmB: n
  } : {
    tier: "red",
    deltaPct: l,
    formattedDelta: c,
    recommendedPreset: "quick_cut",
    label: "Quick-Cut",
    syncCapable: !1,
    normalizedBpmB: n
  };
}
function Si(e, t = Date.now()) {
  if (!e) return 0;
  const i = Number.isFinite(e.elapsed_time) ? e.elapsed_time : 0;
  if (e.state !== "playing")
    return Math.max(0, i);
  const r = (e.elapsed_time_last_updated || t / 1e3) * 1e3, n = Math.max(0, (t - r) / 1e3), s = Number.isFinite(e.playback_speed) && e.playback_speed > 0 ? e.playback_speed : 1, o = i + n * s;
  return e.duration && e.duration > 0 ? Math.min(e.duration, Math.max(0, o)) : Math.max(0, o);
}
function mr(e, t) {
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
function qe(e) {
  return e == null || !Number.isFinite(e) || e <= 0 ? "-- BPM" : `${e.toFixed(1)} BPM`;
}
function O(e) {
  return !e || typeof e != "string" ? !1 : e.includes("/api/ma_dj/guest/image") ? !0 : e.includes("/api/ma_dj/") ? e.includes("authSig=") : !0;
}
const Ti = "https://ma-dj.vs-net.uk";
function br(e, t, i = `${Ti}/guest`) {
  const r = String(e || "").trim(), n = i.replace(/\/+$/, ""), s = new URLSearchParams();
  r && s.set("token", r);
  const o = typeof t == "string" ? t.trim().replace(/\/+$/, "") : "";
  if (o && /^https:\/\//i.test(o))
    try {
      const l = new URL(o).origin, d = new URL(n).origin;
      l !== d && s.set("ha", l);
    } catch {
    }
  const a = s.toString();
  return a ? `${n}?${a}` : n;
}
function vr(e, t) {
  const i = String(t || "").trim().replace(/\/+$/, ""), r = new URLSearchParams();
  e && r.set("token", e.trim());
  const n = r.toString();
  return `${i}/ma-dj-app/guest${n ? `?${n}` : ""}`;
}
function _r(e, t = `${Ti}/`) {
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
`;
var xr = Object.defineProperty, kr = Object.getOwnPropertyDescriptor, X = (e, t, i, r) => {
  for (var n = r > 1 ? void 0 : r ? kr(t, i) : t, s = e.length - 1, o; s >= 0; s--)
    (o = e[s]) && (n = (r ? o(t, i, n) : o(n)) || n);
  return r && n && xr(t, i, n), n;
};
let H = class extends G {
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
    const e = D(this.lang).deckLive, t = this.deck;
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
    const i = Si(t, this.nowMs), r = t.duration && t.duration > 0 ? t.duration : null, n = r !== null ? Math.max(0, r - i) : null, s = mr(n, t.state), o = this._seekDragging && this._seekPreviewSec !== null ? this._seekPreviewSec : i, a = r !== null ? Math.min(100, o / r * 100) : 0, l = r !== null && t.is_seekable ? Math.min(40, this.crossfadeDuration / r * 100) : 0, d = t.state === "playing", c = !!(t.is_live || !t.is_seekable), p = O(this.imageUrl) ? this.imageUrl : O(t.image_url) ? t.image_url : null;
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
            ${p ? u`<img src=${p} alt=${t.title} />` : "♫"}
          </div>
          <div class="track-meta">
            <div class="track-title" title=${t.title}>${t.title}</div>
            <div class="track-artist" title=${t.artist}>${t.artist || e.unknownArtist}</div>
            ${c && t.stream_title ? u`<div class="stream-title" title=${t.stream_title}>♫ ${t.stream_title}</div>` : w}
            <div class="badges-row">
              <span class="bpm-badge">${qe(t.bpm)}</span>
              ${t.camelot_key ? u`<span class="key-badge">${t.camelot_key}</span>` : w}
              ${c ? u`<span class="pill on-air">● LIVE</span>` : w}
            </div>
          </div>
        </div>

        <div class="time-display">
          <div>
            ${c ? u`<div class="live-time-badge">● LIVE</div>` : u`
                  <div class="elapsed-label">${e.remaining}</div>
                  <div class="remaining ${s ? "warning" : ""}">
                    ${pr(n)}
                  </div>
                `}
          </div>
          <div class="elapsed-block">
            <span class="elapsed-label">${e.elapsed}</span>
            <span class="elapsed-val">
              ${c ? Z(i) : `${Z(i)} / ${Z(r)}`}
            </span>
            ${t.seek_offset > 0.5 ? u`<span class="offset-note">Offset +${t.seek_offset.toFixed(1)}s</span>` : w}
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
                ></div>` : w}
            <div class="playhead" style="left: ${a.toFixed(2)}%"></div>
            ${this._seekDragging && this._seekPreviewSec !== null ? u`<span
                  class="seek-preview-label"
                  style="left: ${Math.max(10, Math.min(90, a)).toFixed(2)}%"
                >${Z(this._seekPreviewSec)}</span>` : w}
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
X([
  S({ type: String })
], H.prototype, "lang", 2);
X([
  S({ type: Object })
], H.prototype, "deck", 2);
X([
  S({ type: String })
], H.prototype, "imageUrl", 2);
X([
  S({ type: Number })
], H.prototype, "crossfadeDuration", 2);
X([
  S({ type: Number })
], H.prototype, "nowMs", 2);
X([
  j()
], H.prototype, "_seekDragging", 2);
X([
  j()
], H.prototype, "_seekPreviewSec", 2);
X([
  Ce(".phase-bar")
], H.prototype, "_phaseBarEl", 2);
H = X([
  be("ma-dj-deck-live")
], H);
var yr = Object.defineProperty, $r = Object.getOwnPropertyDescriptor, R = (e, t, i, r) => {
  for (var n = r > 1 ? void 0 : r ? $r(t, i) : t, s = e.length - 1, o; s >= 0; s--)
    (o = e[s]) && (n = (r ? o(t, i, n) : o(n)) || n);
  return r && n && yr(t, i, n), n;
};
let N = class extends G {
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
    (e.has("previewUrl") || e.has("previewRequestToken")) && (this._previewLoading || this._previewPlaying) && O(this.previewUrl) && (this._isLiveTrack() ? this._startLiveAudio(this.previewUrl) : this._useHtmlAudioFallback ? (this._windowStartSec = this.previewWindowStart, this._startHtmlAudioFallback(this.previewUrl)) : this._decodedForUrl !== this.previewUrl && this._loadAndStartPreview());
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
      duration: ye,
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
    const n = Math.max(0, r.duration - 0.05), s = Math.max(0, Math.min(e - this._windowStartSec, n)), o = t.createBufferSource();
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
    }, this._sourceNode = o, this._playStartCtxTime = t.currentTime, this._playStartOffset = s, this._previewTime = this._windowStartSec + s, this._previewPlaying = !0, o.start(0, s), this._rafId = window.requestAnimationFrame(this._tickWebAudio);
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
    if (!O(e)) return;
    const i = this._ensureAudioContext();
    if (!i) {
      this._useHtmlAudioFallback = !0, this._windowStartSec = this.previewWindowStart, this._startHtmlAudioFallback(e);
      return;
    }
    if (this._decodedBuffer && this._decodedForUrl === e) {
      this._previewLoading = !1;
      const n = this._desiredTargetTime ?? this._previewTime;
      this._desiredTargetTime = null;
      const s = ue(n, this._windowStartSec, this._decodedBuffer.duration) ? n : this._windowStartSec;
      this._startBufferAt(s);
      return;
    }
    this._fetchAbort && (this._fetchAbort.abort(), this._fetchAbort = null);
    const r = new AbortController();
    this._fetchAbort = r, this._previewLoading = !0, this._previewError = null;
    try {
      const n = await fetch(e, { signal: r.signal });
      if (!n.ok) {
        if (n.status === 400) {
          this._fetchAbort = null, this._previewLoading = !1, this._previewPlaying = !1, this._previewError = D(this.lang).deckCue.errSeekUnsupported;
          return;
        }
        throw new Error(`HTTP ${n.status}`);
      }
      const s = n.headers.get("X-Preview-Start"), o = s !== null && Number.isFinite(Number(s)) ? Math.max(0, Number(s)) : this.previewWindowStart, a = await n.arrayBuffer();
      if (this._loadedTrackId !== t || !this._previewLoading || r.signal.aborted)
        return;
      const l = await i.decodeAudioData(a);
      if (this._loadedTrackId !== t || !this._previewLoading || r.signal.aborted)
        return;
      this._decodedBuffer = l, this._decodedForUrl = e, this._windowStartSec = o, this._audioDuration = l.duration, this._localWaveform = hr(l.getChannelData(0), 48), this._previewLoading = !1, this._fetchAbort = null;
      const d = this._desiredTargetTime ?? this._previewTime;
      this._desiredTargetTime = null;
      const c = ue(d, o, l.duration) ? d : o;
      this._startBufferAt(c);
    } catch (n) {
      if (n instanceof DOMException && n.name === "AbortError" || this._loadedTrackId !== t || !this._previewLoading)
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
    const t = D(this.lang).deckCue, i = String(e);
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
    const n = this._audioEl;
    if (!n || n.readyState < 1) return;
    const s = this._getSeekableMax();
    s !== null && s > 0 && (n.currentTime = Math.max(0, Math.min(r, s)), this._pendingSeekTime = r > s ? r : null);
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
      O(this.previewUrl) ? this._startLiveAudio(this.previewUrl) : this._requestPreviewWindow(0, 0);
      return;
    }
    if (this._ensureAudioContext(), this._decodedBuffer && !this._useHtmlAudioFallback && ue(this._previewTime, this._windowStartSec, this._decodedBuffer.duration)) {
      this._startBufferAt(this._previewTime);
      return;
    }
    const e = Be(this._previewTime, this.track.duration);
    if (O(this.previewUrl) && this.previewWindowStart === e) {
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
    this._previewLoading = !1, this._previewPlaying = !1, this._previewError = D(this.lang).deckCue.errAudioLoad;
  }
  _seekFromPointer(e, t) {
    if (!this.track || !Y(this.track) || !this._waveformEl) return;
    const i = this._waveformEl.getBoundingClientRect();
    if (i.width <= 0) return;
    const r = Math.max(0, Math.min(1, (e - i.left) / i.width)), n = this.track.duration ?? 0, s = Math.round(r * n * 10) / 10;
    this._previewTime = s, this._applyAudioSeek(s, t);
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
    this._emitCueChange(Ut(e, 0, this.track.duration));
  }
  _onNudgeCue(e) {
    if (!this.track || !Y(this.track)) return;
    const t = this.cuePosition ?? this._previewTime, i = Ut(t, e, this.track.duration);
    this._emitCueChange(i), this._previewTime = i, this._applyAudioSeek(i);
  }
  _onJumpCue() {
    !this.track || !Y(this.track) || this.cuePosition === null || (this._previewTime = this.cuePosition, this._applyAudioSeek(this.cuePosition));
  }
  _onClearCue() {
    this._emitCueChange(null);
  }
  render() {
    const e = D(this.lang).deckCue, t = D(this.lang).mixer.autoIntroSkip, i = this.track;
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
    const r = Y(i), n = !!(i.is_live || !r), s = i.can_preview === !1, o = i.source_warning || e.singleStreamBlocked, a = !n && i.duration && i.duration > 0 ? i.duration : null, l = $i(this.deckABpm, i.bpm, this.lang), d = a !== null ? Math.min(100, this._previewTime / a * 100) : 0, c = a !== null && this.cuePosition !== null ? Math.min(100, this.cuePosition / a * 100) : null, p = !!(this.waveform && this.waveform.length > 0), h = !!(!p && this._localWaveform && this._localWaveform.length > 0 && this._audioDuration !== null && a !== null), f = a !== null && a > 0 ? Math.max(0, Math.min(100, this._windowStartSec / a * 100)) : 0, v = a !== null && a > 0 && this._audioDuration !== null ? Math.max(4, Math.min(100 - f, this._audioDuration / a * 100)) : 0, P = O(this.imageUrl) ? this.imageUrl : O(i.image_url) ? i.image_url : null;
    return u`
      <section class="deck-card deck-b">
        <div class="deck-top">
          <span class="deck-label">DECK B · CUE / PREVIEW</span>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            ${this.guestModeEnabled || this.deckBLocked ? u`<button
                  type="button"
                  class="pill ${this.deckBLocked ? "active-amber" : ""}"
                  style="cursor:pointer;"
                  title=${D(this.lang).guestHost.deckBLockTitle}
                  @click=${() => this.dispatchEvent(
      new CustomEvent("toggle-deck-b-lock", { bubbles: !0, composed: !0 })
    )}
                >
                  ${this.deckBLocked ? `🔒 ${D(this.lang).guestHost.deckBLocked}` : `🔓 ${D(this.lang).guestHost.deckBLock}`}
                </button>` : w}
            ${this.alreadyBuffered ? u`<span class="pill active-green">${e.buffered}</span>` : w}
            <span class="pill ${this._previewPlaying ? "active-amber" : ""}">
              ${this._previewLoading ? e.loading : this._previewPlaying ? e.previewing : e.ready}
            </span>
          </div>
        </div>

        <div class="track-header">
          <div class="cover">
            ${P ? u`<img src=${P} alt=${i.title} />` : "♪"}
          </div>
          <div class="track-meta">
            <div class="track-title" title=${i.title}>${i.title}</div>
            <div class="track-artist" title=${i.artist}>
              ${i.artist || e.unknownArtist}
            </div>
            <div class="badges-row">
              ${n ? u`<span class="pill on-air">● LIVE</span>` : u`
                    <span class="bpm-badge">${qe(i.bpm)}</span>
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
            ?disabled=${s}
            @click=${this._togglePreview}
            title=${s ? o : e.cueListenTitle}
          >
            ${this._previewLoading ? u`<span class="spinner-dot"></span> ${n ? e.connectingLiveStream : e.loading}` : this._previewPlaying ? e.stopCue : e.cueListen}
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
            ${n ? "LIVE" : `${mt(this._previewTime)} / ${Z(a)}`}
          </span>
        </div>

        ${s ? u`<div class="preview-info" role="alert">⚠ ${o}</div>` : w}

        ${n ? u`
              <div class="live-status-bar">● ${e.liveStreamNoCue}</div>
              ${this._previewError ? u`<div class="preview-error">${this._previewError}</div>` : w}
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
                        ${this.waveform.map((L, g) => {
      const b = g / this.waveform.length * 100;
      return u`<div
                            class="wf-bar ${b <= d ? "played" : ""}"
                            style="height: ${Math.max(12, Math.round(L * 100))}%"
                          ></div>`;
    })}
                        ${v > 0 ? u`<div
                              class="wf-window-highlight"
                              style="left: ${f.toFixed(2)}%; width: ${v.toFixed(2)}%"
                            ></div>` : w}
                      ` : h && this._localWaveform && this._audioDuration !== null ? u`
                          <div class="wf-flat-rail">
                            <div class="wf-rail-ticks"></div>
                            <div class="wf-rail-track">
                              <div class="wf-rail-fill" style="width: ${d.toFixed(2)}%"></div>
                            </div>
                            <div
                              class="wf-window-bars"
                              style="left: ${f.toFixed(2)}%; width: ${v.toFixed(2)}%"
                            >
                              ${this._localWaveform.map((L, g) => {
      const b = f + g / this._localWaveform.length * v;
      return u`<div
                                  class="wf-bar ${b <= d ? "played" : ""}"
                                  style="height: ${Math.max(12, Math.round(L * 100))}%"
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
                              <div class="wf-rail-fill" style="width: ${d.toFixed(2)}%"></div>
                            </div>
                            <span class="wf-rail-label">${e.emptyRailHint}</span>
                          </div>
                        `}
                  ${c !== null ? u`<div class="wf-cue-pin" style="left: ${c.toFixed(2)}%"></div>` : w}
                  <div class="wf-cursor" style="left: ${d.toFixed(2)}%"></div>
                </div>
                ${this._previewError ? u`<div class="preview-error">${this._previewError}</div>` : w}
              </div>

              <div class="cue-box">
                <div class="cue-header">
                  <span>${e.cueSectionTitle}</span>
                  <span class="cue-readout ${this.cuePosition === null ? "none" : ""}">
                    ${this.cuePosition !== null ? mt(this.cuePosition) : t}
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
                  ${[-1, -0.2, 0.2, 1].map((L) => {
      const g = L > 0 ? `+${L}` : String(L);
      return u`
                      <button
                        class="btn-cue"
                        ?disabled=${!r}
                        title=${r ? e.nudgeCueTooltip(g) : e.liveStreamTooltip}
                        @click=${() => this._onNudgeCue(L)}
                      >
                        ${g}s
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
R([
  S({ type: String })
], N.prototype, "lang", 2);
R([
  S({ type: Object })
], N.prototype, "track", 2);
R([
  S({ type: Number })
], N.prototype, "deckABpm", 2);
R([
  S({ type: String })
], N.prototype, "imageUrl", 2);
R([
  S({ type: String })
], N.prototype, "previewUrl", 2);
R([
  S({ type: Number })
], N.prototype, "previewWindowStart", 2);
R([
  S({ type: Number })
], N.prototype, "previewRequestToken", 2);
R([
  S({ type: Array })
], N.prototype, "waveform", 2);
R([
  S({ type: Number })
], N.prototype, "cuePosition", 2);
R([
  S({ type: Boolean })
], N.prototype, "alreadyBuffered", 2);
R([
  S({ type: Boolean })
], N.prototype, "guestModeEnabled", 2);
R([
  S({ type: Boolean })
], N.prototype, "deckBLocked", 2);
R([
  j()
], N.prototype, "_previewPlaying", 2);
R([
  j()
], N.prototype, "_previewLoading", 2);
R([
  j()
], N.prototype, "_previewTime", 2);
R([
  j()
], N.prototype, "_previewVolume", 2);
R([
  j()
], N.prototype, "_previewError", 2);
R([
  j()
], N.prototype, "_audioDuration", 2);
R([
  j()
], N.prototype, "_windowStartSec", 2);
R([
  j()
], N.prototype, "_localWaveform", 2);
R([
  j()
], N.prototype, "_isDragging", 2);
R([
  Ce("audio")
], N.prototype, "_audioEl", 2);
R([
  Ce(".waveform")
], N.prototype, "_waveformEl", 2);
N = R([
  be("ma-dj-deck-cue")
], N);
var Sr = Object.defineProperty, Tr = Object.getOwnPropertyDescriptor, z = (e, t, i, r) => {
  for (var n = r > 1 ? void 0 : r ? Tr(t, i) : t, s = e.length - 1, o; s >= 0; s--)
    (o = e[s]) && (n = (r ? o(t, i, n) : o(n)) || n);
  return r && n && Sr(t, i, n), n;
};
const Ft = [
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
let U = class extends G {
  constructor() {
    super(...arguments), this.lang = "de", this.player = null, this.canTransition = !1, this.cuePosition = null, this.bpmCompat = null, this.activeTransition = null, this.nowMs = Date.now(), this.deckA = null, this.deckB = null, this.deckBAlreadyBuffered = !1, this.transitionPending = !1, this.transitionAcceptedLock = !1, this.transitionFeedback = null, this._optimisticVolume = null, this._optimisticVolTimer = null, this._lastPlayerId = null;
  }
  disconnectedCallback() {
    this._clearOptimisticVolume(), super.disconnectedCallback();
  }
  updated(e) {
    if (e.has("player")) {
      const t = this.player?.queue_id ?? null;
      t !== this._lastPlayerId ? (this._lastPlayerId = t, this._clearOptimisticVolume()) : this._optimisticVolume !== null && this.player?.volume_level !== null && this.player?.volume_level !== void 0 && je(this.player.volume_level) === this._optimisticVolume && this._clearOptimisticVolume();
    }
  }
  _clearOptimisticVolume() {
    this._optimisticVolTimer !== null && (window.clearTimeout(this._optimisticVolTimer), this._optimisticVolTimer = null), this._optimisticVolume = null;
  }
  _setVolumeLevel(e) {
    const t = je(e);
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
    const t = je(Number(e.target.value));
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
    const e = D(this.lang).mixer, t = this.config, i = je(this._optimisticVolume ?? this.player?.volume_level ?? 0), r = this.player?.volume_muted ?? !1, n = t.dj_adaptive_transitions, s = n ? this.bpmCompat?.recommendedPreset ?? null : null, o = Ft.find((g) => g.id === t.dj_transition_preset)?.label ?? t.dj_transition_preset, a = gr(this.activeTransition, this.nowMs), l = this.deckA && this.deckA.state === "playing" && this.deckA.flow_active && this.player?.crossfade_enabled && this.deckA.duration && this.deckA.duration > 0 ? Math.max(0, this.deckA.duration - Si(this.deckA, this.nowMs)) : null, d = !a.active && l !== null && l > t.crossfade_duration && l <= t.crossfade_duration + 15, c = !a.active && l !== null && l > 0 && l <= t.crossfade_duration, p = !!(this.deckA?.is_live || this.deckB?.is_live), h = t.dj_mode_enabled && !t.crossfade_on_skip, f = !!(this.player && !this.player.crossfade_enabled), v = p && t.dj_mode_enabled && !t.dj_live_transitions, P = this.deckBAlreadyBuffered && this.cuePosition === null, L = this.transitionPending || this.transitionAcceptedLock;
    return u`
      <section class="deck-card mixer">
        <div class="mixer-inner">
          <button
            class="transition-btn ${L ? "buffering" : ""}"
            ?disabled=${!this.canTransition || L}
            @click=${this._onTransitionClick}
          >
            ${this.transitionPending ? e.checkingTransition : this.transitionAcceptedLock ? e.transitionStarted : e.transitionNow}
            <span class="transition-sub">
              ${this.transitionPending ? e.waitingForServer : this.transitionAcceptedLock ? e.doubleTapGuard : p ? e.liveTransitionSub : this.cuePosition !== null ? e.startAt(mt(this.cuePosition)) : e.autoIntroSkip}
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
              ` : c && l !== null ? u`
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
                ` : d && l !== null ? u`
                    <div class="transition-status armed" role="status">
                      <div class="ts-top">
                        <span>${e.bannerAutoCrossfadeIn}</span>
                        <span class="ts-countdown">${Math.ceil(l - t.crossfade_duration)}s</span>
                      </div>
                    </div>
                  ` : ""}

          ${h || f || v || P ? u`
                <div class="diag-list">
                  ${v ? u`
                        <button
                          class="diag-chip"
                          @click=${() => this._emitConfig({ dj_live_transitions: !0 })}
                        >
                          ${e.warnLiveTransitionsOff}
                        </button>
                      ` : ""}
                  ${h ? u`
                        <button
                          class="diag-chip"
                          @click=${() => this._emitConfig({ crossfade_on_skip: !0 })}
                        >
                          ${e.warnSkipCrossfade}
                        </button>
                      ` : ""}
                  ${f ? u`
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
                  ${P ? u`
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
                ${s && this.bpmCompat ? e.autoSelected(this.bpmCompat.label, this.bpmCompat.formattedDelta) : e.bpmMissingFallback(o)}
              </div>` : ""}
          <div class="presets-grid">
            ${Ft.map((g) => {
      const b = !n && t.dj_transition_preset === g.id, x = n && (s ?? t.dj_transition_preset) === g.id;
      return u`
                <button
                  class="preset-pad ${b ? "active" : ""} ${x ? "auto-active" : ""}"
                  ?disabled=${n}
                  title=${n ? e.presetDisabledTooltip : `${g.label} – ${g.hint}`}
                  @click=${() => this._emitConfig({ dj_transition_preset: g.id })}
                >
                  <span class="preset-name">${g.label}</span>
                  <span class="preset-hint">${x ? "AUTO" : g.hint}</span>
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
U.styles = [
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
z([
  S({ type: String })
], U.prototype, "lang", 2);
z([
  S({ type: Object })
], U.prototype, "config", 2);
z([
  S({ type: Object })
], U.prototype, "player", 2);
z([
  S({ type: Boolean })
], U.prototype, "canTransition", 2);
z([
  S({ type: Number })
], U.prototype, "cuePosition", 2);
z([
  S({ type: Object })
], U.prototype, "bpmCompat", 2);
z([
  S({ type: Object })
], U.prototype, "activeTransition", 2);
z([
  S({ type: Number })
], U.prototype, "nowMs", 2);
z([
  S({ type: Object })
], U.prototype, "deckA", 2);
z([
  S({ type: Object })
], U.prototype, "deckB", 2);
z([
  S({ type: Boolean })
], U.prototype, "deckBAlreadyBuffered", 2);
z([
  S({ type: Boolean })
], U.prototype, "transitionPending", 2);
z([
  S({ type: Boolean })
], U.prototype, "transitionAcceptedLock", 2);
z([
  S({ type: Object })
], U.prototype, "transitionFeedback", 2);
z([
  j()
], U.prototype, "_optimisticVolume", 2);
U = z([
  be("ma-dj-mixer-center")
], U);
var Cr = Object.defineProperty, Er = Object.getOwnPropertyDescriptor, W = (e, t, i, r) => {
  for (var n = r > 1 ? void 0 : r ? Er(t, i) : t, s = e.length - 1, o; s >= 0; s--)
    (o = e[s]) && (n = (r ? o(t, i, n) : o(n)) || n);
  return r && n && Cr(t, i, n), n;
};
const pe = 68, De = 28;
let F = class extends G {
  constructor() {
    super(...arguments), this.lang = "de", this.queueItems = [], this.loadedDeckBId = null, this.searchResults = [], this.playlists = [], this.loadingSearch = !1, this.signedImages = {}, this.guestModeEnabled = !1, this._activeTab = "queue", this._query = "", this._dragSourceId = null, this._dragSourceIdx = -1, this._dropTargetIdx = null, this._activePlaylistId = null, this._dragPointerId = null, this._lastPointerY = 0, this._autoScrollRaf = null, this._autoScrollTick = () => {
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
          i = -Math.ceil(r * De), this._lastPointerY <= t.top && (i = -De);
        } else if (this._lastPointerY > t.bottom - pe) {
          const r = Math.max(0, Math.min(1, (this._lastPointerY - (t.bottom - pe)) / pe));
          i = Math.ceil(r * De), this._lastPointerY >= t.bottom && (i = De);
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
    return O(t) ? t : null;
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
      const r = i.getBoundingClientRect(), n = Number(i.dataset.queueIdx ?? 0), s = r.top + r.height / 2;
      if (this._lastPointerY >= s)
        t = n;
      else {
        t = n;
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
    const e = D(this.lang).queue;
    if (this.queueItems.length === 0)
      return u`<div class="empty-hint">${e.emptyQueue}</div>`;
    const t = this._dragSourceId !== null;
    return u`
      ${t && this._dropTargetIdx !== null ? u`<div class="drag-banner">
            ${e.dragBanner(this._dropTargetIdx + 1)}
          </div>` : w}
      <div class="track-list">
        ${this.queueItems.map((i, r) => {
      const n = i.queue_item_id === this.loadedDeckBId, s = i.queue_item_id === this._dragSourceId, o = t && this._dropTargetIdx === r && r < this._dragSourceIdx, a = t && this._dropTargetIdx === r && r > this._dragSourceIdx, l = this._img(i.image_url);
      return u`
            <div
              class="track-row ${n ? "loaded-b" : ""} ${s ? "dragging" : ""} ${o ? "drop-before" : ""} ${a ? "drop-after" : ""}"
              data-queue-idx=${String(r)}
              data-drop-label=${`→ Pos #${r + 1}`}
            >
              <div class="row-main">
                <span
                  class="drag-handle"
                  title=${e.dragHandleTitle}
                  @pointerdown=${(d) => this._onHandlePointerDown(i, r, d)}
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
                      </span>` : w}
                  ${i.is_live || i.media_type === "radio" ? u`<span class="pill on-air" style="padding:2px 6px;font-size:10px;">LIVE</span>` : u`
                        ${i.bpm ? u`<span class="row-bpm">${qe(i.bpm)}</span>` : w}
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
                    ` : w}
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
    const e = D(this.lang).queue;
    return u`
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

      ${this.playlists.length > 0 ? u`
            <div class="playlist-strip">
              ${this.playlists.map(
      (t) => u`
                  <button
                    class="playlist-chip ${this._activePlaylistId === t.item_id ? "active" : ""}"
                    @click=${() => this._onPlaylistClick(t)}
                  >
                    ♫ ${t.name}
                  </button>
                `
    )}
            </div>
          ` : w}

      ${this.searchResults.length === 0 ? u`<div class="empty-hint">
            ${this.loadingSearch ? e.loadingResults : e.emptySearchHint}
          </div>` : u`
            <div class="track-list">
              ${this.searchResults.map((t) => {
      const i = this._img(t.image_url);
      return u`
                  <div class="track-row">
                    <div class="row-main">
                      <div class="row-cover">
                        ${i ? u`<img src=${i} alt=${t.title} />` : "♪"}
                      </div>
                      <div class="row-info">
                        <div class="row-title" title=${t.title}>${t.title}</div>
                        <div class="row-artist" title=${t.artist}>${t.artist || e.unknownArtist}</div>
                      </div>
                      <div class="row-meta">
                        ${t.is_live || t.media_type === "radio" ? u`<span class="pill on-air" style="padding:2px 6px;font-size:10px;">LIVE</span>` : u`
                              ${t.bpm ? u`<span class="row-bpm">${qe(t.bpm)}</span>` : w}
                              <span>${Z(t.duration)}</span>
                            `}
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
    const e = D(this.lang).queue;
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
F.styles = [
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
W([
  S({ type: String })
], F.prototype, "lang", 2);
W([
  S({ type: Array })
], F.prototype, "queueItems", 2);
W([
  S({ type: String })
], F.prototype, "loadedDeckBId", 2);
W([
  S({ type: Array })
], F.prototype, "searchResults", 2);
W([
  S({ type: Array })
], F.prototype, "playlists", 2);
W([
  S({ type: Boolean })
], F.prototype, "loadingSearch", 2);
W([
  S({ type: Object })
], F.prototype, "signedImages", 2);
W([
  S({ type: Boolean })
], F.prototype, "guestModeEnabled", 2);
W([
  j()
], F.prototype, "_activeTab", 2);
W([
  j()
], F.prototype, "_query", 2);
W([
  j()
], F.prototype, "_dragSourceId", 2);
W([
  j()
], F.prototype, "_dragSourceIdx", 2);
W([
  j()
], F.prototype, "_dropTargetIdx", 2);
W([
  j()
], F.prototype, "_activePlaylistId", 2);
W([
  Ce(".tab-body")
], F.prototype, "_scrollEl", 2);
F = W([
  be("ma-dj-queue-browser")
], F);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const jr = { CHILD: 2 }, Br = (e) => (...t) => ({ _$litDirective$: e, values: t });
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
class bt extends Lr {
  constructor(t) {
    if (super(t), this.it = w, t.type !== jr.CHILD) throw Error(this.constructor.directiveName + "() can only be used in child bindings");
  }
  render(t) {
    if (t === w || t == null) return this._t = void 0, this.it = t;
    if (t === ae) return t;
    if (typeof t != "string") throw Error(this.constructor.directiveName + "() called with a non-string value");
    if (t === this.it) return this._t;
    this.it = t;
    const i = [t];
    return i.raw = i, this._t = { _$litType$: this.constructor.resultType, strings: i, values: [] };
  }
}
bt.directiveName = "unsafeHTML", bt.resultType = 1;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
class vt extends bt {
}
vt.directiveName = "unsafeSVG", vt.resultType = 2;
const Ot = Br(vt);
function Dr(e) {
  return e && e.__esModule && Object.prototype.hasOwnProperty.call(e, "default") ? e.default : e;
}
var he = {}, Qe, zt;
function Ir() {
  return zt || (zt = 1, Qe = function() {
    return typeof Promise == "function" && Promise.prototype && Promise.prototype.then;
  }), Qe;
}
var Ge = {}, ie = {}, Wt;
function le() {
  if (Wt) return ie;
  Wt = 1;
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
var Ke = {}, Ht;
function St() {
  return Ht || (Ht = 1, (function(e) {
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
    }, e.from = function(r, n) {
      if (e.isValid(r))
        return r;
      try {
        return t(r);
      } catch {
        return n;
      }
    };
  })(Ke)), Ke;
}
var Je, Vt;
function Mr() {
  if (Vt) return Je;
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
  }, Je = e, Je;
}
var Ye, Qt;
function Nr() {
  if (Qt) return Ye;
  Qt = 1;
  function e(t) {
    if (!t || t < 1)
      throw new Error("BitMatrix size must be defined and greater than 0");
    this.size = t, this.data = new Uint8Array(t * t), this.reservedBit = new Uint8Array(t * t);
  }
  return e.prototype.set = function(t, i, r, n) {
    const s = t * this.size + i;
    this.data[s] = r, n && (this.reservedBit[s] = !0);
  }, e.prototype.get = function(t, i) {
    return this.data[t * this.size + i];
  }, e.prototype.xor = function(t, i, r) {
    this.data[t * this.size + i] ^= r;
  }, e.prototype.isReserved = function(t, i) {
    return this.reservedBit[t * this.size + i];
  }, Ye = e, Ye;
}
var Ze = {}, Gt;
function Rr() {
  return Gt || (Gt = 1, (function(e) {
    const t = le().getSymbolSize;
    e.getRowColCoords = function(r) {
      if (r === 1) return [];
      const n = Math.floor(r / 7) + 2, s = t(r), o = s === 145 ? 26 : Math.ceil((s - 13) / (2 * n - 2)) * 2, a = [s - 7];
      for (let l = 1; l < n - 1; l++)
        a[l] = a[l - 1] - o;
      return a.push(6), a.reverse();
    }, e.getPositions = function(r) {
      const n = [], s = e.getRowColCoords(r), o = s.length;
      for (let a = 0; a < o; a++)
        for (let l = 0; l < o; l++)
          a === 0 && l === 0 || // top-left
          a === 0 && l === o - 1 || // bottom-left
          a === o - 1 && l === 0 || n.push([s[a], s[l]]);
      return n;
    };
  })(Ze)), Ze;
}
var Xe = {}, Kt;
function qr() {
  if (Kt) return Xe;
  Kt = 1;
  const e = le().getSymbolSize, t = 7;
  return Xe.getPositions = function(r) {
    const n = e(r);
    return [
      // top-left
      [0, 0],
      // top-right
      [n - t, 0],
      // bottom-left
      [0, n - t]
    ];
  }, Xe;
}
var et = {}, Jt;
function Ur() {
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
    e.isValid = function(n) {
      return n != null && n !== "" && !isNaN(n) && n >= 0 && n <= 7;
    }, e.from = function(n) {
      return e.isValid(n) ? parseInt(n, 10) : void 0;
    }, e.getPenaltyN1 = function(n) {
      const s = n.size;
      let o = 0, a = 0, l = 0, d = null, c = null;
      for (let p = 0; p < s; p++) {
        a = l = 0, d = c = null;
        for (let h = 0; h < s; h++) {
          let f = n.get(p, h);
          f === d ? a++ : (a >= 5 && (o += t.N1 + (a - 5)), d = f, a = 1), f = n.get(h, p), f === c ? l++ : (l >= 5 && (o += t.N1 + (l - 5)), c = f, l = 1);
        }
        a >= 5 && (o += t.N1 + (a - 5)), l >= 5 && (o += t.N1 + (l - 5));
      }
      return o;
    }, e.getPenaltyN2 = function(n) {
      const s = n.size;
      let o = 0;
      for (let a = 0; a < s - 1; a++)
        for (let l = 0; l < s - 1; l++) {
          const d = n.get(a, l) + n.get(a, l + 1) + n.get(a + 1, l) + n.get(a + 1, l + 1);
          (d === 4 || d === 0) && o++;
        }
      return o * t.N2;
    }, e.getPenaltyN3 = function(n) {
      const s = n.size;
      let o = 0, a = 0, l = 0;
      for (let d = 0; d < s; d++) {
        a = l = 0;
        for (let c = 0; c < s; c++)
          a = a << 1 & 2047 | n.get(d, c), c >= 10 && (a === 1488 || a === 93) && o++, l = l << 1 & 2047 | n.get(c, d), c >= 10 && (l === 1488 || l === 93) && o++;
      }
      return o * t.N3;
    }, e.getPenaltyN4 = function(n) {
      let s = 0;
      const o = n.data.length;
      for (let l = 0; l < o; l++) s += n.data[l];
      return Math.abs(Math.ceil(s * 100 / o / 5) - 10) * t.N4;
    };
    function i(r, n, s) {
      switch (r) {
        case e.Patterns.PATTERN000:
          return (n + s) % 2 === 0;
        case e.Patterns.PATTERN001:
          return n % 2 === 0;
        case e.Patterns.PATTERN010:
          return s % 3 === 0;
        case e.Patterns.PATTERN011:
          return (n + s) % 3 === 0;
        case e.Patterns.PATTERN100:
          return (Math.floor(n / 2) + Math.floor(s / 3)) % 2 === 0;
        case e.Patterns.PATTERN101:
          return n * s % 2 + n * s % 3 === 0;
        case e.Patterns.PATTERN110:
          return (n * s % 2 + n * s % 3) % 2 === 0;
        case e.Patterns.PATTERN111:
          return (n * s % 3 + (n + s) % 2) % 2 === 0;
        default:
          throw new Error("bad maskPattern:" + r);
      }
    }
    e.applyMask = function(n, s) {
      const o = s.size;
      for (let a = 0; a < o; a++)
        for (let l = 0; l < o; l++)
          s.isReserved(l, a) || s.xor(l, a, i(n, l, a));
    }, e.getBestMask = function(n, s) {
      const o = Object.keys(e.Patterns).length;
      let a = 0, l = 1 / 0;
      for (let d = 0; d < o; d++) {
        s(d), e.applyMask(d, n);
        const c = e.getPenaltyN1(n) + e.getPenaltyN2(n) + e.getPenaltyN3(n) + e.getPenaltyN4(n);
        e.applyMask(d, n), c < l && (l = c, a = d);
      }
      return a;
    };
  })(et)), et;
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
  return Ie.getBlocksCount = function(n, s) {
    switch (s) {
      case e.L:
        return t[(n - 1) * 4 + 0];
      case e.M:
        return t[(n - 1) * 4 + 1];
      case e.Q:
        return t[(n - 1) * 4 + 2];
      case e.H:
        return t[(n - 1) * 4 + 3];
      default:
        return;
    }
  }, Ie.getTotalCodewordsCount = function(n, s) {
    switch (s) {
      case e.L:
        return i[(n - 1) * 4 + 0];
      case e.M:
        return i[(n - 1) * 4 + 1];
      case e.Q:
        return i[(n - 1) * 4 + 2];
      case e.H:
        return i[(n - 1) * 4 + 3];
      default:
        return;
    }
  }, Ie;
}
var tt = {}, xe = {}, Zt;
function Fr() {
  if (Zt) return xe;
  Zt = 1;
  const e = new Uint8Array(512), t = new Uint8Array(256);
  return (function() {
    let r = 1;
    for (let n = 0; n < 255; n++)
      e[n] = r, t[r] = n, r <<= 1, r & 256 && (r ^= 285);
    for (let n = 255; n < 512; n++)
      e[n] = e[n - 255];
  })(), xe.log = function(r) {
    if (r < 1) throw new Error("log(" + r + ")");
    return t[r];
  }, xe.exp = function(r) {
    return e[r];
  }, xe.mul = function(r, n) {
    return r === 0 || n === 0 ? 0 : e[t[r] + t[n]];
  }, xe;
}
var Xt;
function Or() {
  return Xt || (Xt = 1, (function(e) {
    const t = Fr();
    e.mul = function(r, n) {
      const s = new Uint8Array(r.length + n.length - 1);
      for (let o = 0; o < r.length; o++)
        for (let a = 0; a < n.length; a++)
          s[o + a] ^= t.mul(r[o], n[a]);
      return s;
    }, e.mod = function(r, n) {
      let s = new Uint8Array(r);
      for (; s.length - n.length >= 0; ) {
        const o = s[0];
        for (let l = 0; l < n.length; l++)
          s[l] ^= t.mul(n[l], o);
        let a = 0;
        for (; a < s.length && s[a] === 0; ) a++;
        s = s.slice(a);
      }
      return s;
    }, e.generateECPolynomial = function(r) {
      let n = new Uint8Array([1]);
      for (let s = 0; s < r; s++)
        n = e.mul(n, new Uint8Array([1, t.exp(s)]));
      return n;
    };
  })(tt)), tt;
}
var it, ei;
function zr() {
  if (ei) return it;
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
    const n = new Uint8Array(r.length + this.degree);
    n.set(r);
    const s = e.mod(n, this.genPoly), o = this.degree - s.length;
    if (o > 0) {
      const a = new Uint8Array(this.degree);
      return a.set(s, o), a;
    }
    return s;
  }, it = t, it;
}
var rt = {}, nt = {}, st = {}, ti;
function Pi() {
  return ti || (ti = 1, st.isValid = function(t) {
    return !isNaN(t) && t >= 1 && t <= 40;
  }), st;
}
var Q = {}, ii;
function Ci() {
  if (ii) return Q;
  ii = 1;
  const e = "[0-9]+", t = "[A-Z $%*+\\-./:]+";
  let i = "(?:[u3000-u303F]|[u3040-u309F]|[u30A0-u30FF]|[uFF00-uFFEF]|[u4E00-u9FAF]|[u2605-u2606]|[u2190-u2195]|u203B|[u2010u2015u2018u2019u2025u2026u201Cu201Du2225u2260]|[u0391-u0451]|[u00A7u00A8u00B1u00B4u00D7u00F7])+";
  i = i.replace(/u/g, "\\u");
  const r = "(?:(?![A-Z0-9 $%*+\\-./:]|" + i + `)(?:.|[\r
]))+`;
  Q.KANJI = new RegExp(i, "g"), Q.BYTE_KANJI = new RegExp("[^A-Z0-9 $%*+\\-./:]+", "g"), Q.BYTE = new RegExp(r, "g"), Q.NUMERIC = new RegExp(e, "g"), Q.ALPHANUMERIC = new RegExp(t, "g");
  const n = new RegExp("^" + i + "$"), s = new RegExp("^" + e + "$"), o = new RegExp("^[A-Z0-9 $%*+\\-./:]+$");
  return Q.testKanji = function(l) {
    return n.test(l);
  }, Q.testNumeric = function(l) {
    return s.test(l);
  }, Q.testAlphanumeric = function(l) {
    return o.test(l);
  }, Q;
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
    }, e.getCharCountIndicator = function(s, o) {
      if (!s.ccBits) throw new Error("Invalid mode: " + s);
      if (!t.isValid(o))
        throw new Error("Invalid version: " + o);
      return o >= 1 && o < 10 ? s.ccBits[0] : o < 27 ? s.ccBits[1] : s.ccBits[2];
    }, e.getBestModeForData = function(s) {
      return i.testNumeric(s) ? e.NUMERIC : i.testAlphanumeric(s) ? e.ALPHANUMERIC : i.testKanji(s) ? e.KANJI : e.BYTE;
    }, e.toString = function(s) {
      if (s && s.id) return s.id;
      throw new Error("Invalid mode");
    }, e.isValid = function(s) {
      return s && s.bit && s.ccBits;
    };
    function r(n) {
      if (typeof n != "string")
        throw new Error("Param is not a string");
      switch (n.toLowerCase()) {
        case "numeric":
          return e.NUMERIC;
        case "alphanumeric":
          return e.ALPHANUMERIC;
        case "kanji":
          return e.KANJI;
        case "byte":
          return e.BYTE;
        default:
          throw new Error("Unknown mode: " + n);
      }
    }
    e.from = function(s, o) {
      if (e.isValid(s))
        return s;
      try {
        return r(s);
      } catch {
        return o;
      }
    };
  })(nt)), nt;
}
var ni;
function Wr() {
  return ni || (ni = 1, (function(e) {
    const t = le(), i = Ai(), r = St(), n = de(), s = Pi(), o = 7973, a = t.getBCHDigit(o);
    function l(h, f, v) {
      for (let P = 1; P <= 40; P++)
        if (f <= e.getCapacity(P, v, h))
          return P;
    }
    function d(h, f) {
      return n.getCharCountIndicator(h, f) + 4;
    }
    function c(h, f) {
      let v = 0;
      return h.forEach(function(P) {
        const L = d(P.mode, f);
        v += L + P.getBitsLength();
      }), v;
    }
    function p(h, f) {
      for (let v = 1; v <= 40; v++)
        if (c(h, v) <= e.getCapacity(v, f, n.MIXED))
          return v;
    }
    e.from = function(f, v) {
      return s.isValid(f) ? parseInt(f, 10) : v;
    }, e.getCapacity = function(f, v, P) {
      if (!s.isValid(f))
        throw new Error("Invalid QR Code version");
      typeof P > "u" && (P = n.BYTE);
      const L = t.getSymbolTotalCodewords(f), g = i.getTotalCodewordsCount(f, v), b = (L - g) * 8;
      if (P === n.MIXED) return b;
      const x = b - d(P, f);
      switch (P) {
        case n.NUMERIC:
          return Math.floor(x / 10 * 3);
        case n.ALPHANUMERIC:
          return Math.floor(x / 11 * 2);
        case n.KANJI:
          return Math.floor(x / 13);
        case n.BYTE:
        default:
          return Math.floor(x / 8);
      }
    }, e.getBestVersionForData = function(f, v) {
      let P;
      const L = r.from(v, r.M);
      if (Array.isArray(f)) {
        if (f.length > 1)
          return p(f, L);
        if (f.length === 0)
          return 1;
        P = f[0];
      } else
        P = f;
      return l(P.mode, P.getLength(), L);
    }, e.getEncodedBits = function(f) {
      if (!s.isValid(f) || f < 7)
        throw new Error("Invalid QR Code version");
      let v = f << 12;
      for (; t.getBCHDigit(v) - a >= 0; )
        v ^= o << t.getBCHDigit(v) - a;
      return f << 12 | v;
    };
  })(rt)), rt;
}
var ot = {}, si;
function Hr() {
  if (si) return ot;
  si = 1;
  const e = le(), t = 1335, i = 21522, r = e.getBCHDigit(t);
  return ot.getEncodedBits = function(s, o) {
    const a = s.bit << 3 | o;
    let l = a << 10;
    for (; e.getBCHDigit(l) - r >= 0; )
      l ^= t << e.getBCHDigit(l) - r;
    return (a << 10 | l) ^ i;
  }, ot;
}
var at = {}, lt, oi;
function Vr() {
  if (oi) return lt;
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
    let n, s, o;
    for (n = 0; n + 3 <= this.data.length; n += 3)
      s = this.data.substr(n, 3), o = parseInt(s, 10), r.put(o, 10);
    const a = this.data.length - n;
    a > 0 && (s = this.data.substr(n), o = parseInt(s, 10), r.put(o, a * 3 + 1));
  }, lt = t, lt;
}
var dt, ai;
function Qr() {
  if (ai) return dt;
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
  return i.getBitsLength = function(n) {
    return 11 * Math.floor(n / 2) + 6 * (n % 2);
  }, i.prototype.getLength = function() {
    return this.data.length;
  }, i.prototype.getBitsLength = function() {
    return i.getBitsLength(this.data.length);
  }, i.prototype.write = function(n) {
    let s;
    for (s = 0; s + 2 <= this.data.length; s += 2) {
      let o = t.indexOf(this.data[s]) * 45;
      o += t.indexOf(this.data[s + 1]), n.put(o, 11);
    }
    this.data.length % 2 && n.put(t.indexOf(this.data[s]), 6);
  }, dt = i, dt;
}
var ct, li;
function Gr() {
  if (li) return ct;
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
    for (let r = 0, n = this.data.length; r < n; r++)
      i.put(this.data[r], 8);
  }, ct = t, ct;
}
var ut, di;
function Kr() {
  if (di) return ut;
  di = 1;
  const e = de(), t = le();
  function i(r) {
    this.mode = e.KANJI, this.data = r;
  }
  return i.getBitsLength = function(n) {
    return n * 13;
  }, i.prototype.getLength = function() {
    return this.data.length;
  }, i.prototype.getBitsLength = function() {
    return i.getBitsLength(this.data.length);
  }, i.prototype.write = function(r) {
    let n;
    for (n = 0; n < this.data.length; n++) {
      let s = t.toSJIS(this.data[n]);
      if (s >= 33088 && s <= 40956)
        s -= 33088;
      else if (s >= 57408 && s <= 60351)
        s -= 49472;
      else
        throw new Error(
          "Invalid SJIS character: " + this.data[n] + `
Make sure your charset is UTF-8`
        );
      s = (s >>> 8 & 255) * 192 + (s & 255), r.put(s, 13);
    }
  }, ut = i, ut;
}
var pt = { exports: {} }, ci;
function Jr() {
  return ci || (ci = 1, (function(e) {
    var t = {
      single_source_shortest_paths: function(i, r, n) {
        var s = {}, o = {};
        o[r] = 0;
        var a = t.PriorityQueue.make();
        a.push(r, 0);
        for (var l, d, c, p, h, f, v, P, L; !a.empty(); ) {
          l = a.pop(), d = l.value, p = l.cost, h = i[d] || {};
          for (c in h)
            h.hasOwnProperty(c) && (f = h[c], v = p + f, P = o[c], L = typeof o[c] > "u", (L || P > v) && (o[c] = v, a.push(c, v), s[c] = d));
        }
        if (typeof n < "u" && typeof o[n] > "u") {
          var g = ["Could not find a path from ", r, " to ", n, "."].join("");
          throw new Error(g);
        }
        return s;
      },
      extract_shortest_path_from_predecessor_list: function(i, r) {
        for (var n = [], s = r; s; )
          n.push(s), i[s], s = i[s];
        return n.reverse(), n;
      },
      find_path: function(i, r, n) {
        var s = t.single_source_shortest_paths(i, r, n);
        return t.extract_shortest_path_from_predecessor_list(
          s,
          n
        );
      },
      /**
       * A very naive priority queue implementation.
       */
      PriorityQueue: {
        make: function(i) {
          var r = t.PriorityQueue, n = {}, s;
          i = i || {};
          for (s in r)
            r.hasOwnProperty(s) && (n[s] = r[s]);
          return n.queue = [], n.sorter = i.sorter || r.default_sorter, n;
        },
        default_sorter: function(i, r) {
          return i.cost - r.cost;
        },
        /**
         * Add a new item to the queue and ensure the highest priority element
         * is at the front of the queue.
         */
        push: function(i, r) {
          var n = { value: i, cost: r };
          this.queue.push(n), this.queue.sort(this.sorter);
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
  })(pt)), pt.exports;
}
var ui;
function Yr() {
  return ui || (ui = 1, (function(e) {
    const t = de(), i = Vr(), r = Qr(), n = Gr(), s = Kr(), o = Ci(), a = le(), l = Jr();
    function d(g) {
      return unescape(encodeURIComponent(g)).length;
    }
    function c(g, b, x) {
      const C = [];
      let q;
      for (; (q = g.exec(x)) !== null; )
        C.push({
          data: q[0],
          index: q.index,
          mode: b,
          length: q[0].length
        });
      return C;
    }
    function p(g) {
      const b = c(o.NUMERIC, t.NUMERIC, g), x = c(o.ALPHANUMERIC, t.ALPHANUMERIC, g);
      let C, q;
      return a.isKanjiModeEnabled() ? (C = c(o.BYTE, t.BYTE, g), q = c(o.KANJI, t.KANJI, g)) : (C = c(o.BYTE_KANJI, t.BYTE, g), q = []), b.concat(x, C, q).sort(function(T, $) {
        return T.index - $.index;
      }).map(function(T) {
        return {
          data: T.data,
          mode: T.mode,
          length: T.length
        };
      });
    }
    function h(g, b) {
      switch (b) {
        case t.NUMERIC:
          return i.getBitsLength(g);
        case t.ALPHANUMERIC:
          return r.getBitsLength(g);
        case t.KANJI:
          return s.getBitsLength(g);
        case t.BYTE:
          return n.getBitsLength(g);
      }
    }
    function f(g) {
      return g.reduce(function(b, x) {
        const C = b.length - 1 >= 0 ? b[b.length - 1] : null;
        return C && C.mode === x.mode ? (b[b.length - 1].data += x.data, b) : (b.push(x), b);
      }, []);
    }
    function v(g) {
      const b = [];
      for (let x = 0; x < g.length; x++) {
        const C = g[x];
        switch (C.mode) {
          case t.NUMERIC:
            b.push([
              C,
              { data: C.data, mode: t.ALPHANUMERIC, length: C.length },
              { data: C.data, mode: t.BYTE, length: C.length }
            ]);
            break;
          case t.ALPHANUMERIC:
            b.push([
              C,
              { data: C.data, mode: t.BYTE, length: C.length }
            ]);
            break;
          case t.KANJI:
            b.push([
              C,
              { data: C.data, mode: t.BYTE, length: d(C.data) }
            ]);
            break;
          case t.BYTE:
            b.push([
              { data: C.data, mode: t.BYTE, length: d(C.data) }
            ]);
        }
      }
      return b;
    }
    function P(g, b) {
      const x = {}, C = { start: {} };
      let q = ["start"];
      for (let _ = 0; _ < g.length; _++) {
        const T = g[_], $ = [];
        for (let m = 0; m < T.length; m++) {
          const E = T[m], k = "" + _ + m;
          $.push(k), x[k] = { node: E, lastCount: 0 }, C[k] = {};
          for (let A = 0; A < q.length; A++) {
            const y = q[A];
            x[y] && x[y].node.mode === E.mode ? (C[y][k] = h(x[y].lastCount + E.length, E.mode) - h(x[y].lastCount, E.mode), x[y].lastCount += E.length) : (x[y] && (x[y].lastCount = E.length), C[y][k] = h(E.length, E.mode) + 4 + t.getCharCountIndicator(E.mode, b));
          }
        }
        q = $;
      }
      for (let _ = 0; _ < q.length; _++)
        C[q[_]].end = 0;
      return { map: C, table: x };
    }
    function L(g, b) {
      let x;
      const C = t.getBestModeForData(g);
      if (x = t.from(b, C), x !== t.BYTE && x.bit < C.bit)
        throw new Error('"' + g + '" cannot be encoded with mode ' + t.toString(x) + `.
 Suggested mode is: ` + t.toString(C));
      switch (x === t.KANJI && !a.isKanjiModeEnabled() && (x = t.BYTE), x) {
        case t.NUMERIC:
          return new i(g);
        case t.ALPHANUMERIC:
          return new r(g);
        case t.KANJI:
          return new s(g);
        case t.BYTE:
          return new n(g);
      }
    }
    e.fromArray = function(b) {
      return b.reduce(function(x, C) {
        return typeof C == "string" ? x.push(L(C, null)) : C.data && x.push(L(C.data, C.mode)), x;
      }, []);
    }, e.fromString = function(b, x) {
      const C = p(b, a.isKanjiModeEnabled()), q = v(C), _ = P(q, x), T = l.find_path(_.map, "start", "end"), $ = [];
      for (let m = 1; m < T.length - 1; m++)
        $.push(_.table[T[m]].node);
      return e.fromArray(f($));
    }, e.rawSplit = function(b) {
      return e.fromArray(
        p(b, a.isKanjiModeEnabled())
      );
    };
  })(at)), at;
}
var pi;
function Zr() {
  if (pi) return Ge;
  pi = 1;
  const e = le(), t = St(), i = Mr(), r = Nr(), n = Rr(), s = qr(), o = Ur(), a = Ai(), l = zr(), d = Wr(), c = Hr(), p = de(), h = Yr();
  function f(_, T) {
    const $ = _.size, m = s.getPositions(T);
    for (let E = 0; E < m.length; E++) {
      const k = m[E][0], A = m[E][1];
      for (let y = -1; y <= 7; y++)
        if (!(k + y <= -1 || $ <= k + y))
          for (let B = -1; B <= 7; B++)
            A + B <= -1 || $ <= A + B || (y >= 0 && y <= 6 && (B === 0 || B === 6) || B >= 0 && B <= 6 && (y === 0 || y === 6) || y >= 2 && y <= 4 && B >= 2 && B <= 4 ? _.set(k + y, A + B, !0, !0) : _.set(k + y, A + B, !1, !0));
    }
  }
  function v(_) {
    const T = _.size;
    for (let $ = 8; $ < T - 8; $++) {
      const m = $ % 2 === 0;
      _.set($, 6, m, !0), _.set(6, $, m, !0);
    }
  }
  function P(_, T) {
    const $ = n.getPositions(T);
    for (let m = 0; m < $.length; m++) {
      const E = $[m][0], k = $[m][1];
      for (let A = -2; A <= 2; A++)
        for (let y = -2; y <= 2; y++)
          A === -2 || A === 2 || y === -2 || y === 2 || A === 0 && y === 0 ? _.set(E + A, k + y, !0, !0) : _.set(E + A, k + y, !1, !0);
    }
  }
  function L(_, T) {
    const $ = _.size, m = d.getEncodedBits(T);
    let E, k, A;
    for (let y = 0; y < 18; y++)
      E = Math.floor(y / 3), k = y % 3 + $ - 8 - 3, A = (m >> y & 1) === 1, _.set(E, k, A, !0), _.set(k, E, A, !0);
  }
  function g(_, T, $) {
    const m = _.size, E = c.getEncodedBits(T, $);
    let k, A;
    for (k = 0; k < 15; k++)
      A = (E >> k & 1) === 1, k < 6 ? _.set(k, 8, A, !0) : k < 8 ? _.set(k + 1, 8, A, !0) : _.set(m - 15 + k, 8, A, !0), k < 8 ? _.set(8, m - k - 1, A, !0) : k < 9 ? _.set(8, 15 - k - 1 + 1, A, !0) : _.set(8, 15 - k - 1, A, !0);
    _.set(m - 8, 8, 1, !0);
  }
  function b(_, T) {
    const $ = _.size;
    let m = -1, E = $ - 1, k = 7, A = 0;
    for (let y = $ - 1; y > 0; y -= 2)
      for (y === 6 && y--; ; ) {
        for (let B = 0; B < 2; B++)
          if (!_.isReserved(E, y - B)) {
            let te = !1;
            A < T.length && (te = (T[A] >>> k & 1) === 1), _.set(E, y - B, te), k--, k === -1 && (A++, k = 7);
          }
        if (E += m, E < 0 || $ <= E) {
          E -= m, m = -m;
          break;
        }
      }
  }
  function x(_, T, $) {
    const m = new i();
    $.forEach(function(B) {
      m.put(B.mode.bit, 4), m.put(B.getLength(), p.getCharCountIndicator(B.mode, _)), B.write(m);
    });
    const E = e.getSymbolTotalCodewords(_), k = a.getTotalCodewordsCount(_, T), A = (E - k) * 8;
    for (m.getLengthInBits() + 4 <= A && m.put(0, 4); m.getLengthInBits() % 8 !== 0; )
      m.putBit(0);
    const y = (A - m.getLengthInBits()) / 8;
    for (let B = 0; B < y; B++)
      m.put(B % 2 ? 17 : 236, 8);
    return C(m, _, T);
  }
  function C(_, T, $) {
    const m = e.getSymbolTotalCodewords(T), E = a.getTotalCodewordsCount(T, $), k = m - E, A = a.getBlocksCount(T, $), y = m % A, B = A - y, te = Math.floor(m / A), _e = Math.floor(k / A), ji = _e + 1, Tt = te - _e, Bi = new l(Tt);
    let Oe = 0;
    const Ee = new Array(A), At = new Array(A);
    let ze = 0;
    const Li = new Uint8Array(_.buffer);
    for (let ce = 0; ce < A; ce++) {
      const He = ce < B ? _e : ji;
      Ee[ce] = Li.slice(Oe, Oe + He), At[ce] = Bi.encode(Ee[ce]), Oe += He, ze = Math.max(ze, He);
    }
    const We = new Uint8Array(m);
    let Pt = 0, K, J;
    for (K = 0; K < ze; K++)
      for (J = 0; J < A; J++)
        K < Ee[J].length && (We[Pt++] = Ee[J][K]);
    for (K = 0; K < Tt; K++)
      for (J = 0; J < A; J++)
        We[Pt++] = At[J][K];
    return We;
  }
  function q(_, T, $, m) {
    let E;
    if (Array.isArray(_))
      E = h.fromArray(_);
    else if (typeof _ == "string") {
      let te = T;
      if (!te) {
        const _e = h.rawSplit(_);
        te = d.getBestVersionForData(_e, $);
      }
      E = h.fromString(_, te || 40);
    } else
      throw new Error("Invalid data");
    const k = d.getBestVersionForData(E, $);
    if (!k)
      throw new Error("The amount of data is too big to be stored in a QR Code");
    if (!T)
      T = k;
    else if (T < k)
      throw new Error(
        `
The chosen QR Code version cannot contain this amount of data.
Minimum version required to store current data is: ` + k + `.
`
      );
    const A = x(T, $, E), y = e.getSymbolSize(T), B = new r(y);
    return f(B, T), v(B), P(B, T), g(B, $, 0), T >= 7 && L(B, T), b(B, A), isNaN(m) && (m = o.getBestMask(
      B,
      g.bind(null, B, $)
    )), o.applyMask(m, B), g(B, $, m), {
      modules: B,
      version: T,
      errorCorrectionLevel: $,
      maskPattern: m,
      segments: E
    };
  }
  return Ge.create = function(T, $) {
    if (typeof T > "u" || T === "")
      throw new Error("No input text");
    let m = t.M, E, k;
    return typeof $ < "u" && (m = t.from($.errorCorrectionLevel, t.M), E = d.from($.version), k = o.from($.maskPattern), $.toSJISFunc && e.setToSJISFunction($.toSJISFunc)), q(T, E, m, k);
  }, Ge;
}
var ht = {}, ft = {}, hi;
function Ei() {
  return hi || (hi = 1, (function(e) {
    function t(i) {
      if (typeof i == "number" && (i = i.toString()), typeof i != "string")
        throw new Error("Color should be defined as hex string");
      let r = i.slice().replace("#", "").split("");
      if (r.length < 3 || r.length === 5 || r.length > 8)
        throw new Error("Invalid hex color: " + i);
      (r.length === 3 || r.length === 4) && (r = Array.prototype.concat.apply([], r.map(function(s) {
        return [s, s];
      }))), r.length === 6 && r.push("F", "F");
      const n = parseInt(r.join(""), 16);
      return {
        r: n >> 24 & 255,
        g: n >> 16 & 255,
        b: n >> 8 & 255,
        a: n & 255,
        hex: "#" + r.slice(0, 6).join("")
      };
    }
    e.getOptions = function(r) {
      r || (r = {}), r.color || (r.color = {});
      const n = typeof r.margin > "u" || r.margin === null || r.margin < 0 ? 4 : r.margin, s = r.width && r.width >= 21 ? r.width : void 0, o = r.scale || 4;
      return {
        width: s,
        scale: s ? 4 : o,
        margin: n,
        color: {
          dark: t(r.color.dark || "#000000ff"),
          light: t(r.color.light || "#ffffffff")
        },
        type: r.type,
        rendererOpts: r.rendererOpts || {}
      };
    }, e.getScale = function(r, n) {
      return n.width && n.width >= r + n.margin * 2 ? n.width / (r + n.margin * 2) : n.scale;
    }, e.getImageWidth = function(r, n) {
      const s = e.getScale(r, n);
      return Math.floor((r + n.margin * 2) * s);
    }, e.qrToImageData = function(r, n, s) {
      const o = n.modules.size, a = n.modules.data, l = e.getScale(o, s), d = Math.floor((o + s.margin * 2) * l), c = s.margin * l, p = [s.color.light, s.color.dark];
      for (let h = 0; h < d; h++)
        for (let f = 0; f < d; f++) {
          let v = (h * d + f) * 4, P = s.color.light;
          if (h >= c && f >= c && h < d - c && f < d - c) {
            const L = Math.floor((h - c) / l), g = Math.floor((f - c) / l);
            P = p[a[L * o + g] ? 1 : 0];
          }
          r[v++] = P.r, r[v++] = P.g, r[v++] = P.b, r[v] = P.a;
        }
    };
  })(ft)), ft;
}
var fi;
function Xr() {
  return fi || (fi = 1, (function(e) {
    const t = Ei();
    function i(n, s, o) {
      n.clearRect(0, 0, s.width, s.height), s.style || (s.style = {}), s.height = o, s.width = o, s.style.height = o + "px", s.style.width = o + "px";
    }
    function r() {
      try {
        return document.createElement("canvas");
      } catch {
        throw new Error("You need to specify a canvas element");
      }
    }
    e.render = function(s, o, a) {
      let l = a, d = o;
      typeof l > "u" && (!o || !o.getContext) && (l = o, o = void 0), o || (d = r()), l = t.getOptions(l);
      const c = t.getImageWidth(s.modules.size, l), p = d.getContext("2d"), h = p.createImageData(c, c);
      return t.qrToImageData(h.data, s, l), i(p, d, c), p.putImageData(h, 0, 0), d;
    }, e.renderToDataURL = function(s, o, a) {
      let l = a;
      typeof l > "u" && (!o || !o.getContext) && (l = o, o = void 0), l || (l = {});
      const d = e.render(s, o, l), c = l.type || "image/png", p = l.rendererOpts || {};
      return d.toDataURL(c, p.quality);
    };
  })(ht)), ht;
}
var gt = {}, gi;
function en() {
  if (gi) return gt;
  gi = 1;
  const e = Ei();
  function t(n, s) {
    const o = n.a / 255, a = s + '="' + n.hex + '"';
    return o < 1 ? a + " " + s + '-opacity="' + o.toFixed(2).slice(1) + '"' : a;
  }
  function i(n, s, o) {
    let a = n + s;
    return typeof o < "u" && (a += " " + o), a;
  }
  function r(n, s, o) {
    let a = "", l = 0, d = !1, c = 0;
    for (let p = 0; p < n.length; p++) {
      const h = Math.floor(p % s), f = Math.floor(p / s);
      !h && !d && (d = !0), n[p] ? (c++, p > 0 && h > 0 && n[p - 1] || (a += d ? i("M", h + o, 0.5 + f + o) : i("m", l, 0), l = 0, d = !1), h + 1 < s && n[p + 1] || (a += i("h", c), c = 0)) : l++;
    }
    return a;
  }
  return gt.render = function(s, o, a) {
    const l = e.getOptions(o), d = s.modules.size, c = s.modules.data, p = d + l.margin * 2, h = l.color.light.a ? "<path " + t(l.color.light, "fill") + ' d="M0 0h' + p + "v" + p + 'H0z"/>' : "", f = "<path " + t(l.color.dark, "stroke") + ' d="' + r(c, d, l.margin) + '"/>', v = 'viewBox="0 0 ' + p + " " + p + '"', L = '<svg xmlns="http://www.w3.org/2000/svg" ' + (l.width ? 'width="' + l.width + '" height="' + l.width + '" ' : "") + v + ' shape-rendering="crispEdges">' + h + f + `</svg>
`;
    return typeof a == "function" && a(null, L), L;
  }, gt;
}
var mi;
function tn() {
  if (mi) return he;
  mi = 1;
  const e = Ir(), t = Zr(), i = Xr(), r = en();
  function n(s, o, a, l, d) {
    const c = [].slice.call(arguments, 1), p = c.length, h = typeof c[p - 1] == "function";
    if (!h && !e())
      throw new Error("Callback required as last argument");
    if (h) {
      if (p < 2)
        throw new Error("Too few arguments provided");
      p === 2 ? (d = a, a = o, o = l = void 0) : p === 3 && (o.getContext && typeof d > "u" ? (d = l, l = void 0) : (d = l, l = a, a = o, o = void 0));
    } else {
      if (p < 1)
        throw new Error("Too few arguments provided");
      return p === 1 ? (a = o, o = l = void 0) : p === 2 && !o.getContext && (l = a, a = o, o = void 0), new Promise(function(f, v) {
        try {
          const P = t.create(a, l);
          f(s(P, o, l));
        } catch (P) {
          v(P);
        }
      });
    }
    try {
      const f = t.create(a, l);
      d(null, s(f, o, l));
    } catch (f) {
      d(f);
    }
  }
  return he.create = t.create, he.toCanvas = n.bind(null, i.render), he.toDataURL = n.bind(null, i.renderToDataURL), he.toString = n.bind(null, function(s, o, a) {
    return r.render(s, a);
  }), he;
}
var rn = tn();
const nn = /* @__PURE__ */ Dr(rn);
function sn(e) {
  const t = String(e || "");
  if (!t) return "";
  const r = nn.create(t, { errorCorrectionLevel: "M" }).modules, n = r.size, s = 2, o = n + s * 2, a = [];
  for (let l = 0; l < n; l += 1)
    for (let d = 0; d < n; d += 1)
      r.get(d, l) && a.push(`M${d + s},${l + s}h1v1h-1z`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${o} ${o}" shape-rendering="crispEdges" role="img" aria-label="QR Code"><rect width="${o}" height="${o}" fill="#ffffff"/><path d="${a.join("")}" fill="#080a0e"/></svg>`;
}
var on = Object.defineProperty, an = Object.getOwnPropertyDescriptor, ee = (e, t, i, r) => {
  for (var n = r > 1 ? void 0 : r ? an(t, i) : t, s = e.length - 1, o; s >= 0; s--)
    (o = e[s]) && (n = (r ? o(t, i, n) : o(n)) || n);
  return r && n && on(t, i, n), n;
};
let V = class extends G {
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
    const e = D(this.lang).guestHost;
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
    const r = D(this.lang).guestHost, n = this.guest;
    return u`
      <div class="master-row">
        <div>
          <div style="font-weight:800;font-size:14px;">${r.masterLabel}</div>
          ${n.expires_at ? u`<div class="hint">${r.expiresAt(n.expires_at.replace("T", " ").slice(0, 16) + " UTC")}</div>` : w}
        </div>
        <button
          type="button"
          class="switch-btn ${n.enabled ? "active" : ""}"
          @click=${() => this._emitConfig({ enabled: !n.enabled })}
        >
          ${n.enabled ? `● ${r.masterOn}` : r.masterOff}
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
              </div>` : w}
        </div>
      </div>

      <div class="field-row">
        <div class="field">
          <label for="guest-party-name">${r.partyNameLabel}</label>
          <input
            id="guest-party-name"
            type="text"
            maxlength="60"
            .value=${n.party_name}
            @change=${(s) => this._emitConfig({ party_name: s.target.value })}
          />
        </div>
        <div class="field">
          <label for="guest-expire">${r.autoExpireLabel}</label>
          <select
            id="guest-expire"
            .value=${String(n.auto_expire_hours)}
            @change=${(s) => this._emitConfig({
      auto_expire_hours: Number(s.target.value)
    })}
          >
            <option value="0">${r.expireOff}</option>
            ${[4, 8, 12, 24].map(
      (s) => u`<option value=${String(s)}>${r.expireHours(s)}</option>`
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
          .value=${n.public_ha_url || ""}
          @change=${(s) => this._emitConfig({ public_ha_url: s.target.value })}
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
    const e = D(this.lang).guestHost, t = this.guest, i = [
      { key: "guest_allow_queue_add", title: e.permQueueAdd, desc: e.permQueueAddDesc },
      { key: "guest_require_approval", title: e.permRequireApproval, desc: e.permRequireApprovalDesc },
      { key: "guest_allow_play_next", title: e.permPlayNext, desc: e.permPlayNextDesc },
      { key: "guest_allow_load_deck_b", title: e.permLoadDeckB, desc: e.permLoadDeckBDesc },
      { key: "guest_allow_skip", title: e.permSkip, desc: e.permSkipDesc }
    ];
    return u`
      ${i.map((r) => {
      const n = !!t.permissions[r.key];
      return u`
          <div class="perm-item">
            <div>
              <div class="perm-title">${r.title}</div>
              <div class="perm-desc">${r.desc}</div>
            </div>
            <button
              type="button"
              class="switch-btn ${n ? "active" : ""}"
              @click=${() => this._emitConfig({ [r.key]: !n })}
            >
              ${n ? e.masterOn : e.masterOff}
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
    const e = D(this.lang).guestHost, t = this.guest.inbox ?? [];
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
    const e = D(this.lang).guestHost, t = this.guest.resolved_public_ha_url || this.guest.public_ha_url || this.haOrigin, i = _r(t), r = this.haOrigin ? `${this.haOrigin.replace(/\/+$/, "")}/ma-dj-app/` : "/ma-dj-app/";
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
              ` : w}
          ${this.pwaContext?.logoutOAuth ? u`
                <button
                  type="button"
                  class="action-btn danger"
                  @click=${() => void this.pwaContext?.logoutOAuth?.()}
                >
                  ${e.pwaLogout}
                </button>
              ` : w}
        </div>
        ${this.pwaContext?.isIos && !this.pwaContext.isStandalone ? u`<div class="hint">${e.pwaIosHint}</div>` : w}
        <div class="hint">
          <a href=${r} target="_blank" rel="noopener" style="color:var(--dj-deck-a);">
            ${e.pwaLocalLink}
          </a>
        </div>
      </div>
    `;
  }
  render() {
    const e = D(this.lang).guestHost, t = this.guest, i = t.resolved_public_ha_url || t.public_ha_url || "", r = br(t.party_token, i), n = this.haOrigin ? vr(t.party_token, this.haOrigin) : "", s = sn(r), o = t.inbox?.length ?? 0;
    return this._fullscreenQr ? u`
        <div class="fullscreen-qr" role="dialog" aria-modal="true">
          <h2>${t.party_name}</h2>
          <div class="fullscreen-qr-box">${Ot(s)}</div>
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
            ${o > 0 ? u`<span class="inbox-badge">${o}</span>` : w}
          </button>
          <button
            class="tab-btn ${this._tab === "pwa" ? "active" : ""}"
            @click=${() => this._tab = "pwa"}
          >
            ${e.tabPwa}
          </button>
        </div>

        <div class="modal-body">
          ${this._tab === "session" ? this._renderSessionTab(r, n, s) : this._tab === "permissions" ? this._renderPermissionsTab() : this._tab === "inbox" ? this._renderInboxTab() : this._renderPwaTab()}
        </div>
      </div>
    `;
  }
};
V.styles = [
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
ee([
  S({ type: String })
], V.prototype, "lang", 2);
ee([
  S({ type: Object })
], V.prototype, "guest", 2);
ee([
  S({ type: String })
], V.prototype, "haOrigin", 2);
ee([
  S({ type: Object })
], V.prototype, "pwaContext", 2);
ee([
  S({ type: String })
], V.prototype, "initialTab", 2);
ee([
  j()
], V.prototype, "_tab", 2);
ee([
  j()
], V.prototype, "_copied", 2);
ee([
  j()
], V.prototype, "_fullscreenQr", 2);
V = ee([
  be("ma-dj-guest-modal")
], V);
var ln = Object.defineProperty, dn = Object.getOwnPropertyDescriptor, M = (e, t, i, r) => {
  for (var n = r > 1 ? void 0 : r ? dn(t, i) : t, s = e.length - 1, o; s >= 0; s--)
    (o = e[s]) && (n = (r ? o(t, i, n) : o(n)) || n);
  return r && n && ln(t, i, n), n;
};
const bi = {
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
}, ke = 3600, vi = 12e4;
let I = class extends G {
  constructor() {
    super(...arguments), this.narrow = !1, this._state = null, this._guestModalOpen = !1, this._guestModalTab = "session", this._guestDeckBToast = null, this._wsError = null, this._nowMs = Date.now(), this._manualDeckBId = null, this._cuePosition = null, this._signedImages = {}, this._previewSignedUrl = null, this._previewSignedExpiresAt = 0, this._previewForUri = null, this._previewWindowStart = 0, this._previewRequestToken = 0, this._waveform = null, this._waveformForUri = null, this._searchResults = [], this._playlists = [], this._loadingSearch = !1, this._activeTransition = null, this._transitionPending = !1, this._transitionAcceptedLock = !1, this._transitionFeedback = null, this._unsubState = null, this._tickInterval = null, this._acceptLockTimer = null, this._feedbackTimer = null, this._subscribing = !1, this._signingImages = /* @__PURE__ */ new Set(), this._previewSignSeq = 0, this._seenGuestDeckBNoticeId = null, this._guestToastTimer = null, this._onWakeResume = () => {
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
      t && t.uri !== this._waveformForUri && (this._waveformForUri = t.uri, this._waveform = null, !t.is_live && t.is_seekable && this._fetchWaveform(t)), t && t.uri !== this._previewForUri && (this._previewSignedUrl = null, this._previewSignedExpiresAt = 0, this._previewWindowStart = 0, this._previewForUri = t.uri, t.can_preview !== !1 && this._presignPreviewForTrack(t, 0, ye));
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
            r && r.id && r.id !== this._seenGuestDeckBNoticeId && (this._seenGuestDeckBNoticeId = r.id, r.queue_item_id && !e.guest?.deck_b_locked && (this._manualDeckBId = r.queue_item_id, this._cuePosition = null), this._guestDeckBToast = D(this._lang).guestHost.guestLoadedDeckBToast(
              r.title || "Track"
            ), this._guestToastTimer !== null && window.clearTimeout(this._guestToastTimer), this._guestToastTimer = window.setTimeout(() => {
              this._guestDeckBToast = null, this._guestToastTimer = null;
            }, 6e3));
          },
          { type: "ma_dj/subscribe_state" }
        );
      } catch (e) {
        this._wsError = D(this._lang).errors.wsFailed(String(e));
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
    if (O(e)) return this._prefixProxyUrl(e);
    if (!this.hass?.callWS) return null;
    try {
      const i = await this.hass.callWS({
        type: "auth/sign_path",
        path: e,
        expires: t
      });
      if (i && O(i.path))
        return this._prefixProxyUrl(i.path);
    } catch {
    }
    return null;
  }
  _resolveSafeImageUrl(e) {
    if (!e) return null;
    if (O(e)) return this._prefixProxyUrl(e);
    const t = this._signedImages[e];
    return t && Date.now() < t.expiresAt && O(t.url) ? this._prefixProxyUrl(t.url) : null;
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
    const i = Date.now();
    for (const r of e) {
      if (!r.startsWith("/api/ma_dj/") || O(r) || this._signingImages.has(r))
        continue;
      const n = this._signedImages[r];
      n && i < n.expiresAt - vi || (this._signingImages.add(r), this._signPath(r, ke).then((s) => {
        s && (this._signedImages = {
          ...this._signedImages,
          [r]: {
            url: s,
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
  async _presignPreviewForTrack(e, t = 0, i = ye) {
    if (!e.uri || !this.hass?.callWS || e.can_preview === !1) return;
    const r = !!(e.is_live || e.media_type === "radio"), n = r ? 0 : Math.max(0, Math.floor(t)), s = r ? 600 : Math.max(5, Math.min(45, Math.round(i)));
    this._previewSignSeq += 1;
    const o = this._previewSignSeq, a = {
      uri: e.uri,
      start: n,
      duration: s
    };
    r && (a.live = 1), e.provider && (a.provider = e.provider), e.item_id && (a.item_id = e.item_id);
    const l = `/api/ma_dj/preview?b64=${wr(JSON.stringify(a))}`, d = await this._signPath(l, ke);
    if (!(o !== this._previewSignSeq || this._previewForUri !== e.uri)) {
      if (!d) {
        this._previewSignedUrl = null, this._previewSignedExpiresAt = 0;
        return;
      }
      this._previewSignedUrl = d, this._previewWindowStart = n, this._previewSignedExpiresAt = Date.now() + ke * 1e3 - vi, this._previewRequestToken += 1;
    }
  }
  async _onRequestPreview(e) {
    const t = e.detail, i = "track" in t, r = i ? t.track : t, n = i ? t.start : 0, s = i ? t.duration ?? ye : ye;
    this._previewForUri = r.uri, await this._presignPreviewForTrack(r, n, s), this._previewSignedUrl || (this._wsError = D(this._lang).errors.previewSignFailed);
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
        this._wsError = D(this._lang).errors.seekFailed(String(i));
      }
  }
  async _onConfigChange(e) {
    if (this.hass?.callWS)
      try {
        await this.hass.callWS({ type: "ma_dj/set_config", values: e });
      } catch (t) {
        this._wsError = D(this._lang).errors.configSaveFailed(String(t));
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
        this._wsError = D(this._lang).errors.enableCrossfadeFailed(String(t));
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
      const n = await this.hass.callWS(r);
      if (n?.status === "accepted") {
        const s = this._state?.config ?? bi, o = !!i.is_live, a = o || !!t.is_live, l = !s.dj_adaptive_transitions && s.dj_transition_preset === "quick_cut" ? 2 : a ? Math.min(s.crossfade_duration, 6) : s.crossfade_duration;
        this._activeTransition = {
          targetQueueItemId: i.queue_item_id,
          targetTitle: i.title,
          startedAtMs: Date.now(),
          durationSec: l,
          isLiveTarget: o
        }, this._manualDeckBId = null, this._cuePosition = null, this._setAcceptedLock();
      } else
        this._showTransitionFeedback(fr(n?.status, this._lang));
    } catch {
      this._showTransitionFeedback({
        status: "error",
        kind: "error",
        message: D(this._lang).errors.transitionCommandFailed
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
        this._wsError = D(this._lang).errors.configSaveFailed(String(t));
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
    const e = this._lang, t = D(e), i = this._state, r = i?.config ?? bi, n = i?.players ?? [], s = n.find((b) => b.queue_id === i?.selected_queue_id) ?? null, o = i?.deck_a ?? null, a = Le(i, this._manualDeckBId), l = this._resolveSafeImageUrl(o?.image_url), d = this._resolveSafeImageUrl(a?.image_url), c = this._previewForUri === a?.uri && this._previewSignedUrl && Date.now() < this._previewSignedExpiresAt && O(this._previewSignedUrl) ? this._previewSignedUrl : null, p = {};
    for (const [b, x] of Object.entries(this._signedImages))
      Date.now() < x.expiresAt && O(x.url) && (p[b] = this._prefixProxyUrl(x.url));
    const h = i?.guest ?? null, f = h?.inbox?.length ?? 0, v = this.hasAttribute("standalone-pwa"), P = this.pwaContext?.haBaseUrl || (typeof window < "u" ? window.location.origin : ""), L = i !== null && !i.connected, g = i?.index_in_buffer !== null && i?.index_in_buffer !== void 0 && a?.index !== null && a?.index !== void 0 && a.index <= i.index_in_buffer && a.queue_item_id !== o?.queue_item_id;
    return u`
      <div class="panel-shell">
        <header class="top-bar">
          <div class="brand-group">
            ${this.narrow && !v ? u`<button class="menu-btn" @click=${this._toggleHaMenu} aria-label=${t.topBar.menuAriaLabel}>☰</button>` : w}
            <span class="brand-title">🎧 DJ Desk</span>
          </div>

          <div class="player-selector">
            <select
              .value=${i?.selected_queue_id ?? ""}
              @change=${this._onSelectPlayer}
              aria-label=${t.topBar.selectPlayerAriaLabel}
            >
              ${n.length === 0 ? u`<option value="">${t.topBar.noPlayers}</option>` : n.map(
      (b) => u`
                      <option value=${b.queue_id} ?selected=${b.queue_id === i?.selected_queue_id}>
                        ${b.display_name}
                      </option>
                    `
    )}
            </select>
            <span class="badge-flow ${s?.flow_mode ? "" : "off"}">
              ${s?.flow_mode ? "FLOW" : "XFADE"}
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
                @change=${(b) => this._onConfigChange({
      crossfade_duration: ur(
        Number(b.target.value)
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
                        >${f}</span>` : w}
                  </button>
                ` : w}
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
            ` : w}

        ${L || this._wsError ? u`
              <div class="reconnect-banner" role="alert">
                <span>
                  <strong>${t.banner.disconnectedTitle}</strong>
                  ${this._wsError ? this._wsError : t.banner.reconnecting(i?.reconnect_attempt ?? 1)}
                  ${i?.last_error ? ` – ${i.last_error}` : ""}
                </span>
              </div>
            ` : w}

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
            .player=${s}
            .canTransition=${!!(i?.connected && i?.selected_queue_id && o && a && o.queue_item_id !== a.queue_item_id && a.can_transition !== !1)}
            .cuePosition=${this._cuePosition}
            .bpmCompat=${$i(o?.bpm, a?.bpm, e)}
            .activeTransition=${this._activeTransition}
            .nowMs=${this._nowMs}
            .deckA=${o}
            .deckB=${a}
            .deckBAlreadyBuffered=${g}
            .transitionPending=${this._transitionPending}
            .transitionAcceptedLock=${this._transitionAcceptedLock}
            .transitionFeedback=${this._transitionFeedback}
            @config-change=${(b) => this._onConfigChange(b.detail)}
            @trigger-transition=${this._onTriggerTransition}
            @enable-queue-crossfade=${this._onEnableQueueCrossfade}
            @volume-change=${this._onVolumeChange}
          ></ma-dj-mixer-center>

          <ma-dj-deck-cue
            .lang=${e}
            .track=${a}
            .deckABpm=${o?.bpm ?? null}
            .imageUrl=${d}
            .previewUrl=${c}
            .previewWindowStart=${this._previewWindowStart}
            .previewRequestToken=${this._previewRequestToken}
            .waveform=${this._waveformForUri === a?.uri ? this._waveform : null}
            .cuePosition=${this._cuePosition}
            .alreadyBuffered=${g}
            .guestModeEnabled=${!!h?.enabled}
            .deckBLocked=${!!h?.deck_b_locked}
            @toggle-deck-b-lock=${this._onToggleDeckBLock}
            @request-preview=${this._onRequestPreview}
            @cue-change=${(b) => {
      this._cuePosition = b.detail, this._clearTransitionFeedback();
    }}
          ></ma-dj-deck-cue>
        </main>

        <ma-dj-queue-browser
          .lang=${e}
          .queueItems=${i?.queue_items ?? []}
          .loadedDeckBId=${a?.queue_item_id ?? null}
          .searchResults=${this._searchResults}
          .playlists=${this._playlists}
          .loadingSearch=${this._loadingSearch}
          .signedImages=${p}
          .guestModeEnabled=${!!h?.enabled}
          @queue-pin-toggle=${this._onQueuePinToggle}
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

        ${this._guestModalOpen && h ? u`
              <ma-dj-guest-modal
                .lang=${e}
                .guest=${h}
                .haOrigin=${P}
                .pwaContext=${this.pwaContext ?? null}
                .initialTab=${this._guestModalTab}
                @click=${() => this._guestModalOpen = !1}
                @close=${() => this._guestModalOpen = !1}
                @guest-config-change=${this._onGuestConfigChange}
                @guest-rotate-token=${this._onGuestRotateToken}
                @guest-inbox-action=${this._onGuestInboxAction}
              ></ma-dj-guest-modal>
            ` : w}
      </div>
    `;
  }
};
I.styles = [ve];
M([
  S({ attribute: !1 })
], I.prototype, "hass", 2);
M([
  S({ attribute: !1 })
], I.prototype, "pwaContext", 2);
M([
  S({ type: Boolean })
], I.prototype, "narrow", 2);
M([
  j()
], I.prototype, "_state", 2);
M([
  j()
], I.prototype, "_guestModalOpen", 2);
M([
  j()
], I.prototype, "_guestModalTab", 2);
M([
  j()
], I.prototype, "_guestDeckBToast", 2);
M([
  j()
], I.prototype, "_wsError", 2);
M([
  j()
], I.prototype, "_nowMs", 2);
M([
  j()
], I.prototype, "_manualDeckBId", 2);
M([
  j()
], I.prototype, "_cuePosition", 2);
M([
  j()
], I.prototype, "_signedImages", 2);
M([
  j()
], I.prototype, "_previewSignedUrl", 2);
M([
  j()
], I.prototype, "_previewSignedExpiresAt", 2);
M([
  j()
], I.prototype, "_previewForUri", 2);
M([
  j()
], I.prototype, "_previewWindowStart", 2);
M([
  j()
], I.prototype, "_previewRequestToken", 2);
M([
  j()
], I.prototype, "_waveform", 2);
M([
  j()
], I.prototype, "_waveformForUri", 2);
M([
  j()
], I.prototype, "_searchResults", 2);
M([
  j()
], I.prototype, "_playlists", 2);
M([
  j()
], I.prototype, "_loadingSearch", 2);
M([
  j()
], I.prototype, "_activeTransition", 2);
M([
  j()
], I.prototype, "_transitionPending", 2);
M([
  j()
], I.prototype, "_transitionAcceptedLock", 2);
M([
  j()
], I.prototype, "_transitionFeedback", 2);
M([
  Ce("ma-dj-deck-cue")
], I.prototype, "_deckCue", 2);
I = M([
  be("ma-dj-panel")
], I);
export {
  I as MaDjPanel
};
