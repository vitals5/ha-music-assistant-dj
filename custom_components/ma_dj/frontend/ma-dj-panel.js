/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const se = globalThis, pe = se.ShadowRoot && (se.ShadyCSS === void 0 || se.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, he = Symbol(), be = /* @__PURE__ */ new WeakMap();
let De = class {
  constructor(e, i, r) {
    if (this._$cssResult$ = !0, r !== he) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = i;
  }
  get styleSheet() {
    let e = this.o;
    const i = this.t;
    if (pe && e === void 0) {
      const r = i !== void 0 && i.length === 1;
      r && (e = be.get(i)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), r && be.set(i, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const We = (t) => new De(typeof t == "string" ? t : t + "", void 0, he), G = (t, ...e) => {
  const i = t.length === 1 ? t[0] : e.reduce((r, s, a) => r + ((n) => {
    if (n._$cssResult$ === !0) return n.cssText;
    if (typeof n == "number") return n;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + n + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + t[a + 1], t[0]);
  return new De(i, t, he);
}, ze = (t, e) => {
  if (pe) t.adoptedStyleSheets = e.map((i) => i instanceof CSSStyleSheet ? i : i.styleSheet);
  else for (const i of e) {
    const r = document.createElement("style"), s = se.litNonce;
    s !== void 0 && r.setAttribute("nonce", s), r.textContent = i.cssText, t.appendChild(r);
  }
}, we = pe ? (t) => t : (t) => t instanceof CSSStyleSheet ? ((e) => {
  let i = "";
  for (const r of e.cssRules) i += r.cssText;
  return We(i);
})(t) : t;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Le, defineProperty: He, getOwnPropertyDescriptor: Ve, getOwnPropertyNames: Qe, getOwnPropertySymbols: Ke, getPrototypeOf: Ye } = Object, de = globalThis, xe = de.trustedTypes, Ge = xe ? xe.emptyScript : "", Ze = de.reactiveElementPolyfillSupport, V = (t, e) => t, ae = { toAttribute(t, e) {
  switch (e) {
    case Boolean:
      t = t ? Ge : null;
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
} }, fe = (t, e) => !Le(t, e), ye = { attribute: !0, type: String, converter: ae, reflect: !1, useDefault: !1, hasChanged: fe };
Symbol.metadata ??= Symbol("metadata"), de.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
let N = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ??= []).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, i = ye) {
    if (i.state && (i.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((i = Object.create(i)).wrapped = !0), this.elementProperties.set(e, i), !i.noAccessor) {
      const r = Symbol(), s = this.getPropertyDescriptor(e, r, i);
      s !== void 0 && He(this.prototype, e, s);
    }
  }
  static getPropertyDescriptor(e, i, r) {
    const { get: s, set: a } = Ve(this.prototype, e) ?? { get() {
      return this[i];
    }, set(n) {
      this[i] = n;
    } };
    return { get: s, set(n) {
      const o = s?.call(this);
      a?.call(this, n), this.requestUpdate(e, o, r);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? ye;
  }
  static _$Ei() {
    if (this.hasOwnProperty(V("elementProperties"))) return;
    const e = Ye(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(V("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(V("properties"))) {
      const i = this.properties, r = [...Qe(i), ...Ke(i)];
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
      for (const s of r) i.unshift(we(s));
    } else e !== void 0 && i.push(we(e));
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
    return ze(e, this.constructor.elementStyles), e;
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
      const a = (r.converter?.toAttribute !== void 0 ? r.converter : ae).toAttribute(i, r.type);
      this._$Em = e, a == null ? this.removeAttribute(s) : this.setAttribute(s, a), this._$Em = null;
    }
  }
  _$AK(e, i) {
    const r = this.constructor, s = r._$Eh.get(e);
    if (s !== void 0 && this._$Em !== s) {
      const a = r.getPropertyOptions(s), n = typeof a.converter == "function" ? { fromAttribute: a.converter } : a.converter?.fromAttribute !== void 0 ? a.converter : ae;
      this._$Em = s;
      const o = n.fromAttribute(i, a.type);
      this[s] = o ?? this._$Ej?.get(s) ?? o, this._$Em = null;
    }
  }
  requestUpdate(e, i, r, s = !1, a) {
    if (e !== void 0) {
      const n = this.constructor;
      if (s === !1 && (a = this[e]), r ??= n.getPropertyOptions(e), !((r.hasChanged ?? fe)(a, i) || r.useDefault && r.reflect && a === this._$Ej?.get(e) && !this.hasAttribute(n._$Eu(e, r)))) return;
      this.C(e, i, r);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, i, { useDefault: r, reflect: s, wrapped: a }, n) {
    r && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, n ?? i ?? this[e]), a !== !0 || n !== void 0) || (this._$AL.has(e) || (this.hasUpdated || r || (i = void 0), this._$AL.set(e, i)), s === !0 && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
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
        const { wrapped: n } = a, o = this[s];
        n !== !0 || this._$AL.has(s) || o === void 0 || this.C(s, void 0, a, o);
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
N.elementStyles = [], N.shadowRootOptions = { mode: "open" }, N[V("elementProperties")] = /* @__PURE__ */ new Map(), N[V("finalized")] = /* @__PURE__ */ new Map(), Ze?.({ ReactiveElement: N }), (de.reactiveElementVersions ??= []).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const _e = globalThis, ke = (t) => t, ne = _e.trustedTypes, $e = ne ? ne.createPolicy("lit-html", { createHTML: (t) => t }) : void 0, qe = "$lit$", C = `lit$${Math.random().toFixed(9).slice(2)}$`, Be = "?" + C, Xe = `<${Be}>`, B = document, Q = () => B.createComment(""), K = (t) => t === null || typeof t != "object" && typeof t != "function", me = Array.isArray, Je = (t) => me(t) || typeof t?.[Symbol.iterator] == "function", ce = `[ 	
\f\r]`, W = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Se = /-->/g, je = />/g, D = RegExp(`>|${ce}(?:([^\\s"'>=/]+)(${ce}*=${ce}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Pe = /'/g, Ae = /"/g, Ue = /^(?:script|style|textarea|title)$/i, et = (t) => (e, ...i) => ({ _$litType$: t, strings: e, values: i }), l = et(1), O = Symbol.for("lit-noChange"), m = Symbol.for("lit-nothing"), Ee = /* @__PURE__ */ new WeakMap(), q = B.createTreeWalker(B, 129);
function Fe(t, e) {
  if (!me(t) || !t.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return $e !== void 0 ? $e.createHTML(e) : e;
}
const tt = (t, e) => {
  const i = t.length - 1, r = [];
  let s, a = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", n = W;
  for (let o = 0; o < i; o++) {
    const d = t[o];
    let u, _, c = -1, h = 0;
    for (; h < d.length && (n.lastIndex = h, _ = n.exec(d), _ !== null); ) h = n.lastIndex, n === W ? _[1] === "!--" ? n = Se : _[1] !== void 0 ? n = je : _[2] !== void 0 ? (Ue.test(_[2]) && (s = RegExp("</" + _[2], "g")), n = D) : _[3] !== void 0 && (n = D) : n === D ? _[0] === ">" ? (n = s ?? W, c = -1) : _[1] === void 0 ? c = -2 : (c = n.lastIndex - _[2].length, u = _[1], n = _[3] === void 0 ? D : _[3] === '"' ? Ae : Pe) : n === Ae || n === Pe ? n = D : n === Se || n === je ? n = W : (n = D, s = void 0);
    const x = n === D && t[o + 1].startsWith("/>") ? " " : "";
    a += n === W ? d + Xe : c >= 0 ? (r.push(u), d.slice(0, c) + qe + d.slice(c) + C + x) : d + C + (c === -2 ? o : x);
  }
  return [Fe(t, a + (t[i] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), r];
};
class Y {
  constructor({ strings: e, _$litType$: i }, r) {
    let s;
    this.parts = [];
    let a = 0, n = 0;
    const o = e.length - 1, d = this.parts, [u, _] = tt(e, i);
    if (this.el = Y.createElement(u, r), q.currentNode = this.el.content, i === 2 || i === 3) {
      const c = this.el.content.firstChild;
      c.replaceWith(...c.childNodes);
    }
    for (; (s = q.nextNode()) !== null && d.length < o; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const c of s.getAttributeNames()) if (c.endsWith(qe)) {
          const h = _[n++], x = s.getAttribute(c).split(C), g = /([.?@])?(.*)/.exec(h);
          d.push({ type: 1, index: a, name: g[2], strings: x, ctor: g[1] === "." ? rt : g[1] === "?" ? st : g[1] === "@" ? at : le }), s.removeAttribute(c);
        } else c.startsWith(C) && (d.push({ type: 6, index: a }), s.removeAttribute(c));
        if (Ue.test(s.tagName)) {
          const c = s.textContent.split(C), h = c.length - 1;
          if (h > 0) {
            s.textContent = ne ? ne.emptyScript : "";
            for (let x = 0; x < h; x++) s.append(c[x], Q()), q.nextNode(), d.push({ type: 2, index: ++a });
            s.append(c[h], Q());
          }
        }
      } else if (s.nodeType === 8) if (s.data === Be) d.push({ type: 2, index: a });
      else {
        let c = -1;
        for (; (c = s.data.indexOf(C, c + 1)) !== -1; ) d.push({ type: 7, index: a }), c += C.length - 1;
      }
      a++;
    }
  }
  static createElement(e, i) {
    const r = B.createElement("template");
    return r.innerHTML = e, r;
  }
}
function R(t, e, i = t, r) {
  if (e === O) return e;
  let s = r !== void 0 ? i._$Co?.[r] : i._$Cl;
  const a = K(e) ? void 0 : e._$litDirective$;
  return s?.constructor !== a && (s?._$AO?.(!1), a === void 0 ? s = void 0 : (s = new a(t), s._$AT(t, i, r)), r !== void 0 ? (i._$Co ??= [])[r] = s : i._$Cl = s), s !== void 0 && (e = R(t, s._$AS(t, e.values), s, r)), e;
}
class it {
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
    const { el: { content: i }, parts: r } = this._$AD, s = (e?.creationScope ?? B).importNode(i, !0);
    q.currentNode = s;
    let a = q.nextNode(), n = 0, o = 0, d = r[0];
    for (; d !== void 0; ) {
      if (n === d.index) {
        let u;
        d.type === 2 ? u = new Z(a, a.nextSibling, this, e) : d.type === 1 ? u = new d.ctor(a, d.name, d.strings, this, e) : d.type === 6 && (u = new nt(a, this, e)), this._$AV.push(u), d = r[++o];
      }
      n !== d?.index && (a = q.nextNode(), n++);
    }
    return q.currentNode = B, s;
  }
  p(e) {
    let i = 0;
    for (const r of this._$AV) r !== void 0 && (r.strings !== void 0 ? (r._$AI(e, r, i), i += r.strings.length - 2) : r._$AI(e[i])), i++;
  }
}
class Z {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(e, i, r, s) {
    this.type = 2, this._$AH = m, this._$AN = void 0, this._$AA = e, this._$AB = i, this._$AM = r, this.options = s, this._$Cv = s?.isConnected ?? !0;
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
    e = R(this, e, i), K(e) ? e === m || e == null || e === "" ? (this._$AH !== m && this._$AR(), this._$AH = m) : e !== this._$AH && e !== O && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : Je(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== m && K(this._$AH) ? this._$AA.nextSibling.data = e : this.T(B.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    const { values: i, _$litType$: r } = e, s = typeof r == "number" ? this._$AC(e) : (r.el === void 0 && (r.el = Y.createElement(Fe(r.h, r.h[0]), this.options)), r);
    if (this._$AH?._$AD === s) this._$AH.p(i);
    else {
      const a = new it(s, this), n = a.u(this.options);
      a.p(i), this.T(n), this._$AH = a;
    }
  }
  _$AC(e) {
    let i = Ee.get(e.strings);
    return i === void 0 && Ee.set(e.strings, i = new Y(e)), i;
  }
  k(e) {
    me(this._$AH) || (this._$AH = [], this._$AR());
    const i = this._$AH;
    let r, s = 0;
    for (const a of e) s === i.length ? i.push(r = new Z(this.O(Q()), this.O(Q()), this, this.options)) : r = i[s], r._$AI(a), s++;
    s < i.length && (this._$AR(r && r._$AB.nextSibling, s), i.length = s);
  }
  _$AR(e = this._$AA.nextSibling, i) {
    for (this._$AP?.(!1, !0, i); e !== this._$AB; ) {
      const r = ke(e).nextSibling;
      ke(e).remove(), e = r;
    }
  }
  setConnected(e) {
    this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
  }
}
class le {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, i, r, s, a) {
    this.type = 1, this._$AH = m, this._$AN = void 0, this.element = e, this.name = i, this._$AM = s, this.options = a, r.length > 2 || r[0] !== "" || r[1] !== "" ? (this._$AH = Array(r.length - 1).fill(new String()), this.strings = r) : this._$AH = m;
  }
  _$AI(e, i = this, r, s) {
    const a = this.strings;
    let n = !1;
    if (a === void 0) e = R(this, e, i, 0), n = !K(e) || e !== this._$AH && e !== O, n && (this._$AH = e);
    else {
      const o = e;
      let d, u;
      for (e = a[0], d = 0; d < a.length - 1; d++) u = R(this, o[r + d], i, d), u === O && (u = this._$AH[d]), n ||= !K(u) || u !== this._$AH[d], u === m ? e = m : e !== m && (e += (u ?? "") + a[d + 1]), this._$AH[d] = u;
    }
    n && !s && this.j(e);
  }
  j(e) {
    e === m ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class rt extends le {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === m ? void 0 : e;
  }
}
class st extends le {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== m);
  }
}
class at extends le {
  constructor(e, i, r, s, a) {
    super(e, i, r, s, a), this.type = 5;
  }
  _$AI(e, i = this) {
    if ((e = R(this, e, i, 0) ?? m) === O) return;
    const r = this._$AH, s = e === m && r !== m || e.capture !== r.capture || e.once !== r.once || e.passive !== r.passive, a = e !== m && (r === m || s);
    s && this.element.removeEventListener(this.name, this, r), a && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class nt {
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
const ot = _e.litHtmlPolyfillSupport;
ot?.(Y, Z), (_e.litHtmlVersions ??= []).push("3.3.3");
const dt = (t, e, i) => {
  const r = i?.renderBefore ?? e;
  let s = r._$litPart$;
  if (s === void 0) {
    const a = i?.renderBefore ?? null;
    r._$litPart$ = s = new Z(e.insertBefore(Q(), a), a, void 0, i ?? {});
  }
  return s._$AI(t), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ge = globalThis;
class E extends N {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    const e = super.createRenderRoot();
    return this.renderOptions.renderBefore ??= e.firstChild, e;
  }
  update(e) {
    const i = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = dt(i, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(!0);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(!1);
  }
  render() {
    return O;
  }
}
E._$litElement$ = !0, E.finalized = !0, ge.litElementHydrateSupport?.({ LitElement: E });
const lt = ge.litElementPolyfillSupport;
lt?.({ LitElement: E });
(ge.litElementVersions ??= []).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const X = (t) => (e, i) => {
  i !== void 0 ? i.addInitializer(() => {
    customElements.define(t, e);
  }) : customElements.define(t, e);
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ct = { attribute: !0, type: String, converter: ae, reflect: !1, hasChanged: fe }, ut = (t = ct, e, i) => {
  const { kind: r, metadata: s } = i;
  let a = globalThis.litPropertyMetadata.get(s);
  if (a === void 0 && globalThis.litPropertyMetadata.set(s, a = /* @__PURE__ */ new Map()), r === "setter" && ((t = Object.create(t)).wrapped = !0), a.set(i.name, t), r === "accessor") {
    const { name: n } = i;
    return { set(o) {
      const d = e.get.call(this);
      e.set.call(this, o), this.requestUpdate(n, d, t, !0, o);
    }, init(o) {
      return o !== void 0 && this.C(n, void 0, t, o), o;
    } };
  }
  if (r === "setter") {
    const { name: n } = i;
    return function(o) {
      const d = this[n];
      e.call(this, o), this.requestUpdate(n, d, t, !0, o);
    };
  }
  throw Error("Unsupported decorator location: " + r);
};
function f(t) {
  return (e, i) => typeof i == "object" ? ut(t, e, i) : ((r, s, a) => {
    const n = s.hasOwnProperty(a);
    return s.constructor.createProperty(a, r), n ? Object.getOwnPropertyDescriptor(s, a) : void 0;
  })(t, e, i);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function p(t) {
  return f({ ...t, state: !0, attribute: !1 });
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const pt = (t, e, i) => (i.configurable = !0, i.enumerable = !0, Reflect.decorate && typeof e != "object" && Object.defineProperty(t, e, i), i);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function J(t, e) {
  return (i, r, s) => {
    const a = (n) => n.renderRoot?.querySelector(t) ?? null;
    return pt(i, r, { get() {
      return a(this);
    } });
  };
}
const ht = 3, ft = 15, _t = 15, H = 30;
function mt(t) {
  return Number.isFinite(t) ? Math.max(ht, Math.min(ft, Math.round(t))) : 8;
}
function M(t) {
  if (t == null || !Number.isFinite(t))
    return "--:--";
  const e = Math.max(0, Math.floor(t)), i = Math.floor(e / 60), r = e % 60;
  return `${String(i).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}
function gt(t) {
  if (t == null || !Number.isFinite(t))
    return "--:--";
  const e = Math.max(0, Math.ceil(t)), i = Math.floor(e / 60), r = e % 60;
  return `-${String(i).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}
function ue(t) {
  if (t == null || !Number.isFinite(t))
    return "--:--.-";
  const e = Math.max(0, Math.round(t * 10) / 10), i = Math.floor(e / 60), r = Math.floor(e % 60), s = Math.round((e - Math.floor(e)) * 10);
  return s === 10 ? `${i}:${String(r + 1).padStart(2, "0")}.0` : `${i}:${String(r).padStart(2, "0")}.${s}`;
}
function Te(t, e, i) {
  const r = i != null && Number.isFinite(i) && i > 5 ? i - 4 : i != null && Number.isFinite(i) && i > 1 ? i - 1 : Math.max(0, t + Math.max(0, e)), s = Math.max(0, Math.min(r, t + e));
  return Math.round(s * 10) / 10;
}
function vt(t, e = 48) {
  const i = t.length;
  if (i === 0 || e <= 0) return [];
  const r = Math.min(e, i), s = [];
  let a = 0;
  for (let n = 0; n < r; n += 1) {
    const o = Math.floor(n * i / r), d = Math.max(o + 1, Math.floor((n + 1) * i / r));
    let u = 0, _ = 0;
    for (let h = o; h < d && h < i; h += 1) {
      const x = t[h];
      u += x * x, _ += 1;
    }
    const c = _ > 0 ? Math.sqrt(u / _) : 0;
    s.push(c), c > a && (a = c);
  }
  return s.map((n) => {
    if (a <= 0) return 0.06;
    const o = Math.max(0.06, Math.min(1, n / a));
    return Math.round(o * 1e3) / 1e3;
  });
}
function bt(t) {
  switch (t) {
    case "accepted":
      return null;
    case "already_buffered":
      return {
        status: "already_buffered",
        kind: "info",
        message: "Übergang für diesen Track läuft bereits im Flow-Puffer – bestehender Übergang bleibt unverändert."
      };
    case "source_changed":
      return {
        status: "source_changed",
        kind: "warn",
        message: "Deck A hat gewechselt – Wiedergabestatus wurde aktualisiert."
      };
    case "busy":
      return {
        status: "busy",
        kind: "warn",
        message: "Es läuft bereits ein anderer Übergang – Status aktualisiert, bitte kurz warten."
      };
    case "not_ready":
      return {
        status: "not_ready",
        kind: "warn",
        message: "Flow-Übergang momentan nicht bereit (Wiedergabe, DJ-Modus oder Skip-Crossfade prüfen) – Status aktualisiert."
      };
    case "unavailable":
      return {
        status: "unavailable",
        kind: "error",
        message: "Ziel-Track ist nicht verfügbar – bitte einen anderen Track für Deck B wählen."
      };
    case "invalid_cue":
      return {
        status: "invalid_cue",
        kind: "error",
        message: "Ungültiger Cue-Point für diesen Track – bitte Cue anpassen oder löschen."
      };
    case "not_mixable":
      return {
        status: "not_mixable",
        kind: "error",
        message: "Dieser Track kann nicht gemixt werden – bitte Auswahl prüfen."
      };
    default:
      return {
        status: "error",
        kind: "error",
        message: "Übergang wurde vom Server abgelehnt (kein Hard-Skip-Fallback)."
      };
  }
}
function te(t, e, i = 2) {
  const r = Number.isFinite(t) ? Math.max(0, t) : 0;
  if (r <= i) return 0;
  let s = Math.floor(r) - i;
  return e != null && Number.isFinite(e) && e > 5 && (s = Math.min(s, Math.max(0, Math.floor(e) - 5))), Math.max(0, s);
}
function U(t, e, i) {
  return i !== null && Number.isFinite(i) && i > 0 && t >= e && t < e + i - 0.1;
}
function wt(t, e) {
  if (!t || !Number.isFinite(t.durationSec) || t.durationSec <= 0)
    return { active: !1, remainingSec: 0, progressPct: 0 };
  const i = Math.max(0, (e - t.startedAtMs) / 1e3), r = Math.max(0, t.durationSec - i);
  return {
    active: r > 0,
    remainingSec: r,
    progressPct: Math.min(100, i / t.durationSec * 100)
  };
}
function Ne(t, e) {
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
  for (const _ of i.slice(1)) {
    const c = Math.abs(t - _);
    c < s && (s = c, r = _);
  }
  const a = (r - t) / t * 100, n = Math.abs(r - t) / t, o = Math.round(a * 10) / 10, u = `${o > 0 ? "+" : ""}${o.toFixed(1)}%`;
  return n <= 0.12 ? {
    tier: "green",
    deltaPct: o,
    formattedDelta: u,
    recommendedPreset: "club_bass_swap",
    label: "Bass-Swap",
    syncCapable: n <= 0.06,
    normalizedBpmB: r
  } : n <= 0.2 ? {
    tier: "yellow",
    deltaPct: o,
    formattedDelta: u,
    recommendedPreset: "echo_out",
    label: "Echo-Out",
    syncCapable: !1,
    normalizedBpmB: r
  } : {
    tier: "red",
    deltaPct: o,
    formattedDelta: u,
    recommendedPreset: "quick_cut",
    label: "Quick-Cut",
    syncCapable: !1,
    normalizedBpmB: r
  };
}
function Oe(t, e = Date.now()) {
  if (!t) return 0;
  const i = Number.isFinite(t.elapsed_time) ? t.elapsed_time : 0;
  if (t.state !== "playing")
    return Math.max(0, i);
  const r = (t.elapsed_time_last_updated || e / 1e3) * 1e3, s = Math.max(0, (e - r) / 1e3), a = Number.isFinite(t.playback_speed) && t.playback_speed > 0 ? t.playback_speed : 1, n = i + s * a;
  return t.duration && t.duration > 0 ? Math.min(t.duration, Math.max(0, n)) : Math.max(0, n);
}
function xt(t, e) {
  return e === "playing" && t !== null && t !== void 0 && Number.isFinite(t) && t <= _t;
}
function T(t) {
  return !t || t.is_seekable === !1 ? !1 : t.duration !== null && t.duration !== void 0 && t.duration > 0;
}
function ie(t, e) {
  if (!t) return null;
  if (e) {
    const i = t.queue_items.find((r) => r.queue_item_id === e);
    if (i) return i;
    if (t.deck_b_default?.queue_item_id === e)
      return t.deck_b_default;
  }
  return t.deck_b_default ?? t.queue_items[0] ?? null;
}
function oe(t) {
  return t == null || !Number.isFinite(t) || t <= 0 ? "-- BPM" : `${t.toFixed(1)} BPM`;
}
function $(t) {
  return !t || typeof t != "string" ? !1 : t.startsWith("/api/ma_dj/") ? t.includes("authSig=") : !0;
}
function yt(t) {
  const e = new TextEncoder().encode(t);
  let i = "";
  for (let r = 0; r < e.length; r += 1)
    i += String.fromCharCode(e[r]);
  return btoa(i).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
const ee = G`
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
var kt = Object.defineProperty, $t = Object.getOwnPropertyDescriptor, I = (t, e, i, r) => {
  for (var s = r > 1 ? void 0 : r ? $t(e, i) : e, a = t.length - 1, n; a >= 0; a--)
    (n = t[a]) && (s = (r ? n(e, i, s) : n(s)) || s);
  return r && s && kt(e, i, s), s;
};
let A = class extends E {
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
      return l`
        <section class="deck-card deck-a">
          <div class="deck-top">
            <span class="deck-label">DECK A · LIVE</span>
            <span class="pill">IDLE</span>
          </div>
          <div class="empty-state">Kein aktiver Track auf Deck A</div>
        </section>
      `;
    const e = Oe(t, this.nowMs), i = t.duration && t.duration > 0 ? t.duration : null, r = i !== null ? Math.max(0, i - e) : null, s = xt(r, t.state), a = this._seekDragging && this._seekPreviewSec !== null ? this._seekPreviewSec : e, n = i !== null ? Math.min(100, a / i * 100) : 0, o = i !== null && t.is_seekable ? Math.min(40, this.crossfadeDuration / i * 100) : 0, d = t.state === "playing", u = $(this.imageUrl) ? this.imageUrl : $(t.image_url) ? t.image_url : null;
    return l`
      <section class="deck-card deck-a">
        <div class="deck-top">
          <span class="deck-label">DECK A · ON AIR / LIVE</span>
          <div style="display:flex;align-items:center;gap:6px;">
            <span class="pill ${d ? "on-air" : ""}">
              ${d ? "● ON AIR" : t.state.toUpperCase()}
            </span>
            <button class="transport-btn" @click=${this._onPlayPause} title="Play / Pause">
              ${d ? "❚❚" : "▶"}
            </button>
          </div>
        </div>

        <div class="track-header">
          <div class="cover">
            ${u ? l`<img src=${u} alt=${t.title} />` : "♫"}
          </div>
          <div class="track-meta">
            <div class="track-title" title=${t.title}>${t.title}</div>
            <div class="track-artist" title=${t.artist}>${t.artist || "Unbekannter Interpret"}</div>
            <div class="badges-row">
              <span class="bpm-badge">${oe(t.bpm)}</span>
              ${t.camelot_key ? l`<span class="key-badge">${t.camelot_key}</span>` : m}
              ${t.is_seekable ? m : l`<span class="pill active-amber">LIVE STREAM</span>`}
            </div>
          </div>
        </div>

        <div class="time-display">
          <div>
            <div class="elapsed-label">Restzeit</div>
            <div class="remaining ${s ? "warning" : ""}">
              ${gt(r)}
            </div>
          </div>
          <div class="elapsed-block">
            <span class="elapsed-label">Medienzeit</span>
            <span class="elapsed-val">
              ${M(e)} / ${M(i)}
            </span>
            ${t.seek_offset > 0.5 ? l`<span class="offset-note">Offset +${t.seek_offset.toFixed(1)}s</span>` : m}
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
            <div class="progress-fill" style="width: ${n.toFixed(2)}%"></div>
            ${o > 0 ? l`<div
                  class="outro-zone"
                  style="width: ${o.toFixed(2)}%"
                  title="Crossfade / Outro-Zone (${this.crossfadeDuration}s)"
                ></div>` : m}
            <div class="playhead" style="left: ${n.toFixed(2)}%"></div>
            ${this._seekDragging && this._seekPreviewSec !== null ? l`<span
                  class="seek-preview-label"
                  style="left: ${Math.max(10, Math.min(90, n)).toFixed(2)}%"
                >${M(this._seekPreviewSec)}</span>` : m}
          </div>
          <div class="phase-legend">
            <span>${t.is_seekable ? "TIPPEN / ZIEHEN ZUM SPRINGEN" : "LIVE"}</span>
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
A.styles = [
  ee,
  G`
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
I([
  f({ type: Object })
], A.prototype, "deck", 2);
I([
  f({ type: String })
], A.prototype, "imageUrl", 2);
I([
  f({ type: Number })
], A.prototype, "crossfadeDuration", 2);
I([
  f({ type: Number })
], A.prototype, "nowMs", 2);
I([
  p()
], A.prototype, "_seekDragging", 2);
I([
  p()
], A.prototype, "_seekPreviewSec", 2);
I([
  J(".phase-bar")
], A.prototype, "_phaseBarEl", 2);
A = I([
  X("ma-dj-deck-live")
], A);
var St = Object.defineProperty, jt = Object.getOwnPropertyDescriptor, y = (t, e, i, r) => {
  for (var s = r > 1 ? void 0 : r ? jt(e, i) : e, a = t.length - 1, n; a >= 0; a--)
    (n = t[a]) && (s = (r ? n(e, i, s) : n(s)) || s);
  return r && s && St(e, i, s), s;
};
const z = "Kein Cue-Point für Live-Streams";
let w = class extends E {
  constructor() {
    super(...arguments), this.track = null, this.deckABpm = null, this.imageUrl = null, this.previewUrl = null, this.previewWindowStart = 0, this.previewRequestToken = 0, this.waveform = null, this.cuePosition = null, this.alreadyBuffered = !1, this._previewPlaying = !1, this._previewLoading = !1, this._previewTime = 0, this._previewVolume = 0.85, this._previewError = null, this._audioDuration = null, this._windowStartSec = 0, this._localWaveform = null, this._isDragging = !1, this._loadedTrackId = null, this._pendingSeekTime = null, this._desiredTargetTime = null, this._wasPlayingBeforeDrag = !1, this._audioCtx = null, this._gainNode = null, this._sourceNode = null, this._decodedBuffer = null, this._decodedForUrl = null, this._fetchAbort = null, this._playStartCtxTime = 0, this._playStartOffset = 0, this._rafId = null, this._useHtmlAudioFallback = !1, this._tickWebAudio = () => {
      if (!this._previewPlaying || !this._audioCtx || !this._decodedBuffer) {
        this._rafId = null;
        return;
      }
      if (!this._isDragging) {
        const t = Math.max(0, this._audioCtx.currentTime - this._playStartCtxTime);
        this._previewTime = Math.min(
          this._windowStartSec + this._decodedBuffer.duration,
          this._windowStartSec + this._playStartOffset + t
        );
      }
      this._rafId = window.requestAnimationFrame(this._tickWebAudio);
    };
  }
  updated(t) {
    if (t.has("track")) {
      const e = this.track?.queue_item_id ?? null;
      e !== this._loadedTrackId && (this._loadedTrackId = e, this.stopPreview(), this._previewTime = 0, this._previewError = null, this._audioDuration = null, this._windowStartSec = 0, this._pendingSeekTime = null, this._desiredTargetTime = null, this._wasPlayingBeforeDrag = !1, this._decodedBuffer = null, this._decodedForUrl = null, this._localWaveform = null, this._useHtmlAudioFallback = !1, this._audioEl && (this._audioEl.removeAttribute("src"), this._audioEl.load()));
    }
    (t.has("previewUrl") || t.has("previewRequestToken")) && (this._previewLoading || this._previewPlaying) && $(this.previewUrl) && (this._useHtmlAudioFallback ? (this._windowStartSec = this.previewWindowStart, this._startHtmlAudioFallback(this.previewUrl)) : this._decodedForUrl !== this.previewUrl && this._loadAndStartPreview());
  }
  disconnectedCallback() {
    this.stopPreview(), this._audioCtx && (this._audioCtx.close().catch(() => {
    }), this._audioCtx = null, this._gainNode = null), super.disconnectedCallback();
  }
  _ensureAudioContext() {
    const t = window.AudioContext || window.webkitAudioContext;
    return t ? (this._audioCtx || (this._audioCtx = new t(), this._gainNode = this._audioCtx.createGain(), this._gainNode.gain.value = this._previewVolume, this._gainNode.connect(this._audioCtx.destination)), this._audioCtx.state === "suspended" && this._audioCtx.resume().catch(() => {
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
  _requestPreviewWindow(t, e) {
    if (!this.track) return;
    this._fetchAbort && (this._fetchAbort.abort(), this._fetchAbort = null), this._stopSourceNode(), this._audioEl && (this._audioEl.pause(), (this._audioEl.hasAttribute("src") || this._audioEl.src) && (this._audioEl.removeAttribute("src"), this._audioEl.load())), this._desiredTargetTime = e, this._previewTime = e, this._previewLoading = !0, this._previewPlaying = !1, this._previewError = null;
    const i = {
      track: this.track,
      start: Math.max(0, Math.floor(t)),
      duration: H,
      targetTime: e
    };
    this.dispatchEvent(
      new CustomEvent("request-preview", { detail: i, bubbles: !0, composed: !0 })
    );
  }
  _startBufferAt(t) {
    const e = this._audioCtx, i = this._gainNode, r = this._decodedBuffer;
    if (!e || !i || !r) return;
    this._stopSourceNode(), e.state === "suspended" && e.resume().catch(() => {
    });
    const s = Math.max(0, r.duration - 0.05), a = Math.max(0, Math.min(t - this._windowStartSec, s)), n = e.createBufferSource();
    n.buffer = r, n.connect(i), n.onended = () => {
      if (this._sourceNode === n) {
        this._sourceNode = null, this._rafId !== null && (window.cancelAnimationFrame(this._rafId), this._rafId = null);
        const o = this._windowStartSec + r.duration;
        this._previewTime = o;
        const d = this.track?.duration ?? null;
        if (this.track && T(this.track) && d !== null && o < d - 1 && !document.hidden) {
          this._requestPreviewWindow(Math.floor(o), o);
          return;
        }
        this._previewPlaying = !1;
      }
    }, this._sourceNode = n, this._playStartCtxTime = e.currentTime, this._playStartOffset = a, this._previewTime = this._windowStartSec + a, this._previewPlaying = !0, n.start(0, a), this._rafId = window.requestAnimationFrame(this._tickWebAudio);
  }
  _startHtmlAudioFallback(t) {
    const e = this._audioEl;
    if (!e) return;
    (!e.src || !e.src.includes(t)) && (e.src = t), e.volume = this._previewVolume;
    const i = this._desiredTargetTime ?? this._previewTime;
    this._desiredTargetTime = null, T(this.track) && i > this._windowStartSec && this._applyAudioSeek(i), this._previewLoading = !1, this._previewPlaying = !0, e.play().catch((r) => {
      this._previewError = this._formatPlayError(r), this._previewPlaying = !1;
    });
  }
  async _loadAndStartPreview() {
    const t = this.previewUrl, e = this._loadedTrackId;
    if (!$(t)) return;
    const i = this._ensureAudioContext();
    if (!i) {
      this._useHtmlAudioFallback = !0, this._windowStartSec = this.previewWindowStart, this._startHtmlAudioFallback(t);
      return;
    }
    if (this._decodedBuffer && this._decodedForUrl === t) {
      this._previewLoading = !1;
      const s = this._desiredTargetTime ?? this._previewTime;
      this._desiredTargetTime = null;
      const a = U(s, this._windowStartSec, this._decodedBuffer.duration) ? s : this._windowStartSec;
      this._startBufferAt(a);
      return;
    }
    this._fetchAbort && (this._fetchAbort.abort(), this._fetchAbort = null);
    const r = new AbortController();
    this._fetchAbort = r, this._previewLoading = !0, this._previewError = null;
    try {
      const s = await fetch(t, { signal: r.signal });
      if (!s.ok) {
        if (s.status === 400) {
          this._fetchAbort = null, this._previewLoading = !1, this._previewPlaying = !1, this._previewError = "Diese Quelle unterstützt kein Vorhören ab einer späteren Position.";
          return;
        }
        throw new Error(`HTTP ${s.status}`);
      }
      const a = s.headers.get("X-Preview-Start"), n = a !== null && Number.isFinite(Number(a)) ? Math.max(0, Number(a)) : this.previewWindowStart, o = await s.arrayBuffer();
      if (this._loadedTrackId !== e || !this._previewLoading || r.signal.aborted)
        return;
      const d = await i.decodeAudioData(o);
      if (this._loadedTrackId !== e || !this._previewLoading || r.signal.aborted)
        return;
      this._decodedBuffer = d, this._decodedForUrl = t, this._windowStartSec = n, this._audioDuration = d.duration, this._localWaveform = vt(d.getChannelData(0), 48), this._previewLoading = !1, this._fetchAbort = null;
      const u = this._desiredTargetTime ?? this._previewTime;
      this._desiredTargetTime = null;
      const _ = U(u, n, d.duration) ? u : n;
      this._startBufferAt(_);
    } catch (s) {
      if (s instanceof DOMException && s.name === "AbortError" || this._loadedTrackId !== e || !this._previewLoading)
        return;
      this._fetchAbort = null, this._useHtmlAudioFallback = !0, this._windowStartSec = this.previewWindowStart, this._startHtmlAudioFallback(t);
    }
  }
  stopPreview() {
    this._fetchAbort && (this._fetchAbort.abort(), this._fetchAbort = null), this._stopSourceNode(), this._audioEl && (this._audioEl.pause(), (this._audioEl.hasAttribute("src") || this._audioEl.src) && (this._audioEl.removeAttribute("src"), this._audioEl.load())), this._previewLoading = !1, this._previewPlaying = !1;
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
  _applyAudioSeek(t, e = !0) {
    const i = this._decodedBuffer?.duration ?? this._audioDuration;
    if (this._decodedBuffer && !this._useHtmlAudioFallback) {
      if (U(t, this._windowStartSec, this._decodedBuffer.duration))
        this._previewPlaying ? this._startBufferAt(t) : this._previewTime = t;
      else if (e && (this._previewPlaying || this._previewLoading)) {
        const n = te(t, this.track?.duration);
        this._requestPreviewWindow(n, t);
      } else
        this._previewTime = t;
      return;
    }
    if (e && (this._previewPlaying || this._previewLoading) && !U(t, this._windowStartSec, i)) {
      const n = te(t, this.track?.duration);
      this._requestPreviewWindow(n, t);
      return;
    }
    const r = Math.max(0, t - this._windowStartSec);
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
    if (this._previewError = null, this._ensureAudioContext(), this._decodedBuffer && !this._useHtmlAudioFallback && U(this._previewTime, this._windowStartSec, this._decodedBuffer.duration)) {
      this._startBufferAt(this._previewTime);
      return;
    }
    const t = te(this._previewTime, this.track.duration);
    if ($(this.previewUrl) && this.previewWindowStart === t) {
      this._desiredTargetTime = this._previewTime, this._useHtmlAudioFallback ? (this._windowStartSec = this.previewWindowStart, this._startHtmlAudioFallback(this.previewUrl)) : this._loadAndStartPreview();
      return;
    }
    this._requestPreviewWindow(t, this._previewTime);
  }
  _onPreviewVolChange(t) {
    const e = Number(t.target.value);
    this._previewVolume = Math.max(0, Math.min(1, e)), this._gainNode && (this._gainNode.gain.value = this._previewVolume), this._audioEl && (this._audioEl.volume = this._previewVolume);
  }
  _onAudioMetadata() {
    const t = this._audioEl;
    if (t && (Number.isFinite(t.duration) && t.duration > 0 && (this._audioDuration = t.duration), this._pendingSeekTime !== null && t.readyState >= 1)) {
      const e = this._getSeekableMax();
      e !== null && e > 0 && (t.currentTime = Math.max(0, Math.min(this._pendingSeekTime, e)), this._pendingSeekTime = null);
    }
  }
  _onAudioTimeUpdate() {
    this._audioEl && !this._isDragging && (this._previewTime = this._windowStartSec + (this._audioEl.currentTime || 0));
  }
  _onAudioEnded() {
    this._previewPlaying = !1;
  }
  _onAudioError() {
    this._previewPlaying = !1, this._previewError = "Audio-Preview konnte nicht geladen werden (Provider oder Netzwerk).";
  }
  _seekFromPointer(t, e) {
    if (!this.track || !T(this.track) || !this._waveformEl) return;
    const i = this._waveformEl.getBoundingClientRect();
    if (i.width <= 0) return;
    const r = Math.max(0, Math.min(1, (t - i.left) / i.width)), s = this.track.duration ?? 0, a = Math.round(r * s * 10) / 10;
    this._previewTime = a, this._applyAudioSeek(a, e);
  }
  _onPointerDown(t) {
    !this.track || !T(this.track) || (this._wasPlayingBeforeDrag = this._previewPlaying || this._previewLoading, this._wasPlayingBeforeDrag && this._ensureAudioContext(), this._isDragging = !0, t.currentTarget.setPointerCapture(t.pointerId), this._seekFromPointer(t.clientX, !1));
  }
  _onPointerMove(t) {
    this._isDragging && this._seekFromPointer(t.clientX, !1);
  }
  _onPointerUp() {
    if (!this._isDragging) return;
    this._isDragging = !1;
    const t = this._wasPlayingBeforeDrag;
    if (this._wasPlayingBeforeDrag = !1, t && this.track && !U(
      this._previewTime,
      this._windowStartSec,
      this._decodedBuffer?.duration ?? this._audioDuration
    )) {
      const e = te(this._previewTime, this.track.duration);
      this._requestPreviewWindow(e, this._previewTime);
    }
  }
  _onPointerCancel() {
    this._isDragging = !1, this._wasPlayingBeforeDrag = !1;
  }
  _onSetCue() {
    if (!this.track || !T(this.track)) return;
    const t = Math.round(this._previewTime * 10) / 10;
    this._emitCueChange(Te(t, 0, this.track.duration));
  }
  _onNudgeCue(t) {
    if (!this.track || !T(this.track)) return;
    const e = this.cuePosition ?? this._previewTime, i = Te(e, t, this.track.duration);
    this._emitCueChange(i), this._previewTime = i, this._applyAudioSeek(i);
  }
  _onJumpCue() {
    !this.track || !T(this.track) || this.cuePosition === null || (this._previewTime = this.cuePosition, this._applyAudioSeek(this.cuePosition));
  }
  _onClearCue() {
    this._emitCueChange(null);
  }
  render() {
    const t = this.track;
    if (!t)
      return l`
        <section class="deck-card deck-b">
          <div class="deck-top">
            <span class="deck-label">DECK B · CUE / PREVIEW</span>
            <span class="pill">EMPTY</span>
          </div>
          <div class="empty-state">Kein nächster Track in der Warteschlange</div>
          <audio style="display:none"></audio>
        </section>
      `;
    const e = T(t), i = t.duration && t.duration > 0 ? t.duration : null, r = Ne(this.deckABpm, t.bpm), s = i !== null ? Math.min(100, this._previewTime / i * 100) : 0, a = i !== null && this.cuePosition !== null ? Math.min(100, this.cuePosition / i * 100) : null, n = !!(this.waveform && this.waveform.length > 0), o = !!(!n && this._localWaveform && this._localWaveform.length > 0 && this._audioDuration !== null && i !== null), d = i !== null && i > 0 ? Math.max(0, Math.min(100, this._windowStartSec / i * 100)) : 0, u = i !== null && i > 0 && this._audioDuration !== null ? Math.max(4, Math.min(100 - d, this._audioDuration / i * 100)) : 0, _ = $(this.imageUrl) ? this.imageUrl : $(t.image_url) ? t.image_url : null;
    return l`
      <section class="deck-card deck-b">
        <div class="deck-top">
          <span class="deck-label">DECK B · CUE / PREVIEW</span>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            ${this.alreadyBuffered ? l`<span class="pill active-green">IM PUFFER</span>` : m}
            <span class="pill ${this._previewPlaying ? "active-amber" : ""}">
              ${this._previewLoading ? "⏳ LÄDT…" : this._previewPlaying ? "🎧 PREVIEWING" : "READY"}
            </span>
          </div>
        </div>

        <div class="track-header">
          <div class="cover">
            ${_ ? l`<img src=${_} alt=${t.title} />` : "♪"}
          </div>
          <div class="track-meta">
            <div class="track-title" title=${t.title}>${t.title}</div>
            <div class="track-artist" title=${t.artist}>
              ${t.artist || "Unbekannter Interpret"}
            </div>
            <div class="badges-row">
              <span class="bpm-badge">${oe(t.bpm)}</span>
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
            ${this._previewLoading ? "⏳ LÄDT…" : this._previewPlaying ? "🎧 STOP CUE" : "🎧 CUE LISTEN"}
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
            ${ue(this._previewTime)} / ${M(i)}
          </span>
        </div>

        <div class="waveform-wrap">
          <div
            class="waveform ${e ? "" : "disabled"}"
            title=${e ? "Klicken oder ziehen zum Vorhören" : z}
            @pointerdown=${this._onPointerDown}
            @pointermove=${this._onPointerMove}
            @pointerup=${this._onPointerUp}
            @pointercancel=${this._onPointerCancel}
          >
            ${n ? l`
                  ${this.waveform.map((c, h) => {
      const x = h / this.waveform.length * 100;
      return l`<div
                      class="wf-bar ${x <= s ? "played" : ""}"
                      style="height: ${Math.max(12, Math.round(c * 100))}%"
                    ></div>`;
    })}
                  ${u > 0 ? l`<div
                        class="wf-window-highlight"
                        style="left: ${d.toFixed(2)}%; width: ${u.toFixed(2)}%"
                      ></div>` : m}
                ` : o && this._localWaveform && this._audioDuration !== null ? l`
                    <div class="wf-flat-rail">
                      <div class="wf-rail-ticks"></div>
                      <div class="wf-rail-track">
                        <div class="wf-rail-fill" style="width: ${s.toFixed(2)}%"></div>
                      </div>
                      <div
                        class="wf-window-bars"
                        style="left: ${d.toFixed(2)}%; width: ${u.toFixed(2)}%"
                      >
                        ${this._localWaveform.map((c, h) => {
      const x = d + h / this._localWaveform.length * u;
      return l`<div
                            class="wf-bar ${x <= s ? "played" : ""}"
                            style="height: ${Math.max(12, Math.round(c * 100))}%"
                          ></div>`;
    })}
                      </div>
                      <span class="wf-rail-label">
                        Fenster ${M(this._windowStartSec)}–${M(this._windowStartSec + this._audioDuration)} · überall vorspulbar
                      </span>
                    </div>
                  ` : l`
                    <div class="wf-flat-rail">
                      <div class="wf-rail-ticks"></div>
                      <div class="wf-rail-track">
                        <div class="wf-rail-fill" style="width: ${s.toFixed(2)}%"></div>
                      </div>
                      <span class="wf-rail-label">Überall tippen/ziehen · CUE LISTEN hört ab Cursor vor</span>
                    </div>
                  `}
            ${a !== null ? l`<div class="wf-cue-pin" style="left: ${a.toFixed(2)}%"></div>` : m}
            <div class="wf-cursor" style="left: ${s.toFixed(2)}%"></div>
          </div>
          ${this._previewError ? l`<div class="preview-error">${this._previewError}</div>` : m}
        </div>

        <div class="cue-box">
          <div class="cue-header">
            <span>Start ab Drop (Cue-Point)</span>
            <span class="cue-readout ${this.cuePosition === null ? "none" : ""}">
              ${this.cuePosition !== null ? ue(this.cuePosition) : "Auto Intro-Skip"}
            </span>
          </div>

          <div class="cue-main-actions">
            <button
              class="btn-cue primary"
              ?disabled=${!e}
              title=${e ? "Aktuelle Preview-Position als Cue speichern" : z}
              @click=${this._onSetCue}
            >
              SET CUE
            </button>
            <button
              class="btn-cue"
              ?disabled=${!e || this.cuePosition === null}
              title=${e ? "Im Preview zum gesetzten Cue springen" : z}
              @click=${this._onJumpCue}
            >
              JUMP CUE
            </button>
            <button
              class="btn-cue danger"
              ?disabled=${!e || this.cuePosition === null}
              title=${e ? "Cue löschen (Auto Intro-Skip aktiv)" : z}
              @click=${this._onClearCue}
            >
              CLEAR CUE
            </button>
          </div>

          <div class="cue-actions">
            ${[-1, -0.2, 0.2, 1].map(
      (c) => l`
                <button
                  class="btn-cue"
                  ?disabled=${!e}
                  title=${e ? `Cue um ${c > 0 ? `+${c}` : c}s anpassen` : z}
                  @click=${() => this._onNudgeCue(c)}
                >
                  ${c > 0 ? `+${c}` : c}s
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
w.styles = [
  ee,
  G`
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
  f({ type: Object })
], w.prototype, "track", 2);
y([
  f({ type: Number })
], w.prototype, "deckABpm", 2);
y([
  f({ type: String })
], w.prototype, "imageUrl", 2);
y([
  f({ type: String })
], w.prototype, "previewUrl", 2);
y([
  f({ type: Number })
], w.prototype, "previewWindowStart", 2);
y([
  f({ type: Number })
], w.prototype, "previewRequestToken", 2);
y([
  f({ type: Array })
], w.prototype, "waveform", 2);
y([
  f({ type: Number })
], w.prototype, "cuePosition", 2);
y([
  f({ type: Boolean })
], w.prototype, "alreadyBuffered", 2);
y([
  p()
], w.prototype, "_previewPlaying", 2);
y([
  p()
], w.prototype, "_previewLoading", 2);
y([
  p()
], w.prototype, "_previewTime", 2);
y([
  p()
], w.prototype, "_previewVolume", 2);
y([
  p()
], w.prototype, "_previewError", 2);
y([
  p()
], w.prototype, "_audioDuration", 2);
y([
  p()
], w.prototype, "_windowStartSec", 2);
y([
  p()
], w.prototype, "_localWaveform", 2);
y([
  p()
], w.prototype, "_isDragging", 2);
y([
  J("audio")
], w.prototype, "_audioEl", 2);
y([
  J(".waveform")
], w.prototype, "_waveformEl", 2);
w = y([
  X("ma-dj-deck-cue")
], w);
var Pt = Object.defineProperty, At = Object.getOwnPropertyDescriptor, P = (t, e, i, r) => {
  for (var s = r > 1 ? void 0 : r ? At(e, i) : e, a = t.length - 1, n; a >= 0; a--)
    (n = t[a]) && (s = (r ? n(e, i, s) : n(s)) || s);
  return r && s && Pt(e, i, s), s;
};
const Ce = [
  { id: "standard", label: "Standard", hint: "Crossfade" },
  { id: "club_bass_swap", label: "Bass-Swap", hint: "Downbeat EQ" },
  { id: "quick_cut", label: "Quick-Cut", hint: "1.5s Drop" },
  { id: "echo_out", label: "Echo-Out", hint: "Delay Tail" }
], Et = [
  { id: "off", label: "Aus" },
  { id: "silence", label: "Stille" },
  { id: "quiet_intro", label: "Leise" },
  { id: "aggressive", label: "Aggressiv" },
  { id: "drum_beat", label: "Drum Beat" }
], Tt = [
  { id: "off", label: "Aus" },
  { id: "silence", label: "Stille" },
  { id: "energy_drop", label: "Energy Drop" }
];
let S = class extends E {
  constructor() {
    super(...arguments), this.player = null, this.canTransition = !1, this.cuePosition = null, this.bpmCompat = null, this.activeTransition = null, this.nowMs = Date.now(), this.deckA = null, this.deckBAlreadyBuffered = !1, this.transitionPending = !1, this.transitionAcceptedLock = !1, this.transitionFeedback = null;
  }
  _emitConfig(t) {
    this.dispatchEvent(
      new CustomEvent("config-change", { detail: t, bubbles: !0, composed: !0 })
    );
  }
  _onTransitionClick() {
    !this.canTransition || this.transitionPending || this.transitionAcceptedLock || this.dispatchEvent(
      new CustomEvent("trigger-transition", { bubbles: !0, composed: !0 })
    );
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
    const t = this.config, e = this.player?.volume_level ?? 0, i = this.player?.volume_muted ?? !1, r = t.dj_adaptive_transitions, s = r ? this.bpmCompat?.recommendedPreset ?? null : null, a = Ce.find((g) => g.id === t.dj_transition_preset)?.label ?? t.dj_transition_preset, n = wt(this.activeTransition, this.nowMs), o = this.deckA && this.deckA.state === "playing" && this.deckA.flow_active && this.player?.crossfade_enabled && this.deckA.duration && this.deckA.duration > 0 ? Math.max(0, this.deckA.duration - Oe(this.deckA, this.nowMs)) : null, d = !n.active && o !== null && o > t.crossfade_duration && o <= t.crossfade_duration + 15, u = !n.active && o !== null && o > 0 && o <= t.crossfade_duration, _ = t.dj_mode_enabled && !t.crossfade_on_skip, c = !!(this.player && !this.player.crossfade_enabled), h = this.deckBAlreadyBuffered && this.cuePosition === null, x = this.transitionPending || this.transitionAcceptedLock;
    return l`
      <section class="deck-card mixer">
        <div class="mixer-inner">
          <button
            class="transition-btn ${x ? "buffering" : ""}"
            ?disabled=${!this.canTransition || x}
            @click=${this._onTransitionClick}
          >
            ${this.transitionPending ? "Prüfe Übergang…" : this.transitionAcceptedLock ? "Übergang gestartet…" : "TRANSITION NOW"}
            <span class="transition-sub">
              ${this.transitionPending ? "Warte auf Server…" : this.transitionAcceptedLock ? "Doppelklick-Schutz (1,5s)" : this.cuePosition !== null ? `Start ab ${ue(this.cuePosition)}` : "Auto Intro-Skip"}
            </span>
          </button>

          ${this.transitionFeedback ? l`
                <div
                  class="diag-chip ${this.transitionFeedback.kind === "info" ? "info" : this.transitionFeedback.kind === "error" ? "error" : ""}"
                  role="alert"
                >
                  ${this.transitionFeedback.message}
                </div>
              ` : ""}

          ${n.active && this.activeTransition ? l`
                <div class="transition-status active" role="status">
                  <div class="ts-top">
                    <span>⚡ ÜBERGANG GESTARTET</span>
                    <span class="ts-countdown">~${Math.ceil(n.remainingSec)}s</span>
                  </div>
                  <div class="ts-target" title=${this.activeTransition.targetTitle}>
                    → ${this.activeTransition.targetTitle}
                  </div>
                  <div class="ts-bar">
                    <div class="ts-bar-fill" style="width: ${n.progressPct.toFixed(1)}%"></div>
                  </div>
                </div>
              ` : u && o !== null ? l`
                  <div class="transition-status crossfading" role="status">
                    <div class="ts-top">
                      <span>🌊 CROSSFADE LÄUFT</span>
                      <span class="ts-countdown">NOCH ${Math.ceil(o)}s</span>
                    </div>
                    <div class="ts-bar">
                      <div
                        class="ts-bar-fill"
                        style="width: ${Math.min(
      100,
      (t.crossfade_duration - o) / Math.max(1, t.crossfade_duration) * 100
    ).toFixed(1)}%"
                      ></div>
                    </div>
                  </div>
                ` : d && o !== null ? l`
                    <div class="transition-status armed" role="status">
                      <div class="ts-top">
                        <span>⏱ AUTO-CROSSFADE IN</span>
                        <span class="ts-countdown">${Math.ceil(o - t.crossfade_duration)}s</span>
                      </div>
                    </div>
                  ` : ""}

          ${_ || c || h ? l`
                <div class="diag-list">
                  ${_ ? l`
                        <button
                          class="diag-chip"
                          @click=${() => this._emitConfig({ crossfade_on_skip: !0 })}
                        >
                          ⚠ Skip-Crossfade: AUS – aktivieren
                        </button>
                      ` : ""}
                  ${c ? l`
                        <button
                          class="diag-chip"
                          @click=${() => this.dispatchEvent(
      new CustomEvent("enable-queue-crossfade", {
        bubbles: !0,
        composed: !0
      })
    )}
                        >
                          ⚠ Queue-Crossfade: AUS – aktivieren
                        </button>
                      ` : ""}
                  ${h ? l`
                        <div class="diag-chip info">
                          ✓ Deck B ist bereits im Flow-Puffer (Übergang läuft bereits)
                        </div>
                      ` : ""}
                </div>
              ` : ""}

          <div class="section-header">
            <span class="section-label">Transition Preset</span>
            ${r ? l`<span class="adaptive-badge">ADAPTIV AKTIV</span>` : ""}
          </div>
          ${r ? l`<div class="adaptive-hint">
                ${s && this.bpmCompat ? `Auto gewählt: ${this.bpmCompat.label} (${this.bpmCompat.formattedDelta})` : `BPM fehlt – Fallback: ${a}`}
              </div>` : ""}
          <div class="presets-grid">
            ${Ce.map((g) => {
      const Re = !r && t.dj_transition_preset === g.id, ve = r && (s ?? t.dj_transition_preset) === g.id;
      return l`
                <button
                  class="preset-pad ${Re ? "active" : ""} ${ve ? "auto-active" : ""}"
                  ?disabled=${r}
                  title=${r ? "Deaktiviert solange Adaptive Crossfade aktiv ist (MA wählt automatisch nach BPM)" : `${g.label} – ${g.hint}`}
                  @click=${() => this._emitConfig({ dj_transition_preset: g.id })}
                >
                  <span class="preset-name">${g.label}</span>
                  <span class="preset-hint">${ve ? "AUTO" : g.hint}</span>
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
              Adaptive Crossfade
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
            Adaptive Crossfade: ≤12% Bass-Swap · ≤20% Echo-Out · &gt;20% Quick-Cut · BPM Sync: ±6%
          </div>

          <div class="selects-row">
            <div class="mini-field">
              <label for="intro-select">Intro-Skip</label>
              <select
                id="intro-select"
                .value=${t.dj_intro_skip_mode}
                @change=${(g) => this._emitConfig({
      dj_intro_skip_mode: g.target.value
    })}
              >
                ${Et.map(
      (g) => l`<option value=${g.id} ?selected=${t.dj_intro_skip_mode === g.id}>${g.label}</option>`
    )}
              </select>
            </div>

            <div class="mini-field">
              <label for="outro-select">Outro-Trim</label>
              <select
                id="outro-select"
                .value=${t.dj_outro_trim_mode}
                @change=${(g) => this._emitConfig({
      dj_outro_trim_mode: g.target.value
    })}
              >
                ${Tt.map(
      (g) => l`<option value=${g.id} ?selected=${t.dj_outro_trim_mode === g.id}>${g.label}</option>`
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
S.styles = [
  ee,
  G`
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
P([
  f({ type: Object })
], S.prototype, "config", 2);
P([
  f({ type: Object })
], S.prototype, "player", 2);
P([
  f({ type: Boolean })
], S.prototype, "canTransition", 2);
P([
  f({ type: Number })
], S.prototype, "cuePosition", 2);
P([
  f({ type: Object })
], S.prototype, "bpmCompat", 2);
P([
  f({ type: Object })
], S.prototype, "activeTransition", 2);
P([
  f({ type: Number })
], S.prototype, "nowMs", 2);
P([
  f({ type: Object })
], S.prototype, "deckA", 2);
P([
  f({ type: Boolean })
], S.prototype, "deckBAlreadyBuffered", 2);
P([
  f({ type: Boolean })
], S.prototype, "transitionPending", 2);
P([
  f({ type: Boolean })
], S.prototype, "transitionAcceptedLock", 2);
P([
  f({ type: Object })
], S.prototype, "transitionFeedback", 2);
S = P([
  X("ma-dj-mixer-center")
], S);
var Ct = Object.defineProperty, Mt = Object.getOwnPropertyDescriptor, j = (t, e, i, r) => {
  for (var s = r > 1 ? void 0 : r ? Mt(e, i) : e, a = t.length - 1, n; a >= 0; a--)
    (n = t[a]) && (s = (r ? n(e, i, s) : n(s)) || s);
  return r && s && Ct(e, i, s), s;
};
const F = 68, re = 28;
let k = class extends E {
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
        if (this._lastPointerY < e.top + F) {
          const r = Math.max(0, Math.min(1, (e.top + F - this._lastPointerY) / F));
          i = -Math.ceil(r * re), this._lastPointerY <= e.top && (i = -re);
        } else if (this._lastPointerY > e.bottom - F) {
          const r = Math.max(0, Math.min(1, (this._lastPointerY - (e.bottom - F)) / F));
          i = Math.ceil(r * re), this._lastPointerY >= e.bottom && (i = re);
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
    return $(e) ? e : null;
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
      const r = i.getBoundingClientRect(), s = Number(i.dataset.queueIdx ?? 0), a = r.top + r.height / 2;
      if (this._lastPointerY >= a)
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
      return l`<div class="empty-hint">Keine kommenden Tracks in der Warteschlange.</div>`;
    const t = this._dragSourceId !== null;
    return l`
      ${t && this._dropTargetIdx !== null ? l`<div class="drag-banner">
            Verschieben → Position #${this._dropTargetIdx + 1} (oben/unten am Rand halten zum schnellen Scrollen)
          </div>` : m}
      <div class="track-list">
        ${this.queueItems.map((e, i) => {
      const r = e.queue_item_id === this.loadedDeckBId, s = e.queue_item_id === this._dragSourceId, a = t && this._dropTargetIdx === i && i < this._dragSourceIdx, n = t && this._dropTargetIdx === i && i > this._dragSourceIdx, o = this._img(e.image_url);
      return l`
            <div
              class="track-row ${r ? "loaded-b" : ""} ${s ? "dragging" : ""} ${a ? "drop-before" : ""} ${n ? "drop-after" : ""}"
              data-queue-idx=${String(i)}
              data-drop-label=${`→ Pos #${i + 1}`}
            >
              <div class="row-main">
                <span
                  class="drag-handle"
                  title="Ziehen zum Umsortieren (am Rand schnell scrollen)"
                  @pointerdown=${(d) => this._onHandlePointerDown(e, i, d)}
                >⋮⋮</span>
                <div class="row-cover">
                  ${o ? l`<img src=${o} alt=${e.title} />` : "♪"}
                </div>
                <div class="row-info">
                  <div class="row-title" title=${e.title}>${e.title}</div>
                  <div class="row-artist" title=${e.artist}>${e.artist || "Unbekannt"}</div>
                </div>
                <div class="row-meta">
                  ${e.bpm ? l`<span class="row-bpm">${oe(e.bpm)}</span>` : m}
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
    return l`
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

      ${this.playlists.length > 0 ? l`
            <div class="playlist-strip">
              ${this.playlists.map(
      (t) => l`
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

      ${this.searchResults.length === 0 ? l`<div class="empty-hint">
            ${this.loadingSearch ? "Ergebnisse werden geladen…" : "Suche starten oder eine Playlist oben auswählen."}
          </div>` : l`
            <div class="track-list">
              ${this.searchResults.map((t) => {
      const e = this._img(t.image_url);
      return l`
                  <div class="track-row">
                    <div class="row-main">
                      <div class="row-cover">
                        ${e ? l`<img src=${e} alt=${t.title} />` : "♪"}
                      </div>
                      <div class="row-info">
                        <div class="row-title" title=${t.title}>${t.title}</div>
                        <div class="row-artist" title=${t.artist}>${t.artist || "Unbekannt"}</div>
                      </div>
                      <div class="row-meta">
                        ${t.bpm ? l`<span class="row-bpm">${oe(t.bpm)}</span>` : m}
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
    return l`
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
k.styles = [
  ee,
  G`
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
j([
  f({ type: Array })
], k.prototype, "queueItems", 2);
j([
  f({ type: String })
], k.prototype, "loadedDeckBId", 2);
j([
  f({ type: Array })
], k.prototype, "searchResults", 2);
j([
  f({ type: Array })
], k.prototype, "playlists", 2);
j([
  f({ type: Boolean })
], k.prototype, "loadingSearch", 2);
j([
  f({ type: Object })
], k.prototype, "signedImages", 2);
j([
  p()
], k.prototype, "_activeTab", 2);
j([
  p()
], k.prototype, "_query", 2);
j([
  p()
], k.prototype, "_dragSourceId", 2);
j([
  p()
], k.prototype, "_dragSourceIdx", 2);
j([
  p()
], k.prototype, "_dropTargetIdx", 2);
j([
  p()
], k.prototype, "_activePlaylistId", 2);
j([
  J(".tab-body")
], k.prototype, "_scrollEl", 2);
k = j([
  X("ma-dj-queue-browser")
], k);
var It = Object.defineProperty, Dt = Object.getOwnPropertyDescriptor, b = (t, e, i, r) => {
  for (var s = r > 1 ? void 0 : r ? Dt(e, i) : e, a = t.length - 1, n; a >= 0; a--)
    (n = t[a]) && (s = (r ? n(e, i, s) : n(s)) || s);
  return r && s && It(e, i, s), s;
};
const Me = {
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
}, L = 3600, Ie = 12e4;
let v = class extends E {
  constructor() {
    super(...arguments), this.narrow = !1, this._state = null, this._wsError = null, this._nowMs = Date.now(), this._manualDeckBId = null, this._cuePosition = null, this._signedImages = {}, this._previewSignedUrl = null, this._previewSignedExpiresAt = 0, this._previewForUri = null, this._previewWindowStart = 0, this._previewRequestToken = 0, this._waveform = null, this._waveformForUri = null, this._searchResults = [], this._playlists = [], this._loadingSearch = !1, this._activeTransition = null, this._transitionPending = !1, this._transitionAcceptedLock = !1, this._transitionFeedback = null, this._unsubState = null, this._tickInterval = null, this._acceptLockTimer = null, this._feedbackTimer = null, this._subscribing = !1, this._signingImages = /* @__PURE__ */ new Set(), this._previewSignSeq = 0;
  }
  connectedCallback() {
    super.connectedCallback(), this._tickInterval = window.setInterval(() => {
      const t = Date.now();
      this._nowMs = t, this._activeTransition && t > this._activeTransition.startedAtMs + this._activeTransition.durationSec * 1e3 + 2500 && (this._activeTransition = null);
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
  _showTransitionFeedback(t) {
    this._clearTransitionFeedback(), t && (this._transitionFeedback = t, this._feedbackTimer = window.setTimeout(() => {
      this._transitionFeedback = null, this._feedbackTimer = null;
    }, 7e3));
  }
  updated(t) {
    if (t.has("hass") && this.hass && !this._unsubState && !this._subscribing && this._ensureSubscribed(), t.has("_state") && this._state) {
      this._signVisibleImages();
      const e = ie(this._state, this._manualDeckBId);
      e && e.uri !== this._waveformForUri && (this._waveformForUri = e.uri, this._waveform = null, this._fetchWaveform(e)), e && e.uri !== this._previewForUri && (this._previewSignedUrl = null, this._previewSignedExpiresAt = 0, this._previewWindowStart = 0, this._previewForUri = e.uri, this._presignPreviewForTrack(e, 0, H));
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
  async _signPath(t, e = L) {
    if (!t.startsWith("/api/ma_dj/") || $(t)) return t;
    if (!this.hass?.callWS) return null;
    try {
      const i = await this.hass.callWS({
        type: "auth/sign_path",
        path: t,
        expires: e
      });
      if (i && $(i.path))
        return i.path;
    } catch {
    }
    return null;
  }
  _resolveSafeImageUrl(t) {
    if (!t) return null;
    if ($(t)) return t;
    const e = this._signedImages[t];
    return e && Date.now() < e.expiresAt && $(e.url) ? e.url : null;
  }
  _signVisibleImages() {
    const t = /* @__PURE__ */ new Set();
    this._state?.deck_a?.image_url && t.add(this._state.deck_a.image_url);
    const e = ie(this._state, this._manualDeckBId);
    e?.image_url && t.add(e.image_url);
    for (const r of this._state?.queue_items ?? [])
      r.image_url && t.add(r.image_url);
    for (const r of this._searchResults)
      r.image_url && t.add(r.image_url);
    const i = Date.now();
    for (const r of t) {
      if (!r.startsWith("/api/ma_dj/") || $(r) || this._signingImages.has(r))
        continue;
      const s = this._signedImages[r];
      s && i < s.expiresAt - Ie || (this._signingImages.add(r), this._signPath(r, L).then((a) => {
        a && (this._signedImages = {
          ...this._signedImages,
          [r]: {
            url: a,
            expiresAt: Date.now() + L * 1e3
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
  async _presignPreviewForTrack(t, e = 0, i = H) {
    if (!t.uri || !this.hass?.callWS) return;
    const r = Math.max(0, Math.floor(e)), s = Math.max(5, Math.min(45, Math.round(i)));
    this._previewSignSeq += 1;
    const a = this._previewSignSeq, n = {
      uri: t.uri,
      start: r,
      duration: s
    };
    t.provider && (n.provider = t.provider), t.item_id && (n.item_id = t.item_id);
    const o = `/api/ma_dj/preview?b64=${yt(JSON.stringify(n))}`, d = await this._signPath(o, L);
    if (!(a !== this._previewSignSeq || this._previewForUri !== t.uri)) {
      if (!d) {
        this._previewSignedUrl = null, this._previewSignedExpiresAt = 0;
        return;
      }
      this._previewSignedUrl = d, this._previewWindowStart = r, this._previewSignedExpiresAt = Date.now() + L * 1e3 - Ie, this._previewRequestToken += 1;
    }
  }
  async _onRequestPreview(t) {
    const e = t.detail, i = "track" in e, r = i ? e.track : e, s = i ? e.start : 0, a = i ? e.duration ?? H : H;
    this._previewForUri = r.uri, await this._presignPreviewForTrack(r, s, a), this._previewSignedUrl || (this._wsError = "Preview-URL konnte nicht signiert werden.");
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
    !e || !this.hass?.callWS || (this._manualDeckBId = null, this._cuePosition = null, this._activeTransition = null, this._clearTransitionFeedback(), this._deckCue?.stopPreview(), await this.hass.callWS({ type: "ma_dj/select_player", queue_id: e }));
  }
  async _onEnableQueueCrossfade() {
    const t = this._state?.selected_queue_id;
    if (!(!t || !this.hass?.callWS))
      try {
        await this.hass.callWS({ type: "ma_dj/set_crossfade", queue_id: t, enabled: !0 });
      } catch (e) {
        this._wsError = `Queue-Crossfade konnte nicht aktiviert werden: ${String(e)}`;
      }
  }
  async _onTriggerTransition() {
    const t = this._state?.selected_queue_id, e = this._state?.deck_a ?? null, i = ie(this._state, this._manualDeckBId);
    if (!t || !e || !i || this._transitionPending || this._transitionAcceptedLock || !this.hass?.callWS)
      return;
    this._deckCue?.stopPreview(), this._transitionPending = !0, this._clearTransitionFeedback();
    const r = {
      type: "ma_dj/trigger_transition",
      queue_id: t,
      source_item_id: e.queue_item_id,
      queue_item_id: i.queue_item_id
    };
    this._cuePosition !== null && i.is_seekable && (r.seek_position = this._cuePosition);
    try {
      const s = await this.hass.callWS(r);
      if (s?.status === "accepted") {
        const a = this._state?.config ?? Me, n = !a.dj_adaptive_transitions && a.dj_transition_preset === "quick_cut" ? 2 : a.crossfade_duration;
        this._activeTransition = {
          targetQueueItemId: i.queue_item_id,
          targetTitle: i.title,
          startedAtMs: Date.now(),
          durationSec: n
        }, this._manualDeckBId = null, this._cuePosition = null, this._setAcceptedLock();
      } else
        this._showTransitionFeedback(bt(s?.status));
    } catch {
      this._showTransitionFeedback({
        status: "error",
        kind: "error",
        message: "Übergang konnte nicht gestartet werden (Befehl fehlgeschlagen – kein Hard-Skip-Fallback)."
      });
    } finally {
      this._transitionPending = !1;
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
    this._manualDeckBId = t.detail.queue_item_id, this._cuePosition = null, this._clearTransitionFeedback();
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
    const t = this._state, e = t?.config ?? Me, i = t?.players ?? [], r = i.find((h) => h.queue_id === t?.selected_queue_id) ?? null, s = t?.deck_a ?? null, a = ie(t, this._manualDeckBId), n = this._resolveSafeImageUrl(s?.image_url), o = this._resolveSafeImageUrl(a?.image_url), d = this._previewForUri === a?.uri && this._previewSignedUrl && Date.now() < this._previewSignedExpiresAt && $(this._previewSignedUrl) ? this._previewSignedUrl : null, u = {};
    for (const [h, x] of Object.entries(this._signedImages))
      Date.now() < x.expiresAt && $(x.url) && (u[h] = x.url);
    const _ = t !== null && !t.connected, c = t?.index_in_buffer !== null && t?.index_in_buffer !== void 0 && a?.index !== null && a?.index !== void 0 && a.index <= t.index_in_buffer && a.queue_item_id !== s?.queue_item_id;
    return l`
      <div class="panel-shell">
        <header class="top-bar">
          <div class="brand-group">
            ${this.narrow ? l`<button class="menu-btn" @click=${this._toggleHaMenu} aria-label="Menü">☰</button>` : m}
            <span class="brand-title">🎧 DJ Desk</span>
          </div>

          <div class="player-selector">
            <select
              .value=${t?.selected_queue_id ?? ""}
              @change=${this._onSelectPlayer}
              aria-label="Ziel-Player wählen"
            >
              ${i.length === 0 ? l`<option value="">Keine Flow-Player verfügbar</option>` : i.map(
      (h) => l`
                      <option value=${h.queue_id} ?selected=${h.queue_id === t?.selected_queue_id}>
                        ${h.display_name}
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
                @change=${(h) => this._onConfigChange({
      crossfade_duration: mt(
        Number(h.target.value)
      )
    })}
                aria-label="Crossfade-Dauer in Sekunden"
              />
              <span class="cf-val">${e.crossfade_duration}s</span>
            </div>
          </div>
        </header>

        ${_ || this._wsError ? l`
              <div class="reconnect-banner" role="alert">
                <span>
                  <strong>Verbindung unterbrochen:</strong>
                  ${this._wsError ? this._wsError : `Music-Assistant-Server nicht erreichbar (Versuch ${t?.reconnect_attempt ?? 1}). Reconnect läuft…`}
                  ${t?.last_error ? ` – ${t.last_error}` : ""}
                </span>
              </div>
            ` : m}

        <main class="decks-grid">
          <ma-dj-deck-live
            .deck=${s}
            .imageUrl=${n}
            .crossfadeDuration=${e.crossfade_duration}
            .nowMs=${this._nowMs}
            @transport=${this._onTransport}
            @seek=${this._onSeekDeckA}
          ></ma-dj-deck-live>

          <ma-dj-mixer-center
            .config=${e}
            .player=${r}
            .canTransition=${!!(t?.connected && t?.selected_queue_id && s && a && s.queue_item_id !== a.queue_item_id)}
            .cuePosition=${this._cuePosition}
            .bpmCompat=${Ne(s?.bpm, a?.bpm)}
            .activeTransition=${this._activeTransition}
            .nowMs=${this._nowMs}
            .deckA=${s}
            .deckBAlreadyBuffered=${c}
            .transitionPending=${this._transitionPending}
            .transitionAcceptedLock=${this._transitionAcceptedLock}
            .transitionFeedback=${this._transitionFeedback}
            @config-change=${(h) => this._onConfigChange(h.detail)}
            @trigger-transition=${this._onTriggerTransition}
            @enable-queue-crossfade=${this._onEnableQueueCrossfade}
            @volume-change=${this._onVolumeChange}
          ></ma-dj-mixer-center>

          <ma-dj-deck-cue
            .track=${a}
            .deckABpm=${s?.bpm ?? null}
            .imageUrl=${o}
            .previewUrl=${d}
            .previewWindowStart=${this._previewWindowStart}
            .previewRequestToken=${this._previewRequestToken}
            .waveform=${this._waveformForUri === a?.uri ? this._waveform : null}
            .cuePosition=${this._cuePosition}
            .alreadyBuffered=${c}
            @request-preview=${this._onRequestPreview}
            @cue-change=${(h) => {
      this._cuePosition = h.detail, this._clearTransitionFeedback();
    }}
          ></ma-dj-deck-cue>
        </main>

        <ma-dj-queue-browser
          .queueItems=${t?.queue_items ?? []}
          .loadedDeckBId=${a?.queue_item_id ?? null}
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
v.styles = [ee];
b([
  f({ attribute: !1 })
], v.prototype, "hass", 2);
b([
  f({ type: Boolean })
], v.prototype, "narrow", 2);
b([
  p()
], v.prototype, "_state", 2);
b([
  p()
], v.prototype, "_wsError", 2);
b([
  p()
], v.prototype, "_nowMs", 2);
b([
  p()
], v.prototype, "_manualDeckBId", 2);
b([
  p()
], v.prototype, "_cuePosition", 2);
b([
  p()
], v.prototype, "_signedImages", 2);
b([
  p()
], v.prototype, "_previewSignedUrl", 2);
b([
  p()
], v.prototype, "_previewSignedExpiresAt", 2);
b([
  p()
], v.prototype, "_previewForUri", 2);
b([
  p()
], v.prototype, "_previewWindowStart", 2);
b([
  p()
], v.prototype, "_previewRequestToken", 2);
b([
  p()
], v.prototype, "_waveform", 2);
b([
  p()
], v.prototype, "_waveformForUri", 2);
b([
  p()
], v.prototype, "_searchResults", 2);
b([
  p()
], v.prototype, "_playlists", 2);
b([
  p()
], v.prototype, "_loadingSearch", 2);
b([
  p()
], v.prototype, "_activeTransition", 2);
b([
  p()
], v.prototype, "_transitionPending", 2);
b([
  p()
], v.prototype, "_transitionAcceptedLock", 2);
b([
  p()
], v.prototype, "_transitionFeedback", 2);
b([
  J("ma-dj-deck-cue")
], v.prototype, "_deckCue", 2);
v = b([
  X("ma-dj-panel")
], v);
export {
  v as MaDjPanel
};
