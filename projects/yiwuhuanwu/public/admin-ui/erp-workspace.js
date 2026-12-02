// \0rolldown/runtime.js
var e = Object.defineProperty, t = (t, n) => {
	let r = {};
	for (var i in t) e(r, i, {
		get: t[i],
		enumerable: !0
	});
	return n || e(r, Symbol.toStringTag, { value: "Module" }), r;
};
// node_modules/.pnpm/@vue+shared@3.5.44/node_modules/@vue/shared/dist/shared.esm-bundler.js
// @__NO_SIDE_EFFECTS__
function n(e) {
	let t = /* @__PURE__ */ Object.create(null);
	for (let n of e.split(",")) t[n] = 1;
	return (e) => e in t;
}
var r = {}, i = [], a = () => {}, o = () => !1, s = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && (e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), c = (e) => e.startsWith("onUpdate:"), l = Object.assign, u = (e, t) => {
	let n = e.indexOf(t);
	n > -1 && e.splice(n, 1);
}, d = Object.prototype.hasOwnProperty, f = (e, t) => d.call(e, t), p = Array.isArray, m = (e) => C(e) === "[object Map]", h = (e) => C(e) === "[object Set]", g = (e) => C(e) === "[object Date]", _ = (e) => typeof e == "function", v = (e) => typeof e == "string", y = (e) => typeof e == "symbol", b = (e) => typeof e == "object" && !!e, x = (e) => (b(e) || _(e)) && _(e.then) && _(e.catch), S = Object.prototype.toString, C = (e) => S.call(e), w = (e) => C(e).slice(8, -1), T = (e) => C(e) === "[object Object]", E = (e) => v(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, D = /* @__PURE__ */ n(",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"), O = (e) => {
	let t = /* @__PURE__ */ Object.create(null);
	return ((n) => t[n] || (t[n] = e(n)));
}, k = /-\w/g, A = O((e) => e.replace(k, (e) => e.slice(1).toUpperCase())), j = /\B([A-Z])/g, ee = O((e) => e.replace(j, "-$1").toLowerCase()), te = O((e) => e.charAt(0).toUpperCase() + e.slice(1)), ne = O((e) => e ? `on${te(e)}` : ""), M = (e, t) => !Object.is(e, t), re = (e, ...t) => {
	for (let n = 0; n < e.length; n++) e[n](...t);
}, ie = (e, t, n, r = !1) => {
	Object.defineProperty(e, t, {
		configurable: !0,
		enumerable: !1,
		writable: r,
		value: n
	});
}, ae = (e) => {
	let t = parseFloat(e);
	return isNaN(t) ? e : t;
}, oe = (e) => {
	let t = v(e) ? Number(e) : NaN;
	return isNaN(t) ? e : t;
}, se, ce = () => se ||= typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {};
function le(e) {
	if (p(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) {
			let r = e[n], i = v(r) ? N(r) : le(r);
			if (i) for (let e in i) t[e] = i[e];
		}
		return t;
	}
	if (v(e) || b(e)) return e;
}
var ue = /;(?![^(]*\))/g, de = /:([^]+)/, fe = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function N(e) {
	let t = {};
	return e.replace(fe, (e) => e.startsWith("/*") ? "" : e).split(ue).forEach((e) => {
		if (e) {
			let n = e.split(de);
			n.length > 1 && (t[n[0].trim()] = n[1].trim());
		}
	}), t;
}
function P(e) {
	let t = "";
	if (v(e)) t = e;
	else if (p(e)) for (let n = 0; n < e.length; n++) {
		let r = P(e[n]);
		r && (t += r + " ");
	}
	else if (b(e)) for (let n in e) e[n] && (t += n + " ");
	return t.trim();
}
var pe = /* @__PURE__ */ n("itemscope,allowfullscreen,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly");
function me(e) {
	return !!e || e === "";
}
function he(e, t, n) {
	if (e.length !== t.length) return !1;
	let r = !0;
	for (let i = 0; r && i < e.length; i++) r = ye(e[i], t[i], n);
	return r;
}
function ge(e, t, n) {
	if (e.size !== t.size) return !1;
	let r = Array.from(t), i = new Uint8Array(r.length);
	for (let t of e) {
		let e = -1;
		for (let a = 0; a < r.length; a++) if (!i[a] && ye(t, r[a], n)) {
			e = a;
			break;
		}
		if (e < 0) return !1;
		i[e] = 1;
	}
	return !0;
}
function _e(e, t, n) {
	let r = m(e), i = m(t);
	if (r || i || (r = h(e), i = h(t), r || i)) return r && i ? ge(e, t, n) : !1;
	if (Object.keys(e).length !== Object.keys(t).length) return !1;
	for (let r in e) {
		let i = e.hasOwnProperty(r), a = t.hasOwnProperty(r);
		if (i && !a || !i && a || !ye(e[r], t[r], n)) return !1;
	}
	return String(e) === String(t);
}
function ve(e, t, n, r) {
	n ||= [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()];
	let [i, a] = n;
	if (i.has(e) || a.has(t)) return i.get(e) === t && a.get(t) === e;
	i.set(e, t), a.set(t, e);
	let o = r(e, t, n);
	return i.delete(e), a.delete(t), o;
}
function ye(e, t, n) {
	if (e === t) return !0;
	let r = g(e), i = g(t);
	return r || i ? r && i ? e.getTime() === t.getTime() : !1 : (r = y(e), i = y(t), r || i ? e === t : (r = p(e), i = p(t), r || i ? r && i ? ve(e, t, n, he) : !1 : (r = b(e), i = b(t), r || i ? !r || !i ? !1 : ve(e, t, n, _e) : String(e) === String(t))));
}
function be(e, t) {
	return e.findIndex((e) => ye(e, t));
}
var xe = (e) => !!(e && e.__v_isRef === !0), F = (e) => v(e) ? e : e == null ? "" : p(e) || b(e) && (e.toString === S || !_(e.toString)) ? xe(e) ? F(e.value) : JSON.stringify(e, Se, 2) : String(e), Se = (e, t) => xe(t) ? Se(e, t.value) : m(t) ? { [`Map(${t.size})`]: [...t.entries()].reduce((e, [t, n], r) => (e[Ce(t, r) + " =>"] = n, e), {}) } : h(t) ? { [`Set(${t.size})`]: [...t.values()].map((e) => Ce(e)) } : y(t) ? Ce(t) : b(t) && !p(t) && !T(t) ? String(t) : t, Ce = (e, t = "") => y(e) ? `Symbol(${e.description ?? t})` : e, we, Te = class {
	constructor(e = !1) {
		this.detached = e, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !e && we && (we.active ? (this.parent = we, this.index = (we.scopes || (we.scopes = [])).push(this) - 1) : (this._active = !1, this._warnOnRun = !1));
	}
	get active() {
		return this._active;
	}
	pause() {
		if (this._active) {
			this._isPaused = !0;
			let e, t;
			if (this.scopes) {
				let n = this.scopes.slice();
				for (e = 0, t = n.length; e < t; e++) n[e].pause();
			}
			for (e = 0, t = this.effects.length; e < t; e++) this.effects[e].pause();
		}
	}
	resume() {
		if (this._active && this._isPaused) {
			this._isPaused = !1;
			let e, t;
			if (this.scopes) {
				let n = this.scopes.slice();
				for (e = 0, t = n.length; e < t; e++) n[e].resume();
			}
			let n = this.effects.slice();
			for (e = 0, t = n.length; e < t; e++) n[e].resume();
		}
	}
	run(e) {
		if (this._active) {
			let t = we;
			try {
				return we = this, e();
			} finally {
				we = t;
			}
		}
	}
	on() {
		++this._on === 1 && (this.prevScope = we, we = this);
	}
	off() {
		if (this._on > 0 && --this._on === 0) {
			if (we === this) we = this.prevScope;
			else {
				let e = we;
				for (; e;) {
					if (e.prevScope === this) {
						e.prevScope = this.prevScope;
						break;
					}
					e = e.prevScope;
				}
			}
			this.prevScope = void 0;
		}
	}
	stop(e) {
		if (this._active) {
			this._active = !1;
			let t, n;
			for (t = 0, n = this.effects.length; t < n; t++) this.effects[t].stop();
			for (this.effects.length = 0, t = 0, n = this.cleanups.length; t < n; t++) this.cleanups[t]();
			if (this.cleanups.length = 0, this.scopes) {
				let e = this.scopes.slice();
				for (t = 0, n = e.length; t < n; t++) e[t].stop(!0);
				this.scopes.length = 0;
			}
			if (!this.detached && this.parent && !e) {
				let e = this.parent.scopes.pop();
				e && e !== this && (this.parent.scopes[this.index] = e, e.index = this.index);
			}
			this.parent = void 0;
		}
	}
};
function Ee() {
	return we;
}
var De, Oe = /* @__PURE__ */ new WeakSet(), ke = class {
	constructor(e) {
		this.fn = e, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, we && (we.active ? we.effects.push(this) : this.flags &= -2);
	}
	pause() {
		this.flags |= 64;
	}
	resume() {
		this.flags & 64 && (this.flags &= -65, Oe.has(this) && (Oe.delete(this), this.trigger()));
	}
	notify() {
		this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Ne(this);
	}
	run() {
		if (!(this.flags & 1)) return this.fn();
		this.flags |= 2, Ke(this), Ie(this);
		let e = De, t = He;
		De = this, He = !0;
		try {
			return this.fn();
		} finally {
			Le(this), De = e, He = t, this.flags &= -3;
		}
	}
	stop() {
		if (this.flags & 1) {
			for (let e = this.deps; e; e = e.nextDep) Be(e);
			this.deps = this.depsTail = void 0, Ke(this), this.onStop && this.onStop(), this.flags &= -2;
		}
	}
	trigger() {
		this.flags & 64 ? Oe.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
	}
	runIfDirty() {
		Re(this) && this.run();
	}
	get dirty() {
		return Re(this);
	}
}, Ae = 0, je, Me;
function Ne(e, t = !1) {
	e.flags |= 8, t ? (e.next = Me, Me = e) : (e.next = je, je = e);
}
function Pe() {
	Ae++;
}
function Fe() {
	if (--Ae > 0) return;
	if (Me) {
		let e = Me;
		for (Me = void 0; e;) {
			let t = e.next;
			e.next = void 0, e.flags &= -9, e = t;
		}
	}
	let e;
	for (; je;) {
		let t = je;
		for (je = void 0; t;) {
			let n = t.next;
			if (t.next = void 0, t.flags &= -9, t.flags & 1) try {
				t.trigger();
			} catch (t) {
				e ||= t;
			}
			t = n;
		}
	}
	if (e) throw e;
}
function Ie(e) {
	for (let t = e.deps; t; t = t.nextDep) t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function Le(e) {
	let t, n = e.depsTail, r = n;
	for (; r;) {
		let e = r.prevDep;
		r.version === -1 ? (r === n && (n = e), Be(r), Ve(r)) : t = r, r.dep.activeLink = r.prevActiveLink, r.prevActiveLink = void 0, r = e;
	}
	e.deps = t, e.depsTail = n;
}
function Re(e) {
	for (let t = e.deps; t; t = t.nextDep) if (t.dep.version !== t.version || t.dep.computed && (ze(t.dep.computed) || t.dep.version !== t.version)) return !0;
	return !!e._dirty;
}
function ze(e) {
	if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === qe) || (e.globalVersion = qe, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !Re(e)))) return;
	e.flags |= 2;
	let t = e.dep, n = De, r = He;
	De = e, He = !0;
	try {
		Ie(e);
		let n = e.fn(e._value);
		(t.version === 0 || M(n, e._value)) && (e.flags |= 128, e._value = n, t.version++);
	} catch (e) {
		throw t.version++, e;
	} finally {
		De = n, He = r, Le(e), e.flags &= -3;
	}
}
function Be(e, t = !1) {
	let { dep: n, prevSub: r, nextSub: i } = e;
	if (r && (r.nextSub = i, e.prevSub = void 0), i && (i.prevSub = r, e.nextSub = void 0), n.subs === e && (n.subs = r, !r && n.computed)) {
		n.computed.flags &= -5;
		for (let e = n.computed.deps; e; e = e.nextDep) Be(e, !0);
	}
	!t && !--n.sc && n.map && n.map.delete(n.key);
}
function Ve(e) {
	let { prevDep: t, nextDep: n } = e;
	t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
var He = !0, Ue = [];
function We() {
	Ue.push(He), He = !1;
}
function Ge() {
	let e = Ue.pop();
	He = e === void 0 || e;
}
function Ke(e) {
	let { cleanup: t } = e;
	if (e.cleanup = void 0, t) {
		let e = De;
		De = void 0;
		try {
			t();
		} finally {
			De = e;
		}
	}
}
var qe = 0, Je = class {
	constructor(e, t) {
		this.sub = e, this.dep = t, this.version = t.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
	}
}, Ye = class {
	constructor(e) {
		this.computed = e, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
	}
	track(e) {
		if (!De || !He || De === this.computed) return;
		let t = this.activeLink;
		if (t === void 0 || t.sub !== De) t = this.activeLink = new Je(De, this), De.deps ? (t.prevDep = De.depsTail, De.depsTail.nextDep = t, De.depsTail = t) : De.deps = De.depsTail = t, Xe(t);
		else if (t.version === -1 && (t.version = this.version, t.nextDep)) {
			let e = t.nextDep;
			e.prevDep = t.prevDep, t.prevDep && (t.prevDep.nextDep = e), t.prevDep = De.depsTail, t.nextDep = void 0, De.depsTail.nextDep = t, De.depsTail = t, De.deps === t && (De.deps = e);
		}
		return t;
	}
	trigger(e) {
		this.version++, qe++, this.notify(e);
	}
	notify(e) {
		Pe();
		try {
			for (let e = this.subs; e; e = e.prevSub) e.sub.notify() && e.sub.dep.notify();
		} finally {
			Fe();
		}
	}
};
function Xe(e) {
	if (e.dep.sc++, e.sub.flags & 4) {
		let t = e.dep.computed;
		if (t && !e.dep.subs) {
			t.flags |= 20;
			for (let e = t.deps; e; e = e.nextDep) Xe(e);
		}
		let n = e.dep.subs;
		n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
	}
}
var Ze = /* @__PURE__ */ new WeakMap(), Qe = /* @__PURE__ */ Symbol(""), $e = /* @__PURE__ */ Symbol(""), et = /* @__PURE__ */ Symbol("");
function tt(e, t, n) {
	if (He && De) {
		let t = Ze.get(e);
		t || Ze.set(e, t = /* @__PURE__ */ new Map());
		let r = t.get(n);
		r || (t.set(n, r = new Ye()), r.map = t, r.key = n), r.track();
	}
}
function nt(e, t, n, r, i, a) {
	let o = Ze.get(e);
	if (!o) {
		qe++;
		return;
	}
	let s = (e) => {
		e && e.trigger();
	};
	if (Pe(), t === "clear") o.forEach(s);
	else {
		let i = p(e), a = i && E(n);
		if (i && n === "length") {
			let e = Number(r);
			o.forEach((t, n) => {
				(n === "length" || n === et || !y(n) && n >= e) && s(t);
			});
		} else switch ((n !== void 0 || o.has(void 0)) && s(o.get(n)), a && s(o.get(et)), t) {
			case "add":
				i ? a && s(o.get("length")) : (s(o.get(Qe)), m(e) && s(o.get($e)));
				break;
			case "delete":
				i || (s(o.get(Qe)), m(e) && s(o.get($e)));
				break;
			case "set": m(e) && s(o.get(Qe));
		}
	}
	Fe();
}
function rt(e) {
	let t = /* @__PURE__ */ Gt(e);
	return t === e || (tt(t, "iterate", et), /* @__PURE__ */ Ut(e)) ? t : /* @__PURE__ */ Ht(e) ? /* @__PURE__ */ Vt(e) ? t.map((e) => Jt(qt(e))) : t.map(Jt) : t.map(qt);
}
function it(e) {
	return tt(e = /* @__PURE__ */ Gt(e), "iterate", et), e;
}
function at(e, t) {
	return /* @__PURE__ */ Ht(e) ? Jt(/* @__PURE__ */ Vt(e) ? qt(t) : t) : qt(t);
}
var ot = {
	__proto__: null,
	[Symbol.iterator]() {
		return st(this, Symbol.iterator, (e) => at(this, e));
	},
	concat(...e) {
		return rt(this).concat(...e.map((e) => p(e) ? rt(e) : e));
	},
	entries() {
		return st(this, "entries", (e) => (e[1] = at(this, e[1]), e));
	},
	every(e, t) {
		return ut(this, "every", e, t, void 0, arguments);
	},
	filter(e, t) {
		return ut(this, "filter", e, t, (e) => e.map((e) => at(this, e)), arguments);
	},
	find(e, t) {
		return ut(this, "find", e, t, (e) => at(this, e), arguments);
	},
	findIndex(e, t) {
		return ut(this, "findIndex", e, t, void 0, arguments);
	},
	findLast(e, t) {
		return ut(this, "findLast", e, t, (e) => at(this, e), arguments);
	},
	findLastIndex(e, t) {
		return ut(this, "findLastIndex", e, t, void 0, arguments);
	},
	forEach(e, t) {
		return ut(this, "forEach", e, t, void 0, arguments);
	},
	includes(...e) {
		return ft(this, "includes", e);
	},
	indexOf(...e) {
		return ft(this, "indexOf", e);
	},
	join(e) {
		return rt(this).join(e);
	},
	lastIndexOf(...e) {
		return ft(this, "lastIndexOf", e);
	},
	map(e, t) {
		return ut(this, "map", e, t, void 0, arguments);
	},
	pop() {
		return pt(this, "pop");
	},
	push(...e) {
		return pt(this, "push", e);
	},
	reduce(e, ...t) {
		return dt(this, "reduce", e, t);
	},
	reduceRight(e, ...t) {
		return dt(this, "reduceRight", e, t);
	},
	shift() {
		return pt(this, "shift");
	},
	some(e, t) {
		return ut(this, "some", e, t, void 0, arguments);
	},
	splice(...e) {
		return pt(this, "splice", e);
	},
	toReversed() {
		return rt(this).toReversed();
	},
	toSorted(e) {
		return rt(this).toSorted(e);
	},
	toSpliced(...e) {
		return rt(this).toSpliced(...e);
	},
	unshift(...e) {
		return pt(this, "unshift", e);
	},
	values() {
		return st(this, "values", (e) => at(this, e));
	}
};
function st(e, t, n) {
	let r = it(e), i = r[t], a = i.call(r);
	if (r !== e && !/* @__PURE__ */ Ut(e)) {
		if (a[Symbol.toStringTag] === "Array Iterator") {
			let e = Object.create(Object.getPrototypeOf(a));
			return e.next = () => ct(a.next(), n), i !== lt[t] && Object.defineProperties(e, {
				return: { get() {
					let e = a.return;
					return typeof e == "function" ? e.bind(a) : e;
				} },
				throw: { get() {
					let e = a.throw;
					return typeof e == "function" ? e.bind(a) : e;
				} }
			}), e;
		}
		a._next = a.next, a.next = () => ct(a._next(), n);
	}
	return a;
}
function ct(e, t) {
	return e.done || (e.value = t(e.value)), e;
}
var lt = Array.prototype;
function ut(e, t, n, r, i, a) {
	let o = it(e), s = o !== e && !/* @__PURE__ */ Ut(e), c = o[t];
	if (c !== lt[t]) {
		let t = c.apply(e, a);
		return s ? qt(t) : t;
	}
	let l = n;
	o !== e && (s ? l = function(t, r) {
		return n.call(this, at(e, t), r, e);
	} : n.length > 2 && (l = function(t, r) {
		return n.call(this, t, r, e);
	}));
	let u = c.call(o, l, r);
	return s && i ? i(u) : u;
}
function dt(e, t, n, r) {
	let i = it(e), a = i !== e && !/* @__PURE__ */ Ut(e), o = n, s = !1;
	i !== e && (a ? (s = r.length === 0, o = function(t, r, i) {
		return s && (s = !1, t = at(e, t)), n.call(this, t, at(e, r), i, e);
	}) : n.length > 3 && (o = function(t, r, i) {
		return n.call(this, t, r, i, e);
	}));
	let c = i[t](o, ...r);
	return s ? at(e, c) : c;
}
function ft(e, t, n) {
	let r = /* @__PURE__ */ Gt(e);
	tt(r, "iterate", et);
	let i = r[t](...n);
	return (i === -1 || i === !1) && /* @__PURE__ */ Wt(n[0]) ? (n[0] = /* @__PURE__ */ Gt(n[0]), r[t](...n)) : i;
}
function pt(e, t, n = []) {
	We(), Pe();
	let r = (/* @__PURE__ */ Gt(e))[t].apply(e, n);
	return Fe(), Ge(), r;
}
var mt = /* @__PURE__ */ n("__proto__,__v_isRef,__isVue"), ht = new Set(/* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(y));
function gt(e) {
	y(e) || (e = String(e));
	let t = /* @__PURE__ */ Gt(this);
	return tt(t, "has", e), t.hasOwnProperty(e);
}
var _t = class {
	constructor(e = !1, t = !1) {
		this._isReadonly = e, this._isShallow = t;
	}
	get(e, t, n) {
		if (t === "__v_skip") return e.__v_skip;
		let r = this._isReadonly, i = this._isShallow;
		if (t === "__v_isReactive") return !r;
		if (t === "__v_isReadonly") return r;
		if (t === "__v_isShallow") return i;
		if (t === "__v_raw") return n === (r ? i ? Ft : Pt : i ? Nt : Mt).get(e) || Object.getPrototypeOf(e) === Object.getPrototypeOf(n) ? e : void 0;
		let a = p(e);
		if (!r) {
			let e;
			if (a && (e = ot[t])) return e;
			if (t === "hasOwnProperty") return gt;
		}
		let o = Reflect.get(e, t, /* @__PURE__ */ Yt(e) ? e : n);
		if ((y(t) ? ht.has(t) : mt(t)) || (r || tt(e, "get", t), i)) return o;
		if (/* @__PURE__ */ Yt(o)) {
			let e = a && E(t) ? o : o.value;
			return r && b(e) ? /* @__PURE__ */ zt(e) : e;
		}
		return b(o) ? r ? /* @__PURE__ */ zt(o) : /* @__PURE__ */ Lt(o) : o;
	}
}, vt = class extends _t {
	constructor(e = !1) {
		super(!1, e);
	}
	set(e, t, n, r) {
		let i = e[t], a = p(e) && E(t);
		if (!this._isShallow) {
			let e = /* @__PURE__ */ Ht(i);
			if (!/* @__PURE__ */ Ut(n) && !/* @__PURE__ */ Ht(n) && (i = /* @__PURE__ */ Gt(i), n = /* @__PURE__ */ Gt(n)), !a && /* @__PURE__ */ Yt(i) && !/* @__PURE__ */ Yt(n)) return e || (i.value = n), !0;
		}
		let o = a ? Number(t) < e.length : f(e, t), s = Reflect.set(e, t, n, /* @__PURE__ */ Yt(e) ? e : r);
		return e === /* @__PURE__ */ Gt(r) && s && (o ? M(n, i) && nt(e, "set", t, n, i) : nt(e, "add", t, n)), s;
	}
	deleteProperty(e, t) {
		let n = f(e, t), r = e[t], i = Reflect.deleteProperty(e, t);
		return i && n && nt(e, "delete", t, void 0, r), i;
	}
	has(e, t) {
		let n = Reflect.has(e, t);
		return y(t) && ht.has(t) || tt(e, "has", t), n;
	}
	ownKeys(e) {
		return tt(e, "iterate", p(e) ? "length" : Qe), Reflect.ownKeys(e);
	}
}, yt = class extends _t {
	constructor(e = !1) {
		super(!0, e);
	}
	set(e, t) {
		return !0;
	}
	deleteProperty(e, t) {
		return !0;
	}
}, bt = /* @__PURE__ */ new vt(), xt = /* @__PURE__ */ new yt(), St = /* @__PURE__ */ new vt(!0), Ct = (e) => e, wt = (e) => Reflect.getPrototypeOf(e);
function Tt(e, t, n) {
	return function(...r) {
		let i = this.__v_raw, a = /* @__PURE__ */ Gt(i), o = m(a), s = e === "entries" || e === Symbol.iterator && o, c = e === "keys" && o, u = i[e](...r), d = n ? Ct : t ? Jt : qt;
		return !t && tt(a, "iterate", c ? $e : Qe), l(Object.create(u), { next() {
			let { value: e, done: t } = u.next();
			return t ? {
				value: e,
				done: t
			} : {
				value: s ? [d(e[0]), d(e[1])] : d(e),
				done: t
			};
		} });
	};
}
function Et(e) {
	return function(...t) {
		return e === "delete" ? !1 : e === "clear" ? void 0 : this;
	};
}
function Dt(e, t) {
	let n = {
		get(n) {
			let r = this.__v_raw, i = /* @__PURE__ */ Gt(r), a = /* @__PURE__ */ Gt(n);
			e || (M(n, a) && tt(i, "get", n), tt(i, "get", a));
			let { has: o } = wt(i), s = t ? Ct : e ? Jt : qt;
			if (o.call(i, n)) return s(r.get(n));
			if (o.call(i, a)) return s(r.get(a));
			r !== i && r.get(n);
		},
		get size() {
			let t = this.__v_raw;
			return !e && tt(/* @__PURE__ */ Gt(t), "iterate", Qe), t.size;
		},
		has(t) {
			let n = this.__v_raw, r = /* @__PURE__ */ Gt(n), i = /* @__PURE__ */ Gt(t);
			return e || (M(t, i) && tt(r, "has", t), tt(r, "has", i)), t === i ? n.has(t) : n.has(t) || n.has(i);
		},
		forEach(n, r) {
			let i = this, a = i.__v_raw, o = /* @__PURE__ */ Gt(a), s = t ? Ct : e ? Jt : qt;
			return !e && tt(o, "iterate", Qe), a.forEach((e, t) => n.call(r, s(e), s(t), i));
		}
	};
	return l(n, e ? {
		add: Et("add"),
		set: Et("set"),
		delete: Et("delete"),
		clear: Et("clear")
	} : {
		add(e) {
			let n = /* @__PURE__ */ Gt(this), r = wt(n), i = /* @__PURE__ */ Gt(e), a = !t && !/* @__PURE__ */ Ut(e) && !/* @__PURE__ */ Ht(e) ? i : e;
			return r.has.call(n, a) || M(e, a) && r.has.call(n, e) || M(i, a) && r.has.call(n, i) || (n.add(a), nt(n, "add", a, a)), this;
		},
		set(e, n) {
			t || /* @__PURE__ */ Ut(n) || /* @__PURE__ */ Ht(n) || (n = /* @__PURE__ */ Gt(n));
			let r = /* @__PURE__ */ Gt(this), { has: i, get: a } = wt(r), o = i.call(r, e);
			o ||= (e = /* @__PURE__ */ Gt(e), i.call(r, e));
			let s = a.call(r, e);
			return r.set(e, n), o ? M(n, s) && nt(r, "set", e, n, s) : nt(r, "add", e, n), this;
		},
		delete(e) {
			let t = /* @__PURE__ */ Gt(this), { has: n, get: r } = wt(t), i = n.call(t, e);
			i ||= (e = /* @__PURE__ */ Gt(e), n.call(t, e));
			let a = r ? r.call(t, e) : void 0, o = t.delete(e);
			return i && nt(t, "delete", e, void 0, a), o;
		},
		clear() {
			let e = /* @__PURE__ */ Gt(this), t = e.size !== 0, n = e.clear();
			return t && nt(e, "clear", void 0, void 0, void 0), n;
		}
	}), [
		"keys",
		"values",
		"entries",
		Symbol.iterator
	].forEach((r) => {
		n[r] = Tt(r, e, t);
	}), n;
}
function Ot(e, t) {
	let n = Dt(e, t);
	return (r, i, a) => i === "__v_isReactive" ? !e : i === "__v_isReadonly" ? e : i === "__v_isShallow" ? t : i === "__v_raw" ? r : Reflect.get(f(n, i) && i in r ? n : r, i, a);
}
var kt = { get: /* @__PURE__ */ Ot(!1, !1) }, At = { get: /* @__PURE__ */ Ot(!1, !0) }, jt = { get: /* @__PURE__ */ Ot(!0, !1) }, Mt = /* @__PURE__ */ new WeakMap(), Nt = /* @__PURE__ */ new WeakMap(), Pt = /* @__PURE__ */ new WeakMap(), Ft = /* @__PURE__ */ new WeakMap();
function It(e) {
	switch (e) {
		case "Object":
		case "Array": return 1;
		case "Map":
		case "Set":
		case "WeakMap":
		case "WeakSet": return 2;
		default: return 0;
	}
}
// @__NO_SIDE_EFFECTS__
function Lt(e) {
	return /* @__PURE__ */ Ht(e) ? e : Bt(e, !1, bt, kt, Mt);
}
// @__NO_SIDE_EFFECTS__
function Rt(e) {
	return Bt(e, !1, St, At, Nt);
}
// @__NO_SIDE_EFFECTS__
function zt(e) {
	return Bt(e, !0, xt, jt, Pt);
}
function Bt(e, t, n, r, i) {
	if (!b(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e)) return e;
	let a = i.get(e);
	if (a) return a;
	let o = It(w(e));
	if (o === 0) return e;
	let s = new Proxy(e, o === 2 ? r : n);
	return i.set(e, s), s;
}
// @__NO_SIDE_EFFECTS__
function Vt(e) {
	return /* @__PURE__ */ Ht(e) ? /* @__PURE__ */ Vt(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function Ht(e) {
	return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function Ut(e) {
	return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function Wt(e) {
	return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function Gt(e) {
	let t = e && e.__v_raw;
	return t ? /* @__PURE__ */ Gt(t) : e;
}
function Kt(e) {
	return !f(e, "__v_skip") && Object.isExtensible(e) && ie(e, "__v_skip", !0), e;
}
var qt = (e) => b(e) ? /* @__PURE__ */ Lt(e) : e, Jt = (e) => b(e) ? /* @__PURE__ */ zt(e) : e;
// @__NO_SIDE_EFFECTS__
function Yt(e) {
	return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function Xt(e) {
	return Zt(e, !1);
}
function Zt(e, t) {
	return /* @__PURE__ */ Yt(e) ? e : new Qt(e, t);
}
var Qt = class {
	constructor(e, t) {
		this.dep = new Ye(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = t ? e : /* @__PURE__ */ Gt(e), this._value = t ? e : qt(e), this.__v_isShallow = t;
	}
	get value() {
		return this.dep.track(), this._value;
	}
	set value(e) {
		let t = this._rawValue, n = this.__v_isShallow || /* @__PURE__ */ Ut(e) || /* @__PURE__ */ Ht(e);
		e = n ? e : /* @__PURE__ */ Gt(e), M(e, t) && (this._rawValue = e, this._value = n ? e : qt(e), this.dep.trigger());
	}
};
function I(e) {
	return /* @__PURE__ */ Yt(e) ? e.value : e;
}
var $t = {
	get: (e, t, n) => t === "__v_raw" ? e : I(Reflect.get(e, t, n)),
	set: (e, t, n, r) => {
		let i = e[t];
		return /* @__PURE__ */ Yt(i) && !/* @__PURE__ */ Yt(n) ? (i.value = n, !0) : Reflect.set(e, t, n, r);
	}
};
function en(e) {
	return /* @__PURE__ */ Vt(e) ? e : new Proxy(e, $t);
}
var tn = class {
	constructor(e, t, n) {
		this.fn = e, this.setter = t, this._value = void 0, this.dep = new Ye(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = qe - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !t, this.isSSR = n;
	}
	notify() {
		if (this.flags |= 16, !(this.flags & 8) && De !== this) return Ne(this, !0), !0;
	}
	get value() {
		let e = this.dep.track();
		return ze(this), e && (e.version = this.dep.version), this._value;
	}
	set value(e) {
		this.setter && this.setter(e);
	}
};
// @__NO_SIDE_EFFECTS__
function nn(e, t, n = !1) {
	let r, i;
	return _(e) ? r = e : (r = e.get, i = e.set), new tn(r, i, n);
}
var rn = {}, an = /* @__PURE__ */ new WeakMap(), on = void 0;
function sn(e, t = !1, n = on) {
	if (n) {
		let t = an.get(n);
		t || an.set(n, t = []), t.push(e);
	}
}
function cn(e, t, n = r) {
	let { immediate: i, deep: o, once: s, scheduler: c, augmentJob: l, call: d } = n, f = (e) => o ? e : /* @__PURE__ */ Ut(e) || o === !1 || o === 0 ? ln(e, 1) : ln(e), m, h, g, v, y = !1, b = !1;
	if (/* @__PURE__ */ Yt(e) ? (h = () => e.value, y = /* @__PURE__ */ Ut(e)) : /* @__PURE__ */ Vt(e) ? (h = () => f(e), y = !0) : p(e) ? (b = !0, y = e.some((e) => /* @__PURE__ */ Vt(e) || /* @__PURE__ */ Ut(e)), h = () => e.map((e) => {
		if (/* @__PURE__ */ Yt(e)) return e.value;
		if (/* @__PURE__ */ Vt(e)) return f(e);
		if (_(e)) return d ? d(e, 2) : e();
	})) : h = _(e) ? t ? d ? () => d(e, 2) : e : () => {
		if (g) {
			We();
			try {
				g();
			} finally {
				Ge();
			}
		}
		let t = on;
		on = m;
		try {
			return d ? d(e, 3, [v]) : e(v);
		} finally {
			on = t;
		}
	} : a, t && o) {
		let e = h, t = o === !0 ? Infinity : o;
		h = () => ln(e(), t);
	}
	let x = Ee(), S = () => {
		m.stop(), x && x.active && u(x.effects, m);
	};
	if (s && t) {
		let e = t;
		t = (...t) => {
			try {
				return e(...t);
			} finally {
				S();
			}
		};
	}
	let C = b ? Array(e.length).fill(rn) : rn, w = (e) => {
		if (m.flags & 1 && (m.dirty || e)) {
			if (t) {
				let n = m.run();
				if (e || o || y || (b ? n.some((e, t) => M(e, C[t])) : M(n, C))) {
					let e = on;
					We();
					try {
						g && g(), on = m;
						let e = [
							n,
							C === rn ? void 0 : b && C[0] === rn ? [] : C,
							v
						];
						C = n, d ? d(t, 3, e) : t(...e);
					} finally {
						on = e, Ge();
					}
				}
			} else m.run();
		}
	};
	return l && l(w), m = new ke(h), m.scheduler = c ? () => c(w, !1) : w, v = (e) => sn(e, !1, m), g = m.onStop = () => {
		let e = an.get(m);
		if (e) {
			if (d) d(e, 4);
			else for (let t of e) t();
			an.delete(m);
		}
	}, t ? i ? w(!0) : C = m.run() : c ? c(w.bind(null, !0), !0) : m.run(), S.pause = m.pause.bind(m), S.resume = m.resume.bind(m), S.stop = S, S;
}
function ln(e, t = Infinity, n) {
	if (t <= 0 || !b(e) || e.__v_skip || (n ||= /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t)) return e;
	if (n.set(e, t), t--, /* @__PURE__ */ Yt(e)) ln(e.value, t, n);
	else if (p(e)) for (let r = 0; r < e.length; r++) ln(e[r], t, n);
	else if (h(e) || m(e)) e.forEach((e) => {
		ln(e, t, n);
	});
	else if (T(e)) {
		for (let r in e) ln(e[r], t, n);
		for (let r of Object.getOwnPropertySymbols(e)) Object.prototype.propertyIsEnumerable.call(e, r) && ln(e[r], t, n);
	}
	return e;
}
// node_modules/.pnpm/@vue+runtime-core@3.5.44/node_modules/@vue/runtime-core/dist/runtime-core.esm-bundler.js
function un(e, t, n, r) {
	try {
		return r ? e(...r) : e();
	} catch (e) {
		fn(e, t, n);
	}
}
function dn(e, t, n, r) {
	if (_(e)) {
		let i = un(e, t, n, r);
		return i && x(i) && i.catch((e) => {
			fn(e, t, n);
		}), i;
	}
	if (p(e)) {
		let i = [];
		for (let a = 0; a < e.length; a++) i.push(dn(e[a], t, n, r));
		return i;
	}
}
function fn(e, t, n, i = !0) {
	let a = t ? t.vnode : null, { errorHandler: o, throwUnhandledErrorInProduction: s } = t && t.appContext.config || r;
	if (t) {
		let r = t.parent, i = t.proxy, a = `https://vuejs.org/error-reference/#runtime-${n}`;
		for (; r;) {
			let t = r.ec;
			if (t) {
				for (let n = 0; n < t.length; n++) if (t[n](e, i, a) === !1) return;
			}
			r = r.parent;
		}
		if (o) {
			We(), un(o, null, 10, [
				e,
				i,
				a
			]), Ge();
			return;
		}
	}
	pn(e, n, a, i, s);
}
function pn(e, t, n, r = !0, i = !1) {
	if (i) throw e;
	console.error(e);
}
var mn = [], hn = -1, gn = [], _n = null, vn = 0, yn = /* @__PURE__ */ Promise.resolve(), bn = null;
function xn(e) {
	let t = bn || yn;
	return e ? t.then(this ? e.bind(this) : e) : t;
}
function Sn(e) {
	let t = hn + 1, n = mn.length;
	for (; t < n;) {
		let r = t + n >>> 1, i = mn[r], a = An(i);
		a < e || a === e && i.flags & 2 ? t = r + 1 : n = r;
	}
	return t;
}
function Cn(e) {
	if (!(e.flags & 1)) {
		let t = An(e), n = mn[mn.length - 1];
		!n || !(e.flags & 2) && t >= An(n) ? mn.push(e) : mn.splice(Sn(t), 0, e), e.flags |= 1, wn();
	}
}
function wn() {
	bn ||= yn.then(jn);
}
function Tn(e) {
	if (!p(e)) _n && e.id === -1 ? _n.splice(vn + 1, 0, e) : e.flags & 1 || (gn.push(e), e.flags |= 1);
	else for (let t = 0; t < e.length; t++) gn.push(e[t]);
	wn();
}
function En(e, t, n, r = hn + 1) {
	for (; r < mn.length; r++) {
		let n = mn[r];
		if (n && n.flags & 2) {
			if (e && n.id !== e.uid || t !== void 0 && !(n.id >= t)) continue;
			mn.splice(r, 1), r = e ? r - 1 : hn, n.flags & 4 && (n.flags &= -2), n(), n.flags & 4 || (n.flags &= -2);
		}
	}
}
function Dn(e, t, n = 0) {
	if (gn.length) {
		let e = gn, r = 0;
		if (t) {
			e = [];
			for (let i = 0; i < gn.length; i++) {
				let a = gn[i];
				(a.i === void 0 ? t.has(a) : !a.i || a.i.uid < n) ? gn[r++] = a : e.push(a);
			}
		}
		let i = [...new Set(e)].sort((e, t) => An(e) - An(t));
		if (gn.length = r, _n) {
			for (let e = 0; e < i.length; e++) _n.push(i[e]);
			return;
		}
		for (_n = i, vn = 0; vn < _n.length; vn++) {
			let e = _n[vn];
			e.flags & 4 && (e.flags &= -2), e.flags & 8 || e(), e.flags &= -2;
		}
		_n = null, vn = 0;
	}
}
var On = !1;
function kn(e, t) {
	if (On) {
		e();
		return;
	}
	let n = t === void 0 ? void 0 : new Set(gn);
	e(), On = !0;
	try {
		En(void 0, t), Dn(void 0, n, t);
	} finally {
		On = !1;
	}
}
var An = (e) => e.id == null ? e.flags & 2 ? -1 : Infinity : e.id;
function jn(e) {
	try {
		for (hn = 0; hn < mn.length; hn++) {
			let e = mn[hn];
			e && !(e.flags & 8) && (e.flags & 4 && (e.flags &= -2), un(e, e.i, e.i ? 15 : 14), e.flags & 4 || (e.flags &= -2));
		}
	} finally {
		for (; hn < mn.length; hn++) {
			let e = mn[hn];
			e && (e.flags &= -2);
		}
		hn = -1, mn.length = 0, Dn(e), bn = null, (mn.length || gn.length) && jn(e);
	}
}
var Mn = null, Nn = null;
function Pn(e) {
	let t = Mn;
	return Mn = e, Nn = e && e.type.__scopeId || null, t;
}
function Fn(e, t = Mn, n) {
	if (!t || e._n) return e;
	let r = (...n) => {
		r._d && Fi(-1);
		let i = Pn(t), a = ji.length, o;
		try {
			o = e(...n);
		} finally {
			for (let e = ji.length; e > a; e--) Ni();
			Pn(i), r._d && Fi(1);
		}
		return o;
	};
	return r._n = !0, r._c = !0, r._d = !0, r;
}
function In(e, t) {
	if (Mn === null) return e;
	let n = ga(Mn), i = e.dirs ||= [];
	for (let e = 0; e < t.length; e++) {
		let [a, o, s, c = r] = t[e];
		a && (_(a) && (a = {
			mounted: a,
			updated: a
		}), a.deep && ln(o), i.push({
			dir: a,
			instance: n,
			value: o,
			oldValue: void 0,
			arg: s,
			modifiers: c
		}));
	}
	return e;
}
function Ln(e, t, n, r) {
	let i = e.dirs, a = t && t.dirs;
	for (let o = 0; o < i.length; o++) {
		let s = i[o];
		a && (s.oldValue = a[o].value);
		let c = s.dir[r];
		c && (We(), dn(c, n, 8, [
			e.el,
			s,
			e,
			t
		]), Ge());
	}
}
function Rn(e, t, n = !1) {
	let r = ra();
	if (r || Rr) {
		let i = Rr ? Rr._context.provides : r ? r.parent == null || r.ce ? r.vnode.appContext && r.vnode.appContext.provides : r.parent.provides : void 0;
		if (i && e in i) return i[e];
		if (arguments.length > 1) return n && _(t) ? t.call(r && r.proxy) : t;
	}
}
var zn = /* @__PURE__ */ Symbol.for("v-scx"), Bn = () => Rn(zn);
function Vn(e, t, n) {
	return Hn(e, t, n);
}
function Hn(e, t, n = r) {
	let { immediate: i, deep: o, flush: s, once: c } = n, u = l({}, n), d = t && i || !t && s !== "post", f;
	if (la) {
		if (s === "sync") {
			let e = Bn();
			f = e.__watcherHandles ||= [];
		} else if (!d) {
			let e = () => {};
			return e.stop = a, e.resume = a, e.pause = a, e;
		}
	}
	let p = na;
	u.call = (e, t, n) => dn(e, p, t, n);
	let m = !1;
	s === "post" ? u.scheduler = (e) => {
		e.i = p, mi(e, p && p.suspense);
	} : s !== "sync" && (m = !0, u.scheduler = (e, t) => {
		t ? e() : Cn(e);
	}), u.augmentJob = (e) => {
		t && (e.flags |= 4), m && (e.flags |= 2, p && (e.id = p.uid, e.i = p));
	};
	let h = cn(e, t, u);
	return la && (f ? f.push(h) : d && h()), h;
}
var Un = /* @__PURE__ */ new WeakMap(), Wn = /* @__PURE__ */ Symbol("_vte"), Gn = (e) => e.__isTeleport, Kn = (e) => e && (e.disabled || e.disabled === ""), qn = (e) => e && (e.defer || e.defer === ""), Jn = (e) => typeof SVGElement < "u" && e instanceof SVGElement, Yn = (e) => typeof MathMLElement == "function" && e instanceof MathMLElement, Xn = (e, t) => {
	let n = e && e.to;
	return v(n) ? t ? t(n) : null : n;
}, Zn = {
	name: "Teleport",
	__isTeleport: !0,
	process(e, t, n, r, i, a, o, s, c, l) {
		let { mc: u, pc: d, pbc: f, o: { insert: p, querySelector: m, createText: h, createComment: g, parentNode: _ } } = l, v = Kn(t.props), { dynamicChildren: y } = t, b = (e, t, n) => {
			e.shapeFlag & 16 && u(e.children, t, n, i, a, o, s, c);
		}, x = (e = t) => {
			let n = Kn(e.props), r = e.target = Xn(e.props, m), a = nr(r, e, h, p);
			r && (o !== "svg" && Jn(r) ? o = "svg" : o !== "mathml" && Yn(r) && (o = "mathml"), i && i.isCE && (i.ce._teleportTargets || (i.ce._teleportTargets = /* @__PURE__ */ new Set())).add(r), n || (b(e, r, a), tr(e, !1)));
		}, S = (e) => {
			let t = () => {
				if (Un.get(e) === t) {
					if (Un.delete(e), Kn(e.props)) {
						let t = _(e.el) || n;
						b(e, t, e.anchor), tr(e, !0);
					}
					x(e);
				}
			};
			Un.set(e, t), mi(t, a);
		};
		if (e == null) {
			let e = t.el = h(""), i = t.anchor = h("");
			if (p(e, n, r), p(i, n, r), qn(t.props) || a && a.pendingBranch) {
				S(t);
				return;
			}
			v && (b(t, n, i), tr(t, !0)), x();
		} else {
			t.el = e.el;
			let r = t.anchor = e.anchor, u = Un.get(e);
			if (u) {
				u.flags |= 8, Un.delete(e), S(t);
				return;
			}
			t.targetStart = e.targetStart;
			let p = t.target = e.target, h = t.targetAnchor = e.targetAnchor, g = Kn(e.props), _ = g ? n : p, b = g ? r : h;
			if (o === "svg" || Jn(p) ? o = "svg" : (o === "mathml" || Yn(p)) && (o = "mathml"), y ? (f(e.dynamicChildren, y, _, i, a, o, s), bi(e, t, !0)) : c || d(e, t, _, b, i, a, o, s, !1), v) g ? t.props && e.props && t.props.to !== e.props.to && (t.props.to = e.props.to) : Qn(t, n, r, l, 1);
			else if ((t.props && t.props.to) !== (e.props && e.props.to)) {
				let e = Xn(t.props, m);
				e && (t.target = e, Qn(t, e, null, l, 0));
			} else g && Qn(t, p, h, l, 1);
			tr(t, v);
		}
	},
	remove(e, t, n, { um: r, o: { remove: i } }, a) {
		let { shapeFlag: o, children: s, anchor: c, targetStart: l, targetAnchor: u, target: d, props: f } = e, p = Kn(f), m = a || !p, h = Un.get(e);
		if (h && (h.flags |= 8, Un.delete(e)), d && (i(l), i(u)), a && i(c), !h && (p || d) && o & 16) for (let e = 0; e < s.length; e++) {
			let i = s[e];
			r(i, t, n, m, !!i.dynamicChildren);
		}
	},
	move: Qn,
	hydrate: $n
};
function Qn(e, t, n, { o: { insert: r }, m: i }, a = 2) {
	a === 0 && (e.targetStart && r(e.targetStart, t, n), r(e.targetAnchor, t, n), n = e.targetAnchor);
	let { el: o, anchor: s, shapeFlag: c, children: l, props: u } = e, d = a === 2;
	if (d && r(o, t, n), !Un.has(e) && (!d || Kn(u)) && c & 16) for (let e = 0; e < l.length; e++) i(l[e], t, n, 2);
	d && r(s, t, n);
}
function $n(e, t, n, r, i, a, { o: { nextSibling: o, parentNode: s, querySelector: c, insert: l, createText: u } }, d) {
	function f(e, n) {
		let r = n;
		for (; r;) {
			if (r && r.nodeType === 8) {
				if (r.data === "teleport start anchor") t.targetStart = r;
				else if (r.data === "teleport anchor") {
					t.targetAnchor = r, e._lpa = t.targetAnchor && o(t.targetAnchor);
					break;
				}
			}
			r = o(r);
		}
	}
	function p(e, t) {
		t.anchor = d(o(e), t, s(e), n, r, i, a);
	}
	let m = t.target = Xn(t.props, c), h = Kn(t.props);
	if (m) {
		let c = m._lpa || m.firstChild;
		t.shapeFlag & 16 && (h ? (p(e, t), f(m, c), t.targetAnchor || nr(m, t, u, l, s(e) === m ? e : null)) : (t.anchor = o(e), f(m, c), t.targetAnchor || nr(m, t, u, l), d(c && o(c), t, m, n, r, i, a))), tr(t, h);
	} else h && t.shapeFlag & 16 && (p(e, t), t.targetStart = e, t.targetAnchor = o(e));
	return t.anchor && o(t.anchor);
}
var er = Zn;
function tr(e, t) {
	let n = e.ctx;
	if (n && n.ut) {
		let r, i;
		for (t ? (r = e.el, i = e.anchor) : (r = e.targetStart, i = e.targetAnchor); r && r !== i;) r.nodeType === 1 && r.setAttribute("data-v-owner", n.uid), r = r.nextSibling;
		n.ut();
	}
}
function nr(e, t, n, r, i = null) {
	let a = t.targetStart = n(""), o = t.targetAnchor = n("");
	return a[Wn] = o, e && (r(a, e, i), r(o, e, i)), o;
}
var rr = /* @__PURE__ */ Symbol("_leaveCb"), ir = /* @__PURE__ */ Symbol("_enterCb");
function ar() {
	let e = {
		isMounted: !1,
		isLeaving: !1,
		isUnmounting: !1,
		leavingVNodes: /* @__PURE__ */ new Map()
	};
	return Dr(() => {
		e.isMounted = !0;
	}), Or(() => {
		e.isUnmounting = !0;
	}), e;
}
var or = [Function, Array], sr = {
	mode: String,
	appear: Boolean,
	persisted: Boolean,
	onBeforeEnter: or,
	onEnter: or,
	onAfterEnter: or,
	onEnterCancelled: or,
	onBeforeLeave: or,
	onLeave: or,
	onAfterLeave: or,
	onLeaveCancelled: or,
	onBeforeAppear: or,
	onAppear: or,
	onAfterAppear: or,
	onAppearCancelled: or
}, cr = {
	name: "BaseTransition",
	props: sr,
	setup(e, { slots: t }) {
		let n = ra(), r = ar();
		return () => {
			let i = t.default && gr(t.default(), !0), a = i && i.length ? lr(i) : n.subTree ? B() : void 0;
			if (!a) return;
			let o = /* @__PURE__ */ Gt(e), { mode: s } = o;
			if (r.isLeaving) return pr(a);
			let c = mr(a);
			if (!c) return pr(a);
			let l = fr(c, o, r, n, (e) => l = e);
			c.type !== ki && hr(c, l);
			let u = n.subTree && mr(n.subTree);
			if (u && u.type !== ki && !zi(u, c) && _r(n.subTree)) {
				let e = fr(u, o, r, n);
				if (hr(u, e), s === "out-in" && c.type !== ki) return r.isLeaving = !0, e.afterLeave = () => {
					r.isLeaving = !1, n.job.flags & 8 || n.update(), delete e.afterLeave, u = void 0;
				}, pr(a);
				s === "in-out" && c.type !== ki ? e.delayLeave = (e, t, n) => {
					let i = dr(r, u);
					i[String(u.key)] = u, e[rr] = () => {
						t(), e[rr] = void 0, delete l.delayedLeave, u = void 0;
					}, l.delayedLeave = () => {
						n(), delete l.delayedLeave, u = void 0;
					};
				} : u = void 0;
			} else u &&= void 0;
			return a;
		};
	}
};
function lr(e) {
	let t = e[0];
	if (e.length > 1) {
		for (let n of e) if (n.type !== ki) {
			t = n;
			break;
		}
	}
	return t;
}
var ur = cr;
function dr(e, t) {
	let { leavingVNodes: n } = e, r = n.get(t.type);
	return r || (r = /* @__PURE__ */ Object.create(null), n.set(t.type, r)), r;
}
function fr(e, t, n, r, i) {
	let { appear: a, mode: o, persisted: s = !1, onBeforeEnter: c, onEnter: l, onAfterEnter: u, onEnterCancelled: d, onBeforeLeave: f, onLeave: m, onAfterLeave: h, onLeaveCancelled: g, onBeforeAppear: _, onAppear: v, onAfterAppear: y, onAppearCancelled: b } = t, x = String(e.key), S = dr(n, e), C = (e, t) => {
		e && dn(e, r, 9, t);
	}, w = (e, t) => {
		let n = t[1];
		C(e, t), p(e) ? e.every((e) => e.length <= 1) && n() : e.length <= 1 && n();
	}, T = {
		mode: o,
		persisted: s,
		beforeEnter(t) {
			let r = c;
			if (!n.isMounted) {
				if (a) r = _ || c;
				else return;
			}
			t[rr] && t[rr](!0);
			let i = S[x];
			if (i && zi(e, i)) {
				let e = i.el[rr];
				if (!e) {
					let t = _r(i);
					e = t && t.el[rr];
				}
				e && e();
			}
			C(r, [t]);
		},
		enter(t) {
			if (S[x] === e) return;
			let r = l, i = u, o = d;
			if (!n.isMounted) {
				if (a) r = v || l, i = y || u, o = b || d;
				else return;
			}
			let s = !1;
			t[ir] = (e) => {
				s || (s = !0, C(e ? o : i, [t]), T.delayedLeave && T.delayedLeave(), t[ir] = void 0);
			};
			let c = t[ir].bind(null, !1);
			r ? w(r, [t, c]) : c();
		},
		leave(t, r) {
			let i = String(e.key);
			if (t[ir] && t[ir](!0), n.isUnmounting) return r();
			C(f, [t]);
			let a = !1;
			t[rr] = (n) => {
				a || (a = !0, r(), C(n ? g : h, [t]), t[rr] = void 0, S[i] === e && delete S[i]);
			};
			let o = t[rr].bind(null, !1);
			S[i] = e, m ? w(m, [t, o]) : o();
		},
		clone(e) {
			let a = fr(e, t, n, r, i);
			return i && i(a), a;
		}
	};
	return T;
}
function pr(e) {
	if (wr(e)) return e = Gi(e), e.children = null, e;
}
function mr(e) {
	if (!wr(e)) return Gn(e.type) && e.children ? lr(e.children) : e;
	if (e.component) return e.component.subTree;
	let { shapeFlag: t, children: n } = e;
	if (n) {
		if (t & 16) return n[0];
		if (t & 32 && _(n.default)) return n.default();
	}
}
function hr(e, t) {
	if (e.shapeFlag & 6 && e.component) {
		e.transition = t;
		let n = e.component.subTree;
		hr(Gn(n.type) && mr(n) || n, t);
	} else if (e.shapeFlag & 128) e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
	else if (e.transition = t, e.type === Di && p(e.children)) {
		let n = Wr(e.children, !1);
		n && hr(n, t);
	}
}
function gr(e, t = !1, n) {
	let r = [], i = 0;
	for (let a = 0; a < e.length; a++) {
		let o = e[a], s = n == null ? o.key : String(n) + String(o.key == null ? a : o.key);
		o.type === Di ? (o.patchFlag & 128 && i++, r = r.concat(gr(o.children, t, s))) : (t || o.type !== ki) && r.push(s == null ? o : Gi(o, { key: s }));
	}
	if (i > 1) for (let e = 0; e < r.length; e++) r[e].patchFlag = -2;
	return r;
}
function _r(e) {
	if (e.component) return _r(e.component.subTree);
	if (e.type === Di) {
		let t = p(e.children) && Wr(e.children, !1);
		return t ? _r(t) : void 0;
	}
	if (e.type !== ki) return e;
}
function vr(e) {
	e.ids = [
		e.ids[0] + e.ids[2]++ + "-",
		0,
		0
	];
}
function yr(e, t) {
	let n;
	return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
var br = /* @__PURE__ */ new WeakMap();
function xr(e, t, n, i, a = !1) {
	if (p(e)) {
		e.forEach((e, r) => xr(e, t && (p(t) ? t[r] : t), n, i, a));
		return;
	}
	if (Cr(i) && !a) {
		i.shapeFlag & 512 && i.type.__asyncResolved && i.component.subTree.component && xr(e, t, n, i.component.subTree);
		return;
	}
	let s = i.shapeFlag & 4 ? ga(i.component) : i.el, c = a ? null : s, { i: l, r: d } = e, m = t && t.r, h = l.refs === r ? l.refs = {} : l.refs, g = l.setupState, y = /* @__PURE__ */ Gt(g), b = g === r ? o : (e) => !yr(h, e) && f(y, e), x = (e, t) => !(t && yr(h, t));
	if (m != null && m !== d) {
		if (Sr(t), v(m)) h[m] = null, b(m) && (g[m] = null);
		else if (/* @__PURE__ */ Yt(m)) {
			let e = t;
			x(m, e.k) && (m.value = null), e.k && (h[e.k] = null);
		}
	}
	if (_(d)) un(d, l, 12, [c, h]);
	else {
		let t = v(d), r = /* @__PURE__ */ Yt(d);
		if (t || r) {
			let i = () => {
				if (e.f) {
					let n = t ? b(d) ? g[d] : h[d] : x(d) || !e.k ? d.value : h[e.k];
					if (a) p(n) && u(n, s);
					else if (p(n)) n.includes(s) || n.push(s);
					else if (t) h[d] = [s], b(d) && (g[d] = h[d]);
					else {
						let t = [s];
						x(d, e.k) && (d.value = t), e.k && (h[e.k] = t);
					}
				} else t ? (h[d] = c, b(d) && (g[d] = c)) : r && (x(d, e.k) && (d.value = c), e.k && (h[e.k] = c));
			};
			if (c) {
				let t = () => {
					i(), br.delete(e);
				};
				t.id = -1, br.set(e, t), mi(t, n);
			} else Sr(e), i();
		}
	}
}
function Sr(e) {
	let t = br.get(e);
	t && (t.flags |= 8, br.delete(e));
}
ce().requestIdleCallback, ce().cancelIdleCallback;
var Cr = (e) => !!e.type.__asyncLoader, wr = (e) => e.type.__isKeepAlive;
function Tr(e, t, n = na, r = !1) {
	if (n) {
		let i = n[e] || (n[e] = []), a = t.__weh ||= (...r) => {
			We();
			let i = oa(n), a = dn(t, n, e, r);
			return i(), Ge(), a;
		};
		return r ? i.unshift(a) : i.push(a), a;
	}
}
var Er = (e) => (t, n = na) => {
	la && e !== "sp" || Tr(e, (...e) => t(...e), n);
}, Dr = Er("m"), Or = Er("bum"), kr = /* @__PURE__ */ Symbol.for("v-ndc");
function Ar(e, t, n, r) {
	let i, a = n && n[r], o = p(e);
	if (o || v(e)) {
		let n = o && /* @__PURE__ */ Vt(e), r = !1, s = !1;
		n && (r = !/* @__PURE__ */ Ut(e), s = /* @__PURE__ */ Ht(e), e = it(e)), i = Array(e.length);
		for (let n = 0, o = e.length; n < o; n++) i[n] = t(r ? s ? Jt(qt(e[n])) : qt(e[n]) : e[n], n, void 0, a && a[n]);
	} else if (typeof e == "number") {
		if (!Number.isInteger(e) || e < 0) i = [];
		else {
			i = Array(e);
			for (let n = 0; n < e; n++) i[n] = t(n + 1, n, void 0, a && a[n]);
		}
	} else if (b(e)) {
		if (e[Symbol.iterator]) i = Array.from(e, (e, n) => t(e, n, void 0, a && a[n]));
		else {
			let n = Object.keys(e);
			i = Array(n.length);
			for (let r = 0, o = n.length; r < o; r++) {
				let o = n[r];
				i[r] = t(e[o], o, r, a && a[r]);
			}
		}
	} else i = [];
	return n && (n[r] = i), i;
}
var jr = (e) => e ? ca(e) ? ga(e) : jr(e.parent) : null, Mr = /* @__PURE__ */ l(/* @__PURE__ */ Object.create(null), {
	$: (e) => e,
	$el: (e) => e.vnode.el,
	$data: (e) => e.data,
	$props: (e) => e.props,
	$attrs: (e) => e.attrs,
	$slots: (e) => e.slots,
	$refs: (e) => e.refs,
	$parent: (e) => jr(e.parent),
	$root: (e) => jr(e.root),
	$host: (e) => e.ce,
	$emit: (e) => e.emit,
	$options: (e) => e.type,
	$forceUpdate: (e) => e.f ||= () => {
		Cn(e.update);
	},
	$nextTick: (e) => e.n ||= xn.bind(e.proxy),
	$watch: (e) => a
}), Nr = (e, t) => e !== r && !e.__isScriptSetup && f(e, t), Pr = {
	get({ _: e }, t) {
		if (t === "__v_skip") return !0;
		let { ctx: n, setupState: i, data: a, props: o, accessCache: s, type: c, appContext: l } = e;
		if (t[0] !== "$") {
			let e = s[t];
			if (e !== void 0) switch (e) {
				case 1: return i[t];
				case 2: return a[t];
				case 4: return n[t];
				case 3: return o[t];
			}
			else if (Nr(i, t)) return s[t] = 1, i[t];
			else if (f(o, t)) return s[t] = 3, o[t];
			else if (n !== r && f(n, t)) return s[t] = 4, n[t];
			else s[t] = 0;
		}
		let u = Mr[t], d, p;
		if (u) return t === "$attrs" && tt(e.attrs, "get", ""), u(e);
		if ((d = c.__cssModules) && (d = d[t])) return d;
		if (n !== r && f(n, t)) return s[t] = 4, n[t];
		if (p = l.config.globalProperties, f(p, t)) return p[t];
	},
	set({ _: e }, t, n) {
		let { data: r, setupState: i, ctx: a } = e;
		return Nr(i, t) ? (i[t] = n, !0) : f(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (a[t] = n, !0);
	},
	has({ _: { data: e, setupState: t, accessCache: n, ctx: r, appContext: i, props: a, type: o } }, s) {
		let c;
		return !!(n[s] || Nr(t, s) || f(a, s) || f(r, s) || f(Mr, s) || f(i.config.globalProperties, s) || (c = o.__cssModules) && c[s]);
	},
	defineProperty(e, t, n) {
		return n.get == null ? f(n, "value") && this.set(e, t, n.value, null) : e._.accessCache[t] = 0, Reflect.defineProperty(e, t, n);
	}
};
function Fr() {
	return {
		app: null,
		config: {
			isNativeTag: o,
			performance: !1,
			globalProperties: {},
			optionMergeStrategies: {},
			errorHandler: void 0,
			warnHandler: void 0,
			compilerOptions: {}
		},
		mixins: [],
		components: {},
		directives: {},
		provides: /* @__PURE__ */ Object.create(null),
		optionsCache: /* @__PURE__ */ new WeakMap(),
		propsCache: /* @__PURE__ */ new WeakMap(),
		emitsCache: /* @__PURE__ */ new WeakMap()
	};
}
var Ir = 0;
function Lr(e, t) {
	return function(n, r = null) {
		_(n) || (n = l({}, n)), r != null && !b(r) && (r = null);
		let i = Fr(), a = /* @__PURE__ */ new WeakSet(), o = [], s = !1, c = i.app = {
			_uid: Ir++,
			_component: n,
			_props: r,
			_container: null,
			_context: i,
			_instance: null,
			version: ba,
			get config() {
				return i.config;
			},
			set config(e) {},
			use(e, ...t) {
				return a.has(e) || (e && _(e.install) ? (a.add(e), e.install(c, ...t)) : _(e) && (a.add(e), e(c, ...t))), c;
			},
			mixin(e) {
				return c;
			},
			component(e, t) {
				return t ? (i.components[e] = t, c) : i.components[e];
			},
			directive(e, t) {
				return t ? (i.directives[e] = t, c) : i.directives[e];
			},
			mount(a, o, l) {
				if (!s) {
					let u = c._ceVNode || Hi(n, r);
					return u.appContext = i, l === !0 ? l = "svg" : l === !1 && (l = void 0), o && t ? t(u, a) : e(u, a, l), s = !0, c._container = a, a.__vue_app__ = c, ga(u.component);
				}
			},
			onUnmount(e) {
				o.push(e);
			},
			unmount() {
				s && (dn(o, c._instance, 16), e(null, c._container), delete c._container.__vue_app__);
			},
			provide(e, t) {
				return i.provides[e] = t, c;
			},
			runWithContext(e) {
				let t = Rr;
				Rr = c;
				try {
					return e();
				} finally {
					Rr = t;
				}
			}
		};
		return c;
	};
}
var Rr = null, zr = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${A(t)}Modifiers`] || e[`${ee(t)}Modifiers`];
function Br(e, t, ...n) {
	if (e.isUnmounted) return;
	let i = e.vnode.props || r, a = n, o = t.startsWith("update:"), s = o && zr(i, t.slice(7));
	s && (s.trim && (a = n.map((e) => v(e) ? e.trim() : e)), s.number && (a = a.map(ae)));
	let c, l = i[c = ne(t)] || i[c = ne(A(t))];
	!l && o && (l = i[c = ne(ee(t))]), l && dn(l, e, 6, a);
	let u = i[c + "Once"];
	if (u) {
		if (!e.emitted) e.emitted = {};
		else if (e.emitted[c]) return;
		e.emitted[c] = !0, dn(u, e, 6, a);
	}
}
function Vr(e, t, n = !1) {
	let r = t.emitsCache, i = r.get(e);
	if (i !== void 0) return i;
	let a = e.emits, o = {};
	return a ? (p(a) ? a.forEach((e) => o[e] = null) : l(o, a), b(e) && r.set(e, o), o) : (b(e) && r.set(e, null), null);
}
function Hr(e, t) {
	return !e || !s(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), f(e, t[0].toLowerCase() + t.slice(1)) || f(e, ee(t)) || f(e, t));
}
function Ur(e) {
	let { type: t, vnode: n, proxy: r, withProxy: i, propsOptions: [a], slots: o, attrs: s, emit: l, render: u, renderCache: d, props: f, data: p, setupState: m, ctx: h, inheritAttrs: g } = e, _ = Pn(e), v, y;
	try {
		if (n.shapeFlag & 4) {
			let e = i || r, t = e;
			v = qi(u.call(t, e, d, f, m, p, h)), y = s;
		} else {
			let e = t;
			v = qi(e.length > 1 ? e(f, {
				attrs: s,
				slots: o,
				emit: l
			}) : e(f, null)), y = t.props ? s : Gr(s);
		}
	} catch (t) {
		ji.length = 0, fn(t, e, 1), v = Hi(ki);
	}
	let b = v;
	if (y && g !== !1) {
		let e = Object.keys(y), { shapeFlag: t } = b;
		e.length && t & 7 && (a && e.some(c) && (y = Kr(y, a)), b = Gi(b, y, !1, !0));
	}
	return n.dirs && (b = Gi(b, null, !1, !0), b.dirs = b.dirs ? b.dirs.concat(n.dirs) : n.dirs), n.transition && hr(Gn(b.type) && mr(b) || b, n.transition), v = b, Pn(_), v;
}
function Wr(e, t = !0) {
	let n;
	for (let t = 0; t < e.length; t++) {
		let r = e[t];
		if (Ri(r)) {
			if (r.type !== ki || r.children === "v-if") {
				if (n) return;
				n = r;
			}
		} else return;
	}
	return n;
}
var Gr = (e) => {
	let t;
	for (let n in e) (n === "class" || n === "style" || s(n)) && ((t ||= {})[n] = e[n]);
	return t;
}, Kr = (e, t) => {
	let n = {};
	for (let r in e) c(r) && r.slice(9) in t || (n[r] = e[r]);
	return n;
};
function qr(e, t, n) {
	let { props: r, children: i, component: a } = e, { props: o, children: s, patchFlag: c } = t, l = a.emitsOptions;
	if (t.dirs || t.transition) return !0;
	if (n && c >= 0) {
		if (c & 1024) return !0;
		if (c & 16) return r ? Jr(r, o, l) : !!o;
		if (c & 8) {
			let e = t.dynamicProps;
			for (let t = 0; t < e.length; t++) {
				let n = e[t];
				if (Yr(o, r, n) && !Hr(l, n)) return !0;
			}
		}
	} else return (i || s) && (!s || !s.$stable) ? !0 : r === o ? !1 : r ? !o || Jr(r, o, l) : !!o;
	return !1;
}
function Jr(e, t, n) {
	let r = Object.keys(t);
	if (r.length !== Object.keys(e).length) return !0;
	for (let i = 0; i < r.length; i++) {
		let a = r[i];
		if (!f(e, a) || Yr(t, e, a) && !Hr(n, a)) return !0;
	}
	return !1;
}
function Yr(e, t, n) {
	let r = e[n], i = t[n];
	return n === "style" && b(r) && b(i) ? !ye(r, i) : r !== i;
}
function Xr({ vnode: e, parent: t, suspense: n }, r) {
	for (; t;) {
		let n = t.subTree;
		if (n.suspense && n.suspense.activeBranch === e && (n.suspense.vnode.el = n.el = r, e = n), n === e) (e = t.vnode).el = r, t = t.parent;
		else break;
	}
	n && n.activeBranch === e && (n.vnode.el = r);
}
var Zr = {}, Qr = () => Object.create(Zr), $r = (e) => Object.getPrototypeOf(e) === Zr;
function ei(e, t, n, r = !1) {
	let i = {}, a = Qr();
	e.propsDefaults = /* @__PURE__ */ Object.create(null), ni(e, t, i, a);
	for (let t in e.propsOptions[0]) t in i || (i[t] = void 0);
	e.props = n ? r ? i : /* @__PURE__ */ Rt(i) : e.type.props ? i : a, e.attrs = a;
}
function ti(e, t, n, r) {
	let { props: i, attrs: a, vnode: { patchFlag: o } } = e, s = /* @__PURE__ */ Gt(i), [c] = e.propsOptions, l = !1;
	if ((r || o > 0) && !(o & 16)) {
		if (o & 8) {
			let n = e.vnode.dynamicProps;
			for (let r = 0; r < n.length; r++) {
				let o = n[r];
				if (Hr(e.emitsOptions, o)) continue;
				let u = t[o];
				if (c) {
					if (f(a, o)) u !== a[o] && (a[o] = u, l = !0);
					else {
						let t = A(o);
						i[t] = ri(c, s, t, u, e, !1);
					}
				} else u !== a[o] && (a[o] = u, l = !0);
			}
		}
	} else {
		ni(e, t, i, a) && (l = !0);
		let r;
		for (let a in s) t && (f(t, a) || (r = ee(a)) !== a && f(t, r)) || (c ? n && (n[a] !== void 0 || n[r] !== void 0) && (i[a] = ri(c, s, a, void 0, e, !0)) : delete i[a]);
		if (a !== s) for (let e in a) t && f(t, e) || (delete a[e], l = !0);
	}
	l && nt(e.attrs, "set", "");
}
function ni(e, t, n, i) {
	let [a, o] = e.propsOptions, s = !1, c;
	if (t) for (let r in t) {
		if (D(r)) continue;
		let l = t[r], u;
		a && f(a, u = A(r)) ? !o || !o.includes(u) ? n[u] = l : (c ||= {})[u] = l : Hr(e.emitsOptions, r) || r in i && l === i[r] || (i[r] = l, s = !0);
	}
	if (o) {
		let t = /* @__PURE__ */ Gt(n), i = c || r;
		for (let r = 0; r < o.length; r++) {
			let s = o[r];
			n[s] = ri(a, t, s, i[s], e, !f(i, s));
		}
	}
	return s;
}
function ri(e, t, n, r, i, a) {
	let o = e[n];
	if (o != null) {
		let e = f(o, "default");
		if (e && r === void 0) {
			let e = o.default;
			if (o.type !== Function && !o.skipFactory && _(e)) {
				let { propsDefaults: a } = i;
				if (n in a) r = a[n];
				else {
					let o = oa(i);
					r = a[n] = e.call(null, t), o();
				}
			} else r = e;
			i.ce && i.ce._setProp(n, r);
		}
		o[0] && (a && !e ? r = !1 : o[1] && (r === "" || r === ee(n)) && (r = !0));
	}
	return r;
}
function ii(e, t, n = !1) {
	let a = t.propsCache, o = a.get(e);
	if (o) return o;
	let s = e.props, c = {}, u = [];
	if (!s) return b(e) && a.set(e, i), i;
	if (p(s)) for (let e = 0; e < s.length; e++) {
		let t = A(s[e]);
		ai(t) && (c[t] = r);
	}
	else if (s) for (let e in s) {
		let t = A(e);
		if (ai(t)) {
			let n = s[e], r = c[t] = p(n) || _(n) ? { type: n } : l({}, n), i = r.type, a = !1, o = !0;
			if (p(i)) for (let e = 0; e < i.length; ++e) {
				let t = i[e], n = _(t) && t.name;
				if (n === "Boolean") {
					a = !0;
					break;
				}
				n === "String" && (o = !1);
			}
			else a = _(i) && i.name === "Boolean";
			r[0] = a, r[1] = o, (a || f(r, "default")) && u.push(t);
		}
	}
	let d = [c, u];
	return b(e) && a.set(e, d), d;
}
function ai(e) {
	return e[0] !== "$" && !D(e);
}
var oi = (e) => e === "_" || e === "_ctx" || e === "$stable", si = (e) => p(e) ? e.map(qi) : [qi(e)], ci = (e, t, n) => {
	if (t._n) return t;
	let r = Fn((...e) => si(t(...e)), n);
	return r._c = !1, r;
}, li = (e, t, n) => {
	let r = e._ctx;
	for (let n in e) {
		if (oi(n)) continue;
		let i = e[n];
		if (_(i)) t[n] = ci(n, i, r);
		else if (i != null) {
			let e = si(i);
			t[n] = () => e;
		}
	}
}, ui = (e, t) => {
	let n = si(t);
	e.slots.default = () => n;
}, di = (e, t, n) => {
	for (let r in t) (n || !oi(r)) && (e[r] = t[r]);
}, fi = (e, t, n) => {
	let r = e.slots = Qr();
	if (e.vnode.shapeFlag & 32) {
		let e = t._;
		e ? (di(r, t, n), n && ie(r, "_", e, !0)) : li(t, r);
	} else t && ui(e, t);
}, pi = (e, t, n) => {
	let { vnode: i, slots: a } = e, o = !0, s = r;
	if (i.shapeFlag & 32) {
		let e = t._;
		e ? n && e === 1 ? o = !1 : di(a, t, n) : (o = !t.$stable, li(t, a)), s = t;
	} else t && (ui(e, t), s = { default: 1 });
	if (o) for (let e in a) !oi(e) && s[e] == null && delete a[e];
}, mi = Ei;
function hi(e) {
	return gi(e);
}
function gi(e, t) {
	let n = ce();
	n.__VUE__ = !0;
	let { insert: o, remove: s, patchProp: c, createElement: l, createText: u, createComment: d, setText: f, setElementText: p, parentNode: m, nextSibling: h, setScopeId: g = a, insertStaticContent: _ } = e, v = (e, t, n, r = null, a = null, o = null, s = void 0, c = null, l = !!t.dynamicChildren) => {
		if (e === t) return;
		e && !zi(e, t) && (r = me(e), de(e, a, o, !0), e = null), t.patchFlag === -2 && (l = !1, t.dynamicChildren = null), t.dynamicChildren && e && e.dynamicChildren && e.dynamicChildren.hasOnce && (t.dynamicChildren === i && (t.dynamicChildren = []), t.dynamicChildren.hasOnce = !0);
		let { type: u, ref: d, shapeFlag: f } = t;
		switch (u) {
			case Oi:
				y(e, t, n, r);
				break;
			case ki:
				b(e, t, n, r);
				break;
			case Ai:
				e ?? x(t, n, r, s);
				break;
			case Di:
				ee(e, t, n, r, a, o, s, c, l);
				break;
			default: f & 1 ? w(e, t, n, r, a, o, s, c, l) : f & 6 ? te(e, t, n, r, a, o, s, c, l) : (f & 64 || f & 128) && u.process(e, t, n, r, a, o, s, c, l, ge);
		}
		d != null && a ? xr(d, e && e.ref, o, t || e, !t) : d == null && e && e.ref != null && xr(e.ref, null, o, e, !0);
	}, y = (e, t, n, r) => {
		if (e == null) o(t.el = u(t.children), n, r);
		else {
			let n = t.el = e.el;
			t.children !== e.children && f(n, t.children);
		}
	}, b = (e, t, n, r) => {
		e == null ? o(t.el = d(t.children || ""), n, r) : t.el = e.el;
	}, x = (e, t, n, r) => {
		[e.el, e.anchor] = _(e.children, t, n, r, e.el, e.anchor);
	}, S = ({ el: e, anchor: t }, n, r) => {
		let i;
		for (; e && e !== t;) i = h(e), o(e, n, r), e = i;
		o(t, n, r);
	}, C = ({ el: e, anchor: t }) => {
		let n;
		for (; e && e !== t;) n = h(e), s(e), e = n;
		s(t);
	}, w = (e, t, n, r, i, a, o, s, c) => {
		if (t.type === "svg" ? o = "svg" : t.type === "math" && (o = "mathml"), e == null) T(t, n, r, i, a, o, s, c);
		else {
			let n = e.el && e.el._isVueCE ? e.el : null;
			try {
				n && n._beginPatch(), k(e, t, i, a, o, s, c);
			} finally {
				n && n._endPatch();
			}
		}
	}, T = (e, t, n, r, i, a, s, u) => {
		let d, f, { props: m, shapeFlag: h, transition: g, dirs: _ } = e;
		if (d = e.el = l(e.type, a, m && m.is, m), h & 8 ? p(d, e.children) : h & 16 && O(e.children, d, null, r, i, _i(e, a), s, u), _ && Ln(e, null, r, "created"), E(d, e, e.scopeId, s, r), m) {
			for (let e in m) e !== "value" && !D(e) && c(d, e, null, m[e], a, r);
			"value" in m && c(d, "value", null, m.value, a), (f = m.onVnodeBeforeMount) && Zi(f, r, e);
		}
		_ && Ln(e, null, r, "beforeMount");
		let v = yi(i, g);
		v && g.beforeEnter(d), o(d, t, n), ((f = m && m.onVnodeMounted) || v || _) && mi(() => {
			try {
				f && Zi(f, r, e), v && g.enter(d), _ && Ln(e, null, r, "mounted");
			} finally {}
		}, i);
	}, E = (e, t, n, r, i) => {
		if (n && g(e, n), r) for (let t = 0; t < r.length; t++) g(e, r[t]);
		if (i) {
			let n = i.subTree;
			if (t === n || Ti(n.type) && (n.ssContent === t || n.ssFallback === t)) {
				let t = i.vnode;
				E(e, t, t.scopeId, t.slotScopeIds, i.parent);
			}
		}
	}, O = (e, t, n, r, i, a, o, s, c = 0) => {
		for (let l = c; l < e.length; l++) {
			let c = e[l] = s ? Ji(e[l]) : qi(e[l]);
			v(null, c, t, n, r, i, a, o, s);
		}
	}, k = (e, t, n, i, a, o, s) => {
		let l = t.el = e.el, { patchFlag: u, dynamicChildren: d, dirs: f } = t;
		u |= e.patchFlag & 16;
		let m = e.props || r, h = t.props || r, g;
		if (n && vi(n, !1), (g = h.onVnodeBeforeUpdate) && Zi(g, n, t, e), f && Ln(t, e, n, "beforeUpdate"), n && vi(n, !0), d && (!e.dynamicChildren || e.dynamicChildren.length !== d.length) && (u = 0, s = !1, d = null), (m.innerHTML && h.innerHTML == null || m.textContent && h.textContent == null) && p(l, ""), d ? A(e.dynamicChildren, d, l, n, i, _i(t, a), o) : s || oe(e, t, l, null, n, i, _i(t, a), o, !1), u > 0) {
			if (u & 16) j(l, m, h, n, a);
			else if (u & 2 && m.class !== h.class && c(l, "class", null, h.class, a), u & 4 && c(l, "style", m.style, h.style, a), u & 8) {
				let e = t.dynamicProps;
				for (let t = 0; t < e.length; t++) {
					let r = e[t], i = m[r], o = h[r];
					(o !== i || r === "value") && c(l, r, i, o, a, n);
				}
			}
			u & 1 && e.children !== t.children && p(l, t.children);
		} else !s && d == null && j(l, m, h, n, a);
		((g = h.onVnodeUpdated) || f) && mi(() => {
			g && Zi(g, n, t, e), f && Ln(t, e, n, "updated");
		}, i);
	}, A = (e, t, n, r, i, a, o) => {
		for (let s = 0; s < t.length; s++) {
			let c = e[s], l = t[s], u = c.el || wi(c), d = u && (c.type === Di || !zi(c, l) || c.shapeFlag & 198) ? m(u) : n;
			v(c, l, d, null, r, i, a, o, !0);
		}
	}, j = (e, t, n, i, a) => {
		if (t !== n) {
			if (t !== r) for (let r in t) !D(r) && !(r in n) && c(e, r, t[r], null, a, i);
			for (let r in n) {
				if (D(r)) continue;
				let o = n[r], s = t[r];
				o !== s && r !== "value" && c(e, r, s, o, a, i);
			}
			"value" in n && c(e, "value", t.value, n.value, a);
		}
	}, ee = (e, t, n, r, i, a, s, c, l) => {
		let d = t.el = e ? e.el : u(""), f = t.anchor = e ? e.anchor : u(""), { patchFlag: p, dynamicChildren: m, slotScopeIds: h } = t;
		h && (c = c ? c.concat(h) : h), e == null ? (o(d, n, r), o(f, n, r), O(t.children || [], n, f, i, a, s, c, l)) : p > 0 && p & 64 && m && e.dynamicChildren && e.dynamicChildren.length === m.length ? (A(e.dynamicChildren, m, n, i, a, s, c), (t.key != null || i && t === i.subTree) && bi(e, t, !0)) : oe(e, t, n, f, i, a, s, c, l);
	}, te = (e, t, n, r, i, a, o, s, c) => {
		t.slotScopeIds = s, e == null ? t.shapeFlag & 512 ? i.ctx.activate(t, n, r, o, c) : ne(t, n, r, i, a, o, c) : M(e, t, c);
	}, ne = (e, t, n, r, i, a, o) => {
		let s = e.component = ta(e, r, i);
		if (wr(e) && (s.ctx.renderer = ge), ua(s, !1, o), s.asyncDep) {
			if (i && i.registerDep(s, ie, o, a), !e.el) {
				let r = s.subTree = Hi(ki);
				b(null, r, t, n), e.placeholder = r.el;
			}
		} else ie(s, e, t, n, i, a, o);
	}, M = (e, t, n) => {
		let r = t.component = e.component;
		if (qr(e, t, n)) {
			if (r.asyncDep && !r.asyncResolved) {
				t.el = e.el, t.placeholder = e.placeholder, ae(r, t, n);
				return;
			}
			r.next = t, r.update();
		} else t.el = e.el, t.placeholder = e.placeholder, r.vnode = t;
	}, ie = (e, t, n, r, i, a, o) => {
		let s = () => {
			if (e.isMounted) {
				let { next: t, bu: n, u: r, parent: s, vnode: c } = e;
				{
					let n = Si(e);
					if (n) {
						t && (t.el = c.el, ae(e, t, o)), n.asyncDep.then(() => {
							mi(() => {
								e.isUnmounted || l();
							}, i);
						});
						return;
					}
				}
				let u = t, d;
				vi(e, !1), t ? (t.el = c.el, ae(e, t, o)) : t = c, n && re(n), (d = t.props && t.props.onVnodeBeforeUpdate) && Zi(d, s, t, c), vi(e, !0);
				let f = Ur(e), p = e.subTree;
				e.subTree = f, v(p, f, m(p.el), me(p), e, i, a), t.el = f.el, u === null && Xr(e, f.el), r && mi(r, i), (d = t.props && t.props.onVnodeUpdated) && mi(() => Zi(d, s, t, c), i);
			} else {
				let o, { el: s, props: c } = t, { bm: l, m: u, parent: d, root: f, type: p } = e, m = Cr(t);
				if (vi(e, !1), l && re(l), !m && (o = c && c.onVnodeBeforeMount) && Zi(o, d, t), vi(e, !0), s && ve) {
					let t = () => {
						e.subTree = Ur(e), ve(s, e.subTree, e, i, null);
					};
					m && p.__asyncHydrate ? p.__asyncHydrate(s, e, t) : t();
				} else {
					f.ce && f.ce._hasShadowRoot() && f.ce._injectChildStyle(p, e.parent ? e.parent.type : void 0);
					let o = e.subTree = Ur(e);
					v(null, o, n, r, e, i, a), t.el = o.el;
				}
				if (u && mi(u, i), !m && (o = c && c.onVnodeMounted)) {
					let e = t;
					mi(() => Zi(o, d, e), i);
				}
				(t.shapeFlag & 256 || d && Cr(d.vnode) && d.vnode.shapeFlag & 256) && e.a && mi(e.a, i), e.isMounted = !0, t = n = r = null;
			}
		};
		e.scope.on();
		let c = e.effect = new ke(s);
		e.scope.off();
		let l = e.update = c.run.bind(c), u = e.job = c.runIfDirty.bind(c);
		u.i = e, u.id = e.uid, c.scheduler = () => Cn(u), vi(e, !0), l();
	}, ae = (e, t, n) => {
		t.component = e;
		let r = e.vnode.props;
		e.vnode = t, e.next = null, ti(e, t.props, r, n), pi(e, t.children, n), We(), En(e), Ge();
	}, oe = (e, t, n, r, i, a, o, s, c = !1) => {
		let l = e && e.children, u = e ? e.shapeFlag : 0, d = t.children, { patchFlag: f, shapeFlag: m } = t;
		if (f > 0) {
			if (f & 128) {
				le(l, d, n, r, i, a, o, s, c);
				return;
			}
			if (f & 256) {
				se(l, d, n, r, i, a, o, s, c);
				return;
			}
		}
		m & 8 ? (u & 16 && pe(l, i, a), d !== l && p(n, d)) : u & 16 ? m & 16 ? le(l, d, n, r, i, a, o, s, c) : pe(l, i, a, !0) : (u & 8 && p(n, ""), m & 16 && O(d, n, r, i, a, o, s, c));
	}, se = (e, t, n, r, a, o, s, c, l) => {
		e ||= i, t ||= i;
		let u = e.length, d = t.length, f = Math.min(u, d), p = 0;
		for (; p < f; p++) {
			let r = t[p] = l ? Ji(t[p]) : qi(t[p]);
			v(e[p], r, n, null, a, o, s, c, l);
		}
		u > d ? pe(e, a, o, !0, !1, f) : O(t, n, r, a, o, s, c, l, f);
	}, le = (e, t, n, r, a, o, s, c, l) => {
		let u = 0, d = t.length, f = e.length - 1, p = d - 1;
		for (; u <= f && u <= p;) {
			let r = e[u], i = t[u] = l ? Ji(t[u]) : qi(t[u]);
			if (zi(r, i)) v(r, i, n, null, a, o, s, c, l);
			else break;
			u++;
		}
		for (; u <= f && u <= p;) {
			let r = e[f], i = t[p] = l ? Ji(t[p]) : qi(t[p]);
			if (zi(r, i)) v(r, i, n, null, a, o, s, c, l);
			else break;
			f--, p--;
		}
		if (u > f) {
			if (u <= p) {
				let e = p + 1, i = e < d ? t[e].el : r;
				for (; u <= p;) v(null, t[u] = l ? Ji(t[u]) : qi(t[u]), n, i, a, o, s, c, l), u++;
			}
		} else if (u > p) for (; u <= f;) de(e[u], a, o, !0), u++;
		else {
			let m = u, h = u, g = /* @__PURE__ */ new Map();
			for (u = h; u <= p; u++) {
				let e = t[u] = l ? Ji(t[u]) : qi(t[u]);
				e.key != null && g.set(e.key, u);
			}
			let _, y = 0, b = p - h + 1, x = !1, S = 0, C = Array(b);
			for (u = 0; u < b; u++) C[u] = 0;
			for (u = m; u <= f; u++) {
				let r = e[u];
				if (y >= b) {
					de(r, a, o, !0);
					continue;
				}
				let i;
				if (r.key != null) i = g.get(r.key);
				else for (_ = h; _ <= p; _++) if (C[_ - h] === 0 && zi(r, t[_])) {
					i = _;
					break;
				}
				i === void 0 ? de(r, a, o, !0) : (C[i - h] = u + 1, i >= S ? S = i : x = !0, v(r, t[i], n, null, a, o, s, c, l), y++);
			}
			let w = x ? xi(C) : i;
			for (_ = w.length - 1, u = b - 1; u >= 0; u--) {
				let e = h + u, i = t[e], f = t[e + 1], p = e + 1 < d ? f.el || wi(f) : r;
				C[u] === 0 ? v(null, i, n, p, a, o, s, c, l) : x && (_ < 0 || u !== w[_] ? ue(i, n, p, 2) : _--);
			}
		}
	}, ue = (e, t, n, r, i = null) => {
		let { el: a, type: c, transition: l, children: u, shapeFlag: d } = e;
		if (d & 6) ue(e.component.subTree, t, n, r);
		else if (d & 128) e.suspense.move(t, n, r);
		else if (d & 64) c.move(e, t, n, ge);
		else if (c === Di) {
			o(a, t, n);
			for (let e = 0; e < u.length; e++) ue(u[e], t, n, r);
			o(e.anchor, t, n);
		} else if (c === Ai) S(e, t, n);
		else if (r !== 2 && d & 1 && l) {
			if (r === 0) l.persisted && !a[rr] ? o(a, t, n) : (l.beforeEnter(a), o(a, t, n), mi(() => l.enter(a), i));
			else {
				let { leave: r, delayLeave: i, afterLeave: c } = l, u = () => {
					e.ctx.isUnmounted ? s(a) : o(a, t, n);
				}, d = () => {
					let e = a._isLeaving || !!a[rr];
					a._isLeaving && a[rr](!0), l.persisted && !e ? u() : r(a, () => {
						u(), c && c();
					});
				};
				i ? i(a, u, d) : d();
			}
		} else o(a, t, n);
	}, de = (e, t, n, r = !1, i = !1) => {
		let { type: a, props: o, ref: s, children: c, dynamicChildren: l, shapeFlag: u, patchFlag: d, dirs: f, cacheIndex: p, memo: m } = e;
		if ((d === -2 || l && l.hasOnce) && (i = !1), s != null && (We(), xr(s, null, n, e, !0), Ge()), p == null || e.ctx && e.ctx !== t || (t.renderCache[p] = void 0), u & 256) {
			t.ctx.deactivate(e);
			return;
		}
		let h = u & 1 && f, g = !Cr(e), _;
		if (g && (_ = o && o.onVnodeBeforeUnmount) && Zi(_, t, e), u & 6) P(e.component, n, r);
		else {
			if (u & 128) {
				e.suspense.unmount(n, r);
				return;
			}
			h && Ln(e, null, t, "beforeUnmount"), u & 64 ? e.type.remove(e, t, n, ge, r) : l && !l.hasOnce && (a !== Di || d > 0 && d & 64) ? pe(l, t, n, !1, !0) : (a === Di && d & 384 || !i && u & 16) && pe(c, t, n), r && fe(e);
		}
		let v = m != null && p == null;
		(g && (_ = o && o.onVnodeUnmounted) || h || v) && mi(() => {
			_ && Zi(_, t, e), h && Ln(e, null, t, "unmounted"), v && (e.el = null);
		}, n);
	}, fe = (e) => {
		let { type: t, el: n, anchor: r, transition: i } = e, a = t === Di;
		if (a && !i) {
			N(n, r);
			return;
		}
		if (t === Ai) {
			C(e), i && !i.persisted && i.afterLeave && i.afterLeave();
			return;
		}
		let o = a ? _r(e) : e, c = () => {
			a ? m(n) && N(n, r) : s(n), i && !i.persisted && i.afterLeave && i.afterLeave();
		};
		if (o && o.shapeFlag & 1 && i && !i.persisted) {
			let { leave: e, delayLeave: t } = i, n = o.el, r = () => e(n, c);
			t ? t(n, c, r) : r();
		} else c();
	}, N = (e, t) => {
		let n;
		for (; e !== t;) n = h(e), s(e), e = n;
		s(t);
	}, P = (e, t, n) => {
		let { bum: r, scope: i, job: a, subTree: o, um: s, m: c, a: l } = e;
		Ci(c), Ci(l), r && re(r), i.stop(), a ? (a.flags |= 8, de(o, e, t, n)) : e.vnode.el && o && (o.transition = e.vnode.transition, de(o, e, t, n)), s && mi(s, t), mi(() => {
			e.isUnmounted = !0;
		}, t);
	}, pe = (e, t, n, r = !1, i = !1, a = 0) => {
		for (let o = a; o < e.length; o++) de(e[o], t, n, r, i);
	}, me = (e) => {
		if (e.shapeFlag & 6) return me(e.component.subTree);
		if (e.shapeFlag & 128) return e.suspense.next();
		let t = h(e.anchor || e.el), n = t && t[Wn];
		return n ? h(n) : t;
	}, he = (e, t, n) => {
		kn(() => {
			e == null ? t._vnode && de(t._vnode, null, null, !0) : v(t._vnode || null, e, t, null, null, null, n), t._vnode = e;
		}, e && t._vnode ? void 0 : e && e.component ? e.component.uid : ea());
	}, ge = {
		p: v,
		um: de,
		m: ue,
		r: fe,
		mt: ne,
		mc: O,
		pc: oe,
		pbc: A,
		n: me,
		o: e
	}, _e, ve;
	return t && ([_e, ve] = t(ge)), {
		render: he,
		hydrate: _e,
		createApp: Lr(he, _e)
	};
}
function _i({ type: e, props: t }, n) {
	return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function vi({ effect: e, job: t }, n) {
	n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function yi(e, t) {
	return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function bi(e, t, n = !1) {
	let r = e.children, i = t.children;
	if (p(r) && p(i)) for (let e = 0; e < r.length; e++) {
		let t = r[e], a = i[e];
		a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = i[e] = Ji(i[e]), a.el = t.el), !n && a.patchFlag !== -2 && bi(t, a)), a.type === Oi && (a.patchFlag === -1 && (a = i[e] = Ji(a)), a.el = t.el), a.type === ki && !a.el && (a.el = t.el);
	}
}
function xi(e) {
	let t = e.slice(), n = [0], r, i, a, o, s, c = e.length;
	for (r = 0; r < c; r++) {
		let c = e[r];
		if (c !== 0) {
			if (i = n[n.length - 1], e[i] < c) {
				t[r] = i, n.push(r);
				continue;
			}
			for (a = 0, o = n.length - 1; a < o;) s = a + o >> 1, e[n[s]] < c ? a = s + 1 : o = s;
			c < e[n[a]] && (a > 0 && (t[r] = n[a - 1]), n[a] = r);
		}
	}
	for (a = n.length, o = n[a - 1]; a-- > 0;) n[a] = o, o = t[o];
	return n;
}
function Si(e) {
	let t = e.subTree.component;
	if (t) return t.asyncDep && !t.asyncResolved ? t : Si(t);
}
function Ci(e) {
	if (e) for (let t = 0; t < e.length; t++) e[t].flags |= 8;
}
function wi(e) {
	if (e.placeholder) return e.placeholder;
	let t = e.component;
	return t ? wi(t.subTree) : null;
}
var Ti = (e) => e.__isSuspense;
function Ei(e, t) {
	t && t.pendingBranch ? p(e) ? t.effects.push(...e) : t.effects.push(e) : Tn(e);
}
var Di = /* @__PURE__ */ Symbol.for("v-fgt"), Oi = /* @__PURE__ */ Symbol.for("v-txt"), ki = /* @__PURE__ */ Symbol.for("v-cmt"), Ai = /* @__PURE__ */ Symbol.for("v-stc"), ji = [], Mi = null;
function L(e = !1) {
	ji.push(Mi = e ? null : []);
}
function Ni() {
	ji.pop(), Mi = ji[ji.length - 1] || null;
}
var Pi = 1;
function Fi(e, t = !1) {
	Pi += e, e < 0 && Mi && t && (Mi.hasOnce = !0);
}
function Ii(e) {
	return e.dynamicChildren = Pi > 0 ? Mi || i : null, Ni(), Pi > 0 && Mi && Mi.push(e), e;
}
function R(e, t, n, r, i, a) {
	return Ii(z(e, t, n, r, i, a, !0));
}
function Li(e, t, n, r, i) {
	return Ii(Hi(e, t, n, r, i, !0));
}
function Ri(e) {
	return e ? e.__v_isVNode === !0 : !1;
}
function zi(e, t) {
	return e.type === t.type && e.key === t.key;
}
var Bi = ({ key: e }) => e ?? null, Vi = ({ ref: e, ref_key: t, ref_for: n }) => (typeof e == "number" && (e = "" + e), e == null ? null : v(e) || /* @__PURE__ */ Yt(e) || _(e) ? {
	i: Mn,
	r: e,
	k: t,
	f: !!n
} : e);
function z(e, t = null, n = null, r = 0, i = null, a = e === Di ? 0 : 1, o = !1, s = !1) {
	let c = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e,
		props: t,
		key: t && Bi(t),
		ref: t && Vi(t),
		scopeId: Nn,
		slotScopeIds: null,
		children: n,
		component: null,
		suspense: null,
		ssContent: null,
		ssFallback: null,
		dirs: null,
		transition: null,
		el: null,
		anchor: null,
		target: null,
		targetStart: null,
		targetAnchor: null,
		staticCount: 0,
		shapeFlag: a,
		patchFlag: r,
		dynamicProps: i,
		dynamicChildren: null,
		appContext: null,
		ctx: Mn
	};
	return s ? (Yi(c, n), a & 128 && e.normalize(c)) : n && (c.shapeFlag |= v(n) ? 8 : 16), Pi > 0 && !o && Mi && (c.patchFlag > 0 || a & 6) && c.patchFlag !== 32 && Mi.push(c), c;
}
var Hi = Ui;
function Ui(e, t = null, n = null, r = 0, i = null, a = !1) {
	if (e && e !== kr || (e = ki), Ri(e)) {
		let r = Gi(e, t, !0);
		return n && Yi(r, n), Pi > 0 && !a && Mi && (r.shapeFlag & 6 ? Mi[Mi.indexOf(e)] = r : Mi.push(r)), r.patchFlag = -2, r;
	}
	if (_a(e) && (e = e.__vccOpts), t) {
		t = Wi(t);
		let { class: e, style: n } = t;
		e && !v(e) && (t.class = P(e)), b(n) && (/* @__PURE__ */ Wt(n) && !p(n) && (n = l({}, n)), t.style = le(n));
	}
	let o = v(e) ? 1 : Ti(e) ? 128 : Gn(e) ? 64 : b(e) ? 4 : _(e) ? 2 : 0;
	return z(e, t, n, r, i, o, a, !0);
}
function Wi(e) {
	return e ? /* @__PURE__ */ Wt(e) || $r(e) ? l({}, e) : e : null;
}
function Gi(e, t, n = !1, r = !1) {
	let { props: i, ref: a, patchFlag: o, children: s, transition: c } = e, l = t ? Xi(i || {}, t) : i, u = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e.type,
		props: l,
		key: l && Bi(l),
		ref: t && t.ref ? n && a ? p(a) ? a.concat(Vi(t)) : [a, Vi(t)] : Vi(t) : a,
		scopeId: e.scopeId,
		slotScopeIds: e.slotScopeIds,
		children: s,
		target: e.target,
		targetStart: e.targetStart,
		targetAnchor: e.targetAnchor,
		staticCount: e.staticCount,
		shapeFlag: e.shapeFlag,
		patchFlag: t && e.type !== Di ? o === -1 ? 16 : o | 16 : o,
		dynamicProps: e.dynamicProps,
		dynamicChildren: e.dynamicChildren,
		appContext: e.appContext,
		dirs: e.dirs,
		transition: c,
		component: e.component,
		suspense: e.suspense,
		ssContent: e.ssContent && Gi(e.ssContent),
		ssFallback: e.ssFallback && Gi(e.ssFallback),
		placeholder: e.placeholder,
		el: e.el,
		anchor: e.anchor,
		ctx: e.ctx,
		ce: e.ce,
		cacheIndex: e.cacheIndex
	};
	return c && r && hr(u, c.clone(u)), u;
}
function Ki(e = " ", t = 0) {
	return Hi(Oi, null, e, t);
}
function B(e = "", t = !1) {
	return t ? (L(), Li(ki, null, e)) : Hi(ki, null, e);
}
function qi(e) {
	return e == null || typeof e == "boolean" ? Hi(ki) : p(e) ? Hi(Di, null, e.slice()) : Ri(e) ? Ji(e) : Hi(Oi, null, String(e));
}
function Ji(e) {
	return e.el === null && e.patchFlag !== -1 || e.memo ? e : Gi(e);
}
function Yi(e, t) {
	let n = 0, { shapeFlag: r } = e;
	if (t == null) t = null;
	else if (p(t)) n = 16;
	else if (typeof t == "object") {
		if (r & 65) {
			let n = t.default;
			n && (n._c && (n._d = !1), Yi(e, n()), n._c && (n._d = !0));
			return;
		}
		{
			n = 32;
			let r = t._;
			!r && !$r(t) ? t._ctx = Mn : r === 3 && Mn && (Mn.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
		}
	} else if (_(t)) {
		if (r & 65) {
			Yi(e, { default: t });
			return;
		}
		t = {
			default: t,
			_ctx: Mn
		}, n = 32;
	} else t = String(t), r & 64 ? (n = 16, t = [Ki(t)]) : n = 8;
	e.children = t, e.shapeFlag |= n;
}
function Xi(...e) {
	let t = {};
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		for (let e in r) if (e === "class") t.class !== r.class && (t.class = P([t.class, r.class]));
		else if (e === "style") t.style = le([t.style, r.style]);
		else if (s(e)) {
			let n = t[e], i = r[e];
			i && n !== i && !(p(n) && n.includes(i)) ? t[e] = n ? [].concat(n, i) : i : i == null && n == null && !c(e) && (t[e] = i);
		} else e !== "" && (t[e] = r[e]);
	}
	return t;
}
function Zi(e, t, n, r = null) {
	dn(e, t, 7, [n, r]);
}
var Qi = Fr(), $i = 0;
function ea() {
	return $i;
}
function ta(e, t, n) {
	let i = e.type, a = (t ? t.appContext : e.appContext) || Qi, o = {
		uid: $i++,
		vnode: e,
		type: i,
		parent: t,
		appContext: a,
		root: null,
		next: null,
		subTree: null,
		effect: null,
		update: null,
		job: null,
		scope: new Te(!0),
		render: null,
		proxy: null,
		exposed: null,
		exposeProxy: null,
		withProxy: null,
		provides: t ? t.provides : Object.create(a.provides),
		ids: t ? t.ids : [
			"",
			0,
			0
		],
		accessCache: null,
		renderCache: [],
		components: null,
		directives: null,
		propsOptions: ii(i, a),
		emitsOptions: Vr(i, a),
		emit: null,
		emitted: null,
		propsDefaults: r,
		inheritAttrs: i.inheritAttrs,
		ctx: r,
		data: r,
		props: r,
		attrs: r,
		slots: r,
		refs: r,
		setupState: r,
		setupContext: null,
		suspense: n,
		suspenseId: n ? n.pendingId : 0,
		asyncDep: null,
		asyncResolved: !1,
		isMounted: !1,
		isUnmounted: !1,
		isDeactivated: !1,
		bc: null,
		c: null,
		bm: null,
		m: null,
		bu: null,
		u: null,
		um: null,
		bum: null,
		da: null,
		a: null,
		rtg: null,
		rtc: null,
		ec: null,
		sp: null
	};
	return o.ctx = { _: o }, o.root = t ? t.root : o, o.emit = Br.bind(null, o), e.ce && e.ce(o), o;
}
var na = null, ra = () => na || Mn, ia, aa;
{
	let e = ce(), t = (t, n) => {
		let r;
		return (r = e[t]) || (r = e[t] = []), r.push(n), (e) => {
			r.length > 1 ? r.forEach((t) => t(e)) : r[0](e);
		};
	};
	ia = t("__VUE_INSTANCE_SETTERS__", (e) => na = e), aa = t("__VUE_SSR_SETTERS__", (e) => la = e);
}
var oa = (e) => {
	let t = na;
	return ia(e), e.scope.on(), () => {
		e.scope.off(), ia(t);
	};
}, sa = () => {
	na && na.scope.off(), ia(null);
};
function ca(e) {
	return e.vnode.shapeFlag & 4;
}
var la = !1;
function ua(e, t = !1, n = !1) {
	t && aa(t);
	let { props: r, children: i } = e.vnode, a = ca(e);
	ei(e, r, a, t), fi(e, i, n || t);
	let o = a ? da(e, t) : void 0;
	return t && aa(!1), o;
}
function da(e, t) {
	let n = e.type;
	e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Pr);
	let { setup: r } = n;
	if (r) {
		We();
		let n = e.setupContext = r.length > 1 ? ha(e) : null, i = oa(e), a = un(r, e, 0, [e.props, n]), o = x(a);
		if (Ge(), i(), (o || e.sp) && !Cr(e) && vr(e), o) {
			if (a.then(sa, sa), t) return a.then((n) => {
				aa(!0);
				try {
					fa(e, n, t);
				} finally {
					aa(!1);
				}
			}).catch((t) => {
				fn(t, e, 0);
			});
			e.asyncDep = a;
		} else fa(e, a, t);
	} else pa(e, t);
}
function fa(e, t, n) {
	_(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : b(t) && (e.setupState = en(t)), pa(e, n);
}
function pa(e, t, n) {
	let r = e.type;
	e.render ||= r.render || a;
}
var ma = { get(e, t) {
	return tt(e, "get", ""), e[t];
} };
function ha(e) {
	return {
		attrs: new Proxy(e.attrs, ma),
		slots: e.slots,
		emit: e.emit,
		expose: (t) => {
			e.exposed = t || {};
		}
	};
}
function ga(e) {
	return e.exposed ? e.exposeProxy ||= new Proxy(en(Kt(e.exposed)), {
		get(t, n) {
			if (n in t) return t[n];
			if (n in Mr) return Mr[n](e);
		},
		has(e, t) {
			return t in e || t in Mr;
		}
	}) : e.proxy;
}
function _a(e) {
	return _(e) && "__vccOpts" in e;
}
var va = (e, t) => /* @__PURE__ */ nn(e, t, la);
function ya(e, t, n) {
	try {
		Fi(-1);
		let r = arguments.length;
		return r === 2 ? b(t) && !p(t) ? Ri(t) ? Hi(e, null, [t]) : Hi(e, t) : Hi(e, null, t) : (r > 3 ? n = Array.prototype.slice.call(arguments, 2) : r === 3 && Ri(n) && (n = [n]), Hi(e, t, n));
	} finally {
		Fi(1);
	}
}
var ba = "3.5.44", xa = void 0, Sa = typeof window < "u" && window.trustedTypes;
if (Sa) try {
	xa = /* @__PURE__ */ Sa.createPolicy("vue", { createHTML: (e) => e });
} catch {}
var Ca = xa ? (e) => xa.createHTML(e) : (e) => e, wa = "http://www.w3.org/2000/svg", Ta = "http://www.w3.org/1998/Math/MathML", Ea = typeof document < "u" ? document : null, Da = Ea && /* @__PURE__ */ Ea.createElement("template"), Oa = {
	insert: (e, t, n) => {
		t.insertBefore(e, n || null);
	},
	remove: (e) => {
		let t = e.parentNode;
		t && t.removeChild(e);
	},
	createElement: (e, t, n, r) => {
		let i = t === "svg" ? Ea.createElementNS(wa, e) : t === "mathml" ? Ea.createElementNS(Ta, e) : n ? Ea.createElement(e, { is: n }) : Ea.createElement(e);
		return e === "select" && r && r.multiple != null && i.setAttribute("multiple", r.multiple), i;
	},
	createText: (e) => Ea.createTextNode(e),
	createComment: (e) => Ea.createComment(e),
	setText: (e, t) => {
		e.nodeValue = t;
	},
	setElementText: (e, t) => {
		e.textContent = t;
	},
	parentNode: (e) => e.parentNode,
	nextSibling: (e) => e.nextSibling,
	querySelector: (e) => Ea.querySelector(e),
	setScopeId(e, t) {
		e.setAttribute(t, "");
	},
	insertStaticContent(e, t, n, r, i, a) {
		let o = n ? n.previousSibling : t.lastChild;
		if (i && (i === a || i.nextSibling)) for (; t.insertBefore(i.cloneNode(!0), n), i !== a && (i = i.nextSibling););
		else {
			Da.innerHTML = Ca(r === "svg" ? `<svg>${e}</svg>` : r === "mathml" ? `<math>${e}</math>` : e);
			let i = Da.content;
			if (r === "svg" || r === "mathml") {
				let e = i.firstChild;
				for (; e.firstChild;) i.appendChild(e.firstChild);
				i.removeChild(e);
			}
			t.insertBefore(i, n);
		}
		return [o ? o.nextSibling : t.firstChild, n ? n.previousSibling : t.lastChild];
	}
}, ka = "transition", Aa = "animation", ja = /* @__PURE__ */ Symbol("_vtc"), Ma = {
	name: String,
	type: String,
	css: {
		type: Boolean,
		default: !0
	},
	duration: [
		String,
		Number,
		Object
	],
	enterFromClass: String,
	enterActiveClass: String,
	enterToClass: String,
	appearFromClass: String,
	appearActiveClass: String,
	appearToClass: String,
	leaveFromClass: String,
	leaveActiveClass: String,
	leaveToClass: String
}, Na = /* @__PURE__ */ l({}, sr, Ma), Pa = /* @__PURE__ */ ((e) => (e.displayName = "Transition", e.props = Na, e))((e, { slots: t }) => ya(ur, La(e), t)), Fa = (e, t = []) => {
	p(e) ? e.forEach((e) => e(...t)) : e && e(...t);
}, Ia = (e) => e ? p(e) ? e.some((e) => e.length > 1) : e.length > 1 : !1;
function La(e) {
	let t = {};
	for (let n in e) n in Ma || (t[n] = e[n]);
	if (e.css === !1) return t;
	let { name: n = "v", type: r, duration: i, enterFromClass: a = `${n}-enter-from`, enterActiveClass: o = `${n}-enter-active`, enterToClass: s = `${n}-enter-to`, appearFromClass: c = a, appearActiveClass: u = o, appearToClass: d = s, leaveFromClass: f = `${n}-leave-from`, leaveActiveClass: p = `${n}-leave-active`, leaveToClass: m = `${n}-leave-to` } = e, h = Ra(i), g = h && h[0], _ = h && h[1], { onBeforeEnter: v, onEnter: y, onEnterCancelled: b, onLeave: x, onLeaveCancelled: S, onBeforeAppear: C = v, onAppear: w = y, onAppearCancelled: T = b } = t, E = (e, t, n, r) => {
		e._enterCancelled = r, Va(e, t ? d : s), Va(e, t ? u : o), n && n();
	}, D = (e, t) => {
		e._isLeaving = !1, Va(e, f), Va(e, m), Va(e, p), t && t();
	}, O = (e) => (t, n) => {
		let i = e ? w : y, o = () => E(t, e, n);
		Fa(i, [t, o]), Ha(() => {
			Va(t, e ? c : a), Ba(t, e ? d : s), Ia(i) || Wa(t, r, g, o);
		});
	};
	return l(t, {
		onBeforeEnter(e) {
			Fa(v, [e]), Ba(e, a), Ba(e, o);
		},
		onBeforeAppear(e) {
			Fa(C, [e]), Ba(e, c), Ba(e, u);
		},
		onEnter: O(!1),
		onAppear: O(!0),
		onLeave(e, t) {
			e._isLeaving = !0;
			let n = () => D(e, t);
			Ba(e, f), e._enterCancelled ? (Ba(e, p), Ja(e)) : (Ja(e), Ba(e, p)), Ha(() => {
				e._isLeaving && (Va(e, f), Ba(e, m), Ia(x) || Wa(e, r, _, n));
			}), Fa(x, [e, n]);
		},
		onEnterCancelled(e) {
			E(e, !1, void 0, !0), Fa(b, [e]);
		},
		onAppearCancelled(e) {
			E(e, !0, void 0, !0), Fa(T, [e]);
		},
		onLeaveCancelled(e) {
			D(e), Fa(S, [e]);
		}
	});
}
function Ra(e) {
	if (e == null) return null;
	if (b(e)) return [za(e.enter), za(e.leave)];
	{
		let t = za(e);
		return [t, t];
	}
}
function za(e) {
	return oe(e);
}
function Ba(e, t) {
	t.split(/\s+/).forEach((t) => t && e.classList.add(t)), (e[ja] || (e[ja] = /* @__PURE__ */ new Set())).add(t);
}
function Va(e, t) {
	t.split(/\s+/).forEach((t) => t && e.classList.remove(t));
	let n = e[ja];
	n && (n.delete(t), n.size || (e[ja] = void 0));
}
function Ha(e) {
	requestAnimationFrame(() => {
		requestAnimationFrame(e);
	});
}
var Ua = 0;
function Wa(e, t, n, r) {
	let i = e._endId = ++Ua, a = () => {
		i === e._endId && r();
	};
	if (n != null) return setTimeout(a, n);
	let { type: o, timeout: s, propCount: c } = Ga(e, t);
	if (!o) return r();
	let l = o + "end", u = 0, d = () => {
		e.removeEventListener(l, f), a();
	}, f = (t) => {
		t.target === e && ++u >= c && d();
	};
	setTimeout(() => {
		u < c && d();
	}, s + 1), e.addEventListener(l, f);
}
function Ga(e, t) {
	let n = window.getComputedStyle(e), r = (e) => (n[e] || "").split(", "), i = r(`${ka}Delay`), a = r(`${ka}Duration`), o = Ka(i, a), s = r(`${Aa}Delay`), c = r(`${Aa}Duration`), l = Ka(s, c), u = null, d = 0, f = 0;
	t === ka ? o > 0 && (u = ka, d = o, f = a.length) : t === Aa ? l > 0 && (u = Aa, d = l, f = c.length) : (d = Math.max(o, l), u = d > 0 ? o > l ? ka : Aa : null, f = u ? u === ka ? a.length : c.length : 0);
	let p = u === ka && /\b(?:transform|all)(?:,|$)/.test(r(`${ka}Property`).toString());
	return {
		type: u,
		timeout: d,
		propCount: f,
		hasTransform: p
	};
}
function Ka(e, t) {
	for (; e.length < t.length;) e = e.concat(e);
	return Math.max(...t.map((t, n) => qa(t) + qa(e[n])));
}
function qa(e) {
	return e === "auto" ? 0 : Number(e.slice(0, -1).replace(",", ".")) * 1e3;
}
function Ja(e) {
	return (e ? e.ownerDocument : document).body.offsetHeight;
}
function Ya(e, t, n) {
	let r = e[ja];
	r && (t = (t ? [t, ...r] : [...r]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
var Xa = /* @__PURE__ */ Symbol("_vod"), Za = /* @__PURE__ */ Symbol("_vsh"), Qa = /* @__PURE__ */ Symbol(""), $a = /(?:^|;)\s*display\s*:/;
function eo(e, t, n) {
	let r = e.style, i = v(n), a = !1;
	if (n && !i) {
		if (t) {
			if (v(t)) for (let e of t.split(";")) {
				let t = e.slice(0, e.indexOf(":")).trim();
				n[t] ?? no(r, t, "");
			}
			else for (let e in t) n[e] ?? no(r, e, "");
		}
		for (let i in n) {
			i === "display" && (a = !0);
			let o = n[i];
			o == null ? no(r, i, "") : oo(e, i, !v(t) && t ? t[i] : void 0, o) || no(r, i, o);
		}
	} else if (i) {
		if (t !== n) {
			let e = r[Qa];
			e && (n += ";" + e), r.cssText = n, a = $a.test(n);
		}
	} else t && e.removeAttribute("style");
	Xa in e && (i && t === n || (e[Xa] = a ? r.display : ""), e[Za] && (r.display = "none"));
}
var to = /\s*!important$/;
function no(e, t, n) {
	if (p(n)) n.forEach((n) => no(e, t, n));
	else if (n ??= "", t.startsWith("--")) to.test(n) ? e.setProperty(t, n.replace(to, ""), "important") : e.setProperty(t, n);
	else {
		let r = ao(e, t);
		to.test(n) ? e.setProperty(ee(r), n.replace(to, ""), "important") : e[r] = n;
	}
}
var ro = [
	"Webkit",
	"Moz",
	"ms"
], io = {};
function ao(e, t) {
	let n = io[t];
	if (n) return n;
	let r = A(t);
	if (r !== "filter" && r in e) return io[t] = r;
	r = te(r);
	for (let n = 0; n < ro.length; n++) {
		let i = ro[n] + r;
		if (i in e) return io[t] = i;
	}
	return t;
}
function oo(e, t, n, r) {
	return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && v(r) && n === r;
}
var so = "http://www.w3.org/1999/xlink";
function co(e, t, n, r, i, a = pe(t)) {
	r && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(so, t.slice(6, t.length)) : e.setAttributeNS(so, t, n) : n == null || a && !me(n) ? e.removeAttribute(t) : e.setAttribute(t, a ? "" : y(n) ? String(n) : n);
}
function lo(e, t, n, r, i) {
	if (t === "innerHTML" || t === "textContent") {
		n != null && (e[t] = t === "innerHTML" ? Ca(n) : n);
		return;
	}
	let a = e.tagName;
	if (t === "value" && a !== "PROGRESS" && !a.includes("-")) {
		let r = a === "OPTION" ? e.getAttribute("value") || "" : e.value, i = n == null ? e.type === "checkbox" ? "on" : "" : String(n);
		r === i && "_value" in e || (e.value = i), n ?? e.removeAttribute(t), e._value = n;
		return;
	}
	let o = !1;
	if (n === "" || n == null) {
		let r = typeof e[t];
		r === "boolean" ? n = me(n) : n == null && r === "string" ? (n = "", o = !0) : r === "number" && (n = 0, o = !0);
	}
	try {
		e[t] = n;
	} catch {}
	o && e.removeAttribute(i || t);
}
function uo(e, t, n, r) {
	e.addEventListener(t, n, r);
}
function fo(e, t, n, r) {
	e.removeEventListener(t, n, r);
}
var po = /* @__PURE__ */ Symbol("_vei");
function mo(e, t, n, r, i = null) {
	let a = e[po] || (e[po] = {}), o = a[t];
	if (r && o) o.value = r;
	else {
		let [n, s] = _o(t);
		r ? uo(e, n, a[t] = xo(r, i), s) : o && (fo(e, n, o, s), a[t] = void 0);
	}
}
var ho = /(Once|Passive|Capture)$/, go = /^on:?(?:Once|Passive|Capture)$/;
function _o(e) {
	let t, n;
	for (; (n = e.match(ho)) && !go.test(e);) t ||= {}, e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
	return [e[2] === ":" ? e.slice(3) : ee(e.slice(2)), t];
}
var vo = 0, yo = /* @__PURE__ */ Promise.resolve(), bo = () => vo ||= (yo.then(() => vo = 0), Date.now());
function xo(e, t) {
	let n = (e) => {
		if (!e._vts) e._vts = Date.now();
		else if (e._vts <= n.attached) return;
		let r = n.value;
		if (p(r)) {
			let n = e.stopImmediatePropagation;
			e.stopImmediatePropagation = () => {
				n.call(e), e._stopped = !0;
			};
			let i = r.slice(), a = [e];
			for (let n = 0; n < i.length && !e._stopped; n++) {
				let e = i[n];
				e && dn(e, t, 5, a);
			}
		} else dn(r, t, 5, [e]);
	};
	return n.value = e, n.attached = bo(), n;
}
var So = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, Co = (e, t, n, r, i, a) => {
	let o = i === "svg";
	t === "class" ? Ya(e, r, o) : t === "style" ? eo(e, n, r) : s(t) ? c(t) || mo(e, t, n, r, a) : (t[0] === "." ? (t = t.slice(1), 1) : t[0] === "^" ? (t = t.slice(1), 0) : wo(e, t, r, o)) ? (lo(e, t, r), e.tagName.includes("-") || t !== "value" && t !== "checked" && t !== "selected" || co(e, t, r, o, a, t !== "value")) : e._isVueCE && (To(e, t) || e._def.__asyncLoader && (/[A-Z]/.test(t) || !v(r))) ? lo(e, A(t), r, a, t) : (t === "true-value" ? e._trueValue = r : t === "false-value" && (e._falseValue = r), co(e, t, r, o));
};
function wo(e, t, n, r) {
	if (r) return !!(t === "innerHTML" || t === "textContent" || t in e && So(t) && _(n));
	if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA") return !1;
	if (t === "width" || t === "height") {
		let t = e.tagName;
		if (t === "IMG" || t === "VIDEO" || t === "CANVAS" || t === "SOURCE") return !1;
	}
	return So(t) && v(n) ? !1 : t in e;
}
function To(e, t) {
	let n = e._def.props;
	if (!n) return !1;
	let r = A(t);
	return Array.isArray(n) ? n.some((e) => A(e) === r) : Object.keys(n).some((e) => A(e) === r);
}
var Eo = (e) => {
	let t = e.props["onUpdate:modelValue"] || !1;
	return p(t) ? (e) => re(t, e) : t;
};
function Do(e) {
	e.target.composing = !0;
}
function Oo(e) {
	let t = e.target;
	t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
var ko = /* @__PURE__ */ Symbol("_assign"), Ao = /* @__PURE__ */ Symbol("_initialValue");
function jo(e, t, n) {
	return t && (e = e.trim()), n && (e = ae(e)), e;
}
var Mo = {
	created(e, { modifiers: { lazy: t, trim: n, number: r } }, i) {
		e.parentNode && (e.type === "text" ? e[Ao] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[Ao] = e.defaultValue.replace(/\r\n?/g, "\n"))), e[ko] = Eo(i);
		let a = r || i.props && i.props.type === "number";
		uo(e, t ? "change" : "input", (t) => {
			t.target.composing || e[ko](jo(e.value, n, a));
		}), (n || a) && uo(e, "change", () => {
			e.value = jo(e.value, n, a);
		}), t || (uo(e, "compositionstart", Do), uo(e, "compositionend", Oo), uo(e, "change", Oo));
	},
	mounted(e, { value: t, modifiers: { trim: n, number: r } }) {
		let i = t ?? "", a = e[Ao];
		delete e[Ao], a !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== a ? e[ko](jo(e.value, n, r)) : e.value = i;
	},
	beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: r, trim: i, number: a } }, o) {
		if (e[ko] = Eo(o), e.composing) return;
		let s = (a || e.type === "number") && !/^0\d/.test(e.value) ? ae(e.value) : e.value, c = t ?? "";
		if (s === c) return;
		let l = e.getRootNode();
		(l instanceof Document || l instanceof ShadowRoot) && l.activeElement === e && e.type !== "range" && (r && t === n || i && e.value.trim() === c) || (e.value = c);
	}
}, No = {
	deep: !0,
	created(e, { value: t, modifiers: { number: n } }, r) {
		e._modelValue = t, uo(e, "change", () => {
			let t = Array.prototype.filter.call(e.options, (e) => e.selected).map((e) => n ? ae(Io(e)) : Io(e)), r = e.multiple, i = r ? h(e._modelValue) ? new Set(t) : t : t[0], a = e._pendingValue = [r, r ? p(i) ? t.slice() : t : i];
			try {
				e[ko](i);
			} finally {
				xn(() => {
					e._pendingValue === a && (e._pendingValue = void 0);
				});
			}
		}), e[ko] = Eo(r);
	},
	mounted(e, { value: t }) {
		Fo(e, t);
	},
	beforeUpdate(e, { value: t }, n) {
		e._modelValue = t, e[ko] = Eo(n);
	},
	updated(e, { value: t }) {
		let n = e._pendingValue;
		e._pendingValue = void 0, n && n[0] === e.multiple && Po(t, n[1], n[0]) || Fo(e, t);
	}
};
function Po(e, t, n) {
	if (!n || p(e)) return ye(e, t);
	if (h(e)) {
		if (e.size !== t.length) return !1;
		for (let n of t) if (!e.has(n)) return !1;
		return !0;
	}
	return !1;
}
function Fo(e, t) {
	let n = e.multiple, r = p(t);
	if (!n || r || h(t)) {
		for (let i = 0, a = e.options.length; i < a; i++) {
			let a = e.options[i], o = Io(a);
			if (n) {
				if (r) {
					let e = typeof o;
					a.selected = e === "string" || e === "number" ? t.some((e) => String(e) === String(o)) : be(t, o) > -1;
				} else a.selected = t.has(o);
			} else if (ye(Io(a), t)) {
				e.selectedIndex !== i && (e.selectedIndex = i);
				return;
			}
		}
		!n && e.selectedIndex !== -1 && (e.selectedIndex = -1);
	}
}
function Io(e) {
	return "_value" in e ? e._value : e.value;
}
var Lo = [
	"ctrl",
	"shift",
	"alt",
	"meta"
], Ro = {
	stop: (e) => e.stopPropagation(),
	prevent: (e) => e.preventDefault(),
	self: (e) => e.target !== e.currentTarget,
	ctrl: (e) => !e.ctrlKey,
	shift: (e) => !e.shiftKey,
	alt: (e) => !e.altKey,
	meta: (e) => !e.metaKey,
	left: (e) => "button" in e && e.button !== 0,
	middle: (e) => "button" in e && e.button !== 1,
	right: (e) => "button" in e && e.button !== 2,
	exact: (e, t) => Lo.some((n) => e[`${n}Key`] && !t.includes(n))
}, zo = (e, t) => {
	if (!e) return e;
	let n = e._withMods ||= {}, r = t.join(".");
	return n[r] || (n[r] = ((n, ...r) => {
		for (let e = 0; e < t.length; e++) {
			let r = Ro[t[e]];
			if (r && r(n, t)) return;
		}
		return e(n, ...r);
	}));
}, Bo = {
	esc: "escape",
	space: " ",
	up: "arrow-up",
	left: "arrow-left",
	right: "arrow-right",
	down: "arrow-down",
	delete: "backspace"
}, Vo = (e, t) => {
	let n = e._withKeys ||= {}, r = t.join(".");
	return n[r] || (n[r] = ((n) => {
		if (!("key" in n)) return;
		let r = ee(n.key);
		if (t.some((e) => e === r || Bo[e] === r)) return e(n);
	}));
}, Ho = /* @__PURE__ */ l({ patchProp: Co }, Oa), Uo;
function Wo() {
	return Uo ||= hi(Ho);
}
var Go = ((...e) => {
	let t = Wo().createApp(...e), { mount: n } = t;
	return t.mount = (e) => {
		let r = qo(e);
		if (!r) return;
		let i = t._component;
		_(i) || i.render || i.template || (i.template = r.innerHTML), r.nodeType === 1 && (r.textContent = "");
		let a = n(r, !1, Ko(r));
		return r instanceof Element && (r.removeAttribute("v-cloak"), r.setAttribute("data-v-app", "")), a;
	}, t;
});
function Ko(e) {
	if (e instanceof SVGElement) return "svg";
	if (typeof MathMLElement == "function" && e instanceof MathMLElement) return "mathml";
}
function qo(e) {
	return v(e) ? document.querySelector(e) : e;
}
// public/product-moderation.js
var Jo = (e) => e.status === "off" ? {
	platform: "平台下架",
	account_ban: "平台下架（账号封禁）",
	seller: "自行下架"
}[e.off_source] || "已下架" : "", Yo = function(e, t) {
	return Yo = Object.setPrototypeOf || { __proto__: [] } instanceof Array && function(e, t) {
		e.__proto__ = t;
	} || function(e, t) {
		for (var n in t) Object.prototype.hasOwnProperty.call(t, n) && (e[n] = t[n]);
	}, Yo(e, t);
};
function V(e, t) {
	if (typeof t != "function" && t !== null) throw TypeError("Class extends value " + String(t) + " is not a constructor or null");
	Yo(e, t);
	function n() {
		this.constructor = e;
	}
	e.prototype = t === null ? Object.create(t) : (n.prototype = t.prototype, new n());
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/core/env.js
var Xo = function() {
	function e() {
		this.firefox = !1, this.ie = !1, this.edge = !1, this.newEdge = !1, this.weChat = !1;
	}
	return e;
}(), Zo = new (function() {
	function e() {
		this.browser = new Xo(), this.node = !1, this.wxa = !1, this.worker = !1, this.svgSupported = !1, this.touchEventsSupported = !1, this.pointerEventsSupported = !1, this.domSupported = !1, this.transformSupported = !1, this.transform3dSupported = !1, this.hasGlobalWindow = typeof window < "u";
	}
	return e;
}())();
typeof wx == "object" && typeof wx.getSystemInfoSync == "function" ? (Zo.wxa = !0, Zo.touchEventsSupported = !0) : typeof document > "u" && typeof self < "u" ? Zo.worker = !0 : !Zo.hasGlobalWindow || "Deno" in window || typeof navigator < "u" && typeof navigator.userAgent == "string" && navigator.userAgent.indexOf("Node.js") > -1 ? (Zo.node = !0, Zo.svgSupported = !0) : Qo(navigator.userAgent, Zo);
function Qo(e, t) {
	var n = t.browser, r = e.match(/Firefox\/([\d.]+)/), i = e.match(/MSIE\s([\d.]+)/) || e.match(/Trident\/.+?rv:(([\d.]+))/), a = e.match(/Edge?\/([\d.]+)/), o = /micromessenger/i.test(e);
	if (r && (n.firefox = !0, n.version = r[1]), i && (n.ie = !0, n.version = i[1]), a && (n.edge = !0, n.version = a[1], n.newEdge = +a[1].split(".")[0] > 18), o && (n.weChat = !0), t.svgSupported = typeof SVGRect < "u", t.touchEventsSupported = "ontouchstart" in window && !n.ie && !n.edge, t.pointerEventsSupported = "onpointerdown" in window && (n.edge || n.ie && +n.version >= 11), t.domSupported = typeof document < "u") {
		var s = document.documentElement.style;
		t.transform3dSupported = (n.ie && "transition" in s || n.edge || "WebKitCSSMatrix" in window && "m11" in new WebKitCSSMatrix() || "MozPerspective" in s) && !("OTransition" in s), t.transformSupported = t.transform3dSupported || n.ie && +n.version >= 9;
	}
}
var $o = "12px sans-serif", es = 20, ts = 100, ns = "007LLmW'55;N0500LLLLLLLLLL00NNNLzWW\\\\WQb\\0FWLg\\bWb\\WQ\\WrWWQ000CL5LLFLL0LL**F*gLLLL5F0LF\\FFF5.5N";
function rs(e) {
	var t = {};
	if (typeof JSON > "u") return t;
	for (var n = 0; n < e.length; n++) {
		var r = String.fromCharCode(n + 32);
		t[r] = (e.charCodeAt(n) - es) / ts;
	}
	return t;
}
var is = rs(ns), as = {
	createCanvas: function() {
		return typeof document < "u" && document.createElement("canvas");
	},
	measureText: (function() {
		var e, t;
		return function(n, r) {
			if (!e) {
				var i = as.createCanvas();
				e = i && i.getContext("2d");
			}
			if (e) return t !== r && (t = e.font = r || "12px sans-serif"), e.measureText(n);
			n ||= "", r ||= "12px sans-serif";
			var a = /((?:\d+)?\.?\d*)px/.exec(r), o = a && +a[1] || 12, s = 0;
			if (r.indexOf("mono") >= 0) s = o * n.length;
			else for (var c = 0; c < n.length; c++) {
				var l = is[n[c]];
				s += l == null ? o : l * o;
			}
			return { width: s };
		};
	})(),
	loadImage: function(e, t, n) {
		var r = new Image();
		return r.onload = t, r.onerror = n, r.src = e, r;
	},
	getTime: function() {
		return Date.now ? Date.now() : +/* @__PURE__ */ new Date();
	}
}, os = ks([
	"Function",
	"RegExp",
	"Date",
	"Error",
	"CanvasGradient",
	"CanvasPattern",
	"Image",
	"Canvas"
], function(e, t) {
	return e["[object " + t + "]"] = !0, e;
}, {}), ss = ks([
	"Int8",
	"Uint8",
	"Uint8Clamped",
	"Int16",
	"Uint16",
	"Int32",
	"Uint32",
	"Float32",
	"Float64"
], function(e, t) {
	return e["[object " + t + "Array]"] = !0, e;
}, {}), cs = Object.prototype.toString, ls = Array.prototype, us = ls.forEach, ds = ls.filter, fs = ls.slice, ps = ls.map, ms = function() {}.constructor, hs = ms ? ms.prototype : null, gs = "__proto__", _s = 2311, vs = 2 ** 53 - 1;
function ys() {
	return _s >= vs && (_s = 0), _s++;
}
function bs() {
	var e = [...arguments];
	typeof console < "u" && console.error.apply(console, e);
}
function xs(e) {
	if (typeof e != "object" || !e) return e;
	var t = e, n = cs.call(e);
	if (n === "[object Array]") {
		if (!Qs(e)) {
			t = [];
			for (var r = 0, i = e.length; r < i; r++) t[r] = xs(e[r]);
		}
	} else if (ss[n]) {
		if (!Qs(e)) {
			var a = e.constructor;
			if (a.from) t = a.from(e);
			else {
				t = new a(e.length);
				for (var r = 0, i = e.length; r < i; r++) t[r] = e[r];
			}
		}
	} else if (!os[n] && !Qs(e) && !Bs(e)) for (var o in t = {}, e) e.hasOwnProperty(o) && o !== gs && (t[o] = xs(e[o]));
	return t;
}
function Ss(e, t, n) {
	if (!J(t) || !J(e)) return n ? xs(t) : e;
	for (var r in t) if (t.hasOwnProperty(r) && r !== gs) {
		var i = e[r], a = t[r];
		J(a) && J(i) && !G(a) && !G(i) && !Bs(a) && !Bs(i) && !Rs(a) && !Rs(i) && !Qs(a) && !Qs(i) ? Ss(i, a, n) : (n || !(r in e)) && (e[r] = xs(t[r]));
	}
	return e;
}
function H(e, t) {
	if (Object.assign) Object.assign(e, t);
	else for (var n in t) t.hasOwnProperty(n) && n !== gs && (e[n] = t[n]);
	return e;
}
function Cs(e, t, n) {
	e ||= {};
	for (var r = 0; r < n.length; r++) {
		var i = n[r];
		e[i] = t[i];
	}
	return e;
}
function ws(e, t, n) {
	for (var r = Ms(t), i = 0, a = r.length; i < a; i++) {
		var o = r[i];
		(n ? t[o] != null : e[o] == null) && (e[o] = t[o]);
	}
	return e;
}
as.createCanvas;
function Ts(e, t) {
	if (e) {
		if (e.indexOf) return e.indexOf(t);
		for (var n = 0, r = e.length; n < r; n++) if (e[n] === t) return n;
	}
	return -1;
}
function Es(e, t) {
	var n = e.prototype;
	function r() {}
	for (var i in r.prototype = t.prototype, e.prototype = new r(), n) n.hasOwnProperty(i) && (e.prototype[i] = n[i]);
	e.prototype.constructor = e, e.superClass = t;
}
function Ds(e, t, n) {
	if (e = "prototype" in e ? e.prototype : e, t = "prototype" in t ? t.prototype : t, Object.getOwnPropertyNames) for (var r = Object.getOwnPropertyNames(t), i = 0; i < r.length; i++) {
		var a = r[i];
		a !== "constructor" && (n ? t[a] != null : e[a] == null) && (e[a] = t[a]);
	}
	else ws(e, t, n);
}
function Os(e) {
	return !e || typeof e == "string" ? !1 : typeof e.length == "number";
}
function U(e, t, n) {
	if (e && t) {
		if (e.forEach && e.forEach === us) e.forEach(t, n);
		else if (e.length === +e.length) for (var r = 0, i = e.length; r < i; r++) t.call(n, e[r], r, e);
		else for (var a in e) e.hasOwnProperty(a) && t.call(n, e[a], a, e);
	}
}
function W(e, t, n) {
	if (!e) return [];
	if (!t) return Ks(e);
	if (e.map && e.map === ps) return e.map(t, n);
	for (var r = [], i = 0, a = e.length; i < a; i++) r.push(t.call(n, e[i], i, e));
	return r;
}
function ks(e, t, n, r) {
	if (e && t) {
		for (var i = 0, a = e.length; i < a; i++) n = t.call(r, n, e[i], i, e);
		return n;
	}
}
function As(e, t, n) {
	if (!e) return [];
	if (!t) return Ks(e);
	if (e.filter && e.filter === ds) return e.filter(t, n);
	for (var r = [], i = 0, a = e.length; i < a; i++) t.call(n, e[i], i, e) && r.push(e[i]);
	return r;
}
function js(e, t, n) {
	if (e && t) {
		for (var r = 0, i = e.length; r < i; r++) if (t.call(n, e[r], r, e)) return e[r];
	}
}
function Ms(e) {
	if (!e) return [];
	if (Object.keys) return Object.keys(e);
	var t = [];
	for (var n in e) e.hasOwnProperty(n) && t.push(n);
	return t;
}
function Ns(e, t) {
	var n = [...arguments].slice(2);
	return function() {
		return e.apply(t, n.concat(fs.call(arguments)));
	};
}
var Ps = hs && K(hs.bind) ? hs.call.bind(hs.bind) : Ns;
function Fs(e) {
	var t = [...arguments].slice(1);
	return function() {
		return e.apply(this, t.concat(fs.call(arguments)));
	};
}
function G(e) {
	return Array.isArray ? Array.isArray(e) : cs.call(e) === "[object Array]";
}
function K(e) {
	return typeof e == "function";
}
function q(e) {
	return typeof e == "string";
}
function Is(e) {
	return cs.call(e) === "[object String]";
}
function Ls(e) {
	return typeof e == "number";
}
function J(e) {
	var t = typeof e;
	return t === "function" || !!e && t === "object";
}
function Rs(e) {
	return !!os[cs.call(e)];
}
function zs(e) {
	return !!ss[cs.call(e)];
}
function Bs(e) {
	return typeof e == "object" && typeof e.nodeType == "number" && typeof e.ownerDocument == "object";
}
function Vs(e) {
	return e.colorStops != null;
}
function Hs(e) {
	return e.image != null;
}
function Us(e) {
	return e !== e;
}
function Ws() {
	for (var e = [...arguments], t = 0, n = e.length; t < n; t++) if (e[t] != null) return e[t];
}
function Y(e, t) {
	return e ?? t;
}
function Gs(e, t, n) {
	return e ?? t ?? n;
}
function Ks(e) {
	var t = [...arguments].slice(1);
	return fs.apply(e, t);
}
function qs(e) {
	if (typeof e == "number") return [
		e,
		e,
		e,
		e
	];
	var t = e.length;
	return t === 2 ? [
		e[0],
		e[1],
		e[0],
		e[1]
	] : t === 3 ? [
		e[0],
		e[1],
		e[2],
		e[1]
	] : e;
}
function Js(e, t) {
	if (!e) throw Error(t);
}
function Ys(e) {
	return e == null ? null : typeof e.trim == "function" ? e.trim() : e.replace(/^[\s\uFEFF\xA0]+|[\s\uFEFF\xA0]+$/g, "");
}
var Xs = "__ec_primitive__";
function Zs(e) {
	e[Xs] = !0;
}
function Qs(e) {
	return e[Xs];
}
var $s = function() {
	function e() {
		this.data = {};
	}
	return e.prototype.delete = function(e) {
		var t = this.has(e);
		return t && delete this.data[e], t;
	}, e.prototype.has = function(e) {
		return this.data.hasOwnProperty(e);
	}, e.prototype.get = function(e) {
		return this.data[e];
	}, e.prototype.set = function(e, t) {
		return this.data[e] = t, this;
	}, e.prototype.keys = function() {
		return Ms(this.data);
	}, e.prototype.forEach = function(e) {
		var t = this.data;
		for (var n in t) t.hasOwnProperty(n) && e(t[n], n);
	}, e;
}(), ec = typeof Map == "function";
function tc() {
	return ec ? /* @__PURE__ */ new Map() : new $s();
}
var nc = function() {
	function e(t) {
		var n = G(t);
		this.data = tc();
		var r = this;
		t instanceof e ? t.each(i) : t && U(t, i);
		function i(e, t) {
			n ? r.set(e, t) : r.set(t, e);
		}
	}
	return e.prototype.hasKey = function(e) {
		return this.data.has(e);
	}, e.prototype.get = function(e) {
		return this.data.get(e);
	}, e.prototype.set = function(e, t) {
		return this.data.set(e, t), t;
	}, e.prototype.each = function(e, t) {
		this.data.forEach(function(n, r) {
			e.call(t, n, r);
		});
	}, e.prototype.keys = function() {
		var e = this.data.keys();
		return ec ? Array.from(e) : e;
	}, e.prototype.removeKey = function(e) {
		this.data.delete(e);
	}, e;
}();
function X(e) {
	return new nc(e);
}
function rc(e, t) {
	for (var n = new e.constructor(e.length + t.length), r = 0; r < e.length; r++) n[r] = e[r];
	for (var i = e.length, r = 0; r < t.length; r++) n[r + i] = t[r];
	return n;
}
function ic(e, t) {
	var n;
	if (Object.create) n = Object.create(e);
	else {
		var r = function() {};
		r.prototype = e, n = new r();
	}
	return t && H(n, t), n;
}
function ac(e) {
	var t = e.style;
	t.webkitUserSelect = "none", t.userSelect = "none", t.webkitTapHighlightColor = "rgba(0,0,0,0)", t["-webkit-touch-callout"] = "none";
}
function oc(e, t) {
	return e.hasOwnProperty(t);
}
function sc() {}
var cc = 180 / Math.PI;
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/core/vector.js
function lc(e, t) {
	return e ??= 0, t ??= 0, [e, t];
}
function uc(e) {
	return [e[0], e[1]];
}
function dc(e, t, n) {
	return e[0] = t, e[1] = n, e;
}
function fc(e, t, n) {
	return e[0] = t[0] + n[0], e[1] = t[1] + n[1], e;
}
function pc(e, t, n) {
	return e[0] = t[0] - n[0], e[1] = t[1] - n[1], e;
}
function mc(e) {
	return Math.sqrt(hc(e));
}
function hc(e) {
	return e[0] * e[0] + e[1] * e[1];
}
function gc(e, t, n) {
	return e[0] = t[0] * n, e[1] = t[1] * n, e;
}
function _c(e, t) {
	var n = mc(t);
	return n === 0 ? (e[0] = 0, e[1] = 0) : (e[0] = t[0] / n, e[1] = t[1] / n), e;
}
function vc(e, t) {
	return Math.sqrt((e[0] - t[0]) * (e[0] - t[0]) + (e[1] - t[1]) * (e[1] - t[1]));
}
var yc = vc;
function bc(e, t) {
	return (e[0] - t[0]) * (e[0] - t[0]) + (e[1] - t[1]) * (e[1] - t[1]);
}
var xc = bc;
function Sc(e, t, n, r) {
	return e[0] = t[0] + r * (n[0] - t[0]), e[1] = t[1] + r * (n[1] - t[1]), e;
}
function Cc(e, t, n) {
	var r = t[0], i = t[1];
	return e[0] = n[0] * r + n[2] * i + n[4], e[1] = n[1] * r + n[3] * i + n[5], e;
}
function wc(e, t, n) {
	return e[0] = Math.min(t[0], n[0]), e[1] = Math.min(t[1], n[1]), e;
}
function Tc(e, t, n) {
	return e[0] = Math.max(t[0], n[0]), e[1] = Math.max(t[1], n[1]), e;
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/mixin/Draggable.js
var Ec = function() {
	function e(e, t) {
		this.target = e, this.topTarget = t && t.topTarget;
	}
	return e;
}(), Dc = function() {
	function e(e) {
		this.handler = e, e.on("mousedown", this._dragStart, this), e.on("mousemove", this._drag, this), e.on("mouseup", this._dragEnd, this);
	}
	return e.prototype._dragStart = function(e) {
		for (var t = e.target; t && !t.draggable;) t = t.parent || t.__hostTarget;
		t && (this._draggingTarget = t, t.dragging = !0, this._x = e.offsetX, this._y = e.offsetY, this.handler.dispatchToElement(new Ec(t, e), "dragstart", e.event));
	}, e.prototype._drag = function(e) {
		var t = this._draggingTarget;
		if (t) {
			var n = e.offsetX, r = e.offsetY, i = n - this._x, a = r - this._y;
			this._x = n, this._y = r, t.drift(i, a, e), this.handler.dispatchToElement(new Ec(t, e), "drag", e.event);
			var o = this.handler.findHover(n, r, t).target, s = this._dropTarget;
			this._dropTarget = o, t !== o && (s && o !== s && this.handler.dispatchToElement(new Ec(s, e), "dragleave", e.event), o && o !== s && this.handler.dispatchToElement(new Ec(o, e), "dragenter", e.event));
		}
	}, e.prototype._dragEnd = function(e) {
		var t = this._draggingTarget;
		t && (t.dragging = !1), this.handler.dispatchToElement(new Ec(t, e), "dragend", e.event), this._dropTarget && this.handler.dispatchToElement(new Ec(this._dropTarget, e), "drop", e.event), this._draggingTarget = null, this._dropTarget = null;
	}, e;
}(), Oc = function() {
	function e(e) {
		e && (this._$eventProcessor = e);
	}
	return e.prototype.on = function(e, t, n, r) {
		this._$handlers ||= {};
		var i = this._$handlers;
		if (typeof t == "function" && (r = n, n = t, t = null), !n || !e) return this;
		var a = this._$eventProcessor;
		t != null && a && a.normalizeQuery && (t = a.normalizeQuery(t)), i[e] || (i[e] = []);
		for (var o = 0; o < i[e].length; o++) if (i[e][o].h === n) return this;
		var s = {
			h: n,
			query: t,
			ctx: r || this,
			callAtLast: n.zrEventfulCallAtLast
		}, c = i[e].length - 1, l = i[e][c];
		return l && l.callAtLast ? i[e].splice(c, 0, s) : i[e].push(s), this;
	}, e.prototype.isSilent = function(e) {
		var t = this._$handlers;
		return !t || !t[e] || !t[e].length;
	}, e.prototype.off = function(e, t) {
		var n = this._$handlers;
		if (!n) return this;
		if (!e) return this._$handlers = {}, this;
		if (t) {
			if (n[e]) {
				for (var r = [], i = 0, a = n[e].length; i < a; i++) n[e][i].h !== t && r.push(n[e][i]);
				n[e] = r;
			}
			n[e] && n[e].length === 0 && delete n[e];
		} else delete n[e];
		return this;
	}, e.prototype.trigger = function(e) {
		var t = [...arguments].slice(1);
		if (!this._$handlers) return this;
		var n = this._$handlers[e], r = this._$eventProcessor;
		if (n) for (var i = t.length, a = n.length, o = 0; o < a; o++) {
			var s = n[o];
			if (!(r && r.filter && s.query != null && !r.filter(e, s.query))) switch (i) {
				case 0:
					s.h.call(s.ctx);
					break;
				case 1:
					s.h.call(s.ctx, t[0]);
					break;
				case 2:
					s.h.call(s.ctx, t[0], t[1]);
					break;
				default: s.h.apply(s.ctx, t);
			}
		}
		return r && r.afterTrigger && r.afterTrigger(e), this;
	}, e.prototype.triggerWithContext = function(e) {
		var t = [...arguments].slice(1);
		if (!this._$handlers) return this;
		var n = this._$handlers[e], r = this._$eventProcessor;
		if (n) for (var i = t.length, a = t[i - 1], o = n.length, s = 0; s < o; s++) {
			var c = n[s];
			if (!(r && r.filter && c.query != null && !r.filter(e, c.query))) switch (i) {
				case 0:
					c.h.call(a);
					break;
				case 1:
					c.h.call(a, t[0]);
					break;
				case 2:
					c.h.call(a, t[0], t[1]);
					break;
				default: c.h.apply(a, t.slice(1, i - 1));
			}
		}
		return r && r.afterTrigger && r.afterTrigger(e), this;
	}, e;
}(), kc = Math.log(2);
function Ac(e, t, n, r, i, a) {
	var o = r + "-" + i, s = e.length;
	if (a.hasOwnProperty(o)) return a[o];
	if (t === 1) {
		var c = Math.round(Math.log((1 << s) - 1 & ~i) / kc);
		return e[n][c];
	}
	for (var l = r | 1 << n, u = n + 1; r & 1 << u;) u++;
	for (var d = 0, f = 0, p = 0; f < s; f++) {
		var m = 1 << f;
		m & i || (d += (p % 2 ? -1 : 1) * e[n][f] * Ac(e, t - 1, u, l, i | m, a), p++);
	}
	return a[o] = d, d;
}
function jc(e, t) {
	var n = [
		[
			e[0],
			e[1],
			1,
			0,
			0,
			0,
			-t[0] * e[0],
			-t[0] * e[1]
		],
		[
			0,
			0,
			0,
			e[0],
			e[1],
			1,
			-t[1] * e[0],
			-t[1] * e[1]
		],
		[
			e[2],
			e[3],
			1,
			0,
			0,
			0,
			-t[2] * e[2],
			-t[2] * e[3]
		],
		[
			0,
			0,
			0,
			e[2],
			e[3],
			1,
			-t[3] * e[2],
			-t[3] * e[3]
		],
		[
			e[4],
			e[5],
			1,
			0,
			0,
			0,
			-t[4] * e[4],
			-t[4] * e[5]
		],
		[
			0,
			0,
			0,
			e[4],
			e[5],
			1,
			-t[5] * e[4],
			-t[5] * e[5]
		],
		[
			e[6],
			e[7],
			1,
			0,
			0,
			0,
			-t[6] * e[6],
			-t[6] * e[7]
		],
		[
			0,
			0,
			0,
			e[6],
			e[7],
			1,
			-t[7] * e[6],
			-t[7] * e[7]
		]
	], r = {}, i = Ac(n, 8, 0, 0, 0, r);
	if (i !== 0) {
		for (var a = [], o = 0; o < 8; o++) for (var s = 0; s < 8; s++) a[s] ?? (a[s] = 0), a[s] += ((o + s) % 2 ? -1 : 1) * Ac(n, 7, +(o === 0), 1 << o, 1 << s, r) / i * t[o];
		return function(e, t, n) {
			var r = t * a[6] + n * a[7] + 1;
			e[0] = (t * a[0] + n * a[1] + a[2]) / r, e[1] = (t * a[3] + n * a[4] + a[5]) / r;
		};
	}
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/core/dom.js
var Mc = "___zrEVENTSAVED", Nc = [];
function Pc(e, t, n, r, i) {
	return Ic(Nc, t, r, i, !0) && Ic(e, n, Nc[0], Nc[1]);
}
function Fc(e, t) {
	e && n(e), t && n(t);
	function n(e) {
		var t = e[Mc];
		t && (t.clearMarkers && t.clearMarkers(), delete e[Mc]);
	}
}
function Ic(e, t, n, r, i) {
	if (t.getBoundingClientRect && Zo.domSupported && !zc(t)) {
		var a = t[Mc] || (t[Mc] = {}), o = Rc(Lc(t, a), a, i);
		if (o) return o(e, n, r), !0;
	}
	return !1;
}
function Lc(e, t) {
	var n = t.markers;
	if (n) return n;
	n = t.markers = [];
	for (var r = ["left", "right"], i = ["top", "bottom"], a = 0; a < 4; a++) {
		var o = document.createElement("div"), s = o.style, c = a % 2, l = (a >> 1) % 2;
		s.cssText = [
			"position: absolute",
			"visibility: hidden",
			"padding: 0",
			"margin: 0",
			"border-width: 0",
			"user-select: none",
			"width:0",
			"height:0",
			r[c] + ":0",
			i[l] + ":0",
			r[1 - c] + ":auto",
			i[1 - l] + ":auto",
			""
		].join("!important;"), e.appendChild(o), n.push(o);
	}
	return t.clearMarkers = function() {
		U(n, function(e) {
			e.parentNode && e.parentNode.removeChild(e);
		});
	}, n;
}
function Rc(e, t, n) {
	for (var r = n ? "invTrans" : "trans", i = t[r], a = t.srcCoords, o = [], s = [], c = !0, l = 0; l < 4; l++) {
		var u = e[l].getBoundingClientRect(), d = 2 * l, f = u.left, p = u.top;
		o.push(f, p), c = c && a && f === a[d] && p === a[d + 1], s.push(e[l].offsetLeft, e[l].offsetTop);
	}
	return c && i ? i : (t.srcCoords = o, t[r] = n ? jc(s, o) : jc(o, s));
}
function zc(e) {
	return e.nodeName.toUpperCase() === "CANVAS";
}
var Bc = /([&<>"'])/g, Vc = {
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;",
	"'": "&#39;"
};
function Hc(e) {
	return e == null ? "" : (e + "").replace(Bc, function(e, t) {
		return Vc[t];
	});
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/core/event.js
var Uc = /^(?:mouse|pointer|contextmenu|drag|drop)|click/, Wc = [], Gc = Zo.browser.firefox && +Zo.browser.version.split(".")[0] < 39;
function Kc(e, t, n, r) {
	return n ||= {}, r ? qc(e, t, n) : Gc && t.layerX != null && t.layerX !== t.offsetX ? (n.zrX = t.layerX, n.zrY = t.layerY) : t.offsetX == null ? qc(e, t, n) : (n.zrX = t.offsetX, n.zrY = t.offsetY), n;
}
function qc(e, t, n) {
	if (Zo.domSupported && e.getBoundingClientRect) {
		var r = t.clientX, i = t.clientY;
		if (zc(e)) {
			var a = e.getBoundingClientRect();
			n.zrX = r - a.left, n.zrY = i - a.top;
			return;
		}
		if (Ic(Wc, e, r, i)) {
			n.zrX = Wc[0], n.zrY = Wc[1];
			return;
		}
	}
	n.zrX = n.zrY = 0;
}
function Jc(e) {
	return e || window.event;
}
function Yc(e, t, n) {
	if (t = Jc(t), t.zrX != null) return t;
	var r = t.type;
	if (r && r.indexOf("touch") >= 0) {
		var i = r === "touchend" ? t.changedTouches[0] : t.targetTouches[0];
		i && Kc(e, i, t, n);
	} else {
		Kc(e, t, t, n);
		var a = Xc(t);
		t.zrDelta = a ? a / 120 : -(t.detail || 0) / 3;
	}
	var o = t.button;
	return t.which == null && o !== void 0 && Uc.test(t.type) && (t.which = o & 1 ? 1 : o & 2 ? 3 : o & 4 ? 2 : 0), t;
}
function Xc(e) {
	var t = e.wheelDelta;
	if (t) return t;
	var n = e.deltaX, r = e.deltaY;
	if (n == null || r == null) return t;
	var i = Math.abs(r === 0 ? n : r), a = r > 0 ? -1 : r < 0 ? 1 : n > 0 ? -1 : 1;
	return 3 * i * a;
}
function Zc(e, t, n, r) {
	e.addEventListener(t, n, r);
}
function Qc(e, t, n, r) {
	e.removeEventListener(t, n, r);
}
var $c = function(e) {
	e.preventDefault(), e.stopPropagation(), e.cancelBubble = !0;
}, el = function() {
	function e() {
		this._track = [];
	}
	return e.prototype.recognize = function(e, t, n) {
		return this._doTrack(e, t, n), this._recognize(e);
	}, e.prototype.clear = function() {
		return this._track.length = 0, this;
	}, e.prototype._doTrack = function(e, t, n) {
		var r = e.touches;
		if (r) {
			for (var i = {
				points: [],
				touches: [],
				target: t,
				event: e
			}, a = 0, o = r.length; a < o; a++) {
				var s = r[a], c = Kc(n, s, {});
				i.points.push([c.zrX, c.zrY]), i.touches.push(s);
			}
			this._track.push(i);
		}
	}, e.prototype._recognize = function(e) {
		for (var t in rl) if (rl.hasOwnProperty(t)) {
			var n = rl[t](this._track, e);
			if (n) return n;
		}
	}, e;
}();
function tl(e) {
	var t = e[1][0] - e[0][0], n = e[1][1] - e[0][1];
	return Math.sqrt(t * t + n * n);
}
function nl(e) {
	return [(e[0][0] + e[1][0]) / 2, (e[0][1] + e[1][1]) / 2];
}
var rl = { pinch: function(e, t) {
	var n = e.length;
	if (n) {
		var r = (e[n - 1] || {}).points, i = (e[n - 2] || {}).points || r;
		if (i && i.length > 1 && r && r.length > 1) {
			var a = tl(r) / tl(i);
			!isFinite(a) && (a = 1), t.pinchScale = a;
			var o = nl(r);
			return t.pinchX = o[0], t.pinchY = o[1], {
				type: "pinch",
				target: e[0].target,
				event: t
			};
		}
	}
} };
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/core/matrix.js
function il() {
	return [
		1,
		0,
		0,
		1,
		0,
		0
	];
}
function al(e) {
	return e[0] = 1, e[1] = 0, e[2] = 0, e[3] = 1, e[4] = 0, e[5] = 0, e;
}
function ol(e, t) {
	return e[0] = t[0], e[1] = t[1], e[2] = t[2], e[3] = t[3], e[4] = t[4], e[5] = t[5], e;
}
function sl(e, t, n) {
	var r = t[0] * n[0] + t[2] * n[1], i = t[1] * n[0] + t[3] * n[1], a = t[0] * n[2] + t[2] * n[3], o = t[1] * n[2] + t[3] * n[3], s = t[0] * n[4] + t[2] * n[5] + t[4], c = t[1] * n[4] + t[3] * n[5] + t[5];
	return e[0] = r, e[1] = i, e[2] = a, e[3] = o, e[4] = s, e[5] = c, e;
}
function cl(e, t, n) {
	return e[0] = t[0], e[1] = t[1], e[2] = t[2], e[3] = t[3], e[4] = t[4] + n[0], e[5] = t[5] + n[1], e;
}
function ll(e, t, n, r) {
	r === void 0 && (r = [0, 0]);
	var i = t[0], a = t[2], o = t[4], s = t[1], c = t[3], l = t[5], u = Math.sin(n), d = Math.cos(n);
	return e[0] = i * d + s * u, e[1] = -i * u + s * d, e[2] = a * d + c * u, e[3] = -a * u + d * c, e[4] = d * (o - r[0]) + u * (l - r[1]) + r[0], e[5] = d * (l - r[1]) - u * (o - r[0]) + r[1], e;
}
function ul(e, t, n) {
	var r = n[0], i = n[1];
	return e[0] = t[0] * r, e[1] = t[1] * i, e[2] = t[2] * r, e[3] = t[3] * i, e[4] = t[4] * r, e[5] = t[5] * i, e;
}
function dl(e, t) {
	var n = t[0], r = t[2], i = t[4], a = t[1], o = t[3], s = t[5], c = n * o - a * r;
	return c ? (c = 1 / c, e[0] = o * c, e[1] = -a * c, e[2] = -r * c, e[3] = n * c, e[4] = (r * s - o * i) * c, e[5] = (a * i - n * s) * c, e) : null;
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/core/Point.js
var fl = function() {
	function e(e, t) {
		this.x = e || 0, this.y = t || 0;
	}
	return e.prototype.copy = function(e) {
		return this.x = e.x, this.y = e.y, this;
	}, e.prototype.clone = function() {
		return new e(this.x, this.y);
	}, e.prototype.set = function(e, t) {
		return this.x = e, this.y = t, this;
	}, e.prototype.equal = function(e) {
		return e.x === this.x && e.y === this.y;
	}, e.prototype.add = function(e) {
		return this.x += e.x, this.y += e.y, this;
	}, e.prototype.scale = function(e) {
		this.x *= e, this.y *= e;
	}, e.prototype.scaleAndAdd = function(e, t) {
		this.x += e.x * t, this.y += e.y * t;
	}, e.prototype.sub = function(e) {
		return this.x -= e.x, this.y -= e.y, this;
	}, e.prototype.dot = function(e) {
		return this.x * e.x + this.y * e.y;
	}, e.prototype.len = function() {
		return Math.sqrt(this.x * this.x + this.y * this.y);
	}, e.prototype.lenSquare = function() {
		return this.x * this.x + this.y * this.y;
	}, e.prototype.normalize = function() {
		var e = this.len();
		return this.x /= e, this.y /= e, this;
	}, e.prototype.distance = function(e) {
		var t = this.x - e.x, n = this.y - e.y;
		return Math.sqrt(t * t + n * n);
	}, e.prototype.distanceSquare = function(e) {
		var t = this.x - e.x, n = this.y - e.y;
		return t * t + n * n;
	}, e.prototype.negate = function() {
		return this.x = -this.x, this.y = -this.y, this;
	}, e.prototype.transform = function(e) {
		if (e) {
			var t = this.x, n = this.y;
			return this.x = e[0] * t + e[2] * n + e[4], this.y = e[1] * t + e[3] * n + e[5], this;
		}
	}, e.prototype.toArray = function(e) {
		return e[0] = this.x, e[1] = this.y, e;
	}, e.prototype.fromArray = function(e) {
		this.x = e[0], this.y = e[1];
	}, e.set = function(e, t, n) {
		e.x = t, e.y = n;
	}, e.copy = function(e, t) {
		e.x = t.x, e.y = t.y;
	}, e.len = function(e) {
		return Math.sqrt(e.x * e.x + e.y * e.y);
	}, e.lenSquare = function(e) {
		return e.x * e.x + e.y * e.y;
	}, e.dot = function(e, t) {
		return e.x * t.x + e.y * t.y;
	}, e.add = function(e, t, n) {
		e.x = t.x + n.x, e.y = t.y + n.y;
	}, e.sub = function(e, t, n) {
		e.x = t.x - n.x, e.y = t.y - n.y;
	}, e.scale = function(e, t, n) {
		e.x = t.x * n, e.y = t.y * n;
	}, e.scaleAndAdd = function(e, t, n, r) {
		e.x = t.x + n.x * r, e.y = t.y + n.y * r;
	}, e.lerp = function(e, t, n, r) {
		var i = 1 - r;
		e.x = i * t.x + r * n.x, e.y = i * t.y + r * n.y;
	}, e;
}(), pl = Math.min, ml = Math.max, hl = Math.abs, gl = ["x", "y"], _l = ["width", "height"], vl = new fl(), yl = new fl(), bl = new fl(), xl = new fl(), Sl = Nl(), Cl = Sl.minTv, wl = Sl.maxTv, Tl = [0, 0], Z = function() {
	function e(e, t, n, r) {
		El(this, e, t, n, r);
	}
	return e.set = function(e, t, n, r, i) {
		return r < 0 && (t += r, r = -r), i < 0 && (n += i, i = -i), e.x = t, e.y = n, e.width = r, e.height = i, e;
	}, e.prototype.union = function(e) {
		var t = pl(e.x, this.x), n = pl(e.y, this.y);
		this.width = isFinite(this.x) && isFinite(this.width) ? ml(e.x + e.width, this.x + this.width) - t : e.width, this.height = isFinite(this.y) && isFinite(this.height) ? ml(e.y + e.height, this.y + this.height) - n : e.height, this.x = t, this.y = n;
	}, e.prototype.applyTransform = function(t) {
		e.applyTransform(this, this, t);
	}, e.prototype.calculateTransform = function(e) {
		return Ol(il(), this, e);
	}, e.prototype.intersect = function(t, n, r) {
		return e.intersect(this, t, n, r);
	}, e.intersect = function(t, n, r, i) {
		r && fl.set(r, 0, 0);
		var a = i && i.outIntersectRect || null, o = i && i.clamp;
		if (a && (a.x = a.y = a.width = a.height = NaN), !t || !n) return !1;
		t instanceof e || (t = El(kl, t.x, t.y, t.width, t.height)), n instanceof e || (n = El(Al, n.x, n.y, n.width, n.height));
		var s = !!r;
		Sl.reset(i, s);
		var c = Sl.touchThreshold, l = t.x + c, u = t.x + t.width - c, d = t.y + c, f = t.y + t.height - c, p = n.x + c, m = n.x + n.width - c, h = n.y + c, g = n.y + n.height - c;
		if (l > u || d > f || p > m || h > g) return !1;
		var _ = !(u < p || m < l || f < h || g < d);
		return (s || a) && (Tl[0] = Infinity, Tl[1] = 0, Ml(l, u, p, m, 0, s, a, o), Ml(d, f, h, g, 1, s, a, o), s && fl.copy(r, _ ? Sl.useDir ? Sl.dirMinTv : Cl : wl)), _;
	}, e.contain = function(e, t, n) {
		return t >= e.x && t <= e.x + e.width && n >= e.y && n <= e.y + e.height;
	}, e.prototype.contain = function(t, n) {
		return e.contain(this, t, n);
	}, e.prototype.clone = function() {
		return new e(this.x, this.y, this.width, this.height);
	}, e.prototype.copy = function(e) {
		Dl(this, e);
	}, e.prototype.plain = function() {
		return {
			x: this.x,
			y: this.y,
			width: this.width,
			height: this.height
		};
	}, e.prototype.isFinite = function() {
		return isFinite(this.x) && isFinite(this.y) && isFinite(this.width) && isFinite(this.height);
	}, e.prototype.isZero = function() {
		return this.width === 0 || this.height === 0;
	}, e.create = function(t) {
		return new e(t ? t.x : 0, t ? t.y : 0, t ? t.width : 0, t ? t.height : 0);
	}, e.copy = function(e, t) {
		return e.x = t.x, e.y = t.y, e.width = t.width, e.height = t.height, e;
	}, e.applyTransform = function(e, t, n) {
		if (!n) e !== t && Dl(e, t);
		else if (n[1] < 1e-5 && n[1] > -1e-5 && n[2] < 1e-5 && n[2] > -1e-5) {
			var r = n[0], i = n[3], a = n[4], o = n[5];
			e.x = t.x * r + a, e.y = t.y * i + o, e.width = t.width * r, e.height = t.height * i, e.width < 0 && (e.x += e.width, e.width = -e.width), e.height < 0 && (e.y += e.height, e.height = -e.height);
		} else {
			vl.x = bl.x = t.x, vl.y = xl.y = t.y, yl.x = xl.x = t.x + t.width, yl.y = bl.y = t.y + t.height, vl.transform(n), xl.transform(n), yl.transform(n), bl.transform(n), e.x = pl(vl.x, yl.x, bl.x, xl.x), e.y = pl(vl.y, yl.y, bl.y, xl.y);
			var s = ml(vl.x, yl.x, bl.x, xl.x), c = ml(vl.y, yl.y, bl.y, xl.y);
			e.width = s - e.x, e.height = c - e.y;
		}
	}, e.calculateTransform = function(e, t, n) {
		var r = n.width / t.width, i = n.height / t.height;
		return e = al(e || []), cl(e, e, dc(jl, -t.x, -t.y)), ul(e, e, dc(jl, r, i)), cl(e, e, dc(jl, n.x, n.y)), e;
	}, e;
}();
Z.create;
var El = Z.set, Dl = Z.copy, Ol = Z.calculateTransform;
Z.applyTransform, Z.contain;
var kl = new Z(0, 0, 0, 0), Al = new Z(0, 0, 0, 0), jl = [];
function Ml(e, t, n, r, i, a, o, s) {
	var c = hl(t - n), l = hl(r - e), u = pl(c, l), d = gl[i], f = gl[1 - i], p = _l[i];
	t < n || r < e ? c < l ? (a && (wl[d] = -c), s && (o[d] = t, o[p] = 0)) : (a && (wl[d] = l), s && (o[d] = e, o[p] = 0)) : (o && (o[d] = ml(e, n), o[p] = pl(t, r) - o[d]), a && (u < Tl[0] || Sl.useDir) && (Tl[0] = pl(u, Tl[0]), (c < l || !Sl.bidirectional) && (Cl[d] = c, Cl[f] = 0, Sl.useDir && Sl.calcDirMTV()), (c >= l || !Sl.bidirectional) && (Cl[d] = -l, Cl[f] = 0, Sl.useDir && Sl.calcDirMTV())));
}
function Nl() {
	var e = 0, t = new fl(), n = new fl(), r = {
		minTv: new fl(),
		maxTv: new fl(),
		useDir: !1,
		dirMinTv: new fl(),
		touchThreshold: 0,
		bidirectional: !0,
		negativeSize: !1,
		reset: function(i, a) {
			r.touchThreshold = 0, i && i.touchThreshold != null && (r.touchThreshold = ml(0, i.touchThreshold)), r.negativeSize = !1, a && (r.minTv.set(Infinity, Infinity), r.maxTv.set(0, 0), r.useDir = !1, i && i.direction != null && (r.useDir = !0, r.dirMinTv.copy(r.minTv), n.copy(r.minTv), e = i.direction, r.bidirectional = i.bidirectional == null || !!i.bidirectional, r.bidirectional || t.set(Math.cos(e), Math.sin(e))));
		},
		calcDirMTV: function() {
			var a = r.minTv, o = r.dirMinTv, s = a.y * a.y + a.x * a.x, c = Math.sin(e), l = Math.cos(e), u = c * a.y + l * a.x;
			i(u) ? i(a.x) && i(a.y) && o.set(0, 0) : (n.x = s * l / u, n.y = s * c / u, i(n.x) && i(n.y) ? o.set(0, 0) : (r.bidirectional || t.dot(n) > 0) && n.len() < o.len() && o.copy(n));
		}
	};
	function i(e) {
		return hl(e) < 1e-10;
	}
	return r;
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/Handler.js
var Pl = "silent";
function Fl(e, t, n) {
	return {
		type: e,
		event: n,
		target: t.target,
		topTarget: t.topTarget,
		cancelBubble: !1,
		offsetX: n.zrX,
		offsetY: n.zrY,
		gestureEvent: n.gestureEvent,
		pinchX: n.pinchX,
		pinchY: n.pinchY,
		pinchScale: n.pinchScale,
		wheelDelta: n.zrDelta,
		zrByTouch: n.zrByTouch,
		which: n.which,
		stop: Il
	};
}
function Il() {
	$c(this.event);
}
var Ll = function(e) {
	V(t, e);
	function t() {
		var t = e !== null && e.apply(this, arguments) || this;
		return t.handler = null, t;
	}
	return t.prototype.dispose = function() {}, t.prototype.setCursor = function() {}, t;
}(Oc), Rl = function() {
	function e(e, t) {
		this.x = e, this.y = t;
	}
	return e;
}(), zl = [
	"click",
	"dblclick",
	"mousewheel",
	"mouseout",
	"mouseup",
	"mousedown",
	"mousemove",
	"contextmenu"
], Bl = new Z(0, 0, 0, 0), Vl = function(e) {
	V(t, e);
	function t(t, n, r, i, a) {
		var o = e.call(this) || this;
		return o._hovered = new Rl(0, 0), o.storage = t, o.painter = n, o.painterRoot = i, o._pointerSize = a, r ||= new Ll(), o.proxy = null, o.setHandlerProxy(r), o._draggingMgr = new Dc(o), o;
	}
	return t.prototype.setHandlerProxy = function(e) {
		this.proxy && this.proxy.dispose(), e && (U(zl, function(t) {
			e.on && e.on(t, this[t], this);
		}, this), e.handler = this), this.proxy = e;
	}, t.prototype.mousemove = function(e) {
		var t = e.zrX, n = e.zrY, r = Wl(this, t, n), i = this._hovered, a = i.target;
		a && !a.__zr && (i = this.findHover(i.x, i.y), a = i.target);
		var o = this._hovered = r ? new Rl(t, n) : this.findHover(t, n), s = o.target, c = this.proxy;
		c.setCursor && c.setCursor(s ? s.cursor : "default"), a && s !== a && this.dispatchToElement(i, "mouseout", e), this.dispatchToElement(o, "mousemove", e), s && s !== a && this.dispatchToElement(o, "mouseover", e);
	}, t.prototype.mouseout = function(e) {
		var t = e.zrEventControl;
		t !== "only_globalout" && this.dispatchToElement(this._hovered, "mouseout", e), t !== "no_globalout" && this.trigger("globalout", {
			type: "globalout",
			event: e
		});
	}, t.prototype.resize = function() {
		this._hovered = new Rl(0, 0);
	}, t.prototype.dispatch = function(e, t) {
		var n = this[e];
		n && n.call(this, t);
	}, t.prototype.dispose = function() {
		this.proxy.dispose(), this.storage = null, this.proxy = null, this.painter = null;
	}, t.prototype.setCursorStyle = function(e) {
		var t = this.proxy;
		t.setCursor && t.setCursor(e);
	}, t.prototype.dispatchToElement = function(e, t, n) {
		e ||= {};
		var r = e.target;
		if (!(r && r.silent)) {
			for (var i = "on" + t, a = Fl(t, e, n); r && (r[i] && (a.cancelBubble = !!r[i].call(r, a)), r.trigger(t, a), r = r.__hostTarget ? r.__hostTarget : r.parent, !a.cancelBubble););
			a.cancelBubble || (this.trigger(t, a), this.painter && this.painter.eachOtherLayer && this.painter.eachOtherLayer(function(e) {
				typeof e[i] == "function" && e[i].call(e, a), e.trigger && e.trigger(t, a);
			}));
		}
	}, t.prototype.findHover = function(e, t, n) {
		var r = this.storage.getDisplayList(), i = new Rl(e, t);
		if (Ul(r, i, e, t, n), this._pointerSize && !i.target) {
			for (var a = [], o = this._pointerSize, s = o / 2, c = new Z(e - s, t - s, o, o), l = r.length - 1; l >= 0; l--) {
				var u = r[l];
				u === n || u.ignore || u.ignoreCoarsePointer || u.parent && u.parent.ignoreCoarsePointer || (Bl.copy(u.getBoundingRect()), u.transform && Bl.applyTransform(u.transform), Bl.intersect(c) && a.push(u));
			}
			if (a.length) {
				for (var d = 4, f = Math.PI / 12, p = Math.PI * 2, m = 0; m < s; m += d) for (var h = 0; h < p; h += f) if (Ul(a, i, e + m * Math.cos(h), t + m * Math.sin(h), n), i.target) return i;
			}
		}
		return i;
	}, t.prototype.processGesture = function(e, t) {
		this._gestureMgr ||= new el();
		var n = this._gestureMgr;
		t === "start" && n.clear();
		var r = n.recognize(e, this.findHover(e.zrX, e.zrY, null).target, this.proxy.dom);
		if (t === "end" && n.clear(), r) {
			var i = r.type;
			e.gestureEvent = i;
			var a = new Rl();
			a.target = r.target, this.dispatchToElement(a, i, r.event);
		}
	}, t;
}(Oc);
U([
	"click",
	"mousedown",
	"mouseup",
	"mousewheel",
	"dblclick",
	"contextmenu"
], function(e) {
	Vl.prototype[e] = function(t) {
		var n = t.zrX, r = t.zrY, i = Wl(this, n, r), a, o;
		if (e === "mouseup" && i || (a = this.findHover(n, r), o = a.target), e === "mousedown") this._downEl = o, this._downPoint = [t.zrX, t.zrY], this._upEl = o;
		else if (e === "mouseup") this._upEl = o;
		else if (e === "click") {
			if (this._downEl !== this._upEl || !this._downPoint || yc(this._downPoint, [t.zrX, t.zrY]) > 4) return;
			this._downPoint = null;
		}
		this.dispatchToElement(a, e, t);
	};
});
function Hl(e, t, n) {
	if (e[e.rectHover ? "rectContain" : "contain"](t, n)) {
		for (var r = e, i = void 0, a = !1; r;) {
			if (r.ignoreClip && (a = !0), !a) {
				var o = r.getClipPath();
				if (o && !o.contain(t, n)) return !1;
			}
			r.silent && (i = !0);
			var s = r.__hostTarget;
			r = s ? r.ignoreHostSilent ? null : s : r.parent;
		}
		return !i || Pl;
	}
	return !1;
}
function Ul(e, t, n, r, i) {
	for (var a = e.length - 1; a >= 0; a--) {
		var o = e[a], s = void 0;
		if (o !== i && !o.ignore && (s = Hl(o, n, r)) && (!t.topTarget && (t.topTarget = o), s !== Pl)) {
			t.target = o;
			break;
		}
	}
}
function Wl(e, t, n) {
	var r = e.painter;
	return t < 0 || t > r.getWidth() || n < 0 || n > r.getHeight();
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/core/timsort.js
var Gl = 32, Kl = 7;
function ql(e) {
	for (var t = 0; e >= Gl;) t |= e & 1, e >>= 1;
	return e + t;
}
function Jl(e, t, n, r) {
	var i = t + 1;
	if (i === n) return 1;
	if (r(e[i++], e[t]) < 0) {
		for (; i < n && r(e[i], e[i - 1]) < 0;) i++;
		Yl(e, t, i);
	} else for (; i < n && r(e[i], e[i - 1]) >= 0;) i++;
	return i - t;
}
function Yl(e, t, n) {
	for (n--; t < n;) {
		var r = e[t];
		e[t++] = e[n], e[n--] = r;
	}
}
function Xl(e, t, n, r, i) {
	for (r === t && r++; r < n; r++) {
		for (var a = e[r], o = t, s = r, c; o < s;) c = o + s >>> 1, i(a, e[c]) < 0 ? s = c : o = c + 1;
		var l = r - o;
		switch (l) {
			case 3: e[o + 3] = e[o + 2];
			case 2: e[o + 2] = e[o + 1];
			case 1:
				e[o + 1] = e[o];
				break;
			default: for (; l > 0;) e[o + l] = e[o + l - 1], l--;
		}
		e[o] = a;
	}
}
function Zl(e, t, n, r, i, a) {
	var o = 0, s = 0, c = 1;
	if (a(e, t[n + i]) > 0) {
		for (s = r - i; c < s && a(e, t[n + i + c]) > 0;) o = c, c = (c << 1) + 1, c <= 0 && (c = s);
		c > s && (c = s), o += i, c += i;
	} else {
		for (s = i + 1; c < s && a(e, t[n + i - c]) <= 0;) o = c, c = (c << 1) + 1, c <= 0 && (c = s);
		c > s && (c = s);
		var l = o;
		o = i - c, c = i - l;
	}
	for (o++; o < c;) {
		var u = o + (c - o >>> 1);
		a(e, t[n + u]) > 0 ? o = u + 1 : c = u;
	}
	return c;
}
function Ql(e, t, n, r, i, a) {
	var o = 0, s = 0, c = 1;
	if (a(e, t[n + i]) < 0) {
		for (s = i + 1; c < s && a(e, t[n + i - c]) < 0;) o = c, c = (c << 1) + 1, c <= 0 && (c = s);
		c > s && (c = s);
		var l = o;
		o = i - c, c = i - l;
	} else {
		for (s = r - i; c < s && a(e, t[n + i + c]) >= 0;) o = c, c = (c << 1) + 1, c <= 0 && (c = s);
		c > s && (c = s), o += i, c += i;
	}
	for (o++; o < c;) {
		var u = o + (c - o >>> 1);
		a(e, t[n + u]) < 0 ? c = u : o = u + 1;
	}
	return c;
}
function $l(e, t) {
	var n = Kl, r, i, a = 0, o = [];
	r = [], i = [];
	function s(e, t) {
		r[a] = e, i[a] = t, a += 1;
	}
	function c() {
		for (; a > 1;) {
			var e = a - 2;
			if (e >= 1 && i[e - 1] <= i[e] + i[e + 1] || e >= 2 && i[e - 2] <= i[e] + i[e - 1]) i[e - 1] < i[e + 1] && e--;
			else if (i[e] > i[e + 1]) break;
			u(e);
		}
	}
	function l() {
		for (; a > 1;) {
			var e = a - 2;
			e > 0 && i[e - 1] < i[e + 1] && e--, u(e);
		}
	}
	function u(n) {
		var o = r[n], s = i[n], c = r[n + 1], l = i[n + 1];
		i[n] = s + l, n === a - 3 && (r[n + 1] = r[n + 2], i[n + 1] = i[n + 2]), a--;
		var u = Ql(e[c], e, o, s, 0, t);
		o += u, s -= u, s !== 0 && (l = Zl(e[o + s - 1], e, c, l, l - 1, t), l !== 0 && (s <= l ? d(o, s, c, l) : f(o, s, c, l)));
	}
	function d(r, i, a, s) {
		var c = 0;
		for (c = 0; c < i; c++) o[c] = e[r + c];
		var l = 0, u = a, d = r;
		if (e[d++] = e[u++], --s === 0) for (c = 0; c < i; c++) e[d + c] = o[l + c];
		else if (i === 1) {
			for (c = 0; c < s; c++) e[d + c] = e[u + c];
			e[d + s] = o[l];
		} else {
			for (var f = n, p, m, h;;) {
				p = 0, m = 0, h = !1;
				do
					if (t(e[u], o[l]) < 0) {
						if (e[d++] = e[u++], m++, p = 0, --s === 0) {
							h = !0;
							break;
						}
					} else if (e[d++] = o[l++], p++, m = 0, --i === 1) {
						h = !0;
						break;
					}
				while ((p | m) < f);
				if (h) break;
				do {
					if (p = Ql(e[u], o, l, i, 0, t), p !== 0) {
						for (c = 0; c < p; c++) e[d + c] = o[l + c];
						if (d += p, l += p, i -= p, i <= 1) {
							h = !0;
							break;
						}
					}
					if (e[d++] = e[u++], --s === 0) {
						h = !0;
						break;
					}
					if (m = Zl(o[l], e, u, s, 0, t), m !== 0) {
						for (c = 0; c < m; c++) e[d + c] = e[u + c];
						if (d += m, u += m, s -= m, s === 0) {
							h = !0;
							break;
						}
					}
					if (e[d++] = o[l++], --i === 1) {
						h = !0;
						break;
					}
					f--;
				} while (p >= Kl || m >= Kl);
				if (h) break;
				f < 0 && (f = 0), f += 2;
			}
			if (n = f, n < 1 && (n = 1), i === 1) {
				for (c = 0; c < s; c++) e[d + c] = e[u + c];
				e[d + s] = o[l];
			} else if (i === 0) throw Error();
			else for (c = 0; c < i; c++) e[d + c] = o[l + c];
		}
	}
	function f(r, i, a, s) {
		var c = 0;
		for (c = 0; c < s; c++) o[c] = e[a + c];
		var l = r + i - 1, u = s - 1, d = a + s - 1, f = 0, p = 0;
		if (e[d--] = e[l--], --i === 0) for (f = d - (s - 1), c = 0; c < s; c++) e[f + c] = o[c];
		else if (s === 1) {
			for (d -= i, l -= i, p = d + 1, f = l + 1, c = i - 1; c >= 0; c--) e[p + c] = e[f + c];
			e[d] = o[u];
		} else {
			for (var m = n;;) {
				var h = 0, g = 0, _ = !1;
				do
					if (t(o[u], e[l]) < 0) {
						if (e[d--] = e[l--], h++, g = 0, --i === 0) {
							_ = !0;
							break;
						}
					} else if (e[d--] = o[u--], g++, h = 0, --s === 1) {
						_ = !0;
						break;
					}
				while ((h | g) < m);
				if (_) break;
				do {
					if (h = i - Ql(o[u], e, r, i, i - 1, t), h !== 0) {
						for (d -= h, l -= h, i -= h, p = d + 1, f = l + 1, c = h - 1; c >= 0; c--) e[p + c] = e[f + c];
						if (i === 0) {
							_ = !0;
							break;
						}
					}
					if (e[d--] = o[u--], --s === 1) {
						_ = !0;
						break;
					}
					if (g = s - Zl(e[l], o, 0, s, s - 1, t), g !== 0) {
						for (d -= g, u -= g, s -= g, p = d + 1, f = u + 1, c = 0; c < g; c++) e[p + c] = o[f + c];
						if (s <= 1) {
							_ = !0;
							break;
						}
					}
					if (e[d--] = e[l--], --i === 0) {
						_ = !0;
						break;
					}
					m--;
				} while (h >= Kl || g >= Kl);
				if (_) break;
				m < 0 && (m = 0), m += 2;
			}
			if (n = m, n < 1 && (n = 1), s === 1) {
				for (d -= i, l -= i, p = d + 1, f = l + 1, c = i - 1; c >= 0; c--) e[p + c] = e[f + c];
				e[d] = o[u];
			} else if (s === 0) throw Error();
			else for (f = d - (s - 1), c = 0; c < s; c++) e[f + c] = o[c];
		}
	}
	return {
		mergeRuns: c,
		forceMergeRuns: l,
		pushRun: s
	};
}
function eu(e, t, n, r) {
	n ||= 0, r ||= e.length;
	var i = r - n;
	if (!(i < 2)) {
		var a = 0;
		if (i < Gl) a = Jl(e, n, r, t), Xl(e, n, r, n + a, t);
		else {
			var o = $l(e, t), s = ql(i);
			do {
				if (a = Jl(e, n, r, t), a < s) {
					var c = i;
					c > s && (c = s), Xl(e, n, n + c, n + a, t), a = c;
				}
				o.pushRun(n, a), o.mergeRuns(), i -= a, n += a;
			} while (i !== 0);
			o.forceMergeRuns();
		}
	}
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/Storage.js
var tu = !1;
function nu() {
	tu || (tu = !0, console.warn("z / z2 / zlevel of displayable is invalid, which may cause unexpected errors"));
}
function ru(e, t) {
	return e.zlevel === t.zlevel ? e.z === t.z ? e.z2 - t.z2 : e.z - t.z : e.zlevel - t.zlevel;
}
var iu = function() {
	function e() {
		this._roots = [], this._displayList = [], this._displayListLen = 0, this.displayableSortFunc = ru;
	}
	return e.prototype.traverse = function(e, t) {
		for (var n = 0; n < this._roots.length; n++) this._roots[n].traverse(e, t);
	}, e.prototype.getDisplayList = function(e, t) {
		t ||= !1;
		var n = this._displayList;
		return (e || !n.length) && this.updateDisplayList(t), n;
	}, e.prototype.updateDisplayList = function(e) {
		this._displayListLen = 0;
		for (var t = this._roots, n = this._displayList, r = 0, i = t.length; r < i; r++) this._updateAndAddDisplayable(t[r], null, e);
		n.length = this._displayListLen, eu(n, ru);
	}, e.prototype._updateAndAddDisplayable = function(e, t, n) {
		if (!e.ignore || n) {
			e.beforeUpdate(), e.update(), e.afterUpdate();
			var r = e.getClipPath(), i = t && t.length, a = 0, o = e.__clipPaths;
			if (!e.ignoreClip && (i || r)) {
				if (o ||= e.__clipPaths = [], i) for (var s = 0; s < t.length; s++) o[a++] = t[s];
				for (var c = r, l = e; c;) c.parent = l, c.updateTransform(), o[a++] = c, l = c, c = c.getClipPath();
			}
			if (o && (o.length = a), e.childrenRef) {
				for (var u = e.childrenRef(), d = 0; d < u.length; d++) {
					var f = u[d];
					e.__dirty && (f.__dirty |= 1), this._updateAndAddDisplayable(f, o, n);
				}
				e.__dirty = 0;
			} else {
				var p = e;
				isNaN(p.z) && (nu(), p.z = 0), isNaN(p.z2) && (nu(), p.z2 = 0), isNaN(p.zlevel) && (nu(), p.zlevel = 0), this._displayList[this._displayListLen++] = p;
			}
			var m = e.getDecalElement && e.getDecalElement();
			m && this._updateAndAddDisplayable(m, o, n);
			var h = e.getTextGuideLine();
			h && this._updateAndAddDisplayable(h, o, n);
			var g = e.getTextContent();
			g && this._updateAndAddDisplayable(g, o, n);
		}
	}, e.prototype.addRoot = function(e) {
		e.__zr && e.__zr.storage === this || this._roots.push(e);
	}, e.prototype.delRoot = function(e) {
		if (e instanceof Array) for (var t = 0, n = e.length; t < n; t++) this.delRoot(e[t]);
		else {
			var r = Ts(this._roots, e);
			r >= 0 && this._roots.splice(r, 1);
		}
	}, e.prototype.delAllRoots = function() {
		this._roots = [], this._displayList = [], this._displayListLen = 0;
	}, e.prototype.getRoots = function() {
		return this._roots;
	}, e.prototype.dispose = function() {
		this._displayList = null, this._roots = null;
	}, e;
}(), au = Zo.hasGlobalWindow && (window.requestAnimationFrame && window.requestAnimationFrame.bind(window) || window.msRequestAnimationFrame && window.msRequestAnimationFrame.bind(window) || window.mozRequestAnimationFrame || window.webkitRequestAnimationFrame) || function(e) {
	return setTimeout(e, 16);
}, ou = {
	linear: function(e) {
		return e;
	},
	quadraticIn: function(e) {
		return e * e;
	},
	quadraticOut: function(e) {
		return e * (2 - e);
	},
	quadraticInOut: function(e) {
		return (e *= 2) < 1 ? .5 * e * e : -.5 * (--e * (e - 2) - 1);
	},
	cubicIn: function(e) {
		return e * e * e;
	},
	cubicOut: function(e) {
		return --e * e * e + 1;
	},
	cubicInOut: function(e) {
		return (e *= 2) < 1 ? .5 * e * e * e : .5 * ((e -= 2) * e * e + 2);
	},
	quarticIn: function(e) {
		return e * e * e * e;
	},
	quarticOut: function(e) {
		return 1 - --e * e * e * e;
	},
	quarticInOut: function(e) {
		return (e *= 2) < 1 ? .5 * e * e * e * e : -.5 * ((e -= 2) * e * e * e - 2);
	},
	quinticIn: function(e) {
		return e * e * e * e * e;
	},
	quinticOut: function(e) {
		return --e * e * e * e * e + 1;
	},
	quinticInOut: function(e) {
		return (e *= 2) < 1 ? .5 * e * e * e * e * e : .5 * ((e -= 2) * e * e * e * e + 2);
	},
	sinusoidalIn: function(e) {
		return 1 - Math.cos(e * Math.PI / 2);
	},
	sinusoidalOut: function(e) {
		return Math.sin(e * Math.PI / 2);
	},
	sinusoidalInOut: function(e) {
		return .5 * (1 - Math.cos(Math.PI * e));
	},
	exponentialIn: function(e) {
		return e === 0 ? 0 : 1024 ** (e - 1);
	},
	exponentialOut: function(e) {
		return e === 1 ? 1 : 1 - 2 ** (-10 * e);
	},
	exponentialInOut: function(e) {
		return e === 0 ? 0 : e === 1 ? 1 : (e *= 2) < 1 ? .5 * 1024 ** (e - 1) : .5 * (-(2 ** (-10 * (e - 1))) + 2);
	},
	circularIn: function(e) {
		return 1 - Math.sqrt(1 - e * e);
	},
	circularOut: function(e) {
		return Math.sqrt(1 - --e * e);
	},
	circularInOut: function(e) {
		return (e *= 2) < 1 ? -.5 * (Math.sqrt(1 - e * e) - 1) : .5 * (Math.sqrt(1 - (e -= 2) * e) + 1);
	},
	elasticIn: function(e) {
		var t, n = .1, r = .4;
		return e === 0 ? 0 : e === 1 ? 1 : (!n || n < 1 ? (n = 1, t = r / 4) : t = r * Math.asin(1 / n) / (2 * Math.PI), -(n * 2 ** (10 * --e) * Math.sin((e - t) * (2 * Math.PI) / r)));
	},
	elasticOut: function(e) {
		var t, n = .1, r = .4;
		return e === 0 ? 0 : e === 1 ? 1 : (!n || n < 1 ? (n = 1, t = r / 4) : t = r * Math.asin(1 / n) / (2 * Math.PI), n * 2 ** (-10 * e) * Math.sin((e - t) * (2 * Math.PI) / r) + 1);
	},
	elasticInOut: function(e) {
		var t, n = .1, r = .4;
		return e === 0 ? 0 : e === 1 ? 1 : (!n || n < 1 ? (n = 1, t = r / 4) : t = r * Math.asin(1 / n) / (2 * Math.PI), (e *= 2) < 1 ? -.5 * (n * 2 ** (10 * --e) * Math.sin((e - t) * (2 * Math.PI) / r)) : n * 2 ** (-10 * --e) * Math.sin((e - t) * (2 * Math.PI) / r) * .5 + 1);
	},
	backIn: function(e) {
		var t = 1.70158;
		return e * e * ((t + 1) * e - t);
	},
	backOut: function(e) {
		var t = 1.70158;
		return --e * e * ((t + 1) * e + t) + 1;
	},
	backInOut: function(e) {
		var t = 2.5949095;
		return (e *= 2) < 1 ? .5 * (e * e * ((t + 1) * e - t)) : .5 * ((e -= 2) * e * ((t + 1) * e + t) + 2);
	},
	bounceIn: function(e) {
		return 1 - ou.bounceOut(1 - e);
	},
	bounceOut: function(e) {
		return e < 1 / 2.75 ? 7.5625 * e * e : e < 2 / 2.75 ? 7.5625 * (e -= 1.5 / 2.75) * e + .75 : e < 2.5 / 2.75 ? 7.5625 * (e -= 2.25 / 2.75) * e + .9375 : 7.5625 * (e -= 2.625 / 2.75) * e + .984375;
	},
	bounceInOut: function(e) {
		return e < .5 ? ou.bounceIn(e * 2) * .5 : ou.bounceOut(e * 2 - 1) * .5 + .5;
	}
}, su = Math.pow, cu = Math.sqrt, lu = 1e-8, uu = 1e-4, du = cu(3), fu = 1 / 3, pu = lc(), mu = lc(), hu = lc();
function gu(e) {
	return e > -lu && e < lu;
}
function _u(e) {
	return e > lu || e < -lu;
}
function vu(e, t, n, r, i) {
	var a = 1 - i;
	return a * a * (a * e + 3 * i * t) + i * i * (i * r + 3 * a * n);
}
function yu(e, t, n, r, i) {
	var a = 1 - i;
	return 3 * (((t - e) * a + 2 * (n - t) * i) * a + (r - n) * i * i);
}
function bu(e, t, n, r, i, a) {
	var o = r + 3 * (t - n) - e, s = 3 * (n - t * 2 + e), c = 3 * (t - e), l = e - i, u = s * s - 3 * o * c, d = s * c - 9 * o * l, f = c * c - 3 * s * l, p = 0;
	if (gu(u) && gu(d)) {
		if (gu(s)) a[0] = 0;
		else {
			var m = -c / s;
			m >= 0 && m <= 1 && (a[p++] = m);
		}
	} else {
		var h = d * d - 4 * u * f;
		if (gu(h)) {
			var g = d / u, m = -s / o + g, _ = -g / 2;
			m >= 0 && m <= 1 && (a[p++] = m), _ >= 0 && _ <= 1 && (a[p++] = _);
		} else if (h > 0) {
			var v = cu(h), y = u * s + 1.5 * o * (-d + v), b = u * s + 1.5 * o * (-d - v);
			y = y < 0 ? -su(-y, fu) : su(y, fu), b = b < 0 ? -su(-b, fu) : su(b, fu);
			var m = (-s - (y + b)) / (3 * o);
			m >= 0 && m <= 1 && (a[p++] = m);
		} else {
			var x = (2 * u * s - 3 * o * d) / (2 * cu(u * u * u)), S = Math.acos(x) / 3, C = cu(u), w = Math.cos(S), m = (-s - 2 * C * w) / (3 * o), _ = (-s + C * (w + du * Math.sin(S))) / (3 * o), T = (-s + C * (w - du * Math.sin(S))) / (3 * o);
			m >= 0 && m <= 1 && (a[p++] = m), _ >= 0 && _ <= 1 && (a[p++] = _), T >= 0 && T <= 1 && (a[p++] = T);
		}
	}
	return p;
}
function xu(e, t, n, r, i) {
	var a = 6 * n - 12 * t + 6 * e, o = 9 * t + 3 * r - 3 * e - 9 * n, s = 3 * t - 3 * e, c = 0;
	if (gu(o)) {
		if (_u(a)) {
			var l = -s / a;
			l >= 0 && l <= 1 && (i[c++] = l);
		}
	} else {
		var u = a * a - 4 * o * s;
		if (gu(u)) i[0] = -a / (2 * o);
		else if (u > 0) {
			var d = cu(u), l = (-a + d) / (2 * o), f = (-a - d) / (2 * o);
			l >= 0 && l <= 1 && (i[c++] = l), f >= 0 && f <= 1 && (i[c++] = f);
		}
	}
	return c;
}
function Su(e, t, n, r, i, a) {
	var o = (t - e) * i + e, s = (n - t) * i + t, c = (r - n) * i + n, l = (s - o) * i + o, u = (c - s) * i + s, d = (u - l) * i + l;
	a[0] = e, a[1] = o, a[2] = l, a[3] = d, a[4] = d, a[5] = u, a[6] = c, a[7] = r;
}
function Cu(e, t, n, r, i, a, o, s, c, l, u) {
	var d, f = .005, p = Infinity, m, h, g, _;
	pu[0] = c, pu[1] = l;
	for (var v = 0; v < 1; v += .05) mu[0] = vu(e, n, i, o, v), mu[1] = vu(t, r, a, s, v), g = xc(pu, mu), g < p && (d = v, p = g);
	p = Infinity;
	for (var y = 0; y < 32 && !(f < uu); y++) m = d - f, h = d + f, mu[0] = vu(e, n, i, o, m), mu[1] = vu(t, r, a, s, m), g = xc(mu, pu), m >= 0 && g < p ? (d = m, p = g) : (hu[0] = vu(e, n, i, o, h), hu[1] = vu(t, r, a, s, h), _ = xc(hu, pu), h <= 1 && _ < p ? (d = h, p = _) : f *= .5);
	return u && (u[0] = vu(e, n, i, o, d), u[1] = vu(t, r, a, s, d)), cu(p);
}
function wu(e, t, n, r, i, a, o, s, c) {
	for (var l = e, u = t, d = 0, f = 1 / c, p = 1; p <= c; p++) {
		var m = p * f, h = vu(e, n, i, o, m), g = vu(t, r, a, s, m), _ = h - l, v = g - u;
		d += Math.sqrt(_ * _ + v * v), l = h, u = g;
	}
	return d;
}
function Tu(e, t, n, r) {
	var i = 1 - r;
	return i * (i * e + 2 * r * t) + r * r * n;
}
function Eu(e, t, n, r) {
	return 2 * ((1 - r) * (t - e) + r * (n - t));
}
function Du(e, t, n, r, i) {
	var a = e - 2 * t + n, o = 2 * (t - e), s = e - r, c = 0;
	if (gu(a)) {
		if (_u(o)) {
			var l = -s / o;
			l >= 0 && l <= 1 && (i[c++] = l);
		}
	} else {
		var u = o * o - 4 * a * s;
		if (gu(u)) {
			var l = -o / (2 * a);
			l >= 0 && l <= 1 && (i[c++] = l);
		} else if (u > 0) {
			var d = cu(u), l = (-o + d) / (2 * a), f = (-o - d) / (2 * a);
			l >= 0 && l <= 1 && (i[c++] = l), f >= 0 && f <= 1 && (i[c++] = f);
		}
	}
	return c;
}
function Ou(e, t, n) {
	var r = e + n - 2 * t;
	return r === 0 ? .5 : (e - t) / r;
}
function ku(e, t, n, r, i) {
	var a = (t - e) * r + e, o = (n - t) * r + t, s = (o - a) * r + a;
	i[0] = e, i[1] = a, i[2] = s, i[3] = s, i[4] = o, i[5] = n;
}
function Au(e, t, n, r, i, a, o, s, c) {
	var l, u = .005, d = Infinity;
	pu[0] = o, pu[1] = s;
	for (var f = 0; f < 1; f += .05) {
		mu[0] = Tu(e, n, i, f), mu[1] = Tu(t, r, a, f);
		var p = xc(pu, mu);
		p < d && (l = f, d = p);
	}
	d = Infinity;
	for (var m = 0; m < 32 && !(u < uu); m++) {
		var h = l - u, g = l + u;
		mu[0] = Tu(e, n, i, h), mu[1] = Tu(t, r, a, h);
		var p = xc(mu, pu);
		if (h >= 0 && p < d) l = h, d = p;
		else {
			hu[0] = Tu(e, n, i, g), hu[1] = Tu(t, r, a, g);
			var _ = xc(hu, pu);
			g <= 1 && _ < d ? (l = g, d = _) : u *= .5;
		}
	}
	return c && (c[0] = Tu(e, n, i, l), c[1] = Tu(t, r, a, l)), cu(d);
}
function ju(e, t, n, r, i, a, o) {
	for (var s = e, c = t, l = 0, u = 1 / o, d = 1; d <= o; d++) {
		var f = d * u, p = Tu(e, n, i, f), m = Tu(t, r, a, f), h = p - s, g = m - c;
		l += Math.sqrt(h * h + g * g), s = p, c = m;
	}
	return l;
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/animation/cubicEasing.js
var Mu = /cubic-bezier\(([0-9,\.e ]+)\)/;
function Nu(e) {
	var t = e && Mu.exec(e);
	if (t) {
		var n = t[1].split(","), r = +Ys(n[0]), i = +Ys(n[1]), a = +Ys(n[2]), o = +Ys(n[3]);
		if (isNaN(r + i + a + o)) return;
		var s = [];
		return function(e) {
			return e <= 0 ? 0 : e >= 1 ? 1 : bu(0, r, a, 1, e, s) && vu(0, i, o, 1, s[0]);
		};
	}
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/animation/Clip.js
var Pu = function() {
	function e(e) {
		this._inited = !1, this._startTime = 0, this._pausedTime = 0, this._paused = !1, this._life = e.life || 1e3, this._delay = e.delay || 0, this.loop = e.loop || !1, this.onframe = e.onframe || sc, this.ondestroy = e.ondestroy || sc, this.onrestart = e.onrestart || sc, e.easing && this.setEasing(e.easing);
	}
	return e.prototype.step = function(e, t) {
		if (this._inited ||= (this._startTime = e + this._delay, !0), this._paused) this._pausedTime += t;
		else {
			var n = this._life, r = e - this._startTime - this._pausedTime, i = r / n;
			i < 0 && (i = 0), i = Math.min(i, 1);
			var a = this.easingFunc, o = a ? a(i) : i;
			if (this.onframe(o), i === 1) {
				if (this.loop) {
					var s = r % n;
					this._startTime = e - s, this._pausedTime = 0, this.onrestart();
				} else return !0;
			}
			return !1;
		}
	}, e.prototype.pause = function() {
		this._paused = !0;
	}, e.prototype.resume = function() {
		this._paused = !1;
	}, e.prototype.setEasing = function(e) {
		this.easing = e, this.easingFunc = K(e) ? e : ou[e] || Nu(e);
	}, e;
}(), Fu = function() {
	function e(e) {
		this.value = e;
	}
	return e;
}(), Iu = function() {
	function e() {
		this._len = 0;
	}
	return e.prototype.insert = function(e) {
		var t = new Fu(e);
		return this.insertEntry(t), t;
	}, e.prototype.insertEntry = function(e) {
		this.head ? (this.tail.next = e, e.prev = this.tail, e.next = null, this.tail = e) : this.head = this.tail = e, this._len++;
	}, e.prototype.remove = function(e) {
		var t = e.prev, n = e.next;
		t ? t.next = n : this.head = n, n ? n.prev = t : this.tail = t, e.next = e.prev = null, this._len--;
	}, e.prototype.len = function() {
		return this._len;
	}, e.prototype.clear = function() {
		this.head = this.tail = null, this._len = 0;
	}, e;
}(), Lu = function() {
	function e(e) {
		this._list = new Iu(), this._maxSize = 10, this._map = {}, this._maxSize = e;
	}
	return e.prototype.put = function(e, t) {
		var n = this._list, r = this._map, i = null;
		if (r[e] == null) {
			var a = n.len(), o = this._lastRemovedEntry;
			if (a >= this._maxSize && a > 0) {
				var s = n.head;
				n.remove(s), delete r[s.key], i = s.value, this._lastRemovedEntry = s;
			}
			o ? o.value = t : o = new Fu(t), o.key = e, n.insertEntry(o), r[e] = o;
		}
		return i;
	}, e.prototype.get = function(e) {
		var t = this._map[e], n = this._list;
		if (t != null) return t !== n.tail && (n.remove(t), n.insertEntry(t)), t.value;
	}, e.prototype.clear = function() {
		this._list.clear(), this._map = {};
	}, e.prototype.len = function() {
		return this._list.len();
	}, e;
}(), Ru = {
	transparent: [
		0,
		0,
		0,
		0
	],
	aliceblue: [
		240,
		248,
		255,
		1
	],
	antiquewhite: [
		250,
		235,
		215,
		1
	],
	aqua: [
		0,
		255,
		255,
		1
	],
	aquamarine: [
		127,
		255,
		212,
		1
	],
	azure: [
		240,
		255,
		255,
		1
	],
	beige: [
		245,
		245,
		220,
		1
	],
	bisque: [
		255,
		228,
		196,
		1
	],
	black: [
		0,
		0,
		0,
		1
	],
	blanchedalmond: [
		255,
		235,
		205,
		1
	],
	blue: [
		0,
		0,
		255,
		1
	],
	blueviolet: [
		138,
		43,
		226,
		1
	],
	brown: [
		165,
		42,
		42,
		1
	],
	burlywood: [
		222,
		184,
		135,
		1
	],
	cadetblue: [
		95,
		158,
		160,
		1
	],
	chartreuse: [
		127,
		255,
		0,
		1
	],
	chocolate: [
		210,
		105,
		30,
		1
	],
	coral: [
		255,
		127,
		80,
		1
	],
	cornflowerblue: [
		100,
		149,
		237,
		1
	],
	cornsilk: [
		255,
		248,
		220,
		1
	],
	crimson: [
		220,
		20,
		60,
		1
	],
	cyan: [
		0,
		255,
		255,
		1
	],
	darkblue: [
		0,
		0,
		139,
		1
	],
	darkcyan: [
		0,
		139,
		139,
		1
	],
	darkgoldenrod: [
		184,
		134,
		11,
		1
	],
	darkgray: [
		169,
		169,
		169,
		1
	],
	darkgreen: [
		0,
		100,
		0,
		1
	],
	darkgrey: [
		169,
		169,
		169,
		1
	],
	darkkhaki: [
		189,
		183,
		107,
		1
	],
	darkmagenta: [
		139,
		0,
		139,
		1
	],
	darkolivegreen: [
		85,
		107,
		47,
		1
	],
	darkorange: [
		255,
		140,
		0,
		1
	],
	darkorchid: [
		153,
		50,
		204,
		1
	],
	darkred: [
		139,
		0,
		0,
		1
	],
	darksalmon: [
		233,
		150,
		122,
		1
	],
	darkseagreen: [
		143,
		188,
		143,
		1
	],
	darkslateblue: [
		72,
		61,
		139,
		1
	],
	darkslategray: [
		47,
		79,
		79,
		1
	],
	darkslategrey: [
		47,
		79,
		79,
		1
	],
	darkturquoise: [
		0,
		206,
		209,
		1
	],
	darkviolet: [
		148,
		0,
		211,
		1
	],
	deeppink: [
		255,
		20,
		147,
		1
	],
	deepskyblue: [
		0,
		191,
		255,
		1
	],
	dimgray: [
		105,
		105,
		105,
		1
	],
	dimgrey: [
		105,
		105,
		105,
		1
	],
	dodgerblue: [
		30,
		144,
		255,
		1
	],
	firebrick: [
		178,
		34,
		34,
		1
	],
	floralwhite: [
		255,
		250,
		240,
		1
	],
	forestgreen: [
		34,
		139,
		34,
		1
	],
	fuchsia: [
		255,
		0,
		255,
		1
	],
	gainsboro: [
		220,
		220,
		220,
		1
	],
	ghostwhite: [
		248,
		248,
		255,
		1
	],
	gold: [
		255,
		215,
		0,
		1
	],
	goldenrod: [
		218,
		165,
		32,
		1
	],
	gray: [
		128,
		128,
		128,
		1
	],
	green: [
		0,
		128,
		0,
		1
	],
	greenyellow: [
		173,
		255,
		47,
		1
	],
	grey: [
		128,
		128,
		128,
		1
	],
	honeydew: [
		240,
		255,
		240,
		1
	],
	hotpink: [
		255,
		105,
		180,
		1
	],
	indianred: [
		205,
		92,
		92,
		1
	],
	indigo: [
		75,
		0,
		130,
		1
	],
	ivory: [
		255,
		255,
		240,
		1
	],
	khaki: [
		240,
		230,
		140,
		1
	],
	lavender: [
		230,
		230,
		250,
		1
	],
	lavenderblush: [
		255,
		240,
		245,
		1
	],
	lawngreen: [
		124,
		252,
		0,
		1
	],
	lemonchiffon: [
		255,
		250,
		205,
		1
	],
	lightblue: [
		173,
		216,
		230,
		1
	],
	lightcoral: [
		240,
		128,
		128,
		1
	],
	lightcyan: [
		224,
		255,
		255,
		1
	],
	lightgoldenrodyellow: [
		250,
		250,
		210,
		1
	],
	lightgray: [
		211,
		211,
		211,
		1
	],
	lightgreen: [
		144,
		238,
		144,
		1
	],
	lightgrey: [
		211,
		211,
		211,
		1
	],
	lightpink: [
		255,
		182,
		193,
		1
	],
	lightsalmon: [
		255,
		160,
		122,
		1
	],
	lightseagreen: [
		32,
		178,
		170,
		1
	],
	lightskyblue: [
		135,
		206,
		250,
		1
	],
	lightslategray: [
		119,
		136,
		153,
		1
	],
	lightslategrey: [
		119,
		136,
		153,
		1
	],
	lightsteelblue: [
		176,
		196,
		222,
		1
	],
	lightyellow: [
		255,
		255,
		224,
		1
	],
	lime: [
		0,
		255,
		0,
		1
	],
	limegreen: [
		50,
		205,
		50,
		1
	],
	linen: [
		250,
		240,
		230,
		1
	],
	magenta: [
		255,
		0,
		255,
		1
	],
	maroon: [
		128,
		0,
		0,
		1
	],
	mediumaquamarine: [
		102,
		205,
		170,
		1
	],
	mediumblue: [
		0,
		0,
		205,
		1
	],
	mediumorchid: [
		186,
		85,
		211,
		1
	],
	mediumpurple: [
		147,
		112,
		219,
		1
	],
	mediumseagreen: [
		60,
		179,
		113,
		1
	],
	mediumslateblue: [
		123,
		104,
		238,
		1
	],
	mediumspringgreen: [
		0,
		250,
		154,
		1
	],
	mediumturquoise: [
		72,
		209,
		204,
		1
	],
	mediumvioletred: [
		199,
		21,
		133,
		1
	],
	midnightblue: [
		25,
		25,
		112,
		1
	],
	mintcream: [
		245,
		255,
		250,
		1
	],
	mistyrose: [
		255,
		228,
		225,
		1
	],
	moccasin: [
		255,
		228,
		181,
		1
	],
	navajowhite: [
		255,
		222,
		173,
		1
	],
	navy: [
		0,
		0,
		128,
		1
	],
	oldlace: [
		253,
		245,
		230,
		1
	],
	olive: [
		128,
		128,
		0,
		1
	],
	olivedrab: [
		107,
		142,
		35,
		1
	],
	orange: [
		255,
		165,
		0,
		1
	],
	orangered: [
		255,
		69,
		0,
		1
	],
	orchid: [
		218,
		112,
		214,
		1
	],
	palegoldenrod: [
		238,
		232,
		170,
		1
	],
	palegreen: [
		152,
		251,
		152,
		1
	],
	paleturquoise: [
		175,
		238,
		238,
		1
	],
	palevioletred: [
		219,
		112,
		147,
		1
	],
	papayawhip: [
		255,
		239,
		213,
		1
	],
	peachpuff: [
		255,
		218,
		185,
		1
	],
	peru: [
		205,
		133,
		63,
		1
	],
	pink: [
		255,
		192,
		203,
		1
	],
	plum: [
		221,
		160,
		221,
		1
	],
	powderblue: [
		176,
		224,
		230,
		1
	],
	purple: [
		128,
		0,
		128,
		1
	],
	red: [
		255,
		0,
		0,
		1
	],
	rosybrown: [
		188,
		143,
		143,
		1
	],
	royalblue: [
		65,
		105,
		225,
		1
	],
	saddlebrown: [
		139,
		69,
		19,
		1
	],
	salmon: [
		250,
		128,
		114,
		1
	],
	sandybrown: [
		244,
		164,
		96,
		1
	],
	seagreen: [
		46,
		139,
		87,
		1
	],
	seashell: [
		255,
		245,
		238,
		1
	],
	sienna: [
		160,
		82,
		45,
		1
	],
	silver: [
		192,
		192,
		192,
		1
	],
	skyblue: [
		135,
		206,
		235,
		1
	],
	slateblue: [
		106,
		90,
		205,
		1
	],
	slategray: [
		112,
		128,
		144,
		1
	],
	slategrey: [
		112,
		128,
		144,
		1
	],
	snow: [
		255,
		250,
		250,
		1
	],
	springgreen: [
		0,
		255,
		127,
		1
	],
	steelblue: [
		70,
		130,
		180,
		1
	],
	tan: [
		210,
		180,
		140,
		1
	],
	teal: [
		0,
		128,
		128,
		1
	],
	thistle: [
		216,
		191,
		216,
		1
	],
	tomato: [
		255,
		99,
		71,
		1
	],
	turquoise: [
		64,
		224,
		208,
		1
	],
	violet: [
		238,
		130,
		238,
		1
	],
	wheat: [
		245,
		222,
		179,
		1
	],
	white: [
		255,
		255,
		255,
		1
	],
	whitesmoke: [
		245,
		245,
		245,
		1
	],
	yellow: [
		255,
		255,
		0,
		1
	],
	yellowgreen: [
		154,
		205,
		50,
		1
	]
};
function zu(e) {
	return e = Math.round(e), e < 0 ? 0 : e > 255 ? 255 : e;
}
function Bu(e) {
	return e = Math.round(e), e < 0 ? 0 : e > 360 ? 360 : e;
}
function Vu(e) {
	return e < 0 ? 0 : e > 1 ? 1 : e;
}
function Hu(e) {
	var t = e;
	return t.length && t.charAt(t.length - 1) === "%" ? zu(parseFloat(t) / 100 * 255) : zu(parseInt(t, 10));
}
function Uu(e) {
	var t = e;
	return t.length && t.charAt(t.length - 1) === "%" ? Vu(parseFloat(t) / 100) : Vu(parseFloat(t));
}
function Wu(e, t, n) {
	return n < 0 ? n += 1 : n > 1 && --n, n * 6 < 1 ? e + (t - e) * n * 6 : n * 2 < 1 ? t : n * 3 < 2 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function Gu(e, t, n) {
	return e + (t - e) * n;
}
function Ku(e, t, n, r, i) {
	return e[0] = t, e[1] = n, e[2] = r, e[3] = i, e;
}
function qu(e, t) {
	return e[0] = t[0], e[1] = t[1], e[2] = t[2], e[3] = t[3], e;
}
var Ju = new Lu(20), Yu = null;
function Xu(e, t) {
	Yu && qu(Yu, t), Yu = Ju.put(e, Yu || t.slice());
}
function Zu(e, t) {
	if (e) {
		t ||= [];
		var n = Ju.get(e);
		if (n) return qu(t, n);
		e += "";
		var r = e.replace(/ /g, "").toLowerCase();
		if (r in Ru) return qu(t, Ru[r]), Xu(e, t), t;
		var i = r.length;
		if (r.charAt(0) === "#") {
			if (i === 4 || i === 5) {
				var a = parseInt(r.slice(1, 4), 16);
				if (!(a >= 0 && a <= 4095)) {
					Ku(t, 0, 0, 0, 1);
					return;
				}
				return Ku(t, (a & 3840) >> 4 | (a & 3840) >> 8, a & 240 | (a & 240) >> 4, a & 15 | (a & 15) << 4, i === 5 ? parseInt(r.slice(4), 16) / 15 : 1), Xu(e, t), t;
			}
			if (i === 7 || i === 9) {
				var a = parseInt(r.slice(1, 7), 16);
				if (!(a >= 0 && a <= 16777215)) {
					Ku(t, 0, 0, 0, 1);
					return;
				}
				return Ku(t, (a & 16711680) >> 16, (a & 65280) >> 8, a & 255, i === 9 ? parseInt(r.slice(7), 16) / 255 : 1), Xu(e, t), t;
			}
		} else {
			var o = r.indexOf("("), s = r.indexOf(")");
			if (o !== -1 && s + 1 === i) {
				var c = r.substr(0, o), l = r.substr(o + 1, s - (o + 1)).split(","), u = 1;
				switch (c) {
					case "rgba":
						if (l.length !== 4) return l.length === 3 ? Ku(t, +l[0], +l[1], +l[2], 1) : Ku(t, 0, 0, 0, 1);
						u = Uu(l.pop());
					case "rgb":
						if (l.length >= 3) return Ku(t, Hu(l[0]), Hu(l[1]), Hu(l[2]), l.length === 3 ? u : Uu(l[3])), Xu(e, t), t;
						Ku(t, 0, 0, 0, 1);
						return;
					case "hsla":
						if (l.length !== 4) {
							Ku(t, 0, 0, 0, 1);
							return;
						}
						return l[3] = Uu(l[3]), Qu(l, t), Xu(e, t), t;
					case "hsl":
						if (l.length !== 3) {
							Ku(t, 0, 0, 0, 1);
							return;
						}
						return Qu(l, t), Xu(e, t), t;
					default: return;
				}
			}
			Ku(t, 0, 0, 0, 1);
		}
	}
}
function Qu(e, t) {
	var n = (parseFloat(e[0]) % 360 + 360) % 360 / 360, r = Uu(e[1]), i = Uu(e[2]), a = i <= .5 ? i * (r + 1) : i + r - i * r, o = i * 2 - a;
	return t ||= [], Ku(t, zu(Wu(o, a, n + 1 / 3) * 255), zu(Wu(o, a, n) * 255), zu(Wu(o, a, n - 1 / 3) * 255), 1), e.length === 4 && (t[3] = e[3]), t;
}
function $u(e) {
	if (e) {
		var t = e[0] / 255, n = e[1] / 255, r = e[2] / 255, i = Math.min(t, n, r), a = Math.max(t, n, r), o = a - i, s = (a + i) / 2, c, l;
		if (o === 0) c = 0, l = 0;
		else {
			l = s < .5 ? o / (a + i) : o / (2 - a - i);
			var u = ((a - t) / 6 + o / 2) / o, d = ((a - n) / 6 + o / 2) / o, f = ((a - r) / 6 + o / 2) / o;
			t === a ? c = f - d : n === a ? c = 1 / 3 + u - f : r === a && (c = 2 / 3 + d - u), c < 0 && (c += 1), c > 1 && --c;
		}
		var p = [
			c * 360,
			l,
			s
		];
		return e[3] != null && p.push(e[3]), p;
	}
}
function ed(e, t) {
	var n = Zu(e);
	if (n) {
		for (var r = 0; r < 3; r++) t < 0 ? n[r] = n[r] * (1 - t) | 0 : n[r] = (255 - n[r]) * t + n[r] | 0, n[r] > 255 ? n[r] = 255 : n[r] < 0 && (n[r] = 0);
		return rd(n, n.length === 4 ? "rgba" : "rgb");
	}
}
function td(e, t, n) {
	if (t && t.length && e >= 0 && e <= 1) {
		var r = e * (t.length - 1), i = Math.floor(r), a = Math.ceil(r), o = Zu(t[i]), s = Zu(t[a]), c = r - i, l = rd([
			zu(Gu(o[0], s[0], c)),
			zu(Gu(o[1], s[1], c)),
			zu(Gu(o[2], s[2], c)),
			Vu(Gu(o[3], s[3], c))
		], "rgba");
		return n ? {
			color: l,
			leftIndex: i,
			rightIndex: a,
			value: r
		} : l;
	}
}
function nd(e, t, n, r) {
	var i = Zu(e);
	if (e) return i = $u(i), t != null && (i[0] = Bu(K(t) ? t(i[0]) : t)), n != null && (i[1] = Uu(K(n) ? n(i[1]) : n)), r != null && (i[2] = Uu(K(r) ? r(i[2]) : r)), rd(Qu(i), "rgba");
}
function rd(e, t) {
	if (e && e.length) {
		var n = e[0] + "," + e[1] + "," + e[2];
		return (t === "rgba" || t === "hsva" || t === "hsla") && (n += "," + e[3]), t + "(" + n + ")";
	}
}
function id(e, t) {
	var n = Zu(e);
	return n ? (.299 * n[0] + .587 * n[1] + .114 * n[2]) * n[3] / 255 + (1 - n[3]) * t : 0;
}
var ad = new Lu(100);
function od(e) {
	if (q(e)) {
		var t = ad.get(e);
		return t || (t = ed(e, -.1), ad.put(e, t)), t;
	}
	if (Vs(e)) {
		var n = H({}, e);
		return n.colorStops = W(e.colorStops, function(e) {
			return {
				offset: e.offset,
				color: ed(e.color, -.1)
			};
		}), n;
	}
	return e;
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/svg/helper.js
function sd(e) {
	return e.type === "linear";
}
function cd(e) {
	return e.type === "radial";
}
(function() {
	return typeof Buffer < "u" && typeof Buffer.from == "function" ? function(e) {
		return Buffer.from(e).toString("base64");
	} : typeof btoa == "function" && typeof unescape == "function" && typeof encodeURIComponent == "function" ? function(e) {
		return btoa(unescape(encodeURIComponent(e)));
	} : function(e) {
		return null;
	};
})();
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/animation/Animator.js
var ld = Array.prototype.slice;
function ud(e, t, n) {
	return (t - e) * n + e;
}
function dd(e, t, n, r) {
	for (var i = t.length, a = 0; a < i; a++) e[a] = ud(t[a], n[a], r);
	return e;
}
function fd(e, t, n, r) {
	for (var i = t.length, a = i && t[0].length, o = 0; o < i; o++) {
		e[o] || (e[o] = []);
		for (var s = 0; s < a; s++) e[o][s] = ud(t[o][s], n[o][s], r);
	}
	return e;
}
function pd(e, t, n, r) {
	for (var i = t.length, a = 0; a < i; a++) e[a] = t[a] + n[a] * r;
	return e;
}
function md(e, t, n, r) {
	for (var i = t.length, a = i && t[0].length, o = 0; o < i; o++) {
		e[o] || (e[o] = []);
		for (var s = 0; s < a; s++) e[o][s] = t[o][s] + n[o][s] * r;
	}
	return e;
}
function hd(e, t) {
	for (var n = e.length, r = t.length, i = n > r ? t : e, a = Math.min(n, r), o = i[a - 1] || {
		color: [
			0,
			0,
			0,
			0
		],
		offset: 0
	}, s = a; s < Math.max(n, r); s++) i.push({
		offset: o.offset,
		color: o.color.slice()
	});
}
function gd(e, t, n) {
	var r = e, i = t;
	if (r.push && i.push) {
		var a = r.length, o = i.length;
		if (a !== o) {
			if (a > o) r.length = o;
			else for (var s = a; s < o; s++) r.push(n === 1 ? i[s] : ld.call(i[s]));
		}
		for (var c = r[0] && r[0].length, s = 0; s < r.length; s++) if (n === 1) isNaN(r[s]) && (r[s] = i[s]);
		else for (var l = 0; l < c; l++) isNaN(r[s][l]) && (r[s][l] = i[s][l]);
	}
}
function _d(e) {
	if (Os(e)) {
		var t = e.length;
		if (Os(e[0])) {
			for (var n = [], r = 0; r < t; r++) n.push(ld.call(e[r]));
			return n;
		}
		return ld.call(e);
	}
	return e;
}
function vd(e) {
	return e[0] = Math.floor(e[0]) || 0, e[1] = Math.floor(e[1]) || 0, e[2] = Math.floor(e[2]) || 0, e[3] = e[3] == null ? 1 : e[3], "rgba(" + e.join(",") + ")";
}
function yd(e) {
	return Os(e && e[0]) ? 2 : 1;
}
var bd = 0, xd = 1, Sd = 2, Cd = 3, wd = 4, Td = 5, Ed = 6;
function Dd(e) {
	return e === wd || e === Td;
}
function Od(e) {
	return e === xd || e === Sd;
}
var kd = [
	0,
	0,
	0,
	0
], Ad = function() {
	function e(e) {
		this.keyframes = [], this.discrete = !1, this._invalid = !1, this._needsSort = !1, this._lastFr = 0, this._lastFrP = 0, this.propName = e;
	}
	return e.prototype.isFinished = function() {
		return this._finished;
	}, e.prototype.setFinished = function() {
		this._finished = !0, this._additiveTrack && this._additiveTrack.setFinished();
	}, e.prototype.needsAnimate = function() {
		return this.keyframes.length >= 1;
	}, e.prototype.getAdditiveTrack = function() {
		return this._additiveTrack;
	}, e.prototype.addKeyframe = function(e, t, n) {
		this._needsSort = !0;
		var r = this.keyframes, i = r.length, a = !1, o = Ed, s = t;
		if (Os(t)) {
			var c = yd(t);
			o = c, (c === 1 && !Ls(t[0]) || c === 2 && !Ls(t[0][0])) && (a = !0);
		} else if (Ls(t) && !Us(t)) o = bd;
		else if (q(t)) {
			if (!isNaN(+t)) o = bd;
			else {
				var l = Zu(t);
				l && (s = l, o = Cd);
			}
		} else if (Vs(t)) {
			var u = H({}, s);
			u.colorStops = W(t.colorStops, function(e) {
				return {
					offset: e.offset,
					color: Zu(e.color)
				};
			}), sd(t) ? o = wd : cd(t) && (o = Td), s = u;
		}
		i === 0 ? this.valType = o : (o !== this.valType || o === Ed) && (a = !0), this.discrete = this.discrete || a;
		var d = {
			time: e,
			value: s,
			rawValue: t,
			percent: 0
		};
		return n && (d.easing = n, d.easingFunc = K(n) ? n : ou[n] || Nu(n)), r.push(d), d;
	}, e.prototype.prepare = function(e, t) {
		var n = this.keyframes;
		this._needsSort && n.sort(function(e, t) {
			return e.time - t.time;
		});
		for (var r = this.valType, i = n.length, a = n[i - 1], o = this.discrete, s = Od(r), c = Dd(r), l = 0; l < i; l++) {
			var u = n[l], d = u.value, f = a.value;
			u.percent = u.time / e, o || (s && l !== i - 1 ? gd(d, f, r) : c && hd(d.colorStops, f.colorStops));
		}
		if (!o && r !== Td && t && this.needsAnimate() && t.needsAnimate() && r === t.valType && !t._finished) {
			this._additiveTrack = t;
			for (var p = n[0].value, l = 0; l < i; l++) r === bd ? n[l].additiveValue = n[l].value - p : r === Cd ? n[l].additiveValue = pd([], n[l].value, p, -1) : Od(r) && (n[l].additiveValue = r === xd ? pd([], n[l].value, p, -1) : md([], n[l].value, p, -1));
		}
	}, e.prototype.step = function(e, t) {
		if (!this._finished) {
			this._additiveTrack && this._additiveTrack._finished && (this._additiveTrack = null);
			var n = this._additiveTrack != null, r = n ? "additiveValue" : "value", i = this.valType, a = this.keyframes, o = a.length, s = this.propName, c = i === Cd, l, u = this._lastFr, d = Math.min, f, p;
			if (o === 1) f = p = a[0];
			else {
				if (t < 0) l = 0;
				else if (t < this._lastFrP) {
					for (l = d(u + 1, o - 1); l >= 0 && !(a[l].percent <= t); l--);
					l = d(l, o - 2);
				} else {
					for (l = u; l < o && !(a[l].percent > t); l++);
					l = d(l - 1, o - 2);
				}
				p = a[l + 1], f = a[l];
			}
			if (f && p) {
				this._lastFr = l, this._lastFrP = t;
				var m = p.percent - f.percent, h = m === 0 ? 1 : d((t - f.percent) / m, 1);
				p.easingFunc && (h = p.easingFunc(h));
				var g = n ? this._additiveValue : c ? kd : e[s];
				if ((Od(i) || c) && !g && (g = this._additiveValue = []), this.discrete) e[s] = h < 1 ? f.rawValue : p.rawValue;
				else if (Od(i)) i === xd ? dd(g, f[r], p[r], h) : fd(g, f[r], p[r], h);
				else if (Dd(i)) {
					var _ = f[r], v = p[r], y = i === wd;
					e[s] = {
						type: y ? "linear" : "radial",
						x: ud(_.x, v.x, h),
						y: ud(_.y, v.y, h),
						colorStops: W(_.colorStops, function(e, t) {
							var n = v.colorStops[t];
							return {
								offset: ud(e.offset, n.offset, h),
								color: vd(dd([], e.color, n.color, h))
							};
						}),
						global: v.global
					}, y ? (e[s].x2 = ud(_.x2, v.x2, h), e[s].y2 = ud(_.y2, v.y2, h)) : e[s].r = ud(_.r, v.r, h);
				} else if (c) dd(g, f[r], p[r], h), n || (e[s] = vd(g));
				else {
					var b = ud(f[r], p[r], h);
					n ? this._additiveValue = b : e[s] = b;
				}
				n && this._addToTarget(e);
			}
		}
	}, e.prototype._addToTarget = function(e) {
		var t = this.valType, n = this.propName, r = this._additiveValue;
		t === bd ? e[n] = e[n] + r : t === Cd ? (Zu(e[n], kd), pd(kd, kd, r, 1), e[n] = vd(kd)) : t === xd ? pd(e[n], e[n], r, 1) : t === Sd && md(e[n], e[n], r, 1);
	}, e;
}(), jd = function() {
	function e(e, t, n, r) {
		this._tracks = {}, this._trackKeys = [], this._maxTime = 0, this._started = 0, this._clip = null, this._target = e, this._loop = t, t && r ? bs("Can' use additive animation on looped animation.") : (this._additiveAnimators = r, this._allowDiscrete = n);
	}
	return e.prototype.getMaxTime = function() {
		return this._maxTime;
	}, e.prototype.getDelay = function() {
		return this._delay;
	}, e.prototype.getLoop = function() {
		return this._loop;
	}, e.prototype.getTarget = function() {
		return this._target;
	}, e.prototype.changeTarget = function(e) {
		this._target = e;
	}, e.prototype.when = function(e, t, n) {
		return this.whenWithKeys(e, t, Ms(t), n);
	}, e.prototype.whenWithKeys = function(e, t, n, r) {
		for (var i = this._tracks, a = 0; a < n.length; a++) {
			var o = n[a], s = i[o];
			if (!s) {
				s = i[o] = new Ad(o);
				var c = void 0, l = this._getAdditiveTrack(o);
				if (l) {
					var u = l.keyframes, d = u[u.length - 1];
					c = d && d.value, l.valType === Cd && c && (c = vd(c));
				} else c = this._target[o];
				if (c == null) continue;
				e > 0 && s.addKeyframe(0, _d(c), r), this._trackKeys.push(o);
			}
			s.addKeyframe(e, _d(t[o]), r);
		}
		return this._maxTime = Math.max(this._maxTime, e), this;
	}, e.prototype.pause = function() {
		this._clip.pause(), this._paused = !0;
	}, e.prototype.resume = function() {
		this._clip.resume(), this._paused = !1;
	}, e.prototype.isPaused = function() {
		return !!this._paused;
	}, e.prototype.duration = function(e) {
		return this._maxTime = e, this._force = !0, this;
	}, e.prototype._doneCallback = function() {
		this._setTracksFinished(), this._clip = null;
		var e = this._doneCbs;
		if (e) for (var t = e.length, n = 0; n < t; n++) e[n].call(this);
	}, e.prototype._abortedCallback = function() {
		this._setTracksFinished();
		var e = this.animation, t = this._abortedCbs;
		if (e && e.removeClip(this._clip), this._clip = null, t) for (var n = 0; n < t.length; n++) t[n].call(this);
	}, e.prototype._setTracksFinished = function() {
		for (var e = this._tracks, t = this._trackKeys, n = 0; n < t.length; n++) e[t[n]].setFinished();
	}, e.prototype._getAdditiveTrack = function(e) {
		var t, n = this._additiveAnimators;
		if (n) for (var r = 0; r < n.length; r++) {
			var i = n[r].getTrack(e);
			i && (t = i);
		}
		return t;
	}, e.prototype.start = function(e) {
		if (!(this._started > 0)) {
			this._started = 1;
			for (var t = this, n = [], r = this._maxTime || 0, i = 0; i < this._trackKeys.length; i++) {
				var a = this._trackKeys[i], o = this._tracks[a], s = this._getAdditiveTrack(a), c = o.keyframes, l = c.length;
				if (o.prepare(r, s), o.needsAnimate()) {
					if (!this._allowDiscrete && o.discrete) {
						var u = c[l - 1];
						u && (t._target[o.propName] = u.rawValue), o.setFinished();
					} else n.push(o);
				}
			}
			if (n.length || this._force) {
				var d = new Pu({
					life: r,
					loop: this._loop,
					delay: this._delay || 0,
					onframe: function(e) {
						t._started = 2;
						var r = t._additiveAnimators;
						if (r) {
							for (var i = !1, a = 0; a < r.length; a++) if (r[a]._clip) {
								i = !0;
								break;
							}
							i || (t._additiveAnimators = null);
						}
						for (var a = 0; a < n.length; a++) n[a].step(t._target, e);
						var o = t._onframeCbs;
						if (o) for (var a = 0; a < o.length; a++) o[a](t._target, e);
					},
					ondestroy: function() {
						t._doneCallback();
					}
				});
				this._clip = d, this.animation && this.animation.addClip(d), e && d.setEasing(e);
			} else this._doneCallback();
			return this;
		}
	}, e.prototype.stop = function(e) {
		if (this._clip) {
			var t = this._clip;
			e && t.onframe(1), this._abortedCallback();
		}
	}, e.prototype.delay = function(e) {
		return this._delay = e, this;
	}, e.prototype.during = function(e) {
		return e && (this._onframeCbs ||= [], this._onframeCbs.push(e)), this;
	}, e.prototype.done = function(e) {
		return e && (this._doneCbs ||= [], this._doneCbs.push(e)), this;
	}, e.prototype.aborted = function(e) {
		return e && (this._abortedCbs ||= [], this._abortedCbs.push(e)), this;
	}, e.prototype.getClip = function() {
		return this._clip;
	}, e.prototype.getTrack = function(e) {
		return this._tracks[e];
	}, e.prototype.getTracks = function() {
		var e = this;
		return W(this._trackKeys, function(t) {
			return e._tracks[t];
		});
	}, e.prototype.stopTracks = function(e, t) {
		if (!e.length || !this._clip) return !0;
		for (var n = this._tracks, r = this._trackKeys, i = 0; i < e.length; i++) {
			var a = n[e[i]];
			a && !a.isFinished() && (t ? a.step(this._target, 1) : this._started === 1 && a.step(this._target, 0), a.setFinished());
		}
		for (var o = !0, i = 0; i < r.length; i++) if (!n[r[i]].isFinished()) {
			o = !1;
			break;
		}
		return o && this._abortedCallback(), o;
	}, e.prototype.saveTo = function(e, t, n) {
		if (e) {
			t ||= this._trackKeys;
			for (var r = 0; r < t.length; r++) {
				var i = t[r], a = this._tracks[i];
				if (a && !a.isFinished()) {
					var o = a.keyframes, s = o[n ? 0 : o.length - 1];
					s && (e[i] = _d(s.rawValue));
				}
			}
		}
	}, e.prototype.__changeFinalValue = function(e, t) {
		t ||= Ms(e);
		for (var n = 0; n < t.length; n++) {
			var r = t[n], i = this._tracks[r];
			if (i) {
				var a = i.keyframes;
				if (a.length > 1) {
					var o = a.pop();
					i.addKeyframe(o.time, e[r]), i.prepare(this._maxTime, i.getAdditiveTrack());
				}
			}
		}
	}, e;
}();
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/animation/Animation.js
function Md() {
	return (/* @__PURE__ */ new Date()).getTime();
}
var Nd = function(e) {
	V(t, e);
	function t(t) {
		var n = e.call(this) || this;
		return n._running = !1, n._time = 0, n._pausedTime = 0, n._pauseStart = 0, n._paused = !1, t ||= {}, n.stage = t.stage || {}, n;
	}
	return t.prototype.addClip = function(e) {
		e.animation && this.removeClip(e), this._head ? (this._tail.next = e, e.prev = this._tail, e.next = null, this._tail = e) : this._head = this._tail = e, e.animation = this;
	}, t.prototype.addAnimator = function(e) {
		e.animation = this;
		var t = e.getClip();
		t && this.addClip(t);
	}, t.prototype.removeClip = function(e) {
		if (e.animation) {
			var t = e.prev, n = e.next;
			t ? t.next = n : this._head = n, n ? n.prev = t : this._tail = t, e.next = e.prev = e.animation = null;
		}
	}, t.prototype.removeAnimator = function(e) {
		var t = e.getClip();
		t && this.removeClip(t), e.animation = null;
	}, t.prototype.update = function(e) {
		for (var t = Md() - this._pausedTime, n = t - this._time, r = this._head; r;) {
			var i = r.next;
			r.step(t, n) && (r.ondestroy(), this.removeClip(r)), r = i;
		}
		this._time = t, e || (this.trigger("frame", n), this.stage.update && this.stage.update());
	}, t.prototype._startLoop = function() {
		var e = this;
		this._running = !0;
		function t() {
			e._running && (au(t), !e._paused && e.update());
		}
		au(t);
	}, t.prototype.start = function() {
		this._running || (this._time = Md(), this._pausedTime = 0, this._startLoop());
	}, t.prototype.stop = function() {
		this._running = !1;
	}, t.prototype.pause = function() {
		this._paused ||= (this._pauseStart = Md(), !0);
	}, t.prototype.resume = function() {
		this._paused &&= (this._pausedTime += Md() - this._pauseStart, !1);
	}, t.prototype.clear = function() {
		for (var e = this._head; e;) {
			var t = e.next;
			e.prev = e.next = e.animation = null, e = t;
		}
		this._head = this._tail = null;
	}, t.prototype.isFinished = function() {
		return this._head == null;
	}, t.prototype.animate = function(e, t) {
		t ||= {}, this.start();
		var n = new jd(e, t.loop);
		return this.addAnimator(n), n;
	}, t;
}(Oc), Pd = 300, Fd = Zo.domSupported, Id = (function() {
	var e = [
		"click",
		"dblclick",
		"mousewheel",
		"wheel",
		"mouseout",
		"mouseup",
		"mousedown",
		"mousemove",
		"contextmenu"
	], t = [
		"touchstart",
		"touchend",
		"touchmove"
	], n = {
		pointerdown: 1,
		pointerup: 1,
		pointermove: 1,
		pointerout: 1
	};
	return {
		mouse: e,
		touch: t,
		pointer: W(e, function(e) {
			var t = e.replace("mouse", "pointer");
			return n.hasOwnProperty(t) ? t : e;
		})
	};
})(), Ld = {
	mouse: ["mousemove", "mouseup"],
	pointer: ["pointermove", "pointerup"]
}, Rd = !1;
function zd(e) {
	var t = e.pointerType;
	return t === "pen" || t === "touch";
}
function Bd(e) {
	e.touching = !0, e.touchTimer != null && (clearTimeout(e.touchTimer), e.touchTimer = null), e.touchTimer = setTimeout(function() {
		e.touching = !1, e.touchTimer = null;
	}, 700);
}
function Vd(e) {
	e && (e.zrByTouch = !0);
}
function Hd(e, t) {
	return Yc(e.dom, new Wd(e, t), !0);
}
function Ud(e, t) {
	for (var n = t, r = !1; n && n.nodeType !== 9 && !(r = n.domBelongToZr || n !== t && n === e.painterRoot);) n = n.parentNode;
	return r;
}
var Wd = function() {
	function e(e, t) {
		this.stopPropagation = sc, this.stopImmediatePropagation = sc, this.preventDefault = sc, this.type = t.type, this.target = this.currentTarget = e.dom, this.pointerType = t.pointerType, this.clientX = t.clientX, this.clientY = t.clientY;
	}
	return e;
}(), Gd = {
	mousedown: function(e) {
		e = Yc(this.dom, e), this.__mayPointerCapture = [e.zrX, e.zrY], this.trigger("mousedown", e);
	},
	mousemove: function(e) {
		e = Yc(this.dom, e);
		var t = this.__mayPointerCapture;
		t && (e.zrX !== t[0] || e.zrY !== t[1]) && this.__togglePointerCapture(!0), this.trigger("mousemove", e);
	},
	mouseup: function(e) {
		e = Yc(this.dom, e), this.__togglePointerCapture(!1), this.trigger("mouseup", e);
	},
	mouseout: function(e) {
		e = Yc(this.dom, e);
		var t = e.toElement || e.relatedTarget;
		Ud(this, t) || (this.__pointerCapturing && (e.zrEventControl = "no_globalout"), this.trigger("mouseout", e));
	},
	wheel: function(e) {
		Rd = !0, e = Yc(this.dom, e), this.trigger("mousewheel", e);
	},
	mousewheel: function(e) {
		Rd || (e = Yc(this.dom, e), this.trigger("mousewheel", e));
	},
	touchstart: function(e) {
		e = Yc(this.dom, e), Vd(e), this.__lastTouchMoment = /* @__PURE__ */ new Date(), this.handler.processGesture(e, "start"), Gd.mousemove.call(this, e), Gd.mousedown.call(this, e);
	},
	touchmove: function(e) {
		e = Yc(this.dom, e), Vd(e), this.handler.processGesture(e, "change"), Gd.mousemove.call(this, e);
	},
	touchend: function(e) {
		e = Yc(this.dom, e), Vd(e), this.handler.processGesture(e, "end"), Gd.mouseup.call(this, e), +/* @__PURE__ */ new Date() - this.__lastTouchMoment < Pd && Gd.click.call(this, e);
	},
	pointerdown: function(e) {
		Gd.mousedown.call(this, e);
	},
	pointermove: function(e) {
		zd(e) || Gd.mousemove.call(this, e);
	},
	pointerup: function(e) {
		Gd.mouseup.call(this, e);
	},
	pointerout: function(e) {
		zd(e) || Gd.mouseout.call(this, e);
	}
};
U([
	"click",
	"dblclick",
	"contextmenu"
], function(e) {
	Gd[e] = function(t) {
		t = Yc(this.dom, t), this.trigger(e, t);
	};
});
var Kd = {
	pointermove: function(e) {
		zd(e) || Kd.mousemove.call(this, e);
	},
	pointerup: function(e) {
		Kd.mouseup.call(this, e);
	},
	mousemove: function(e) {
		this.trigger("mousemove", e);
	},
	mouseup: function(e) {
		var t = this.__pointerCapturing;
		this.__togglePointerCapture(!1), this.trigger("mouseup", e), t && (e.zrEventControl = "only_globalout", this.trigger("mouseout", e));
	}
};
function qd(e, t) {
	var n = t.domHandlers;
	Zo.pointerEventsSupported ? U(Id.pointer, function(r) {
		Yd(t, r, function(t) {
			n[r].call(e, t);
		});
	}) : (Zo.touchEventsSupported && U(Id.touch, function(r) {
		Yd(t, r, function(i) {
			n[r].call(e, i), Bd(t);
		});
	}), U(Id.mouse, function(r) {
		Yd(t, r, function(i) {
			i = Jc(i), t.touching || n[r].call(e, i);
		});
	}));
}
function Jd(e, t) {
	Zo.pointerEventsSupported ? U(Ld.pointer, n) : Zo.touchEventsSupported || U(Ld.mouse, n);
	function n(n) {
		function r(r) {
			r = Jc(r), Ud(e, r.target) || (r = Hd(e, r), t.domHandlers[n].call(e, r));
		}
		Yd(t, n, r, { capture: !0 });
	}
}
function Yd(e, t, n, r) {
	e.mounted[t] = n, e.listenerOpts[t] = r, Zc(e.domTarget, t, n, r);
}
function Xd(e) {
	var t = e.mounted;
	for (var n in t) t.hasOwnProperty(n) && Qc(e.domTarget, n, t[n], e.listenerOpts[n]);
	e.mounted = {};
}
var Zd = function() {
	function e(e, t) {
		this.mounted = {}, this.listenerOpts = {}, this.touching = !1, this.domTarget = e, this.domHandlers = t;
	}
	return e;
}(), Qd = function(e) {
	V(t, e);
	function t(t, n) {
		var r = e.call(this) || this;
		return r.__pointerCapturing = !1, r.dom = t, r.painterRoot = n, r._localHandlerScope = new Zd(t, Gd), Fd && (r._globalHandlerScope = new Zd(document, Kd)), qd(r, r._localHandlerScope), r;
	}
	return t.prototype.dispose = function() {
		Xd(this._localHandlerScope), Fd && Xd(this._globalHandlerScope);
	}, t.prototype.setCursor = function(e) {
		this.dom.style && (this.dom.style.cursor = e || "default");
	}, t.prototype.__togglePointerCapture = function(e) {
		if (this.__mayPointerCapture = null, Fd && +this.__pointerCapturing ^ e) {
			this.__pointerCapturing = e;
			var t = this._globalHandlerScope;
			e ? Jd(this, t) : Xd(t);
		}
	}, t;
}(Oc), $d = 1;
Zo.hasGlobalWindow && ($d = Math.max(window.devicePixelRatio || window.screen && window.screen.deviceXDPI / window.screen.logicalXDPI || 1, 1));
var ef = $d, tf = .4, nf = "#333", rf = "#ccc", af = "#eee", of = al, sf = 5e-5;
function cf(e) {
	return e > sf || e < -sf;
}
var lf = [], uf = [], df = il(), ff = Math.abs, pf = function() {
	function e() {}
	return e.prototype.getLocalTransform = function(e) {
		return mf(this, e);
	}, e.prototype.setPosition = function(e) {
		this.x = e[0], this.y = e[1];
	}, e.prototype.setScale = function(e) {
		this.scaleX = e[0], this.scaleY = e[1];
	}, e.prototype.setSkew = function(e) {
		this.skewX = e[0], this.skewY = e[1];
	}, e.prototype.setOrigin = function(e) {
		this.originX = e[0], this.originY = e[1];
	}, e.prototype.needLocalTransform = function() {
		return cf(this.rotation) || cf(this.x) || cf(this.y) || cf(this.scaleX - 1) || cf(this.scaleY - 1) || cf(this.skewX) || cf(this.skewY);
	}, e.prototype.updateTransform = function() {
		var e = this.parent && this.parent.transform, t = this.needLocalTransform(), n = this.transform;
		t || e ? (n ||= il(), t ? this.getLocalTransform(n) : of(n), e && (t ? sl(n, e, n) : ol(n, e)), this.transform = n, this._resolveGlobalScaleRatio(n), this.invTransform = this.invTransform || il(), dl(this.invTransform, n)) : n && (of(n), this.invTransform = null);
	}, e.prototype._resolveGlobalScaleRatio = function(e) {
		var t = this.globalScaleRatio;
		if (t != null && t !== 1) {
			this.getGlobalScale(lf);
			var n = lf[0] < 0 ? -1 : 1, r = lf[1] < 0 ? -1 : 1, i = ((lf[0] - n) * t + n) / lf[0] || 0, a = ((lf[1] - r) * t + r) / lf[1] || 0;
			e[0] *= i, e[1] *= i, e[2] *= a, e[3] *= a;
		}
	}, e.prototype.getComputedTransform = function() {
		for (var e = this, t = []; e;) t.push(e), e = e.parent;
		for (; e = t.pop();) e.updateTransform();
		return this.transform;
	}, e.prototype.setLocalTransform = function(e) {
		if (e) {
			var t = e[0] * e[0] + e[1] * e[1], n = e[2] * e[2] + e[3] * e[3], r = Math.atan2(e[1], e[0]), i = Math.PI / 2 + r - Math.atan2(e[3], e[2]);
			n = Math.sqrt(n) * Math.cos(i), t = Math.sqrt(t), this.skewX = i, this.skewY = 0, this.rotation = -r, this.x = +e[4], this.y = +e[5], this.scaleX = t, this.scaleY = n, this.originX = 0, this.originY = 0;
		}
	}, e.prototype.decomposeTransform = function() {
		if (this.transform) {
			var e = this.parent, t = this.transform;
			e && e.transform && (e.invTransform = e.invTransform || il(), sl(uf, e.invTransform, t), t = uf);
			var n = this.originX, r = this.originY;
			(n || r) && (df[4] = n, df[5] = r, sl(uf, t, df), uf[4] -= n, uf[5] -= r, t = uf), this.setLocalTransform(t);
		}
	}, e.prototype.getGlobalScale = function(e) {
		var t = this.transform;
		return e ||= [], t ? (e[0] = Math.sqrt(t[0] * t[0] + t[1] * t[1]), e[1] = Math.sqrt(t[2] * t[2] + t[3] * t[3]), t[0] < 0 && (e[0] = -e[0]), t[3] < 0 && (e[1] = -e[1]), e) : (e[0] = 1, e[1] = 1, e);
	}, e.prototype.transformCoordToLocal = function(e, t) {
		var n = [e, t], r = this.invTransform;
		return r && Cc(n, n, r), n;
	}, e.prototype.transformCoordToGlobal = function(e, t) {
		var n = [e, t], r = this.transform;
		return r && Cc(n, n, r), n;
	}, e.prototype.getLineScale = function() {
		var e = this.transform;
		return e && ff(e[0] - 1) > 1e-10 && ff(e[3] - 1) > 1e-10 ? Math.sqrt(ff(e[0] * e[3] - e[2] * e[1])) : 1;
	}, e.prototype.copyTransform = function(e) {
		gf(this, e);
	}, e.getLocalTransform = function(e, t) {
		t ||= [];
		var n = e.originX || 0, r = e.originY || 0, i = e.scaleX, a = e.scaleY, o = e.anchorX, s = e.anchorY, c = e.rotation || 0, l = e.x, u = e.y, d = e.skewX ? Math.tan(e.skewX) : 0, f = e.skewY ? Math.tan(-e.skewY) : 0;
		if (n || r || o || s) {
			var p = n + o, m = r + s;
			t[4] = -p * i - d * m * a, t[5] = -m * a - f * p * i;
		} else t[4] = t[5] = 0;
		return t[0] = i, t[3] = a, t[1] = f * i, t[2] = d * a, c && ll(t, t, c), t[4] += n + l, t[5] += r + u, t;
	}, e.initDefaultProps = (function() {
		var t = e.prototype;
		t.scaleX = t.scaleY = t.globalScaleRatio = 1, t.x = t.y = t.originX = t.originY = t.skewX = t.skewY = t.rotation = t.anchorX = t.anchorY = 0;
	})(), e;
}(), mf = pf.getLocalTransform, hf = [
	"x",
	"y",
	"originX",
	"originY",
	"anchorX",
	"anchorY",
	"rotation",
	"scaleX",
	"scaleY",
	"skewX",
	"skewY"
];
function gf(e, t) {
	return Cs(e, t, hf);
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/contain/text.js
function _f(e) {
	vf ||= new Lu(100), e ||= "12px sans-serif";
	var t = vf.get(e);
	return t || (t = {
		font: e,
		strWidthCache: new Lu(500),
		asciiWidthMap: null,
		asciiWidthMapTried: !1,
		stWideCharWidth: as.measureText("国", e).width,
		asciiCharWidth: as.measureText("a", e).width
	}, vf.put(e, t)), t;
}
var vf;
function yf(e) {
	if (!(bf >= xf)) {
		e ||= "12px sans-serif";
		for (var t = [], n = +/* @__PURE__ */ new Date(), r = 0; r <= 127; r++) t[r] = as.measureText(String.fromCharCode(r), e).width;
		var i = +/* @__PURE__ */ new Date() - n;
		return i > 16 ? bf = xf : i > 2 && bf++, t;
	}
}
var bf = 0, xf = 5;
function Sf(e, t) {
	return e.asciiWidthMapTried ||= (e.asciiWidthMap = yf(e.font), !0), 0 <= t && t <= 127 ? e.asciiWidthMap == null ? e.asciiCharWidth : e.asciiWidthMap[t] : e.stWideCharWidth;
}
function Cf(e, t) {
	var n = e.strWidthCache, r = n.get(t);
	return r ?? (r = as.measureText(t, e.font).width, n.put(t, r)), r;
}
function wf(e, t, n, r) {
	var i = Cf(_f(t), e), a = Of(t);
	return new Z(Ef(0, i, n), Df(0, a, r), i, a);
}
function Tf(e, t, n, r) {
	var i = ((e || "") + "").split("\n");
	if (i.length === 1) return wf(i[0], t, n, r);
	for (var a = new Z(0, 0, 0, 0), o = 0; o < i.length; o++) {
		var s = wf(i[o], t, n, r);
		o === 0 ? a.copy(s) : a.union(s);
	}
	return a;
}
function Ef(e, t, n, r) {
	return n === "right" ? r ? e += t : e -= t : n === "center" && (r ? e += t / 2 : e -= t / 2), e;
}
function Df(e, t, n, r) {
	return n === "middle" ? r ? e += t / 2 : e -= t / 2 : n === "bottom" && (r ? e += t : e -= t), e;
}
function Of(e) {
	return _f(e).stWideCharWidth;
}
function kf(e, t) {
	return typeof e == "string" ? e.lastIndexOf("%") >= 0 ? parseFloat(e) / 100 * t : parseFloat(e) : e;
}
function Af(e, t, n) {
	var r = t.position || "inside", i = t.distance == null ? 5 : t.distance, a = n.height, o = n.width, s = a / 2, c = n.x, l = n.y, u = "left", d = "top";
	if (r instanceof Array) c += kf(r[0], n.width), l += kf(r[1], n.height), u = null, d = null;
	else switch (r) {
		case "left":
			c -= i, l += s, u = "right", d = "middle";
			break;
		case "right":
			c += i + o, l += s, d = "middle";
			break;
		case "top":
			c += o / 2, l -= i, u = "center", d = "bottom";
			break;
		case "bottom":
			c += o / 2, l += a + i, u = "center";
			break;
		case "inside":
			c += o / 2, l += s, u = "center", d = "middle";
			break;
		case "insideLeft":
			c += i, l += s, d = "middle";
			break;
		case "insideRight":
			c += o - i, l += s, u = "right", d = "middle";
			break;
		case "insideTop":
			c += o / 2, l += i, u = "center";
			break;
		case "insideBottom":
			c += o / 2, l += a - i, u = "center", d = "bottom";
			break;
		case "insideTopLeft":
			c += i, l += i;
			break;
		case "insideTopRight":
			c += o - i, l += i, u = "right";
			break;
		case "insideBottomLeft":
			c += i, l += a - i, d = "bottom";
			break;
		case "insideBottomRight": c += o - i, l += a - i, u = "right", d = "bottom";
	}
	return e ||= {}, e.x = c, e.y = l, e.align = u, e.verticalAlign = d, e;
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/Element.js
var jf = "__zr_normal__", Mf = hf.concat(["ignore"]), Nf = ks(hf, function(e, t) {
	return e[t] = !0, e;
}, { ignore: !1 }), Pf = {}, Ff = new Z(0, 0, 0, 0), If = [], Lf = function() {
	function e(e) {
		this.id = ys(), this.animators = [], this.currentStates = [], this.states = {}, this._init(e);
	}
	return e.prototype._init = function(e) {
		this.attr(e);
	}, e.prototype.drift = function(e, t, n) {
		switch (this.draggable) {
			case "horizontal":
				t = 0;
				break;
			case "vertical": e = 0;
		}
		var r = this.transform;
		r ||= this.transform = [
			1,
			0,
			0,
			1,
			0,
			0
		], r[4] += e, r[5] += t, this.decomposeTransform(), this.markRedraw();
	}, e.prototype.beforeUpdate = function() {}, e.prototype.afterUpdate = function() {}, e.prototype.update = function() {
		this.updateTransform(), this.__dirty && this.updateInnerText();
	}, e.prototype.updateInnerText = function(e) {
		var t = this._textContent;
		if (t && (!t.ignore || e)) {
			this.textConfig ||= {};
			var n = this.textConfig, r = n.local, i = t.innerTransformable, a = void 0, o = void 0, s = !1;
			i.parent = r ? this : null;
			var c = !1;
			i.copyTransform(t);
			var l = n.position != null, u = n.autoOverflowArea, d = void 0;
			if ((u || l) && (d = Ff, n.layoutRect ? d.copy(n.layoutRect) : d.copy(this.getBoundingRect()), r || d.applyTransform(this.transform)), l) {
				this.calculateTextPosition ? this.calculateTextPosition(Pf, n, d) : Af(Pf, n, d), i.x = Pf.x, i.y = Pf.y, a = Pf.align, o = Pf.verticalAlign;
				var f = n.origin;
				if (f && n.rotation != null) {
					var p = void 0, m = void 0;
					f === "center" ? (p = d.width * .5, m = d.height * .5) : (p = kf(f[0], d.width), m = kf(f[1], d.height)), c = !0, i.originX = -i.x + p + (r ? 0 : d.x), i.originY = -i.y + m + (r ? 0 : d.y);
				}
			}
			n.rotation != null && (i.rotation = n.rotation);
			var h = n.offset;
			h && (i.x += h[0], i.y += h[1], c || (i.originX = -h[0], i.originY = -h[1]));
			var g = this._innerTextDefaultStyle ||= {};
			if (u) {
				var _ = g.overflowRect = g.overflowRect || new Z(0, 0, 0, 0);
				i.getLocalTransform(If), dl(If, If), Z.copy(_, d), _.applyTransform(If);
			} else g.overflowRect = null;
			var v = n.inside == null ? typeof n.position == "string" && n.position.indexOf("inside") >= 0 : n.inside, y = void 0, b = void 0, x = void 0;
			v && this.canBeInsideText() ? (y = n.insideFill, b = n.insideStroke, (y == null || y === "auto") && (y = this.getInsideTextFill()), (b == null || b === "auto") && (b = this.getInsideTextStroke(y), x = !0)) : (y = n.outsideFill, b = n.outsideStroke, (y == null || y === "auto") && (y = this.getOutsideFill()), (b == null || b === "auto") && (b = this.getOutsideStroke(y), x = !0)), y ||= "#000", (y !== g.fill || b !== g.stroke || x !== g.autoStroke || a !== g.align || o !== g.verticalAlign) && (s = !0, g.fill = y, g.stroke = b, g.autoStroke = x, g.align = a, g.verticalAlign = o, t.setDefaultTextStyle(g)), t.__dirty |= 1, s && t.dirtyStyle(!0);
		}
	}, e.prototype.canBeInsideText = function() {
		return !0;
	}, e.prototype.getInsideTextFill = function() {
		return "#fff";
	}, e.prototype.getInsideTextStroke = function(e) {
		return "#000";
	}, e.prototype.getOutsideFill = function() {
		return this.__zr && this.__zr.isDarkMode() ? rf : nf;
	}, e.prototype.getOutsideStroke = function(e) {
		var t = this.__zr && this.__zr.getBackgroundColor(), n = typeof t == "string" && Zu(t);
		n ||= [
			255,
			255,
			255,
			1
		];
		for (var r = n[3], i = this.__zr.isDarkMode(), a = 0; a < 3; a++) n[a] = n[a] * r + (i ? 0 : 255) * (1 - r);
		return n[3] = 1, rd(n, "rgba");
	}, e.prototype.traverse = function(e, t) {}, e.prototype.attrKV = function(e, t) {
		e === "textConfig" ? this.setTextConfig(t) : e === "textContent" ? this.setTextContent(t) : e === "clipPath" ? this.setClipPath(t) : e === "extra" ? (this.extra = this.extra || {}, H(this.extra, t)) : this[e] = t;
	}, e.prototype.hide = function() {
		this.ignore = !0, this.markRedraw();
	}, e.prototype.show = function() {
		this.ignore = !1, this.markRedraw();
	}, e.prototype.attr = function(e, t) {
		if (typeof e == "string") this.attrKV(e, t);
		else if (J(e)) for (var n = Ms(e), r = 0; r < n.length; r++) {
			var i = n[r];
			this.attrKV(i, e[i]);
		}
		return this.markRedraw(), this;
	}, e.prototype.saveCurrentToNormalState = function(e) {
		this._innerSaveToNormal(e);
		for (var t = this._normalState, n = 0; n < this.animators.length; n++) {
			var r = this.animators[n], i = r.__fromStateTransition;
			if (!(r.getLoop() || i && i !== "__zr_normal__")) {
				var a = r.targetName, o = a ? t[a] : t;
				r.saveTo(o);
			}
		}
	}, e.prototype._innerSaveToNormal = function(e) {
		var t = this._normalState;
		t ||= this._normalState = {}, e.textConfig && !t.textConfig && (t.textConfig = this.textConfig), this._savePrimaryToNormal(e, t, Mf);
	}, e.prototype._savePrimaryToNormal = function(e, t, n) {
		for (var r = 0; r < n.length; r++) {
			var i = n[r];
			e[i] != null && !(i in t) && (t[i] = this[i]);
		}
	}, e.prototype.hasState = function() {
		return this.currentStates.length > 0;
	}, e.prototype.getState = function(e) {
		return this.states[e];
	}, e.prototype.ensureState = function(e) {
		var t = this.states;
		return t[e] || (t[e] = {}), t[e];
	}, e.prototype.clearStates = function(e) {
		this.useState(jf, !1, e);
	}, e.prototype.useState = function(e, t, n, r) {
		var i = e === jf;
		if (this.hasState() || !i) {
			var a = this.currentStates, o = this.stateTransition;
			if (!(Ts(a, e) >= 0 && (t || a.length === 1))) {
				var s;
				if (this.stateProxy && !i && (s = this.stateProxy(e)), s ||= this.states && this.states[e], !s && !i) bs("State " + e + " not exists.");
				else {
					i || this.saveCurrentToNormalState(s);
					var c = this._textContent, l = Gf(this, c, s, r);
					l && !this.__inHover && (this.__inHover = l), this._applyStateObj(e, s, this._normalState, t, qf(this, n, o), o);
					var u = this._textGuide;
					return c && c.useState(e, t, n, !!l), u && u.useState(e, t, n, !!l), i ? (this.currentStates = [], this._normalState = {}) : t ? this.currentStates.push(e) : this.currentStates = [e], this._updateAnimationTargets(), this.markRedraw(), !l && this.__inHover && (this.__inHover = 0, this.__dirty &= -2), s;
				}
			}
		}
	}, e.prototype.useStates = function(e, t, n) {
		if (!e.length) this.clearStates();
		else {
			var r = [], i = this.currentStates, a = e.length, o = a === i.length;
			if (o) {
				for (var s = 0; s < a; s++) if (e[s] !== i[s]) {
					o = !1;
					break;
				}
			}
			if (o) return;
			for (var s = 0; s < a; s++) {
				var c = e[s], l = void 0;
				this.stateProxy && (l = this.stateProxy(c, e)), l ||= this.states[c], l && r.push(l);
			}
			var u = r[a - 1], d = this._textContent, f = Gf(this, d, u, n);
			f && !this.__inHover && (this.__inHover = f);
			var p = this._mergeStates(r), m = this.stateTransition;
			this.saveCurrentToNormalState(p), this._applyStateObj(e.join(","), p, this._normalState, !1, qf(this, t, m), m);
			var h = this._textGuide;
			d && d.useStates(e, t, !!f), h && h.useStates(e, t, !!f), this._updateAnimationTargets(), this.currentStates = e.slice(), this.markRedraw(), !f && this.__inHover && (this.__inHover = 0, this.__dirty &= -2);
		}
	}, e.prototype.isSilent = function() {
		for (var e = this; e;) {
			if (e.silent) return !0;
			var t = e.__hostTarget;
			e = t ? e.ignoreHostSilent ? null : t : e.parent;
		}
		return !1;
	}, e.prototype._updateAnimationTargets = function() {
		for (var e = 0; e < this.animators.length; e++) {
			var t = this.animators[e];
			t.targetName && t.changeTarget(this[t.targetName]);
		}
	}, e.prototype.removeState = function(e) {
		var t = Ts(this.currentStates, e);
		if (t >= 0) {
			var n = this.currentStates.slice();
			n.splice(t, 1), this.useStates(n);
		}
	}, e.prototype.replaceState = function(e, t, n) {
		var r = this.currentStates.slice(), i = Ts(r, e), a = Ts(r, t) >= 0;
		i >= 0 ? a ? r.splice(i, 1) : r[i] = t : n && !a && r.push(t), this.useStates(r);
	}, e.prototype.toggleState = function(e, t) {
		t ? this.useState(e, !0) : this.removeState(e);
	}, e.prototype._mergeStates = function(e) {
		for (var t = {}, n, r = 0; r < e.length; r++) {
			var i = e[r];
			H(t, i), i.textConfig && (n ||= {}, H(n, i.textConfig));
		}
		return n && (t.textConfig = n), t;
	}, e.prototype._applyStateObj = function(e, t, n, r, i, a) {
		if (this.__inHover !== 1) {
			var o = !(t && r);
			t && t.textConfig ? (this.textConfig = H({}, r ? this.textConfig : n.textConfig), H(this.textConfig, t.textConfig)) : o && n.textConfig && (this.textConfig = n.textConfig);
			for (var s = {}, c = !1, l = 0; l < Mf.length; l++) {
				var u = Mf[l], d = i && Nf[u];
				t && t[u] != null ? d ? (c = !0, s[u] = t[u]) : this[u] = t[u] : o && n[u] != null && (d ? (c = !0, s[u] = n[u]) : this[u] = n[u]);
			}
			if (!i) for (var l = 0; l < this.animators.length; l++) {
				var f = this.animators[l], p = f.targetName;
				f.getLoop() || f.__changeFinalValue(p ? (t || n)[p] : t || n);
			}
			c && this._transitionState(e, s, a);
		}
	}, e.prototype._attachComponent = function(e) {
		if ((!e.__zr || e.__hostTarget) && e !== this) {
			var t = this.__zr;
			t && e.addSelfToZr(t), e.__zr = t, e.__hostTarget = this;
		}
	}, e.prototype._detachComponent = function(e) {
		e.__zr && e.removeSelfFromZr(e.__zr), e.__zr = null, e.__hostTarget = null;
	}, e.prototype.getClipPath = function() {
		return this._clipPath;
	}, e.prototype.setClipPath = function(e) {
		this._clipPath && this._clipPath !== e && this.removeClipPath(), this._attachComponent(e), this._clipPath = e, this.markRedraw();
	}, e.prototype.removeClipPath = function() {
		var e = this._clipPath;
		e && (this._detachComponent(e), this._clipPath = null, this.markRedraw());
	}, e.prototype.getTextContent = function() {
		return this._textContent;
	}, e.prototype.setTextContent = function(e) {
		var t = this._textContent;
		t !== e && (t && t !== e && this.removeTextContent(), e.innerTransformable = new pf(), this._attachComponent(e), this._textContent = e, this.markRedraw());
	}, e.prototype.setTextConfig = function(e) {
		this.textConfig ||= {}, H(this.textConfig, e), this.markRedraw();
	}, e.prototype.removeTextConfig = function() {
		this.textConfig = null, this.markRedraw();
	}, e.prototype.removeTextContent = function() {
		var e = this._textContent;
		e && (e.innerTransformable = null, this._detachComponent(e), this._textContent = null, this._innerTextDefaultStyle = null, this.markRedraw());
	}, e.prototype.getTextGuideLine = function() {
		return this._textGuide;
	}, e.prototype.setTextGuideLine = function(e) {
		this._textGuide && this._textGuide !== e && this.removeTextGuideLine(), this._attachComponent(e), this._textGuide = e, this.markRedraw();
	}, e.prototype.removeTextGuideLine = function() {
		var e = this._textGuide;
		e && (this._detachComponent(e), this._textGuide = null, this.markRedraw());
	}, e.prototype.markRedraw = function() {
		this.__dirty |= 1;
		var e = this.__zr;
		e && (this.__inHover ? e.refreshHover() : e.refresh()), this.__hostTarget && this.__hostTarget.markRedraw();
	}, e.prototype.dirty = function() {
		this.markRedraw();
	}, e.prototype.addSelfToZr = function(e) {
		if (this.__zr !== e) {
			this.__zr = e;
			var t = this.animators;
			if (t) for (var n = 0; n < t.length; n++) e.animation.addAnimator(t[n]);
			this._clipPath && this._clipPath.addSelfToZr(e), this._textContent && this._textContent.addSelfToZr(e), this._textGuide && this._textGuide.addSelfToZr(e);
		}
	}, e.prototype.removeSelfFromZr = function(e) {
		if (this.__zr) {
			this.__zr = null;
			var t = this.animators;
			if (t) for (var n = 0; n < t.length; n++) e.animation.removeAnimator(t[n]);
			this._clipPath && this._clipPath.removeSelfFromZr(e), this._textContent && this._textContent.removeSelfFromZr(e), this._textGuide && this._textGuide.removeSelfFromZr(e);
		}
	}, e.prototype.animate = function(e, t, n) {
		var r = new jd(e ? this[e] : this, t, n);
		return e && (r.targetName = e), this.addAnimator(r, e), r;
	}, e.prototype.addAnimator = function(e, t) {
		var n = this.__zr, r = this;
		e.during(function() {
			r.updateDuringAnimation(t);
		}).done(function() {
			var t = r.animators, n = Ts(t, e);
			n >= 0 && t.splice(n, 1);
		}), this.animators.push(e), n && n.animation.addAnimator(e), n && n.wakeUp();
	}, e.prototype.updateDuringAnimation = function(e) {
		this.markRedraw();
	}, e.prototype.stopAnimation = function(e, t) {
		for (var n = this.animators, r = n.length, i = [], a = 0; a < r; a++) {
			var o = n[a];
			!e || e === o.scope ? o.stop(t) : i.push(o);
		}
		return this.animators = i, this;
	}, e.prototype.animateTo = function(e, t, n) {
		Rf(this, e, t, n);
	}, e.prototype.animateFrom = function(e, t, n) {
		Rf(this, e, t, n, !0);
	}, e.prototype._transitionState = function(e, t, n, r) {
		for (var i = Rf(this, t, n, r), a = 0; a < i.length; a++) i[a].__fromStateTransition = e;
	}, e.prototype.getBoundingRect = function() {
		return null;
	}, e.prototype.getPaintRect = function() {
		return null;
	}, e.initDefaultProps = (function() {
		var t = e.prototype;
		t.type = "element", t.name = "", t.ignore = t.silent = t.ignoreHostSilent = t.isGroup = t.draggable = t.dragging = t.ignoreClip = !1, t.__inHover = 0, t.__dirty = 1;
		function n(e, n, r, i) {
			Object.defineProperty(t, e, {
				get: function() {
					if (!this[n]) {
						var e = this[n] = [];
						a(this, e);
					}
					return this[n];
				},
				set: function(e) {
					this[r] = e[0], this[i] = e[1], this[n] = e, a(this, e);
				}
			});
			function a(e, t) {
				Object.defineProperty(t, 0, {
					get: function() {
						return e[r];
					},
					set: function(t) {
						e[r] = t;
					}
				}), Object.defineProperty(t, 1, {
					get: function() {
						return e[i];
					},
					set: function(t) {
						e[i] = t;
					}
				});
			}
		}
		Object.defineProperty && (n("position", "_legacyPos", "x", "y"), n("scale", "_legacyScale", "scaleX", "scaleY"), n("origin", "_legacyOrigin", "originX", "originY"));
	})(), e;
}();
Ds(Lf, Oc), Ds(Lf, pf);
function Rf(e, t, n, r, i) {
	n ||= {};
	var a = [];
	Wf(e, "", e, t, n, r, a, i);
	var o = a.length, s = !1, c = n.done, l = n.aborted, u = function() {
		s = !0, o--, o <= 0 && (s ? c && c() : l && l());
	}, d = function() {
		o--, o <= 0 && (s ? c && c() : l && l());
	};
	o || c && c(), a.length > 0 && n.during && a[0].during(function(e, t) {
		n.during(t);
	});
	for (var f = 0; f < a.length; f++) {
		var p = a[f];
		u && p.done(u), d && p.aborted(d), n.force && p.duration(n.duration), p.start(n.easing);
	}
	return a;
}
function zf(e, t, n) {
	for (var r = 0; r < n; r++) e[r] = t[r];
}
function Bf(e) {
	return Os(e[0]);
}
function Vf(e, t, n) {
	if (Os(t[n])) {
		if (Os(e[n]) || (e[n] = []), zs(t[n])) {
			var r = t[n].length;
			e[n].length !== r && (e[n] = new t[n].constructor(r), zf(e[n], t[n], r));
		} else {
			var i = t[n], a = e[n], o = i.length;
			if (Bf(i)) for (var s = i[0].length, c = 0; c < o; c++) a[c] ? zf(a[c], i[c], s) : a[c] = Array.prototype.slice.call(i[c]);
			else zf(a, i, o);
			a.length = i.length;
		}
	} else e[n] = t[n];
}
function Hf(e, t) {
	return e === t || Os(e) && Os(t) && Uf(e, t);
}
function Uf(e, t) {
	var n = e.length;
	if (n !== t.length) return !1;
	for (var r = 0; r < n; r++) if (e[r] !== t[r]) return !1;
	return !0;
}
function Wf(e, t, n, r, i, a, o, s) {
	for (var c = Ms(r), l = i.duration, u = i.delay, d = i.additive, f = i.setToFinal, p = !J(a), m = e.animators, h = [], g = 0; g < c.length; g++) {
		var _ = c[g], v = r[_];
		if (v != null && n[_] != null && (p || a[_])) {
			if (J(v) && !Os(v) && !Vs(v)) {
				if (t) {
					s || (n[_] = v, e.updateDuringAnimation(t));
					continue;
				}
				Wf(e, _, n[_], v, i, a && a[_], o, s);
			} else h.push(_);
		} else s || (n[_] = v, e.updateDuringAnimation(t), h.push(_));
	}
	var y = h.length;
	if (!d && y) for (var b = 0; b < m.length; b++) {
		var x = m[b];
		if (x.targetName === t && x.stopTracks(h)) {
			var S = Ts(m, x);
			m.splice(S, 1);
		}
	}
	if (i.force || (h = As(h, function(e) {
		return !Hf(r[e], n[e]);
	}), y = h.length), y > 0 || i.force && !o.length) {
		var C = void 0, w = void 0, T = void 0;
		if (s) {
			w = {}, f && (C = {});
			for (var b = 0; b < y; b++) {
				var _ = h[b];
				w[_] = n[_], f ? C[_] = r[_] : n[_] = r[_];
			}
		} else if (f) {
			T = {};
			for (var b = 0; b < y; b++) {
				var _ = h[b];
				T[_] = _d(n[_]), Vf(n, r, _);
			}
		}
		var x = new jd(n, !1, !1, d ? As(m, function(e) {
			return e.targetName === t;
		}) : null);
		x.targetName = t, i.scope && (x.scope = i.scope), f && C && x.whenWithKeys(0, C, h), T && x.whenWithKeys(0, T, h), x.whenWithKeys(l ?? 500, s ? w : r, h).delay(u || 0), e.addAnimator(x, t), o.push(x);
	}
}
function Gf(e, t, n, r) {
	return !(n && n.hoverLayer || r) || Kf(e) || t && Kf(t) ? 0 : 1;
}
function Kf(e) {
	return e.type === "text" || e.type === "tspan";
}
function qf(e, t, n) {
	return !t && !e.__inHover && n && n.duration > 0;
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/Group.js
var Jf = function(e) {
	V(t, e);
	function t(t) {
		var n = e.call(this) || this;
		return n.isGroup = !0, n._children = [], n.attr(t), n;
	}
	return t.prototype.childrenRef = function() {
		return this._children;
	}, t.prototype.children = function() {
		return this._children.slice();
	}, t.prototype.childAt = function(e) {
		return this._children[e];
	}, t.prototype.childOfName = function(e) {
		for (var t = this._children, n = 0; n < t.length; n++) if (t[n].name === e) return t[n];
	}, t.prototype.childCount = function() {
		return this._children.length;
	}, t.prototype.add = function(e) {
		return e && e !== this && e.parent !== this && (this._children.push(e), this._doAdd(e)), this;
	}, t.prototype.addBefore = function(e, t) {
		if (e && e !== this && e.parent !== this && t && t.parent === this) {
			var n = this._children, r = n.indexOf(t);
			r >= 0 && (n.splice(r, 0, e), this._doAdd(e));
		}
		return this;
	}, t.prototype.replace = function(e, t) {
		var n = Ts(this._children, e);
		return n >= 0 && this.replaceAt(t, n), this;
	}, t.prototype.replaceAt = function(e, t) {
		var n = this._children, r = n[t];
		if (e && e !== this && e.parent !== this && e !== r) {
			n[t] = e, r.parent = null;
			var i = this.__zr;
			i && r.removeSelfFromZr(i), this._doAdd(e);
		}
		return this;
	}, t.prototype._doAdd = function(e) {
		e.parent && e.parent.remove(e), e.parent = this;
		var t = this.__zr;
		t && t !== e.__zr && e.addSelfToZr(t), t && t.refresh();
	}, t.prototype.remove = function(e) {
		var t = this.__zr, n = this._children, r = Ts(n, e);
		return r < 0 || (n.splice(r, 1), e.parent = null, t && e.removeSelfFromZr(t), t && t.refresh()), this;
	}, t.prototype.removeAll = function() {
		for (var e = this._children, t = this.__zr, n = 0; n < e.length; n++) {
			var r = e[n];
			t && r.removeSelfFromZr(t), r.parent = null;
		}
		return e.length = 0, this;
	}, t.prototype.eachChild = function(e, t) {
		for (var n = this._children, r = 0; r < n.length; r++) {
			var i = n[r];
			e.call(t, i, r);
		}
		return this;
	}, t.prototype.traverse = function(e, t) {
		for (var n = 0; n < this._children.length; n++) {
			var r = this._children[n], i = e.call(t, r);
			r.isGroup && !i && r.traverse(e, t);
		}
		return this;
	}, t.prototype.addSelfToZr = function(t) {
		e.prototype.addSelfToZr.call(this, t);
		for (var n = 0; n < this._children.length; n++) this._children[n].addSelfToZr(t);
	}, t.prototype.removeSelfFromZr = function(t) {
		e.prototype.removeSelfFromZr.call(this, t);
		for (var n = 0; n < this._children.length; n++) this._children[n].removeSelfFromZr(t);
	}, t.prototype.getBoundingRect = function(e) {
		for (var t = new Z(0, 0, 0, 0), n = e || this._children, r = [], i = null, a = 0; a < n.length; a++) {
			var o = n[a];
			if (!(o.ignore || o.invisible)) {
				var s = o.getBoundingRect(), c = o.getLocalTransform(r);
				c ? (Z.applyTransform(t, s, c), i ||= t.clone(), i.union(t)) : (i ||= s.clone(), i.union(s));
			}
		}
		return i || t;
	}, t;
}(Lf);
Jf.prototype.type = "group";
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/zrender.js
var Yf = {}, Xf = {};
function Zf(e) {
	delete Xf[e];
}
function Qf(e) {
	if (!e) return !1;
	if (typeof e == "string") return id(e, 1) < tf;
	if (e.colorStops) {
		for (var t = e.colorStops, n = 0, r = t.length, i = 0; i < r; i++) n += id(t[i].color, 1);
		return n /= r, n < tf;
	}
	return !1;
}
var $f = function() {
	function e(e, t, n) {
		var r = this;
		this._sleepAfterStill = 10, this._stillFrameAccum = 0, this._needsRefresh = !0, this._needsRefreshHover = !1, this._darkMode = !1, n ||= {}, this.dom = t, this.id = e;
		var i = new iu(), a = n.renderer || "canvas";
		Yf[a] || (a = Ms(Yf)[0]), n.useDirtyRect = n.useDirtyRect != null && n.useDirtyRect;
		var o = new Yf[a](t, i, n, e), s = n.ssr || o.ssrOnly;
		this.storage = i, this.painter = o;
		var c = !Zo.node && !Zo.worker && !s ? new Qd(o.getViewportRoot(), o.root) : null, l = n.useCoarsePointer, u = l == null || l === "auto" ? Zo.touchEventsSupported : !!l, d = 44, f;
		u && (f = Y(n.pointerSize, d)), this.handler = new Vl(i, o, c, o.root, f), this.animation = new Nd({ stage: { update: s ? null : function() {
			return r._flush(!1);
		} } }), s || this.animation.start();
	}
	return e.prototype.add = function(e) {
		!this._disposed && e && (this.storage.addRoot(e), e.addSelfToZr(this), this.refresh());
	}, e.prototype.remove = function(e) {
		!this._disposed && e && (this.storage.delRoot(e), e.removeSelfFromZr(this), this.refresh());
	}, e.prototype.configLayer = function(e, t) {
		this._disposed || (this.painter.configLayer && this.painter.configLayer(e, t), this.refresh());
	}, e.prototype.setBackgroundColor = function(e) {
		this._disposed || (this.painter.setBackgroundColor && this.painter.setBackgroundColor(e), this.refresh(), this._backgroundColor = e, this._darkMode = Qf(e));
	}, e.prototype.getBackgroundColor = function() {
		return this._backgroundColor;
	}, e.prototype.setDarkMode = function(e) {
		this._darkMode = e;
	}, e.prototype.isDarkMode = function() {
		return this._darkMode;
	}, e.prototype.refreshImmediately = function(e) {
		this._disposed || this._refresh({
			animUpdate: !e,
			refresh: !0,
			refreshHover: !1
		});
	}, e.prototype._refresh = function(e) {
		e.animUpdate && this.animation.update(!0), this._needsRefresh = this._needsRefreshHover = !1, this.painter.refresh({
			refresh: e.refresh,
			refreshHover: e.refreshHover
		}), this._needsRefresh = this._needsRefreshHover = !1;
	}, e.prototype.refresh = function() {
		this._disposed || (this._needsRefresh = !0, this.animation.start());
	}, e.prototype.flush = function() {
		this._disposed || this._flush(!0);
	}, e.prototype._flush = function(e) {
		var t, n = Md(), r = this._needsRefresh, i = this._needsRefreshHover;
		(r || i) && (t = !0, this._refresh({
			animUpdate: e,
			refresh: r,
			refreshHover: i
		}));
		var a = Md();
		t ? (this._stillFrameAccum = 0, this.trigger("rendered", { elapsedTime: a - n })) : this._sleepAfterStill > 0 && (this._stillFrameAccum++, this._stillFrameAccum > this._sleepAfterStill && this.animation.stop());
	}, e.prototype.setSleepAfterStill = function(e) {
		this._sleepAfterStill = e;
	}, e.prototype.wakeUp = function() {
		this._disposed || (this.animation.start(), this._stillFrameAccum = 0);
	}, e.prototype.refreshHover = function() {
		this._needsRefreshHover = !0;
	}, e.prototype.refreshHoverImmediately = function() {
		this._disposed || this._refresh({
			animUpdate: !1,
			refresh: !1,
			refreshHover: !0
		});
	}, e.prototype.resize = function(e) {
		this._disposed || (e ||= {}, this.painter.resize(e.width, e.height), this.handler.resize());
	}, e.prototype.clearAnimation = function() {
		this._disposed || this.animation.clear();
	}, e.prototype.getWidth = function() {
		if (!this._disposed) return this.painter.getWidth();
	}, e.prototype.getHeight = function() {
		if (!this._disposed) return this.painter.getHeight();
	}, e.prototype.setCursorStyle = function(e) {
		this._disposed || this.handler.setCursorStyle(e);
	}, e.prototype.findHover = function(e, t) {
		if (!this._disposed) return this.handler.findHover(e, t);
	}, e.prototype.on = function(e, t, n) {
		return this._disposed || this.handler.on(e, t, n), this;
	}, e.prototype.off = function(e, t) {
		this._disposed || this.handler.off(e, t);
	}, e.prototype.trigger = function(e, t) {
		this._disposed || this.handler.trigger(e, t);
	}, e.prototype.clear = function() {
		if (!this._disposed) {
			for (var e = this.storage.getRoots(), t = 0; t < e.length; t++) e[t] instanceof Jf && e[t].removeSelfFromZr(this);
			this.storage.delAllRoots(), this.painter.clear();
		}
	}, e.prototype.dispose = function() {
		this._disposed || (this.animation.stop(), this.clear(), this.storage.dispose(), this.painter.dispose(), this.handler.dispose(), this.animation = this.storage = this.painter = this.handler = null, this._disposed = !0, Zf(this.id));
	}, e;
}();
function ep(e, t) {
	var n = new $f(ys(), e, t);
	return Xf[n.id] = n, n;
}
function tp(e, t) {
	Yf[e] = t;
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/number.js
var np = 1e-4, rp = 20;
function ip(e) {
	return e.replace(/^\s+|\s+$/g, "");
}
var ap = Math.min, op = Math.max, sp = Math.abs, cp = Math.round, lp = Math.floor, up = Math.ceil, dp = Math.pow, fp = Math.log, pp = Math.LN10, mp = Math.PI, hp = Math.random;
function gp(e, t, n, r) {
	var i = t[0], a = t[1], o = n[0], s = n[1], c = a - i, l = s - o;
	if (c === 0) return l === 0 ? o : (o + s) / 2;
	if (r) {
		if (c > 0) {
			if (e <= i) return o;
			if (e >= a) return s;
		} else if (e >= i) return o;
		else if (e <= a) return s;
	} else {
		if (e === i) return o;
		if (e === a) return s;
	}
	return (e - i) / c * l + o;
}
var _p = vp;
function vp(e, t, n) {
	switch (e) {
		case "center":
		case "middle":
			e = "50%";
			break;
		case "left":
		case "top":
			e = "0%";
			break;
		case "right":
		case "bottom": e = "100%";
	}
	return yp(e, t, n);
}
function yp(e, t, n) {
	return q(e) ? bp(e) ? parseFloat(e) / 100 * t + (n || 0) : parseFloat(e) : e == null ? NaN : +e;
}
function bp(e) {
	return !!ip(e).match(/%$/);
}
function xp(e, t, n) {
	return isNaN(t) ? n ? "" + e : +e : (t = ap(op(0, t), rp), e = (+e).toFixed(t), n ? e : +e);
}
function Sp(e) {
	return e.sort(function(e, t) {
		return e - t;
	}), e;
}
function Cp(e) {
	if (e = +e, isNaN(e)) return 0;
	if (e > 1e-14) {
		for (var t = 1, n = 0; n < 15; n++, t *= 10) if (cp(e * t) / t === e) return n;
	}
	return wp(e);
}
function wp(e) {
	var t = e.toString().toLowerCase(), n = t.indexOf("e"), r = n > 0 ? +t.slice(n + 1) : 0, i = n > 0 ? n : t.length, a = t.indexOf(".");
	return op(0, (a < 0 ? 0 : i - 1 - a) - r);
}
function Tp(e, t, n) {
	var r = sp(e[1] - e[0]);
	if (!isFinite(r) || r === 0) return NaN;
	var i = fp(2 * sp(n || 1) * sp(r)) / pp, a = fp(sp(t)) / pp, o = op(0, up(-i + a));
	return isFinite(o) || (o = NaN), o;
}
function Ep(e, t) {
	var n = ks(e, function(e, t) {
		return e + (isNaN(t) ? 0 : t);
	}, 0);
	if (n === 0) return [];
	for (var r = dp(10, t), i = W(e, function(e) {
		return (isNaN(e) ? 0 : e) / n * r * 100;
	}), a = r * 100, o = W(i, function(e) {
		return lp(e);
	}), s = ks(o, function(e, t) {
		return e + t;
	}, 0), c = W(i, function(e, t) {
		return e - o[t];
	}); s < a;) {
		for (var l = -Infinity, u = null, d = 0, f = c.length; d < f; ++d) c[d] > l && (l = c[d], u = d);
		++o[u], c[u] = 0, ++s;
	}
	return W(o, function(e) {
		return e / r;
	});
}
function Dp(e, t) {
	var n = op(Cp(e), Cp(t)), r = e + t;
	return n > rp ? r : xp(r, n);
}
var Op = dp(2, 53) - 1;
function kp(e) {
	var t = mp * 2;
	return (e % t + t) % t;
}
function Ap(e) {
	return e > -np && e < np;
}
var jp = /^(?:(\d{4})(?:[-\/](\d{1,2})(?:[-\/](\d{1,2})(?:[T ](\d{1,2})(?::(\d{1,2})(?::(\d{1,2})(?:[.,](\d+))?)?)?(Z|[\+\-]\d\d:?\d\d)?)?)?)?)?$/;
function Mp(e) {
	if (e instanceof Date) return e;
	if (q(e)) {
		var t = jp.exec(e);
		if (!t) return /* @__PURE__ */ new Date(NaN);
		if (t[8]) {
			var n = +t[4] || 0;
			return t[8].toUpperCase() !== "Z" && (n -= +t[8].slice(0, 3)), new Date(Date.UTC(+t[1], (t[2] || 1) - 1, +t[3] || 1, n, +(t[5] || 0), +t[6] || 0, t[7] ? +t[7].substring(0, 3) : 0));
		}
		return new Date(+t[1], (t[2] || 1) - 1, +t[3] || 1, +t[4] || 0, +(t[5] || 0), +t[6] || 0, t[7] ? +t[7].substring(0, 3) : 0);
	}
	return e == null ? /* @__PURE__ */ new Date(NaN) : new Date(cp(e));
}
function Np(e) {
	return dp(10, Pp(e));
}
function Pp(e) {
	if (e === 0) return 0;
	var t = lp(fp(e) / pp);
	return e / dp(10, t) >= 10 && t++, t;
}
function Fp(e, t) {
	var n = Pp(e), r = dp(10, n), i = e / r;
	return e = (t === 2 ? 1 : t ? i < 1.5 ? 1 : i < 2.5 ? 2 : i < 4 ? 3 : i < 7 ? 5 : 10 : i < 1 ? 1 : i < 2 ? 2 : i < 3 ? 3 : i < 5 ? 5 : 10) * r, xp(e, -n);
}
function Ip(e) {
	var t = parseFloat(e);
	return t == e && (t !== 0 || !q(e) || e.indexOf("x") <= 0) ? t : NaN;
}
function Lp(e) {
	return !isNaN(Ip(e));
}
function Rp() {
	return cp(hp() * 9);
}
function zp(e, t) {
	return t === 0 ? e : zp(t, e % t);
}
function Bp(e, t) {
	return e == null ? t : t == null ? e : e * t / zp(e, t);
}
function Vp(e) {
	return e != null && isFinite(e);
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/log.js
var Hp = "[ECharts] ", Up = {}, Wp = typeof console < "u" && console.warn && console.log;
function Gp(e, t, n) {
	if (Wp) {
		if (n) {
			if (Up[t]) return;
			Up[t] = !0;
		}
		console[e](Hp + t);
	}
}
function Kp(e, t) {
	Gp("error", e, t);
}
function qp(e) {
	throw Error(e);
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/model.js
function Jp(e, t, n) {
	return (t - e) * n + e;
}
var Yp = "series\0", Xp = "\0_ec_\0";
function Zp(e) {
	return e instanceof Array ? e : e == null ? [] : [e];
}
function Qp(e, t, n) {
	if (e) {
		e[t] = e[t] || {}, e.emphasis = e.emphasis || {}, e.emphasis[t] = e.emphasis[t] || {};
		for (var r = 0, i = n.length; r < i; r++) {
			var a = n[r];
			!e.emphasis[t].hasOwnProperty(a) && e[t].hasOwnProperty(a) && (e.emphasis[t][a] = e[t][a]);
		}
	}
}
var $p = /* @__PURE__ */ "fontStyle.fontWeight.fontSize.fontFamily.rich.tag.color.textBorderColor.textBorderWidth.width.height.lineHeight.align.verticalAlign.baseline.shadowColor.shadowBlur.shadowOffsetX.shadowOffsetY.textShadowColor.textShadowBlur.textShadowOffsetX.textShadowOffsetY.backgroundColor.borderColor.borderWidth.borderRadius.padding".split(".");
function em(e) {
	return J(e) && !G(e) && !(e instanceof Date) ? e.value : e;
}
function tm(e) {
	return J(e) && !(e instanceof Array);
}
function nm(e, t, n) {
	var r = n === "normalMerge", i = n === "replaceMerge", a = n === "replaceAll";
	e ||= [], t = (t || []).slice();
	var o = X();
	U(t, function(e, n) {
		J(e) || (t[n] = null);
	});
	var s = rm(e, o, n);
	return (r || i) && im(s, e, o, t), r && am(s, t), r || i ? om(s, t, i) : a && sm(s, t), cm(s), s;
}
function rm(e, t, n) {
	var r = [];
	if (n === "replaceAll") return r;
	for (var i = 0; i < e.length; i++) {
		var a = e[i];
		a && a.id != null && t.set(a.id, i), r.push({
			existing: n === "replaceMerge" || pm(a) ? null : a,
			newOption: null,
			keyInfo: null,
			brandNew: null
		});
	}
	return r;
}
function im(e, t, n, r) {
	U(r, function(i, a) {
		if (i && i.id != null) {
			var o = um(i.id), s = n.get(o);
			if (s != null) {
				var c = e[s];
				Js(!c.newOption, "Duplicated option on id \"" + o + "\"."), c.newOption = i, c.existing = t[s], r[a] = null;
			}
		}
	});
}
function am(e, t) {
	U(t, function(n, r) {
		if (n && n.name != null) for (var i = 0; i < e.length; i++) {
			var a = e[i].existing;
			if (!e[i].newOption && a && (a.id == null || n.id == null) && !pm(n) && !pm(a) && lm("name", a, n)) {
				e[i].newOption = n, t[r] = null;
				return;
			}
		}
	});
}
function om(e, t, n) {
	U(t, function(t) {
		if (t) {
			for (var r, i = 0; (r = e[i]) && (r.newOption || pm(r.existing) || r.existing && t.id != null && !lm("id", t, r.existing));) i++;
			r ? (r.newOption = t, r.brandNew = n) : e.push({
				newOption: t,
				brandNew: n,
				existing: null,
				keyInfo: null
			}), i++;
		}
	});
}
function sm(e, t) {
	U(t, function(t) {
		e.push({
			newOption: t,
			brandNew: !0,
			existing: null,
			keyInfo: null
		});
	});
}
function cm(e) {
	var t = X();
	U(e, function(e) {
		var n = e.existing;
		n && t.set(n.id, e);
	}), U(e, function(e) {
		var n = e.newOption;
		Js(!n || n.id == null || !t.get(n.id) || t.get(n.id) === e, "id duplicates: " + (n && n.id)), n && n.id != null && t.set(n.id, e), !e.keyInfo && (e.keyInfo = {});
	}), U(e, function(e, n) {
		var r = e.existing, i = e.newOption, a = e.keyInfo;
		if (J(i)) {
			if (a.name = i.name == null ? r ? r.name : Yp + n : um(i.name), r) a.id = um(r.id);
			else if (i.id != null) a.id = um(i.id);
			else {
				var o = 0;
				do
					a.id = "\0" + a.name + "\0" + o++;
				while (t.get(a.id));
			}
			t.set(a.id, e);
		}
	});
}
function lm(e, t, n) {
	var r = dm(t[e], null), i = dm(n[e], null);
	return r != null && i != null && r === i;
}
function um(e) {
	return dm(e, "");
}
function dm(e, t) {
	return e == null ? t : q(e) ? e : Ls(e) || Is(e) ? e + "" : t;
}
function fm(e) {
	var t = e.name;
	return !!(t && t.indexOf(Yp));
}
function pm(e) {
	return e && e.id != null && um(e.id).indexOf(Xp) === 0;
}
function mm(e, t, n) {
	U(e, function(e) {
		var r = e.newOption;
		J(r) && (e.keyInfo.mainType = t, e.keyInfo.subType = hm(t, r, e.existing, n));
	});
}
function hm(e, t, n, r) {
	return t.type ? t.type : n ? n.subType : r.determineSubType(e, t);
}
function gm(e, t) {
	if (t.dataIndexInside != null) return t.dataIndexInside;
	if (t.dataIndex != null) return G(t.dataIndex) ? W(t.dataIndex, function(t) {
		return e.indexOfRawIndex(t);
	}) : e.indexOfRawIndex(t.dataIndex);
	if (t.name != null) return G(t.name) ? W(t.name, function(t) {
		return e.indexOfName(t);
	}) : e.indexOfName(t.name);
}
function _m() {
	var e = "__ec_inner_" + vm++;
	return function(t) {
		return t[e] || (t[e] = {});
	};
}
var vm = Rp();
function ym(e, t, n) {
	var r = bm(t, n), i = r.mainTypeSpecified, a = r.queryOptionMap, o = r.others, s = n ? n.defaultMainType : null;
	return !i && s && a.set(s, {}), a.each(function(t, r) {
		var i = Sm(e, r, t, {
			useDefault: s === r,
			enableAll: n && n.enableAll != null ? n.enableAll : !0,
			enableNone: n && n.enableNone != null ? n.enableNone : !0
		});
		o[r + "Models"] = i.models, o[r + "Model"] = i.models[0];
	}), o;
}
function bm(e, t) {
	var n;
	if (q(e)) {
		var r = {};
		r[e + "Index"] = 0, n = r;
	} else n = e;
	var i = X(), a = {}, o = !1;
	return U(n, function(e, n) {
		if (n === "dataIndex" || n === "dataIndexInside") a[n] = e;
		else {
			var r = n.match(/^(\w+)(Index|Id|Name)$/) || [], s = r[1], c = (r[2] || "").toLowerCase();
			if (!(!s || !c || t && t.includeMainTypes && Ts(t.includeMainTypes, s) < 0)) {
				o ||= !!s;
				var l = i.get(s) || i.set(s, {});
				l[c] = e;
			}
		}
	}), {
		mainTypeSpecified: o,
		queryOptionMap: i,
		others: a
	};
}
var xm = {
	useDefault: !0,
	enableAll: !1,
	enableNone: !1
};
function Sm(e, t, n, r) {
	r ||= xm;
	var i = n.index, a = n.id, o = n.name, s = {
		models: null,
		specified: i != null || a != null || o != null
	};
	if (!s.specified) {
		var c = void 0;
		return s.models = r.useDefault && (c = e.getComponent(t)) ? [c] : [], s;
	}
	if (i === "none" || i === !1) {
		if (r.enableNone) return s.models = [], s;
		i = -1;
	}
	return i === "all" && (i = r.enableAll ? a = o = null : -1), s.models = e.queryComponents({
		mainType: t,
		index: i,
		id: a,
		name: o
	}), s;
}
function Cm(e, t, n) {
	var r = {};
	r[t + "Id"] = e[t + "Id"], r[t + "Index"] = e[t + "Index"], r[t + "Name"] = e[t + "Name"];
	var i = {
		mainType: t,
		query: r
	};
	return n && (i.subType = n), i;
}
function wm(e, t, n) {
	e.setAttribute ? e.setAttribute(t, n) : e[t] = n;
}
function Tm(e, t) {
	return e.getAttribute ? e.getAttribute(t) : e[t];
}
function Em(e) {
	return e === "auto" ? Zo.domSupported ? "html" : "richText" : e || "html";
}
function Dm(e, t, n, r, i) {
	var a = t == null || t === "auto";
	if (r == null) return r;
	if (Ls(r)) {
		var o = Jp(n || 0, r, i);
		return xp(o, a ? Math.max(Cp(n || 0), Cp(r)) : t);
	}
	if (q(r)) return i < 1 ? n : r;
	for (var s = [], c = n, l = r, u = Math.max(c ? c.length : 0, l.length), d = 0; d < u; ++d) {
		var f = e.getDimensionInfo(d);
		if (f && f.type === "ordinal") s[d] = (i < 1 && c ? c : l)[d];
		else {
			var p = c && c[d] ? c[d] : 0, m = l[d], o = Jp(p, m, i);
			s[d] = xp(o, a ? Math.max(Cp(p), Cp(m)) : t);
		}
	}
	return s;
}
(function() {
	function e() {}
	return e.prototype.reset = function(e, t, n, r) {
		return this._list = e, this._step = r ||= 1, this._idx = t, this._end = n ?? (r > 0 ? e.length : 0), this.item = null, this.key = NaN, this;
	}, e.prototype.next = function() {
		return (this._step > 0 ? this._idx < this._end : this._idx >= this._end) && (this.item = this._list[this._idx], this.key = this._idx += this._step, !0);
	}, e;
})();
function Om() {
	return [Infinity, -Infinity];
}
function km(e, t) {
	Nm(t) && (t < e[0] && (e[0] = t), t > e[1] && (e[1] = t));
}
function Am(e, t) {
	Nm(t) && t < e[0] && (e[0] = t);
}
function jm(e, t) {
	Nm(t) && t > e[1] && (e[1] = t);
}
function Mm(e, t) {
	Pm(t[0], t[1]) && (t[0] < e[0] && (e[0] = t[0]), t[1] > e[1] && (e[1] = t[1]));
}
function Nm(e) {
	return e != null && isFinite(e);
}
function Pm(e, t) {
	return Nm(e) && Nm(t) && e <= t;
}
function Fm(e) {
	var t = e[1] - e[0];
	return isFinite(t) && t >= 0;
}
function Im(e) {
	Pm(e[0], e[1]) && e[0] > e[1] && (e[0] = e[1]);
}
function Lm() {
	var e = "__ec_once_" + Rm++;
	return function(t, n) {
		oc(t, e) || (t[e] = 1, n());
	};
}
var Rm = Rp();
function zm(e, t, n) {
	var r = X(), i = 0;
	U(e, function(a) {
		var o = t(a), s = r.get(o) || 0;
		n && n(a, s), !s && !n && (e[i++] = a), r.set(o, s + 1);
	}), n || (e.length = i);
}
function Bm(e) {
	return e.value + "";
}
function Vm(e) {
	return e + "";
}
function Hm(e, t) {
	return Y(t, !0) ? e.seriesIndex + 2 : 0;
}
function Um(e, t, n) {
	var r = e.getData().count();
	return {
		progressiveRender: n.progressiveEnabled && t.incrementalPrepareRender && r >= n.threshold,
		large: e.get("large") && r >= e.get("largeThreshold"),
		modDataCount: e.get("progressiveChunkMode") === "mod" ? e.getData().count() : null
	};
}
function Wm(e, t) {
	return {
		seriesType: e,
		overallReset: t
	};
}
function Gm(e) {
	return { overallReset: e };
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/clazz.js
var Km = ".", qm = "___EC__COMPONENT__CONTAINER___", Jm = "___EC__EXTENDED_CLASS___";
function Ym(e) {
	var t = {
		main: "",
		sub: ""
	};
	if (e) {
		var n = e.split(Km);
		t.main = n[0] || "", t.sub = n[1] || "";
	}
	return t;
}
function Xm(e) {
	Js(/^[a-zA-Z0-9_]+([.][a-zA-Z0-9_]+)?$/.test(e), "componentType \"" + e + "\" illegal");
}
function Zm(e) {
	return !!(e && e[Jm]);
}
function Qm(e, t) {
	e.$constructor = e, e.extend = function(e) {
		var t = this, n;
		return $m(t) ? n = function(e) {
			V(t, e);
			function t() {
				return e.apply(this, arguments) || this;
			}
			return t;
		}(t) : (n = function() {
			(e.$constructor || t).apply(this, arguments);
		}, Es(n, this)), H(n.prototype, e), n[Jm] = !0, n.extend = this.extend, n.superCall = rh, n.superApply = ih, n.superClass = t, n;
	};
}
function $m(e) {
	return K(e) && /^class\s/.test(Function.prototype.toString.call(e));
}
function eh(e, t) {
	e.extend = t.extend;
}
var th = Math.round(Math.random() * 10);
function nh(e) {
	var t = ["__\0is_clz", th++].join("_");
	e.prototype[t] = !0, e.isInstance = function(e) {
		return !!(e && e[t]);
	};
}
function rh(e, t) {
	var n = [...arguments].slice(2);
	return this.superClass.prototype[t].apply(e, n);
}
function ih(e, t, n) {
	return this.superClass.prototype[t].apply(e, n);
}
function ah(e) {
	var t = {};
	e.registerClass = function(e) {
		var r = e.type || e.prototype.type;
		if (r) {
			Xm(r), e.prototype.type = r;
			var i = Ym(r);
			if (!i.sub) t[i.main] = e;
			else if (i.sub !== qm) {
				var a = n(i);
				a[i.sub] = e;
			}
		}
		return e;
	}, e.getClass = function(e, n, r) {
		var i = t[e];
		if (i && i[qm] && (i = n ? i[n] : null), r && !i) throw Error(n ? "Component " + e + "." + (n || "") + " is used but not imported." : e + ".type should be specified.");
		return i;
	}, e.getClassesByMainType = function(e) {
		var n = Ym(e), r = [], i = t[n.main];
		return i && i[qm] ? U(i, function(e, t) {
			t !== qm && r.push(e);
		}) : r.push(i), r;
	}, e.hasClass = function(e) {
		return !!t[Ym(e).main];
	}, e.getAllClassMainTypes = function() {
		var e = [];
		return U(t, function(t, n) {
			e.push(n);
		}), e;
	}, e.hasSubTypes = function(e) {
		var n = t[Ym(e).main];
		return n && n[qm];
	};
	function n(e) {
		var n = t[e.main];
		return n && n[qm] || (n = t[e.main] = {}, n[qm] = !0), n;
	}
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/model/mixin/makeStyleMapper.js
function oh(e, t) {
	for (var n = 0; n < e.length; n++) e[n][1] || (e[n][1] = e[n][0]);
	return t ||= !1, function(n, r, i) {
		for (var a = {}, o = 0; o < e.length; o++) {
			var s = e[o][1];
			if (!(r && Ts(r, s) >= 0 || i && Ts(i, s) < 0)) {
				var c = n.getShallow(s, t);
				c != null && (a[e[o][0]] = c);
			}
		}
		return a;
	};
}
var sh = oh([
	["fill", "color"],
	["shadowBlur"],
	["shadowOffsetX"],
	["shadowOffsetY"],
	["opacity"],
	["shadowColor"]
]), ch = function() {
	function e() {}
	return e.prototype.getAreaStyle = function(e, t) {
		return sh(this, e, t);
	}, e;
}(), lh = new Lu(50);
function uh(e) {
	if (typeof e == "string") {
		var t = lh.get(e);
		return t && t.image;
	}
	return e;
}
function dh(e, t, n, r, i) {
	if (!e) return t;
	if (typeof e == "string") {
		if (t && t.__zrImageSrc === e || !n) return t;
		var a = lh.get(e), o = {
			hostEl: n,
			cb: r,
			cbPayload: i
		};
		return a ? (t = a.image, !ph(t) && a.pending.push(o)) : (t = as.loadImage(e, fh, fh), t.__zrImageSrc = e, lh.put(e, t.__cachedImgObj = {
			image: t,
			pending: [o]
		})), t;
	}
	return e;
}
function fh() {
	var e = this.__cachedImgObj;
	this.onload = this.onerror = this.__cachedImgObj = null;
	for (var t = 0; t < e.pending.length; t++) {
		var n = e.pending[t], r = n.cb;
		r && r(this, n.cbPayload), n.hostEl.dirty();
	}
	e.pending.length = 0;
}
function ph(e) {
	return e && e.width && e.height;
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/helper/parseText.js
var mh = /\{([a-zA-Z0-9_]+)\|([^}]*)\}/g;
function hh(e, t, n, r, i, a) {
	if (!n) e.text = "", e.isTruncated = !1;
	else {
		var o = (t + "").split("\n");
		a = gh(n, r, i, a);
		for (var s = !1, c = {}, l = 0, u = o.length; l < u; l++) _h(c, o[l], a), o[l] = c.textLine, s ||= c.isTruncated;
		e.text = o.join("\n"), e.isTruncated = s;
	}
}
function gh(e, t, n, r) {
	r ||= {};
	var i = H({}, r);
	n = Y(n, "..."), i.maxIterations = Y(r.maxIterations, 2);
	var a = i.minChar = Y(r.minChar, 0), o = i.fontMeasureInfo = _f(t), s = o.asciiCharWidth;
	i.placeholder = Y(r.placeholder, "");
	for (var c = e = Math.max(0, e - 1), l = 0; l < a && c >= s; l++) c -= s;
	var u = Cf(o, n);
	return u > c && (n = "", u = 0), c = e - u, i.ellipsis = n, i.ellipsisWidth = u, i.contentWidth = c, i.containerWidth = e, i;
}
function _h(e, t, n) {
	var r = n.containerWidth, i = n.contentWidth, a = n.fontMeasureInfo;
	if (!r) e.textLine = "", e.isTruncated = !1;
	else {
		var o = Cf(a, t);
		if (o <= r) e.textLine = t, e.isTruncated = !1;
		else {
			for (var s = 0;; s++) {
				if (o <= i || s >= n.maxIterations) {
					t += n.ellipsis;
					break;
				}
				var c = s === 0 ? vh(t, i, a) : o > 0 ? Math.floor(t.length * i / o) : 0;
				t = t.substr(0, c), o = Cf(a, t);
			}
			t === "" && (t = n.placeholder), e.textLine = t, e.isTruncated = !0;
		}
	}
}
function vh(e, t, n) {
	for (var r = 0, i = 0, a = e.length; i < a && r < t; i++) r += Sf(n, e.charCodeAt(i));
	return i;
}
function yh(e, t, n, r) {
	var i = Mh(e), a = t.overflow, o = t.padding, s = o ? o[1] + o[3] : 0, c = o ? o[0] + o[2] : 0, l = t.font, u = a === "truncate", d = Of(l), f = Y(t.lineHeight, d), p = t.lineOverflow === "truncate", m = !1, h = t.width;
	h == null && n != null && (h = n - s);
	var g = t.height;
	g == null && r != null && (g = r - c);
	var _ = h != null && (a === "break" || a === "breakAll") ? i ? Oh(i, t.font, h, a === "breakAll", 0).lines : [] : i ? i.split("\n") : [], v = _.length * f;
	if (g ??= v, v > g && p) {
		var y = Math.floor(g / f);
		m ||= _.length > y, _ = _.slice(0, y), v = _.length * f;
	}
	if (i && u && h != null) for (var b = gh(h, l, t.ellipsis, {
		minChar: t.truncateMinChar,
		placeholder: t.placeholder
	}), x = {}, S = 0; S < _.length; S++) _h(x, _[S], b), _[S] = x.textLine, m ||= x.isTruncated;
	for (var C = g, w = 0, T = _f(l), S = 0; S < _.length; S++) w = Math.max(Cf(T, _[S]), w);
	h ??= w;
	var E = h;
	return C += c, E += s, {
		lines: _,
		height: g,
		outerWidth: E,
		outerHeight: C,
		lineHeight: f,
		calculatedLineHeight: d,
		contentWidth: w,
		contentHeight: v,
		width: h,
		isTruncated: m
	};
}
var bh = function() {
	function e() {}
	return e;
}(), xh = function() {
	function e(e) {
		this.tokens = [], e && (this.tokens = e);
	}
	return e;
}(), Sh = function() {
	function e() {
		this.width = 0, this.height = 0, this.contentWidth = 0, this.contentHeight = 0, this.outerWidth = 0, this.outerHeight = 0, this.lines = [], this.isTruncated = !1;
	}
	return e;
}();
function Ch(e, t, n, r, i) {
	var a = new Sh(), o = Mh(e);
	if (!o) return a;
	var s = t.padding, c = s ? s[1] + s[3] : 0, l = s ? s[0] + s[2] : 0, u = t.width;
	u == null && n != null && (u = n - c);
	var d = t.height;
	d == null && r != null && (d = r - l);
	for (var f = t.overflow, p = (f === "break" || f === "breakAll") && u != null ? {
		width: u,
		accumWidth: 0,
		breakAll: f === "breakAll"
	} : null, m = mh.lastIndex = 0, h; (h = mh.exec(o)) != null;) {
		var g = h.index;
		g > m && wh(a, o.substring(m, g), t, p), wh(a, h[2], t, p, h[1]), m = mh.lastIndex;
	}
	m < o.length && wh(a, o.substring(m, o.length), t, p);
	var _ = [], v = 0, y = 0, b = f === "truncate", x = t.lineOverflow === "truncate", S = {};
	function C(e, t, n) {
		e.width = t, e.lineHeight = n, v += n, y = Math.max(y, t);
	}
	outer: for (var w = 0; w < a.lines.length; w++) {
		for (var T = a.lines[w], E = 0, D = 0, O = 0; O < T.tokens.length; O++) {
			var k = T.tokens[O], A = k.styleName && t.rich[k.styleName] || {}, j = k.textPadding = A.padding, ee = j ? j[1] + j[3] : 0, te = k.font = A.font || t.font;
			k.contentHeight = Of(te);
			var ne = Y(A.height, k.contentHeight);
			if (k.innerHeight = ne, j && (ne += j[0] + j[2]), k.height = ne, k.lineHeight = Gs(A.lineHeight, t.lineHeight, ne), k.align = A && A.align || i, k.verticalAlign = A && A.verticalAlign || "middle", x && d != null && v + k.lineHeight > d) {
				var M = a.lines.length;
				O > 0 ? (T.tokens = T.tokens.slice(0, O), C(T, D, E), a.lines = a.lines.slice(0, w + 1)) : a.lines = a.lines.slice(0, w), a.isTruncated = a.isTruncated || a.lines.length < M;
				break outer;
			}
			var re = A.width, ie = re == null || re === "auto";
			if (typeof re == "string" && re.charAt(re.length - 1) === "%") k.percentWidth = re, _.push(k), k.contentWidth = Cf(_f(te), k.text);
			else {
				if (ie) {
					var ae = A.backgroundColor, oe = ae && ae.image;
					oe && (oe = uh(oe), ph(oe) && (k.width = Math.max(k.width, oe.width * ne / oe.height)));
				}
				var se = b && u != null ? u - D : null;
				se != null && se < k.width ? !ie || se < ee ? (k.text = "", k.width = k.contentWidth = 0) : (hh(S, k.text, se - ee, te, t.ellipsis, { minChar: t.truncateMinChar }), k.text = S.text, a.isTruncated = a.isTruncated || S.isTruncated, k.width = k.contentWidth = Cf(_f(te), k.text)) : k.contentWidth = Cf(_f(te), k.text);
			}
			k.width += ee, D += k.width, A && (E = Math.max(E, k.lineHeight));
		}
		C(T, D, E);
	}
	a.outerWidth = a.width = Y(u, y), a.outerHeight = a.height = Y(d, v), a.contentHeight = v, a.contentWidth = y, a.outerWidth += c, a.outerHeight += l;
	for (var w = 0; w < _.length; w++) {
		var k = _[w], ce = k.percentWidth;
		k.width = parseInt(ce, 10) / 100 * a.width;
	}
	return a;
}
function wh(e, t, n, r, i) {
	var a = t === "", o = i && n.rich[i] || {}, s = e.lines, c = o.font || n.font, l = !1, u, d;
	if (r) {
		var f = o.padding, p = f ? f[1] + f[3] : 0;
		if (o.width != null && o.width !== "auto") {
			var m = kf(o.width, r.width) + p;
			s.length > 0 && m + r.accumWidth > r.width && (u = t.split("\n"), l = !0), r.accumWidth = m;
		} else {
			var h = Oh(t, c, r.width, r.breakAll, r.accumWidth);
			r.accumWidth = h.accumWidth + p, d = h.linesWidths, u = h.lines;
		}
	}
	u ||= t.split("\n");
	for (var g = _f(c), _ = 0; _ < u.length; _++) {
		var v = u[_], y = new bh();
		if (y.styleName = i, y.text = v, y.isLineHolder = !v && !a, y.width = typeof o.width == "number" ? o.width : d ? d[_] : Cf(g, v), !_ && !l) {
			var b = (s[s.length - 1] || (s[0] = new xh())).tokens, x = b.length;
			x === 1 && b[0].isLineHolder ? b[0] = y : (v || !x || a) && b.push(y);
		} else s.push(new xh([y]));
	}
}
function Th(e) {
	var t = e.charCodeAt(0);
	return t >= 32 && t <= 591 || t >= 880 && t <= 4351 || t >= 4608 && t <= 5119 || t >= 7680 && t <= 8303;
}
var Eh = ks(",&?/;] ".split(""), function(e, t) {
	return e[t] = !0, e;
}, {});
function Dh(e) {
	return !Th(e) || !!Eh[e];
}
function Oh(e, t, n, r, i) {
	for (var a = [], o = [], s = "", c = "", l = 0, u = 0, d = _f(t), f = 0; f < e.length; f++) {
		var p = e.charAt(f);
		if (p === "\n") c && (s += c, u += l), a.push(s), o.push(u), s = "", c = "", l = 0, u = 0;
		else {
			var m = Sf(d, p.charCodeAt(0)), h = !r && !Dh(p);
			(a.length ? u + m > n : i + u + m > n) ? u ? (s || c) && (h ? (s || (s = c, c = "", l = 0, u = l), a.push(s), o.push(u - l), c += p, l += m, s = "", u = l) : (c && (s += c, c = "", l = 0), a.push(s), o.push(u), s = p, u = m)) : h ? (a.push(c), o.push(l), c = p, l = m) : (a.push(p), o.push(m)) : (u += m, h ? (c += p, l += m) : (c && (s += c, c = "", l = 0), s += p));
		}
	}
	return c && (s += c), s && (a.push(s), o.push(u)), a.length === 1 && (u += i), {
		accumWidth: u,
		lines: a,
		linesWidths: o
	};
}
function kh(e, t, n, r, i, a) {
	if (e.baseX = n, e.baseY = r, e.outerWidth = e.outerHeight = null, t) {
		var o = t.width * 2, s = t.height * 2;
		Z.set(Ah, Ef(n, o, i), Df(r, s, a), o, s), Z.intersect(t, Ah, null, jh);
		var c = jh.outIntersectRect;
		e.outerWidth = c.width, e.outerHeight = c.height, e.baseX = Ef(c.x, c.width, i, !0), e.baseY = Df(c.y, c.height, a, !0);
	}
}
var Ah = new Z(0, 0, 0, 0), jh = {
	outIntersectRect: {},
	clamp: !0
};
function Mh(e) {
	return e == null ? e = "" : e += "";
}
function Nh(e) {
	var t = Mh(e.text), n = e.font;
	return Ph(e, Cf(_f(n), t), Of(n), null);
}
function Ph(e, t, n, r) {
	var i = new Z(Ef(e.x || 0, t, e.textAlign), Df(e.y || 0, n, e.textBaseline), t, n), a = r ?? (Fh(e) ? e.lineWidth : 0);
	return a > 0 && (i.x -= a / 2, i.y -= a / 2, i.width += a, i.height += a), i;
}
function Fh(e) {
	var t = e.stroke;
	return t != null && t !== "none" && e.lineWidth > 0;
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/Displayable.js
var Ih = "__zr_style_" + Math.round(Math.random() * 10), Lh = {
	shadowBlur: 0,
	shadowOffsetX: 0,
	shadowOffsetY: 0,
	shadowColor: "#000",
	opacity: 1,
	blend: "source-over"
}, Rh = { style: {
	shadowBlur: !0,
	shadowOffsetX: !0,
	shadowOffsetY: !0,
	shadowColor: !0,
	opacity: !0
} };
Lh[Ih] = !0;
var zh = [
	"z",
	"z2",
	"invisible"
], Bh = ["invisible"], Vh = function(e) {
	V(t, e);
	function t(t) {
		return e.call(this, t) || this;
	}
	return t.prototype._init = function(t) {
		for (var n = Ms(t), r = 0; r < n.length; r++) {
			var i = n[r];
			i === "style" ? this.useStyle(t[i]) : e.prototype.attrKV.call(this, i, t[i]);
		}
		this.style || this.useStyle({});
	}, t.prototype.beforeBrush = function(e) {}, t.prototype.afterBrush = function() {}, t.prototype.innerBeforeBrush = function() {}, t.prototype.innerAfterBrush = function() {}, t.prototype.shouldBePainted = function(e, t, n, r) {
		var i = this.transform;
		if (this.ignore || this.invisible || this.style.opacity === 0 || this.culling && Wh(this, e, t) || i && !i[0] && !i[3]) return !1;
		if (n && this.__clipPaths && this.__clipPaths.length) {
			for (var a = 0; a < this.__clipPaths.length; ++a) if (this.__clipPaths[a].isZeroArea()) return !1;
		}
		if (r && this.parent) for (var o = this.parent; o;) {
			if (o.ignore) return !1;
			o = o.parent;
		}
		return !0;
	}, t.prototype.contain = function(e, t) {
		return this.rectContain(e, t);
	}, t.prototype.traverse = function(e, t) {
		e.call(t, this);
	}, t.prototype.rectContain = function(e, t) {
		var n = this.transformCoordToLocal(e, t);
		return this.getBoundingRect().contain(n[0], n[1]);
	}, t.prototype.getPaintRect = function() {
		var e = this._paintRect;
		if (!this._paintRect || this.__dirty) {
			var t = this.transform, n = this.getBoundingRect(), r = this.style, i = r.shadowBlur || 0, a = r.shadowOffsetX || 0, o = r.shadowOffsetY || 0;
			e = this._paintRect ||= new Z(0, 0, 0, 0), t ? Z.applyTransform(e, n, t) : e.copy(n), (i || a || o) && (e.width += i * 2 + Math.abs(a), e.height += i * 2 + Math.abs(o), e.x = Math.min(e.x, e.x + a - i), e.y = Math.min(e.y, e.y + o - i));
			var s = this.dirtyRectTolerance;
			e.isZero() || (e.x = Math.floor(e.x - s), e.y = Math.floor(e.y - s), e.width = Math.ceil(e.width + 1 + s * 2), e.height = Math.ceil(e.height + 1 + s * 2));
		}
		return e;
	}, t.prototype.setPrevPaintRect = function(e) {
		e ? (this._prevPaintRect = this._prevPaintRect || new Z(0, 0, 0, 0), this._prevPaintRect.copy(e)) : this._prevPaintRect = null;
	}, t.prototype.getPrevPaintRect = function() {
		return this._prevPaintRect;
	}, t.prototype.animateStyle = function(e) {
		return this.animate("style", e);
	}, t.prototype.updateDuringAnimation = function(e) {
		e === "style" ? this.dirtyStyle() : this.markRedraw();
	}, t.prototype.attrKV = function(t, n) {
		t === "style" ? this.style ? this.setStyle(n) : this.useStyle(n) : e.prototype.attrKV.call(this, t, n);
	}, t.prototype.setStyle = function(e, t) {
		return typeof e == "string" ? this.style[e] = t : H(this.style, e), this.dirtyStyle(), this;
	}, t.prototype.dirtyStyle = function(e) {
		e || this.markRedraw(), this.__dirty |= 2, this._rect &&= null;
	}, t.prototype.dirty = function() {
		this.dirtyStyle();
	}, t.prototype.styleChanged = function() {
		return !!(this.__dirty & 2);
	}, t.prototype.styleUpdated = function() {
		this.__dirty &= -3;
	}, t.prototype.createStyle = function(e) {
		return ic(Lh, e);
	}, t.prototype.useStyle = function(e) {
		e[Ih] || (e = this.createStyle(e)), this.style = e, this.dirtyStyle();
	}, t.prototype._useHoverStyle = function(e) {
		this.__hoverStyle = e;
	}, t.prototype.isStyleObject = function(e) {
		return e[Ih];
	}, t.prototype._innerSaveToNormal = function(t) {
		e.prototype._innerSaveToNormal.call(this, t);
		var n = this._normalState;
		t.style && !n.style && (n.style = this._mergeStyle(this.createStyle(), this.style)), this._savePrimaryToNormal(t, n, zh);
	}, t.prototype._applyStateObj = function(t, n, r, i, a, o) {
		e.prototype._applyStateObj.call(this, t, n, r, i, a, o);
		var s = !(n && i), c = this.__inHover === 1, l;
		if (n && n.style ? a ? i ? l = n.style : (l = this._mergeStyle(this.createStyle(), r.style), this._mergeStyle(l, n.style)) : (l = this._mergeStyle(this.createStyle(), i ? this.style : r.style), this._mergeStyle(l, n.style)) : s && (l = r.style), l) {
			if (a) {
				var u = this.style;
				if (this.style = this.createStyle(s ? {} : u), s) for (var d = Ms(u), f = 0; f < d.length; f++) {
					var p = d[f];
					p in l && (l[p] = l[p], this.style[p] = u[p]);
				}
				for (var m = Ms(l), f = 0; f < m.length; f++) {
					var p = m[f];
					this.style[p] = this.style[p];
				}
				this._transitionState(t, { style: l }, o, this.getAnimationStyleProps());
			} else c ? this._useHoverStyle(l) : this.useStyle(l);
		}
		if (!c) for (var h = this.__inHover ? Bh : zh, f = 0; f < h.length; f++) {
			var p = h[f];
			n && n[p] != null ? this[p] = n[p] : s && r[p] != null && (this[p] = r[p]);
		}
	}, t.prototype._mergeStates = function(t) {
		for (var n = e.prototype._mergeStates.call(this, t), r, i = 0; i < t.length; i++) {
			var a = t[i];
			a.style && (r ||= {}, this._mergeStyle(r, a.style));
		}
		return r && (n.style = r), n;
	}, t.prototype._mergeStyle = function(e, t) {
		return H(e, t), e;
	}, t.prototype.getAnimationStyleProps = function() {
		return Rh;
	}, t.initDefaultProps = (function() {
		var e = t.prototype;
		e.type = "displayable", e.invisible = !1, e.z = 0, e.z2 = 0, e.zlevel = 0, e.culling = !1, e.cursor = "pointer", e.rectHover = !1, e.incremental = 0, e._rect = null, e.dirtyRectTolerance = 0, e.__dirty = 3;
	})(), t;
}(Lf), Hh = new Z(0, 0, 0, 0), Uh = new Z(0, 0, 0, 0);
function Wh(e, t, n) {
	return Hh.copy(e.getBoundingRect()), e.transform && Hh.applyTransform(e.transform), Uh.width = t, Uh.height = n, !Hh.intersect(Uh);
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/core/bbox.js
var Gh = Math.min, Kh = Math.max, qh = Math.sin, Jh = Math.cos, Yh = Math.PI * 2, Xh = lc(), Zh = lc(), Qh = lc();
function $h(e, t, n, r, i, a) {
	i[0] = Gh(e, n), i[1] = Gh(t, r), a[0] = Kh(e, n), a[1] = Kh(t, r);
}
var eg = [], tg = [];
function ng(e, t, n, r, i, a, o, s, c, l) {
	var u = xu, d = vu, f = u(e, n, i, o, eg);
	c[0] = Infinity, c[1] = Infinity, l[0] = -Infinity, l[1] = -Infinity;
	for (var p = 0; p < f; p++) {
		var m = d(e, n, i, o, eg[p]);
		c[0] = Gh(m, c[0]), l[0] = Kh(m, l[0]);
	}
	f = u(t, r, a, s, tg);
	for (var p = 0; p < f; p++) {
		var h = d(t, r, a, s, tg[p]);
		c[1] = Gh(h, c[1]), l[1] = Kh(h, l[1]);
	}
	c[0] = Gh(e, c[0]), l[0] = Kh(e, l[0]), c[0] = Gh(o, c[0]), l[0] = Kh(o, l[0]), c[1] = Gh(t, c[1]), l[1] = Kh(t, l[1]), c[1] = Gh(s, c[1]), l[1] = Kh(s, l[1]);
}
function rg(e, t, n, r, i, a, o, s) {
	var c = Ou, l = Tu, u = Kh(Gh(c(e, n, i), 1), 0), d = Kh(Gh(c(t, r, a), 1), 0), f = l(e, n, i, u), p = l(t, r, a, d);
	o[0] = Gh(e, i, f), o[1] = Gh(t, a, p), s[0] = Kh(e, i, f), s[1] = Kh(t, a, p);
}
function ig(e, t, n, r, i, a, o, s, c) {
	var l = wc, u = Tc, d = Math.abs(i - a);
	if (d % Yh < 1e-4 && d > 1e-4) s[0] = e - n, s[1] = t - r, c[0] = e + n, c[1] = t + r;
	else {
		if (Xh[0] = Jh(i) * n + e, Xh[1] = qh(i) * r + t, Zh[0] = Jh(a) * n + e, Zh[1] = qh(a) * r + t, l(s, Xh, Zh), u(c, Xh, Zh), i %= Yh, i < 0 && (i += Yh), a %= Yh, a < 0 && (a += Yh), i > a && !o ? a += Yh : i < a && o && (i += Yh), o) {
			var f = a;
			a = i, i = f;
		}
		for (var p = 0; p < a; p += Math.PI / 2) p > i && (Qh[0] = Jh(p) * n + e, Qh[1] = qh(p) * r + t, l(s, Qh, s), u(c, Qh, c));
	}
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/core/PathProxy.js
var ag = {
	M: 1,
	L: 2,
	C: 3,
	Q: 4,
	A: 5,
	Z: 6,
	R: 7
}, og = [], sg = [], cg = [], lg = [], ug = [], dg = [], fg = Math.min, pg = Math.max, mg = Math.cos, hg = Math.sin, gg = Math.abs, _g = Math.PI, vg = _g * 2, yg = typeof Float32Array < "u", bg = [];
function xg(e) {
	return Math.round(e / _g * 1e8) / 1e8 % 2 * _g;
}
function Sg(e, t) {
	var n = xg(e[0]);
	n < 0 && (n += vg);
	var r = n - e[0], i = e[1];
	i += r, !t && i - n >= vg ? i = n + vg : t && n - i >= vg ? i = n - vg : !t && n > i ? i = n + (vg - xg(n - i)) : t && n < i && (i = n - (vg - xg(i - n))), e[0] = n, e[1] = i;
}
var Cg = function() {
	function e(e) {
		this.dpr = 1, this._xi = 0, this._yi = 0, this._x0 = 0, this._y0 = 0, this._len = 0, e && (this._saveData = !1), this._saveData && (this.data = []);
	}
	return e.prototype.increaseVersion = function() {
		this._version++;
	}, e.prototype.getVersion = function() {
		return this._version;
	}, e.prototype.setScale = function(e, t, n) {
		n ||= 0, n > 0 && (this._ux = gg(n / ef / e) || 0, this._uy = gg(n / ef / t) || 0);
	}, e.prototype.setDPR = function(e) {
		this.dpr = e;
	}, e.prototype.setContext = function(e) {
		this._ctx = e;
	}, e.prototype.getContext = function() {
		return this._ctx;
	}, e.prototype.beginPath = function() {
		return this._ctx && this._ctx.beginPath(), this.reset(), this;
	}, e.prototype.reset = function() {
		this._saveData && (this._len = 0), this._pathSegLen && (this._pathSegLen = null, this._pathLen = 0), this._version++;
	}, e.prototype.moveTo = function(e, t) {
		return this._drawPendingPt(), this.addData(ag.M, e, t), this._ctx && this._ctx.moveTo(e, t), this._x0 = e, this._y0 = t, this._xi = e, this._yi = t, this;
	}, e.prototype.lineTo = function(e, t) {
		var n = gg(e - this._xi), r = gg(t - this._yi), i = n > this._ux || r > this._uy;
		if (this.addData(ag.L, e, t), this._ctx && i && this._ctx.lineTo(e, t), i) this._xi = e, this._yi = t, this._pendingPtDist = 0;
		else {
			var a = n * n + r * r;
			a > this._pendingPtDist && (this._pendingPtX = e, this._pendingPtY = t, this._pendingPtDist = a);
		}
		return this;
	}, e.prototype.bezierCurveTo = function(e, t, n, r, i, a) {
		return this._drawPendingPt(), this.addData(ag.C, e, t, n, r, i, a), this._ctx && this._ctx.bezierCurveTo(e, t, n, r, i, a), this._xi = i, this._yi = a, this;
	}, e.prototype.quadraticCurveTo = function(e, t, n, r) {
		return this._drawPendingPt(), this.addData(ag.Q, e, t, n, r), this._ctx && this._ctx.quadraticCurveTo(e, t, n, r), this._xi = n, this._yi = r, this;
	}, e.prototype.arc = function(e, t, n, r, i, a) {
		this._drawPendingPt(), bg[0] = r, bg[1] = i, Sg(bg, a), r = bg[0], i = bg[1];
		var o = i - r;
		return this.addData(ag.A, e, t, n, n, r, o, 0, +!a), this._ctx && this._ctx.arc(e, t, n, r, i, a), this._xi = mg(i) * n + e, this._yi = hg(i) * n + t, this;
	}, e.prototype.arcTo = function(e, t, n, r, i) {
		return this._drawPendingPt(), this._ctx && this._ctx.arcTo(e, t, n, r, i), this;
	}, e.prototype.rect = function(e, t, n, r) {
		return this._drawPendingPt(), this._ctx && this._ctx.rect(e, t, n, r), this.addData(ag.R, e, t, n, r), this;
	}, e.prototype.closePath = function() {
		this._drawPendingPt(), this.addData(ag.Z);
		var e = this._ctx, t = this._x0, n = this._y0;
		return e && e.closePath(), this._xi = t, this._yi = n, this;
	}, e.prototype.fill = function(e) {
		e && e.fill(), this.toStatic();
	}, e.prototype.stroke = function(e) {
		e && e.stroke(), this.toStatic();
	}, e.prototype.len = function() {
		return this._len;
	}, e.prototype.setData = function(e) {
		if (this._saveData) {
			var t = e.length;
			!(this.data && this.data.length === t) && yg && (this.data = new Float32Array(t));
			for (var n = 0; n < t; n++) this.data[n] = e[n];
			this._len = t;
		}
	}, e.prototype.appendPath = function(e) {
		if (this._saveData) {
			e instanceof Array || (e = [e]);
			for (var t = e.length, n = 0, r = this._len, i = 0; i < t; i++) n += e[i].len();
			var a = this.data;
			if (yg && (a instanceof Float32Array || !a) && (this.data = new Float32Array(r + n), r > 0 && a)) for (var o = 0; o < r; o++) this.data[o] = a[o];
			for (var i = 0; i < t; i++) for (var s = e[i].data, o = 0; o < s.length; o++) this.data[r++] = s[o];
			this._len = r;
		}
	}, e.prototype.addData = function(e, t, n, r, i, a, o, s, c) {
		if (this._saveData) {
			var l = this.data;
			this._len + arguments.length > l.length && (this._expandData(), l = this.data);
			for (var u = 0; u < arguments.length; u++) l[this._len++] = arguments[u];
		}
	}, e.prototype._drawPendingPt = function() {
		this._pendingPtDist > 0 && (this._ctx && this._ctx.lineTo(this._pendingPtX, this._pendingPtY), this._pendingPtDist = 0);
	}, e.prototype._expandData = function() {
		if (!(this.data instanceof Array)) {
			for (var e = [], t = 0; t < this._len; t++) e[t] = this.data[t];
			this.data = e;
		}
	}, e.prototype.toStatic = function() {
		if (this._saveData) {
			this._drawPendingPt();
			var e = this.data;
			e instanceof Array && (e.length = this._len, yg && this._len > 11 && (this.data = new Float32Array(e)));
		}
	}, e.prototype.getBoundingRect = function() {
		cg[0] = cg[1] = ug[0] = ug[1] = Number.MAX_VALUE, lg[0] = lg[1] = dg[0] = dg[1] = -Number.MAX_VALUE;
		for (var e = this.data, t = 0, n = 0, r = 0, i = 0, a = 0; a < this._len;) {
			var o = e[a++], s = a === 1;
			switch (s && (t = e[a], n = e[a + 1], r = t, i = n), o) {
				case ag.M:
					t = r = e[a++], n = i = e[a++], ug[0] = r, ug[1] = i, dg[0] = r, dg[1] = i;
					break;
				case ag.L:
					$h(t, n, e[a], e[a + 1], ug, dg), t = e[a++], n = e[a++];
					break;
				case ag.C:
					ng(t, n, e[a++], e[a++], e[a++], e[a++], e[a], e[a + 1], ug, dg), t = e[a++], n = e[a++];
					break;
				case ag.Q:
					rg(t, n, e[a++], e[a++], e[a], e[a + 1], ug, dg), t = e[a++], n = e[a++];
					break;
				case ag.A:
					var c = e[a++], l = e[a++], u = e[a++], d = e[a++], f = e[a++], p = e[a++] + f;
					a += 1;
					var m = !e[a++];
					s && (r = mg(f) * u + c, i = hg(f) * d + l), ig(c, l, u, d, f, p, m, ug, dg), t = mg(p) * u + c, n = hg(p) * d + l;
					break;
				case ag.R:
					r = t = e[a++], i = n = e[a++];
					var h = e[a++], g = e[a++];
					$h(r, i, r + h, i + g, ug, dg);
					break;
				case ag.Z: t = r, n = i;
			}
			wc(cg, cg, ug), Tc(lg, lg, dg);
		}
		return a === 0 && (cg[0] = cg[1] = lg[0] = lg[1] = 0), new Z(cg[0], cg[1], lg[0] - cg[0], lg[1] - cg[1]);
	}, e.prototype._calculateLength = function() {
		var e = this.data, t = this._len, n = this._ux, r = this._uy, i = 0, a = 0, o = 0, s = 0;
		this._pathSegLen ||= [];
		for (var c = this._pathSegLen, l = 0, u = 0, d = 0; d < t;) {
			var f = e[d++], p = d === 1;
			p && (i = e[d], a = e[d + 1], o = i, s = a);
			var m = -1;
			switch (f) {
				case ag.M:
					i = o = e[d++], a = s = e[d++];
					break;
				case ag.L:
					var h = e[d++], g = e[d++], _ = h - i, v = g - a;
					(gg(_) > n || gg(v) > r || d === t - 1) && (m = Math.sqrt(_ * _ + v * v), i = h, a = g);
					break;
				case ag.C:
					var y = e[d++], b = e[d++], h = e[d++], g = e[d++], x = e[d++], S = e[d++];
					m = wu(i, a, y, b, h, g, x, S, 10), i = x, a = S;
					break;
				case ag.Q:
					var y = e[d++], b = e[d++], h = e[d++], g = e[d++];
					m = ju(i, a, y, b, h, g, 10), i = h, a = g;
					break;
				case ag.A:
					var C = e[d++], w = e[d++], T = e[d++], E = e[d++], D = e[d++], O = e[d++], k = O + D;
					d += 1, p && (o = mg(D) * T + C, s = hg(D) * E + w), m = pg(T, E) * fg(vg, Math.abs(O)), i = mg(k) * T + C, a = hg(k) * E + w;
					break;
				case ag.R:
					o = i = e[d++], s = a = e[d++];
					var A = e[d++], j = e[d++];
					m = A * 2 + j * 2;
					break;
				case ag.Z:
					var _ = o - i, v = s - a;
					m = Math.sqrt(_ * _ + v * v), i = o, a = s;
			}
			m >= 0 && (c[u++] = m, l += m);
		}
		return this._pathLen = l, l;
	}, e.prototype.rebuildPath = function(e, t) {
		var n = this.data, r = this._ux, i = this._uy, a = this._len, o, s, c, l, u, d, f = t < 1, p, m, h = 0, g = 0, _, v = 0, y, b;
		if (!(f && (this._pathSegLen || this._calculateLength(), p = this._pathSegLen, m = this._pathLen, _ = t * m, !_))) lo: for (var x = 0; x < a;) {
			var S = n[x++], C = x === 1;
			switch (C && (c = n[x], l = n[x + 1], o = c, s = l), S !== ag.L && v > 0 && (e.lineTo(y, b), v = 0), S) {
				case ag.M:
					o = c = n[x++], s = l = n[x++], e.moveTo(c, l);
					break;
				case ag.L:
					u = n[x++], d = n[x++];
					var w = gg(u - c), T = gg(d - l);
					if (w > r || T > i) {
						if (f) {
							var E = p[g++];
							if (h + E > _) {
								var D = (_ - h) / E;
								e.lineTo(c * (1 - D) + u * D, l * (1 - D) + d * D);
								break lo;
							}
							h += E;
						}
						e.lineTo(u, d), c = u, l = d, v = 0;
					} else {
						var O = w * w + T * T;
						O > v && (y = u, b = d, v = O);
					}
					break;
				case ag.C:
					var k = n[x++], A = n[x++], j = n[x++], ee = n[x++], te = n[x++], ne = n[x++];
					if (f) {
						var E = p[g++];
						if (h + E > _) {
							var D = (_ - h) / E;
							Su(c, k, j, te, D, og), Su(l, A, ee, ne, D, sg), e.bezierCurveTo(og[1], sg[1], og[2], sg[2], og[3], sg[3]);
							break lo;
						}
						h += E;
					}
					e.bezierCurveTo(k, A, j, ee, te, ne), c = te, l = ne;
					break;
				case ag.Q:
					var k = n[x++], A = n[x++], j = n[x++], ee = n[x++];
					if (f) {
						var E = p[g++];
						if (h + E > _) {
							var D = (_ - h) / E;
							ku(c, k, j, D, og), ku(l, A, ee, D, sg), e.quadraticCurveTo(og[1], sg[1], og[2], sg[2]);
							break lo;
						}
						h += E;
					}
					e.quadraticCurveTo(k, A, j, ee), c = j, l = ee;
					break;
				case ag.A:
					var M = n[x++], re = n[x++], ie = n[x++], ae = n[x++], oe = n[x++], se = n[x++], ce = n[x++], le = !n[x++], ue = ie > ae ? ie : ae, de = gg(ie - ae) > .001, fe = oe + se, N = !1;
					if (f) {
						var E = p[g++];
						h + E > _ && (fe = oe + se * (_ - h) / E, N = !0), h += E;
					}
					if (de && e.ellipse ? e.ellipse(M, re, ie, ae, ce, oe, fe, le) : e.arc(M, re, ue, oe, fe, le), N) break lo;
					C && (o = mg(oe) * ie + M, s = hg(oe) * ae + re), c = mg(fe) * ie + M, l = hg(fe) * ae + re;
					break;
				case ag.R:
					o = c = n[x], s = l = n[x + 1], u = n[x++], d = n[x++];
					var P = n[x++], pe = n[x++];
					if (f) {
						var E = p[g++];
						if (h + E > _) {
							var me = _ - h;
							e.moveTo(u, d), e.lineTo(u + fg(me, P), d), me -= P, me > 0 && e.lineTo(u + P, d + fg(me, pe)), me -= pe, me > 0 && e.lineTo(u + pg(P - me, 0), d + pe), me -= P, me > 0 && e.lineTo(u, d + pg(pe - me, 0));
							break lo;
						}
						h += E;
					}
					e.rect(u, d, P, pe);
					break;
				case ag.Z:
					if (f) {
						var E = p[g++];
						if (h + E > _) {
							var D = (_ - h) / E;
							e.lineTo(c * (1 - D) + o * D, l * (1 - D) + s * D);
							break lo;
						}
						h += E;
					}
					e.closePath(), c = o, l = s;
			}
		}
	}, e.prototype.clone = function() {
		var t = new e(), n = this.data;
		return t.data = n.slice ? n.slice() : Array.prototype.slice.call(n), t._len = this._len, t;
	}, e.prototype.canSave = function() {
		return !!this._saveData;
	}, e.CMD = ag, e.initDefaultProps = (function() {
		var t = e.prototype;
		t._saveData = !0, t._ux = 0, t._uy = 0, t._pendingPtDist = 0, t._version = 0;
	})(), e;
}();
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/contain/line.js
function wg(e, t, n, r, i, a, o) {
	if (i === 0) return !1;
	var s = i, c = 0, l = e;
	if (o > t + s && o > r + s || o < t - s && o < r - s || a > e + s && a > n + s || a < e - s && a < n - s) return !1;
	if (e !== n) c = (t - r) / (e - n), l = (e * r - n * t) / (e - n);
	else return Math.abs(a - e) <= s / 2;
	var u = c * a - o + l;
	return u * u / (c * c + 1) <= s / 2 * s / 2;
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/contain/cubic.js
function Tg(e, t, n, r, i, a, o, s, c, l, u) {
	if (c === 0) return !1;
	var d = c;
	return u > t + d && u > r + d && u > a + d && u > s + d || u < t - d && u < r - d && u < a - d && u < s - d || l > e + d && l > n + d && l > i + d && l > o + d || l < e - d && l < n - d && l < i - d && l < o - d ? !1 : Cu(e, t, n, r, i, a, o, s, l, u, null) <= d / 2;
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/contain/quadratic.js
function Eg(e, t, n, r, i, a, o, s, c) {
	if (o === 0) return !1;
	var l = o;
	return c > t + l && c > r + l && c > a + l || c < t - l && c < r - l && c < a - l || s > e + l && s > n + l && s > i + l || s < e - l && s < n - l && s < i - l ? !1 : Au(e, t, n, r, i, a, s, c, null) <= l / 2;
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/contain/util.js
var Dg = Math.PI * 2;
function Og(e) {
	return e %= Dg, e < 0 && (e += Dg), e;
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/contain/arc.js
var kg = Math.PI * 2;
function Ag(e, t, n, r, i, a, o, s, c) {
	if (o === 0) return !1;
	var l = o;
	s -= e, c -= t;
	var u = Math.sqrt(s * s + c * c);
	if (u - l > n || u + l < n) return !1;
	if (Math.abs(r - i) % kg < 1e-4) return !0;
	if (a) {
		var d = r;
		r = Og(i), i = Og(d);
	} else r = Og(r), i = Og(i);
	r > i && (i += kg);
	var f = Math.atan2(c, s);
	return f < 0 && (f += kg), f >= r && f <= i || f + kg >= r && f + kg <= i;
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/contain/windingLine.js
function jg(e, t, n, r, i, a) {
	if (a > t && a > r || a < t && a < r || r === t) return 0;
	var o = (a - t) / (r - t), s = r < t ? 1 : -1;
	(o === 1 || o === 0) && (s = r < t ? .5 : -.5);
	var c = o * (n - e) + e;
	return c === i ? Infinity : c > i ? s : 0;
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/contain/path.js
var Mg = Cg.CMD, Ng = Math.PI * 2, Pg = 1e-4;
function Fg(e, t) {
	return Math.abs(e - t) < Pg;
}
var Ig = [
	-1,
	-1,
	-1
], Lg = [-1, -1];
function Rg() {
	var e = Lg[0];
	Lg[0] = Lg[1], Lg[1] = e;
}
function zg(e, t, n, r, i, a, o, s, c, l) {
	if (l > t && l > r && l > a && l > s || l < t && l < r && l < a && l < s) return 0;
	var u = bu(t, r, a, s, l, Ig);
	if (u === 0) return 0;
	for (var d = 0, f = -1, p = void 0, m = void 0, h = 0; h < u; h++) {
		var g = Ig[h], _ = g === 0 || g === 1 ? .5 : 1;
		vu(e, n, i, o, g) < c || (f < 0 && (f = xu(t, r, a, s, Lg), Lg[1] < Lg[0] && f > 1 && Rg(), p = vu(t, r, a, s, Lg[0]), f > 1 && (m = vu(t, r, a, s, Lg[1]))), f === 2 ? g < Lg[0] ? d += p < t ? _ : -_ : g < Lg[1] ? d += m < p ? _ : -_ : d += s < m ? _ : -_ : g < Lg[0] ? d += p < t ? _ : -_ : d += s < p ? _ : -_);
	}
	return d;
}
function Bg(e, t, n, r, i, a, o, s) {
	if (s > t && s > r && s > a || s < t && s < r && s < a) return 0;
	var c = Du(t, r, a, s, Ig);
	if (c === 0) return 0;
	var l = Ou(t, r, a);
	if (l >= 0 && l <= 1) {
		for (var u = 0, d = Tu(t, r, a, l), f = 0; f < c; f++) {
			var p = Ig[f] === 0 || Ig[f] === 1 ? .5 : 1, m = Tu(e, n, i, Ig[f]);
			m < o || (Ig[f] < l ? u += d < t ? p : -p : u += a < d ? p : -p);
		}
		return u;
	}
	var p = Ig[0] === 0 || Ig[0] === 1 ? .5 : 1, m = Tu(e, n, i, Ig[0]);
	return m < o ? 0 : a < t ? p : -p;
}
function Vg(e, t, n, r, i, a, o, s) {
	if (s -= t, s > n || s < -n) return 0;
	var c = Math.sqrt(n * n - s * s);
	Ig[0] = -c, Ig[1] = c;
	var l = Math.abs(r - i);
	if (l < 1e-4) return 0;
	if (l >= Ng - 1e-4) {
		r = 0, i = Ng;
		var u = a ? 1 : -1;
		return o >= Ig[0] + e && o <= Ig[1] + e ? u : 0;
	}
	if (r > i) {
		var d = r;
		r = i, i = d;
	}
	r < 0 && (r += Ng, i += Ng);
	for (var f = 0, p = 0; p < 2; p++) {
		var m = Ig[p];
		if (m + e > o) {
			var h = Math.atan2(s, m), u = a ? 1 : -1;
			h < 0 && (h = Ng + h), (h >= r && h <= i || h + Ng >= r && h + Ng <= i) && (h > Math.PI / 2 && h < Math.PI * 1.5 && (u = -u), f += u);
		}
	}
	return f;
}
function Hg(e, t, n, r, i) {
	for (var a = e.data, o = e.len(), s = 0, c = 0, l = 0, u = 0, d = 0, f, p, m = 0; m < o;) {
		var h = a[m++], g = m === 1;
		switch (h === Mg.M && m > 1 && (n || (s += jg(c, l, u, d, r, i))), g && (c = a[m], l = a[m + 1], u = c, d = l), h) {
			case Mg.M:
				u = a[m++], d = a[m++], c = u, l = d;
				break;
			case Mg.L:
				if (n) {
					if (wg(c, l, a[m], a[m + 1], t, r, i)) return !0;
				} else s += jg(c, l, a[m], a[m + 1], r, i) || 0;
				c = a[m++], l = a[m++];
				break;
			case Mg.C:
				if (n) {
					if (Tg(c, l, a[m++], a[m++], a[m++], a[m++], a[m], a[m + 1], t, r, i)) return !0;
				} else s += zg(c, l, a[m++], a[m++], a[m++], a[m++], a[m], a[m + 1], r, i) || 0;
				c = a[m++], l = a[m++];
				break;
			case Mg.Q:
				if (n) {
					if (Eg(c, l, a[m++], a[m++], a[m], a[m + 1], t, r, i)) return !0;
				} else s += Bg(c, l, a[m++], a[m++], a[m], a[m + 1], r, i) || 0;
				c = a[m++], l = a[m++];
				break;
			case Mg.A:
				var _ = a[m++], v = a[m++], y = a[m++], b = a[m++], x = a[m++], S = a[m++];
				m += 1;
				var C = !!(1 - a[m++]);
				f = Math.cos(x) * y + _, p = Math.sin(x) * b + v, g ? (u = f, d = p) : s += jg(c, l, f, p, r, i);
				var w = (r - _) * b / y + _;
				if (n) {
					if (Ag(_, v, b, x, x + S, C, t, w, i)) return !0;
				} else s += Vg(_, v, b, x, x + S, C, w, i);
				c = Math.cos(x + S) * y + _, l = Math.sin(x + S) * b + v;
				break;
			case Mg.R:
				u = c = a[m++], d = l = a[m++];
				var T = a[m++], E = a[m++];
				if (f = u + T, p = d + E, n) {
					if (wg(u, d, f, d, t, r, i) || wg(f, d, f, p, t, r, i) || wg(f, p, u, p, t, r, i) || wg(u, p, u, d, t, r, i)) return !0;
				} else s += jg(f, d, f, p, r, i), s += jg(u, p, u, d, r, i);
				break;
			case Mg.Z:
				if (n) {
					if (wg(c, l, u, d, t, r, i)) return !0;
				} else s += jg(c, l, u, d, r, i);
				c = u, l = d;
		}
	}
	return !n && !Fg(l, d) && (s += jg(c, l, u, d, r, i) || 0), s !== 0;
}
function Ug(e, t, n) {
	return Hg(e, 0, !1, t, n);
}
function Wg(e, t, n, r) {
	return Hg(e, t, !0, n, r);
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/Path.js
var Gg = ws({
	fill: "#000",
	stroke: null,
	strokePercent: 1,
	fillOpacity: 1,
	strokeOpacity: 1,
	lineDashOffset: 0,
	lineWidth: 1,
	lineCap: "butt",
	miterLimit: 10,
	strokeNoScale: !1,
	strokeFirst: !1
}, Lh), Kg = { style: ws({
	fill: !0,
	stroke: !0,
	strokePercent: !0,
	fillOpacity: !0,
	strokeOpacity: !0,
	lineDashOffset: !0,
	lineWidth: !0,
	miterLimit: !0
}, Rh.style) }, qg = hf.concat([
	"invisible",
	"culling",
	"z",
	"z2",
	"zlevel",
	"parent"
]), Jg = function(e) {
	V(t, e);
	function t(t) {
		return e.call(this, t) || this;
	}
	return t.prototype.update = function() {
		var n = this;
		e.prototype.update.call(this);
		var r = this.style;
		if (r.decal) {
			var i = this._decalEl = this._decalEl || new t();
			i.buildPath === t.prototype.buildPath && (i.buildPath = function(e) {
				n.buildPath(e, n.shape);
			}), i.silent = !0;
			var a = i.style;
			for (var o in r) a[o] !== r[o] && (a[o] = r[o]);
			a.fill = r.fill ? r.decal : null, a.decal = null, a.shadowColor = null, r.strokeFirst && (a.stroke = null);
			for (var s = 0; s < qg.length; ++s) i[qg[s]] = this[qg[s]];
			i.__dirty |= 1;
		} else this._decalEl &&= null;
	}, t.prototype.getDecalElement = function() {
		return this._decalEl;
	}, t.prototype._init = function(t) {
		var n = Ms(t);
		this.shape = this.getDefaultShape();
		var r = this.getDefaultStyle();
		r && this.useStyle(r);
		for (var i = 0; i < n.length; i++) {
			var a = n[i], o = t[a];
			a === "style" ? this.style ? H(this.style, o) : this.useStyle(o) : a === "shape" ? H(this.shape, o) : e.prototype.attrKV.call(this, a, o);
		}
		this.style || this.useStyle({});
	}, t.prototype.getDefaultStyle = function() {
		return null;
	}, t.prototype.getDefaultShape = function() {
		return {};
	}, t.prototype.canBeInsideText = function() {
		return this.hasFill();
	}, t.prototype.getInsideTextFill = function() {
		var e = this.style.fill;
		if (e !== "none") {
			if (q(e)) {
				var t = id(e, 0);
				return t > .5 ? nf : t > .2 ? af : rf;
			}
			if (e) return rf;
		}
		return nf;
	}, t.prototype.getInsideTextStroke = function(e) {
		var t = this.style.fill;
		if (q(t)) {
			var n = this.__zr;
			if (!!(n && n.isDarkMode()) == id(e, 0) < .4) return t;
		}
	}, t.prototype.buildPath = function(e, t, n) {}, t.prototype.pathUpdated = function() {
		this.__dirty &= -5;
	}, t.prototype.getUpdatedPathProxy = function(e) {
		return !this.path && this.createPathProxy(), this.path.beginPath(), this.buildPath(this.path, this.shape, e), this.path;
	}, t.prototype.createPathProxy = function() {
		this.path = new Cg(!1);
	}, t.prototype.hasStroke = function() {
		var e = this.style, t = e.stroke;
		return !(t == null || t === "none" || !(e.lineWidth > 0));
	}, t.prototype.hasFill = function() {
		var e = this.style.fill;
		return e != null && e !== "none";
	}, t.prototype.getBoundingRect = function() {
		var e = this._rect, t = this.style, n = !e;
		if (n) {
			var r = !1;
			this.path || (r = !0, this.createPathProxy());
			var i = this.path;
			(r || this.__dirty & 4) && (i.beginPath(), this.buildPath(i, this.shape, !1), this.pathUpdated()), e = i.getBoundingRect();
		}
		if (this._rect = e, this.hasStroke() && this.path && this.path.len() > 0) {
			var a = this._rectStroke ||= e.clone();
			if (this.__dirty || n) {
				a.copy(e);
				var o = t.strokeNoScale ? this.getLineScale() : 1, s = t.lineWidth;
				if (!this.hasFill()) {
					var c = this.strokeContainThreshold;
					s = Math.max(s, c ?? 4);
				}
				o > 1e-10 && (a.width += s / o, a.height += s / o, a.x -= s / o / 2, a.y -= s / o / 2);
			}
			return a;
		}
		return e;
	}, t.prototype.contain = function(e, t) {
		var n = this.transformCoordToLocal(e, t), r = this.getBoundingRect(), i = this.style;
		if (e = n[0], t = n[1], r.contain(e, t)) {
			var a = this.path;
			if (this.hasStroke()) {
				var o = i.lineWidth, s = i.strokeNoScale ? this.getLineScale() : 1;
				if (s > 1e-10 && (this.hasFill() || (o = Math.max(o, this.strokeContainThreshold)), Wg(a, o / s, e, t))) return !0;
			}
			if (this.hasFill()) return Ug(a, e, t);
		}
		return !1;
	}, t.prototype.dirtyShape = function() {
		this.__dirty |= 4, this._rect &&= null, this._decalEl && this._decalEl.dirtyShape(), this.markRedraw();
	}, t.prototype.dirty = function() {
		this.dirtyStyle(), this.dirtyShape();
	}, t.prototype.animateShape = function(e) {
		return this.animate("shape", e);
	}, t.prototype.updateDuringAnimation = function(e) {
		e === "style" ? this.dirtyStyle() : e === "shape" ? this.dirtyShape() : this.markRedraw();
	}, t.prototype.attrKV = function(t, n) {
		t === "shape" ? this.setShape(n) : e.prototype.attrKV.call(this, t, n);
	}, t.prototype.setShape = function(e, t) {
		var n = this.shape;
		return n ||= this.shape = {}, typeof e == "string" ? n[e] = t : H(n, e), this.dirtyShape(), this;
	}, t.prototype.shapeChanged = function() {
		return !!(this.__dirty & 4);
	}, t.prototype.createStyle = function(e) {
		return ic(Gg, e);
	}, t.prototype._innerSaveToNormal = function(t) {
		e.prototype._innerSaveToNormal.call(this, t);
		var n = this._normalState;
		t.shape && !n.shape && (n.shape = H({}, this.shape));
	}, t.prototype._applyStateObj = function(t, n, r, i, a, o) {
		if (e.prototype._applyStateObj.call(this, t, n, r, i, a, o), this.__inHover !== 1) {
			var s = !(n && i), c;
			if (n && n.shape ? a ? i ? c = n.shape : (c = H({}, r.shape), H(c, n.shape)) : (c = H({}, i ? this.shape : r.shape), H(c, n.shape)) : s && (c = r.shape), c) {
				if (a) {
					this.shape = H({}, this.shape);
					for (var l = {}, u = Ms(c), d = 0; d < u.length; d++) {
						var f = u[d];
						typeof c[f] == "object" ? this.shape[f] = c[f] : l[f] = c[f];
					}
					this._transitionState(t, { shape: l }, o);
				} else this.shape = c, this.dirtyShape();
			}
		}
	}, t.prototype._mergeStates = function(t) {
		for (var n = e.prototype._mergeStates.call(this, t), r, i = 0; i < t.length; i++) {
			var a = t[i];
			a.shape && (r ||= {}, this._mergeStyle(r, a.shape));
		}
		return r && (n.shape = r), n;
	}, t.prototype.getAnimationStyleProps = function() {
		return Kg;
	}, t.prototype.isZeroArea = function() {
		return !1;
	}, t.extend = function(e) {
		var n = function(t) {
			V(n, t);
			function n(n) {
				var r = t.call(this, n) || this;
				return e.init && e.init.call(r, n), r;
			}
			return n.prototype.getDefaultStyle = function() {
				return xs(e.style);
			}, n.prototype.getDefaultShape = function() {
				return xs(e.shape);
			}, n;
		}(t);
		for (var r in e) typeof e[r] == "function" && (n.prototype[r] = e[r]);
		return n;
	}, t.initDefaultProps = (function() {
		var e = t.prototype;
		e.type = "path", e.strokeContainThreshold = 5, e.segmentIgnoreThreshold = 0, e.subPixelOptimize = !1, e.autoBatch = !1, e.__dirty = 7;
	})(), t;
}(Vh), Yg = ws({
	strokeFirst: !0,
	font: $o,
	x: 0,
	y: 0,
	textAlign: "left",
	textBaseline: "top",
	miterLimit: 2
}, Gg), Xg = function(e) {
	V(t, e);
	function t() {
		return e !== null && e.apply(this, arguments) || this;
	}
	return t.prototype.hasStroke = function() {
		return Fh(this.style);
	}, t.prototype.hasFill = function() {
		var e = this.style.fill;
		return e != null && e !== "none";
	}, t.prototype.createStyle = function(e) {
		return ic(Yg, e);
	}, t.prototype.setBoundingRect = function(e) {
		this._rect = e;
	}, t.prototype.getBoundingRect = function() {
		return this._rect ||= Nh(this.style), this._rect;
	}, t.initDefaultProps = (function() {
		var e = t.prototype;
		e.dirtyRectTolerance = 10;
	})(), t;
}(Vh);
Xg.prototype.type = "tspan";
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/Image.js
var Zg = ws({
	x: 0,
	y: 0
}, Lh), Qg = { style: ws({
	x: !0,
	y: !0,
	width: !0,
	height: !0,
	sx: !0,
	sy: !0,
	sWidth: !0,
	sHeight: !0
}, Rh.style) };
function $g(e) {
	return !!(e && typeof e != "string" && e.width && e.height);
}
var e_ = function(e) {
	V(t, e);
	function t() {
		return e !== null && e.apply(this, arguments) || this;
	}
	return t.prototype.createStyle = function(e) {
		return ic(Zg, e);
	}, t.prototype._getSize = function(e) {
		var t = this.style, n = t[e];
		if (n != null) return n;
		var r = $g(t.image) ? t.image : this.__image;
		if (!r) return 0;
		var i = e === "width" ? "height" : "width", a = t[i];
		return a == null ? r[e] : r[e] / r[i] * a;
	}, t.prototype.getWidth = function() {
		return this._getSize("width");
	}, t.prototype.getHeight = function() {
		return this._getSize("height");
	}, t.prototype.getAnimationStyleProps = function() {
		return Qg;
	}, t.prototype.getBoundingRect = function() {
		var e = this.style;
		return this._rect ||= new Z(e.x || 0, e.y || 0, this.getWidth(), this.getHeight()), this._rect;
	}, t;
}(Vh);
e_.prototype.type = "image";
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/helper/roundRect.js
function t_(e, t) {
	var n = t.x, r = t.y, i = t.width, a = t.height, o = t.r, s, c, l, u;
	i < 0 && (n += i, i = -i), a < 0 && (r += a, a = -a), typeof o == "number" ? s = c = l = u = o : o instanceof Array ? o.length === 1 ? s = c = l = u = o[0] : o.length === 2 ? (s = l = o[0], c = u = o[1]) : o.length === 3 ? (s = o[0], c = u = o[1], l = o[2]) : (s = o[0], c = o[1], l = o[2], u = o[3]) : s = c = l = u = 0;
	var d;
	s + c > i && (d = s + c, s *= i / d, c *= i / d), l + u > i && (d = l + u, l *= i / d, u *= i / d), c + l > a && (d = c + l, c *= a / d, l *= a / d), s + u > a && (d = s + u, s *= a / d, u *= a / d), e.moveTo(n + s, r), e.lineTo(n + i - c, r), c !== 0 && e.arc(n + i - c, r + c, c, -Math.PI / 2, 0), e.lineTo(n + i, r + a - l), l !== 0 && e.arc(n + i - l, r + a - l, l, 0, Math.PI / 2), e.lineTo(n + u, r + a), u !== 0 && e.arc(n + u, r + a - u, u, Math.PI / 2, Math.PI), e.lineTo(n, r + s), s !== 0 && e.arc(n + s, r + s, s, Math.PI, Math.PI * 1.5), e.closePath();
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/helper/subPixelOptimize.js
var n_ = Math.round;
function r_(e, t, n) {
	if (t) {
		var r = t.x1, i = t.x2, a = t.y1, o = t.y2;
		e.x1 = r, e.x2 = i, e.y1 = a, e.y2 = o;
		var s = n && n.lineWidth;
		return s && (n_(r * 2) === n_(i * 2) && (e.x1 = e.x2 = a_(r, s, !0)), n_(a * 2) === n_(o * 2) && (e.y1 = e.y2 = a_(a, s, !0))), e;
	}
}
function i_(e, t, n) {
	if (t) {
		var r = t.x, i = t.y, a = t.width, o = t.height;
		e.x = r, e.y = i, e.width = a, e.height = o;
		var s = n && n.lineWidth;
		return s && (e.x = a_(r, s, !0), e.y = a_(i, s, !0), e.width = Math.max(a_(r + a, s, !1) - e.x, a === 0 ? 0 : 1), e.height = Math.max(a_(i + o, s, !1) - e.y, o === 0 ? 0 : 1)), e;
	}
}
function a_(e, t, n) {
	if (!t) return e;
	var r = n_(e * 2);
	return (r + n_(t)) % 2 == 0 ? r / 2 : (r + (n ? 1 : -1)) / 2;
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/shape/Rect.js
var o_ = function() {
	function e() {
		this.x = 0, this.y = 0, this.width = 0, this.height = 0;
	}
	return e;
}(), s_ = {}, c_ = function(e) {
	V(t, e);
	function t(t) {
		return e.call(this, t) || this;
	}
	return t.prototype.getDefaultShape = function() {
		return new o_();
	}, t.prototype.buildPath = function(e, t) {
		var n, r, i, a;
		if (this.subPixelOptimize) {
			var o = i_(s_, t, this.style);
			n = o.x, r = o.y, i = o.width, a = o.height, o.r = t.r, t = o;
		} else n = t.x, r = t.y, i = t.width, a = t.height;
		t.r ? t_(e, t) : e.rect(n, r, i, a);
	}, t.prototype.isZeroArea = function() {
		return !this.shape.width || !this.shape.height;
	}, t;
}(Jg);
c_.prototype.type = "rect";
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/Text.js
var l_ = { fill: "#000" }, u_ = 2, d_ = {}, f_ = { style: ws({
	fill: !0,
	stroke: !0,
	fillOpacity: !0,
	strokeOpacity: !0,
	lineWidth: !0,
	fontSize: !0,
	lineHeight: !0,
	width: !0,
	height: !0,
	textShadowColor: !0,
	textShadowBlur: !0,
	textShadowOffsetX: !0,
	textShadowOffsetY: !0,
	backgroundColor: !0,
	padding: !0,
	borderColor: !0,
	borderWidth: !0,
	borderRadius: !0
}, Rh.style) }, p_ = function(e) {
	V(t, e);
	function t(t) {
		var n = e.call(this) || this;
		return n.type = "text", n._children = [], n._defaultStyle = l_, n.attr(t), n;
	}
	return t.prototype.childrenRef = function() {
		return this._children;
	}, t.prototype.update = function() {
		e.prototype.update.call(this), this.styleChanged() && this._updateSubTexts();
		for (var t = 0; t < this._children.length; t++) {
			var n = this._children[t];
			n.zlevel = this.zlevel, n.z = this.z, n.z2 = this.z2, n.culling = this.culling, n.cursor = this.cursor, n.invisible = this.invisible;
		}
	}, t.prototype.updateTransform = function() {
		var t = this.innerTransformable;
		t ? (t.updateTransform(), t.transform && (this.transform = t.transform)) : e.prototype.updateTransform.call(this);
	}, t.prototype.getLocalTransform = function(t) {
		var n = this.innerTransformable;
		return n ? n.getLocalTransform(t) : e.prototype.getLocalTransform.call(this, t);
	}, t.prototype.getComputedTransform = function() {
		return this.__hostTarget && (this.__hostTarget.getComputedTransform(), this.__hostTarget.updateInnerText(!0)), e.prototype.getComputedTransform.call(this);
	}, t.prototype._updateSubTexts = function() {
		this._childCursor = 0, b_(this.style), this.style.rich ? this._updateRichTexts() : this._updatePlainTexts(), this._children.length = this._childCursor, this.styleUpdated();
	}, t.prototype.addSelfToZr = function(t) {
		e.prototype.addSelfToZr.call(this, t);
		for (var n = 0; n < this._children.length; n++) this._children[n].__zr = t;
	}, t.prototype.removeSelfFromZr = function(t) {
		e.prototype.removeSelfFromZr.call(this, t);
		for (var n = 0; n < this._children.length; n++) this._children[n].__zr = null;
	}, t.prototype.getBoundingRect = function() {
		if (this.styleChanged() && this._updateSubTexts(), !this._rect) {
			for (var e = new Z(0, 0, 0, 0), t = this._children, n = [], r = null, i = 0; i < t.length; i++) {
				var a = t[i], o = a.getBoundingRect(), s = a.getLocalTransform(n);
				s ? (e.copy(o), e.applyTransform(s), r ||= e.clone(), r.union(e)) : (r ||= o.clone(), r.union(o));
			}
			this._rect = r || e;
		}
		return this._rect;
	}, t.prototype.setDefaultTextStyle = function(e) {
		this._defaultStyle = e || l_;
	}, t.prototype.setTextContent = function(e) {}, t.prototype._mergeStyle = function(e, t) {
		if (!t) return e;
		var n = t.rich, r = e.rich || n && {};
		return H(e, t), n && r ? (this._mergeRich(r, n), e.rich = r) : r && (e.rich = r), e;
	}, t.prototype._mergeRich = function(e, t) {
		for (var n = Ms(t), r = 0; r < n.length; r++) {
			var i = n[r];
			e[i] = e[i] || {}, H(e[i], t[i]);
		}
	}, t.prototype.getAnimationStyleProps = function() {
		return f_;
	}, t.prototype._getOrCreateChild = function(e) {
		var t = this._children[this._childCursor];
		return t && t instanceof e || (t = new e()), this._children[this._childCursor++] = t, t.__zr = this.__zr, t.parent = this, t;
	}, t.prototype._updatePlainTexts = function() {
		var e = this.style, t = e.font || "12px sans-serif", n = e.padding, r = this._defaultStyle, i = e.x || 0, a = e.y || 0, o = e.align || r.align || "left", s = e.verticalAlign || r.verticalAlign || "top";
		kh(d_, r.overflowRect, i, a, o, s), i = d_.baseX, a = d_.baseY;
		var c = yh(T_(e), e, d_.outerWidth, d_.outerHeight), l = E_(e), u = !!e.backgroundColor, d = c.outerHeight, f = c.outerWidth, p = c.lines, m = c.lineHeight;
		this.isTruncated = !!c.isTruncated;
		var h = i, g = Df(a, c.contentHeight, s);
		if (l || n) {
			var _ = Ef(i, f, o), v = Df(a, d, s);
			l && this._renderBackground(e, e, _, v, f, d);
		}
		g += m / 2, n && (h = w_(i, o, n), s === "top" ? g += n[0] : s === "bottom" && (g -= n[2]));
		for (var y = 0, b = !1, x = !1, S = C_("fill" in e ? e.fill : (x = !0, r.fill)), C = S_("stroke" in e ? e.stroke : !u && (!r.autoStroke || x) ? (y = u_, b = !0, r.stroke) : null), w = e.textShadowBlur > 0, T = 0; T < p.length; T++) {
			var E = this._getOrCreateChild(Xg), D = E.createStyle();
			E.useStyle(D), D.text = p[T], D.x = h, D.y = g, o && (D.textAlign = o), D.textBaseline = "middle", D.opacity = e.opacity, D.strokeFirst = !0, w && (D.shadowBlur = e.textShadowBlur || 0, D.shadowColor = e.textShadowColor || "transparent", D.shadowOffsetX = e.textShadowOffsetX || 0, D.shadowOffsetY = e.textShadowOffsetY || 0), D.stroke = C, D.fill = S, C && (D.lineWidth = e.lineWidth || y, D.lineDash = e.lineDash, D.lineDashOffset = e.lineDashOffset || 0), D.font = t, v_(D, e), g += m, E.setBoundingRect(Ph(D, c.contentWidth, c.calculatedLineHeight, b ? 0 : null));
		}
	}, t.prototype._updateRichTexts = function() {
		var e = this.style, t = this._defaultStyle, n = e.align || t.align, r = e.verticalAlign || t.verticalAlign, i = e.x || 0, a = e.y || 0;
		kh(d_, t.overflowRect, i, a, n, r), i = d_.baseX, a = d_.baseY;
		var o = Ch(T_(e), e, d_.outerWidth, d_.outerHeight, n), s = o.width, c = o.outerWidth, l = o.outerHeight, u = e.padding;
		this.isTruncated = !!o.isTruncated;
		var d = Ef(i, c, n), f = Df(a, l, r), p = d, m = f;
		u && (p += u[3], m += u[0]);
		var h = p + s;
		E_(e) && this._renderBackground(e, e, d, f, c, l);
		for (var g = !!e.backgroundColor, _ = 0; _ < o.lines.length; _++) {
			for (var v = o.lines[_], y = v.tokens, b = y.length, x = v.lineHeight, S = v.width, C = 0, w = p, T = h, E = b - 1, D = void 0; C < b && (D = y[C], !D.align || D.align === "left");) this._placeToken(D, e, x, m, w, "left", g), S -= D.width, w += D.width, C++;
			for (; E >= 0 && (D = y[E], D.align === "right");) this._placeToken(D, e, x, m, T, "right", g), S -= D.width, T -= D.width, E--;
			for (w += (s - (w - p) - (h - T) - S) / 2; C <= E;) D = y[C], this._placeToken(D, e, x, m, w + D.width / 2, "center", g), w += D.width, C++;
			m += x;
		}
	}, t.prototype._placeToken = function(e, t, n, r, i, a, o) {
		var s = t.rich[e.styleName] || {};
		s.text = e.text;
		var c = e.verticalAlign, l = r + n / 2;
		c === "top" ? l = r + e.height / 2 : c === "bottom" && (l = r + n - e.height / 2), !e.isLineHolder && E_(s) && this._renderBackground(s, t, a === "right" ? i - e.width : a === "center" ? i - e.width / 2 : i, l - e.height / 2, e.width, e.height);
		var u = !!s.backgroundColor, d = e.textPadding;
		d && (i = w_(i, a, d), l -= e.height / 2 - d[0] - e.innerHeight / 2);
		var f = this._getOrCreateChild(Xg), p = f.createStyle();
		f.useStyle(p);
		var m = this._defaultStyle, h = !1, g = 0, _ = !1, v = C_("fill" in s ? s.fill : "fill" in t ? t.fill : (h = !0, m.fill)), y = S_("stroke" in s ? s.stroke : "stroke" in t ? t.stroke : !u && !o && (!m.autoStroke || h) ? (g = u_, _ = !0, m.stroke) : null), b = s.textShadowBlur > 0 || t.textShadowBlur > 0;
		p.text = e.text, p.x = i, p.y = l, b && (p.shadowBlur = s.textShadowBlur || t.textShadowBlur || 0, p.shadowColor = s.textShadowColor || t.textShadowColor || "transparent", p.shadowOffsetX = s.textShadowOffsetX || t.textShadowOffsetX || 0, p.shadowOffsetY = s.textShadowOffsetY || t.textShadowOffsetY || 0), p.textAlign = a, p.textBaseline = "middle", p.font = e.font || "12px sans-serif", p.opacity = Gs(s.opacity, t.opacity, 1), v_(p, s), y && (p.lineWidth = Gs(s.lineWidth, t.lineWidth, g), p.lineDash = Y(s.lineDash, t.lineDash), p.lineDashOffset = t.lineDashOffset || 0, p.stroke = y), v && (p.fill = v), f.setBoundingRect(Ph(p, e.contentWidth, e.contentHeight, _ ? 0 : null));
	}, t.prototype._renderBackground = function(e, t, n, r, i, a) {
		var o = e.backgroundColor, s = e.borderWidth, c = e.borderColor, l = o && o.image, u = o && !l, d = e.borderRadius, f = this, p, m;
		if (u || e.lineHeight || s && c) {
			p = this._getOrCreateChild(c_), p.useStyle(p.createStyle()), p.style.fill = null;
			var h = p.shape;
			h.x = n, h.y = r, h.width = i, h.height = a, h.r = d, p.dirtyShape();
		}
		if (u) {
			var g = p.style;
			g.fill = o || null, g.fillOpacity = Y(e.fillOpacity, 1);
		} else if (l) {
			m = this._getOrCreateChild(e_), m.onload = function() {
				f.dirtyStyle();
			};
			var _ = m.style;
			_.image = o.image, _.x = n, _.y = r, _.width = i, _.height = a;
		}
		if (s && c) {
			var g = p.style;
			g.lineWidth = s, g.stroke = c, g.strokeOpacity = Y(e.strokeOpacity, 1), g.lineDash = e.borderDash, g.lineDashOffset = e.borderDashOffset || 0, p.strokeContainThreshold = 0, p.hasFill() && p.hasStroke() && (g.strokeFirst = !0, g.lineWidth *= 2);
		}
		var v = (p || m).style;
		v.shadowBlur = e.shadowBlur || 0, v.shadowColor = e.shadowColor || "transparent", v.shadowOffsetX = e.shadowOffsetX || 0, v.shadowOffsetY = e.shadowOffsetY || 0, v.opacity = Gs(e.opacity, t.opacity, 1);
	}, t.makeFont = function(e) {
		var t = "";
		return y_(e) && (t = [
			e.fontStyle,
			e.fontWeight,
			__(e.fontSize),
			e.fontFamily || "sans-serif"
		].join(" ")), t && Ys(t) || e.textFont || e.font;
	}, t;
}(Vh), m_ = {
	left: !0,
	right: 1,
	center: 1
}, h_ = {
	top: 1,
	bottom: 1,
	middle: 1
}, g_ = [
	"fontStyle",
	"fontWeight",
	"fontSize",
	"fontFamily"
];
function __(e) {
	return typeof e == "string" && (e.indexOf("px") !== -1 || e.indexOf("rem") !== -1 || e.indexOf("em") !== -1) ? e : isNaN(+e) ? "12px" : e + "px";
}
function v_(e, t) {
	for (var n = 0; n < g_.length; n++) {
		var r = g_[n], i = t[r];
		i != null && (e[r] = i);
	}
}
function y_(e) {
	return e.fontSize != null || e.fontFamily || e.fontWeight;
}
function b_(e) {
	return x_(e), U(e.rich, x_), e;
}
function x_(e) {
	if (e) {
		e.font = p_.makeFont(e);
		var t = e.align;
		t === "middle" && (t = "center"), e.align = t == null || m_[t] ? t : "left";
		var n = e.verticalAlign;
		n === "center" && (n = "middle"), e.verticalAlign = n == null || h_[n] ? n : "top", e.padding &&= qs(e.padding);
	}
}
function S_(e, t) {
	return e == null || t <= 0 || e === "transparent" || e === "none" ? null : e.image || e.colorStops ? "#000" : e;
}
function C_(e) {
	return e == null || e === "none" ? null : e.image || e.colorStops ? "#000" : e;
}
function w_(e, t, n) {
	return t === "right" ? e - n[1] : t === "center" ? e + n[3] / 2 - n[1] / 2 : e + n[3];
}
function T_(e) {
	var t = e.text;
	return t != null && (t += ""), t;
}
function E_(e) {
	return !!(e.backgroundColor || e.lineHeight || e.borderWidth && e.borderColor);
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/innerStore.js
var D_ = _m(), O_ = function(e, t, n, r) {
	if (r) {
		var i = D_(r);
		i.dataIndex = n, i.dataType = t, i.seriesIndex = e, i.ssrType = "chart", r.type === "group" && r.traverse(function(r) {
			var i = D_(r);
			i.seriesIndex = e, i.dataIndex = n, i.dataType = t, i.ssrType = "chart";
		});
	}
}, k_ = X([
	"tooltip",
	"label",
	"itemName",
	"itemId",
	"itemGroupId",
	"itemChildGroupId",
	"seriesName"
]), A_ = "original", j_ = "arrayRows", M_ = "objectRows", N_ = "keyedColumns", P_ = "typedArray", F_ = "unknown", I_ = "column", L_ = [
	"getDom",
	"getZr",
	"getWidth",
	"getHeight",
	"getDevicePixelRatio",
	"dispatchAction",
	"isSSR",
	"isDisposed",
	"on",
	"off",
	"getDataURL",
	"getConnectedDataURL",
	"getOption",
	"getId",
	"updateLabelLayout"
], R_ = function() {
	function e(e) {
		U(L_, function(t) {
			this[t] = Ps(e[t], e);
		}, this);
	}
	return e;
}();
function z_(e, t) {
	return t.mainType === "series" ? e.getViewOfSeriesModel(t) : e.getViewOfComponentModel(t);
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/states.js
var B_ = 1, V_ = {}, H_ = _m(), U_ = _m(), W_ = [
	"emphasis",
	"blur",
	"select"
], G_ = [
	"normal",
	"emphasis",
	"blur",
	"select"
], K_ = "highlight", q_ = "downplay", J_ = "select", Y_ = "unselect", X_ = "toggleSelect", Z_ = "selectchanged";
function Q_(e) {
	return e != null && e !== "none";
}
function $_(e, t, n) {
	e.onHoverStateChange && (e.hoverState || 0) !== n && e.onHoverStateChange(t), e.hoverState = n;
}
function ev(e) {
	$_(e, "emphasis", 2);
}
function tv(e) {
	e.hoverState === 2 && $_(e, "normal", 0);
}
function nv(e) {
	$_(e, "blur", 1);
}
function rv(e) {
	e.hoverState === 1 && $_(e, "normal", 0);
}
function iv(e) {
	e.selected = !0;
}
function av(e) {
	e.selected = !1;
}
function ov(e, t, n) {
	t(e, n);
}
function sv(e, t, n) {
	ov(e, t, n), e.isGroup && e.traverse(function(e) {
		ov(e, t, n);
	});
}
function cv(e, t) {
	switch (t) {
		case "emphasis":
			e.hoverState = 2;
			break;
		case "normal":
			e.hoverState = 0;
			break;
		case "blur":
			e.hoverState = 1;
			break;
		case "select": e.selected = !0;
	}
}
function lv(e, t, n, r) {
	for (var i = e.style, a = {}, o = 0; o < t.length; o++) {
		var s = t[o];
		a[s] = i[s] ?? (r && r[s]);
	}
	for (var o = 0; o < e.animators.length; o++) {
		var c = e.animators[o];
		c.__fromStateTransition && c.__fromStateTransition.indexOf(n) < 0 && c.targetName === "style" && c.saveTo(a, t);
	}
	return a;
}
function uv(e, t, n, r) {
	var i = n && Ts(n, "select") >= 0, a = !1;
	if (e instanceof Jg) {
		var o = H_(e), s = i && o.selectFill || o.normalFill, c = i && o.selectStroke || o.normalStroke;
		if (Q_(s) || Q_(c)) {
			r ||= {};
			var l = r.style || {};
			l.fill === "inherit" ? (a = !0, r = H({}, r), l = H({}, l), l.fill = s) : !Q_(l.fill) && Q_(s) ? (a = !0, r = H({}, r), l = H({}, l), l.fill = od(s)) : !Q_(l.stroke) && Q_(c) && (a || (r = H({}, r), l = H({}, l)), l.stroke = od(c)), r.style = l;
		}
	}
	if (r && r.z2 == null) {
		a || (r = H({}, r));
		var u = e.z2EmphasisLift;
		r.z2 = e.z2 + (u ?? 10);
	}
	return r;
}
function dv(e, t, n) {
	if (n && n.z2 == null) {
		n = H({}, n);
		var r = e.z2SelectLift;
		n.z2 = e.z2 + (r ?? 9);
	}
	return n;
}
function fv(e, t, n) {
	var r = Ts(e.currentStates, t) >= 0, i = e.style.opacity, a = r ? null : lv(e, ["opacity"], t, { opacity: 1 });
	n ||= {};
	var o = n.style || {};
	return o.opacity ?? (n = H({}, n), o = H({ opacity: r ? i : a.opacity * .1 }, o), n.style = o), n;
}
function pv(e, t) {
	var n = this.states[e];
	if (this.style) {
		if (e === "emphasis") return uv(this, e, t, n);
		if (e === "blur") return fv(this, e, n);
		if (e === "select") return dv(this, e, n);
	}
	return n;
}
function mv(e) {
	e.stateProxy = pv;
	var t = e.getTextContent(), n = e.getTextGuideLine();
	t && (t.stateProxy = pv), n && (n.stateProxy = pv);
}
function hv(e, t) {
	!Cv(e, t) && !e.__highByOuter && sv(e, ev);
}
function gv(e, t) {
	!Cv(e, t) && !e.__highByOuter && sv(e, tv);
}
function _v(e, t) {
	e.__highByOuter |= 1 << (t || 0), sv(e, ev);
}
function vv(e, t) {
	!(e.__highByOuter &= ~(1 << (t || 0))) && sv(e, tv);
}
function yv(e) {
	sv(e, nv);
}
function bv(e) {
	sv(e, rv);
}
function xv(e) {
	sv(e, iv);
}
function Sv(e) {
	sv(e, av);
}
function Cv(e, t) {
	return e.__highDownSilentOnTouch && t.zrByTouch;
}
function wv(e) {
	var t = e.getModel(), n = [], r = [];
	t.eachComponent(function(t, i) {
		var a = U_(i), o = z_(e, i), s = t === "series";
		!s && r.push(o), a.isBlured && (o.group.traverse(function(e) {
			rv(e);
		}), s && n.push(i)), a.isBlured = !1;
	}), U(r, function(e) {
		e && e.toggleBlurSeries && e.toggleBlurSeries(n, !1, t);
	});
}
function Tv(e, t, n, r) {
	var i = r.getModel();
	n ||= "coordinateSystem";
	function a(e, t) {
		for (var n = 0; n < t.length; n++) {
			var r = e.getItemGraphicEl(t[n]);
			r && bv(r);
		}
	}
	if (e != null && t && t !== "none") {
		var o = i.getSeriesByIndex(e), s = o.coordinateSystem;
		s && s.master && (s = s.master);
		var c = [];
		i.eachSeries(function(e) {
			var i = o === e, l = e.coordinateSystem;
			if (l && l.master && (l = l.master), !(n === "series" && !i || n === "coordinateSystem" && !(l && s ? l === s : i) || t === "series" && i)) {
				if (r.getViewOfSeriesModel(e).group.traverse(function(e) {
					e.__highByOuter && i && t === "self" || nv(e);
				}), Os(t)) a(e.getData(), t);
				else if (J(t)) for (var u = Ms(t), d = 0; d < u.length; d++) a(e.getData(u[d]), t[u[d]]);
				c.push(e), U_(e).isBlured = !0;
			}
		}), i.eachComponent(function(e, t) {
			if (e !== "series") {
				var n = r.getViewOfComponentModel(t);
				n && n.toggleBlurSeries && n.toggleBlurSeries(c, !0, i);
			}
		});
	}
}
function Ev(e, t, n) {
	if (e != null && t != null) {
		var r = n.getModel().getComponent(e, t);
		if (r) {
			U_(r).isBlured = !0;
			var i = n.getViewOfComponentModel(r);
			i && i.focusBlurEnabled && i.group.traverse(function(e) {
				nv(e);
			});
		}
	}
}
function Dv(e, t, n) {
	var r = e.seriesIndex, i = e.getData(t.dataType);
	if (i) {
		var a = gm(i, t);
		a = (G(a) ? a[0] : a) || 0;
		var o = i.getItemGraphicEl(a);
		if (!o) for (var s = i.count(), c = 0; !o && c < s;) o = i.getItemGraphicEl(c++);
		if (o) {
			var l = D_(o);
			Tv(r, l.focus, l.blurScope, n);
		} else {
			var u = e.get(["emphasis", "focus"]), d = e.get(["emphasis", "blurScope"]);
			u != null && Tv(r, u, d, n);
		}
	}
}
function Ov(e, t, n, r) {
	var i = {
		focusSelf: !1,
		dispatchers: null
	};
	if (e == null || e === "series" || t == null || n == null) return i;
	var a = r.getModel().getComponent(e, t);
	if (!a) return i;
	var o = r.getViewOfComponentModel(a);
	if (!o || !o.findHighDownDispatchers) return i;
	for (var s = o.findHighDownDispatchers(n), c, l = 0; l < s.length; l++) if (D_(s[l]).focus === "self") {
		c = !0;
		break;
	}
	return {
		focusSelf: c,
		dispatchers: s
	};
}
function kv(e, t, n) {
	var r = D_(e), i = Ov(r.componentMainType, r.componentIndex, r.componentHighDownName, n), a = i.dispatchers, o = i.focusSelf;
	a ? (o && Ev(r.componentMainType, r.componentIndex, n), U(a, function(e) {
		return hv(e, t);
	})) : (Tv(r.seriesIndex, r.focus, r.blurScope, n), r.focus === "self" && Ev(r.componentMainType, r.componentIndex, n), hv(e, t));
}
function Av(e, t, n) {
	wv(n);
	var r = D_(e), i = Ov(r.componentMainType, r.componentIndex, r.componentHighDownName, n).dispatchers;
	i ? U(i, function(e) {
		return gv(e, t);
	}) : gv(e, t);
}
function jv(e, t, n) {
	if (Wv(t)) {
		var r = t.dataType, i = gm(e.getData(r), t);
		G(i) || (i = [i]), e[t.type === "toggleSelect" ? "toggleSelect" : t.type === "select" ? "select" : "unselect"](i, r);
	}
}
function Mv(e) {
	U(e.getAllData(), function(t) {
		var n = t.data, r = t.type;
		n.eachItemGraphicEl(function(t, n) {
			e.isSelected(n, r) ? xv(t) : Sv(t);
		});
	});
}
function Nv(e) {
	var t = [];
	return e.eachSeries(function(e) {
		U(e.getAllData(), function(n) {
			n.data;
			var r = n.type, i = e.getSelectedDataIndices();
			if (i.length > 0) {
				var a = {
					dataIndex: i,
					seriesIndex: e.seriesIndex
				};
				r != null && (a.dataType = r), t.push(a);
			}
		});
	}), t;
}
function Pv(e, t, n) {
	Vv(e, !0), sv(e, mv), Lv(e, t, n);
}
function Fv(e) {
	Vv(e, !1);
}
function Iv(e, t, n, r) {
	r ? Fv(e) : Pv(e, t, n);
}
function Lv(e, t, n) {
	var r = D_(e);
	t == null ? r.focus &&= null : (r.focus = t, r.blurScope = n);
}
var Rv = [
	"emphasis",
	"blur",
	"select"
], zv = {
	itemStyle: "getItemStyle",
	lineStyle: "getLineStyle",
	areaStyle: "getAreaStyle"
};
function Bv(e, t, n, r) {
	n ||= "itemStyle";
	for (var i = 0; i < Rv.length; i++) {
		var a = Rv[i], o = t.getModel([a, n]), s = e.ensureState(a);
		s.style = r ? r(o) : o[zv[n]]();
	}
}
function Vv(e, t) {
	var n = t === !1, r = e;
	e.highDownSilentOnTouch && (r.__highDownSilentOnTouch = e.highDownSilentOnTouch), (!n || r.__highDownDispatcher) && (r.__highByOuter = r.__highByOuter || 0, r.__highDownDispatcher = !n);
}
function Hv(e) {
	return !!(e && e.__highDownDispatcher);
}
function Uv(e) {
	var t = V_[e];
	return t == null && B_ <= 32 && (t = V_[e] = B_++), t;
}
function Wv(e) {
	var t = e.type;
	return t === "select" || t === "unselect" || t === "toggleSelect";
}
function Gv(e) {
	var t = e.type;
	return t === "highlight" || t === "downplay";
}
function Kv(e) {
	var t = H_(e);
	t.normalFill = e.style.fill, t.normalStroke = e.style.stroke;
	var n = e.states.select || {};
	t.selectFill = n.style && n.style.fill || null, t.selectStroke = n.style && n.style.stroke || null;
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/tool/transformPath.js
var qv = Cg.CMD, Jv = [
	[],
	[],
	[]
], Yv = Math.sqrt, Xv = Math.atan2;
function Zv(e, t) {
	if (t) {
		var n = e.data, r = e.len(), i, a, o, s, c, l, u = qv.M, d = qv.C, f = qv.L, p = qv.R, m = qv.A, h = qv.Q;
		for (o = 0, s = 0; o < r;) {
			switch (i = n[o++], s = o, a = 0, i) {
				case u:
					a = 1;
					break;
				case f:
					a = 1;
					break;
				case d:
					a = 3;
					break;
				case h:
					a = 2;
					break;
				case m:
					var g = t[4], _ = t[5], v = Yv(t[0] * t[0] + t[1] * t[1]), y = Yv(t[2] * t[2] + t[3] * t[3]), b = Xv(-t[1] / y, t[0] / v);
					n[o] *= v, n[o++] += g, n[o] *= y, n[o++] += _, n[o++] *= v, n[o++] *= y, n[o++] += b, n[o++] += b, o += 2, s = o;
					break;
				case p: l[0] = n[o++], l[1] = n[o++], Cc(l, l, t), n[s++] = l[0], n[s++] = l[1], l[0] += n[o++], l[1] += n[o++], Cc(l, l, t), n[s++] = l[0], n[s++] = l[1];
			}
			for (c = 0; c < a; c++) {
				var x = Jv[c];
				x[0] = n[o++], x[1] = n[o++], Cc(x, x, t), n[s++] = x[0], n[s++] = x[1];
			}
		}
		e.increaseVersion();
	}
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/tool/path.js
var Qv = Math.sqrt, $v = Math.sin, ey = Math.cos, ty = Math.PI;
function ny(e) {
	return Math.sqrt(e[0] * e[0] + e[1] * e[1]);
}
function ry(e, t) {
	return (e[0] * t[0] + e[1] * t[1]) / (ny(e) * ny(t));
}
function iy(e, t) {
	return (e[0] * t[1] < e[1] * t[0] ? -1 : 1) * Math.acos(ry(e, t));
}
function ay(e, t, n, r, i, a, o, s, c, l, u) {
	var d = ty / 180 * c, f = ey(d) * (e - n) / 2 + $v(d) * (t - r) / 2, p = -1 * $v(d) * (e - n) / 2 + ey(d) * (t - r) / 2, m = f * f / (o * o) + p * p / (s * s);
	m > 1 && (o *= Qv(m), s *= Qv(m));
	var h = (i === a ? -1 : 1) * Qv((o * o * (s * s) - o * o * (p * p) - s * s * (f * f)) / (o * o * (p * p) + s * s * (f * f))) || 0, g = h * o * p / s, _ = h * -s * f / o, v = (e + n) / 2 + ey(d) * g - $v(d) * _, y = (t + r) / 2 + $v(d) * g + ey(d) * _, b = iy([1, 0], [(f - g) / o, (p - _) / s]), x = [(f - g) / o, (p - _) / s], S = [(-1 * f - g) / o, (-1 * p - _) / s], C = iy(x, S);
	if (ry(x, S) <= -1 && (C = ty), ry(x, S) >= 1 && (C = 0), C < 0) {
		var w = Math.round(C / ty * 1e6) / 1e6;
		C = ty * 2 + w % 2 * ty;
	}
	u.addData(l, v, y, o, s, b, C, d, a);
}
var oy = /([mlvhzcqtsa])([^mlvhzcqtsa]*)/gi, sy = /-?([0-9]*\.)?[0-9]+([eE]-?[0-9]+)?/g;
function cy(e) {
	var t = new Cg();
	if (!e) return t;
	var n = 0, r = 0, i = n, a = r, o, s = Cg.CMD, c = e.match(oy);
	if (!c) return t;
	for (var l = 0; l < c.length; l++) {
		for (var u = c[l], d = u.charAt(0), f = void 0, p = u.match(sy) || [], m = p.length, h = 0; h < m; h++) p[h] = parseFloat(p[h]);
		for (var g = 0; g < m;) {
			var _ = void 0, v = void 0, y = void 0, b = void 0, x = void 0, S = void 0, C = void 0, w = n, T = r, E = void 0, D = void 0;
			switch (d) {
				case "l":
					n += p[g++], r += p[g++], f = s.L, t.addData(f, n, r);
					break;
				case "L":
					n = p[g++], r = p[g++], f = s.L, t.addData(f, n, r);
					break;
				case "m":
					n += p[g++], r += p[g++], f = s.M, t.addData(f, n, r), i = n, a = r, d = "l";
					break;
				case "M":
					n = p[g++], r = p[g++], f = s.M, t.addData(f, n, r), i = n, a = r, d = "L";
					break;
				case "h":
					n += p[g++], f = s.L, t.addData(f, n, r);
					break;
				case "H":
					n = p[g++], f = s.L, t.addData(f, n, r);
					break;
				case "v":
					r += p[g++], f = s.L, t.addData(f, n, r);
					break;
				case "V":
					r = p[g++], f = s.L, t.addData(f, n, r);
					break;
				case "C":
					f = s.C, t.addData(f, p[g++], p[g++], p[g++], p[g++], p[g++], p[g++]), n = p[g - 2], r = p[g - 1];
					break;
				case "c":
					f = s.C, t.addData(f, p[g++] + n, p[g++] + r, p[g++] + n, p[g++] + r, p[g++] + n, p[g++] + r), n += p[g - 2], r += p[g - 1];
					break;
				case "S":
					_ = n, v = r, E = t.len(), D = t.data, o === s.C && (_ += n - D[E - 4], v += r - D[E - 3]), f = s.C, w = p[g++], T = p[g++], n = p[g++], r = p[g++], t.addData(f, _, v, w, T, n, r);
					break;
				case "s":
					_ = n, v = r, E = t.len(), D = t.data, o === s.C && (_ += n - D[E - 4], v += r - D[E - 3]), f = s.C, w = n + p[g++], T = r + p[g++], n += p[g++], r += p[g++], t.addData(f, _, v, w, T, n, r);
					break;
				case "Q":
					w = p[g++], T = p[g++], n = p[g++], r = p[g++], f = s.Q, t.addData(f, w, T, n, r);
					break;
				case "q":
					w = p[g++] + n, T = p[g++] + r, n += p[g++], r += p[g++], f = s.Q, t.addData(f, w, T, n, r);
					break;
				case "T":
					_ = n, v = r, E = t.len(), D = t.data, o === s.Q && (_ += n - D[E - 4], v += r - D[E - 3]), n = p[g++], r = p[g++], f = s.Q, t.addData(f, _, v, n, r);
					break;
				case "t":
					_ = n, v = r, E = t.len(), D = t.data, o === s.Q && (_ += n - D[E - 4], v += r - D[E - 3]), n += p[g++], r += p[g++], f = s.Q, t.addData(f, _, v, n, r);
					break;
				case "A":
					y = p[g++], b = p[g++], x = p[g++], S = p[g++], C = p[g++], w = n, T = r, n = p[g++], r = p[g++], f = s.A, ay(w, T, n, r, S, C, y, b, x, f, t);
					break;
				case "a": y = p[g++], b = p[g++], x = p[g++], S = p[g++], C = p[g++], w = n, T = r, n += p[g++], r += p[g++], f = s.A, ay(w, T, n, r, S, C, y, b, x, f, t);
			}
		}
		(d === "z" || d === "Z") && (f = s.Z, t.addData(f), n = i, r = a), o = f;
	}
	return t.toStatic(), t;
}
var ly = function(e) {
	V(t, e);
	function t() {
		return e !== null && e.apply(this, arguments) || this;
	}
	return t.prototype.applyTransform = function(e) {}, t;
}(Jg);
function uy(e) {
	return e.setData != null;
}
function dy(e, t) {
	var n = cy(e), r = H({}, t);
	return r.buildPath = function(e) {
		var t = uy(e);
		if (t && e.canSave()) {
			e.appendPath(n);
			var r = e.getContext();
			r && e.rebuildPath(r, 1);
		} else {
			var r = t ? e.getContext() : e;
			r && n.rebuildPath(r, 1);
		}
	}, r.applyTransform = function(e) {
		Zv(n, e), this.dirtyShape();
	}, r;
}
function fy(e, t) {
	return new ly(dy(e, t));
}
function py(e, t) {
	var n = dy(e, t);
	return function(e) {
		V(t, e);
		function t(t) {
			var r = e.call(this, t) || this;
			return r.applyTransform = n.applyTransform, r.buildPath = n.buildPath, r;
		}
		return t;
	}(ly);
}
function my(e, t) {
	for (var n = [], r = e.length, i = 0; i < r; i++) {
		var a = e[i];
		n.push(a.getUpdatedPathProxy(!0));
	}
	var o = new Jg(t);
	return o.createPathProxy(), o.buildPath = function(e) {
		if (uy(e)) {
			e.appendPath(n);
			var t = e.getContext();
			t && e.rebuildPath(t, 1);
		}
	}, o;
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/shape/Circle.js
var hy = function() {
	function e() {
		this.cx = 0, this.cy = 0, this.r = 0;
	}
	return e;
}(), gy = function(e) {
	V(t, e);
	function t(t) {
		return e.call(this, t) || this;
	}
	return t.prototype.getDefaultShape = function() {
		return new hy();
	}, t.prototype.buildPath = function(e, t) {
		e.moveTo(t.cx + t.r, t.cy), e.arc(t.cx, t.cy, t.r, 0, Math.PI * 2);
	}, t;
}(Jg);
gy.prototype.type = "circle";
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/shape/Ellipse.js
var _y = function() {
	function e() {
		this.cx = 0, this.cy = 0, this.rx = 0, this.ry = 0;
	}
	return e;
}(), vy = function(e) {
	V(t, e);
	function t(t) {
		return e.call(this, t) || this;
	}
	return t.prototype.getDefaultShape = function() {
		return new _y();
	}, t.prototype.buildPath = function(e, t) {
		var n = .5522848, r = t.cx, i = t.cy, a = t.rx, o = t.ry, s = a * n, c = o * n;
		e.moveTo(r - a, i), e.bezierCurveTo(r - a, i - c, r - s, i - o, r, i - o), e.bezierCurveTo(r + s, i - o, r + a, i - c, r + a, i), e.bezierCurveTo(r + a, i + c, r + s, i + o, r, i + o), e.bezierCurveTo(r - s, i + o, r - a, i + c, r - a, i), e.closePath();
	}, t;
}(Jg);
vy.prototype.type = "ellipse";
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/helper/roundSector.js
var yy = Math.PI, by = yy * 2, xy = Math.sin, Sy = Math.cos, Cy = Math.acos, wy = Math.atan2, Ty = Math.abs, Ey = Math.sqrt, Dy = Math.max, Oy = Math.min, ky = 1e-4;
function Ay(e, t, n, r, i, a, o, s) {
	var c = n - e, l = r - t, u = o - i, d = s - a, f = d * c - u * l;
	if (!(f * f < ky)) return f = (u * (t - a) - d * (e - i)) / f, [e + f * c, t + f * l];
}
function jy(e, t, n, r, i, a, o) {
	var s = e - n, c = t - r, l = (o ? a : -a) / Ey(s * s + c * c), u = l * c, d = -l * s, f = e + u, p = t + d, m = n + u, h = r + d, g = (f + m) / 2, _ = (p + h) / 2, v = m - f, y = h - p, b = v * v + y * y, x = i - a, S = f * h - m * p, C = (y < 0 ? -1 : 1) * Ey(Dy(0, x * x * b - S * S)), w = (S * y - v * C) / b, T = (-S * v - y * C) / b, E = (S * y + v * C) / b, D = (-S * v + y * C) / b, O = w - g, k = T - _, A = E - g, j = D - _;
	return O * O + k * k > A * A + j * j && (w = E, T = D), {
		cx: w,
		cy: T,
		x0: -u,
		y0: -d,
		x1: w * (i / x - 1),
		y1: T * (i / x - 1)
	};
}
function My(e) {
	var t;
	if (G(e)) {
		var n = e.length;
		if (!n) return e;
		t = n === 1 ? [
			e[0],
			e[0],
			0,
			0
		] : n === 2 ? [
			e[0],
			e[0],
			e[1],
			e[1]
		] : n === 3 ? e.concat(e[2]) : e;
	} else t = [
		e,
		e,
		e,
		e
	];
	return t;
}
function Ny(e, t) {
	var n, r = Dy(t.r, 0), i = Dy(t.r0 || 0, 0), a = r > 0;
	if (a || i > 0) {
		if (a || (r = i, i = 0), i > r) {
			var o = r;
			r = i, i = o;
		}
		var s = t.startAngle, c = t.endAngle;
		if (!(isNaN(s) || isNaN(c))) {
			var l = t.cx, u = t.cy, d = !!t.clockwise, f = Ty(c - s), p = f > by && f % by;
			if (p > ky && (f = p), !(r > ky)) e.moveTo(l, u);
			else if (f > by - ky) e.moveTo(l + r * Sy(s), u + r * xy(s)), e.arc(l, u, r, s, c, !d), i > ky && (e.moveTo(l + i * Sy(c), u + i * xy(c)), e.arc(l, u, i, c, s, d));
			else {
				var m = void 0, h = void 0, g = void 0, _ = void 0, v = void 0, y = void 0, b = void 0, x = void 0, S = void 0, C = void 0, w = void 0, T = void 0, E = void 0, D = void 0, O = void 0, k = void 0, A = r * Sy(s), j = r * xy(s), ee = i * Sy(c), te = i * xy(c), ne = f > ky;
				if (ne) {
					var M = t.cornerRadius;
					M && (n = My(M), m = n[0], h = n[1], g = n[2], _ = n[3]);
					var re = Ty(r - i) / 2;
					if (v = Oy(re, g), y = Oy(re, _), b = Oy(re, m), x = Oy(re, h), w = S = Dy(v, y), T = C = Dy(b, x), (S > ky || C > ky) && (E = r * Sy(c), D = r * xy(c), O = i * Sy(s), k = i * xy(s), f < yy)) {
						var ie = Ay(A, j, O, k, E, D, ee, te);
						if (ie) {
							var ae = A - ie[0], oe = j - ie[1], se = E - ie[0], ce = D - ie[1], le = 1 / xy(Cy((ae * se + oe * ce) / (Ey(ae * ae + oe * oe) * Ey(se * se + ce * ce))) / 2), ue = Ey(ie[0] * ie[0] + ie[1] * ie[1]);
							w = Oy(S, (r - ue) / (le + 1)), T = Oy(C, (i - ue) / (le - 1));
						}
					}
				}
				if (!ne) e.moveTo(l + A, u + j);
				else if (w > ky) {
					var de = Oy(g, w), fe = Oy(_, w), N = jy(O, k, A, j, r, de, d), P = jy(E, D, ee, te, r, fe, d);
					e.moveTo(l + N.cx + N.x0, u + N.cy + N.y0), w < S && de === fe ? e.arc(l + N.cx, u + N.cy, w, wy(N.y0, N.x0), wy(P.y0, P.x0), !d) : (de > 0 && e.arc(l + N.cx, u + N.cy, de, wy(N.y0, N.x0), wy(N.y1, N.x1), !d), e.arc(l, u, r, wy(N.cy + N.y1, N.cx + N.x1), wy(P.cy + P.y1, P.cx + P.x1), !d), fe > 0 && e.arc(l + P.cx, u + P.cy, fe, wy(P.y1, P.x1), wy(P.y0, P.x0), !d));
				} else e.moveTo(l + A, u + j), e.arc(l, u, r, s, c, !d);
				if (!(i > ky) || !ne) e.lineTo(l + ee, u + te);
				else if (T > ky) {
					var de = Oy(m, T), fe = Oy(h, T), N = jy(ee, te, E, D, i, -fe, d), P = jy(A, j, O, k, i, -de, d);
					e.lineTo(l + N.cx + N.x0, u + N.cy + N.y0), T < C && de === fe ? e.arc(l + N.cx, u + N.cy, T, wy(N.y0, N.x0), wy(P.y0, P.x0), !d) : (fe > 0 && e.arc(l + N.cx, u + N.cy, fe, wy(N.y0, N.x0), wy(N.y1, N.x1), !d), e.arc(l, u, i, wy(N.cy + N.y1, N.cx + N.x1), wy(P.cy + P.y1, P.cx + P.x1), d), de > 0 && e.arc(l + P.cx, u + P.cy, de, wy(P.y1, P.x1), wy(P.y0, P.x0), !d));
				} else e.lineTo(l + ee, u + te), e.arc(l, u, i, c, s, d);
			}
			e.closePath();
		}
	}
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/shape/Sector.js
var Py = function() {
	function e() {
		this.cx = 0, this.cy = 0, this.r0 = 0, this.r = 0, this.startAngle = 0, this.endAngle = Math.PI * 2, this.clockwise = !0, this.cornerRadius = 0;
	}
	return e;
}(), Fy = function(e) {
	V(t, e);
	function t(t) {
		return e.call(this, t) || this;
	}
	return t.prototype.getDefaultShape = function() {
		return new Py();
	}, t.prototype.buildPath = function(e, t) {
		Ny(e, t);
	}, t.prototype.isZeroArea = function() {
		return this.shape.startAngle === this.shape.endAngle || this.shape.r === this.shape.r0;
	}, t;
}(Jg);
Fy.prototype.type = "sector";
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/shape/Ring.js
var Iy = function() {
	function e() {
		this.cx = 0, this.cy = 0, this.r = 0, this.r0 = 0;
	}
	return e;
}(), Ly = function(e) {
	V(t, e);
	function t(t) {
		return e.call(this, t) || this;
	}
	return t.prototype.getDefaultShape = function() {
		return new Iy();
	}, t.prototype.buildPath = function(e, t) {
		var n = t.cx, r = t.cy, i = Math.PI * 2;
		e.moveTo(n + t.r, r), e.arc(n, r, t.r, 0, i, !1), e.moveTo(n + t.r0, r), e.arc(n, r, t.r0, 0, i, !0);
	}, t;
}(Jg);
Ly.prototype.type = "ring";
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/helper/smoothBezier.js
function Ry(e, t, n, r) {
	var i = [], a = [], o = [], s = [], c, l, u, d;
	if (r) {
		u = [Infinity, Infinity], d = [-Infinity, -Infinity];
		for (var f = 0, p = e.length; f < p; f++) wc(u, u, e[f]), Tc(d, d, e[f]);
		wc(u, u, r[0]), Tc(d, d, r[1]);
	}
	for (var f = 0, p = e.length; f < p; f++) {
		var m = e[f];
		if (n) c = e[f ? f - 1 : p - 1], l = e[(f + 1) % p];
		else if (f === 0 || f === p - 1) {
			i.push(uc(e[f]));
			continue;
		} else c = e[f - 1], l = e[f + 1];
		pc(a, l, c), gc(a, a, t);
		var h = vc(m, c), g = vc(m, l), _ = h + g;
		_ !== 0 && (h /= _, g /= _), gc(o, a, -h), gc(s, a, g);
		var v = fc([], m, o), y = fc([], m, s);
		r && (Tc(v, v, u), wc(v, v, d), Tc(y, y, u), wc(y, y, d)), i.push(v), i.push(y);
	}
	return n && i.push(i.shift()), i;
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/helper/poly.js
function zy(e, t, n) {
	var r = t.smooth, i = t.points;
	if (i && i.length >= 2) {
		if (r) {
			var a = Ry(i, r, n, t.smoothConstraint);
			e.moveTo(i[0][0], i[0][1]);
			for (var o = i.length, s = 0; s < (n ? o : o - 1); s++) {
				var c = a[s * 2], l = a[s * 2 + 1], u = i[(s + 1) % o];
				e.bezierCurveTo(c[0], c[1], l[0], l[1], u[0], u[1]);
			}
		} else {
			e.moveTo(i[0][0], i[0][1]);
			for (var s = 1, d = i.length; s < d; s++) e.lineTo(i[s][0], i[s][1]);
		}
		n && e.closePath();
	}
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/shape/Polygon.js
var By = function() {
	function e() {
		this.points = null, this.smooth = 0, this.smoothConstraint = null;
	}
	return e;
}(), Vy = function(e) {
	V(t, e);
	function t(t) {
		return e.call(this, t) || this;
	}
	return t.prototype.getDefaultShape = function() {
		return new By();
	}, t.prototype.buildPath = function(e, t) {
		zy(e, t, !0);
	}, t;
}(Jg);
Vy.prototype.type = "polygon";
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/shape/Polyline.js
var Hy = function() {
	function e() {
		this.points = null, this.percent = 1, this.smooth = 0, this.smoothConstraint = null;
	}
	return e;
}(), Uy = function(e) {
	V(t, e);
	function t(t) {
		return e.call(this, t) || this;
	}
	return t.prototype.getDefaultStyle = function() {
		return {
			stroke: "#000",
			fill: null
		};
	}, t.prototype.getDefaultShape = function() {
		return new Hy();
	}, t.prototype.buildPath = function(e, t) {
		zy(e, t, !1);
	}, t;
}(Jg);
Uy.prototype.type = "polyline";
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/shape/Line.js
var Wy = {}, Gy = function() {
	function e() {
		this.x1 = 0, this.y1 = 0, this.x2 = 0, this.y2 = 0, this.percent = 1;
	}
	return e;
}(), Ky = function(e) {
	V(t, e);
	function t(t) {
		return e.call(this, t) || this;
	}
	return t.prototype.getDefaultStyle = function() {
		return {
			stroke: "#000",
			fill: null
		};
	}, t.prototype.getDefaultShape = function() {
		return new Gy();
	}, t.prototype.buildPath = function(e, t) {
		var n, r, i, a;
		if (this.subPixelOptimize) {
			var o = r_(Wy, t, this.style);
			n = o.x1, r = o.y1, i = o.x2, a = o.y2;
		} else n = t.x1, r = t.y1, i = t.x2, a = t.y2;
		var s = t.percent;
		s !== 0 && (e.moveTo(n, r), s < 1 && (i = n * (1 - s) + i * s, a = r * (1 - s) + a * s), e.lineTo(i, a));
	}, t.prototype.pointAt = function(e) {
		var t = this.shape;
		return [t.x1 * (1 - e) + t.x2 * e, t.y1 * (1 - e) + t.y2 * e];
	}, t;
}(Jg);
Ky.prototype.type = "line";
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/shape/BezierCurve.js
var qy = [], Jy = function() {
	function e() {
		this.x1 = 0, this.y1 = 0, this.x2 = 0, this.y2 = 0, this.cpx1 = 0, this.cpy1 = 0, this.percent = 1;
	}
	return e;
}();
function Yy(e, t, n) {
	var r = e.cpx2, i = e.cpy2;
	return r != null || i != null ? [(n ? yu : vu)(e.x1, e.cpx1, e.cpx2, e.x2, t), (n ? yu : vu)(e.y1, e.cpy1, e.cpy2, e.y2, t)] : [(n ? Eu : Tu)(e.x1, e.cpx1, e.x2, t), (n ? Eu : Tu)(e.y1, e.cpy1, e.y2, t)];
}
var Xy = function(e) {
	V(t, e);
	function t(t) {
		return e.call(this, t) || this;
	}
	return t.prototype.getDefaultStyle = function() {
		return {
			stroke: "#000",
			fill: null
		};
	}, t.prototype.getDefaultShape = function() {
		return new Jy();
	}, t.prototype.buildPath = function(e, t) {
		var n = t.x1, r = t.y1, i = t.x2, a = t.y2, o = t.cpx1, s = t.cpy1, c = t.cpx2, l = t.cpy2, u = t.percent;
		u !== 0 && (e.moveTo(n, r), c == null || l == null ? (u < 1 && (ku(n, o, i, u, qy), o = qy[1], i = qy[2], ku(r, s, a, u, qy), s = qy[1], a = qy[2]), e.quadraticCurveTo(o, s, i, a)) : (u < 1 && (Su(n, o, c, i, u, qy), o = qy[1], c = qy[2], i = qy[3], Su(r, s, l, a, u, qy), s = qy[1], l = qy[2], a = qy[3]), e.bezierCurveTo(o, s, c, l, i, a)));
	}, t.prototype.pointAt = function(e) {
		return Yy(this.shape, e, !1);
	}, t.prototype.tangentAt = function(e) {
		var t = Yy(this.shape, e, !0);
		return _c(t, t);
	}, t;
}(Jg);
Xy.prototype.type = "bezier-curve";
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/shape/Arc.js
var Zy = function() {
	function e() {
		this.cx = 0, this.cy = 0, this.r = 0, this.startAngle = 0, this.endAngle = Math.PI * 2, this.clockwise = !0;
	}
	return e;
}(), Qy = function(e) {
	V(t, e);
	function t(t) {
		return e.call(this, t) || this;
	}
	return t.prototype.getDefaultStyle = function() {
		return {
			stroke: "#000",
			fill: null
		};
	}, t.prototype.getDefaultShape = function() {
		return new Zy();
	}, t.prototype.buildPath = function(e, t) {
		var n = t.cx, r = t.cy, i = Math.max(t.r, 0), a = t.startAngle, o = t.endAngle, s = t.clockwise, c = Math.cos(a), l = Math.sin(a);
		e.moveTo(c * i + n, l * i + r), e.arc(n, r, i, a, o, !s);
	}, t;
}(Jg);
Qy.prototype.type = "arc";
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/CompoundPath.js
var $y = function(e) {
	V(t, e);
	function t() {
		var t = e !== null && e.apply(this, arguments) || this;
		return t.type = "compound", t;
	}
	return t.prototype._updatePathDirty = function() {
		for (var e = this.shape.paths, t = this.shapeChanged(), n = 0; n < e.length; n++) t ||= e[n].shapeChanged();
		t && this.dirtyShape();
	}, t.prototype.beforeBrush = function() {
		this._updatePathDirty();
		for (var e = this.shape.paths || [], t = this.getGlobalScale(), n = 0; n < e.length; n++) e[n].path || e[n].createPathProxy(), e[n].path.setScale(t[0], t[1], e[n].segmentIgnoreThreshold);
	}, t.prototype.buildPath = function(e, t) {
		for (var n = t.paths || [], r = 0; r < n.length; r++) n[r].buildPath(e, n[r].shape, !0);
	}, t.prototype.afterBrush = function() {
		for (var e = this.shape.paths || [], t = 0; t < e.length; t++) e[t].pathUpdated();
	}, t.prototype.getBoundingRect = function() {
		return this._updatePathDirty.call(this), Jg.prototype.getBoundingRect.call(this);
	}, t;
}(Jg), eb = function() {
	function e(e) {
		this.colorStops = e || [];
	}
	return e.prototype.addColorStop = function(e, t) {
		this.colorStops.push({
			offset: e,
			color: t
		});
	}, e;
}(), tb = function(e) {
	V(t, e);
	function t(t, n, r, i, a, o) {
		var s = e.call(this, a) || this;
		return s.x = t ?? 0, s.y = n ?? 0, s.x2 = r ?? 1, s.y2 = i ?? 0, s.type = "linear", s.global = o || !1, s;
	}
	return t;
}(eb), nb = function(e) {
	V(t, e);
	function t(t, n, r, i, a) {
		var o = e.call(this, i) || this;
		return o.x = t ?? .5, o.y = n ?? .5, o.r = r ?? .5, o.type = "radial", o.global = a || !1, o;
	}
	return t;
}(eb), rb = Math.min, ib = Math.max, ab = Math.abs, ob = [0, 0], sb = [0, 0], cb = Nl(), lb = cb.minTv, ub = cb.maxTv, db = function() {
	function e(e, t) {
		this._corners = [], this._axes = [], this._origin = [0, 0];
		for (var n = 0; n < 4; n++) this._corners[n] = new fl();
		for (var n = 0; n < 2; n++) this._axes[n] = new fl();
		e && this.fromBoundingRect(e, t);
	}
	return e.prototype.fromBoundingRect = function(e, t) {
		var n = this._corners, r = this._axes, i = e.x, a = e.y, o = i + e.width, s = a + e.height;
		if (n[0].set(i, a), n[1].set(o, a), n[2].set(o, s), n[3].set(i, s), t) for (var c = 0; c < 4; c++) n[c].transform(t);
		fl.sub(r[0], n[1], n[0]), fl.sub(r[1], n[3], n[0]), r[0].normalize(), r[1].normalize();
		for (var c = 0; c < 2; c++) this._origin[c] = r[c].dot(n[0]);
	}, e.prototype.intersect = function(e, t, n) {
		var r = !0, i = !t;
		return t && fl.set(t, 0, 0), cb.reset(n, !i), !this._intersectCheckOneSide(this, e, i, 1) && (r = !1, i) || !this._intersectCheckOneSide(e, this, i, -1) && (r = !1, i) || !i && !cb.negativeSize && fl.copy(t, r ? cb.useDir ? cb.dirMinTv : lb : ub), r;
	}, e.prototype._intersectCheckOneSide = function(e, t, n, r) {
		for (var i = !0, a = 0; a < 2; a++) {
			var o = e._axes[a];
			if (e._getProjMinMaxOnAxis(a, e._corners, ob), e._getProjMinMaxOnAxis(a, t._corners, sb), cb.negativeSize || ob[1] < sb[0] || ob[0] > sb[1]) {
				if (i = !1, cb.negativeSize || n) return i;
				var s = ab(sb[0] - ob[1]), c = ab(ob[0] - sb[1]);
				rb(s, c) > ub.len() && (s < c ? fl.scale(ub, o, -s * r) : fl.scale(ub, o, c * r));
			} else if (!n) {
				var s = ab(sb[0] - ob[1]), c = ab(ob[0] - sb[1]);
				(cb.useDir || rb(s, c) < lb.len()) && ((s < c || !cb.bidirectional) && (fl.scale(lb, o, s * r), cb.useDir && cb.calcDirMTV()), (s >= c || !cb.bidirectional) && (fl.scale(lb, o, -c * r), cb.useDir && cb.calcDirMTV()));
			}
		}
		return i;
	}, e.prototype._getProjMinMaxOnAxis = function(e, t, n) {
		for (var r = this._axes[e], i = this._origin, a = t[0].dot(r) + i[e], o = a, s = a, c = 1; c < t.length; c++) {
			var l = t[c].dot(r) + i[e];
			o = rb(l, o), s = ib(l, s);
		}
		n[0] = o + cb.touchThreshold, n[1] = s - cb.touchThreshold, cb.negativeSize = n[1] < n[0];
	}, e;
}(), fb = [], pb = function(e) {
	V(t, e);
	function t() {
		var t = e !== null && e.apply(this, arguments) || this;
		return t.notClear = !0, t.incremental = 1, t._displayables = [], t._temporaryDisplayables = [], t._cursor = 0, t;
	}
	return t.prototype.traverse = function(e, t) {
		e.call(t, this);
	}, t.prototype.useStyle = function() {
		this.style = {};
	}, t.prototype._useHoverStyle = function() {
		this.__hoverStyle = null;
	}, t.prototype.getCursor = function() {
		return this._cursor;
	}, t.prototype.innerAfterBrush = function() {
		this._cursor = this._displayables.length;
	}, t.prototype.clearDisplaybles = function() {
		this._displayables = [], this._temporaryDisplayables = [], this._cursor = 0, this.markRedraw(), this.notClear = !1;
	}, t.prototype.clearTemporalDisplayables = function() {
		this._temporaryDisplayables = [];
	}, t.prototype.addDisplayable = function(e, t) {
		t ? this._temporaryDisplayables.push(e) : this._displayables.push(e), this.markRedraw();
	}, t.prototype.addDisplayables = function(e, t) {
		t ||= !1;
		for (var n = 0; n < e.length; n++) this.addDisplayable(e[n], t);
	}, t.prototype.getDisplayables = function() {
		return this._displayables;
	}, t.prototype.getTemporalDisplayables = function() {
		return this._temporaryDisplayables;
	}, t.prototype.eachPendingDisplayable = function(e) {
		for (var t = this._cursor; t < this._displayables.length; t++) e && e(this._displayables[t]);
		for (var t = 0; t < this._temporaryDisplayables.length; t++) e && e(this._temporaryDisplayables[t]);
	}, t.prototype.update = function() {
		this.updateTransform();
		for (var e = this._cursor; e < this._displayables.length; e++) {
			var t = this._displayables[e];
			t.parent = this, t.update(), t.parent = null;
		}
		for (var e = 0; e < this._temporaryDisplayables.length; e++) {
			var t = this._temporaryDisplayables[e];
			t.parent = this, t.update(), t.parent = null;
		}
	}, t.prototype.getBoundingRect = function() {
		if (!this._rect) {
			for (var e = new Z(Infinity, Infinity, -Infinity, -Infinity), t = 0; t < this._displayables.length; t++) {
				var n = this._displayables[t], r = n.getBoundingRect().clone();
				n.needLocalTransform() && r.applyTransform(n.getLocalTransform(fb)), e.union(r);
			}
			this._rect = e;
		}
		return this._rect;
	}, t.prototype.contain = function(e, t) {
		var n = this.transformCoordToLocal(e, t);
		if (this.getBoundingRect().contain(n[0], n[1])) {
			for (var r = 0; r < this._displayables.length; r++) if (this._displayables[r].contain(e, t)) return !0;
		}
		return !1;
	}, t;
}(Vh), mb = _m();
function hb(e, t, n, r, i) {
	var a;
	if (t && t.ecModel) {
		var o = t.ecModel.getUpdatePayload();
		a = o && o.animation;
	}
	var s = t && t.isAnimationEnabled(), c = e === "update";
	if (s) {
		var l = void 0, u = void 0, d = void 0;
		return r ? (l = Y(r.duration, 200), u = Y(r.easing, "cubicOut"), d = 0) : (l = t.getShallow(c ? "animationDurationUpdate" : "animationDuration"), u = t.getShallow(c ? "animationEasingUpdate" : "animationEasing"), d = t.getShallow(c ? "animationDelayUpdate" : "animationDelay")), a && (a.duration != null && (l = a.duration), a.easing != null && (u = a.easing), a.delay != null && (d = a.delay)), K(d) && (d = d(n, i)), K(l) && (l = l(n)), {
			duration: l || 0,
			delay: d,
			easing: u
		};
	}
	return null;
}
function gb(e, t, n, r, i, a, o) {
	var s = !1, c;
	K(i) ? (o = a, a = i, i = null) : J(i) && (a = i.cb, o = i.during, s = i.isFrom, c = i.removeOpt, i = i.dataIndex);
	var l = e === "leave";
	l || t.stopAnimation("leave");
	var u = hb(e, r, i, l ? c || {} : null, r && r.getAnimationDelayParams ? r.getAnimationDelayParams(t, i) : null);
	if (u && u.duration > 0) {
		var d = u.duration, f = u.delay, p = u.easing, m = {
			duration: d,
			delay: f || 0,
			easing: p,
			done: a,
			force: !!a || !!o,
			setToFinal: !l,
			scope: e,
			during: o
		};
		s ? t.animateFrom(n, m) : t.animateTo(n, m);
	} else t.stopAnimation(), !s && t.attr(n), o && o(1), a && a();
}
function _b(e, t, n, r, i, a) {
	gb("update", e, t, n, r, i, a);
}
function vb(e, t, n, r, i, a) {
	gb("enter", e, t, n, r, i, a);
}
function yb(e) {
	if (!e.__zr) return !0;
	for (var t = 0; t < e.animators.length; t++) if (e.animators[t].scope === "leave") return !0;
	return !1;
}
function bb(e, t, n, r, i, a) {
	yb(e) || gb("leave", e, t, n, r, i, a);
}
function xb(e, t, n, r) {
	e.removeTextContent(), e.removeTextGuideLine(), bb(e, { style: { opacity: 0 } }, t, n, r);
}
function Sb(e, t, n) {
	function r() {
		e.parent && e.parent.remove(e);
	}
	e.isGroup ? e.traverse(function(e) {
		e.isGroup || xb(e, t, n, r);
	}) : xb(e, t, n, r);
}
function Cb(e) {
	mb(e).oldStyle = e.style;
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/graphic.js
var wb = /* @__PURE__ */ t({
	Arc: () => Qy,
	BezierCurve: () => Xy,
	BoundingRect: () => Z,
	Circle: () => gy,
	CompoundPath: () => $y,
	Ellipse: () => vy,
	Group: () => Jf,
	HOVER_LAYER_FOR_INCREMENTAL: () => 2,
	HOVER_LAYER_FROM_THRESHOLD: () => 1,
	HOVER_LAYER_NO: () => 0,
	Image: () => e_,
	IncrementalDisplayable: () => pb,
	Line: () => Ky,
	LinearGradient: () => tb,
	OrientedBoundingRect: () => db,
	Path: () => Jg,
	Point: () => fl,
	Polygon: () => Vy,
	Polyline: () => Uy,
	RadialGradient: () => nb,
	Rect: () => c_,
	Ring: () => Ly,
	Sector: () => Fy,
	Text: () => p_,
	WH: () => Db,
	XY: () => Eb,
	applyTransform: () => Hb,
	calcZ2Range: () => dx,
	clipPointsByRect: () => qb,
	clipRectByRect: () => Jb,
	createIcon: () => Yb,
	decomposeTransform: () => hx,
	ensureCopyRect: () => cx,
	ensureCopyTransform: () => lx,
	expandOrShrinkRect: () => ex,
	extendPath: () => Ab,
	extendShape: () => Ob,
	getCurrentCanvasPainter: () => _x,
	getShapeClass: () => Mb,
	getTransform: () => Vb,
	groupTransition: () => Kb,
	initProps: () => vb,
	isBoundingRectAxisAligned: () => ox,
	isElementRemoved: () => yb,
	lineLineIntersect: () => Zb,
	linePolygonIntersect: () => Xb,
	makeImage: () => Pb,
	makePath: () => Nb,
	mergePath: () => Ib,
	payloadDisableAnimation: () => mx,
	registerShape: () => jb,
	removeElement: () => bb,
	removeElementWithFadeOut: () => Sb,
	resizePath: () => Lb,
	retrieveZInfo: () => ux,
	setTooltipConfig: () => rx,
	subPixelOptimize: () => Bb,
	subPixelOptimizeLine: () => Rb,
	subPixelOptimizeRect: () => zb,
	transformDirection: () => Ub,
	traverseElements: () => ax,
	traverseUpdateZ: () => fx,
	updateProps: () => _b
}), Tb = {}, Eb = ["x", "y"], Db = ["width", "height"];
function Ob(e) {
	return Jg.extend(e);
}
var kb = py;
function Ab(e, t) {
	return kb(e, t);
}
function jb(e, t) {
	Tb[e] = t;
}
function Mb(e) {
	if (Tb.hasOwnProperty(e)) return Tb[e];
}
function Nb(e, t, n, r) {
	var i = fy(e, t);
	return n && (r === "center" && (n = Fb(n, i.getBoundingRect())), Lb(i, n)), i;
}
function Pb(e, t, n) {
	var r = new e_({
		style: {
			image: e,
			x: t.x,
			y: t.y,
			width: t.width,
			height: t.height
		},
		onload: function(e) {
			if (n === "center") {
				var i = {
					width: e.width,
					height: e.height
				};
				r.setStyle(Fb(t, i));
			}
		}
	});
	return r;
}
function Fb(e, t) {
	var n = t.width / t.height, r = e.height * n, i;
	r <= e.width ? i = e.height : (r = e.width, i = r / n);
	var a = e.x + e.width / 2, o = e.y + e.height / 2;
	return {
		x: a - r / 2,
		y: o - i / 2,
		width: r,
		height: i
	};
}
var Ib = my;
function Lb(e, t) {
	if (e.applyTransform) {
		var n = e.getBoundingRect().calculateTransform(t);
		e.applyTransform(n);
	}
}
function Rb(e, t) {
	return r_(e, e, { lineWidth: t }), e;
}
function zb(e, t) {
	return i_(e, e, t), e;
}
var Bb = a_;
function Vb(e, t) {
	for (var n = al([]); e && e !== t;) sl(n, e.getLocalTransform(), n), e = e.parent;
	return n;
}
function Hb(e, t, n) {
	return t && !Os(t) && (t = pf.getLocalTransform(t)), n && (t = dl([], t)), Cc([], e, t);
}
function Ub(e, t, n) {
	var r = t[4] === 0 || t[5] === 0 || t[0] === 0 ? 1 : sp(2 * t[4] / t[0]), i = t[4] === 0 || t[5] === 0 || t[2] === 0 ? 1 : sp(2 * t[4] / t[2]), a = [e === "left" ? -r : e === "right" ? r : 0, e === "top" ? -i : e === "bottom" ? i : 0];
	return a = Hb(a, t, n), sp(a[0]) > sp(a[1]) ? a[0] > 0 ? "right" : "left" : a[1] > 0 ? "bottom" : "top";
}
function Wb(e) {
	return !e.isGroup;
}
function Gb(e) {
	return e.shape != null;
}
function Kb(e, t, n) {
	if (!e || !t) return;
	function r(e) {
		var t = {};
		return e.traverse(function(e) {
			Wb(e) && e.anid && (t[e.anid] = e);
		}), t;
	}
	function i(e) {
		var t = {
			x: e.x,
			y: e.y,
			rotation: e.rotation
		};
		return Gb(e) && (t.shape = xs(e.shape)), t;
	}
	var a = r(e);
	t.traverse(function(e) {
		if (Wb(e) && e.anid) {
			var t = a[e.anid];
			if (t) {
				var r = i(e);
				e.attr(i(t)), _b(e, r, n, D_(e).dataIndex);
			}
		}
	});
}
function qb(e, t) {
	return W(e, function(e) {
		var n = e[0];
		n = op(n, t.x), n = ap(n, t.x + t.width);
		var r = e[1];
		return r = op(r, t.y), r = ap(r, t.y + t.height), [n, r];
	});
}
function Jb(e, t) {
	var n = op(e.x, t.x), r = ap(e.x + e.width, t.x + t.width), i = op(e.y, t.y), a = ap(e.y + e.height, t.y + t.height);
	if (r >= n && a >= i) return {
		x: n,
		y: i,
		width: r - n,
		height: a - i
	};
}
function Yb(e, t, n) {
	var r = H({ rectHover: !0 }, t), i = r.style = { strokeNoScale: !0 };
	if (n ||= {
		x: -1,
		y: -1,
		width: 2,
		height: 2
	}, e) return e.indexOf("image://") === 0 ? (i.image = e.slice(8), ws(i, n), new e_(r)) : Nb(e.replace("path://", ""), r, n, "center");
}
function Xb(e, t, n, r, i) {
	for (var a = 0, o = i[i.length - 1]; a < i.length; a++) {
		var s = i[a];
		if (Zb(e, t, n, r, s[0], s[1], o[0], o[1])) return !0;
		o = s;
	}
}
function Zb(e, t, n, r, i, a, o, s) {
	var c = n - e, l = r - t, u = o - i, d = s - a, f = Qb(u, d, c, l);
	if ($b(f)) return !1;
	var p = e - i, m = t - a, h = Qb(p, m, c, l) / f;
	if (h < 0 || h > 1) return !1;
	var g = Qb(p, m, u, d) / f;
	return !(g < 0 || g > 1);
}
function Qb(e, t, n, r) {
	return e * r - n * t;
}
function $b(e) {
	return e <= 1e-6 && e >= -1e-6;
}
function ex(e, t, n, r, i) {
	return t == null || (Ls(t) ? tx[0] = tx[1] = tx[2] = tx[3] = t : (tx[0] = t[0], tx[1] = t[1], tx[2] = t[2], tx[3] = t[3]), r && (tx[0] = op(0, tx[0]), tx[1] = op(0, tx[1]), tx[2] = op(0, tx[2]), tx[3] = op(0, tx[3])), n && (tx[0] = -tx[0], tx[1] = -tx[1], tx[2] = -tx[2], tx[3] = -tx[3]), nx(e, tx, "x", "width", 3, 1, i && i[0] || 0), nx(e, tx, "y", "height", 0, 2, i && i[1] || 0)), e;
}
var tx = [
	0,
	0,
	0,
	0
];
function nx(e, t, n, r, i, a, o) {
	var s = t[a] + t[i], c = e[r];
	e[r] += s, o = op(0, ap(o, c)), e[r] < o ? (e[r] = o, e[n] += t[i] >= 0 ? -t[i] : t[a] >= 0 ? c + t[a] : sp(s) > 1e-8 ? (c - o) * t[i] / s : 0) : e[n] -= t[i];
}
function rx(e) {
	var t = e.itemTooltipOption, n = e.componentModel, r = e.itemName, i = q(t) ? { formatter: t } : t, a = n.mainType, o = n.componentIndex, s = {
		componentType: a,
		name: r,
		$vars: ["name"]
	};
	s[a + "Index"] = o;
	var c = e.formatterParamsExtra;
	c && U(Ms(c), function(e) {
		oc(s, e) || (s[e] = c[e], s.$vars.push(e));
	});
	var l = D_(e.el);
	l.componentMainType = a, l.componentIndex = o, l.tooltipConfig = {
		name: r,
		option: ws({
			content: r,
			encodeHTMLContent: !0,
			formatterParams: s
		}, i)
	};
}
function ix(e, t) {
	var n;
	e.isGroup && (n = t(e)), n || e.traverse(t);
}
function ax(e, t) {
	if (e) {
		if (G(e)) for (var n = 0; n < e.length; n++) ix(e[n], t);
		else ix(e, t);
	}
}
function ox(e) {
	return !e || sp(e[1]) < sx && sp(e[2]) < sx || sp(e[0]) < sx && sp(e[3]) < sx;
}
var sx = 1e-5;
function cx(e, t) {
	return e ? Z.copy(e, t) : t.clone();
}
function lx(e, t) {
	return t ? ol(e || il(), t) : void 0;
}
function ux(e) {
	return {
		z: e.get("z") || 0,
		zlevel: e.get("zlevel") || 0
	};
}
function dx(e) {
	var t = -Infinity, n = Infinity;
	ix(e, function(e) {
		r(e), r(e.getTextContent()), r(e.getTextGuideLine());
	});
	function r(e) {
		if (e && !e.isGroup) {
			var t = e.currentStates;
			if (t.length) for (var n = 0; n < t.length; n++) i(e.states[t[n]]);
			i(e);
		}
	}
	function i(e) {
		if (e) {
			var r = e.z2;
			r > t && (t = r), r < n && (n = r);
		}
	}
	return n > t && (n = t = 0), {
		min: n,
		max: t
	};
}
function fx(e, t, n) {
	px(e, t, n, -Infinity);
}
function px(e, t, n, r) {
	if (e.ignoreModelZ) return r;
	var i = e.getTextContent(), a = e.getTextGuideLine();
	if (e.isGroup) for (var o = e.childrenRef(), s = 0; s < o.length; s++) r = op(px(o[s], t, n, r), r);
	else e.z = t, e.zlevel = n, r = op(e.z2 || 0, r);
	if (i && (i.z = t, i.zlevel = n, isFinite(r) && (i.z2 = r + 2)), a) {
		var c = e.textGuideLineConfig;
		a.z = t, a.zlevel = n, isFinite(r) && (a.z2 = r + (c && c.showAbove ? 1 : -1));
	}
	return r;
}
function mx(e) {
	return e.animation = { duration: 0 }, e;
}
function hx(e, t) {
	return t ? ol(gx.transform, t) : al(gx.transform), gx.decomposeTransform(), gf(e, gx), e;
}
var gx = new pf();
gx.transform = il();
function _x(e) {
	var t = e.getZr().painter;
	return t.getType() === "canvas" ? t : null;
}
jb("circle", gy), jb("ellipse", vy), jb("sector", Fy), jb("ring", Ly), jb("polygon", Vy), jb("polyline", Uy), jb("rect", c_), jb("line", Ky), jb("bezierCurve", Xy), jb("arc", Qy);
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/label/labelStyle.js
var vx = {};
function yx(e, t) {
	for (var n = 0; n < W_.length; n++) {
		var r = W_[n], i = t[r], a = e.ensureState(r);
		a.style = a.style || {}, a.style.text = i;
	}
	var o = e.currentStates.slice();
	e.clearStates(!0), e.setStyle({ text: t.normal }), e.useStates(o, !0);
}
function bx(e, t, n) {
	var r = e.labelFetcher, i = e.labelDataIndex, a = e.labelDimIndex, o = t.normal, s;
	r && (s = r.getFormattedLabel(i, "normal", null, a, o && o.get("formatter"), n == null ? null : { interpolatedValue: n })), s ??= K(e.defaultText) ? e.defaultText(i, e, n) : e.defaultText;
	for (var c = { normal: s }, l = 0; l < W_.length; l++) {
		var u = W_[l], d = t[u];
		c[u] = Y(r ? r.getFormattedLabel(i, u, null, a, d && d.get("formatter")) : null, s);
	}
	return c;
}
function xx(e, t, n, r) {
	n ||= vx;
	for (var i = e instanceof p_, a = !1, o = 0; o < G_.length; o++) {
		var s = t[G_[o]];
		if (s && s.getShallow("show")) {
			a = !0;
			break;
		}
	}
	var c = i ? e : e.getTextContent();
	if (a) {
		i || (c || (c = new p_(), e.setTextContent(c)), e.stateProxy && (c.stateProxy = e.stateProxy));
		var l = bx(n, t), u = t.normal, d = !!u.getShallow("show"), f = Cx(u, r && r.normal, n, !1, !i);
		f.text = l.normal, i || e.setTextConfig(Tx(u, n, !1));
		for (var o = 0; o < W_.length; o++) {
			var p = W_[o], s = t[p];
			if (s) {
				var m = c.ensureState(p), h = !!Y(s.getShallow("show"), d);
				if (h !== d && (m.ignore = !h), m.style = Cx(s, r && r[p], n, !0, !i), m.style.text = l[p], !i) {
					var g = e.ensureState(p);
					g.textConfig = Tx(s, n, !0);
				}
			}
		}
		c.silent = !!u.getShallow("silent"), c.style.x != null && (f.x = c.style.x), c.style.y != null && (f.y = c.style.y), c.ignore = !d, c.useStyle(f), c.dirty(), n.enableTextSetter && (Nx(c).setLabelText = function(e) {
			var r = bx(n, t, e);
			yx(c, r);
		});
	} else c && (c.ignore = !0);
	e.dirty();
}
function Sx(e, t) {
	t ||= "label";
	for (var n = { normal: e.getModel(t) }, r = 0; r < W_.length; r++) {
		var i = W_[r];
		n[i] = e.getModel([i, t]);
	}
	return n;
}
function Cx(e, t, n, r, i) {
	var a = {};
	return Ex(a, e, n, r, i), t && H(a, t), a;
}
function Tx(e, t, n) {
	t ||= {};
	var r = {}, i, a = e.getShallow("rotate"), o = Y(e.getShallow("distance"), n ? null : 5), s = e.getShallow("offset");
	return i = e.getShallow("position") || (n ? null : "inside"), i === "outside" && (i = t.defaultOutsidePosition || "top"), i != null && (r.position = i), s != null && (r.offset = s), a != null && (a *= Math.PI / 180, r.rotation = a), o != null && (r.distance = o), r.outsideFill = e.get("color") === "inherit" ? t.inheritColor || null : "auto", t.autoOverflowArea != null && (r.autoOverflowArea = t.autoOverflowArea), t.layoutRect != null && (r.layoutRect = t.layoutRect), r;
}
function Ex(e, t, n, r, i) {
	n ||= vx;
	var a = t.ecModel, o = a && a.option.textStyle, s = Dx(t), c;
	if (s) {
		c = {};
		var l = "richInheritPlainLabel", u = Y(t.get(l), a ? a.get(l) : void 0);
		for (var d in s) if (s.hasOwnProperty(d)) {
			var f = t.getModel(["rich", d]);
			jx(c[d] = {}, f, o, t, u, n, r, i, !1, !0);
		}
	}
	c && (e.rich = c);
	var p = t.get("overflow");
	p && (e.overflow = p);
	var m = t.get("lineOverflow");
	m && (e.lineOverflow = m);
	var h = e, g = t.get("minMargin");
	if (g != null) g = Ls(g) ? g / 2 : 0, h.margin = [
		g,
		g,
		g,
		g
	], h.__marginType = Fx.minMargin;
	else {
		var _ = t.get("textMargin");
		_ != null && (h.margin = qs(_), h.__marginType = Fx.textMargin);
	}
	jx(e, t, o, null, null, n, r, i, !0, !1);
}
function Dx(e) {
	for (var t; e && e !== e.ecModel;) {
		var n = (e.option || vx).rich;
		if (n) {
			t ||= {};
			for (var r = Ms(n), i = 0; i < r.length; i++) {
				var a = r[i];
				t[a] = 1;
			}
		}
		e = e.parentModel;
	}
	return t;
}
var Ox = [
	"fontStyle",
	"fontWeight",
	"fontSize",
	"fontFamily",
	"textShadowColor",
	"textShadowBlur",
	"textShadowOffsetX",
	"textShadowOffsetY"
], kx = [
	"align",
	"lineHeight",
	"width",
	"height",
	"tag",
	"verticalAlign",
	"ellipsis"
], Ax = [
	"padding",
	"borderWidth",
	"borderRadius",
	"borderDashOffset",
	"backgroundColor",
	"borderColor",
	"shadowColor",
	"shadowBlur",
	"shadowOffsetX",
	"shadowOffsetY"
];
function jx(e, t, n, r, i, a, o, s, c, l) {
	n = !o && n || vx;
	var u = a && a.inheritColor, d = t.getShallow("color"), f = t.getShallow("textBorderColor"), p = Y(t.getShallow("opacity"), n.opacity);
	(d === "inherit" || d === "auto") && (d = u || null), (f === "inherit" || f === "auto") && (f = u || null), s || (d ||= n.color, f ||= n.textBorderColor), d != null && (e.fill = d), f != null && (e.stroke = f);
	var m = Y(t.getShallow("textBorderWidth"), n.textBorderWidth);
	m != null && (e.lineWidth = m);
	var h = Y(t.getShallow("textBorderType"), n.textBorderType);
	h != null && (e.lineDash = h);
	var g = Y(t.getShallow("textBorderDashOffset"), n.textBorderDashOffset);
	g != null && (e.lineDashOffset = g), !o && p == null && !l && (p = a && a.defaultOpacity), p != null && (e.opacity = p), !o && !s && e.fill == null && a.inheritColor && (e.fill = a.inheritColor);
	for (var _ = 0; _ < Ox.length; _++) {
		var v = Ox[_], y = i !== !1 && r ? Gs(t.getShallow(v), r.getShallow(v), n[v]) : Y(t.getShallow(v), n[v]);
		y != null && (e[v] = y);
	}
	for (var _ = 0; _ < kx.length; _++) {
		var v = kx[_], y = t.getShallow(v);
		y != null && (e[v] = y);
	}
	if (e.verticalAlign == null) {
		var b = t.getShallow("baseline");
		b != null && (e.verticalAlign = b);
	}
	if (!c || !a.disableBox) {
		for (var _ = 0; _ < Ax.length; _++) {
			var v = Ax[_], y = t.getShallow(v);
			y != null && (e[v] = y);
		}
		var x = t.getShallow("borderType");
		x != null && (e.borderDash = x), (e.backgroundColor === "auto" || e.backgroundColor === "inherit") && u && (e.backgroundColor = u), (e.borderColor === "auto" || e.borderColor === "inherit") && u && (e.borderColor = u);
	}
}
function Mx(e, t) {
	var n = t && t.getModel("textStyle");
	return Ys([
		e.fontStyle || n && n.getShallow("fontStyle") || "",
		e.fontWeight || n && n.getShallow("fontWeight") || "",
		(e.fontSize || n && n.getShallow("fontSize") || 12) + "px",
		e.fontFamily || n && n.getShallow("fontFamily") || "sans-serif"
	].join(" "));
}
var Nx = _m();
function Px(e, t, n, r) {
	if (e) {
		var i = Nx(e);
		i.prevValue = i.value, i.value = n;
		var a = t.normal;
		i.valueAnimation = a.get("valueAnimation"), i.valueAnimation && (i.precision = a.get("precision"), i.defaultInterpolatedText = r, i.statesModels = t);
	}
}
var Fx = {
	minMargin: 1,
	textMargin: 2
}, Ix = ["textStyle", "color"], Lx = [
	"fontStyle",
	"fontWeight",
	"fontSize",
	"fontFamily",
	"padding",
	"lineHeight",
	"rich",
	"width",
	"height",
	"overflow"
], Rx = new p_(), zx = function() {
	function e() {}
	return e.prototype.getTextColor = function(e) {
		var t = this.ecModel;
		return this.getShallow("color") || (!e && t ? t.get(Ix) : null);
	}, e.prototype.getFont = function() {
		return Mx({
			fontStyle: this.getShallow("fontStyle"),
			fontWeight: this.getShallow("fontWeight"),
			fontSize: this.getShallow("fontSize"),
			fontFamily: this.getShallow("fontFamily")
		}, this.ecModel);
	}, e.prototype.getTextRect = function(e) {
		for (var t = {
			text: e,
			verticalAlign: this.getShallow("verticalAlign") || this.getShallow("baseline")
		}, n = 0; n < Lx.length; n++) t[Lx[n]] = this.getShallow(Lx[n]);
		return Rx.useStyle(t), Rx.update(), Rx.getBoundingRect();
	}, e;
}(), Bx = [
	["lineWidth", "width"],
	["stroke", "color"],
	["opacity"],
	["shadowBlur"],
	["shadowOffsetX"],
	["shadowOffsetY"],
	["shadowColor"],
	["lineDash", "type"],
	["lineDashOffset", "dashOffset"],
	["lineCap", "cap"],
	["lineJoin", "join"],
	["miterLimit"]
], Vx = oh(Bx), Hx = function() {
	function e() {}
	return e.prototype.getLineStyle = function(e) {
		return Vx(this, e);
	}, e;
}(), Ux = [
	["fill", "color"],
	["stroke", "borderColor"],
	["lineWidth", "borderWidth"],
	["opacity"],
	["shadowBlur"],
	["shadowOffsetX"],
	["shadowOffsetY"],
	["shadowColor"],
	["lineDash", "borderType"],
	["lineDashOffset", "borderDashOffset"],
	["lineCap", "borderCap"],
	["lineJoin", "borderJoin"],
	["miterLimit", "borderMiterLimit"]
], Wx = oh(Ux), Gx = function() {
	function e() {}
	return e.prototype.getItemStyle = function(e, t) {
		return Wx(this, e, t);
	}, e;
}(), Kx = function() {
	function e(e, t, n) {
		this.parentModel = t, this.ecModel = n, this.option = e;
	}
	return e.prototype.init = function(e, t, n) {}, e.prototype.mergeOption = function(e, t) {
		Ss(this.option, e, !0);
	}, e.prototype.get = function(e, t) {
		return e == null ? this.option : this._doGet(this.parsePath(e), !t && this.parentModel);
	}, e.prototype.getShallow = function(e, t) {
		var n = this.option, r = n == null ? n : n[e];
		if (r == null && !t) {
			var i = this.parentModel;
			i && (r = i.getShallow(e));
		}
		return r;
	}, e.prototype.getModel = function(t, n) {
		var r = t != null, i = r ? this.parsePath(t) : null, a = r ? this._doGet(i) : this.option;
		return n ||= this.parentModel && this.parentModel.getModel(this.resolveParentPath(i)), new e(a, n, this.ecModel);
	}, e.prototype.isEmpty = function() {
		return this.option == null;
	}, e.prototype.restoreData = function() {}, e.prototype.clone = function() {
		var e = this.constructor;
		return new e(xs(this.option));
	}, e.prototype.parsePath = function(e) {
		return typeof e == "string" ? e.split(".") : e;
	}, e.prototype.resolveParentPath = function(e) {
		return e;
	}, e.prototype.isAnimationEnabled = function() {
		if (!Zo.node && this.option) {
			if (this.option.animation != null) return !!this.option.animation;
			if (this.parentModel) return this.parentModel.isAnimationEnabled();
		}
	}, e.prototype._doGet = function(e, t) {
		var n = this.option;
		if (!e) return n;
		for (var r = 0; r < e.length && !(e[r] && (n = n && typeof n == "object" ? n[e[r]] : null, n == null)); r++);
		return n == null && t && (n = t._doGet(this.resolveParentPath(e), t.parentModel)), n;
	}, e;
}();
Qm(Kx), nh(Kx), Ds(Kx, Hx), Ds(Kx, Gx), Ds(Kx, ch), Ds(Kx, zx);
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/component.js
var qx = Math.round(Math.random() * 10);
function Jx(e) {
	return [e || "", qx++].join("_");
}
function Yx(e) {
	var t = {};
	e.registerSubTypeDefaulter = function(e, n) {
		var r = Ym(e);
		t[r.main] = n;
	}, e.determineSubType = function(n, r) {
		var i = r.type;
		if (!i) {
			var a = Ym(n).main;
			e.hasSubTypes(n) && t[a] && (i = t[a](r));
		}
		return i;
	};
}
function Xx(e, t) {
	e.topologicalTravel = function(e, t, r, i) {
		if (!e.length) return;
		var a = n(t), o = a.graph, s = a.noEntryList, c = {};
		for (U(e, function(e) {
			c[e] = !0;
		}); s.length;) {
			var l = s.pop(), u = o[l], d = !!c[l];
			d && (r.call(i, l, u.originalDeps.slice()), delete c[l]), U(u.successor, d ? p : f);
		}
		U(c, function() {
			throw Error("");
		});
		function f(e) {
			o[e].entryCount--, o[e].entryCount === 0 && s.push(e);
		}
		function p(e) {
			c[e] = !0, f(e);
		}
	};
	function n(e) {
		var n = {}, a = [];
		return U(e, function(o) {
			var s = r(n, o), c = i(s.originalDeps = t(o), e);
			s.entryCount = c.length, s.entryCount === 0 && a.push(o), U(c, function(e) {
				Ts(s.predecessor, e) < 0 && s.predecessor.push(e);
				var t = r(n, e);
				Ts(t.successor, e) < 0 && t.successor.push(o);
			});
		}), {
			graph: n,
			noEntryList: a
		};
	}
	function r(e, t) {
		return e[t] || (e[t] = {
			predecessor: [],
			successor: []
		}), e[t];
	}
	function i(e, t) {
		var n = [];
		return U(e, function(e) {
			Ts(t, e) >= 0 && n.push(e);
		}), n;
	}
}
function Zx(e, t) {
	return Ss(Ss({}, e, !0), t, !0);
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/i18n/langEN.js
var Qx = {
	time: {
		month: [
			"January",
			"February",
			"March",
			"April",
			"May",
			"June",
			"July",
			"August",
			"September",
			"October",
			"November",
			"December"
		],
		monthAbbr: [
			"Jan",
			"Feb",
			"Mar",
			"Apr",
			"May",
			"Jun",
			"Jul",
			"Aug",
			"Sep",
			"Oct",
			"Nov",
			"Dec"
		],
		dayOfWeek: [
			"Sunday",
			"Monday",
			"Tuesday",
			"Wednesday",
			"Thursday",
			"Friday",
			"Saturday"
		],
		dayOfWeekAbbr: [
			"Sun",
			"Mon",
			"Tue",
			"Wed",
			"Thu",
			"Fri",
			"Sat"
		]
	},
	legend: { selector: {
		all: "All",
		inverse: "Inv"
	} },
	toolbox: {
		brush: { title: {
			rect: "Box Select",
			polygon: "Lasso Select",
			lineX: "Horizontally Select",
			lineY: "Vertically Select",
			keep: "Keep Selections",
			clear: "Clear Selections"
		} },
		dataView: {
			title: "Data View",
			lang: [
				"Data View",
				"Close",
				"Refresh"
			]
		},
		dataZoom: { title: {
			zoom: "Zoom",
			back: "Zoom Reset"
		} },
		magicType: { title: {
			line: "Switch to Line Chart",
			bar: "Switch to Bar Chart",
			stack: "Stack",
			tiled: "Tile"
		} },
		restore: { title: "Restore" },
		saveAsImage: {
			title: "Save as Image",
			lang: ["Right Click to Save Image"]
		}
	},
	series: { typeNames: {
		pie: "Pie chart",
		bar: "Bar chart",
		line: "Line chart",
		scatter: "Scatter plot",
		effectScatter: "Ripple scatter plot",
		radar: "Radar chart",
		tree: "Tree",
		treemap: "Treemap",
		boxplot: "Boxplot",
		candlestick: "Candlestick",
		k: "K line chart",
		heatmap: "Heat map",
		map: "Map",
		parallel: "Parallel coordinate map",
		lines: "Line graph",
		graph: "Relationship graph",
		sankey: "Sankey diagram",
		funnel: "Funnel chart",
		gauge: "Gauge",
		pictorialBar: "Pictorial bar",
		themeRiver: "Theme River Map",
		sunburst: "Sunburst",
		custom: "Custom chart",
		chart: "Chart"
	} },
	aria: {
		general: {
			withTitle: "This is a chart about \"{title}\"",
			withoutTitle: "This is a chart"
		},
		series: {
			single: {
				prefix: "",
				withName: " with type {seriesType} named {seriesName}.",
				withoutName: " with type {seriesType}."
			},
			multiple: {
				prefix: ". It consists of {seriesCount} series count.",
				withName: " The {seriesId} series is a {seriesType} representing {seriesName}.",
				withoutName: " The {seriesId} series is a {seriesType}.",
				separator: {
					middle: "",
					end: ""
				}
			}
		},
		data: {
			allData: "The data is as follows: ",
			partialData: "The first {displayCnt} items are: ",
			withName: "the data for {name} is {value}",
			withoutName: "{value}",
			separator: {
				middle: ", ",
				end: ". "
			}
		}
	}
}, $x = {
	time: {
		month: [
			"一月",
			"二月",
			"三月",
			"四月",
			"五月",
			"六月",
			"七月",
			"八月",
			"九月",
			"十月",
			"十一月",
			"十二月"
		],
		monthAbbr: [
			"1月",
			"2月",
			"3月",
			"4月",
			"5月",
			"6月",
			"7月",
			"8月",
			"9月",
			"10月",
			"11月",
			"12月"
		],
		dayOfWeek: [
			"星期日",
			"星期一",
			"星期二",
			"星期三",
			"星期四",
			"星期五",
			"星期六"
		],
		dayOfWeekAbbr: [
			"日",
			"一",
			"二",
			"三",
			"四",
			"五",
			"六"
		]
	},
	legend: { selector: {
		all: "全选",
		inverse: "反选"
	} },
	toolbox: {
		brush: { title: {
			rect: "矩形选择",
			polygon: "圈选",
			lineX: "横向选择",
			lineY: "纵向选择",
			keep: "保持选择",
			clear: "清除选择"
		} },
		dataView: {
			title: "数据视图",
			lang: [
				"数据视图",
				"关闭",
				"刷新"
			]
		},
		dataZoom: { title: {
			zoom: "区域缩放",
			back: "区域缩放还原"
		} },
		magicType: { title: {
			line: "切换为折线图",
			bar: "切换为柱状图",
			stack: "切换为堆叠",
			tiled: "切换为平铺"
		} },
		restore: { title: "还原" },
		saveAsImage: {
			title: "保存为图片",
			lang: ["右键另存为图片"]
		}
	},
	series: { typeNames: {
		pie: "饼图",
		bar: "柱状图",
		line: "折线图",
		scatter: "散点图",
		effectScatter: "涟漪散点图",
		radar: "雷达图",
		tree: "树图",
		treemap: "矩形树图",
		boxplot: "箱型图",
		candlestick: "K线图",
		k: "K线图",
		heatmap: "热力图",
		map: "地图",
		parallel: "平行坐标图",
		lines: "线图",
		graph: "关系图",
		sankey: "桑基图",
		funnel: "漏斗图",
		gauge: "仪表盘图",
		pictorialBar: "象形柱图",
		themeRiver: "主题河流图",
		sunburst: "旭日图",
		custom: "自定义图表",
		chart: "图表"
	} },
	aria: {
		general: {
			withTitle: "这是一个关于“{title}”的图表。",
			withoutTitle: "这是一个图表，"
		},
		series: {
			single: {
				prefix: "",
				withName: "图表类型是{seriesType}，表示{seriesName}。",
				withoutName: "图表类型是{seriesType}。"
			},
			multiple: {
				prefix: "它由{seriesCount}个图表系列组成。",
				withName: "第{seriesId}个系列是一个表示{seriesName}的{seriesType}，",
				withoutName: "第{seriesId}个系列是一个{seriesType}，",
				separator: {
					middle: "；",
					end: "。"
				}
			}
		},
		data: {
			allData: "其数据是——",
			partialData: "其中，前{displayCnt}项是——",
			withName: "{name}的数据是{value}",
			withoutName: "{value}",
			separator: {
				middle: "，",
				end: ""
			}
		}
	}
}, eS = "ZH", tS = "EN", nS = tS, rS = {}, iS = {}, aS = Zo.domSupported ? function() {
	return (document.documentElement.lang || navigator.language || navigator.browserLanguage || nS).toUpperCase().indexOf(eS) > -1 ? eS : nS;
}() : nS;
function oS(e, t) {
	e = e.toUpperCase(), iS[e] = new Kx(t), rS[e] = t;
}
function sS(e) {
	if (q(e)) {
		var t = rS[e.toUpperCase()] || {};
		return e === eS || e === tS ? xs(t) : Ss(xs(t), xs(rS[nS]), !1);
	}
	return Ss(xs(e), xs(rS[nS]), !1);
}
function cS(e) {
	return iS[e];
}
function lS() {
	return iS[nS];
}
oS(tS, Qx), oS(eS, $x);
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/scale/break.js
var uS = null;
function dS() {
	return uS;
}
function fS(e, t) {
	var n = dS(), r = t.breakOption, i = t.breakParsed;
	return !i && n && (i = n.parseAxisBreakOption(r, e)), i;
}
function pS(e) {
	var t = e.brk;
	return t ? t.breaks : [];
}
function mS(e) {
	var t = e.brk;
	return t ? t.hasBreaks() : !1;
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/time.js
var hS = 1e3, gS = hS * 60, _S = gS * 60, vS = _S * 24, yS = vS * 365, bS = {
	year: /({yyyy}|{yy})/,
	month: /({MMMM}|{MMM}|{MM}|{M})/,
	day: /({dd}|{d})/,
	hour: /({HH}|{H}|{hh}|{h})/,
	minute: /({mm}|{m})/,
	second: /({ss}|{s})/,
	millisecond: /({SSS}|{S})/
}, xS = {
	year: "{yyyy}",
	month: "{MMM}",
	day: "{d}",
	hour: "{HH}:{mm}",
	minute: "{HH}:{mm}",
	second: "{HH}:{mm}:{ss}",
	millisecond: "{HH}:{mm}:{ss} {SSS}"
}, SS = "{yyyy}-{MM}-{dd} {HH}:{mm}:{ss} {SSS}", CS = "{yyyy}-{MM}-{dd}", wS = {
	year: "{yyyy}",
	month: "{yyyy}-{MM}",
	day: CS,
	hour: CS + " " + xS.hour,
	minute: CS + " " + xS.minute,
	second: CS + " " + xS.second,
	millisecond: SS
}, TS = [
	"year",
	"month",
	"day",
	"hour",
	"minute",
	"second",
	"millisecond"
], ES = [
	"year",
	"half-year",
	"quarter",
	"month",
	"week",
	"half-week",
	"day",
	"half-day",
	"quarter-day",
	"hour",
	"minute",
	"second",
	"millisecond"
];
function DS(e) {
	return !q(e) && !K(e) ? OS(e) : e;
}
function OS(e) {
	e ||= {};
	var t = {}, n = !0;
	return U(TS, function(t) {
		n &&= e[t] == null;
	}), U(TS, function(r, i) {
		var a = e[r];
		t[r] = {};
		for (var o = null, s = i; s >= 0; s--) {
			var c = TS[s], l = J(a) && !G(a) ? a[c] : a, u = void 0;
			G(l) ? (u = l.slice(), o = u[0] || "") : q(l) ? (o = l, u = [o]) : (o == null ? o = xS[r] : bS[c].test(o) || (o = t[c][c][0] + " " + o), u = [o], n && (u[1] = "{primary|" + o + "}")), t[r][c] = u;
		}
	}), t;
}
function kS(e, t) {
	return e += "", "0000".substr(0, t - e.length) + e;
}
function AS(e) {
	switch (e) {
		case "half-year":
		case "quarter": return "month";
		case "week":
		case "half-week": return "day";
		case "half-day":
		case "quarter-day": return "hour";
		default: return e;
	}
}
function jS(e) {
	return e === AS(e);
}
function MS(e) {
	switch (e) {
		case "year":
		case "month": return "day";
		case "millisecond": return "millisecond";
		default: return "second";
	}
}
function NS(e, t, n, r) {
	var i = Mp(e), a = i[LS(n)](), o = i[RS(n)]() + 1, s = Math.floor((o - 1) / 3) + 1, c = i[zS(n)](), l = i["get" + (n ? "UTC" : "") + "Day"](), u = i[BS(n)](), d = (u - 1) % 12 + 1, f = i[VS(n)](), p = i[HS(n)](), m = i[US(n)](), h = u >= 12 ? "pm" : "am", g = h.toUpperCase(), _ = (r instanceof Kx ? r : cS(r || aS) || lS()).getModel("time"), v = _.get("month"), y = _.get("monthAbbr"), b = _.get("dayOfWeek"), x = _.get("dayOfWeekAbbr");
	return (t || "").replace(/{a}/g, h + "").replace(/{A}/g, g + "").replace(/{yyyy}/g, a + "").replace(/{yy}/g, kS(a % 100 + "", 2)).replace(/{Q}/g, s + "").replace(/{MMMM}/g, v[o - 1]).replace(/{MMM}/g, y[o - 1]).replace(/{MM}/g, kS(o, 2)).replace(/{M}/g, o + "").replace(/{dd}/g, kS(c, 2)).replace(/{d}/g, c + "").replace(/{eeee}/g, b[l]).replace(/{ee}/g, x[l]).replace(/{e}/g, l + "").replace(/{HH}/g, kS(u, 2)).replace(/{H}/g, u + "").replace(/{hh}/g, kS(d + "", 2)).replace(/{h}/g, d + "").replace(/{mm}/g, kS(f, 2)).replace(/{m}/g, f + "").replace(/{ss}/g, kS(p, 2)).replace(/{s}/g, p + "").replace(/{SSS}/g, kS(m, 3)).replace(/{S}/g, m + "");
}
function PS(e, t, n, r, i) {
	var a = null;
	if (q(n)) a = n;
	else if (K(n)) {
		var o = {
			time: e.time,
			level: e.time ? e.time.level : 0
		}, s = dS();
		s && s.makeAxisLabelFormatterParamBreak(o, e.break), a = n(e.value, t, o);
	} else {
		var c = e.time;
		if (c) {
			var l = n[c.lowerTimeUnit][c.upperTimeUnit];
			a = l[Math.min(c.level, l.length - 1)] || "";
		} else {
			var u = FS(e.value, i);
			a = n[u][u][0];
		}
	}
	return NS(new Date(e.value), a, i, r);
}
function FS(e, t) {
	var n = Mp(e), r = n[RS(t)]() + 1, i = n[zS(t)](), a = n[BS(t)](), o = n[VS(t)](), s = n[HS(t)](), c = n[US(t)]() === 0, l = c && s === 0, u = l && o === 0, d = u && a === 0, f = d && i === 1;
	return f && r === 1 ? "year" : f ? "month" : d ? "day" : u ? "hour" : l ? "minute" : c ? "second" : "millisecond";
}
function IS(e, t, n) {
	switch (t) {
		case "year": e[GS(n)](0);
		case "month": e[KS(n)](1);
		case "day": e[qS(n)](0);
		case "hour": e[JS(n)](0);
		case "minute": e[YS(n)](0);
		case "second": e[XS(n)](0);
	}
	return e;
}
function LS(e) {
	return e ? "getUTCFullYear" : "getFullYear";
}
function RS(e) {
	return e ? "getUTCMonth" : "getMonth";
}
function zS(e) {
	return e ? "getUTCDate" : "getDate";
}
function BS(e) {
	return e ? "getUTCHours" : "getHours";
}
function VS(e) {
	return e ? "getUTCMinutes" : "getMinutes";
}
function HS(e) {
	return e ? "getUTCSeconds" : "getSeconds";
}
function US(e) {
	return e ? "getUTCMilliseconds" : "getMilliseconds";
}
function WS(e) {
	return e ? "setUTCFullYear" : "setFullYear";
}
function GS(e) {
	return e ? "setUTCMonth" : "setMonth";
}
function KS(e) {
	return e ? "setUTCDate" : "setDate";
}
function qS(e) {
	return e ? "setUTCHours" : "setHours";
}
function JS(e) {
	return e ? "setUTCMinutes" : "setMinutes";
}
function YS(e) {
	return e ? "setUTCSeconds" : "setSeconds";
}
function XS(e) {
	return e ? "setUTCMilliseconds" : "setMilliseconds";
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/format.js
function ZS(e) {
	if (!Lp(e)) return q(e) ? e : "-";
	var t = (e + "").split(".");
	return t[0].replace(/(\d{1,3})(?=(?:\d{3})+(?!\d))/g, "$1,") + (t.length > 1 ? "." + t[1] : "");
}
function QS(e, t) {
	return e = (e || "").toLowerCase().replace(/-(.)/g, function(e, t) {
		return t.toUpperCase();
	}), t && e && (e = e.charAt(0).toUpperCase() + e.slice(1)), e;
}
var $S = qs;
function eC(e, t, n) {
	var r = "{yyyy}-{MM}-{dd} {HH}:{mm}:{ss}";
	function i(e) {
		return e && Ys(e) ? e : "-";
	}
	function a(e) {
		return Vp(e);
	}
	var o = t === "time", s = e instanceof Date;
	if (o || s) {
		var c = o ? Mp(e) : e;
		if (!isNaN(+c)) return NS(c, r, n);
		if (s) return "-";
	}
	if (t === "ordinal") return Is(e) ? i(e) : Ls(e) && a(e) ? e + "" : "-";
	var l = Ip(e);
	return a(l) ? ZS(l) : Is(e) ? i(e) : typeof e == "boolean" ? e + "" : "-";
}
var tC = [
	"a",
	"b",
	"c",
	"d",
	"e",
	"f",
	"g"
], nC = function(e, t) {
	return "{" + e + (t ?? "") + "}";
};
function rC(e, t, n) {
	G(t) || (t = [t]);
	var r = t.length;
	if (!r) return "";
	for (var i = t[0].$vars || [], a = 0; a < i.length; a++) {
		var o = tC[a];
		e = e.replace(nC(o), nC(o, 0));
	}
	for (var s = 0; s < r; s++) for (var c = 0; c < i.length; c++) {
		var l = t[s][i[c]];
		e = e.replace(nC(tC[c], s), n ? Hc(l) : l);
	}
	return e;
}
function iC(e, t) {
	var n = q(e) ? {
		color: e,
		extraCssText: t
	} : e || {}, r = n.color, i = n.type;
	t = n.extraCssText;
	var a = n.renderMode || "html";
	return r ? a === "html" ? i === "subItem" ? "<span style=\"display:inline-block;vertical-align:middle;margin-right:8px;margin-left:3px;border-radius:4px;width:4px;height:4px;background-color:" + Hc(r) + ";" + (t || "") + "\"></span>" : "<span style=\"display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:" + Hc(r) + ";" + (t || "") + "\"></span>" : {
		renderMode: a,
		content: "{" + (n.markerId || "markerX") + "|}  ",
		style: i === "subItem" ? {
			width: 4,
			height: 4,
			borderRadius: 2,
			backgroundColor: r
		} : {
			width: 10,
			height: 10,
			borderRadius: 5,
			backgroundColor: r
		}
	} : "";
}
function aC(e, t) {
	return t ||= "transparent", q(e) ? e : J(e) && e.colorStops && (e.colorStops[0] || {}).color || t;
}
function oC(e, t) {
	if (t === "_blank" || t === "blank") {
		var n = window.open();
		n.opener = null, n.location.href = e;
	} else window.open(e, t);
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/core/CoordinateSystem.js
var sC = {}, cC = {}, lC = function() {
	function e() {
		this._normalMasterList = [], this._nonSeriesBoxMasterList = [];
	}
	return e.prototype.create = function(e, t) {
		this._nonSeriesBoxMasterList = n(sC, !0), this._normalMasterList = n(cC, !1);
		function n(n, r) {
			var i = [];
			return U(n, function(n, r) {
				var a = n.create(e, t);
				i = i.concat(a || []);
			}), i;
		}
	}, e.prototype.update = function(e, t) {
		U(this._normalMasterList, function(n) {
			n.update && n.update(e, t);
		});
	}, e.prototype.getCoordinateSystems = function() {
		return this._normalMasterList.concat(this._nonSeriesBoxMasterList);
	}, e.register = function(e, t) {
		e === "matrix" || e === "calendar" ? sC[e] = t : cC[e] = t;
	}, e.get = function(e) {
		return cC[e] || sC[e];
	}, e;
}();
function uC(e) {
	return !!sC[e];
}
function dC(e) {
	fC.set(e.fullType, { getCoord2: void 0 }).getCoord2 = e.getCoord2;
}
var fC = X();
function pC(e) {
	var t = e.getShallow("coord", !0), n = 1;
	if (t == null) {
		var r = fC.get(e.type);
		r && r.getCoord2 && (n = 2, t = r.getCoord2(e));
	}
	return {
		coord: t,
		from: n
	};
}
function mC(e, t) {
	var n = e.getShallow("coordinateSystem"), r = e.getShallow("coordinateSystemUsage", !0), i = 0;
	if (n) {
		var a = e.mainType === "series";
		r ??= a ? "data" : "box", r === "data" ? (i = 1, a || (i = 0)) : r === "box" && (i = 2, !a && !uC(n) && (i = 0));
	}
	return {
		coordSysType: n,
		kind: i
	};
}
function hC(e) {
	var t = e.targetModel, n = e.coordSysType, r = e.coordSysProvider, i = e.isDefaultDataCoordSys;
	e.allowNotFound;
	var a = mC(t, !0), o = a.kind, s = a.coordSysType;
	if (i && o !== 1 && (o = 1, s = n), o === 0 || s !== n) return 0;
	var c = r(n, t);
	return c ? (o === 1 ? t.coordinateSystem = c : t.boxCoordinateSystem = c, o) : 0;
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/layout.js
var gC = U, _C = [
	"left",
	"right",
	"top",
	"bottom",
	"width",
	"height"
], vC = [[
	"width",
	"left",
	"right"
], [
	"height",
	"top",
	"bottom"
]];
function yC(e, t, n, r, i) {
	var a = 0, o = 0;
	r ??= Infinity, i ??= Infinity;
	var s = 0;
	t.eachChild(function(c, l) {
		var u = c.getBoundingRect(), d = t.childAt(l + 1), f = d && d.getBoundingRect(), p, m;
		if (e === "horizontal") {
			var h = u.width + (f ? -f.x + u.x : 0);
			p = a + h, p > r || c.newline ? (a = 0, p = h, o += s + n, s = u.height) : s = Math.max(s, u.height);
		} else {
			var g = u.height + (f ? -f.y + u.y : 0);
			m = o + g, m > i || c.newline ? (a += s + n, o = 0, m = g, s = u.width) : s = Math.max(s, u.width);
		}
		c.newline || (c.x = a, c.y = o, c.markRedraw(), e === "horizontal" ? a = p + n : o = m + n);
	});
}
var bC = yC;
Fs(yC, "vertical"), Fs(yC, "horizontal");
function xC(e, t) {
	return {
		left: e.getShallow("left", t),
		top: e.getShallow("top", t),
		right: e.getShallow("right", t),
		bottom: e.getShallow("bottom", t),
		width: e.getShallow("width", t),
		height: e.getShallow("height", t)
	};
}
function SC(e, t) {
	var n = EC(e, t, { enableLayoutOnlyByCenter: !0 }), r = e.getBoxLayoutParams(), i, a;
	if (n.type === TC.point) a = n.refPoint, i = wC(r, {
		width: t.getWidth(),
		height: t.getHeight()
	});
	else {
		var o = e.get("center"), s = G(o) ? o : [o, o];
		i = wC(r, n.refContainer), a = n.boxCoordFrom === 2 ? n.refPoint : [_p(s[0], i.width) + i.x, _p(s[1], i.height) + i.y];
	}
	return {
		viewRect: i,
		center: a
	};
}
function CC(e, t) {
	var n = SC(e, t), r = n.viewRect, i = n.center, a = e.get("radius");
	G(a) || (a = [0, a]);
	var o = _p(r.width, t.getWidth()), s = _p(r.height, t.getHeight()), c = Math.min(o, s), l = _p(a[0], c / 2), u = _p(a[1], c / 2);
	return {
		cx: i[0],
		cy: i[1],
		r0: l,
		r: u,
		viewRect: r
	};
}
function wC(e, t, n) {
	n = $S(n || 0);
	var r = t.width, i = t.height, a = _p(e.left, r), o = _p(e.top, i), s = _p(e.right, r), c = _p(e.bottom, i), l = _p(e.width, r), u = _p(e.height, i), d = n[2] + n[0], f = n[1] + n[3], p = e.aspect;
	switch (isNaN(l) && (l = r - s - f - a), isNaN(u) && (u = i - c - d - o), p != null && (isNaN(l) && isNaN(u) && (p > r / i ? l = r * .8 : u = i * .8), isNaN(l) && (l = p * u), isNaN(u) && (u = l / p)), isNaN(a) && (a = r - s - l - f), isNaN(o) && (o = i - c - u - d), e.left || e.right) {
		case "center":
			a = r / 2 - l / 2 - n[3];
			break;
		case "right": a = r - l - f;
	}
	switch (e.top || e.bottom) {
		case "middle":
		case "center":
			o = i / 2 - u / 2 - n[0];
			break;
		case "bottom": o = i - u - d;
	}
	a ||= 0, o ||= 0, isNaN(l) && (l = r - f - a - (s || 0)), isNaN(u) && (u = i - d - o - (c || 0));
	var m = new Z((t.x || 0) + a + n[3], (t.y || 0) + o + n[0], l, u);
	return m.margin = n, m;
}
var TC = {
	rect: 1,
	point: 2
};
function EC(e, t, n) {
	var r, i, a, o = e.boxCoordinateSystem, s;
	if (o) {
		var c = pC(e), l = c.coord, u = c.from;
		if (o.dataToLayout) {
			a = TC.rect, s = u;
			var d = o.dataToLayout(l);
			r = d.contentRect || d.rect;
		} else n && n.enableLayoutOnlyByCenter && o.dataToPoint && (a = TC.point, s = u, i = o.dataToPoint(l));
	}
	return a ??= TC.rect, a === TC.rect && (r ||= {
		x: 0,
		y: 0,
		width: t.getWidth(),
		height: t.getHeight()
	}, i = [r.x + r.width / 2, r.y + r.height / 2]), {
		type: a,
		refContainer: r,
		refPoint: i,
		boxCoordFrom: s
	};
}
function DC(e) {
	var t = e.layoutMode || e.constructor.layoutMode;
	return J(t) ? t : t ? { type: t } : null;
}
function OC(e, t, n) {
	var r = n && n.ignoreSize;
	!G(r) && (r = [r, r]);
	var i = o(vC[0], 0), a = o(vC[1], 1);
	c(vC[0], e, i), c(vC[1], e, a);
	function o(n, i) {
		var a = {}, o = 0, c = {}, l = 0, u = 2;
		if (gC(n, function(t) {
			c[t] = e[t];
		}), gC(n, function(e) {
			oc(t, e) && (a[e] = c[e] = t[e]), s(a, e) && o++, s(c, e) && l++;
		}), r[i]) return s(t, n[1]) ? c[n[2]] = null : s(t, n[2]) && (c[n[1]] = null), c;
		if (l === u || !o) return c;
		if (o >= u) return a;
		for (var d = 0; d < n.length; d++) {
			var f = n[d];
			if (!oc(a, f) && oc(e, f)) {
				a[f] = e[f];
				break;
			}
		}
		return a;
	}
	function s(e, t) {
		return e[t] != null && e[t] !== "auto";
	}
	function c(e, t, n) {
		gC(e, function(e) {
			t[e] = n[e];
		});
	}
}
function kC(e) {
	return AC({}, e);
}
function AC(e, t) {
	return t && e && gC(_C, function(n) {
		oc(t, n) && (e[n] = t[n]);
	}), e;
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/model/Component.js
var jC = _m(), MC = function(e) {
	V(t, e);
	function t(t, n, r) {
		var i = e.call(this, t, n, r) || this;
		return i.uid = Jx("ec_cpt_model"), i;
	}
	return t.prototype.init = function(e, t, n) {
		this.mergeDefaultAndTheme(e, n);
	}, t.prototype.mergeDefaultAndTheme = function(e, t) {
		var n = DC(this), r = n ? kC(e) : {};
		Ss(e, t.getTheme().get(this.mainType)), Ss(e, this.getDefaultOption()), n && OC(e, r, n);
	}, t.prototype.mergeOption = function(e, t) {
		Ss(this.option, e, !0);
		var n = DC(this);
		n && OC(this.option, e, n);
	}, t.prototype.optionUpdated = function(e, t) {}, t.prototype.getDefaultOption = function() {
		var e = this.constructor;
		if (!Zm(e)) return e.defaultOption;
		var t = jC(this);
		if (!t.defaultOption) {
			for (var n = [], r = e; r;) {
				var i = r.prototype.defaultOption;
				i && n.push(i), r = r.superClass;
			}
			for (var a = {}, o = n.length - 1; o >= 0; o--) a = Ss(a, n[o], !0);
			t.defaultOption = a;
		}
		return t.defaultOption;
	}, t.prototype.getReferringComponents = function(e, t) {
		var n = e + "Index", r = e + "Id";
		return Sm(this.ecModel, e, {
			index: this.get(n, !0),
			id: this.get(r, !0)
		}, t);
	}, t.prototype.getBoxLayoutParams = function() {
		return xC(this, !1);
	}, t.prototype.getZLevelKey = function() {
		return "";
	}, t.prototype.setZLevel = function(e) {
		this.option.zlevel = e;
	}, t.protoInitialize = function() {
		var e = t.prototype;
		e.type = "component", e.id = "", e.name = "", e.mainType = "", e.subType = "", e.componentIndex = 0;
	}(), t;
}(Kx);
eh(MC, Kx), ah(MC), Yx(MC), Xx(MC, NC);
function NC(e) {
	var t = [];
	return U(MC.getClassesByMainType(e), function(e) {
		t = t.concat(e.dependencies || e.prototype.dependencies || []);
	}), t = W(t, function(e) {
		return Ym(e).main;
	}), e !== "dataset" && Ts(t, "dataset") <= 0 && t.unshift("dataset"), t;
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/visual/tokens.js
var Q = {
	color: {},
	darkColor: {},
	size: {}
}, PC = Q.color = {
	theme: [
		"#5070dd",
		"#b6d634",
		"#505372",
		"#ff994d",
		"#0ca8df",
		"#ffd10a",
		"#fb628b",
		"#785db0",
		"#3fbe95"
	],
	neutral00: "#fff",
	neutral05: "#f4f7fd",
	neutral10: "#e8ebf0",
	neutral15: "#dbdee4",
	neutral20: "#cfd2d7",
	neutral25: "#c3c5cb",
	neutral30: "#b7b9be",
	neutral35: "#aaacb2",
	neutral40: "#9ea0a5",
	neutral45: "#929399",
	neutral50: "#86878c",
	neutral55: "#797b7f",
	neutral60: "#6d6e73",
	neutral65: "#616266",
	neutral70: "#54555a",
	neutral75: "#48494d",
	neutral80: "#3c3c41",
	neutral85: "#303034",
	neutral90: "#232328",
	neutral95: "#17171b",
	neutral99: "#000",
	accent05: "#eff1f9",
	accent10: "#e0e4f2",
	accent15: "#d0d6ec",
	accent20: "#c0c9e6",
	accent25: "#b1bbdf",
	accent30: "#a1aed9",
	accent35: "#91a0d3",
	accent40: "#8292cc",
	accent45: "#7285c6",
	accent50: "#6578ba",
	accent55: "#5c6da9",
	accent60: "#536298",
	accent65: "#4a5787",
	accent70: "#404c76",
	accent75: "#374165",
	accent80: "#2e3654",
	accent85: "#252b43",
	accent90: "#1b2032",
	accent95: "#121521",
	transparent: "rgba(0,0,0,0)",
	highlight: "rgba(255,231,130,0.8)"
};
for (var FC in H(PC, {
	primary: PC.neutral80,
	secondary: PC.neutral70,
	tertiary: PC.neutral60,
	quaternary: PC.neutral50,
	disabled: PC.neutral20,
	border: PC.neutral30,
	borderTint: PC.neutral20,
	borderShade: PC.neutral40,
	background: PC.neutral05,
	backgroundTint: "rgba(234,237,245,0.5)",
	backgroundTransparent: "rgba(255,255,255,0)",
	backgroundShade: PC.neutral10,
	shadow: "rgba(0,0,0,0.2)",
	shadowTint: "rgba(129,130,136,0.2)",
	axisLine: PC.neutral70,
	axisLineTint: PC.neutral40,
	axisTick: PC.neutral70,
	axisTickMinor: PC.neutral60,
	axisLabel: PC.neutral70,
	axisSplitLine: PC.neutral15,
	axisMinorSplitLine: PC.neutral05
}), PC) if (PC.hasOwnProperty(FC)) {
	var IC = PC[FC];
	FC === "theme" ? Q.darkColor.theme = PC.theme.slice() : FC === "highlight" ? Q.darkColor.highlight = "rgba(255,231,130,0.4)" : FC.indexOf("accent") === 0 ? Q.darkColor[FC] = nd(IC, null, function(e) {
		return e * .5;
	}, function(e) {
		return Math.min(1, 1.3 - e);
	}) : Q.darkColor[FC] = nd(IC, null, function(e) {
		return e * .9;
	}, function(e) {
		return 1 - e ** 1.5;
	});
}
Q.size = {
	xxs: 2,
	xs: 5,
	s: 10,
	m: 15,
	l: 20,
	xl: 30,
	xxl: 40,
	xxxl: 50
};
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/model/globalDefault.js
var LC = "";
typeof navigator < "u" && (LC = navigator.platform || "");
var RC = "rgba(0, 0, 0, 0.2)", zC = Q.color.theme[0], BC = nd(zC, null, null, .9), VC = {
	darkMode: "auto",
	colorBy: "series",
	color: Q.color.theme,
	gradientColor: [BC, zC],
	aria: { decal: { decals: [
		{
			color: RC,
			dashArrayX: [1, 0],
			dashArrayY: [2, 5],
			symbolSize: 1,
			rotation: Math.PI / 6
		},
		{
			color: RC,
			symbol: "circle",
			dashArrayX: [[8, 8], [
				0,
				8,
				8,
				0
			]],
			dashArrayY: [6, 0],
			symbolSize: .8
		},
		{
			color: RC,
			dashArrayX: [1, 0],
			dashArrayY: [4, 3],
			rotation: -Math.PI / 4
		},
		{
			color: RC,
			dashArrayX: [[6, 6], [
				0,
				6,
				6,
				0
			]],
			dashArrayY: [6, 0]
		},
		{
			color: RC,
			dashArrayX: [[1, 0], [1, 6]],
			dashArrayY: [
				1,
				0,
				6,
				0
			],
			rotation: Math.PI / 4
		},
		{
			color: RC,
			symbol: "triangle",
			dashArrayX: [[9, 9], [
				0,
				9,
				9,
				0
			]],
			dashArrayY: [7, 2],
			symbolSize: .75
		}
	] } },
	textStyle: {
		fontFamily: LC.match(/^Win/) ? "Microsoft YaHei" : "sans-serif",
		fontSize: 12,
		fontStyle: "normal",
		fontWeight: "normal"
	},
	blendMode: null,
	stateAnimation: {
		duration: 300,
		easing: "cubicOut"
	},
	animation: "auto",
	animationDuration: 1e3,
	animationDurationUpdate: 500,
	animationEasing: "cubicInOut",
	animationEasingUpdate: "cubicInOut",
	animationThreshold: 2e3,
	progressiveThreshold: 3e3,
	progressive: 400,
	hoverLayerThreshold: 3e3,
	useUTC: !1
}, HC = {
	Must: 1,
	Might: 2,
	Not: 3
}, UC = _m();
function WC(e) {
	UC(e).datasetMap = X();
}
function GC(e, t, n) {
	var r = {}, i = qC(t);
	if (!i || !e) return r;
	var a = [], o = [], s = t.ecModel, c = UC(s).datasetMap, l = i.uid + "_" + n.seriesLayoutBy, u, d;
	e = e.slice(), U(e, function(t, n) {
		var i = J(t) ? t : e[n] = { name: t };
		i.type === "ordinal" && u == null && (u = n, d = m(i)), r[i.name] = [];
	});
	var f = c.get(l) || c.set(l, {
		categoryWayDim: d,
		valueWayDim: 0
	});
	U(e, function(e, t) {
		var n = e.name, i = m(e);
		if (u == null) {
			var s = f.valueWayDim;
			p(r[n], s, i), p(o, s, i), f.valueWayDim += i;
		} else if (u === t) p(r[n], 0, i), p(a, 0, i);
		else {
			var s = f.categoryWayDim;
			p(r[n], s, i), p(o, s, i), f.categoryWayDim += i;
		}
	});
	function p(e, t, n) {
		for (var r = 0; r < n; r++) e.push(t + r);
	}
	function m(e) {
		var t = e.dimsDef;
		return t ? t.length : 1;
	}
	return a.length && (r.itemName = a), o.length && (r.seriesName = o), r;
}
function KC(e, t, n) {
	var r = {};
	if (!qC(e)) return r;
	var i = t.sourceFormat, a = t.dimensionsDefine, o;
	(i === "objectRows" || i === "keyedColumns") && U(a, function(e, t) {
		(J(e) ? e.name : e) === "name" && (o = t);
	});
	var s = function() {
		for (var e = {}, r = {}, s = [], c = 0, l = Math.min(5, n); c < l; c++) {
			var u = XC(t.data, i, t.seriesLayoutBy, a, t.startIndex, c);
			s.push(u);
			var d = u === HC.Not;
			if (d && e.v == null && c !== o && (e.v = c), (e.n == null || e.n === e.v || !d && s[e.n] === HC.Not) && (e.n = c), f(e) && s[e.n] !== HC.Not) return e;
			d || (u === HC.Might && r.v == null && c !== o && (r.v = c), (r.n == null || r.n === r.v) && (r.n = c));
		}
		function f(e) {
			return e.v != null && e.n != null;
		}
		return f(e) ? e : f(r) ? r : null;
	}();
	if (s) {
		r.value = [s.v];
		var c = o ?? s.n;
		r.itemName = [c], r.seriesName = [c];
	}
	return r;
}
function qC(e) {
	if (!e.get("data", !0)) return Sm(e.ecModel, "dataset", {
		index: e.get("datasetIndex", !0),
		id: e.get("datasetId", !0)
	}, xm).models[0];
}
function JC(e) {
	return !e.get("transform", !0) && !e.get("fromTransformResult", !0) ? [] : Sm(e.ecModel, "dataset", {
		index: e.get("fromDatasetIndex", !0),
		id: e.get("fromDatasetId", !0)
	}, xm).models;
}
function YC(e, t) {
	return XC(e.data, e.sourceFormat, e.seriesLayoutBy, e.dimensionsDefine, e.startIndex, t);
}
function XC(e, t, n, r, i, a) {
	var o, s = 5;
	if (zs(e)) return HC.Not;
	var c, l;
	if (r) {
		var u = r[a];
		J(u) ? (c = u.name, l = u.type) : q(u) && (c = u);
	}
	if (l != null) return l === "ordinal" ? HC.Must : HC.Not;
	if (t === "arrayRows") {
		var d = e;
		if (n === "row") {
			for (var f = d[a], p = 0; p < (f || []).length && p < s; p++) if ((o = b(f[i + p])) != null) return o;
		} else for (var p = 0; p < d.length && p < s; p++) {
			var m = d[i + p];
			if (m && (o = b(m[a])) != null) return o;
		}
	} else if (t === "objectRows") {
		var h = e;
		if (!c) return HC.Not;
		for (var p = 0; p < h.length && p < s; p++) {
			var g = h[p];
			if (g && (o = b(g[c])) != null) return o;
		}
	} else if (t === "keyedColumns") {
		var _ = e;
		if (!c) return HC.Not;
		var f = _[c];
		if (!f || zs(f)) return HC.Not;
		for (var p = 0; p < f.length && p < s; p++) if ((o = b(f[p])) != null) return o;
	} else if (t === "original") for (var v = e, p = 0; p < v.length && p < s; p++) {
		var g = v[p], y = em(g);
		if (!G(y)) return HC.Not;
		if ((o = b(y[a])) != null) return o;
	}
	function b(e) {
		var t = q(e);
		if (e != null && isFinite(Number(e)) && e !== "") return t ? HC.Might : HC.Not;
		if (t && e !== "-") return HC.Must;
	}
	return HC.Not;
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/model/internalComponentCreator.js
var ZC = X();
function QC(e, t, n) {
	var r = ZC.get(t);
	if (!r) return n;
	var i = r(e);
	return i ? n.concat(i) : n;
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/model/mixin/palette.js
var $C = _m(), ew = _m(), tw = function() {
	function e() {}
	return e.prototype.getColorFromPalette = function(e, t, n) {
		var r = Zp(this.get("color", !0)), i = this.get("colorLayer", !0);
		return iw(this, $C, r, i, e, t, n);
	}, e.prototype.clearColorPalette = function() {
		aw(this, $C);
	}, e;
}();
function nw(e, t, n, r) {
	return iw(e, ew, Zp(e.get([
		"aria",
		"decal",
		"decals"
	])), null, t, n, r);
}
function rw(e, t) {
	for (var n = e.length, r = 0; r < n; r++) if (e[r].length > t) return e[r];
	return e[n - 1];
}
function iw(e, t, n, r, i, a, o) {
	a ||= e;
	var s = t(a), c = s.paletteIdx || 0, l = s.paletteNameMap = s.paletteNameMap || {};
	if (l.hasOwnProperty(i)) return l[i];
	var u = o == null || !r ? n : rw(r, o);
	if (u ||= n, u && u.length) {
		var d = u[c];
		return i && (l[i] = d), s.paletteIdx = (c + 1) % u.length, d;
	}
}
function aw(e, t) {
	t(e).paletteIdx = 0, t(e).paletteNameMap = {};
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/model/Global.js
var ow, sw, cw, lw = "\0_ec_inner", uw = 1, dw = function(e) {
	V(t, e);
	function t() {
		return e !== null && e.apply(this, arguments) || this;
	}
	return t.prototype.init = function(e, t, n, r, i, a) {
		r ||= {}, this.option = null, this._theme = new Kx(r), this._locale = new Kx(i), this._optionManager = a;
	}, t.prototype.setOption = function(e, t, n) {
		var r = gw(t);
		this._optionManager.setOption(e, n, r), this._resetOption(null, r);
	}, t.prototype.resetOption = function(e, t) {
		return this._resetOption(e, gw(t));
	}, t.prototype._resetOption = function(e, t) {
		var n = !1, r = this._optionManager;
		if (!e || e === "recreate") {
			var i = r.mountOption(e === "recreate");
			!this.option || e === "recreate" ? cw(this, i) : (this.restoreData(), this._mergeOption(i, t)), n = !0;
		}
		if ((e === "timeline" || e === "media") && this.restoreData(), !e || e === "recreate" || e === "timeline") {
			var a = r.getTimelineOption(this);
			a && (n = !0, this._mergeOption(a, t));
		}
		if (!e || e === "recreate" || e === "media") {
			var o = r.getMediaOption(this);
			o.length && U(o, function(e) {
				n = !0, this._mergeOption(e, t);
			}, this);
		}
		return n;
	}, t.prototype.mergeOption = function(e) {
		this._mergeOption(e, null);
	}, t.prototype._mergeOption = function(e, t) {
		var n = this.option, r = this._componentsMap, i = this._componentsCount, a = [], o = X(), s = t && t.replaceMergeMainTypeMap;
		WC(this), U(e, function(e, t) {
			e != null && (MC.hasClass(t) ? t && (a.push(t), o.set(t, !0)) : n[t] = n[t] == null ? xs(e) : Ss(n[t], e, !0));
		}), s && s.each(function(e, t) {
			MC.hasClass(t) && !o.get(t) && (a.push(t), o.set(t, !0));
		}), MC.topologicalTravel(a, MC.getAllClassMainTypes(), c, this);
		function c(t) {
			var a = QC(this, t, Zp(e[t])), o = r.get(t), c = nm(o, a, o ? s && s.get(t) ? "replaceMerge" : "normalMerge" : "replaceAll");
			mm(c, t, MC), n[t] = null, r.set(t, null), i.set(t, 0);
			var l = [], u = [], d = 0, f;
			U(c, function(e, n) {
				var r = e.existing, i = e.newOption;
				if (!i) r && (r.mergeOption({}, this), r.optionUpdated({}, !1));
				else {
					var a = t === "series", o = MC.getClass(t, e.keyInfo.subType, !a);
					if (!o) return;
					if (t === "tooltip") {
						if (f) return;
						f = !0;
					}
					if (r && r.constructor === o) r.name = e.keyInfo.name, r.mergeOption(i, this), r.optionUpdated(i, !1);
					else {
						var s = H({ componentIndex: n }, e.keyInfo);
						r = new o(i, this, this, s), H(r, s), e.brandNew && (r.__requireNewView = !0), r.init(i, this, this), r.optionUpdated(null, !0);
					}
				}
				r ? (l.push(r.option), u.push(r), d++) : (l.push(void 0), u.push(void 0));
			}, this), n[t] = l, r.set(t, u), i.set(t, d), t === "series" && ow(this);
		}
		this._seriesIndices || ow(this);
	}, t.prototype.getOption = function() {
		var e = xs(this.option);
		return U(e, function(t, n) {
			if (MC.hasClass(n)) {
				for (var r = Zp(t), i = r.length, a = !1, o = i - 1; o >= 0; o--) r[o] && !pm(r[o]) ? a = !0 : (r[o] = null, !a && i--);
				r.length = i, e[n] = r;
			}
		}), delete e[lw], e;
	}, t.prototype.setTheme = function(e) {
		this._theme = new Kx(e), this._resetOption("recreate", null);
	}, t.prototype.getTheme = function() {
		return this._theme;
	}, t.prototype.getLocaleModel = function() {
		return this._locale;
	}, t.prototype.setUpdatePayload = function(e) {
		this._payload = e;
	}, t.prototype.getUpdatePayload = function() {
		return this._payload;
	}, t.prototype.getComponent = function(e, t) {
		var n = this._componentsMap.get(e);
		if (n) {
			var r = n[t || 0];
			if (r) return r;
			if (t == null) {
				for (var i = 0; i < n.length; i++) if (n[i]) return n[i];
			}
		}
	}, t.prototype.queryComponents = function(e) {
		var t = e.mainType;
		if (!t) return [];
		var n = e.index, r = e.id, i = e.name, a = this._componentsMap.get(t);
		if (!a || !a.length) return [];
		var o;
		return n == null ? o = r == null ? i == null ? As(a, function(e) {
			return !!e;
		}) : mw("name", i, a) : mw("id", r, a) : (o = [], U(Zp(n), function(e) {
			a[e] && o.push(a[e]);
		})), hw(o, e);
	}, t.prototype.findComponents = function(e) {
		var t = e.query, n = e.mainType, r = i(t);
		return a(hw(r ? this.queryComponents(r) : As(this._componentsMap.get(n), function(e) {
			return !!e;
		}), e));
		function i(e) {
			var t = n + "Index", r = n + "Id", i = n + "Name";
			return e && (e[t] != null || e[r] != null || e[i] != null) ? {
				mainType: n,
				index: e[t],
				id: e[r],
				name: e[i]
			} : null;
		}
		function a(t) {
			return e.filter ? As(t, e.filter) : t;
		}
	}, t.prototype.eachComponent = function(e, t, n) {
		var r = this._componentsMap;
		if (K(e)) {
			var i = t, a = e;
			r.each(function(e, t) {
				for (var n = 0; e && n < e.length; n++) {
					var r = e[n];
					r && a.call(i, t, r, r.componentIndex);
				}
			});
		} else for (var o = q(e) ? r.get(e) : J(e) ? this.findComponents(e) : null, s = 0; o && s < o.length; s++) {
			var c = o[s];
			c && t.call(n, c, c.componentIndex);
		}
	}, t.prototype.getSeriesByName = function(e) {
		var t = dm(e, null);
		return As(this._componentsMap.get("series"), function(e) {
			return !!e && t != null && e.name === t;
		});
	}, t.prototype.getSeriesByIndex = function(e) {
		return this._componentsMap.get("series")[e];
	}, t.prototype.getSeriesByType = function(e) {
		return As(this._componentsMap.get("series"), function(t) {
			return !!t && t.subType === e;
		});
	}, t.prototype.getSeries = function() {
		return As(this._componentsMap.get("series"), function(e) {
			return !!e;
		});
	}, t.prototype.getSeriesCount = function() {
		return this._componentsCount.get("series");
	}, t.prototype.eachSeries = function(e, t) {
		sw(this), U(this._seriesIndices, function(n) {
			var r = this._componentsMap.get("series")[n];
			e.call(t, r, n);
		}, this);
	}, t.prototype.eachRawSeries = function(e, t) {
		U(this._componentsMap.get("series"), function(n) {
			n && e.call(t, n, n.componentIndex);
		});
	}, t.prototype.eachSeriesByType = function(e, t, n) {
		sw(this), U(this._seriesIndices, function(r) {
			var i = this._componentsMap.get("series")[r];
			i.subType === e && t.call(n, i, r);
		}, this);
	}, t.prototype.eachRawSeriesByType = function(e, t, n) {
		return U(this.getSeriesByType(e), t, n);
	}, t.prototype.isSeriesFiltered = function(e) {
		return sw(this), this._seriesIndicesMap.get(e.componentIndex) == null;
	}, t.prototype.getCurrentSeriesIndices = function() {
		return (this._seriesIndices || []).slice();
	}, t.prototype.filterSeries = function(e, t) {
		sw(this);
		var n = [];
		U(this._seriesIndices, function(r) {
			var i = this._componentsMap.get("series")[r];
			e.call(t, i, r) && n.push(r);
		}, this), this._seriesIndices = n, this._seriesIndicesMap = X(n);
	}, t.prototype.restoreData = function(e) {
		ow(this);
		var t = this._componentsMap, n = [];
		t.each(function(e, t) {
			MC.hasClass(t) && n.push(t);
		}), MC.topologicalTravel(n, MC.getAllClassMainTypes(), function(n) {
			U(t.get(n), function(t) {
				t && (n !== "series" || !fw(t, e)) && t.restoreData();
			});
		});
	}, t.internalField = function() {
		ow = function(e) {
			var t = e._seriesIndices = [];
			U(e._componentsMap.get("series"), function(e) {
				e && t.push(e.componentIndex);
			}), e._seriesIndicesMap = X(t);
		}, sw = function(e) {}, cw = function(e, t) {
			e.option = {}, e.option[lw] = uw, e._componentsMap = X({ series: [] }), e._componentsCount = X();
			var n = t.aria;
			J(n) && n.enabled == null && (n.enabled = !0), pw(t, e._theme.option), Ss(t, VC, !1), e._mergeOption(t, null);
		};
	}(), t;
}(Kx);
function fw(e, t) {
	if (t) {
		var n = t.seriesIndex, r = t.seriesId, i = t.seriesName;
		return n != null && e.componentIndex !== n || r != null && e.id !== r || i != null && e.name !== i;
	}
}
function pw(e, t) {
	var n = e.color && !e.colorLayer;
	U(t, function(t, r) {
		r === "colorLayer" && n || r === "color" && e.color || MC.hasClass(r) || (typeof t == "object" ? e[r] = e[r] ? Ss(e[r], t, !1) : xs(t) : e[r] ?? (e[r] = t));
	});
}
function mw(e, t, n) {
	if (G(t)) {
		var r = X();
		return U(t, function(e) {
			e != null && dm(e, null) != null && r.set(e, !0);
		}), As(n, function(t) {
			return t && r.get(t[e]);
		});
	}
	var i = dm(t, null);
	return As(n, function(t) {
		return t && i != null && t[e] === i;
	});
}
function hw(e, t) {
	return t.hasOwnProperty("subType") ? As(e, function(e) {
		return e && e.subType === t.subType;
	}) : e;
}
function gw(e) {
	var t = X();
	return e && U(Zp(e.replaceMerge), function(e) {
		t.set(e, !0);
	}), { replaceMergeMainTypeMap: t };
}
Ds(dw, tw);
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/model/OptionManager.js
var _w = /^(min|max)?(.+)$/, vw = function() {
	function e(e) {
		this._timelineOptions = [], this._mediaList = [], this._currentMediaIndices = [], this._api = e;
	}
	return e.prototype.setOption = function(e, t, n) {
		e && (U(Zp(e.series), function(e) {
			e && e.data && zs(e.data) && Zs(e.data);
		}), U(Zp(e.dataset), function(e) {
			e && e.source && zs(e.source) && Zs(e.source);
		})), e = xs(e);
		var r = this._optionBackup, i = yw(e, t, !r);
		this._newBaseOption = i.baseOption, r ? (i.timelineOptions.length && (r.timelineOptions = i.timelineOptions), i.mediaList.length && (r.mediaList = i.mediaList), i.mediaDefault && (r.mediaDefault = i.mediaDefault)) : this._optionBackup = i;
	}, e.prototype.mountOption = function(e) {
		var t = this._optionBackup;
		return this._timelineOptions = t.timelineOptions, this._mediaList = t.mediaList, this._mediaDefault = t.mediaDefault, this._currentMediaIndices = [], xs(e ? t.baseOption : this._newBaseOption);
	}, e.prototype.getTimelineOption = function(e) {
		var t, n = this._timelineOptions;
		if (n.length) {
			var r = e.getComponent("timeline");
			r && (t = xs(n[r.getCurrentIndex()]));
		}
		return t;
	}, e.prototype.getMediaOption = function(e) {
		var t = this._api.getWidth(), n = this._api.getHeight(), r = this._mediaList, i = this._mediaDefault, a = [], o = [];
		if (!r.length && !i) return o;
		for (var s = 0, c = r.length; s < c; s++) bw(r[s].query, t, n) && a.push(s);
		return !a.length && i && (a = [-1]), a.length && !Sw(a, this._currentMediaIndices) && (o = W(a, function(e) {
			return xs(e === -1 ? i.option : r[e].option);
		})), this._currentMediaIndices = a, o;
	}, e;
}();
function yw(e, t, n) {
	var r = [], i, a, o = e.baseOption, s = e.timeline, c = e.options, l = e.media, u = !!e.media, d = !!(c || s || o && o.timeline);
	o ? (a = o, a.timeline || (a.timeline = s)) : ((d || u) && (e.options = e.media = null), a = e), u && G(l) && U(l, function(e) {
		e && e.option && (e.query ? r.push(e) : i ||= e);
	}), f(a), U(c, function(e) {
		return f(e);
	}), U(r, function(e) {
		return f(e.option);
	});
	function f(e) {
		U(t, function(t) {
			t(e, n);
		});
	}
	return {
		baseOption: a,
		timelineOptions: c || [],
		mediaDefault: i,
		mediaList: r
	};
}
function bw(e, t, n) {
	var r = {
		width: t,
		height: n,
		aspectratio: t / n
	}, i = !0;
	return U(e, function(e, t) {
		var n = t.match(_w);
		if (n && n[1] && n[2]) {
			var a = n[1];
			xw(r[n[2].toLowerCase()], e, a) || (i = !1);
		}
	}), i;
}
function xw(e, t, n) {
	return n === "min" ? e >= t : n === "max" ? e <= t : e === t;
}
function Sw(e, t) {
	return e.join(",") === t.join(",");
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/preprocessor/helper/compatStyle.js
var Cw = U, ww = J, Tw = [
	"areaStyle",
	"lineStyle",
	"nodeStyle",
	"linkStyle",
	"chordStyle",
	"label",
	"labelLine"
];
function Ew(e) {
	var t = e && e.itemStyle;
	if (t) for (var n = 0, r = Tw.length; n < r; n++) {
		var i = Tw[n], a = t.normal, o = t.emphasis;
		a && a[i] && (e[i] = e[i] || {}, e[i].normal ? Ss(e[i].normal, a[i]) : e[i].normal = a[i], a[i] = null), o && o[i] && (e[i] = e[i] || {}, e[i].emphasis ? Ss(e[i].emphasis, o[i]) : e[i].emphasis = o[i], o[i] = null);
	}
}
function Dw(e, t, n) {
	if (e && e[t] && (e[t].normal || e[t].emphasis)) {
		var r = e[t].normal, i = e[t].emphasis;
		r && (n ? (e[t].normal = e[t].emphasis = null, ws(e[t], r)) : e[t] = r), i && (e.emphasis = e.emphasis || {}, e.emphasis[t] = i, i.focus && (e.emphasis.focus = i.focus), i.blurScope && (e.emphasis.blurScope = i.blurScope));
	}
}
function Ow(e) {
	Dw(e, "itemStyle"), Dw(e, "lineStyle"), Dw(e, "areaStyle"), Dw(e, "label"), Dw(e, "labelLine"), Dw(e, "upperLabel"), Dw(e, "edgeLabel");
}
function kw(e, t) {
	var n = ww(e) && e[t], r = ww(n) && n.textStyle;
	if (r) for (var i = 0, a = $p.length; i < a; i++) {
		var o = $p[i];
		r.hasOwnProperty(o) && (n[o] = r[o]);
	}
}
function Aw(e) {
	e && (Ow(e), kw(e, "label"), e.emphasis && kw(e.emphasis, "label"));
}
function jw(e) {
	if (ww(e)) {
		Ew(e), Ow(e), kw(e, "label"), kw(e, "upperLabel"), kw(e, "edgeLabel"), e.emphasis && (kw(e.emphasis, "label"), kw(e.emphasis, "upperLabel"), kw(e.emphasis, "edgeLabel"));
		var t = e.markPoint;
		t && (Ew(t), Aw(t));
		var n = e.markLine;
		n && (Ew(n), Aw(n));
		var r = e.markArea;
		r && Aw(r);
		var i = e.data;
		if (e.type === "graph") {
			i ||= e.nodes;
			var a = e.links || e.edges;
			if (a && !zs(a)) for (var o = 0; o < a.length; o++) Aw(a[o]);
			U(e.categories, function(e) {
				Ow(e);
			});
		}
		if (i && !zs(i)) for (var o = 0; o < i.length; o++) Aw(i[o]);
		if (t = e.markPoint, t && t.data) for (var s = t.data, o = 0; o < s.length; o++) Aw(s[o]);
		if (n = e.markLine, n && n.data) for (var c = n.data, o = 0; o < c.length; o++) G(c[o]) ? (Aw(c[o][0]), Aw(c[o][1])) : Aw(c[o]);
		e.type === "gauge" ? (kw(e, "axisLabel"), kw(e, "title"), kw(e, "detail")) : e.type === "treemap" ? (Dw(e.breadcrumb, "itemStyle"), U(e.levels, function(e) {
			Ow(e);
		})) : e.type === "tree" && Ow(e.leaves);
	}
}
function Mw(e) {
	return G(e) ? e : e ? [e] : [];
}
function Nw(e) {
	return (G(e) ? e[0] : e) || {};
}
function Pw(e, t) {
	Cw(Mw(e.series), function(e) {
		ww(e) && jw(e);
	});
	var n = [
		"xAxis",
		"yAxis",
		"radiusAxis",
		"angleAxis",
		"singleAxis",
		"parallelAxis",
		"radar"
	];
	t && n.push("valueAxis", "categoryAxis", "logAxis", "timeAxis"), Cw(n, function(t) {
		Cw(Mw(e[t]), function(e) {
			e && (kw(e, "axisLabel"), kw(e.axisPointer, "label"));
		});
	}), Cw(Mw(e.parallel), function(e) {
		var t = e && e.parallelAxisDefault;
		kw(t, "axisLabel"), kw(t && t.axisPointer, "label");
	}), Cw(Mw(e.calendar), function(e) {
		Dw(e, "itemStyle"), kw(e, "dayLabel"), kw(e, "monthLabel"), kw(e, "yearLabel");
	}), Cw(Mw(e.radar), function(e) {
		kw(e, "name"), e.name && e.axisName == null && (e.axisName = e.name, delete e.name), e.nameGap != null && e.axisNameGap == null && (e.axisNameGap = e.nameGap, delete e.nameGap);
	}), Cw(Mw(e.geo), function(e) {
		ww(e) && (Aw(e), Cw(Mw(e.regions), function(e) {
			Aw(e);
		}));
	}), Cw(Mw(e.timeline), function(e) {
		Aw(e), Dw(e, "label"), Dw(e, "itemStyle"), Dw(e, "controlStyle", !0);
		var t = e.data;
		G(t) && U(t, function(e) {
			J(e) && (Dw(e, "label"), Dw(e, "itemStyle"));
		});
	}), Cw(Mw(e.toolbox), function(e) {
		Dw(e, "iconStyle"), Cw(e.feature, function(e) {
			Dw(e, "iconStyle");
		});
	}), kw(Nw(e.axisPointer), "label"), kw(Nw(e.tooltip).axisPointer, "label");
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/preprocessor/backwardCompat.js
function Fw(e, t) {
	for (var n = t.split(","), r = e, i = 0; i < n.length && (r &&= r[n[i]], r != null); i++);
	return r;
}
function Iw(e, t, n, r) {
	for (var i = t.split(","), a = e, o, s = 0; s < i.length - 1; s++) o = i[s], a[o] ?? (a[o] = {}), a = a[o];
	(r || a[i[s]] == null) && (a[i[s]] = n);
}
function Lw(e) {
	e && U(Rw, function(t) {
		t[0] in e && !(t[1] in e) && (e[t[1]] = e[t[0]]);
	});
}
var Rw = [
	["x", "left"],
	["y", "top"],
	["x2", "right"],
	["y2", "bottom"]
], zw = [
	"grid",
	"geo",
	"parallel",
	"legend",
	"toolbox",
	"title",
	"visualMap",
	"dataZoom",
	"timeline"
], Bw = [
	["borderRadius", "barBorderRadius"],
	["borderColor", "barBorderColor"],
	["borderWidth", "barBorderWidth"]
];
function Vw(e) {
	var t = e && e.itemStyle;
	if (t) for (var n = 0; n < Bw.length; n++) {
		var r = Bw[n][1], i = Bw[n][0];
		t[r] != null && (t[i] = t[r]);
	}
}
function Hw(e) {
	e && e.alignTo === "edge" && e.margin != null && e.edgeDistance == null && (e.edgeDistance = e.margin);
}
function Uw(e) {
	e && e.downplay && !e.blur && (e.blur = e.downplay);
}
function Ww(e) {
	e && e.focusNodeAdjacency != null && (e.emphasis = e.emphasis || {}, e.emphasis.focus ?? (e.emphasis.focus = "adjacency"));
}
function Gw(e, t) {
	if (e) for (var n = 0; n < e.length; n++) t(e[n]), e[n] && Gw(e[n].children, t);
}
function Kw(e, t) {
	Pw(e, t), e.series = Zp(e.series), U(e.series, function(e) {
		if (J(e)) {
			var t = e.type;
			if (t === "line") e.clipOverflow != null && (e.clip = e.clipOverflow);
			else if (t === "pie" || t === "gauge") {
				e.clockWise != null && (e.clockwise = e.clockWise), Hw(e.label);
				var n = e.data;
				if (n && !zs(n)) for (var r = 0; r < n.length; r++) Hw(n[r]);
				e.hoverOffset != null && (e.emphasis = e.emphasis || {}, (e.emphasis.scaleSize = null) && (e.emphasis.scaleSize = e.hoverOffset));
			} else if (t === "gauge") {
				var i = Fw(e, "pointer.color");
				i != null && Iw(e, "itemStyle.color", i);
			} else if (t === "bar") {
				Vw(e), Vw(e.backgroundStyle), Vw(e.emphasis);
				var n = e.data;
				if (n && !zs(n)) for (var r = 0; r < n.length; r++) typeof n[r] == "object" && (Vw(n[r]), Vw(n[r] && n[r].emphasis));
			} else if (t === "sunburst") {
				var a = e.highlightPolicy;
				a && (e.emphasis = e.emphasis || {}, e.emphasis.focus || (e.emphasis.focus = a)), Uw(e), Gw(e.data, Uw);
			} else t === "graph" || t === "sankey" ? Ww(e) : t === "map" && (e.mapType && !e.map && (e.map = e.mapType), e.mapLocation && ws(e, e.mapLocation));
			e.hoverAnimation != null && (e.emphasis = e.emphasis || {}, e.emphasis && e.emphasis.scale == null && (e.emphasis.scale = e.hoverAnimation)), Lw(e);
		}
	}), e.dataRange && (e.visualMap = e.dataRange), U(zw, function(t) {
		var n = e[t];
		n && (G(n) || (n = [n]), U(n, function(e) {
			Lw(e);
		}));
	});
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/processor/dataStack.js
var qw = Gm(Jw);
function Jw(e) {
	var t = X();
	e.eachSeries(function(e) {
		var n = e.get("stack");
		if (n) {
			var r = t.get(n) || t.set(n, []), i = e.getData(), a = {
				stackResultDimension: i.getCalculationInfo("stackResultDimension"),
				stackedOverDimension: i.getCalculationInfo("stackedOverDimension"),
				stackedDimension: i.getCalculationInfo("stackedDimension"),
				stackedByDimension: i.getCalculationInfo("stackedByDimension"),
				isStackedByIndex: i.getCalculationInfo("isStackedByIndex"),
				data: i,
				seriesModel: e
			};
			if (!a.stackedDimension || !(a.isStackedByIndex || a.stackedByDimension)) return;
			r.push(a);
		}
	}), t.each(function(e) {
		e.length !== 0 && ((e[0].seriesModel.get("stackOrder") || "seriesAsc") === "seriesDesc" && e.reverse(), U(e, function(t, n) {
			t.data.setCalculationInfo("stackedOnSeries", n > 0 ? e[n - 1].seriesModel : null);
		}), Yw(e));
	});
}
function Yw(e) {
	U(e, function(t, n) {
		var r = [], i = [NaN, NaN], a = [t.stackResultDimension, t.stackedOverDimension], o = t.data, s = t.isStackedByIndex, c = t.seriesModel.get("stackStrategy") || "samesign";
		o.modify(a, function(a, l, u) {
			var d = o.get(t.stackedDimension, u);
			if (isNaN(d)) return i;
			var f, p;
			s ? p = o.getRawIndex(u) : f = o.get(t.stackedByDimension, u);
			for (var m = NaN, h = n - 1; h >= 0; h--) {
				var g = e[h];
				if (s || (p = g.data.rawIndexOf(g.stackedByDimension, f)), p >= 0) {
					var _ = g.data.getByRawIndex(g.stackResultDimension, p);
					if (c === "all" || c === "positive" && _ > 0 || c === "negative" && _ < 0 || c === "samesign" && d >= 0 && _ > 0 || c === "samesign" && d <= 0 && _ < 0) {
						d = Dp(d, _), m = _;
						break;
					}
				}
			}
			return r[0] = d, r[1] = m, r;
		});
	});
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/Source.js
var Xw = function() {
	function e(e) {
		this.data = e.data || (e.sourceFormat === "keyedColumns" ? {} : []), this.sourceFormat = e.sourceFormat || "unknown", this.seriesLayoutBy = e.seriesLayoutBy || "column", this.startIndex = e.startIndex || 0, this.dimensionsDetectedCount = e.dimensionsDetectedCount, this.metaRawOption = e.metaRawOption;
		var t = this.dimensionsDefine = e.dimensionsDefine;
		if (t) for (var n = 0; n < t.length; n++) {
			var r = t[n];
			r.type == null && YC(this, n) === HC.Must && (r.type = "ordinal");
		}
	}
	return e;
}();
function Zw(e) {
	return e instanceof Xw;
}
function Qw(e, t, n) {
	n ||= tT(e);
	var r = t.seriesLayoutBy, i = nT(e, n, r, t.sourceHeader, t.dimensions);
	return new Xw({
		data: e,
		sourceFormat: n,
		seriesLayoutBy: r,
		dimensionsDefine: i.dimensionsDefine,
		startIndex: i.startIndex,
		dimensionsDetectedCount: i.dimensionsDetectedCount,
		metaRawOption: xs(t)
	});
}
function $w(e) {
	return new Xw({
		data: e,
		sourceFormat: zs(e) ? P_ : A_
	});
}
function eT(e) {
	return new Xw({
		data: e.data,
		sourceFormat: e.sourceFormat,
		seriesLayoutBy: e.seriesLayoutBy,
		dimensionsDefine: xs(e.dimensionsDefine),
		startIndex: e.startIndex,
		dimensionsDetectedCount: e.dimensionsDetectedCount
	});
}
function tT(e) {
	var t = F_;
	if (zs(e)) t = P_;
	else if (G(e)) {
		e.length === 0 && (t = j_);
		for (var n = 0, r = e.length; n < r; n++) {
			var i = e[n];
			if (i != null) {
				if (G(i) || zs(i)) {
					t = j_;
					break;
				}
				if (J(i)) {
					t = M_;
					break;
				}
			}
		}
	} else if (J(e)) {
		for (var a in e) if (oc(e, a) && Os(e[a])) {
			t = N_;
			break;
		}
	}
	return t;
}
function nT(e, t, n, r, i) {
	var a, o;
	if (!e) return {
		dimensionsDefine: iT(i),
		startIndex: o,
		dimensionsDetectedCount: a
	};
	if (t === "arrayRows") {
		var s = e;
		r === "auto" || r == null ? aT(function(e) {
			e != null && e !== "-" && (q(e) ? o ??= 1 : o = 0);
		}, n, s, 10) : o = Ls(r) ? r : +!!r, !i && o === 1 && (i = [], aT(function(e, t) {
			i[t] = e == null ? "" : e + "";
		}, n, s, Infinity)), a = i ? i.length : n === "row" ? s.length : s[0] ? s[0].length : null;
	} else if (t === "objectRows") i ||= rT(e);
	else if (t === "keyedColumns") i || (i = [], U(e, function(e, t) {
		i.push(t);
	}));
	else if (t === "original") {
		var c = em(e[0]);
		a = G(c) && c.length || 1;
	}
	return {
		startIndex: o,
		dimensionsDefine: iT(i),
		dimensionsDetectedCount: a
	};
}
function rT(e) {
	for (var t = 0, n; t < e.length && !(n = e[t++]););
	if (n) return Ms(n);
}
function iT(e) {
	if (e) {
		var t = X();
		return W(e, function(e, n) {
			e = J(e) ? e : { name: e };
			var r = {
				name: e.name,
				displayName: e.displayName,
				type: e.type
			};
			if (r.name == null) return r;
			r.name += "", r.displayName ??= r.name;
			var i = t.get(r.name);
			return i ? r.name += "-" + i.count++ : t.set(r.name, { count: 1 }), r;
		});
	}
}
function aT(e, t, n, r) {
	if (t === "row") for (var i = 0; i < n.length && i < r; i++) e(n[i] ? n[i][0] : null, i);
	else for (var a = n[0] || [], i = 0; i < a.length && i < r; i++) e(a[i], i);
}
function oT(e) {
	var t = e.sourceFormat;
	return t === "objectRows" || t === "keyedColumns";
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/helper/dataProvider.js
var sT, cT, lT, uT, dT, fT, pT = function() {
	function e(e, t) {
		var n = Zw(e) ? e : $w(e);
		this._source = n;
		var r = this._data = n.data, i = n.sourceFormat;
		n.seriesLayoutBy, i === "typedArray" && (this._offset = 0, this._dimSize = t, this._data = r), fT(this, r, n);
	}
	return e.prototype.getSource = function() {
		return this._source;
	}, e.prototype.count = function() {
		return 0;
	}, e.prototype.getItem = function(e, t) {}, e.prototype.appendData = function(e) {}, e.prototype.clean = function() {}, e.protoInitialize = function() {
		var t = e.prototype;
		t.pure = !1, t.persistent = !0;
	}(), e.internalField = function() {
		var e;
		fT = function(e, i, a) {
			var o = a.sourceFormat, s = a.seriesLayoutBy, c = a.startIndex, l = a.dimensionsDefine, u = dT[wT(o, s)];
			H(e, u), o === "typedArray" ? (e.getItem = t, e.count = r, e.fillStorage = n) : (e.getItem = Ps(_T(o, s), null, i, c, l), e.count = Ps(bT(o, s), null, i, c, l));
		};
		var t = function(e, t) {
			e -= this._offset, t ||= [];
			for (var n = this._data, r = this._dimSize, i = r * e, a = 0; a < r; a++) t[a] = n[i + a];
			return t;
		}, n = function(e, t, n, r) {
			for (var i = this._data, a = this._dimSize, o = 0; o < a; o++) {
				for (var s = r[o], c = s[0] == null ? Infinity : s[0], l = s[1] == null ? -Infinity : s[1], u = t - e, d = n[o], f = 0; f < u; f++) {
					var p = i[f * a + o];
					d[e + f] = p, p < c && (c = p), p > l && (l = p);
				}
				s[0] = c, s[1] = l;
			}
		}, r = function() {
			return this._data ? this._data.length / this._dimSize : 0;
		};
		dT = (e = {}, e[j_ + "_" + I_] = {
			pure: !0,
			appendData: i
		}, e[j_ + "_row"] = {
			pure: !0,
			appendData: function() {
				throw Error("Do not support appendData when set seriesLayoutBy: \"row\".");
			}
		}, e[M_] = {
			pure: !0,
			appendData: i
		}, e[N_] = {
			pure: !0,
			appendData: function(e) {
				var t = this._data;
				U(e, function(e, n) {
					for (var r = t[n] || (t[n] = []), i = 0; i < (e || []).length; i++) r.push(e[i]);
				});
			}
		}, e[A_] = { appendData: i }, e[P_] = {
			persistent: !1,
			pure: !0,
			appendData: function(e) {
				this._data = e;
			},
			clean: function() {
				this._offset += this.count(), this._data = null;
			}
		}, e);
		function i(e) {
			for (var t = 0; t < e.length; t++) this._data.push(e[t]);
		}
	}(), e;
}(), mT = function(e) {
	G(e) || Kp("series.data or dataset.source must be an array.");
};
sT = {}, sT[j_ + "_" + I_] = mT, sT[j_ + "_row"] = mT, sT[M_] = mT, sT[N_] = function(e, t) {
	for (var n = 0; n < t.length; n++) t[n].name ?? Kp("dimension name must not be null/undefined.");
}, sT[A_] = mT;
var hT = function(e, t, n, r) {
	return e[r];
}, gT = (cT = {}, cT[j_ + "_" + I_] = function(e, t, n, r) {
	return e[r + t];
}, cT[j_ + "_row"] = function(e, t, n, r, i) {
	r += t;
	for (var a = i || [], o = e, s = 0; s < o.length; s++) {
		var c = o[s];
		a[s] = c ? c[r] : null;
	}
	return a;
}, cT[M_] = hT, cT[N_] = function(e, t, n, r, i) {
	for (var a = i || [], o = 0; o < n.length; o++) {
		var s = n[o].name, c = s == null ? null : e[s];
		a[o] = c ? c[r] : null;
	}
	return a;
}, cT[A_] = hT, cT);
function _T(e, t) {
	return gT[wT(e, t)];
}
var vT = function(e, t, n) {
	return e.length;
}, yT = (lT = {}, lT[j_ + "_" + I_] = function(e, t, n) {
	return Math.max(0, e.length - t);
}, lT[j_ + "_row"] = function(e, t, n) {
	var r = e[0];
	return r ? Math.max(0, r.length - t) : 0;
}, lT[M_] = vT, lT[N_] = function(e, t, n) {
	var r = n[0].name, i = r == null ? null : e[r];
	return i ? i.length : 0;
}, lT[A_] = vT, lT);
function bT(e, t) {
	return yT[wT(e, t)];
}
var xT = function(e, t, n) {
	return e[t];
}, ST = (uT = {}, uT[j_] = xT, uT[M_] = function(e, t, n) {
	return e[n];
}, uT[N_] = xT, uT[A_] = function(e, t, n) {
	var r = em(e);
	return r instanceof Array ? r[t] : r;
}, uT[P_] = xT, uT);
function CT(e) {
	return ST[e];
}
function wT(e, t) {
	return e === "arrayRows" ? e + "_" + t : e;
}
function TT(e, t, n) {
	if (e) {
		var r = e.getRawDataItem(t);
		if (r != null) {
			var i = e.getStore(), a = i.getSource().sourceFormat;
			if (n != null) {
				var o = e.getDimensionIndex(n), s = i.getDimensionProperty(o);
				return CT(a)(r, o, s);
			}
			var c = r;
			return a === "original" && (c = em(r)), c;
		}
	}
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/model/mixin/dataFormat.js
var ET = /\{@(.+?)\}/g, DT = function() {
	function e() {}
	return e.prototype.getDataParams = function(e, t) {
		var n = this.getData(t), r = this.getRawValue(e, t), i = n.getRawIndex(e), a = n.getName(e), o = n.getRawDataItem(e), s = n.getItemVisual(e, "style"), c = s && s[n.getItemVisual(e, "drawType") || "fill"], l = s && s.stroke, u = this.mainType, d = u === "series", f = n.userOutput && n.userOutput.get();
		return {
			componentType: u,
			componentSubType: this.subType,
			componentIndex: this.componentIndex,
			seriesType: d ? this.subType : null,
			seriesIndex: this.seriesIndex,
			seriesId: d ? this.id : null,
			seriesName: d ? this.name : null,
			name: a,
			dataIndex: i,
			data: o,
			dataType: t,
			value: r,
			color: c,
			borderColor: l,
			dimensionNames: f ? f.fullDimensions : null,
			encode: f ? f.encode : null,
			$vars: [
				"seriesName",
				"name",
				"value"
			]
		};
	}, e.prototype.getFormattedLabel = function(e, t, n, r, i, a) {
		t ||= "normal";
		var o = this.getData(n), s = this.getDataParams(e, n);
		if (a && (s.value = a.interpolatedValue), r != null && G(s.value) && (s.value = s.value[r]), i ||= o.getItemModel(e).get(t === "normal" ? ["label", "formatter"] : [
			t,
			"label",
			"formatter"
		]), K(i)) return s.status = t, s.dimensionIndex = r, i(s);
		if (q(i)) return rC(i, s).replace(ET, function(t, n) {
			var r = n.length, i = n;
			i.charAt(0) === "[" && i.charAt(r - 1) === "]" && (i = +i.slice(1, r - 1));
			var s = TT(o, e, i);
			if (a && G(a.interpolatedValue)) {
				var c = o.getDimensionIndex(i);
				c >= 0 && (s = a.interpolatedValue[c]);
			}
			return s == null ? "" : s + "";
		});
	}, e.prototype.getRawValue = function(e, t) {
		return TT(this.getData(t), e);
	}, e.prototype.formatTooltip = function(e, t, n) {}, e;
}();
function OT(e) {
	var t, n;
	return J(e) ? e.type && (n = e) : t = e, {
		text: t,
		frag: n
	};
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/core/task.js
function kT(e) {
	return new AT(e);
}
var AT = function() {
	function e(e) {
		e ||= {}, this._reset = e.reset, this._plan = e.plan, this._count = e.count, this._onDirty = e.onDirty, this._dirty = !0;
	}
	return e.prototype.perform = function(e) {
		var t = this._upstream, n = e && e.skip;
		if (this._dirty && t) {
			var r = this.context;
			r.data = r.outputData = t.context.outputData;
		}
		this.__pipeline && (this.__pipeline.currentTask = this);
		var i;
		this._plan && !n && (i = this._plan(this.context));
		var a = l(this._modBy), o = this._modDataCount || 0, s = l(e && e.modBy), c = e && e.modDataCount || 0;
		(a !== s || o !== c) && (i = "reset");
		function l(e) {
			return !(e >= 1) && (e = 1), e;
		}
		var u;
		(this._dirty || i === "reset") && (this._dirty = !1, u = this._doReset(n)), this._modBy = s, this._modDataCount = c;
		var d = e && e.step;
		if (this._dueEnd = t ? t._outputDueEnd : this._count ? this._count(this.context) : Infinity, this._progress) {
			var f = this._dueIndex, p = Math.min(d == null ? Infinity : this._dueIndex + d, this._dueEnd);
			if (!n && (u || f < p)) {
				var m = this._progress;
				if (G(m)) for (var h = 0; h < m.length; h++) this._doProgress(m[h], f, p, s, c);
				else this._doProgress(m, f, p, s, c);
			}
			this._dueIndex = p;
			var g = this._settedOutputEnd == null ? p : this._settedOutputEnd;
			this._outputDueEnd = g;
		} else this._dueIndex = this._outputDueEnd = this._settedOutputEnd == null ? this._dueEnd : this._settedOutputEnd;
		return this.unfinished();
	}, e.prototype.dirty = function() {
		this._dirty = !0, this._onDirty && this._onDirty(this.context);
	}, e.prototype._doProgress = function(e, t, n, r, i) {
		jT.reset(t, n, r, i), this._callingProgress = e, this._callingProgress({
			start: t,
			end: n,
			count: n - t,
			next: jT.next
		}, this.context);
	}, e.prototype._doReset = function(e) {
		this._dueIndex = this._outputDueEnd = this._dueEnd = 0, this._settedOutputEnd = null;
		var t, n;
		!e && this._reset && (t = this._reset(this.context), t && t.progress && (n = t.forceFirstProgress, t = t.progress), G(t) && !t.length && (t = null)), this._progress = t, this._modBy = this._modDataCount = null;
		var r = this._downstream;
		return r && r.dirty(), n;
	}, e.prototype.unfinished = function() {
		return this._progress && this._dueIndex < this._dueEnd;
	}, e.prototype.pipe = function(e) {
		(this._downstream !== e || this._dirty) && (this._downstream = e, e._upstream = this, e.dirty());
	}, e.prototype.dispose = function() {
		this._disposed ||= (this._upstream && (this._upstream._downstream = null), this._downstream && (this._downstream._upstream = null), this._dirty = !1, !0);
	}, e.prototype.getUpstream = function() {
		return this._upstream;
	}, e.prototype.getDownstream = function() {
		return this._downstream;
	}, e.prototype.setOutputEnd = function(e) {
		this._outputDueEnd = this._settedOutputEnd = e;
	}, e;
}(), jT = function() {
	var e, t, n, r, i, a = { reset: function(c, l, u, d) {
		t = c, e = l, n = u, r = d, i = Math.ceil(r / n), a.next = n > 1 && r > 0 ? s : o;
	} };
	return a;
	function o() {
		return t < e ? t++ : null;
	}
	function s() {
		var a = t % i * n + Math.ceil(t / i), o = t >= e ? null : a < r ? a : t;
		return t++, o;
	}
}();
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/helper/dataValueHelper.js
function MT(e, t) {
	var n = t && t.type;
	return n === "ordinal" ? e : (n === "time" && !Ls(e) && e != null && e !== "-" && (e = +Mp(e)), e == null || e === "" ? NaN : Number(e));
}
X({
	number: function(e) {
		return parseFloat(e);
	},
	time: function(e) {
		return +Mp(e);
	},
	trim: function(e) {
		return q(e) ? Ys(e) : e;
	}
});
var NT = {
	lt: function(e, t) {
		return e < t;
	},
	lte: function(e, t) {
		return e <= t;
	},
	gt: function(e, t) {
		return e > t;
	},
	gte: function(e, t) {
		return e >= t;
	}
};
(function() {
	function e(e, t) {
		Ls(t) || qp(""), this._opFn = NT[e], this._rvalFloat = Ip(t);
	}
	return e.prototype.evaluate = function(e) {
		return Ls(e) ? this._opFn(e, this._rvalFloat) : this._opFn(Ip(e), this._rvalFloat);
	}, e;
})();
var PT = function() {
	function e(e, t) {
		var n = e === "desc";
		this._resultLT = n ? 1 : -1, t ??= n ? "min" : "max", this._incomparable = t === "min" ? -Infinity : Infinity;
	}
	return e.prototype.evaluate = function(e, t) {
		var n = Ls(e) ? e : Ip(e), r = Ls(t) ? t : Ip(t), i = isNaN(n), a = isNaN(r);
		if (i && (n = this._incomparable), a && (r = this._incomparable), i && a) {
			var o = q(e), s = q(t);
			o && (n = s ? e : 0), s && (r = o ? t : 0);
		}
		return n < r ? this._resultLT : n > r ? -this._resultLT : 0;
	}, e;
}();
(function() {
	function e(e, t) {
		this._rval = t, this._isEQ = e, this._rvalTypeof = typeof t, this._rvalFloat = Ip(t);
	}
	return e.prototype.evaluate = function(e) {
		var t = e === this._rval;
		if (!t) {
			var n = typeof e;
			n !== this._rvalTypeof && (n === "number" || this._rvalTypeof === "number") && (t = Ip(e) === this._rvalFloat);
		}
		return this._isEQ ? t : !t;
	}, e;
})();
function FT(e) {
	var t = "", n = -Infinity, r = -Infinity, i = Infinity, a = Infinity;
	return e && (e.g != null && (t += "G" + e.g, n = e.g), e.ge != null && (t += "GE" + e.ge, r = e.ge), e.l != null && (t += "L" + e.l, i = e.l), e.le != null && (t += "LE" + e.le, a = e.le)), {
		key: t,
		g: n,
		ge: r,
		l: i,
		le: a
	};
}
function IT(e, t) {
	return t > e.g && t >= e.ge && t < e.l && t <= e.le;
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/helper/transform.js
var LT = function() {
	function e() {}
	return e.prototype.getRawData = function() {
		throw Error("not supported");
	}, e.prototype.getRawDataItem = function(e) {
		throw Error("not supported");
	}, e.prototype.cloneRawData = function() {}, e.prototype.getDimensionInfo = function(e) {}, e.prototype.cloneAllDimensionInfo = function() {}, e.prototype.count = function() {}, e.prototype.retrieveValue = function(e, t) {}, e.prototype.retrieveValueFromItem = function(e, t) {}, e.prototype.convertValue = function(e, t) {
		return MT(e, t);
	}, e;
}();
function RT(e, t) {
	var n = new LT(), r = e.data, i = n.sourceFormat = e.sourceFormat, a = e.startIndex;
	e.seriesLayoutBy !== "column" && qp("");
	var o = [], s = {}, c = e.dimensionsDefine;
	if (c) U(c, function(e, t) {
		var n = e.name, r = {
			index: t,
			name: n,
			displayName: e.displayName
		};
		o.push(r), n != null && (oc(s, n) && qp(""), s[n] = r);
	});
	else for (var l = 0; l < e.dimensionsDetectedCount; l++) o.push({ index: l });
	var u = _T(i, I_);
	t.__isBuiltIn && (n.getRawDataItem = function(e) {
		return u(r, a, o, e);
	}, n.getRawData = Ps(zT, null, e)), n.cloneRawData = Ps(BT, null, e), n.count = Ps(bT(i, I_), null, r, a, o);
	var d = CT(i);
	n.retrieveValue = function(e, t) {
		return f(u(r, a, o, e), t);
	};
	var f = n.retrieveValueFromItem = function(e, t) {
		if (e != null) {
			var n = o[t];
			if (n) return d(e, t, n.name);
		}
	};
	return n.getDimensionInfo = Ps(VT, null, o, s), n.cloneAllDimensionInfo = Ps(HT, null, o), n;
}
function zT(e) {
	var t = e.sourceFormat;
	return qT(t) || qp(""), e.data;
}
function BT(e) {
	var t = e.sourceFormat, n = e.data;
	if (qT(t) || qp(""), t === "arrayRows") {
		for (var r = [], i = 0, a = n.length; i < a; i++) r.push(n[i].slice());
		return r;
	}
	if (t === "objectRows") {
		for (var r = [], i = 0, a = n.length; i < a; i++) r.push(H({}, n[i]));
		return r;
	}
}
function VT(e, t, n) {
	if (n != null) {
		if (Ls(n) || !isNaN(n) && !oc(t, n)) return e[n];
		if (oc(t, n)) return t[n];
	}
}
function HT(e) {
	return xs(e);
}
var UT = X();
function WT(e) {
	e = xs(e);
	var t = e.type, n = "";
	t || qp(n);
	var r = t.split(":");
	r.length !== 2 && qp(n);
	var i = !1;
	r[0] === "echarts" && (t = r[1], i = !0), e.__isBuiltIn = i, UT.set(t, e);
}
function GT(e, t, n) {
	var r = Zp(e), i = r.length;
	i || qp("");
	for (var a = 0, o = i; a < o; a++) {
		var s = r[a];
		t = KT(s, t, n, i === 1 ? null : a), a !== o - 1 && (t.length = Math.max(t.length, 1));
	}
	return t;
}
function KT(e, t, n, r) {
	var i = "";
	t.length || qp(i), J(e) || qp(i);
	var a = e.type, o = UT.get(a);
	o || qp(i);
	var s = W(t, function(e) {
		return RT(e, o);
	});
	return W(Zp(o.transform({
		upstream: s[0],
		upstreamList: s,
		config: xs(e.config)
	})), function(e, n) {
		var r = "";
		J(e) || qp(r), e.data || qp(r), qT(tT(e.data)) || qp(r);
		var i, a = t[0];
		if (a && n === 0 && !e.dimensions) {
			var o = a.startIndex;
			o && (e.data = a.data.slice(0, o).concat(e.data)), i = {
				seriesLayoutBy: I_,
				sourceHeader: o,
				dimensions: a.metaRawOption.dimensions
			};
		} else i = {
			seriesLayoutBy: I_,
			sourceHeader: 0,
			dimensions: e.dimensions
		};
		return Qw(e.data, i, null);
	});
}
function qT(e) {
	return e === "arrayRows" || e === "objectRows";
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/DataStore.js
var JT = typeof Uint32Array > "u" ? Array : Uint32Array, YT = typeof Uint16Array > "u" ? Array : Uint16Array, XT = typeof Int32Array > "u" ? Array : Int32Array, ZT = typeof Float64Array > "u" ? Array : Float64Array, QT = {
	float: ZT,
	int: XT,
	ordinal: Array,
	number: Array,
	time: ZT
}, $T;
function eE(e) {
	return e > 65535 ? JT : YT;
}
function tE(e) {
	var t = e.constructor;
	return t === Array ? e.slice() : new t(e);
}
function nE(e, t, n, r, i) {
	var a = QT[n || "float"];
	if (i) {
		var o = e[t], s = o && o.length;
		if (s !== r) {
			for (var c = new a(r), l = 0; l < s; l++) c[l] = o[l];
			e[t] = c;
		}
	} else e[t] = new a(r);
}
var rE = function() {
	function e() {
		this._chunks = [], this._rawExtent = [], this._extent = [], this._count = 0, this._rawCount = 0, this._calcDimNameToIdx = X();
	}
	return e.prototype.initData = function(e, t, n) {
		this._provider = e, this._chunks = [], this._indices = null, this.getRawIndex = this._getRawIdxIdentity;
		var r = e.getSource(), i = this.defaultDimValueGetter = $T[r.sourceFormat];
		this._dimValueGetter = n || i, this._rawExtent = [], oT(r), this._dimensions = W(t, function(e) {
			return {
				type: e.type,
				property: e.property
			};
		}), this._initDataFromProvider(0, e.count());
	}, e.prototype.getProvider = function() {
		return this._provider;
	}, e.prototype.getSource = function() {
		return this._provider.getSource();
	}, e.prototype.ensureCalculationDimension = function(e, t) {
		var n = this._calcDimNameToIdx, r = this._dimensions, i = n.get(e);
		if (i != null) {
			if (r[i].type === t) return i;
		} else i = r.length;
		return r[i] = { type: t }, n.set(e, i), this._chunks[i] = new QT[t || "float"](this._rawCount), this._rawExtent[i] = Om(), i;
	}, e.prototype.collectOrdinalMeta = function(e, t) {
		var n = this._chunks[e], r = this._dimensions[e], i = this._rawExtent, a = r.ordinalOffset || 0, o = n.length;
		a === 0 && (i[e] = Om());
		for (var s = i[e], c = a; c < o; c++) {
			var l = n[c] = t.parseAndCollect(n[c]);
			isNaN(l) || (s[0] = Math.min(l, s[0]), s[1] = Math.max(l, s[1]));
		}
		r.ordinalMeta = t, r.ordinalOffset = o, r.type = "ordinal";
	}, e.prototype.getOrdinalMeta = function(e) {
		return this._dimensions[e].ordinalMeta;
	}, e.prototype.getDimensionProperty = function(e) {
		var t = this._dimensions[e];
		return t && t.property;
	}, e.prototype.appendData = function(e) {
		var t = this._provider, n = this.count();
		t.appendData(e);
		var r = t.count();
		return t.persistent || (r += n), n < r && this._initDataFromProvider(n, r, !0), [n, r];
	}, e.prototype.appendValues = function(e, t) {
		for (var n = this._chunks, r = this._dimensions, i = r.length, a = this._rawExtent, o = this.count(), s = o + Math.max(e.length, t || 0), c = 0; c < i; c++) {
			var l = r[c];
			nE(n, c, l.type, s, !0);
		}
		for (var u = [], d = o; d < s; d++) for (var f = d - o, p = 0; p < i; p++) {
			var l = r[p], m = $T.arrayRows.call(this, e[f] || u, l.property, f, p);
			n[p][d] = m;
			var h = a[p];
			m < h[0] && (h[0] = m), m > h[1] && (h[1] = m);
		}
		return this._rawCount = this._count = s, {
			start: o,
			end: s
		};
	}, e.prototype._initDataFromProvider = function(e, t, n) {
		for (var r = this._provider, i = this._chunks, a = this._dimensions, o = a.length, s = this._rawExtent, c = W(a, function(e) {
			return e.property;
		}), l = 0; l < o; l++) {
			var u = a[l];
			s[l] || (s[l] = Om()), nE(i, l, u.type, t, n);
		}
		if (r.fillStorage) r.fillStorage(e, t, i, s);
		else for (var d = [], f = e; f < t; f++) {
			d = r.getItem(f, d);
			for (var p = 0; p < o; p++) {
				var m = i[p], h = this._dimValueGetter(d, c[p], f, p);
				m[f] = h;
				var g = s[p];
				h < g[0] && (g[0] = h), h > g[1] && (g[1] = h);
			}
		}
		!r.persistent && r.clean && r.clean(), this._rawCount = this._count = t, this._extent = [];
	}, e.prototype.count = function() {
		return this._count;
	}, e.prototype.get = function(e, t) {
		if (!(t >= 0 && t < this._count)) return NaN;
		var n = this._chunks[e];
		return n ? n[this.getRawIndex(t)] : NaN;
	}, e.prototype.getValues = function(e, t) {
		var n = [], r = [];
		if (t == null) {
			t = e, e = [];
			for (var i = 0; i < this._dimensions.length; i++) r.push(i);
		} else r = e;
		for (var i = 0, a = r.length; i < a; i++) n.push(this.get(r[i], t));
		return n;
	}, e.prototype.getByRawIndex = function(e, t) {
		if (!(t >= 0 && t < this._rawCount)) return NaN;
		var n = this._chunks[e];
		return n ? n[t] : NaN;
	}, e.prototype.getSum = function(e) {
		var t = this._chunks[e], n = 0;
		if (t) for (var r = 0, i = this.count(); r < i; r++) {
			var a = this.get(e, r);
			isNaN(a) || (n += a);
		}
		return n;
	}, e.prototype.getMedian = function(e) {
		var t = [];
		this.each([e], function(e) {
			isNaN(e) || t.push(e);
		}), Sp(t);
		var n = this.count();
		return n === 0 ? 0 : n % 2 == 1 ? t[(n - 1) / 2] : (t[n / 2] + t[n / 2 - 1]) / 2;
	}, e.prototype.indexOfRawIndex = function(e) {
		if (e >= this._rawCount || e < 0) return -1;
		if (!this._indices) return e;
		var t = this._indices, n = t[e];
		if (n != null && n < this._count && n === e) return e;
		for (var r = 0, i = this._count - 1; r <= i;) {
			var a = (r + i) / 2 | 0;
			if (t[a] < e) r = a + 1;
			else if (t[a] > e) i = a - 1;
			else return a;
		}
		return -1;
	}, e.prototype.getIndices = function() {
		var e, t = this._indices;
		if (t) {
			var n = t.constructor, r = this._count;
			if (n === Array) {
				e = new n(r);
				for (var i = 0; i < r; i++) e[i] = t[i];
			} else e = new n(t.buffer, 0, r);
		} else {
			var n = eE(this._rawCount);
			e = new n(this.count());
			for (var i = 0; i < e.length; i++) e[i] = i;
		}
		return e;
	}, e.prototype.filter = function(e, t) {
		if (!this._count) return this;
		for (var n = this.clone(), r = n.count(), i = new (eE(n._rawCount))(r), a = [], o = e.length, s = 0, c = e[0], l = n._chunks, u = 0; u < r; u++) {
			var d = void 0, f = n.getRawIndex(u);
			if (o === 0) d = t(u);
			else if (o === 1) {
				var p = l[c][f];
				d = t(p, u);
			} else {
				for (var m = 0; m < o; m++) a[m] = l[e[m]][f];
				a[m] = u, d = t.apply(null, a);
			}
			d && (i[s++] = f);
		}
		return s < r && (n._indices = i), n._count = s, n._extent = [], n._updateGetRawIdx(), n;
	}, e.prototype.selectRange = function(e) {
		var t = this.clone(), n = t._count;
		if (!n) return this;
		var r = Ms(e), i = r.length;
		if (!i) return this;
		var a = t.count(), o = new (eE(t._rawCount))(a), s = 0, c = r[0], l = e[c][0], u = e[c][1], d = t._chunks, f = !1;
		if (!t._indices) {
			var p = 0;
			if (i === 1) {
				for (var m = d[r[0]], h = 0; h < n; h++) {
					var g = m[h];
					(g >= l && g <= u || isNaN(g)) && (o[s++] = p), p++;
				}
				f = !0;
			} else if (i === 2) {
				for (var m = d[r[0]], _ = d[r[1]], v = e[r[1]][0], y = e[r[1]][1], h = 0; h < n; h++) {
					var g = m[h], b = _[h];
					(g >= l && g <= u || isNaN(g)) && (b >= v && b <= y || isNaN(b)) && (o[s++] = p), p++;
				}
				f = !0;
			}
		}
		if (!f) {
			if (i === 1) for (var h = 0; h < a; h++) {
				var x = t.getRawIndex(h), g = d[r[0]][x];
				(g >= l && g <= u || isNaN(g)) && (o[s++] = x);
			}
			else for (var h = 0; h < a; h++) {
				for (var S = !0, x = t.getRawIndex(h), C = 0; C < i; C++) {
					var w = r[C], g = d[w][x];
					(g < e[w][0] || g > e[w][1]) && (S = !1);
				}
				S && (o[s++] = t.getRawIndex(h));
			}
		}
		return s < a && (t._indices = o), t._count = s, t._extent = [], t._updateGetRawIdx(), t;
	}, e.prototype.map = function(e, t) {
		var n = this.clone(e);
		return this._updateDims(n, e, t), n;
	}, e.prototype.modify = function(e, t) {
		this._updateDims(this, e, t);
	}, e.prototype._updateDims = function(e, t, n) {
		for (var r = e._chunks, i = [], a = t.length, o = e.count(), s = [], c = e._rawExtent, l = 0; l < t.length; l++) c[t[l]] = Om();
		for (var u = 0; u < o; u++) {
			for (var d = e.getRawIndex(u), f = 0; f < a; f++) s[f] = r[t[f]][d];
			s[a] = u;
			var p = n && n.apply(null, s);
			if (p != null) {
				typeof p != "object" && (i[0] = p, p = i);
				for (var l = 0; l < p.length; l++) {
					var m = t[l], h = p[l], g = c[m], _ = r[m];
					_ && (_[d] = h), h < g[0] && (g[0] = h), h > g[1] && (g[1] = h);
				}
			}
		}
	}, e.prototype.lttbDownSample = function(e, t) {
		var n = this.clone([e], !0), r = n._chunks[e], i = this.count(), a = 0, o = Math.floor(1 / t), s = this.getRawIndex(0), c, l, u, d = new (eE(this._rawCount))(Math.min((Math.ceil(i / o) + 2) * 2, i));
		d[a++] = s;
		for (var f = 1; f < i - 1; f += o) {
			for (var p = Math.min(f + o, i - 1), m = Math.min(f + o * 2, i), h = (m + p) / 2, g = 0, _ = p; _ < m; _++) {
				var v = this.getRawIndex(_), y = r[v];
				isNaN(y) || (g += y);
			}
			g /= m - p;
			var b = f, x = Math.min(f + o, i), S = f - 1, C = r[s];
			c = -1, u = b;
			for (var w = -1, T = 0, _ = b; _ < x; _++) {
				var v = this.getRawIndex(_), y = r[v];
				isNaN(y) ? (T++, w < 0 && (w = v)) : (l = Math.abs((S - h) * (y - C) - (S - _) * (g - C)), l > c && (c = l, u = v));
			}
			T > 0 && T < x - b && (d[a++] = Math.min(w, u), u = Math.max(w, u)), d[a++] = u, s = u;
		}
		return d[a++] = this.getRawIndex(i - 1), n._count = a, n._indices = d, n.getRawIndex = this._getRawIdx, n;
	}, e.prototype.minmaxDownSample = function(e, t) {
		for (var n = this.clone([e], !0), r = n._chunks, i = Math.floor(1 / t), a = r[e], o = this.count(), s = new (eE(this._rawCount))(Math.ceil(o / i) * 2), c = 0, l = 0; l < o; l += i) {
			var u = l, d = a[this.getRawIndex(u)], f = l, p = a[this.getRawIndex(f)], m = i;
			l + i > o && (m = o - l);
			for (var h = 0; h < m; h++) {
				var g = a[this.getRawIndex(l + h)];
				g < d && (d = g, u = l + h), g > p && (p = g, f = l + h);
			}
			var _ = this.getRawIndex(u), v = this.getRawIndex(f);
			u < f ? (s[c++] = _, s[c++] = v) : (s[c++] = v, s[c++] = _);
		}
		return n._count = c, n._indices = s, n._updateGetRawIdx(), n;
	}, e.prototype.downSample = function(e, t, n, r) {
		for (var i = this.clone([e], !0), a = i._chunks, o = [], s = Math.floor(1 / t), c = a[e], l = this.count(), u = i._rawExtent[e] = Om(), d = new (eE(this._rawCount))(Math.ceil(l / s)), f = 0, p = 0; p < l; p += s) {
			s > l - p && (s = l - p, o.length = s);
			for (var m = 0; m < s; m++) {
				var h = this.getRawIndex(p + m);
				o[m] = c[h];
			}
			var g = n(o), _ = this.getRawIndex(Math.min(p + r(o, g) || 0, l - 1));
			c[_] = g, g < u[0] && (u[0] = g), g > u[1] && (u[1] = g), d[f++] = _;
		}
		return i._count = f, i._indices = d, i._updateGetRawIdx(), i;
	}, e.prototype.each = function(e, t) {
		if (this._count) for (var n = e.length, r = this._chunks, i = 0, a = this.count(); i < a; i++) {
			var o = this.getRawIndex(i);
			switch (n) {
				case 0:
					t(i);
					break;
				case 1:
					t(r[e[0]][o], i);
					break;
				case 2:
					t(r[e[0]][o], r[e[1]][o], i);
					break;
				default:
					for (var s = 0, c = []; s < n; s++) c[s] = r[e[s]][o];
					c[s] = i, t.apply(null, c);
			}
		}
	}, e.prototype.getDataExtent = function(e, t) {
		var n = this._chunks[e], r = Om();
		if (!n) return r;
		var i = this.count();
		if (!this._indices && !t) return this._rawExtent[e].slice();
		var a = this._extent, o = a[e] || (a[e] = {}), s = FT(t), c = s.key, l = o[c];
		if (l) return l.slice();
		for (var u = r[0], d = r[1], f = 0; f < i; f++) {
			var p = n[this.getRawIndex(f)];
			(!t || IT(s, p)) && (p < u && (u = p), p > d && (d = p));
		}
		return o[c] = [u, d];
	}, e.prototype.getRawDataItem = function(e) {
		var t = this.getRawIndex(e);
		if (this._provider.persistent) return this._provider.getItem(t);
		for (var n = [], r = this._chunks, i = 0; i < r.length; i++) n.push(r[i][t]);
		return n;
	}, e.prototype.clone = function(t, n) {
		var r = new e(), i = this._chunks, a = t && ks(t, function(e, t) {
			return e[t] = !0, e;
		}, {});
		if (a) for (var o = 0; o < i.length; o++) r._chunks[o] = a[o] ? tE(i[o]) : i[o];
		else r._chunks = i;
		return this._copyCommonProps(r), n || (r._indices = this._cloneIndices()), r._updateGetRawIdx(), r;
	}, e.prototype._copyCommonProps = function(e) {
		e._count = this._count, e._rawCount = this._rawCount, e._provider = this._provider, e._dimensions = this._dimensions, e._extent = xs(this._extent), e._rawExtent = xs(this._rawExtent);
	}, e.prototype._cloneIndices = function() {
		if (this._indices) {
			var e = this._indices.constructor, t = void 0;
			if (e === Array) {
				var n = this._indices.length;
				t = new e(n);
				for (var r = 0; r < n; r++) t[r] = this._indices[r];
			} else t = new e(this._indices);
			return t;
		}
		return null;
	}, e.prototype._getRawIdxIdentity = function(e) {
		return e;
	}, e.prototype._getRawIdx = function(e) {
		return e < this._count && e >= 0 ? this._indices[e] : -1;
	}, e.prototype._updateGetRawIdx = function() {
		this.getRawIndex = this._indices ? this._getRawIdx : this._getRawIdxIdentity;
	}, e.internalField = function() {
		function e(e, t, n, r) {
			return MT(e[r], this._dimensions[r]);
		}
		$T = {
			arrayRows: e,
			objectRows: function(e, t, n, r) {
				return MT(e[t], this._dimensions[r]);
			},
			keyedColumns: e,
			original: function(e, t, n, r) {
				var i = e && (e.value == null ? e : e.value);
				return MT(i instanceof Array ? i[r] : i, this._dimensions[r]);
			},
			typedArray: function(e, t, n, r) {
				return e[r];
			}
		};
	}(), e;
}(), iE = function() {
	function e(e) {
		this._sourceList = [], this._storeList = [], this._upstreamSignList = [], this._versionSignBase = 0, this._dirty = !0, this._sourceHost = e;
	}
	return e.prototype.dirty = function() {
		this._setLocalSource([], []), this._storeList = [], this._dirty = !0;
	}, e.prototype._setLocalSource = function(e, t) {
		this._sourceList = e, this._upstreamSignList = t, this._versionSignBase++, this._versionSignBase > 9e10 && (this._versionSignBase = 0);
	}, e.prototype._getVersionSign = function() {
		return this._sourceHost.uid + "_" + this._versionSignBase;
	}, e.prototype.prepareSource = function() {
		this._isDirty() && (this._createSource(), this._dirty = !1);
	}, e.prototype._createSource = function() {
		this._setLocalSource([], []);
		var e = this._sourceHost, t = this._getUpstreamSourceManagers(), n = !!t.length, r, i;
		if (aE(e)) {
			var a = e, o = void 0, s = void 0, c = void 0;
			if (n) {
				var l = t[0];
				l.prepareSource(), c = l.getSource(), o = c.data, s = c.sourceFormat, i = [l._getVersionSign()];
			} else o = a.get("data", !0), s = zs(o) ? P_ : A_, i = [];
			var u = this._getSourceMetaRawOption() || {}, d = c && c.metaRawOption || {}, f = Y(u.seriesLayoutBy, d.seriesLayoutBy) || null, p = Y(u.sourceHeader, d.sourceHeader), m = Y(u.dimensions, d.dimensions);
			r = f !== d.seriesLayoutBy || !!p != !!d.sourceHeader || m ? [Qw(o, {
				seriesLayoutBy: f,
				sourceHeader: p,
				dimensions: m
			}, s)] : [];
		} else {
			var h = e;
			if (n) {
				var g = this._applyTransform(t);
				r = g.sourceList, i = g.upstreamSignList;
			} else r = [Qw(h.get("source", !0), this._getSourceMetaRawOption(), null)], i = [];
		}
		this._setLocalSource(r, i);
	}, e.prototype._applyTransform = function(e) {
		var t = this._sourceHost, n = t.get("transform", !0), r = t.get("fromTransformResult", !0);
		r != null && e.length !== 1 && oE("");
		var i, a = [], o = [];
		return U(e, function(e) {
			e.prepareSource();
			var t = e.getSource(r || 0);
			r != null && !t && oE(""), a.push(t), o.push(e._getVersionSign());
		}), n ? i = GT(n, a, { datasetIndex: t.componentIndex }) : r != null && (i = [eT(a[0])]), {
			sourceList: i,
			upstreamSignList: o
		};
	}, e.prototype._isDirty = function() {
		if (this._dirty) return !0;
		for (var e = this._getUpstreamSourceManagers(), t = 0; t < e.length; t++) {
			var n = e[t];
			if (n._isDirty() || this._upstreamSignList[t] !== n._getVersionSign()) return !0;
		}
	}, e.prototype.getSource = function(e) {
		e ||= 0;
		var t = this._sourceList[e];
		if (!t) {
			var n = this._getUpstreamSourceManagers();
			return n[0] && n[0].getSource(e);
		}
		return t;
	}, e.prototype.getSharedDataStore = function(e) {
		var t = e.makeStoreSchema();
		return this._innerGetDataStore(t.dimensions, e.source, t.hash);
	}, e.prototype._innerGetDataStore = function(e, t, n) {
		var r = 0, i = this._storeList, a = i[r];
		a ||= i[r] = {};
		var o = a[n];
		if (!o) {
			var s = this._getUpstreamSourceManagers()[0];
			aE(this._sourceHost) && s ? o = s._innerGetDataStore(e, t, n) : (o = new rE(), o.initData(new pT(t, e.length), e)), a[n] = o;
		}
		return o;
	}, e.prototype._getUpstreamSourceManagers = function() {
		var e = this._sourceHost;
		if (aE(e)) {
			var t = qC(e);
			return t ? [t.getSourceManager()] : [];
		}
		return W(JC(e), function(e) {
			return e.getSourceManager();
		});
	}, e.prototype._getSourceMetaRawOption = function() {
		var e = this._sourceHost, t, n, r;
		if (aE(e)) t = e.get("seriesLayoutBy", !0), n = e.get("sourceHeader", !0), r = e.get("dimensions", !0);
		else if (!this._getUpstreamSourceManagers().length) {
			var i = e;
			t = i.get("seriesLayoutBy", !0), n = i.get("sourceHeader", !0), r = i.get("dimensions", !0);
		}
		return {
			seriesLayoutBy: t,
			sourceHeader: n,
			dimensions: r
		};
	}, e;
}();
function aE(e) {
	return e.mainType === "series";
}
function oE(e) {
	throw Error(e);
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/tooltip/tooltipMarkup.js
var sE = "line-height:1";
function cE(e) {
	var t = e.lineHeight;
	return t == null ? sE : "line-height:" + Hc(t + "") + "px";
}
function lE(e, t) {
	var n = e.color || Q.color.tertiary, r = e.fontSize || 12, i = e.fontWeight || "400", a = e.color || Q.color.secondary, o = e.fontSize || 14, s = e.fontWeight || "900";
	return t === "html" ? {
		nameStyle: "font-size:" + Hc(r + "") + "px;color:" + Hc(n) + ";font-weight:" + Hc(i + ""),
		valueStyle: "font-size:" + Hc(o + "") + "px;color:" + Hc(a) + ";font-weight:" + Hc(s + "")
	} : {
		nameStyle: {
			fontSize: r,
			fill: n,
			fontWeight: i
		},
		valueStyle: {
			fontSize: o,
			fill: a,
			fontWeight: s
		}
	};
}
var uE = [
	0,
	10,
	20,
	30
], dE = [
	"",
	"\n",
	"\n\n",
	"\n\n\n"
];
function fE(e, t) {
	return t.type = e, t;
}
function pE(e) {
	return e.type === "section";
}
function mE(e) {
	return pE(e) ? gE : _E;
}
function hE(e) {
	if (pE(e)) {
		var t = 0, n = e.blocks.length, r = n > 1 || n > 0 && !e.noHeader;
		return U(e.blocks, function(e) {
			var n = hE(e);
			n >= t && (t = n + +(r && (!n || pE(e) && !e.noHeader)));
		}), t;
	}
	return 0;
}
function gE(e, t, n, r) {
	var i = t.noHeader, a = yE(hE(t)), o = [], s = t.blocks || [];
	Js(!s || G(s)), s ||= [];
	var c = e.orderMode;
	if (t.sortBlocks && c) {
		s = s.slice();
		var l = {
			valueAsc: "asc",
			valueDesc: "desc"
		};
		if (oc(l, c)) {
			var u = new PT(l[c], null);
			s.sort(function(e, t) {
				return u.evaluate(e.sortParam, t.sortParam);
			});
		} else c === "seriesDesc" && s.reverse();
	}
	U(s, function(n, i) {
		var s = t.valueFormatter, c = mE(n)(s ? H(H({}, e), { valueFormatter: s }) : e, n, i > 0 ? a.html : 0, r);
		c != null && o.push(c);
	});
	var d = e.renderMode === "richText" ? o.join(a.richText) : bE(r, o.join(""), i ? n : a.html);
	if (i) return d;
	var f = eC(t.header, "ordinal", e.useUTC), p = lE(r, e.renderMode).nameStyle, m = cE(r);
	return e.renderMode === "richText" ? CE(e, f, p) + a.richText + d : bE(r, "<div style=\"" + p + ";" + m + ";\">" + Hc(f) + "</div>" + d, n);
}
function _E(e, t, n, r) {
	var i = e.renderMode, a = t.noName, o = t.noValue, s = !t.markerType, c = t.name, l = e.useUTC, u = t.valueFormatter || e.valueFormatter || function(e) {
		return e = G(e) ? e : [e], W(e, function(e, t) {
			return eC(e, G(p) ? p[t] : p, l);
		});
	};
	if (!(a && o)) {
		var d = s ? "" : e.markupStyleCreator.makeTooltipMarker(t.markerType, t.markerColor || Q.color.secondary, i), f = a ? "" : eC(c, "ordinal", l), p = t.valueType, m = o ? [] : u(t.value, t.rawDataIndex), h = !s || !a, g = !s && a, _ = lE(r, i), v = _.nameStyle, y = _.valueStyle;
		return i === "richText" ? (s ? "" : d) + (a ? "" : CE(e, f, v)) + (o ? "" : wE(e, m, h, g, y)) : bE(r, (s ? "" : d) + (a ? "" : xE(f, !s, v)) + (o ? "" : SE(m, h, g, y)), n);
	}
}
function vE(e, t, n, r, i, a) {
	if (e) return mE(e)({
		useUTC: i,
		renderMode: n,
		orderMode: r,
		markupStyleCreator: t,
		valueFormatter: e.valueFormatter
	}, e, 0, a);
}
function yE(e) {
	return {
		html: uE[e],
		richText: dE[e]
	};
}
function bE(e, t, n) {
	var r = "<div style=\"clear:both\"></div>", i = "margin: " + n + "px 0 0", a = cE(e);
	return "<div style=\"" + i + ";" + a + ";\">" + t + r + "</div>";
}
function xE(e, t, n) {
	var r = t ? "margin-left:2px" : "";
	return "<span style=\"" + n + ";" + r + "\">" + Hc(e) + "</span>";
}
function SE(e, t, n, r) {
	var i = t ? "float:right;margin-left:" + (n ? "10px" : "20px") : "";
	return e = G(e) ? e : [e], "<span style=\"" + i + ";" + r + "\">" + W(e, function(e) {
		return Hc(e);
	}).join("&nbsp;&nbsp;") + "</span>";
}
function CE(e, t, n) {
	return e.markupStyleCreator.wrapRichTextStyle(t, n);
}
function wE(e, t, n, r, i) {
	var a = [i], o = r ? 10 : 20;
	return n && a.push({
		padding: [
			0,
			0,
			0,
			o
		],
		align: "right"
	}), e.markupStyleCreator.wrapRichTextStyle(G(t) ? t.join("  ") : t, a);
}
function TE(e, t) {
	var n = e.getData().getItemVisual(t, "style")[e.visualDrawType];
	return aC(n);
}
function EE(e, t) {
	return e.get("padding") ?? (t === "richText" ? [8, 10] : 10);
}
var DE = function() {
	function e() {
		this.richTextStyles = {}, this._nextStyleNameId = Rp();
	}
	return e.prototype._generateStyleName = function() {
		return "__EC_aUTo_" + this._nextStyleNameId++;
	}, e.prototype.makeTooltipMarker = function(e, t, n) {
		var r = n === "richText" ? this._generateStyleName() : null, i = iC({
			color: t,
			type: e,
			renderMode: n,
			markerId: r
		});
		return q(i) ? i : (this.richTextStyles[r] = i.style, i.content);
	}, e.prototype.wrapRichTextStyle = function(e, t) {
		var n = {};
		G(t) ? U(t, function(e) {
			return H(n, e);
		}) : H(n, t);
		var r = this._generateStyleName();
		return this.richTextStyles[r] = n, "{" + r + "|" + e + "}";
	}, e;
}();
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/tooltip/seriesFormatTooltip.js
function OE(e) {
	var t = e.series, n = e.dataIndex, r = e.multipleSeries, i = t.getData(), a = i.mapDimensionsAll("defaultedTooltip"), o = a.length, s = t.getRawValue(n), c = G(s), l = TE(t, n), u, d, f, p;
	if (o > 1 || c && !o) {
		var m = kE(s, t, n, a, l);
		u = m.inlineValues, d = m.inlineValueTypes, f = m.blocks, p = m.inlineValues[0];
	} else if (o) {
		var h = i.getDimensionInfo(a[0]);
		p = u = TT(i, n, a[0]), d = h.type;
	} else p = u = c ? s[0] : s;
	var g = fm(t), _ = g && t.name || "", v = i.getName(n), y = r ? _ : v;
	return fE("section", {
		header: _,
		noHeader: r || !g,
		sortParam: p,
		blocks: [fE("nameValue", {
			markerType: "item",
			markerColor: l,
			name: y,
			noName: !Ys(y),
			value: u,
			valueType: d,
			rawDataIndex: i.getRawIndex(n)
		})].concat(f || [])
	});
}
function kE(e, t, n, r, i) {
	var a = t.getData(), o = ks(e, function(e, t, n) {
		var r = a.getDimensionInfo(n);
		return e ||= r && r.tooltip !== !1 && r.displayName != null;
	}, !1), s = [], c = [], l = [];
	r.length ? U(r, function(e) {
		u(TT(a, n, e), e);
	}) : U(e, u);
	function u(e, t) {
		var n = a.getDimensionInfo(t);
		n && n.otherDims.tooltip !== !1 && (o ? l.push(fE("nameValue", {
			markerType: "subItem",
			markerColor: i,
			name: n.displayName,
			value: e,
			valueType: n.type
		})) : (s.push(e), c.push(n.type)));
	}
	return {
		inlineValues: s,
		inlineValueTypes: c,
		blocks: l
	};
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/model/Series.js
var AE = _m();
function jE(e, t) {
	return e.getName(t) || e.getId(t);
}
var ME = function(e) {
	V(t, e);
	function t() {
		var t = e !== null && e.apply(this, arguments) || this;
		return t._selectedDataIndicesMap = {}, t;
	}
	return t.prototype.init = function(e, t, n) {
		this.seriesIndex = this.componentIndex, this.dataTask = kT({
			count: FE,
			reset: IE
		}), this.dataTask.context = { model: this }, this.mergeDefaultAndTheme(e, n), (AE(this).sourceManager = new iE(this)).prepareSource();
		var r = this.getInitialData(e, n);
		RE(r, this), this.dataTask.context.data = r, AE(this).dataBeforeProcessed = r, NE(this), this._initSelectedMapFromData(r);
	}, t.prototype.mergeDefaultAndTheme = function(e, t) {
		var n = DC(this), r = n ? kC(e) : {}, i = this.subType;
		MC.hasClass(i) && (i += "Series"), Ss(e, t.getTheme().get(this.subType)), Ss(e, this.getDefaultOption()), Qp(e, "label", ["show"]), this.fillDataTextStyle(e.data), n && OC(e, r, n);
	}, t.prototype.mergeOption = function(e, t) {
		e = Ss(this.option, e, !0), this.fillDataTextStyle(e.data);
		var n = DC(this);
		n && OC(this.option, e, n);
		var r = AE(this).sourceManager;
		r.dirty(), r.prepareSource();
		var i = this.getInitialData(e, t);
		RE(i, this), this.dataTask.dirty(), this.dataTask.context.data = i, AE(this).dataBeforeProcessed = i, NE(this), this._initSelectedMapFromData(i);
	}, t.prototype.fillDataTextStyle = function(e) {
		if (e && !zs(e)) for (var t = ["show"], n = 0; n < e.length; n++) e[n] && e[n].label && Qp(e[n], "label", t);
	}, t.prototype.getInitialData = function(e, t) {}, t.prototype.appendData = function(e) {
		this.getRawData().appendData(e.data);
	}, t.prototype.getData = function(e) {
		var t = BE(this);
		if (t) {
			var n = t.context.data;
			return e == null || !n.getLinkedData ? n : n.getLinkedData(e);
		}
		return AE(this).data;
	}, t.prototype.getAllData = function() {
		var e = this.getData();
		return e && e.getLinkedDataAll ? e.getLinkedDataAll() : [{ data: e }];
	}, t.prototype.setData = function(e) {
		var t = BE(this);
		if (t) {
			var n = t.context;
			n.outputData = e, t !== this.dataTask && (n.data = e);
		}
		AE(this).data = e;
	}, t.prototype.getEncode = function() {
		var e = this.get("encode", !0);
		if (e) return X(e);
	}, t.prototype.getSourceManager = function() {
		return AE(this).sourceManager;
	}, t.prototype.getSource = function() {
		return this.getSourceManager().getSource();
	}, t.prototype.getRawData = function() {
		return AE(this).dataBeforeProcessed;
	}, t.prototype.getColorBy = function() {
		return this.get("colorBy") || "series";
	}, t.prototype.isColorBySeries = function() {
		return this.getColorBy() === "series";
	}, t.prototype.getBaseAxis = function() {
		var e = this.coordinateSystem;
		return e && e.getBaseAxis && e.getBaseAxis();
	}, t.prototype.indicesOfNearest = function(e, t, n, r) {
		var i = this.getData(), a = this.coordinateSystem, o = a && a.getAxis(e);
		if (!a || !o) return [];
		var s = o.dataToCoord(n);
		r ??= Infinity;
		for (var c = [], l = Infinity, u = -1, d = 0, f = i.getDimensionIndex(t), p = i.getStore(), m = 0, h = p.count(); m < h; m++) {
			var g = p.get(f, m), _ = s - o.dataToCoord(g), v = Math.abs(_);
			v <= r && ((v < l || v === l && _ >= 0 && u < 0) && (l = v, u = _, d = 0), _ === u && (c[d++] = m));
		}
		return c.length = d, c;
	}, t.prototype.formatTooltip = function(e, t, n) {
		return OE({
			series: this,
			dataIndex: e,
			multipleSeries: t
		});
	}, t.prototype.isAnimationEnabled = function() {
		var e = this.ecModel;
		if (Zo.node && !(e && e.ssr)) return !1;
		var t = this.getShallow("animation");
		return t && this.getData().count() > this.getShallow("animationThreshold") && (t = !1), !!t;
	}, t.prototype.restoreData = function() {
		this.dataTask.dirty();
	}, t.prototype.getColorFromPalette = function(e, t, n) {
		var r = this.ecModel, i = tw.prototype.getColorFromPalette.call(this, e, t, n);
		return i ||= r.getColorFromPalette(e, t, n), i;
	}, t.prototype.coordDimToDataDim = function(e) {
		return this.getRawData().mapDimensionsAll(e);
	}, t.prototype.getProgressive = function() {
		return this.get("progressive");
	}, t.prototype.getProgressiveThreshold = function() {
		return this.get("progressiveThreshold");
	}, t.prototype.select = function(e, t) {
		this._innerSelect(this.getData(t), e);
	}, t.prototype.unselect = function(e, t) {
		var n = this.option.selectedMap;
		if (n) {
			var r = this.option.selectedMode, i = this.getData(t);
			if (r === "series" || n === "all") this.option.selectedMap = {}, this._selectedDataIndicesMap = {};
			else for (var a = 0; a < e.length; a++) {
				var o = e[a], s = jE(i, o);
				n[s] = !1, this._selectedDataIndicesMap[s] = -1;
			}
		}
	}, t.prototype.toggleSelect = function(e, t) {
		for (var n = [], r = 0; r < e.length; r++) n[0] = e[r], this.isSelected(e[r], t) ? this.unselect(n, t) : this.select(n, t);
	}, t.prototype.getSelectedDataIndices = function() {
		if (this.option.selectedMap === "all") return [].slice.call(this.getData().getIndices());
		for (var e = this._selectedDataIndicesMap, t = Ms(e), n = [], r = 0; r < t.length; r++) {
			var i = e[t[r]];
			i >= 0 && n.push(i);
		}
		return n;
	}, t.prototype.isSelected = function(e, t) {
		var n = this.option.selectedMap;
		if (!n) return !1;
		var r = this.getData(t);
		return (n === "all" || n[jE(r, e)]) && !r.getItemModel(e).get(["select", "disabled"]);
	}, t.prototype.isUniversalTransitionEnabled = function() {
		if (this.__universalTransitionEnabled) return !0;
		var e = this.option.universalTransition;
		return e ? e === !0 || e && e.enabled : !1;
	}, t.prototype._innerSelect = function(e, t) {
		var n, r, i = this.option, a = i.selectedMode, o = t.length;
		if (a && o) {
			if (a === "series") i.selectedMap = "all";
			else if (a === "multiple") {
				J(i.selectedMap) || (i.selectedMap = {});
				for (var s = i.selectedMap, c = 0; c < o; c++) {
					var l = t[c], u = jE(e, l);
					s[u] = !0, this._selectedDataIndicesMap[u] = e.getRawIndex(l);
				}
			} else if (a === "single" || a === !0) {
				var d = t[o - 1], u = jE(e, d);
				i.selectedMap = (n = {}, n[u] = !0, n), this._selectedDataIndicesMap = (r = {}, r[u] = e.getRawIndex(d), r);
			}
		}
	}, t.prototype._initSelectedMapFromData = function(e) {
		if (!this.option.selectedMap) {
			var t = [];
			e.hasItemOption && e.each(function(n) {
				var r = e.getRawDataItem(n);
				r && r.selected && t.push(n);
			}), t.length > 0 && this._innerSelect(e, t);
		}
	}, t.registerClass = function(e) {
		return MC.registerClass(e);
	}, t.protoInitialize = function() {
		var e = t.prototype;
		e.type = "series.__base__", e.seriesIndex = 0, e.ignoreStyleOnData = !1, e.hasSymbolVisual = !1, e.defaultSymbol = "circle", e.visualStyleAccessPath = "itemStyle", e.visualDrawType = "fill";
	}(), t;
}(MC);
Ds(ME, DT), Ds(ME, tw), eh(ME, MC);
function NE(e) {
	var t = e.name;
	fm(e) || (e.name = PE(e) || t);
}
function PE(e) {
	var t = e.getRawData(), n = t.mapDimensionsAll("seriesName"), r = [];
	return U(n, function(e) {
		var n = t.getDimensionInfo(e);
		n.displayName && r.push(n.displayName);
	}), r.join(" ");
}
function FE(e) {
	return e.model.getRawData().count();
}
function IE(e) {
	var t = e.model;
	return t.setData(t.getRawData().cloneShallow()), LE;
}
function LE(e, t) {
	t.outputData && e.end > t.outputData.count() && t.model.getRawData().cloneShallow(t.outputData);
}
function RE(e, t) {
	U(rc(e.CHANGABLE_METHODS, e.DOWNSAMPLE_METHODS), function(n) {
		e.wrapMethod(n, Fs(zE, t));
	});
}
function zE(e, t) {
	var n = BE(e);
	return n && n.setOutputEnd((t || this).count()), t;
}
function BE(e) {
	var t = (e.ecModel || {}).scheduler, n = t && t.getPipeline(e.uid);
	if (n) {
		var r = n.currentTask;
		if (r) {
			var i = r.agentStubMap;
			i && (r = i.get(e.uid));
		}
		return r;
	}
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/view/Component.js
var VE = function() {
	function e() {
		this.group = new Jf(), this.uid = Jx("viewComponent");
	}
	return e.prototype.init = function(e, t) {}, e.prototype.render = function(e, t, n, r) {}, e.prototype.dispose = function(e, t) {}, e.prototype.updateView = function(e, t, n, r) {}, e.prototype.updateLayout = function(e, t, n, r) {}, e.prototype.updateVisual = function(e, t, n, r) {}, e.prototype.toggleBlurSeries = function(e, t, n) {}, e.prototype.eachRendered = function(e) {
		var t = this.group;
		t && t.traverse(e);
	}, e;
}();
Qm(VE), ah(VE);
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/helper/createRenderPlanner.js
function HE() {
	var e = _m();
	return function(t) {
		var n = e(t), r = t.pipelineContext, i = !!n.large, a = !!n.progressiveRender, o = n.large = !!(r && r.large), s = n.progressiveRender = !!(r && r.progressiveRender);
		return (i !== o || a !== s) && "reset";
	};
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/view/Chart.js
var UE = _m(), WE = HE(), GE = function() {
	function e() {
		this.group = new Jf(), this.uid = Jx("viewChart"), this.renderTask = kT({
			plan: JE,
			reset: YE
		}), this.renderTask.context = { view: this };
	}
	return e.prototype.init = function(e, t) {}, e.prototype.render = function(e, t, n, r) {}, e.prototype.highlight = function(e, t, n, r) {
		var i = e.getData(r && r.dataType);
		i && qE(i, r, "emphasis");
	}, e.prototype.downplay = function(e, t, n, r) {
		var i = e.getData(r && r.dataType);
		i && qE(i, r, "normal");
	}, e.prototype.remove = function(e, t) {
		this.group.removeAll();
	}, e.prototype.dispose = function(e, t) {}, e.prototype.updateView = function(e, t, n, r) {
		this.render(e, t, n, r);
	}, e.prototype.updateVisual = function(e, t, n, r) {
		this.render(e, t, n, r);
	}, e.prototype.eachRendered = function(e) {
		ax(this.group, e);
	}, e.markUpdateMethod = function(e, t) {
		UE(e).updateMethod = t;
	}, e.protoInitialize = function() {
		var t = e.prototype;
		t.type = "chart";
	}(), e;
}();
function KE(e, t, n) {
	e && Hv(e) && (t === "emphasis" ? _v : vv)(e, n);
}
function qE(e, t, n) {
	var r = gm(e, t), i = t && t.highlightKey != null ? Uv(t.highlightKey) : null;
	r == null ? e.eachItemGraphicEl(function(e) {
		KE(e, n, i);
	}) : U(Zp(r), function(t) {
		KE(e.getItemGraphicEl(t), n, i);
	});
}
Qm(GE, ["dispose"]), ah(GE);
function JE(e) {
	return WE(e.model);
}
function YE(e) {
	var t = e.model, n = e.ecModel, r = e.api, i = e.payload, a = t.pipelineContext.progressiveRender, o = e.view, s = i && UE(i).updateMethod, c = a ? "incrementalPrepareRender" : s && o[s] ? s : "render";
	return c !== "render" && o[c](t, n, r, i), XE[c];
}
var XE = {
	incrementalPrepareRender: { progress: function(e, t) {
		t.view.incrementalRender(e, t.model, t.ecModel, t.api, t.payload);
	} },
	render: {
		forceFirstProgress: !0,
		progress: function(e, t) {
			t.view.render(t.model, t.ecModel, t.api, t.payload);
		}
	}
}, ZE = "\0__throttleOriginMethod", QE = "\0__throttleRate", $E = "\0__throttleType";
function eD(e, t, n) {
	var r, i = 0, a = 0, o = null, s, c, l, u;
	t ||= 0;
	function d() {
		a = (/* @__PURE__ */ new Date()).getTime(), o = null, e.apply(c, l || []);
	}
	var f = function() {
		var e = [...arguments];
		r = (/* @__PURE__ */ new Date()).getTime(), c = this, l = e;
		var f = u || t, p = u || n;
		u = null, s = r - (p ? i : a) - f, clearTimeout(o), p ? o = setTimeout(d, f) : s >= 0 ? d() : o = setTimeout(d, -s), i = r;
	};
	return f.clear = function() {
		o &&= (clearTimeout(o), null);
	}, f.debounceNextCall = function(e) {
		u = e;
	}, f;
}
function tD(e, t, n, r) {
	var i = e[t];
	if (i) {
		var a = i[ZE] || i, o = i[$E];
		if (i[QE] !== n || o !== r) {
			if (n == null || !r) return e[t] = a;
			i = e[t] = eD(a, n, r === "debounce"), i[ZE] = a, i[$E] = r, i[QE] = n;
		}
		return i;
	}
}
function nD(e, t) {
	var n = e[t];
	n && n[ZE] && (n.clear && n.clear(), e[t] = n[ZE]);
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/visual/style.js
var rD = _m(), iD = {
	itemStyle: oh(Ux, !0),
	lineStyle: oh(Bx, !0)
}, aD = {
	lineStyle: "stroke",
	itemStyle: "fill"
};
function oD(e, t) {
	return e.visualStyleMapper || iD[t] || (console.warn("Unknown style type '" + t + "'."), iD.itemStyle);
}
function sD(e, t) {
	return e.visualDrawType || aD[t] || (console.warn("Unknown style type '" + t + "'."), "fill");
}
var cD = {
	createOnAllSeries: !0,
	performRawSeries: !0,
	reset: function(e, t) {
		var n = e.getData(), r = e.visualStyleAccessPath || "itemStyle", i = e.getModel(r), a = oD(e, r)(i), o = i.getShallow("decal");
		o && (n.setVisual("decal", o), o.dirty = !0);
		var s = sD(e, r), c = a[s], l = K(c) ? c : null, u = a.fill === "auto" || a.stroke === "auto";
		if (!a[s] || l || u) {
			var d = e.getColorFromPalette(e.name, null, t.getSeriesCount());
			a[s] || (a[s] = d, n.setVisual("colorFromPalette", !0)), a.fill = a.fill === "auto" || K(a.fill) ? d : a.fill, a.stroke = a.stroke === "auto" || K(a.stroke) ? d : a.stroke;
		}
		if (n.setVisual("style", a), n.setVisual("drawType", s), !t.isSeriesFiltered(e) && l) return n.setVisual("colorFromPalette", !1), { dataEach: function(t, n) {
			var r = e.getDataParams(n), i = H({}, a);
			i[s] = l(r), t.setItemVisual(n, "style", i);
		} };
	}
}, lD = new Kx(), uD = {
	createOnAllSeries: !0,
	reset: function(e, t) {
		if (!e.ignoreStyleOnData) {
			var n = e.getData(), r = e.visualStyleAccessPath || "itemStyle", i = oD(e, r), a = n.getVisual("drawType");
			return { dataEach: n.hasItemOption ? function(e, t) {
				var n = e.getRawDataItem(t);
				if (n && n[r]) {
					lD.option = n[r];
					var o = i(lD);
					H(e.ensureUniqueItemVisual(t, "style"), o), lD.option.decal && (e.setItemVisual(t, "decal", lD.option.decal), lD.option.decal.dirty = !0), a in o && e.setItemVisual(t, "colorFromPalette", !1);
				}
			} : null };
		}
	}
}, dD = {
	performRawSeries: !0,
	overallReset: function(e) {
		var t = X();
		e.eachSeries(function(e) {
			if (!e.isColorBySeries()) {
				var n = e.type + "-" + e.getColorBy();
				rD(e).scope = t.get(n) || t.set(n, {});
			}
		}), e.eachSeries(function(e) {
			if (!e.isColorBySeries()) {
				var t = e.getRawData(), n = {}, r = e.getData(), i = rD(e).scope, a = sD(e, e.visualStyleAccessPath || "itemStyle");
				r.each(function(e) {
					var t = r.getRawIndex(e);
					n[t] = e;
				}), t.each(function(o) {
					var s = n[o];
					if (r.getItemVisual(s, "colorFromPalette")) {
						var c = r.ensureUniqueItemVisual(s, "style"), l = t.getName(o) || o + "", u = t.count();
						c[a] = e.getColorFromPalette(l, i, u);
					}
				});
			}
		});
	}
}, fD = Math.PI;
function pD(e, t) {
	t ||= {}, ws(t, {
		text: "loading",
		textColor: Q.color.primary,
		fontSize: 12,
		fontWeight: "normal",
		fontStyle: "normal",
		fontFamily: "sans-serif",
		maskColor: "rgba(255,255,255,0.8)",
		showSpinner: !0,
		color: Q.color.theme[0],
		spinnerRadius: 10,
		lineWidth: 5,
		zlevel: 0
	});
	var n = new Jf(), r = new c_({
		style: { fill: t.maskColor },
		zlevel: t.zlevel,
		z: 1e4
	});
	n.add(r);
	var i = new p_({
		style: {
			text: t.text,
			fill: t.textColor,
			fontSize: t.fontSize,
			fontWeight: t.fontWeight,
			fontStyle: t.fontStyle,
			fontFamily: t.fontFamily
		},
		zlevel: t.zlevel,
		z: 10001
	}), a = new c_({
		style: { fill: "none" },
		textContent: i,
		textConfig: {
			position: "right",
			distance: 10
		},
		zlevel: t.zlevel,
		z: 10001
	});
	n.add(a);
	var o;
	return t.showSpinner && (o = new Qy({
		shape: {
			startAngle: -fD / 2,
			endAngle: -fD / 2 + .1,
			r: t.spinnerRadius
		},
		style: {
			stroke: t.color,
			lineCap: "round",
			lineWidth: t.lineWidth
		},
		zlevel: t.zlevel,
		z: 10001
	}), o.animateShape(!0).when(1e3, { endAngle: fD * 3 / 2 }).start("circularInOut"), o.animateShape(!0).when(1e3, { startAngle: fD * 3 / 2 }).delay(300).start("circularInOut"), n.add(o)), n.resize = function() {
		var n = i.getBoundingRect().width, s = t.showSpinner ? t.spinnerRadius : 0, c = (e.getWidth() - s * 2 - (t.showSpinner && n ? 10 : 0) - n) / 2 - (t.showSpinner && n ? 0 : 5 + n / 2) + (t.showSpinner ? 0 : n / 2) + (n ? 0 : s), l = e.getHeight() / 2;
		t.showSpinner && o.setShape({
			cx: c,
			cy: l
		}), a.setShape({
			x: c - s,
			y: l - s,
			width: s * 2,
			height: s * 2
		}), r.setShape({
			x: 0,
			y: 0,
			width: e.getWidth(),
			height: e.getHeight()
		});
	}, n.resize(), n;
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/core/Scheduler.js
var mD = function() {
	function e(e, t, n, r) {
		this._stageTaskMap = X(), this.ecInstance = e, this.api = t, n = this._dataProcessorHandlers = n.slice(), r = this._visualHandlers = r.slice(), this._allHandlers = n.concat(r);
	}
	return e.prototype.restoreData = function(e, t) {
		e.restoreData(t), this._stageTaskMap.each(function(e) {
			var t = e.overallTask;
			t && t.dirty();
		});
	}, e.prototype.getPerformArgs = function(e, t) {
		if (e.__pipeline) {
			var n = this._pipelineMap.get(e.__pipeline.id), r = n.context, i = !t && n.progressiveEnabled && (!r || r.progressiveRender) && e.__idxInPipeline > n.blockIndex ? n.step : null, a = r && r.modDataCount;
			return {
				step: i,
				modBy: a == null ? null : Math.ceil(a / i),
				modDataCount: a
			};
		}
	}, e.prototype.getPipeline = function(e) {
		return this._pipelineMap.get(e);
	}, e.prototype.updateStreamModes = function(e, t) {
		var n = this._pipelineMap.get(e.uid);
		e.pipelineContext = n.context = e.__preparePipelineContext ? e.__preparePipelineContext(t, n) : Um(e, t, n);
	}, e.prototype.restorePipelines = function(e, t) {
		var n = this, r = n._pipelineMap = X();
		t.eachSeries(function(t) {
			var i = e.painter.type === "canvas" && t.getProgressive(), a = t.uid;
			r.set(a, {
				id: a,
				head: null,
				tail: null,
				threshold: t.getProgressiveThreshold(),
				progressiveEnabled: i && !(t.preventIncremental && t.preventIncremental()),
				blockIndex: -1,
				step: Math.round(i || 700),
				count: 0
			}), n._pipe(t, t.dataTask);
		});
	}, e.prototype.prepareStageTasks = function() {
		var e = this._stageTaskMap, t = this.api.getModel(), n = this.api;
		U(this._allHandlers, function(r) {
			var i = e.get(r.uid) || e.set(r.uid, {});
			Js(!(r.reset && r.overallReset), ""), r.reset && this._createSeriesStageTask(r, i, t, n), r.overallReset && this._createOverallStageTask(r, i, t, n);
		}, this);
	}, e.prototype.prepareView = function(e, t, n, r) {
		var i = e.renderTask, a = i.context;
		a.model = t, a.ecModel = n, a.api = r, i.__block = !e.incrementalPrepareRender, this._pipe(t, i);
	}, e.prototype.performDataProcessorTasks = function(e, t) {
		this._performStageTasks(this._dataProcessorHandlers, e, t, { block: !0 });
	}, e.prototype.performVisualTasks = function(e, t, n) {
		this._performStageTasks(this._visualHandlers, e, t, n);
	}, e.prototype._performStageTasks = function(e, t, n, r) {
		r ||= {};
		var i = !1, a = this;
		U(e, function(e, s) {
			if (!(r.visualType && r.visualType !== e.visualType)) {
				var c = a._stageTaskMap.get(e.uid), l = c.seriesTaskMap, u = c.overallTask;
				if (u) {
					var d, f = u.agentStubMap;
					f.each(function(e) {
						o(r, e) && (e.dirty(), d = !0);
					}), d && u.dirty(), a.updatePayload(u, n);
					var p = a.getPerformArgs(u, r.block);
					f.each(function(e) {
						e.perform(p);
					}), u.perform(p) && (i = !0);
				} else l && l.each(function(s, c) {
					o(r, s) && s.dirty();
					var l = a.getPerformArgs(s, r.block);
					l.skip = !e.performRawSeries && t.isSeriesFiltered(s.context.model), a.updatePayload(s, n), s.perform(l) && (i = !0);
				});
			}
		});
		function o(e, t) {
			return e.setDirty && (!e.dirtyMap || e.dirtyMap.get(t.__pipeline.id));
		}
		this.unfinished = i || this.unfinished;
	}, e.prototype.performSeriesTasks = function(e) {
		var t;
		e.eachSeries(function(e) {
			t = e.dataTask.perform() || t;
		}), this.unfinished = t || this.unfinished;
	}, e.prototype.plan = function() {
		this._pipelineMap.each(function(e) {
			var t = e.tail;
			do {
				if (t.__block) {
					e.blockIndex = t.__idxInPipeline;
					break;
				}
				t = t.getUpstream();
			} while (t);
		});
	}, e.prototype.updatePayload = function(e, t) {
		t !== "remain" && (e.context.payload = t);
	}, e.prototype._createSeriesStageTask = function(e, t, n, r) {
		var i = this, a = t.seriesTaskMap, o = t.seriesTaskMap = X(), s = e.seriesType, c = e.getTargetSeries;
		e.createOnAllSeries ? n.eachRawSeries(l) : s ? n.eachRawSeriesByType(s, l) : c && c(n, r).each(l);
		function l(t) {
			var s = t.uid, c = o.set(s, a && a.get(s) || kT({
				plan: yD,
				reset: bD,
				count: CD
			}));
			c.context = {
				model: t,
				ecModel: n,
				api: r,
				useClearVisual: e.isVisual && !e.isLayout,
				plan: e.plan,
				reset: e.reset,
				scheduler: i
			}, i._pipe(t, c);
		}
	}, e.prototype._createOverallStageTask = function(e, t, n, r) {
		var i = this, a = t.overallTask = t.overallTask || kT({ reset: hD });
		a.context = {
			ecModel: n,
			api: r,
			overallReset: e.overallReset,
			scheduler: i
		};
		var o = a.agentStubMap, s = a.agentStubMap = X(), c = e.seriesType, l = e.getTargetSeries, u = e.dirtyOnOverallProgress, d = !1;
		Js(!e.createOnAllSeries, ""), c ? n.eachRawSeriesByType(c, f) : l ? l(n, r).each(f) : U(n.getSeries(), f);
		function f(e) {
			var t = e.uid, n = s.set(t, o && o.get(t) || (d = !0, kT({
				reset: gD,
				onDirty: vD
			})));
			n.context = {
				model: e,
				dirtyOnOverallProgress: u
			}, n.agent = a, n.__block = u, i._pipe(e, n);
		}
		d && a.dirty();
	}, e.prototype._pipe = function(e, t) {
		var n = e.uid, r = this._pipelineMap.get(n);
		!r.head && (r.head = t), r.tail && r.tail.pipe(t), r.tail = t, t.__idxInPipeline = r.count++, t.__pipeline = r;
	}, e.wrapStageHandler = function(e, t) {
		return K(e) && (e = {
			overallReset: e,
			seriesType: wD(e)
		}), e.uid = Jx("stageHandler"), t && (e.visualType = t), e;
	}, e;
}();
function hD(e) {
	e.overallReset(e.ecModel, e.api, e.payload);
}
function gD(e) {
	return e.dirtyOnOverallProgress && _D;
}
function _D() {
	this.agent.dirty(), this.getDownstream().dirty();
}
function vD() {
	this.agent && this.agent.dirty();
}
function yD(e) {
	return e.plan ? e.plan(e.model, e.ecModel, e.api, e.payload) : null;
}
function bD(e) {
	e.useClearVisual && e.data.clearAllVisual();
	var t = e.resetDefines = Zp(e.reset(e.model, e.ecModel, e.api, e.payload));
	return t.length > 1 ? W(t, function(e, t) {
		return SD(t);
	}) : xD;
}
var xD = SD(0);
function SD(e) {
	return function(t, n) {
		var r = n.data, i = n.resetDefines[e];
		if (i && i.dataEach) for (var a = t.start; a < t.end; a++) i.dataEach(r, a);
		else i && i.progress && i.progress(t, r);
	};
}
function CD(e) {
	return e.data.count();
}
function wD(e) {
	DD = null;
	try {
		e(TD, ED);
	} catch {}
	return DD;
}
var TD = {}, ED = {}, DD;
OD(TD, dw), OD(ED, R_), TD.eachSeriesByType = TD.eachRawSeriesByType = function(e) {
	DD = e;
}, TD.eachComponent = function(e) {
	e.mainType === "series" && e.subType && (DD = e.subType);
};
function OD(e, t) {
	for (var n in t.prototype) e[n] = sc;
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/theme/dark.js
var $ = Q.darkColor, kD = $.background, AD = function() {
	return {
		axisLine: { lineStyle: { color: $.axisLine } },
		splitLine: { lineStyle: { color: $.axisSplitLine } },
		splitArea: { areaStyle: { color: [$.backgroundTint, $.backgroundTransparent] } },
		minorSplitLine: { lineStyle: { color: $.axisMinorSplitLine } },
		axisLabel: { color: $.axisLabel },
		axisName: {}
	};
}, jD = {
	label: { color: $.secondary },
	itemStyle: { borderColor: $.borderTint },
	dividerLineStyle: { color: $.border }
}, MD = {
	darkMode: !0,
	color: $.theme,
	backgroundColor: kD,
	axisPointer: {
		lineStyle: { color: $.border },
		crossStyle: { color: $.borderShade },
		label: { color: $.tertiary }
	},
	legend: {
		textStyle: { color: $.secondary },
		pageTextStyle: { color: $.tertiary }
	},
	textStyle: { color: $.secondary },
	title: {
		textStyle: { color: $.primary },
		subtextStyle: { color: $.quaternary }
	},
	toolbox: {
		iconStyle: { borderColor: $.accent50 },
		feature: { dataView: {
			backgroundColor: kD,
			textColor: $.primary,
			textareaColor: $.background,
			textareaBorderColor: $.border,
			buttonColor: $.accent50,
			buttonTextColor: $.neutral00
		} }
	},
	tooltip: {
		backgroundColor: $.neutral20,
		defaultBorderColor: $.border,
		textStyle: { color: $.tertiary }
	},
	dataZoom: {
		borderColor: $.accent10,
		textStyle: { color: $.tertiary },
		brushStyle: { color: $.backgroundTint },
		handleStyle: {
			color: $.neutral00,
			borderColor: $.accent20
		},
		moveHandleStyle: { color: $.accent40 },
		emphasis: { handleStyle: { borderColor: $.accent50 } },
		dataBackground: {
			lineStyle: { color: $.accent30 },
			areaStyle: { color: $.accent20 }
		},
		selectedDataBackground: {
			lineStyle: { color: $.accent50 },
			areaStyle: { color: $.accent30 }
		}
	},
	visualMap: {
		textStyle: { color: $.secondary },
		handleStyle: { borderColor: $.neutral30 }
	},
	timeline: {
		lineStyle: { color: $.accent10 },
		label: { color: $.tertiary },
		controlStyle: {
			color: $.accent30,
			borderColor: $.accent30
		}
	},
	calendar: {
		itemStyle: {
			color: $.neutral00,
			borderColor: $.neutral20
		},
		dayLabel: { color: $.tertiary },
		monthLabel: { color: $.secondary },
		yearLabel: { color: $.secondary }
	},
	matrix: {
		x: jD,
		y: jD,
		backgroundColor: { borderColor: $.axisLine },
		body: { itemStyle: { borderColor: $.borderTint } }
	},
	timeAxis: AD(),
	logAxis: AD(),
	valueAxis: AD(),
	categoryAxis: AD(),
	line: { symbol: "circle" },
	graph: { color: $.theme },
	gauge: {
		title: { color: $.secondary },
		axisLine: { lineStyle: { color: [[1, $.neutral05]] } },
		axisLabel: { color: $.axisLabel },
		detail: { color: $.primary }
	},
	candlestick: { itemStyle: {
		color: "#f64e56",
		color0: "#54ea92",
		borderColor: "#f64e56",
		borderColor0: "#54ea92"
	} },
	funnel: { itemStyle: { borderColor: $.background } },
	radar: function() {
		var e = AD();
		return e.axisName = { color: $.axisLabel }, e.axisLine.lineStyle.color = $.neutral20, e;
	}(),
	treemap: { breadcrumb: {
		itemStyle: {
			color: $.neutral20,
			textStyle: { color: $.secondary }
		},
		emphasis: { itemStyle: { color: $.neutral30 } }
	} },
	sunburst: { itemStyle: { borderColor: $.background } },
	map: {
		itemStyle: {
			borderColor: $.border,
			areaColor: $.neutral10
		},
		label: { color: $.tertiary },
		emphasis: {
			label: { color: $.primary },
			itemStyle: { areaColor: $.highlight }
		},
		select: {
			label: { color: $.primary },
			itemStyle: { areaColor: $.highlight }
		}
	},
	geo: {
		itemStyle: {
			borderColor: $.border,
			areaColor: $.neutral10
		},
		emphasis: {
			label: { color: $.primary },
			itemStyle: { areaColor: $.highlight }
		},
		select: {
			label: { color: $.primary },
			itemStyle: { color: $.highlight }
		}
	}
};
MD.categoryAxis.splitLine.show = !1;
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/ECEventProcessor.js
var ND = function() {
	function e() {}
	return e.prototype.normalizeQuery = function(e) {
		var t = {}, n = {}, r = {};
		if (q(e)) {
			var i = Ym(e);
			t.mainType = i.main || null, t.subType = i.sub || null;
		} else {
			var a = [
				"Index",
				"Name",
				"Id"
			], o = {
				name: 1,
				dataIndex: 1,
				dataType: 1
			};
			U(e, function(e, i) {
				for (var s = !1, c = 0; c < a.length; c++) {
					var l = a[c], u = i.lastIndexOf(l);
					if (u > 0 && u === i.length - l.length) {
						var d = i.slice(0, u);
						d !== "data" && (t.mainType = d, t[l.toLowerCase()] = e, s = !0);
					}
				}
				o.hasOwnProperty(i) && (n[i] = e, s = !0), s || (r[i] = e);
			});
		}
		return {
			cptQuery: t,
			dataQuery: n,
			otherQuery: r
		};
	}, e.prototype.filter = function(e, t) {
		var n = this.eventInfo;
		if (!n) return !0;
		var r = n.targetEl, i = n.packedEvent, a = n.model, o = n.view;
		if (!a || !o) return !0;
		var s = t.cptQuery, c = t.dataQuery;
		return l(s, a, "mainType") && l(s, a, "subType") && l(s, a, "index", "componentIndex") && l(s, a, "name") && l(s, a, "id") && l(c, i, "name") && l(c, i, "dataIndex") && l(c, i, "dataType") && (!o.filterForExposedEvent || o.filterForExposedEvent(e, t.otherQuery, r, i));
		function l(e, t, n, r) {
			return e[n] == null || t[r || n] === e[n];
		}
	}, e.prototype.afterTrigger = function() {
		this.eventInfo = null;
	}, e;
}(), PD = [
	"symbol",
	"symbolSize",
	"symbolRotate",
	"symbolOffset"
], FD = PD.concat(["symbolKeepAspect"]), ID = {
	createOnAllSeries: !0,
	performRawSeries: !0,
	reset: function(e, t) {
		var n = e.getData();
		if (e.legendIcon && n.setVisual("legendIcon", e.legendIcon), !e.hasSymbolVisual) return;
		for (var r = {}, i = {}, a = !1, o = 0; o < PD.length; o++) {
			var s = PD[o], c = e.get(s);
			K(c) ? (a = !0, i[s] = c) : r[s] = c;
		}
		if (r.symbol = r.symbol || e.defaultSymbol, n.setVisual(H({
			legendIcon: e.legendIcon || r.symbol,
			symbolKeepAspect: e.get("symbolKeepAspect")
		}, r)), t.isSeriesFiltered(e)) return;
		var l = Ms(i);
		function u(t, n) {
			for (var r = e.getRawValue(n), a = e.getDataParams(n), o = 0; o < l.length; o++) {
				var s = l[o];
				t.setItemVisual(n, s, i[s](r, a));
			}
		}
		return { dataEach: a ? u : null };
	}
}, LD = {
	createOnAllSeries: !0,
	performRawSeries: !0,
	reset: function(e, t) {
		if (!e.hasSymbolVisual || t.isSeriesFiltered(e)) return;
		var n = e.getData();
		function r(e, t) {
			for (var n = e.getItemModel(t), r = 0; r < FD.length; r++) {
				var i = FD[r], a = n.getShallow(i, !0);
				a != null && e.setItemVisual(t, i, a);
			}
		}
		return { dataEach: n.hasItemOption ? r : null };
	}
};
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/visual/helper.js
function RD(e, t, n) {
	switch (n) {
		case "color": return e.getItemVisual(t, "style")[e.getVisual("drawType")];
		case "opacity": return e.getItemVisual(t, "style").opacity;
		case "symbol":
		case "symbolSize":
		case "liftZ": return e.getItemVisual(t, n);
	}
}
function zD(e, t) {
	switch (t) {
		case "color": return e.getVisual("style")[e.getVisual("drawType")];
		case "opacity": return e.getVisual("style").opacity;
		case "symbol":
		case "symbolSize":
		case "liftZ": return e.getVisual(t);
	}
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/legacy/dataSelectAction.js
function BD(e, t) {
	function n(t, n) {
		var r = [];
		return t.eachComponent({
			mainType: "series",
			subType: e,
			query: n
		}, function(e) {
			r.push(e.seriesIndex);
		}), r;
	}
	U([
		[e + "ToggleSelect", "toggleSelect"],
		[e + "Select", "select"],
		[e + "UnSelect", "unselect"]
	], function(e) {
		t(e[0], function(t, r, i) {
			t = H({}, t), i.dispatchAction(H(t, {
				type: e[1],
				seriesIndex: n(r, t)
			}));
		});
	});
}
function VD(e, t, n, r, i) {
	var a = e + t;
	n.isSilent(a) || r.eachComponent({
		mainType: "series",
		subType: "pie"
	}, function(e) {
		for (var t = e.seriesIndex, r = e.option.selectedMap, o = i.selected, s = 0; s < o.length; s++) if (o[s].seriesIndex === t) {
			var c = e.getData(), l = gm(c, i.fromActionPayload);
			n.trigger(a, {
				type: a,
				seriesId: e.id,
				name: G(l) ? c.getName(l[0]) : c.getName(l),
				selected: q(r) ? r : H({}, r)
			});
		}
	});
}
function HD(e, t, n) {
	e.on("selectchanged", function(e) {
		var r = n.getModel();
		e.isFromClick ? (VD("map", "selectchanged", t, r, e), VD("pie", "selectchanged", t, r, e)) : e.fromAction === "select" ? (VD("map", "selected", t, r, e), VD("pie", "selected", t, r, e)) : e.fromAction === "unselect" && (VD("map", "unselected", t, r, e), VD("pie", "unselected", t, r, e));
	});
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/event.js
function UD(e, t, n) {
	for (var r; e && !(t(e) && (r = e, n));) e = e.__hostTarget || e.parent;
	return r;
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/core/lifecycle.js
var WD = new Oc(), GD = {};
function KD(e, t) {
	GD[e] = t;
}
function qD(e) {
	return GD[e];
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/custom/customSeriesRegister.js
var JD = {};
function YD(e, t) {
	JD[e] = t;
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/cycleCache.js
var XD = _m();
function ZD(e) {
	XD(e).prepare = {};
}
function QD(e) {
	XD(e).fullUpdate = {};
}
function $D(e) {
	return XD(e).prepare;
}
function eO(e) {
	return XD(e).fullUpdate;
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/core/WeakMap.js
var tO = Math.round(Math.random() * 9), nO = typeof Object.defineProperty == "function", rO = function() {
	function e() {
		this._id = "__ec_inner_" + tO++;
	}
	return e.prototype.get = function(e) {
		return this._guard(e)[this._id];
	}, e.prototype.set = function(e, t) {
		var n = this._guard(e);
		return nO ? Object.defineProperty(n, this._id, {
			value: t,
			enumerable: !1,
			configurable: !0
		}) : n[this._id] = t, this;
	}, e.prototype.delete = function(e) {
		return this.has(e) ? (delete this._guard(e)[this._id], !0) : !1;
	}, e.prototype.has = function(e) {
		return !!this._guard(e)[this._id];
	}, e.prototype._guard = function(e) {
		if (e !== Object(e)) throw TypeError("Value of WeakMap is not a non-null object.");
		return e;
	}, e;
}(), iO = Jg.extend({
	type: "triangle",
	shape: {
		cx: 0,
		cy: 0,
		width: 0,
		height: 0
	},
	buildPath: function(e, t) {
		var n = t.cx, r = t.cy, i = t.width / 2, a = t.height / 2;
		e.moveTo(n, r - a), e.lineTo(n + i, r + a), e.lineTo(n - i, r + a), e.closePath();
	}
}), aO = {
	line: Ky,
	rect: c_,
	roundRect: c_,
	square: c_,
	circle: gy,
	diamond: Jg.extend({
		type: "diamond",
		shape: {
			cx: 0,
			cy: 0,
			width: 0,
			height: 0
		},
		buildPath: function(e, t) {
			var n = t.cx, r = t.cy, i = t.width / 2, a = t.height / 2;
			e.moveTo(n, r - a), e.lineTo(n + i, r), e.lineTo(n, r + a), e.lineTo(n - i, r), e.closePath();
		}
	}),
	pin: Jg.extend({
		type: "pin",
		shape: {
			x: 0,
			y: 0,
			width: 0,
			height: 0
		},
		buildPath: function(e, t) {
			var n = t.x, r = t.y, i = t.width / 5 * 3, a = Math.max(i, t.height), o = i / 2, s = o * o / (a - o), c = r - a + o + s, l = Math.asin(s / o), u = Math.cos(l) * o, d = Math.sin(l), f = Math.cos(l), p = o * .6, m = o * .7;
			e.moveTo(n - u, c + s), e.arc(n, c, o, Math.PI - l, Math.PI * 2 + l), e.bezierCurveTo(n + u - d * p, c + s + f * p, n, r - m, n, r), e.bezierCurveTo(n, r - m, n - u + d * p, c + s + f * p, n - u, c + s), e.closePath();
		}
	}),
	arrow: Jg.extend({
		type: "arrow",
		shape: {
			x: 0,
			y: 0,
			width: 0,
			height: 0
		},
		buildPath: function(e, t) {
			var n = t.height, r = t.width, i = t.x, a = t.y, o = r / 3 * 2;
			e.moveTo(i, a), e.lineTo(i + o, a + n), e.lineTo(i, a + n / 4 * 3), e.lineTo(i - o, a + n), e.lineTo(i, a), e.closePath();
		}
	}),
	triangle: iO
}, oO = {
	line: function(e, t, n, r, i) {
		i.x1 = e, i.y1 = t + r / 2, i.x2 = e + n, i.y2 = t + r / 2;
	},
	rect: function(e, t, n, r, i) {
		i.x = e, i.y = t, i.width = n, i.height = r;
	},
	roundRect: function(e, t, n, r, i) {
		i.x = e, i.y = t, i.width = n, i.height = r, i.r = Math.min(n, r) / 4;
	},
	square: function(e, t, n, r, i) {
		var a = Math.min(n, r);
		i.x = e, i.y = t, i.width = a, i.height = a;
	},
	circle: function(e, t, n, r, i) {
		i.cx = e + n / 2, i.cy = t + r / 2, i.r = Math.min(n, r) / 2;
	},
	diamond: function(e, t, n, r, i) {
		i.cx = e + n / 2, i.cy = t + r / 2, i.width = n, i.height = r;
	},
	pin: function(e, t, n, r, i) {
		i.x = e + n / 2, i.y = t + r / 2, i.width = n, i.height = r;
	},
	arrow: function(e, t, n, r, i) {
		i.x = e + n / 2, i.y = t + r / 2, i.width = n, i.height = r;
	},
	triangle: function(e, t, n, r, i) {
		i.cx = e + n / 2, i.cy = t + r / 2, i.width = n, i.height = r;
	}
}, sO = {};
U(aO, function(e, t) {
	sO[t] = new e();
});
var cO = Jg.extend({
	type: "symbol",
	shape: {
		symbolType: "",
		x: 0,
		y: 0,
		width: 0,
		height: 0
	},
	calculateTextPosition: function(e, t, n) {
		var r = Af(e, t, n), i = this.shape;
		return i && i.symbolType === "pin" && t.position === "inside" && (r.y = n.y + n.height * .4), r;
	},
	buildPath: function(e, t, n) {
		var r = t.symbolType;
		if (r !== "none") {
			var i = sO[r];
			i ||= (r = "rect", sO[r]), oO[r](t.x, t.y, t.width, t.height, i.shape), i.buildPath(e, i.shape, n);
		}
	}
});
function lO(e, t) {
	if (this.type !== "image") {
		var n = this.style;
		this.__isEmptyBrush ? (n.stroke = e, n.fill = t || Q.color.neutral00, n.lineWidth = 2) : this.shape.symbolType === "line" ? n.stroke = e : n.fill = e, this.markRedraw();
	}
}
function uO(e, t, n, r, i, a, o) {
	var s = e.indexOf("empty") === 0;
	s && (e = e.substr(5, 1).toLowerCase() + e.substr(6));
	var c = e.indexOf("image://") === 0 ? Pb(e.slice(8), new Z(t, n, r, i), o ? "center" : "cover") : e.indexOf("path://") === 0 ? Nb(e.slice(7), {}, new Z(t, n, r, i), o ? "center" : "cover") : new cO({ shape: {
		symbolType: e,
		x: t,
		y: n,
		width: r,
		height: i
	} });
	return c.__isEmptyBrush = s, c.setColor = lO, a && c.setColor(a), c;
}
function dO(e) {
	return G(e) || (e = [+e, +e]), [e[0] || 0, e[1] || 0];
}
function fO(e, t) {
	if (e != null) return G(e) || (e = [e, e]), [_p(e[0], t[0]) || 0, _p(Y(e[1], e[0]), t[1]) || 0];
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/canvas/helper.js
function pO(e) {
	return isFinite(e);
}
function mO(e, t, n) {
	var r = t.x == null ? 0 : t.x, i = t.x2 == null ? 1 : t.x2, a = t.y == null ? 0 : t.y, o = t.y2 == null ? 0 : t.y2;
	return t.global || (r = r * n.width + n.x, i = i * n.width + n.x, a = a * n.height + n.y, o = o * n.height + n.y), r = pO(r) ? r : 0, i = pO(i) ? i : 1, a = pO(a) ? a : 0, o = pO(o) ? o : 0, e.createLinearGradient(r, a, i, o);
}
function hO(e, t, n) {
	var r = n.width, i = n.height, a = Math.min(r, i), o = t.x == null ? .5 : t.x, s = t.y == null ? .5 : t.y, c = t.r == null ? .5 : t.r;
	return t.global || (o = o * r + n.x, s = s * i + n.y, c *= a), o = pO(o) ? o : .5, s = pO(s) ? s : .5, c = c >= 0 && pO(c) ? c : .5, e.createRadialGradient(o, s, 0, o, s, c);
}
function gO(e, t, n) {
	for (var r = t.type === "radial" ? hO(e, t, n) : mO(e, t, n), i = t.colorStops, a = 0; a < i.length; a++) r.addColorStop(i[a].offset, i[a].color);
	return r;
}
function _O(e, t) {
	if (e === t || !e && !t) return !1;
	if (!e || !t || e.length !== t.length) return !0;
	for (var n = 0; n < e.length; n++) if (e[n] !== t[n]) return !0;
	return !1;
}
function vO(e) {
	return parseInt(e, 10);
}
function yO(e, t, n) {
	var r = ["width", "height"][t], i = ["clientWidth", "clientHeight"][t], a = ["paddingLeft", "paddingTop"][t], o = ["paddingRight", "paddingBottom"][t];
	if (n[r] != null && n[r] !== "auto") return parseFloat(n[r]);
	var s = document.defaultView.getComputedStyle(e);
	return (e[i] || vO(s[r]) || vO(e.style[r])) - (vO(s[a]) || 0) - (vO(s[o]) || 0) || 0;
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/canvas/dashStyle.js
function bO(e, t) {
	return !e || e === "solid" || !(t > 0) ? null : e === "dashed" ? [4 * t, 2 * t] : e === "dotted" ? [t] : Ls(e) ? [e] : G(e) ? e : null;
}
function xO(e) {
	var t = e.style, n = t.lineDash && t.lineWidth > 0 && bO(t.lineDash, t.lineWidth), r = t.lineDashOffset;
	if (n) {
		var i = t.strokeNoScale && e.getLineScale ? e.getLineScale() : 1;
		i && i !== 1 && (n = W(n, function(e) {
			return e / i;
		}), r /= i);
	}
	return [n, r];
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/canvas/graphic.js
var SO = new Cg(!0);
function CO(e) {
	var t = e.stroke;
	return !(t == null || t === "none" || !(e.lineWidth > 0));
}
function wO(e) {
	return typeof e == "string" && e !== "none";
}
function TO(e) {
	var t = e.fill;
	return t != null && t !== "none";
}
function EO(e, t) {
	if (t.fillOpacity != null && t.fillOpacity !== 1) {
		var n = e.globalAlpha;
		e.globalAlpha = t.fillOpacity * t.opacity, e.fill(), e.globalAlpha = n;
	} else e.fill();
}
function DO(e, t) {
	if (t.strokeOpacity != null && t.strokeOpacity !== 1) {
		var n = e.globalAlpha;
		e.globalAlpha = t.strokeOpacity * t.opacity, e.stroke(), e.globalAlpha = n;
	} else e.stroke();
}
function OO(e, t, n) {
	var r = dh(t.image, t.__image, n);
	if (ph(r)) {
		var i = e.createPattern(r, t.repeat || "repeat");
		if (typeof DOMMatrix == "function" && i && i.setTransform) {
			var a = new DOMMatrix();
			a.translateSelf(t.x || 0, t.y || 0), a.rotateSelf(0, 0, (t.rotation || 0) * cc), a.scaleSelf(t.scaleX || 1, t.scaleY || 1), i.setTransform(a);
		}
		return i;
	}
}
function kO(e, t, n, r, i) {
	var a, o = CO(n), s = TO(n), c = n.strokePercent, l = c < 1, u = !t.path;
	(!t.silent || l) && u && t.createPathProxy();
	var d = t.path || SO, f = t.__dirty;
	if (!r) {
		var p = n.fill, m = n.stroke, h = s && !!p.colorStops, g = o && !!m.colorStops, _ = s && !!p.image, v = o && !!m.image, y = void 0, b = void 0, x = void 0, S = void 0, C = void 0;
		(h || g) && (C = t.getBoundingRect()), h && (y = f ? gO(e, p, C) : t.__canvasFillGradient, t.__canvasFillGradient = y), g && (b = f ? gO(e, m, C) : t.__canvasStrokeGradient, t.__canvasStrokeGradient = b), _ && (x = f || !t.__canvasFillPattern ? OO(e, p, t) : t.__canvasFillPattern, t.__canvasFillPattern = x), v && (S = f || !t.__canvasStrokePattern ? OO(e, m, t) : t.__canvasStrokePattern, t.__canvasStrokePattern = S), h ? e.fillStyle = y : _ && (x ? e.fillStyle = x : s = !1), g ? e.strokeStyle = b : v && (S ? e.strokeStyle = S : o = !1);
	}
	var w = t.getGlobalScale();
	d.setScale(w[0], w[1], t.segmentIgnoreThreshold);
	var T, E;
	e.setLineDash && n.lineDash && (a = xO(t), T = a[0], E = a[1]);
	var D = !0;
	(u || f & 4) && (d.setDPR(e.dpr), l ? d.setContext(null) : (d.setContext(e), D = !1), d.reset(), t.buildPath(d, t.shape, r), d.toStatic(), t.pathUpdated()), D && d.rebuildPath(e, l ? c : 1), T && (e.setLineDash(T), e.lineDashOffset = E), r ? (i.batchFill = s, i.batchStroke = o) : n.strokeFirst ? (o && DO(e, n), s && EO(e, n)) : (s && EO(e, n), o && DO(e, n)), T && e.setLineDash([]);
}
function AO(e, t, n) {
	var r = t.__image = dh(n.image, t.__image, t, t.onload);
	if (r && ph(r)) {
		var i = n.x || 0, a = n.y || 0, o = t.getWidth(), s = t.getHeight(), c = r.width / r.height;
		if (o == null && s != null ? o = s * c : s == null && o != null ? s = o / c : o == null && s == null && (o = r.width, s = r.height), n.sWidth && n.sHeight) {
			var l = n.sx || 0, u = n.sy || 0;
			e.drawImage(r, l, u, n.sWidth, n.sHeight, i, a, o, s);
		} else if (n.sx && n.sy) {
			var l = n.sx, u = n.sy, d = o - l, f = s - u;
			e.drawImage(r, l, u, d, f, i, a, o, s);
		} else e.drawImage(r, i, a, o, s);
	}
}
function jO(e, t, n) {
	var r, i = n.text;
	if (i != null && (i += ""), i) {
		e.font = n.font || "12px sans-serif", e.textAlign = n.textAlign, e.textBaseline = n.textBaseline;
		var a = void 0, o = void 0;
		e.setLineDash && n.lineDash && (r = xO(t), a = r[0], o = r[1]), a && (e.setLineDash(a), e.lineDashOffset = o), n.strokeFirst ? (CO(n) && e.strokeText(i, n.x, n.y), TO(n) && e.fillText(i, n.x, n.y)) : (TO(n) && e.fillText(i, n.x, n.y), CO(n) && e.strokeText(i, n.x, n.y)), a && e.setLineDash([]);
	}
}
var MO = [
	"shadowBlur",
	"shadowOffsetX",
	"shadowOffsetY"
], NO = [
	["lineCap", "butt"],
	["lineJoin", "miter"],
	["miterLimit", 10]
];
function PO(e, t, n, r, i) {
	var a = !1;
	if (!r && (n ||= {}, t === n)) return !1;
	if (r || t.opacity !== n.opacity) {
		GO(e, i), a = !0;
		var o = Math.max(Math.min(t.opacity, 1), 0);
		e.globalAlpha = isNaN(o) ? Lh.opacity : o;
	}
	(r || t.blend !== n.blend) && (a ||= (GO(e, i), !0), e.globalCompositeOperation = t.blend || Lh.blend);
	for (var s = 0; s < MO.length; s++) {
		var c = MO[s];
		(r || t[c] !== n[c]) && (a ||= (GO(e, i), !0), e[c] = e.dpr * (t[c] || 0));
	}
	return (r || t.shadowColor !== n.shadowColor) && (a ||= (GO(e, i), !0), e.shadowColor = t.shadowColor || Lh.shadowColor), a;
}
function FO(e, t, n, r, i) {
	var a = t.style, o = r ? null : n && n.style || {};
	if (a === o) return !1;
	var s = PO(e, a, o, r, i);
	if ((r || a.fill !== o.fill) && (s ||= (GO(e, i), !0), wO(a.fill) && (e.fillStyle = a.fill)), (r || a.stroke !== o.stroke) && (s ||= (GO(e, i), !0), wO(a.stroke) && (e.strokeStyle = a.stroke)), (r || a.opacity !== o.opacity) && (s ||= (GO(e, i), !0), e.globalAlpha = a.opacity == null ? 1 : a.opacity), t.hasStroke()) {
		var c = a.lineWidth / (a.strokeNoScale && t.getLineScale ? t.getLineScale() : 1);
		e.lineWidth !== c && (s ||= (GO(e, i), !0), e.lineWidth = c);
	}
	for (var l = 0; l < NO.length; l++) {
		var u = NO[l], d = u[0];
		(r || a[d] !== o[d]) && (s ||= (GO(e, i), !0), e[d] = a[d] || u[1]);
	}
	return s;
}
function IO(e, t, n, r, i) {
	return PO(e, t.style, n && n.style, r, i);
}
function LO(e, t) {
	var n = t.transform, r = e.dpr || 1;
	n ? e.setTransform(r * n[0], r * n[1], r * n[2], r * n[3], r * n[4], r * n[5]) : e.setTransform(r, 0, 0, r, 0, 0);
}
function RO(e, t, n) {
	for (var r = !1, i = 0; i < e.length; i++) {
		var a = e[i];
		r ||= a.isZeroArea(), LO(t, a), t.beginPath(), a.buildPath(t, a.shape), t.clip();
	}
	n.allClipped = r;
}
function zO(e, t) {
	return e && t ? e[0] !== t[0] || e[1] !== t[1] || e[2] !== t[2] || e[3] !== t[3] || e[4] !== t[4] || e[5] !== t[5] : !(!e && !t);
}
var BO = 1, VO = 2, HO = 3, UO = 4;
function WO(e) {
	var t = TO(e), n = CO(e);
	return !(e.lineDash || !(+t ^ n) || t && typeof e.fill != "string" || n && typeof e.stroke != "string" || e.strokePercent < 1 || e.strokeOpacity < 1 || e.fillOpacity < 1);
}
function GO(e, t) {
	t.batchFill && (t.batchFill = !1, e.fill()), t.batchStroke && (t.batchStroke = !1, e.stroke());
}
function KO(e, t) {
	var n = {
		inHover: !1,
		viewWidth: 0,
		viewHeight: 0,
		beforeBrushParam: {}
	};
	qO(e, t, n), JO(e, n);
}
function qO(e, t, n) {
	var r = t.transform;
	if (!t.shouldBePainted(n.viewWidth, n.viewHeight, !1, !1)) t.__dirty &= -2, t.__isRendered = !1;
	else {
		var i = t.__clipPaths, a = n.prevElClipPaths, o = t.style, s = !1, c = !1;
		if ((!a || _O(i, a)) && (a && (GO(e, n), e.restore(), c = s = !0, n.prevElClipPaths = null, n.allClipped = !1, n.prevEl = null), i && i.length && (GO(e, n), e.save(), RO(i, e, n), s = !0, n.prevElClipPaths = i)), n.allClipped) t.__dirty &= -2, t.__isRendered = !1;
		else {
			t.beforeBrush && t.beforeBrush(n.beforeBrushParam), t.innerBeforeBrush();
			var l = n.prevEl;
			l || (c = s = !0);
			var u = t instanceof Jg && t.autoBatch && WO(o);
			s || zO(r, l.transform) ? (GO(e, n), LO(e, t)) : u || GO(e, n), t instanceof Jg ? (n.lastDrawType !== BO && (c = !0, n.lastDrawType = BO), FO(e, t, l, c, n), u && (n.batchFill || n.batchStroke) || e.beginPath(), kO(e, t, o, u, n)) : t instanceof Xg ? (n.lastDrawType !== HO && (c = !0, n.lastDrawType = HO), FO(e, t, l, c, n), jO(e, t, o)) : t instanceof e_ ? (n.lastDrawType !== VO && (c = !0, n.lastDrawType = VO), IO(e, t, l, c, n), AO(e, t, o)) : t.getTemporalDisplayables && (n.lastDrawType !== UO && (c = !0, n.lastDrawType = UO), YO(e, t, n)), t.innerAfterBrush(), t.afterBrush && (u && GO(e, n), t.afterBrush()), n.prevEl = t, t.__dirty = 0, t.__isRendered = !0;
		}
	}
}
function JO(e, t) {
	GO(e, t), t.prevElClipPaths && e.restore();
}
function YO(e, t, n) {
	var r = t.getDisplayables(), i = t.getTemporalDisplayables();
	e.save();
	for (var a = {
		prevElClipPaths: null,
		prevEl: null,
		allClipped: !1,
		viewWidth: n.viewWidth,
		viewHeight: n.viewHeight,
		inHover: n.inHover,
		beforeBrushParam: {}
	}, o = t.getCursor(), s = r.length; o < s; o++) {
		var c = r[o];
		c.beforeBrush && c.beforeBrush(n.beforeBrushParam), c.innerBeforeBrush(), qO(e, c, a), c.innerAfterBrush(), c.afterBrush && c.afterBrush(), a.prevEl = c;
	}
	JO(e, a);
	for (var l = 0, u = i.length; l < u; l++) {
		var c = i[l];
		c.beforeBrush && c.beforeBrush(n.beforeBrushParam), c.innerBeforeBrush(), qO(e, c, a), c.innerAfterBrush(), c.afterBrush && c.afterBrush(), a.prevEl = c;
	}
	JO(e, a), t.clearTemporalDisplayables(), t.notClear = !0, e.restore();
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/decal.js
var XO = new rO(), ZO = new Lu(100), QO = [
	"symbol",
	"symbolSize",
	"symbolKeepAspect",
	"color",
	"backgroundColor",
	"dashArrayX",
	"dashArrayY",
	"maxTileWidth",
	"maxTileHeight"
];
function $O(e, t) {
	if (e === "none") return null;
	var n = t.getDevicePixelRatio(), r = t.getZr(), i = r.painter.type === "svg";
	e.dirty && XO.delete(e);
	var a = XO.get(e);
	if (a) return a;
	var o = ws(e, {
		symbol: "rect",
		symbolSize: 1,
		symbolKeepAspect: !0,
		color: "rgba(0, 0, 0, 0.2)",
		backgroundColor: null,
		dashArrayX: 5,
		dashArrayY: 5,
		rotation: 0,
		maxTileWidth: 512,
		maxTileHeight: 512
	});
	o.backgroundColor === "none" && (o.backgroundColor = null);
	var s = { repeat: "repeat" };
	return c(s), s.rotation = o.rotation, s.scaleX = s.scaleY = i ? 1 : 1 / n, XO.set(e, s), e.dirty = !1, s;
	function c(e) {
		for (var t = [n], a = !0, s = 0; s < QO.length; ++s) {
			var c = o[QO[s]];
			if (c != null && !G(c) && !q(c) && !Ls(c) && typeof c != "boolean") {
				a = !1;
				break;
			}
			t.push(c);
		}
		var l;
		if (a) {
			l = t.join(",") + (i ? "-svg" : "");
			var u = ZO.get(l);
			u && (i ? e.svgElement = u : e.image = u);
		}
		var d = tk(o.dashArrayX), f = nk(o.dashArrayY), p = ek(o.symbol), m = rk(d), h = ik(f), g = !i && as.createCanvas(), _ = i && {
			tag: "g",
			attrs: {},
			key: "dcl",
			children: []
		}, v = b(), y;
		g && (g.width = v.width * n, g.height = v.height * n, y = g.getContext("2d")), x(), a && ZO.put(l, g || _), e.image = g, e.svgElement = _, e.svgWidth = v.width, e.svgHeight = v.height;
		function b() {
			for (var e = 1, t = 0, n = m.length; t < n; ++t) e = Bp(e, m[t]);
			for (var r = 1, t = 0, n = p.length; t < n; ++t) r = Bp(r, p[t].length);
			e *= r;
			var i = h * m.length * p.length;
			return {
				width: Math.max(1, Math.min(e, o.maxTileWidth)),
				height: Math.max(1, Math.min(i, o.maxTileHeight))
			};
		}
		function x() {
			y && (y.clearRect(0, 0, g.width, g.height), o.backgroundColor && (y.fillStyle = o.backgroundColor, y.fillRect(0, 0, g.width, g.height)));
			for (var e = 0, t = 0; t < f.length; ++t) e += f[t];
			if (e <= 0) return;
			for (var a = -h, s = 0, c = 0, l = 0; a < v.height;) {
				if (s % 2 == 0) {
					for (var u = c / 2 % p.length, m = 0, b = 0, x = 0; m < v.width * 2;) {
						for (var S = 0, t = 0; t < d[l].length; ++t) S += d[l][t];
						if (S <= 0) break;
						if (b % 2 == 0) {
							var C = (1 - o.symbolSize) * .5, w = m + d[l][b] * C, T = a + f[s] * C, E = d[l][b] * o.symbolSize, D = f[s] * o.symbolSize, O = x / 2 % p[u].length;
							k(w, T, E, D, p[u][O]);
						}
						m += d[l][b], ++x, ++b, b === d[l].length && (b = 0);
					}
					++l, l === d.length && (l = 0);
				}
				a += f[s], ++c, ++s, s === f.length && (s = 0);
			}
			function k(e, t, a, s, c) {
				var l = i ? 1 : n, u = uO(c, e * l, t * l, a * l, s * l, o.color, o.symbolKeepAspect);
				if (i) {
					var d = r.painter.renderOneToVNode(u);
					d && _.children.push(d);
				} else KO(y, u);
			}
		}
	}
}
function ek(e) {
	if (!e || e.length === 0) return [["rect"]];
	if (q(e)) return [[e]];
	for (var t = !0, n = 0; n < e.length; ++n) if (!q(e[n])) {
		t = !1;
		break;
	}
	if (t) return ek([e]);
	for (var r = [], n = 0; n < e.length; ++n) q(e[n]) ? r.push([e[n]]) : r.push(e[n]);
	return r;
}
function tk(e) {
	if (!e || e.length === 0) return [[0, 0]];
	if (Ls(e)) {
		var t = Math.ceil(e);
		return [[t, t]];
	}
	for (var n = !0, r = 0; r < e.length; ++r) if (!Ls(e[r])) {
		n = !1;
		break;
	}
	if (n) return tk([e]);
	for (var i = [], r = 0; r < e.length; ++r) if (Ls(e[r])) {
		var t = Math.ceil(e[r]);
		i.push([t, t]);
	} else {
		var t = W(e[r], function(e) {
			return Math.ceil(e);
		});
		t.length % 2 == 1 ? i.push(t.concat(t)) : i.push(t);
	}
	return i;
}
function nk(e) {
	if (!e || typeof e == "object" && e.length === 0) return [0, 0];
	if (Ls(e)) {
		var t = Math.ceil(e);
		return [t, t];
	}
	var n = W(e, function(e) {
		return Math.ceil(e);
	});
	return e.length % 2 ? n.concat(n) : n;
}
function rk(e) {
	return W(e, function(e) {
		return ik(e);
	});
}
function ik(e) {
	for (var t = 0, n = 0; n < e.length; ++n) t += e[n];
	return e.length % 2 == 1 ? t * 2 : t;
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/visual/decal.js
var ak = Gm(ok);
function ok(e, t) {
	e.eachRawSeries(function(n) {
		if (!e.isSeriesFiltered(n)) {
			var r = n.getData();
			r.hasItemVisual() && r.each(function(e) {
				var n = r.getItemVisual(e, "decal");
				if (n) {
					var i = r.ensureUniqueItemVisual(e, "style");
					i.decal = $O(n, t);
				}
			});
			var i = r.getVisual("decal");
			if (i) {
				var a = r.getVisual("style");
				a.decal = $O(i, t);
			}
		}
	});
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/core/echarts.js
var sk = 1, ck = 800, lk = 900, uk = 920, dk = 1e3, fk = 2e3, pk = 5e3, mk = 1e3, hk = 1100, gk = 2e3, _k = 3e3, vk = 4e3, yk = 4500, bk = 4600, xk = 5e3, Sk = 6e3, Ck = 7e3, wk = {
	PROCESSOR: {
		SERIES_FILTER: ck,
		AXIS_STATISTICS: uk,
		FILTER: dk,
		STATISTIC: pk,
		STATISTICS: pk
	},
	VISUAL: {
		LAYOUT: mk,
		PROGRESSIVE_LAYOUT: hk,
		GLOBAL: gk,
		CHART: _k,
		POST_CHART_LAYOUT: bk,
		COMPONENT: vk,
		BRUSH: xk,
		CHART_ITEM: yk,
		ARIA: Sk,
		DECAL: Ck
	}
}, Tk = "__flagInMainProcess", Ek = "__mainProcessVersion", Dk = "__pendingUpdate", Ok = "__needsUpdateStatus", kk = /^[a-zA-Z0-9_]+$/, Ak = "__connectUpdateStatus", jk = 0, Mk = 1, Nk = 2;
function Pk(e) {
	return function() {
		var t = [...arguments];
		if (this.isDisposed()) this.id;
		else return Ik(this, e, t);
	};
}
function Fk(e) {
	return function() {
		var t = [...arguments];
		return Ik(this, e, t);
	};
}
function Ik(e, t, n) {
	return n[0] = n[0] && n[0].toLowerCase(), Oc.prototype[t].apply(e, n);
}
var Lk = function(e) {
	V(t, e);
	function t() {
		return e !== null && e.apply(this, arguments) || this;
	}
	return t;
}(Oc), Rk = Lk.prototype;
Rk.on = Fk("on"), Rk.off = Fk("off");
var zk, Bk, Vk, Hk, Uk, Wk, Gk, Kk, qk, Jk, Yk, Xk, Zk, Qk, $k, eA, tA, nA, rA, iA = function(e) {
	V(t, e);
	function t(t, n, r) {
		var i = e.call(this, new ND()) || this;
		i._chartsViews = [], i._chartsMap = {}, i._componentsViews = [], i._componentsMap = {}, i._pendingActions = [], r ||= {}, i.__v_skip = !0, i._dom = t;
		var a = "canvas", o = "auto", s = !1;
		i[Ek] = 1, r.ssr;
		var c = i._zr = ep(t, {
			renderer: r.renderer || a,
			devicePixelRatio: r.devicePixelRatio,
			width: r.width,
			height: r.height,
			ssr: r.ssr,
			useDirtyRect: Y(r.useDirtyRect, s),
			useCoarsePointer: Y(r.useCoarsePointer, o),
			pointerSize: r.pointerSize
		});
		i._ssr = r.ssr, i._throttledZrFlush = eD(Ps(c.flush, c), 17), i._updateTheme(n), i._locale = sS(r.locale || aS), i._coordSysMgr = new lC();
		var l = i._api = $k(i);
		function u(e, t) {
			return e.__prio - t.__prio;
		}
		return eu(fA, u), eu(uA, u), i._scheduler = new mD(i, l, uA, fA), i._messageCenter = new Lk(), i._initEvents(), i.resize = Ps(i.resize, i), c.animation.on("frame", i._onframe, i), Jk(c, i), Yk(c, i), Zs(i), i;
	}
	return t.prototype._onframe = function() {
		if (!this._disposed) {
			var e = this._scheduler, t = this._model, n = this._api;
			if (nA(this), this[Dk]) {
				var r = this[Dk].silent;
				this[Tk] = !0, rA(this);
				try {
					zk(this), Hk.update.call(this, null, this[Dk].updateParams);
				} catch (e) {
					throw this[Tk] = !1, this[Dk] = null, e;
				}
				this._zr.flush(), this[Tk] = !1, this[Dk] = null, Kk.call(this, r), qk.call(this, r);
			} else if (e.unfinished) {
				var i = sk;
				do {
					e.unfinished = !1;
					var a = as.getTime();
					e.performSeriesTasks(t), e.performDataProcessorTasks(t), Wk(this, t), e.performVisualTasks(t), Qk(this, this._model, n, "remain", {}), i -= as.getTime() - a;
				} while (i > 0 && e.unfinished);
				e.unfinished || this._zr.flush();
			}
		}
	}, t.prototype.getDom = function() {
		return this._dom;
	}, t.prototype.getId = function() {
		return this.id;
	}, t.prototype.getZr = function() {
		return this._zr;
	}, t.prototype.isSSR = function() {
		return this._ssr;
	}, t.prototype.setOption = function(e, t, n) {
		if (!this[Tk]) {
			if (this._disposed) this.id;
			else {
				var r, i, a;
				if (J(t) && (n = t.lazyUpdate, r = t.silent, i = t.replaceMerge, a = t.transition, t = t.notMerge), this[Tk] = !0, rA(this), !this._model || t) {
					var o = new vw(this._api), s = this._theme, c = this._model = new dw();
					c.scheduler = this._scheduler, c.ssr = this._ssr, c.init(null, null, null, s, this._locale, o);
				}
				this._model.setOption(e, { replaceMerge: i }, dA);
				var l = {
					seriesTransition: a,
					optionChanged: !0
				};
				if (n) this[Dk] = {
					silent: r,
					updateParams: l
				}, this[Tk] = !1, this.getZr().wakeUp();
				else {
					try {
						zk(this), Hk.update.call(this, null, l);
					} catch (e) {
						throw this[Dk] = null, this[Tk] = !1, e;
					}
					this._ssr || this._zr.flush(), this[Dk] = null, this[Tk] = !1, Kk.call(this, r), qk.call(this, r);
				}
			}
		}
	}, t.prototype.setTheme = function(e, t) {
		if (!this[Tk]) {
			if (this._disposed) this.id;
			else {
				var n = this._model;
				if (n) {
					var r = t && t.silent, i = null;
					this[Dk] && (r ??= this[Dk].silent, i = this[Dk].updateParams, this[Dk] = null), this[Tk] = !0, rA(this);
					try {
						this._updateTheme(e), n.setTheme(this._theme), zk(this), Hk.update.call(this, { type: "setTheme" }, i);
					} catch (e) {
						throw this[Tk] = !1, e;
					}
					this[Tk] = !1, Kk.call(this, r), qk.call(this, r);
				}
			}
		}
	}, t.prototype._updateTheme = function(e) {
		q(e) && (e = pA[e]), e && (e = xs(e), e && Kw(e, !0), this._theme = e);
	}, t.prototype.getModel = function() {
		return this._model;
	}, t.prototype.getOption = function() {
		return this._model && this._model.getOption();
	}, t.prototype.getWidth = function() {
		return this._zr.getWidth();
	}, t.prototype.getHeight = function() {
		return this._zr.getHeight();
	}, t.prototype.getDevicePixelRatio = function() {
		return this._zr.painter.dpr || Zo.hasGlobalWindow && window.devicePixelRatio || 1;
	}, t.prototype.getRenderedCanvas = function(e) {
		return this.renderToCanvas(e);
	}, t.prototype.renderToCanvas = function(e) {
		return e ||= {}, this._zr.painter.getRenderedCanvas({
			backgroundColor: e.backgroundColor || this._model.get("backgroundColor"),
			pixelRatio: e.pixelRatio || this.getDevicePixelRatio()
		});
	}, t.prototype.renderToSVGString = function(e) {
		return e ||= {}, this._zr.painter.renderToString({ useViewBox: e.useViewBox });
	}, t.prototype.getSvgDataURL = function() {
		var e = this._zr;
		return U(e.storage.getDisplayList(), function(e) {
			e.stopAnimation(null, !0);
		}), e.painter.toDataURL();
	}, t.prototype.getDataURL = function(e) {
		if (this._disposed) this.id;
		else {
			e ||= {};
			var t = e.excludeComponents, n = this._model, r = [], i = this;
			U(t, function(e) {
				n.eachComponent({ mainType: e }, function(e) {
					var t = i._componentsMap[e.__viewId];
					t.group.ignore || (r.push(t), t.group.ignore = !0);
				});
			});
			var a = this._zr.painter.getType() === "svg" ? this.getSvgDataURL() : this.renderToCanvas(e).toDataURL("image/" + (e && e.type || "png"));
			return U(r, function(e) {
				e.group.ignore = !1;
			}), a;
		}
	}, t.prototype.getConnectedDataURL = function(e) {
		if (this._disposed) this.id;
		else {
			var t = e.type === "svg", n = this.group, r = Math.min, i = Math.max, a = Infinity;
			if (gA[n]) {
				var o = a, s = a, c = -a, l = -a, u = [], d = e && e.pixelRatio || this.getDevicePixelRatio();
				U(hA, function(a, d) {
					if (a.group === n) {
						var f = t ? a.getZr().painter.getSvgDom().innerHTML : a.renderToCanvas(xs(e)), p = a.getDom().getBoundingClientRect();
						o = r(p.left, o), s = r(p.top, s), c = i(p.right, c), l = i(p.bottom, l), u.push({
							dom: f,
							left: p.left,
							top: p.top
						});
					}
				}), o *= d, s *= d, c *= d, l *= d;
				var f = c - o, p = l - s, m = as.createCanvas(), h = ep(m, { renderer: t ? "svg" : "canvas" });
				if (h.resize({
					width: f,
					height: p
				}), t) {
					var g = "";
					return U(u, function(e) {
						var t = e.left - o, n = e.top - s;
						g += "<g transform=\"translate(" + t + "," + n + ")\">" + e.dom + "</g>";
					}), h.painter.getSvgRoot().innerHTML = g, e.connectedBackgroundColor && h.painter.setBackgroundColor(e.connectedBackgroundColor), h.refreshImmediately(), h.painter.toDataURL();
				}
				return e.connectedBackgroundColor && h.add(new c_({
					shape: {
						x: 0,
						y: 0,
						width: f,
						height: p
					},
					style: { fill: e.connectedBackgroundColor }
				})), U(u, function(e) {
					var t = new e_({ style: {
						x: e.left * d - o,
						y: e.top * d - s,
						image: e.dom
					} });
					h.add(t);
				}), h.refreshImmediately(), m.toDataURL("image/" + (e && e.type || "png"));
			}
			return this.getDataURL(e);
		}
	}, t.prototype.convertToPixel = function(e, t, n) {
		return Uk(this, "convertToPixel", e, t, n);
	}, t.prototype.convertToLayout = function(e, t, n) {
		return Uk(this, "convertToLayout", e, t, n);
	}, t.prototype.convertFromPixel = function(e, t, n) {
		return Uk(this, "convertFromPixel", e, t, n);
	}, t.prototype.containPixel = function(e, t) {
		if (this._disposed) this.id;
		else {
			var n = this._model, r;
			return U(ym(n, e), function(e, n) {
				n.indexOf("Models") >= 0 && U(e, function(e) {
					var i = e.coordinateSystem;
					if (i && i.containPoint) r ||= !!i.containPoint(t);
					else if (n === "seriesModels") {
						var a = this._chartsMap[e.__viewId];
						a && a.containPoint && (r ||= a.containPoint(t, e));
					}
				}, this);
			}, this), !!r;
		}
	}, t.prototype.getVisual = function(e, t) {
		var n = this._model, r = ym(n, e, { defaultMainType: "series" }), i = r.seriesModel.getData(), a = r.hasOwnProperty("dataIndexInside") ? r.dataIndexInside : r.hasOwnProperty("dataIndex") ? i.indexOfRawIndex(r.dataIndex) : null;
		return a == null ? zD(i, t) : RD(i, a, t);
	}, t.prototype.getViewOfComponentModel = function(e) {
		return this._componentsMap[e.__viewId];
	}, t.prototype.getViewOfSeriesModel = function(e) {
		return this._chartsMap[e.__viewId];
	}, t.prototype._initEvents = function() {
		var e = this;
		U(oA, function(t) {
			var n = function(n) {
				var r = e.getModel(), i = n.target, a;
				if (t === "globalout" ? a = {} : i && UD(i, function(e) {
					var t = D_(e);
					if (t && t.dataIndex != null) {
						var n = t.dataModel || r.getSeriesByIndex(t.seriesIndex);
						return a = n && n.getDataParams(t.dataIndex, t.dataType, i) || {}, !0;
					}
					if (t.eventData) return a = H({}, t.eventData), !0;
				}, !0), a) {
					var o = a.componentType, s = a.componentIndex;
					(o === "markLine" || o === "markPoint" || o === "markArea") && (o = "series", s = a.seriesIndex);
					var c = o && s != null && r.getComponent(o, s), l = c && e[c.mainType === "series" ? "_chartsMap" : "_componentsMap"][c.__viewId];
					a.event = n, a.type = t, e._$eventProcessor.eventInfo = {
						targetEl: i,
						packedEvent: a,
						model: c,
						view: l
					}, e.trigger(t, a);
				}
			};
			n.zrEventfulCallAtLast = !0, e._zr.on(t, n, e);
		});
		var t = this._messageCenter;
		U(lA, function(n, r) {
			t.on(r, function(t) {
				e.trigger(r, t);
			});
		}), HD(t, this, this._api);
	}, t.prototype.isDisposed = function() {
		return this._disposed;
	}, t.prototype.clear = function() {
		this._disposed ? this.id : this.setOption({ series: [] }, !0);
	}, t.prototype.dispose = function() {
		if (this._disposed) this.id;
		else {
			this._disposed = !0, this.getDom() && wm(this.getDom(), vA, "");
			var e = this, t = e._api, n = e._model;
			U(e._componentsViews, function(e) {
				e.dispose(n, t);
			}), U(e._chartsViews, function(e) {
				e.dispose(n, t);
			}), e._zr.dispose(), e._dom = e._model = e._chartsMap = e._componentsMap = e._chartsViews = e._componentsViews = e._scheduler = e._api = e._zr = e._throttledZrFlush = e._theme = e._coordSysMgr = e._messageCenter = null, delete hA[e.id];
		}
	}, t.prototype.resize = function(e) {
		if (!this[Tk]) {
			if (this._disposed) this.id;
			else {
				this._zr.resize(e);
				var t = this._model;
				if (this._loadingFX && this._loadingFX.resize(), t) {
					var n = t.resetOption("media"), r = e && e.silent;
					this[Dk] && (r ??= this[Dk].silent, n = !0, this[Dk] = null), this[Tk] = !0, rA(this);
					try {
						n && zk(this), Hk.update.call(this, {
							type: "resize",
							animation: H({ duration: 0 }, e && e.animation)
						});
					} catch (e) {
						throw this[Tk] = !1, e;
					}
					this[Tk] = !1, Kk.call(this, r), qk.call(this, r);
				}
			}
		}
	}, t.prototype.showLoading = function(e, t) {
		if (this._disposed) this.id;
		else if (J(e) && (t = e, e = ""), e ||= "default", this.hideLoading(), mA[e]) {
			var n = mA[e](this._api, t), r = this._zr;
			this._loadingFX = n, r.add(n);
		}
	}, t.prototype.hideLoading = function() {
		this._disposed ? this.id : (this._loadingFX && this._zr.remove(this._loadingFX), this._loadingFX = null);
	}, t.prototype.makeActionFromEvent = function(e) {
		var t = H({}, e);
		return t.type = cA[e.type], t;
	}, t.prototype.dispatchAction = function(e, t) {
		if (this._disposed) this.id;
		else if (J(t) || (t = { silent: !!t }), sA[e.type] && this._model) {
			if (this[Tk]) this._pendingActions.push(e);
			else {
				var n = t.silent;
				Gk.call(this, e, n);
				var r = t.flush;
				r ? this._zr.flush() : r !== !1 && Zo.browser.weChat && this._throttledZrFlush(), Kk.call(this, n), qk.call(this, n);
			}
		}
	}, t.prototype.updateLabelLayout = function() {
		WD.trigger("series:layoutlabels", this._model, this._api, { updatedSeries: [] });
	}, t.prototype.appendData = function(e) {
		if (this._disposed) this.id;
		else {
			var t = e.seriesIndex;
			this.getModel().getSeriesByIndex(t).appendData(e), this._scheduler.unfinished = !0, this.getZr().wakeUp();
		}
	}, t.internalField = function() {
		zk = function(e) {
			ZD(e._model);
			var t = e._scheduler;
			t.restorePipelines(e._zr, e._model), t.prepareStageTasks(), Bk(e, !0), Bk(e, !1), t.plan();
		}, Bk = function(e, t) {
			for (var n = e._model, r = e._scheduler, i = t ? e._componentsViews : e._chartsViews, a = t ? e._componentsMap : e._chartsMap, o = e._zr, s = e._api, c = 0; c < i.length; c++) i[c].__alive = !1;
			t ? n.eachComponent(function(e, t) {
				e !== "series" && l(t);
			}) : n.eachSeries(l);
			function l(e) {
				var c = e.__requireNewView;
				e.__requireNewView = !1;
				var l = "_ec_" + e.id + "_" + e.type, u = !c && a[l];
				if (!u) {
					var d = Ym(e.type);
					u = new (t ? VE.getClass(d.main, d.sub) : GE.getClass(d.sub))(), u.init(n, s), a[l] = u, i.push(u), o.add(u.group);
				}
				e.__viewId = u.__id = l, u.__alive = !0, u.__model = e, u.group.__ecComponentInfo = {
					mainType: e.mainType,
					index: e.componentIndex
				}, !t && r.prepareView(u, e, n, s);
			}
			for (var c = 0; c < i.length;) {
				var u = i[c];
				u.__alive ? c++ : (!t && u.renderTask.dispose(), o.remove(u.group), u.dispose(n, s), i.splice(c, 1), a[u.__id] === u && delete a[u.__id], u.__id = u.group.__ecComponentInfo = null);
			}
		}, Vk = function(e, t, n, r, i) {
			var a = e._model;
			if (a.setUpdatePayload(n), !r) {
				U([].concat(e._componentsViews, e._chartsViews), l);
				return;
			}
			var o = Cm(n, r, i), s = n.excludeSeriesId, c;
			s != null && (c = X(), U(Zp(s), function(e) {
				var t = dm(e, null);
				t != null && c.set(t, !0);
			})), a && a.eachComponent(o, function(t) {
				if (!(c && c.get(t.id) != null)) {
					if (Gv(n)) {
						if (t instanceof ME) n.type === "highlight" && !n.notBlur && !t.get(["emphasis", "disabled"]) && Dv(t, n, e._api);
						else {
							var r = Ov(t.mainType, t.componentIndex, n.name, e._api), i = r.focusSelf, a = r.dispatchers;
							n.type === "highlight" && i && !n.notBlur && Ev(t.mainType, t.componentIndex, e._api), a && U(a, function(e) {
								n.type === "highlight" ? _v(e) : vv(e);
							});
						}
					} else Wv(n) && t instanceof ME && (jv(t, n, e._api), Mv(t), tA(e));
				}
			}, e), a && a.eachComponent(o, function(t) {
				c && c.get(t.id) != null || l(e[r === "series" ? "_chartsMap" : "_componentsMap"][t.__viewId]);
			}, e);
			function l(r) {
				r && r.__alive && r[t] && r[t](r.__model, a, e._api, n);
			}
		}, Hk = {
			prepareAndUpdate: function(e) {
				zk(this), Hk.update.call(this, e, e && { optionChanged: e.newOption != null });
			},
			update: function(e, n) {
				var r = this._model, i = this._api, a = this._zr, o = this._coordSysMgr, s = this._scheduler;
				if (r) {
					QD(r), r.setUpdatePayload(e), s.restoreData(r, e), s.performSeriesTasks(r), o.create(r, i), WD.trigger("coordsys:aftercreate", r, i), s.performDataProcessorTasks(r, e), Wk(this, r), o.update(r, i), t(r), s.performVisualTasks(r, e);
					var c = r.get("backgroundColor") || "transparent";
					a.setBackgroundColor(c);
					var l = r.get("darkMode");
					l != null && l !== "auto" && a.setDarkMode(l), Xk(this, r, i, e, n), WD.trigger("afterupdate", r, i);
				}
			},
			updateTransform: function(e) {
				var t = this, n = t._model, r = t._api;
				if (n) {
					n.setUpdatePayload(e);
					var i = [];
					n.eachComponent(function(a, o) {
						if (a !== "series") {
							var s = t.getViewOfComponentModel(o);
							if (s && s.__alive) {
								if (s.updateTransform) {
									var c = s.updateTransform(o, n, r, e);
									c && c.update && i.push(s);
								} else i.push(s);
							}
						}
					});
					var a = X();
					n.eachSeries(function(i) {
						var o = t._chartsMap[i.__viewId], s = i.pipelineContext;
						if (o.updateTransform && !s.progressiveRender) {
							var c = o.updateTransform(i, n, r, e);
							c && c.update && a.set(i.uid, 1);
						} else a.set(i.uid, 1);
					}), t._scheduler.performVisualTasks(n, e, {
						setDirty: !0,
						dirtyMap: a
					}), Qk(t, n, r, e, {}, a), WD.trigger("afterupdate", n, r);
				}
			},
			updateView: function(e) {
				var n = this._model;
				n && (n.setUpdatePayload(e), GE.markUpdateMethod(e, "updateView"), t(n), this._scheduler.performVisualTasks(n, e, { setDirty: !0 }), Xk(this, n, this._api, e, {}), WD.trigger("afterupdate", n, this._api));
			},
			updateVisual: function(e) {
				var n = this, r = this._model;
				r && (r.setUpdatePayload(e), r.eachSeries(function(e) {
					e.getData().clearAllVisual();
				}), GE.markUpdateMethod(e, "updateVisual"), t(r), this._scheduler.performVisualTasks(r, e, {
					visualType: "visual",
					setDirty: !0
				}), r.eachComponent(function(t, i) {
					if (t !== "series") {
						var a = n.getViewOfComponentModel(i);
						a && a.__alive && a.updateVisual(i, r, n._api, e);
					}
				}), r.eachSeries(function(t) {
					n._chartsMap[t.__viewId].updateVisual(t, r, n._api, e);
				}), WD.trigger("afterupdate", r, this._api));
			},
			updateLayout: function(e) {
				Hk.update.call(this, e);
			}
		};
		function e(e, t, n, r, i) {
			if (e._disposed) e.id;
			else for (var a = e._model, o = e._coordSysMgr.getCoordinateSystems(), s, c = ym(a, n), l = 0; l < o.length; l++) {
				var u = o[l];
				if (u[t] && (s = u[t](a, c, r, i)) != null) return s;
			}
		}
		Uk = e, Wk = function(e, t) {
			var n = e._chartsMap, r = e._scheduler;
			t.eachSeries(function(e) {
				r.updateStreamModes(e, n[e.__viewId]);
			});
		}, Gk = function(e, t) {
			var n = this, r = this.getModel(), i = e.type, a = e.escapeConnect, o = sA[i], s = (o.update || "update").split(":"), c = s.pop(), l = s[0] != null && Ym(s[0]);
			this[Tk] = !0, rA(this);
			var u = [e], d = !1;
			e.batch && (d = !0, u = W(e.batch, function(t) {
				return t = ws(H({}, t), e), t.batch = null, t;
			}));
			var f = [], p, m = [], h = o.nonRefinedEventType, g = Wv(e), _ = Gv(e);
			if (_ && wv(this._api), U(u, function(t) {
				var i = o.action(t, r, n._api);
				if (o.refineEvent ? m.push(i) : p = i, p ||= H({}, t), p.type = h, f.push(p), _) {
					var a = bm(e), s = a.queryOptionMap, u = a.mainTypeSpecified ? s.keys()[0] : "series";
					Vk(n, c, t, u), tA(n);
				} else g ? (Vk(n, c, t, "series"), tA(n)) : l && Vk(n, c, t, l.main, l.sub);
			}), c !== "none" && !_ && !g && !l) try {
				this[Dk] ? (zk(this), Hk.update.call(this, e), this[Dk] = null) : Hk[c].call(this, e);
			} catch (e) {
				throw this[Tk] = !1, e;
			}
			if (p = d ? {
				type: h,
				escapeConnect: a,
				batch: f
			} : f[0], this[Tk] = !1, !t) {
				var v = void 0;
				if (o.refineEvent) {
					var y = o.refineEvent(m, e, r, this._api).eventContent;
					Js(J(y)), v = ws({ type: o.refinedEventType }, y), v.fromAction = e.type, v.fromActionPayload = e, v.escapeConnect = !0;
				}
				var b = this._messageCenter;
				b.trigger(p.type, p), v && b.trigger(v.type, v);
			}
		}, Kk = function(e) {
			for (var t = this._pendingActions; t.length;) {
				var n = t.shift();
				Gk.call(this, n, e);
			}
		}, qk = function(e) {
			!e && this.trigger("updated");
		}, Jk = function(e, t) {
			e.on("rendered", function(n) {
				t.trigger("rendered", n), e.animation.isFinished() && !t[Dk] && !t._scheduler.unfinished && !t._pendingActions.length ? t.trigger("finished") : e.refresh();
			});
		}, Yk = function(e, t) {
			e.on("mouseover", function(e) {
				var n = e.target, r = UD(n, Hv);
				r && (kv(r, e, t._api), tA(t));
			}).on("mouseout", function(e) {
				var n = e.target, r = UD(n, Hv);
				r && (Av(r, e, t._api), tA(t));
			}).on("click", function(e) {
				var n = e.target, r = UD(n, function(e) {
					return D_(e).dataIndex != null;
				}, !0);
				if (r) {
					var i = r.selected ? "unselect" : "select", a = D_(r);
					t._api.dispatchAction({
						type: i,
						dataType: a.dataType,
						dataIndexInside: a.dataIndex,
						seriesIndex: a.seriesIndex,
						isFromClick: !0
					});
				}
			});
		};
		function t(e) {
			e.clearColorPalette(), e.eachSeries(function(e) {
				e.clearColorPalette();
			});
		}
		function n(e) {
			var t = [], n = [], r = !1;
			if (e.eachComponent(function(e, i) {
				var a = i.get("zlevel") || 0, o = i.get("z") || 0, s = i.getZLevelKey();
				r ||= !!s, (e === "series" ? n : t).push({
					zlevel: a,
					z: o,
					idx: i.componentIndex,
					type: e,
					key: s
				});
			}), r) {
				var i = t.concat(n), a, o;
				eu(i, function(e, t) {
					return e.zlevel === t.zlevel ? e.z - t.z : e.zlevel - t.zlevel;
				}), U(i, function(t) {
					var n = e.getComponent(t.type, t.idx), r = t.zlevel, i = t.key;
					a != null && (r = Math.max(a, r)), i ? (r === a && i !== o && r++, o = i) : o &&= (r === a && r++, ""), a = r, n.setZLevel(r);
				});
			}
		}
		Xk = function(e, t, r, i, a) {
			n(t), Zk(e, t, r, i, a), U(e._chartsViews, function(e) {
				e.__alive = !1;
			}), Qk(e, t, r, i, a), U(e._chartsViews, function(e) {
				e.__alive || e.remove(t, r);
			});
		}, Zk = function(e, t, n, r, i, a) {
			U(a || e._componentsViews, function(e) {
				var i = e.__model;
				s(i, e), e.render(i, t, n, r), o(i, e), c(i, e);
			});
		}, Qk = function(e, t, n, r, l, u) {
			var d = e._scheduler;
			l = H(l || {}, { updatedSeries: t.getSeries() }), WD.trigger("series:beforeupdate", t, n, l);
			var f = !1;
			t.eachSeries(function(t) {
				var n = e._chartsMap[t.__viewId];
				n.__alive = !0;
				var i = n.renderTask;
				d.updatePayload(i, r), s(t, n), u && u.get(t.uid) && i.dirty(), i.perform(d.getPerformArgs(i)) && (f = !0), n.group.silent = !!t.get("silent"), a(t, n), Mv(t);
			}), d.unfinished = f || d.unfinished, WD.trigger("series:layoutlabels", t, n, l), WD.trigger("series:transition", t, n, l), t.eachSeries(function(t) {
				var n = e._chartsMap[t.__viewId];
				o(t, n), c(t, n);
			}), i(e, t), WD.trigger("series:afterupdate", t, n, l);
		}, tA = function(e) {
			e[Ok] = !0, e.getZr().wakeUp();
		}, rA = function(e) {
			e[Ek] = (e[Ek] + 1) % 1e6;
		}, nA = function(e) {
			e[Ok] && (e.getZr().storage.traverse(function(e) {
				yb(e) || r(e);
			}), e[Ok] = !1);
		};
		function r(e) {
			for (var t = [], n = e.currentStates, r = 0; r < n.length; r++) {
				var i = n[r];
				i !== "emphasis" && i !== "blur" && i !== "select" && t.push(i);
			}
			e.selected && e.states.select && t.push("select"), e.hoverState === 2 && e.states.emphasis ? t.push("emphasis") : e.hoverState === 1 && e.states.blur && t.push("blur"), e.useStates(t);
		}
		function i(e, t) {
			var n = e._zr;
			if (n.painter.type === "canvas") {
				var r = n.storage, i = 0;
				r.traverse(function(e) {
					e.isGroup || i++;
				});
				var a = i > Y(t.get("hoverLayerThreshold"), VC.hoverLayerThreshold) && !Zo.node && !Zo.worker;
				(e._usingTHL || a) && (t.eachSeries(function(t) {
					if (!t.preventUsingHoverLayer) {
						var n = e._chartsMap[t.__viewId];
						n.__alive && n.eachRendered(function(e) {
							var t = e.states.emphasis;
							t && t.hoverLayer !== 2 && (t.hoverLayer = +!!a);
						});
					}
				}), e._usingTHL = a);
			}
		}
		function a(e, t) {
			var n = e.get("blendMode") || null;
			t.eachRendered(function(e) {
				e.isGroup || (e.style.blend = n);
			});
		}
		function o(e, t) {
			if (!e.preventAutoZ) {
				var n = ux(e);
				t.eachRendered(function(e) {
					return fx(e, n.z, n.zlevel), !0;
				});
			}
		}
		function s(e, t) {
			t.eachRendered(function(e) {
				if (!yb(e)) {
					var t = e.getTextContent(), n = e.getTextGuideLine();
					e.stateTransition &&= null, t && t.stateTransition && (t.stateTransition = null), n && n.stateTransition && (n.stateTransition = null), e.hasState() ? (e.prevStates = e.currentStates, e.clearStates()) : e.prevStates &&= null;
				}
			});
		}
		function c(e, t) {
			var n = e.getModel("stateAnimation"), i = e.isAnimationEnabled(), a = n.get("duration"), o = a > 0 ? {
				duration: a,
				delay: n.get("delay"),
				easing: n.get("easing")
			} : null;
			t.eachRendered(function(e) {
				if (e.states && e.states.emphasis) {
					if (yb(e)) return;
					if (e instanceof Jg && Kv(e), e.__dirty) {
						var t = e.prevStates;
						t && e.useStates(t);
					}
					if (i) {
						e.stateTransition = o;
						var n = e.getTextContent(), a = e.getTextGuideLine();
						n && (n.stateTransition = o), a && (a.stateTransition = o);
					}
					e.__dirty && r(e);
				}
			});
		}
		$k = function(e) {
			return new (function(t) {
				V(n, t);
				function n() {
					return t !== null && t.apply(this, arguments) || this;
				}
				return n.prototype.getCoordinateSystems = function() {
					return e._coordSysMgr.getCoordinateSystems();
				}, n.prototype.getComponentByElement = function(t) {
					for (; t;) {
						var n = t.__ecComponentInfo;
						if (n != null) return e._model.getComponent(n.mainType, n.index);
						t = t.parent;
					}
				}, n.prototype.enterEmphasis = function(t, n) {
					_v(t, n), tA(e);
				}, n.prototype.leaveEmphasis = function(t, n) {
					vv(t, n), tA(e);
				}, n.prototype.enterBlur = function(t) {
					yv(t), tA(e);
				}, n.prototype.leaveBlur = function(t) {
					bv(t), tA(e);
				}, n.prototype.enterSelect = function(t) {
					xv(t), tA(e);
				}, n.prototype.leaveSelect = function(t) {
					Sv(t), tA(e);
				}, n.prototype.getModel = function() {
					return e.getModel();
				}, n.prototype.getViewOfComponentModel = function(t) {
					return e.getViewOfComponentModel(t);
				}, n.prototype.getViewOfSeriesModel = function(t) {
					return e.getViewOfSeriesModel(t);
				}, n.prototype.getECUpdateCycleVersion = function() {
					return e[Ek];
				}, n.prototype.usingTHL = function() {
					return e._usingTHL;
				}, n;
			}(R_))(e);
		}, eA = function(e) {
			function t(e, t) {
				for (var n = 0; n < e.length; n++) {
					var r = e[n];
					r[Ak] = t;
				}
			}
			U(cA, function(n, r) {
				e._messageCenter.on(r, function(n) {
					if (gA[e.group] && e[Ak] !== jk) {
						if (n && n.escapeConnect) return;
						var r = e.makeActionFromEvent(n), i = [];
						U(hA, function(t) {
							t !== e && t.group === e.group && i.push(t);
						}), t(i, jk), U(i, function(e) {
							e[Ak] !== Mk && e.dispatchAction(r);
						}), t(i, Nk);
					}
				});
			});
		};
	}(), t;
}(Oc), aA = iA.prototype;
aA.on = Pk("on"), aA.off = Pk("off"), aA.one = function(e, t, n) {
	var r = this;
	function i() {
		var n = [...arguments];
		t && t.apply && t.apply(this, n), r.off(e, i);
	}
	this.on.call(this, e, i, n);
};
var oA = [
	"click",
	"dblclick",
	"mouseover",
	"mouseout",
	"mousemove",
	"mousedown",
	"mouseup",
	"globalout",
	"contextmenu"
], sA = {}, cA = {}, lA = {}, uA = [], dA = [], fA = [], pA = {}, mA = {}, hA = {}, gA = {}, _A = /* @__PURE__ */ new Date() - 0;
/* @__PURE__ */ new Date() - 0;
var vA = "_echarts_instance_";
function yA(e, t, n) {
	var r = !(n && n.ssr);
	if (r) {
		var i = bA(e);
		if (i) return i;
	}
	var a = new iA(e, t, n);
	return a.id = "ec_" + _A++, hA[a.id] = a, r && wm(e, vA, a.id), eA(a), WD.trigger("afterinit", a), a;
}
function bA(e) {
	return hA[Tm(e, vA)];
}
function xA(e, t) {
	pA[e] = t;
}
function SA(e) {
	Ts(dA, e) < 0 && dA.push(e);
}
function CA(e, t) {
	MA(uA, e, t, fk);
}
function wA(e) {
	EA("afterinit", e);
}
function TA(e) {
	EA("afterupdate", e);
}
function EA(e, t) {
	WD.on(e, t);
}
function DA(e, t, n) {
	var r, i, a, o, s;
	K(t) && (n = t, t = ""), J(e) ? (r = e.type, i = e.event, o = e.update, s = e.publishNonRefinedEvent, n ||= e.action, a = e.refineEvent) : (r = e, i = t);
	function c(e) {
		return e.toLowerCase();
	}
	i = c(i || r);
	var l = a ? c(r) : i;
	sA[r] || (Js(kk.test(r) && kk.test(i)), a && Js(i !== r), sA[r] = {
		actionType: r,
		refinedEventType: i,
		nonRefinedEventType: l,
		update: o,
		action: n,
		refineEvent: a
	}, lA[i] = 1, a && s && (lA[l] = 1), cA[l] = r);
}
function OA(e, t) {
	lC.register(e, t);
}
function kA(e, t) {
	MA(fA, e, t, mk, "layout", !0);
}
function AA(e, t) {
	MA(fA, e, t, _k, "visual", !0);
}
var jA = [];
function MA(e, t, n, r, i, a) {
	if ((K(t) || J(t)) && (n = t, t = r), !(Ts(jA, n) >= 0)) {
		jA.push(n);
		var o = mD.wrapStageHandler(n, i);
		o.__prio = t, o.__raw = n, e.push(o);
	}
}
function NA(e, t) {
	mA[e] = t;
}
function PA(e, t, n) {
	var r = qD("registerMap");
	r && r(e, t, n);
}
var FA = WT;
AA(gk, cD), AA(yk, uD), AA(yk, dD), AA(gk, ID), AA(yk, LD), AA(Ck, ak), SA(Kw), CA(lk, qw), NA("default", pD), DA({
	type: K_,
	event: K_,
	update: K_
}, sc), DA({
	type: q_,
	event: q_,
	update: q_
}, sc), DA({
	type: J_,
	event: Z_,
	update: J_,
	action: sc,
	refineEvent: IA,
	publishNonRefinedEvent: !0
}), DA({
	type: Y_,
	event: Z_,
	update: Y_,
	action: sc,
	refineEvent: IA,
	publishNonRefinedEvent: !0
}), DA({
	type: X_,
	event: Z_,
	update: X_,
	action: sc,
	refineEvent: IA,
	publishNonRefinedEvent: !0
});
function IA(e, t, n, r) {
	return { eventContent: {
		selected: Nv(n),
		isFromClick: t.isFromClick || !1
	} };
}
xA("default", {}), xA("dark", MD);
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/DataDiffer.js
function LA(e) {
	return e == null ? 0 : e.length || 1;
}
function RA(e) {
	return e;
}
var zA = function() {
	function e(e, t, n, r, i, a) {
		this._old = e, this._new = t, this._oldKeyGetter = n || RA, this._newKeyGetter = r || RA, this.context = i, this._diffModeMultiple = a === "multiple";
	}
	return e.prototype.add = function(e) {
		return this._add = e, this;
	}, e.prototype.update = function(e) {
		return this._update = e, this;
	}, e.prototype.updateManyToOne = function(e) {
		return this._updateManyToOne = e, this;
	}, e.prototype.updateOneToMany = function(e) {
		return this._updateOneToMany = e, this;
	}, e.prototype.updateManyToMany = function(e) {
		return this._updateManyToMany = e, this;
	}, e.prototype.remove = function(e) {
		return this._remove = e, this;
	}, e.prototype.execute = function() {
		this[this._diffModeMultiple ? "_executeMultiple" : "_executeOneToOne"]();
	}, e.prototype._executeOneToOne = function() {
		var e = this._old, t = this._new, n = {}, r = Array(e.length), i = Array(t.length);
		this._initIndexMap(e, null, r, "_oldKeyGetter"), this._initIndexMap(t, n, i, "_newKeyGetter");
		for (var a = 0; a < e.length; a++) {
			var o = r[a], s = n[o], c = LA(s);
			if (c > 1) {
				var l = s.shift();
				s.length === 1 && (n[o] = s[0]), this._update && this._update(l, a);
			} else c === 1 ? (n[o] = null, this._update && this._update(s, a)) : this._remove && this._remove(a);
		}
		this._performRestAdd(i, n);
	}, e.prototype._executeMultiple = function() {
		var e = this._old, t = this._new, n = {}, r = {}, i = [], a = [];
		this._initIndexMap(e, n, i, "_oldKeyGetter"), this._initIndexMap(t, r, a, "_newKeyGetter");
		for (var o = 0; o < i.length; o++) {
			var s = i[o], c = n[s], l = r[s], u = LA(c), d = LA(l);
			if (u > 1 && d === 1) this._updateManyToOne && this._updateManyToOne(l, c), r[s] = null;
			else if (u === 1 && d > 1) this._updateOneToMany && this._updateOneToMany(l, c), r[s] = null;
			else if (u === 1 && d === 1) this._update && this._update(l, c), r[s] = null;
			else if (u > 1 && d > 1) this._updateManyToMany && this._updateManyToMany(l, c), r[s] = null;
			else if (u > 1) for (var f = 0; f < u; f++) this._remove && this._remove(c[f]);
			else this._remove && this._remove(c);
		}
		this._performRestAdd(a, r);
	}, e.prototype._performRestAdd = function(e, t) {
		for (var n = 0; n < e.length; n++) {
			var r = e[n], i = t[r], a = LA(i);
			if (a > 1) for (var o = 0; o < a; o++) this._add && this._add(i[o]);
			else a === 1 && this._add && this._add(i);
			t[r] = null;
		}
	}, e.prototype._initIndexMap = function(e, t, n, r) {
		for (var i = this._diffModeMultiple, a = 0; a < e.length; a++) {
			var o = "_ec_" + this[r](e[a], a);
			if (i || (n[a] = o), t) {
				var s = t[o], c = LA(s);
				c === 0 ? (t[o] = a, i && n.push(o)) : c === 1 ? t[o] = [s, a] : s.push(a);
			}
		}
	}, e;
}(), BA = function() {
	function e(e, t) {
		this._encode = e, this._schema = t;
	}
	return e.prototype.get = function() {
		return {
			fullDimensions: this._getFullDimensionNames(),
			encode: this._encode
		};
	}, e.prototype._getFullDimensionNames = function() {
		return this._cachedDimNames ||= this._schema ? this._schema.makeOutputDimensionNames() : [], this._cachedDimNames;
	}, e;
}();
function VA(e, t) {
	var n = {}, r = n.encode = {}, i = X(), a = [], o = [], s = {};
	U(e.dimensions, function(t) {
		var n = e.getDimensionInfo(t), c = n.coordDim;
		if (c) {
			var l = n.coordDimIndex;
			HA(r, c)[l] = t, n.isExtraCoord || (i.set(c, 1), WA(n.type) && (a[0] = t), HA(s, c)[l] = e.getDimensionIndex(n.name)), n.defaultTooltip && o.push(t);
		}
		k_.each(function(e, t) {
			var i = HA(r, t), a = n.otherDims[t];
			a != null && a !== !1 && (i[a] = n.name);
		});
	});
	var c = [], l = {};
	i.each(function(e, t) {
		var n = r[t];
		l[t] = n[0], c = c.concat(n);
	}), n.dataDimsOnCoord = c, n.dataDimIndicesOnCoord = W(c, function(t) {
		return e.getDimensionInfo(t).storeDimIndex;
	}), n.encodeFirstDimNotExtra = l;
	var u = r.label;
	u && u.length && (a = u.slice());
	var d = r.tooltip;
	return d && d.length ? o = d.slice() : o.length || (o = a.slice()), r.defaultedLabel = a, r.defaultedTooltip = o, n.userOutput = new BA(s, t), n;
}
function HA(e, t) {
	return e.hasOwnProperty(t) || (e[t] = []), e[t];
}
function UA(e) {
	return e === "category" ? "ordinal" : e === "time" ? "time" : "float";
}
function WA(e) {
	return e !== "ordinal" && e !== "time";
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/SeriesDimensionDefine.js
var GA = function() {
	function e(e) {
		this.otherDims = {}, e != null && H(this, e);
	}
	return e;
}(), KA = _m(), qA = {
	float: "f",
	int: "i",
	ordinal: "o",
	number: "n",
	time: "t"
}, JA = function() {
	function e(e) {
		this.dimensions = e.dimensions, this._dimOmitted = e.dimensionOmitted, this.source = e.source, this._fullDimCount = e.fullDimensionCount, this._updateDimOmitted(e.dimensionOmitted);
	}
	return e.prototype.isDimensionOmitted = function() {
		return this._dimOmitted;
	}, e.prototype._updateDimOmitted = function(e) {
		this._dimOmitted = e, e && (this._dimNameMap ||= ZA(this.source));
	}, e.prototype.getSourceDimensionIndex = function(e) {
		return Y(this._dimNameMap.get(e), -1);
	}, e.prototype.getSourceDimension = function(e) {
		var t = this.source.dimensionsDefine;
		if (t) return t[e];
	}, e.prototype.makeStoreSchema = function() {
		for (var e = this._fullDimCount, t = oT(this.source), n = !QA(e), r = "", i = [], a = 0, o = 0; a < e; a++) {
			var s = void 0, c = void 0, l = void 0, u = this.dimensions[o];
			if (u && u.storeDimIndex === a) s = t ? u.name : null, c = u.type, l = u.ordinalMeta, o++;
			else {
				var d = this.getSourceDimension(a);
				d && (s = t ? d.name : null, c = d.type);
			}
			i.push({
				property: s,
				type: c,
				ordinalMeta: l
			}), !t || s == null || u && u.isCalculationCoord || (r += n ? s.replace(/\`/g, "`1").replace(/\$/g, "`2") : s), r += "$", r += qA[c] || "f", l && (r += l.uid), r += "$";
		}
		var f = this.source;
		return {
			dimensions: i,
			hash: [
				f.seriesLayoutBy,
				f.startIndex,
				r
			].join("$$")
		};
	}, e.prototype.makeOutputDimensionNames = function() {
		for (var e = [], t = 0, n = 0; t < this._fullDimCount; t++) {
			var r = void 0, i = this.dimensions[n];
			if (i && i.storeDimIndex === t) i.isCalculationCoord || (r = i.name), n++;
			else {
				var a = this.getSourceDimension(t);
				a && (r = a.name);
			}
			e.push(r);
		}
		return e;
	}, e.prototype.appendCalculationDimension = function(e) {
		this.dimensions.push(e), e.isCalculationCoord = !0, this._fullDimCount++, this._updateDimOmitted(!0);
	}, e;
}();
function YA(e) {
	return e instanceof JA;
}
function XA(e) {
	for (var t = X(), n = 0; n < (e || []).length; n++) {
		var r = e[n], i = J(r) ? r.name : r;
		i != null && t.get(i) == null && t.set(i, n);
	}
	return t;
}
function ZA(e) {
	var t = KA(e);
	return t.dimNameMap ||= XA(e.dimensionsDefine);
}
function QA(e) {
	return e > 30;
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/SeriesData.js
var $A = J, ej = W, tj = typeof Int32Array > "u" ? Array : Int32Array, nj = "e\0\0", rj = -1, ij = [
	"hasItemOption",
	"_nameList",
	"_idList",
	"_invertedIndicesMap",
	"_dimSummary",
	"userOutput",
	"_rawData",
	"_dimValueGetter",
	"_nameDimIdx",
	"_idDimIdx",
	"_nameRepeatCount"
], aj = ["_approximateExtent"], oj, sj, cj, lj, uj, dj, fj, pj = function() {
	function e(e, t) {
		this.type = "list", this._dimOmitted = !1, this._nameList = [], this._idList = [], this._visual = {}, this._layout = {}, this._itemVisuals = [], this._itemLayouts = [], this._graphicEls = [], this._approximateExtent = {}, this._calculationInfo = {}, this.hasItemOption = !1, this.TRANSFERABLE_METHODS = [
			"cloneShallow",
			"downSample",
			"minmaxDownSample",
			"lttbDownSample",
			"map"
		], this.CHANGABLE_METHODS = ["filterSelf", "selectRange"], this.DOWNSAMPLE_METHODS = [
			"downSample",
			"minmaxDownSample",
			"lttbDownSample"
		];
		var n, r = !1;
		YA(e) ? (n = e.dimensions, this._dimOmitted = e.isDimensionOmitted(), this._schema = e) : (r = !0, n = e), n ||= ["x", "y"];
		for (var i = {}, a = [], o = {}, s = !1, c = {}, l = 0; l < n.length; l++) {
			var u = n[l], d = q(u) ? new GA({ name: u }) : u instanceof GA ? u : new GA(u), f = d.name;
			d.type = d.type || "float", d.coordDim || (d.coordDim = f, d.coordDimIndex = 0);
			var p = d.otherDims = d.otherDims || {};
			a.push(f), i[f] = d, c[f] != null && (s = !0), d.createInvertedIndices && (o[f] = []), r && (d.storeDimIndex = l), p.itemName === 0 && (this._nameDimIdx = d.storeDimIndex), p.itemId === 0 && (this._idDimIdx = d.storeDimIndex);
		}
		if (this.dimensions = a, this._dimInfos = i, this._initGetDimensionInfo(s), this.hostModel = t, this._invertedIndicesMap = o, this._dimOmitted) {
			var m = this._dimIdxToName = X();
			U(a, function(e) {
				m.set(i[e].storeDimIndex, e);
			});
		}
	}
	return e.prototype.getDimension = function(e) {
		var t = this._recognizeDimIndex(e);
		if (t == null) return e;
		if (t = e, !this._dimOmitted) return this.dimensions[t];
		var n = this._dimIdxToName.get(t);
		if (n != null) return n;
		var r = this._schema.getSourceDimension(t);
		if (r) return r.name;
	}, e.prototype.getDimensionIndex = function(e) {
		var t = this._recognizeDimIndex(e);
		if (t != null) return t;
		if (e == null) return -1;
		var n = this._getDimInfo(e);
		return n ? n.storeDimIndex : this._dimOmitted ? this._schema.getSourceDimensionIndex(e) : -1;
	}, e.prototype._recognizeDimIndex = function(e) {
		if (Ls(e) || e != null && !isNaN(e) && !this._getDimInfo(e) && (!this._dimOmitted || this._schema.getSourceDimensionIndex(e) < 0)) return +e;
	}, e.prototype._getStoreDimIndex = function(e) {
		return this.getDimensionIndex(e);
	}, e.prototype.getDimensionInfo = function(e) {
		return this._getDimInfo(this.getDimension(e));
	}, e.prototype._initGetDimensionInfo = function(e) {
		var t = this._dimInfos;
		this._getDimInfo = e ? function(e) {
			return t.hasOwnProperty(e) ? t[e] : void 0;
		} : function(e) {
			return t[e];
		};
	}, e.prototype.getDimensionsOnCoord = function() {
		return this._dimSummary.dataDimsOnCoord.slice();
	}, e.prototype.mapDimension = function(e, t) {
		var n = this._dimSummary;
		if (t == null) return n.encodeFirstDimNotExtra[e];
		var r = n.encode[e];
		return r ? r[t] : null;
	}, e.prototype.mapDimensionsAll = function(e) {
		return (this._dimSummary.encode[e] || []).slice();
	}, e.prototype.getStore = function() {
		return this._store;
	}, e.prototype.initData = function(e, t, n) {
		var r = this, i;
		if (e instanceof rE && (i = e), !i) {
			var a = this.dimensions, o = Zw(e) || Os(e) ? new pT(e, a.length) : e;
			i = new rE();
			var s = ej(a, function(e) {
				return {
					type: r._dimInfos[e].type,
					property: e
				};
			});
			i.initData(o, s, n);
		}
		this._store = i, this._nameList = (t || []).slice(), this._idList = [], this._nameRepeatCount = {}, this._doInit(0, i.count()), this._dimSummary = VA(this, this._schema), this.userOutput = this._dimSummary.userOutput;
	}, e.prototype.appendData = function(e) {
		var t = this._store.appendData(e);
		this._doInit(t[0], t[1]);
	}, e.prototype.appendValues = function(e, t) {
		var n = this._store.appendValues(e, t && t.length), r = n.start, i = n.end, a = this._shouldMakeIdFromName();
		if (this._updateOrdinalMeta(), t) for (var o = r; o < i; o++) {
			var s = o - r;
			this._nameList[o] = t[s], a && fj(this, o);
		}
	}, e.prototype._updateOrdinalMeta = function() {
		for (var e = this._store, t = this.dimensions, n = 0; n < t.length; n++) {
			var r = this._dimInfos[t[n]];
			r.ordinalMeta && e.collectOrdinalMeta(r.storeDimIndex, r.ordinalMeta);
		}
	}, e.prototype._shouldMakeIdFromName = function() {
		var e = this._store.getProvider();
		return this._idDimIdx == null && e.getSource().sourceFormat !== "typedArray" && !e.fillStorage;
	}, e.prototype._doInit = function(e, t) {
		if (!(e >= t)) {
			var n = this._store.getProvider();
			this._updateOrdinalMeta();
			var r = this._nameList, i = this._idList;
			if (n.getSource().sourceFormat === "original" && !n.pure) for (var a = [], o = e; o < t; o++) {
				var s = n.getItem(o, a);
				if (!this.hasItemOption && tm(s) && (this.hasItemOption = !0), s) {
					var c = s.name;
					r[o] == null && c != null && (r[o] = dm(c, null));
					var l = s.id;
					i[o] == null && l != null && (i[o] = dm(l, null));
				}
			}
			if (this._shouldMakeIdFromName()) for (var o = e; o < t; o++) fj(this, o);
			oj(this);
		}
	}, e.prototype.getApproximateExtent = function(e, t) {
		return this._approximateExtent[e] || this._store.getDataExtent(this._getStoreDimIndex(e), t);
	}, e.prototype.setApproximateExtent = function(e, t) {
		t = this.getDimension(t), this._approximateExtent[t] = e.slice();
	}, e.prototype.getCalculationInfo = function(e) {
		return this._calculationInfo[e];
	}, e.prototype.setCalculationInfo = function(e, t) {
		$A(e) ? H(this._calculationInfo, e) : this._calculationInfo[e] = t;
	}, e.prototype.getName = function(e) {
		var t = this.getRawIndex(e), n = this._nameList[t];
		return n == null && this._nameDimIdx != null && (n = cj(this, this._nameDimIdx, t)), n ??= "", n;
	}, e.prototype._getCategory = function(e, t) {
		var n = this._store.get(e, t), r = this._store.getOrdinalMeta(e);
		return r ? r.categories[n] : n;
	}, e.prototype.getId = function(e) {
		return sj(this, this.getRawIndex(e));
	}, e.prototype.count = function() {
		return this._store.count();
	}, e.prototype.get = function(e, t) {
		var n = this._store, r = this._dimInfos[e];
		if (r) return n.get(r.storeDimIndex, t);
	}, e.prototype.getByRawIndex = function(e, t) {
		var n = this._store, r = this._dimInfos[e];
		if (r) return n.getByRawIndex(r.storeDimIndex, t);
	}, e.prototype.getIndices = function() {
		return this._store.getIndices();
	}, e.prototype.getDataExtent = function(e) {
		return this._store.getDataExtent(this._getStoreDimIndex(e), null);
	}, e.prototype.getSum = function(e) {
		return this._store.getSum(this._getStoreDimIndex(e));
	}, e.prototype.getMedian = function(e) {
		return this._store.getMedian(this._getStoreDimIndex(e));
	}, e.prototype.getValues = function(e, t) {
		var n = this, r = this._store;
		return G(e) ? r.getValues(ej(e, function(e) {
			return n._getStoreDimIndex(e);
		}), t) : r.getValues(e);
	}, e.prototype.hasValue = function(e) {
		for (var t = this._dimSummary.dataDimIndicesOnCoord, n = 0, r = t.length; n < r; n++) if (isNaN(this._store.get(t[n], e))) return !1;
		return !0;
	}, e.prototype.indexOfName = function(e) {
		for (var t = 0, n = this._store.count(); t < n; t++) if (this.getName(t) === e) return t;
		return -1;
	}, e.prototype.getRawIndex = function(e) {
		return this._store.getRawIndex(e);
	}, e.prototype.indexOfRawIndex = function(e) {
		return this._store.indexOfRawIndex(e);
	}, e.prototype.rawIndexOf = function(e, t) {
		var n = e && this._invertedIndicesMap[e], r = n && n[t];
		return r == null || isNaN(r) ? rj : r;
	}, e.prototype.each = function(e, t, n) {
		K(e) && (n = t, t = e, e = []);
		var r = n || this, i = ej(lj(e), this._getStoreDimIndex, this);
		this._store.each(i, r ? Ps(t, r) : t);
	}, e.prototype.filterSelf = function(e, t, n) {
		K(e) && (n = t, t = e, e = []);
		var r = n || this, i = ej(lj(e), this._getStoreDimIndex, this);
		return this._store = this._store.filter(i, r ? Ps(t, r) : t), this;
	}, e.prototype.selectRange = function(e) {
		var t = this, n = {}, r = Ms(e), i = [];
		return U(r, function(r) {
			var a = t._getStoreDimIndex(r);
			n[a] = e[r], i.push(a);
		}), this._store = this._store.selectRange(n), this;
	}, e.prototype.mapArray = function(e, t, n) {
		K(e) && (n = t, t = e, e = []), n ||= this;
		var r = [];
		return this.each(e, function() {
			r.push(t && t.apply(this, arguments));
		}, n), r;
	}, e.prototype.map = function(e, t, n, r) {
		var i = n || r || this, a = ej(lj(e), this._getStoreDimIndex, this), o = dj(this);
		return o._store = this._store.map(a, i ? Ps(t, i) : t), o;
	}, e.prototype.modify = function(e, t, n, r) {
		var i = n || r || this, a = ej(lj(e), this._getStoreDimIndex, this);
		this._store.modify(a, i ? Ps(t, i) : t);
	}, e.prototype.downSample = function(e, t, n, r) {
		var i = dj(this);
		return i._store = this._store.downSample(this._getStoreDimIndex(e), t, n, r), i;
	}, e.prototype.minmaxDownSample = function(e, t) {
		var n = dj(this);
		return n._store = this._store.minmaxDownSample(this._getStoreDimIndex(e), t), n;
	}, e.prototype.lttbDownSample = function(e, t) {
		var n = dj(this);
		return n._store = this._store.lttbDownSample(this._getStoreDimIndex(e), t), n;
	}, e.prototype.getRawDataItem = function(e) {
		return this._store.getRawDataItem(e);
	}, e.prototype.getItemModel = function(e) {
		var t = this.hostModel;
		return new Kx(this.getRawDataItem(e), t, t && t.ecModel);
	}, e.prototype.diff = function(e) {
		var t = this;
		return new zA(e ? e.getStore().getIndices() : [], this.getStore().getIndices(), function(t) {
			return sj(e, t);
		}, function(e) {
			return sj(t, e);
		});
	}, e.prototype.getVisual = function(e) {
		var t = this._visual;
		return t && t[e];
	}, e.prototype.setVisual = function(e, t) {
		this._visual = this._visual || {}, $A(e) ? H(this._visual, e) : this._visual[e] = t;
	}, e.prototype.getItemVisual = function(e, t) {
		var n = this._itemVisuals[e];
		return (n && n[t]) ?? this.getVisual(t);
	}, e.prototype.hasItemVisual = function() {
		return this._itemVisuals.length > 0;
	}, e.prototype.ensureUniqueItemVisual = function(e, t) {
		var n = this._itemVisuals, r = n[e];
		r ||= n[e] = {};
		var i = r[t];
		return i ?? (i = this.getVisual(t), G(i) ? i = i.slice() : $A(i) && (i = H({}, i)), r[t] = i), i;
	}, e.prototype.setItemVisual = function(e, t, n) {
		var r = this._itemVisuals[e] || {};
		this._itemVisuals[e] = r, $A(t) ? H(r, t) : r[t] = n;
	}, e.prototype.clearAllVisual = function() {
		this._visual = {}, this._itemVisuals = [];
	}, e.prototype.setLayout = function(e, t) {
		$A(e) ? H(this._layout, e) : this._layout[e] = t;
	}, e.prototype.getLayout = function(e) {
		return this._layout[e];
	}, e.prototype.getItemLayout = function(e) {
		return this._itemLayouts[e];
	}, e.prototype.setItemLayout = function(e, t, n) {
		this._itemLayouts[e] = n ? H(this._itemLayouts[e] || {}, t) : t;
	}, e.prototype.clearItemLayouts = function() {
		this._itemLayouts.length = 0;
	}, e.prototype.setItemGraphicEl = function(e, t) {
		O_(this.hostModel && this.hostModel.seriesIndex, this.dataType, e, t), this._graphicEls[e] = t;
	}, e.prototype.getItemGraphicEl = function(e) {
		return this._graphicEls[e];
	}, e.prototype.eachItemGraphicEl = function(e, t) {
		U(this._graphicEls, function(n, r) {
			n && e && e.call(t, n, r);
		});
	}, e.prototype.cloneShallow = function(t) {
		return t ||= new e(this._schema ? this._schema : ej(this.dimensions, this._getDimInfo, this), this.hostModel), uj(t, this), t._store = this._store, t;
	}, e.prototype.wrapMethod = function(e, t) {
		var n = this[e];
		K(n) && (this.__wrappedMethods = this.__wrappedMethods || [], this.__wrappedMethods.push(e), this[e] = function() {
			var e = n.apply(this, arguments);
			return t.apply(this, [e].concat(Ks(arguments)));
		});
	}, e.internalField = function() {
		oj = function(e) {
			var t = e._invertedIndicesMap;
			U(t, function(n, r) {
				var i = e._dimInfos[r], a = i.ordinalMeta, o = e._store;
				if (a) {
					n = t[r] = new tj(a.categories.length);
					for (var s = 0; s < n.length; s++) n[s] = rj;
					for (var s = 0; s < o.count(); s++) n[o.get(i.storeDimIndex, s)] = s;
				}
			});
		}, cj = function(e, t, n) {
			return dm(e._getCategory(t, n), null);
		}, sj = function(e, t) {
			var n = e._idList[t];
			return n == null && e._idDimIdx != null && (n = cj(e, e._idDimIdx, t)), n ??= nj + t, n;
		}, lj = function(e) {
			return G(e) || (e = e == null ? [] : [e]), e;
		}, dj = function(t) {
			var n = new e(t._schema ? t._schema : ej(t.dimensions, t._getDimInfo, t), t.hostModel);
			return uj(n, t), n;
		}, uj = function(e, t) {
			U(ij.concat(t.__wrappedMethods || []), function(n) {
				t.hasOwnProperty(n) && (e[n] = t[n]);
			}), e.__wrappedMethods = t.__wrappedMethods, U(aj, function(n) {
				e[n] = xs(t[n]);
			}), e._calculationInfo = H({}, t._calculationInfo);
		}, fj = function(e, t) {
			var n = e._nameList, r = e._idList, i = e._nameDimIdx, a = e._idDimIdx, o = n[t], s = r[t];
			if (o == null && i != null && (n[t] = o = cj(e, i, t)), s == null && a != null && (r[t] = s = cj(e, a, t)), s == null && o != null) {
				var c = e._nameRepeatCount, l = c[o] = (c[o] || 0) + 1;
				s = o, l > 1 && (s += "__ec__" + l), r[t] = s;
			}
		};
	}(), e;
}();
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/helper/createDimensions.js
function mj(e, t) {
	Zw(e) || (e = $w(e)), t ||= {};
	var n = t.coordDimensions || [], r = t.dimensionsDefine || e.dimensionsDefine || [], i = X(), a = [], o = hj(e, n, r, t.dimensionsCount), s = t.canOmitUnusedDimensions && QA(o), c = r === e.dimensionsDefine, l = c ? ZA(e) : XA(r), u = t.encodeDefine;
	!u && t.encodeDefaulter && (u = t.encodeDefaulter(e, o));
	for (var d = X(u), f = new XT(o), p = 0; p < f.length; p++) f[p] = -1;
	function m(e) {
		var t = f[e];
		if (t < 0) {
			var n = r[e], i = J(n) ? n : { name: n }, o = new GA(), s = i.name;
			return s != null && l.get(s) != null && (o.name = o.displayName = s), i.type != null && (o.type = i.type), i.displayName != null && (o.displayName = i.displayName), f[e] = a.length, o.storeDimIndex = e, a.push(o), o;
		}
		return a[t];
	}
	if (!s) for (var p = 0; p < o; p++) m(p);
	d.each(function(e, t) {
		var n = Zp(e).slice();
		if (n.length === 1 && !q(n[0]) && n[0] < 0) d.set(t, !1);
		else {
			var r = d.set(t, []);
			U(n, function(e, n) {
				var i = q(e) ? l.get(e) : e;
				i != null && i < o && (r[n] = i, g(m(i), t, n));
			});
		}
	});
	var h = 0;
	U(n, function(e) {
		var t, n, r, i;
		if (q(e)) t = e, i = {};
		else {
			i = e, t = i.name;
			var a = i.ordinalMeta;
			i.ordinalMeta = null, i = H({}, i), i.ordinalMeta = a, n = i.dimsDef, r = i.otherDims, i.name = i.coordDim = i.coordDimIndex = i.dimsDef = i.otherDims = null;
		}
		var s = d.get(t);
		if (s !== !1) {
			if (s = Zp(s), !s.length) for (var l = 0; l < (n && n.length || 1); l++) {
				for (; h < o && m(h).coordDim != null;) h++;
				h < o && s.push(h++);
			}
			U(s, function(e, a) {
				var o = m(e);
				if (c && i.type != null && (o.type = i.type), g(ws(o, i), t, a), o.name == null && n) {
					var s = n[a];
					!J(s) && (s = { name: s }), o.name = o.displayName = s.name, o.defaultTooltip = s.defaultTooltip;
				}
				r && ws(o.otherDims, r);
			});
		}
	});
	function g(e, t, n) {
		k_.get(t) == null ? (e.coordDim = t, e.coordDimIndex = n, i.set(t, !0)) : e.otherDims[t] = n;
	}
	var _ = t.generateCoord, v = t.generateCoordCount, y = v != null;
	v = _ ? v || 1 : 0;
	var b = _ || "value";
	function x(e) {
		e.name ??= e.coordDim;
	}
	if (s) U(a, function(e) {
		x(e);
	}), a.sort(function(e, t) {
		return e.storeDimIndex - t.storeDimIndex;
	});
	else for (var S = 0; S < o; S++) {
		var C = m(S);
		C.coordDim ?? (C.coordDim = gj(b, i, y), C.coordDimIndex = 0, (!_ || v <= 0) && (C.isExtraCoord = !0), v--), x(C), C.type == null && (YC(e, S) === HC.Must || C.isExtraCoord && (C.otherDims.itemName != null || C.otherDims.seriesName != null)) && (C.type = "ordinal");
	}
	return zm(a, function(e) {
		return e.name;
	}, function(e, t) {
		t > 0 && (e.name += t - 1);
	}), new JA({
		source: e,
		dimensions: a,
		fullDimensionCount: o,
		dimensionOmitted: s
	});
}
function hj(e, t, n, r) {
	var i = Math.max(e.dimensionsDetectedCount || 1, t.length, n.length, r || 0);
	return U(t, function(e) {
		var t;
		J(e) && (t = e.dimsDef) && (i = Math.max(i, t.length));
	}), i;
}
function gj(e, t, n) {
	if (n || t.hasKey(e)) {
		for (var r = 0; t.hasKey(e + r);) r++;
		e += r;
	}
	return t.set(e, !0), e;
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/model/referHelper.js
var _j = function() {
	function e(e) {
		this.coordSysDims = [], this.axisMap = X(), this.categoryAxisMap = X(), this.coordSysName = e;
	}
	return e;
}();
function vj(e) {
	var t = e.get("coordinateSystem"), n = new _j(t), r = yj[t];
	if (r) return r(e, n, n.axisMap, n.categoryAxisMap), n;
}
var yj = {
	cartesian2d: function(e, t, n, r) {
		var i = e.getReferringComponents("xAxis", xm).models[0], a = e.getReferringComponents("yAxis", xm).models[0];
		t.coordSysDims = ["x", "y"], n.set("x", i), n.set("y", a), bj(i) && (r.set("x", i), t.firstCategoryDimIndex = 0), bj(a) && (r.set("y", a), t.firstCategoryDimIndex ??= 1);
	},
	singleAxis: function(e, t, n, r) {
		var i = e.getReferringComponents("singleAxis", xm).models[0];
		t.coordSysDims = ["single"], n.set("single", i), bj(i) && (r.set("single", i), t.firstCategoryDimIndex = 0);
	},
	polar: function(e, t, n, r) {
		var i = e.getReferringComponents("polar", xm).models[0], a = i.findAxisModel("radiusAxis"), o = i.findAxisModel("angleAxis");
		t.coordSysDims = ["radius", "angle"], n.set("radius", a), n.set("angle", o), bj(a) && (r.set("radius", a), t.firstCategoryDimIndex = 0), bj(o) && (r.set("angle", o), t.firstCategoryDimIndex ??= 1);
	},
	geo: function(e, t, n, r) {
		t.coordSysDims = ["lng", "lat"];
	},
	parallel: function(e, t, n, r) {
		var i = e.ecModel, a = i.getComponent("parallel", e.get("parallelIndex")), o = t.coordSysDims = a.dimensions.slice();
		U(a.parallelAxisIndex, function(e, a) {
			var s = i.getComponent("parallelAxis", e), c = o[a];
			n.set(c, s), bj(s) && (r.set(c, s), t.firstCategoryDimIndex ??= a);
		});
	},
	matrix: function(e, t, n, r) {
		var i = e.getReferringComponents("matrix", xm).models[0];
		t.coordSysDims = ["x", "y"];
		var a = i.getDimensionModel("x"), o = i.getDimensionModel("y");
		n.set("x", a), n.set("y", o), r.set("x", a), r.set("y", o);
	}
};
function bj(e) {
	return e.get("type") === "category";
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/helper/dataStackHelper.js
function xj(e, t, n) {
	n ||= {};
	var r = n.byIndex, i = n.stackedCoordDimension, a, o, s;
	Sj(t) ? a = t : (o = t.schema, a = o.dimensions, s = t.store);
	var c = !!(e && e.get("stack")), l, u, d, f, p = !0;
	function m(e) {
		return e.type !== "ordinal" && e.type !== "time";
	}
	if (U(a, function(e, t) {
		q(e) && (a[t] = e = { name: e }), m(e) || (p = !1);
	}), U(a, function(e, t) {
		c && !e.isExtraCoord && (!r && !l && e.ordinalMeta && (l = e), u || !m(e) || p && (e.coordDim === "x" || e.coordDim === "angle") || i && i !== e.coordDim || (u = e));
	}), u && !r && !l && (r = !0), u) {
		d = "__\0ecstackresult_" + e.id, f = "__\0ecstackedover_" + e.id, l && (l.createInvertedIndices = !0);
		var h = u.coordDim, g = u.type, _ = 0;
		U(a, function(e) {
			e.coordDim === h && _++;
		});
		var v = {
			name: d,
			coordDim: h,
			coordDimIndex: _,
			type: g,
			isExtraCoord: !0,
			isCalculationCoord: !0,
			storeDimIndex: a.length
		}, y = {
			name: f,
			coordDim: f,
			coordDimIndex: _ + 1,
			type: g,
			isExtraCoord: !0,
			isCalculationCoord: !0,
			storeDimIndex: a.length + 1
		};
		o ? (s && (v.storeDimIndex = s.ensureCalculationDimension(f, g), y.storeDimIndex = s.ensureCalculationDimension(d, g)), o.appendCalculationDimension(v), o.appendCalculationDimension(y)) : (a.push(v), a.push(y));
	}
	return {
		stackedDimension: u && u.name,
		stackedByDimension: l && l.name,
		isStackedByIndex: r,
		stackedOverDimension: f,
		stackResultDimension: d
	};
}
function Sj(e) {
	return !YA(e.schema);
}
function Cj(e, t) {
	return !!t && t === e.getCalculationInfo("stackedDimension");
}
function wj(e, t) {
	return Cj(e, t) ? e.getCalculationInfo("stackResultDimension") : t;
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/helper/createSeriesData.js
function Tj(e, t) {
	var n = e.get("coordinateSystem"), r = lC.get(n), i;
	return t && t.coordSysDims && (i = W(t.coordSysDims, function(e) {
		var n = { name: e }, r = t.axisMap.get(e);
		return r && (n.type = UA(r.get("type"))), n;
	})), i ||= r && (r.getDimensionsInfo ? r.getDimensionsInfo() : r.dimensions.slice()) || ["x", "y"], i;
}
function Ej(e, t, n) {
	var r, i;
	return n && U(e, function(e, a) {
		var o = e.coordDim, s = n.categoryAxisMap.get(o);
		s && (r ??= a, e.ordinalMeta = s.getOrdinalMeta(), t && (e.createInvertedIndices = !0)), e.otherDims.itemName != null && (i = !0);
	}), !i && r != null && (e[r].otherDims.itemName = 0), r;
}
function Dj(e, t, n) {
	n ||= {};
	var r = t.getSourceManager(), i, a = !1;
	e ? (a = !0, i = $w(e)) : (i = r.getSource(), a = i.sourceFormat === A_);
	var o = vj(t), s = Tj(t, o), c = n.useEncodeDefaulter, l = K(c) ? c : c ? Fs(GC, s, t) : null, u = {
		coordDimensions: s,
		generateCoord: n.generateCoord,
		encodeDefine: t.getEncode(),
		encodeDefaulter: l,
		canOmitUnusedDimensions: !a
	}, d = mj(i, u), f = Ej(d.dimensions, n.createInvertedIndices, o), p = a ? null : r.getSharedDataStore(d), m = xj(t, {
		schema: d,
		store: p
	}), h = new pj(d, t);
	h.setCalculationInfo(m);
	var g = f != null && Oj(i) ? function(e, t, n, r) {
		return r === f ? n : this.defaultDimValueGetter(e, t, n, r);
	} : null;
	return h.hasItemOption = !1, h.initData(a ? i : p, null, g), h;
}
function Oj(e) {
	if (e.sourceFormat === "original") return !G(em(kj(e.data || [])));
}
function kj(e) {
	for (var t = 0; t < e.length && e[t] == null;) t++;
	return e[t];
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/scale/Scale.js
var Aj = function() {
	function e() {}
	return e.prototype.isBlank = function() {
		return this._isBlank;
	}, e.prototype.setBlank = function(e) {
		this._isBlank = e;
	}, e;
}();
ah(Aj);
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/OrdinalMeta.js
var jj = 0, Mj = function() {
	function e(e) {
		this.categories = e.categories || [], this._needCollect = e.needCollect, this._deduplication = e.deduplication, this.uid = ++jj, this._onCollect = e.onCollect;
	}
	return e.createByAxisModel = function(t) {
		var n = t.option, r = n.data, i = r && W(r, Nj);
		return new e({
			categories: i,
			needCollect: !i,
			deduplication: n.dedplication !== !1
		});
	}, e.prototype.getOrdinal = function(e) {
		return this._getOrCreateMap().get(e);
	}, e.prototype.parseAndCollect = function(e) {
		var t, n = this._needCollect;
		if (!q(e) && !n) return e;
		if (n && !this._deduplication) return t = this.categories.length, this.categories[t] = e, this._onCollect && this._onCollect(e, t), t;
		var r = this._getOrCreateMap();
		return t = r.get(e), t ?? (n ? (t = this.categories.length, this.categories[t] = e, r.set(e, t), this._onCollect && this._onCollect(e, t)) : t = NaN), t;
	}, e.prototype._getOrCreateMap = function() {
		return this._map ||= X(this.categories);
	}, e;
}();
function Nj(e) {
	return J(e) && e.value != null ? e.value : e + "";
}
var Pj = Ms({
	needTransform: 1,
	normalize: 1,
	scale: 1,
	transformIn: 1,
	transformOut: 1,
	contain: 1,
	getExtent: 1,
	getExtentUnsafe: 1,
	setExtent: 1,
	setExtent2: 1,
	getFilter: 1,
	sanitize: 1,
	getDefaultStartValue: 1,
	freeze: 1
});
function Fj(e, t, n) {
	var r;
	e ||= {};
	var i = dS();
	if (i) {
		var a = i.createBreakScaleMapper(t, n);
		a.hasBreaks() && (U(Pj, function(t) {
			a[t] && (e[t] = Ps(a[t], a));
		}), r = a);
	}
	return r ?? Hj(e, n), {
		brk: r,
		mapper: e
	};
}
function Ij(e, t) {
	U(Pj, function(n) {
		e[n] = t[n];
	});
}
function Lj(e, t) {
	e.freeze = sc;
}
function Rj(e) {
	return e.getExtentUnsafe(0, 2);
}
function zj(e, t) {
	return e.getExtentUnsafe(1, t) || e.getExtentUnsafe(0, t);
}
function Bj(e) {
	var t = zj(e, 3);
	return t[1] - t[0];
}
function Vj(e) {
	var t = e.getExtentUnsafe(0, 3);
	return t[1] - t[0];
}
function Hj(e, t) {
	var n = e || {}, r = [];
	return n._extents = r, r[0] = t ? t.slice() : Om(), H(n, Uj), n;
}
var Uj = {
	needTransform: function() {
		return !1;
	},
	normalize: function(e) {
		var t = this._extents[1] || this._extents[0];
		return t[1] === t[0] ? .5 : (e - t[0]) / (t[1] - t[0]);
	},
	scale: function(e) {
		var t = this._extents[1] || this._extents[0];
		return e * (t[1] - t[0]) + t[0];
	},
	transformIn: function(e) {
		return e;
	},
	transformOut: function(e) {
		return e;
	},
	contain: function(e) {
		var t = zj(this, null);
		return e >= t[0] && e <= t[1];
	},
	getExtent: function() {
		return this._extents[0].slice();
	},
	getExtentUnsafe: function(e) {
		return this._extents[e];
	},
	setExtent: function(e, t) {
		Wj(this._extents, 0, e, t);
	},
	setExtent2: function(e, t, n) {
		var r = this._extents;
		r[e] || (r[e] = r[0].slice()), Wj(r, e, t, n);
	},
	freeze: function() {}
};
function Wj(e, t, n, r) {
	Pm(n, r) && (e[t][0] = n, e[t][1] = r);
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/scale/helper.js
function Gj(e) {
	return Kj(e) || Jj(e);
}
function Kj(e) {
	return e.type === "interval";
}
function qj(e) {
	return e.type === "time";
}
function Jj(e) {
	return e.type === "log";
}
function Yj(e) {
	return e.type === "ordinal";
}
function Xj(e) {
	var t = Pp(e), n = dp(10, t), r = cp(e / n);
	return r ? r === 2 ? r = 3 : r === 3 ? r = 5 : r *= 2 : r = 1, xp(r * n, -t);
}
function Zj(e) {
	return Cp(e) + 2;
}
function Qj(e, t) {
	return fp(e) / fp(t);
}
function $j(e, t, n) {
	var r = n && n.lookup;
	if (r) {
		for (var i = 0; i < r.from.length; i++) if (e === r.from[i]) return r.to[i];
	}
	return dp(t, e);
}
function eM(e, t, n) {
	var r = e.slice();
	if (r[0] === r[1]) {
		var i = n && n.ctnShp;
		if (r[0] !== 0) {
			var a = sp(r[0]);
			t[1] || (r[1] += a / 2), r[0] -= a / 2;
		} else i && (r[0] = -1), r[1] = 1;
	}
	return Nm(r[0]) && Nm(r[1]) || (r[0] = 0, r[1] = 1), r[1] < r[0] && r.reverse(), r;
}
function tM(e, t) {
	return [e[0] !== t[0], e[1] !== t[1]];
}
function nM(e, t) {
	return e ||= t, cp(op(e, 1));
}
function rM(e, t, n) {
	var r = Rj(e), i = r[0], a = e.count(), o = Math.max((t || 0) + 1, 1);
	i !== 0 && o > 1 && a / o > 2 && (i = Math.round(Math.ceil(i / o) * o)), i !== r[0] && c(r[0], !0, !0);
	for (var s = i; s <= r[1]; s += o) c(s, !1, s === r[0] || s === r[1]);
	s - o !== r[1] && c(r[1], !0, !0);
	function c(e, t, r) {
		n({
			value: e,
			offInterval: t
		}, r);
	}
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/scale/Ordinal.js
var iM = function(e) {
	V(t, e);
	function t(n) {
		var r = e.call(this) || this;
		r.type = "ordinal", r.parse = t.parse, Ij(r, t.decoratedMethods);
		var i = n.ordinalMeta;
		i ||= new Mj({}), G(i) && (i = new Mj({ categories: W(i, function(e) {
			return J(e) ? e.value : e;
		}) })), r._ordinalMeta = i;
		var a = Fj(null, null, n.extent || [0, i.categories.length - 1]);
		return r._mapper = a.mapper, Lj(r, a.mapper), r;
	}
	return t.parse = function(e) {
		return e == null ? e = NaN : q(e) ? (e = this._ordinalMeta.getOrdinal(e), e ??= NaN) : e = cp(e), e;
	}, t.prototype.getTicks = function() {
		var e = [];
		return rM(this, 0, function(t) {
			e.push(t);
		}), e;
	}, t.prototype.getMinorTicks = function(e) {}, t.prototype.setSortInfo = function(e) {
		if (e == null) this._ordinalNumbersByTick = this._ticksByOrdinalNumber = null;
		else {
			for (var t = e.ordinalNumbers, n = this._ordinalNumbersByTick = [], r = this._ticksByOrdinalNumber = [], i = 0, a = this._ordinalMeta.categories.length, o = ap(a, t.length); i < o; ++i) {
				var s = n[i] = t[i];
				r[s] = i;
			}
			for (var c = 0; i < a; ++i) {
				for (; r[c] != null;) c++;
				n[i] = c, r[c] = i;
			}
		}
	}, t.prototype._getTickNumber = function(e) {
		var t = this._ticksByOrdinalNumber;
		return t && e >= 0 && e < t.length ? t[e] : e;
	}, t.prototype.getRawOrdinalNumber = function(e) {
		var t = this._ordinalNumbersByTick;
		return t && e >= 0 && e < t.length ? t[e] : e;
	}, t.prototype.getLabel = function(e) {
		if (!this.isBlank()) {
			var t = this.getRawOrdinalNumber(e.value), n = this._ordinalMeta.categories[t];
			return n == null ? "" : n + "";
		}
	}, t.prototype.count = function() {
		var e = Rj(this._mapper);
		return e[1] - e[0] + 1;
	}, t.prototype.getOrdinalMeta = function() {
		return this._ordinalMeta;
	}, t.type = "ordinal", t.decoratedMethods = {
		needTransform: function() {
			return this._mapper.needTransform();
		},
		contain: function(e) {
			return this._mapper.contain(this._getTickNumber(e)) && e >= 0 && e < this._ordinalMeta.categories.length;
		},
		normalize: function(e) {
			return this._mapper.normalize(this._getTickNumber(e));
		},
		scale: function(e) {
			return this.getRawOrdinalNumber(cp(this._mapper.scale(e)));
		},
		transformIn: function(e, t) {
			return this._mapper.transformIn(this._getTickNumber(e), t);
		},
		transformOut: function(e, t) {
			return this.getRawOrdinalNumber(this._mapper.transformOut(e, t));
		},
		getExtent: function() {
			return this._mapper.getExtent();
		},
		getExtentUnsafe: function(e, t) {
			return this._mapper.getExtentUnsafe(e, t);
		},
		setExtent: function(e, t) {
			return this._mapper.setExtent(e, t);
		},
		setExtent2: function(e, t, n) {
			return this._mapper.setExtent2(e, t, n);
		}
	}, t;
}(Aj);
Aj.registerClass(iM);
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/scale/minorTicks.js
function aM(e, t, n, r) {
	for (var i = e.getTicks({ expandToNicedExtent: !0 }), a = [], o = e.getExtent(), s = 1; s < i.length; s++) {
		var c = i[s], l = i[s - 1];
		if (!(l.break || c.break)) {
			for (var u = 0, d = [], f = (c.value - l.value) / t, p = Zj(f); u < t - 1;) {
				var m = xp(l.value + (u + 1) * f, p);
				m > o[0] && m < o[1] && d.push(m), u++;
			}
			var h = dS();
			h && h.pruneTicksByBreak("auto", d, n, function(e) {
				return e;
			}, r, o), a.push(d);
		}
	}
	return a;
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/scale/Interval.js
var oM = function(e) {
	V(t, e);
	function t(n) {
		var r = e.call(this) || this;
		return r.type = "interval", r.parse = t.parse, n ||= {}, r.brk = Fj(r, fS(r, n), null).brk, r._cfg = {
			interval: 0,
			intervalPrecision: 2,
			intervalCount: void 0,
			niceExtent: void 0
		}, r;
	}
	return t.parse = function(e) {
		return e == null || e === "" ? NaN : Number(e);
	}, t.prototype.getConfig = function() {
		return xs(this._cfg);
	}, t.prototype.setConfig = function(e) {
		var t = Rj(this);
		this._cfg = e = xs(e), e.niceExtent ?? (e.niceExtent = t.slice()), e.intervalPrecision ?? (e.intervalPrecision = Zj(e.interval));
	}, t.prototype.getTicks = function(e) {
		e ||= {};
		var t = this._cfg, n = t.interval, r = Rj(this), i = t.niceExtent, a = t.intervalPrecision, o = dS(), s = this.brk, c = o && s, l = [];
		if (!n) return l;
		if (e.breakTicks === "only_break" && c) return o.addBreaksToTicks(l, s.breaks, r), l;
		var u = 3e3;
		r[0] < i[0] && l.push({ value: e.expandToNicedExtent ? xp(i[0] - n, a) : r[0] });
		for (var d = function(e, t) {
			return cp((t - e) / n);
		}, f = t.intervalCount, p = i[0], m = 0;; m++) {
			if (f == null) {
				if (p > i[1] || !isFinite(p) || !isFinite(i[1])) break;
			} else {
				if (m > f) break;
				p = ap(p, i[1]), m === f && (p = i[1]);
			}
			if (l.push({ value: p }), p = xp(p + n, a), s) {
				var h = s.calcNiceTickMultiple(p, d);
				h >= 0 && (p = xp(p + h * n, a));
			}
			if (l.length > 0 && p === l[l.length - 1].value) break;
			if (l.length > u) return [];
		}
		var g = l.length ? l[l.length - 1].value : i[1];
		return r[1] > g && l.push({ value: e.expandToNicedExtent ? xp(g + n, a) : r[1] }), c && o.pruneTicksByBreak(e.pruneByBreak, l, s.breaks, function(e) {
			return e.value;
		}, t.interval, r), c && e.breakTicks !== "none" && o.addBreaksToTicks(l, s.breaks, r), l;
	}, t.prototype.getMinorTicks = function(e) {
		return aM(this, e, pS(this), this._cfg.interval);
	}, t.prototype.getLabel = function(e, t) {
		if (e == null) return "";
		var n = t && t.precision;
		return n == null ? n = Cp(e.value) || 0 : n === "auto" && (n = this._cfg.intervalPrecision), ZS(xp(e.value, n, !0));
	}, t.type = "interval", t;
}(Aj);
Aj.registerClass(oM);
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/scale/Time.js
var sM = function(e, t, n, r) {
	for (; n < r;) {
		var i = n + r >>> 1;
		e[i][1] < t ? n = i + 1 : r = i;
	}
	return n;
}, cM = function(e) {
	V(t, e);
	function t(n) {
		var r = e.call(this) || this;
		return r.type = "time", r.parse = t.parse, r._locale = n.locale, r._useUTC = n.useUTC, r._interval = 0, r.brk = Fj(r, fS(r, n), null).brk, r;
	}
	return t.prototype.getLabel = function(e) {
		return NS(e.value, wS[MS(AS(this._minLevelUnit))] || wS.second, this._useUTC, this._locale);
	}, t.prototype.getFormattedLabel = function(e, t, n) {
		return PS(e, t, n, this._locale, this._useUTC);
	}, t.prototype.getTicks = function(e) {
		e ||= {};
		var t = this._interval, n = Rj(this), r = dS(), i = this.brk, a = r && i, o = [];
		if (!t) return o;
		var s = this._useUTC;
		if (a && e.breakTicks === "only_break") return dS().addBreaksToTicks(o, i.breaks, n), o;
		o = vM(this._minLevelUnit, this._approxInterval, s, n, Vj(this), i);
		var c = TS.length - 1, l = 0;
		return U(o, function(e) {
			e.time && (c = Math.min(c, Ts(TS, e.time.upperTimeUnit)), l = Math.max(l, e.time.level));
		}), a && dS().pruneTicksByBreak(e.pruneByBreak, o, i.breaks, function(e) {
			return e.value;
		}, this._approxInterval, n), a && e.breakTicks !== "none" && dS().addBreaksToTicks(o, i.breaks, n, function(e) {
			for (var t = Math.max(Ts(TS, FS(e.vmin, s)), Ts(TS, FS(e.vmax, s))), n = 0, r = 0; r < TS.length; r++) if (!uM(TS[r], e.vmin, e.vmax, s)) {
				n = r;
				break;
			}
			var i = Math.min(n, c);
			return {
				level: l,
				lowerTimeUnit: TS[Math.max(i, t)],
				upperTimeUnit: TS[i]
			};
		}), o;
	}, t.prototype.getMinorTicks = function(e) {
		return aM(this, e, pS(this), this._interval);
	}, t.prototype.setTimeInterval = function(e) {
		this._interval = e.interval, this._approxInterval = e.approxInterval, this._minLevelUnit = e.minLevelUnit;
	}, t.parse = function(e) {
		return Ls(e) ? Math.round(e) : +Mp(e);
	}, t.type = "time", t;
}(Aj), lM = [
	["second", hS],
	["minute", gS],
	["hour", _S],
	["quarter-day", _S * 6],
	["half-day", _S * 12],
	["day", vS * 1.2],
	["half-week", vS * 3.5],
	["week", vS * 7],
	["month", vS * 31],
	["quarter", vS * 95],
	["half-year", yS / 2],
	["year", yS]
];
function uM(e, t, n, r) {
	return IS(new Date(t), e, r).getTime() === IS(new Date(n), e, r).getTime();
}
function dM(e, t) {
	return e /= vS, e > 16 ? 16 : e > 7.5 ? 7 : e > 3.5 ? 4 : e > 1.5 ? 2 : 1;
}
function fM(e) {
	var t = 30 * vS;
	return e /= t, e > 6 ? 6 : e > 3 ? 3 : e > 2 ? 2 : 1;
}
function pM(e) {
	return e /= _S, e > 12 ? 12 : e > 6 ? 6 : e > 3.5 ? 4 : e > 2 ? 2 : 1;
}
function mM(e, t) {
	return e /= t ? gS : hS, e > 30 ? 30 : e > 20 ? 20 : e > 15 ? 15 : e > 10 ? 10 : e > 5 ? 5 : e > 2 ? 2 : 1;
}
function hM(e) {
	return op(Fp(e, !0), 1);
}
function gM(e, t, n) {
	var r = Math.max(0, Ts(TS, t) - 1);
	return IS(new Date(e), TS[r], n).getTime();
}
function _M(e, t) {
	var n = /* @__PURE__ */ new Date(0);
	n[e](1);
	var r = n.getTime();
	n[e](1 + t);
	var i = n.getTime() - r;
	return function(e, t) {
		return Math.max(0, Math.round((t - e) / i));
	};
}
function vM(e, t, n, r, i, a) {
	var o = ES, s = 0;
	function c(e, t, n, i, o, c, l) {
		for (var u = _M(o, e), d = t, f = new Date(d); d < n && d <= r[1] && (l.push({ value: d }), !(s++ > 3e3));) if (f[o](f[i]() + e), d = f.getTime(), a) {
			var p = a.calcNiceTickMultiple(d, u);
			p > 0 && (f[o](f[i]() + p * e), d = f.getTime());
		}
		l.push({
			value: d,
			notAdd: d > r[1]
		});
	}
	function l(e, i, a) {
		var o = [], s = !i.length;
		if (!uM(AS(e), r[0], r[1], n)) {
			s && (i = [{ value: gM(r[0], e, n) }, { value: r[1] }]);
			for (var l = 0; l < i.length - 1; l++) {
				var u = i[l].value, d = i[l + 1].value;
				if (u !== d) {
					var f = void 0, p = void 0, m = void 0, h = !1;
					switch (e) {
						case "year":
							f = Math.max(1, Math.round(t / vS / 365)), p = LS(n), m = WS(n);
							break;
						case "half-year":
						case "quarter":
						case "month":
							f = fM(t), p = RS(n), m = GS(n);
							break;
						case "week":
						case "half-week":
						case "day":
							f = dM(t, 31), p = zS(n), m = KS(n), h = !0;
							break;
						case "half-day":
						case "quarter-day":
						case "hour":
							f = pM(t), p = BS(n), m = qS(n);
							break;
						case "minute":
							f = mM(t, !0), p = VS(n), m = JS(n);
							break;
						case "second":
							f = mM(t, !1), p = HS(n), m = YS(n);
							break;
						case "millisecond": f = hM(t), p = US(n), m = XS(n);
					}
					d >= r[0] && u <= r[1] && c(f, u, d, p, m, h, o), e === "year" && a.length > 1 && l === 0 && a.unshift({ value: a[0].value - f });
				}
			}
			for (var l = 0; l < o.length; l++) a.push(o[l]);
		}
	}
	for (var u = [], d = [], f = 0, p = 0, m = 0; m < o.length; ++m) {
		var h = AS(o[m]);
		if (jS(o[m]) && (l(o[m], u[u.length - 1] || [], d), h !== (o[m + 1] ? AS(o[m + 1]) : null))) {
			if (d.length) {
				p = f, d.sort(function(e, t) {
					return e.value - t.value;
				});
				for (var g = [], _ = 0; _ < d.length; ++_) {
					var v = d[_].value;
					(_ === 0 || d[_ - 1].value !== v) && (g.push(d[_]), v >= r[0] && v <= r[1] && f++);
				}
				var y = i / t;
				if (f > y * 1.5 && p > y / 1.5 || (u.push(g), f > y || e === o[m])) break;
			}
			d = [];
		}
	}
	for (var b = As(W(u, function(e) {
		return As(e, function(e) {
			return e.value >= r[0] && e.value <= r[1] && !e.notAdd;
		});
	}), function(e) {
		return e.length > 0;
	}), x = b.length - 1, S = [], m = 0; m < b.length; ++m) for (var C = b[m], w = 0; w < C.length; ++w) {
		var T = FS(C[w].value, n);
		S.push({
			value: C[w].value,
			time: {
				level: x - m,
				upperTimeUnit: T,
				lowerTimeUnit: T
			}
		});
	}
	zm(S, Bm, null), S.sort(function(e, t) {
		return e.value - t.value;
	});
	var E = S[0], D = S[S.length - 1], O = FS(r[0], n), k = FS(r[1], n);
	return (!E || E.value > r[0]) && S.unshift({
		value: r[0],
		time: {
			level: 0,
			upperTimeUnit: O,
			lowerTimeUnit: O
		},
		notNice: !0
	}), (!D || D.value < r[1]) && S.push({
		value: r[1],
		time: {
			level: 0,
			upperTimeUnit: k,
			lowerTimeUnit: k
		},
		notNice: !0
	}), S;
}
var yM = function(e, t) {
	var n = e.getExtent();
	if (n[0] === n[1] && (n[0] -= vS, n[1] += vS), n[1] === -Infinity && n[0] === Infinity) {
		var r = /* @__PURE__ */ new Date();
		n[1] = +new Date(r.getFullYear(), r.getMonth(), r.getDate()), n[0] = n[1] - vS;
	}
	e.setExtent(n[0], n[1]);
	var i = nM(t.splitNumber, 10), a = Vj(e) / i, o = t.minInterval, s = t.maxInterval;
	o != null && a < o && (a = o), s != null && a > s && (a = s);
	var c = lM.length, l = Math.min(sM(lM, a, 0, c), c - 1), u = lM[l][1], d = lM[Math.max(l - 1, 0)][0];
	e.setTimeInterval({
		approxInterval: a,
		interval: u,
		minLevelUnit: d
	});
};
Aj.registerClass(cM);
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/scale/Log.js
var bM = 0, xM = 1, SM = 2, CM = function(e) {
	V(t, e);
	function t(n) {
		var r = e.call(this) || this;
		r.type = "log", r.parse = oM.parse, r.base = n.logBase || 10;
		var i = [], a = [], o = r._lookup = {
			from: i,
			to: a
		};
		i[bM] = i[xM] = a[bM] = a[xM] = NaN, Ij(r, t.mapperMethods);
		var s = dS(), c = n.breakOption, l = { lookup: o };
		return s && s.parseAxisBreakOptionInwardTransform(c, r, { noNegative: !0 }, SM, l), r.powStub = new oM({ breakParsed: l.original }), r.intervalStub = new oM({ breakParsed: l.transformed }), Lj(r, r.intervalStub), r;
	}
	return t.prototype.getTicks = function(e) {
		var t = this.base, n = this.powStub, r = dS(), i = this.intervalStub, a = { lookup: {
			from: i.getExtent(),
			to: n.getExtent()
		} };
		return W(i.getTicks(e || {}), function(e) {
			var i = e.value, o = $j(i, t, a), s;
			if (r) {
				var c = r.getTicksBreakOutwardTransform(this, e, pS(n), this._lookup);
				c && (s = c.vBreak, o = c.tickVal);
			}
			return {
				value: o,
				break: s
			};
		}, this);
	}, t.prototype.getMinorTicks = function(e) {
		return aM(this, e, pS(this.powStub), this.intervalStub.getConfig().interval);
	}, t.prototype.getLabel = function(e, t) {
		return this.intervalStub.getLabel(e, t);
	}, t.type = "log", t.mapperMethods = {
		needTransform: function() {
			return !0;
		},
		normalize: function(e) {
			return this.intervalStub.normalize(Qj(e, this.base));
		},
		scale: function(e) {
			return $j(this.intervalStub.scale(e), this.base, null);
		},
		transformIn: function(e, t) {
			return e = Qj(e, this.base), t && t.depth === 2 ? e : this.intervalStub.transformIn(e, t);
		},
		transformOut: function(e, t) {
			var n = t ? t.depth : null;
			return wM.depth = n, TM.lookup = this._lookup, $j(n === 2 ? e : this.intervalStub.transformOut(e, wM), this.base, TM);
		},
		contain: function(e) {
			return this.powStub.contain(e);
		},
		setExtent: function(e, t) {
			this.setExtent2(0, e, t);
		},
		setExtent2: function(e, t, n) {
			if (!(!Pm(t, n) || t <= 0 || n <= 0)) {
				var r = EM, i = EM;
				if (e === 0) {
					var a = this._lookup;
					r = a.to, i = a.from;
				}
				this.powStub.setExtent2(e, r[bM] = t, r[xM] = n);
				var o = this.base;
				this.intervalStub.setExtent2(e, i[bM] = Qj(t, o), i[xM] = Qj(n, o));
			}
		},
		getFilter: function() {
			return { g: 0 };
		},
		sanitize: function(e, t) {
			return Pm(t[0], t[1]) && Vp(e) && e <= 0 && (e = t[0]), e;
		},
		getDefaultStartValue: function() {
			return 1;
		},
		getExtent: function() {
			return this.powStub.getExtent();
		},
		getExtentUnsafe: function(e, t) {
			return t === null ? this.powStub.getExtentUnsafe(e, null) : this.intervalStub.getExtentUnsafe(e, t);
		}
	}, t;
}(Aj);
Aj.registerClass(CM);
var wM = {}, TM = {}, EM = [], DM = {
	value: 1,
	category: 1,
	time: 1,
	log: 1
}, OM = _m();
function kM(e) {
	var t = e.get("type");
	return (t == null || !oc(DM, t) && !Aj.getClass(t)) && (t = "value"), t;
}
function AM(e, t, n) {
	var r = dS(), i;
	switch (r && (i = VM(e, t, n)), t) {
		case "category": return new iM({
			ordinalMeta: e.getOrdinalMeta ? e.getOrdinalMeta() : e.getCategories(),
			extent: Om()
		});
		case "time": return new cM({
			locale: e.ecModel.getLocaleModel(),
			useUTC: e.ecModel.get("useUTC"),
			breakOption: i
		});
		case "log": return new CM({
			logBase: e.get("logBase"),
			breakOption: i
		});
		case "value": return new oM({ breakOption: i });
		default: return new ((Aj.getClass(t)) || oM)({});
	}
}
function jM(e, t, n) {
	var r = n ? zj(e, null) : e.getExtentUnsafe(0, null), i = r[0], a = r[1];
	return Pm(i, a) ? i === t || a === t ? 2 : i < t && a > t ? 1 : 3 : 3;
}
function MM(e) {
	OM(e).noOnMyZero = !0;
}
function NM(e) {
	return OM(e).noOnMyZero;
}
function PM(e) {
	var t = e.getLabelModel().get("formatter");
	if (e.type === "time") {
		var n = DS(t);
		return function(t, r) {
			return e.scale.getFormattedLabel(t, r, n);
		};
	}
	if (q(t)) return function(n) {
		var r = e.scale.getLabel(n);
		return t.replace("{value}", r ?? "");
	};
	if (K(t)) {
		if (e.type === "category") return function(n, r) {
			return t(FM(e, n), n.value - e.scale.getExtent()[0], null);
		};
		var r = dS();
		return function(n, i) {
			var a = null;
			return r && (a = r.makeAxisLabelFormatterParamBreak(a, n.break)), t(FM(e, n), i, a);
		};
	}
	return function(t) {
		return e.scale.getLabel(t);
	};
}
function FM(e, t) {
	var n = e.scale;
	return Yj(n) ? n.getLabel(t) : t.value;
}
function IM(e) {
	return e.get("interval") ?? "auto";
}
function LM(e) {
	return e.type === "category" && IM(e.getLabelModel()) === 0;
}
function RM(e, t) {
	var n = {};
	return U(e.mapDimensionsAll(t), function(t) {
		n[wj(e, t)] = !0;
	}), Ms(n);
}
function zM(e) {
	return e === "middle" || e === "center";
}
function BM(e) {
	return e.getShallow("show");
}
function VM(e, t, n) {
	var r = e.get("breaks", !0);
	if (r != null) return !dS() || !n || !HM(t) ? void 0 : r;
}
function HM(e) {
	return e !== "category";
}
function UM(e, t, n, r, i, a) {
	var o = Jj(e), s = o ? e.intervalStub : e;
	if (s.setExtent(r[0], r[1]), o) {
		var c = e.powStub, l = { depth: 2 }, u = e.transformOut(r[0], l), d = e.transformOut(r[1], l), f = tM(n, r);
		t[0] && !f[0] && (u = i[0]), t[1] && !f[1] && (d = i[1]), c.setExtent(u, d);
	}
	s.setConfig(a);
}
function WM(e, t) {
	return Yj(e) ? e.getRawOrdinalNumber(t.value) : t.value;
}
function GM(e, t) {
	return Yj(e) && !!t.get("boundaryGap");
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/axisModelCommonMixin.js
var KM = function() {
	function e() {}
	return e.prototype.needIncludeZero = function() {
		return !this.option.scale;
	}, e.prototype.getCoordSysModel = function() {}, e;
}(), qM = Lm(), JM = _m(), YM = _m();
function XM(e, t) {
	var n = e.model, r = JM(eO(n.ecModel)).keyed, i = r && r.get(t);
	return i && i.get(n.uid);
}
function ZM(e, t) {
	return eN(XM(e, t));
}
function QM(e, t) {
	var n = [];
	return $M(e.model.ecModel, function(e) {
		for (var r = 0; r < t.length; r++) t[r] && e.serByIdx[t[r].seriesIndex] && n.push(eN(e));
	}), n;
}
function $M(e, t) {
	var n = JM(eO(e)).keyed;
	n && n.each(function(e, n) {
		e.each(function(e, r) {
			t(e, n, r);
		});
	});
}
function eN(e) {
	return { liPosMinGap: e ? e.liPosMinGap : void 0 };
}
function tN(e, t) {
	var n = e.model.ecModel, r = JM(eO(n)).axSer;
	r && rN(n, r.get(e.model.uid), t);
}
function nN(e, t, n) {
	var r = XM(e, t);
	r && rN(e.model.ecModel, r.sers, n);
}
function rN(e, t, n) {
	if (t) for (var r = 0; r < t.length; r++) {
		var i = t[r];
		e.isSeriesFiltered(i) || n(i);
	}
}
function iN(e, t, n) {
	var r = JM(eO(e)).keyed, i = r && r.get(t);
	i && i.each(function(e) {
		n(e.axis);
	});
}
function aN(e, t) {
	var n = e.model, r = JM(eO(n.ecModel)).keys;
	r && U(r.get(n.uid), function(e) {
		t(e);
	});
}
function oN(e) {
	var t = YM($D(e)), n = t.keyed ||= X();
	$M(e, function(t, r, i) {
		var a = n.get(r) || n.set(r, X()), o = a.get(i) || a.set(i, {});
		t.metrics.liPosMinGap && cN.liPosMinGap(e, t, o);
	});
}
function sN(e, t) {
	cN[e] = t;
}
var cN = {};
function lN(e, t, n) {
	if (e) {
		var r = t.ecModel, i = JM(eO(r)), a = e.model.uid, o = i.axSer ||= X();
		(o.get(a) || o.set(a, [])).push(t);
		var s = t.subType, c = t.getBaseAxis() === e, l = fN.get(uN(s, c, n)) || fN.get(uN(s, c, null));
		if (l) {
			var u = i.keyed ||= X(), d = i.keys ||= X(), f = l.key, p = u.get(f) || u.set(f, X()), m = p.get(a);
			m || (m = p.set(a, {
				axis: e,
				sers: [],
				serByIdx: []
			}), m.metrics = l.getMetrics(e), (d.get(a) || d.set(a, [])).push(f)), m.sers.push(t), m.serByIdx[t.seriesIndex] = t;
		}
	}
}
function uN(e, t, n) {
	return e + "|&" + Y(t, !0) + "|&" + (n || "");
}
function dN(e, t) {
	var n = uN(t.seriesType, t.baseAxis, t.coordSysType);
	fN.set(n, t), qM(e, function() {
		e.registerProcessor(e.PRIORITY.PROCESSOR.AXIS_STATISTICS, { overallReset: oN });
	});
}
var fN = X(), pN = _m(), mN = 3, hN = function() {
	function e(e, t, n, r, i) {
		var a = Yj(e), o = a ? t.getCategories().length : null, s;
		if (a) {
			var c = t.getCategories(!0);
			s = c && !c.length;
		}
		var l = n.slice();
		(Kj(e) || Jj(e) || qj(e)) && (Am(l, _N(e, t.get("dataMin", !0))), jm(l, _N(e, t.get("dataMax", !0)))), Fm(l) || (l[0] = l[1] = NaN);
		var u = [], d = [!1, !1], f = t.get("min", !0);
		f === "dataMin" ? (u[0] = l[0], d[0] = !0) : (u[0] = _N(e, K(f) ? f({
			min: l[0],
			max: l[1]
		}) : f), d[0] = u[0] != null);
		var p = t.get("max", !0);
		p === "dataMax" ? (u[1] = l[1], d[1] = !0) : (u[1] = _N(e, K(p) ? p({
			min: l[0],
			max: l[1]
		}) : p), d[1] = u[1] != null);
		var m = vN(e, t), h = a ? null : l[1] - l[0] || Math.abs(l[0]);
		u[0] ??= a ? s ? l[0] : o ? 0 : NaN : l[0] - m[0] * h, u[1] ??= a ? s ? l[1] : o ? o - 1 : NaN : l[1] + m[1] * h, !Nm(u[0]) && (u[0] = NaN), !Nm(u[1]) && (u[1] = NaN);
		var g = s || Us(u[0]) || Us(u[1]) || a && !o, _ = Kj(e), v = _ && t.needIncludeZero && t.needIncludeZero();
		v && (u[0] > 0 && u[1] > 0 && !d[0] && (u[0] = 0), u[0] < 0 && u[1] < 0 && !d[1] && (u[1] = 0));
		var y = !1;
		u[0] > u[1] && (u.reverse(), y = !0);
		var b = _N(e, t.get("startValue", !0)), x = b != null;
		!Vp(b) && r && (b = e.getDefaultStartValue ? e.getDefaultStartValue() : 0), Vp(b) && (x || !_ || v) && (b < u[0] && !d[0] ? (u[0] = b, d[0] = !0) : b > u[1] && !d[1] && (u[1] = b, d[1] = !0)), gN(this._i = {
			scale: e,
			dataMM: l,
			noZoomEffMM: u,
			zoomMM: [],
			fixMM: d,
			zoomFixMM: [!1, !1],
			startValue: b,
			isBlank: g,
			incl0: v,
			tggAxInv: y,
			ctnShp: i
		}, u);
	}
	return e.prototype.makeNoZoom = function() {
		return this._i.noZoomEffMM.slice();
	}, e.prototype.makeFinal = function() {
		var e = this._i, t = e.zoomMM, n = e.noZoomEffMM, r = e.zoomFixMM, i = e.fixMM, a = {
			fixMM: i,
			zoomFixMM: r,
			isBlank: e.isBlank,
			incl0: e.incl0,
			tggAxInv: e.tggAxInv,
			ctnShp: e.ctnShp,
			effMM: n.slice()
		}, o = a.effMM;
		return t[0] != null && (o[0] = t[0], i[0] = r[0] = !0), t[1] != null && (o[1] = t[1], i[1] = r[1] = !0), gN(e, o), a;
	}, e.prototype.makeRenderInfo = function() {
		return { startValue: this._i.startValue };
	}, e.prototype.setZoomMM = function(e, t) {
		this._i.zoomMM[e] = t;
	}, e;
}();
function gN(e, t) {
	var n = e.scale, r = e.dataMM;
	n.sanitize && (t[0] = n.sanitize(t[0], r), t[1] = n.sanitize(t[1], r), Im(t));
}
function _N(e, t) {
	return t == null ? null : Us(t) ? NaN : e.parse(t);
}
function vN(e, t) {
	var n;
	if (Yj(e)) n = [0, 0];
	else {
		var r = t.get("boundaryGap");
		typeof r == "boolean" && (r = null), n = G(r) ? r : [r, r];
	}
	return [yN(n[0]), yN(n[1])];
}
function yN(e) {
	return kf(typeof e == "boolean" ? 0 : e, 1) || 0;
}
function bN(e) {
	var t = pN(e.scale);
	return t.extent ||= Om(), t;
}
function xN(e, t) {
	bN(e).dimIdxInCoord = t.get(e.dim);
}
function SN(e, t) {
	var n = e.scale, r = e.model, i = e.dim;
	n.rawExtentInfo || CN(n, e, i, r, t);
}
function CN(e, t, n, r, i) {
	var a = bN(t), o = a.extent, s = !1;
	tN(t, function(r) {
		if (r.boxCoordinateSystem) {
			var i = pC(r).coord, c = a.dimIdxInCoord;
			if (c >= 0 && G(i)) {
				var l = i[c];
				l != null && !G(l) && km(o, e.parse(l));
			}
		} else if (r.coordinateSystem) {
			var u = r.getData();
			if (u) {
				var d = e.getFilter ? e.getFilter() : null;
				U(RM(u, n), function(e) {
					Mm(o, u.getApproximateExtent(e, d));
				});
			}
			r.__requireStartValue && r.__requireStartValue(t) && (s = !0);
		}
	});
	var c = kN(e, t, r);
	TN(e, new hN(e, r, o, s, c), i), a.extent = null;
}
function wN(e, t) {
	var n = e.scale;
	TN(n, new hN(n, e.model, t, !1, !1), mN);
}
function TN(e, t, n) {
	e.rawExtentInfo = t, t.from = n;
}
function EN(e, t) {
	DN.set(e, t);
}
var DN = X();
function ON(e, t, n, r, i) {
	e.rawExtentInfo || wN({
		scale: e,
		model: t
	}, i || Om());
	var a = e.rawExtentInfo.makeFinal(), o = a.effMM;
	return e.setExtent(o[0], o[1]), e.setBlank(a.isBlank), r && a.tggAxInv && n && !n.get("legacyMinMaxDontInverseAxis") && (r.inverse = !r.inverse), a;
}
function kN(e, t, n) {
	var r = GM(e, n), i = n.get("containShape", !0);
	if (i == null && !r && (i = !0), !i) return !1;
	var a = !1;
	return aN(t, function(e) {
		a = !!DN.get(e) || a;
	}), a;
}
function AN(e, t, n, r) {
	if (n.ctnShp) {
		var i;
		if (aN(e, function(t) {
			var n = DN.get(t);
			if (n) {
				var a = n(e, r);
				a && (i ||= [0, 0], Am(i, a[0]), jm(i, a[1]), MM(e));
			}
		}), i) {
			var a = t.getExtent();
			if (Yj(t)) e.onBand || t.setExtent2(1, ap(a[0], a[0] + i[0]), op(a[1], a[1] + i[1]));
			else {
				var o = a.slice();
				n.zoomFixMM[0] || (o[0] = ap(o[0], t.transformOut(t.transformIn(o[0], null) + i[0], null))), n.zoomFixMM[1] || (o[1] = op(o[1], t.transformOut(t.transformIn(o[1], null) + i[1], null))), (o[0] < a[0] || o[1] > a[1]) && t.setExtent2(1, o[0], o[1]);
			}
		}
	}
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/axisNiceTicks.js
function jN(e, t) {
	var n = Jj(e), r = n ? e.intervalStub : e, i = t.fixMinMax || [], a = n ? e.getExtent() : null, o = r.getExtent(), s = eM(o, i, t.rawExtentResult);
	r.setExtent(s[0], s[1]), s = r.getExtent();
	var c = n ? NN(r, t) : MN(r, t), l = c.intervalPrecision, u = c.interval, d = t.userInterval;
	d != null && (c.interval = d, c.intervalPrecision = Zj(d)), i[0] || (s[0] = xp(lp(s[0] / u) * u, l)), i[1] || (s[1] = xp(up(s[1] / u) * u, l)), d != null && (c.niceExtent = s.slice()), UM(e, i, o, s, a, c);
}
function MN(e, t) {
	var n = nM(t.splitNumber, 5), r = Vj(e), i = t.minInterval, a = t.maxInterval, o = Fp(r / n, !0);
	i != null && o < i && (o = i), a != null && o > a && (o = a);
	var s = Zj(o), c = e.getExtent(), l = [xp(up(c[0] / o) * o, s), xp(lp(c[1] / o) * o, s)];
	return {
		interval: o,
		intervalPrecision: s,
		niceExtent: l
	};
}
function NN(e, t) {
	var n = nM(t.splitNumber, 10), r = e.getExtent(), i = Vj(e), a = op(Np(i), 1);
	n / i * a <= .5 && (a *= 10);
	var o = Zj(a), s = [xp(up(r[0] / a) * a, o), xp(lp(r[1] / a) * a, o)];
	return {
		intervalPrecision: o,
		interval: a,
		niceExtent: s
	};
}
function PN(e) {
	var t = e.scale, n = e.model, r = n.axis, i = n.ecModel;
	FN(t, n, r, i, null);
}
function FN(e, t, n, r, i) {
	var a = ON(e, t, r, n, i), o = Kj(e) || qj(e);
	IN(e, {
		splitNumber: t.get("splitNumber"),
		fixMinMax: a.fixMM,
		userInterval: t.get("interval"),
		minInterval: o ? t.get("minInterval") : null,
		maxInterval: o ? t.get("maxInterval") : null,
		rawExtentResult: a
	}), n && r && AN(n, e, a, r);
}
function IN(e, t) {
	LN[e.type](e, t);
}
var LN = {
	interval: jN,
	log: jN,
	time: yM,
	ordinal: sc
}, RN = [], zN = {
	registerPreprocessor: SA,
	registerProcessor: CA,
	registerPostInit: wA,
	registerPostUpdate: TA,
	registerUpdateLifecycle: EA,
	registerAction: DA,
	registerCoordinateSystem: OA,
	registerLayout: kA,
	registerVisual: AA,
	registerTransform: FA,
	registerLoading: NA,
	registerMap: PA,
	registerImpl: KD,
	PRIORITY: wk,
	ComponentModel: MC,
	ComponentView: VE,
	SeriesModel: ME,
	ChartView: GE,
	registerComponentModel: function(e) {
		MC.registerClass(e);
	},
	registerComponentView: function(e) {
		VE.registerClass(e);
	},
	registerSeriesModel: function(e) {
		ME.registerClass(e);
	},
	registerChartView: function(e) {
		GE.registerClass(e);
	},
	registerCustomSeries: function(e, t) {
		YD(e, t);
	},
	registerSubTypeDefaulter: function(e, t) {
		MC.registerSubTypeDefaulter(e, t);
	},
	registerPainter: function(e, t) {
		tp(e, t);
	}
};
function BN(e) {
	G(e) ? U(e, function(e) {
		BN(e);
	}) : Ts(RN, e) >= 0 || (RN.push(e), K(e) && (e = { install: e }), e.install(zN));
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/axisTickLabelBuilder.js
var VN = _m(), HN = _m(), UN = {
	estimate: 1,
	determine: 2
};
function WN(e) {
	return {
		out: { noPxChangeTryDetermine: [] },
		kind: e
	};
}
function GN(e, t) {
	var n = e.getLabelModel().get("customValues");
	if (n) {
		var r = e.scale;
		return { labels: W(qN(n, r), function(t, n) {
			return {
				formattedLabel: PM(e)(t, n),
				rawLabel: r.getLabel(t),
				tick: t
			};
		}) };
	}
	return e.type === "category" ? JN(e, t) : ZN(e);
}
function KN(e, t, n) {
	var r = e.scale, i = e.getTickModel().get("customValues");
	return i ? { ticks: qN(i, r) } : e.type === "category" ? XN(e, t) : { ticks: r.getTicks(n) };
}
function qN(e, t) {
	var n = t.getExtent(), r = [];
	return U(e, function(e) {
		e = t.parse(e), e >= n[0] && e <= n[1] && r.push(e);
	}), zm(r, Vm, null), Sp(r), W(r, function(e) {
		return { value: e };
	});
}
function JN(e, t) {
	var n = e.getLabelModel(), r = YN(e, n, t);
	return !n.get("show") || e.scale.isBlank() ? { labels: [] } : r;
}
function YN(e, t, n) {
	var r = $N(e), i = IM(t), a = n.kind === UN.estimate;
	if (!a) {
		var o = tP(r, i);
		if (o) return o;
	}
	var s, c;
	K(i) ? s = cP(e, i, !1) : (c = i === "auto" ? rP(e, n) : i, s = cP(e, c, !1));
	var l = {
		labels: s,
		labelCategoryInterval: c
	};
	return a ? n.out.noPxChangeTryDetermine.push(function() {
		return nP(r, i, l), !0;
	}) : nP(r, i, l), l;
}
function XN(e, t) {
	var n = QN(e), r = IM(t), i = tP(n, r);
	if (i) return i;
	var a, o;
	if ((!t.get("show") || e.scale.isBlank()) && (a = []), K(r)) a = cP(e, r, !0);
	else if (r === "auto") {
		var s = YN(e, e.getLabelModel(), WN(UN.determine));
		o = s.labelCategoryInterval, a = W(s.labels, function(e) {
			return e.tick;
		});
	} else o = r, a = cP(e, o, !0);
	return nP(n, r, {
		ticks: a,
		tickCategoryInterval: o
	});
}
function ZN(e) {
	var t = e.scale.getTicks(), n = PM(e);
	return { labels: W(t, function(t, r) {
		return {
			formattedLabel: n(t, r),
			rawLabel: e.scale.getLabel(t),
			tick: t
		};
	}) };
}
var QN = eP("axisTick"), $N = eP("axisLabel");
function eP(e) {
	return function(t) {
		return HN(t)[e] || (HN(t)[e] = { list: [] });
	};
}
function tP(e, t) {
	for (var n = 0; n < e.list.length; n++) if (e.list[n].key === t) return e.list[n].value;
}
function nP(e, t, n) {
	return e.list.push({
		key: t,
		value: n
	}), n;
}
function rP(e, t) {
	if (t.kind === UN.estimate) {
		var n = e.calculateCategoryInterval(t);
		return t.out.noPxChangeTryDetermine.push(function() {
			return HN(e).autoInterval = n, !0;
		}), n;
	}
	return HN(e).autoInterval ?? (HN(e).autoInterval = e.calculateCategoryInterval(t));
}
function iP(e, t) {
	var n = t.kind, r = sP(e), i = PM(e), a = (r.axisRotate - r.labelRotate) / 180 * Math.PI, o = e.scale, s = o.getExtent(), c = o.count();
	if (s[1] - s[0] < 1) return 0;
	var l = 1, u = 40;
	c > u && (l = Math.max(1, Math.floor(c / u)));
	for (var d = s[0], f = e.dataToCoord(d + 1) - e.dataToCoord(d), p = Math.abs(f * Math.cos(a)), m = Math.abs(f * Math.sin(a)), h = 0, g = 0; d <= s[1]; d += l) {
		var _ = 0, v = 0, y = Tf(i({ value: d }), r.font, "center", "top");
		_ = y.width * 1.3, v = y.height * 1.3, h = Math.max(h, _, 7), g = Math.max(g, v, 7);
	}
	var b = h / p, x = g / m;
	isNaN(b) && (b = Infinity), isNaN(x) && (x = Infinity);
	var S = Math.max(0, Math.floor(Math.min(b, x)));
	return n === UN.estimate ? (t.out.noPxChangeTryDetermine.push(Ps(aP, null, e, S, c)), S) : oP(e, S, c) ?? S;
}
function aP(e, t, n) {
	return oP(e, t, n) == null;
}
function oP(e, t, n) {
	var r = VN(e.model), i = e.getExtent(), a = r.lastAutoInterval, o = r.lastTickCount;
	if (a != null && o != null && Math.abs(a - t) <= 1 && Math.abs(o - n) <= 1 && a > t && r.axisExtent0 === i[0] && r.axisExtent1 === i[1]) return a;
	r.lastTickCount = n, r.lastAutoInterval = t, r.axisExtent0 = i[0], r.axisExtent1 = i[1];
}
function sP(e) {
	var t = e.getLabelModel();
	return {
		axisRotate: e.getRotate ? e.getRotate() : e.isHorizontal && !e.isHorizontal() ? 90 : 0,
		labelRotate: t.get("rotate") || 0,
		font: t.getFont()
	};
}
function cP(e, t, n) {
	var r = PM(e), i = e.scale, a = [], o = K(t);
	return rM(i, o ? 0 : t, function(e, s) {
		var c = i.getLabel(e);
		if (o) {
			var l = !!t(e.value, c);
			if (e.offInterval = !l, !l && !s) return;
		}
		a.push(n ? e : {
			formattedLabel: r(e),
			rawLabel: c,
			tick: e
		});
	}), a;
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/axisBand.js
var lP = .8;
function uP(e, t) {
	t ||= {};
	var n = {
		w: NaN,
		w2: NaN
	}, r = e.scale, i = t.fromStat, a = t.min, o = Bj(r);
	Vp(o) || (o = NaN);
	var s = e.getExtent(), c = sp(s[1] - s[0]);
	return Yj(r) ? dP(n, e, o, c) : i && fP(n, e, o, c, i), a != null && (n.w = Vp(n.w) ? op(a, n.w) : a), n;
}
function dP(e, t, n, r) {
	var i = t.onBand, a = n + +!!i;
	a === 0 && (a = 1), e.w = r / a, !i && n && r && (e.w2 = e.w * n / r);
}
function fP(e, t, n, r, i) {
	var a = !1, o = -Infinity;
	U(i.key ? [ZM(t, i.key)] : QM(t, i.sers || []), function(e) {
		var t = e.liPosMinGap;
		t != null && (t > 0 ? (t > o && (o = t), a = !1) : t === -2 && (a = !0));
	}), Vp(n) && n > 0 && Vp(o) ? (e.w = r / n * o, e.w2 = o) : a && (e.w = r * lP, e.w2 = e.w * n / r);
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/Axis.js
var pP = [0, 1], mP = function() {
	function e(e, t, n) {
		this.onBand = !1, this.inverse = !1, this.dim = e, this.scale = t, this._extent = n || [0, 0];
	}
	return e.prototype.contain = function(e) {
		var t = this._extent, n = Math.min(t[0], t[1]), r = Math.max(t[0], t[1]);
		return e >= n && e <= r;
	}, e.prototype.containData = function(e) {
		return this.scale.contain(this.scale.parse(e));
	}, e.prototype.getExtent = function() {
		return this._extent.slice();
	}, e.prototype.setExtent = function(e, t) {
		var n = this._extent;
		n[0] = e, n[1] = t;
	}, e.prototype.dataToCoord = function(e, t) {
		var n = this.scale;
		return e = n.normalize(n.parse(e)), gp(e, pP, hP(this), t);
	}, e.prototype.coordToData = function(e, t) {
		var n = gp(e, hP(this), pP, t);
		return this.scale.scale(n);
	}, e.prototype.pointToData = function(e, t) {}, e.prototype.getTicksCoords = function(e) {
		e ||= {};
		var t = e.tickModel || this.getTickModel(), n = W(KN(this, t, {
			breakTicks: e.breakTicks,
			pruneByBreak: e.pruneByBreak
		}).ticks, function(e) {
			return {
				coord: this.dataToCoord(WM(this.scale, e)),
				tick: e
			};
		}, this), r = t.get("alignWithLabel"), i = gP(this, n, r);
		return W(n, function(e) {
			return {
				coord: e.coord,
				tickValue: e.tick.value,
				onBand: i
			};
		});
	}, e.prototype.getMinorTicksCoords = function() {
		if (Yj(this.scale)) return [];
		var e = this.model.getModel("minorTick").get("splitNumber");
		return e > 0 && e < 100 || (e = 5), W(this.scale.getMinorTicks(e), function(e) {
			return W(e, function(e) {
				return {
					coord: this.dataToCoord(e),
					tickValue: e
				};
			}, this);
		}, this);
	}, e.prototype.getViewLabels = function(e) {
		return e ||= WN(UN.determine), GN(this, e).labels;
	}, e.prototype.getLabelModel = function() {
		return this.model.getModel("axisLabel");
	}, e.prototype.getTickModel = function() {
		return this.model.getModel("axisTick");
	}, e.prototype.getBandWidth = function() {
		return uP(this, { min: 1 }).w;
	}, e.prototype.calculateCategoryInterval = function(e) {
		return e ||= WN(UN.determine), iP(this, e);
	}, e;
}();
function hP(e) {
	var t = e.getExtent();
	if (e.onBand) {
		var n = (t[1] - t[0]) / e.scale.count() / 2;
		t[0] += n, t[1] -= n;
	}
	return t;
}
function gP(e, t, n) {
	var r = t.length;
	if (!e.onBand || n || !r) return !1;
	var i = uP(e).w;
	if (!i) return !1;
	U(t, function(e) {
		e.coord -= i / 2;
	});
	var a = e.scale.getExtent(), o = t[r - 1];
	return o.tick.offInterval && t.pop(), t.push({
		coord: o.coord + i,
		tick: { value: a[1] + 1 }
	}), !0;
}
Cg.CMD;
function _P(e, t, n, r, i, a, o, s) {
	var c = i - e, l = a - t, u = n - e, d = r - t, f = Math.sqrt(u * u + d * d);
	u /= f, d /= f;
	var p = (c * u + l * d) / f;
	s && (p = Math.min(Math.max(p, 0), 1)), p *= f;
	var m = o[0] = e + p * u, h = o[1] = t + p * d;
	return Math.sqrt((m - i) * (m - i) + (h - a) * (h - a));
}
var vP = new fl(), yP = new fl(), bP = new fl(), xP = new fl(), SP = new fl(), CP = [], wP = new fl();
function TP(e, t) {
	if (t <= 180 && t > 0) {
		t = t / 180 * Math.PI, vP.fromArray(e[0]), yP.fromArray(e[1]), bP.fromArray(e[2]), fl.sub(xP, vP, yP), fl.sub(SP, bP, yP);
		var n = xP.len(), r = SP.len();
		if (!(n < .001 || r < .001)) {
			xP.scale(1 / n), SP.scale(1 / r);
			var i = xP.dot(SP);
			if (Math.cos(t) < i) {
				var a = _P(yP.x, yP.y, bP.x, bP.y, vP.x, vP.y, CP, !1);
				wP.fromArray(CP), wP.scaleAndAdd(SP, a / Math.tan(Math.PI - t));
				var o = bP.x === yP.x ? (wP.y - yP.y) / (bP.y - yP.y) : (wP.x - yP.x) / (bP.x - yP.x);
				if (isNaN(o)) return;
				o < 0 ? fl.copy(wP, yP) : o > 1 && fl.copy(wP, bP), wP.toArray(e[1]);
			}
		}
	}
}
function EP(e, t, n) {
	if (n <= 180 && n > 0) {
		n = n / 180 * Math.PI, vP.fromArray(e[0]), yP.fromArray(e[1]), bP.fromArray(e[2]), fl.sub(xP, yP, vP), fl.sub(SP, bP, yP);
		var r = xP.len(), i = SP.len();
		if (!(r < .001 || i < .001) && (xP.scale(1 / r), SP.scale(1 / i), xP.dot(t) < Math.cos(n))) {
			var a = _P(yP.x, yP.y, bP.x, bP.y, vP.x, vP.y, CP, !1);
			wP.fromArray(CP);
			var o = Math.PI / 2, s = o + Math.acos(SP.dot(t)) - n;
			if (s >= o) fl.copy(wP, bP);
			else {
				wP.scaleAndAdd(SP, a / Math.tan(Math.PI / 2 - s));
				var c = bP.x === yP.x ? (wP.y - yP.y) / (bP.y - yP.y) : (wP.x - yP.x) / (bP.x - yP.x);
				if (isNaN(c)) return;
				c < 0 ? fl.copy(wP, yP) : c > 1 && fl.copy(wP, bP);
			}
			wP.toArray(e[1]);
		}
	}
}
function DP(e, t, n, r) {
	var i = n === "normal", a = i ? e : e.ensureState(n);
	a.ignore = t;
	var o = r.get("smooth");
	o = o === !0 ? .3 : Math.max(+o, 0) || 0, a.shape = a.shape || {}, a.shape.smooth = o;
	var s = r.getModel("lineStyle").getLineStyle();
	i ? e.useStyle(s) : a.style = s;
}
function OP(e, t) {
	var n = t.smooth, r = t.points;
	if (r) {
		if (e.moveTo(r[0][0], r[0][1]), n > 0 && r.length >= 3) {
			var i = yc(r[0], r[1]), a = yc(r[1], r[2]);
			if (!i || !a) {
				e.lineTo(r[1][0], r[1][1]), e.lineTo(r[2][0], r[2][1]);
				return;
			}
			var o = Math.min(i, a) * n, s = Sc([], r[1], r[0], o / i), c = Sc([], r[1], r[2], o / a), l = Sc([], s, c, .5);
			e.bezierCurveTo(s[0], s[1], s[0], s[1], l[0], l[1]), e.bezierCurveTo(c[0], c[1], c[0], c[1], r[2][0], r[2][1]);
		} else for (var u = 1; u < r.length; u++) e.lineTo(r[u][0], r[u][1]);
	}
}
function kP(e, t, n) {
	var r = e.getTextGuideLine(), i = e.getTextContent();
	if (!i) r && e.removeTextGuideLine();
	else {
		for (var a = t.normal, o = a.get("show"), s = i.ignore, c = 0; c < G_.length; c++) {
			var l = G_[c], u = t[l], d = l === "normal";
			if (u) {
				var f = u.get("show");
				if ((d ? s : Y(i.states[l] && i.states[l].ignore, s)) || !Y(f, o)) {
					var p = d ? r : r && r.states[l];
					p && (p.ignore = !0), r && DP(r, !0, l, u);
					continue;
				}
				r || (r = new Uy(), e.setTextGuideLine(r), d || !s && o || DP(r, !0, "normal", t.normal), e.stateProxy && (r.stateProxy = e.stateProxy)), DP(r, !1, l, u);
			}
		}
		if (r) {
			ws(r.style, n), r.style.fill = null;
			var m = a.get("showAbove"), h = e.textGuideLineConfig = e.textGuideLineConfig || {};
			h.showAbove = m || !1, r.buildPath = OP;
		}
	}
}
function AP(e, t) {
	t ||= "labelLine";
	for (var n = { normal: e.getModel(t) }, r = 0; r < W_.length; r++) {
		var i = W_[r];
		n[i] = e.getModel([i, t]);
	}
	return n;
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/label/labelLayoutHelper.js
var jP = [
	"label",
	"labelLine",
	"layoutOption",
	"priority",
	"defaultAttr",
	"marginForce",
	"minMarginForce",
	"marginDefault",
	"suggestIgnore"
], MP = 1, NP = 2, PP = MP | NP;
function FP(e, t, n) {
	n ||= PP, t ? e.dirty |= n : e.dirty &= ~n;
}
function IP(e, t) {
	return t ||= PP, e.dirty == null || !!(e.dirty & t);
}
function LP(e) {
	if (e) return IP(e) && RP(e, e.label, e), e;
}
function RP(e, t, n) {
	var r = t.getComputedTransform();
	e.transform = lx(e.transform, r);
	var i = e.localRect = cx(e.localRect, t.getBoundingRect()), a = t.style, o = a.margin, s = n && n.marginForce, c = n && n.minMarginForce, l = n && n.marginDefault, u = a.__marginType;
	u == null && l && (o = l, u = Fx.textMargin);
	for (var d = 0; d < 4; d++) zP[d] = u === Fx.minMargin && c && c[d] != null ? c[d] : s && s[d] != null ? s[d] : o ? o[d] : 0;
	u === Fx.textMargin && ex(i, zP, !1, !1);
	var f = e.rect = cx(e.rect, i);
	return r && f.applyTransform(r), u === Fx.minMargin && ex(f, zP, !1, !1), e.axisAligned = ox(r), (e.label = e.label || {}).ignore = t.ignore, FP(e, !1), FP(e, !0, NP), e;
}
var zP = [
	0,
	0,
	0,
	0
];
function BP(e, t, n) {
	return e.transform = lx(e.transform, n), e.localRect = cx(e.localRect, t), e.rect = cx(e.rect, t), n && e.rect.applyTransform(n), e.axisAligned = ox(n), e.obb = void 0, (e.label = e.label || {}).ignore = !1, e;
}
function VP(e, t) {
	if (e) {
		e.label.x += t.x, e.label.y += t.y, e.label.markRedraw();
		var n = e.transform;
		n && (n[4] += t.x, n[5] += t.y);
		var r = e.rect;
		r && (r.x += t.x, r.y += t.y);
		var i = e.obb;
		i && i.fromBoundingRect(e.localRect, n);
	}
}
function HP(e, t) {
	for (var n = 0; n < jP.length; n++) {
		var r = jP[n];
		e[r] ?? (e[r] = t[r]);
	}
	return LP(e);
}
function UP(e) {
	var t = e.obb;
	return (!t || IP(e, NP)) && (e.obb = t ||= new db(), t.fromBoundingRect(e.localRect, e.transform), FP(e, !1, NP)), t;
}
function WP(e, t, n, r, i) {
	var a = e.length, o = Eb[t], s = Db[t];
	if (a < 2) return !1;
	e.sort(function(e, t) {
		return e.rect[o] - t.rect[o];
	});
	for (var c = 0, l, u = !1, d = 0, f = 0; f < a; f++) {
		var p = e[f], m = p.rect;
		l = m[o] - c, l < 0 && (m[o] -= l, p.label[o] -= l, u = !0);
		var h = Math.max(-l, 0);
		d += h, c = m[o] + m[s];
	}
	d > 0 && i && S(-d / a, 0, a);
	var g = e[0], _ = e[a - 1], v, y;
	b(), v < 0 && C(-v, .8), y < 0 && C(y, .8), b(), x(v, y, 1), x(y, v, -1), b(), v < 0 && w(-v), y < 0 && w(y);
	function b() {
		v = g.rect[o] - n, y = r - _.rect[o] - _.rect[s];
	}
	function x(e, t, n) {
		if (e < 0) {
			var r = Math.min(t, -e);
			if (r > 0) {
				S(r * n, 0, a);
				var i = r + e;
				i < 0 && C(-i * n, 1);
			} else C(-e * n, 1);
		}
	}
	function S(t, n, r) {
		t !== 0 && (u = !0);
		for (var i = n; i < r; i++) {
			var a = e[i], s = a.rect;
			s[o] += t, a.label[o] += t;
		}
	}
	function C(t, n) {
		for (var r = [], i = 0, c = 1; c < a; c++) {
			var l = e[c - 1].rect, u = Math.max(e[c].rect[o] - l[o] - l[s], 0);
			r.push(u), i += u;
		}
		if (i) {
			var d = Math.min(Math.abs(t) / i, n);
			if (t > 0) for (var c = 0; c < a - 1; c++) {
				var f = r[c] * d;
				S(f, 0, c + 1);
			}
			else for (var c = a - 1; c > 0; c--) {
				var f = r[c - 1] * d;
				S(-f, c, a);
			}
		}
	}
	function w(e) {
		var t = e < 0 ? -1 : 1;
		e = Math.abs(e);
		for (var n = Math.ceil(e / (a - 1)), r = 0; r < a - 1; r++) if (t > 0 ? S(n, 0, r + 1) : S(-n, a - r - 1, a), e -= n, e <= 0) return;
	}
	return u;
}
function GP(e) {
	var t = [];
	e.sort(function(e, t) {
		return +!!t.suggestIgnore - !!e.suggestIgnore || t.priority - e.priority;
	});
	function n(e) {
		if (!e.ignore) {
			var t = e.ensureState("emphasis");
			t.ignore ??= !1;
		}
		e.ignore = !0;
	}
	for (var r = 0; r < e.length; r++) {
		var i = LP(e[r]);
		if (!i.label.ignore) {
			for (var a = i.label, o = i.labelLine, s = !1, c = 0; c < t.length; c++) if (KP(i, t[c], null, { touchThreshold: .05 })) {
				s = !0;
				break;
			}
			s ? (n(a), o && n(o)) : t.push(i);
		}
	}
}
function KP(e, t, n, r) {
	return !e || !t || e.label && e.label.ignore || t.label && t.label.ignore || !e.rect.intersect(t.rect, n, r) ? !1 : e.axisAligned && t.axisAligned ? !0 : UP(e).intersect(UP(t), n, r);
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/line/LineSeries.js
var qP = function(e) {
	V(t, e);
	function t() {
		var n = e !== null && e.apply(this, arguments) || this;
		return n.type = t.type, n.hasSymbolVisual = !0, n;
	}
	return t.prototype.getInitialData = function(e) {
		return Dj(null, this, { useEncodeDefaulter: !0 });
	}, t.prototype.getLegendIcon = function(e) {
		var t = new Jf(), n = uO("line", 0, e.itemHeight / 2, e.itemWidth, 0, e.lineStyle.stroke, !1);
		t.add(n), n.setStyle(e.lineStyle);
		var r = this.getData().getVisual("symbol"), i = this.getData().getVisual("symbolRotate"), a = r === "none" ? "circle" : r, o = e.itemHeight * .8, s = uO(a, (e.itemWidth - o) / 2, (e.itemHeight - o) / 2, o, o, e.itemStyle.fill);
		return t.add(s), s.setStyle(e.itemStyle), s.rotation = (e.iconRotate === "inherit" ? i : e.iconRotate || 0) * Math.PI / 180, s.setOrigin([e.itemWidth / 2, e.itemHeight / 2]), a.indexOf("empty") > -1 && (s.style.stroke = s.style.fill, s.style.fill = Q.color.neutral00, s.style.lineWidth = 2), t;
	}, t.type = "series.line", t.dependencies = ["grid", "polar"], t.defaultOption = {
		z: 3,
		coordinateSystem: "cartesian2d",
		legendHoverLink: !0,
		clip: !0,
		label: { position: "top" },
		endLabel: {
			show: !1,
			valueAnimation: !0,
			distance: 8
		},
		lineStyle: {
			width: 2,
			type: "solid"
		},
		emphasis: { scale: !0 },
		step: !1,
		smooth: !1,
		smoothMonotone: null,
		symbol: "emptyCircle",
		symbolSize: 6,
		symbolRotate: null,
		showSymbol: !0,
		showAllSymbol: "auto",
		connectNulls: !1,
		sampling: "none",
		animationEasing: "linear",
		progressive: 0,
		hoverLayerThreshold: Infinity,
		universalTransition: { divideShape: "clone" },
		triggerLineEvent: !1,
		triggerEvent: !1
	}, t;
}(ME);
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/helper/labelHelper.js
function JP(e, t) {
	var n = e.mapDimensionsAll("defaultedLabel"), r = n.length;
	if (r === 1) {
		var i = TT(e, t, n[0]);
		return i == null ? null : i + "";
	}
	if (r) {
		for (var a = [], o = 0; o < n.length; o++) a.push(TT(e, t, n[o]));
		return a.join(" ");
	}
}
function YP(e, t) {
	var n = e.mapDimensionsAll("defaultedLabel");
	if (!G(t)) return t + "";
	for (var r = [], i = 0; i < n.length; i++) {
		var a = e.getDimensionIndex(n[i]);
		a >= 0 && r.push(t[a]);
	}
	return r.join(" ");
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/helper/Symbol.js
var XP = function(e) {
	V(t, e);
	function t(t, n, r, i) {
		var a = e.call(this) || this;
		return a.updateData(t, n, r, i), a;
	}
	return t.prototype._createSymbol = function(e, t, n, r, i, a) {
		this.removeAll();
		var o = uO(e, -1, -1, 2, 2, null, a);
		o.attr({
			z2: Y(i, 100),
			culling: !0,
			scaleX: r[0] / 2,
			scaleY: r[1] / 2
		}), o.drift = ZP, this._symbolType = e, this.add(o);
	}, t.prototype.stopSymbolAnimation = function(e) {
		this.childAt(0).stopAnimation(null, e);
	}, t.prototype.getSymbolType = function() {
		return this._symbolType;
	}, t.prototype.getSymbolPath = function() {
		return this.childAt(0);
	}, t.prototype.highlight = function() {
		_v(this.childAt(0));
	}, t.prototype.downplay = function() {
		vv(this.childAt(0));
	}, t.prototype.setZ = function(e, t) {
		var n = this.childAt(0);
		n.zlevel = e, n.z = t;
	}, t.prototype.setDraggable = function(e, t) {
		var n = this.childAt(0);
		n.draggable = e, n.cursor = !t && e ? "move" : n.cursor;
	}, t.prototype.updateData = function(e, n, r, i) {
		this.silent = !1;
		var a = e.getItemVisual(n, "symbol") || "circle", o = e.hostModel, s = t.getSymbolSize(e, n), c = t.getSymbolZ2(e, n), l = a !== this._symbolType, u = i && i.disableAnimation;
		if (l) {
			var d = e.getItemVisual(n, "symbolKeepAspect");
			this._createSymbol(a, e, n, s, c, d);
		} else {
			var f = this.childAt(0);
			f.silent = !1;
			var p = {
				scaleX: s[0] / 2,
				scaleY: s[1] / 2
			};
			u ? f.attr(p) : _b(f, p, o, n), Cb(f);
		}
		if (this._updateCommon(e, n, s, r, i), l) {
			var f = this.childAt(0);
			if (!u) {
				var p = {
					scaleX: this._sizeX,
					scaleY: this._sizeY,
					style: { opacity: f.style.opacity }
				};
				f.scaleX = f.scaleY = 0, f.style.opacity = 0, vb(f, p, o, n);
			}
		}
		u && this.childAt(0).stopAnimation("leave");
	}, t.prototype._updateCommon = function(e, t, n, r, i) {
		var a = this.childAt(0), o = e.hostModel, s, c, l, u, d, f, p, m, h;
		if (r && (s = r.emphasisItemStyle, c = r.blurItemStyle, l = r.selectItemStyle, u = r.focus, d = r.blurScope, p = r.labelStatesModels, m = r.hoverScale, h = r.cursorStyle, f = r.emphasisDisabled), !r || e.hasItemOption) {
			var g = r && r.itemModel ? r.itemModel : e.getItemModel(t), _ = g.getModel("emphasis");
			s = _.getModel("itemStyle").getItemStyle(), l = g.getModel(["select", "itemStyle"]).getItemStyle(), c = g.getModel(["blur", "itemStyle"]).getItemStyle(), u = _.get("focus"), d = _.get("blurScope"), f = _.get("disabled"), p = Sx(g), m = _.getShallow("scale"), h = g.getShallow("cursor");
		}
		var v = e.getItemVisual(t, "symbolRotate");
		a.attr("rotation", (v || 0) * Math.PI / 180 || 0);
		var y = fO(e.getItemVisual(t, "symbolOffset"), n);
		y && (a.x = y[0], a.y = y[1]), h && a.attr("cursor", h);
		var b = e.getItemVisual(t, "style"), x = b.fill;
		if (a instanceof e_) {
			var S = a.style;
			a.useStyle(H({
				image: S.image,
				x: S.x,
				y: S.y,
				width: S.width,
				height: S.height
			}, b));
		} else a.__isEmptyBrush ? a.useStyle(H({}, b)) : a.useStyle(b), a.style.decal = null, a.setColor(x, i && i.symbolInnerColor), a.style.strokeNoScale = !0;
		var C = e.getItemVisual(t, "liftZ"), w = this._z2;
		C == null ? w != null && (a.z2 = w, this._z2 = null) : w ?? (this._z2 = a.z2, a.z2 += C);
		var T = i && i.useNameLabel;
		xx(a, p, {
			labelFetcher: o,
			labelDataIndex: t,
			defaultText: E,
			inheritColor: x,
			defaultOpacity: b.opacity
		});
		function E(t) {
			return T ? e.getName(t) : JP(e, t);
		}
		this._sizeX = n[0] / 2, this._sizeY = n[1] / 2;
		var D = a.ensureState("emphasis");
		D.style = s, a.ensureState("select").style = l, a.ensureState("blur").style = c;
		var O = m == null || m === !0 ? Math.max(1.1, 3 / this._sizeY) : isFinite(m) && m > 0 ? +m : 1;
		D.scaleX = this._sizeX * O, D.scaleY = this._sizeY * O, this.setSymbolScale(1), Iv(this, u, d, f);
	}, t.prototype.setSymbolScale = function(e) {
		this.scaleX = this.scaleY = e;
	}, t.prototype.fadeOut = function(e, t, n) {
		var r = this.childAt(0), i = D_(this).dataIndex, a = n && n.animation;
		if (this.silent = r.silent = !0, n && n.fadeLabel) {
			var o = r.getTextContent();
			o && bb(o, { style: { opacity: 0 } }, t, {
				dataIndex: i,
				removeOpt: a,
				cb: function() {
					r.removeTextContent();
				}
			});
		} else r.removeTextContent();
		bb(r, {
			style: { opacity: 0 },
			scaleX: 0,
			scaleY: 0
		}, t, {
			dataIndex: i,
			cb: e,
			removeOpt: a
		});
	}, t.getSymbolSize = function(e, t) {
		return dO(e.getItemVisual(t, "symbolSize"));
	}, t.getSymbolZ2 = function(e, t) {
		return e.getItemVisual(t, "z2");
	}, t;
}(Jf);
function ZP(e, t) {
	this.parent.drift(e, t);
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/helper/SymbolDraw.js
function QP(e, t, n, r) {
	return t && !isNaN(t[0]) && !isNaN(t[1]) && !(r && r.isIgnore && r.isIgnore(n)) && !(r && r.clipShape && !r.clipShape.contain(t[0], t[1])) && e.getItemVisual(n, "symbol") !== "none";
}
function $P(e) {
	return e != null && !J(e) && (e = { isIgnore: e }), e || {};
}
function eF(e) {
	var t = e.hostModel, n = t.getModel("emphasis");
	return {
		emphasisItemStyle: n.getModel("itemStyle").getItemStyle(),
		blurItemStyle: t.getModel(["blur", "itemStyle"]).getItemStyle(),
		selectItemStyle: t.getModel(["select", "itemStyle"]).getItemStyle(),
		focus: n.get("focus"),
		blurScope: n.get("blurScope"),
		emphasisDisabled: n.get("disabled"),
		hoverScale: n.get("scale"),
		labelStatesModels: Sx(t),
		cursorStyle: t.get("cursor")
	};
}
function tF(e, t, n, r, i, a, o) {
	var s = new e(t, n, r, i);
	return s.setPosition(a), t.setItemGraphicEl(n, s), o.add(s), s;
}
var nF = function() {
	function e(e) {
		this.group = new Jf(), this._SymbolCtor = e || XP;
	}
	return e.prototype.updateData = function(e, t) {
		this._progressiveEls = null, t = $P(t);
		var n = this.group, r = e.hostModel, i = this._data, a = this._SymbolCtor, o = t.disableAnimation, s = this._seriesScope = eF(e), c = { disableAnimation: o }, l = t.getSymbolPoint || function(t) {
			return e.getItemLayout(t);
		};
		i || n.removeAll(), e.diff(i).add(function(r) {
			var i = l(r);
			QP(e, i, r, t) && tF(a, e, r, s, c, i, n);
		}).update(function(u, d) {
			var f = i.getItemGraphicEl(d), p = l(u);
			if (!QP(e, p, u, t)) n.remove(f);
			else {
				var m = e.getItemVisual(u, "symbol") || "circle", h = f && f.getSymbolType && f.getSymbolType();
				if (!f || h && h !== m) n.remove(f), f = new a(e, u, s, c), f.setPosition(p);
				else {
					f.updateData(e, u, s, c);
					var g = {
						x: p[0],
						y: p[1]
					};
					o ? f.attr(g) : _b(f, g, r);
				}
				n.add(f), e.setItemGraphicEl(u, f);
			}
		}).remove(function(e) {
			var t = i.getItemGraphicEl(e);
			t && t.fadeOut(function() {
				n.remove(t);
			}, r);
		}).execute(), this._getSymbolPoint = l, this._data = e;
	}, e.prototype.updateLayout = function(e) {
		var t = this._data;
		if (t) for (var n = this, r = t.getStore(), i = 0, a = r.count(); i < a; i++) {
			var o = t.getItemGraphicEl(i), s = n._getSymbolPoint(i);
			QP(t, s, i, e) ? (o ||= tF(n._SymbolCtor, t, i, n._seriesScope, { disableAnimation: !0 }, s, n.group), o.stopAnimation(), o.setPosition(s), o.markRedraw()) : o && (n.group.remove(o), t.setItemGraphicEl(i, null));
		}
	}, e.prototype.incrementalPrepareUpdate = function(e) {
		this._seriesScope = eF(e), this._data = null, this.group.removeAll();
	}, e.prototype.incrementalUpdate = function(e, t, n, r) {
		this._progressiveEls = [], r = $P(r);
		function i(e) {
			e.isGroup || (e.incremental = n, e.ensureState("emphasis").hoverLayer = 2);
		}
		for (var a = e.start; a < e.end; a++) {
			var o = t.getItemLayout(a);
			if (QP(t, o, a, r)) {
				var s = new this._SymbolCtor(t, a, this._seriesScope);
				s.traverse(i), s.setPosition(o), this.group.add(s), t.setItemGraphicEl(a, s), this._progressiveEls.push(s);
			}
		}
	}, e.prototype.eachRendered = function(e) {
		ax(this._progressiveEls || this.group, e);
	}, e.prototype.remove = function(e) {
		var t = this.group, n = this._data;
		n && e ? n.eachItemGraphicEl(function(e) {
			e.fadeOut(function() {
				t.remove(e);
			}, n.hostModel);
		}) : t.removeAll();
	}, e;
}();
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/line/helper.js
function rF(e, t, n) {
	var r = e.getBaseAxis(), i = e.getOtherAxis(r), a = iF(i, n), o = r.dim, s = i.dim, c = t.mapDimension(s), l = t.mapDimension(o), u = +(s === "x" || s === "radius"), d = W(e.dimensions, function(e) {
		return t.mapDimension(e);
	}), f = !1, p = t.getCalculationInfo("stackResultDimension");
	return Cj(t, d[0]) && (f = !0, d[0] = p), Cj(t, d[1]) && (f = !0, d[1] = p), {
		dataDimsForPoint: d,
		valueStart: a,
		valueAxisDim: s,
		baseAxisDim: o,
		stacked: !!f,
		valueDim: c,
		baseDim: l,
		baseDataOffset: u,
		stackedOverDimension: t.getCalculationInfo("stackedOverDimension")
	};
}
function iF(e, t) {
	var n = 0, r = e.scale.getExtent();
	return t === "start" ? n = r[0] : t === "end" ? n = r[1] : Ls(t) && !isNaN(t) ? n = t : r[0] > 0 ? n = r[0] : r[1] < 0 && (n = r[1]), n;
}
function aF(e, t, n, r) {
	var i = NaN;
	e.stacked && (i = n.get(n.getCalculationInfo("stackedOverDimension"), r)), isNaN(i) && (i = e.valueStart);
	var a = e.baseDataOffset, o = [];
	return o[a] = n.get(e.baseDim, r), o[1 - a] = i, t.dataToPoint(o);
}
function oF(e, t) {
	return !isFinite(e) || !isFinite(t);
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/vendor.js
var sF = typeof Float32Array < "u" ? Float32Array : void 0, cF = typeof Float64Array < "u" ? Float64Array : void 0;
function lF(e) {
	return uF({ ctor: sF }, e).arr;
}
function uF(e, t) {
	var n = e.arr, r = e.ctor;
	if (t > Op && (t = Op), !n || e.typed && n.length < t) {
		var i = void 0;
		if (r) try {
			i = new r(t), e.typed = !0, n && i.set(n);
		} catch {}
		if (!i && (i = [], e.typed = !1, n)) for (var a = 0, o = n.length; a < o; a++) i[a] = n[a];
		e.arr = i;
	}
	return e;
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/line/lineAnimationDiff.js
function dF(e, t) {
	var n = [];
	return t.diff(e).add(function(e) {
		n.push({
			cmd: "+",
			idx: e
		});
	}).update(function(e, t) {
		n.push({
			cmd: "=",
			idx: t,
			idx1: e
		});
	}).remove(function(e) {
		n.push({
			cmd: "-",
			idx: e
		});
	}).execute(), n;
}
function fF(e, t, n, r, i, a, o, s) {
	for (var c = dF(e, t), l = [], u = [], d = [], f = [], p = [], m = [], h = [], g = rF(i, t, o), _ = e.getLayout("points") || [], v = t.getLayout("points") || [], y = 0; y < c.length; y++) {
		var b = c[y], x = !0, S = void 0, C = void 0;
		switch (b.cmd) {
			case "=":
				S = b.idx * 2, C = b.idx1 * 2;
				var w = _[S], T = _[S + 1], E = v[C], D = v[C + 1];
				(isNaN(w) || isNaN(T)) && (w = E, T = D), l.push(w, T), u.push(E, D), d.push(n[S], n[S + 1]), f.push(r[C], r[C + 1]), h.push(t.getRawIndex(b.idx1));
				break;
			case "+":
				var O = b.idx, k = g.dataDimsForPoint, A = i.dataToPoint([t.get(k[0], O), t.get(k[1], O)]);
				C = O * 2, l.push(A[0], A[1]), u.push(v[C], v[C + 1]);
				var j = aF(g, i, t, O);
				d.push(j[0], j[1]), f.push(r[C], r[C + 1]), h.push(t.getRawIndex(O));
				break;
			case "-": x = !1;
		}
		x && (p.push(b), m.push(m.length));
	}
	m.sort(function(e, t) {
		return h[e] - h[t];
	});
	for (var ee = l.length, te = lF(ee), ne = lF(ee), M = lF(ee), re = lF(ee), ie = [], y = 0; y < m.length; y++) {
		var ae = m[y], oe = y * 2, se = ae * 2;
		te[oe] = l[se], te[oe + 1] = l[se + 1], ne[oe] = u[se], ne[oe + 1] = u[se + 1], M[oe] = d[se], M[oe + 1] = d[se + 1], re[oe] = f[se], re[oe + 1] = f[se + 1], ie[y] = p[ae];
	}
	return {
		current: te,
		next: ne,
		stackedOnCurrent: M,
		stackedOnNext: re,
		status: ie
	};
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/line/poly.js
var pF = Math.min, mF = Math.max;
function hF(e, t, n, r, i, a, o, s, c) {
	for (var l, u, d, f, p, m, h = n, g = 0; g < r; g++) {
		var _ = t[h * 2], v = t[h * 2 + 1];
		if (h >= i || h < 0) break;
		if (oF(_, v)) {
			if (c) {
				h += a;
				continue;
			}
			break;
		}
		if (h === n) e[a > 0 ? "moveTo" : "lineTo"](_, v), d = _, f = v;
		else {
			var y = _ - l, b = v - u;
			if (y * y + b * b < .5) {
				h += a;
				continue;
			}
			if (o > 0) {
				for (var x = h + a, S = t[x * 2], C = t[x * 2 + 1]; S === _ && C === v && g < r;) g++, x += a, h += a, S = t[x * 2], C = t[x * 2 + 1], _ = t[h * 2], v = t[h * 2 + 1], y = _ - l, b = v - u;
				var w = g + 1;
				if (c) for (; oF(S, C) && w < r;) w++, x += a, S = t[x * 2], C = t[x * 2 + 1];
				var T = .5, E = 0, D = 0, O = void 0, k = void 0;
				if (w >= r || oF(S, C)) p = _, m = v;
				else {
					E = S - l, D = C - u;
					var A = _ - l, j = S - _, ee = v - u, te = C - v, ne = void 0, M = void 0;
					if (s === "x") {
						ne = Math.abs(A), M = Math.abs(j);
						var re = E > 0 ? 1 : -1;
						p = _ - re * ne * o, m = v, O = _ + re * M * o, k = v;
					} else if (s === "y") {
						ne = Math.abs(ee), M = Math.abs(te);
						var ie = D > 0 ? 1 : -1;
						p = _, m = v - ie * ne * o, O = _, k = v + ie * M * o;
					} else ne = Math.sqrt(A * A + ee * ee), M = Math.sqrt(j * j + te * te), T = M / (M + ne), p = _ - E * o * (1 - T), m = v - D * o * (1 - T), O = _ + E * o * T, k = v + D * o * T, O = pF(O, mF(S, _)), k = pF(k, mF(C, v)), O = mF(O, pF(S, _)), k = mF(k, pF(C, v)), E = O - _, D = k - v, p = _ - E * ne / M, m = v - D * ne / M, p = pF(p, mF(l, _)), m = pF(m, mF(u, v)), p = mF(p, pF(l, _)), m = mF(m, pF(u, v)), E = _ - p, D = v - m, O = _ + E * M / ne, k = v + D * M / ne;
				}
				e.bezierCurveTo(d, f, p, m, _, v), d = O, f = k;
			} else e.lineTo(_, v);
		}
		l = _, u = v, h += a;
	}
	return g;
}
var gF = function() {
	function e() {
		this.smooth = 0, this.smoothConstraint = !0;
	}
	return e;
}(), _F = function(e) {
	V(t, e);
	function t(t) {
		var n = e.call(this, t) || this;
		return n.type = "ec-polyline", n;
	}
	return t.prototype.getDefaultStyle = function() {
		return {
			stroke: Q.color.neutral99,
			fill: null
		};
	}, t.prototype.getDefaultShape = function() {
		return new gF();
	}, t.prototype.buildPath = function(e, t) {
		var n = t.points, r = 0, i = n.length / 2;
		if (t.connectNulls) {
			for (; i > 0 && oF(n[i * 2 - 2], n[i * 2 - 1]); i--);
			for (; r < i && oF(n[r * 2], n[r * 2 + 1]); r++);
		}
		for (; r < i;) r += hF(e, n, r, i, i, 1, t.smooth, t.smoothMonotone, t.connectNulls) + 1;
	}, t.prototype.getPointOn = function(e, t) {
		this.path || (this.createPathProxy(), this.buildPath(this.path, this.shape));
		for (var n = this.path.data, r = Cg.CMD, i, a, o = t === "x", s = [], c = 0; c < n.length;) {
			var l = n[c++], u = void 0, d = void 0, f = void 0, p = void 0, m = void 0, h = void 0, g = void 0;
			switch (l) {
				case r.M:
					i = n[c++], a = n[c++];
					break;
				case r.L:
					if (u = n[c++], d = n[c++], g = o ? (e - i) / (u - i) : (e - a) / (d - a), g <= 1 && g >= 0) {
						var _ = o ? (d - a) * g + a : (u - i) * g + i;
						return o ? [e, _] : [_, e];
					}
					i = u, a = d;
					break;
				case r.C:
					u = n[c++], d = n[c++], f = n[c++], p = n[c++], m = n[c++], h = n[c++];
					var v = o ? bu(i, u, f, m, e, s) : bu(a, d, p, h, e, s);
					if (v > 0) for (var y = 0; y < v; y++) {
						var b = s[y];
						if (b <= 1 && b >= 0) {
							var _ = o ? vu(a, d, p, h, b) : vu(i, u, f, m, b);
							return o ? [e, _] : [_, e];
						}
					}
					i = m, a = h;
			}
		}
	}, t;
}(Jg), vF = function(e) {
	V(t, e);
	function t() {
		return e !== null && e.apply(this, arguments) || this;
	}
	return t;
}(gF), yF = function(e) {
	V(t, e);
	function t(t) {
		var n = e.call(this, t) || this;
		return n.type = "ec-polygon", n;
	}
	return t.prototype.getDefaultShape = function() {
		return new vF();
	}, t.prototype.buildPath = function(e, t) {
		var n = t.points, r = t.stackedOnPoints, i = 0, a = n.length / 2, o = t.smoothMonotone;
		if (t.connectNulls) {
			for (; a > 0 && oF(n[a * 2 - 2], n[a * 2 - 1]); a--);
			for (; i < a && oF(n[i * 2], n[i * 2 + 1]); i++);
		}
		for (; i < a;) {
			var s = hF(e, n, i, a, a, 1, t.smooth, o, t.connectNulls);
			hF(e, r, i + s - 1, s, a, -1, t.stackedOnSmooth, o, t.connectNulls), i += s + 1, e.closePath();
		}
	}, t;
}(Jg);
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/helper/createClipPathFromCoordSys.js
function bF(e, t, n, r, i) {
	var a = e.getArea(), o = a.x, s = a.y, c = a.width, l = a.height, u = n.get(["lineStyle", "width"]) || 0;
	o -= u / 2, s -= u / 2, c += u, l += u, c = Math.ceil(c), o !== Math.floor(o) && (o = Math.floor(o), c++);
	var d = new c_({ shape: {
		x: o,
		y: s,
		width: c,
		height: l
	} });
	if (t) {
		var f = e.getBaseAxis(), p = f.isHorizontal(), m = f.inverse;
		p ? (m && (d.shape.x += c), d.shape.width = 0) : (m || (d.shape.y += l), d.shape.height = 0);
		var h = K(i) ? function(e) {
			i(e, d);
		} : null;
		vb(d, { shape: {
			width: c,
			height: l,
			x: o,
			y: s
		} }, n, null, r, h);
	}
	return d;
}
function xF(e, t, n) {
	var r = e.getArea(), i = xp(r.r0, 1), a = xp(r.r, 1), o = new Fy({ shape: {
		cx: xp(e.cx, 1),
		cy: xp(e.cy, 1),
		r0: i,
		r: a,
		startAngle: r.startAngle,
		endAngle: r.endAngle,
		clockwise: r.clockwise
	} });
	return t && (e.getBaseAxis().dim === "angle" ? o.shape.endAngle = r.startAngle : o.shape.r = i, vb(o, { shape: {
		endAngle: r.endAngle,
		r: a
	} }, n)), o;
}
function SF(e, t, n, r, i) {
	return e ? e.type === "polar" ? xF(e, t, n) : e.type === "cartesian2d" ? bF(e, t, n, r, i) : null : null;
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/CoordinateSystem.js
function CF(e, t) {
	return e.type === t;
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/line/LineView.js
function wF(e, t) {
	if (e.length === t.length) {
		for (var n = 0; n < e.length; n++) if (e[n] !== t[n]) return;
		return !0;
	}
}
function TF(e) {
	for (var t = Om(), n = Om(), r = 0; r < e.length;) {
		var i = e[r++], a = e[r++];
		oF(i, a) || (km(t, i), km(n, a));
	}
	return [t, n];
}
function EF(e, t) {
	var n = TF(e), r = n[0], i = n[1], a = TF(t), o = a[0], s = a[1];
	return Math.max(Math.abs(r[0] - o[0]), Math.abs(i[0] - s[0]), Math.abs(r[1] - o[1]), Math.abs(i[1] - s[1]));
}
function DF(e) {
	return Ls(e) ? e : e ? .5 : 0;
}
function OF(e, t, n) {
	if (n.valueDim == null) return [];
	for (var r = t.count(), i = lF(r * 2), a = 0; a < r; a++) {
		var o = aF(n, e, t, a);
		i[a * 2] = o[0], i[a * 2 + 1] = o[1];
	}
	return i;
}
function kF(e, t, n, r, i) {
	var a = n.getBaseAxis(), o = a.dim === "x" || a.dim === "radius" ? 0 : 1, s = [], c = 0, l = [], u = [], d = [], f = [];
	if (i) {
		for (c = 0; c < e.length; c += 2) {
			var p = t || e;
			oF(p[c], p[c + 1]) || f.push(e[c], e[c + 1]);
		}
		e = f;
	}
	for (c = 0; c < e.length - 2; c += 2) switch (d[0] = e[c + 2], d[1] = e[c + 3], u[0] = e[c], u[1] = e[c + 1], s.push(u[0], u[1]), r) {
		case "end":
			l[o] = d[o], l[1 - o] = u[1 - o], s.push(l[0], l[1]);
			break;
		case "middle":
			var m = (u[o] + d[o]) / 2, h = [];
			l[o] = h[o] = m, l[1 - o] = u[1 - o], h[1 - o] = d[1 - o], s.push(l[0], l[1]), s.push(h[0], h[1]);
			break;
		default: l[o] = u[o], l[1 - o] = d[1 - o], s.push(l[0], l[1]);
	}
	return s.push(e[c++], e[c++]), s;
}
function AF(e, t) {
	var n = [], r = e.length, i, a;
	function o(e, t, n) {
		var r = e.coord;
		return {
			coord: n,
			color: td((n - r) / (t.coord - r), [e.color, t.color])
		};
	}
	for (var s = 0; s < r; s++) {
		var c = e[s], l = c.coord;
		if (l < 0) i = c;
		else if (l > t) {
			a ? n.push(o(a, c, t)) : i && n.push(o(i, c, 0), o(i, c, t));
			break;
		} else i &&= (n.push(o(i, c, 0)), null), n.push(c), a = c;
	}
	return n;
}
function jF(e, t, n) {
	var r = e.getVisual("visualMeta");
	if (r && r.length && e.count() && t.type === "cartesian2d") {
		for (var i, a, o = r.length - 1; o >= 0; o--) {
			var s = e.getDimensionInfo(r[o].dimension);
			if (i = s && s.coordDim, i === "x" || i === "y") {
				a = r[o];
				break;
			}
		}
		if (a) {
			var c = t.getAxis(i), l = W(a.stops, function(e) {
				return {
					coord: c.toGlobalCoord(c.dataToCoord(e.value)),
					color: e.color
				};
			}), u = l.length, d = a.outerColors.slice();
			u && l[0].coord > l[u - 1].coord && (l.reverse(), d.reverse());
			var f = AF(l, i === "x" ? n.getWidth() : n.getHeight()), p = f.length;
			if (!p && u) return l[0].coord < 0 ? d[1] ? d[1] : l[u - 1].color : d[0] ? d[0] : l[0].color;
			var m = 10, h = f[0].coord - m, g = f[p - 1].coord + m, _ = g - h;
			if (_ < .001) return "transparent";
			U(f, function(e) {
				e.offset = (e.coord - h) / _;
			}), f.push({
				offset: p ? f[p - 1].offset : .5,
				color: d[1] || "transparent"
			}), f.unshift({
				offset: p ? f[0].offset : .5,
				color: d[0] || "transparent"
			});
			var v = new tb(0, 0, 0, 0, f, !0);
			return v[i] = h, v[i + "2"] = g, v;
		}
	}
}
function MF(e, t, n) {
	var r = e.get("showAllSymbol"), i = r === "auto";
	if (!r || i) {
		var a = n.getAxesByScale("ordinal")[0];
		if (a && !(i && NF(a, t))) {
			var o = t.mapDimension(a.dim), s = {};
			return U(a.getViewLabels(), function(e) {
				e.tick.offInterval || (s[WM(a.scale, e.tick)] = 1);
			}), function(e) {
				return !s.hasOwnProperty(t.get(o, e));
			};
		}
	}
}
function NF(e, t) {
	var n = e.getExtent(), r = Math.abs(n[1] - n[0]) / e.scale.count();
	isNaN(r) && (r = 0);
	for (var i = t.count(), a = Math.max(1, Math.round(i / 5)), o = 0; o < i; o += a) if (XP.getSymbolSize(t, o)[+!!e.isHorizontal()] * 1.5 > r) return !1;
	return !0;
}
function PF(e) {
	for (var t = e.length / 2; t > 0 && oF(e[t * 2 - 2], e[t * 2 - 1]); t--);
	return t - 1;
}
function FF(e, t) {
	return [e[t * 2], e[t * 2 + 1]];
}
function IF(e, t, n) {
	for (var r = e.length / 2, i = n === "x" ? 0 : 1, a, o, s = 0, c = -1, l = 0; l < r; l++) if (o = e[l * 2 + i], !oF(o, e[l * 2 + 1 - i])) {
		if (l === 0) a = o;
		else {
			if (a <= t && o >= t || a >= t && o <= t) {
				c = l;
				break;
			}
			s = l, a = o;
		}
	}
	return {
		range: [s, c],
		t: (t - a) / (o - a)
	};
}
function LF(e) {
	if (e.get(["endLabel", "show"])) return !0;
	for (var t = 0; t < W_.length; t++) if (e.get([
		W_[t],
		"endLabel",
		"show"
	])) return !0;
	return !1;
}
function RF(e, t, n, r) {
	if (CF(t, "cartesian2d")) {
		var i = r.getModel("endLabel"), a = i.get("valueAnimation"), o = r.getData(), s = { lastFrameIndex: 0 }, c = LF(r) ? function(n, r) {
			e._endLabelOnDuring(n, r, o, s, a, i, t);
		} : null, l = t.getBaseAxis().isHorizontal(), u = bF(t, n, r, function() {
			var t = e._endLabel;
			t && n && s.originalX != null && t.attr({
				x: s.originalX,
				y: s.originalY
			});
		}, c);
		if (!r.get("clip", !0)) {
			var d = u.shape, f = Math.max(d.width, d.height);
			l ? (d.y -= f, d.height += f * 2) : (d.x -= f, d.width += f * 2);
		}
		return c && c(1, u), u;
	}
	return xF(t, n, r);
}
function zF(e, t) {
	var n = t.getBaseAxis(), r = n.isHorizontal(), i = n.inverse, a = r ? i ? "right" : "left" : "center", o = r ? "middle" : i ? "top" : "bottom";
	return { normal: {
		align: e.get("align") || a,
		verticalAlign: e.get("verticalAlign") || o
	} };
}
var BF = function(e) {
	V(t, e);
	function t() {
		return e !== null && e.apply(this, arguments) || this;
	}
	return t.prototype.init = function() {
		var e = new Jf(), t = new nF();
		this.group.add(t.group), this._symbolDraw = t, this._lineGroup = e, this._changePolyState = Ps(this._changePolyState, this);
	}, t.prototype.render = function(e, t, n) {
		var r = e.coordinateSystem, i = this.group, a = e.getData(), o = e.getModel("lineStyle"), s = e.getModel("areaStyle"), c = a.getLayout("points") || [], l = r.type === "polar", u = this._coordSys, d = this._symbolDraw, f = this._polyline, p = this._polygon, m = this._lineGroup, h = !t.ssr && e.get("animation"), g = !s.isEmpty(), _ = s.get("origin"), v = rF(r, a, _), y = g && OF(r, a, v), b = e.get("showSymbol"), x = e.get("connectNulls"), S = b && !l && MF(e, a, r), C = this._data;
		C && C.eachItemGraphicEl(function(e, t) {
			e.__temp && (i.remove(e), C.setItemGraphicEl(t, null));
		}), b || d.remove(), i.add(m);
		var w = !l && e.get("step"), T;
		r && r.getArea && e.get("clip", !0) && (T = r.getArea(), T.width == null ? T.r0 && (T.r0 -= .5, T.r += .5) : (T.x -= .1, T.y -= .1, T.width += .2, T.height += .2)), this._clipShapeForSymbol = T;
		var E = jF(a, r, n) || a.getVisual("style")[a.getVisual("drawType")];
		if (!(f && u.type === r.type && w === this._step)) b && d.updateData(a, {
			isIgnore: S,
			clipShape: T,
			disableAnimation: !0,
			getSymbolPoint: function(e) {
				return [c[e * 2], c[e * 2 + 1]];
			}
		}), h && this._initSymbolLabelAnimation(a, r, T), w && (y &&= kF(y, c, r, w, x), c = kF(c, null, r, w, x)), f = this._newPolyline(c), g ? p = this._newPolygon(c, y) : p &&= (m.remove(p), this._polygon = null), l || this._initOrUpdateEndLabel(e, r, aC(E)), m.setClipPath(RF(this, r, !0, e));
		else {
			g && !p ? p = this._newPolygon(c, y) : p && !g && (m.remove(p), p = this._polygon = null), l || this._initOrUpdateEndLabel(e, r, aC(E));
			var D = m.getClipPath();
			D ? vb(D, { shape: RF(this, r, !1, e).shape }, e) : m.setClipPath(RF(this, r, !0, e)), b && d.updateData(a, {
				isIgnore: S,
				clipShape: T,
				disableAnimation: !0,
				getSymbolPoint: function(e) {
					return [c[e * 2], c[e * 2 + 1]];
				}
			}), wF(this._stackedOnPoints, y) && wF(this._points, c) || (h ? this._doUpdateAnimation(a, y, r, n, w, _, x) : (w && (y &&= kF(y, c, r, w, x), c = kF(c, null, r, w, x)), f.setShape({ points: c }), p && p.setShape({
				points: c,
				stackedOnPoints: y
			})));
		}
		var O = e.getModel("emphasis"), k = O.get("focus"), A = O.get("blurScope"), j = O.get("disabled");
		if (f.useStyle(ws(o.getLineStyle(), {
			fill: "none",
			stroke: E,
			lineJoin: "bevel"
		})), Bv(f, e, "lineStyle"), f.style.lineWidth > 0 && e.get([
			"emphasis",
			"lineStyle",
			"width"
		]) === "bolder") {
			var ee = f.getState("emphasis").style;
			ee.lineWidth = +f.style.lineWidth + 1;
		}
		D_(f).seriesIndex = e.seriesIndex, Iv(f, k, A, j);
		var te = DF(e.get("smooth")), ne = e.get("smoothMonotone");
		if (f.setShape({
			smooth: te,
			smoothMonotone: ne,
			connectNulls: x
		}), p) {
			var M = a.getCalculationInfo("stackedOnSeries"), re = 0;
			p.useStyle(ws(s.getAreaStyle(), {
				fill: E,
				opacity: .7,
				lineJoin: "bevel",
				decal: a.getVisual("style").decal
			})), M && (re = DF(M.get("smooth"))), p.setShape({
				smooth: te,
				stackedOnSmooth: re,
				smoothMonotone: ne,
				connectNulls: x
			}), Bv(p, e, "areaStyle"), D_(p).seriesIndex = e.seriesIndex, Iv(p, k, A, j);
		}
		var ie = this._changePolyState;
		a.eachItemGraphicEl(function(e) {
			e && (e.onHoverStateChange = ie);
		}), this._polyline.onHoverStateChange = ie, this._data = a, this._coordSys = r, this._stackedOnPoints = y, this._points = c, this._step = w, this._valueOrigin = _;
		var ae = e.get("triggerEvent"), oe = e.get("triggerLineEvent"), se = oe === !0 || ae === !0 || ae === "line", ce = oe === !0 || ae === !0 || ae === "area";
		this.packEventData(e, f, se), p && this.packEventData(e, p, ce);
	}, t.prototype.packEventData = function(e, t, n) {
		D_(t).eventData = n ? {
			componentType: "series",
			componentSubType: "line",
			componentIndex: e.componentIndex,
			seriesIndex: e.seriesIndex,
			seriesName: e.name,
			seriesType: "line",
			selfType: t === this._polygon ? "area" : "line"
		} : null;
	}, t.prototype.highlight = function(e, t, n, r) {
		var i = e.getData(), a = gm(i, r);
		if (this._changePolyState("emphasis"), !(a instanceof Array) && a != null && a >= 0) {
			var o = i.getLayout("points"), s = i.getItemGraphicEl(a);
			if (!s) {
				var c = o[a * 2], l = o[a * 2 + 1];
				if (oF(c, l) || this._clipShapeForSymbol && !this._clipShapeForSymbol.contain(c, l)) return;
				var u = e.get("zlevel") || 0, d = e.get("z") || 0;
				s = new XP(i, a), s.x = c, s.y = l, s.setZ(u, d);
				var f = s.getSymbolPath().getTextContent();
				f && (f.zlevel = u, f.z = d, f.z2 = this._polyline.z2 + 1), s.__temp = !0, i.setItemGraphicEl(a, s), s.stopSymbolAnimation(!0), this.group.add(s);
			}
			s.highlight();
		} else GE.prototype.highlight.call(this, e, t, n, r);
	}, t.prototype.downplay = function(e, t, n, r) {
		var i = e.getData(), a = gm(i, r);
		if (this._changePolyState("normal"), a != null && a >= 0) {
			var o = i.getItemGraphicEl(a);
			o && (o.__temp ? (i.setItemGraphicEl(a, null), this.group.remove(o)) : o.downplay());
		} else GE.prototype.downplay.call(this, e, t, n, r);
	}, t.prototype._changePolyState = function(e) {
		var t = this._polygon;
		cv(this._polyline, e), t && cv(t, e);
	}, t.prototype._newPolyline = function(e) {
		var t = this._polyline;
		return t && this._lineGroup.remove(t), t = new _F({
			shape: { points: e },
			segmentIgnoreThreshold: 2,
			z2: 10
		}), this._lineGroup.add(t), this._polyline = t, t;
	}, t.prototype._newPolygon = function(e, t) {
		var n = this._polygon;
		return n && this._lineGroup.remove(n), n = new yF({
			shape: {
				points: e,
				stackedOnPoints: t
			},
			segmentIgnoreThreshold: 2
		}), this._lineGroup.add(n), this._polygon = n, n;
	}, t.prototype._initSymbolLabelAnimation = function(e, t, n) {
		var r, i, a = t.getBaseAxis(), o = a.inverse;
		t.type === "cartesian2d" ? (r = a.isHorizontal(), i = !1) : t.type === "polar" && (r = a.dim === "angle", i = !0);
		var s = e.hostModel, c = s.get("animationDuration");
		K(c) && (c = c(null));
		var l = s.get("animationDelay") || 0, u = K(l) ? l(null) : l;
		e.eachItemGraphicEl(function(e, a) {
			var s = e;
			if (s) {
				var d = [e.x, e.y], f = void 0, p = void 0, m = void 0;
				if (n) {
					if (i) {
						var h = n, g = t.pointToCoord(d);
						r ? (f = h.startAngle, p = h.endAngle, m = -g[1] / 180 * Math.PI) : (f = h.r0, p = h.r, m = g[0]);
					} else {
						var _ = n;
						r ? (f = _.x, p = _.x + _.width, m = e.x) : (f = _.y + _.height, p = _.y, m = e.y);
					}
				}
				var v = p === f ? 0 : (m - f) / (p - f);
				o && (v = 1 - v);
				var y = K(l) ? l(a) : c * v + u, b = s.getSymbolPath(), x = b.getTextContent();
				s.attr({
					scaleX: 0,
					scaleY: 0
				}), s.animateTo({
					scaleX: 1,
					scaleY: 1
				}, {
					duration: 200,
					setToFinal: !0,
					delay: y
				}), x && x.animateFrom({ style: { opacity: 0 } }, {
					duration: 300,
					delay: y
				}), b.disableLabelAnimation = !0;
			}
		});
	}, t.prototype._initOrUpdateEndLabel = function(e, t, n) {
		var r = e.getModel("endLabel");
		if (LF(e)) {
			var i = e.getData(), a = this._polyline, o = i.getLayout("points");
			if (!o) {
				a.removeTextContent(), this._endLabel = null;
				return;
			}
			var s = this._endLabel;
			s || (s = this._endLabel = new p_({ z2: 200 }), s.ignoreClip = !0, a.setTextContent(this._endLabel), a.disableLabelAnimation = !0);
			var c = PF(o);
			c >= 0 && (xx(a, Sx(e, "endLabel"), {
				inheritColor: n,
				labelFetcher: e,
				labelDataIndex: c,
				defaultText: function(e, t, n) {
					return n == null ? JP(i, e) : YP(i, n);
				},
				enableTextSetter: !0
			}, zF(r, t)), a.textConfig.position = null);
		} else this._endLabel &&= (this._polyline.removeTextContent(), null);
	}, t.prototype._endLabelOnDuring = function(e, t, n, r, i, a, o) {
		var s = this._endLabel, c = this._polyline;
		if (s) {
			e < 1 && r.originalX == null && (r.originalX = s.x, r.originalY = s.y);
			var l = n.getLayout("points"), u = n.hostModel, d = u.get("connectNulls"), f = a.get("precision"), p = a.get("distance") || 0, m = o.getBaseAxis(), h = m.isHorizontal(), g = m.inverse, _ = t.shape, v = g ? h ? _.x : _.y + _.height : h ? _.x + _.width : _.y, y = (h ? p : 0) * (g ? -1 : 1), b = (h ? 0 : -p) * (g ? -1 : 1), x = h ? "x" : "y", S = IF(l, v, x), C = S.range, w = C[1] - C[0], T = void 0;
			if (w >= 1) {
				if (w > 1 && !d) {
					var E = FF(l, C[0]);
					s.attr({
						x: E[0] + y,
						y: E[1] + b
					}), i && (T = u.getRawValue(C[0]));
				} else {
					var E = c.getPointOn(v, x);
					E && s.attr({
						x: E[0] + y,
						y: E[1] + b
					});
					var D = u.getRawValue(C[0]), O = u.getRawValue(C[1]);
					i && (T = Dm(n, f, D, O, S.t));
				}
				r.lastFrameIndex = C[0];
			} else {
				var k = e === 1 || r.lastFrameIndex > 0 ? C[0] : 0, E = FF(l, k);
				i && (T = u.getRawValue(k)), s.attr({
					x: E[0] + y,
					y: E[1] + b
				});
			}
			if (i) {
				var A = Nx(s);
				typeof A.setLabelText == "function" && A.setLabelText(T);
			}
		}
	}, t.prototype._doUpdateAnimation = function(e, t, n, r, i, a, o) {
		var s = this._polyline, c = this._polygon, l = e.hostModel, u = fF(this._data, e, this._stackedOnPoints, t, this._coordSys, n, this._valueOrigin, a), d = u.current, f = u.stackedOnCurrent, p = u.next, m = u.stackedOnNext;
		if (i && (f = kF(u.stackedOnCurrent, u.current, n, i, o), d = kF(u.current, null, n, i, o), m = kF(u.stackedOnNext, u.next, n, i, o), p = kF(u.next, null, n, i, o)), EF(d, p) > 3e3 || c && EF(f, m) > 3e3) s.stopAnimation(), s.setShape({ points: p }), c && (c.stopAnimation(), c.setShape({
			points: p,
			stackedOnPoints: m
		}));
		else {
			s.shape.__points = u.current, s.shape.points = d;
			var h = { shape: { points: p } };
			u.current !== d && (h.shape.__points = u.next), s.stopAnimation(), _b(s, h, l), c && (c.setShape({
				points: d,
				stackedOnPoints: f
			}), c.stopAnimation(), _b(c, { shape: { stackedOnPoints: m } }, l), s.shape.points !== c.shape.points && (c.shape.points = s.shape.points));
			for (var g = [], _ = u.status, v = 0; v < _.length; v++) if (_[v].cmd === "=") {
				var y = e.getItemGraphicEl(_[v].idx1);
				y && g.push({
					el: y,
					ptIdx: v
				});
			}
			s.animators && s.animators.length && s.animators[0].during(function() {
				c && c.dirtyShape();
				for (var e = s.shape.__points, t = 0; t < g.length; t++) {
					var n = g[t].el, r = g[t].ptIdx * 2;
					n.x = e[r], n.y = e[r + 1], n.markRedraw();
				}
			});
		}
	}, t.prototype.remove = function(e) {
		var t = this.group, n = this._data;
		this._lineGroup.removeAll(), this._symbolDraw.remove(!0), n && n.eachItemGraphicEl(function(e, r) {
			e.__temp && (t.remove(e), n.setItemGraphicEl(r, null));
		}), this._polyline = this._polygon = this._coordSys = this._points = this._stackedOnPoints = this._endLabel = this._data = null;
	}, t.type = "line", t;
}(GE);
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/layout/points.js
function VF(e, t) {
	return {
		seriesType: e,
		plan: HE(),
		reset: function(e) {
			var n = e.getData(), r = e.coordinateSystem, i = e.pipelineContext, a = t || i.large;
			if (r) {
				var o = W(r.dimensions, function(e) {
					return n.mapDimension(e);
				}).slice(0, 2), s = o.length, c = n.getCalculationInfo("stackResultDimension");
				Cj(n, o[0]) && (o[0] = c), Cj(n, o[1]) && (o[1] = c);
				var l = n.getStore(), u = n.getDimensionIndex(o[0]), d = n.getDimensionIndex(o[1]);
				return s && { progress: function(e, t) {
					for (var n = e.end - e.start, i = a && lF(n * s), o = [], c = [], f = e.start, p = 0; f < e.end; f++) {
						var m = void 0;
						if (s === 1) {
							var h = l.get(u, f);
							m = r.dataToPoint(h, null, c);
						} else o[0] = l.get(u, f), o[1] = l.get(d, f), m = r.dataToPoint(o, null, c);
						a ? (i[p++] = m[0], i[p++] = m[1]) : t.setItemLayout(f, m.slice());
					}
					a && (t.setLayout("points", i), t.setLayout("pointsRange", {
						start: e.start,
						end: e.end
					}));
				} };
			}
		}
	};
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/processor/dataSample.js
var HF = {
	average: function(e) {
		for (var t = 0, n = 0, r = 0; r < e.length; r++) isNaN(e[r]) || (t += e[r], n++);
		return n === 0 ? NaN : t / n;
	},
	sum: function(e) {
		for (var t = 0, n = 0; n < e.length; n++) t += e[n] || 0;
		return t;
	},
	max: function(e) {
		for (var t = -Infinity, n = 0; n < e.length; n++) e[n] > t && (t = e[n]);
		return isFinite(t) ? t : NaN;
	},
	min: function(e) {
		for (var t = Infinity, n = 0; n < e.length; n++) e[n] < t && (t = e[n]);
		return isFinite(t) ? t : NaN;
	},
	nearest: function(e) {
		return e[0];
	}
}, UF = function(e) {
	return Math.round(e.length / 2);
};
function WF(e) {
	return {
		seriesType: e,
		reset: function(e, t, n) {
			var r = e.getData(), i = e.get("sampling"), a = e.coordinateSystem, o = r.count();
			if (o > 10 && a.type === "cartesian2d" && i) {
				var s = a.getBaseAxis(), c = a.getOtherAxis(s), l = s.getExtent(), u = n.getDevicePixelRatio(), d = Math.abs(l[1] - l[0]) * (u || 1), f = Math.round(o / d);
				if (isFinite(f) && f > 1) {
					i === "lttb" ? e.setData(r.lttbDownSample(r.mapDimension(c.dim), 1 / f)) : i === "minmax" && e.setData(r.minmaxDownSample(r.mapDimension(c.dim), 1 / f));
					var p = void 0;
					q(i) ? p = HF[i] : K(i) && (p = i), p && e.setData(r.downSample(r.mapDimension(c.dim), 1 / f, p, UF));
				}
			}
		}
	};
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/line/install.js
function GF(e) {
	e.registerChartView(BF), e.registerSeriesModel(qP), e.registerLayout(VF("line", !0)), e.registerVisual({
		seriesType: "line",
		reset: function(e) {
			var t = e.getData(), n = e.getModel("lineStyle").getLineStyle();
			n && !n.stroke && (n.stroke = t.getVisual("style").fill), t.setVisual("legendLineStyle", n);
		}
	}), e.registerProcessor(e.PRIORITY.PROCESSOR.STATISTIC, WF("line"));
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/cartesian/Axis2D.js
var KF = function(e) {
	V(t, e);
	function t(t, n, r, i, a) {
		var o = e.call(this, t, n, r) || this;
		return o.index = 0, o.type = i || "value", o.position = a || "bottom", o;
	}
	return t.prototype.isHorizontal = function() {
		var e = this.position;
		return e === "top" || e === "bottom";
	}, t.prototype.getGlobalExtent = function(e) {
		var t = this.getExtent();
		return t[0] = this.toGlobalCoord(t[0]), t[1] = this.toGlobalCoord(t[1]), e && t[0] > t[1] && t.reverse(), t;
	}, t.prototype.pointToData = function(e, t) {
		return this.coordToData(this.toLocalCoord(e[this.dim === "x" ? 0 : 1]), t);
	}, t.prototype.setCategorySortInfo = function(e) {
		if (this.type !== "category") return !1;
		this.model.option.categorySortInfo = e, this.scale.setSortInfo(e);
	}, t;
}(mP), qF = null;
function JF() {
	return qF;
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/axis/axisAction.js
var YF = "expandAxisBreak", XF = Math.PI, ZF = [
	[
		1,
		2,
		1,
		2
	],
	[
		5,
		3,
		5,
		3
	],
	[
		8,
		3,
		8,
		3
	]
], QF = [
	[
		0,
		1,
		0,
		1
	],
	[
		0,
		3,
		0,
		3
	],
	[
		0,
		3,
		0,
		3
	]
], $F = _m(), eI = _m(), tI = function() {
	function e(e) {
		this.recordMap = {}, this.resolveAxisNameOverlap = e;
	}
	return e.prototype.ensureRecord = function(e) {
		var t = e.axis.dim, n = e.componentIndex, r = this.recordMap, i = r[t] || (r[t] = []);
		return i[n] || (i[n] = { ready: {} });
	}, e;
}();
function nI(e, t, n, r) {
	var i = n.axis, a = t.ensureRecord(n), o = [], s, c = EI(e.axisName) && zM(e.nameLocation);
	U(r, function(e) {
		var t = LP(e);
		if (t && !t.label.ignore) {
			o.push(t);
			var n = a.transGroup;
			c && (n.transform ? dl(rI, n.transform) : al(rI), t.transform && sl(rI, rI, t.transform), Z.copy(iI, t.localRect), iI.applyTransform(rI), s ? s.union(iI) : Z.copy(s = new Z(0, 0, 0, 0), iI));
		}
	});
	var l = Math.abs(a.dirVec.x) > .1 ? "x" : "y", u = a.transGroup[l];
	if (o.sort(function(e, t) {
		return Math.abs(e.label[l] - u) - Math.abs(t.label[l] - u);
	}), c && s) {
		var d = i.getExtent(), f = Math.min(d[0], d[1]), p = Math.max(d[0], d[1]) - f;
		s.union(new Z(f, 0, p, 1));
	}
	a.stOccupiedRect = s, a.labelInfoList = o;
}
var rI = il(), iI = new Z(0, 0, 0, 0), aI = function(e, t, n, r, i, a) {
	if (zM(e.nameLocation)) {
		var o = a.stOccupiedRect;
		o && oI(BP({}, o, a.transGroup.transform), r, i);
	} else sI(a.labelInfoList, a.dirVec, r, i);
};
function oI(e, t, n) {
	var r = new fl();
	KP(e, t, r, {
		direction: Math.atan2(n.y, n.x),
		bidirectional: !1,
		touchThreshold: .05
	}) && VP(t, r);
}
function sI(e, t, n, r) {
	for (var i = fl.dot(r, t) >= 0, a = 0, o = e.length; a < o; a++) {
		var s = e[i ? a : o - 1 - a];
		s.label.ignore || oI(s, n, r);
	}
}
var cI = function() {
	function e(e, t, n, r) {
		this.group = new Jf(), this._axisModel = e, this._api = t, this._local = {}, this._shared = r || new tI(aI), this._resetCfgDetermined(n);
	}
	return e.prototype.updateCfg = function(e) {
		var t = this._cfg.raw;
		t.position = e.position, t.labelOffset = e.labelOffset, this._resetCfgDetermined(t);
	}, e.prototype.__getRawCfg = function() {
		return this._cfg.raw;
	}, e.prototype._resetCfgDetermined = function(e) {
		var t = this._axisModel, n = t.getDefaultOption ? t.getDefaultOption() : {}, r = Y(e.axisName, t.get("name")), i = t.get("nameMoveOverlap");
		(i == null || i === "auto") && (i = Y(e.defaultNameMoveOverlap, !0));
		var a = {
			raw: e,
			position: e.position,
			rotation: e.rotation,
			nameDirection: Y(e.nameDirection, 1),
			tickDirection: Y(e.tickDirection, 1),
			labelDirection: Y(e.labelDirection, 1),
			labelOffset: Y(e.labelOffset, 0),
			silent: Y(e.silent, !0),
			axisName: r,
			nameLocation: Gs(t.get("nameLocation"), n.nameLocation, "end"),
			shouldNameMoveOverlap: EI(r) && i,
			optionHideOverlap: t.get(["axisLabel", "hideOverlap"]),
			showMinorTicks: t.get(["minorTick", "show"])
		};
		this._cfg = a;
		var o = new Jf({
			x: a.position[0],
			y: a.position[1],
			rotation: a.rotation
		});
		o.updateTransform(), this._transformGroup = o;
		var s = this._shared.ensureRecord(t);
		s.transGroup = this._transformGroup, s.dirVec = new fl(Math.cos(-a.rotation), Math.sin(-a.rotation));
	}, e.prototype.build = function(e, t) {
		var n = this;
		return e ||= {
			axisLine: !0,
			axisTickLabelEstimate: !1,
			axisTickLabelDetermine: !0,
			axisName: !0
		}, U(lI, function(r) {
			e[r] && uI[r](n._cfg, n._local, n._shared, n._axisModel, n.group, n._transformGroup, n._api, t || {});
		}), this;
	}, e.innerTextLayout = function(e, t, n) {
		var r = kp(t - e), i, a;
		return Ap(r) ? (a = n > 0 ? "top" : "bottom", i = "center") : Ap(r - XF) ? (a = n > 0 ? "bottom" : "top", i = "center") : (a = "middle", i = r > 0 && r < XF ? n > 0 ? "right" : "left" : n > 0 ? "left" : "right"), {
			rotation: r,
			textAlign: i,
			textVerticalAlign: a
		};
	}, e.makeAxisEventDataBase = function(e) {
		var t = {
			componentType: e.mainType,
			componentIndex: e.componentIndex
		};
		return t[e.mainType + "Index"] = e.componentIndex, t;
	}, e.isLabelSilent = function(e) {
		var t = e.get("tooltip");
		return e.get("silent") || !(e.get("triggerEvent") || t && t.show);
	}, e;
}(), lI = [
	"axisLine",
	"axisTickLabelEstimate",
	"axisTickLabelDetermine",
	"axisName"
], uI = {
	axisLine: function(e, t, n, r, i, a, o) {
		var s = r.get(["axisLine", "show"]);
		if (s === "auto" && (s = !0, e.raw.axisLineAutoShow != null && (s = !!e.raw.axisLineAutoShow)), s) {
			var c = r.axis.getExtent(), l = a.transform, u = [c[0], 0], d = [c[1], 0], f = u[0] > d[0];
			l && (Cc(u, u, l), Cc(d, d, l));
			var p = H({ lineCap: "round" }, r.getModel(["axisLine", "lineStyle"]).getLineStyle()), m = {
				strokeContainThreshold: e.raw.strokeContainThreshold || 5,
				silent: !0,
				z2: 1,
				style: p
			};
			if (r.get(["axisLine", "breakLine"]) && mS(r.axis.scale)) JF().buildAxisBreakLine(r, i, a, m);
			else {
				var h = new Ky(H({ shape: {
					x1: u[0],
					y1: u[1],
					x2: d[0],
					y2: d[1]
				} }, m));
				Rb(h.shape, h.style.lineWidth), h.anid = "line", i.add(h);
			}
			var g = r.get(["axisLine", "symbol"]);
			if (g != null) {
				var _ = r.get(["axisLine", "symbolSize"]);
				q(g) && (g = [g, g]), (q(_) || Ls(_)) && (_ = [_, _]);
				var v = fO(r.get(["axisLine", "symbolOffset"]) || 0, _), y = _[0], b = _[1];
				U([{
					rotate: e.rotation + Math.PI / 2,
					offset: v[0],
					r: 0
				}, {
					rotate: e.rotation - Math.PI / 2,
					offset: v[1],
					r: Math.sqrt((u[0] - d[0]) * (u[0] - d[0]) + (u[1] - d[1]) * (u[1] - d[1]))
				}], function(t, n) {
					if (g[n] !== "none" && g[n] != null) {
						var r = uO(g[n], -y / 2, -b / 2, y, b, p.stroke, !0), a = t.r + t.offset, o = f ? d : u;
						r.attr({
							rotation: t.rotate,
							x: o[0] + a * Math.cos(e.rotation),
							y: o[1] - a * Math.sin(e.rotation),
							silent: !0,
							z2: 11
						}), i.add(r);
					}
				});
			}
		}
	},
	axisTickLabelEstimate: function(e, t, n, r, i, a, o, s) {
		yI(t, i, s) && dI(e, t, n, r, i, a, o, UN.estimate);
	},
	axisTickLabelDetermine: function(e, t, n, r, i, a, o, s) {
		yI(t, i, s) && dI(e, t, n, r, i, a, o, UN.determine);
		var c = _I(e, i, a, r);
		mI(e, t.labelLayoutList, c), vI(e, i, a, r, e.tickDirection);
	},
	axisName: function(e, t, n, r, i, a, o, s) {
		var c = n.ensureRecord(r);
		t.nameEl &&= (i.remove(t.nameEl), c.nameLayout = c.nameLocation = null);
		var l = e.axisName;
		if (EI(l)) {
			var u = e.nameLocation, d = e.nameDirection, f = r.getModel("nameTextStyle"), p = r.get("nameGap") || 0, m = r.axis.getExtent(), h = r.axis.inverse ? -1 : 1, g = new fl(0, 0), _ = new fl(0, 0);
			u === "start" ? (g.x = m[0] - h * p, _.x = -h) : u === "end" ? (g.x = m[1] + h * p, _.x = h) : (g.x = (m[0] + m[1]) / 2, g.y = e.labelOffset + d * p, _.y = d);
			var v = il();
			_.transform(ll(v, v, e.rotation));
			var y = r.get("nameRotate");
			y != null && (y = y * XF / 180);
			var b, x;
			zM(u) ? b = cI.innerTextLayout(e.rotation, y ?? e.rotation, d) : (b = fI(e.rotation, u, y || 0, m), x = e.raw.axisNameAvailableWidth, x != null && (x = Math.abs(x / Math.sin(b.rotation)), !isFinite(x) && (x = null)));
			var S = f.getFont(), C = r.get("nameTruncate", !0) || {}, w = C.ellipsis, T = Ws(e.raw.nameTruncateMaxWidth, C.maxWidth, x), E = s.nameMarginLevel || 0, D = new p_({
				x: g.x,
				y: g.y,
				rotation: b.rotation,
				silent: cI.isLabelSilent(r),
				style: Cx(f, {
					text: l,
					font: S,
					overflow: "truncate",
					width: T,
					ellipsis: w,
					fill: f.getTextColor() || r.get([
						"axisLine",
						"lineStyle",
						"color"
					]),
					align: f.get("align") || b.textAlign,
					verticalAlign: f.get("verticalAlign") || b.textVerticalAlign
				}),
				z2: 1
			});
			if (rx({
				el: D,
				componentModel: r,
				itemName: l
			}), D.__fullText = l, D.anid = "name", r.get("triggerEvent")) {
				var O = cI.makeAxisEventDataBase(r);
				O.targetType = "axisName", O.name = l, D_(D).eventData = O;
			}
			a.add(D), D.updateTransform(), t.nameEl = D;
			var k = c.nameLayout = LP({
				label: D,
				priority: D.z2,
				defaultAttr: { ignore: D.ignore },
				marginDefault: zM(u) ? ZF[E] : QF[E]
			});
			if (c.nameLocation = u, i.add(D), D.decomposeTransform(), e.shouldNameMoveOverlap && k) {
				var A = n.ensureRecord(r);
				n.resolveAxisNameOverlap(e, n, r, k, _, A);
			}
		}
	}
};
function dI(e, t, n, r, i, a, o, s) {
	xI(t) || bI(e, t, i, s, r, o);
	var c = t.labelLayoutList;
	CI(e, r, c, a), OI(r, e.rotation, c);
	var l = e.optionHideOverlap;
	pI(r, c, l), l && GP(As(c, function(e) {
		return e && !e.label.ignore;
	})), nI(e, n, r, c);
}
function fI(e, t, n, r) {
	var i = kp(n - e), a, o, s = r[0] > r[1], c = t === "start" && !s || t !== "start" && s;
	return Ap(i - XF / 2) ? (o = c ? "bottom" : "top", a = "center") : Ap(i - XF * 1.5) ? (o = c ? "top" : "bottom", a = "center") : (o = "middle", a = i < XF * 1.5 && i > XF / 2 ? c ? "left" : "right" : c ? "right" : "left"), {
		rotation: i,
		textAlign: a,
		textVerticalAlign: o
	};
}
function pI(e, t, n) {
	var r = e.axis, i = e.get(["axisLabel", "customValues"]);
	if (LM(r)) return;
	function a(e, a, o) {
		var s = LP(t[a]), c = LP(t[o]), l = r.scale;
		if (s && c) {
			if (e == null) {
				if (!n && i) return;
				var u = $F(s.label).labelInfo.tick;
				if (qj(l) && u.notNice || Yj(l) && u.offInterval) {
					hI(s.label);
					return;
				}
			}
			if (e === !1 || s.suggestIgnore) hI(s.label);
			else if (c.suggestIgnore) hI(c.label);
			else {
				var d = .1;
				if (!n) {
					var f = [
						0,
						0,
						0,
						0
					];
					s = HP({ marginForce: f }, s), c = HP({ marginForce: f }, c);
				}
				KP(s, c, null, { touchThreshold: d }) && hI(e ? c.label : s.label);
			}
		}
	}
	var o = e.get(["axisLabel", "showMinLabel"]), s = e.get(["axisLabel", "showMaxLabel"]), c = t.length;
	a(o, 0, 1), a(s, c - 1, c - 2);
}
function mI(e, t, n) {
	e.showMinorTicks || U(t, function(e) {
		if (e && e.label.ignore) for (var t = 0; t < n.length; t++) {
			var r = n[t], i = eI(r), a = $F(e.label);
			if (i.tickValue != null && !i.onBand && i.tickValue === a.labelInfo.tick.value) {
				hI(r);
				return;
			}
		}
	});
}
function hI(e) {
	e && (e.ignore = !0);
}
function gI(e, t, n, r, i) {
	for (var a = [], o = [], s = [], c = 0; c < e.length; c++) {
		var l = e[c].coord;
		o[0] = l, o[1] = 0, s[0] = l, s[1] = n, t && (Cc(o, o, t), Cc(s, s, t));
		var u = new Ky({
			shape: {
				x1: o[0],
				y1: o[1],
				x2: s[0],
				y2: s[1]
			},
			style: r,
			z2: 2,
			autoBatch: !0,
			silent: !0
		});
		Rb(u.shape, u.style.lineWidth), u.anid = i + "_" + e[c].tickValue, a.push(u);
		var d = eI(u);
		d.onBand = !!e[c].onBand, d.tickValue = e[c].tickValue;
	}
	return a;
}
function _I(e, t, n, r) {
	var i = r.axis, a = r.getModel("axisTick"), o = a.get("show");
	if (o === "auto" && (o = !0, e.raw.axisTickAutoShow != null && (o = !!e.raw.axisTickAutoShow)), !o || i.scale.isBlank()) return [];
	for (var s = a.getModel("lineStyle"), c = e.tickDirection * a.get("length"), l = gI(i.getTicksCoords(), n.transform, c, ws(s.getLineStyle(), { stroke: r.get([
		"axisLine",
		"lineStyle",
		"color"
	]) }), "ticks"), u = 0; u < l.length; u++) t.add(l[u]);
	return l;
}
function vI(e, t, n, r, i) {
	var a = r.axis, o = r.getModel("minorTick");
	if (e.showMinorTicks && !a.scale.isBlank()) {
		var s = a.getMinorTicksCoords();
		if (s.length) for (var c = o.getModel("lineStyle"), l = i * o.get("length"), u = ws(c.getLineStyle(), ws(r.getModel("axisTick").getLineStyle(), { stroke: r.get([
			"axisLine",
			"lineStyle",
			"color"
		]) })), d = 0; d < s.length; d++) for (var f = gI(s[d], n.transform, l, u, "minorticks_" + d), p = 0; p < f.length; p++) t.add(f[p]);
	}
}
function yI(e, t, n) {
	if (xI(e)) {
		var r = e.axisLabelsCreationContext.out.noPxChangeTryDetermine;
		if (n.noPxChange) {
			for (var i = !0, a = 0; a < r.length; a++) i &&= r[a]();
			if (i) return !1;
		}
		r.length && (t.remove(e.labelGroup), SI(e, null, null, null));
	}
	return !0;
}
function bI(e, t, n, r, i, a) {
	var o = i.axis, s = Ws(e.raw.axisLabelShow, i.get(["axisLabel", "show"])), c = new Jf();
	n.add(c);
	var l = WN(r);
	if (!s || o.scale.isBlank()) SI(t, [], c, l);
	else {
		var u = i.getModel("axisLabel"), d = o.getViewLabels(l), f = (Ws(e.raw.labelRotate, u.get("rotate")) || 0) * XF / 180, p = cI.innerTextLayout(e.rotation, f, e.labelDirection), m = i.getCategories && i.getCategories(!0), h = [], g = i.get("triggerEvent"), _ = Infinity, v = -Infinity;
		U(d, function(e, t) {
			var n = e.tick, r = e.formattedLabel, s = e.rawLabel, l = u, f = WM(o.scale, n);
			if (m && m[f]) {
				var y = m[f];
				J(y) && y.textStyle && (l = new Kx(y.textStyle, u, i.ecModel));
			}
			var b = l.getTextColor() || i.get([
				"axisLine",
				"lineStyle",
				"color"
			]), x = l.getShallow("align", !0) || p.textAlign, S = Y(l.getShallow("alignMinLabel", !0), x), C = Y(l.getShallow("alignMaxLabel", !0), x), w = l.getShallow("verticalAlign", !0) || l.getShallow("baseline", !0) || p.textVerticalAlign, T = Y(l.getShallow("verticalAlignMinLabel", !0), w), E = Y(l.getShallow("verticalAlignMaxLabel", !0), w), D = 10 + (n.time?.level || 0);
			_ = Math.min(_, D), v = Math.max(v, D);
			var O = new p_({
				x: 0,
				y: 0,
				rotation: 0,
				silent: cI.isLabelSilent(i),
				z2: D,
				style: Cx(l, {
					text: r,
					align: t === 0 ? S : t === d.length - 1 ? C : x,
					verticalAlign: t === 0 ? T : t === d.length - 1 ? E : w,
					fill: K(b) ? b(o.type === "category" ? s : o.type === "value" ? f + "" : f, t) : b
				})
			});
			O.anid = "label_" + f;
			var k = $F(O);
			if (k.labelInfo = e, k.layoutRotation = p.rotation, rx({
				el: O,
				componentModel: i,
				itemName: r,
				formatterParamsExtra: {
					isTruncated: function() {
						return O.isTruncated;
					},
					value: s,
					tickIndex: t
				}
			}), g) {
				var A = cI.makeAxisEventDataBase(i);
				A.targetType = "axisLabel", A.value = s, A.tickIndex = t;
				var j = e.tick.break;
				if (j) {
					var ee = j.parsedBreak;
					A.break = {
						start: ee.vmin,
						end: ee.vmax
					};
				}
				o.type === "category" && (A.dataIndex = f), D_(O).eventData = A, j && DI(i, a, O, j);
			}
			h.push(O), c.add(O);
		}), SI(t, W(h, function(e) {
			return {
				label: e,
				priority: $F(e).labelInfo.tick.break ? e.z2 + (v - _ + 1) : e.z2,
				defaultAttr: { ignore: e.ignore }
			};
		}), c, l);
	}
}
function xI(e) {
	return !!e.labelLayoutList;
}
function SI(e, t, n, r) {
	e.labelLayoutList = t, e.labelGroup = n, e.axisLabelsCreationContext = r;
}
function CI(e, t, n, r) {
	var i = t.get(["axisLabel", "margin"]);
	U(n, function(n, a) {
		var o = LP(n);
		if (o) {
			var s = o.label, c = $F(s);
			o.suggestIgnore = s.ignore, s.ignore = !1, gf(wI, TI);
			var l = t.axis;
			wI.x = l.dataToCoord(WM(l.scale, c.labelInfo.tick)), wI.y = e.labelOffset + e.labelDirection * i, wI.rotation = c.layoutRotation, r.add(wI), wI.updateTransform(), r.remove(wI), wI.decomposeTransform(), gf(s, wI), s.markRedraw(), FP(o, !0), LP(o);
		}
	});
}
var wI = new c_(), TI = new c_();
function EI(e) {
	return !!e;
}
function DI(e, t, n, r) {
	n.on("click", function(n) {
		var i = {
			type: YF,
			breaks: [{
				start: r.parsedBreak.breakOption.start,
				end: r.parsedBreak.breakOption.end
			}]
		};
		i[e.axis.dim + "AxisIndex"] = e.componentIndex, t.dispatchAction(i);
	});
}
function OI(e, t, n) {
	var r = dS();
	if (r) {
		var i = r.retrieveAxisBreakPairs(n, function(e) {
			return e && $F(e.label).labelInfo.tick.break;
		}, !0), a = e.get(["breakLabelLayout", "moveOverlap"], !0);
		(a === !0 || a === "auto") && U(i, function(r) {
			JF().adjustBreakLabelPair(e.axis.inverse, t, [LP(n[r[0]]), LP(n[r[1]])]);
		});
	}
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/cartesian/cartesianAxisHelper.js
function kI(e, t, n) {
	n ||= {};
	var r = t.axis, i = {}, a = r.getAxesOnZeroOf()[0], o = r.position, s = a ? "onZero" : o, c = r.dim, l = [
		e.x,
		e.x + e.width,
		e.y,
		e.y + e.height
	], u = {
		left: 0,
		right: 1,
		top: 0,
		bottom: 1,
		onZero: 2
	}, d = t.get("offset") || 0, f = c === "x" ? [l[2] - d, l[3] + d] : [l[0] - d, l[1] + d];
	if (a) {
		var p = a.toGlobalCoord(a.dataToCoord(0));
		f[u.onZero] = Math.max(Math.min(p, f[1]), f[0]);
	}
	i.position = [c === "y" ? f[u[s]] : l[0], c === "x" ? f[u[s]] : l[3]], i.rotation = Math.PI / 2 * (c === "x" ? 0 : 1), i.labelDirection = i.tickDirection = i.nameDirection = {
		top: -1,
		bottom: 1,
		left: -1,
		right: 1
	}[o], i.labelOffset = a ? f[u[o]] - f[u.onZero] : 0, t.get(["axisTick", "inside"]) && (i.tickDirection = -i.tickDirection), Ws(n.labelInside, t.get(["axisLabel", "inside"])) && (i.labelDirection = -i.labelDirection);
	var m = t.get(["axisLabel", "rotate"]);
	return i.labelRotate = s === "top" ? -m : m, i.z2 = 1, i;
}
function AI(e) {
	return e.coordinateSystem && e.coordinateSystem.type === "cartesian2d";
}
function jI(e) {
	var t = {
		xAxisModel: null,
		yAxisModel: null
	};
	return U(t, function(n, r) {
		var i = r.replace(/Model$/, "");
		t[r] = e.getReferringComponents(i, xm).models[0];
	}), t;
}
function MI(e, t, n, r, i, a) {
	for (var o = kI(e, n), s = !1, c = !1, l = 0; l < t.length; l++) Gj(t[l].getOtherAxis(n.axis).scale) && (s = c = !0, n.axis.type === "category" && n.axis.onBand && (c = !1));
	return o.axisLineAutoShow = s, o.axisTickAutoShow = c, o.defaultNameMoveOverlap = a, new cI(n, r, o, i);
}
function NI(e, t, n) {
	var r = kI(t, n);
	e.updateCfg(r);
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/axisStatisticsMetricsImpl.js
function PI() {
	sN("liPosMinGap", FI);
}
function FI(e, t, n) {
	var r = X(), i = n.serUids, a = n.liPosMinGap, o, s = t.axis, c = s.scale, l = c.needTransform(), u = c.getFilter ? c.getFilter() : null, d = FT(u);
	function f(n) {
		rN(e, t.sers, function(e) {
			var t = e.getRawData(), r = t.getDimensionIndex(t.mapDimension(s.dim));
			r >= 0 && n(r, e, t.getStore());
		});
	}
	var p = 0;
	if (f(function(e, t, n) {
		r.set(t.uid, 1), i && i.hasKey(t.uid) || (o = !0), p += n.count();
	}), i && i.keys().length === r.keys().length || (o = !0), !o && a != null) t.liPosMinGap = a;
	else {
		uF(II, p);
		var m = 0;
		f(function(e, t, n) {
			for (var r = 0, i = n.count(); r < i; ++r) {
				var a = n.get(e, r);
				isFinite(a) && (!u || IT(d, a)) && (l && (a = c.transformIn(a, null)), II.arr[m++] = a);
			}
		});
		var h = II.typed ? II.arr.subarray(0, m) : (II.arr.length = m, II.arr);
		II.typed ? h.sort() : Sp(h);
		for (var g = Infinity, _ = 1; _ < m; ++_) {
			var v = h[_] - h[_ - 1];
			v > 0 && v < g && (g = v);
		}
		n.liPosMinGap = t.liPosMinGap = Vp(g) ? g : m > 0 ? -2 : -1, n.serUids = r;
	}
}
var II = uF({ ctor: cF }, 50);
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/helper/axisSnippets.js
function LI(e) {
	return function(t, n) {
		var r = uP(t, { fromStat: { key: e } });
		if (Vp(r.w2)) return [-r.w2 / 2, r.w2 / 2];
	};
}
function RI(e, t) {
	return e + "|&" + t;
}
function zI(e) {
	return PI(), { liPosMinGap: !Yj(e.scale) };
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/layout/barCommon.js
function BI(e, t, n, r) {
	dN(e, {
		key: t,
		seriesType: n,
		coordSysType: r,
		getMetrics: zI
	});
}
function VI(e) {
	return e.scale.rawExtentInfo.makeRenderInfo().startValue;
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/cartesian/GridModel.js
var HI = {
	left: 0,
	right: 0,
	top: 0,
	bottom: 0
}, UI = ["25%", "25%"], WI = "cartesian2d", GI = function(e) {
	V(t, e);
	function t() {
		return e !== null && e.apply(this, arguments) || this;
	}
	return t.prototype.mergeDefaultAndTheme = function(t, n) {
		var r = kC(t.outerBounds);
		e.prototype.mergeDefaultAndTheme.apply(this, arguments), r && t.outerBounds && OC(t.outerBounds, r);
	}, t.prototype.mergeOption = function(t, n) {
		e.prototype.mergeOption.apply(this, arguments), this.option.outerBounds && t.outerBounds && OC(this.option.outerBounds, t.outerBounds);
	}, t.type = "grid", t.dependencies = ["xAxis", "yAxis"], t.layoutMode = "box", t.defaultOption = {
		show: !1,
		z: 0,
		left: "15%",
		top: 65,
		right: "10%",
		bottom: 80,
		containLabel: !1,
		outerBoundsMode: "auto",
		outerBounds: HI,
		outerBoundsContain: "all",
		outerBoundsClampWidth: UI[0],
		outerBoundsClampHeight: UI[1],
		backgroundColor: Q.color.transparent,
		borderWidth: 1,
		borderColor: Q.color.neutral30
	}, t;
}(MC), KI = Lm(), qI = "__ec_stack_";
function JI(e) {
	return e.get("stack") || qI + e.seriesIndex;
}
function YI(e, t) {
	var n = XI(e, t);
	return n.columnMap = ZI(n), n;
}
function XI(e, t) {
	var n = RI(t, WI), r = [], i = uP(e, {
		fromStat: { key: n },
		min: 1
	});
	return nN(e, n, function(e) {
		r.push({
			barWidth: _p(e.get("barWidth"), i.w),
			barMaxWidth: _p(e.get("barMaxWidth"), i.w),
			barMinWidth: _p(e.get("barMinWidth") || (eL(e) ? .5 : 1), i.w),
			barGap: e.get("barGap"),
			barCategoryGap: e.get("barCategoryGap"),
			defaultBarGap: e.get("defaultBarGap"),
			stackId: JI(e)
		});
	}), {
		bandWidthResult: i,
		seriesInfo: r
	};
}
function ZI(e) {
	var t = e.bandWidthResult.w, n = t, r = 0, i, a, o = [], s = {};
	U(e.seriesInfo, function(e, t) {
		t || (a = e.defaultBarGap || 0);
		var c = e.stackId;
		oc(s, c) || r++;
		var l = s[c];
		l || (l = s[c] = {
			width: 0,
			maxWidth: 0
		}, o.push(c));
		var u = e.barWidth;
		u && !l.width && (l.width = u, u = ap(n, u), n -= u);
		var d = e.barMaxWidth;
		d && (l.maxWidth = d);
		var f = e.barMinWidth;
		f && (l.minWidth = f);
		var p = e.barGap;
		p != null && (a = p);
		var m = e.barCategoryGap;
		m != null && (i = m);
	}), i ??= op(35 - o.length * 4, 15) + "%";
	var c = _p(i, t), l = _p(a, 1), u = (n - c) / (r + (r - 1) * l);
	u = op(u, 0), U(o, function(e) {
		var t = s[e], i = t.maxWidth, a = t.minWidth;
		if (t.width) {
			var o = t.width;
			i && (o = ap(o, i)), a && (o = op(o, a)), t.width = o, n -= o + l * o, r--;
		} else {
			var o = u;
			i && i < o && (o = ap(i, n)), a && a > o && (o = a), o !== u && (t.width = o, n -= o + l * o, r--);
		}
	}), u = (n - c) / (r + (r - 1) * l), u = op(u, 0);
	var d = 0, f;
	U(o, function(e) {
		var t = s[e];
		t.width ||= u, f = t, d += t.width * (1 + l);
	}), f && (d -= f.width * l);
	var p = {}, m = -d / 2;
	return U(o, function(e) {
		var n = s[e];
		p[e] = p[e] || {
			bandWidth: t,
			offset: m,
			width: n.width
		}, m += n.width * (1 + l);
	}), p;
}
function QI(e) {
	return {
		seriesType: e,
		overallReset: function(t) {
			var n = RI(e, WI);
			iN(t, n, function(t) {
				var r = YI(t, e);
				nN(t, n, function(e) {
					var t = r.columnMap[JI(e)];
					e.getData().setLayout({
						bandWidth: t.bandWidth,
						offset: t.offset,
						size: t.width
					});
				});
			});
		}
	};
}
function $I(e) {
	return {
		seriesType: e,
		plan: HE(),
		reset: function(e) {
			if (AI(e)) {
				var t = e.getData(), n = e.coordinateSystem, r = n.getBaseAxis(), i = n.getOtherAxis(r), a = t.getDimensionIndex(t.mapDimension(i.dim)), o = t.getDimensionIndex(t.mapDimension(r.dim)), s = e.get("showBackground", !0), c = t.mapDimension(i.dim), l = t.getCalculationInfo("stackResultDimension"), u = Cj(t, c) && !!t.getCalculationInfo("stackedOnSeries"), d = i.isHorizontal(), f = i.toGlobalCoord(i.dataToCoord(VI(i))), p = eL(e), m = e.get("barMinHeight") || 0, h = l && t.getDimensionIndex(l), g = t.getLayout("size"), _ = t.getLayout("offset");
				return { progress: function(e, t) {
					for (var r = e.count, i = p && lF(r * 3), c = p && s && lF(r * 3), l = p && lF(r), v = n.master.getRect(), y = d ? v.width : v.height, b, x = t.getStore(), S = 0; (b = e.next()) != null;) {
						var C = x.get(u ? h : a, b), w = x.get(o, b), T = f, E = void 0;
						u && (E = +C - x.get(a, b));
						var D = void 0, O = void 0, k = void 0, A = void 0;
						if (d) {
							var j = n.dataToPoint([C, w]);
							u && (T = n.dataToPoint([E, w])[0]), D = T, O = j[1] + _, k = j[0] - T, A = g, sp(k) < m && (k = (k < 0 ? -1 : 1) * m);
						} else {
							var j = n.dataToPoint([w, C]);
							u && (T = n.dataToPoint([w, E])[1]), D = j[0] + _, O = T, k = g, A = j[1] - T, sp(A) < m && (A = (A <= 0 ? -1 : 1) * m);
						}
						p ? (i[S] = D, i[S + 1] = O, i[S + 2] = d ? k : A, c && (c[S] = d ? v.x : D, c[S + 1] = d ? O : v.y, c[S + 2] = y), l[b] = b) : t.setItemLayout(b, {
							x: D,
							y: O,
							width: k,
							height: A
						}), S += 3;
					}
					p && t.setLayout({
						largePoints: i,
						largeDataIndices: l,
						largeBackgroundPoints: c,
						valueAxisHorizontal: d
					});
				} };
			}
		}
	};
}
function eL(e) {
	return e.pipelineContext && e.pipelineContext.large;
}
function tL(e) {
	return LI(RI(e, WI));
}
function nL(e) {
	KI(e, function() {
		function t(t) {
			var n = RI(t, WI);
			BI(e, n, t, WI), EN(n, tL(t));
		}
		t("bar"), t("pictorialBar");
	});
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/bar/BaseBarSeries.js
var rL = function(e) {
	V(t, e);
	function t() {
		var n = e !== null && e.apply(this, arguments) || this;
		return n.type = t.type, n;
	}
	return t.prototype.getInitialData = function(e, t) {
		return Dj(null, this, { useEncodeDefaulter: !0 });
	}, t.prototype.getMarkerPosition = function(e, t, n) {
		var r = this.coordinateSystem;
		if (r && r.clampData) {
			var i = r.clampData(e), a = r.dataToPoint(i);
			if (n) U(r.getAxes(), function(e, n) {
				if (e.type === "category" && t != null) {
					var r = e.getTicksCoords(), o = e.getTickModel().get("alignWithLabel"), s = i[n], c = t[n] === "x1" || t[n] === "y1";
					if (c && !o && (s += 1), r.length < 2) return;
					if (r.length === 2) {
						a[n] = e.toGlobalCoord(e.getExtent()[+!!c]);
						return;
					}
					for (var l = void 0, u = void 0, d = 1, f = 0; f < r.length; f++) {
						var p = r[f].coord, m = f === r.length - 1 ? r[f - 1].tickValue + d : r[f].tickValue;
						if (m === s) {
							u = p;
							break;
						}
						if (m < s) l = p;
						else if (l != null && m > s) {
							u = (p + l) / 2;
							break;
						}
						f === 1 && (d = m - r[0].tickValue);
					}
					u ?? (l ? l && (u = r[r.length - 1].coord) : u = r[0].coord), a[n] = e.toGlobalCoord(u);
				}
			});
			else {
				var o = this.getData(), s = o.getLayout("offset"), c = o.getLayout("size"), l = +!r.getBaseAxis().isHorizontal();
				a[l] += s + c / 2;
			}
			return a;
		}
		return [NaN, NaN];
	}, t.prototype.__requireStartValue = function(e) {
		return this.getBaseAxis() !== e;
	}, t.type = "series.__base_bar__", t.defaultOption = {
		z: 2,
		coordinateSystem: "cartesian2d",
		legendHoverLink: !0,
		barMinHeight: 0,
		barMinAngle: 0,
		large: !1,
		largeThreshold: 400,
		progressive: 3e3,
		progressiveChunkMode: "mod",
		defaultBarGap: "10%"
	}, t;
}(ME);
ME.registerClass(rL);
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/bar/BarSeries.js
var iL = function(e) {
	V(t, e);
	function t() {
		var n = e !== null && e.apply(this, arguments) || this;
		return n.type = t.type, n;
	}
	return t.prototype.getInitialData = function() {
		return Dj(null, this, {
			useEncodeDefaulter: !0,
			createInvertedIndices: !!this.get("realtimeSort", !0) || null
		});
	}, t.prototype.getProgressive = function() {
		return this.get("large") ? this.get("progressive") : !1;
	}, t.prototype.__preparePipelineContext = function(e, t) {
		var n = Um(this, e, t);
		return n.progressiveRender && (n.large = !0), n;
	}, t.prototype.brushSelector = function(e, t, n) {
		return n.rect(t.getItemLayout(e));
	}, t.type = "series.bar", t.dependencies = ["grid", "polar"], t.defaultOption = Zx(rL.defaultOption, {
		clip: !0,
		roundCap: !1,
		showBackground: !1,
		backgroundStyle: {
			color: "rgba(180, 180, 180, 0.2)",
			borderColor: null,
			borderWidth: 0,
			borderType: "solid",
			borderRadius: 0,
			shadowBlur: 0,
			shadowColor: null,
			shadowOffsetX: 0,
			shadowOffsetY: 0,
			opacity: 1
		},
		select: { itemStyle: {
			borderColor: Q.color.primary,
			borderWidth: 2
		} },
		realtimeSort: !1
	}), t;
}(rL), aL = function() {
	function e() {
		this.cx = 0, this.cy = 0, this.r0 = 0, this.r = 0, this.startAngle = 0, this.endAngle = Math.PI * 2, this.clockwise = !0;
	}
	return e;
}(), oL = function(e) {
	V(t, e);
	function t(t) {
		var n = e.call(this, t) || this;
		return n.type = "sausage", n;
	}
	return t.prototype.getDefaultShape = function() {
		return new aL();
	}, t.prototype.buildPath = function(e, t) {
		var n = t.cx, r = t.cy, i = Math.max(t.r0 || 0, 0), a = Math.max(t.r, 0), o = (a - i) * .5, s = i + o, c = t.startAngle, l = t.endAngle, u = t.clockwise, d = Math.PI * 2, f = u ? l - c < d : c - l < d;
		f || (c = l - (u ? d : -d));
		var p = Math.cos(c), m = Math.sin(c), h = Math.cos(l), g = Math.sin(l);
		f ? (e.moveTo(p * i + n, m * i + r), e.arc(p * s + n, m * s + r, o, -Math.PI + c, c, !u)) : e.moveTo(p * a + n, m * a + r), e.arc(n, r, a, c, l, !u), e.arc(h * s + n, g * s + r, o, l - Math.PI * 2, l - Math.PI, !u), i !== 0 && e.arc(n, r, i, l, c, u);
	}, t;
}(Jg);
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/label/sectorLabel.js
function sL(e, t) {
	t ||= {};
	var n = t.isRoundCap;
	return function(t, r, i) {
		var a = r.position;
		if (!a || a instanceof Array) return Af(t, r, i);
		var o = e(a), s = r.distance == null ? 5 : r.distance, c = this.shape, l = c.cx, u = c.cy, d = c.r, f = c.r0, p = (d + f) / 2, m = c.startAngle, h = c.endAngle, g = (m + h) / 2, _ = n ? Math.abs(d - f) / 2 : 0, v = Math.cos, y = Math.sin, b = l + d * v(m), x = u + d * y(m), S = "left", C = "top";
		switch (o) {
			case "startArc":
				b = l + (f - s) * v(g), x = u + (f - s) * y(g), S = "center", C = "top";
				break;
			case "insideStartArc":
				b = l + (f + s) * v(g), x = u + (f + s) * y(g), S = "center", C = "bottom";
				break;
			case "startAngle":
				b = l + p * v(m) + lL(m, s + _, !1), x = u + p * y(m) + uL(m, s + _, !1), S = "right", C = "middle";
				break;
			case "insideStartAngle":
				b = l + p * v(m) + lL(m, -s + _, !1), x = u + p * y(m) + uL(m, -s + _, !1), S = "left", C = "middle";
				break;
			case "middle":
				b = l + p * v(g), x = u + p * y(g), S = "center", C = "middle";
				break;
			case "endArc":
				b = l + (d + s) * v(g), x = u + (d + s) * y(g), S = "center", C = "bottom";
				break;
			case "insideEndArc":
				b = l + (d - s) * v(g), x = u + (d - s) * y(g), S = "center", C = "top";
				break;
			case "endAngle":
				b = l + p * v(h) + lL(h, s + _, !0), x = u + p * y(h) + uL(h, s + _, !0), S = "left", C = "middle";
				break;
			case "insideEndAngle":
				b = l + p * v(h) + lL(h, -s + _, !0), x = u + p * y(h) + uL(h, -s + _, !0), S = "right", C = "middle";
				break;
			default: return Af(t, r, i);
		}
		return t ||= {}, t.x = b, t.y = x, t.align = S, t.verticalAlign = C, t;
	};
}
function cL(e, t, n, r) {
	if (Ls(r)) e.setTextConfig({ rotation: r });
	else if (G(t)) e.setTextConfig({ rotation: 0 });
	else {
		var i = e.shape, a = i.clockwise ? i.startAngle : i.endAngle, o = i.clockwise ? i.endAngle : i.startAngle, s = (a + o) / 2, c, l = n(t);
		switch (l) {
			case "startArc":
			case "insideStartArc":
			case "middle":
			case "insideEndArc":
			case "endArc":
				c = s;
				break;
			case "startAngle":
			case "insideStartAngle":
				c = a;
				break;
			case "endAngle":
			case "insideEndAngle":
				c = o;
				break;
			default:
				e.setTextConfig({ rotation: 0 });
				return;
		}
		var u = Math.PI * 1.5 - c;
		l === "middle" && u > Math.PI / 2 && u < Math.PI * 1.5 && (u -= Math.PI), e.setTextConfig({ rotation: u });
	}
}
function lL(e, t, n) {
	return t * Math.sin(e) * (n ? -1 : 1);
}
function uL(e, t, n) {
	return t * Math.cos(e) * (n ? 1 : -1);
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/helper/sectorHelper.js
function dL(e, t, n) {
	var r = e.get("borderRadius");
	if (r == null) return n ? { cornerRadius: 0 } : null;
	G(r) || (r = [
		r,
		r,
		r,
		r
	]);
	var i = Math.abs(t.r || 0 - t.r0 || 0);
	return { cornerRadius: W(r, function(e) {
		return kf(e, i);
	}) };
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/bar/BarView.js
var fL = Math.max, pL = Math.min, mL = function(e) {
	V(t, e);
	function t() {
		var t = e.call(this) || this;
		return t.type = "bar", t._isFirstFrame = !0, t;
	}
	return t.prototype.render = function(e, t, n, r) {
		this._model = e, this._removeOnRenderedListener(n), this._updateDrawMode(e);
		var i = e.get("coordinateSystem");
		(i === "cartesian2d" || i === "polar") && (this._progressiveEls = null, this._isLargeDraw ? this._renderLarge(e, t, n) : this._renderNormal(e, t, n, r));
	}, t.prototype.incrementalPrepareRender = function(e) {
		this._clear(), this._updateDrawMode(e), this._updateLargeClip(e);
	}, t.prototype.incrementalRender = function(e, t) {
		this._progressiveEls = [], this._incrementalRenderLarge(e, t);
	}, t.prototype.eachRendered = function(e) {
		ax(this._progressiveEls || this.group, e);
	}, t.prototype._updateDrawMode = function(e) {
		var t = e.pipelineContext.large;
		(this._isLargeDraw == null || t !== this._isLargeDraw) && (this._isLargeDraw = t, this._clear());
	}, t.prototype._renderNormal = function(e, t, n, r) {
		var i = this.group, a = e.getData(), o = this._data, s = e.coordinateSystem, c = s.getBaseAxis(), l;
		s.type === "cartesian2d" ? l = c.isHorizontal() : s.type === "polar" && (l = c.dim === "angle");
		var u = e.isAnimationEnabled() ? e : null, d = _L(e, s);
		d && this._enableRealtimeSort(d, a, n);
		var f = e.get("clip", !0) || d, p = s.getArea();
		i.removeClipPath();
		var m = e.get("roundCap", !0), h = e.get("showBackground", !0), g = e.getModel("backgroundStyle"), _ = g.get("borderRadius") || 0, v = [], y = this._backgroundEls, b = r && r.isInitSort, x = r && r.type === "changeAxisOrder";
		function S(e) {
			var t = CL[s.type](a, e);
			if (!t) return null;
			var n = PL(s, l, t);
			return n.useStyle(g.getItemStyle()), s.type === "cartesian2d" ? n.setShape("r", _) : n.setShape("cornerRadius", _), v[e] = n, n;
		}
		a.diff(o).add(function(t) {
			var n = a.getItemModel(t), r = CL[s.type](a, t, n);
			if (r && (h && S(t), a.hasValue(t) && SL[s.type](r))) {
				var o = !1;
				f && (o = hL[s.type](p, r));
				var g = gL[s.type](e, a, t, r, l, u, c.model, !1, m);
				d && (g.forceLabelAnimation = !0), EL(g, a, t, n, r, e, l, s.type === "polar"), b ? g.attr({ shape: r }) : d ? vL(d, u, g, r, t, l, !1, !1) : vb(g, { shape: r }, e, t), a.setItemGraphicEl(t, g), i.add(g), g.ignore = o;
			}
		}).update(function(t, n) {
			var r = a.getItemModel(t), C = CL[s.type](a, t, r);
			if (C) {
				if (h) {
					var w = void 0;
					y.length === 0 ? w = S(n) : (w = y[n], w.useStyle(g.getItemStyle()), s.type === "cartesian2d" ? w.setShape("r", _) : w.setShape("cornerRadius", _), v[t] = w);
					var T = CL[s.type](a, t), E = NL(l, T, s);
					_b(w, { shape: E }, u, t);
				}
				var D = o.getItemGraphicEl(n);
				if (!a.hasValue(t) || !SL[s.type](C)) i.remove(D);
				else {
					var O = !1;
					if (f && (O = hL[s.type](p, C), O && i.remove(D)), D && (D.type === "sector" && m || D.type === "sausage" && !m) && (D && Sb(D, e, n), D = null), D ? Cb(D) : D = gL[s.type](e, a, t, C, l, u, c.model, !0, m), d && (D.forceLabelAnimation = !0), x) {
						var k = D.getTextContent();
						if (k) {
							var A = Nx(k);
							A.prevValue != null && (A.prevValue = A.value);
						}
					} else EL(D, a, t, r, C, e, l, s.type === "polar");
					b ? D.attr({ shape: C }) : d ? vL(d, u, D, C, t, l, !0, x) : _b(D, { shape: C }, e, t, null), a.setItemGraphicEl(t, D), D.ignore = O, i.add(D);
				}
			}
		}).remove(function(t) {
			var n = o.getItemGraphicEl(t);
			n && Sb(n, e, t);
		}).execute();
		var C = this._backgroundGroup ||= new Jf();
		C.removeAll();
		for (var w = 0; w < v.length; ++w) C.add(v[w]);
		i.add(C), this._backgroundEls = v, this._data = a;
	}, t.prototype._renderLarge = function(e, t, n) {
		this._clear(), AL(e, this.group), this._updateLargeClip(e);
	}, t.prototype._incrementalRenderLarge = function(e, t) {
		this._removeBackground(), AL(t, this.group, this._progressiveEls, !0);
	}, t.prototype._updateLargeClip = function(e) {
		var t = e.get("clip", !0) && SF(e.coordinateSystem, !1, e), n = this.group;
		t ? n.setClipPath(t) : n.removeClipPath();
	}, t.prototype._enableRealtimeSort = function(e, t, n) {
		var r = this;
		if (t.count()) {
			var i = e.baseAxis;
			if (this._isFirstFrame) this._dispatchInitSort(t, e, n), this._isFirstFrame = !1;
			else {
				var a = function(e) {
					var n = t.getItemGraphicEl(e), r = n && n.shape;
					return r && Math.abs(i.isHorizontal() ? r.height : r.width) || 0;
				};
				this._onRendered = function() {
					r._updateSortWithinSameData(t, a, i, n);
				}, n.getZr().on("rendered", this._onRendered);
			}
		}
	}, t.prototype._dataSort = function(e, t, n) {
		var r = [];
		return e.each(e.mapDimension(t.dim), function(e, t) {
			var i = n(t);
			i ??= NaN, r.push({
				dataIndex: t,
				mappedValue: i,
				ordinalNumber: e
			});
		}), r.sort(function(e, t) {
			return t.mappedValue - e.mappedValue;
		}), { ordinalNumbers: W(r, function(e) {
			return e.ordinalNumber;
		}) };
	}, t.prototype._isOrderChangedWithinSameData = function(e, t, n) {
		for (var r = n.scale, i = e.mapDimension(n.dim), a = Number.MAX_VALUE, o = 0, s = r.getOrdinalMeta().categories.length; o < s; ++o) {
			var c = e.rawIndexOf(i, r.getRawOrdinalNumber(o)), l = c < 0 ? Number.MIN_VALUE : t(e.indexOfRawIndex(c));
			if (l > a) return !0;
			a = l;
		}
		return !1;
	}, t.prototype._isOrderDifferentInView = function(e, t) {
		for (var n = t.scale, r = n.getExtent(), i = Math.max(0, r[0]), a = Math.min(r[1], n.getOrdinalMeta().categories.length - 1); i <= a; ++i) if (e.ordinalNumbers[i] !== n.getRawOrdinalNumber(i)) return !0;
	}, t.prototype._updateSortWithinSameData = function(e, t, n, r) {
		if (this._isOrderChangedWithinSameData(e, t, n)) {
			var i = this._dataSort(e, n, t);
			this._isOrderDifferentInView(i, n) && (this._removeOnRenderedListener(r), r.dispatchAction({
				type: "changeAxisOrder",
				componentType: n.dim + "Axis",
				axisId: n.index,
				sortInfo: i
			}));
		}
	}, t.prototype._dispatchInitSort = function(e, t, n) {
		var r = t.baseAxis, i = this._dataSort(e, r, function(n) {
			return e.get(e.mapDimension(t.otherAxis.dim), n);
		});
		n.dispatchAction({
			type: "changeAxisOrder",
			componentType: r.dim + "Axis",
			isInitSort: !0,
			axisId: r.index,
			sortInfo: i
		});
	}, t.prototype.remove = function(e, t) {
		this._clear(this._model), this._removeOnRenderedListener(t);
	}, t.prototype.dispose = function(e, t) {
		this._removeOnRenderedListener(t);
	}, t.prototype._removeOnRenderedListener = function(e) {
		this._onRendered &&= (e.getZr().off("rendered", this._onRendered), null);
	}, t.prototype._clear = function(e) {
		var t = this.group, n = this._data;
		e && e.isAnimationEnabled() && n && !this._isLargeDraw ? (this._removeBackground(), this._backgroundEls = [], n.eachItemGraphicEl(function(t) {
			Sb(t, e, D_(t).dataIndex);
		})) : t.removeAll(), this._data = null, this._isFirstFrame = !0;
	}, t.prototype._removeBackground = function() {
		this.group.remove(this._backgroundGroup), this._backgroundGroup = null;
	}, t.type = "bar", t;
}(GE), hL = {
	cartesian2d: function(e, t) {
		var n = t.width < 0 ? -1 : 1, r = t.height < 0 ? -1 : 1;
		n < 0 && (t.x += t.width, t.width = -t.width), r < 0 && (t.y += t.height, t.height = -t.height);
		var i = e.x + e.width, a = e.y + e.height, o = fL(t.x, e.x), s = pL(t.x + t.width, i), c = fL(t.y, e.y), l = pL(t.y + t.height, a), u = s < o, d = l < c;
		return t.x = u && o > i ? s : o, t.y = d && c > a ? l : c, t.width = u ? 0 : s - o, t.height = d ? 0 : l - c, n < 0 && (t.x += t.width, t.width = -t.width), r < 0 && (t.y += t.height, t.height = -t.height), u || d;
	},
	polar: function(e, t) {
		var n = t.r0 <= t.r ? 1 : -1;
		if (n < 0) {
			var r = t.r;
			t.r = t.r0, t.r0 = r;
		}
		var i = pL(t.r, e.r), a = fL(t.r0, e.r0);
		t.r = i, t.r0 = a;
		var o = i - a < 0;
		if (n < 0) {
			var r = t.r;
			t.r = t.r0, t.r0 = r;
		}
		return o;
	}
}, gL = {
	cartesian2d: function(e, t, n, r, i, a, o, s, c) {
		var l = new c_({
			shape: H({}, r),
			z2: 1
		});
		if (l.__dataIndex = n, l.name = "item", a) {
			var u = l.shape, d = i ? "height" : "width";
			u[d] = 0;
		}
		return l;
	},
	polar: function(e, t, n, r, i, a, o, s, c) {
		var l = !i && c ? oL : Fy, u = new l({
			shape: r,
			z2: 1
		});
		if (u.name = "item", u.calculateTextPosition = sL(TL(i), { isRoundCap: l === oL }), a) {
			var d = u.shape, f = i ? "r" : "endAngle", p = {};
			d[f] = i ? r.r0 : r.startAngle, p[f] = r[f], (s ? _b : vb)(u, { shape: p }, a);
		}
		return u;
	}
};
function _L(e, t) {
	var n = e.get("realtimeSort", !0), r = t.getBaseAxis();
	if (n && r.type === "category" && t.type === "cartesian2d") return {
		baseAxis: r,
		otherAxis: t.getOtherAxis(r)
	};
}
function vL(e, t, n, r, i, a, o, s) {
	var c, l;
	a ? (l = {
		x: r.x,
		width: r.width
	}, c = {
		y: r.y,
		height: r.height
	}) : (l = {
		y: r.y,
		height: r.height
	}, c = {
		x: r.x,
		width: r.width
	}), s || (o ? _b : vb)(n, { shape: c }, t, i, null);
	var u = t ? e.baseAxis.model : null;
	(o ? _b : vb)(n, { shape: l }, u, i);
}
function yL(e, t) {
	for (var n = 0; n < t.length; n++) if (!isFinite(e[t[n]])) return !0;
	return !1;
}
var bL = [
	"x",
	"y",
	"width",
	"height"
], xL = [
	"cx",
	"cy",
	"r",
	"startAngle",
	"endAngle"
], SL = {
	cartesian2d: function(e) {
		return !yL(e, bL);
	},
	polar: function(e) {
		return !yL(e, xL);
	}
}, CL = {
	cartesian2d: function(e, t, n) {
		var r = e.getItemLayout(t);
		if (!r) return null;
		var i = n ? DL(n, r) : 0, a = r.width > 0 ? 1 : -1, o = r.height > 0 ? 1 : -1;
		return {
			x: r.x + a * i / 2,
			y: r.y + o * i / 2,
			width: r.width - a * i,
			height: r.height - o * i
		};
	},
	polar: function(e, t, n) {
		var r = e.getItemLayout(t);
		return {
			cx: r.cx,
			cy: r.cy,
			r0: r.r0,
			r: r.r,
			startAngle: r.startAngle,
			endAngle: r.endAngle,
			clockwise: r.clockwise
		};
	}
};
function wL(e) {
	return e.startAngle != null && e.endAngle != null && e.startAngle === e.endAngle;
}
function TL(e) {
	return function(e) {
		var t = e ? "Arc" : "Angle";
		return function(e) {
			switch (e) {
				case "start":
				case "insideStart":
				case "end":
				case "insideEnd": return e + t;
				default: return e;
			}
		};
	}(e);
}
function EL(e, t, n, r, i, a, o, s) {
	var c = t.getItemVisual(n, "style");
	if (!s) {
		var l = r.get(["itemStyle", "borderRadius"]) || 0;
		e.setShape("r", l);
	} else if (!a.get("roundCap")) {
		var u = e.shape;
		H(u, dL(r.getModel("itemStyle"), u, !0)), e.setShape(u);
	}
	e.useStyle(c);
	var d = r.getShallow("cursor");
	d && e.attr("cursor", d);
	var f = s ? o ? i.r >= i.r0 ? "endArc" : "startArc" : i.endAngle >= i.startAngle ? "endAngle" : "startAngle" : o ? FL(i, a.coordinateSystem) : IL(i, a.coordinateSystem), p = Sx(r);
	xx(e, p, {
		labelFetcher: a,
		labelDataIndex: n,
		defaultText: JP(a.getData(), n),
		inheritColor: c.fill,
		defaultOpacity: c.opacity,
		defaultOutsidePosition: f
	});
	var m = e.getTextContent();
	if (s && m) {
		var h = r.get(["label", "position"]);
		e.textConfig.inside = h === "middle" || null, cL(e, h === "outside" ? f : h, TL(o), r.get(["label", "rotate"]));
	}
	Px(m, p, a.getRawValue(n), function(e) {
		return YP(t, e);
	});
	var g = r.getModel(["emphasis"]);
	Iv(e, g.get("focus"), g.get("blurScope"), g.get("disabled")), Bv(e, r), wL(i) && (e.style.fill = "none", e.style.stroke = "none", U(e.states, function(e) {
		e.style && (e.style.fill = e.style.stroke = "none");
	}));
}
function DL(e, t) {
	var n = e.get(["itemStyle", "borderColor"]);
	if (!n || n === "none") return 0;
	var r = e.get(["itemStyle", "borderWidth"]) || 0, i = isNaN(t.width) ? Number.MAX_VALUE : Math.abs(t.width), a = isNaN(t.height) ? Number.MAX_VALUE : Math.abs(t.height);
	return Math.min(r, i, a);
}
var OL = function() {
	function e() {}
	return e;
}(), kL = function(e) {
	V(t, e);
	function t(t) {
		var n = e.call(this, t) || this;
		return n.type = "largeBar", n;
	}
	return t.prototype.getDefaultShape = function() {
		return new OL();
	}, t.prototype.buildPath = function(e, t) {
		for (var n = t.points, r = this.baseDimIdx, i = 1 - this.baseDimIdx, a = [], o = [], s = this.barWidth, c = 0; c < n.length; c += 3) o[r] = s, o[i] = n[c + 2], a[r] = n[c + r], a[i] = n[c + i], e.rect(a[0], a[1], o[0], o[1]);
	}, t;
}(Jg);
function AL(e, t, n, r) {
	var i = e.getData(), a = +!!i.getLayout("valueAxisHorizontal"), o = i.getLayout("largeDataIndices"), s = i.getLayout("size"), c = e.getModel("backgroundStyle"), l = i.getLayout("largeBackgroundPoints"), u = r ? Hm(e) : 0;
	if (l) {
		var d = new kL({
			shape: { points: l },
			incremental: u,
			silent: !0,
			z2: 0
		});
		d.baseDimIdx = a, d.largeDataIndices = o, d.barWidth = s, d.useStyle(c.getItemStyle()), t.add(d), n && n.push(d);
	}
	var f = new kL({
		shape: { points: i.getLayout("largePoints") },
		incremental: u,
		ignoreCoarsePointer: !0,
		z2: 1
	});
	f.baseDimIdx = a, f.largeDataIndices = o, f.barWidth = s, t.add(f), f.useStyle(i.getVisual("style")), f.style.stroke = null, D_(f).seriesIndex = e.seriesIndex, e.get("silent") || (f.on("mousedown", jL), f.on("mousemove", jL)), n && n.push(f);
}
var jL = eD(function(e) {
	var t = this, n = ML(t, e.offsetX, e.offsetY);
	D_(t).dataIndex = n >= 0 ? n : null;
}, 30, !1);
function ML(e, t, n) {
	for (var r = e.baseDimIdx, i = 1 - r, a = e.shape.points, o = e.largeDataIndices, s = [], c = [], l = e.barWidth, u = 0, d = a.length / 3; u < d; u++) {
		var f = u * 3;
		if (c[r] = l, c[i] = a[f + 2], s[r] = a[f + r], s[i] = a[f + i], c[i] < 0 && (s[i] += c[i], c[i] = -c[i]), t >= s[0] && t <= s[0] + c[0] && n >= s[1] && n <= s[1] + c[1]) return o[u];
	}
	return -1;
}
function NL(e, t, n) {
	if (CF(n, "cartesian2d")) {
		var r = t, i = n.getArea();
		return {
			x: e ? r.x : i.x,
			y: e ? i.y : r.y,
			width: e ? r.width : i.width,
			height: e ? i.height : r.height
		};
	}
	var i = n.getArea(), a = t;
	return {
		cx: i.cx,
		cy: i.cy,
		r0: e ? i.r0 : a.r0,
		r: e ? i.r : a.r,
		startAngle: e ? a.startAngle : 0,
		endAngle: e ? a.endAngle : Math.PI * 2
	};
}
function PL(e, t, n) {
	return new (e.type === "polar" ? Fy : c_)({
		shape: NL(t, n, e),
		silent: !0,
		z2: 0
	});
}
function FL(e, t) {
	return e.height === 0 ? t.getOtherAxis(t.getBaseAxis()).inverse ? "bottom" : "top" : e.height > 0 ? "bottom" : "top";
}
function IL(e, t) {
	return e.width === 0 ? t.getOtherAxis(t.getBaseAxis()).inverse ? "left" : "right" : e.width >= 0 ? "right" : "left";
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/bar/install.js
function LL(e) {
	e.registerChartView(mL), e.registerSeriesModel(iL), e.registerLayout(e.PRIORITY.VISUAL.LAYOUT, QI("bar")), e.registerLayout(e.PRIORITY.VISUAL.PROGRESSIVE_LAYOUT, $I("bar")), e.registerProcessor(e.PRIORITY.PROCESSOR.STATISTIC, WF("bar")), e.registerAction({
		type: "changeAxisOrder",
		event: "changeAxisOrder",
		update: "update"
	}, function(e, t) {
		var n = e.componentType || "series";
		t.eachComponent({
			mainType: n,
			query: e
		}, function(t) {
			e.sortInfo && t.axis.setCategorySortInfo(e.sortInfo);
		});
	}), nL(e);
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/processor/dataFilter.js
function RL(e) {
	return {
		seriesType: e,
		reset: function(e, t) {
			var n = t.findComponents({ mainType: "legend" });
			if (n && n.length) {
				var r = e.getData();
				r.filterSelf(function(e) {
					for (var t = r.getName(e), i = 0; i < n.length; i++) if (!n[i].isSelected(t)) return !1;
					return !0;
				});
			}
		}
	};
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/helper/createSeriesDataSimply.js
function zL(e, t, n) {
	t = G(t) && { coordDimensions: t } || H({ encodeDefine: e.getEncode() }, t);
	var r = e.getSource(), i = mj(r, t).dimensions, a = new pj(i, e);
	return a.initData(r, n), a;
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/visual/LegendVisualProvider.js
var BL = function() {
	function e(e, t) {
		this._getDataWithEncodedVisual = e, this._getRawData = t;
	}
	return e.prototype.getAllNames = function() {
		var e = this._getRawData();
		return e.mapArray(e.getName);
	}, e.prototype.containName = function(e) {
		return this._getRawData().indexOfName(e) >= 0;
	}, e.prototype.indexOfName = function(e) {
		return this._getDataWithEncodedVisual().indexOfName(e);
	}, e.prototype.getItemVisual = function(e, t) {
		return this._getDataWithEncodedVisual().getItemVisual(e, t);
	}, e;
}(), VL = _m(), HL = function(e) {
	V(t, e);
	function t() {
		var n = e !== null && e.apply(this, arguments) || this;
		return n.type = t.type, n;
	}
	return t.prototype.init = function(t) {
		e.prototype.init.apply(this, arguments), this.legendVisualProvider = new BL(Ps(this.getData, this), Ps(this.getRawData, this)), this._defaultLabelLine(t);
	}, t.prototype.mergeOption = function() {
		e.prototype.mergeOption.apply(this, arguments);
	}, t.prototype.getInitialData = function() {
		return zL(this, {
			coordDimensions: ["value"],
			encodeDefaulter: Fs(KC, this)
		});
	}, t.prototype.getDataParams = function(t) {
		var n = this.getData(), r = VL(n), i = r.seats;
		if (!i) {
			var a = [];
			n.each(n.mapDimension("value"), function(e) {
				a.push(e);
			}), i = r.seats = Ep(a, n.hostModel.get("percentPrecision"));
		}
		var o = e.prototype.getDataParams.call(this, t);
		return o.percent = i[t] || 0, o.$vars.push("percent"), o;
	}, t.prototype._defaultLabelLine = function(e) {
		Qp(e, "labelLine", ["show"]);
		var t = e.labelLine, n = e.emphasis.labelLine;
		t.show = t.show && e.label.show, n.show = n.show && e.emphasis.label.show;
	}, t.type = "series.pie", t.defaultOption = {
		z: 2,
		legendHoverLink: !0,
		colorBy: "data",
		center: ["50%", "50%"],
		radius: [0, "50%"],
		clockwise: !0,
		startAngle: 90,
		endAngle: "auto",
		padAngle: 0,
		minAngle: 0,
		minShowLabelAngle: 0,
		selectedOffset: 10,
		percentPrecision: 2,
		stillShowZeroSum: !0,
		coordinateSystemUsage: "box",
		left: 0,
		top: 0,
		right: 0,
		bottom: 0,
		width: null,
		height: null,
		label: {
			rotate: 0,
			show: !0,
			overflow: "truncate",
			position: "outer",
			alignTo: "none",
			edgeDistance: "25%",
			distanceToLabelLine: 5
		},
		labelLine: {
			show: !0,
			length: 15,
			length2: 30,
			smooth: !1,
			minTurnAngle: 90,
			maxSurfaceAngle: 90,
			lineStyle: {
				width: 1,
				type: "solid"
			}
		},
		itemStyle: {
			borderWidth: 1,
			borderJoin: "round"
		},
		showEmptyCircle: !0,
		emptyCircleStyle: {
			color: "lightgray",
			opacity: 1
		},
		labelLayout: { hideOverlap: !0 },
		emphasis: {
			scale: !0,
			scaleSize: 5
		},
		avoidLabelOverlap: !0,
		animationType: "expansion",
		animationDuration: 1e3,
		animationTypeUpdate: "transition",
		animationEasingUpdate: "cubicInOut",
		animationDurationUpdate: 500,
		animationEasing: "cubicInOut"
	}, t;
}(ME);
dC({
	fullType: HL.type,
	getCoord2: function(e) {
		return e.getShallow("center");
	}
});
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/pie/labelLayout.js
var UL = Math.PI / 180;
function WL(e, t, n, r, i, a, o, s, c, l) {
	if (e.length < 2) return;
	function u(e) {
		for (var a = e.rB, o = a * a, s = 0; s < e.list.length; s++) {
			var c = e.list[s], l = Math.abs(c.label.y - n), u = r + c.len, d = u * u, f = t + (Math.sqrt(Math.abs((1 - l * l / o) * d)) + c.len2) * i, p = f - c.label.x;
			KL(c, c.targetTextWidth - p * i, !0), c.label.x = f;
		}
	}
	function d(e) {
		for (var a = {
			list: [],
			maxY: 0
		}, o = {
			list: [],
			maxY: 0
		}, s = 0; s < e.length; s++) if (e[s].labelAlignTo === "none") {
			var c = e[s], l = c.label.y > n ? o : a, d = Math.abs(c.label.y - n);
			if (d >= l.maxY) {
				var f = c.label.x - t - c.len2 * i, p = r + c.len;
				l.rB = Math.abs(f) < p ? Math.sqrt(d * d / (1 - f * f / p / p)) : p, l.maxY = d;
			}
			l.list.push(c);
		}
		u(a), u(o);
	}
	for (var f = e.length, p = 0; p < f; p++) if (e[p].position === "outer" && e[p].labelAlignTo === "labelLine") {
		var m = e[p].label.x - l;
		e[p].linePoints[1][0] += m, e[p].label.x = l;
	}
	WP(e, 1, c, c + o) && d(e);
}
function GL(e, t, n, r, i, a, o, s) {
	for (var c = [], l = [], u = Number.MAX_VALUE, d = -Number.MAX_VALUE, f = 0; f < e.length; f++) {
		var p = e[f].label;
		XL(e[f]) || (p.x < t ? (u = Math.min(u, p.x), c.push(e[f])) : (d = Math.max(d, p.x), l.push(e[f])));
	}
	for (var f = 0; f < e.length; f++) {
		var m = e[f];
		if (!XL(m) && m.linePoints) {
			if (m.labelStyleWidth != null) continue;
			var p = m.label, h = m.linePoints, g = void 0;
			g = m.labelAlignTo === "edge" ? p.x < t ? h[2][0] - m.labelDistance - o - m.edgeDistance : o + i - m.edgeDistance - h[2][0] - m.labelDistance : m.labelAlignTo === "labelLine" ? p.x < t ? u - o - m.bleedMargin : o + i - d - m.bleedMargin : p.x < t ? p.x - o - m.bleedMargin : o + i - p.x - m.bleedMargin, m.targetTextWidth = g, KL(m, g, !1);
		}
	}
	WL(l, t, n, r, 1, i, a, o, s, d), WL(c, t, n, r, -1, i, a, o, s, u);
	for (var f = 0; f < e.length; f++) {
		var m = e[f];
		if (!XL(m) && m.linePoints) {
			var p = m.label, h = m.linePoints, _ = m.labelAlignTo === "edge", v = p.style.padding, y = v ? v[1] + v[3] : 0, b = p.style.backgroundColor ? 0 : y, x = m.rect.width + b, S = h[1][0] - h[2][0];
			_ ? p.x < t ? h[2][0] = o + m.edgeDistance + x + m.labelDistance : h[2][0] = o + i - m.edgeDistance - x - m.labelDistance : (p.x < t ? h[2][0] = p.x + m.labelDistance : h[2][0] = p.x - m.labelDistance, h[1][0] = h[2][0] + S), h[1][1] = h[2][1] = p.y;
		}
	}
}
function KL(e, t, n) {
	if (e.labelStyleWidth == null) {
		var r = e.label, i = r.style, a = e.rect, o = i.backgroundColor, s = i.padding, c = s ? s[1] + s[3] : 0, l = i.overflow, u = a.width + (o ? 0 : c);
		if (t < u || n) {
			if (l && l.match("break")) {
				r.setStyle("backgroundColor", null), r.setStyle("width", t - c);
				var d = r.getBoundingRect();
				r.setStyle("width", Math.ceil(d.width)), r.setStyle("backgroundColor", o);
			} else {
				var f = t - c, p = t < u ? f : n ? f > e.unconstrainedWidth ? null : f : null;
				r.setStyle("width", p);
			}
			qL(a, r);
		}
	}
}
function qL(e, t) {
	YL.rect = e, RP(YL, t, JL);
}
var JL = {
	minMarginForce: [
		null,
		0,
		null,
		0
	],
	marginDefault: [
		1,
		0,
		1,
		0
	]
}, YL = {};
function XL(e) {
	return e.position === "center";
}
function ZL(e) {
	var t = e.getData(), n = [], r, i, a = !1, o = (e.get("minShowLabelAngle") || 0) * UL, s = t.getLayout("viewRect"), c = t.getLayout("r"), l = s.width, u = s.x, d = s.y, f = s.height;
	function p(e) {
		e.ignore = !0;
	}
	function m(e) {
		if (!e.ignore) return !0;
		for (var t in e.states) if (e.states[t].ignore === !1) return !0;
		return !1;
	}
	t.each(function(e) {
		var s = t.getItemGraphicEl(e), d = s.shape, h = s.getTextContent(), g = s.getTextGuideLine(), _ = t.getItemModel(e), v = _.getModel("label"), y = v.get("position") || _.get([
			"emphasis",
			"label",
			"position"
		]), b = v.get("distanceToLabelLine"), x = v.get("alignTo"), S = _p(v.get("edgeDistance"), l), C = v.get("bleedMargin");
		C ??= Math.min(l, f) > 200 ? 10 : 2;
		var w = _.getModel("labelLine"), T = w.get("length");
		T = _p(T, l);
		var E = w.get("length2");
		if (E = _p(E, l), Math.abs(d.endAngle - d.startAngle) < o) U(h.states, p), h.ignore = !0, g && (U(g.states, p), g.ignore = !0);
		else if (m(h)) {
			var D = (d.startAngle + d.endAngle) / 2, O = Math.cos(D), k = Math.sin(D), A, j, ee, te;
			r = d.cx, i = d.cy;
			var ne = y === "inside" || y === "inner";
			if (y === "center") A = d.cx, j = d.cy, te = "center";
			else {
				var M = (ne ? (d.r + d.r0) / 2 * O : d.r * O) + r, re = (ne ? (d.r + d.r0) / 2 * k : d.r * k) + i;
				if (A = M + O * 3, j = re + k * 3, !ne) {
					var ie = M + O * (T + c - d.r), ae = re + k * (T + c - d.r), oe = ie + (O < 0 ? -1 : 1) * E, se = ae;
					A = x === "edge" ? O < 0 ? u + S : u + l - S : oe + (O < 0 ? -b : b), j = se, ee = [
						[M, re],
						[ie, ae],
						[oe, se]
					];
				}
				te = ne ? "center" : x === "edge" ? O > 0 ? "right" : "left" : O > 0 ? "left" : "right";
			}
			var ce = Math.PI, le = 0, ue = v.get("rotate");
			if (Ls(ue)) le = ce / 180 * ue;
			else if (y === "center") le = 0;
			else if (ue === "radial" || ue === !0) le = O < 0 ? -D + ce : -D;
			else if (ue === "tangential" || ue === "tangential-noflip" && y !== "outside" && y !== "outer") {
				var de = Math.atan2(O, k);
				de < 0 && (de = ce * 2 + de), k > 0 && ue !== "tangential-noflip" && (de = ce + de), le = de - ce;
			}
			if (a = !!le, h.x = A, h.y = j, h.rotation = le, h.setStyle({ verticalAlign: "middle" }), ne) {
				h.setStyle({ align: te });
				var fe = h.states.select;
				fe && (fe.x += h.x, fe.y += h.y);
			} else {
				var N = new Z(0, 0, 0, 0);
				qL(N, h), n.push({
					label: h,
					labelLine: g,
					position: y,
					len: T,
					len2: E,
					minTurnAngle: w.get("minTurnAngle"),
					maxSurfaceAngle: w.get("maxSurfaceAngle"),
					surfaceNormal: new fl(O, k),
					linePoints: ee,
					textAlign: te,
					labelDistance: b,
					labelAlignTo: x,
					edgeDistance: S,
					bleedMargin: C,
					rect: N,
					unconstrainedWidth: N.width,
					labelStyleWidth: h.style.width
				});
			}
			s.setTextConfig({ inside: ne });
		}
	}), !a && e.get("avoidLabelOverlap") && GL(n, r, i, c, l, f, u, d);
	for (var h = 0; h < n.length; h++) {
		var g = n[h], _ = g.label, v = g.labelLine, y = isNaN(_.x) || isNaN(_.y);
		if (_) {
			_.setStyle({ align: g.textAlign }), y && (U(_.states, p), _.ignore = !0);
			var b = _.states.select;
			b && (b.x += _.x, b.y += _.y);
		}
		if (v) {
			var x = g.linePoints;
			y || !x ? (U(v.states, p), v.ignore = !0) : (TP(x, g.minTurnAngle), EP(x, g.surfaceNormal, g.maxSurfaceAngle), v.setShape({ points: x }), _.__hostTarget.textGuideLineConfig = { anchor: new fl(x[0][0], x[0][1]) });
		}
	}
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/pie/pieLayout.js
var QL = Math.PI * 2, $L = Math.PI / 180, eR = Wm("pie", tR);
function tR(e, t) {
	e.eachSeriesByType("pie", function(e) {
		var n = e.getData(), r = n.mapDimension("value"), i = CC(e, t), a = i.cx, o = i.cy, s = i.r, c = i.r0, l = i.viewRect, u = -e.get("startAngle") * $L, d = e.get("endAngle"), f = e.get("padAngle") * $L;
		d = d === "auto" ? u - QL : -d * $L;
		var p = e.get("minAngle") * $L + f, m = 0;
		n.each(r, function(e) {
			!isNaN(e) && m++;
		});
		var h = n.getSum(r), g = Math.PI / (h || m) * 2, _ = e.get("clockwise"), v = e.get("roseType"), y = e.get("stillShowZeroSum"), b = n.getDataExtent(r);
		b[0] = 0;
		var x = _ ? 1 : -1, S = [u, d], C = x * f / 2;
		Sg(S, !_), u = S[0], d = S[1];
		var w = nR(e);
		w.startAngle = u, w.endAngle = d, w.clockwise = _, w.cx = a, w.cy = o, w.r = s, w.r0 = c;
		var T = Math.abs(d - u), E = T, D = 0, O = u;
		if (n.setLayout({
			viewRect: l,
			r: s
		}), n.each(r, function(e, t) {
			var r;
			if (isNaN(e)) n.setItemLayout(t, {
				angle: NaN,
				startAngle: NaN,
				endAngle: NaN,
				clockwise: _,
				cx: a,
				cy: o,
				r0: c,
				r: v ? NaN : s
			});
			else {
				r = v === "area" ? T / m : h === 0 && y ? g : e * g, r < p ? (r = p, E -= p) : D += e;
				var i = O + x * r, l = 0, u = 0;
				f > r ? (l = O + x * r / 2, u = l) : (l = O + C, u = i - C), n.setItemLayout(t, {
					angle: r,
					startAngle: l,
					endAngle: u,
					clockwise: _,
					cx: a,
					cy: o,
					r0: c,
					r: v ? gp(e, b, [c, s]) : s
				}), O = i;
			}
		}), E < QL && m) {
			if (E <= .001) {
				var k = T / m;
				n.each(r, function(e, t) {
					if (!isNaN(e)) {
						var r = n.getItemLayout(t);
						r.angle = k;
						var i = 0, a = 0;
						k < f ? (i = u + x * (t + 1 / 2) * k, a = i) : (i = u + x * t * k + C, a = u + x * (t + 1) * k - C), r.startAngle = i, r.endAngle = a;
					}
				});
			} else g = E / D, O = u, n.each(r, function(e, t) {
				if (!isNaN(e)) {
					var r = n.getItemLayout(t), i = r.angle === p ? p : e * g, a = 0, o = 0;
					i < f ? (a = O + x * i / 2, o = a) : (a = O + C, o = O + x * i - C), r.startAngle = a, r.endAngle = o, O += x * i;
				}
			});
		}
	});
}
var nR = _m(), rR = function(e) {
	V(t, e);
	function t(t, n, r) {
		var i = e.call(this) || this;
		i.z2 = 2;
		var a = new p_();
		return i.setTextContent(a), i.updateData(t, n, r, !0), i;
	}
	return t.prototype.updateData = function(e, t, n, r) {
		var i = this, a = e.hostModel, o = e.getItemModel(t), s = o.getModel("emphasis"), c = e.getItemLayout(t), l = H(dL(o.getModel("itemStyle"), c, !0), c);
		if (isNaN(l.startAngle)) i.setShape(l);
		else {
			if (r) {
				i.setShape(l);
				var u = a.getShallow("animationType");
				a.ecModel.ssr ? (vb(i, {
					scaleX: 0,
					scaleY: 0
				}, a, {
					dataIndex: t,
					isFrom: !0
				}), i.originX = l.cx, i.originY = l.cy) : u === "scale" ? (i.shape.r = c.r0, vb(i, { shape: { r: c.r } }, a, t)) : n == null ? (i.shape.endAngle = c.startAngle, _b(i, { shape: { endAngle: c.endAngle } }, a, t)) : (i.setShape({
					startAngle: n,
					endAngle: n
				}), vb(i, { shape: {
					startAngle: c.startAngle,
					endAngle: c.endAngle
				} }, a, t));
			} else Cb(i), _b(i, { shape: l }, a, t);
			i.useStyle(e.getItemVisual(t, "style")), Bv(i, o);
			var d = (c.startAngle + c.endAngle) / 2, f = a.get("selectedOffset"), p = Math.cos(d) * f, m = Math.sin(d) * f, h = o.getShallow("cursor");
			h && i.attr("cursor", h), this._updateLabel(a, e, t), i.ensureState("emphasis").shape = H({ r: c.r + (s.get("scale") && s.get("scaleSize") || 0) }, dL(s.getModel("itemStyle"), c)), H(i.ensureState("select"), {
				x: p,
				y: m,
				shape: dL(o.getModel(["select", "itemStyle"]), c)
			}), H(i.ensureState("blur"), { shape: dL(o.getModel(["blur", "itemStyle"]), c) });
			var g = i.getTextGuideLine(), _ = i.getTextContent();
			g && H(g.ensureState("select"), {
				x: p,
				y: m
			}), H(_.ensureState("select"), {
				x: p,
				y: m
			}), Iv(this, s.get("focus"), s.get("blurScope"), s.get("disabled"));
		}
	}, t.prototype._updateLabel = function(e, t, n) {
		var r = this, i = t.getItemModel(n), a = i.getModel("labelLine"), o = t.getItemVisual(n, "style"), s = o && o.fill, c = o && o.opacity;
		xx(r, Sx(i), {
			labelFetcher: t.hostModel,
			labelDataIndex: n,
			inheritColor: s,
			defaultOpacity: c,
			defaultText: e.getFormattedLabel(n, "normal") || t.getName(n)
		});
		var l = r.getTextContent();
		r.setTextConfig({
			position: null,
			rotation: null
		}), l.attr({ z2: 10 });
		var u = i.get(["label", "position"]);
		if (u !== "outside" && u !== "outer") r.removeTextGuideLine();
		else {
			var d = this.getTextGuideLine();
			d || (d = new Uy(), this.setTextGuideLine(d)), kP(this, AP(i), {
				stroke: s,
				opacity: Gs(a.get(["lineStyle", "opacity"]), c, 1)
			});
		}
	}, t;
}(Fy), iR = function(e) {
	V(t, e);
	function t() {
		var t = e !== null && e.apply(this, arguments) || this;
		return t.type = "pie", t.ignoreLabelLineUpdate = !0, t;
	}
	return t.prototype.render = function(e, t, n, r) {
		var i = e.getData(), a = this._data, o = this.group, s;
		if (!a && i.count() > 0) {
			for (var c = i.getItemLayout(0), l = 1; isNaN(c && c.startAngle) && l < i.count(); ++l) c = i.getItemLayout(l);
			c && (s = c.startAngle);
		}
		if (this._emptyCircleSector && o.remove(this._emptyCircleSector), i.count() === 0 && e.get("showEmptyCircle")) {
			var u = new Fy({ shape: xs(nR(e)) });
			u.useStyle(e.getModel("emptyCircleStyle").getItemStyle()), this._emptyCircleSector = u, o.add(u);
		}
		i.diff(a).add(function(e) {
			var t = new rR(i, e, s);
			i.setItemGraphicEl(e, t), o.add(t);
		}).update(function(e, t) {
			var n = a.getItemGraphicEl(t);
			n.updateData(i, e, s), n.off("click"), o.add(n), i.setItemGraphicEl(e, n);
		}).remove(function(t) {
			Sb(a.getItemGraphicEl(t), e, t);
		}).execute(), ZL(e), e.get("animationTypeUpdate") !== "expansion" && (this._data = i);
	}, t.prototype.dispose = function() {}, t.prototype.containPoint = function(e, t) {
		var n = t.getData().getItemLayout(0);
		if (n) {
			var r = e[0] - n.cx, i = e[1] - n.cy, a = Math.sqrt(r * r + i * i);
			return a <= n.r && a >= n.r0;
		}
	}, t.type = "pie", t;
}(GE);
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/processor/negativeDataFilter.js
function aR(e) {
	return {
		seriesType: e,
		reset: function(e, t) {
			var n = e.getData();
			n.filterSelf(function(e) {
				var t = n.mapDimension("value"), r = n.get(t, e);
				return !(Ls(r) && !isNaN(r) && r < 0);
			});
		}
	};
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/pie/install.js
function oR(e) {
	e.registerChartView(iR), e.registerSeriesModel(HL), BD("pie", e.registerAction), e.registerLayout(eR), e.registerProcessor(RL("pie")), e.registerProcessor(aR("pie"));
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/cartesian/AxisModel.js
var sR = function(e) {
	V(t, e);
	function t() {
		return e !== null && e.apply(this, arguments) || this;
	}
	return t.prototype.getCoordSysModel = function() {
		return this.getReferringComponents("grid", xm).models[0];
	}, t.type = "cartesian2dAxis", t;
}(MC);
Ds(sR, KM);
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/axisDefault.js
var cR = {
	show: !0,
	z: 0,
	inverse: !1,
	name: "",
	nameLocation: "end",
	nameRotate: null,
	nameTruncate: {
		maxWidth: null,
		ellipsis: "...",
		placeholder: "."
	},
	nameTextStyle: {},
	nameGap: 15,
	silent: !1,
	triggerEvent: !1,
	tooltip: { show: !1 },
	axisPointer: {},
	axisLine: {
		show: !0,
		onZero: "auto",
		onZeroAxisIndex: null,
		lineStyle: {
			color: Q.color.axisLine,
			width: 1,
			type: "solid"
		},
		symbol: ["none", "none"],
		symbolSize: [10, 15],
		breakLine: !0
	},
	axisTick: {
		show: !0,
		inside: !1,
		length: 5,
		lineStyle: { width: 1 }
	},
	axisLabel: {
		show: !0,
		inside: !1,
		rotate: 0,
		showMinLabel: null,
		showMaxLabel: null,
		margin: 8,
		fontSize: 12,
		color: Q.color.axisLabel,
		textMargin: [0, 3]
	},
	splitLine: {
		show: !0,
		showMinLine: !0,
		showMaxLine: !0,
		lineStyle: {
			color: Q.color.axisSplitLine,
			width: 1,
			type: "solid"
		}
	},
	splitArea: {
		show: !1,
		areaStyle: { color: [Q.color.backgroundTint, Q.color.backgroundTransparent] }
	},
	breakArea: {
		show: !0,
		itemStyle: {
			color: Q.color.neutral00,
			borderColor: Q.color.border,
			borderWidth: 1,
			borderType: [3, 3],
			opacity: .6
		},
		zigzagAmplitude: 4,
		zigzagMinSpan: 4,
		zigzagMaxSpan: 20,
		zigzagZ: 100,
		expandOnClick: !0
	},
	breakLabelLayout: { moveOverlap: "auto" }
}, lR = Ss({
	boundaryGap: !0,
	deduplication: null,
	jitter: 0,
	jitterOverlap: !0,
	jitterMargin: 2,
	splitLine: { show: !1 },
	axisTick: {
		alignWithLabel: !1,
		interval: "auto",
		show: "auto"
	},
	axisLabel: { interval: "auto" }
}, cR), uR = Ss({
	boundaryGap: [0, 0],
	axisLine: { show: "auto" },
	axisTick: { show: "auto" },
	splitNumber: 5,
	minorTick: {
		show: !1,
		splitNumber: 5,
		length: 3,
		lineStyle: {}
	},
	minorSplitLine: {
		show: !1,
		lineStyle: {
			color: Q.color.axisMinorSplitLine,
			width: 1
		}
	}
}, cR), dR = {
	category: lR,
	value: uR,
	time: Ss({
		splitNumber: 6,
		axisLabel: { rich: { primary: { fontWeight: "bold" } } },
		splitLine: { show: !1 }
	}, uR),
	log: ws({ logBase: 10 }, uR)
};
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/axisModelCreator.js
function fR(e, t, n, r) {
	U(DM, function(i, a) {
		var o = Ss(Ss({}, dR[a], !0), r, !0), s = function(e) {
			V(n, e);
			function n() {
				var n = e !== null && e.apply(this, arguments) || this;
				return n.type = t + "Axis." + a, n;
			}
			return n.prototype.mergeDefaultAndTheme = function(e, t) {
				var n = DC(this), r = n ? kC(e) : {};
				Ss(e, t.getTheme().get(a + "Axis")), Ss(e, this.getDefaultOption()), e.type = pR(e), n && OC(e, r, n);
			}, n.prototype.optionUpdated = function() {
				this.option.type === "category" && (this.__ordinalMeta = Mj.createByAxisModel(this));
			}, n.prototype.getCategories = function(e) {
				var t = this.option;
				if (t.type === "category") return e ? t.data : this.__ordinalMeta.categories;
			}, n.prototype.getOrdinalMeta = function() {
				return this.__ordinalMeta;
			}, n.prototype.updateAxisBreaks = function(e) {
				var t = JF();
				return t ? t.updateModelAxisBreak(this, e) : { breaks: [] };
			}, n.type = t + "Axis." + a, n.defaultOption = o, n;
		}(n);
		e.registerComponentModel(s);
	}), e.registerSubTypeDefaulter(t + "Axis", pR);
}
function pR(e) {
	return e.type || (e.data ? "category" : "value");
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/cartesian/Cartesian.js
var mR = function() {
	function e(e) {
		this.type = "cartesian", this._dimList = [], this._axes = {}, this.name = e || "";
	}
	return e.prototype.getAxis = function(e) {
		return this._axes[e];
	}, e.prototype.getAxes = function() {
		return W(this._dimList, function(e) {
			return this._axes[e];
		}, this);
	}, e.prototype.getAxesByScale = function(e) {
		return e = e.toLowerCase(), As(this.getAxes(), function(t) {
			return t.scale.type === e;
		});
	}, e.prototype.addAxis = function(e) {
		var t = e.dim;
		this._axes[t] = e, this._dimList.push(t);
	}, e;
}(), hR = ["x", "y"];
function gR(e) {
	return (e.type === "interval" || e.type === "time") && !mS(e);
}
var _R = function(e) {
	V(t, e);
	function t() {
		var t = e !== null && e.apply(this, arguments) || this;
		return t.type = WI, t.dimensions = hR, t;
	}
	return t.prototype.calcAffineTransform = function() {
		this._transform = this._invTransform = null;
		var e = this.getAxis("x").scale, t = this.getAxis("y").scale;
		if (gR(e) && gR(t)) {
			var n = zj(e, null), r = zj(t, null), i = this.dataToPoint([n[0], r[0]]), a = this.dataToPoint([n[1], r[1]]), o = n[1] - n[0], s = r[1] - r[0];
			if (o && s) {
				var c = (a[0] - i[0]) / o, l = (a[1] - i[1]) / s, u = i[0] - n[0] * c, d = i[1] - r[0] * l, f = this._transform = [
					c,
					0,
					0,
					l,
					u,
					d
				];
				this._invTransform = dl([], f);
			}
		}
	}, t.prototype.getBaseAxis = function() {
		return this.getAxesByScale("ordinal")[0] || this.getAxesByScale("time")[0] || this.getAxis("x");
	}, t.prototype.containPoint = function(e) {
		var t = this.getAxis("x"), n = this.getAxis("y");
		return t.contain(t.toLocalCoord(e[0])) && n.contain(n.toLocalCoord(e[1]));
	}, t.prototype.containData = function(e) {
		return this.getAxis("x").containData(e[0]) && this.getAxis("y").containData(e[1]);
	}, t.prototype.containZone = function(e, t) {
		var n = this.dataToPoint(e), r = this.dataToPoint(t), i = this.getArea(), a = new Z(n[0], n[1], r[0] - n[0], r[1] - n[1]);
		return i.intersect(a);
	}, t.prototype.dataToPoint = function(e, t, n) {
		n ||= [];
		var r = e[0], i = e[1];
		if (this._transform && r != null && isFinite(r) && i != null && isFinite(i)) return Cc(n, e, this._transform);
		var a = this.getAxis("x"), o = this.getAxis("y");
		return n[0] = a.toGlobalCoord(a.dataToCoord(r, t)), n[1] = o.toGlobalCoord(o.dataToCoord(i, t)), n;
	}, t.prototype.clampData = function(e, t) {
		var n = this.getAxis("x").scale, r = this.getAxis("y").scale, i = n.getExtent(), a = r.getExtent(), o = n.parse(e[0]), s = r.parse(e[1]);
		return t ||= [], t[0] = Math.min(Math.max(Math.min(i[0], i[1]), o), Math.max(i[0], i[1])), t[1] = Math.min(Math.max(Math.min(a[0], a[1]), s), Math.max(a[0], a[1])), t;
	}, t.prototype.pointToData = function(e, t, n) {
		if (n ||= [], this._invTransform) return Cc(n, e, this._invTransform);
		var r = this.getAxis("x"), i = this.getAxis("y");
		return n[0] = r.coordToData(r.toLocalCoord(e[0]), t), n[1] = i.coordToData(i.toLocalCoord(e[1]), t), n;
	}, t.prototype.getOtherAxis = function(e) {
		return this.getAxis(e.dim === "x" ? "y" : "x");
	}, t.prototype.getArea = function(e) {
		e ||= 0;
		var t = this.getAxis("x").getGlobalExtent(), n = this.getAxis("y").getGlobalExtent(), r = Math.min(t[0], t[1]) - e, i = Math.min(n[0], n[1]) - e;
		return new Z(r, i, Math.max(t[0], t[1]) - r + e, Math.max(n[0], n[1]) - i + e);
	}, t;
}(mR);
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/axisAlignTicks.js
function vR(e, t) {
	var n = e.scale, r = e.model, i = ON(n, r, r.ecModel, e, null), a = Jj(n), o = Jj(t) ? t.intervalStub : t, s = a ? n.intervalStub : n, c = n.base, l = o.getTicks(), u = o.getTicks({ expandToNicedExtent: !0 }), d = l.length - 1, f, p, m;
	if (d === 1) f = p = 0, m = 1;
	else if (d === 2) {
		var h = sp(l[0].value - l[1].value), g = sp(l[1].value - l[2].value);
		f = p = 0, h === g ? m = 2 : (m = 1, h < g ? f = h / g : p = g / h);
	} else {
		var _ = o.getConfig().interval;
		f = (1 - (l[0].value - u[0].value) / _) % 1, p = (1 - (u[d].value - l[d].value) / _) % 1, m = d - +!!f - !!p;
	}
	var v = i.zoomFixMM, y = v[0] || v[1], b = [i.fixMM[0] || y, i.fixMM[1] || y], x = n.getExtent(), S = s.getExtent(), C = eM(S, b), w, T, E, D, O, k;
	function A(e) {
		for (var t = 50, n = 0; n < t && !e(); n++) E = a ? E * op(c, 2) : Xj(E), D = Zj(E);
	}
	function j() {
		w = xp(k - E * f, D);
	}
	function ee() {
		T = xp(O + E * p, D);
	}
	function te() {
		k = f ? xp(w + E * f, D) : w;
	}
	function ne() {
		O = p ? xp(T - E * p, D) : T;
	}
	if (b[0] && b[1]) {
		w = C[0], T = C[1], E = (T - w) / (m + f + p);
		var M = e.getExtent(), re = sp(M[1] - M[0]);
		D = Tp([T, w], re, .5 / m), te(), ne(), Vp(D) && (E = xp(E, D));
	} else {
		var ie = C[1] - C[0];
		E = a ? op(Np(ie), 1) : Fp(ie / m, 2), D = Zj(E), b[0] ? (w = C[0], A(function() {
			if (te(), O = xp(k + E * m, D), ee(), T >= C[1]) return !0;
		})) : b[1] ? (T = C[1], A(function() {
			if (ne(), k = xp(O - E * m, D), j(), w <= C[0]) return !0;
		})) : A(function() {
			k = xp(up(C[0] / E) * E, D), O = xp(lp(C[1] / E) * E, D);
			var e = cp((O - k) / E);
			if (e <= m) {
				var t = m - e, n = void 0, r = i.incl0 || a;
				if (r && C[0] === 0) n = [0, t];
				else if (r && C[1] === 0) n = [t, 0];
				else {
					var o = lp(t / 2);
					n = t % 2 == 0 ? [o, o] : w + T < C[0] + C[1] ? [o, o + 1] : [o + 1, o];
				}
				if (k = xp(k - E * n[0], D), O = xp(O + E * n[1], D), j(), ee(), w <= C[0] && T >= C[1]) return !0;
			}
		});
	}
	UM(n, b, S, [w, T], x, {
		interval: E,
		intervalCount: m,
		intervalPrecision: D,
		niceExtent: [k, O]
	});
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/cartesian/Grid.js
var yR = [[3, 1], [0, 2]], bR = function() {
	function e(e, t, n) {
		this.type = "grid", this._coordsMap = {}, this._coordsList = [], this._axesMap = {}, this._axesList = [], this.axisPointerEnabled = !0, this.dimensions = hR, this._initCartesian(e, t, n), this.model = e;
	}
	return e.prototype.getRect = function() {
		return this._rect;
	}, e.prototype.update = function(e, t) {
		var n = this._axesMap;
		U(this._axesList, function(e) {
			SN(e, 1);
			var t = e.scale;
			Yj(t) && t.setSortInfo(e.model.get("categorySortInfo"));
		});
		function r(e) {
			for (var t = Ms(e), n = [], r = t.length - 1; r >= 0; r--) {
				var i = e[+t[r]];
				i.__alignTo ? n.push(i) : PN(i);
			}
			U(n, function(e) {
				TR(e, e.__alignTo) ? PN(e) : vR(e, e.__alignTo.scale);
			});
		}
		r(n.x), r(n.y);
		var i = {};
		U(n.x, function(e) {
			SR(n, "y", e, i);
		}), U(n.y, function(e) {
			SR(n, "x", e, i);
		}), this.resize(this.model, t);
	}, e.prototype.resize = function(e, t, n) {
		var r = EC(e, t), i = this._rect = wC(e.getBoxLayoutParams(), r.refContainer), a = this._axesMap, o = this._coordsList, s = e.get("containLabel");
		if (DR(a, i), !n) {
			var c = jR(i, o, a, s, t), l = void 0;
			if (s) kR ? (kR(this._axesList, i), DR(a, i)) : l = AR(i.clone(), "axisLabel", null, i, a, c, r);
			else {
				var u = NR(e, i, r), d = u.outerBoundsRect, f = u.parsedOuterBoundsContain, p = u.outerBoundsClamp;
				d && (l = AR(d, f, p, i, a, c, r));
			}
			MR(i, a, UN.determine, null, l, r), U(this._coordsList, function(e) {
				e.calcAffineTransform();
			});
		}
	}, e.prototype.getAxis = function(e, t) {
		var n = this._axesMap[e];
		if (n != null) return n[t || 0];
	}, e.prototype.getAxes = function() {
		return this._axesList.slice();
	}, e.prototype.getCartesian = function(e, t) {
		if (e != null && t != null) {
			var n = "x" + e + "y" + t;
			return this._coordsMap[n];
		}
		J(e) && (t = e.yAxisIndex, e = e.xAxisIndex);
		for (var r = 0, i = this._coordsList; r < i.length; r++) if (i[r].getAxis("x").index === e || i[r].getAxis("y").index === t) return i[r];
	}, e.prototype.getCartesians = function() {
		return this._coordsList.slice();
	}, e.prototype.convertToPixel = function(e, t, n) {
		var r = this._findConvertTarget(t);
		return r.cartesian ? r.cartesian.dataToPoint(n) : r.axis ? r.axis.toGlobalCoord(r.axis.dataToCoord(n)) : null;
	}, e.prototype.convertFromPixel = function(e, t, n) {
		var r = this._findConvertTarget(t);
		return r.cartesian ? r.cartesian.pointToData(n) : r.axis ? r.axis.coordToData(r.axis.toLocalCoord(n)) : null;
	}, e.prototype._findConvertTarget = function(e) {
		var t = e.seriesModel, n = e.xAxisModel || t && t.getReferringComponents("xAxis", xm).models[0], r = e.yAxisModel || t && t.getReferringComponents("yAxis", xm).models[0], i = e.gridModel, a = this._coordsList, o, s;
		return t ? (o = t.coordinateSystem, Ts(a, o) < 0 && (o = null)) : n && r ? o = this.getCartesian(n.componentIndex, r.componentIndex) : n ? s = this.getAxis("x", n.componentIndex) : r ? s = this.getAxis("y", r.componentIndex) : i && i.coordinateSystem === this && (o = this._coordsList[0]), {
			cartesian: o,
			axis: s
		};
	}, e.prototype.containPoint = function(e) {
		var t = this._coordsList[0];
		if (t) return t.containPoint(e);
	}, e.prototype._initCartesian = function(e, t, n) {
		var r = this, i = this, a = {
			left: !1,
			right: !1,
			top: !1,
			bottom: !1
		}, o = {
			x: {},
			y: {}
		}, s = {
			x: 0,
			y: 0
		};
		if (t.eachComponent("xAxis", c("x"), this), t.eachComponent("yAxis", c("y"), this), !s.x || !s.y) {
			this._axesMap = {}, this._axesList = [];
			return;
		}
		this._axesMap = o, U(o.x, function(t, n) {
			U(o.y, function(i, a) {
				var o = "x" + n + "y" + a, s = new _R(o);
				s.master = r, s.model = e, r._coordsMap[o] = s, r._coordsList.push(s), s.addAxis(t), s.addAxis(i);
			});
		}), wR(o.x), wR(o.y);
		function c(t) {
			return function(n, r) {
				if (xR(n, e)) {
					var c = n.get("position");
					t === "x" ? c !== "top" && c !== "bottom" && (c = a.bottom ? "top" : "bottom") : c !== "left" && c !== "right" && (c = a.left ? "right" : "left"), a[c] = !0;
					var l = kM(n), u = new KF(t, AM(n, l, !0), [0, 0], l, c);
					u.onBand = GM(u.scale, n), u.inverse = n.get("inverse"), n.axis = u, u.model = n, u.grid = i, u.index = r, i._axesList.push(u), o[t][r] = u, s[t]++;
				}
			};
		}
	}, e.prototype.getTooltipAxes = function(e) {
		var t = [], n = [];
		return U(this.getCartesians(), function(r) {
			var i = e != null && e !== "auto" ? r.getAxis(e) : r.getBaseAxis(), a = r.getOtherAxis(i);
			Ts(t, i) < 0 && t.push(i), Ts(n, a) < 0 && n.push(a);
		}), {
			baseAxes: t,
			otherAxes: n
		};
	}, e.create = function(t, n) {
		var r = [];
		return t.eachComponent("grid", function(i, a) {
			var o = new e(i, t, n);
			o.name = "grid_" + a, o.resize(i, n, !0), i.coordinateSystem = o, r.push(o), U(o._axesList, function(t) {
				xN(t, e.dimIdxMap);
			});
		}), t.eachSeries(function(e) {
			var t, n;
			hC({
				targetModel: e,
				coordSysType: WI,
				coordSysProvider: r
			});
			function r() {
				var r = jI(e), i = r.xAxisModel, a = r.yAxisModel;
				return t = i.axis, n = a.axis, i.getCoordSysModel().coordinateSystem.getCartesian(i.componentIndex, a.componentIndex);
			}
			t && n && (lN(t, e, WI), lN(n, e, WI));
		}, this), r;
	}, e.dimensions = hR, e.dimIdxMap = XA(hR), e;
}();
function xR(e, t) {
	return e.getCoordSysModel() === t;
}
function SR(e, t, n, r) {
	n.getAxesOnZeroOf = function() {
		return a ? [a] : [];
	};
	var i = e[t], a, o = n.model, s = o.get(["axisLine", "onZero"]), c = o.get(["axisLine", "onZeroAxisIndex"]);
	if (!s) return;
	if (c != null) CR(s, i[c]) && (a = i[c]);
	else for (var l in i) if (oc(i, l) && CR(s, i[l]) && !r[u(i[l])]) {
		a = i[l];
		break;
	}
	a && (r[u(a)] = !0);
	function u(e) {
		return e.dim + "_" + e.index;
	}
}
function CR(e, t) {
	if (!t) return !1;
	var n = t.scale, r = jM(n, 0, !1), i = t && t.type !== "category" && t.type !== "time" && r !== 3;
	return i && e === "auto" && NM(t) && (i = !1), i;
}
function wR(e) {
	for (var t = Ms(e), n, r = [], i = t.length - 1; i >= 0; i--) {
		var a = e[+t[i]];
		Gj(a.scale) && VM(a.model, a.type, !0) == null && (a.model.get("alignTicks") && a.model.get("interval") == null ? r.push(a) : n = a);
	}
	n ||= r.pop(), n && U(r, function(e) {
		e.__alignTo = n;
	});
}
function TR(e, t) {
	return mS(e.scale) || mS(t.scale) || t.scale.getTicks().length < 2;
}
function ER(e, t) {
	var n = e.getExtent(), r = n[0] + n[1];
	e.toGlobalCoord = e.dim === "x" ? function(e) {
		return e + t;
	} : function(e) {
		return r - e + t;
	}, e.toLocalCoord = e.dim === "x" ? function(e) {
		return e - t;
	} : function(e) {
		return r - e + t;
	};
}
function DR(e, t) {
	U(e.x, function(e) {
		return OR(e, t.x, t.width);
	}), U(e.y, function(e) {
		return OR(e, t.y, t.height);
	});
}
function OR(e, t, n) {
	var r = [0, n], i = +!!e.inverse;
	e.setExtent(r[i], r[1 - i]), ER(e, t);
}
var kR;
function AR(e, t, n, r, i, a, o) {
	MR(r, i, UN.estimate, t, !1, o);
	var s = [
		0,
		0,
		0,
		0
	];
	l(0), l(1), u(r, 0, NaN), u(r, 1, NaN);
	var c = js(s, function(e) {
		return e > 0;
	}) == null;
	return ex(r, s, !0, !0, n), DR(i, r), c;
	function l(e) {
		U(i[Eb[e]], function(t) {
			if (BM(t.model)) {
				var n = a.ensureRecord(t.model), r = n.labelInfoList;
				if (r) for (var i = 0; i < r.length; i++) {
					var o = r[i], s = t.scale.normalize(WM(t.scale, $F(o.label).labelInfo.tick));
					s = e === 1 ? 1 - s : s, u(o.rect, e, s), u(o.rect, 1 - e, NaN);
				}
				var c = n.nameLayout;
				if (c) {
					var s = zM(n.nameLocation) ? .5 : NaN;
					u(c.rect, e, s), u(c.rect, 1 - e, NaN);
				}
			}
		});
	}
	function u(t, n, r) {
		var i = e[Eb[n]] - t[Eb[n]], a = t[Db[n]] + t[Eb[n]] - (e[Db[n]] + e[Eb[n]]);
		i = d(i, 1 - r), a = d(a, r);
		var o = yR[n][0], c = yR[n][1];
		s[o] = op(s[o], i), s[c] = op(s[c], a);
	}
	function d(e, t) {
		return e > 0 && !Us(t) && t > 1e-4 && (e /= t), e;
	}
}
function jR(e, t, n, r, i) {
	var a = new tI(PR);
	return U(n, function(n) {
		return U(n, function(n) {
			if (BM(n.model)) {
				var o = !r;
				n.axisBuilder = MI(e, t, n.model, i, a, o);
			}
		});
	}), a;
}
function MR(e, t, n, r, i, a) {
	var o = n === UN.determine;
	U(t, function(t) {
		return U(t, function(t) {
			BM(t.model) && (NI(t.axisBuilder, e, t.model), t.axisBuilder.build(o ? { axisTickLabelDetermine: !0 } : { axisTickLabelEstimate: !0 }, { noPxChange: i }));
		});
	});
	var s = {
		x: 0,
		y: 0
	};
	c(0), c(1);
	function c(t) {
		s[Eb[1 - t]] = e[Db[t]] <= a.refContainer[Db[t]] * .5 ? 0 : 1 - t == 1 ? 2 : 1;
	}
	U(t, function(e, t) {
		return U(e, function(e) {
			BM(e.model) && ((r === "all" || o) && e.axisBuilder.build({ axisName: !0 }, { nameMarginLevel: s[t] }), o && e.axisBuilder.build({ axisLine: !0 }));
		});
	});
}
function NR(e, t, n) {
	var r, i = e.get("outerBoundsMode", !0);
	i === "same" ? r = t.clone() : (i == null || i === "auto") && (r = wC(e.get("outerBounds", !0) || HI, n.refContainer));
	var a = e.get("outerBoundsContain", !0), o = a == null || a === "auto" || Ts(["all", "axisLabel"], a) < 0 ? "all" : a, s = [yp(Y(e.get("outerBoundsClampWidth", !0), UI[0]), t.width), yp(Y(e.get("outerBoundsClampHeight", !0), UI[1]), t.height)];
	return {
		outerBoundsRect: r,
		parsedOuterBoundsContain: o,
		outerBoundsClamp: s
	};
}
var PR = function(e, t, n, r, i, a) {
	var o = n.axis.dim === "x" ? "y" : "x";
	aI(e, t, n, r, i, a), zM(e.nameLocation) || U(t.recordMap[o], function(e) {
		e && e.labelInfoList && e.dirVec && sI(e.labelInfoList, e.dirVec, r, i);
	});
};
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/axisPointer/modelHelper.js
function FR(e, t) {
	var n = {
		axesInfo: {},
		seriesInvolved: !1,
		coordSysAxesInfo: {},
		coordSysMap: {}
	};
	return IR(n, e, t), n.seriesInvolved && RR(n, e), n;
}
function IR(e, t, n) {
	var r = t.getComponent("tooltip"), i = t.getComponent("axisPointer"), a = i.get("link", !0) || [], o = [];
	U(n.getCoordinateSystems(), function(n) {
		if (!n.axisPointerEnabled) return;
		var s = GR(n.model), c = e.coordSysAxesInfo[s] = {};
		e.coordSysMap[s] = n;
		var l = n.model.getModel("tooltip", r);
		if (U(n.getAxes(), Fs(p, !1, null)), n.getTooltipAxes && r && l.get("show")) {
			var u = l.get("trigger") === "axis", d = l.get(["axisPointer", "type"]) === "cross", f = n.getTooltipAxes(l.get(["axisPointer", "axis"]));
			(u || d) && U(f.baseAxes, Fs(p, !d || "cross", u)), d && U(f.otherAxes, Fs(p, "cross", !1));
		}
		function p(r, s, u) {
			var d = u.model.getModel("axisPointer", i), f = d.get("show");
			if (f && (f !== "auto" || r || WR(d))) {
				s ??= d.get("triggerTooltip"), d = r ? LR(u, l, i, t, r, s) : d;
				var p = d.get("snap"), m = d.get("triggerEmphasis"), h = GR(u.model), g = s || p || u.type === "category", _ = e.axesInfo[h] = {
					key: h,
					axis: u,
					coordSys: n,
					axisPointerModel: d,
					triggerTooltip: s,
					triggerEmphasis: m,
					involveSeries: g,
					snap: p,
					useHandle: WR(d),
					seriesModels: [],
					linkGroup: null
				};
				c[h] = _, e.seriesInvolved = e.seriesInvolved || g;
				var v = zR(a, u);
				if (v != null) {
					var y = o[v] || (o[v] = { axesInfo: {} });
					y.axesInfo[h] = _, y.mapper = a[v].mapper, _.linkGroup = y;
				}
			}
		}
	});
}
function LR(e, t, n, r, i, a) {
	var o = t.getModel("axisPointer"), s = [
		"type",
		"snap",
		"lineStyle",
		"shadowStyle",
		"label",
		"animation",
		"animationDurationUpdate",
		"animationEasingUpdate",
		"z"
	], c = {};
	U(s, function(e) {
		c[e] = xs(o.get(e));
	}), c.snap = e.type !== "category" && !!a, o.get("type") === "cross" && (c.type = "line");
	var l = c.label ||= {};
	if (l.show ??= !1, i === "cross" && (l.show = o.get(["label", "show"]) ?? !0, !a)) {
		var u = c.lineStyle = o.get("crossStyle");
		u && ws(l, u.textStyle);
	}
	return e.model.getModel("axisPointer", new Kx(c, n, r));
}
function RR(e, t) {
	t.eachSeries(function(t) {
		var n = t.coordinateSystem, r = t.get(["tooltip", "trigger"], !0), i = t.get(["tooltip", "show"], !0);
		n && n.model && r !== "none" && r !== !1 && r !== "item" && i !== !1 && t.get(["axisPointer", "show"], !0) !== !1 && U(e.coordSysAxesInfo[GR(n.model)], function(e) {
			var r = e.axis;
			n.getAxis(r.dim) === r && (e.seriesModels.push(t), e.seriesDataCount ??= 0, e.seriesDataCount += t.getData().count());
		});
	});
}
function zR(e, t) {
	for (var n = t.model, r = t.dim, i = 0; i < e.length; i++) {
		var a = e[i] || {};
		if (BR(a[r + "AxisId"], n.id) || BR(a[r + "AxisIndex"], n.componentIndex) || BR(a[r + "AxisName"], n.name)) return i;
	}
}
function BR(e, t) {
	return e === "all" || G(e) && Ts(e, t) >= 0 || e === t;
}
function VR(e) {
	var t = HR(e);
	if (t) {
		var n = t.axisPointerModel, r = t.axis.scale, i = n.option, a = n.get("status"), o = n.get("value");
		o != null && (o = r.parse(o));
		var s = WR(n);
		a ?? (i.status = s ? "show" : "hide");
		var c = r.getExtent();
		(o == null || o > c[1]) && (o = c[1]), o < c[0] && (o = c[0]), i.value = o, s && (i.status = t.axis.scale.isBlank() ? "hide" : "show");
	}
}
function HR(e) {
	var t = (e.ecModel.getComponent("axisPointer") || {}).coordSysAxesInfo;
	return t && t.axesInfo[GR(e)];
}
function UR(e) {
	var t = HR(e);
	return t && t.axisPointerModel;
}
function WR(e) {
	return !!e.get(["handle", "show"]);
}
function GR(e) {
	return e.type + "||" + e.id;
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/axis/AxisView.js
var KR = {}, qR = function(e) {
	V(t, e);
	function t() {
		var n = e !== null && e.apply(this, arguments) || this;
		return n.type = t.type, n;
	}
	return t.prototype.render = function(t, n, r, i) {
		this.axisPointerClass && VR(t), e.prototype.render.apply(this, arguments), this._doUpdateAxisPointerClass(t, r, !0);
	}, t.prototype.updateAxisPointer = function(e, t, n, r) {
		this._doUpdateAxisPointerClass(e, n, !1);
	}, t.prototype.remove = function(e, t) {
		var n = this._axisPointer;
		n && n.remove(t);
	}, t.prototype.dispose = function(t, n) {
		this._disposeAxisPointer(n), e.prototype.dispose.apply(this, arguments);
	}, t.prototype._doUpdateAxisPointerClass = function(e, n, r) {
		var i = t.getAxisPointerClass(this.axisPointerClass);
		if (i) {
			var a = UR(e);
			a ? (this._axisPointer ||= new i()).render(e, a, n, r) : this._disposeAxisPointer(n);
		}
	}, t.prototype._disposeAxisPointer = function(e) {
		this._axisPointer && this._axisPointer.dispose(e), this._axisPointer = null;
	}, t.registerAxisPointerClass = function(e, t) {
		KR[e] = t;
	}, t.getAxisPointerClass = function(e) {
		return e && KR[e];
	}, t.type = "axis", t;
}(VE), JR = _m();
function YR(e, t, n, r) {
	var i = n.axis;
	if (!i.scale.isBlank()) {
		var a = n.getModel("splitArea"), o = a.getModel("areaStyle"), s = o.get("color"), c = r.coordinateSystem.getRect(), l = i.getTicksCoords({
			tickModel: a,
			breakTicks: "none",
			pruneByBreak: "preserve_extent_bound"
		});
		if (l.length) {
			var u = s.length, d = JR(e).splitAreaColors, f = X(), p = 0;
			if (d) for (var m = 0; m < l.length; m++) {
				var h = d.get(l[m].tickValue);
				if (h != null) {
					p = (h + (u - 1) * m) % u;
					break;
				}
			}
			var g = i.toGlobalCoord(l[0].coord), _ = o.getAreaStyle();
			s = G(s) ? s : [s];
			for (var m = 1; m < l.length; m++) {
				var v = i.toGlobalCoord(l[m].coord), y = void 0, b = void 0, x = void 0, S = void 0;
				i.isHorizontal() ? (y = g, b = c.y, x = v - y, S = c.height, g = y + x) : (y = c.x, b = g, x = c.width, S = v - b, g = b + S);
				var C = l[m - 1].tickValue;
				C != null && f.set(C, p), t.add(new c_({
					anid: C == null ? null : "area_" + C,
					shape: {
						x: y,
						y: b,
						width: x,
						height: S
					},
					style: ws({ fill: s[p] }, _),
					autoBatch: !0,
					silent: !0
				})), p = (p + 1) % u;
			}
			JR(e).splitAreaColors = f;
		}
	}
}
function XR(e) {
	JR(e).splitAreaColors = null;
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/axis/CartesianAxisView.js
var ZR = [
	"splitArea",
	"splitLine",
	"minorSplitLine",
	"breakArea"
], QR = function(e) {
	V(t, e);
	function t() {
		var n = e !== null && e.apply(this, arguments) || this;
		return n.type = t.type, n.axisPointerClass = "CartesianAxisPointer", n;
	}
	return t.prototype.render = function(t, n, r, i) {
		this.group.removeAll();
		var a = this._axisGroup;
		this._axisGroup = new Jf(), this.group.add(this._axisGroup), BM(t) && (this._axisGroup.add(t.axis.axisBuilder.group), U(ZR, function(e) {
			t.get([e, "show"]) && $R[e](this, this._axisGroup, t, t.getCoordSysModel(), r);
		}, this), i && i.type === "changeAxisOrder" && i.isInitSort || Kb(a, this._axisGroup, t), e.prototype.render.call(this, t, n, r, i));
	}, t.prototype.remove = function() {
		XR(this);
	}, t.type = "cartesianAxis", t;
}(qR), $R = {
	splitLine: function(e, t, n, r, i) {
		var a = n.axis;
		if (!a.scale.isBlank()) {
			var o = n.getModel("splitLine"), s = o.getModel("lineStyle"), c = s.get("color"), l = o.get("showMinLine") !== !1, u = o.get("showMaxLine") !== !1;
			c = G(c) ? c : [c];
			for (var d = r.coordinateSystem.getRect(), f = a.isHorizontal(), p = 0, m = a.getTicksCoords({
				tickModel: o,
				breakTicks: "none",
				pruneByBreak: "preserve_extent_bound"
			}), h = [], g = [], _ = s.getLineStyle(), v = 0; v < m.length; v++) {
				var y = a.toGlobalCoord(m[v].coord);
				if (!(v === 0 && !l || v === m.length - 1 && !u)) {
					var b = m[v].tickValue;
					f ? (h[0] = y, h[1] = d.y, g[0] = y, g[1] = d.y + d.height) : (h[0] = d.x, h[1] = y, g[0] = d.x + d.width, g[1] = y);
					var x = p++ % c.length, S = new Ky({
						anid: b == null ? null : "line_" + b,
						autoBatch: !0,
						shape: {
							x1: h[0],
							y1: h[1],
							x2: g[0],
							y2: g[1]
						},
						style: ws({ stroke: c[x] }, _),
						silent: !0
					});
					Rb(S.shape, _.lineWidth), t.add(S);
				}
			}
		}
	},
	minorSplitLine: function(e, t, n, r, i) {
		var a = n.axis, o = n.getModel("minorSplitLine").getModel("lineStyle"), s = r.coordinateSystem.getRect(), c = a.isHorizontal(), l = a.getMinorTicksCoords();
		if (l.length) for (var u = [], d = [], f = o.getLineStyle(), p = 0; p < l.length; p++) for (var m = 0; m < l[p].length; m++) {
			var h = a.toGlobalCoord(l[p][m].coord);
			c ? (u[0] = h, u[1] = s.y, d[0] = h, d[1] = s.y + s.height) : (u[0] = s.x, u[1] = h, d[0] = s.x + s.width, d[1] = h);
			var g = new Ky({
				anid: "minor_line_" + l[p][m].tickValue,
				autoBatch: !0,
				shape: {
					x1: u[0],
					y1: u[1],
					x2: d[0],
					y2: d[1]
				},
				style: f,
				silent: !0
			});
			Rb(g.shape, f.lineWidth), t.add(g);
		}
	},
	splitArea: function(e, t, n, r, i) {
		YR(e, t, n, r);
	},
	breakArea: function(e, t, n, r, i) {
		var a = JF(), o = n.axis.scale;
		a && o.type !== "ordinal" && a.rectCoordBuildBreakAxis(t, e, n, r.coordinateSystem.getRect(), i);
	}
}, ez = function(e) {
	V(t, e);
	function t() {
		var n = e !== null && e.apply(this, arguments) || this;
		return n.type = t.type, n;
	}
	return t.type = "xAxis", t;
}(QR), tz = function(e) {
	V(t, e);
	function t() {
		var t = e !== null && e.apply(this, arguments) || this;
		return t.type = ez.type, t;
	}
	return t.type = "yAxis", t;
}(QR), nz = function(e) {
	V(t, e);
	function t() {
		var t = e !== null && e.apply(this, arguments) || this;
		return t.type = "grid", t;
	}
	return t.prototype.render = function(e, t) {
		this.group.removeAll(), e.get("show") && this.group.add(new c_({
			shape: e.coordinateSystem.getRect(),
			style: ws({ fill: e.get("backgroundColor") }, e.getItemStyle()),
			silent: !0,
			z2: -1
		}));
	}, t.type = "grid", t;
}(VE), rz = { offset: 0 };
function iz(e) {
	e.registerComponentView(nz), e.registerComponentModel(GI), e.registerCoordinateSystem("cartesian2d", bR), fR(e, "x", sR, rz), fR(e, "y", sR, rz), e.registerComponentView(ez), e.registerComponentView(tz), e.registerPreprocessor(function(e) {
		e.xAxis && e.yAxis && !e.grid && (e.grid = {});
	});
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/axisPointer/BaseAxisPointer.js
var az = _m(), oz = xs, sz = Ps, cz = function() {
	function e() {
		this._dragging = !1, this.animationThreshold = 15;
	}
	return e.prototype.render = function(e, t, n, r) {
		var i = t.get("value"), a = t.get("status");
		if (this._axisModel = e, this._axisPointerModel = t, this._api = n, r || this._lastValue !== i || this._lastStatus !== a) {
			this._lastValue = i, this._lastStatus = a;
			var o = this._group, s = this._handle;
			if (!a || a === "hide") o && o.hide(), s && s.hide();
			else {
				o && o.show(), s && s.show();
				var c = {};
				this.makeElOption(c, i, e, t, n);
				var l = c.graphicKey;
				l !== this._lastGraphicKey && this.clear(n), this._lastGraphicKey = l;
				var u = this._moveAnimation = this.determineAnimation(e, t);
				if (!o) o = this._group = new Jf(), this.createPointerEl(o, c, e, t), this.createLabelEl(o, c, e, t), n.getZr().add(o);
				else {
					var d = Fs(lz, t, u);
					this.updatePointerEl(o, c, d), this.updateLabelEl(o, c, d, t);
				}
				pz(o, t, !0), this._renderHandle(i);
			}
		}
	}, e.prototype.remove = function(e) {
		this.clear(e);
	}, e.prototype.dispose = function(e) {
		this.clear(e);
	}, e.prototype.determineAnimation = function(e, t) {
		var n = t.get("animation"), r = e.axis, i = r.type === "category", a = t.get("snap");
		if (!a && !i) return !1;
		if (n === "auto" || n == null) {
			var o = this.animationThreshold;
			if (i && uP(r).w > o) return !0;
			if (a) {
				var s = HR(e).seriesDataCount, c = r.getExtent();
				return Math.abs(c[0] - c[1]) / s > o;
			}
			return !1;
		}
		return n === !0;
	}, e.prototype.makeElOption = function(e, t, n, r, i) {}, e.prototype.createPointerEl = function(e, t, n, r) {
		var i = t.pointer;
		if (i) {
			var a = az(e).pointerEl = new wb[i.type](oz(t.pointer));
			e.add(a);
		}
	}, e.prototype.createLabelEl = function(e, t, n, r) {
		if (t.label) {
			var i = az(e).labelEl = new p_(oz(t.label));
			e.add(i), dz(i, r);
		}
	}, e.prototype.updatePointerEl = function(e, t, n) {
		var r = az(e).pointerEl;
		r && t.pointer && (r.setStyle(t.pointer.style), n(r, { shape: t.pointer.shape }));
	}, e.prototype.updateLabelEl = function(e, t, n, r) {
		var i = az(e).labelEl;
		i && (i.setStyle(t.label.style), n(i, {
			x: t.label.x,
			y: t.label.y
		}), dz(i, r));
	}, e.prototype._renderHandle = function(e) {
		if (!this._dragging && this.updateHandleTransform) {
			var t = this._axisPointerModel, n = this._api.getZr(), r = this._handle, i = t.getModel("handle"), a = t.get("status");
			if (!i.get("show") || !a || a === "hide") r && n.remove(r), this._handle = null;
			else {
				var o;
				this._handle || (o = !0, r = this._handle = Yb(i.get("icon"), {
					cursor: "move",
					draggable: !0,
					onmousemove: function(e) {
						$c(e.event);
					},
					onmousedown: sz(this._onHandleDragMove, this, 0, 0),
					drift: sz(this._onHandleDragMove, this),
					ondragend: sz(this._onHandleDragEnd, this)
				}), n.add(r)), pz(r, t, !1), r.setStyle(i.getItemStyle(null, [
					"color",
					"borderColor",
					"borderWidth",
					"opacity",
					"shadowColor",
					"shadowBlur",
					"shadowOffsetX",
					"shadowOffsetY"
				]));
				var s = i.get("size");
				G(s) || (s = [s, s]), r.scaleX = s[0] / 2, r.scaleY = s[1] / 2, tD(this, "_doDispatchAxisPointer", i.get("throttle") || 0, "fixRate"), this._moveHandleToValue(e, o);
			}
		}
	}, e.prototype._moveHandleToValue = function(e, t) {
		lz(this._axisPointerModel, !t && this._moveAnimation, this._handle, fz(this.getHandleTransform(e, this._axisModel, this._axisPointerModel)));
	}, e.prototype._onHandleDragMove = function(e, t) {
		var n = this._handle;
		if (n) {
			this._dragging = !0;
			var r = this.updateHandleTransform(fz(n), [e, t], this._axisModel, this._axisPointerModel);
			this._payloadInfo = r, n.stopAnimation(), n.attr(fz(r)), az(n).lastProp = null, this._doDispatchAxisPointer();
		}
	}, e.prototype._doDispatchAxisPointer = function() {
		if (this._handle) {
			var e = this._payloadInfo, t = this._axisModel;
			this._api.dispatchAction({
				type: "updateAxisPointer",
				x: e.cursorPoint[0],
				y: e.cursorPoint[1],
				tooltipOption: e.tooltipOption,
				axesInfo: [{
					axisDim: t.axis.dim,
					axisIndex: t.componentIndex
				}]
			});
		}
	}, e.prototype._onHandleDragEnd = function() {
		if (this._dragging = !1, this._handle) {
			var e = this._axisPointerModel.get("value");
			this._moveHandleToValue(e), this._api.dispatchAction({ type: "hideTip" });
		}
	}, e.prototype.clear = function(e) {
		this._lastValue = null, this._lastStatus = null;
		var t = e.getZr(), n = this._group, r = this._handle;
		t && n && (this._lastGraphicKey = null, n && t.remove(n), r && t.remove(r), this._group = null, this._handle = null, this._payloadInfo = null), nD(this, "_doDispatchAxisPointer");
	}, e.prototype.doClear = function() {}, e.prototype.buildLabel = function(e, t, n) {
		return n ||= 0, {
			x: e[n],
			y: e[1 - n],
			width: t[n],
			height: t[1 - n]
		};
	}, e;
}();
function lz(e, t, n, r) {
	uz(az(n).lastProp, r) || (az(n).lastProp = r, t ? _b(n, r, e) : (n.stopAnimation(), n.attr(r)));
}
function uz(e, t) {
	if (J(e) && J(t)) {
		var n = !0;
		return U(t, function(t, r) {
			n &&= uz(e[r], t);
		}), !!n;
	}
	return e === t;
}
function dz(e, t) {
	e[t.get(["label", "show"]) ? "show" : "hide"]();
}
function fz(e) {
	return {
		x: e.x || 0,
		y: e.y || 0,
		rotation: e.rotation || 0
	};
}
function pz(e, t, n) {
	var r = t.get("z"), i = t.get("zlevel");
	e && e.traverse(function(e) {
		e.type !== "group" && (r != null && (e.z = r), i != null && (e.zlevel = i), e.silent = n);
	});
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/axisPointer/viewHelper.js
function mz(e) {
	var t = e.get("type"), n = e.getModel(t + "Style"), r;
	return t === "line" ? (r = n.getLineStyle(), r.fill = null) : t === "shadow" && (r = n.getAreaStyle(), r.stroke = null), r;
}
function hz(e, t, n, r, i) {
	var a = _z(n.get("value"), t.axis, t.ecModel, n.get("seriesDataIndices"), {
		precision: n.get(["label", "precision"]),
		formatter: n.get(["label", "formatter"])
	}), o = n.getModel("label"), s = $S(o.get("padding") || 0), c = o.getFont(), l = Tf(a, c), u = i.position, d = l.width + s[1] + s[3], f = l.height + s[0] + s[2], p = i.align;
	p === "right" && (u[0] -= d), p === "center" && (u[0] -= d / 2);
	var m = i.verticalAlign;
	m === "bottom" && (u[1] -= f), m === "middle" && (u[1] -= f / 2), gz(u, d, f, r);
	var h = o.get("backgroundColor");
	h && h !== "auto" || (h = t.get([
		"axisLine",
		"lineStyle",
		"color"
	])), e.label = {
		x: u[0],
		y: u[1],
		style: Cx(o, {
			text: a,
			font: c,
			fill: o.getTextColor(),
			padding: s,
			backgroundColor: h
		}),
		z2: 10
	};
}
function gz(e, t, n, r) {
	var i = r.getWidth(), a = r.getHeight();
	e[0] = Math.min(e[0] + t, i) - t, e[1] = Math.min(e[1] + n, a) - n, e[0] = Math.max(e[0], 0), e[1] = Math.max(e[1], 0);
}
function _z(e, t, n, r, i) {
	e = t.scale.parse(e);
	var a = t.scale.getLabel({ value: e }, { precision: i.precision }), o = i.formatter;
	if (o) {
		var s = {
			value: FM(t, { value: e }),
			axisDimension: t.dim,
			axisIndex: t.index,
			seriesData: []
		};
		U(r, function(e) {
			var t = n.getSeriesByIndex(e.seriesIndex), r = e.dataIndexInside, i = t && t.getDataParams(r);
			i && s.seriesData.push(i);
		}), q(o) ? a = o.replace("{value}", a) : K(o) && (a = o(s));
	}
	return a;
}
function vz(e, t, n) {
	var r = il();
	return ll(r, r, n.rotation), cl(r, r, n.position), Hb([e.dataToCoord(t), (n.labelOffset || 0) + (n.labelDirection || 1) * (n.labelMargin || 0)], r);
}
function yz(e, t, n, r, i, a) {
	var o = cI.innerTextLayout(n.rotation, 0, n.labelDirection);
	n.labelMargin = i.get(["label", "margin"]), hz(t, r, i, a, {
		position: vz(r.axis, e, n),
		align: o.textAlign,
		verticalAlign: o.textVerticalAlign
	});
}
function bz(e, t, n) {
	return n ||= 0, {
		x1: e[n],
		y1: e[1 - n],
		x2: t[n],
		y2: t[1 - n]
	};
}
function xz(e, t, n) {
	return n ||= 0, {
		x: e[n],
		y: e[1 - n],
		width: t[n],
		height: t[1 - n]
	};
}
function Sz(e, t, n) {
	return uP(e, {
		fromStat: { sers: W(t, function(e) {
			return n.getSeriesByIndex(e.seriesIndex);
		}) },
		min: 1
	}).w;
}
function Cz(e, t, n) {
	return [op(ap(t[0], t[1]), e - n / 2), ap(e + n / 2, op(t[0], t[1]))];
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/axisPointer/CartesianAxisPointer.js
var wz = function(e) {
	V(t, e);
	function t() {
		return e !== null && e.apply(this, arguments) || this;
	}
	return t.prototype.makeElOption = function(e, t, n, r, i) {
		var a = n.axis, o = a.grid, s = r.get("type"), c = a.getGlobalExtent(), l = Tz(o, a).getOtherAxis(a).getGlobalExtent(), u = a.toGlobalCoord(a.dataToCoord(t, !0));
		if (s && s !== "none") {
			var d = mz(r), f = Ez[s](a, u, c, l, r.get("seriesDataIndices"), r.ecModel);
			f.style = d, e.graphicKey = f.type, e.pointer = f;
		}
		yz(t, e, kI(o.getRect(), n), n, r, i);
	}, t.prototype.getHandleTransform = function(e, t, n) {
		var r = kI(t.axis.grid.getRect(), t, { labelInside: !1 });
		r.labelMargin = n.get(["handle", "margin"]);
		var i = vz(t.axis, e, r);
		return {
			x: i[0],
			y: i[1],
			rotation: r.rotation + (r.labelDirection < 0 ? Math.PI : 0)
		};
	}, t.prototype.updateHandleTransform = function(e, t, n, r) {
		var i = n.axis, a = i.grid, o = i.getGlobalExtent(!0), s = Tz(a, i).getOtherAxis(i).getGlobalExtent(), c = i.dim === "x" ? 0 : 1, l = [e.x, e.y];
		l[c] += t[c], l[c] = ap(o[1], l[c]), l[c] = op(o[0], l[c]);
		var u = (s[1] + s[0]) / 2, d = [u, u];
		return d[c] = l[c], {
			x: l[0],
			y: l[1],
			rotation: e.rotation,
			cursorPoint: d,
			tooltipOption: [{ verticalAlign: "middle" }, { align: "center" }][c]
		};
	}, t;
}(cz);
function Tz(e, t) {
	var n = {};
	return n[t.dim + "AxisIndex"] = t.index, e.getCartesian(n);
}
var Ez = {
	line: function(e, t, n, r) {
		return {
			type: "Line",
			subPixelOptimize: !0,
			shape: bz([t, r[0]], [t, r[1]], Dz(e))
		};
	},
	shadow: function(e, t, n, r, i, a) {
		var o = Sz(e, i, a), s = r[1] - r[0], c = Cz(t, n, o), l = c[0], u = c[1];
		return {
			type: "Rect",
			shape: xz([l, r[0]], [u - l, s], Dz(e))
		};
	}
};
function Dz(e) {
	return e.dim === "x" ? 0 : 1;
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/axisPointer/AxisPointerModel.js
var Oz = function(e) {
	V(t, e);
	function t() {
		var n = e !== null && e.apply(this, arguments) || this;
		return n.type = t.type, n;
	}
	return t.type = "axisPointer", t.defaultOption = {
		show: "auto",
		z: 50,
		type: "line",
		snap: !1,
		triggerTooltip: !0,
		triggerEmphasis: !0,
		value: null,
		status: null,
		link: [],
		animation: null,
		animationDurationUpdate: 200,
		lineStyle: {
			color: Q.color.border,
			width: 1,
			type: "dashed"
		},
		shadowStyle: { color: Q.color.shadowTint },
		label: {
			show: !0,
			formatter: null,
			precision: "auto",
			margin: 3,
			color: Q.color.neutral00,
			padding: [
				5,
				7,
				5,
				7
			],
			backgroundColor: Q.color.accent60,
			borderColor: null,
			borderWidth: 0,
			borderRadius: 3
		},
		handle: {
			show: !1,
			icon: "M10.7,11.9v-1.3H9.3v1.3c-4.9,0.3-8.8,4.4-8.8,9.4c0,5,3.9,9.1,8.8,9.4h1.3c4.9-0.3,8.8-4.4,8.8-9.4C19.5,16.3,15.6,12.2,10.7,11.9z M13.3,24.4H6.7v-1.2h6.6z M13.3,22H6.7v-1.2h6.6z M13.3,19.6H6.7v-1.2h6.6z",
			size: 45,
			margin: 50,
			color: Q.color.accent40,
			throttle: 40
		}
	}, t;
}(MC), kz = _m(), Az = U;
function jz(e, t, n) {
	if (!Zo.node) {
		var r = t.getZr();
		kz(r).records || (kz(r).records = {}), Mz(r, t);
		var i = kz(r).records[e] || (kz(r).records[e] = {});
		i.handler = n;
	}
}
function Mz(e, t) {
	if (kz(e).initialized) return;
	kz(e).initialized = !0, n("click", Fs(Fz, "click")), n("mousemove", Fs(Fz, "mousemove")), n("mousewheel", Fs(Fz, "mousewheel")), n("globalout", Pz);
	function n(n, r) {
		e.on(n, function(n) {
			var i = Iz(t);
			Az(kz(e).records, function(e) {
				e && r(e, n, i.dispatchAction);
			}), Nz(i.pendings, t);
		});
	}
}
function Nz(e, t) {
	var n = e.showTip.length, r = e.hideTip.length, i;
	n ? i = e.showTip[n - 1] : r && (i = e.hideTip[r - 1]), i && (i.dispatchAction = null, t.dispatchAction(i));
}
function Pz(e, t, n) {
	e.handler("leave", null, n);
}
function Fz(e, t, n, r) {
	t.handler(e, n, r);
}
function Iz(e) {
	var t = {
		showTip: [],
		hideTip: []
	}, n = function(r) {
		var i = t[r.type];
		i ? i.push(r) : (r.dispatchAction = n, e.dispatchAction(r));
	};
	return {
		dispatchAction: n,
		pendings: t
	};
}
function Lz(e, t) {
	if (!Zo.node) {
		var n = t.getZr();
		(kz(n).records || {})[e] && (kz(n).records[e] = null);
	}
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/axisPointer/AxisPointerView.js
var Rz = function(e) {
	V(t, e);
	function t() {
		var n = e !== null && e.apply(this, arguments) || this;
		return n.type = t.type, n;
	}
	return t.prototype.render = function(e, t, n) {
		var r = t.getComponent("tooltip"), i = e.get("triggerOn") || r && r.get("triggerOn") || "mousemove|click|mousewheel";
		jz("axisPointer", n, function(e, t, n) {
			i !== "none" && (e === "leave" || i.indexOf(e) >= 0) && n({
				type: "updateAxisPointer",
				currTrigger: e,
				x: t && t.offsetX,
				y: t && t.offsetY
			});
		});
	}, t.prototype.remove = function(e, t) {
		Lz("axisPointer", t);
	}, t.prototype.dispose = function(e, t) {
		Lz("axisPointer", t);
	}, t.type = "axisPointer", t;
}(VE);
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/axisPointer/findPointFromSeries.js
function zz(e, t) {
	var n = [], r = e.seriesIndex, i;
	if (r == null || !(i = t.getSeriesByIndex(r))) return { point: [] };
	var a = i.getData(), o = gm(a, e);
	if (o == null || o < 0 || G(o)) return { point: [] };
	var s = a.getItemGraphicEl(o), c = i.coordinateSystem;
	if (i.getTooltipPosition) n = i.getTooltipPosition(o) || [];
	else if (c && c.dataToPoint) {
		if (e.isStacked) {
			var l = c.getBaseAxis(), u = c.getOtherAxis(l).dim, d = l.dim, f = +(u === "x" || u === "radius"), p = a.mapDimension(d), m = [];
			m[f] = a.get(p, o), m[1 - f] = a.get(a.getCalculationInfo("stackResultDimension"), o), n = c.dataToPoint(m) || [];
		} else n = c.dataToPoint(a.getValues(W(c.dimensions, function(e) {
			return a.mapDimension(e);
		}), o)) || [];
	} else if (s) {
		var h = s.getBoundingRect().clone();
		h.applyTransform(s.transform), n = [h.x + h.width / 2, h.y + h.height / 2];
	}
	return {
		point: n,
		el: s
	};
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/axisPointer/axisTrigger.js
var Bz = _m();
function Vz(e, t, n) {
	var r = e.currTrigger, i = [e.x, e.y], a = e, o = e.dispatchAction || Ps(n.dispatchAction, n), s = t.getComponent("axisPointer").coordSysAxesInfo;
	if (s) {
		Zz(i) && (i = zz({
			seriesIndex: a.seriesIndex,
			dataIndex: a.dataIndex
		}, t).point);
		var c = Zz(i), l = a.axesInfo, u = s.axesInfo, d = r === "leave" || Zz(i), f = {}, p = {}, m = {
			list: [],
			map: {}
		}, h = {
			showPointer: Fs(Wz, p),
			showTooltip: Fs(Gz, m)
		};
		U(s.coordSysMap, function(e, t) {
			var n = c || e.containPoint(i);
			U(s.coordSysAxesInfo[t], function(e, t) {
				var r = e.axis, a = Yz(l, e);
				if (!d && n && (!l || a)) {
					var o = a && a.value;
					o == null && !c && (o = r.pointToData(i)), o != null && Hz(e, o, h, !1, f);
				}
			});
		});
		var g = {};
		return U(u, function(e, t) {
			var n = e.linkGroup;
			n && !p[t] && U(n.axesInfo, function(t, r) {
				var i = p[r];
				if (t !== e && i) {
					var a = i.value;
					n.mapper && (a = e.axis.scale.parse(n.mapper(a, Xz(t), Xz(e)))), g[e.key] = a;
				}
			});
		}), U(g, function(e, t) {
			Hz(u[t], e, h, !0, f);
		}), Kz(p, u, f), qz(m, i, e, o), Jz(u, o, n), f;
	}
}
function Hz(e, t, n, r, i) {
	var a = e.axis;
	if (!a.scale.isBlank() && a.containData(t)) {
		if (!e.involveSeries) n.showPointer(e, t);
		else {
			var o = Uz(t, e), s = o.payloadBatch, c = o.snapToValue;
			s[0] && i.seriesIndex == null && H(i, s[0]), !r && e.snap && a.containData(c) && c != null && (t = c), n.showPointer(e, t, s), n.showTooltip(e, o, c);
		}
	}
}
function Uz(e, t) {
	var n = t.axis, r = n.dim, i = e, a = [], o = Number.MAX_VALUE, s = -1;
	return U(t.seriesModels, function(t, c) {
		var l = t.getData().mapDimensionsAll(r), u, d;
		if (t.getAxisTooltipData) {
			var f = t.getAxisTooltipData(l, e, n);
			d = f.dataIndices, u = f.nestestValue;
		} else {
			if (d = t.indicesOfNearest(r, l[0], e, n.type === "category" ? .5 : null), !d.length) return;
			u = t.getData().get(l[0], d[0]);
		}
		if (Vp(u)) {
			var p = e - u, m = Math.abs(p);
			m <= o && ((m < o || p >= 0 && s < 0) && (o = m, s = p, i = u, a.length = 0), U(d, function(e) {
				a.push({
					seriesIndex: t.seriesIndex,
					dataIndexInside: e,
					dataIndex: t.getData().getRawIndex(e)
				});
			}));
		}
	}), {
		payloadBatch: a,
		snapToValue: i
	};
}
function Wz(e, t, n, r) {
	e[t.key] = {
		value: n,
		payloadBatch: r
	};
}
function Gz(e, t, n, r) {
	var i = n.payloadBatch, a = t.axis, o = a.model, s = t.axisPointerModel;
	if (t.triggerTooltip && i.length) {
		var c = t.coordSys.model, l = GR(c), u = e.map[l];
		u || (u = e.map[l] = {
			coordSysId: c.id,
			coordSysIndex: c.componentIndex,
			coordSysType: c.type,
			coordSysMainType: c.mainType,
			dataByAxis: []
		}, e.list.push(u)), u.dataByAxis.push({
			axisDim: a.dim,
			axisIndex: o.componentIndex,
			axisType: o.type,
			axisId: o.id,
			value: r,
			valueLabelOpt: {
				precision: s.get(["label", "precision"]),
				formatter: s.get(["label", "formatter"])
			},
			seriesDataIndices: i.slice()
		});
	}
}
function Kz(e, t, n) {
	var r = n.axesInfo = [];
	U(t, function(t, n) {
		var i = t.axisPointerModel.option, a = e[n];
		a ? (!t.useHandle && (i.status = "show"), i.value = a.value, i.seriesDataIndices = (a.payloadBatch || []).slice()) : !t.useHandle && (i.status = "hide"), i.status === "show" && r.push({
			axisDim: t.axis.dim,
			axisIndex: t.axis.model.componentIndex,
			value: i.value
		});
	});
}
function qz(e, t, n, r) {
	if (Zz(t) || !e.list.length) r({ type: "hideTip" });
	else {
		var i = ((e.list[0].dataByAxis[0] || {}).seriesDataIndices || [])[0] || {};
		r({
			type: "showTip",
			escapeConnect: !0,
			x: t[0],
			y: t[1],
			tooltipOption: n.tooltipOption,
			position: n.position,
			dataIndexInside: i.dataIndexInside,
			dataIndex: i.dataIndex,
			seriesIndex: i.seriesIndex,
			dataByCoordSys: e.list
		});
	}
}
function Jz(e, t, n) {
	var r = n.getZr(), i = "axisPointerLastHighlights", a = Bz(r)[i] || {}, o = Bz(r)[i] = {};
	U(e, function(e, t) {
		var n = e.axisPointerModel.option;
		n.status === "show" && e.triggerEmphasis && U(n.seriesDataIndices, function(e) {
			o[e.seriesIndex + "|" + e.dataIndex] = e;
		});
	});
	var s = [], c = [];
	function l(e) {
		return {
			seriesIndex: e.seriesIndex,
			dataIndex: e.dataIndex
		};
	}
	U(a, function(e, t) {
		!o[t] && c.push(l(e));
	}), U(o, function(e, t) {
		!a[t] && s.push(l(e));
	}), c.length && n.dispatchAction({
		type: "downplay",
		escapeConnect: !0,
		notBlur: !0,
		batch: c
	}), s.length && n.dispatchAction({
		type: "highlight",
		escapeConnect: !0,
		notBlur: !0,
		batch: s
	});
}
function Yz(e, t) {
	for (var n = 0; n < (e || []).length; n++) {
		var r = e[n];
		if (t.axis.dim === r.axisDim && t.axis.model.componentIndex === r.axisIndex) return r;
	}
}
function Xz(e) {
	var t = e.axis.model, n = {}, r = n.axisDim = e.axis.dim;
	return n.axisIndex = n[r + "AxisIndex"] = t.componentIndex, n.axisName = n[r + "AxisName"] = t.name, n.axisId = n[r + "AxisId"] = t.id, n;
}
function Zz(e) {
	return !e || e[0] == null || isNaN(e[0]) || e[1] == null || isNaN(e[1]);
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/axisPointer/install.js
function Qz(e) {
	qR.registerAxisPointerClass("CartesianAxisPointer", wz), e.registerComponentModel(Oz), e.registerComponentView(Rz), e.registerPreprocessor(function(e) {
		if (e) {
			e.axisPointer && e.axisPointer.length !== 0 || (e.axisPointer = {});
			var t = e.axisPointer.link;
			t && !G(t) && (e.axisPointer.link = [t]);
		}
	}), e.registerProcessor(e.PRIORITY.PROCESSOR.STATISTIC, { overallReset: function(e, t) {
		e.getComponent("axisPointer").coordSysAxesInfo = FR(e, t);
	} }), e.registerAction({
		type: "updateAxisPointer",
		event: "updateAxisPointer",
		update: ":updateAxisPointer"
	}, Vz);
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/grid/install.js
function $z(e) {
	BN(iz), BN(Qz);
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/helper/listComponent.js
function eB(e, t) {
	var n = $S(t.get("padding")), r = t.getItemStyle(["color", "opacity"]);
	return r.fill = t.get("backgroundColor"), new c_({
		shape: {
			x: e.x - n[3],
			y: e.y - n[0],
			width: e.width + n[1] + n[3],
			height: e.height + n[0] + n[2],
			r: t.get("borderRadius")
		},
		style: r,
		silent: !0,
		z2: -1
	});
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/tooltip/TooltipModel.js
var tB = function(e) {
	V(t, e);
	function t() {
		var n = e !== null && e.apply(this, arguments) || this;
		return n.type = t.type, n;
	}
	return t.type = "tooltip", t.dependencies = ["axisPointer"], t.defaultOption = {
		z: 60,
		show: !0,
		showContent: !0,
		trigger: "item",
		triggerOn: "mousemove|click|mousewheel",
		alwaysShowContent: !1,
		renderMode: "auto",
		confine: null,
		showDelay: 0,
		hideDelay: 100,
		transitionDuration: .4,
		displayTransition: !0,
		enterable: !1,
		backgroundColor: Q.color.neutral00,
		shadowBlur: 10,
		shadowColor: "rgba(0, 0, 0, .2)",
		shadowOffsetX: 1,
		shadowOffsetY: 2,
		borderRadius: 4,
		borderWidth: 1,
		defaultBorderColor: Q.color.border,
		padding: null,
		extraCssText: "",
		axisPointer: {
			type: "line",
			axis: "auto",
			animation: "auto",
			animationDurationUpdate: 200,
			animationEasingUpdate: "exponentialOut",
			crossStyle: {
				color: Q.color.borderShade,
				width: 1,
				type: "dashed",
				textStyle: {}
			}
		},
		textStyle: {
			color: Q.color.tertiary,
			fontSize: 14
		}
	}, t;
}(MC);
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/tooltip/helper.js
function nB(e) {
	var t = e.get("confine");
	return t == null ? e.get("renderMode") === "richText" : !!t;
}
function rB(e) {
	if (Zo.domSupported) {
		for (var t = document.documentElement.style, n = 0, r = e.length; n < r; n++) if (e[n] in t) return e[n];
	}
}
var iB = rB([
	"transform",
	"webkitTransform",
	"OTransform",
	"MozTransform",
	"msTransform"
]), aB = rB([
	"webkitTransition",
	"transition",
	"OTransition",
	"MozTransition",
	"msTransition"
]);
function oB(e, t) {
	if (!e) return t;
	t = QS(t, !0);
	var n = e.indexOf(t);
	return e = n === -1 ? t : "-" + e.slice(0, n) + "-" + t, e.toLowerCase();
}
function sB(e, t) {
	var n = e.currentStyle || document.defaultView && document.defaultView.getComputedStyle(e);
	return n ? t ? n[t] : n : null;
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/tooltip/TooltipHTMLContent.js
var cB = oB(aB, "transition"), lB = oB(iB, "transform"), uB = "position:absolute;display:block;border-style:solid;white-space:nowrap;z-index:9999999;" + (Zo.transform3dSupported ? "will-change:transform;" : "");
function dB(e) {
	return e = e === "left" ? "right" : e === "right" ? "left" : e === "top" ? "bottom" : "top", e;
}
function fB(e, t, n) {
	if (!q(n) || n === "inside") return "";
	var r = e.get("backgroundColor"), i = e.get("borderWidth");
	t = aC(t);
	var a = dB(n), o = Math.max(Math.round(i) * 1.5, 6), s = "", c = lB + ":", l;
	Ts(["left", "right"], a) > -1 ? (s += "top:50%", c += "translateY(-50%) rotate(" + (l = a === "left" ? -225 : -45) + "deg)") : (s += "left:50%", c += "translateX(-50%) rotate(" + (l = a === "top" ? 225 : 45) + "deg)");
	var u = l * Math.PI / 180, d = o + i, f = d * Math.abs(Math.cos(u)) + d * Math.abs(Math.sin(u)), p = Math.round(((f - Math.SQRT2 * i) / 2 + Math.SQRT2 * i - (f - d) / 2) * 100) / 100;
	s += ";" + a + ":-" + p + "px";
	var m = t + " solid " + i + "px;";
	return "<div style=\"" + [
		"position:absolute;width:" + o + "px;height:" + o + "px;z-index:-1;",
		s + ";" + c + ";",
		"border-bottom:" + m,
		"border-right:" + m,
		"background-color:" + r + ";"
	].join("") + "\"></div>";
}
function pB(e, t, n) {
	var r = "cubic-bezier(0.23,1,0.32,1)", i = "", a = "";
	return n && (i = " " + e / 2 + "s " + r, a = "opacity" + i + ",visibility" + i), t || (i = " " + e + "s " + r, a += (a.length ? "," : "") + (Zo.transformSupported ? "" + lB + i : ",left" + i + ",top" + i)), cB + ":" + a;
}
function mB(e, t, n) {
	var r = e.toFixed(0) + "px", i = t.toFixed(0) + "px";
	if (!Zo.transformSupported) return n ? "top:" + i + ";left:" + r + ";" : [["top", i], ["left", r]];
	var a = Zo.transform3dSupported, o = "translate" + (a ? "3d" : "") + "(" + r + "," + i + (a ? ",0" : "") + ")";
	return n ? "top:0;left:0;" + lB + ":" + o + ";" : [
		["top", 0],
		["left", 0],
		[iB, o]
	];
}
function hB(e) {
	var t = [], n = e.get("fontSize"), r = e.getTextColor();
	r && t.push("color:" + r), t.push("font:" + e.getFont());
	var i = Y(e.get("lineHeight"), Math.round(n * 3 / 2));
	n && t.push("line-height:" + i + "px");
	var a = e.get("textShadowColor"), o = e.get("textShadowBlur") || 0, s = e.get("textShadowOffsetX") || 0, c = e.get("textShadowOffsetY") || 0;
	return a && o && t.push("text-shadow:" + s + "px " + c + "px " + o + "px " + a), U(["decoration", "align"], function(n) {
		var r = e.get(n);
		r && t.push("text-" + n + ":" + r);
	}), t.join(";");
}
function gB(e, t, n, r) {
	var i = [], a = e.get("transitionDuration"), o = e.get("backgroundColor"), s = e.get("shadowBlur"), c = e.get("shadowColor"), l = e.get("shadowOffsetX"), u = e.get("shadowOffsetY"), d = e.getModel("textStyle"), f = EE(e, "html"), p = l + "px " + u + "px " + s + "px " + c;
	return i.push("box-shadow:" + p), t && a > 0 && i.push(pB(a, n, r)), o && i.push("background-color:" + o), U([
		"width",
		"color",
		"radius"
	], function(t) {
		var n = "border-" + t, r = QS(n), a = e.get(r);
		a != null && i.push(n + ":" + a + (t === "color" ? "" : "px"));
	}), i.push(hB(d)), f != null && i.push("padding:" + $S(f).join("px ") + "px"), i.join(";") + ";";
}
function _B(e, t, n, r, i) {
	var a = t && t.painter;
	if (n) {
		var o = a && a.getViewportRoot();
		o && Pc(e, o, n, r, i);
	} else {
		e[0] = r, e[1] = i;
		var s = a && a.getViewportRootOffset();
		s && (e[0] += s.offsetLeft, e[1] += s.offsetTop);
	}
	e[2] = e[0] / t.getWidth(), e[3] = e[1] / t.getHeight();
}
var vB = function() {
	function e(e, t) {
		if (this._show = !1, this._styleCoord = [
			0,
			0,
			0,
			0
		], this._enterable = !0, this._alwaysShowContent = !1, this._firstShow = !0, this._longHide = !0, Zo.wxa) return null;
		var n = document.createElement("div");
		n.domBelongToZr = !0, this.el = n;
		var r = this._zr = e.getZr(), i = t.appendTo, a = i && (q(i) ? document.querySelector(i) : Bs(i) ? i : K(i) && i(e.getDom()));
		_B(this._styleCoord, r, a, e.getWidth() / 2, e.getHeight() / 2), (a || e.getDom()).appendChild(n), this._api = e, this._container = a;
		var o = this;
		n.onmouseenter = function() {
			o._enterable && (clearTimeout(o._hideTimeout), o._show = !0), o._inContent = !0;
		}, n.onmousemove = function(e) {
			if (e ||= window.event, !o._enterable) {
				var t = r.handler;
				Yc(r.painter.getViewportRoot(), e, !0), t.dispatch("mousemove", e);
			}
		}, n.onmouseleave = function() {
			o._inContent = !1, o._enterable && o._show && o.hideLater(o._hideDelay);
		};
	}
	return e.prototype.update = function(e) {
		if (!this._container) {
			var t = this._api.getDom(), n = sB(t, "position"), r = t.style;
			r.position !== "absolute" && n !== "absolute" && (r.position = "relative");
		}
		var i = e.get("alwaysShowContent");
		i && this._moveIfResized(), this._alwaysShowContent = i, this._enableDisplayTransition = e.get("displayTransition") && e.get("transitionDuration") > 0, this.el.className = e.get("className") || "";
	}, e.prototype.show = function(e, t) {
		clearTimeout(this._hideTimeout), clearTimeout(this._longHideTimeout);
		var n = this.el, r = n.style, i = this._styleCoord;
		n.innerHTML ? r.cssText = uB + gB(e, !this._firstShow, this._longHide, this._enableDisplayTransition) + mB(i[0], i[1], !0) + ("border-color:" + aC(t) + ";") + (e.get("extraCssText") || "") + (";pointer-events:" + (this._enterable ? "auto" : "none")) : r.display = "none", this._show = !0, this._firstShow = !1, this._longHide = !1;
	}, e.prototype.setContent = function(e, t, n, r, i) {
		var a = this.el;
		if (e == null) a.innerHTML = "";
		else {
			var o = "";
			if (q(i) && n.get("trigger") === "item" && !nB(n) && (o = fB(n, r, i)), q(e)) a.innerHTML = e + o;
			else if (e) {
				a.innerHTML = "", G(e) || (e = [e]);
				for (var s = 0; s < e.length; s++) Bs(e[s]) && e[s].parentNode !== a && a.appendChild(e[s]);
				if (o && a.childNodes.length) {
					var c = document.createElement("div");
					c.innerHTML = o, a.appendChild(c);
				}
			}
		}
	}, e.prototype.setEnterable = function(e) {
		this._enterable = e;
	}, e.prototype.getSize = function() {
		var e = this.el;
		return e ? [e.offsetWidth, e.offsetHeight] : [0, 0];
	}, e.prototype.moveTo = function(e, t) {
		if (this.el) {
			var n = this._styleCoord;
			if (_B(n, this._zr, this._container, e, t), n[0] != null && n[1] != null) {
				var r = this.el.style;
				U(mB(n[0], n[1]), function(e) {
					r[e[0]] = e[1];
				});
			}
		}
	}, e.prototype._moveIfResized = function() {
		var e = this._styleCoord[2], t = this._styleCoord[3];
		this.moveTo(e * this._zr.getWidth(), t * this._zr.getHeight());
	}, e.prototype.hide = function() {
		var e = this, t = this.el.style;
		this._enableDisplayTransition ? (t.visibility = "hidden", t.opacity = "0") : t.display = "none", Zo.transform3dSupported && (t.willChange = ""), this._show = !1, this._longHideTimeout = setTimeout(function() {
			return e._longHide = !0;
		}, 500);
	}, e.prototype.hideLater = function(e) {
		this._show && !(this._inContent && this._enterable) && !this._alwaysShowContent && (e ? (this._hideDelay = e, this._show = !1, this._hideTimeout = setTimeout(Ps(this.hide, this), e)) : this.hide());
	}, e.prototype.isShow = function() {
		return this._show;
	}, e.prototype.dispose = function() {
		clearTimeout(this._hideTimeout), clearTimeout(this._longHideTimeout);
		var e = this._zr;
		Fc(e && e.painter && e.painter.getViewportRoot(), this._container);
		var t = this.el;
		if (t) {
			t.onmouseenter = t.onmousemove = t.onmouseleave = null;
			var n = t.parentNode;
			n && n.removeChild(t);
		}
		this.el = this._container = null;
	}, e;
}(), yB = function() {
	function e(e) {
		this._show = !1, this._styleCoord = [
			0,
			0,
			0,
			0
		], this._alwaysShowContent = !1, this._enterable = !0, this._zr = e.getZr(), SB(this._styleCoord, this._zr, e.getWidth() / 2, e.getHeight() / 2);
	}
	return e.prototype.update = function(e) {
		var t = e.get("alwaysShowContent");
		t && this._moveIfResized(), this._alwaysShowContent = t;
	}, e.prototype.show = function() {
		this._hideTimeout && clearTimeout(this._hideTimeout), this.el.show(), this._show = !0;
	}, e.prototype.setContent = function(e, t, n, r, i) {
		var a = this;
		J(e) && qp(""), this.el && this._zr.remove(this.el);
		var o = n.getModel("textStyle");
		this.el = new p_({
			style: {
				rich: t.richTextStyles,
				text: e,
				lineHeight: 22,
				borderWidth: 1,
				borderColor: r,
				textShadowColor: o.get("textShadowColor"),
				fill: n.get(["textStyle", "color"]),
				padding: EE(n, "richText"),
				verticalAlign: "top",
				align: "left"
			},
			z: n.get("z")
		}), U([
			"backgroundColor",
			"borderRadius",
			"shadowColor",
			"shadowBlur",
			"shadowOffsetX",
			"shadowOffsetY"
		], function(e) {
			a.el.style[e] = n.get(e);
		}), U([
			"textShadowBlur",
			"textShadowOffsetX",
			"textShadowOffsetY"
		], function(e) {
			a.el.style[e] = o.get(e) || 0;
		}), this._zr.add(this.el);
		var s = this;
		this.el.on("mouseover", function() {
			s._enterable && (clearTimeout(s._hideTimeout), s._show = !0), s._inContent = !0;
		}), this.el.on("mouseout", function() {
			s._enterable && s._show && s.hideLater(s._hideDelay), s._inContent = !1;
		});
	}, e.prototype.setEnterable = function(e) {
		this._enterable = e;
	}, e.prototype.getSize = function() {
		var e = this.el, t = this.el.getBoundingRect(), n = xB(e.style);
		return [t.width + n.left + n.right, t.height + n.top + n.bottom];
	}, e.prototype.moveTo = function(e, t) {
		var n = this.el;
		if (n) {
			var r = this._styleCoord;
			SB(r, this._zr, e, t), e = r[0], t = r[1];
			var i = n.style, a = bB(i.borderWidth || 0), o = xB(i);
			n.x = e + a + o.left, n.y = t + a + o.top, n.markRedraw();
		}
	}, e.prototype._moveIfResized = function() {
		var e = this._styleCoord[2], t = this._styleCoord[3];
		this.moveTo(e * this._zr.getWidth(), t * this._zr.getHeight());
	}, e.prototype.hide = function() {
		this.el && this.el.hide(), this._show = !1;
	}, e.prototype.hideLater = function(e) {
		this._show && !(this._inContent && this._enterable) && !this._alwaysShowContent && (e ? (this._hideDelay = e, this._show = !1, this._hideTimeout = setTimeout(Ps(this.hide, this), e)) : this.hide());
	}, e.prototype.isShow = function() {
		return this._show;
	}, e.prototype.dispose = function() {
		this._zr.remove(this.el);
	}, e;
}();
function bB(e) {
	return Math.max(0, e);
}
function xB(e) {
	var t = bB(e.shadowBlur || 0), n = bB(e.shadowOffsetX || 0), r = bB(e.shadowOffsetY || 0);
	return {
		left: bB(t - n),
		right: bB(t + n),
		top: bB(t - r),
		bottom: bB(t + r)
	};
}
function SB(e, t, n, r) {
	e[0] = n, e[1] = r, e[2] = e[0] / t.getWidth(), e[3] = e[1] / t.getHeight();
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/tooltip/TooltipView.js
var CB = new c_({ shape: {
	x: -1,
	y: -1,
	width: 2,
	height: 2
} }), wB = function(e) {
	V(t, e);
	function t() {
		var n = e !== null && e.apply(this, arguments) || this;
		return n.type = t.type, n;
	}
	return t.prototype.init = function(e, t) {
		if (!Zo.node && t.getDom()) {
			var n = e.getComponent("tooltip"), r = this._renderMode = Em(n.get("renderMode"));
			this._tooltipContent = r === "richText" ? new yB(t) : new vB(t, { appendTo: n.get("appendToBody", !0) ? "body" : n.get("appendTo", !0) });
		}
	}, t.prototype.render = function(e, t, n) {
		if (!Zo.node && n.getDom()) {
			this.group.removeAll(), this._tooltipModel = e, this._ecModel = t, this._api = n;
			var r = this._tooltipContent;
			r.update(e), r.setEnterable(e.get("enterable")), this._initGlobalListener(), this._keepShow(), this._renderMode !== "richText" && e.get("transitionDuration") ? tD(this, "_updatePosition", 50, "fixRate") : nD(this, "_updatePosition");
		}
	}, t.prototype._initGlobalListener = function() {
		var e = this._tooltipModel.get("triggerOn");
		jz("itemTooltip", this._api, Ps(function(t, n, r) {
			e !== "none" && (e.indexOf(t) >= 0 ? this._tryShow(n, r) : t === "leave" && this._hide(r));
		}, this));
	}, t.prototype._keepShow = function() {
		var e = this._tooltipModel, t = this._ecModel, n = this._api, r = e.get("triggerOn");
		if (e.get("trigger") !== "axis" && (this._lastDataByCoordSys = null, this._cbParamsList = null), this._lastX != null && this._lastY != null && r !== "none" && r !== "click") {
			var i = this;
			clearTimeout(this._refreshUpdateTimeout), this._refreshUpdateTimeout = setTimeout(function() {
				!n.isDisposed() && i.manuallyShowTip(e, t, n, {
					x: i._lastX,
					y: i._lastY,
					dataByCoordSys: i._lastDataByCoordSys
				});
			});
		}
	}, t.prototype.manuallyShowTip = function(e, t, n, r) {
		if (r.from !== this.uid && !Zo.node && n.getDom()) {
			var i = EB(r, n);
			this._ticket = "";
			var a = r.dataByCoordSys, o = jB(r, t, n);
			if (o) {
				var s = o.el.getBoundingRect().clone();
				s.applyTransform(o.el.transform), this._tryShow({
					offsetX: s.x + s.width / 2,
					offsetY: s.y + s.height / 2,
					target: o.el,
					position: r.position,
					positionDefault: "bottom"
				}, i);
			} else if (r.tooltip && r.x != null && r.y != null) {
				var c = CB;
				c.x = r.x, c.y = r.y, c.update(), D_(c).tooltipConfig = {
					name: null,
					option: r.tooltip
				}, this._tryShow({
					offsetX: r.x,
					offsetY: r.y,
					target: c
				}, i);
			} else if (a) this._tryShow({
				offsetX: r.x,
				offsetY: r.y,
				position: r.position,
				dataByCoordSys: a,
				tooltipOption: r.tooltipOption
			}, i);
			else if (r.seriesIndex != null) {
				if (this._manuallyAxisShowTip(e, t, n, r)) return;
				var l = zz(r, t), u = l.point[0], d = l.point[1];
				u != null && d != null && this._tryShow({
					offsetX: u,
					offsetY: d,
					target: l.el,
					position: r.position,
					positionDefault: "bottom"
				}, i);
			} else r.x != null && r.y != null && (n.dispatchAction({
				type: "updateAxisPointer",
				x: r.x,
				y: r.y
			}), this._tryShow({
				offsetX: r.x,
				offsetY: r.y,
				position: r.position,
				target: n.getZr().findHover(r.x, r.y).target
			}, i));
		}
	}, t.prototype.manuallyHideTip = function(e, t, n, r) {
		var i = this._tooltipContent;
		this._tooltipModel && i.hideLater(this._tooltipModel.get("hideDelay")), this._lastX = this._lastY = this._lastDataByCoordSys = null, this._cbParamsList = null, r.from !== this.uid && this._hide(EB(r, n));
	}, t.prototype._manuallyAxisShowTip = function(e, t, n, r) {
		var i = r.seriesIndex, a = r.dataIndex, o = t.getComponent("axisPointer").coordSysAxesInfo;
		if (i != null && a != null && o != null) {
			var s = t.getSeriesByIndex(i);
			if (s && TB([
				s.getData().getItemModel(a),
				s,
				(s.coordinateSystem || {}).model
			], this._tooltipModel).get("trigger") === "axis") return n.dispatchAction({
				type: "updateAxisPointer",
				seriesIndex: i,
				dataIndex: a,
				position: r.position
			}), !0;
		}
	}, t.prototype._tryShow = function(e, t) {
		var n = e.target;
		if (this._tooltipModel) {
			this._lastX = e.offsetX, this._lastY = e.offsetY;
			var r = e.dataByCoordSys;
			if (r && r.length) this._showAxisTooltip(r, e);
			else if (n) {
				if (D_(n).ssrType === "legend") return;
				this._lastDataByCoordSys = null, this._cbParamsList = null;
				var i, a;
				UD(n, function(e) {
					if (e.tooltipDisabled) return i = a = null, !0;
					i || a || (D_(e).dataIndex == null ? D_(e).tooltipConfig != null && (a = e) : i = e);
				}, !0), i ? this._showSeriesItemTooltip(e, i, t) : a ? this._showComponentItemTooltip(e, a, t) : this._hide(t);
			} else this._lastDataByCoordSys = null, this._cbParamsList = null, this._hide(t);
		}
	}, t.prototype._showOrMove = function(e, t) {
		var n = e.get("showDelay");
		t = Ps(t, this), clearTimeout(this._showTimout), n > 0 ? this._showTimout = setTimeout(t, n) : t();
	}, t.prototype._showAxisTooltip = function(e, t) {
		var n = this._ecModel, r = this._tooltipModel, i = [t.offsetX, t.offsetY], a = TB([t.tooltipOption], r), o = this._renderMode, s = [], c = fE("section", {
			blocks: [],
			noHeader: !0
		}), l = [], u = new DE();
		U(e, function(e) {
			U(e.dataByAxis, function(e) {
				var t = n.getComponent(e.axisDim + "Axis", e.axisIndex), i = e.value, a = t.axis, d = a.scale.parse(i);
				if (t && i != null) {
					var f = _z(i, a, n, e.seriesDataIndices, e.valueLabelOpt), p = fE("section", {
						header: f,
						noHeader: !Ys(f),
						sortBlocks: !0,
						blocks: []
					});
					c.blocks.push(p), U(e.seriesDataIndices, function(i) {
						var a = n.getSeriesByIndex(i.seriesIndex), c = i.dataIndexInside, m = a.getDataParams(c);
						if (!(m.dataIndex < 0)) {
							m.axisDim = e.axisDim, m.axisIndex = e.axisIndex, m.axisType = e.axisType, m.axisId = e.axisId, m.axisValue = FM(t.axis, { value: d }), m.axisValueLabel = f, m.marker = u.makeTooltipMarker("item", aC(m.color), o);
							var h = OT(a.formatTooltip(c, !0, null)), g = h.frag;
							if (g) {
								var _ = TB([a], r).get("valueFormatter");
								p.blocks.push(_ ? H({ valueFormatter: _ }, g) : g);
							}
							h.text && l.push(h.text), s.push(m);
						}
					});
				}
			});
		}), c.blocks.reverse(), l.reverse();
		var d = t.position, f = vE(c, u, o, a.get("order"), n.get("useUTC"), a.get("textStyle"));
		f && l.unshift(f);
		var p = o === "richText" ? "\n\n" : "<br/>", m = l.join(p);
		this._showOrMove(a, function() {
			this._updateContentNotChangedOnAxis(e, s) ? this._updatePosition(a, d, i[0], i[1], this._tooltipContent, s) : this._showTooltipContent(a, m, s, Math.random() + "", i[0], i[1], d, null, u);
		});
	}, t.prototype._showSeriesItemTooltip = function(e, t, n) {
		var r = this._ecModel, i = D_(t), a = i.seriesIndex, o = r.getSeriesByIndex(a), s = i.dataModel || o, c = i.dataIndex, l = i.dataType, u = s.getData(l), d = this._renderMode, f = e.positionDefault, p = TB([
			u.getItemModel(c),
			s,
			o && (o.coordinateSystem || {}).model
		], this._tooltipModel, f ? { position: f } : null), m = p.get("trigger");
		if (m == null || m === "item") {
			var h = s.getDataParams(c, l), g = new DE();
			h.marker = g.makeTooltipMarker("item", aC(h.color), d);
			var _ = OT(s.formatTooltip(c, !1, l)), v = p.get("order"), y = p.get("valueFormatter"), b = _.frag, x = b ? vE(y ? H({ valueFormatter: y }, b) : b, g, d, v, r.get("useUTC"), p.get("textStyle")) : _.text, S = "item_" + s.name + "_" + c;
			this._showOrMove(p, function() {
				this._showTooltipContent(p, x, h, S, e.offsetX, e.offsetY, e.position, e.target, g);
			}), n({
				type: "showTip",
				dataIndexInside: c,
				dataIndex: u.getRawIndex(c),
				seriesIndex: a,
				from: this.uid
			});
		}
	}, t.prototype._showComponentItemTooltip = function(e, t, n) {
		var r = this._renderMode === "html", i = D_(t), a = i.tooltipConfig.option || {}, o = a.encodeHTMLContent;
		if (q(a)) {
			var s = a;
			a = {
				content: s,
				formatter: s
			}, o = !0;
		}
		o && r && a.content && (a = xs(a), a.content = Hc(a.content));
		var c = [a], l = this._ecModel.getComponent(i.componentMainType, i.componentIndex);
		l && c.push(l), c.push({ formatter: a.content });
		var u = e.positionDefault, d = TB(c, this._tooltipModel, u ? { position: u } : null), f = d.get("content"), p = Math.random() + "", m = new DE();
		this._showOrMove(d, function() {
			var n = xs(d.get("formatterParams") || {});
			this._showTooltipContent(d, f, n, p, e.offsetX, e.offsetY, e.position, t, m);
		}), n({
			type: "showTip",
			from: this.uid
		});
	}, t.prototype._showTooltipContent = function(e, t, n, r, i, a, o, s, c) {
		if (this._ticket = "", e.get("showContent") && e.get("show")) {
			var l = this._tooltipContent;
			l.setEnterable(e.get("enterable"));
			var u = e.get("formatter");
			o ||= e.get("position");
			var d = t, f = this._getNearestPoint([i, a], n, e.get("trigger"), e.get("borderColor"), e.get("defaultBorderColor", !0)).color;
			if (u) {
				if (q(u)) {
					var p = e.ecModel.get("useUTC"), m = G(n) ? n[0] : n, h = m && m.axisType && m.axisType.indexOf("time") >= 0;
					d = u, h && (d = NS(m.axisValue, d, p)), d = rC(d, n, !0);
				} else if (K(u)) {
					var g = Ps(function(t, r) {
						t === this._ticket && (l.setContent(r, c, e, f, o), this._updatePosition(e, o, i, a, l, n, s));
					}, this);
					this._ticket = r, d = u(n, r, g);
				} else d = u;
			}
			l.setContent(d, c, e, f, o), l.show(e, f), this._updatePosition(e, o, i, a, l, n, s);
		}
	}, t.prototype._getNearestPoint = function(e, t, n, r, i) {
		if (n === "axis" || G(t)) return { color: r || i };
		if (!G(t)) return { color: r || t.color || t.borderColor };
	}, t.prototype._updatePosition = function(e, t, n, r, i, a, o) {
		var s = this._api.getWidth(), c = this._api.getHeight();
		t ||= e.get("position");
		var l = i.getSize(), u = e.get("align"), d = e.get("verticalAlign"), f = o && o.getBoundingRect().clone();
		if (o && f.applyTransform(o.transform), K(t) && (t = t([n, r], a, i.el, f, {
			viewSize: [s, c],
			contentSize: l.slice()
		})), G(t)) n = _p(t[0], s), r = _p(t[1], c);
		else if (J(t)) {
			var p = t;
			p.width = l[0], p.height = l[1];
			var m = wC(p, {
				width: s,
				height: c
			});
			n = m.x, r = m.y, u = null, d = null;
		} else if (q(t) && o) {
			var h = kB(t, f, l, e.get("borderWidth"));
			n = h[0], r = h[1];
		} else {
			var h = DB(n, r, i, s, c, u ? null : 20, d ? null : 20);
			n = h[0], r = h[1];
		}
		if (u && (n -= AB(u) ? l[0] / 2 : u === "right" ? l[0] : 0), d && (r -= AB(d) ? l[1] / 2 : d === "bottom" ? l[1] : 0), nB(e)) {
			var h = OB(n, r, i, s, c);
			n = h[0], r = h[1];
		}
		i.moveTo(n, r);
	}, t.prototype._updateContentNotChangedOnAxis = function(e, t) {
		var n = this._lastDataByCoordSys, r = this._cbParamsList, i = !!n && n.length === e.length;
		return i && U(n, function(n, a) {
			var o = n.dataByAxis || [], s = (e[a] || {}).dataByAxis || [];
			i &&= o.length === s.length, i && U(o, function(e, n) {
				var a = s[n] || {}, o = e.seriesDataIndices || [], c = a.seriesDataIndices || [];
				i = i && e.value === a.value && e.axisType === a.axisType && e.axisId === a.axisId && o.length === c.length, i && U(o, function(e, t) {
					var n = c[t];
					i = i && e.seriesIndex === n.seriesIndex && e.dataIndex === n.dataIndex;
				}), r && U(e.seriesDataIndices, function(e) {
					var n = e.seriesIndex, a = t[n], o = r[n];
					a && o && o.data !== a.data && (i = !1);
				});
			});
		}), this._lastDataByCoordSys = e, this._cbParamsList = t, !!i;
	}, t.prototype._hide = function(e) {
		this._lastDataByCoordSys = null, this._cbParamsList = null, e({
			type: "hideTip",
			from: this.uid
		});
	}, t.prototype.dispose = function(e, t) {
		!Zo.node && t.getDom() && (nD(this, "_updatePosition"), this._tooltipContent.dispose(), Lz("itemTooltip", t), this._tooltipContent = null, this._tooltipModel = null, this._lastDataByCoordSys = null, this._cbParamsList = null);
	}, t.type = "tooltip", t;
}(VE);
function TB(e, t, n) {
	var r = t.ecModel, i;
	n ? (i = new Kx(n, r, r), i = new Kx(t.option, i, r)) : i = t;
	for (var a = e.length - 1; a >= 0; a--) {
		var o = e[a];
		o && (o instanceof Kx && (o = o.get("tooltip", !0)), q(o) && (o = { formatter: o }), o && (i = new Kx(o, i, r)));
	}
	return i;
}
function EB(e, t) {
	return e.dispatchAction || Ps(t.dispatchAction, t);
}
function DB(e, t, n, r, i, a, o) {
	var s = n.getSize(), c = s[0], l = s[1];
	return a != null && (e + c + a + 2 > r ? e -= c + a : e += a), o != null && (t + l + o > i ? t -= l + o : t += o), [e, t];
}
function OB(e, t, n, r, i) {
	var a = n.getSize(), o = a[0], s = a[1];
	return e = Math.min(e + o, r) - o, t = Math.min(t + s, i) - s, e = Math.max(e, 0), t = Math.max(t, 0), [e, t];
}
function kB(e, t, n, r) {
	var i = n[0], a = n[1], o = Math.ceil(Math.SQRT2 * r) + 8, s = 0, c = 0, l = t.width, u = t.height;
	switch (e) {
		case "inside":
			s = t.x + l / 2 - i / 2, c = t.y + u / 2 - a / 2;
			break;
		case "top":
			s = t.x + l / 2 - i / 2, c = t.y - a - o;
			break;
		case "bottom":
			s = t.x + l / 2 - i / 2, c = t.y + u + o;
			break;
		case "left":
			s = t.x - i - o, c = t.y + u / 2 - a / 2;
			break;
		case "right": s = t.x + l + o, c = t.y + u / 2 - a / 2;
	}
	return [s, c];
}
function AB(e) {
	return e === "center" || e === "middle";
}
function jB(e, t, n) {
	var r = bm(e).queryOptionMap, i = r.keys()[0];
	if (i && i !== "series") {
		var a = Sm(t, i, r.get(i), {
			useDefault: !1,
			enableAll: !1,
			enableNone: !1
		}).models[0];
		if (a) {
			var o = n.getViewOfComponentModel(a), s;
			if (o.group.traverse(function(t) {
				var n = D_(t).tooltipConfig;
				if (n && n.name === e.name) return s = t, !0;
			}), s) return {
				componentMainType: i,
				componentIndex: a.componentIndex,
				el: s
			};
		}
	}
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/tooltip/install.js
function MB(e) {
	BN(Qz), e.registerComponentModel(tB), e.registerComponentView(wB), e.registerAction({
		type: "showTip",
		event: "showTip",
		update: "tooltip:manuallyShowTip"
	}, sc), e.registerAction({
		type: "hideTip",
		event: "hideTip",
		update: "tooltip:manuallyHideTip"
	}, sc);
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/title/install.js
var NB = function(e) {
	V(t, e);
	function t() {
		var n = e !== null && e.apply(this, arguments) || this;
		return n.type = t.type, n.layoutMode = {
			type: "box",
			ignoreSize: !0
		}, n;
	}
	return t.type = "title", t.defaultOption = {
		z: 6,
		show: !0,
		text: "",
		target: "blank",
		subtext: "",
		subtarget: "blank",
		left: "center",
		top: Q.size.m,
		backgroundColor: Q.color.transparent,
		borderColor: Q.color.primary,
		borderWidth: 0,
		padding: 5,
		itemGap: 10,
		textStyle: {
			fontSize: 18,
			fontWeight: "bold",
			color: Q.color.primary
		},
		subtextStyle: {
			fontSize: 12,
			color: Q.color.quaternary
		}
	}, t;
}(MC), PB = function(e) {
	V(t, e);
	function t() {
		var n = e !== null && e.apply(this, arguments) || this;
		return n.type = t.type, n;
	}
	return t.prototype.render = function(e, t, n) {
		if (this.group.removeAll(), e.get("show")) {
			var r = this.group, i = e.getModel("textStyle"), a = e.getModel("subtextStyle"), o = e.get("textAlign"), s = Y(e.get("textBaseline"), e.get("textVerticalAlign")), c = new p_({
				style: Cx(i, {
					text: e.get("text"),
					fill: i.getTextColor()
				}, { disableBox: !0 }),
				z2: 10
			}), l = c.getBoundingRect(), u = e.get("subtext"), d = new p_({
				style: Cx(a, {
					text: u,
					fill: a.getTextColor(),
					y: l.height + e.get("itemGap"),
					verticalAlign: "top"
				}, { disableBox: !0 }),
				z2: 10
			}), f = e.get("link"), p = e.get("sublink"), m = e.get("triggerEvent", !0);
			c.silent = !f && !m, d.silent = !p && !m, f && c.on("click", function() {
				oC(f, "_" + e.get("target"));
			}), p && d.on("click", function() {
				oC(p, "_" + e.get("subtarget"));
			}), D_(c).eventData = D_(d).eventData = m ? {
				componentType: "title",
				componentIndex: e.componentIndex
			} : null, r.add(c), u && r.add(d);
			var h = r.getBoundingRect(), g = e.getBoxLayoutParams();
			g.width = h.width, g.height = h.height;
			var _ = wC(g, EC(e, n).refContainer, e.get("padding"));
			o || (o = e.get("left") || e.get("right"), o === "middle" && (o = "center"), o === "right" ? _.x += _.width : o === "center" && (_.x += _.width / 2)), s || (s = e.get("top") || e.get("bottom"), s === "center" && (s = "middle"), s === "bottom" ? _.y += _.height : s === "middle" && (_.y += _.height / 2), s ||= "top"), r.x = _.x, r.y = _.y, r.markRedraw();
			var v = {
				align: o,
				verticalAlign: s
			};
			c.setStyle(v), d.setStyle(v), h = r.getBoundingRect();
			var y = _.margin, b = e.getItemStyle(["color", "opacity"]);
			b.fill = e.get("backgroundColor");
			var x = new c_({
				shape: {
					x: h.x - y[3],
					y: h.y - y[0],
					width: h.width + y[1] + y[3],
					height: h.height + y[0] + y[2],
					r: e.get("borderRadius")
				},
				style: b,
				subPixelOptimize: !0,
				silent: !0
			});
			r.add(x);
		}
	}, t.type = "title", t;
}(VE);
function FB(e) {
	e.registerComponentModel(NB), e.registerComponentView(PB);
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/legend/LegendModel.js
var IB = function(e, t) {
	if (t === "all") return {
		type: "all",
		title: e.getLocaleModel().get([
			"legend",
			"selector",
			"all"
		])
	};
	if (t === "inverse") return {
		type: "inverse",
		title: e.getLocaleModel().get([
			"legend",
			"selector",
			"inverse"
		])
	};
}, LB = function(e) {
	V(t, e);
	function t() {
		var n = e !== null && e.apply(this, arguments) || this;
		return n.type = t.type, n.layoutMode = {
			type: "box",
			ignoreSize: !0
		}, n;
	}
	return t.prototype.init = function(e, t, n) {
		this.mergeDefaultAndTheme(e, n), e.selected = e.selected || {}, this._updateSelector(e);
	}, t.prototype.mergeOption = function(t, n) {
		e.prototype.mergeOption.call(this, t, n), this._updateSelector(t);
	}, t.prototype._updateSelector = function(e) {
		var t = e.selector, n = this.ecModel;
		t === !0 && (t = e.selector = ["all", "inverse"]), G(t) && U(t, function(e, r) {
			q(e) && (e = { type: e }), t[r] = Ss(e, IB(n, e.type));
		});
	}, t.prototype.optionUpdated = function() {
		this._updateData(this.ecModel);
		var e = this._data;
		if (e[0] && this.get("selectedMode") === "single") {
			for (var t = !1, n = 0; n < e.length; n++) {
				var r = e[n].get("name");
				if (this.isSelected(r)) {
					this.select(r), t = !0;
					break;
				}
			}
			!t && this.select(e[0].get("name"));
		}
	}, t.prototype._updateData = function(e) {
		var t = [], n = [];
		e.eachRawSeries(function(r) {
			var i = r.name;
			n.push(i);
			var a;
			if (r.legendVisualProvider) {
				var o = r.legendVisualProvider.getAllNames();
				e.isSeriesFiltered(r) || (n = n.concat(o)), o.length ? t = t.concat(o) : a = !0;
			} else a = !0;
			a && fm(r) && t.push(r.name);
		}), this._availableNames = n;
		var r = this.get("data") || t, i = X(), a = W(r, function(e) {
			return (q(e) || Ls(e)) && (e = { name: e }), i.get(e.name) ? null : (i.set(e.name, !0), new Kx(e, this, this.ecModel));
		}, this);
		this._data = As(a, function(e) {
			return !!e;
		});
	}, t.prototype.getData = function() {
		return this._data;
	}, t.prototype.select = function(e) {
		var t = this.option.selected;
		if (this.get("selectedMode") === "single") {
			var n = this._data;
			U(n, function(e) {
				t[e.get("name")] = !1;
			});
		}
		t[e] = !0;
	}, t.prototype.unSelect = function(e) {
		this.get("selectedMode") !== "single" && (this.option.selected[e] = !1);
	}, t.prototype.toggleSelected = function(e) {
		var t = this.option.selected;
		t.hasOwnProperty(e) || (t[e] = !0), this[t[e] ? "unSelect" : "select"](e);
	}, t.prototype.allSelect = function() {
		var e = this._data, t = this.option.selected;
		U(e, function(e) {
			t[e.get("name", !0)] = !0;
		});
	}, t.prototype.inverseSelect = function() {
		var e = this._data, t = this.option.selected;
		U(e, function(e) {
			var n = e.get("name", !0);
			t.hasOwnProperty(n) || (t[n] = !0), t[n] = !t[n];
		});
	}, t.prototype.isSelected = function(e) {
		var t = this.option.selected;
		return !(t.hasOwnProperty(e) && !t[e]) && Ts(this._availableNames, e) >= 0;
	}, t.prototype.getOrient = function() {
		return this.get("orient") === "vertical" ? {
			index: 1,
			name: "vertical"
		} : {
			index: 0,
			name: "horizontal"
		};
	}, t.type = "legend.plain", t.dependencies = ["series"], t.defaultOption = {
		z: 4,
		show: !0,
		orient: "horizontal",
		left: "center",
		bottom: Q.size.m,
		align: "auto",
		backgroundColor: Q.color.transparent,
		borderColor: Q.color.border,
		borderRadius: 0,
		borderWidth: 0,
		padding: 5,
		itemGap: 8,
		itemWidth: 25,
		itemHeight: 14,
		symbolRotate: "inherit",
		symbolKeepAspect: !0,
		inactiveColor: Q.color.disabled,
		inactiveBorderColor: Q.color.disabled,
		inactiveBorderWidth: "auto",
		itemStyle: {
			color: "inherit",
			opacity: "inherit",
			borderColor: "inherit",
			borderWidth: "auto",
			borderCap: "inherit",
			borderJoin: "inherit",
			borderDashOffset: "inherit",
			borderMiterLimit: "inherit"
		},
		lineStyle: {
			width: "auto",
			color: "inherit",
			inactiveColor: Q.color.disabled,
			inactiveWidth: 2,
			opacity: "inherit",
			type: "inherit",
			cap: "inherit",
			join: "inherit",
			dashOffset: "inherit",
			miterLimit: "inherit"
		},
		textStyle: { color: Q.color.secondary },
		selectedMode: !0,
		selector: !1,
		selectorLabel: {
			show: !0,
			borderRadius: 10,
			padding: [
				3,
				5,
				3,
				5
			],
			fontSize: 12,
			fontFamily: "sans-serif",
			color: Q.color.tertiary,
			borderWidth: 1,
			borderColor: Q.color.border
		},
		emphasis: { selectorLabel: {
			show: !0,
			color: Q.color.quaternary
		} },
		selectorPosition: "auto",
		selectorItemGap: 7,
		selectorButtonGap: 10,
		tooltip: { show: !1 },
		triggerEvent: !1
	}, t;
}(MC), RB = Fs, zB = U, BB = Jf, VB = function(e) {
	V(t, e);
	function t() {
		var n = e !== null && e.apply(this, arguments) || this;
		return n.type = t.type, n.newlineDisabled = !1, n;
	}
	return t.prototype.init = function() {
		this.group.add(this._contentGroup = new BB()), this.group.add(this._selectorGroup = new BB()), this._isFirstRender = !0;
	}, t.prototype.getContentGroup = function() {
		return this._contentGroup;
	}, t.prototype.getSelectorGroup = function() {
		return this._selectorGroup;
	}, t.prototype.render = function(e, t, n) {
		var r = this._isFirstRender;
		if (this._isFirstRender = !1, this.resetInner(), e.get("show", !0)) {
			var i = e.get("align"), a = e.get("orient");
			i && i !== "auto" || (i = e.get("left") === "right" && a === "vertical" ? "right" : "left");
			var o = e.get("selector", !0), s = e.get("selectorPosition", !0);
			o && (!s || s === "auto") && (s = a === "horizontal" ? "end" : "start"), this.renderInner(i, e, t, n, o, a, s);
			var c = EC(e, n).refContainer, l = e.getBoxLayoutParams(), u = e.get("padding"), d = wC(l, c, u), f = this.layoutInner(e, i, d, r, o, s), p = wC(ws({
				width: f.width,
				height: f.height
			}, l), c, u);
			this.group.x = p.x - f.x, this.group.y = p.y - f.y, this.group.markRedraw(), this.group.add(this._backgroundEl = eB(f, e));
		}
	}, t.prototype.resetInner = function() {
		this.getContentGroup().removeAll(), this._backgroundEl && this.group.remove(this._backgroundEl), this.getSelectorGroup().removeAll();
	}, t.prototype.renderInner = function(e, t, n, r, i, a, o) {
		var s = this.getContentGroup(), c = X(), l = t.get("selectedMode"), u = t.get("triggerEvent"), d = [];
		n.eachRawSeries(function(e) {
			!e.get("legendHoverLink") && d.push(e.id);
		}), zB(t.getData(), function(i, a) {
			var o = this, f = i.get("name");
			if (!this.newlineDisabled && (f === "" || f === "\n")) {
				var p = new BB();
				p.newline = !0, s.add(p);
			} else {
				var m = n.getSeriesByName(f)[0];
				if (!c.get(f)) {
					if (m) {
						var h = m.getData(), g = h.getVisual("legendLineStyle") || {}, _ = h.getVisual("legendIcon"), v = h.getVisual("style"), y = this._createItem(m, f, a, i, t, e, g, v, _, l, r);
						y.on("click", RB(WB, f, null, r, d)).on("mouseover", RB(GB, m.name, null, r, d)).on("mouseout", RB(KB, m.name, null, r, d)), n.ssr && y.eachChild(function(e) {
							var t = D_(e);
							t.seriesIndex = m.seriesIndex, t.dataIndex = a, t.ssrType = "legend";
						}), u && y.eachChild(function(e) {
							o.packEventData(e, t, m, a, f);
						}), c.set(f, !0);
					} else n.eachRawSeries(function(o) {
						var s = this;
						if (!c.get(f) && o.legendVisualProvider) {
							var p = o.legendVisualProvider;
							if (!p.containName(f)) return;
							var m = p.indexOfName(f), h = p.getItemVisual(m, "style"), g = p.getItemVisual(m, "legendIcon"), _ = Zu(h.fill);
							_ && _[3] === 0 && (_[3] = .2, h = H(H({}, h), { fill: rd(_, "rgba") }));
							var v = this._createItem(o, f, a, i, t, e, {}, h, g, l, r);
							v.on("click", RB(WB, null, f, r, d)).on("mouseover", RB(GB, null, f, r, d)).on("mouseout", RB(KB, null, f, r, d)), n.ssr && v.eachChild(function(e) {
								var t = D_(e);
								t.seriesIndex = o.seriesIndex, t.dataIndex = a, t.ssrType = "legend";
							}), u && v.eachChild(function(e) {
								s.packEventData(e, t, o, a, f);
							}), c.set(f, !0);
						}
					}, this);
				}
			}
		}, this), i && this._createSelector(i, t, r, a, o);
	}, t.prototype.packEventData = function(e, t, n, r, i) {
		var a = {
			componentType: "legend",
			componentIndex: t.componentIndex,
			dataIndex: r,
			value: i,
			seriesIndex: n.seriesIndex
		};
		D_(e).eventData = a;
	}, t.prototype._createSelector = function(e, t, n, r, i) {
		var a = this.getSelectorGroup();
		zB(e, function(e) {
			var r = e.type, i = new p_({
				style: {
					x: 0,
					y: 0,
					align: "center",
					verticalAlign: "middle"
				},
				onclick: function() {
					n.dispatchAction({
						type: r === "all" ? "legendAllSelect" : "legendInverseSelect",
						legendId: t.id
					});
				}
			});
			a.add(i), xx(i, {
				normal: t.getModel("selectorLabel"),
				emphasis: t.getModel(["emphasis", "selectorLabel"])
			}, { defaultText: e.title }), Pv(i);
		});
	}, t.prototype._createItem = function(e, t, n, r, i, a, o, s, c, l, u) {
		var d = e.visualDrawType, f = i.get("itemWidth"), p = i.get("itemHeight"), m = i.isSelected(t), h = r.get("symbolRotate"), g = r.get("symbolKeepAspect"), _ = r.get("icon");
		c = _ || c || "roundRect";
		var v = HB(c, r, o, s, d, m, u), y = new BB(), b = r.getModel("textStyle");
		if (K(e.getLegendIcon) && (!_ || _ === "inherit")) y.add(e.getLegendIcon({
			itemWidth: f,
			itemHeight: p,
			icon: c,
			iconRotate: h,
			itemStyle: v.itemStyle,
			lineStyle: v.lineStyle,
			symbolKeepAspect: g
		}));
		else {
			var x = _ === "inherit" && e.getData().getVisual("symbol") ? h === "inherit" ? e.getData().getVisual("symbolRotate") : h : 0;
			y.add(UB({
				itemWidth: f,
				itemHeight: p,
				icon: c,
				iconRotate: x,
				itemStyle: v.itemStyle,
				lineStyle: v.lineStyle,
				symbolKeepAspect: g
			}));
		}
		var S = a === "left" ? f + 5 : -5, C = a, w = i.get("formatter"), T = t;
		q(w) && w ? T = w.replace("{name}", t ?? "") : K(w) && (T = w(t));
		var E = m ? b.getTextColor() : r.get("inactiveColor");
		y.add(new p_({ style: Cx(b, {
			text: T,
			x: S,
			y: p / 2,
			fill: E,
			align: C,
			verticalAlign: "middle"
		}, { inheritColor: E }) }));
		var D = new c_({
			shape: y.getBoundingRect(),
			style: { fill: "transparent" }
		}), O = r.getModel("tooltip");
		return O.get("show") && rx({
			el: D,
			componentModel: i,
			itemName: t,
			itemTooltipOption: O.option
		}), y.add(D), y.eachChild(function(e) {
			e.silent = !0;
		}), D.silent = !l, this.getContentGroup().add(y), Pv(y), y.__legendDataIndex = n, y;
	}, t.prototype.layoutInner = function(e, t, n, r, i, a) {
		var o = this.getContentGroup(), s = this.getSelectorGroup();
		bC(e.get("orient"), o, e.get("itemGap"), n.width, n.height);
		var c = o.getBoundingRect(), l = [-c.x, -c.y];
		if (s.markRedraw(), o.markRedraw(), i) {
			bC("horizontal", s, e.get("selectorItemGap", !0));
			var u = s.getBoundingRect(), d = [-u.x, -u.y], f = e.get("selectorButtonGap", !0), p = e.getOrient().index, m = p === 0 ? "width" : "height", h = p === 0 ? "height" : "width", g = p === 0 ? "y" : "x";
			a === "end" ? d[p] += c[m] + f : l[p] += u[m] + f, d[1 - p] += c[h] / 2 - u[h] / 2, s.x = d[0], s.y = d[1], o.x = l[0], o.y = l[1];
			var _ = {
				x: 0,
				y: 0
			};
			return _[m] = c[m] + f + u[m], _[h] = Math.max(c[h], u[h]), _[g] = Math.min(0, u[g] + d[1 - p]), _;
		}
		return o.x = l[0], o.y = l[1], this.group.getBoundingRect();
	}, t.prototype.remove = function() {
		this.getContentGroup().removeAll(), this._isFirstRender = !0;
	}, t.type = "legend.plain", t;
}(VE);
function HB(e, t, n, r, i, a, o) {
	function s(e, t) {
		e.lineWidth === "auto" && (e.lineWidth = t.lineWidth > 0 ? 2 : 0), zB(e, function(n, r) {
			e[r] === "inherit" && (e[r] = t[r]);
		});
	}
	var c = t.getModel("itemStyle"), l = c.getItemStyle(), u = e.lastIndexOf("empty", 0) === 0 ? "fill" : "stroke", d = c.getShallow("decal");
	l.decal = !d || d === "inherit" ? r.decal : $O(d, o), l.fill === "inherit" && (l.fill = r[i]), l.stroke === "inherit" && (l.stroke = r[u]), l.opacity === "inherit" && (l.opacity = (i === "fill" ? r : n).opacity), s(l, r);
	var f = t.getModel("lineStyle"), p = f.getLineStyle();
	if (s(p, n), l.fill === "auto" && (l.fill = r.fill), l.stroke === "auto" && (l.stroke = r.fill), p.stroke === "auto" && (p.stroke = r.fill), !a) {
		var m = t.get("inactiveBorderWidth"), h = l[u];
		l.lineWidth = m === "auto" ? r.lineWidth > 0 && h ? 2 : 0 : l.lineWidth, l.fill = t.get("inactiveColor"), l.stroke = t.get("inactiveBorderColor"), p.stroke = f.get("inactiveColor"), p.lineWidth = f.get("inactiveWidth");
	}
	return {
		itemStyle: l,
		lineStyle: p
	};
}
function UB(e) {
	var t = e.icon || "roundRect", n = uO(t, 0, 0, e.itemWidth, e.itemHeight, e.itemStyle.fill, e.symbolKeepAspect);
	return n.setStyle(e.itemStyle), n.rotation = (e.iconRotate || 0) * Math.PI / 180, n.setOrigin([e.itemWidth / 2, e.itemHeight / 2]), t.indexOf("empty") > -1 && (n.style.stroke = n.style.fill, n.style.fill = Q.color.neutral00, n.style.lineWidth = 2), n;
}
function WB(e, t, n, r) {
	KB(e, t, n, r), n.dispatchAction({
		type: "legendToggleSelect",
		name: e ?? t
	}), GB(e, t, n, r);
}
function GB(e, t, n, r) {
	n.usingTHL() || n.dispatchAction({
		type: "highlight",
		seriesName: e,
		name: t,
		excludeSeriesId: r
	});
}
function KB(e, t, n, r) {
	n.usingTHL() || n.dispatchAction({
		type: "downplay",
		seriesName: e,
		name: t,
		excludeSeriesId: r
	});
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/legend/legendAction.js
function qB(e, t, n) {
	var r = e === "allSelect" || e === "inverseSelect", i = {}, a = [];
	n.eachComponent({
		mainType: "legend",
		query: t
	}, function(n) {
		r ? n[e]() : n[e](t.name), JB(n, i), a.push(n.componentIndex);
	});
	var o = {};
	return n.eachComponent("legend", function(e) {
		U(i, function(t, n) {
			e[t ? "select" : "unSelect"](n);
		}), JB(e, o);
	}), r ? {
		selected: o,
		legendIndex: a
	} : {
		name: t.name,
		selected: o
	};
}
function JB(e, t) {
	var n = t || {};
	return U(e.getData(), function(t) {
		var r = t.get("name");
		if (r !== "\n" && r !== "") {
			var i = e.isSelected(r);
			n[r] = oc(n, r) ? n[r] && i : i;
		}
	}), n;
}
function YB(e) {
	e.registerAction("legendToggleSelect", "legendselectchanged", Fs(qB, "toggleSelected")), e.registerAction("legendAllSelect", "legendselectall", Fs(qB, "allSelect")), e.registerAction("legendInverseSelect", "legendinverseselect", Fs(qB, "inverseSelect")), e.registerAction("legendSelect", "legendselected", Fs(qB, "select")), e.registerAction("legendUnSelect", "legendunselected", Fs(qB, "unSelect"));
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/legend/legendFilter.js
var XB = Gm(ZB);
function ZB(e) {
	var t = e.findComponents({ mainType: "legend" });
	t && t.length && e.filterSeries(function(e) {
		for (var n = 0; n < t.length; n++) if (!t[n].isSelected(e.name)) return !1;
		return !0;
	});
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/legend/installLegendPlain.js
function QB(e) {
	e.registerComponentModel(LB), e.registerComponentView(VB), e.registerProcessor(e.PRIORITY.PROCESSOR.SERIES_FILTER, XB), e.registerSubTypeDefaulter("legend", function() {
		return "plain";
	}), YB(e);
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/legend/ScrollableLegendModel.js
var $B = function(e) {
	V(t, e);
	function t() {
		var n = e !== null && e.apply(this, arguments) || this;
		return n.type = t.type, n;
	}
	return t.prototype.setScrollDataIndex = function(e) {
		this.option.scrollDataIndex = e;
	}, t.prototype.init = function(t, n, r) {
		var i = kC(t);
		e.prototype.init.call(this, t, n, r), eV(this, t, i);
	}, t.prototype.mergeOption = function(t, n) {
		e.prototype.mergeOption.call(this, t, n), eV(this, this.option, t);
	}, t.type = "legend.scroll", t.defaultOption = Zx(LB.defaultOption, {
		scrollDataIndex: 0,
		pageButtonItemGap: 5,
		pageButtonGap: null,
		pageButtonPosition: "end",
		pageFormatter: "{current}/{total}",
		pageIcons: {
			horizontal: ["M0,0L12,-10L12,10z", "M0,0L-12,-10L-12,10z"],
			vertical: ["M0,0L20,0L10,-20z", "M0,0L20,0L10,20z"]
		},
		pageIconColor: Q.color.accent50,
		pageIconInactiveColor: Q.color.accent10,
		pageIconSize: 15,
		pageTextStyle: { color: Q.color.tertiary },
		animationDurationUpdate: 800
	}), t;
}(LB);
function eV(e, t, n) {
	var r = e.getOrient(), i = [1, 1];
	i[r.index] = 0, OC(t, n, {
		type: "box",
		ignoreSize: !!i
	});
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/legend/ScrollableLegendView.js
var tV = Jf, nV = ["width", "height"], rV = ["x", "y"], iV = function(e) {
	V(t, e);
	function t() {
		var n = e !== null && e.apply(this, arguments) || this;
		return n.type = t.type, n.newlineDisabled = !0, n._currentIndex = 0, n;
	}
	return t.prototype.init = function() {
		e.prototype.init.call(this), this.group.add(this._containerGroup = new tV()), this._containerGroup.add(this.getContentGroup()), this.group.add(this._controllerGroup = new tV());
	}, t.prototype.resetInner = function() {
		e.prototype.resetInner.call(this), this._controllerGroup.removeAll(), this._containerGroup.removeClipPath(), this._containerGroup.__rectSize = null;
	}, t.prototype.renderInner = function(t, n, r, i, a, o, s) {
		var c = this;
		e.prototype.renderInner.call(this, t, n, r, i, a, o, s);
		var l = this._controllerGroup, u = n.get("pageIconSize", !0), d = G(u) ? u : [u, u];
		p("pagePrev", 0);
		var f = n.getModel("pageTextStyle");
		l.add(new p_({
			name: "pageText",
			style: {
				text: "xx/xx",
				fill: f.getTextColor(),
				font: f.getFont(),
				verticalAlign: "middle",
				align: "center"
			},
			silent: !0
		})), p("pageNext", 1);
		function p(e, t) {
			var r = e + "DataIndex", a = Yb(n.get("pageIcons", !0)[n.getOrient().name][t], { onclick: Ps(c._pageGo, c, r, n, i) }, {
				x: -d[0] / 2,
				y: -d[1] / 2,
				width: d[0],
				height: d[1]
			});
			a.name = e, l.add(a);
		}
	}, t.prototype.layoutInner = function(e, t, n, r, i, a) {
		var o = this.getSelectorGroup(), s = e.getOrient().index, c = nV[s], l = rV[s], u = nV[1 - s], d = rV[1 - s];
		i && bC("horizontal", o, e.get("selectorItemGap", !0));
		var f = e.get("selectorButtonGap", !0), p = o.getBoundingRect(), m = [-p.x, -p.y], h = xs(n);
		i && (h[c] = n[c] - p[c] - f);
		var g = this._layoutContentAndController(e, r, h, s, c, u, d, l);
		if (i) {
			if (a === "end") m[s] += g[c] + f;
			else {
				var _ = p[c] + f;
				m[s] -= _, g[l] -= _;
			}
			g[c] += p[c] + f, m[1 - s] += g[d] + g[u] / 2 - p[u] / 2, g[u] = Math.max(g[u], p[u]), g[d] = Math.min(g[d], p[d] + m[1 - s]), o.x = m[0], o.y = m[1], o.markRedraw();
		}
		return g;
	}, t.prototype._layoutContentAndController = function(e, t, n, r, i, a, o, s) {
		var c = this.getContentGroup(), l = this._containerGroup, u = this._controllerGroup;
		bC(e.get("orient"), c, e.get("itemGap"), r ? n.width : null, r ? null : n.height), bC("horizontal", u, e.get("pageButtonItemGap", !0));
		var d = c.getBoundingRect(), f = u.getBoundingRect(), p = this._showController = d[i] > n[i], m = [-d.x, -d.y];
		t || (m[r] = c[s]);
		var h = [0, 0], g = [-f.x, -f.y], _ = Y(e.get("pageButtonGap", !0), e.get("itemGap", !0));
		p && (e.get("pageButtonPosition", !0) === "end" ? g[r] += n[i] - f[i] : h[r] += f[i] + _), g[1 - r] += d[a] / 2 - f[a] / 2, c.setPosition(m), l.setPosition(h), u.setPosition(g);
		var v = {
			x: 0,
			y: 0
		};
		if (v[i] = p ? n[i] : d[i], v[a] = Math.max(d[a], f[a]), v[o] = Math.min(0, f[o] + g[1 - r]), l.__rectSize = n[i], p) {
			var y = {
				x: 0,
				y: 0
			};
			y[i] = Math.max(n[i] - f[i] - _, 0), y[a] = v[a], l.setClipPath(new c_({ shape: y })), l.__rectSize = y[i];
		} else u.eachChild(function(e) {
			e.attr({
				invisible: !0,
				silent: !0
			});
		});
		var b = this._getPageInfo(e);
		return b.pageIndex != null && _b(c, {
			x: b.contentPosition[0],
			y: b.contentPosition[1]
		}, p ? e : null), this._updatePageInfoView(e, b), v;
	}, t.prototype._pageGo = function(e, t, n) {
		var r = this._getPageInfo(t)[e];
		r != null && n.dispatchAction({
			type: "legendScroll",
			scrollDataIndex: r,
			legendId: t.id
		});
	}, t.prototype._updatePageInfoView = function(e, t) {
		var n = this._controllerGroup;
		U(["pagePrev", "pageNext"], function(r) {
			var i = t[r + "DataIndex"] != null, a = n.childOfName(r);
			a && (a.setStyle("fill", i ? e.get("pageIconColor", !0) : e.get("pageIconInactiveColor", !0)), a.cursor = i ? "pointer" : "default");
		});
		var r = n.childOfName("pageText"), i = e.get("pageFormatter"), a = t.pageIndex, o = a == null ? 0 : a + 1, s = t.pageCount;
		r && i && r.setStyle("text", q(i) ? i.replace("{current}", o == null ? "" : o + "").replace("{total}", s == null ? "" : s + "") : i({
			current: o,
			total: s
		}));
	}, t.prototype._getPageInfo = function(e) {
		var t = e.get("scrollDataIndex", !0), n = this.getContentGroup(), r = this._containerGroup.__rectSize, i = e.getOrient().index, a = nV[i], o = rV[i], s = this._findTargetItemIndex(t), c = n.children(), l = c[s], u = c.length, d = +!!u, f = {
			contentPosition: [n.x, n.y],
			pageCount: d,
			pageIndex: d - 1,
			pagePrevDataIndex: null,
			pageNextDataIndex: null
		};
		if (!l) return f;
		var p = v(l);
		f.contentPosition[i] = -p.s;
		for (var m = s + 1, h = p, g = p, _ = null; m <= u; ++m) _ = v(c[m]), (!_ && g.e > h.s + r || _ && !y(_, h.s)) && (h = g.i > h.i ? g : _, h && (f.pageNextDataIndex ??= h.i, ++f.pageCount)), g = _;
		for (var m = s - 1, h = p, g = p, _ = null; m >= -1; --m) _ = v(c[m]), (!_ || !y(g, _.s)) && h.i < g.i && (g = h, f.pagePrevDataIndex ??= h.i, ++f.pageCount, ++f.pageIndex), h = _;
		return f;
		function v(e) {
			if (e) {
				var t = e.getBoundingRect(), n = t[o] + e[o];
				return {
					s: n,
					e: n + t[a],
					i: e.__legendDataIndex
				};
			}
		}
		function y(e, t) {
			return e.e >= t && e.s <= t + r;
		}
	}, t.prototype._findTargetItemIndex = function(e) {
		if (!this._showController) return 0;
		var t, n = this.getContentGroup(), r;
		return n.eachChild(function(n, i) {
			var a = n.__legendDataIndex;
			r == null && a != null && (r = i), a === e && (t = i);
		}), t ?? r;
	}, t.type = "legend.scroll", t;
}(VB);
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/legend/scrollableLegendAction.js
function aV(e) {
	e.registerAction("legendScroll", "legendscroll", function(e, t) {
		var n = e.scrollDataIndex;
		n != null && t.eachComponent({
			mainType: "legend",
			subType: "scroll",
			query: e
		}, function(e) {
			e.setScrollDataIndex(n);
		});
	});
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/legend/installLegendScroll.js
function oV(e) {
	BN(QB), e.registerComponentModel($B), e.registerComponentView(iV), aV(e);
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/legend/install.js
function sV(e) {
	BN(QB), BN(oV);
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/visual/aria.js
var cV = {
	label: { enabled: !0 },
	decal: { show: !1 }
}, lV = _m(), uV = _m(), dV = Gm(fV);
function fV(e, t) {
	var n = e.getModel("aria");
	if (!n.get("enabled")) return;
	var r = uV(e).scope || (uV(e).scope = {}), i = xs(cV);
	Ss(i.label, e.getLocaleModel().get("aria"), !1), Ss(n.option, i, !1), a(), o();
	function a() {
		if (n.getModel("decal").get("show")) {
			var t = X();
			e.eachSeries(function(e) {
				e.isColorBySeries() || (lV(e).scope = t.get(e.type) || t.set(e.type, {}));
			}), e.eachSeries(function(t) {
				if (K(t.enableAriaDecal)) {
					t.enableAriaDecal();
					return;
				}
				var n = t.getData();
				if (t.isColorBySeries()) {
					var i = nw(t.ecModel, t.name, r, e.getSeriesCount()), a = n.getVisual("decal");
					n.setVisual("decal", u(a, i));
				} else {
					var o = t.getRawData(), s = {}, c = lV(t).scope;
					n.each(function(e) {
						var t = n.getRawIndex(e);
						s[t] = e;
					});
					var l = o.count();
					o.each(function(e) {
						var r = s[e], i = o.getName(e) || e + "", a = nw(t.ecModel, i, c, l), d = n.getItemVisual(r, "decal");
						n.setItemVisual(r, "decal", u(d, a));
					});
				}
				function u(e, t) {
					var n = e ? H(H({}, t), e) : t;
					return n.dirty = !0, n;
				}
			});
		}
	}
	function o() {
		var r = t.getZr().dom;
		if (r) {
			var i = e.getLocaleModel().get("aria"), a = n.getModel("label");
			if (a.option = ws(a.option, i), a.get("enabled")) {
				if (r.setAttribute("role", "img"), a.get("description")) r.setAttribute("aria-label", a.get("description"));
				else {
					var o = e.getSeriesCount(), u = a.get(["data", "maxCount"]) || 10, d = a.get(["series", "maxCount"]) || 10, f = Math.min(o, d), p;
					if (!(o < 1)) {
						var m = c();
						p = m ? s(a.get(["general", "withTitle"]), { title: m }) : a.get(["general", "withoutTitle"]);
						var h = [], g = o > 1 ? a.get([
							"series",
							"multiple",
							"prefix"
						]) : a.get([
							"series",
							"single",
							"prefix"
						]);
						p += s(g, { seriesCount: o }), e.eachSeries(function(e, t) {
							if (t < f) {
								var n = void 0, r = e.get("name") ? "withName" : "withoutName";
								n = o > 1 ? a.get([
									"series",
									"multiple",
									r
								]) : a.get([
									"series",
									"single",
									r
								]), n = s(n, {
									seriesId: e.seriesIndex,
									seriesName: e.get("name"),
									seriesType: l(e.subType)
								});
								var i = e.getData();
								if (i.count() > u) {
									var c = a.get(["data", "partialData"]);
									n += s(c, { displayCnt: u });
								} else n += a.get(["data", "allData"]);
								for (var d = a.get([
									"data",
									"separator",
									"middle"
								]), p = a.get([
									"data",
									"separator",
									"end"
								]), m = a.get(["data", "excludeDimensionId"]), g = [], _ = 0; _ < i.count(); _++) if (_ < u) {
									var v = i.getName(_), y = m ? As(i.getValues(_), function(e, t) {
										return Ts(m, t) === -1;
									}) : i.getValues(_), b = a.get(["data", v ? "withName" : "withoutName"]);
									g.push(s(b, {
										name: v,
										value: y.join(d)
									}));
								}
								n += g.join(d) + p, h.push(n);
							}
						});
						var _ = a.getModel([
							"series",
							"multiple",
							"separator"
						]), v = _.get("middle"), y = _.get("end");
						p += h.join(v) + y, r.setAttribute("aria-label", p);
					}
				}
			}
		}
	}
	function s(e, t) {
		if (!q(e)) return e;
		var n = e;
		return U(t, function(e, t) {
			n = n.replace(RegExp("\\{\\s*" + t + "\\s*\\}", "g"), e);
		}), n;
	}
	function c() {
		var t = e.get("title");
		return t && t.length && (t = t[0]), t && t.text;
	}
	function l(t) {
		var n = e.getLocaleModel().get(["series", "typeNames"]);
		return n[t] || n.chart;
	}
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/aria/preprocessor.js
function pV(e) {
	if (e && e.aria) {
		var t = e.aria;
		t.show != null && (t.enabled = t.show), t.label = t.label || {}, U([
			"description",
			"general",
			"series",
			"data"
		], function(e) {
			t[e] != null && (t.label[e] = t[e]);
		});
	}
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/aria/install.js
function mV(e) {
	e.registerPreprocessor(pV), e.registerVisual(e.PRIORITY.VISUAL.ARIA, dV);
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/canvas/Layer.js
function hV(e, t, n) {
	var r = as.createCanvas(), i = t.getWidth(), a = t.getHeight(), o = r.style;
	return o && (o.position = "absolute", o.left = "0", o.top = "0", o.width = i + "px", o.height = a + "px", r.setAttribute("data-zr-dom-id", e)), r.width = i * n, r.height = a * n, r;
}
function gV(e) {
	return !e.__cursors.get(0);
}
function _V(e) {
	var t = e.__cursors.get(0);
	return {
		startIdx: t ? t.startIdx : 0,
		endIdx: t ? t.endIdx : 0
	};
}
var vV = function(e) {
	V(t, e);
	function t(t, n, r) {
		var i = e.call(this) || this;
		i.motionBlur = !1, i.lastFrameAlpha = .7, i.dpr = 1, i.virtual = !1, i.config = {}, i.zlevel = 0, i.zlevel2 = 0, i.maxRepaintRectCount = 5, i.__dirty = !0, i.__firstTimePaint = !0, i.__prevIdx = {
			startIdx: 0,
			endIdx: 0
		};
		var a;
		r ||= ef, typeof t == "string" ? a = hV(t, n, r) : J(t) && (a = t, t = a.id), i.id = t, i.dom = a;
		var o = a.style;
		return o && (ac(a), a.onselectstart = function() {
			return !1;
		}, o.padding = "0", o.margin = "0", o.borderWidth = "0"), i.painter = n, i.dpr = r, i;
	}
	return t.prototype.afterBrush = function() {
		this.__prevIdx = _V(this);
	}, t.prototype.initContext = function() {
		this.ctx = this.dom.getContext("2d"), this.ctx.dpr = this.dpr;
	}, t.prototype.setUnpainted = function() {
		this.__firstTimePaint = !0;
	}, t.prototype.createBackBuffer = function() {
		var e = this.dpr;
		this.domBack = hV("back-" + this.id, this.painter, e), this.ctxBack = this.domBack.getContext("2d"), e !== 1 && this.ctxBack.scale(e, e);
	}, t.prototype.createRepaintRects = function(e, t, n, r) {
		if (this.__firstTimePaint) return this.__firstTimePaint = !1, null;
		var i = [], a = this.maxRepaintRectCount, o = !1, s = new Z(0, 0, 0, 0);
		function c(e) {
			if (e.isFinite() && !e.isZero()) {
				if (i.length === 0) {
					var t = new Z(0, 0, 0, 0);
					t.copy(e), i.push(t);
				} else {
					for (var n = !1, r = Infinity, c = 0, l = 0; l < i.length; ++l) {
						var u = i[l];
						if (u.intersect(e)) {
							var d = new Z(0, 0, 0, 0);
							d.copy(u), d.union(e), i[l] = d, n = !0;
							break;
						}
						if (o) {
							s.copy(e), s.union(u);
							var f = e.width * e.height, p = u.width * u.height, m = s.width * s.height - f - p;
							m < r && (r = m, c = l);
						}
					}
					if (o && (i[c].union(e), n = !0), !n) {
						var t = new Z(0, 0, 0, 0);
						t.copy(e), i.push(t);
					}
					o ||= i.length >= a;
				}
			}
		}
		for (var l = _V(this), u = l.startIdx; u < l.endIdx; ++u) {
			var d = e[u];
			if (d) {
				var f = d.shouldBePainted(n, r, !0, !0), p = d.__isRendered && (d.__dirty & 1 || !f) ? d.getPrevPaintRect() : null;
				p && c(p);
				var m = f && (d.__dirty & 1 || !d.__isRendered) ? d.getPaintRect() : null;
				m && c(m);
			}
		}
		for (var h = this.__prevIdx, u = h.startIdx; u < h.endIdx; ++u) {
			var d = t[u], f = d && d.shouldBePainted(n, r, !0, !0);
			if (d && (!f || !d.__zr) && d.__isRendered) {
				var p = d.getPrevPaintRect();
				p && c(p);
			}
		}
		var g;
		do {
			g = !1;
			for (var u = 0; u < i.length;) if (i[u].isZero()) i.splice(u, 1);
			else {
				for (var _ = u + 1; _ < i.length;) i[u].intersect(i[_]) ? (g = !0, i[u].union(i[_]), i.splice(_, 1)) : _++;
				u++;
			}
		} while (g);
		return this._paintRects = i, i;
	}, t.prototype.debugGetPaintRects = function() {
		return (this._paintRects || []).slice();
	}, t.prototype.resize = function(e, t) {
		var n = this.dpr, r = this.dom, i = r.style, a = this.domBack;
		i && (i.width = e + "px", i.height = t + "px"), r.width = e * n, r.height = t * n, a && (a.width = e * n, a.height = t * n, n !== 1 && this.ctxBack.scale(n, n));
	}, t.prototype.clear = function(e, t, n) {
		var r = this.dom, i = this.ctx, a = r.width, o = r.height;
		t ||= this.clearColor;
		var s = this.motionBlur && !e, c = this.lastFrameAlpha, l = this.dpr, u = this;
		s && (this.domBack || this.createBackBuffer(), this.ctxBack.globalCompositeOperation = "copy", this.ctxBack.drawImage(r, 0, 0, a / l, o / l));
		var d = this.domBack;
		function f(e, n, r, a) {
			if (i.clearRect(e, n, r, a), t && t !== "transparent") {
				var o = void 0;
				Vs(t) ? (o = (t.global || t.__width === r && t.__height === a) && t.__canvasGradient || gO(i, t, {
					x: 0,
					y: 0,
					width: r,
					height: a
				}), t.__canvasGradient = o, t.__width = r, t.__height = a) : Hs(t) && (t.scaleX = t.scaleX || l, t.scaleY = t.scaleY || l, o = OO(i, t, { dirty: function() {
					u.setUnpainted(), u.painter.refresh();
				} })), i.save(), i.fillStyle = o || t, i.fillRect(e, n, r, a), i.restore();
			}
			s && (i.save(), i.globalAlpha = c, i.drawImage(d, e, n, r, a), i.restore());
		}
		!n || s ? f(0, 0, a, o) : n.length && U(n, function(e) {
			f(e.x * l, e.y * l, e.width * l, e.height * l);
		});
	}, t;
}(Oc), yV = 1e5, bV = 314159, xV = void 0, SV = 1, CV = 2;
function wV(e) {
	return e ? e.__builtin__ ? !0 : typeof e.resize == "function" && typeof e.refresh == "function" : !1;
}
function TV(e, t) {
	var n = document.createElement("div");
	return n.style.cssText = [
		"position:relative",
		"width:" + e + "px",
		"height:" + t + "px",
		"padding:0",
		"margin:0",
		"border-width:0"
	].join(";") + ";", n;
}
function EV(e, t, n, r) {
	var i = new vV(e, t, t.dpr);
	return i.zlevel = n, i.zlevel2 = r, i.__builtin__ = !0, DV(i), i;
}
function DV(e) {
	e.__cursorStack = [], e.__cursors = X();
}
function OV(e) {
	return e.startIdx = e.drawIdx = e.endIdx = e.endIdxNew = 0, e.used = !1, e.first = e.last = NaN, e.notClearIdx = -1, e;
}
function kV(e, t) {
	var n = e.__cursors, r = +t;
	return n.get(r) || (e.__cursorStack.push(r), n.set(r, OV({ key: r })));
}
function AV(e, t) {
	for (var n = e.__cursorStack, r = 0; r < n.length; r++) t(e.__cursors.get(n[r]));
}
function jV(e, t) {
	var n = e.layers;
	return n[t] || (n[t] = [
		,
		,
		,
	]);
}
function MV(e, t, n) {
	for (var r = e.layerStack, i = 0; i < r.length; i++) {
		var a = r[i].zl, o = r[i].zl2, s = e.layers[a][o];
		n && (n & NV && !s.__builtin__ || n & PV && s.__builtin__ || n & FV && s === e.hoverlayer) || t(s, a, o, i);
	}
}
var NV = 1, PV = 2, FV = 4, IV = NV | FV, LV = function() {
	function e(e, t, n, r) {
		this.type = "canvas", this._prevDisplayList = [], this._layerConfig = {}, this._needsManuallyCompositing = !1, this.type = "canvas", this._i = {
			layerStack: [],
			layers: []
		};
		var i = !e.nodeName || e.nodeName.toUpperCase() === "CANVAS";
		if (this._opts = n = H({}, n || {}), this.dpr = n.devicePixelRatio || ef, this._singleCanvas = i, this.root = e, e.style && (ac(e), e.innerHTML = ""), this.storage = t, this._prevDisplayList = [], i) {
			var a = e, o = a.width, s = a.height;
			n.width != null && (o = n.width), n.height != null && (s = n.height), this.dpr = n.devicePixelRatio || 1, a.width = o * this.dpr, a.height = s * this.dpr, this._width = o, this._height = s;
			var c = EV(a, this, bV, 0);
			c.initContext(), this._insertLayer(c, bV, 0, !0), this._domRoot = e;
		} else {
			this._width = yO(e, 0, n), this._height = yO(e, 1, n);
			var l = this._domRoot = TV(this._width, this._height);
			e.appendChild(l);
		}
	}
	return e.prototype.getType = function() {
		return "canvas";
	}, e.prototype.isSingleCanvas = function() {
		return this._singleCanvas;
	}, e.prototype.getViewportRoot = function() {
		return this._domRoot;
	}, e.prototype.getViewportRootOffset = function() {
		var e = this.getViewportRoot();
		if (e) return {
			offsetLeft: e.offsetLeft || 0,
			offsetTop: e.offsetTop || 0
		};
	}, e.prototype.refresh = function(e) {
		var t = e && !J(e) ? { paintAll: !!e } : e || {}, n = Y(t.refresh, !0), r = Y(t.refreshHover, !1);
		if (r && (this._hoverLayerDirty = CV), !n) return r && this._paintHoverList(this.storage.getDisplayList(!1)), this;
		var i = this.storage.getDisplayList(!0);
		this._updateLayerStatus(i, t.paintAll), this._redrawId = Math.random();
		var a = this._prevDisplayList;
		this._paintList(i, a, this._redrawId);
		var o = this._backgroundColor;
		return MV(this._i, function(e, t, n, r) {
			e.refresh && e.refresh(r === 0 ? o : null);
		}, PV), this._opts.useDirtyRect && (this._prevDisplayList = i.slice()), this;
	}, e.prototype._paintHoverList = function(e) {
		var t = this._i.hoverlayer, n = this._hoverLayerDirty;
		if (this._hoverLayerDirty = xV, n !== xV && (!t && n === CV && (t = this._i.hoverlayer = this._ensureLayer(yV)), t)) {
			t.clear();
			for (var r = {
				inHover: !0,
				viewWidth: this._width,
				viewHeight: this._height,
				beforeBrushParam: {}
			}, i, a = 0, o = e.length; a < o; a++) {
				var s = e[a];
				if (s.__inHover) {
					i || (i = t.ctx, i.save());
					var c = s.__hoverStyle, l = void 0;
					c && (l = s.style, s.style = c), qO(i, s, r), c && (s.style = l);
				}
			}
			i && (JO(i, r), i.restore());
		}
	}, e.prototype.getHoverLayer = function() {
		return this._ensureLayer(yV);
	}, e.prototype.paintOne = function(e, t) {
		KO(e, t);
	}, e.prototype._paintList = function(e, t, n) {
		if (this._redrawId === n) {
			var r = this._doPaintList(e, t);
			if (this._needsManuallyCompositing && this._compositeManually(), r) MV(this._i, function(e) {
				e.afterBrush && e.afterBrush();
			}, IV), this._paintHoverList(e);
			else {
				var i = this;
				au(function() {
					i._paintList(e, t, n);
				});
			}
		}
	}, e.prototype._compositeManually = function() {
		var e = this._ensureLayer(bV).ctx, t = this._domRoot.width, n = this._domRoot.height;
		e.clearRect(0, 0, t, n), MV(this._i, function(r) {
			r.virtual && e.drawImage(r.dom, 0, 0, t, n);
		}, NV);
	}, e.prototype._doPaintList = function(e, t) {
		var n = this, r = !0;
		return MV(this._i, function(i) {
			var a = !1;
			if (AV(i, function(e) {
				(e.drawIdx < e.endIdx || e.notClearIdx >= 0) && (a = !0);
			}), a || i.__dirty) {
				var o = n._opts.useDirtyRect && !gV(i) ? i.createRepaintRects(e, t, n._width, n._height) : null, s = n._i.layerStack[0], c = !0;
				if (i.__dirty) {
					c = !1, i.__dirty = !1;
					var l = i.zlevel === s.zl && i.zlevel2 === s.zl2 ? n._backgroundColor : null;
					i.clear(!1, l, o);
				}
				AV(i, function(t) {
					var a = n._paintPerCursor(i, t, e, o, c);
					r &&= a;
				});
			}
		}, IV), Zo.wxa && MV(this._i, function(e) {
			e && e.ctx && e.ctx.draw && e.ctx.draw();
		}), r;
	}, e.prototype._paintPerCursor = function(e, t, n, r, i) {
		var a = e.ctx;
		if (r) {
			if (!r.length) t.drawIdx = t.endIdx;
			else for (var o = this.dpr, s = 0; s < r.length; ++s) {
				var c = r[s];
				a.save(), a.beginPath(), a.rect(c.x * o, c.y * o, c.width * o, c.height * o), a.clip(), this._paintPerCursorInRect(e, t, n, c, i), a.restore();
			}
		} else a.save(), this._paintPerCursorInRect(e, t, n, null, i), a.restore();
		return t.drawIdx >= t.endIdx;
	}, e.prototype._paintPerCursorInRect = function(e, t, n, r, i) {
		for (var a = {
			inHover: !1,
			allClipped: !1,
			prevEl: null,
			viewWidth: this._width,
			viewHeight: this._height,
			beforeBrushParam: { contentRetained: i }
		}, o = e.ctx, s = gV(e), c = s && as.getTime(), l = t.drawIdx, u = t.notClearIdx, d = u >= 0 ? Math.min(u, l) : l; d < t.endIdx; d++) {
			var f = n[d];
			if (!(d < l && !f.notClear)) {
				if (f.__inHover && (this._hoverLayerDirty = CV), r != null) {
					var p = f.getPaintRect();
					p && p.intersect(r) && (qO(o, f, a), f.setPrevPaintRect(p));
				} else qO(o, f, a);
				if (s && as.getTime() - c > 15) {
					d++;
					break;
				}
			}
		}
		JO(o, a), t.drawIdx = Math.max(d, l);
	}, e.prototype.getLayer = function(e, t) {
		return this._ensureLayer(e, 0, t);
	}, e.prototype._ensureLayer = function(e, t, n) {
		t ||= 0;
		var r = this._singleCanvas;
		r && !this._needsManuallyCompositing && (e = bV, t = 0);
		var i = jV(this._i, e)[t];
		return i || (i = EV("zr_" + e + "." + t, this, e, t), this._layerConfig[e] && Ss(i, this._layerConfig[e], !0), (n || r && e !== bV) && (i.virtual = !0), this._insertLayer(i, e, t, !1), i.initContext()), i;
	}, e.prototype.insertLayer = function(e, t) {
		this._insertLayer(t, e, 0, !1);
	}, e.prototype._insertLayer = function(e, t, n, r) {
		var i = this._i, a = i.layers, o = i.layerStack, s = this._domRoot, c = null;
		if (!(a[t] && a[t][n]) && wV(e)) {
			for (var l = o.length, u = 0; u < l && (o[u].zl < t || o[u].zl === t && o[u].zl2 < n);) u++;
			if (u > 0 && (c = jV(i, o[u - 1].zl)[o[u - 1].zl2]), o.splice(u, 0, {
				zl: t,
				zl2: n
			}), jV(i, t)[n] = e, !r && !e.virtual) {
				if (c) {
					var d = c.dom;
					d.nextSibling ? s.insertBefore(e.dom, d.nextSibling) : s.appendChild(e.dom);
				} else s.firstChild ? s.insertBefore(e.dom, s.firstChild) : s.appendChild(e.dom);
			}
			e.painter ||= this;
		}
	}, e.prototype.eachLayer = function(e, t) {
		return MV(this._i, function(n, r) {
			e.call(t, n, r);
		});
	}, e.prototype.eachBuiltinLayer = function(e, t) {
		return MV(this._i, function(n, r) {
			e.call(t, n, r);
		}, NV);
	}, e.prototype.eachOtherLayer = function(e, t) {
		return MV(this._i, function(n, r) {
			e.call(t, n, r);
		}, PV);
	}, e.prototype.getLayers = function() {
		var e = {};
		return MV(this._i, function(t, n, r) {
			e[t.id] = t;
		}), e;
	}, e.prototype._updateLayerStatus = function(e, t) {
		var n = this;
		if (n._singleCanvas) for (var r = 1; r < e.length; r++) {
			var i = e[r];
			if (i.zlevel !== e[r - 1].zlevel || i.incremental) {
				n._needsManuallyCompositing = !0;
				break;
			}
		}
		MV(n._i, function(e) {
			e.__dirty = !1, AV(e, function(e) {
				e.used = !1, e.endIdxNew = 0, e.notClearIdx = -1;
			});
		}, IV);
		for (var a, o = null, s = null, c = !1, l = 0, u = e.length; l < u; l++) {
			var i = e[l], d = i.zlevel, f = i.incremental, p = void 0;
			if (a !== d && (a = d, c = !1), f ? (c = !0, p = 1) : p = c ? 2 : 0, (!o || d !== o.zlevel || p !== o.zlevel2) && (o = n._ensureLayer(d, p), s = null, !o.__builtin__)) bs("ZLevel " + d + " has been used by unknown layer " + o.id);
			else {
				if ((!s || f !== s.key) && (s = kV(o, f), !s.used)) {
					if (s.used = !0, !t && s.first === i.id) {
						var m = l - s.startIdx;
						s.startIdx = l, s.drawIdx += m, s.endIdx += m;
					} else o.__dirty = !0, s.first = i.id, s.startIdx = s.drawIdx = l, s.endIdx = l + 1;
				}
				s.endIdxNew = l + 1, i.__dirty & 1 && !i.__inHover && ((!f || !i.notClear && l < s.drawIdx) && (o.__dirty = !0), f && i.notClear && s.notClearIdx < 0 && (s.notClearIdx = l));
			}
		}
		MV(n._i, function(t) {
			for (var r = t.__cursorStack, i = t.__cursors, a = r.length - 1; a >= 0; a--) {
				var o = i.get(r[a]);
				if (!o.used) t.__dirty = !0, i.removeKey(r[a]), r.splice(a, 1);
				else {
					var s = o.endIdxNew;
					(gV(t) ? s < o.drawIdx : s !== o.endIdx || !s || e[s - 1].id !== o.last) && (t.__dirty = !0), o.endIdx = o.endIdxNew, o.last = s ? e[s - 1].id : NaN;
				}
			}
			t.__dirty && (AV(t, function(e) {
				e.drawIdx = e.startIdx;
			}), n._hoverLayerDirty === xV && (n._hoverLayerDirty = SV));
		}, IV);
	}, e.prototype.clear = function() {
		return MV(this._i, function(e) {
			e.clear(), DV(e);
		}, NV), this;
	}, e.prototype.setBackgroundColor = function(e) {
		this._backgroundColor = e, MV(this._i, function(e) {
			e.setUnpainted();
		});
	}, e.prototype.configLayer = function(e, t) {
		if (t) {
			var n = this._layerConfig;
			n[e] ? Ss(n[e], t, !0) : n[e] = t, MV(this._i, function(e, t) {
				Ss(e, n[t], !0);
			});
		}
	}, e.prototype.delLayer = function(e) {
		for (var t = this._i.layerStack, n = this._i.layers, r = t.length - 1; r >= 0; r--) {
			var i = t[r];
			if (i.zl === e) {
				var a = n[e][i.zl2];
				if (a.__builtin__) continue;
				if (t.splice(r, 1), n[e][i.zl2] = void 0, !a.virtual) {
					var o = a.dom.parentNode;
					o && o.removeChild(a.dom);
				}
			}
		}
	}, e.prototype.resize = function(e, t) {
		if (this._domRoot.style) {
			var n = this._domRoot;
			n.style.display = "none";
			var r = this._opts, i = this.root;
			e != null && (r.width = e), t != null && (r.height = t), e = yO(i, 0, r), t = yO(i, 1, r), n.style.display = "", (this._width !== e || t !== this._height) && (n.style.width = e + "px", n.style.height = t + "px", MV(this._i, function(n) {
				n.resize(e, t);
			}), this.refresh({ paintAll: !0 })), this._width = e, this._height = t;
		} else {
			if (e == null || t == null) return;
			this._width = e, this._height = t, this._ensureLayer(bV).resize(e, t);
		}
		return this;
	}, e.prototype.clearLayer = function(e) {
		U(this._i.layers[e], function(e) {
			e && !e.__builtin__ && e.clear();
		});
	}, e.prototype.dispose = function() {
		this.root.innerHTML = "", this.root = this.storage = this._domRoot = this._i = null;
	}, e.prototype.getRenderedCanvas = function(e) {
		if (e ||= {}, this._singleCanvas && !this._compositeManually) return this._i.layers[bV][0].dom;
		var t = new vV("image", this, e.pixelRatio || this.dpr);
		t.initContext(), t.clear(!1, e.backgroundColor || this._backgroundColor);
		var n = t.ctx;
		if (e.pixelRatio <= this.dpr) {
			this.refresh();
			var r = t.dom.width, i = t.dom.height;
			MV(this._i, function(e) {
				e.__builtin__ ? n.drawImage(e.dom, 0, 0, r, i) : e.renderToCanvas && (n.save(), e.renderToCanvas(n), n.restore());
			});
		} else {
			for (var a = {
				inHover: !1,
				viewWidth: this._width,
				viewHeight: this._height,
				beforeBrushParam: {}
			}, o = this.storage.getDisplayList(!0), s = 0, c = o.length; s < c; s++) {
				var l = o[s];
				qO(n, l, a);
			}
			JO(n, a);
		}
		return t.dom;
	}, e.prototype.getWidth = function() {
		return this._width;
	}, e.prototype.getHeight = function() {
		return this._height;
	}, e;
}();
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/renderer/installCanvasRenderer.js
function RV(e) {
	e.registerPainter("canvas", LV);
}
// frontend/admin/StatChart.vue
var zV = ["aria-label"], BV = {
	key: 0,
	class: "work-chart-failure"
}, VV = {
	__name: "StatChart",
	props: {
		option: Object,
		label: String
	},
	emits: ["select"],
	setup(e, { emit: t }) {
		BN([
			GF,
			LL,
			oR,
			$z,
			MB,
			sV,
			FB,
			mV,
			RV
		]);
		let n = e, r = t, i = /* @__PURE__ */ Xt(null), a = /* @__PURE__ */ Xt(!1), o, s;
		function c() {
			try {
				o?.dispose(), o = yA(i.value, null, { renderer: "canvas" }), o.setOption({
					...n.option,
					aria: { enabled: !0 },
					animation: !matchMedia("(prefers-reduced-motion: reduce)").matches,
					animationDuration: 360
				}), o.on("click", (e) => r("select", {
					key: e.data?.key,
					name: e.name,
					value: e.value
				})), a.value = !1;
			} catch {
				a.value = !0;
			}
		}
		return Dr(() => {
			c(), s = new ResizeObserver(() => o?.resize()), s.observe(i.value);
		}), Vn(() => n.option, () => {
			o ? o.setOption(n.option, !0) : c();
		}), Or(() => {
			s?.disconnect(), o?.dispose();
		}), (t, n) => (L(), R("div", {
			class: "work-chart",
			role: "img",
			"aria-label": e.label
		}, [z("div", {
			ref_key: "root",
			ref: i,
			class: "work-chart-canvas"
		}, null, 512), a.value ? (L(), R("p", BV, [n[0] ||= Ki("图表暂时未能显示，统计明细仍可查看。", -1), z("button", { onClick: c }, "重新显示")])) : B("", !0)], 8, zV));
	}
}, HV = {
	flag: "M5 21V4.5c5-4 9 4 14 0v10c-5 4-9-4-14 0",
	close: "M6 6l12 12 M18 6L6 18",
	search: "M20.5 20.5l-5-5 M17.5 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0",
	chevron: "M9 5.5l6.5 6.5L9 18.5",
	back: "M15 5.5L8.5 12l6.5 6.5",
	cycle: "M20 8a8.5 8.5 0 0 0-15-2 M3.5 3.5V8H8 M4 16a8.5 8.5 0 0 0 15 2 M20.5 20.5V16H16",
	truck: "M3 17V6a1.5 1.5 0 0 1 1.5-1.5H14V17 M14 9h3.3a1.5 1.5 0 0 1 1.2.6l2.2 3a1.5 1.5 0 0 1 .3.9V17h-2 M8 17h7 M8 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0 M20 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0",
	gear: "M9.3 2.8l.5-1h4.4l.5 1 .6 1.5 1.5.9 1.7-.2 1.1.1 2.2 3.8-.6 1-.9 1.2v1.8l.9 1.2.6 1-2.2 3.8-1.1.1-1.7-.2-1.5.9-.6 1.5-.5 1H9.8l-.5-1-.6-1.5-1.5-.9-1.7.2-1.1-.1-2.2-3.8.6-1 .9-1.2v-1.8l-.9-1.2-.6-1 2.2-3.8 1.1-.1 1.7.2 1.5-.9.6-1.5 M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0",
	clipboard: "M8 4.5H6a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-13a2 2 0 0 0-2-2h-2 M9 2.5h6a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1 M8 13l3 3 5-6",
	warehouse: "M3 9l8-5.7a1.7 1.7 0 0 1 2 0L21 9 M5 8v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8 M8.5 12h7 M8.5 16h7",
	usercheck: "M3.5 21v-2a5.5 5.5 0 0 1 11-0 M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M16 15l2 2 4-5",
	reconcile: "M17 8V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6 M7.5 8h6 M7.5 12h4 M20 13l-3 3 3 3 M17 16h6",
	plug: "M8 2.5V7 M16 2.5V7 M5 7h14v5a7 7 0 0 1-14 0V7 M12 19v3",
	copy: "M10 8h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2 M4 16H3V5a2 2 0 0 1 2-2h11v1",
	bell: "M18 9a6 6 0 0 0-12 0v5c0 1.5-.6 2.5-1.6 3.5a.6.6 0 0 0 .4 1h14.4a.6.6 0 0 0 .4-1C18.6 16.5 18 15.5 18 14V9 M9.5 21a3.3 3.3 0 0 0 5 0",
	share: "M12 15V3 M7.5 7.5L12 3l4.5 4.5 M6 10H4.5V19a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-9H18",
	user: "M19 21v-2a7 7 0 0 0-14 0v2 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
	identity: "M5 4.5h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2 M11 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0 M6.5 16a2.5 2.5 0 0 1 5 0 M15 9h3 M15 14h3",
	card: "M5 4.5h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2 M3 9.5h18 M6.5 15h4",
	location: "M20 10c0 5.2-6 10-8 11-2-1-8-5.8-8-11a8 8 0 1 1 16 0 M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
	income: "M4 20h16 M5 15l5-5 4 3 6-8 M15.5 5H20v4.5",
	list: "M8 6h12 M8 12h12 M8 18h12 M3.5 6h.01 M3.5 12h.01 M3.5 18h.01",
	qr: "M4 3h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1 M16 3h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1 M4 15h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1 M15 15h3v3h3v3h-6v-3",
	help: "M9.5 8a2.7 2.7 0 1 1 5 1.4c-.9 1.1-2.5 1.2-2.5 3.1 M12 17h.01 M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0",
	home: "M3.5 10l7-6a2.3 2.3 0 0 1 3 0l7 6 M5 9v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9 M9 21v-6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v6",
	bag: "M6 7h12a1 1 0 0 1 1 1l1 11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2L5 8a1 1 0 0 1 1-1 M8.5 8V6a3.5 3.5 0 0 1 7 0v2",
	wallet: "M20 8V6a2 2 0 0 0-2-2H6a3 3 0 0 0-3 3v11a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-2 M3 7h15a2 2 0 0 1 2 2v1 M16 10h5v6h-5a3 3 0 0 1 0-6 M16.5 13h.01",
	leaf: "M20 3C8 1 2 8 6 15s14 3 14-12 M5 21L16 8",
	users: "M15.5 21v-2.5a4.5 4.5 0 0 0-9 0V21 M15 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M21 21v-2.5a4.5 4.5 0 0 0-3-4.2 M18 3.5a4 4 0 0 1 0 7",
	grid: "M5 3h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2 M16 3h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2 M5 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2 M16 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2",
	mail: "M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2 M3.5 7l7 5.3a2.5 2.5 0 0 0 3 0l7-5.3",
	message: "M7 3.5h10A4.5 4.5 0 0 1 21.5 8v6a4.5 4.5 0 0 1-4.5 4.5h-6.5L5 21v-3a4.5 4.5 0 0 1-2.5-4V8A4.5 4.5 0 0 1 7 3.5 M8 11h.01 M12 11h.01 M16 11h.01",
	arrow: "M4 8h15l-4-4 M20 16H5l4 4",
	plus: "M12 5v14 M5 12h14",
	settings: "M4 7h16 M4 17h16 M8 3v8 M16 13v8",
	check: "M5 12l4 4L20 5",
	clock: "M12 7v5l3 2 M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0",
	box: "M4.1 6.8l7-3.2a2.2 2.2 0 0 1 1.8 0l7 3.2a1.8 1.8 0 0 1 1.1 1.6v8a1.8 1.8 0 0 1-1.1 1.6l-7 3.2a2.2 2.2 0 0 1-1.8 0l-7-3.2A1.8 1.8 0 0 1 3 16.4v-8a1.8 1.8 0 0 1 1.1-1.6 M3.5 7.5L12 12l8.5-4.5 M12 12v9",
	exit: "M9 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4 M12 12h9l-4-4 M21 12l-4 4"
};
HV.refresh = HV.cycle, HV.refund = "M4 10a8.5 8.5 0 1 1 1 8 M4 4v6h6";
// frontend/admin/WorkIcon.vue
var UV = {
	viewBox: "0 0 24 24",
	"aria-hidden": "true",
	fill: "none",
	stroke: "currentColor",
	"stroke-width": "1.8",
	"stroke-linecap": "round",
	"stroke-linejoin": "round"
}, WV = ["d"], GV = {
	__name: "WorkIcon",
	props: { name: String },
	setup(e) {
		return (t, n) => (L(), R("svg", UV, [z("path", { d: I(HV)[e.name] || I(HV).list }, null, 8, WV)]));
	}
}, KV = ["aria-busy"], qV = {
	key: 0,
	class: "work-error",
	role: "alert"
}, JV = { class: "work-page-head" }, YV = { class: "work-head-controls" }, XV = {
	class: "work-range",
	"aria-label": "统计时间"
}, ZV = ["aria-pressed", "onClick"], QV = {
	key: 0,
	class: "work-loading"
}, $V = { class: "work-stat-row" }, eH = { class: "work-dashboard-grid" }, tH = {
	key: 0,
	class: "work-panel work-trend-panel"
}, nH = { class: "work-panel work-todo-panel" }, rH = { class: "work-count" }, iH = { class: "work-todos" }, aH = ["onClick"], oH = {
	key: 1,
	class: "work-panel work-ring-panel"
}, sH = { class: "work-chart-legend" }, cH = ["onClick"], lH = {
	key: 0,
	class: "work-empty-note"
}, uH = {
	key: 2,
	class: "work-panel work-ring-panel"
}, dH = { class: "work-chart-legend" }, fH = ["onClick"], pH = {
	key: 3,
	class: "work-panel work-acquisition-panel"
}, mH = {
	key: 0,
	class: "work-panel work-recent"
}, hH = { class: "work-table-scroll" }, gH = ["onClick"], _H = ["onClick"], vH = { key: 0 }, yH = { class: "work-data-note" }, bH = { class: "work-page-head" }, xH = { class: "work-page-sub" }, SH = { class: "work-head-controls" }, CH = {
	key: 0,
	class: "work-account-sections",
	"aria-label": "账号管理栏目"
}, wH = ["aria-current"], TH = ["aria-current"], EH = { class: "work-panel work-directory-panel" }, DH = { class: "work-search" }, OH = ["placeholder"], kH = { key: 0 }, AH = ["value"], jH = { key: 1 }, MH = { key: 2 }, NH = { key: 3 }, PH = {
	key: 4,
	class: "work-date-fields"
}, FH = ["disabled"], IH = {
	key: 0,
	class: "work-filter-note"
}, LH = {
	key: 1,
	class: "work-filter-note"
}, RH = {
	key: 2,
	class: "work-filter-note"
}, zH = { class: "work-list-toolbar" }, BH = { key: 0 }, VH = { key: 1 }, HH = { class: "work-table-scroll" }, UH = { key: 0 }, WH = { key: 1 }, GH = { key: 2 }, KH = { key: 3 }, qH = { key: 4 }, JH = ["onClick"], YH = { class: "work-cell-copy" }, XH = { class: "work-row-actions" }, ZH = ["onClick"], QH = ["onClick"], $H = ["onClick"], eU = { class: "work-row-actions" }, tU = ["onClick"], nU = ["onClick"], rU = ["onClick"], iU = { class: "work-cell-copy" }, aU = {
	key: 0,
	class: "work-account-action"
}, oU = ["onClick"], sU = ["onClick"], cU = {
	key: 0,
	class: "work-cell-copy"
}, lU = { class: "work-row-actions" }, uU = ["onClick"], dU = ["onClick"], fU = ["onClick"], pU = ["onClick"], mU = ["onClick"], hU = { key: 0 }, gU = { key: 0 }, _U = { key: 0 }, vU = { class: "work-row-actions" }, yU = ["onClick"], bU = ["onClick"], xU = { key: 0 }, SU = {
	colspan: "6",
	class: "work-table-empty"
}, CU = { class: "work-pagination" }, wU = ["disabled"], TU = ["disabled"], EU = {
	class: "work-detail-drawer",
	role: "dialog",
	"aria-modal": "true",
	"aria-labelledby": "work-detail-title"
}, DU = { id: "work-detail-title" }, OU = { class: "work-detail-content" }, kU = { class: "work-detail-actions" }, AU = { class: "work-detail-balances" }, jU = { class: "work-detail-actions" }, MU = {
	key: 0,
	class: "work-empty-note"
}, NU = ["onClick"], PU = ["src", "alt"], FU = { class: "work-full-description" }, IU = { class: "work-detail-actions" }, LU = {
	__name: "Workspace",
	props: { context: Object },
	setup(e) {
		let t = e.context, n = t.view, r = n === "dashboard", i = n === "banned-users", a = n === "product-reviews", o = () => s === "users" ? { account_status: i ? "banned" : "active" } : {}, s = {
			"product-reviews": "products",
			users: "users",
			"banned-users": "users",
			"merchant-applications": "merchants",
			manage: "products",
			orders: "orders",
			"all-orders": "orders"
		}[n], c = {
			"product-reviews": ["商品审核", "审核商家与个人商品的名称、图片、说明和价格，通过后才会上架"],
			users: ["用户管理", "正常账号管理；已封禁账号在独立栏目处理"],
			"banned-users": ["已封禁账号", "集中查看封禁原因与时间，核对后解除封禁"],
			"merchant-applications": ["商家入驻", "完整查看申请资料，跟进审核与身份状态"],
			manage: ["商品与库存", "平台自营、商家商品和个人出让集中管理"],
			orders: ["自营订单", "平台自营商品的发货、售后和结算"],
			"all-orders": ["全部订单", "关联买家、销售方、金额、售后和履约进度"]
		}, l = {
			unpaid: "待付款",
			paid: "待发货",
			shipped: "待收货",
			completed: "已完成",
			refunded: "已退款",
			closed: "已关闭",
			pending: "待审核",
			submitted: "待平台受理",
			acquired: "已收购",
			on: "销售中",
			off: "已下架",
			rejected: "已驳回",
			canceled: "已取消",
			approved: "已通过",
			disabled: "已停用",
			none: "未入驻",
			unverified: "未认证",
			passed: "已认证",
			failed: "未通过",
			pending_edit: "修改待审",
			verify: "待核实",
			awaiting_seller: "待货主确认",
			awaiting_delivery: "待交接验收",
			requested: "待审核",
			awaiting_return: "待退货",
			return_shipped: "待验退货",
			processing: "处理中",
			awaiting_channel: "渠道处理中",
			platform: "平台自营",
			merchant: "商家商品",
			personal: "个人出让"
		}, u = /* @__PURE__ */ Xt(!0), d = /* @__PURE__ */ Xt(""), f = /* @__PURE__ */ Xt(null), p = /* @__PURE__ */ Xt({
			items: [],
			total: 0
		}), m = /* @__PURE__ */ Xt(t.range || 30), h = /* @__PURE__ */ Xt({
			search: "",
			status: "",
			source: "",
			role: "",
			account_status: "",
			from: "",
			to: "",
			...t.filters,
			...n === "orders" ? { source: "platform" } : {}
		}), g = /* @__PURE__ */ Xt(0), _ = /* @__PURE__ */ Xt(20), v = /* @__PURE__ */ Xt(null), y = /* @__PURE__ */ Xt(!1), b = /* @__PURE__ */ Xt(null), x, S = (e) => (Number(e || 0) / 100).toLocaleString("zh-CN", {
			minimumFractionDigits: 0,
			maximumFractionDigits: 2
		}), C = (e) => (Number(e || 0) / 100).toFixed(2), w = (e) => e ? new Date(e).toLocaleString("zh-CN", {
			timeZone: "Asia/Shanghai",
			hour12: !1
		}) : "—", T = (e) => l[e] || e || "—", E = (e) => {
			try {
				return JSON.parse(e.merchant_info || "{}");
			} catch {
				return {};
			}
		}, D = (e) => e.seller_id === 1 ? "platform" : e.kind === "personal" ? "personal" : "merchant";
		async function O() {
			u.value = !0, d.value = "";
			try {
				if (r) f.value = await t.api(`/admin/overview?days=${m.value}`), t.saveRange(m.value);
				else {
					let e = new URLSearchParams(Object.fromEntries(Object.entries({
						...h.value,
						...o(),
						...a ? { status: "pending" } : {},
						limit: _.value,
						offset: g.value
					}).filter(([, e]) => e !== "" && e !== void 0)));
					p.value = await t.api(`/admin/directory/${s}?${e}`), t.saveFilters(h.value), t.cacheRows(p.value.items);
				}
			} catch (e) {
				d.value = e.message;
			} finally {
				u.value = !1;
			}
		}
		Dr(O);
		function k() {
			g.value = 0, O();
		}
		function A() {
			h.value = {
				search: "",
				status: "",
				source: "",
				role: "",
				account_status: "",
				from: "",
				to: "",
				...n === "orders" ? { source: "platform" } : {}
			}, k();
		}
		function j(e) {
			g.value = Math.max(0, g.value + e * _.value), O();
		}
		let ee = () => f.value?.range || {};
		function te(e = "", n = {}) {
			t.navigate("all-orders", {
				...e ? { status: e } : {},
				from: ee().from,
				to: ee().to,
				...n
			});
		}
		let ne = va(() => {
			let e = f.value?.tasks || {};
			return [
				[
					"商家入驻",
					e.merchants,
					"merchant-applications",
					{ status: "pending" },
					t.can("users") || t.can("merchant_review")
				],
				[
					"实名认证",
					e.realnames,
					"realnames",
					{},
					t.can("realname_review")
				],
				[
					"商品上架审核",
					e.products,
					"product-reviews",
					{ status: "pending" },
					t.can("products")
				],
				[
					"商城收购待验收",
					e.market_receive,
					"market-acquisitions",
					{},
					t.can("acquisition_read")
				],
				[
					"历史收购核实",
					e.acquisitions,
					"acquisitions",
					{ status: "verify" },
					t.can("acquisition_read")
				],
				[
					"历史交接验收",
					e.acquisition_receive,
					"acquisitions",
					{ status: "awaiting_delivery" },
					t.can("acquisition_receive")
				],
				[
					"售后退款",
					e.refunds,
					"refunds",
					{},
					t.can("refund_read")
				],
				[
					"提现审核",
					e.withdrawals,
					"withdrawals",
					{},
					t.can("withdraw_review")
				],
				[
					"银行卡待打款",
					e.bank_payments,
					"withdrawals",
					{ status: "processing" },
					t.can("withdraw_pay")
				],
				[
					"到期佣金结算",
					e.commissions,
					"commissions",
					{},
					t.can("commissions")
				]
			].filter((e) => e[4]);
		}), M = {
			axisLine: { show: !1 },
			axisTick: { show: !1 },
			axisLabel: {
				color: "#7b8782",
				fontSize: 11
			},
			splitLine: { lineStyle: { color: "#edf0ef" } }
		}, re = va(() => {
			let e = f.value || {}, t = e.trend || [], n = [];
			if (e.range) {
				let t = /* @__PURE__ */ new Date(e.range.from + "T00:00:00Z");
				for (let r = 0; r < e.range.days; r++) n.push((/* @__PURE__ */ new Date(+t + r * 864e5)).toISOString().slice(0, 10));
			}
			let r = new Map(t.map((e) => [e.date, e]));
			return {
				color: ["#23604e", "#d49c4f"],
				tooltip: {
					trigger: "axis",
					renderMode: "richText"
				},
				legend: {
					bottom: 0,
					icon: "roundRect",
					itemWidth: 12,
					itemHeight: 4,
					textStyle: {
						fontSize: 11,
						color: "#69776f"
					}
				},
				grid: {
					left: 12,
					right: 16,
					top: 25,
					bottom: 47,
					containLabel: !0
				},
				xAxis: {
					...M,
					type: "category",
					boundaryGap: !1,
					data: n,
					axisLabel: {
						...M.axisLabel,
						formatter: (e) => e.slice(5).replace("-", "/")
					}
				},
				yAxis: [{
					...M,
					type: "value",
					name: "易货额",
					nameTextStyle: {
						fontSize: 10,
						color: "#78867c"
					}
				}, {
					...M,
					type: "value",
					name: "元",
					nameTextStyle: {
						fontSize: 10,
						color: "#78867c"
					},
					splitLine: { show: !1 }
				}],
				series: [{
					name: "净成交易货额",
					type: "line",
					smooth: .2,
					symbol: "circle",
					showSymbol: !1,
					lineStyle: { width: 2.5 },
					areaStyle: { opacity: .055 },
					data: n.map((e) => (r.get(e)?.credit || 0) / 100)
				}, {
					name: "净订单服务费（元）",
					type: "line",
					smooth: .2,
					yAxisIndex: 1,
					showSymbol: !1,
					lineStyle: { width: 2 },
					data: n.map((e) => (r.get(e)?.service_cash || 0) / 100)
				}]
			};
		});
		function ie(e, t) {
			let n = (e || []).reduce((e, t) => e + t.value, 0);
			return {
				color: t,
				tooltip: {
					trigger: "item",
					renderMode: "richText",
					valueFormatter: (e) => e + " 笔"
				},
				title: {
					text: String(n),
					subtext: "订单总数",
					left: "center",
					top: "34%",
					textStyle: {
						fontSize: 28,
						color: "#263d32",
						fontWeight: 650
					},
					subtextStyle: {
						fontSize: 11,
						color: "#7b897f"
					},
					itemGap: 7
				},
				series: [{
					type: "pie",
					radius: ["58%", "78%"],
					center: ["50%", "48%"],
					avoidLabelOverlap: !0,
					padAngle: 2,
					itemStyle: { borderRadius: 4 },
					label: { show: !1 },
					emphasis: { scaleSize: 3 },
					stillShowZeroSum: !1,
					data: (e || []).map((e) => ({
						...e,
						key: e.name,
						name: T(e.name)
					}))
				}]
			};
		}
		let ae = va(() => ie(f.value?.order_states, [
			"#2a6751",
			"#7fa98f",
			"#d6b679",
			"#a6bac1",
			"#9b9fae",
			"#ddd7cf"
		])), oe = va(() => ie(f.value?.order_sources, [
			"#28674f",
			"#8eae9d",
			"#c6a566"
		])), se = va(() => ({
			color: ["#6d9883"],
			tooltip: {
				trigger: "axis",
				renderMode: "richText"
			},
			grid: {
				left: 14,
				right: 20,
				top: 12,
				bottom: 12,
				containLabel: !0
			},
			xAxis: {
				...M,
				type: "value",
				minInterval: 1
			},
			yAxis: {
				...M,
				type: "category",
				data: (f.value?.acquisition_states || []).map((e) => T(e.name)),
				splitLine: { show: !1 }
			},
			series: [{
				type: "bar",
				barMaxWidth: 15,
				itemStyle: { borderRadius: [
					0,
					4,
					4,
					0
				] },
				data: (f.value?.acquisition_states || []).map((e) => ({
					value: e.value,
					key: e.name,
					name: T(e.name)
				}))
			}]
		}));
		async function ce(e, n) {
			x = n?.currentTarget, y.value = !0, d.value = "";
			try {
				let n = await t.api(`/admin/directory/${s}/${e.id}`);
				v.value = n, await xn(), b.value?.focus();
			} catch (e) {
				d.value = e.message;
			} finally {
				y.value = !1;
			}
		}
		function le() {
			v.value = null, x?.focus();
		}
		async function ue(e, n) {
			le();
			try {
				await t.action(e, n);
			} catch (e) {
				d.value = e.message;
			}
		}
		let de = va(() => s === "users" || s === "merchants" ? [
			["", "全部商家状态"],
			["pending", "待入驻审核"],
			["approved", "已通过"],
			["rejected", "已驳回"],
			["disabled", "已停用"],
			["none", "未入驻"]
		] : s === "products" ? [
			["", "全部状态"],
			["on", "销售中"],
			["off", "已下架"],
			["pending", "待审核/修改"],
			["rejected", "已驳回"],
			["canceled", "已取消"],
			["empty", "库存为零"]
		] : [
			["", "全部订单状态"],
			["unpaid", "待付款"],
			["paid", "待发货"],
			["shipped", "待收货"],
			["completed", "已完成"],
			["after_sale", "售后中"],
			["refunded", "已退款"],
			["closed", "已关闭"]
		]), fe = va(() => v.value ? E(v.value) : {});
		return (e, o) => (L(), R("div", {
			class: "erp-workbench-vue",
			"aria-busy": u.value
		}, [
			d.value ? (L(), R("div", qV, [Ki(F(d.value), 1), z("button", { onClick: O }, "重新加载")])) : B("", !0),
			r ? (L(), R(Di, { key: 1 }, [
				z("header", JV, [o[32] ||= z("div", null, [
					z("p", { class: "work-eyebrow" }, "平台运营"),
					z("h1", null, "运营总览"),
					z("p", { class: "work-page-sub" }, "从业务数据发现待办，进入单据完成处理。")
				], -1), z("div", YV, [z("div", XV, [(L(), R(Di, null, Ar([
					7,
					30,
					90
				], (e) => z("button", {
					key: e,
					class: P({ active: m.value === e }),
					"aria-pressed": m.value === e,
					onClick: (t) => {
						m.value = e, O();
					}
				}, "近" + F(e) + "天", 11, ZV)), 64))]), z("button", {
					class: "work-icon-button",
					"aria-label": "刷新运营数据",
					onClick: O
				}, [Hi(GV, { name: "refresh" })])])]),
				u.value && !f.value ? (L(), R("p", QV, "正在读取运营数据…")) : B("", !0),
				f.value ? (L(), R(Di, { key: 1 }, [
					z("div", $V, [
						f.value.order_summary ? (L(), R("button", {
							key: 0,
							class: "work-stat",
							onClick: o[0] ||= (e) => te()
						}, [
							o[35] ||= z("span", null, "新建订单", -1),
							z("strong", null, [Ki(F(f.value.order_summary.total), 1), o[33] ||= z("small", null, "笔", -1)]),
							z("em", null, [o[34] ||= Ki("按下单时间统计 ", -1), Hi(GV, { name: "chevron" })])
						])) : B("", !0),
						f.value.sales_summary ? (L(), R("button", {
							key: 1,
							class: "work-stat",
							onClick: o[1] ||= (e) => te("", { time: "completed" })
						}, [
							o[38] ||= z("span", null, "净成交易货额", -1),
							z("strong", null, [Ki(F(S(f.value.sales_summary.credit)), 1), o[36] ||= z("small", null, "易货额", -1)]),
							z("em", null, [o[37] ||= Ki("已完成货款扣除退款 ", -1), Hi(GV, { name: "chevron" })])
						])) : B("", !0),
						f.value.sales_summary ? (L(), R("button", {
							key: 2,
							class: "work-stat",
							onClick: o[2] ||= (e) => te("", { time: "completed" })
						}, [
							o[41] ||= z("span", null, "净订单服务费", -1),
							z("strong", null, [o[39] ||= z("small", null, "¥", -1), Ki(F(C(f.value.sales_summary.service_cash)), 1)]),
							z("em", null, [o[40] ||= Ki("平台实收扣除退费 ", -1), Hi(GV, { name: "chevron" })])
						])) : B("", !0),
						f.value.user_summary ? (L(), R("button", {
							key: 3,
							class: "work-stat",
							onClick: o[3] ||= (e) => I(t).navigate("users", {
								role: "user",
								from: ee().from,
								to: ee().to
							})
						}, [
							o[43] ||= z("span", null, "新增用户", -1),
							z("strong", null, [Ki(F(f.value.user_summary.registered), 1), o[42] ||= z("small", null, "人", -1)]),
							z("em", null, [Ki("全部用户 " + F(f.value.user_summary.total) + " 人 ", 1), Hi(GV, { name: "chevron" })])
						])) : B("", !0)
					]),
					z("div", eH, [
						f.value.capabilities.finance ? (L(), R("section", tH, [
							z("header", null, [z("div", null, [o[44] ||= z("h2", null, "成交与服务费趋势", -1), z("p", null, F(ee().from) + " 至 " + F(ee().to) + " · 按订单完成日统计当前净额", 1)]), z("button", { onClick: o[4] ||= (e) => te("", { time: "completed" }) }, [o[45] ||= Ki("查看订单 ", -1), Hi(GV, { name: "chevron" })])]),
							Hi(VV, {
								option: re.value,
								label: "每日净成交易货额及净订单服务费趋势"
							}, null, 8, ["option"]),
							o[46] ||= z("p", { class: "work-chart-note" }, "易货额与现金分轴展示。退款冲回对应订单净额；无成交的日期显示为零。", -1)
						])) : B("", !0),
						z("section", nH, [z("header", null, [o[47] ||= z("div", null, [z("h2", null, "当前待办"), z("p", null, "当前业务状态，不受上方时间范围影响")], -1), z("span", rH, F(ne.value.reduce((e, t) => e + (t[1] || 0), 0)), 1)]), z("div", iH, [(L(!0), R(Di, null, Ar(ne.value, ([e, n, r, i]) => (L(), R("button", {
							key: r + e,
							onClick: (e) => I(t).navigate(r, i)
						}, [
							z("span", null, F(e), 1),
							z("b", { class: P({ pending: n }) }, F(n || 0), 3),
							Hi(GV, { name: "chevron" })
						], 8, aH))), 128))])]),
						f.value.order_states ? (L(), R("section", oH, [
							o[48] ||= z("header", null, [z("div", null, [z("h2", null, "订单状态分布"), z("p", null, "所选时间新建订单的当前状态")])], -1),
							Hi(VV, {
								option: ae.value,
								label: "订单状态环形统计，可点击查看对应订单",
								onSelect: o[5] ||= (e) => te(e.key)
							}, null, 8, ["option"]),
							z("div", sH, [(L(!0), R(Di, null, Ar(f.value.order_states, (e) => (L(), R("button", {
								key: e.name,
								onClick: (t) => te(e.name)
							}, [z("span", null, F(T(e.name)), 1), z("b", null, F(e.value), 1)], 8, cH))), 128))]),
							f.value.order_states.length ? B("", !0) : (L(), R("p", lH, "该时间范围没有新建订单。"))
						])) : B("", !0),
						f.value.order_sources ? (L(), R("section", uH, [
							o[49] ||= z("header", null, [z("div", null, [z("h2", null, "订单来源"), z("p", null, "自营、商家与个人出让分别统计")])], -1),
							Hi(VV, {
								option: oe.value,
								label: "平台自营、商家和个人出让订单来源环形图",
								onSelect: o[6] ||= (e) => te("", { source: e.key })
							}, null, 8, ["option"]),
							z("div", dH, [(L(!0), R(Di, null, Ar(f.value.order_sources, (e) => (L(), R("button", {
								key: e.name,
								onClick: (t) => te("", { source: e.name })
							}, [z("span", null, F(T(e.name)), 1), z("b", null, F(e.value), 1)], 8, fH))), 128))])
						])) : B("", !0),
						f.value.acquisition_states ? (L(), R("section", pH, [z("header", null, [o[51] ||= z("div", null, [z("h2", null, "收购处理进度"), z("p", null, "当前全部收购任务")], -1), z("button", { onClick: o[7] ||= (e) => I(t).navigate("acquisitions", {}) }, [o[50] ||= Ki("收购管理 ", -1), Hi(GV, { name: "chevron" })])]), Hi(VV, {
							option: se.value,
							label: "收购任务按处理状态统计",
							onSelect: o[8] ||= (e) => I(t).navigate("acquisitions", { status: e.key })
						}, null, 8, ["option"])])) : B("", !0)
					]),
					f.value.recent_orders ? (L(), R("section", mH, [z("header", null, [o[53] ||= z("div", null, [z("h2", null, "最近订单"), z("p", null, "用于继续处理，显示最新六笔订单")], -1), z("button", { onClick: o[9] ||= (e) => I(t).navigate("all-orders", {}) }, [o[52] ||= Ki("全部订单 ", -1), Hi(GV, { name: "chevron" })])]), z("div", hH, [z("table", null, [o[55] ||= z("thead", null, [z("tr", null, [
						z("th", null, "订单 / 商品"),
						z("th", null, "销售来源"),
						z("th", null, "买家 / 销售方"),
						z("th", null, "货款 / 现金费用"),
						z("th", null, "状态"),
						z("th", null, "操作")
					])], -1), z("tbody", null, [(L(!0), R(Di, null, Ar(f.value.recent_orders, (e) => (L(), R("tr", { key: e.id }, [
						z("td", null, [z("button", {
							class: "work-link",
							onClick: (n) => I(t).navigate(`order-detail/${e.id}`, {})
						}, "#" + F(e.id) + " " + F(e.title), 9, gH)]),
						z("td", null, F(T(D(e))), 1),
						z("td", null, [Ki(F(e.buyer_name), 1), z("small", null, F(e.seller_name), 1)]),
						z("td", null, [Ki(F(S(e.goods)) + " 易货额", 1), z("small", null, "¥" + F(C(e.shipping + e.service)), 1)]),
						z("td", null, [z("span", { class: P(["work-badge", e.status]) }, F(T(e.status)), 3)]),
						z("td", null, [z("button", {
							class: "work-link",
							onClick: (n) => I(t).navigate(`order-detail/${e.id}`, {})
						}, "查看详情 →", 8, _H)])
					]))), 128)), f.value.recent_orders.length ? B("", !0) : (L(), R("tr", vH, [...o[54] ||= [z("td", {
						colspan: "6",
						class: "work-table-empty"
					}, "暂无订单；用户下单后会在这里显示。", -1)]]))])])])])) : B("", !0),
					z("footer", yH, "统计来自实际业务单据。更新时间 " + F(w(f.value.generated_at)) + "；金额与状态可点击进入明细核对。", 1)
				], 64)) : B("", !0)
			], 64)) : (L(), R(Di, { key: 2 }, [
				z("header", bH, [z("div", null, [
					o[56] ||= z("p", { class: "work-eyebrow" }, "业务管理", -1),
					z("h1", null, F(c[I(n)]?.[0]), 1),
					z("p", xH, F(c[I(n)]?.[1]), 1)
				]), z("div", SH, [I(s) === "products" && !a ? (L(), R("button", {
					key: 0,
					class: "work-primary",
					onClick: o[10] ||= (e) => I(t).action("new-product", "")
				}, [Hi(GV, { name: "box" }), o[57] ||= Ki("新增自营商品", -1)])) : B("", !0), z("button", {
					class: "work-icon-button",
					"aria-label": "刷新列表",
					onClick: O
				}, [Hi(GV, { name: "refresh" })])])]),
				I(s) === "users" ? (L(), R("nav", CH, [z("a", {
					href: "#users",
					"aria-current": i ? void 0 : "page"
				}, "正常账号", 8, wH), z("a", {
					href: "#banned-users",
					"aria-current": i ? "page" : void 0
				}, "已封禁账号", 8, TH)])) : B("", !0),
				z("section", EH, [
					z("form", {
						class: "work-filters",
						onSubmit: zo(k, ["prevent"])
					}, [
						z("label", DH, [Hi(GV, { name: "search" }), In(z("input", {
							"onUpdate:modelValue": o[11] ||= (e) => h.value.search = e,
							placeholder: I(s) === "orders" ? "订单号 / 商品 / 买家 / 销售方" : I(s) === "products" ? "商品编号 / 名称 / 销售方" : "用户编号 / 手机号 / 昵称 / 店名",
							"aria-label": "搜索管理记录"
						}, null, 8, OH), [[Mo, h.value.search]])]),
						!i && !a ? (L(), R("label", kH, [o[58] ||= z("span", { class: "work-sr-only" }, "状态", -1), In(z("select", {
							"onUpdate:modelValue": o[12] ||= (e) => h.value.status = e,
							"aria-label": "状态筛选"
						}, [(L(!0), R(Di, null, Ar(de.value, ([e, t]) => (L(), R("option", {
							key: e,
							value: e
						}, F(t), 9, AH))), 128))], 512), [[No, h.value.status]])])) : B("", !0),
						["products", "orders"].includes(I(s)) && I(n) !== "orders" ? (L(), R("label", jH, [o[60] ||= z("span", { class: "work-sr-only" }, "销售来源", -1), In(z("select", {
							"onUpdate:modelValue": o[13] ||= (e) => h.value.source = e,
							"aria-label": "销售来源"
						}, [...o[59] ||= [
							z("option", { value: "" }, "全部来源", -1),
							z("option", { value: "platform" }, "平台自营", -1),
							z("option", { value: "merchant" }, "商家商品", -1),
							z("option", { value: "personal" }, "个人出让", -1)
						]], 512), [[No, h.value.source]])])) : B("", !0),
						I(s) === "merchants" ? (L(), R("label", MH, [o[62] ||= z("span", { class: "work-sr-only" }, "账号状态", -1), In(z("select", {
							"onUpdate:modelValue": o[14] ||= (e) => h.value.account_status = e,
							"aria-label": "账号状态筛选"
						}, [...o[61] ||= [
							z("option", { value: "" }, "全部账号状态", -1),
							z("option", { value: "active" }, "正常", -1),
							z("option", { value: "banned" }, "已封禁", -1)
						]], 512), [[No, h.value.account_status]])])) : B("", !0),
						I(s) === "users" && !i ? (L(), R("label", NH, [o[64] ||= z("span", { class: "work-sr-only" }, "账号范围", -1), In(z("select", {
							"onUpdate:modelValue": o[15] ||= (e) => h.value.role = e,
							"aria-label": "账号范围"
						}, [...o[63] ||= [
							z("option", { value: "" }, "全部账号", -1),
							z("option", { value: "user" }, "业务用户", -1),
							z("option", { value: "admin" }, "平台管理员", -1)
						]], 512), [[No, h.value.role]])])) : B("", !0),
						i ? B("", !0) : (L(), R("div", PH, [z("label", null, [o[65] ||= Ki("开始日期", -1), In(z("input", {
							"onUpdate:modelValue": o[16] ||= (e) => h.value.from = e,
							type: "date"
						}, null, 512), [[Mo, h.value.from]])]), z("label", null, [o[66] ||= Ki("结束日期", -1), In(z("input", {
							"onUpdate:modelValue": o[17] ||= (e) => h.value.to = e,
							type: "date"
						}, null, 512), [[Mo, h.value.to]])])])),
						z("button", {
							class: "work-primary",
							type: "submit",
							disabled: u.value
						}, "查询", 8, FH),
						z("button", {
							type: "button",
							class: "work-text-button",
							onClick: A
						}, "重置")
					], 32),
					I(s) === "users" && h.value.role === "user" ? (L(), R("div", IH, "当前为业务用户，包含普通用户、商家及平台员工；平台管理员可通过账号范围单独查询。")) : B("", !0),
					h.value.time === "completed" ? (L(), R("div", LH, "当前按订单完成时间筛选；金额列包含原金额与已退款金额。")) : B("", !0),
					h.value.buyer_id || h.value.seller_id ? (L(), R("div", RH, [Ki("当前查看用户 #" + F(h.value.buyer_id || h.value.seller_id) + " 的" + F(h.value.buyer_id ? "买入" : "卖出") + "订单。", 1), z("button", { onClick: A }, "清除用户范围")])) : B("", !0),
					z("div", zH, [z("span", null, [
						o[67] ||= Ki("共 ", -1),
						z("b", null, F(p.value.total), 1),
						o[68] ||= Ki(" 条记录", -1)
					]), u.value ? (L(), R("span", BH, "正在读取…")) : (L(), R("span", VH, "第 " + F(Math.floor(g.value / _.value) + 1) + " 页 · 每页 " + F(_.value) + " 条", 1))]),
					z("div", HH, [z("table", null, [z("thead", null, [i ? (L(), R("tr", UH, [...o[69] ||= [
						z("th", null, "用户 / 账号", -1),
						z("th", null, "账号状态", -1),
						z("th", null, "封禁原因", -1),
						z("th", null, "封禁时间", -1),
						z("th", null, "处理人", -1),
						z("th", null, "操作", -1)
					]])) : I(s) === "users" ? (L(), R("tr", WH, [...o[70] ||= [
						z("th", null, "用户 / 账号", -1),
						z("th", null, "身份 / 账号状态", -1),
						z("th", null, "实名认证", -1),
						z("th", null, "商家状态", -1),
						z("th", null, "注册时间", -1),
						z("th", null, "操作", -1)
					]])) : I(s) === "merchants" ? (L(), R("tr", GH, [...o[71] ||= [
						z("th", null, "商家 / 申请人", -1),
						z("th", null, "联系人 / 手机", -1),
						z("th", null, "经营内容", -1),
						z("th", null, "审核状态", -1),
						z("th", null, "提交 / 处理时间", -1),
						z("th", null, "操作", -1)
					]])) : I(s) === "products" ? (L(), R("tr", KH, [...o[72] ||= [
						z("th", null, "商品 / 编号", -1),
						z("th", null, "销售方 / 来源", -1),
						z("th", null, "易货额单价 / 运费", -1),
						z("th", null, "库存", -1),
						z("th", null, "状态", -1),
						z("th", null, "操作", -1)
					]])) : (L(), R("tr", qH, [...o[73] ||= [
						z("th", null, "订单 / 商品", -1),
						z("th", null, "买家 / 销售方", -1),
						z("th", null, "货款 / 现金费用", -1),
						z("th", null, "状态 / 售后", -1),
						z("th", null, "下单时间", -1),
						z("th", null, "操作", -1)
					]]))]), z("tbody", null, [(L(!0), R(Di, null, Ar(p.value.items, (e) => (L(), R("tr", { key: e.id }, [i ? (L(), R(Di, { key: 0 }, [
						z("td", null, [z("button", {
							class: "work-record-title",
							onClick: (t) => ce(e, t)
						}, F(e.name), 9, JH), z("small", null, "#" + F(e.id) + " · " + F(e.phone), 1)]),
						o[74] ||= z("td", null, [z("span", { class: "work-badge banned" }, "已封禁")], -1),
						z("td", YH, F(e.account_status_reason || "未填写"), 1),
						z("td", null, F(w(e.account_status_at)), 1),
						z("td", null, "#" + F(e.account_status_by), 1),
						z("td", null, [z("div", XH, [z("button", {
							class: "work-link",
							onClick: (t) => ce(e, t)
						}, "查看资料", 8, ZH), I(t).can("user_ban") ? (L(), R("button", {
							key: 0,
							class: "work-link work-account-action",
							onClick: (n) => I(t).action("account-status", e.id)
						}, "解除封禁", 8, QH)) : B("", !0)])])
					], 64)) : I(s) === "users" ? (L(), R(Di, { key: 1 }, [
						z("td", null, [z("button", {
							class: "work-record-title",
							onClick: (t) => ce(e, t)
						}, F(e.name), 9, $H), z("small", null, "#" + F(e.id) + " · " + F(e.phone), 1)]),
						z("td", null, [Ki(F(e.role === "admin" ? "平台管理员" : e.staff_role ? "平台员工" : e.merchant_status === "approved" ? "用户 / 商家" : "普通用户"), 1), z("small", null, [z("span", { class: P(["work-badge", e.account_status === "banned" ? "banned" : "account-active"]) }, F(e.account_status === "banned" ? "已封禁" : "正常"), 3)])]),
						z("td", null, [z("span", { class: P(["work-badge", e.realname_status]) }, F(T(e.realname_status)), 3)]),
						z("td", null, [Ki(F(T(e.merchant_status)), 1), z("small", null, F(E(e).shop_name), 1)]),
						z("td", null, F(w(e.created_at)), 1),
						z("td", null, [z("div", eU, [z("button", {
							class: "work-link",
							onClick: (t) => ce(e, t)
						}, "查看完整资料", 8, tU), e.role === "user" && !e.staff_role && I(t).can("user_ban") ? (L(), R("button", {
							key: 0,
							class: "work-link work-account-action",
							onClick: (n) => I(t).action("account-status", e.id)
						}, F(e.account_status === "banned" ? "解除封禁" : "封禁账号"), 9, nU)) : B("", !0)])])
					], 64)) : I(s) === "merchants" ? (L(), R(Di, { key: 2 }, [
						z("td", null, [z("button", {
							class: "work-record-title",
							onClick: (t) => ce(e, t)
						}, F(E(e).shop_name || e.name), 9, rU), z("small", null, F(e.name) + " · #" + F(e.id), 1)]),
						z("td", null, [Ki(F(E(e).contact_name || "历史资料见详情"), 1), z("small", null, F(E(e).contact_phone || e.phone), 1)]),
						z("td", iU, F(E(e).business_scope || E(e).contact || "未填写"), 1),
						z("td", null, [
							z("span", { class: P(["work-badge", e.merchant_status]) }, F(T(e.merchant_status)), 3),
							e.account_status === "banned" ? (L(), R("small", aU, "账号已封禁")) : B("", !0),
							z("small", null, F(E(e).review_note), 1)
						]),
						z("td", null, [Ki(F(w(E(e).submitted_at)), 1), z("small", null, F(E(e).reviewed_at ? "处理 " + w(E(e).reviewed_at) : "尚未处理"), 1)]),
						z("td", null, [z("button", {
							class: "work-link",
							onClick: (n) => I(t).action("merchant-detail", e.id)
						}, F(I(t).can("merchant_review") ? "资料 / 审核" : "查看资料"), 9, oU)])
					], 64)) : I(s) === "products" ? (L(), R(Di, { key: 3 }, [
						z("td", null, [z("button", {
							class: "work-record-title",
							onClick: (t) => ce(e, t)
						}, F(e.title), 9, sU), z("small", null, "#" + F(e.id) + " · " + F(e.category), 1)]),
						z("td", null, [Ki(F(e.seller_id === 1 ? "易物自营" : e.seller_name), 1), z("small", null, F(T(D(e))), 1)]),
						z("td", null, [
							z("b", null, F(S(e.price)), 1),
							o[75] ||= Ki(" 易货额", -1),
							z("small", null, "现金运费 ¥" + F(C(e.shipping)) + " / 件", 1)
						]),
						z("td", null, [z("span", { class: P({ "work-low-stock": !e.stock }) }, F(e.stock) + " 件", 3)]),
						z("td", null, [
							z("span", { class: P(["work-badge", e.pending_edit ? "pending" : e.status]) }, F(e.pending_edit ? "修改待审" : I(Jo)(e) || T(e.status)), 3),
							z("small", null, F(e.review_note), 1),
							e.status === "off" && e.off_reason ? (L(), R("small", cU, "原因：" + F(e.off_reason), 1)) : B("", !0)
						]),
						z("td", null, [z("div", lU, [
							z("button", {
								class: "work-link",
								onClick: (t) => ce(e, t)
							}, "详情", 8, uU),
							z("button", {
								class: "work-link",
								onClick: (n) => I(t).action(e.status === "pending" || e.pending_edit ? "review-product" : "edit-product", e.id)
							}, F(e.status === "pending" || e.pending_edit ? "合规审核" : "编辑"), 9, dU),
							e.status === "on" ? (L(), R("button", {
								key: 0,
								class: "work-link",
								onClick: (n) => I(t).action("off-product", e.id)
							}, "下架", 8, fU)) : B("", !0),
							e.seller_id !== 1 && I(t).can("user_ban") ? (L(), R("button", {
								key: 1,
								class: "work-link work-account-action",
								onClick: (n) => I(t).action("account-status", e.seller_id)
							}, "账号封禁管理", 8, pU)) : B("", !0)
						])])
					], 64)) : (L(), R(Di, { key: 4 }, [
						z("td", null, [z("button", {
							class: "work-record-title",
							onClick: (n) => I(t).navigate(`order-detail/${e.id}`, {})
						}, "#" + F(e.id) + " " + F(e.title), 9, mU), z("small", null, F(T(D(e))) + " · " + F(e.quantity) + " 件", 1)]),
						z("td", null, [Ki(F(e.buyer_name), 1), z("small", null, F(e.seller_name), 1)]),
						z("td", null, [
							z("b", null, F(S(e.goods)), 1),
							o[76] ||= Ki(" 易货额", -1),
							z("small", null, "运费 ¥" + F(C(e.shipping)) + " · 服务费 ¥" + F(C(e.service)), 1),
							e.refunded_goods || e.refunded_shipping || e.refunded_service ? (L(), R("small", hU, "已退款：" + F(S(e.refunded_goods)) + " 易货额 / 运费 ¥" + F(C(e.refunded_shipping)) + " / 服务费 ¥" + F(C(e.refunded_service)), 1)) : B("", !0)
						]),
						z("td", null, [z("span", { class: P(["work-badge", e.status]) }, F(T(e.status)), 3), e.refund_status ? (L(), R("small", gU, "售后：" + F(T(e.refund_status)), 1)) : B("", !0)]),
						z("td", null, [Ki(F(w(e.created_at)), 1), e.completed_at ? (L(), R("small", _U, "完成 " + F(w(e.completed_at)), 1)) : B("", !0)]),
						z("td", null, [z("div", vU, [z("button", {
							class: "work-link",
							onClick: (n) => I(t).navigate(`order-detail/${e.id}`, {})
						}, "详情", 8, yU), e.status === "paid" && I(t).can("shipping") ? (L(), R("button", {
							key: 0,
							class: "work-link",
							onClick: (n) => I(t).action("ship", e.id)
						}, F(e.seller_id === 1 ? "登记发货" : "协助发货"), 9, bU)) : B("", !0)])])
					], 64))]))), 128)), !p.value.items.length && !u.value ? (L(), R("tr", xU, [z("td", SU, [
						Hi(GV, { name: "list" }),
						z("strong", null, F(i ? "暂无已封禁账号" : "没有符合条件的记录"), 1),
						z("span", null, F(i ? "解封后的账号会回到正常账号栏目。" : "调整状态、日期或关键词后重新查询。"), 1),
						z("button", { onClick: A }, "清除筛选")
					])])) : B("", !0)])])]),
					z("footer", CU, [o[78] ||= z("span", null, "按编号倒序，筛选条件在返回后保留。", -1), z("div", null, [
						In(z("select", {
							"onUpdate:modelValue": o[18] ||= (e) => _.value = e,
							"aria-label": "每页条数",
							onChange: k
						}, [...o[77] ||= [z("option", { value: 20 }, "20条 / 页", -1), z("option", { value: 50 }, "50条 / 页", -1)]], 544), [[No, _.value]]),
						z("button", {
							disabled: g.value === 0 || u.value,
							onClick: o[19] ||= (e) => j(-1)
						}, "上一页", 8, wU),
						z("b", null, F(Math.floor(g.value / _.value) + 1), 1),
						z("button", {
							disabled: g.value + _.value >= p.value.total || u.value,
							onClick: o[20] ||= (e) => j(1)
						}, "下一页", 8, TU)
					])])
				])
			], 64)),
			(L(), Li(er, { to: "body" }, [Hi(Pa, { name: "work-drawer" }, {
				default: Fn(() => [v.value ? (L(), R("div", {
					key: 0,
					class: "work-detail-layer",
					role: "presentation",
					onKeydown: Vo(le, ["esc"])
				}, [z("button", {
					class: "work-detail-scrim",
					tabindex: "-1",
					"aria-label": "关闭资料详情",
					onClick: le
				}), z("section", EU, [z("header", null, [z("div", null, [z("small", null, F(I(s) === "products" ? "商品资料" : "用户与商家资料") + " #" + F(v.value.id), 1), z("h2", DU, F(v.value.title || fe.value.shop_name || v.value.name), 1)]), z("button", {
					ref_key: "closeButton",
					ref: b,
					class: "work-icon-button",
					"aria-label": "关闭资料详情",
					onClick: le
				}, [Hi(GV, { name: "close" })], 512)]), z("div", OU, [I(s) === "products" ? (L(), R(Di, { key: 1 }, [
					v.value.image ? (L(), R("img", {
						key: 0,
						class: "work-product-picture",
						src: v.value.image,
						alt: v.value.title
					}, null, 8, PU)) : B("", !0),
					o[118] ||= z("h3", null, "商品与责任方", -1),
					z("dl", null, [
						o[103] ||= z("dt", null, "商品编号", -1),
						z("dd", null, "#" + F(v.value.id), 1),
						o[104] ||= z("dt", null, "销售来源", -1),
						z("dd", null, F(T(D(v.value))), 1),
						o[105] ||= z("dt", null, "销售方", -1),
						z("dd", null, F(v.value.seller_id === 1 ? "易物自营" : v.value.seller_name), 1),
						o[106] ||= z("dt", null, "分类", -1),
						z("dd", null, F(v.value.category), 1),
						o[107] ||= z("dt", null, "成色", -1),
						z("dd", null, F(v.value.condition || "未单列填写"), 1),
						o[108] ||= z("dt", null, "状态", -1),
						z("dd", null, F(I(Jo)(v.value) || T(v.value.status)), 1),
						v.value.status === "off" && v.value.off_source ? (L(), R(Di, { key: 0 }, [
							o[101] ||= z("dt", null, "下架原因", -1),
							z("dd", null, F(v.value.off_reason || "历史记录未填写"), 1),
							o[102] ||= z("dt", null, "下架时间", -1),
							z("dd", null, F(w(v.value.off_at)), 1)
						], 64)) : B("", !0),
						o[109] ||= z("dt", null, "易货额单价", -1),
						z("dd", null, F(S(v.value.price)) + " / 件", 1),
						o[110] ||= z("dt", null, "现金运费", -1),
						z("dd", null, "¥" + F(C(v.value.shipping)) + " / 件", 1),
						o[111] ||= z("dt", null, "当前库存", -1),
						z("dd", null, F(v.value.stock) + " 件", 1),
						o[112] ||= z("dt", null, "审核说明", -1),
						z("dd", null, F(v.value.review_note || "—"), 1),
						o[113] ||= z("dt", null, "最近审核时间", -1),
						z("dd", null, F(w(v.value.reviewed_at)), 1),
						o[114] ||= z("dt", null, "审核人员", -1),
						z("dd", null, F(v.value.reviewed_by ? "#" + v.value.reviewed_by : "历史记录未保存"), 1)
					]),
					o[119] ||= z("h3", null, "完整商品说明", -1),
					z("p", FU, F(v.value.description || "未填写"), 1),
					v.value.pending_edit ? (L(), R(Di, { key: 1 }, [o[115] ||= z("h3", null, "待审核修改", -1), o[116] ||= z("p", null, "当前存在待审修改，点击“合规审核”可查看完整内容；在审核通过前继续展示原在售版本。", -1)], 64)) : B("", !0),
					v.value.acquisition ? (L(), R(Di, { key: 2 }, [
						o[117] ||= z("h3", null, "平台收购来源", -1),
						z("p", null, "收购任务 #A" + F(v.value.acquisition.id) + " · 出让申请 #O" + F(v.value.acquisition.offer_id) + " · 批次 #" + F(v.value.acquisition.batch_id), 1),
						z("button", {
							class: "work-link",
							onClick: o[29] ||= (e) => ue("task-detail", v.value.acquisition.id)
						}, "查看收购与发放记录 →")
					], 64)) : B("", !0),
					z("div", IU, [z("button", {
						class: "work-primary",
						onClick: o[30] ||= (e) => ue(v.value.status === "pending" || v.value.pending_edit ? "review-product" : "edit-product", v.value.id)
					}, F(v.value.status === "pending" || v.value.pending_edit ? "合规审核" : "编辑商品"), 1), z("button", { onClick: o[31] ||= (e) => {
						I(t).navigate("all-orders", { search: v.value.title }), le();
					} }, "查看相关订单")])
				], 64)) : (L(), R(Di, { key: 0 }, [
					o[99] ||= z("h3", null, "账号信息", -1),
					z("dl", null, [
						o[81] ||= z("dt", null, "账号状态", -1),
						z("dd", null, [z("span", { class: P(["work-badge", v.value.account_status === "banned" ? "banned" : "account-active"]) }, F(v.value.account_status === "banned" ? "已封禁" : "正常"), 3)]),
						v.value.account_status_at ? (L(), R(Di, { key: 0 }, [
							o[79] ||= z("dt", null, "最近处理原因", -1),
							z("dd", null, F(v.value.account_status_reason), 1),
							o[80] ||= z("dt", null, "最近处理时间", -1),
							z("dd", null, F(w(v.value.account_status_at)) + " · 操作人 #" + F(v.value.account_status_by), 1)
						], 64)) : B("", !0),
						o[82] ||= z("dt", null, "用户昵称", -1),
						z("dd", null, F(v.value.name), 1),
						o[83] ||= z("dt", null, "手机号", -1),
						z("dd", null, F(v.value.phone), 1),
						o[84] ||= z("dt", null, "用户名", -1),
						z("dd", null, F(v.value.username || "历史账号未填写"), 1),
						o[85] ||= z("dt", null, "邮箱", -1),
						z("dd", null, F(v.value.email || "历史账号未填写"), 1),
						o[86] ||= z("dt", null, "实名状态", -1),
						z("dd", null, F(T(v.value.realname_status)), 1),
						o[87] ||= z("dt", null, "商家状态", -1),
						z("dd", null, F(T(v.value.merchant_status)), 1),
						o[88] ||= z("dt", null, "平台身份", -1),
						z("dd", null, F(v.value.role === "admin" ? "管理员" : v.value.staff_role || "普通用户"), 1),
						o[89] ||= z("dt", null, "注册时间", -1),
						z("dd", null, F(w(v.value.created_at)), 1)
					]),
					o[100] ||= z("h3", null, "入驻资料", -1),
					z("dl", null, [
						o[90] ||= z("dt", null, "店名", -1),
						z("dd", null, F(fe.value.shop_name || "未申请"), 1),
						o[91] ||= z("dt", null, "联系人", -1),
						z("dd", null, F(fe.value.contact_name || "未分栏填写"), 1),
						o[92] ||= z("dt", null, "联系手机号", -1),
						z("dd", null, F(fe.value.contact_phone || "未分栏填写"), 1),
						o[93] ||= z("dt", null, "经营内容", -1),
						z("dd", null, F(fe.value.business_scope || fe.value.contact || "未填写"), 1),
						o[94] ||= z("dt", null, "经营地址", -1),
						z("dd", null, F(fe.value.shop_address || "未填写"), 1),
						o[95] ||= z("dt", null, "审核说明", -1),
						z("dd", null, F(fe.value.review_note || "—"), 1)
					]),
					z("div", kU, [
						v.value.role === "user" && !v.value.staff_role && I(t).can("user_ban") ? (L(), R("button", {
							key: 0,
							class: "work-account-action",
							onClick: o[21] ||= (e) => ue("account-status", v.value.id)
						}, F(v.value.account_status === "banned" ? "解除封禁" : "封禁账号"), 1)) : B("", !0),
						I(t).user.role === "admin" ? (L(), R("button", {
							key: 1,
							onClick: o[22] ||= (e) => ue("admin-password-reset", v.value.id)
						}, "直接重置密码")) : B("", !0),
						v.value.role === "user" && I(t).can("merchant_review") ? (L(), R("button", {
							key: 2,
							onClick: o[23] ||= (e) => ue("merchant-detail", v.value.id)
						}, "处理入驻资料")) : B("", !0),
						I(t).can("realname_review") ? (L(), R("button", {
							key: 3,
							onClick: o[24] ||= (e) => ue("realname-user", v.value.id)
						}, "查看实名记录")) : B("", !0),
						I(t).can("users") ? (L(), R("button", {
							key: 4,
							onClick: o[25] ||= (e) => ue("user-referral", v.value.id)
						}, "查看分销关系")) : B("", !0)
					]),
					v.value.wallets ? (L(), R(Di, { key: 0 }, [
						o[96] ||= z("h3", null, "账户余额", -1),
						z("div", AU, [(L(!0), R(Di, null, Ar(v.value.wallets, (e) => (L(), R("div", { key: e.asset }, [
							z("span", null, F(e.asset === "credit" ? "易货额" : "现金（元）"), 1),
							z("strong", null, F(S(e.available)), 1),
							z("small", null, "预占 " + F(S(e.frozen)), 1)
						]))), 128))]),
						z("button", {
							class: "work-link",
							onClick: o[26] ||= (e) => ue("account-ledger", v.value.id)
						}, "查看关联账务流水 →")
					], 64)) : B("", !0),
					v.value.order_counts ? (L(), R(Di, { key: 1 }, [o[97] ||= z("h3", null, "关联交易", -1), z("div", jU, [z("button", { onClick: o[27] ||= (e) => {
						I(t).navigate("all-orders", { buyer_id: v.value.id }), le();
					} }, "买入订单 " + F(v.value.order_counts.bought) + " 笔", 1), z("button", { onClick: o[28] ||= (e) => {
						I(t).navigate("all-orders", { seller_id: v.value.id }), le();
					} }, "卖出订单 " + F(v.value.order_counts.sold) + " 笔", 1)])], 64)) : B("", !0),
					v.value.offers ? (L(), R(Di, { key: 2 }, [
						o[98] ||= z("h3", null, "历史平台收购资料", -1),
						v.value.offers.length ? B("", !0) : (L(), R("p", MU, "暂无历史平台收购资料。")),
						(L(!0), R(Di, null, Ar(v.value.offers, (e) => (L(), R("button", {
							key: e.id,
							class: "work-related-record",
							onClick: (t) => ue("offer-detail", e.id)
						}, [z("span", null, [Ki("#O" + F(e.id) + " " + F(e.title), 1), z("small", null, F(e.quantity) + "件 · 单价" + F(S(e.price)) + "易货额", 1)]), z("span", null, F(T(e.status)) + " →", 1)], 8, NU))), 128))
					], 64)) : B("", !0)
				], 64))])])], 32)) : B("", !0)]),
				_: 1
			})]))
		], 8, KV));
	}
};
// frontend/admin/entry.js
function RU(e, t) {
	let n = Go(LU, { context: t });
	return n.mount(e), () => n.unmount();
}
export { RU as mountERPWorkspace };
