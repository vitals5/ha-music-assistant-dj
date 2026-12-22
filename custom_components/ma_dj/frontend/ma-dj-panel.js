/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const De = globalThis, vt = De.ShadowRoot && (De.ShadyCSS === void 0 || De.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, wt = Symbol(), Ct = /* @__PURE__ */ new WeakMap();
let vi = class {
  constructor(t, r, i) {
    if (this._$cssResult$ = !0, i !== wt) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = r;
  }
  get styleSheet() {
    let t = this.o;
    const r = this.t;
    if (vt && t === void 0) {
      const i = r !== void 0 && r.length === 1;
      i && (t = Ct.get(r)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), i && Ct.set(r, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const Mi = (e) => new vi(typeof e == "string" ? e : e + "", void 0, wt), be = (e, ...t) => {
  const r = e.length === 1 ? e[0] : t.reduce((i, s, n) => i + ((a) => {
    if (a._$cssResult$ === !0) return a.cssText;
    if (typeof a == "number") return a;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + a + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + e[n + 1], e[0]);
  return new vi(r, e, wt);
}, Li = (e, t) => {
  if (vt) e.adoptedStyleSheets = t.map((r) => r instanceof CSSStyleSheet ? r : r.styleSheet);
  else for (const r of t) {
    const i = document.createElement("style"), s = De.litNonce;
    s !== void 0 && i.setAttribute("nonce", s), i.textContent = r.cssText, e.appendChild(i);
  }
}, Et = vt ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((t) => {
  let r = "";
  for (const i of t.cssRules) r += i.cssText;
  return Mi(r);
})(e) : e;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Di, defineProperty: Ni, getOwnPropertyDescriptor: Ri, getOwnPropertyNames: qi, getOwnPropertySymbols: Fi, getPrototypeOf: Ui } = Object, Ue = globalThis, jt = Ue.trustedTypes, Oi = jt ? jt.emptyScript : "", zi = Ue.reactiveElementPolyfillSupport, $e = (e, t) => e, Ne = { toAttribute(e, t) {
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
} }, yt = (e, t) => !Di(e, t), Bt = { attribute: !0, type: String, converter: Ne, reflect: !1, useDefault: !1, hasChanged: yt };
Symbol.metadata ??= Symbol("metadata"), Ue.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
let fe = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ??= []).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, r = Bt) {
    if (r.state && (r.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((r = Object.create(r)).wrapped = !0), this.elementProperties.set(t, r), !r.noAccessor) {
      const i = Symbol(), s = this.getPropertyDescriptor(t, i, r);
      s !== void 0 && Ni(this.prototype, t, s);
    }
  }
  static getPropertyDescriptor(t, r, i) {
    const { get: s, set: n } = Ri(this.prototype, t) ?? { get() {
      return this[r];
    }, set(a) {
      this[r] = a;
    } };
    return { get: s, set(a) {
      const o = s?.call(this);
      n?.call(this, a), this.requestUpdate(t, o, i);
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
      const r = this.properties, i = [...qi(r), ...Fi(r)];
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
      for (const s of i) r.unshift(Et(s));
    } else t !== void 0 && r.push(Et(t));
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
    return Li(t, this.constructor.elementStyles), t;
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
      const n = (i.converter?.toAttribute !== void 0 ? i.converter : Ne).toAttribute(r, i.type);
      this._$Em = t, n == null ? this.removeAttribute(s) : this.setAttribute(s, n), this._$Em = null;
    }
  }
  _$AK(t, r) {
    const i = this.constructor, s = i._$Eh.get(t);
    if (s !== void 0 && this._$Em !== s) {
      const n = i.getPropertyOptions(s), a = typeof n.converter == "function" ? { fromAttribute: n.converter } : n.converter?.fromAttribute !== void 0 ? n.converter : Ne;
      this._$Em = s;
      const o = a.fromAttribute(r, n.type);
      this[s] = o ?? this._$Ej?.get(s) ?? o, this._$Em = null;
    }
  }
  requestUpdate(t, r, i, s = !1, n) {
    if (t !== void 0) {
      const a = this.constructor;
      if (s === !1 && (n = this[t]), i ??= a.getPropertyOptions(t), !((i.hasChanged ?? yt)(n, r) || i.useDefault && i.reflect && n === this._$Ej?.get(t) && !this.hasAttribute(a._$Eu(t, i)))) return;
      this.C(t, r, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(t, r, { useDefault: i, reflect: s, wrapped: n }, a) {
    i && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(t) && (this._$Ej.set(t, a ?? r ?? this[t]), n !== !0 || a !== void 0) || (this._$AL.has(t) || (this.hasUpdated || i || (r = void 0), this._$AL.set(t, r)), s === !0 && this._$Em !== t && (this._$Eq ??= /* @__PURE__ */ new Set()).add(t));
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
        for (const [s, n] of this._$Ep) this[s] = n;
        this._$Ep = void 0;
      }
      const i = this.constructor.elementProperties;
      if (i.size > 0) for (const [s, n] of i) {
        const { wrapped: a } = n, o = this[s];
        a !== !0 || this._$AL.has(s) || o === void 0 || this.C(s, void 0, n, o);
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
fe.elementStyles = [], fe.shadowRootOptions = { mode: "open" }, fe[$e("elementProperties")] = /* @__PURE__ */ new Map(), fe[$e("finalized")] = /* @__PURE__ */ new Map(), zi?.({ ReactiveElement: fe }), (Ue.reactiveElementVersions ??= []).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const kt = globalThis, It = (e) => e, Re = kt.trustedTypes, Mt = Re ? Re.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, wi = "$lit$", re = `lit$${Math.random().toFixed(9).slice(2)}$`, yi = "?" + re, Hi = `<${yi}>`, ae = document, Se = () => ae.createComment(""), Te = (e) => e === null || typeof e != "object" && typeof e != "function", xt = Array.isArray, Wi = (e) => xt(e) || typeof e?.[Symbol.iterator] == "function", Qe = `[ 	
\f\r]`, we = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Lt = /-->/g, Dt = />/g, se = RegExp(`>|${Qe}(?:([^\\s"'>=/]+)(${Qe}*=${Qe}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Nt = /'/g, Rt = /"/g, ki = /^(?:script|style|textarea|title)$/i, Vi = (e) => (t, ...r) => ({ _$litType$: e, strings: t, values: r }), c = Vi(1), oe = Symbol.for("lit-noChange"), m = Symbol.for("lit-nothing"), qt = /* @__PURE__ */ new WeakMap(), ne = ae.createTreeWalker(ae, 129);
function xi(e, t) {
  if (!xt(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Mt !== void 0 ? Mt.createHTML(t) : t;
}
const Qi = (e, t) => {
  const r = e.length - 1, i = [];
  let s, n = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", a = we;
  for (let o = 0; o < r; o++) {
    const l = e[o];
    let u, p, h = -1, f = 0;
    for (; f < l.length && (a.lastIndex = f, p = a.exec(l), p !== null); ) f = a.lastIndex, a === we ? p[1] === "!--" ? a = Lt : p[1] !== void 0 ? a = Dt : p[2] !== void 0 ? (ki.test(p[2]) && (s = RegExp("</" + p[2], "g")), a = se) : p[3] !== void 0 && (a = se) : a === se ? p[0] === ">" ? (a = s ?? we, h = -1) : p[1] === void 0 ? h = -2 : (h = a.lastIndex - p[2].length, u = p[1], a = p[3] === void 0 ? se : p[3] === '"' ? Rt : Nt) : a === Rt || a === Nt ? a = se : a === Lt || a === Dt ? a = we : (a = se, s = void 0);
    const g = a === se && e[o + 1].startsWith("/>") ? " " : "";
    n += a === we ? l + Hi : h >= 0 ? (i.push(u), l.slice(0, h) + wi + l.slice(h) + re + g) : l + re + (h === -2 ? o : g);
  }
  return [xi(e, n + (e[r] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), i];
};
class Ae {
  constructor({ strings: t, _$litType$: r }, i) {
    let s;
    this.parts = [];
    let n = 0, a = 0;
    const o = t.length - 1, l = this.parts, [u, p] = Qi(t, r);
    if (this.el = Ae.createElement(u, i), ne.currentNode = this.el.content, r === 2 || r === 3) {
      const h = this.el.content.firstChild;
      h.replaceWith(...h.childNodes);
    }
    for (; (s = ne.nextNode()) !== null && l.length < o; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const h of s.getAttributeNames()) if (h.endsWith(wi)) {
          const f = p[a++], g = s.getAttribute(h).split(re), k = /([.?@])?(.*)/.exec(f);
          l.push({ type: 1, index: n, name: k[2], strings: g, ctor: k[1] === "." ? Ki : k[1] === "?" ? Yi : k[1] === "@" ? Ji : Oe }), s.removeAttribute(h);
        } else h.startsWith(re) && (l.push({ type: 6, index: n }), s.removeAttribute(h));
        if (ki.test(s.tagName)) {
          const h = s.textContent.split(re), f = h.length - 1;
          if (f > 0) {
            s.textContent = Re ? Re.emptyScript : "";
            for (let g = 0; g < f; g++) s.append(h[g], Se()), ne.nextNode(), l.push({ type: 2, index: ++n });
            s.append(h[f], Se());
          }
        }
      } else if (s.nodeType === 8) if (s.data === yi) l.push({ type: 2, index: n });
      else {
        let h = -1;
        for (; (h = s.data.indexOf(re, h + 1)) !== -1; ) l.push({ type: 7, index: n }), h += re.length - 1;
      }
      n++;
    }
  }
  static createElement(t, r) {
    const i = ae.createElement("template");
    return i.innerHTML = t, i;
  }
}
function ge(e, t, r = e, i) {
  if (t === oe) return t;
  let s = i !== void 0 ? r._$Co?.[i] : r._$Cl;
  const n = Te(t) ? void 0 : t._$litDirective$;
  return s?.constructor !== n && (s?._$AO?.(!1), n === void 0 ? s = void 0 : (s = new n(e), s._$AT(e, r, i)), i !== void 0 ? (r._$Co ??= [])[i] = s : r._$Cl = s), s !== void 0 && (t = ge(e, s._$AS(e, t.values), s, i)), t;
}
class Gi {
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
    const { el: { content: r }, parts: i } = this._$AD, s = (t?.creationScope ?? ae).importNode(r, !0);
    ne.currentNode = s;
    let n = ne.nextNode(), a = 0, o = 0, l = i[0];
    for (; l !== void 0; ) {
      if (a === l.index) {
        let u;
        l.type === 2 ? u = new Pe(n, n.nextSibling, this, t) : l.type === 1 ? u = new l.ctor(n, l.name, l.strings, this, t) : l.type === 6 && (u = new Zi(n, this, t)), this._$AV.push(u), l = i[++o];
      }
      a !== l?.index && (n = ne.nextNode(), a++);
    }
    return ne.currentNode = ae, s;
  }
  p(t) {
    let r = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(t, i, r), r += i.strings.length - 2) : i._$AI(t[r])), r++;
  }
}
class Pe {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t, r, i, s) {
    this.type = 2, this._$AH = m, this._$AN = void 0, this._$AA = t, this._$AB = r, this._$AM = i, this.options = s, this._$Cv = s?.isConnected ?? !0;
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
    t = ge(this, t, r), Te(t) ? t === m || t == null || t === "" ? (this._$AH !== m && this._$AR(), this._$AH = m) : t !== this._$AH && t !== oe && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : Wi(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== m && Te(this._$AH) ? this._$AA.nextSibling.data = t : this.T(ae.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    const { values: r, _$litType$: i } = t, s = typeof i == "number" ? this._$AC(t) : (i.el === void 0 && (i.el = Ae.createElement(xi(i.h, i.h[0]), this.options)), i);
    if (this._$AH?._$AD === s) this._$AH.p(r);
    else {
      const n = new Gi(s, this), a = n.u(this.options);
      n.p(r), this.T(a), this._$AH = n;
    }
  }
  _$AC(t) {
    let r = qt.get(t.strings);
    return r === void 0 && qt.set(t.strings, r = new Ae(t)), r;
  }
  k(t) {
    xt(this._$AH) || (this._$AH = [], this._$AR());
    const r = this._$AH;
    let i, s = 0;
    for (const n of t) s === r.length ? r.push(i = new Pe(this.O(Se()), this.O(Se()), this, this.options)) : i = r[s], i._$AI(n), s++;
    s < r.length && (this._$AR(i && i._$AB.nextSibling, s), r.length = s);
  }
  _$AR(t = this._$AA.nextSibling, r) {
    for (this._$AP?.(!1, !0, r); t !== this._$AB; ) {
      const i = It(t).nextSibling;
      It(t).remove(), t = i;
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
  constructor(t, r, i, s, n) {
    this.type = 1, this._$AH = m, this._$AN = void 0, this.element = t, this.name = r, this._$AM = s, this.options = n, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = m;
  }
  _$AI(t, r = this, i, s) {
    const n = this.strings;
    let a = !1;
    if (n === void 0) t = ge(this, t, r, 0), a = !Te(t) || t !== this._$AH && t !== oe, a && (this._$AH = t);
    else {
      const o = t;
      let l, u;
      for (t = n[0], l = 0; l < n.length - 1; l++) u = ge(this, o[i + l], r, l), u === oe && (u = this._$AH[l]), a ||= !Te(u) || u !== this._$AH[l], u === m ? t = m : t !== m && (t += (u ?? "") + n[l + 1]), this._$AH[l] = u;
    }
    a && !s && this.j(t);
  }
  j(t) {
    t === m ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
}
class Ki extends Oe {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === m ? void 0 : t;
  }
}
class Yi extends Oe {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== m);
  }
}
class Ji extends Oe {
  constructor(t, r, i, s, n) {
    super(t, r, i, s, n), this.type = 5;
  }
  _$AI(t, r = this) {
    if ((t = ge(this, t, r, 0) ?? m) === oe) return;
    const i = this._$AH, s = t === m && i !== m || t.capture !== i.capture || t.once !== i.once || t.passive !== i.passive, n = t !== m && (i === m || s);
    s && this.element.removeEventListener(this.name, this, i), n && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class Zi {
  constructor(t, r, i) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = r, this.options = i;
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
const er = (e, t, r) => {
  const i = r?.renderBefore ?? t;
  let s = i._$litPart$;
  if (s === void 0) {
    const n = r?.renderBefore ?? null;
    i._$litPart$ = s = new Pe(t.insertBefore(Se(), n), n, void 0, r ?? {});
  }
  return s._$AI(e), s;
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
    const r = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = er(r, this.renderRoot, this.renderOptions);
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
G._$litElement$ = !0, G.finalized = !0, $t.litElementHydrateSupport?.({ LitElement: G });
const tr = $t.litElementPolyfillSupport;
tr?.({ LitElement: G });
($t.litElementVersions ??= []).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const me = (e) => (t, r) => {
  r !== void 0 ? r.addInitializer(() => {
    customElements.define(e, t);
  }) : customElements.define(e, t);
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ir = { attribute: !0, type: String, converter: Ne, reflect: !1, hasChanged: yt }, rr = (e = ir, t, r) => {
  const { kind: i, metadata: s } = r;
  let n = globalThis.litPropertyMetadata.get(s);
  if (n === void 0 && globalThis.litPropertyMetadata.set(s, n = /* @__PURE__ */ new Map()), i === "setter" && ((e = Object.create(e)).wrapped = !0), n.set(r.name, e), i === "accessor") {
    const { name: a } = r;
    return { set(o) {
      const l = t.get.call(this);
      t.set.call(this, o), this.requestUpdate(a, l, e, !0, o);
    }, init(o) {
      return o !== void 0 && this.C(a, void 0, e, o), o;
    } };
  }
  if (i === "setter") {
    const { name: a } = r;
    return function(o) {
      const l = this[a];
      t.call(this, o), this.requestUpdate(a, l, e, !0, o);
    };
  }
  throw Error("Unsupported decorator location: " + i);
};
function w(e) {
  return (t, r) => typeof r == "object" ? rr(e, t, r) : ((i, s, n) => {
    const a = s.hasOwnProperty(n);
    return s.constructor.createProperty(n, i), a ? Object.getOwnPropertyDescriptor(s, n) : void 0;
  })(e, t, r);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function y(e) {
  return w({ ...e, state: !0, attribute: !1 });
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const sr = (e, t, r) => (r.configurable = !0, r.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(e, t, r), r);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function Ce(e, t) {
  return (r, i, s) => {
    const n = (a) => a.renderRoot?.querySelector(e) ?? null;
    return sr(r, i, { get() {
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
    addedToQueueFeedback: (e) => `„${e}“ zur Warteschlange hinzugefügt.`,
    addedNextFeedback: (e) => `„${e}“ als Nächstes eingereiht.`,
    actionFailed: (e) => `Aktion fehlgeschlagen: ${e}`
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
}, ar = {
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
    addedToQueueFeedback: (e) => `Added “${e}” to queue.`,
    addedNextFeedback: (e) => `Queued “${e}” to play next.`,
    actionFailed: (e) => `Action failed: ${e}`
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
function or(e, t) {
  const r = typeof e == "string" ? e.trim() : "", i = typeof t == "string" ? t.trim() : "";
  return (r || i).toLowerCase().startsWith("de") ? "de" : "en";
}
function M(e) {
  return e === "de" ? nr : ar;
}
const lr = 3, dr = 15, cr = 15, xe = 30;
function ur(e) {
  return Number.isFinite(e) ? Math.max(lr, Math.min(dr, Math.round(e))) : 8;
}
function je(e) {
  return Number.isFinite(e) ? Math.max(0, Math.min(100, Math.round(e))) : 0;
}
function X(e) {
  if (e == null || !Number.isFinite(e))
    return "--:--";
  const t = Math.max(0, Math.floor(e)), r = Math.floor(t / 60), i = t % 60;
  return `${String(r).padStart(2, "0")}:${String(i).padStart(2, "0")}`;
}
function pr(e) {
  if (e == null || !Number.isFinite(e))
    return "--:--";
  const t = Math.max(0, Math.ceil(e)), r = Math.floor(t / 60), i = t % 60;
  return `-${String(r).padStart(2, "0")}:${String(i).padStart(2, "0")}`;
}
function qe(e) {
  if (e == null || !Number.isFinite(e))
    return "--:--.-";
  const t = Math.max(0, Math.round(e * 10) / 10), r = Math.floor(t / 60), i = Math.floor(t % 60), s = Math.round((t - Math.floor(t)) * 10);
  return s === 10 ? `${r}:${String(i + 1).padStart(2, "0")}.0` : `${r}:${String(i).padStart(2, "0")}.${s}`;
}
function Ft(e, t, r) {
  const i = r != null && Number.isFinite(r) && r > 5 ? r - 4 : r != null && Number.isFinite(r) && r > 1 ? r - 1 : Math.max(0, e + Math.max(0, t)), s = Math.max(0, Math.min(i, e + t));
  return Math.round(s * 10) / 10;
}
function hr(e, t = 48) {
  const r = e.length;
  if (r === 0 || t <= 0) return [];
  const i = Math.min(t, r), s = [];
  let n = 0;
  for (let a = 0; a < i; a += 1) {
    const o = Math.floor(a * r / i), l = Math.max(o + 1, Math.floor((a + 1) * r / i));
    let u = 0, p = 0;
    for (let f = o; f < l && f < r; f += 1) {
      const g = e[f];
      u += g * g, p += 1;
    }
    const h = p > 0 ? Math.sqrt(u / p) : 0;
    s.push(h), h > n && (n = h);
  }
  return s.map((a) => {
    if (n <= 0) return 0.06;
    const o = Math.max(0.06, Math.min(1, a / n));
    return Math.round(o * 1e3) / 1e3;
  });
}
function fr(e, t = "de") {
  const r = M(t).flowStatus;
  switch (e) {
    case "accepted":
      return null;
    case "hard_cut":
      return {
        status: "hard_cut",
        kind: "info",
        message: r.hard_cut
      };
    case "already_buffered":
      return {
        status: "already_buffered",
        kind: "info",
        message: r.already_buffered
      };
    case "source_changed":
      return {
        status: "source_changed",
        kind: "warn",
        message: r.source_changed
      };
    case "busy":
      return {
        status: "busy",
        kind: "warn",
        message: r.busy
      };
    case "not_ready":
      return {
        status: "not_ready",
        kind: "warn",
        message: r.not_ready
      };
    case "unavailable":
      return {
        status: "unavailable",
        kind: "error",
        message: r.unavailable
      };
    case "invalid_cue":
      return {
        status: "invalid_cue",
        kind: "error",
        message: r.invalid_cue
      };
    case "not_mixable":
      return {
        status: "not_mixable",
        kind: "error",
        message: r.not_mixable
      };
    default:
      return {
        status: "error",
        kind: "error",
        message: r.fallback
      };
  }
}
function Be(e, t, r = 2) {
  const i = Number.isFinite(e) ? Math.max(0, e) : 0;
  if (i <= r) return 0;
  let s = Math.floor(i) - r;
  return t != null && Number.isFinite(t) && t > 5 && (s = Math.min(s, Math.max(0, Math.floor(t) - 5))), Math.max(0, s);
}
function ue(e, t, r) {
  return r !== null && Number.isFinite(r) && r > 0 && e >= t && e < t + r - 0.1;
}
function gr(e, t) {
  if (!e || !Number.isFinite(e.durationSec) || e.durationSec <= 0)
    return { active: !1, remainingSec: 0, progressPct: 0 };
  const r = Math.max(0, (t - e.startedAtMs) / 1e3), i = Math.max(0, e.durationSec - r);
  return {
    active: i > 0,
    remainingSec: i,
    progressPct: Math.min(100, r / e.durationSec * 100)
  };
}
function $i(e, t, r = "de") {
  if (e == null || t === null || t === void 0 || !Number.isFinite(e) || !Number.isFinite(t) || e <= 0 || t <= 0)
    return {
      tier: "neutral",
      deltaPct: null,
      formattedDelta: "N/A",
      recommendedPreset: null,
      label: M(r).bpm.missing,
      syncCapable: !1,
      normalizedBpmB: null
    };
  const i = [t, t * 2, t / 2];
  let s = i[0], n = Math.abs(e - s);
  for (const h of i.slice(1)) {
    const f = Math.abs(e - h);
    f < n && (n = f, s = h);
  }
  const a = (s - e) / e * 100, o = Math.abs(s - e) / e, l = Math.round(a * 10) / 10, p = `${l > 0 ? "+" : ""}${l.toFixed(1)}%`;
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
function Si(e, t = Date.now()) {
  if (!e) return 0;
  const r = Number.isFinite(e.elapsed_time) ? e.elapsed_time : 0;
  if (e.state !== "playing")
    return Math.max(0, r);
  const i = (e.elapsed_time_last_updated || t / 1e3) * 1e3, s = Math.max(0, (t - i) / 1e3), n = Number.isFinite(e.playback_speed) && e.playback_speed > 0 ? e.playback_speed : 1, a = r + s * n;
  return e.duration && e.duration > 0 ? Math.min(e.duration, Math.max(0, a)) : Math.max(0, a);
}
function br(e, t) {
  return t === "playing" && e !== null && e !== void 0 && Number.isFinite(e) && e <= cr;
}
function Z(e) {
  return !e || e.is_seekable === !1 ? !1 : e.duration !== null && e.duration !== void 0 && e.duration > 0;
}
function Ie(e, t) {
  if (!e) return null;
  if (t) {
    const r = e.queue_items.find((i) => i.queue_item_id === t);
    if (r) return r;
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
function mr(e, t, r = `${Ti}/guest`) {
  const i = String(e || "").trim(), s = r.replace(/\/+$/, ""), n = new URLSearchParams();
  i && n.set("token", i);
  const a = typeof t == "string" ? t.trim().replace(/\/+$/, "") : "";
  if (a && /^https:\/\//i.test(a))
    try {
      const l = new URL(a).origin, u = new URL(s).origin;
      l !== u && n.set("ha", l);
    } catch {
    }
  const o = n.toString();
  return o ? `${s}?${o}` : s;
}
function _r(e, t) {
  const r = String(t || "").trim().replace(/\/+$/, ""), i = new URLSearchParams();
  e && i.set("token", e.trim());
  const s = i.toString();
  return `${r}/ma-dj-app/guest${s ? `?${s}` : ""}`;
}
function vr(e, t = `${Ti}/`) {
  const r = t.endsWith("/") ? t : `${t}/`, i = typeof e == "string" ? e.trim().replace(/\/+$/, "") : "";
  if (i && /^https:\/\//i.test(i))
    try {
      return `${r}?ha=${encodeURIComponent(new URL(i).origin)}`;
    } catch {
    }
  return r;
}
function wr(e) {
  const t = new TextEncoder().encode(e);
  let r = "";
  for (let i = 0; i < t.length; i += 1)
    r += String.fromCharCode(t[i]);
  return btoa(r).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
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
var yr = Object.defineProperty, kr = Object.getOwnPropertyDescriptor, ee = (e, t, r, i) => {
  for (var s = i > 1 ? void 0 : i ? kr(t, r) : t, n = e.length - 1, a; n >= 0; n--)
    (a = e[n]) && (s = (i ? a(t, r, s) : a(s)) || s);
  return i && s && yr(t, r, s), s;
};
let V = class extends G {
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
    const r = this._phaseBarEl.getBoundingClientRect();
    if (r.width <= 0) return null;
    const i = Math.max(0, Math.min(1, (e - r.left) / r.width));
    return Math.round(i * t);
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
    const e = M(this.lang).deckLive, t = this.deck;
    if (!t)
      return c`
        <section class="deck-card deck-a">
          <div class="deck-top">
            <span class="deck-label">DECK A · LIVE</span>
            <span class="pill">IDLE</span>
          </div>
          <div class="empty-state">${e.empty}</div>
        </section>
      `;
    const r = Si(t, this.nowMs), i = t.duration && t.duration > 0 ? t.duration : null, s = i !== null ? Math.max(0, i - r) : null, n = br(s, t.state), a = this._seekDragging && this._seekPreviewSec !== null ? this._seekPreviewSec : r, o = i !== null ? Math.min(100, a / i * 100) : 0, l = i !== null && t.is_seekable ? Math.min(40, this.crossfadeDuration / i * 100) : 0, u = t.state === "playing", p = !!(t.is_live || !t.is_seekable), h = z(this.imageUrl) ? this.imageUrl : z(t.image_url) ? t.image_url : null;
    return c`
      <section class="deck-card deck-a">
        <div class="deck-top">
          <span class="deck-label">DECK A · ON AIR / LIVE</span>
          <span class="pill ${u ? "on-air" : ""}">
            ${u ? "● ON AIR" : t.state.toUpperCase()}
          </span>
        </div>

        <div class="track-header">
          <div class="cover">
            ${h ? c`<img src=${h} alt=${t.title} />` : "♫"}
          </div>
          <div class="track-meta">
            <div class="track-title" title=${t.title}>${t.title}</div>
            <div class="track-artist" title=${t.artist}>${t.artist || e.unknownArtist}</div>
            ${p && t.stream_title ? c`<div class="stream-title" title=${t.stream_title}>♫ ${t.stream_title}</div>` : m}
            <div class="badges-row">
              <span class="bpm-badge">${Fe(t.bpm)}</span>
              ${t.camelot_key ? c`<span class="key-badge">${t.camelot_key}</span>` : m}
              ${p ? c`<span class="pill on-air">● LIVE</span>` : m}
            </div>
          </div>
        </div>

        <div class="time-display">
          <div>
            ${p ? c`<div class="live-time-badge">● LIVE</div>` : c`
                  <div class="elapsed-label">${e.remaining}</div>
                  <div class="remaining ${n ? "warning" : ""}">
                    ${pr(s)}
                  </div>
                `}
          </div>
          <div class="elapsed-block">
            <span class="elapsed-label">${e.elapsed}</span>
            <span class="elapsed-val">
              ${p ? X(r) : `${X(r)} / ${X(i)}`}
            </span>
            ${t.seek_offset > 0.5 ? c`<span class="offset-note">Offset +${t.seek_offset.toFixed(1)}s</span>` : m}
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
            ${l > 0 ? c`<div
                  class="outro-zone"
                  style="width: ${l.toFixed(2)}%"
                  title=${e.outroZoneTitle(this.crossfadeDuration)}
                ></div>` : m}
            <div class="playhead" style="left: ${o.toFixed(2)}%"></div>
            ${this._seekDragging && this._seekPreviewSec !== null ? c`<span
                  class="seek-preview-label"
                  style="left: ${Math.max(10, Math.min(90, o)).toFixed(2)}%"
                >${X(this._seekPreviewSec)}</span>` : m}
          </div>
          <div class="phase-legend">
            <span>${t.is_seekable ? e.tapDragToSeek : "LIVE"}</span>
            <span>${l > 0 ? e.outroZoneLegend(this.crossfadeDuration) : "LIVE"}</span>
          </div>
        </div>

        <button
          type="button"
          class="transport-btn ${u ? "playing" : "paused"}"
          @click=${this._onPlayPause}
          title=${u ? e.pauseTitle : e.playTitle}
          aria-label=${u ? e.pauseTitle : e.playTitle}
        >
          <span class="transport-icon">${u ? "❚❚" : "▶"}</span>
          <span>${u ? e.pauseLabel : e.playLabel}</span>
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
V.styles = [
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
ee([
  w({ type: String })
], V.prototype, "lang", 2);
ee([
  w({ type: Object })
], V.prototype, "deck", 2);
ee([
  w({ type: String })
], V.prototype, "imageUrl", 2);
ee([
  w({ type: Number })
], V.prototype, "crossfadeDuration", 2);
ee([
  w({ type: Number })
], V.prototype, "nowMs", 2);
ee([
  y()
], V.prototype, "_seekDragging", 2);
ee([
  y()
], V.prototype, "_seekPreviewSec", 2);
ee([
  Ce(".phase-bar")
], V.prototype, "_phaseBarEl", 2);
V = ee([
  me("ma-dj-deck-live")
], V);
var xr = Object.defineProperty, $r = Object.getOwnPropertyDescriptor, F = (e, t, r, i) => {
  for (var s = i > 1 ? void 0 : i ? $r(t, r) : t, n = e.length - 1, a; n >= 0; n--)
    (a = e[n]) && (s = (i ? a(t, r, s) : a(s)) || s);
  return i && s && xr(t, r, s), s;
};
let q = class extends G {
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
    const r = {
      track: this.track,
      start: Math.max(0, Math.floor(e)),
      duration: xe,
      targetTime: t
    };
    this.dispatchEvent(
      new CustomEvent("request-preview", { detail: r, bubbles: !0, composed: !0 })
    );
  }
  _startBufferAt(e) {
    const t = this._audioCtx, r = this._gainNode, i = this._decodedBuffer;
    if (!t || !r || !i) return;
    this._stopSourceNode(), t.state === "suspended" && t.resume().catch(() => {
    });
    const s = Math.max(0, i.duration - 0.05), n = Math.max(0, Math.min(e - this._windowStartSec, s)), a = t.createBufferSource();
    a.buffer = i, a.connect(r), a.onended = () => {
      if (this._sourceNode === a) {
        this._sourceNode = null, this._rafId !== null && (window.cancelAnimationFrame(this._rafId), this._rafId = null);
        const o = this._windowStartSec + i.duration;
        this._previewTime = o;
        const l = this.track?.duration ?? null;
        if (this.track && Z(this.track) && l !== null && o < l - 1 && !document.hidden) {
          this._requestPreviewWindow(Math.floor(o), o);
          return;
        }
        this._previewPlaying = !1;
      }
    }, this._sourceNode = a, this._playStartCtxTime = t.currentTime, this._playStartOffset = n, this._previewTime = this._windowStartSec + n, this._previewPlaying = !0, a.start(0, n), this._rafId = window.requestAnimationFrame(this._tickWebAudio);
  }
  _startHtmlAudioFallback(e) {
    const t = this._audioEl;
    if (!t) return;
    (!t.src || !t.src.includes(e)) && (t.src = e), t.volume = this._previewVolume;
    const r = this._desiredTargetTime ?? this._previewTime;
    this._desiredTargetTime = null, Z(this.track) && r > this._windowStartSec && this._applyAudioSeek(r), this._previewLoading = !1, this._previewPlaying = !0, t.play().catch((i) => {
      this._previewError = this._formatPlayError(i), this._previewPlaying = !1;
    });
  }
  async _loadAndStartPreview() {
    const e = this.previewUrl, t = this._loadedTrackId;
    if (!z(e)) return;
    const r = this._ensureAudioContext();
    if (!r) {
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
    const i = new AbortController();
    this._fetchAbort = i, this._previewLoading = !0, this._previewError = null;
    try {
      const s = await fetch(e, { signal: i.signal });
      if (!s.ok) {
        if (s.status === 400) {
          this._fetchAbort = null, this._previewLoading = !1, this._previewPlaying = !1, this._previewError = M(this.lang).deckCue.errSeekUnsupported;
          return;
        }
        throw new Error(`HTTP ${s.status}`);
      }
      const n = s.headers.get("X-Preview-Start"), a = n !== null && Number.isFinite(Number(n)) ? Math.max(0, Number(n)) : this.previewWindowStart, o = await s.arrayBuffer();
      if (this._loadedTrackId !== t || !this._previewLoading || i.signal.aborted)
        return;
      const l = await r.decodeAudioData(o);
      if (this._loadedTrackId !== t || !this._previewLoading || i.signal.aborted)
        return;
      this._decodedBuffer = l, this._decodedForUrl = e, this._windowStartSec = a, this._audioDuration = l.duration, this._localWaveform = hr(l.getChannelData(0), 48), this._previewLoading = !1, this._fetchAbort = null;
      const u = this._desiredTargetTime ?? this._previewTime;
      this._desiredTargetTime = null;
      const p = ue(u, a, l.duration) ? u : a;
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
    const t = M(this.lang).deckCue, r = String(e);
    return r.includes("NotSupportedError") ? t.errNotSupported : r.includes("NotAllowedError") ? t.errNotAllowed : t.errGeneric(r);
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
    const r = this._decodedBuffer?.duration ?? this._audioDuration;
    if (this._decodedBuffer && !this._useHtmlAudioFallback) {
      if (ue(e, this._windowStartSec, this._decodedBuffer.duration))
        this._previewPlaying ? this._startBufferAt(e) : this._previewTime = e;
      else if (t && (this._previewPlaying || this._previewLoading)) {
        const a = Be(e, this.track?.duration);
        this._requestPreviewWindow(a, e);
      } else
        this._previewTime = e;
      return;
    }
    if (t && (this._previewPlaying || this._previewLoading) && !ue(e, this._windowStartSec, r)) {
      const a = Be(e, this.track?.duration);
      this._requestPreviewWindow(a, e);
      return;
    }
    const i = Math.max(0, e - this._windowStartSec);
    this._pendingSeekTime = i;
    const s = this._audioEl;
    if (!s || s.readyState < 1) return;
    const n = this._getSeekableMax();
    n !== null && n > 0 && (s.currentTime = Math.max(0, Math.min(i, n)), this._pendingSeekTime = i > n ? i : null);
  }
  _isLiveTrack() {
    return !!(this.track && (this.track.is_live || !Z(this.track)));
  }
  _startLiveAudio(e) {
    const t = this._audioEl;
    t && ((!t.src || !t.src.includes(e)) && (t.src = e), t.volume = this._previewVolume, this._previewLoading = !0, this._previewPlaying = !1, this._previewError = null, t.play().catch((r) => {
      this._previewError = this._formatPlayError(r), this._previewLoading = !1, this._previewPlaying = !1;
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
    this._previewLoading = !1, this._previewPlaying = !1, this._previewError = M(this.lang).deckCue.errAudioLoad;
  }
  _seekFromPointer(e, t) {
    if (!this.track || !Z(this.track) || !this._waveformEl) return;
    const r = this._waveformEl.getBoundingClientRect();
    if (r.width <= 0) return;
    const i = Math.max(0, Math.min(1, (e - r.left) / r.width)), s = this.track.duration ?? 0, n = Math.round(i * s * 10) / 10;
    this._previewTime = n, this._applyAudioSeek(n, t);
  }
  _onPointerDown(e) {
    !this.track || !Z(this.track) || (this._wasPlayingBeforeDrag = this._previewPlaying || this._previewLoading, this._wasPlayingBeforeDrag && this._ensureAudioContext(), this._isDragging = !0, e.currentTarget.setPointerCapture(e.pointerId), this._seekFromPointer(e.clientX, !1));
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
    if (!this.track || !Z(this.track)) return;
    const e = Math.round(this._previewTime * 10) / 10;
    this._emitCueChange(Ft(e, 0, this.track.duration));
  }
  _onNudgeCue(e) {
    if (!this.track || !Z(this.track)) return;
    const t = this.cuePosition ?? this._previewTime, r = Ft(t, e, this.track.duration);
    this._emitCueChange(r), this._previewTime = r, this._applyAudioSeek(r);
  }
  _onJumpCue() {
    !this.track || !Z(this.track) || this.cuePosition === null || (this._previewTime = this.cuePosition, this._applyAudioSeek(this.cuePosition));
  }
  _onClearCue() {
    this._emitCueChange(null);
  }
  render() {
    const e = M(this.lang).deckCue, t = M(this.lang).mixer.autoIntroSkip, r = this.track;
    if (!r)
      return c`
        <section class="deck-card deck-b">
          <div class="deck-top">
            <span class="deck-label">DECK B · CUE / PREVIEW</span>
            <span class="pill">EMPTY</span>
          </div>
          <div class="empty-state">${e.empty}</div>
          <audio style="display:none"></audio>
        </section>
      `;
    const i = Z(r), s = !!(r.is_live || !i), n = r.can_preview === !1, a = r.source_warning || e.singleStreamBlocked, o = !s && r.duration && r.duration > 0 ? r.duration : null, l = $i(this.deckABpm, r.bpm, this.lang), u = o !== null ? Math.min(100, this._previewTime / o * 100) : 0, p = o !== null && this.cuePosition !== null ? Math.min(100, this.cuePosition / o * 100) : null, h = !!(this.waveform && this.waveform.length > 0), f = !!(!h && this._localWaveform && this._localWaveform.length > 0 && this._audioDuration !== null && o !== null), g = o !== null && o > 0 ? Math.max(0, Math.min(100, this._windowStartSec / o * 100)) : 0, k = o !== null && o > 0 && this._audioDuration !== null ? Math.max(4, Math.min(100 - g, this._audioDuration / o * 100)) : 0, d = z(this.imageUrl) ? this.imageUrl : z(r.image_url) ? r.image_url : null;
    return c`
      <section class="deck-card deck-b">
        <div class="deck-top">
          <span class="deck-label">DECK B · CUE / PREVIEW</span>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            ${this.guestModeEnabled || this.deckBLocked ? c`<button
                  type="button"
                  class="pill ${this.deckBLocked ? "active-amber" : ""}"
                  style="cursor:pointer;"
                  title=${M(this.lang).guestHost.deckBLockTitle}
                  @click=${() => this.dispatchEvent(
      new CustomEvent("toggle-deck-b-lock", { bubbles: !0, composed: !0 })
    )}
                >
                  ${this.deckBLocked ? `🔒 ${M(this.lang).guestHost.deckBLocked}` : `🔓 ${M(this.lang).guestHost.deckBLock}`}
                </button>` : m}
            ${this.alreadyBuffered ? c`<span class="pill active-green">${e.buffered}</span>` : m}
            <span class="pill ${this._previewPlaying ? "active-amber" : ""}">
              ${this._previewLoading ? e.loading : this._previewPlaying ? e.previewing : e.ready}
            </span>
          </div>
        </div>

        <div class="track-header">
          <div class="cover">
            ${d ? c`<img src=${d} alt=${r.title} />` : "♪"}
          </div>
          <div class="track-meta">
            <div class="track-title" title=${r.title}>${r.title}</div>
            <div class="track-artist" title=${r.artist}>
              ${r.artist || e.unknownArtist}
            </div>
            <div class="badges-row">
              ${s ? c`<span class="pill on-air">● LIVE</span>` : c`
                    <span class="bpm-badge">${Fe(r.bpm)}</span>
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
            title=${n ? a : e.cueListenTitle}
          >
            ${this._previewLoading ? c`<span class="spinner-dot"></span> ${s ? e.connectingLiveStream : e.loading}` : this._previewPlaying ? e.stopCue : e.cueListen}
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
            ${s ? "LIVE" : `${qe(this._previewTime)} / ${X(o)}`}
          </span>
        </div>

        ${n ? c`<div class="preview-info" role="alert">⚠ ${a}</div>` : m}

        ${s ? c`
              <div class="live-status-bar">● ${e.liveStreamNoCue}</div>
              ${this._previewError ? c`<div class="preview-error">${this._previewError}</div>` : m}
            ` : c`
              <div class="waveform-wrap">
                <div
                  class="waveform ${i ? "" : "disabled"}"
                  title=${i ? e.scrubTooltip : e.liveStreamTooltip}
                  @pointerdown=${this._onPointerDown}
                  @pointermove=${this._onPointerMove}
                  @pointerup=${this._onPointerUp}
                  @pointercancel=${this._onPointerCancel}
                >
                  ${h ? c`
                        ${this.waveform.map((B, _) => {
      const v = _ / this.waveform.length * 100;
      return c`<div
                            class="wf-bar ${v <= u ? "played" : ""}"
                            style="height: ${Math.max(12, Math.round(B * 100))}%"
                          ></div>`;
    })}
                        ${k > 0 ? c`<div
                              class="wf-window-highlight"
                              style="left: ${g.toFixed(2)}%; width: ${k.toFixed(2)}%"
                            ></div>` : m}
                      ` : f && this._localWaveform && this._audioDuration !== null ? c`
                          <div class="wf-flat-rail">
                            <div class="wf-rail-ticks"></div>
                            <div class="wf-rail-track">
                              <div class="wf-rail-fill" style="width: ${u.toFixed(2)}%"></div>
                            </div>
                            <div
                              class="wf-window-bars"
                              style="left: ${g.toFixed(2)}%; width: ${k.toFixed(2)}%"
                            >
                              ${this._localWaveform.map((B, _) => {
      const v = g + _ / this._localWaveform.length * k;
      return c`<div
                                  class="wf-bar ${v <= u ? "played" : ""}"
                                  style="height: ${Math.max(12, Math.round(B * 100))}%"
                                ></div>`;
    })}
                            </div>
                            <span class="wf-rail-label">
                              ${e.windowLabel(
      X(this._windowStartSec),
      X(this._windowStartSec + this._audioDuration)
    )}
                            </span>
                          </div>
                        ` : c`
                          <div class="wf-flat-rail">
                            <div class="wf-rail-ticks"></div>
                            <div class="wf-rail-track">
                              <div class="wf-rail-fill" style="width: ${u.toFixed(2)}%"></div>
                            </div>
                            <span class="wf-rail-label">${e.emptyRailHint}</span>
                          </div>
                        `}
                  ${p !== null ? c`<div class="wf-cue-pin" style="left: ${p.toFixed(2)}%"></div>` : m}
                  <div class="wf-cursor" style="left: ${u.toFixed(2)}%"></div>
                </div>
                ${this._previewError ? c`<div class="preview-error">${this._previewError}</div>` : m}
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
                    ?disabled=${!i}
                    title=${i ? e.setCueTooltip : e.liveStreamTooltip}
                    @click=${this._onSetCue}
                  >
                    SET CUE
                  </button>
                  <button
                    class="btn-cue"
                    ?disabled=${!i || this.cuePosition === null}
                    title=${i ? e.jumpCueTooltip : e.liveStreamTooltip}
                    @click=${this._onJumpCue}
                  >
                    JUMP CUE
                  </button>
                  <button
                    class="btn-cue danger"
                    ?disabled=${!i || this.cuePosition === null}
                    title=${i ? e.clearCueTooltip : e.liveStreamTooltip}
                    @click=${this._onClearCue}
                  >
                    CLEAR CUE
                  </button>
                </div>

                <div class="cue-actions">
                  ${[-1, -0.2, 0.2, 1].map((B) => {
      const _ = B > 0 ? `+${B}` : String(B);
      return c`
                      <button
                        class="btn-cue"
                        ?disabled=${!i}
                        title=${i ? e.nudgeCueTooltip(_) : e.liveStreamTooltip}
                        @click=${() => this._onNudgeCue(B)}
                      >
                        ${_}s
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
q.styles = [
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
  w({ type: String })
], q.prototype, "lang", 2);
F([
  w({ type: Object })
], q.prototype, "track", 2);
F([
  w({ type: Number })
], q.prototype, "deckABpm", 2);
F([
  w({ type: String })
], q.prototype, "imageUrl", 2);
F([
  w({ type: String })
], q.prototype, "previewUrl", 2);
F([
  w({ type: Number })
], q.prototype, "previewWindowStart", 2);
F([
  w({ type: Number })
], q.prototype, "previewRequestToken", 2);
F([
  w({ type: Array })
], q.prototype, "waveform", 2);
F([
  w({ type: Number })
], q.prototype, "cuePosition", 2);
F([
  w({ type: Boolean })
], q.prototype, "alreadyBuffered", 2);
F([
  w({ type: Boolean })
], q.prototype, "guestModeEnabled", 2);
F([
  w({ type: Boolean })
], q.prototype, "deckBLocked", 2);
F([
  y()
], q.prototype, "_previewPlaying", 2);
F([
  y()
], q.prototype, "_previewLoading", 2);
F([
  y()
], q.prototype, "_previewTime", 2);
F([
  y()
], q.prototype, "_previewVolume", 2);
F([
  y()
], q.prototype, "_previewError", 2);
F([
  y()
], q.prototype, "_audioDuration", 2);
F([
  y()
], q.prototype, "_windowStartSec", 2);
F([
  y()
], q.prototype, "_localWaveform", 2);
F([
  y()
], q.prototype, "_isDragging", 2);
F([
  Ce("audio")
], q.prototype, "_audioEl", 2);
F([
  Ce(".waveform")
], q.prototype, "_waveformEl", 2);
q = F([
  me("ma-dj-deck-cue")
], q);
var Sr = Object.defineProperty, Tr = Object.getOwnPropertyDescriptor, H = (e, t, r, i) => {
  for (var s = i > 1 ? void 0 : i ? Tr(t, r) : t, n = e.length - 1, a; n >= 0; n--)
    (a = e[n]) && (s = (i ? a(t, r, s) : a(s)) || s);
  return i && s && Sr(t, r, s), s;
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
    const e = M(this.lang).mixer, t = this.config, r = je(this._optimisticVolume ?? this.player?.volume_level ?? 0), i = this.player?.volume_muted ?? !1, s = t.dj_adaptive_transitions, n = s ? this.bpmCompat?.recommendedPreset ?? null : null, a = Ut.find((b) => b.id === t.dj_transition_preset)?.label ?? t.dj_transition_preset, o = gr(this.activeTransition, this.nowMs), l = this.deckA && this.deckA.state === "playing" && this.deckA.flow_active && this.player?.crossfade_enabled && this.deckA.duration && this.deckA.duration > 0 ? Math.max(0, this.deckA.duration - Si(this.deckA, this.nowMs)) : null, u = !o.active && l !== null && l > t.crossfade_duration && l <= t.crossfade_duration + 15, p = !o.active && l !== null && l > 0 && l <= t.crossfade_duration, h = !!(this.deckA?.is_live || this.deckB?.is_live), f = !!(this.deckA && this.deckB && (this.deckB.transition_mode === "hard_cut" || !this.deckA.flow_active || !t.dj_mode_enabled || !this.player?.crossfade_enabled || !t.crossfade_on_skip || h && !t.dj_live_transitions)), g = t.dj_mode_enabled && !t.crossfade_on_skip, k = !!(this.player && !this.player.crossfade_enabled), d = h && t.dj_mode_enabled && !t.dj_live_transitions, B = !!(this.deckA?.is_live && !this.deckA?.flow_active && t.dj_mode_enabled && t.dj_live_transitions), _ = this.deckBAlreadyBuffered && this.cuePosition === null, v = this.transitionPending || this.transitionAcceptedLock;
    return c`
      <section class="deck-card mixer">
        <div class="mixer-inner">
          <button
            class="transition-btn ${v ? "buffering" : ""}"
            ?disabled=${!this.canTransition || v}
            @click=${this._onTransitionClick}
          >
            ${this.transitionPending ? e.checkingTransition : this.transitionAcceptedLock ? e.transitionStarted : e.transitionNow}
            <span class="transition-sub">
              ${this.transitionPending ? e.waitingForServer : this.transitionAcceptedLock ? e.doubleTapGuard : f ? this.cuePosition !== null && !this.deckB?.is_live ? e.directSwitchAt(qe(this.cuePosition)) : e.directSwitchSub : h ? e.liveTransitionSub : this.cuePosition !== null ? e.startAt(qe(this.cuePosition)) : e.autoIntroSkip}
            </span>
          </button>

          ${this.transitionFeedback ? c`
                <div
                  class="diag-chip ${this.transitionFeedback.kind === "info" ? "info" : this.transitionFeedback.kind === "error" ? "error" : ""}"
                  role="alert"
                >
                  ${this.transitionFeedback.message}
                </div>
              ` : ""}

          ${o.active && this.activeTransition ? c`
                <div class="transition-status active" role="status">
                  <div class="ts-top">
                    <span>${this.activeTransition.isLiveTarget ? e.bannerLiveBuffering : e.bannerStarted}</span>
                    <span class="ts-countdown">~${Math.ceil(o.remainingSec)}s</span>
                  </div>
                  <div class="ts-target" title=${this.activeTransition.targetTitle}>
                    → ${this.activeTransition.targetTitle}
                  </div>
                  <div class="ts-bar">
                    <div class="ts-bar-fill" style="width: ${o.progressPct.toFixed(1)}%"></div>
                  </div>
                </div>
              ` : p && l !== null ? c`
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
                ` : u && l !== null ? c`
                    <div class="transition-status armed" role="status">
                      <div class="ts-top">
                        <span>${e.bannerAutoCrossfadeIn}</span>
                        <span class="ts-countdown">${Math.ceil(l - t.crossfade_duration)}s</span>
                      </div>
                    </div>
                  ` : ""}

          ${g || k || d || B || _ ? c`
                <div class="diag-list">
                  ${B ? c`
                        <div class="diag-chip info">
                          ${e.infoRadioNoFlow}
                        </div>
                      ` : ""}
                  ${d ? c`
                        <button
                          class="diag-chip"
                          @click=${() => this._emitConfig({ dj_live_transitions: !0 })}
                        >
                          ${e.warnLiveTransitionsOff}
                        </button>
                      ` : ""}
                  ${g ? c`
                        <button
                          class="diag-chip"
                          @click=${() => this._emitConfig({ crossfade_on_skip: !0 })}
                        >
                          ${e.warnSkipCrossfade}
                        </button>
                      ` : ""}
                  ${k ? c`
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
                  ${_ ? c`
                        <div class="diag-chip info">
                          ${e.infoDeckBBuffered}
                        </div>
                      ` : ""}
                </div>
              ` : ""}

          <div class="section-header">
            <span class="section-label">${e.transitionPreset}</span>
            ${s ? c`<span class="adaptive-badge">${e.adaptiveActive}</span>` : ""}
          </div>
          ${s ? c`<div class="adaptive-hint">
                ${n && this.bpmCompat ? e.autoSelected(this.bpmCompat.label, this.bpmCompat.formattedDelta) : e.bpmMissingFallback(a)}
              </div>` : ""}
          <div class="presets-grid">
            ${Ut.map((b) => {
      const E = !s && t.dj_transition_preset === b.id, U = s && (n ?? t.dj_transition_preset) === b.id;
      return c`
                <button
                  class="preset-pad ${E ? "active" : ""} ${U ? "auto-active" : ""}"
                  ?disabled=${s}
                  title=${s ? e.presetDisabledTooltip : `${b.label} – ${b.hint}`}
                  @click=${() => this._emitConfig({ dj_transition_preset: b.id })}
                >
                  <span class="preset-name">${b.label}</span>
                  <span class="preset-hint">${U ? "AUTO" : b.hint}</span>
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
                @change=${(b) => this._emitConfig({
      dj_intro_skip_mode: b.target.value
    })}
              >
                ${Ar.map(
      (b) => c`<option value=${b} ?selected=${t.dj_intro_skip_mode === b}>${e.introOptions[b]}</option>`
    )}
              </select>
            </div>

            <div class="mini-field">
              <label for="outro-select">${e.outroTrimLabel}</label>
              <select
                id="outro-select"
                .value=${t.dj_outro_trim_mode}
                @change=${(b) => this._emitConfig({
      dj_outro_trim_mode: b.target.value
    })}
              >
                ${Pr.map(
      (b) => c`<option value=${b} ?selected=${t.dj_outro_trim_mode === b}>${e.outroOptions[b]}</option>`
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
                .value=${String(r)}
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
                  ?disabled=${!this.player || r <= 0}
                  title=${e.volumeDownLabel}
                  aria-label=${e.volumeDownLabel}
                  @click=${() => this._onVolumeStep(-1)}
                >−</button>
                <span class="vol-value">${r}%</span>
                <button
                  type="button"
                  class="vol-step-btn"
                  ?disabled=${!this.player || r >= 100}
                  title=${e.volumeUpLabel}
                  aria-label=${e.volumeUpLabel}
                  @click=${() => this._onVolumeStep(1)}
                >+</button>
              </div>
              <button
                class="mute-btn ${i ? "muted" : ""}"
                title=${i ? e.unmuteTitle : e.muteTitle}
                @click=${this._onMuteToggle}
              >
                ${i ? e.mutedBtn : e.muteBtn}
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
  w({ type: String })
], O.prototype, "lang", 2);
H([
  w({ type: Object })
], O.prototype, "config", 2);
H([
  w({ type: Object })
], O.prototype, "player", 2);
H([
  w({ type: Boolean })
], O.prototype, "canTransition", 2);
H([
  w({ type: Number })
], O.prototype, "cuePosition", 2);
H([
  w({ type: Object })
], O.prototype, "bpmCompat", 2);
H([
  w({ type: Object })
], O.prototype, "activeTransition", 2);
H([
  w({ type: Number })
], O.prototype, "nowMs", 2);
H([
  w({ type: Object })
], O.prototype, "deckA", 2);
H([
  w({ type: Object })
], O.prototype, "deckB", 2);
H([
  w({ type: Boolean })
], O.prototype, "deckBAlreadyBuffered", 2);
H([
  w({ type: Boolean })
], O.prototype, "transitionPending", 2);
H([
  w({ type: Boolean })
], O.prototype, "transitionAcceptedLock", 2);
H([
  w({ type: Object })
], O.prototype, "transitionFeedback", 2);
H([
  y()
], O.prototype, "_optimisticVolume", 2);
O = H([
  me("ma-dj-mixer-center")
], O);
var Cr = Object.defineProperty, Er = Object.getOwnPropertyDescriptor, R = (e, t, r, i) => {
  for (var s = i > 1 ? void 0 : i ? Er(t, r) : t, n = e.length - 1, a; n >= 0; n--)
    (a = e[n]) && (s = (i ? a(t, r, s) : a(s)) || s);
  return i && s && Cr(t, r, s), s;
};
const pe = 68, Me = 28;
let N = class extends G {
  constructor() {
    super(...arguments), this.lang = "de", this.queueItems = [], this.loadedDeckBId = null, this.searchResults = [], this.playlists = [], this.providers = [], this.browseFolders = [], this.browseBreadcrumbs = [], this.radioGenres = [], this.radioProviderId = null, this.loadingSearch = !1, this.signedImages = {}, this.guestModeEnabled = !1, this.hasDeckA = !1, this.isPlaying = !1, this.busyQueueAction = !1, this.queueFeedback = null, this._activeTab = "queue", this._searchMode = "all", this._selectedProvider = "", this._radioSubView = "search", this._genreFilter = "", this._activeGenreTag = null, this._query = "", this._dragSourceId = null, this._dragSourceIdx = -1, this._dropTargetIdx = null, this._activePlaylistId = null, this._confirmClearQueue = !1, this._dragPointerId = null, this._lastPointerY = 0, this._autoScrollRaf = null, this._autoScrollTick = () => {
      if (this._dragSourceId === null) {
        this._autoScrollRaf = null;
        return;
      }
      const e = this._scrollEl;
      if (e) {
        const t = e.getBoundingClientRect();
        let r = 0;
        if (this._lastPointerY < t.top + pe) {
          const i = Math.max(0, Math.min(1, (t.top + pe - this._lastPointerY) / pe));
          r = -Math.ceil(i * Me), this._lastPointerY <= t.top && (r = -Me);
        } else if (this._lastPointerY > t.bottom - pe) {
          const i = Math.max(0, Math.min(1, (this._lastPointerY - (t.bottom - pe)) / pe));
          r = Math.ceil(i * Me), this._lastPointerY >= t.bottom && (r = Me);
        }
        r !== 0 && (e.scrollTop += r, this._updateDropTarget());
      }
      this._autoScrollRaf = window.requestAnimationFrame(this._autoScrollTick);
    }, this._onWindowPointerMove = (e) => {
      this._dragPointerId !== e.pointerId || this._dragSourceId === null || (e.preventDefault(), this._lastPointerY = e.clientY, this._updateDropTarget());
    }, this._onWindowPointerUp = (e) => {
      if (this._dragPointerId !== e.pointerId) return;
      const t = this._dragSourceId, r = this._dragSourceIdx, i = this._dropTargetIdx;
      this._stopDrag(), t && i !== null && r >= 0 && i !== r && this.dispatchEvent(
        new CustomEvent("queue-move", {
          detail: { queue_item_id: t, pos_shift: i - r },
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
    this._activeTab = e, this._confirmClearQueue = !1, e === "search" && this.playlists.length === 0 && this.dispatchEvent(new CustomEvent("load-playlists", { bubbles: !0, composed: !0 }));
  }
  _getSearchMediaTypes() {
    return this._searchMode === "radio" ? ["radio"] : this._searchMode === "tracks" ? ["track", "playlist", "album"] : ["track", "radio", "playlist", "album"];
  }
  _emitEnqueueContainer(e) {
    this.dispatchEvent(
      new CustomEvent("enqueue-container", { detail: e, bubbles: !0, composed: !0 })
    );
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
    const t = M(this.lang).queue;
    if (this._searchMode = e, this._activePlaylistId = null, e === "playlists") {
      this.dispatchEvent(new CustomEvent("browse-reset", { bubbles: !0, composed: !0 })), this.playlists.length === 0 && this.dispatchEvent(new CustomEvent("load-playlists", { bubbles: !0, composed: !0 }));
      return;
    }
    if (e === "radio") {
      this._selectedProvider && this._selectedProvider !== "library" && !this.providers.some(
        (r) => r.instance_id === this._selectedProvider && r.is_radio_provider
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
    e === "tracks" && this._selectedProvider && this._selectedProvider !== "library" && this.providers.some((r) => r.instance_id === this._selectedProvider && r.is_radio_provider) && (this._selectedProvider = ""), this._query.trim() && this._emitSearch();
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
    const t = M(this.lang).queue;
    if (this._radioSubView = e, this._activeGenreTag = null, e === "library") {
      this.dispatchEvent(
        new CustomEvent("load-library-radios", { bubbles: !0, composed: !0 })
      );
      return;
    }
    const r = this._findRadioBrowserProviderId();
    if (e === "popular" && r) {
      this.dispatchEvent(
        new CustomEvent("browse-path", {
          detail: { path: `${r}://popularity/popular`, label: t.radioPopular, reset: !0 },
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
    for (const r of e) {
      const i = r.getBoundingClientRect(), s = Number(r.dataset.queueIdx ?? 0), n = i.top + i.height / 2;
      if (this._lastPointerY >= n)
        t = s;
      else {
        t = s;
        break;
      }
    }
    this._dropTargetIdx = Math.max(0, Math.min(this.queueItems.length - 1, t));
  }
  _onHandlePointerDown(e, t, r) {
    r.preventDefault(), r.stopPropagation(), r.currentTarget.setPointerCapture(r.pointerId), this._dragPointerId = r.pointerId, this._dragSourceId = e.queue_item_id, this._dragSourceIdx = t, this._dropTargetIdx = t, this._lastPointerY = r.clientY, window.addEventListener("pointermove", this._onWindowPointerMove), window.addEventListener("pointerup", this._onWindowPointerUp), window.addEventListener("pointercancel", this._onWindowPointerCancel), this._autoScrollRaf === null && (this._autoScrollRaf = window.requestAnimationFrame(this._autoScrollTick));
  }
  _stopDrag() {
    this._autoScrollRaf !== null && (window.cancelAnimationFrame(this._autoScrollRaf), this._autoScrollRaf = null), window.removeEventListener("pointermove", this._onWindowPointerMove), window.removeEventListener("pointerup", this._onWindowPointerUp), window.removeEventListener("pointercancel", this._onWindowPointerCancel), this._dragPointerId = null, this._dragSourceId = null, this._dragSourceIdx = -1, this._dropTargetIdx = null;
  }
  _renderQueueTab() {
    const e = M(this.lang).queue, t = this._confirmClearQueue ? c`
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
        ` : m;
    if (this.queueItems.length === 0)
      return c`${t}<div class="empty-hint">${e.emptyQueue}</div>`;
    const r = this._dragSourceId !== null;
    return c`
      ${t}
      ${r && this._dropTargetIdx !== null ? c`<div class="drag-banner">
            ${e.dragBanner(this._dropTargetIdx + 1)}
          </div>` : m}
      <div class="track-list">
        ${this.queueItems.map((i, s) => {
      const n = i.queue_item_id === this.loadedDeckBId, a = i.queue_item_id === this._dragSourceId, o = r && this._dropTargetIdx === s && s < this._dragSourceIdx, l = r && this._dropTargetIdx === s && s > this._dragSourceIdx, u = this._img(i.image_url);
      return c`
            <div
              class="track-row queue-row ${n ? "loaded-b" : ""} ${a ? "dragging" : ""} ${o ? "drop-before" : ""} ${l ? "drop-after" : ""}"
              data-queue-idx=${String(s)}
              data-drop-label=${`→ Pos #${s + 1}`}
            >
              <div class="row-main">
                <span
                  class="drag-handle"
                  title=${e.dragHandleTitle}
                  @pointerdown=${(p) => this._onHandlePointerDown(i, s, p)}
                >⋮⋮</span>
                <div class="row-cover">
                  ${u ? c`<img src=${u} alt=${i.title} />` : "♪"}
                </div>
                <div class="row-info">
                  <div class="row-title" title=${i.title}>${i.title}</div>
                  <div class="row-artist" title=${i.artist}>${i.artist || e.unknownArtist}</div>
                </div>
                <div class="row-meta">
                  ${i.vote_count && i.vote_count > 0 ? c`<span class="pill active-green" style="padding:2px 6px;font-size:10px;">
                        👍 ${i.vote_count}
                      </span>` : m}
                  ${i.is_live || i.media_type === "radio" ? c`<span class="pill on-air" style="padding:2px 6px;font-size:10px;">LIVE</span>` : c`
                        ${i.bpm ? c`<span class="row-bpm">${Fe(i.bpm)}</span>` : m}
                        <span>${X(i.duration)}</span>
                      `}
                </div>
              </div>
              <div class="row-actions">
                ${this.guestModeEnabled || i.pinned ? c`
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
                    ` : m}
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
    const e = M(this.lang).queue, t = this._searchMode === "all" || this._searchMode === "tracks" || this._searchMode === "radio", r = this._getVisibleProviders(), i = t && (r.length > 0 || this._searchMode !== "radio"), s = this._selectedProvider ? this.providers.find((d) => d.instance_id === this._selectedProvider) ?? null : null, n = this._findRadioBrowserProviderId(), a = this._genreFilter.trim().toLowerCase(), o = a ? this.radioGenres.filter(
      (d) => d.name.toLowerCase().includes(a) || d.tag.toLowerCase().includes(a)
    ) : this.radioGenres, l = this._searchMode === "browse" && this.browseFolders.length > 0, u = this._searchMode === "playlists" && this.browseBreadcrumbs.length === 0, p = this.browseBreadcrumbs.length > 0 ? this.browseBreadcrumbs[this.browseBreadcrumbs.length - 1] : null, h = this.searchResults.filter(
      (d) => !d.is_container && d.media_type !== "playlist" && d.media_type !== "album" && !!d.uri
    ).map((d) => d.uri), f = !!(p && (p.isPlayable && p.uri || h.length > 0)), g = (d) => {
      p && (p.isPlayable && p.uri ? this._emitEnqueueContainer({ uri: p.uri, label: p.label, option: d }) : h.length > 0 && this._emitEnqueueContainer({ uris: h, label: p.label, option: d }));
    }, k = this._searchMode === "radio" ? e.emptyRadioHint : this._searchMode === "browse" ? e.emptyBrowseHint : e.emptySearchHint;
    return c`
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

      ${t ? c`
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
          ` : m}

      ${i ? c`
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
              ${r.map(
      (d) => c`
                  <button
                    type="button"
                    class="provider-chip ${this._selectedProvider === d.instance_id ? "active" : ""}"
                    @click=${() => this._onSelectProviderFilter(d.instance_id)}
                  >${d.name}</button>
                `
    )}
              ${s && s.supports_browse && !this._query.trim() ? c`
                    <button
                      type="button"
                      class="row-btn deck-b"
                      @click=${() => this._onBrowseSelectedProvider(s)}
                    >${e.browseProviderBtn(s.name)}</button>
                  ` : m}
            </div>
          ` : m}

      ${this._searchMode === "radio" ? c`
            <div class="radio-quick-bar">
              <button
                type="button"
                class="playlist-chip ${this._radioSubView === "library" ? "active" : ""}"
                @click=${() => this._onRadioSubView("library")}
              >${e.radioLibrary}</button>
              ${n ? c`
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
                  ` : m}
            </div>
            ${this._radioSubView === "genres" ? n ? c`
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
                      ${o.slice(0, 60).map(
      (d) => c`
                          <button
                            type="button"
                            class="playlist-chip ${this._activeGenreTag === d.tag ? "active" : ""}"
                            @click=${() => this._onGenreClick(d)}
                          >${d.name}</button>
                        `
    )}
                    </div>
                  ` : c`<div class="empty-hint">${e.noGenresAvailable}</div>` : m}
          ` : m}

      ${u ? this.playlists.length === 0 ? c`<div class="empty-hint">
              ${this.loadingSearch ? e.loadingResults : e.emptyPlaylistsHint}
            </div>` : c`
              <div class="track-list">
                ${this.playlists.map((d) => {
      const B = this._img(d.image_url);
      return c`
                    <div class="track-row ${this._activePlaylistId === d.item_id ? "loaded-b" : ""}">
                      <div class="row-main">
                        <div class="row-cover">
                          ${B ? c`<img src=${B} alt=${d.name} />` : "♫"}
                        </div>
                        <div class="row-info">
                          <div class="row-title" title=${d.name}>${d.name}</div>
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
                          ?disabled=${!d.uri || this.busyQueueAction}
                          @click=${() => this._emitEnqueueContainer({
        uri: d.uri,
        label: d.name,
        option: "add"
      })}
                        >${e.containerAddQueue}</button>
                        <button
                          type="button"
                          class="row-btn"
                          title=${e.containerPlayNextTitle}
                          ?disabled=${!d.uri || this.busyQueueAction}
                          @click=${() => this._emitEnqueueContainer({
        uri: d.uri,
        label: d.name,
        option: "next"
      })}
                        >${e.containerPlayNext}</button>
                        <button
                          type="button"
                          class="row-btn deck-b"
                          @click=${() => this._onPlaylistClick(d)}
                        >${e.openContainer}</button>
                      </div>
                    </div>
                  `;
    })}
              </div>
            ` : m}

      ${this.browseBreadcrumbs.length > 0 ? c`
            <div class="breadcrumb-bar">
              <button
                type="button"
                class="row-btn"
                @click=${() => {
      this._activePlaylistId = null, this.dispatchEvent(new CustomEvent("browse-back", { bubbles: !0, composed: !0 }));
    }}
              >${e.backBtn}</button>
              <span class="breadcrumb-label">
                ${this.browseBreadcrumbs.map((d) => d.label).join(" / ")}
              </span>
              ${f ? c`
                    <div class="breadcrumb-actions">
                      <button
                        type="button"
                        class="row-btn"
                        title=${e.containerAddQueueTitle}
                        ?disabled=${this.busyQueueAction}
                        @click=${() => g("add")}
                      >${e.addAllInView}</button>
                      <button
                        type="button"
                        class="row-btn deck-b"
                        title=${e.containerPlayNextTitle}
                        ?disabled=${this.busyQueueAction}
                        @click=${() => g("next")}
                      >${e.playAllNextInView}</button>
                    </div>
                  ` : m}
            </div>
          ` : m}

      ${l ? c`
            <div class="track-list" style="margin-bottom: ${this.searchResults.length > 0 ? "8px" : "0"}">
              ${this.browseFolders.map((d) => {
      const B = this._img(d.image_url), _ = !!(d.is_playable && d.uri), v = () => {
        this.dispatchEvent(
          new CustomEvent("browse-path", {
            detail: {
              path: d.path,
              label: d.name,
              uri: d.uri ?? null,
              isPlayable: d.is_playable,
              reset: !1
            },
            bubbles: !0,
            composed: !0
          })
        );
      };
      return c`
                  <div class="track-row folder-row" @click=${v}>
                    <div class="row-main">
                      <div class="row-cover">
                        ${B ? c`<img src=${B} alt=${d.name} />` : "📂"}
                      </div>
                      <div class="row-info">
                        <div class="row-title" title=${d.name}>${d.name}</div>
                      </div>
                      <div class="row-meta">
                        <span class="pill" style="padding:2px 6px;font-size:10px;">
                          ${e.folderBadge}
                        </span>
                      </div>
                    </div>
                    <div class="row-actions">
                      ${_ ? c`
                            <button
                              type="button"
                              class="row-btn"
                              title=${e.containerAddQueueTitle}
                              ?disabled=${this.busyQueueAction}
                              @click=${(b) => {
        b.stopPropagation(), this._emitEnqueueContainer({
          uri: d.uri,
          label: d.name,
          option: "add"
        });
      }}
                            >${e.containerAddQueue}</button>
                            <button
                              type="button"
                              class="row-btn"
                              title=${e.containerPlayNextTitle}
                              ?disabled=${this.busyQueueAction}
                              @click=${(b) => {
        b.stopPropagation(), this._emitEnqueueContainer({
          uri: d.uri,
          label: d.name,
          option: "next"
        });
      }}
                            >${e.containerPlayNext}</button>
                          ` : m}
                      <button
                        type="button"
                        class="row-btn ${_ ? "deck-b" : ""}"
                        @click=${(b) => {
        b.stopPropagation(), v();
      }}
                      >${e.openContainer}</button>
                    </div>
                  </div>
                `;
    })}
            </div>
          ` : m}

      ${u ? m : this.searchResults.length === 0 && !l ? c`<div class="empty-hint">
              ${this.loadingSearch ? e.loadingResults : k}
            </div>` : this.searchResults.length > 0 ? c`
              <div class="track-list">
                ${this.searchResults.map((d) => {
      const B = this._img(d.image_url), _ = !!(d.is_container || d.media_type === "playlist" || d.media_type === "album");
      return c`
                    <div class="track-row">
                      <div class="row-main">
                        <div class="row-cover">
                          ${B ? c`<img src=${B} alt=${d.title} />` : _ ? "♫" : d.media_type === "radio" ? "📻" : "♪"}
                        </div>
                        <div class="row-info">
                          <div class="row-title" title=${d.title}>
                            ${d.title}
                            ${d.provider_name ? c`<span class="provider-badge">${d.provider_name}</span>` : m}
                          </div>
                          <div class="row-artist" title=${d.artist}>
                            ${d.artist || e.unknownArtist}
                          </div>
                        </div>
                        <div class="row-meta">
                          ${_ ? c`<span class="pill" style="padding:2px 6px;font-size:10px;">
                                ${d.media_type === "album" ? e.albumBadge : e.playlistBadge}
                              </span>` : d.is_live || d.media_type === "radio" ? c`<span class="pill on-air" style="padding:2px 6px;font-size:10px;">LIVE</span>` : c`
                                  ${d.bpm ? c`<span class="row-bpm">${Fe(d.bpm)}</span>` : m}
                                  <span>${X(d.duration)}</span>
                                `}
                        </div>
                      </div>
                      <div class="row-actions">
                        ${_ ? c`
                              <button
                                type="button"
                                class="row-btn"
                                title=${e.containerAddQueueTitle}
                                ?disabled=${!d.uri || this.busyQueueAction}
                                @click=${() => this._emitEnqueueContainer({
        uri: d.uri,
        label: d.title,
        option: "add"
      })}
                              >${e.containerAddQueue}</button>
                              <button
                                type="button"
                                class="row-btn"
                                title=${e.containerPlayNextTitle}
                                ?disabled=${!d.uri || this.busyQueueAction}
                                @click=${() => this._emitEnqueueContainer({
        uri: d.uri,
        label: d.title,
        option: "next"
      })}
                              >${e.containerPlayNext}</button>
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
                            ` : c`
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
            ` : m}
    `;
  }
  render() {
    const e = M(this.lang).queue, t = this._activeTab === "queue" && (this.queueItems.length > 0 || this.hasDeckA);
    return c`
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
          ${t ? c`
                <button
                  type="button"
                  class="row-btn danger clear-queue-btn"
                  title=${e.clearQueueTitle}
                  ?disabled=${this.busyQueueAction}
                  @click=${() => {
      this._confirmClearQueue = !0;
    }}
                >${e.clearQueue}</button>
              ` : m}
        </div>
        ${this.queueFeedback ? c`
              <div class="queue-toast ${this.queueFeedback.kind}" role="status">
                ${this.queueFeedback.message}
              </div>
            ` : m}
        <div class="tab-body">
          ${this._activeTab === "queue" ? this._renderQueueTab() : this._renderSearchTab()}
        </div>
      </section>
    `;
  }
};
N.styles = [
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
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }

        .track-row.queue-row .row-actions {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto;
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
        padding: 7px 12px;
        font-size: 12px;
        font-weight: 700;
        border-bottom: 1px solid var(--dj-border);
      }

      .queue-toast.ok {
        background: rgba(52, 199, 89, 0.14);
        color: #7ee29a;
      }

      .queue-toast.error {
        background: rgba(255, 59, 48, 0.16);
        color: #ff9f9a;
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

      .empty-hint {
        padding: 20px;
        text-align: center;
        color: var(--dj-text-muted);
        font-size: 13px;
      }
    `
];
R([
  w({ type: String })
], N.prototype, "lang", 2);
R([
  w({ type: Array })
], N.prototype, "queueItems", 2);
R([
  w({ type: String })
], N.prototype, "loadedDeckBId", 2);
R([
  w({ type: Array })
], N.prototype, "searchResults", 2);
R([
  w({ type: Array })
], N.prototype, "playlists", 2);
R([
  w({ type: Array })
], N.prototype, "providers", 2);
R([
  w({ type: Array })
], N.prototype, "browseFolders", 2);
R([
  w({ type: Array })
], N.prototype, "browseBreadcrumbs", 2);
R([
  w({ type: Array })
], N.prototype, "radioGenres", 2);
R([
  w({ type: String })
], N.prototype, "radioProviderId", 2);
R([
  w({ type: Boolean })
], N.prototype, "loadingSearch", 2);
R([
  w({ type: Object })
], N.prototype, "signedImages", 2);
R([
  w({ type: Boolean })
], N.prototype, "guestModeEnabled", 2);
R([
  w({ type: Boolean })
], N.prototype, "hasDeckA", 2);
R([
  w({ type: Boolean })
], N.prototype, "isPlaying", 2);
R([
  w({ type: Boolean })
], N.prototype, "busyQueueAction", 2);
R([
  w({ type: Object })
], N.prototype, "queueFeedback", 2);
R([
  y()
], N.prototype, "_activeTab", 2);
R([
  y()
], N.prototype, "_searchMode", 2);
R([
  y()
], N.prototype, "_selectedProvider", 2);
R([
  y()
], N.prototype, "_radioSubView", 2);
R([
  y()
], N.prototype, "_genreFilter", 2);
R([
  y()
], N.prototype, "_activeGenreTag", 2);
R([
  y()
], N.prototype, "_query", 2);
R([
  y()
], N.prototype, "_dragSourceId", 2);
R([
  y()
], N.prototype, "_dragSourceIdx", 2);
R([
  y()
], N.prototype, "_dropTargetIdx", 2);
R([
  y()
], N.prototype, "_activePlaylistId", 2);
R([
  y()
], N.prototype, "_confirmClearQueue", 2);
R([
  Ce(".tab-body")
], N.prototype, "_scrollEl", 2);
N = R([
  me("ma-dj-queue-browser")
], N);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const jr = { CHILD: 2 }, Br = (e) => (...t) => ({ _$litDirective$: e, values: t });
class Ir {
  constructor(t) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(t, r, i) {
    this._$Ct = t, this._$AM = r, this._$Ci = i;
  }
  _$AS(t, r) {
    return this.update(t, r);
  }
  update(t, r) {
    return this.render(...r);
  }
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
class mt extends Ir {
  constructor(t) {
    if (super(t), this.it = m, t.type !== jr.CHILD) throw Error(this.constructor.directiveName + "() can only be used in child bindings");
  }
  render(t) {
    if (t === m || t == null) return this._t = void 0, this.it = t;
    if (t === oe) return t;
    if (typeof t != "string") throw Error(this.constructor.directiveName + "() called with a non-string value");
    if (t === this.it) return this._t;
    this.it = t;
    const r = [t];
    return r.raw = r, this._t = { _$litType$: this.constructor.resultType, strings: r, values: [] };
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
var he = {}, Ge, zt;
function Lr() {
  return zt || (zt = 1, Ge = function() {
    return typeof Promise == "function" && Promise.prototype && Promise.prototype.then;
  }), Ge;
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
  return ie.getSymbolSize = function(i) {
    if (!i) throw new Error('"version" cannot be null or undefined');
    if (i < 1 || i > 40) throw new Error('"version" should be in range from 1 to 40');
    return i * 4 + 17;
  }, ie.getSymbolTotalCodewords = function(i) {
    return t[i];
  }, ie.getBCHDigit = function(r) {
    let i = 0;
    for (; r !== 0; )
      i++, r >>>= 1;
    return i;
  }, ie.setToSJISFunction = function(i) {
    if (typeof i != "function")
      throw new Error('"toSJISFunc" is not a valid function.');
    e = i;
  }, ie.isKanjiModeEnabled = function() {
    return typeof e < "u";
  }, ie.toSJIS = function(i) {
    return e(i);
  }, ie;
}
var Ye = {}, Wt;
function St() {
  return Wt || (Wt = 1, (function(e) {
    e.L = { bit: 1 }, e.M = { bit: 0 }, e.Q = { bit: 3 }, e.H = { bit: 2 };
    function t(r) {
      if (typeof r != "string")
        throw new Error("Param is not a string");
      switch (r.toLowerCase()) {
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
          throw new Error("Unknown EC Level: " + r);
      }
    }
    e.isValid = function(i) {
      return i && typeof i.bit < "u" && i.bit >= 0 && i.bit < 4;
    }, e.from = function(i, s) {
      if (e.isValid(i))
        return i;
      try {
        return t(i);
      } catch {
        return s;
      }
    };
  })(Ye)), Ye;
}
var Je, Vt;
function Dr() {
  if (Vt) return Je;
  Vt = 1;
  function e() {
    this.buffer = [], this.length = 0;
  }
  return e.prototype = {
    get: function(t) {
      const r = Math.floor(t / 8);
      return (this.buffer[r] >>> 7 - t % 8 & 1) === 1;
    },
    put: function(t, r) {
      for (let i = 0; i < r; i++)
        this.putBit((t >>> r - i - 1 & 1) === 1);
    },
    getLengthInBits: function() {
      return this.length;
    },
    putBit: function(t) {
      const r = Math.floor(this.length / 8);
      this.buffer.length <= r && this.buffer.push(0), t && (this.buffer[r] |= 128 >>> this.length % 8), this.length++;
    }
  }, Je = e, Je;
}
var Ze, Qt;
function Nr() {
  if (Qt) return Ze;
  Qt = 1;
  function e(t) {
    if (!t || t < 1)
      throw new Error("BitMatrix size must be defined and greater than 0");
    this.size = t, this.data = new Uint8Array(t * t), this.reservedBit = new Uint8Array(t * t);
  }
  return e.prototype.set = function(t, r, i, s) {
    const n = t * this.size + r;
    this.data[n] = i, s && (this.reservedBit[n] = !0);
  }, e.prototype.get = function(t, r) {
    return this.data[t * this.size + r];
  }, e.prototype.xor = function(t, r, i) {
    this.data[t * this.size + r] ^= i;
  }, e.prototype.isReserved = function(t, r) {
    return this.reservedBit[t * this.size + r];
  }, Ze = e, Ze;
}
var Xe = {}, Gt;
function Rr() {
  return Gt || (Gt = 1, (function(e) {
    const t = le().getSymbolSize;
    e.getRowColCoords = function(i) {
      if (i === 1) return [];
      const s = Math.floor(i / 7) + 2, n = t(i), a = n === 145 ? 26 : Math.ceil((n - 13) / (2 * s - 2)) * 2, o = [n - 7];
      for (let l = 1; l < s - 1; l++)
        o[l] = o[l - 1] - a;
      return o.push(6), o.reverse();
    }, e.getPositions = function(i) {
      const s = [], n = e.getRowColCoords(i), a = n.length;
      for (let o = 0; o < a; o++)
        for (let l = 0; l < a; l++)
          o === 0 && l === 0 || // top-left
          o === 0 && l === a - 1 || // bottom-left
          o === a - 1 && l === 0 || s.push([n[o], n[l]]);
      return s;
    };
  })(Xe)), Xe;
}
var et = {}, Kt;
function qr() {
  if (Kt) return et;
  Kt = 1;
  const e = le().getSymbolSize, t = 7;
  return et.getPositions = function(i) {
    const s = e(i);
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
var tt = {}, Yt;
function Fr() {
  return Yt || (Yt = 1, (function(e) {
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
      let a = 0, o = 0, l = 0, u = null, p = null;
      for (let h = 0; h < n; h++) {
        o = l = 0, u = p = null;
        for (let f = 0; f < n; f++) {
          let g = s.get(h, f);
          g === u ? o++ : (o >= 5 && (a += t.N1 + (o - 5)), u = g, o = 1), g = s.get(f, h), g === p ? l++ : (l >= 5 && (a += t.N1 + (l - 5)), p = g, l = 1);
        }
        o >= 5 && (a += t.N1 + (o - 5)), l >= 5 && (a += t.N1 + (l - 5));
      }
      return a;
    }, e.getPenaltyN2 = function(s) {
      const n = s.size;
      let a = 0;
      for (let o = 0; o < n - 1; o++)
        for (let l = 0; l < n - 1; l++) {
          const u = s.get(o, l) + s.get(o, l + 1) + s.get(o + 1, l) + s.get(o + 1, l + 1);
          (u === 4 || u === 0) && a++;
        }
      return a * t.N2;
    }, e.getPenaltyN3 = function(s) {
      const n = s.size;
      let a = 0, o = 0, l = 0;
      for (let u = 0; u < n; u++) {
        o = l = 0;
        for (let p = 0; p < n; p++)
          o = o << 1 & 2047 | s.get(u, p), p >= 10 && (o === 1488 || o === 93) && a++, l = l << 1 & 2047 | s.get(p, u), p >= 10 && (l === 1488 || l === 93) && a++;
      }
      return a * t.N3;
    }, e.getPenaltyN4 = function(s) {
      let n = 0;
      const a = s.data.length;
      for (let l = 0; l < a; l++) n += s.data[l];
      return Math.abs(Math.ceil(n * 100 / a / 5) - 10) * t.N4;
    };
    function r(i, s, n) {
      switch (i) {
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
          throw new Error("bad maskPattern:" + i);
      }
    }
    e.applyMask = function(s, n) {
      const a = n.size;
      for (let o = 0; o < a; o++)
        for (let l = 0; l < a; l++)
          n.isReserved(l, o) || n.xor(l, o, r(s, l, o));
    }, e.getBestMask = function(s, n) {
      const a = Object.keys(e.Patterns).length;
      let o = 0, l = 1 / 0;
      for (let u = 0; u < a; u++) {
        n(u), e.applyMask(u, s);
        const p = e.getPenaltyN1(s) + e.getPenaltyN2(s) + e.getPenaltyN3(s) + e.getPenaltyN4(s);
        e.applyMask(u, s), p < l && (l = p, o = u);
      }
      return o;
    };
  })(tt)), tt;
}
var Le = {}, Jt;
function Ai() {
  if (Jt) return Le;
  Jt = 1;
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
  ], r = [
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
  return Le.getBlocksCount = function(s, n) {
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
  }, Le.getTotalCodewordsCount = function(s, n) {
    switch (n) {
      case e.L:
        return r[(s - 1) * 4 + 0];
      case e.M:
        return r[(s - 1) * 4 + 1];
      case e.Q:
        return r[(s - 1) * 4 + 2];
      case e.H:
        return r[(s - 1) * 4 + 3];
      default:
        return;
    }
  }, Le;
}
var it = {}, ye = {}, Zt;
function Ur() {
  if (Zt) return ye;
  Zt = 1;
  const e = new Uint8Array(512), t = new Uint8Array(256);
  return (function() {
    let i = 1;
    for (let s = 0; s < 255; s++)
      e[s] = i, t[i] = s, i <<= 1, i & 256 && (i ^= 285);
    for (let s = 255; s < 512; s++)
      e[s] = e[s - 255];
  })(), ye.log = function(i) {
    if (i < 1) throw new Error("log(" + i + ")");
    return t[i];
  }, ye.exp = function(i) {
    return e[i];
  }, ye.mul = function(i, s) {
    return i === 0 || s === 0 ? 0 : e[t[i] + t[s]];
  }, ye;
}
var Xt;
function Or() {
  return Xt || (Xt = 1, (function(e) {
    const t = Ur();
    e.mul = function(i, s) {
      const n = new Uint8Array(i.length + s.length - 1);
      for (let a = 0; a < i.length; a++)
        for (let o = 0; o < s.length; o++)
          n[a + o] ^= t.mul(i[a], s[o]);
      return n;
    }, e.mod = function(i, s) {
      let n = new Uint8Array(i);
      for (; n.length - s.length >= 0; ) {
        const a = n[0];
        for (let l = 0; l < s.length; l++)
          n[l] ^= t.mul(s[l], a);
        let o = 0;
        for (; o < n.length && n[o] === 0; ) o++;
        n = n.slice(o);
      }
      return n;
    }, e.generateECPolynomial = function(i) {
      let s = new Uint8Array([1]);
      for (let n = 0; n < i; n++)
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
  function t(r) {
    this.genPoly = void 0, this.degree = r, this.degree && this.initialize(this.degree);
  }
  return t.prototype.initialize = function(i) {
    this.degree = i, this.genPoly = e.generateECPolynomial(this.degree);
  }, t.prototype.encode = function(i) {
    if (!this.genPoly)
      throw new Error("Encoder not initialized");
    const s = new Uint8Array(i.length + this.degree);
    s.set(i);
    const n = e.mod(s, this.genPoly), a = this.degree - n.length;
    if (a > 0) {
      const o = new Uint8Array(this.degree);
      return o.set(n, a), o;
    }
    return n;
  }, rt = t, rt;
}
var st = {}, nt = {}, at = {}, ti;
function Pi() {
  return ti || (ti = 1, at.isValid = function(t) {
    return !isNaN(t) && t >= 1 && t <= 40;
  }), at;
}
var Q = {}, ii;
function Ci() {
  if (ii) return Q;
  ii = 1;
  const e = "[0-9]+", t = "[A-Z $%*+\\-./:]+";
  let r = "(?:[u3000-u303F]|[u3040-u309F]|[u30A0-u30FF]|[uFF00-uFFEF]|[u4E00-u9FAF]|[u2605-u2606]|[u2190-u2195]|u203B|[u2010u2015u2018u2019u2025u2026u201Cu201Du2225u2260]|[u0391-u0451]|[u00A7u00A8u00B1u00B4u00D7u00F7])+";
  r = r.replace(/u/g, "\\u");
  const i = "(?:(?![A-Z0-9 $%*+\\-./:]|" + r + `)(?:.|[\r
]))+`;
  Q.KANJI = new RegExp(r, "g"), Q.BYTE_KANJI = new RegExp("[^A-Z0-9 $%*+\\-./:]+", "g"), Q.BYTE = new RegExp(i, "g"), Q.NUMERIC = new RegExp(e, "g"), Q.ALPHANUMERIC = new RegExp(t, "g");
  const s = new RegExp("^" + r + "$"), n = new RegExp("^" + e + "$"), a = new RegExp("^[A-Z0-9 $%*+\\-./:]+$");
  return Q.testKanji = function(l) {
    return s.test(l);
  }, Q.testNumeric = function(l) {
    return n.test(l);
  }, Q.testAlphanumeric = function(l) {
    return a.test(l);
  }, Q;
}
var ri;
function de() {
  return ri || (ri = 1, (function(e) {
    const t = Pi(), r = Ci();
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
    }, e.getCharCountIndicator = function(n, a) {
      if (!n.ccBits) throw new Error("Invalid mode: " + n);
      if (!t.isValid(a))
        throw new Error("Invalid version: " + a);
      return a >= 1 && a < 10 ? n.ccBits[0] : a < 27 ? n.ccBits[1] : n.ccBits[2];
    }, e.getBestModeForData = function(n) {
      return r.testNumeric(n) ? e.NUMERIC : r.testAlphanumeric(n) ? e.ALPHANUMERIC : r.testKanji(n) ? e.KANJI : e.BYTE;
    }, e.toString = function(n) {
      if (n && n.id) return n.id;
      throw new Error("Invalid mode");
    }, e.isValid = function(n) {
      return n && n.bit && n.ccBits;
    };
    function i(s) {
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
    e.from = function(n, a) {
      if (e.isValid(n))
        return n;
      try {
        return i(n);
      } catch {
        return a;
      }
    };
  })(nt)), nt;
}
var si;
function Hr() {
  return si || (si = 1, (function(e) {
    const t = le(), r = Ai(), i = St(), s = de(), n = Pi(), a = 7973, o = t.getBCHDigit(a);
    function l(f, g, k) {
      for (let d = 1; d <= 40; d++)
        if (g <= e.getCapacity(d, k, f))
          return d;
    }
    function u(f, g) {
      return s.getCharCountIndicator(f, g) + 4;
    }
    function p(f, g) {
      let k = 0;
      return f.forEach(function(d) {
        const B = u(d.mode, g);
        k += B + d.getBitsLength();
      }), k;
    }
    function h(f, g) {
      for (let k = 1; k <= 40; k++)
        if (p(f, k) <= e.getCapacity(k, g, s.MIXED))
          return k;
    }
    e.from = function(g, k) {
      return n.isValid(g) ? parseInt(g, 10) : k;
    }, e.getCapacity = function(g, k, d) {
      if (!n.isValid(g))
        throw new Error("Invalid QR Code version");
      typeof d > "u" && (d = s.BYTE);
      const B = t.getSymbolTotalCodewords(g), _ = r.getTotalCodewordsCount(g, k), v = (B - _) * 8;
      if (d === s.MIXED) return v;
      const b = v - u(d, g);
      switch (d) {
        case s.NUMERIC:
          return Math.floor(b / 10 * 3);
        case s.ALPHANUMERIC:
          return Math.floor(b / 11 * 2);
        case s.KANJI:
          return Math.floor(b / 13);
        case s.BYTE:
        default:
          return Math.floor(b / 8);
      }
    }, e.getBestVersionForData = function(g, k) {
      let d;
      const B = i.from(k, i.M);
      if (Array.isArray(g)) {
        if (g.length > 1)
          return h(g, B);
        if (g.length === 0)
          return 1;
        d = g[0];
      } else
        d = g;
      return l(d.mode, d.getLength(), B);
    }, e.getEncodedBits = function(g) {
      if (!n.isValid(g) || g < 7)
        throw new Error("Invalid QR Code version");
      let k = g << 12;
      for (; t.getBCHDigit(k) - o >= 0; )
        k ^= a << t.getBCHDigit(k) - o;
      return g << 12 | k;
    };
  })(st)), st;
}
var ot = {}, ni;
function Wr() {
  if (ni) return ot;
  ni = 1;
  const e = le(), t = 1335, r = 21522, i = e.getBCHDigit(t);
  return ot.getEncodedBits = function(n, a) {
    const o = n.bit << 3 | a;
    let l = o << 10;
    for (; e.getBCHDigit(l) - i >= 0; )
      l ^= t << e.getBCHDigit(l) - i;
    return (o << 10 | l) ^ r;
  }, ot;
}
var lt = {}, dt, ai;
function Vr() {
  if (ai) return dt;
  ai = 1;
  const e = de();
  function t(r) {
    this.mode = e.NUMERIC, this.data = r.toString();
  }
  return t.getBitsLength = function(i) {
    return 10 * Math.floor(i / 3) + (i % 3 ? i % 3 * 3 + 1 : 0);
  }, t.prototype.getLength = function() {
    return this.data.length;
  }, t.prototype.getBitsLength = function() {
    return t.getBitsLength(this.data.length);
  }, t.prototype.write = function(i) {
    let s, n, a;
    for (s = 0; s + 3 <= this.data.length; s += 3)
      n = this.data.substr(s, 3), a = parseInt(n, 10), i.put(a, 10);
    const o = this.data.length - s;
    o > 0 && (n = this.data.substr(s), a = parseInt(n, 10), i.put(a, o * 3 + 1));
  }, dt = t, dt;
}
var ct, oi;
function Qr() {
  if (oi) return ct;
  oi = 1;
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
  function r(i) {
    this.mode = e.ALPHANUMERIC, this.data = i;
  }
  return r.getBitsLength = function(s) {
    return 11 * Math.floor(s / 2) + 6 * (s % 2);
  }, r.prototype.getLength = function() {
    return this.data.length;
  }, r.prototype.getBitsLength = function() {
    return r.getBitsLength(this.data.length);
  }, r.prototype.write = function(s) {
    let n;
    for (n = 0; n + 2 <= this.data.length; n += 2) {
      let a = t.indexOf(this.data[n]) * 45;
      a += t.indexOf(this.data[n + 1]), s.put(a, 11);
    }
    this.data.length % 2 && s.put(t.indexOf(this.data[n]), 6);
  }, ct = r, ct;
}
var ut, li;
function Gr() {
  if (li) return ut;
  li = 1;
  const e = de();
  function t(r) {
    this.mode = e.BYTE, typeof r == "string" ? this.data = new TextEncoder().encode(r) : this.data = new Uint8Array(r);
  }
  return t.getBitsLength = function(i) {
    return i * 8;
  }, t.prototype.getLength = function() {
    return this.data.length;
  }, t.prototype.getBitsLength = function() {
    return t.getBitsLength(this.data.length);
  }, t.prototype.write = function(r) {
    for (let i = 0, s = this.data.length; i < s; i++)
      r.put(this.data[i], 8);
  }, ut = t, ut;
}
var pt, di;
function Kr() {
  if (di) return pt;
  di = 1;
  const e = de(), t = le();
  function r(i) {
    this.mode = e.KANJI, this.data = i;
  }
  return r.getBitsLength = function(s) {
    return s * 13;
  }, r.prototype.getLength = function() {
    return this.data.length;
  }, r.prototype.getBitsLength = function() {
    return r.getBitsLength(this.data.length);
  }, r.prototype.write = function(i) {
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
      n = (n >>> 8 & 255) * 192 + (n & 255), i.put(n, 13);
    }
  }, pt = r, pt;
}
var ht = { exports: {} }, ci;
function Yr() {
  return ci || (ci = 1, (function(e) {
    var t = {
      single_source_shortest_paths: function(r, i, s) {
        var n = {}, a = {};
        a[i] = 0;
        var o = t.PriorityQueue.make();
        o.push(i, 0);
        for (var l, u, p, h, f, g, k, d, B; !o.empty(); ) {
          l = o.pop(), u = l.value, h = l.cost, f = r[u] || {};
          for (p in f)
            f.hasOwnProperty(p) && (g = f[p], k = h + g, d = a[p], B = typeof a[p] > "u", (B || d > k) && (a[p] = k, o.push(p, k), n[p] = u));
        }
        if (typeof s < "u" && typeof a[s] > "u") {
          var _ = ["Could not find a path from ", i, " to ", s, "."].join("");
          throw new Error(_);
        }
        return n;
      },
      extract_shortest_path_from_predecessor_list: function(r, i) {
        for (var s = [], n = i; n; )
          s.push(n), r[n], n = r[n];
        return s.reverse(), s;
      },
      find_path: function(r, i, s) {
        var n = t.single_source_shortest_paths(r, i, s);
        return t.extract_shortest_path_from_predecessor_list(
          n,
          s
        );
      },
      /**
       * A very naive priority queue implementation.
       */
      PriorityQueue: {
        make: function(r) {
          var i = t.PriorityQueue, s = {}, n;
          r = r || {};
          for (n in i)
            i.hasOwnProperty(n) && (s[n] = i[n]);
          return s.queue = [], s.sorter = r.sorter || i.default_sorter, s;
        },
        default_sorter: function(r, i) {
          return r.cost - i.cost;
        },
        /**
         * Add a new item to the queue and ensure the highest priority element
         * is at the front of the queue.
         */
        push: function(r, i) {
          var s = { value: r, cost: i };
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
function Jr() {
  return ui || (ui = 1, (function(e) {
    const t = de(), r = Vr(), i = Qr(), s = Gr(), n = Kr(), a = Ci(), o = le(), l = Yr();
    function u(_) {
      return unescape(encodeURIComponent(_)).length;
    }
    function p(_, v, b) {
      const E = [];
      let U;
      for (; (U = _.exec(b)) !== null; )
        E.push({
          data: U[0],
          index: U.index,
          mode: v,
          length: U[0].length
        });
      return E;
    }
    function h(_) {
      const v = p(a.NUMERIC, t.NUMERIC, _), b = p(a.ALPHANUMERIC, t.ALPHANUMERIC, _);
      let E, U;
      return o.isKanjiModeEnabled() ? (E = p(a.BYTE, t.BYTE, _), U = p(a.KANJI, t.KANJI, _)) : (E = p(a.BYTE_KANJI, t.BYTE, _), U = []), v.concat(b, E, U).sort(function(P, A) {
        return P.index - A.index;
      }).map(function(P) {
        return {
          data: P.data,
          mode: P.mode,
          length: P.length
        };
      });
    }
    function f(_, v) {
      switch (v) {
        case t.NUMERIC:
          return r.getBitsLength(_);
        case t.ALPHANUMERIC:
          return i.getBitsLength(_);
        case t.KANJI:
          return n.getBitsLength(_);
        case t.BYTE:
          return s.getBitsLength(_);
      }
    }
    function g(_) {
      return _.reduce(function(v, b) {
        const E = v.length - 1 >= 0 ? v[v.length - 1] : null;
        return E && E.mode === b.mode ? (v[v.length - 1].data += b.data, v) : (v.push(b), v);
      }, []);
    }
    function k(_) {
      const v = [];
      for (let b = 0; b < _.length; b++) {
        const E = _[b];
        switch (E.mode) {
          case t.NUMERIC:
            v.push([
              E,
              { data: E.data, mode: t.ALPHANUMERIC, length: E.length },
              { data: E.data, mode: t.BYTE, length: E.length }
            ]);
            break;
          case t.ALPHANUMERIC:
            v.push([
              E,
              { data: E.data, mode: t.BYTE, length: E.length }
            ]);
            break;
          case t.KANJI:
            v.push([
              E,
              { data: E.data, mode: t.BYTE, length: u(E.data) }
            ]);
            break;
          case t.BYTE:
            v.push([
              { data: E.data, mode: t.BYTE, length: u(E.data) }
            ]);
        }
      }
      return v;
    }
    function d(_, v) {
      const b = {}, E = { start: {} };
      let U = ["start"];
      for (let $ = 0; $ < _.length; $++) {
        const P = _[$], A = [];
        for (let x = 0; x < P.length; x++) {
          const j = P[x], S = "" + $ + x;
          A.push(S), b[S] = { node: j, lastCount: 0 }, E[S] = {};
          for (let C = 0; C < U.length; C++) {
            const T = U[C];
            b[T] && b[T].node.mode === j.mode ? (E[T][S] = f(b[T].lastCount + j.length, j.mode) - f(b[T].lastCount, j.mode), b[T].lastCount += j.length) : (b[T] && (b[T].lastCount = j.length), E[T][S] = f(j.length, j.mode) + 4 + t.getCharCountIndicator(j.mode, v));
          }
        }
        U = A;
      }
      for (let $ = 0; $ < U.length; $++)
        E[U[$]].end = 0;
      return { map: E, table: b };
    }
    function B(_, v) {
      let b;
      const E = t.getBestModeForData(_);
      if (b = t.from(v, E), b !== t.BYTE && b.bit < E.bit)
        throw new Error('"' + _ + '" cannot be encoded with mode ' + t.toString(b) + `.
 Suggested mode is: ` + t.toString(E));
      switch (b === t.KANJI && !o.isKanjiModeEnabled() && (b = t.BYTE), b) {
        case t.NUMERIC:
          return new r(_);
        case t.ALPHANUMERIC:
          return new i(_);
        case t.KANJI:
          return new n(_);
        case t.BYTE:
          return new s(_);
      }
    }
    e.fromArray = function(v) {
      return v.reduce(function(b, E) {
        return typeof E == "string" ? b.push(B(E, null)) : E.data && b.push(B(E.data, E.mode)), b;
      }, []);
    }, e.fromString = function(v, b) {
      const E = h(v, o.isKanjiModeEnabled()), U = k(E), $ = d(U, b), P = l.find_path($.map, "start", "end"), A = [];
      for (let x = 1; x < P.length - 1; x++)
        A.push($.table[P[x]].node);
      return e.fromArray(g(A));
    }, e.rawSplit = function(v) {
      return e.fromArray(
        h(v, o.isKanjiModeEnabled())
      );
    };
  })(lt)), lt;
}
var pi;
function Zr() {
  if (pi) return Ke;
  pi = 1;
  const e = le(), t = St(), r = Dr(), i = Nr(), s = Rr(), n = qr(), a = Fr(), o = Ai(), l = zr(), u = Hr(), p = Wr(), h = de(), f = Jr();
  function g($, P) {
    const A = $.size, x = n.getPositions(P);
    for (let j = 0; j < x.length; j++) {
      const S = x[j][0], C = x[j][1];
      for (let T = -1; T <= 7; T++)
        if (!(S + T <= -1 || A <= S + T))
          for (let I = -1; I <= 7; I++)
            C + I <= -1 || A <= C + I || (T >= 0 && T <= 6 && (I === 0 || I === 6) || I >= 0 && I <= 6 && (T === 0 || T === 6) || T >= 2 && T <= 4 && I >= 2 && I <= 4 ? $.set(S + T, C + I, !0, !0) : $.set(S + T, C + I, !1, !0));
    }
  }
  function k($) {
    const P = $.size;
    for (let A = 8; A < P - 8; A++) {
      const x = A % 2 === 0;
      $.set(A, 6, x, !0), $.set(6, A, x, !0);
    }
  }
  function d($, P) {
    const A = s.getPositions(P);
    for (let x = 0; x < A.length; x++) {
      const j = A[x][0], S = A[x][1];
      for (let C = -2; C <= 2; C++)
        for (let T = -2; T <= 2; T++)
          C === -2 || C === 2 || T === -2 || T === 2 || C === 0 && T === 0 ? $.set(j + C, S + T, !0, !0) : $.set(j + C, S + T, !1, !0);
    }
  }
  function B($, P) {
    const A = $.size, x = u.getEncodedBits(P);
    let j, S, C;
    for (let T = 0; T < 18; T++)
      j = Math.floor(T / 3), S = T % 3 + A - 8 - 3, C = (x >> T & 1) === 1, $.set(j, S, C, !0), $.set(S, j, C, !0);
  }
  function _($, P, A) {
    const x = $.size, j = p.getEncodedBits(P, A);
    let S, C;
    for (S = 0; S < 15; S++)
      C = (j >> S & 1) === 1, S < 6 ? $.set(S, 8, C, !0) : S < 8 ? $.set(S + 1, 8, C, !0) : $.set(x - 15 + S, 8, C, !0), S < 8 ? $.set(8, x - S - 1, C, !0) : S < 9 ? $.set(8, 15 - S - 1 + 1, C, !0) : $.set(8, 15 - S - 1, C, !0);
    $.set(x - 8, 8, 1, !0);
  }
  function v($, P) {
    const A = $.size;
    let x = -1, j = A - 1, S = 7, C = 0;
    for (let T = A - 1; T > 0; T -= 2)
      for (T === 6 && T--; ; ) {
        for (let I = 0; I < 2; I++)
          if (!$.isReserved(j, T - I)) {
            let te = !1;
            C < P.length && (te = (P[C] >>> S & 1) === 1), $.set(j, T - I, te), S--, S === -1 && (C++, S = 7);
          }
        if (j += x, j < 0 || A <= j) {
          j -= x, x = -x;
          break;
        }
      }
  }
  function b($, P, A) {
    const x = new r();
    A.forEach(function(I) {
      x.put(I.mode.bit, 4), x.put(I.getLength(), h.getCharCountIndicator(I.mode, $)), I.write(x);
    });
    const j = e.getSymbolTotalCodewords($), S = o.getTotalCodewordsCount($, P), C = (j - S) * 8;
    for (x.getLengthInBits() + 4 <= C && x.put(0, 4); x.getLengthInBits() % 8 !== 0; )
      x.putBit(0);
    const T = (C - x.getLengthInBits()) / 8;
    for (let I = 0; I < T; I++)
      x.put(I % 2 ? 17 : 236, 8);
    return E(x, $, P);
  }
  function E($, P, A) {
    const x = e.getSymbolTotalCodewords(P), j = o.getTotalCodewordsCount(P, A), S = x - j, C = o.getBlocksCount(P, A), T = x % C, I = C - T, te = Math.floor(x / C), ve = Math.floor(S / C), ji = ve + 1, Tt = te - ve, Bi = new l(Tt);
    let ze = 0;
    const Ee = new Array(C), At = new Array(C);
    let He = 0;
    const Ii = new Uint8Array($.buffer);
    for (let ce = 0; ce < C; ce++) {
      const Ve = ce < I ? ve : ji;
      Ee[ce] = Ii.slice(ze, ze + Ve), At[ce] = Bi.encode(Ee[ce]), ze += Ve, He = Math.max(He, Ve);
    }
    const We = new Uint8Array(x);
    let Pt = 0, Y, J;
    for (Y = 0; Y < He; Y++)
      for (J = 0; J < C; J++)
        Y < Ee[J].length && (We[Pt++] = Ee[J][Y]);
    for (Y = 0; Y < Tt; Y++)
      for (J = 0; J < C; J++)
        We[Pt++] = At[J][Y];
    return We;
  }
  function U($, P, A, x) {
    let j;
    if (Array.isArray($))
      j = f.fromArray($);
    else if (typeof $ == "string") {
      let te = P;
      if (!te) {
        const ve = f.rawSplit($);
        te = u.getBestVersionForData(ve, A);
      }
      j = f.fromString($, te || 40);
    } else
      throw new Error("Invalid data");
    const S = u.getBestVersionForData(j, A);
    if (!S)
      throw new Error("The amount of data is too big to be stored in a QR Code");
    if (!P)
      P = S;
    else if (P < S)
      throw new Error(
        `
The chosen QR Code version cannot contain this amount of data.
Minimum version required to store current data is: ` + S + `.
`
      );
    const C = b(P, A, j), T = e.getSymbolSize(P), I = new i(T);
    return g(I, P), k(I), d(I, P), _(I, A, 0), P >= 7 && B(I, P), v(I, C), isNaN(x) && (x = a.getBestMask(
      I,
      _.bind(null, I, A)
    )), a.applyMask(x, I), _(I, A, x), {
      modules: I,
      version: P,
      errorCorrectionLevel: A,
      maskPattern: x,
      segments: j
    };
  }
  return Ke.create = function(P, A) {
    if (typeof P > "u" || P === "")
      throw new Error("No input text");
    let x = t.M, j, S;
    return typeof A < "u" && (x = t.from(A.errorCorrectionLevel, t.M), j = u.from(A.version), S = a.from(A.maskPattern), A.toSJISFunc && e.setToSJISFunction(A.toSJISFunc)), U(P, j, x, S);
  }, Ke;
}
var ft = {}, gt = {}, hi;
function Ei() {
  return hi || (hi = 1, (function(e) {
    function t(r) {
      if (typeof r == "number" && (r = r.toString()), typeof r != "string")
        throw new Error("Color should be defined as hex string");
      let i = r.slice().replace("#", "").split("");
      if (i.length < 3 || i.length === 5 || i.length > 8)
        throw new Error("Invalid hex color: " + r);
      (i.length === 3 || i.length === 4) && (i = Array.prototype.concat.apply([], i.map(function(n) {
        return [n, n];
      }))), i.length === 6 && i.push("F", "F");
      const s = parseInt(i.join(""), 16);
      return {
        r: s >> 24 & 255,
        g: s >> 16 & 255,
        b: s >> 8 & 255,
        a: s & 255,
        hex: "#" + i.slice(0, 6).join("")
      };
    }
    e.getOptions = function(i) {
      i || (i = {}), i.color || (i.color = {});
      const s = typeof i.margin > "u" || i.margin === null || i.margin < 0 ? 4 : i.margin, n = i.width && i.width >= 21 ? i.width : void 0, a = i.scale || 4;
      return {
        width: n,
        scale: n ? 4 : a,
        margin: s,
        color: {
          dark: t(i.color.dark || "#000000ff"),
          light: t(i.color.light || "#ffffffff")
        },
        type: i.type,
        rendererOpts: i.rendererOpts || {}
      };
    }, e.getScale = function(i, s) {
      return s.width && s.width >= i + s.margin * 2 ? s.width / (i + s.margin * 2) : s.scale;
    }, e.getImageWidth = function(i, s) {
      const n = e.getScale(i, s);
      return Math.floor((i + s.margin * 2) * n);
    }, e.qrToImageData = function(i, s, n) {
      const a = s.modules.size, o = s.modules.data, l = e.getScale(a, n), u = Math.floor((a + n.margin * 2) * l), p = n.margin * l, h = [n.color.light, n.color.dark];
      for (let f = 0; f < u; f++)
        for (let g = 0; g < u; g++) {
          let k = (f * u + g) * 4, d = n.color.light;
          if (f >= p && g >= p && f < u - p && g < u - p) {
            const B = Math.floor((f - p) / l), _ = Math.floor((g - p) / l);
            d = h[o[B * a + _] ? 1 : 0];
          }
          i[k++] = d.r, i[k++] = d.g, i[k++] = d.b, i[k] = d.a;
        }
    };
  })(gt)), gt;
}
var fi;
function Xr() {
  return fi || (fi = 1, (function(e) {
    const t = Ei();
    function r(s, n, a) {
      s.clearRect(0, 0, n.width, n.height), n.style || (n.style = {}), n.height = a, n.width = a, n.style.height = a + "px", n.style.width = a + "px";
    }
    function i() {
      try {
        return document.createElement("canvas");
      } catch {
        throw new Error("You need to specify a canvas element");
      }
    }
    e.render = function(n, a, o) {
      let l = o, u = a;
      typeof l > "u" && (!a || !a.getContext) && (l = a, a = void 0), a || (u = i()), l = t.getOptions(l);
      const p = t.getImageWidth(n.modules.size, l), h = u.getContext("2d"), f = h.createImageData(p, p);
      return t.qrToImageData(f.data, n, l), r(h, u, p), h.putImageData(f, 0, 0), u;
    }, e.renderToDataURL = function(n, a, o) {
      let l = o;
      typeof l > "u" && (!a || !a.getContext) && (l = a, a = void 0), l || (l = {});
      const u = e.render(n, a, l), p = l.type || "image/png", h = l.rendererOpts || {};
      return u.toDataURL(p, h.quality);
    };
  })(ft)), ft;
}
var bt = {}, gi;
function es() {
  if (gi) return bt;
  gi = 1;
  const e = Ei();
  function t(s, n) {
    const a = s.a / 255, o = n + '="' + s.hex + '"';
    return a < 1 ? o + " " + n + '-opacity="' + a.toFixed(2).slice(1) + '"' : o;
  }
  function r(s, n, a) {
    let o = s + n;
    return typeof a < "u" && (o += " " + a), o;
  }
  function i(s, n, a) {
    let o = "", l = 0, u = !1, p = 0;
    for (let h = 0; h < s.length; h++) {
      const f = Math.floor(h % n), g = Math.floor(h / n);
      !f && !u && (u = !0), s[h] ? (p++, h > 0 && f > 0 && s[h - 1] || (o += u ? r("M", f + a, 0.5 + g + a) : r("m", l, 0), l = 0, u = !1), f + 1 < n && s[h + 1] || (o += r("h", p), p = 0)) : l++;
    }
    return o;
  }
  return bt.render = function(n, a, o) {
    const l = e.getOptions(a), u = n.modules.size, p = n.modules.data, h = u + l.margin * 2, f = l.color.light.a ? "<path " + t(l.color.light, "fill") + ' d="M0 0h' + h + "v" + h + 'H0z"/>' : "", g = "<path " + t(l.color.dark, "stroke") + ' d="' + i(p, u, l.margin) + '"/>', k = 'viewBox="0 0 ' + h + " " + h + '"', B = '<svg xmlns="http://www.w3.org/2000/svg" ' + (l.width ? 'width="' + l.width + '" height="' + l.width + '" ' : "") + k + ' shape-rendering="crispEdges">' + f + g + `</svg>
`;
    return typeof o == "function" && o(null, B), B;
  }, bt;
}
var bi;
function ts() {
  if (bi) return he;
  bi = 1;
  const e = Lr(), t = Zr(), r = Xr(), i = es();
  function s(n, a, o, l, u) {
    const p = [].slice.call(arguments, 1), h = p.length, f = typeof p[h - 1] == "function";
    if (!f && !e())
      throw new Error("Callback required as last argument");
    if (f) {
      if (h < 2)
        throw new Error("Too few arguments provided");
      h === 2 ? (u = o, o = a, a = l = void 0) : h === 3 && (a.getContext && typeof u > "u" ? (u = l, l = void 0) : (u = l, l = o, o = a, a = void 0));
    } else {
      if (h < 1)
        throw new Error("Too few arguments provided");
      return h === 1 ? (o = a, a = l = void 0) : h === 2 && !a.getContext && (l = o, o = a, a = void 0), new Promise(function(g, k) {
        try {
          const d = t.create(o, l);
          g(n(d, a, l));
        } catch (d) {
          k(d);
        }
      });
    }
    try {
      const g = t.create(o, l);
      u(null, n(g, a, l));
    } catch (g) {
      u(g);
    }
  }
  return he.create = t.create, he.toCanvas = s.bind(null, r.render), he.toDataURL = s.bind(null, r.renderToDataURL), he.toString = s.bind(null, function(n, a, o) {
    return i.render(n, o);
  }), he;
}
var is = ts();
const rs = /* @__PURE__ */ Mr(is);
function ss(e) {
  const t = String(e || "");
  if (!t) return "";
  const i = rs.create(t, { errorCorrectionLevel: "M" }).modules, s = i.size, n = 2, a = s + n * 2, o = [];
  for (let l = 0; l < s; l += 1)
    for (let u = 0; u < s; u += 1)
      i.get(u, l) && o.push(`M${u + n},${l + n}h1v1h-1z`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${a} ${a}" shape-rendering="crispEdges" role="img" aria-label="QR Code"><rect width="${a}" height="${a}" fill="#ffffff"/><path d="${o.join("")}" fill="#080a0e"/></svg>`;
}
var ns = Object.defineProperty, as = Object.getOwnPropertyDescriptor, K = (e, t, r, i) => {
  for (var s = i > 1 ? void 0 : i ? as(t, r) : t, n = e.length - 1, a; n >= 0; n--)
    (a = e[n]) && (s = (i ? a(t, r, s) : a(s)) || s);
  return i && s && ns(t, r, s), s;
};
let W = class extends G {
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
    const e = M(this.lang).guestHost;
    window.confirm(e.rotateConfirm) && this.dispatchEvent(new CustomEvent("guest-rotate-token", { bubbles: !0, composed: !0 }));
  }
  _onInboxAction(e, t, r) {
    this.dispatchEvent(
      new CustomEvent("guest-inbox-action", {
        detail: { inbox_id: e, decision: t, action: r },
        bubbles: !0,
        composed: !0
      })
    );
  }
  _renderSessionTab(e, t, r) {
    const i = M(this.lang).guestHost, s = this.guest;
    return c`
      <div class="master-row">
        <div>
          <div style="font-weight:800;font-size:14px;">${i.masterLabel}</div>
          ${s.expires_at ? c`<div class="hint">${i.expiresAt(s.expires_at.replace("T", " ").slice(0, 16) + " UTC")}</div>` : m}
        </div>
        <button
          type="button"
          class="switch-btn ${s.enabled ? "active" : ""}"
          @click=${() => this._emitConfig({ enabled: !s.enabled })}
        >
          ${s.enabled ? `● ${i.masterOn}` : i.masterOff}
        </button>
      </div>

      <div class="qr-grid">
        <div class="qr-box">${Ot(r)}</div>
        <div class="qr-info">
          <div class="hint">${i.qrHint}</div>
          <div class="url-box">${e}</div>
          <div class="actions-row">
            <button type="button" class="action-btn primary" @click=${() => this._onCopyLink(e)}>
              ${this._copied ? `✓ ${i.copied}` : `📋 ${i.copyLink}`}
            </button>
            <button type="button" class="action-btn amber" @click=${() => this._fullscreenQr = !0}>
              ⛶ ${i.fullscreenQr}
            </button>
          </div>
          ${t ? c`<div class="hint">
                ${i.localFallbackLabel}
                <a href=${t} target="_blank" rel="noopener" style="color:var(--dj-deck-a);word-break:break-all;">
                  ${t}
                </a>
              </div>` : m}
        </div>
      </div>

      <div class="field-row">
        <div class="field">
          <label for="guest-party-name">${i.partyNameLabel}</label>
          <input
            id="guest-party-name"
            type="text"
            maxlength="60"
            .value=${s.party_name}
            @change=${(n) => this._emitConfig({ party_name: n.target.value })}
          />
        </div>
        <div class="field">
          <label for="guest-expire">${i.autoExpireLabel}</label>
          <select
            id="guest-expire"
            .value=${String(s.auto_expire_hours)}
            @change=${(n) => this._emitConfig({
      auto_expire_hours: Number(n.target.value)
    })}
          >
            <option value="0">${i.expireOff}</option>
            ${[4, 8, 12, 24].map(
      (n) => c`<option value=${String(n)}>${i.expireHours(n)}</option>`
    )}
          </select>
        </div>
      </div>

      <div class="field">
        <label for="guest-public-ha">${i.publicHaUrlLabel}</label>
        <input
          id="guest-public-ha"
          type="url"
          placeholder=${i.publicHaUrlPlaceholder}
          .value=${s.public_ha_url || ""}
          @change=${(n) => this._emitConfig({ public_ha_url: n.target.value })}
        />
        <span class="hint">${i.publicHaUrlHint}</span>
      </div>

      <div class="actions-row">
        <button type="button" class="action-btn danger" @click=${this._onRotateToken}>
          🔄 ${i.rotateToken}
        </button>
      </div>
    `;
  }
  _renderPermissionsTab() {
    const e = M(this.lang).guestHost, t = this.guest, r = [
      { key: "guest_allow_queue_add", title: e.permQueueAdd, desc: e.permQueueAddDesc },
      { key: "guest_require_approval", title: e.permRequireApproval, desc: e.permRequireApprovalDesc },
      { key: "guest_allow_play_next", title: e.permPlayNext, desc: e.permPlayNextDesc },
      { key: "guest_allow_load_deck_b", title: e.permLoadDeckB, desc: e.permLoadDeckBDesc },
      { key: "guest_allow_skip", title: e.permSkip, desc: e.permSkipDesc }
    ];
    return c`
      ${r.map((i) => {
      const s = !!t.permissions[i.key];
      return c`
          <div class="perm-item">
            <div>
              <div class="perm-title">${i.title}</div>
              <div class="perm-desc">${i.desc}</div>
            </div>
            <button
              type="button"
              class="switch-btn ${s ? "active" : ""}"
              @click=${() => this._emitConfig({ [i.key]: !s })}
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
            @change=${(i) => this._emitConfig({
      cooldowns: { request_cooldown_seconds: Number(i.target.value) }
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
            @change=${(i) => this._emitConfig({
      cooldowns: {
        skip_track_min_elapsed_seconds: Number(i.target.value)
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
            @change=${(i) => this._emitConfig({
      cooldowns: {
        skip_global_cooldown_seconds: Number(i.target.value)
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
            @change=${(i) => this._emitConfig({
      cooldowns: {
        skip_guest_cooldown_seconds: Number(i.target.value)
      }
    })}
          />
        </div>
      </div>
    `;
  }
  _renderInboxTab() {
    const e = M(this.lang).guestHost, t = this.guest.inbox ?? [];
    return t.length === 0 ? c`<div class="empty-hint">${e.inboxEmpty}</div>` : c`
      ${t.map(
      (r) => c`
          <div class="inbox-item">
            <div class="inbox-top">
              <div class="inbox-meta">
                <div class="inbox-title">${r.title}</div>
                <div class="inbox-artist">${r.artist} · ${r.requested_action}</div>
              </div>
            </div>
            <div class="actions-row">
              <button
                type="button"
                class="action-btn green"
                @click=${() => this._onInboxAction(r.inbox_id, "approve", "add")}
              >
                ${e.inboxApproveAdd}
              </button>
              <button
                type="button"
                class="action-btn primary"
                @click=${() => this._onInboxAction(r.inbox_id, "approve", "play_next")}
              >
                ${e.inboxApproveNext}
              </button>
              <button
                type="button"
                class="action-btn amber"
                @click=${() => this._onInboxAction(r.inbox_id, "approve", "load_deck_b")}
              >
                ${e.inboxApproveDeckB}
              </button>
              <button
                type="button"
                class="action-btn danger"
                @click=${() => this._onInboxAction(r.inbox_id, "reject")}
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
    const e = M(this.lang).guestHost, t = this.guest.resolved_public_ha_url || this.guest.public_ha_url || this.haOrigin, r = vr(t), i = this.haOrigin ? `${this.haOrigin.replace(/\/+$/, "")}/ma-dj-app/` : "/ma-dj-app/", s = this.pwaContext;
    if (s) {
      const n = this._showInstallHelp || s.isIos && !s.canPromptInstall;
      return c`
        <div class="pwa-card">
          <h3>✓ ${e.pwaConnectedTitle}</h3>
          ${s.haBaseUrl ? c`<div class="url-box">${s.haBaseUrl}</div>` : m}
          ${s.isStandalone ? c`<div class="hint" style="color:var(--dj-green);font-weight:700;">
                ✓ ${e.pwaRunningStandalone}
              </div>` : c`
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
                ${n ? c`<div class="hint">
                      ${s.isIos ? e.pwaIosHint : e.pwaBrowserInstallHint}
                    </div>` : m}
              `}
          <div class="actions-row">
            ${s.mode === "same_origin" ? c`
                  <a class="action-btn primary" href=${r} target="_blank" rel="noopener">
                    🚀 ${e.pwaOpenHosted}
                  </a>
                ` : m}
            ${s.logoutOAuth ? c`
                  <button
                    type="button"
                    class="action-btn danger"
                    @click=${() => void s.logoutOAuth?.()}
                  >
                    ${e.pwaLogout}
                  </button>
                ` : m}
          </div>
        </div>
      `;
    }
    return c`
      <div class="pwa-card">
        <h3>${e.pwaTitle}</h3>
        <div class="hint" style="font-size:13px;">${e.pwaDesc}</div>
        <div class="actions-row">
          <a class="action-btn primary" href=${r} target="_blank" rel="noopener">
            🚀 ${e.pwaOpenHosted}
          </a>
        </div>
        <div class="hint">
          <a href=${i} target="_blank" rel="noopener" style="color:var(--dj-deck-a);">
            ${e.pwaLocalLink}
          </a>
        </div>
      </div>
    `;
  }
  render() {
    const e = M(this.lang).guestHost, t = this.guest, r = t.resolved_public_ha_url || t.public_ha_url || "", i = mr(t.party_token, r), s = this.haOrigin ? _r(t.party_token, this.haOrigin) : "", n = ss(i), a = t.inbox?.length ?? 0;
    return this._fullscreenQr ? c`
        <div class="fullscreen-qr" role="dialog" aria-modal="true">
          <h2>${t.party_name}</h2>
          <div class="fullscreen-qr-box">${Ot(n)}</div>
          <div class="url-box">${i}</div>
          <button
            type="button"
            class="action-btn primary"
            @click=${() => this._fullscreenQr = !1}
          >
            ${e.exitFullscreen}
          </button>
        </div>
      ` : c`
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
            ${a > 0 ? c`<span class="inbox-badge">${a}</span>` : m}
          </button>
          <button
            class="tab-btn ${this._tab === "pwa" ? "active" : ""}"
            @click=${() => this._tab = "pwa"}
          >
            ${e.tabPwa}
          </button>
        </div>

        <div class="modal-body">
          ${this._tab === "session" ? this._renderSessionTab(i, s, n) : this._tab === "permissions" ? this._renderPermissionsTab() : this._tab === "inbox" ? this._renderInboxTab() : this._renderPwaTab()}
        </div>
      </div>
    `;
  }
};
W.styles = [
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
K([
  w({ type: String })
], W.prototype, "lang", 2);
K([
  w({ type: Object })
], W.prototype, "guest", 2);
K([
  w({ type: String })
], W.prototype, "haOrigin", 2);
K([
  w({ type: Object })
], W.prototype, "pwaContext", 2);
K([
  w({ type: String })
], W.prototype, "initialTab", 2);
K([
  y()
], W.prototype, "_tab", 2);
K([
  y()
], W.prototype, "_copied", 2);
K([
  y()
], W.prototype, "_fullscreenQr", 2);
K([
  y()
], W.prototype, "_showInstallHelp", 2);
W = K([
  me("ma-dj-guest-modal")
], W);
var os = Object.defineProperty, ls = Object.getOwnPropertyDescriptor, D = (e, t, r, i) => {
  for (var s = i > 1 ? void 0 : i ? ls(t, r) : t, n = e.length - 1, a; n >= 0; n--)
    (a = e[n]) && (s = (i ? a(t, r, s) : a(s)) || s);
  return i && s && os(t, r, s), s;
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
let L = class extends G {
  constructor() {
    super(...arguments), this.narrow = !1, this._state = null, this._guestModalOpen = !1, this._guestModalTab = "session", this._guestDeckBToast = null, this._wsError = null, this._nowMs = Date.now(), this._manualDeckBId = null, this._cuePosition = null, this._signedImages = {}, this._previewSignedUrl = null, this._previewSignedExpiresAt = 0, this._previewForUri = null, this._previewWindowStart = 0, this._previewRequestToken = 0, this._waveform = null, this._waveformForUri = null, this._searchResults = [], this._playlists = [], this._browseFolders = [], this._browseBreadcrumbs = [], this._radioGenres = [], this._radioProviderId = null, this._loadingSearch = !1, this._busyQueueAction = !1, this._queueFeedback = null, this._activeTransition = null, this._transitionPending = !1, this._transitionAcceptedLock = !1, this._transitionFeedback = null, this._unsubState = null, this._tickInterval = null, this._acceptLockTimer = null, this._feedbackTimer = null, this._subscribing = !1, this._signingImages = /* @__PURE__ */ new Set(), this._previewSignSeq = 0, this._seenGuestDeckBNoticeId = null, this._guestToastTimer = null, this._queueFeedbackTimer = null, this._onWakeResume = () => {
      document.hidden || this.hass?.connection && !this._unsubState && !this._subscribing && this._ensureSubscribed();
    };
  }
  get _lang() {
    const e = typeof navigator < "u" ? navigator.language : void 0;
    return or(this.hass?.language ?? this.hass?.locale?.language, e);
  }
  connectedCallback() {
    super.connectedCallback(), this._tickInterval = window.setInterval(() => {
      const e = Date.now();
      this._nowMs = e, this._activeTransition && e > this._activeTransition.startedAtMs + this._activeTransition.durationSec * 1e3 + 2500 && (this._activeTransition = null);
    }, 250), window.addEventListener("online", this._onWakeResume), document.addEventListener("visibilitychange", this._onWakeResume), this._ensureSubscribed();
  }
  disconnectedCallback() {
    window.removeEventListener("online", this._onWakeResume), document.removeEventListener("visibilitychange", this._onWakeResume), this._tickInterval !== null && (window.clearInterval(this._tickInterval), this._tickInterval = null), this._acceptLockTimer !== null && (window.clearTimeout(this._acceptLockTimer), this._acceptLockTimer = null), this._feedbackTimer !== null && (window.clearTimeout(this._feedbackTimer), this._feedbackTimer = null), this._guestToastTimer !== null && (window.clearTimeout(this._guestToastTimer), this._guestToastTimer = null), this._queueFeedbackTimer !== null && (window.clearTimeout(this._queueFeedbackTimer), this._queueFeedbackTimer = null), this._unsubState && (this._unsubState(), this._unsubState = null), super.disconnectedCallback();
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
  updated(e) {
    if (e.has("hass") && this.hass && !this._unsubState && !this._subscribing && this._ensureSubscribed(), e.has("_state") && this._state) {
      this._signVisibleImages();
      const t = Ie(this._state, this._manualDeckBId);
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
            const t = this._manualDeckBId, r = e.selected_deck_b_id ?? null;
            r !== t && (this._manualDeckBId = r, this._cuePosition = null), this._manualDeckBId && e.deck_a?.queue_item_id === this._manualDeckBId && (this._manualDeckBId = null, this._cuePosition = null);
            const i = e.guest?.guest_deck_b_notice;
            i && i.id && i.id !== this._seenGuestDeckBNoticeId && (this._seenGuestDeckBNoticeId = i.id, i.queue_item_id && !e.guest?.deck_b_locked && (this._manualDeckBId = i.queue_item_id, this._cuePosition = null), this._guestDeckBToast = M(this._lang).guestHost.guestLoadedDeckBToast(
              i.title || "Track"
            ), this._guestToastTimer !== null && window.clearTimeout(this._guestToastTimer), this._guestToastTimer = window.setTimeout(() => {
              this._guestDeckBToast = null, this._guestToastTimer = null;
            }, 6e3));
          },
          { type: "ma_dj/subscribe_state" }
        );
      } catch (e) {
        this._wsError = M(this._lang).errors.wsFailed(String(e));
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
      const r = await this.hass.callWS({
        type: "auth/sign_path",
        path: e,
        expires: t
      });
      if (r && z(r.path))
        return this._prefixProxyUrl(r.path);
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
    const t = Ie(this._state, this._manualDeckBId);
    t?.image_url && e.add(t.image_url);
    for (const i of this._state?.queue_items ?? [])
      i.image_url && e.add(i.image_url);
    for (const i of this._searchResults)
      i.image_url && e.add(i.image_url);
    for (const i of this._browseFolders)
      i.image_url && e.add(i.image_url);
    const r = Date.now();
    for (const i of e) {
      if (!i.startsWith("/api/ma_dj/") || z(i) || this._signingImages.has(i))
        continue;
      const s = this._signedImages[i];
      s && r < s.expiresAt - _i || (this._signingImages.add(i), this._signPath(i, ke).then((n) => {
        n && (this._signedImages = {
          ...this._signedImages,
          [i]: {
            url: n,
            expiresAt: Date.now() + ke * 1e3
          }
        }), this._signingImages.delete(i);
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
  async _presignPreviewForTrack(e, t = 0, r = xe) {
    if (!e.uri || !this.hass?.callWS || e.can_preview === !1) return;
    const i = !!(e.is_live || e.media_type === "radio"), s = i ? 0 : Math.max(0, Math.floor(t)), n = i ? 600 : Math.max(5, Math.min(45, Math.round(r)));
    this._previewSignSeq += 1;
    const a = this._previewSignSeq, o = {
      uri: e.uri,
      start: s,
      duration: n
    };
    i && (o.live = 1), e.provider && (o.provider = e.provider), e.item_id && (o.item_id = e.item_id);
    const l = `/api/ma_dj/preview?b64=${wr(JSON.stringify(o))}`, u = await this._signPath(l, ke);
    if (!(a !== this._previewSignSeq || this._previewForUri !== e.uri)) {
      if (!u) {
        this._previewSignedUrl = null, this._previewSignedExpiresAt = 0;
        return;
      }
      this._previewSignedUrl = u, this._previewWindowStart = s, this._previewSignedExpiresAt = Date.now() + ke * 1e3 - _i, this._previewRequestToken += 1;
    }
  }
  async _onRequestPreview(e) {
    const t = e.detail, r = "track" in t, i = r ? t.track : t, s = r ? t.start : 0, n = r ? t.duration ?? xe : xe;
    this._previewForUri = i.uri, await this._presignPreviewForTrack(i, s, n), this._previewSignedUrl || (this._wsError = M(this._lang).errors.previewSignFailed);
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
      } catch (r) {
        this._wsError = M(this._lang).errors.seekFailed(String(r));
      }
  }
  async _onConfigChange(e) {
    if (this.hass?.callWS)
      try {
        await this.hass.callWS({ type: "ma_dj/set_config", values: e });
      } catch (t) {
        this._wsError = M(this._lang).errors.configSaveFailed(String(t));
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
        this._wsError = M(this._lang).errors.enableCrossfadeFailed(String(t));
      }
  }
  async _onTriggerTransition() {
    const e = this._state?.selected_queue_id, t = this._state?.deck_a ?? null, r = Ie(this._state, this._manualDeckBId);
    if (!e || !t || !r || this._transitionPending || this._transitionAcceptedLock || !this.hass?.callWS)
      return;
    this._deckCue?.stopPreview(), this._transitionPending = !0, this._clearTransitionFeedback();
    const i = {
      type: "ma_dj/trigger_transition",
      queue_id: e,
      source_item_id: t.queue_item_id,
      queue_item_id: r.queue_item_id
    };
    this._cuePosition !== null && r.is_seekable && !r.is_live && (i.seek_position = this._cuePosition);
    try {
      const s = await this.hass.callWS(i);
      if (s?.status === "accepted") {
        const n = this._state?.config ?? mi, a = !!r.is_live, o = a || !!t.is_live, l = !n.dj_adaptive_transitions && n.dj_transition_preset === "quick_cut" ? 2 : o ? Math.min(n.crossfade_duration, 6) : n.crossfade_duration;
        this._activeTransition = {
          targetQueueItemId: r.queue_item_id,
          targetTitle: r.title,
          startedAtMs: Date.now(),
          durationSec: l,
          isLiveTarget: a
        }, this._manualDeckBId = null, this._cuePosition = null, this._setAcceptedLock();
      } else s?.status === "hard_cut" ? (this._activeTransition = null, this._manualDeckBId = null, this._cuePosition = null, this._setAcceptedLock(), this._showTransitionFeedback({
        status: "hard_cut",
        kind: "info",
        message: M(this._lang).mixer.hardCutStarted(r.title)
      })) : this._showTransitionFeedback(fr(s?.status, this._lang));
    } catch {
      this._showTransitionFeedback({
        status: "error",
        kind: "error",
        message: M(this._lang).errors.transitionCommandFailed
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
    const t = e.detail, r = typeof t == "string" ? t : t.query, i = typeof t == "string" ? ["track", "radio"] : t.mediaTypes, s = typeof t == "string" ? [] : t.providers;
    this._browseFolders = [], this._browseBreadcrumbs = [], this._loadingSearch = !0;
    try {
      const n = {
        type: "ma_dj/queue_action",
        action: "search",
        query: r,
        media_types: i,
        limit: 30
      };
      s.length > 0 && (n.providers = s);
      const a = await this.hass.callWS(n);
      this._searchResults = a?.tracks ?? [], this._signVisibleImages();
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
    const { path: t, label: r, uri: i, isPlayable: s, reset: n } = e.detail;
    this._loadingSearch = !0;
    try {
      const a = await this.hass.callWS({
        type: "ma_dj/queue_action",
        action: "browse",
        path: t,
        limit: 100
      });
      this._browseFolders = a?.folders ?? [], this._searchResults = a?.tracks ?? [];
      const o = {
        label: r,
        path: t,
        uri: i ?? null,
        isPlayable: !!s
      };
      n ? this._browseBreadcrumbs = [o] : this._browseBreadcrumbs = [...this._browseBreadcrumbs, o], this._signVisibleImages();
    } finally {
      this._loadingSearch = !1;
    }
  }
  _onBrowseReset() {
    this._browseFolders = [], this._browseBreadcrumbs = [], this._searchResults = [];
  }
  async _onBrowseBack() {
    if (this._browseBreadcrumbs.length <= 1) {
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
    const r = "name" in t ? t.name : t.title, i = !("name" in t);
    this._loadingSearch = !0;
    try {
      const s = await this.hass.callWS({
        type: "ma_dj/queue_action",
        action: "playlist_tracks",
        item_id: t.item_id,
        provider: t.provider
      });
      this._browseFolders = [];
      const n = {
        label: r,
        path: t.uri,
        uri: t.uri,
        isPlayable: !0
      };
      i ? this._browseBreadcrumbs = [...this._browseBreadcrumbs, n] : this._browseBreadcrumbs = [n], this._searchResults = s?.tracks ?? [], this._signVisibleImages();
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
        const r = await this.hass.callWS({
          type: "ma_dj/queue_action",
          action: "album_tracks",
          item_id: t.item_id,
          provider: t.provider
        });
        this._browseFolders = [], this._browseBreadcrumbs = [
          ...this._browseBreadcrumbs,
          { label: t.title, path: t.uri, uri: t.uri, isPlayable: !0 }
        ], this._searchResults = r?.tracks ?? [], this._signVisibleImages();
      } finally {
        this._loadingSearch = !1;
      }
    }
  }
  async _onQueueClear() {
    const e = this._state?.selected_queue_id;
    if (!(!e || !this.hass?.callWS)) {
      this._deckCue?.stopPreview(), this._manualDeckBId = null, this._cuePosition = null, this._activeTransition = null, this._clearTransitionFeedback(), this._busyQueueAction = !0;
      try {
        await this.hass.callWS({
          type: "ma_dj/queue_action",
          action: "clear",
          queue_id: e
        }), this._showQueueFeedback({
          kind: "ok",
          message: M(this._lang).queue.queueCleared
        });
      } catch (t) {
        this._showQueueFeedback(
          {
            kind: "error",
            message: M(this._lang).queue.actionFailed(String(t))
          },
          6e3
        );
      } finally {
        this._busyQueueAction = !1;
      }
    }
  }
  async _onEnqueueContainer(e) {
    const t = this._state?.selected_queue_id;
    if (!t || !this.hass?.callWS) return;
    const { uri: r, uris: i, label: s, option: n } = e.detail;
    if (!r && (!i || i.length === 0)) return;
    this._busyQueueAction = !0;
    const a = M(this._lang).queue;
    try {
      const o = {
        type: "ma_dj/queue_action",
        action: n === "next" ? "play_next" : "add",
        queue_id: t
      };
      r ? o.uri = r : i && i.length > 0 && (o.uris = i), await this.hass.callWS(o), this._showQueueFeedback({
        kind: "ok",
        message: n === "next" ? a.addedNextFeedback(s) : a.addedToQueueFeedback(s)
      });
    } catch (o) {
      this._showQueueFeedback(
        {
          kind: "error",
          message: a.actionFailed(String(o))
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
    const r = await this.hass.callWS({
      type: "ma_dj/queue_action",
      action: "play_next",
      queue_id: t,
      uri: e.detail.uri
    });
    r?.queue_item_id && (this._manualDeckBId = r.queue_item_id, this._cuePosition = null, this.hass.callWS({
      type: "ma_dj/set_deck_b",
      queue_item_id: r.queue_item_id
    }));
  }
  async _onSearchAddQueue(e) {
    const t = this._state?.selected_queue_id;
    if (!t || !this.hass?.callWS) return;
    const r = M(this._lang).queue;
    try {
      await this.hass.callWS({
        type: "ma_dj/queue_action",
        action: "add",
        queue_id: t,
        uri: e.detail.uri
      }), this._showQueueFeedback({
        kind: "ok",
        message: r.addedToQueueFeedback(e.detail.title)
      });
    } catch (i) {
      this._showQueueFeedback(
        {
          kind: "error",
          message: r.actionFailed(String(i))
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
        this._wsError = M(this._lang).errors.configSaveFailed(String(t));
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
    const e = this._lang, t = M(e), r = this._state, i = r?.config ?? mi, s = r?.players ?? [], n = s.find((v) => v.queue_id === r?.selected_queue_id) ?? null, a = r?.deck_a ?? null, o = Ie(r, this._manualDeckBId), l = this._resolveSafeImageUrl(a?.image_url), u = this._resolveSafeImageUrl(o?.image_url), p = this._previewForUri === o?.uri && this._previewSignedUrl && Date.now() < this._previewSignedExpiresAt && z(this._previewSignedUrl) ? this._previewSignedUrl : null, h = {};
    for (const [v, b] of Object.entries(this._signedImages))
      Date.now() < b.expiresAt && z(b.url) && (h[v] = this._prefixProxyUrl(b.url));
    const f = r?.guest ?? null, g = f?.inbox?.length ?? 0, k = this.hasAttribute("standalone-pwa"), d = this.pwaContext?.haBaseUrl || (typeof window < "u" ? window.location.origin : ""), B = r !== null && !r.connected, _ = r?.index_in_buffer !== null && r?.index_in_buffer !== void 0 && o?.index !== null && o?.index !== void 0 && o.index <= r.index_in_buffer && o.queue_item_id !== a?.queue_item_id;
    return c`
      <div class="panel-shell">
        <header class="top-bar">
          <div class="brand-group">
            ${this.narrow && !k ? c`<button class="menu-btn" @click=${this._toggleHaMenu} aria-label=${t.topBar.menuAriaLabel}>☰</button>` : m}
            <span class="brand-title">🎧 DJ Desk</span>
          </div>

          <div class="player-selector">
            <select
              .value=${r?.selected_queue_id ?? ""}
              @change=${this._onSelectPlayer}
              aria-label=${t.topBar.selectPlayerAriaLabel}
            >
              ${s.length === 0 ? c`<option value="">${t.topBar.noPlayers}</option>` : s.map(
      (v) => c`
                      <option value=${v.queue_id} ?selected=${v.queue_id === r?.selected_queue_id}>
                        ${v.display_name}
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
              class="master-toggle ${i.dj_mode_enabled ? "active" : ""}"
              @click=${() => this._onConfigChange({ dj_mode_enabled: !i.dj_mode_enabled })}
            >
              ${t.topBar.djMode}: ${i.dj_mode_enabled ? t.topBar.on : t.topBar.off}
            </button>

            <button
              class="limiter-btn ${i.flow_master_limiter ? "active" : ""}"
              @click=${() => this._onConfigChange({ flow_master_limiter: !i.flow_master_limiter })}
              title=${t.topBar.limiterTitle}
            >
              <span class="led-dot"></span>
              Limiter
            </button>

            <button
              class="limiter-btn ${i.dj_live_transitions ? "active" : ""}"
              @click=${() => this._onConfigChange({ dj_live_transitions: !i.dj_live_transitions })}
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
                .value=${String(i.crossfade_duration)}
                @change=${(v) => this._onConfigChange({
      crossfade_duration: ur(
        Number(v.target.value)
      )
    })}
                aria-label=${t.topBar.crossfadeAriaLabel}
              />
              <span class="cf-val">${i.crossfade_duration}s</span>
            </div>

            ${f ? c`
                  <button
                    class="limiter-btn ${f.enabled ? "active" : ""}"
                    style=${f.enabled ? "border-color:var(--dj-green);color:var(--dj-green);" : ""}
                    @click=${() => this._openGuestModal("session")}
                  >
                    <span>📱</span>
                    <span>${t.guestHost.topBtnLabel}</span>
                    <span style="font-family:var(--dj-mono);font-size:10px;opacity:0.9;">
                      ${f.enabled ? t.guestHost.statusActive(f.active_guest_count) : t.guestHost.statusOff}
                    </span>
                    ${g > 0 ? c`<span
                          style="background:var(--dj-deck-b);color:#111;border-radius:999px;padding:0 6px;font-size:10px;font-weight:900;"
                        >${g}</span>` : m}
                  </button>
                ` : m}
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

        ${this._guestDeckBToast ? c`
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
            ` : m}

        ${B || this._wsError ? c`
              <div class="reconnect-banner" role="alert">
                <span>
                  <strong>${t.banner.disconnectedTitle}</strong>
                  ${this._wsError ? this._wsError : t.banner.reconnecting(r?.reconnect_attempt ?? 1)}
                  ${r?.last_error ? ` – ${r.last_error}` : ""}
                </span>
              </div>
            ` : m}

        <main class="decks-grid">
          <ma-dj-deck-live
            .lang=${e}
            .deck=${a}
            .imageUrl=${l}
            .crossfadeDuration=${i.crossfade_duration}
            .nowMs=${this._nowMs}
            @transport=${this._onTransport}
            @seek=${this._onSeekDeckA}
          ></ma-dj-deck-live>

          <ma-dj-mixer-center
            .lang=${e}
            .config=${i}
            .player=${n}
            .canTransition=${!!(r?.connected && r?.selected_queue_id && a && o && a.queue_item_id !== o.queue_item_id && (o.can_transition !== !1 || o.can_hard_cut !== !1))}
            .cuePosition=${this._cuePosition}
            .bpmCompat=${$i(a?.bpm, o?.bpm, e)}
            .activeTransition=${this._activeTransition}
            .nowMs=${this._nowMs}
            .deckA=${a}
            .deckB=${o}
            .deckBAlreadyBuffered=${_}
            .transitionPending=${this._transitionPending}
            .transitionAcceptedLock=${this._transitionAcceptedLock}
            .transitionFeedback=${this._transitionFeedback}
            @config-change=${(v) => this._onConfigChange(v.detail)}
            @trigger-transition=${this._onTriggerTransition}
            @enable-queue-crossfade=${this._onEnableQueueCrossfade}
            @volume-change=${this._onVolumeChange}
          ></ma-dj-mixer-center>

          <ma-dj-deck-cue
            .lang=${e}
            .track=${o}
            .deckABpm=${a?.bpm ?? null}
            .imageUrl=${u}
            .previewUrl=${p}
            .previewWindowStart=${this._previewWindowStart}
            .previewRequestToken=${this._previewRequestToken}
            .waveform=${this._waveformForUri === o?.uri ? this._waveform : null}
            .cuePosition=${this._cuePosition}
            .alreadyBuffered=${_}
            .guestModeEnabled=${!!f?.enabled}
            .deckBLocked=${!!f?.deck_b_locked}
            @toggle-deck-b-lock=${this._onToggleDeckBLock}
            @request-preview=${this._onRequestPreview}
            @cue-change=${(v) => {
      this._cuePosition = v.detail, this._clearTransitionFeedback();
    }}
          ></ma-dj-deck-cue>
        </main>

        <ma-dj-queue-browser
          .lang=${e}
          .queueItems=${r?.queue_items ?? []}
          .loadedDeckBId=${o?.queue_item_id ?? null}
          .searchResults=${this._searchResults}
          .playlists=${this._playlists}
          .providers=${r?.providers ?? []}
          .browseFolders=${this._browseFolders}
          .browseBreadcrumbs=${this._browseBreadcrumbs}
          .radioGenres=${this._radioGenres}
          .radioProviderId=${this._radioProviderId}
          .loadingSearch=${this._loadingSearch}
          .signedImages=${h}
          .guestModeEnabled=${!!f?.enabled}
          .hasDeckA=${!!a}
          .isPlaying=${a?.state === "playing"}
          .busyQueueAction=${this._busyQueueAction}
          .queueFeedback=${this._queueFeedback}
          @queue-pin-toggle=${this._onQueuePinToggle}
          @load-deck-b=${this._onLoadDeckB}
          @queue-play-next=${this._onQueuePlayNext}
          @queue-move=${this._onQueueMove}
          @queue-remove=${this._onQueueRemove}
          @queue-clear=${this._onQueueClear}
          @enqueue-container=${this._onEnqueueContainer}
          @search-tracks=${this._onSearchTracks}
          @load-library-radios=${this._onLoadLibraryRadios}
          @load-radio-genres=${this._onLoadRadioGenres}
          @browse-path=${this._onBrowsePath}
          @browse-back=${this._onBrowseBack}
          @browse-reset=${this._onBrowseReset}
          @load-playlists=${this._onLoadPlaylists}
          @select-playlist=${this._onSelectPlaylist}
          @select-album=${this._onSelectAlbum}
          @search-load-deck-b=${this._onSearchLoadDeckB}
          @search-add-queue=${this._onSearchAddQueue}
        ></ma-dj-queue-browser>

        ${this._guestModalOpen && f ? c`
              <ma-dj-guest-modal
                .lang=${e}
                .guest=${f}
                .haOrigin=${d}
                .pwaContext=${this.pwaContext ?? null}
                .initialTab=${this._guestModalTab}
                @click=${() => this._guestModalOpen = !1}
                @close=${() => this._guestModalOpen = !1}
                @guest-config-change=${this._onGuestConfigChange}
                @guest-rotate-token=${this._onGuestRotateToken}
                @guest-inbox-action=${this._onGuestInboxAction}
              ></ma-dj-guest-modal>
            ` : m}
      </div>
    `;
  }
};
L.styles = [_e];
D([
  w({ attribute: !1 })
], L.prototype, "hass", 2);
D([
  w({ attribute: !1 })
], L.prototype, "pwaContext", 2);
D([
  w({ type: Boolean })
], L.prototype, "narrow", 2);
D([
  y()
], L.prototype, "_state", 2);
D([
  y()
], L.prototype, "_guestModalOpen", 2);
D([
  y()
], L.prototype, "_guestModalTab", 2);
D([
  y()
], L.prototype, "_guestDeckBToast", 2);
D([
  y()
], L.prototype, "_wsError", 2);
D([
  y()
], L.prototype, "_nowMs", 2);
D([
  y()
], L.prototype, "_manualDeckBId", 2);
D([
  y()
], L.prototype, "_cuePosition", 2);
D([
  y()
], L.prototype, "_signedImages", 2);
D([
  y()
], L.prototype, "_previewSignedUrl", 2);
D([
  y()
], L.prototype, "_previewSignedExpiresAt", 2);
D([
  y()
], L.prototype, "_previewForUri", 2);
D([
  y()
], L.prototype, "_previewWindowStart", 2);
D([
  y()
], L.prototype, "_previewRequestToken", 2);
D([
  y()
], L.prototype, "_waveform", 2);
D([
  y()
], L.prototype, "_waveformForUri", 2);
D([
  y()
], L.prototype, "_searchResults", 2);
D([
  y()
], L.prototype, "_playlists", 2);
D([
  y()
], L.prototype, "_browseFolders", 2);
D([
  y()
], L.prototype, "_browseBreadcrumbs", 2);
D([
  y()
], L.prototype, "_radioGenres", 2);
D([
  y()
], L.prototype, "_radioProviderId", 2);
D([
  y()
], L.prototype, "_loadingSearch", 2);
D([
  y()
], L.prototype, "_busyQueueAction", 2);
D([
  y()
], L.prototype, "_queueFeedback", 2);
D([
  y()
], L.prototype, "_activeTransition", 2);
D([
  y()
], L.prototype, "_transitionPending", 2);
D([
  y()
], L.prototype, "_transitionAcceptedLock", 2);
D([
  y()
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
