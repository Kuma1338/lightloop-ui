import { createContext as e, useCallback as t, useContext as n, useEffect as r, useId as i, useLayoutEffect as a, useMemo as o, useRef as s, useState as c } from "react";
import { Fragment as l, jsx as u, jsxs as d } from "react/jsx-runtime";
// \0rolldown/runtime.js
var f = Object.defineProperty, p = (e, t) => {
	let n = Object.setPrototypeOf({}, null);
	for (var r in e) f(n, r, {
		get: e[r],
		enumerable: !0
	});
	return t & 1 || f(n, Symbol.toStringTag, { value: "Module" }), t & 2 ? n : Object.preventExtensions(n);
}, m = /* @__PURE__ */ new Set(), h = 0, g = () => (typeof performance < "u" ? performance.now() : Date.now()) / 1e3;
function _() {
	let e = g();
	for (let t of Array.from(m)) t(e);
	h = m.size > 0 ? requestAnimationFrame(_) : 0;
}
function v(e) {
	return m.add(e), !h && typeof requestAnimationFrame < "u" && (h = requestAnimationFrame(_)), () => {
		m.delete(e);
	};
}
function y() {
	return typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
// src/lib/core/stageClock.ts
var b = e(null), x = (e, t = 0, n = 1) => Math.min(n, Math.max(t, e)), S = (e, t) => (e % t + t) % t, C = (e) => e, w = (e) => e < .5 ? 4 * e * e * e : 1 - (-2 * e + 2) ** 3 / 2, T = (e) => 1 + 2.4 * (e - 1) ** 3 + 1.4 * (e - 1) ** 2, E = typeof window < "u" ? a : r;
function D(e, t = !0) {
	let n = s(e);
	E(() => {
		n.current = e;
	}), r(() => {
		if (t) return v((e) => n.current(e));
	}, [t]);
}
function O(e, { duration: t = .35, ease: i = w } = {}) {
	let [a, o] = c(e), l = s({
		from: e,
		to: e,
		start: 0,
		current: e
	}), u = s(i);
	u.current = i;
	let d = n(b), f = s(d ?? g);
	return f.current = d ?? g, r(() => {
		let n = l.current;
		if (n.to === e) return;
		if (n.from = n.current, n.to = e, n.start = f.current(), t <= 0 || y()) {
			n.current = e, o(e);
			return;
		}
		let r = null;
		return r = v(() => {
			let e = f.current();
			e < n.start && (n.start = e);
			let i = x((e - n.start) / t);
			n.current = n.from + (n.to - n.from) * u.current(i), o(n.current), i >= 1 && r && (r(), r = null);
		}), () => {
			r && r();
		};
	}, [e, t]), a;
}
function k(e, n, r) {
	let [i, a] = c(n), o = e !== void 0, l = o ? e : i, u = s(l);
	return u.current = l, [l, t((e) => {
		let t = typeof e == "function" ? e(u.current) : e;
		Object.is(t, u.current) || (u.current = t, o || a(t), r?.(t));
	}, [o, r])];
}
// src/lib/core/route.ts
var A = /* @__PURE__ */ p({
	Polyline: () => j,
	buildRoute: () => ie,
	connector: () => re,
	inflate: () => N,
	lightAt: () => ae,
	nearestIndex: () => te,
	portPoint: () => ee,
	roundedRectPoints: () => P,
	stopIntensity: () => oe,
	walkOutline: () => ne
}), j = class {
	pts;
	cum;
	length;
	constructor(e) {
		this.pts = e.length ? e : [{
			x: 0,
			y: 0
		}], this.cum = Array(this.pts.length);
		let t = 0;
		this.cum[0] = 0;
		for (let e = 1; e < this.pts.length; e++) t += Math.hypot(this.pts[e].x - this.pts[e - 1].x, this.pts[e].y - this.pts[e - 1].y), this.cum[e] = t;
		this.length = t;
	}
	pointAt(e) {
		let { pts: t, cum: n } = this;
		if (t.length === 1 || e <= 0) return t[0];
		if (e >= this.length) return t[t.length - 1];
		let r = 0, i = n.length - 1;
		for (; i - r > 1;) {
			let t = r + i >> 1;
			n[t] <= e ? r = t : i = t;
		}
		let a = n[i] - n[r] || 1, o = (e - n[r]) / a;
		return {
			x: t[r].x + (t[i].x - t[r].x) * o,
			y: t[r].y + (t[i].y - t[r].y) * o
		};
	}
}, M = {
	top: {
		x: 0,
		y: -1
	},
	right: {
		x: 1,
		y: 0
	},
	bottom: {
		x: 0,
		y: 1
	},
	left: {
		x: -1,
		y: 0
	}
};
function N(e, t) {
	let n = Math.min(e.r, e.w / 2, e.h / 2);
	return {
		x: e.x - t,
		y: e.y - t,
		w: e.w + t * 2,
		h: e.h + t * 2,
		r: Math.max(0, n + t)
	};
}
function P(e, t = 1.5) {
	let n = Math.min(e.r, e.w / 2, e.h / 2), { x: r, y: i, w: a, h: o } = e, s = [], c = (e, n) => {
		let r = Math.max(1, Math.ceil(Math.hypot(n.x - e.x, n.y - e.y) / t));
		for (let t = 0; t < r; t++) s.push({
			x: e.x + (n.x - e.x) * t / r,
			y: e.y + (n.y - e.y) * t / r
		});
	}, l = (e, r, i, a) => {
		if (n <= 0) return;
		let o = Math.max(2, Math.ceil(Math.abs(a - i) * n / t));
		for (let t = 0; t < o; t++) {
			let c = i + (a - i) * t / o;
			s.push({
				x: e + Math.cos(c) * n,
				y: r + Math.sin(c) * n
			});
		}
	}, u = Math.PI / 2;
	return c({
		x: r + n,
		y: i
	}, {
		x: r + a - n,
		y: i
	}), l(r + a - n, i + n, -u, 0), c({
		x: r + a,
		y: i + n
	}, {
		x: r + a,
		y: i + o - n
	}), l(r + a - n, i + o - n, 0, u), c({
		x: r + a - n,
		y: i + o
	}, {
		x: r + n,
		y: i + o
	}), l(r + n, i + o - n, u, 2 * u), c({
		x: r,
		y: i + o - n
	}, {
		x: r,
		y: i + n
	}), l(r + n, i + n, 2 * u, 3 * u), s;
}
function ee(e, t) {
	let n = x(t.at ?? .5);
	switch (t.side) {
		case "top": return {
			x: e.x + e.w * n,
			y: e.y
		};
		case "bottom": return {
			x: e.x + e.w * n,
			y: e.y + e.h
		};
		case "left": return {
			x: e.x,
			y: e.y + e.h * n
		};
		case "right": return {
			x: e.x + e.w,
			y: e.y + e.h * n
		};
	}
}
function te(e, t) {
	let n = 0, r = 1e400;
	for (let i = 0; i < e.length; i++) {
		let a = (e[i].x - t.x) ** 2 + (e[i].y - t.y) ** 2;
		a < r && (r = a, n = i);
	}
	return n;
}
function ne(e, t, n, r) {
	let i = e.length, a = r === "cw" ? 1 : -1, o = t, s = [e[o]];
	for (let t = 0; t < i && (o = S(o + a, i), s.push(e[o]), o !== n); t++);
	return s;
}
function re(e, t, n, r, i = 48) {
	let a = x(Math.hypot(n.x - e.x, n.y - e.y) * .42, 12, 180), o = {
		x: e.x + t.x * a,
		y: e.y + t.y * a
	}, s = {
		x: n.x + r.x * a,
		y: n.y + r.y * a
	}, c = [];
	for (let t = 0; t <= i; t++) {
		let r = t / i, a = (1 - r) ** 3, l = 3 * (1 - r) ** 2 * r, u = 3 * (1 - r) * r * r, d = r ** 3;
		c.push({
			x: a * e.x + l * o.x + u * s.x + d * n.x,
			y: a * e.y + l * o.y + u * s.y + d * n.y
		});
	}
	return c;
}
function ie(e) {
	let t = e.length;
	if (t === 0) return { legs: [] };
	let n = e.map((e) => P(N(e.box, e.offset ?? 0))), r = e.map((e, t) => {
		let r = N(e.box, e.offset ?? 0), i = n[t];
		return {
			pts: i,
			iin: te(i, ee(r, e.enter)),
			iout: te(i, ee(r, e.exit)),
			b: r
		};
	});
	return { legs: e.map((n, i) => {
		let a = r[i], o = ne(a.pts, a.iin, a.iout, n.dir ?? "cw"), s = new j(o).length, c = e[(i + 1) % t], l = r[(i + 1) % t], u = a.pts[a.iout], d = l.pts[l.iin], f = t > 1 ? re(u, M[n.exit.side], d, M[c.enter.side]) : [];
		return {
			path: new j([...o, ...f.slice(1)]),
			outlineLength: s
		};
	}) };
}
function ae(e, t, n) {
	let r = e.legs.length;
	if (!r || t <= 0) return null;
	let i = S(n, r * t), a = Math.min(r - 1, Math.floor(i / t)), o = i - a * t, s = e.legs[a].path;
	return {
		leg: a,
		inLeg: o,
		point: s.pointAt(o / t * s.length)
	};
}
function oe(e, t, n, r, { rise: i = .18, fade: a = .55 } = {}) {
	let o = e.legs.length;
	if (!o) return 0;
	let s = o * t, c = e.legs[r];
	if (!c) return 0;
	let l = S(n - r * t, s), u = c.outlineLength / Math.max(1, c.path.length) * t;
	if (l < u) return x(l / i);
	let d = l - u, f = s - l, p = Math.exp(-d / a), m = f < i ? (1 - f / i) * .4 : 0;
	return x(Math.max(p, m));
}
// src/lib/core/cx.ts
function F(...e) {
	return e.filter(Boolean).join(" ");
}
// src/lib/LightStage.tsx
var se = e(null);
function ce() {
	let e = n(se);
	return t(() => e ? e.time() : g(), [e]);
}
function le(e, t = !0) {
	let n = ce();
	D(() => e(n()), t);
}
var ue = [
	"#ffffff",
	"#ffd3ee",
	"#e0a8ff",
	"#98b4ff",
	"#74e2ff"
];
function de(e, t, n) {
	let r = parseFloat(e) || 0;
	return e.trim().endsWith("%") ? Math.min(t, n) * r / 100 : r;
}
function fe(e) {
	let t = e.replace("#", ""), n = t.length === 3 ? t.split("").map((e) => e + e).join("") : t, r = parseInt(n, 16);
	return [
		r >> 16 & 255,
		r >> 8 & 255,
		r & 255
	];
}
function pe(e, t) {
	let n = Math.min(.9999, Math.max(0, t)) * (e.length - 1), r = Math.floor(n), i = n - r, a = e[r], o = e[r + 1] ?? a;
	return [
		a[0] + (o[0] - a[0]) * i,
		a[1] + (o[1] - a[1]) * i,
		a[2] + (o[2] - a[2]) * i
	];
}
function me({ route: e, legDuration: t = 1.5, comets: n = 2, trail: r = .6, trailColors: i = ue, paused: a = !1, timeOffset: c = 0, clock: l, spinSpeed: f = 22, offset: p = 6, className: m, style: h, children: _, ...v }) {
	let x = s(null), C = s(null), w = s(/* @__PURE__ */ new Map()), T = s(null), E = s(null), O = s(null), k = s({
		timeOffset: c,
		paused: a,
		clock: l
	});
	k.current = {
		timeOffset: c,
		paused: a,
		clock: l
	};
	let A = o(() => ({
		register(e, t) {
			return w.current.set(e, t), O.current = null, () => {
				w.current.get(e) === t && w.current.delete(e), O.current = null;
			};
		},
		time() {
			return k.current.clock ? k.current.clock() : (T.current === null && (T.current = g()), k.current.paused ? (E.current === null && (E.current = g() - T.current), E.current + k.current.timeOffset) : (E.current !== null && (T.current = g() - E.current, E.current = null), g() - T.current + k.current.timeOffset));
		}
	}), []), j = o(() => i.map(fe), [i]);
	return D(() => {
		let i = x.current, a = C.current;
		if (!i || !a) return;
		let o = A.time();
		i.style.setProperty("--ll-spin", `${S(o * f, 360).toFixed(2)}deg`);
		let s = i.getBoundingClientRect(), c = i.offsetWidth, l = i.offsetHeight;
		if (!c || !l) return;
		let u = s.width / c || 1, d = Math.min(2, (window.devicePixelRatio || 1) * u), m = Math.round(c * d), h = Math.round(l * d);
		(a.width !== m || a.height !== h) && (a.width = m, a.height = h);
		let g = [], _ = [];
		for (let t of e) {
			let e = w.current.get(t);
			if (!e) continue;
			let n = e.el.querySelector("[data-ll-track]") ?? e.el, r = n.getBoundingClientRect(), i = r.width / u, a = r.height / u, o = {
				x: (r.left - s.left) / u,
				y: (r.top - s.top) / u,
				w: i,
				h: a,
				r: de(getComputedStyle(n).borderTopLeftRadius, i, a)
			};
			g.push({
				box: o,
				enter: e.enter,
				exit: e.exit,
				dir: e.dir,
				offset: e.offset ?? p
			}), _.push(e);
		}
		let v = JSON.stringify(g.map((e) => [
			Math.round(e.box.x * 2),
			Math.round(e.box.y * 2),
			Math.round(e.box.w * 2),
			Math.round(e.box.h * 2),
			Math.round(e.box.r),
			e.enter,
			e.exit,
			e.dir,
			e.offset
		]));
		O.current && O.current.key === v || (O.current = {
			key: v,
			route: ie(g)
		});
		let b = O.current.route, T = a.getContext("2d");
		if (!T) return;
		T.setTransform(1, 0, 0, 1, 0, 0), T.clearRect(0, 0, m, h);
		let E = b.legs.length, D = y();
		if (!E || D) {
			_.forEach((e) => e.el.style.setProperty("--ll-hit", "0"));
			return;
		}
		let k = E * t, M = Math.max(1, Math.floor(n));
		_.forEach((e, n) => {
			let r = 0;
			for (let e = 0; e < M; e++) r = Math.max(r, oe(b, t, o + e * k / M, n));
			e.el.style.setProperty("--ll-hit", r.toFixed(3));
		}), T.setTransform(d, 0, 0, d, 0, 0), T.globalCompositeOperation = "lighter", T.lineCap = "round", T.lineJoin = "round";
		for (let e = 0; e < M; e++) {
			let n = o + e * k / M, i = [];
			for (let e = 0; e <= 96; e++) {
				let a = ae(b, t, n - e / 96 * r);
				a && i.push(a.point);
			}
			if (i.length < 2) continue;
			T.lineCap = "butt";
			let a = (e, t) => {
				for (let n = i.length - 1; n > 0; n -= 4) {
					let r = Math.max(0, n - 4), a = (n + r) / 2 / 96, [o, s, c] = pe(j, a);
					T.strokeStyle = `rgba(${o | 0},${s | 0},${c | 0},${t(a).toFixed(3)})`, T.lineWidth = e(a), T.beginPath(), T.moveTo(i[n].x, i[n].y);
					for (let e = n - 1; e >= r; e--) T.lineTo(i[e].x, i[e].y);
					T.stroke();
				}
			};
			a((e) => 12 - e * 6, (e) => .18 * (1 - e) ** 1.2), a((e) => 1 + 2.2 * (1 - e), (e) => Math.min(1, 1.05 * (1 - e) ** 1.15)), T.lineCap = "round";
			let s = i[0], c = T.createRadialGradient(s.x, s.y, 0, s.x, s.y, 26);
			c.addColorStop(0, "rgba(255,255,255,1)"), c.addColorStop(.14, "rgba(255,240,250,0.75)"), c.addColorStop(.38, "rgba(255,200,240,0.22)"), c.addColorStop(1, "rgba(255,190,235,0)"), T.fillStyle = c, T.beginPath(), T.arc(s.x, s.y, 26, 0, Math.PI * 2), T.fill(), T.fillStyle = "#fff", T.beginPath(), T.arc(s.x, s.y, 3, 0, Math.PI * 2), T.fill();
		}
	}), /* @__PURE__ */ u(se.Provider, {
		value: A,
		children: /* @__PURE__ */ u(b.Provider, {
			value: A.time,
			children: /* @__PURE__ */ d("div", {
				ref: x,
				className: F("ll-stage", m),
				style: h,
				...v,
				children: [_, /* @__PURE__ */ u("canvas", {
					ref: C,
					className: "ll-stage__canvas",
					"aria-hidden": "true"
				})]
			})
		})
	});
}
function he({ id: e, enter: t, exit: r, dir: i, offset: o, children: c, className: l, style: d }) {
	let f = n(se), p = s(null);
	return a(() => {
		if (f && p.current) return f.register(e, {
			el: p.current,
			enter: t,
			exit: r,
			dir: i,
			offset: o
		});
	}, [
		f,
		e,
		t.side,
		t.at,
		r.side,
		r.at,
		i,
		o
	]), /* @__PURE__ */ u("div", {
		ref: p,
		className: F("ll-anchor", l),
		style: d,
		children: c
	});
}
// src/lib/core/GlowRing.tsx
function I({ className: e }) {
	return /* @__PURE__ */ d("span", {
		className: F("ll-ring", e),
		"aria-hidden": !0,
		children: [/* @__PURE__ */ u("span", {
			className: "ll-ring__bloom",
			children: /* @__PURE__ */ u("i", {})
		}), /* @__PURE__ */ u("i", { className: "ll-ring__line" })]
	});
}
// src/lib/controls/GlowSwitch.tsx
function ge({ checked: e, defaultChecked: t = !1, onCheckedChange: n, label: r, onLabel: i = "ON", offLabel: a = "OFF", className: o, style: s, disabled: c, ...l }) {
	let [f, p] = k(e, t, n), m = O(+!!f, {
		duration: .42,
		ease: w
	});
	return /* @__PURE__ */ d("div", {
		className: F("ll-switch", c && "is-disabled", o),
		style: {
			"--ll-pos": m,
			"--ll-i": .12 + .88 * m,
			...s
		},
		children: [r != null && /* @__PURE__ */ d("div", {
			className: "ll-switch__head",
			children: [/* @__PURE__ */ u("span", {
				className: "ll-switch__label",
				children: r
			}), /* @__PURE__ */ u("span", {
				className: "ll-switch__state",
				children: m > .5 ? i : a
			})]
		}), /* @__PURE__ */ d("button", {
			type: "button",
			role: "switch",
			"aria-checked": f,
			"aria-label": typeof r == "string" ? r : void 0,
			disabled: c,
			className: "ll-glow ll-switch__track",
			"data-ll-track": "",
			onClick: () => p((e) => !e),
			...l,
			children: [
				/* @__PURE__ */ u(I, {}),
				/* @__PURE__ */ u("span", { className: "ll-switch__fill" }),
				/* @__PURE__ */ u("span", { className: "ll-switch__knob" })
			]
		})]
	});
}
// src/lib/core/icons.tsx
var L = {
	fill: "none",
	stroke: "currentColor",
	strokeWidth: 1.8,
	strokeLinecap: "round",
	strokeLinejoin: "round",
	"aria-hidden": !0
}, _e = (e) => /* @__PURE__ */ d("svg", {
	viewBox: "0 0 24 24",
	width: 16,
	height: 16,
	...L,
	...e,
	children: [/* @__PURE__ */ u("circle", {
		cx: "10.5",
		cy: "10.5",
		r: "6.5"
	}), /* @__PURE__ */ u("path", { d: "m15.5 15.5 4.5 4.5" })]
}), ve = (e) => /* @__PURE__ */ d("svg", {
	viewBox: "0 0 24 24",
	width: 16,
	height: 16,
	...L,
	...e,
	children: [
		/* @__PURE__ */ u("path", { d: "M12 16V5" }),
		/* @__PURE__ */ u("path", { d: "m7 10 5-5 5 5" }),
		/* @__PURE__ */ u("path", { d: "M5 19.5h14" })
	]
}), ye = (e) => /* @__PURE__ */ u("svg", {
	viewBox: "0 0 24 24",
	width: 16,
	height: 16,
	...L,
	strokeWidth: 2.2,
	...e,
	children: /* @__PURE__ */ u("path", { d: "m5.5 12.5 4.2 4.2L18.5 8" })
}), be = (e) => /* @__PURE__ */ u("svg", {
	viewBox: "0 0 24 24",
	width: 14,
	height: 14,
	...L,
	...e,
	children: /* @__PURE__ */ u("path", { d: "M6 12h12" })
}), xe = (e) => /* @__PURE__ */ u("svg", {
	viewBox: "0 0 24 24",
	width: 14,
	height: 14,
	...L,
	...e,
	children: /* @__PURE__ */ u("path", { d: "M6 12h12M12 6v12" })
}), Se = ({ filled: e, ...t }) => /* @__PURE__ */ u("svg", {
	viewBox: "0 0 24 24",
	width: 27,
	height: 27,
	"aria-hidden": !0,
	...t,
	children: /* @__PURE__ */ u("path", {
		d: "M12 2.8l2.78 5.64 6.22.9-4.5 4.39 1.06 6.2L12 17.0l-5.56 2.93 1.06-6.2L3 9.34l6.22-.9L12 2.8z",
		fill: e ? "currentColor" : "none",
		stroke: "currentColor",
		strokeWidth: e ? 1 : 1.5,
		strokeLinejoin: "round"
	})
});
// src/lib/controls/GlowSearch.tsx
function Ce({ value: e, defaultValue: t = "", onValueChange: n, placeholder: r = "Search", results: i, formatResults: o = (e) => `${e} RESULTS`, caret: l = "focus", className: f, style: p, onFocus: m, onBlur: h, ...g }) {
	let [_, v] = k(e, t, n), [y, b] = c(!1), x = s(0);
	i != null && (x.current = i);
	let S = O(i == null ? 0 : 1, {
		duration: .3,
		ease: C
	}), w = O(i ?? x.current, {
		duration: .3,
		ease: C
	}), T = O(Math.min(1, _.length / 6), { duration: .25 }), E = l === "always" && !y, D = Array.from(_), A = s(null), j = s(null), M = () => {
		j.current && A.current && (j.current.scrollLeft = A.current.scrollLeft);
	};
	return a(M, [_]), /* @__PURE__ */ d("div", {
		className: F("ll-search", f),
		style: {
			"--ll-i": .1 + .9 * T,
			...p
		},
		children: [/* @__PURE__ */ d("label", {
			className: "ll-glow ll-search__field",
			"data-ll-track": "",
			children: [
				/* @__PURE__ */ u(I, {}),
				/* @__PURE__ */ u(_e, { className: "ll-search__icon" }),
				/* @__PURE__ */ d("span", {
					className: "ll-search__mirror",
					"aria-hidden": !0,
					ref: j,
					children: [
						D.map((e, t) => /* @__PURE__ */ u("span", {
							className: "ll-search__ch",
							children: e === " " ? "\xA0" : e
						}, t)),
						E && /* @__PURE__ */ u("span", { className: F("ll-search__caret", l === "always" && "is-steady") }),
						!_ && /* @__PURE__ */ u("span", {
							className: "ll-search__ph",
							children: r
						})
					]
				}),
				/* @__PURE__ */ u("input", {
					ref: A,
					className: "ll-search__input",
					type: "search",
					value: _,
					onScroll: M,
					onSelect: () => requestAnimationFrame(M),
					onKeyUp: M,
					placeholder: r,
					"aria-label": g["aria-label"] ?? r,
					onChange: (e) => v(e.target.value),
					onFocus: (e) => {
						b(!0), m?.(e);
					},
					onBlur: (e) => {
						b(!1), h?.(e);
					},
					...g
				})
			]
		}), /* @__PURE__ */ u("div", {
			className: "ll-search__chip",
			role: "status",
			"aria-live": "polite",
			style: {
				opacity: S,
				transform: `translateY(${(1 - S) * -6}px) scale(${.92 + .08 * S})`
			},
			children: S > .01 ? o(Math.round(w)) : ""
		})]
	});
}
// src/lib/controls/GlowUpload.tsx
function we({ fileName: e, progress: t, status: n, doneLabel: r = "Done", className: i, style: a, ...o }) {
	let s = x(t), c = (n ?? (s >= 1 ? "done" : "uploading")) === "done", l = O(+!!c, { duration: .2 });
	return /* @__PURE__ */ d("div", {
		className: F("ll-glow ll-upload", c && "is-done", i),
		"data-ll-track": "",
		style: {
			"--ll-i": .12 + .35 * s + .53 * l,
			"--ll-p": s,
			...a
		},
		...o,
		children: [
			/* @__PURE__ */ u(I, {}),
			/* @__PURE__ */ d("span", {
				className: "ll-upload__icon",
				children: [/* @__PURE__ */ u("span", {
					className: "ll-upload__glyph",
					style: { opacity: 1 - l },
					children: /* @__PURE__ */ u(ve, {
						width: 18,
						height: 18
					})
				}), /* @__PURE__ */ u("span", {
					className: "ll-upload__glyph is-check",
					style: {
						opacity: l,
						transform: `scale(${.6 + .4 * l})`
					},
					children: /* @__PURE__ */ u(ye, {
						width: 18,
						height: 18
					})
				})]
			}),
			/* @__PURE__ */ d("span", {
				className: "ll-upload__body",
				children: [/* @__PURE__ */ u("span", {
					className: "ll-upload__name",
					children: e
				}), /* @__PURE__ */ u("span", {
					className: "ll-upload__bar",
					role: "progressbar",
					"aria-valuemin": 0,
					"aria-valuemax": 100,
					"aria-valuenow": Math.round(s * 100),
					children: /* @__PURE__ */ u("span", { className: "ll-upload__fill" })
				})]
			}),
			/* @__PURE__ */ u("span", {
				className: "ll-upload__meta",
				"aria-live": "polite",
				children: c ? r : `${Math.round(s * 100)}%`
			})
		]
	});
}
// src/lib/controls/GlowSlider.tsx
function Te({ value: e, defaultValue: t = 50, onValueChange: n, min: r = 0, max: i = 100, step: a = 1, label: o = "VOLUME", showValue: l = !0, formatValue: f = (e) => Math.round(e), disabled: p, className: m, style: h, "aria-label": g }) {
	let [_, v] = k(e, t, n), y = s(null), b = s(!1), [S, C] = c(!1), w = x((_ - r) / (i - r || 1)), T = O(+!!S, { duration: .2 }), E = (e) => {
		b.current = e, C(e);
	}, D = (e) => {
		let t = Math.round((e - r) / a) * a + r;
		return x(Number(t.toFixed(6)), r, i);
	}, A = (e) => {
		let t = y.current.getBoundingClientRect();
		v(D(r + x((e.clientX - t.left) / t.width) * (i - r)));
	}, j = (e) => {
		let t = (i - r) / 10, n = {
			ArrowRight: (e) => e + a,
			ArrowUp: (e) => e + a,
			ArrowLeft: (e) => e - a,
			ArrowDown: (e) => e - a,
			PageUp: (e) => e + t,
			PageDown: (e) => e - t,
			Home: () => r,
			End: () => i
		}[e.key];
		n && (e.preventDefault(), v((e) => D(n(e))));
	};
	return /* @__PURE__ */ d("div", {
		className: F("ll-slider", p && "is-disabled", m),
		style: {
			"--ll-pct": w,
			"--ll-i": .12 + .2 * w,
			...h
		},
		children: [(o != null || l) && /* @__PURE__ */ d("div", {
			className: "ll-slider__head",
			children: [/* @__PURE__ */ u("span", {
				className: "ll-slider__label",
				children: o
			}), l && /* @__PURE__ */ u("span", {
				className: "ll-slider__value",
				children: f(_)
			})]
		}), /* @__PURE__ */ d("div", {
			ref: y,
			className: "ll-glow ll-slider__track",
			"data-ll-track": "",
			onPointerDown: (e) => {
				p || (E(!0), e.currentTarget.setPointerCapture?.(e.pointerId), A(e));
			},
			onPointerMove: (e) => b.current && A(e),
			onPointerUp: () => E(!1),
			onPointerCancel: () => E(!1),
			children: [
				/* @__PURE__ */ u(I, {}),
				/* @__PURE__ */ u("span", { className: "ll-slider__fill" }),
				/* @__PURE__ */ u("span", {
					className: "ll-glow ll-slider__thumb",
					role: "slider",
					tabIndex: p ? -1 : 0,
					"aria-label": g ?? (typeof o == "string" ? o : void 0),
					"aria-valuemin": r,
					"aria-valuemax": i,
					"aria-valuenow": Math.round(_ * 1e3) / 1e3,
					"aria-disabled": p || void 0,
					onKeyDown: p ? void 0 : j,
					style: { "--ll-active": T },
					children: /* @__PURE__ */ u(I, {})
				})
			]
		})]
	});
}
// src/lib/controls/HoloPass.tsx
function Ee(e, t = 62) {
	let n = 0x811c9dc5;
	for (let t of e) n = Math.imul(n ^ t.charCodeAt(0), 16777619);
	let r = [];
	for (let e = 0; e < t; e++) n = Math.imul(n ^ n >>> 13, 0x4bf19f61), r.push(1 + +((n >>> 8) % 4 == 0));
	return r;
}
function De({ brand: e = "LIGHTLOOP", serial: t = "NO. 001", title: n = "Prism", meta: r = "LOOP PASS · 8 STOPS", collected: i, defaultCollected: a = !1, onCollectedChange: c, collectedLabel: l = "Collected", float: f = !0, tilt: p = !0, code: m = "lightloop", className: h, style: g }) {
	let [_, v] = k(i, a, c), y = O(+!!_, {
		duration: .38,
		ease: T
	}), b = O(+!!_, { duration: .5 }), x = s(null), S = s(null), C = s({
		x: 0,
		y: 0
	}), w = ce(), E = o(() => Ee(m), [m]);
	return D(() => {
		let e = x.current;
		if (!e) return;
		let t = w(), n = S.current ?? {
			x: 0,
			y: 0
		};
		C.current.x += (n.x - C.current.x) * .12, C.current.y += (n.y - C.current.y) * .12;
		let r = f ? Math.sin(t * Math.PI * 2 / 6.2) : 0, i = f ? Math.sin(t * Math.PI * 2 / 4.4 + 1.1) : 0, a = f ? Math.sin(t * Math.PI * 2 / 5.1 + .4) : 0, o = r * 4 + C.current.x * 12, s = i * 3 - C.current.y * 12;
		e.style.transform = `perspective(900px) translateY(${(a * 4).toFixed(2)}px) rotateX(${s.toFixed(2)}deg) rotateY(${o.toFixed(2)}deg)`, e.style.setProperty("--ll-sheen", `${(50 + r * 30 + C.current.x * 40).toFixed(1)}%`), e.style.setProperty("--ll-sheen-a", `${(120 + i * 25 + t * 8) % 360}deg`);
	}, f || p), /* @__PURE__ */ d("button", {
		ref: x,
		type: "button",
		"aria-pressed": _,
		className: F("ll-glow ll-pass", _ && "is-collected", h),
		"data-ll-track": "",
		style: {
			"--ll-i": .3 + .7 * b,
			...g
		},
		onClick: () => v(!_),
		onPointerMove: (e) => {
			if (!p) return;
			let t = e.currentTarget.getBoundingClientRect();
			S.current = {
				x: (e.clientX - t.left) / t.width - .5,
				y: (e.clientY - t.top) / t.height - .5
			};
		},
		onPointerLeave: () => S.current = null,
		children: [
			/* @__PURE__ */ u("span", {
				className: "ll-pass__holo",
				"aria-hidden": !0
			}),
			/* @__PURE__ */ u(I, {}),
			/* @__PURE__ */ d("span", {
				className: "ll-pass__top",
				children: [/* @__PURE__ */ u("span", {
					className: "ll-pass__brand",
					children: e
				}), /* @__PURE__ */ u("span", {
					className: "ll-pass__serial",
					children: t
				})]
			}),
			/* @__PURE__ */ u("span", {
				className: "ll-pass__orb",
				"aria-hidden": !0,
				children: /* @__PURE__ */ u("span", { className: "ll-pass__orb-core" })
			}),
			/* @__PURE__ */ d("span", {
				className: "ll-pass__badge",
				style: {
					opacity: Math.min(1, y * 1.4),
					transform: `translateX(-50%) scale(${Math.max(0, y)})`
				},
				children: [
					/* @__PURE__ */ u(ye, {
						width: 12,
						height: 12
					}),
					" ",
					l
				]
			}),
			/* @__PURE__ */ u("span", {
				className: "ll-pass__title",
				children: n
			}),
			/* @__PURE__ */ u("span", {
				className: "ll-pass__meta",
				children: r
			}),
			/* @__PURE__ */ u("span", {
				className: "ll-pass__code",
				"aria-hidden": !0,
				children: E.map((e, t) => /* @__PURE__ */ u("i", { style: { width: e } }, t))
			})
		]
	});
}
// src/lib/core/RollingText.tsx
function Oe({ text: e, direction: t, duration: n = .26, className: r }) {
	let [i, a] = c({
		from: e,
		to: e,
		key: 0,
		dir: 1
	});
	if (i.to !== e) {
		let n = parseFloat(i.to), r = parseFloat(e), o = t ?? (Number.isFinite(n) && Number.isFinite(r) && r < n ? -1 : 1);
		a({
			from: i.to,
			to: e,
			key: i.key + 1,
			dir: o
		});
	}
	let o = O(i.key, {
		duration: n,
		ease: w
	}), s = Math.min(1, Math.max(0, 1 - (i.key - o))), l = .62;
	return /* @__PURE__ */ d("span", {
		className: F("ll-roll", r),
		children: [
			/* @__PURE__ */ u("span", {
				className: "ll-roll__sizer",
				"aria-hidden": !0,
				children: i.to
			}),
			s < 1 && /* @__PURE__ */ u("span", {
				className: "ll-roll__item",
				"aria-hidden": !0,
				style: {
					transform: `translateY(${-i.dir * s * l * 100}%)`,
					opacity: 1 - s
				},
				children: i.from
			}),
			/* @__PURE__ */ u("span", {
				className: "ll-roll__item",
				style: {
					transform: `translateY(${i.dir * (1 - s) * l * 100}%)`,
					opacity: s < 1 ? s : 1
				},
				children: i.to
			})
		]
	});
}
// src/lib/controls/GlowStepper.tsx
function ke({ value: e, defaultValue: t = 21.5, onValueChange: n, min: r = -1e400, max: i = 1e400, step: a = .5, label: o = "LIVING ROOM", unit: s = "°C", format: c = (e) => e.toFixed(1), disabled: l, className: f, style: p }) {
	let [m, h] = k(e, t, n), g = (e) => h((t) => x(Number((t + e).toFixed(6)), r, i)), _ = O(x(Number.isFinite(r) && Number.isFinite(i) ? (m - r) / (i - r) : .6), { duration: .4 });
	return /* @__PURE__ */ d("div", {
		className: F("ll-stepper", l && "is-disabled", f),
		style: {
			"--ll-i": .35 + .65 * _,
			...p
		},
		children: [o != null && /* @__PURE__ */ u("div", {
			className: "ll-stepper__label",
			children: o
		}), /* @__PURE__ */ d("div", {
			className: "ll-glow ll-stepper__body",
			"data-ll-track": "",
			role: "group",
			"aria-label": typeof o == "string" ? o : void 0,
			children: [
				/* @__PURE__ */ u(I, {}),
				/* @__PURE__ */ u("button", {
					type: "button",
					className: "ll-stepper__btn",
					"aria-label": "Decrease",
					disabled: l || m - a < r,
					onClick: () => g(-a),
					children: /* @__PURE__ */ u(be, {
						width: 22,
						height: 22
					})
				}),
				/* @__PURE__ */ d("output", {
					className: "ll-stepper__value",
					"aria-live": "polite",
					children: [/* @__PURE__ */ u(Oe, { text: c(m) }), s != null && /* @__PURE__ */ u("span", {
						className: "ll-stepper__unit",
						children: s
					})]
				}),
				/* @__PURE__ */ u("button", {
					type: "button",
					className: "ll-stepper__btn",
					"aria-label": "Increase",
					disabled: l || m + a > i,
					onClick: () => g(a),
					children: /* @__PURE__ */ u(xe, {
						width: 22,
						height: 22
					})
				})
			]
		})]
	});
}
// src/lib/controls/GlowRating.tsx
var Ae = [
	"#ffb347",
	"#ff4f8b",
	"#b45cff",
	"#5674ff",
	"#3fd2ff"
];
function je({ filled: e, color: t, preview: n }) {
	let r = O(+!!e, {
		duration: .26,
		ease: w
	}), i = Math.sin(Math.PI * r) * (e ? .28 : .08);
	return /* @__PURE__ */ d("span", {
		className: "ll-rating__star",
		style: {
			"--ll-star": t,
			"--ll-f": r,
			transform: `scale(${1 + i + (n ? .08 : 0)})`
		},
		children: [/* @__PURE__ */ u(Se, { className: "ll-rating__outline" }), /* @__PURE__ */ u(Se, {
			className: "ll-rating__solid",
			filled: !0,
			style: { opacity: r }
		})]
	});
}
function Me({ value: e, defaultValue: t = 0, onValueChange: n, max: r = 5, colors: i = Ae, thanksLabel: a = "THANKS FOR RATING", label: o = "Rating", disabled: s, className: l, style: f }) {
	let [p, m] = k(e, t, n), [h, g] = c(null), _ = O(+(p >= r), { duration: .35 }), v = O(p / r, { duration: .3 }), y = h ?? p, b = (e) => {
		if (!s) {
			if (e.key === "ArrowRight" || e.key === "ArrowUp") m((e) => Math.min(r, e + 1));
			else if (e.key === "ArrowLeft" || e.key === "ArrowDown") m((e) => Math.max(0, e - 1));
			else return;
			e.preventDefault();
		}
	};
	return /* @__PURE__ */ d("div", {
		className: F("ll-rating", s && "is-disabled", l),
		style: {
			"--ll-i": .15 + .5 * v + .35 * _,
			...f
		},
		children: [/* @__PURE__ */ d("div", {
			className: "ll-glow ll-rating__body",
			"data-ll-track": "",
			role: "radiogroup",
			"aria-label": o,
			onKeyDown: b,
			onPointerLeave: () => g(null),
			children: [/* @__PURE__ */ u(I, {}), Array.from({ length: r }, (e, t) => /* @__PURE__ */ u("button", {
				type: "button",
				role: "radio",
				"aria-checked": p === t + 1,
				"aria-label": `${t + 1} of ${r}`,
				tabIndex: (p || 1) === t + 1 ? 0 : -1,
				disabled: s,
				className: "ll-rating__btn",
				onPointerEnter: (e) => e.pointerType === "mouse" && g(t + 1),
				onClick: () => {
					g(null), m((e) => e === t + 1 ? 0 : t + 1);
				},
				children: /* @__PURE__ */ u(je, {
					filled: t < y,
					color: i[t % i.length],
					preview: h !== null && t < h
				})
			}, t))]
		}), /* @__PURE__ */ u("div", {
			className: "ll-rating__thanks",
			"aria-live": "polite",
			style: { opacity: _ },
			children: p >= r || _ > .01 ? a : null
		})]
	});
}
// src/lib/controls/GlowSegment.tsx
var Ne = (e) => typeof e == "string" ? {
	value: e,
	label: e
} : e;
function Pe({ options: e = [
	"Day",
	"Week",
	"Month"
], value: t, defaultValue: n, onValueChange: r, label: i = "RANGE", disabled: a, className: o, style: s }) {
	let c = e.map(Ne), [l, f] = k(t, n ?? c[0]?.value ?? "", r), p = Math.max(0, c.findIndex((e) => e.value === l)), m = O(p, {
		duration: .3,
		ease: w
	}), h = (e) => {
		if (a) return;
		let t = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
		t && (e.preventDefault(), f((e) => {
			let n = Math.max(0, c.findIndex((t) => t.value === e));
			return c[(n + t + c.length) % c.length].value;
		}));
	};
	return /* @__PURE__ */ d("div", {
		className: F("ll-segment", a && "is-disabled", o),
		style: {
			"--ll-n": c.length,
			"--ll-pos": m,
			...s
		},
		children: [i != null && /* @__PURE__ */ u("div", {
			className: "ll-segment__label",
			children: i
		}), /* @__PURE__ */ d("div", {
			className: "ll-glow ll-segment__body",
			"data-ll-track": "",
			role: "radiogroup",
			"aria-label": typeof i == "string" ? i : void 0,
			onKeyDown: h,
			children: [
				/* @__PURE__ */ u(I, {}),
				/* @__PURE__ */ u("span", {
					className: "ll-glow ll-segment__thumb",
					"aria-hidden": !0,
					children: /* @__PURE__ */ u(I, {})
				}),
				c.map((e, t) => /* @__PURE__ */ u("button", {
					type: "button",
					role: "radio",
					"aria-checked": t === p,
					tabIndex: t === p ? 0 : -1,
					disabled: a,
					className: "ll-segment__opt",
					style: { "--ll-sel": Math.max(0, 1 - Math.abs(m - t)) },
					onClick: () => f(e.value),
					children: e.label
				}, e.value))
			]
		})]
	});
}
// src/lib/controls/FocusTimer.tsx
var Fe = (e) => {
	let t = Math.max(0, Math.ceil(e - 1e-6));
	return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};
function Ie({ duration: e = 1500, remaining: t, status: n, autoStart: r = !1, onStatusChange: i, onComplete: a, label: o = "FOCUS", doneLabel: l = "DONE", format: f = Fe, className: p, style: m }) {
	let [h, _] = c(r ? "running" : "idle"), [v, y] = c(e), b = n ?? h, S = t ?? v, w = s(g()), E = (e) => {
		n === void 0 && _(e), i?.(e);
	};
	D(() => {
		let e = g(), n = e - w.current;
		if (w.current = e, t !== void 0 || b !== "running") return;
		let r = Math.max(0, v - n);
		y(r), r <= 0 && (E("done"), a?.());
	}, b === "running" && t === void 0);
	let k = b === "done", A = O(+!!k, {
		duration: k ? .42 : .7,
		ease: C
	}), j = O(+!!k, {
		duration: .42,
		ease: T
	}), M = O(k ? 1 : x(S / (e || 1)), { duration: k ? .4 : .12 });
	return /* @__PURE__ */ d("button", {
		type: "button",
		className: F("ll-glow ll-timer", k && "is-done", b === "running" && "is-running", p),
		"data-ll-track": "",
		"aria-label": k ? "Session complete. Restart timer" : b === "running" ? "Pause timer" : "Start timer",
		style: {
			"--ll-i": .04 + .12 * M + .3 * A,
			"--ll-frac": M,
			...m
		},
		onClick: () => {
			w.current = g(), k ? (t === void 0 && y(e), E("idle")) : E(b === "running" ? "idle" : "running");
		},
		children: [
			/* @__PURE__ */ u(I, {}),
			/* @__PURE__ */ u("span", {
				className: "ll-timer__arc",
				"aria-hidden": !0,
				children: /* @__PURE__ */ u(I, {})
			}),
			/* @__PURE__ */ u("span", {
				className: "ll-timer__digits",
				style: { opacity: 1 - A },
				"aria-live": "off",
				children: /* @__PURE__ */ u(Oe, { text: f(S) })
			}),
			/* @__PURE__ */ u("span", {
				className: "ll-timer__check",
				"aria-hidden": !0,
				style: {
					opacity: A,
					transform: `translate(-50%, -50%) scale(${k ? Math.max(0, .4 + .6 * j) : 1})`
				},
				children: /* @__PURE__ */ u(ye, {
					width: 22,
					height: 22
				})
			}),
			/* @__PURE__ */ d("span", {
				className: "ll-timer__sub",
				children: [/* @__PURE__ */ u("span", {
					style: { opacity: 1 - A },
					children: o
				}), /* @__PURE__ */ u("span", {
					style: { opacity: A },
					children: l
				})]
			})
		]
	});
}
// src/lib/moments/kit.tsx
var R = "#ffffff", Le = "#a1a1a6", z = (e, t, n) => x((e - t) / (n - t)), B = (e, t, n) => e + (t - e) * n, V = (e) => e < .5 ? 4 * e * e * e : 1 - (-2 * e + 2) ** 3 / 2, H = (e) => 1 - (1 - e) ** 3, Re = (e) => e * e * e, U = (e) => e <= 0 ? 0 : 1 + 2.7 * (e - 1) ** 3 + 1.7 * (e - 1) ** 2, W = (e) => e * Math.PI / 180, G = (e, t) => ({
	x: e * Math.cos(W(t)),
	y: e * Math.sin(W(t))
});
function K(e, t, n) {
	let r = parseInt(e.slice(1), 16), i = parseInt(t.slice(1), 16), a = (e) => {
		let t = r >> e & 255, a = i >> e & 255;
		return Math.round(t + (a - t) * x(n));
	};
	return `rgb(${a(16)},${a(8)},${a(0)})`;
}
function q(e, t, n, r = 0, i = 0) {
	let a = n - t;
	if (Math.abs(a) >= 359.99) return `M ${r + e} ${i} A ${e} ${e} 0 1 1 ${r - e} ${i} A ${e} ${e} 0 1 1 ${r + e} ${i}`;
	let o = G(e, t), s = G(e, n), c = +(Math.abs(a) > 180), l = +(a >= 0);
	return `M ${r + o.x} ${i + o.y} A ${e} ${e} 0 ${c} ${l} ${r + s.x} ${i + s.y}`;
}
var J, ze = /* @__PURE__ */ new Map();
function Y(e, t, n = 600) {
	let r = `${n}|${t}|${e}`, i = ze.get(r);
	if (i !== void 0) return i;
	if (J === void 0) try {
		J = typeof document < "u" ? document.createElement("canvas").getContext("2d") : null;
	} catch {
		J = null;
	}
	let a = e.length * t * .56;
	if (J) {
		J.font = `${n} ${t}px Inter, -apple-system, system-ui, sans-serif`;
		let r = J.measureText(e).width;
		r > 0 && (a = r);
	}
	return ze.set(r, a), a;
}
function X({ from: e, to: t, u: n, dir: r, dist: i = 24, clipId: a }) {
	return /* @__PURE__ */ d("g", {
		clipPath: `url(#${a})`,
		children: [n < 1 && /* @__PURE__ */ u("g", {
			transform: `translate(0 ${-r * i * n})`,
			children: e
		}), n > 0 && /* @__PURE__ */ u("g", {
			transform: `translate(0 ${r * i * (1 - n)})`,
			children: t
		})]
	});
}
var Z = ({ x: e = 0, y: t = 0, s: n = 1, w: r = 2.2, color: i = R, draw: a = 1 }) => /* @__PURE__ */ u("path", {
	d: "M -5 0.5 L -1.6 4 L 5.5 -4",
	transform: `translate(${e} ${t}) scale(${n})`,
	fill: "none",
	stroke: i,
	strokeWidth: r / n,
	strokeLinecap: "round",
	strokeLinejoin: "round",
	pathLength: 1,
	strokeDasharray: a < 1 ? `${a} 1` : void 0
}), Q = ({ x: e, y: t = 0, text: n, size: r = 15, weight: i = 600, color: a = R, anchor: o = "start" }) => /* @__PURE__ */ u("text", {
	x: e,
	y: t,
	fontSize: r,
	fontWeight: i,
	fill: a,
	textAnchor: o,
	dominantBaseline: "central",
	className: "lm-text",
	children: n
});
function Be({ def: e, autoplay: n = !0, on: r, defaultOn: a, onToggle: o, value: l, defaultValue: d, onValueChange: f, autoValue: p, data: m, size: h = 140, className: g, style: _ }) {
	let v = ce(), [, y] = c(0), b = s(null), S = s(r), C = s({
		v: NaN,
		pv: NaN,
		at: 0,
		lastV: NaN,
		lastT: 0,
		speed: 0
	}), w = s(!n), [T, E] = e.box ?? [70, 55], D = e.mode === "toggle" && r !== void 0 || e.mode === "value" && l !== void 0;
	if ((!n || D) && !b.current) {
		let t = v();
		b.current = {
			k: 0,
			at: -1e6,
			on: r ?? a ?? e.onAfter ?? !1,
			shift: 0,
			paused: null,
			v: l ?? d ?? e.auto?.(t) ?? e.min ?? 0,
			vFrom: NaN,
			vAt: -1e6
		};
	}
	le(() => y((e) => (e + 1) % 1e9));
	let O = i().replace(/:/g, ""), k = v(), A = $(e, k, b.current, p);
	A.id = O, m && !b.current && (A.data = m(k)), e.mode === "toggle" && r !== void 0 && r !== S.current && (S.current = r, r !== A.on && (b.current = {
		k: A.k + 1,
		at: k,
		on: r,
		shift: 0,
		paused: null,
		v: A.v,
		vFrom: NaN,
		vAt: -1e6
	}, Object.assign(A, $(e, k, b.current, p), { id: O }))), e.mode === "value" && l !== void 0 && b.current && l !== b.current.v && (b.current = {
		...b.current,
		vFrom: A.v,
		vAt: k,
		v: l
	}, Object.assign(A, $(e, k, b.current, p), { id: O }));
	let j = C.current;
	if (e.mode === "value") {
		Number.isNaN(j.v) ? (j.v = A.v, j.pv = A.v, j.at = -1e6) : A.v !== j.v && (Math.round(A.v) === A.v && Math.round(j.v) === j.v && (j.pv = j.v, j.at = k), j.v = A.v);
		let e = k - j.lastT;
		if (e > .001) {
			let t = Number.isNaN(j.lastV) ? 0 : Math.abs(A.v - j.lastV) / e;
			j.speed += (Math.min(t, 6) - j.speed) * Math.min(1, e * 12), j.lastV = A.v, j.lastT = k;
		}
		A.pv = j.pv, A.ve = k - j.at, A.speed = j.speed;
	}
	let M = t(() => {
		if (!b.current) {
			let t = v(), n = $(e, t, null, p);
			b.current = {
				k: n.k,
				at: t - n.e,
				on: n.on,
				shift: 0,
				paused: null,
				v: n.v,
				vFrom: NaN,
				vAt: -1e6
			}, w.current = !0;
		}
		return b.current;
	}, [
		v,
		e,
		p
	]);
	A.set = t((t) => {
		let n = M(), r = x(typeof t == "function" ? t(n.v) : t, e.min ?? -1e400, e.max ?? 1e400);
		if (r === n.v) return;
		let i = v(), a = $(e, i, n, p).v;
		b.current = {
			...n,
			v: r,
			vFrom: a,
			vAt: i
		}, f?.(r), y((e) => e + 1);
	}, [
		M,
		e,
		v,
		p,
		f
	]);
	let N = () => {
		let t = v(), n = M();
		if (e.mode === "toggle") {
			let i = !$(e, t, n, p).on;
			if (r !== void 0) {
				o?.(i);
				return;
			}
			b.current = {
				...n,
				k: n.k + 1,
				at: t,
				on: i
			}, o?.(i);
		} else e.mode === "cycle" ? b.current = {
			...n,
			k: n.k + 1,
			at: t
		} : e.mode === "loop" && (n.paused === null ? b.current = {
			...n,
			paused: t - n.shift
		} : b.current = {
			...n,
			paused: null,
			shift: t - n.paused
		});
		y((e) => e + 1);
	}, P = e.mode !== "value", ee = e.aria?.(A) ?? e.name;
	return /* @__PURE__ */ u("div", {
		className: F("lm-moment", g),
		style: {
			width: h,
			height: h * E / T,
			..._
		},
		role: P ? "button" : "group",
		tabIndex: P ? 0 : void 0,
		"aria-label": ee,
		"aria-pressed": e.mode === "toggle" ? A.on : void 0,
		"data-moment": e.id,
		"data-state": e.mode === "toggle" ? A.on ? "on" : "off" : e.mode === "value" ? String(Math.round(A.v * 1e3) / 1e3) : void 0,
		onClick: P ? N : void 0,
		onKeyDown: P ? (e) => {
			(e.key === "Enter" || e.key === " ") && (e.preventDefault(), N());
		} : void 0,
		children: /* @__PURE__ */ u("svg", {
			viewBox: `${-T} ${-E} ${T * 2} ${E * 2}`,
			width: "100%",
			height: "100%",
			"aria-hidden": P || void 0,
			overflow: "visible",
			children: e.scale ? /* @__PURE__ */ u("g", {
				transform: `scale(${e.scale})`,
				children: e.draw(A)
			}) : e.draw(A)
		})
	});
}
function $(e, t, n, r) {
	let i = {
		t,
		on: !1,
		e: 1e6,
		k: 0,
		v: 0,
		pv: 0,
		ve: 1e6,
		speed: 0,
		manual: !!n,
		id: "",
		set: () => {}
	}, a = e.phase ?? 0;
	switch (e.mode) {
		case "loop": return n && (i.t = n.paused ?? t - n.shift), i;
		case "toggle": {
			if (n) return i.on = n.on, i.k = n.k, i.e = t - n.at, i;
			let r = e.period, o = r * (e.split ?? .5), s = Math.floor((t - a) / r), c = t - a - s * r, l = c < o;
			return i.k = s * 2 + +!l, i.e = l ? c : c - o, i.on = l ? !!e.onAfter : !e.onAfter, i;
		}
		case "cycle": {
			if (n) return i.k = n.k, i.e = Math.min(t - n.at, e.rest ?? e.period - .001), i;
			let r = Math.floor((t - a) / e.period);
			return i.k = r, i.e = t - (a + r * e.period), i;
		}
		case "value":
			if (n) {
				let r = e.tween ?? 0, a = r > 0 && !Number.isNaN(n.vFrom) ? Math.min(1, Math.max(0, (t - n.vAt) / r)) : 1, o = a < .5 ? 4 * a * a * a : 1 - (-2 * a + 2) ** 3 / 2;
				i.v = a >= 1 ? n.v : n.vFrom + (n.v - n.vFrom) * o;
			} else i.v = (r ?? e.auto)?.(t) ?? e.min ?? 0;
			return i;
	}
}
function Ve({ chrome: e = !0, className: t, style: n, ...r }) {
	return /* @__PURE__ */ d("section", {
		className: F("lm-card", t),
		style: n,
		"data-cell": r.def.n,
		children: [
			e && /* @__PURE__ */ u("span", {
				className: "lm-card__n",
				children: r.def.n
			}),
			/* @__PURE__ */ u(Be, {
				...r,
				className: "lm-card__moment"
			}),
			e && /* @__PURE__ */ u("span", {
				className: "lm-card__name",
				children: r.def.name
			})
		]
	});
}
// src/lib/moments/set-a.tsx
var He = "M0 11.5 C -9 5.5 -16.5 0 -16.5 -6.5 C -16.5 -11.5 -12.8 -14.5 -8.8 -14.5 C -5 -14.5 -1.8 -12.4 0 -9.2 C 1.8 -12.4 5 -14.5 8.8 -14.5 C 12.8 -14.5 16.5 -11.5 16.5 -6.5 C 16.5 0 9 5.5 0 11.5 Z", Ue = (e) => `M ${e.map((e) => e.join(" ")).join(" L ")} Z`, We = (e, t, n) => e.map((e, r) => [B(e[0], t[r][0], n), B(e[1], t[r][1], n)]), Ge = {
	id: "orbit-pair",
	n: "01",
	name: "Orbit Pair",
	zh: "双星环绕",
	desc: "两颗星沿圆环追逐，速度时快时慢。点击暂停 / 继续。",
	mode: "loop",
	period: 2,
	draw: ({ t: e }) => {
		let t = 15 + 180 * e, n = t + 180 + 15 * Math.cos(Math.PI * e), r = G(26, t), i = G(26, n);
		return /* @__PURE__ */ d(l, { children: [
			/* @__PURE__ */ u("circle", {
				r: 26,
				fill: "none",
				stroke: "#48484d",
				strokeWidth: 1.6
			}),
			/* @__PURE__ */ u("circle", {
				cx: i.x,
				cy: i.y,
				r: 2.8,
				fill: "#8e8e93"
			}),
			/* @__PURE__ */ u("circle", {
				cx: r.x,
				cy: r.y,
				r: 4.6,
				fill: R
			})
		] });
	}
}, Ke = {
	id: "switch",
	n: "02",
	name: "Switch",
	zh: "开关",
	desc: "圆钮在滑动途中拉长成胶囊，开为白色描边，关为灰色。",
	mode: "toggle",
	period: 4 / 3,
	phase: .12,
	onAfter: !1,
	aria: (e) => `Switch ${e.on ? "on" : "off"}`,
	draw: ({ on: e, e: t }) => {
		let n = V(z(t, 0, .36)), r = e ? n : 1 - n, i = B(-23, 23, r), a = 24 + Math.sin(Math.PI * n) * 22, o = K(Le, R, r), s = K("#8e8e93", R, r);
		return /* @__PURE__ */ d(l, { children: [/* @__PURE__ */ u("rect", {
			x: -41,
			y: -17.5,
			width: 82,
			height: 35,
			rx: 17.5,
			fill: "none",
			stroke: o,
			strokeWidth: 2.2
		}), /* @__PURE__ */ u("rect", {
			x: i - a / 2,
			y: -12,
			width: a,
			height: 24,
			rx: 12,
			fill: s
		})] });
	}
}, qe = {
	id: "like",
	n: "03",
	name: "Like",
	zh: "点赞",
	desc: "取消时实心缩回；点赞时爱心弹出、一圈小点散开，数字滚动 128 ⇄ 129。",
	mode: "toggle",
	period: 1.69,
	phase: .12,
	split: .52,
	onAfter: !1,
	aria: (e) => `Like, ${e.on ? 129 : 128}`,
	draw: ({ on: e, e: t, id: n }) => {
		let r = z(t, 0, e ? .5 : .38), i = e ? U(z(t, .14, .46)) : 1 - V(r), a = e ? 1 + .14 * Math.sin(Math.PI * z(t, 0, .45)) : 1 - .08 * Math.sin(Math.PI * r), o = e ? z(t, 0, .62) : 1, s = V(z(t, .06, .36)), c = (e, t = R) => /* @__PURE__ */ u(Q, {
			x: 2,
			y: 1,
			text: e,
			size: 20,
			color: t
		});
		return /* @__PURE__ */ d(l, { children: [
			/* @__PURE__ */ u("defs", { children: /* @__PURE__ */ u("clipPath", {
				id: `${n}c`,
				children: /* @__PURE__ */ u("rect", {
					x: 0,
					y: -12,
					width: 44,
					height: 25
				})
			}) }),
			/* @__PURE__ */ d("g", {
				transform: `translate(-26 1) scale(${a})`,
				children: [
					/* @__PURE__ */ u("path", {
						d: He,
						fill: "none",
						stroke: R,
						strokeWidth: 2.3,
						strokeLinejoin: "round"
					}),
					i > .001 && /* @__PURE__ */ u("path", {
						d: He,
						fill: "#ffffff",
						transform: `scale(${Math.min(1.02, i)})`
					}),
					o < 1 && Array.from({ length: 8 }, (e, t) => {
						let n = G(20 + 14 * H(o), t * 45 - 90);
						return /* @__PURE__ */ u("circle", {
							cx: n.x,
							cy: n.y - 1,
							r: 1.6 * (1 - o) + .4,
							fill: "#ffffff",
							opacity: 1 - o
						}, t);
					})
				]
			}),
			/* @__PURE__ */ u(X, {
				clipId: `${n}c`,
				u: s,
				dir: e ? 1 : -1,
				from: c(e ? "128" : "129"),
				to: c(e ? "129" : "128"),
				dist: 18
			})
		] });
	}
}, Je = [
	[-13.5, -18.5],
	[-1.8, -18.5],
	[-1.8, 18.5],
	[-13.5, 18.5]
], Ye = [
	[1.8, -18.5],
	[13.5, -18.5],
	[13.5, 18.5],
	[1.8, 18.5]
], Xe = [
	[-10, -19],
	[4, -10.8],
	[4, 10.8],
	[-10, 19]
], Ze = [
	[4, -10.8],
	[20, 0],
	[20, 0],
	[4, 10.8]
], Qe = {
	scale: 1.06,
	id: "play-pause",
	n: "04",
	name: "Play / Pause",
	zh: "播放 / 暂停",
	desc: "两根暂停条变形拼成三角形，外圈波纹一闪而过。",
	mode: "toggle",
	period: 1.2,
	phase: .05,
	onAfter: !0,
	aria: (e) => e.on ? "Pause" : "Play",
	draw: ({ on: e, e: t }) => {
		let n = V(z(t, .03, .38)), r = e ? n : 1 - n, i = z(t, 0, .55), a = i < 1 ? Math.min(1, i * 8) * (1 - i) : 0;
		return /* @__PURE__ */ d(l, { children: [
			a > .01 && /* @__PURE__ */ u("circle", {
				r: 29 + 3 * i,
				fill: "none",
				stroke: "#ffffff",
				strokeWidth: 1.6,
				opacity: a * .85
			}),
			/* @__PURE__ */ u("path", {
				d: Ue(We(Je, Xe, r)),
				fill: R
			}),
			/* @__PURE__ */ u("path", {
				d: Ue(We(Ye, Ze, r)),
				fill: R
			})
		] });
	}
}, $e = {
	id: "checkbox",
	n: "05",
	name: "Checkbox",
	zh: "复选框",
	desc: "勾选时方框弹一下、对勾画出来；取消时缩回成空框，文字变灰。",
	mode: "toggle",
	period: 1.5,
	phase: .2,
	onAfter: !1,
	aria: (e) => `Remember, ${e.on ? "checked" : "unchecked"}`,
	draw: ({ on: e, e: t }) => {
		let n = z(t, 0, e ? .38 : .3), r = e ? V(n) : 1 - V(n), i = e ? 1 + .14 * Math.sin(Math.PI * n) : 1, a = e ? z(t, .12, .36) : 1 - z(t, 0, .12), o = Math.max(.001, r);
		return /* @__PURE__ */ d(l, { children: [/* @__PURE__ */ d("g", {
			transform: `translate(-39 1) scale(${i})`,
			children: [
				/* @__PURE__ */ u("rect", {
					x: -10,
					y: -10,
					width: 20,
					height: 20,
					rx: 5,
					fill: "none",
					stroke: K(Le, R, r),
					strokeWidth: 1.8
				}),
				/* @__PURE__ */ u("rect", {
					x: -10,
					y: -10,
					width: 20,
					height: 20,
					rx: 5,
					fill: K("#8e8e93", R, z(r, .6, 1)),
					transform: `scale(${o})`,
					opacity: Math.min(1, r * 1.5)
				}),
				a > .01 && /* @__PURE__ */ u(Z, {
					s: 1.1,
					w: 2.4,
					color: "#111",
					draw: a
				})
			]
		}), /* @__PURE__ */ u(Q, {
			x: -17,
			y: 1,
			text: "Remember",
			size: 14.5,
			color: K(Le, R, r)
		})] });
	}
}, et = {
	id: "dash-ring",
	n: "06",
	name: "Dash Ring",
	zh: "虚线进度环",
	desc: "白色弧段沿虚线圆环旋转，长度一伸一缩。点击暂停 / 继续。",
	mode: "loop",
	period: 3,
	draw: ({ t: e }) => {
		let t = 73 + 120 * e, n = 131 + 59 * Math.cos(2 * Math.PI * (e - .1) / 1.5), r = t + n / 2;
		return /* @__PURE__ */ d(l, { children: [/* @__PURE__ */ u("circle", {
			r: 26,
			fill: "none",
			stroke: "#4a4a4f",
			strokeWidth: 2,
			strokeDasharray: "2.6 4.2"
		}), /* @__PURE__ */ u("path", {
			d: q(26, r - n / 2, r + n / 2),
			fill: "none",
			stroke: R,
			strokeWidth: 3.4,
			strokeLinecap: "round"
		})] });
	}
}, tt = ({ x: e, y: t, rot: n, o: r = 1 }) => /* @__PURE__ */ u("g", {
	transform: `translate(${e} ${t}) rotate(${n})`,
	opacity: r,
	children: /* @__PURE__ */ u("path", {
		d: "M0 6.5 V -6.5 M -5 -1.5 L 0 -6.5 L 5 -1.5",
		fill: "none",
		stroke: R,
		strokeWidth: 2.2,
		strokeLinecap: "round",
		strokeLinejoin: "round"
	})
}), nt = {
	id: "send",
	n: "07",
	name: "Send",
	zh: "发送",
	desc: "Sent ✓ 滚回 Send ↗，箭头转正后飞出，再滚出 Sent ✓。",
	mode: "cycle",
	period: 2.4,
	phase: 0,
	rest: 2.39,
	aria: () => "Send",
	draw: ({ e, id: t }) => {
		let n = V(z(e, .15, .42)), r = V(z(e, .82, 1)), i = z(e, 1.06, 1.38), a = V(z(e, 1.12, 1.4)), o = V(z(e, 1.38, 1.7)), s = Y("Send", 17), c = Y("Sent", 17), f = 1 - a, p = e < 1 ? 97 : o > 0 ? B(84, 97, o) : B(97, 84, a), m = -(c + 18) / 2, h = B(-(s + 19) / 2, -s / 2, 1 - f), g = i >= 1, _ = /* @__PURE__ */ d(l, { children: [/* @__PURE__ */ u(Q, {
			x: m,
			text: "Sent",
			size: 17
		}), /* @__PURE__ */ u(Z, {
			x: m + c + 9,
			y: .5,
			s: 1,
			w: 2.2
		})] }), v = /* @__PURE__ */ d(l, { children: [/* @__PURE__ */ u(Q, {
			x: h,
			text: "Send",
			size: 17
		}), !g && /* @__PURE__ */ u(tt, {
			x: h + s + 11 + 14 * V(i),
			y: -34 * i * i - 1,
			rot: B(45, 0, r) + 40 * i,
			o: 1 - z(i, .55, 1)
		})] }), y = e < 1.3;
		return /* @__PURE__ */ d(l, { children: [
			/* @__PURE__ */ u("defs", { children: /* @__PURE__ */ u("clipPath", {
				id: `${t}c`,
				children: /* @__PURE__ */ u("rect", {
					x: -p / 2 + 2,
					y: -17,
					width: p - 4,
					height: 34,
					rx: 17
				})
			}) }),
			/* @__PURE__ */ u("rect", {
				x: -p / 2,
				y: -19,
				width: p,
				height: 38,
				rx: 19,
				fill: "none",
				stroke: R,
				strokeWidth: 2.2
			}),
			y ? /* @__PURE__ */ d(l, { children: [
				/* @__PURE__ */ u(X, {
					clipId: `${t}c`,
					u: n,
					dir: -1,
					from: _,
					to: /* @__PURE__ */ u(l, {}),
					dist: 26
				}),
				/* @__PURE__ */ u("g", {
					clipPath: `url(#${t}c)`,
					children: /* @__PURE__ */ u("g", {
						transform: `translate(0 ${-26 * (1 - n)})`,
						children: /* @__PURE__ */ u(Q, {
							x: h,
							text: "Send",
							size: 17
						})
					})
				}),
				n > 0 && !g && /* @__PURE__ */ u("g", {
					clipPath: i > 0 ? void 0 : `url(#${t}c)`,
					children: /* @__PURE__ */ u("g", {
						transform: `translate(0 ${-26 * (1 - n)})`,
						children: /* @__PURE__ */ u(tt, {
							x: h + s + 11 + 14 * V(i),
							y: -34 * i * i - 1,
							rot: B(45, 0, r) + 40 * i,
							o: 1 - z(i, .55, 1)
						})
					})
				})
			] }) : /* @__PURE__ */ u(X, {
				clipId: `${t}c`,
				u: o,
				dir: 1,
				from: v,
				to: _,
				dist: 26
			})
		] });
	}
}, rt = {
	id: "segmented",
	n: "08",
	name: "Segmented",
	zh: "分段选择",
	desc: "描边滑块在 List / Grid 之间伸缩滑动：前沿先走，后沿跟上。",
	mode: "toggle",
	period: 4 / 3,
	phase: .2,
	onAfter: !1,
	aria: (e) => e.on ? "Grid selected" : "List selected",
	draw: ({ on: e, e: t }) => {
		let n = H(z(t, 0, .26)), r = V(z(t, .07, .4)), i = {
			l: -52,
			r: -2
		}, a = {
			l: 1,
			r: 51
		}, o = e ? i : a, s = e ? a : i, c = e, f = B(o.l, s.l, c ? r : n), p = B(o.r, s.r, c ? n : r), m = e ? V(z(t, 0, .3)) : 1 - V(z(t, 0, .3));
		return /* @__PURE__ */ d(l, { children: [
			/* @__PURE__ */ u("rect", {
				x: -55,
				y: -17,
				width: 110,
				height: 34,
				rx: 9,
				fill: "none",
				stroke: "#4c4c51",
				strokeWidth: 1.5
			}),
			/* @__PURE__ */ u("rect", {
				x: f,
				y: -14,
				width: p - f,
				height: 28,
				rx: 7,
				fill: "none",
				stroke: R,
				strokeWidth: 2.1
			}),
			/* @__PURE__ */ u(Q, {
				x: -27,
				y: .5,
				text: "List",
				size: 14,
				anchor: "middle",
				weight: 500,
				color: K(R, "#8e8e93", m)
			}),
			/* @__PURE__ */ u(Q, {
				x: 26,
				y: .5,
				text: "Grid",
				size: 14,
				anchor: "middle",
				weight: 600,
				color: K("#8e8e93", R, m)
			})
		] });
	}
}, it = "M -10.5 -17 H 10.5 V 17 L 0 9.5 L -10.5 17 Z", at = {
	scale: 1.08,
	id: "bookmark",
	n: "09",
	name: "Bookmark",
	zh: "收藏书签",
	desc: "收藏时由上往下灌满并落下，底部出现投影；取消时自下而上褪去。",
	mode: "toggle",
	period: 1.5,
	phase: .17,
	split: .53,
	onAfter: !1,
	aria: (e) => `Bookmark ${e.on ? "saved" : "not saved"}`,
	draw: ({ on: e, e: t, id: n }) => {
		let r = e ? V(z(t, 0, .16)) : 1 - V(z(t, .32, .46)), i = e ? V(z(t, .14, .44)) : 1 - V(z(t, 0, .36)), a = B(-3.5, 2, r);
		return /* @__PURE__ */ d(l, { children: [
			/* @__PURE__ */ u("defs", { children: /* @__PURE__ */ u("clipPath", {
				id: `${n}b`,
				children: /* @__PURE__ */ u("rect", {
					x: -12,
					y: -18,
					width: 24,
					height: 36 * i
				})
			}) }),
			/* @__PURE__ */ u("line", {
				x1: -9,
				x2: 9,
				y1: 25,
				y2: 25,
				stroke: "#9a9a9f",
				strokeWidth: 2,
				strokeLinecap: "round",
				opacity: r
			}),
			/* @__PURE__ */ d("g", {
				transform: `translate(0 ${a})`,
				children: [/* @__PURE__ */ u("path", {
					d: it,
					fill: "none",
					stroke: R,
					strokeWidth: 2.2,
					strokeLinejoin: "round"
				}), /* @__PURE__ */ u("path", {
					d: it,
					fill: R,
					clipPath: `url(#${n}b)`
				})]
			})
		] });
	}
}, ot = [
	1.58,
	1.7,
	1.82,
	1.94,
	2.06,
	2.18
], st = {
	id: "search",
	n: "10",
	name: "Search",
	zh: "搜索",
	desc: "文字淡出后收成圆形图标，再展开、逐字打出 Search。",
	mode: "cycle",
	period: 3,
	phase: 0,
	rest: 2.99,
	aria: () => "Search",
	draw: ({ e, id: t }) => {
		let n = V(z(e, .3, .75)), r = V(z(e, 1.28, 1.72)), i = e < 1.2 ? B(109, 38, n) : B(38, 109, r), a = e < 1.2 ? 6 : ot.filter((t) => e >= t).length, o = "Search".slice(0, a), s = e < 1.2 ? 1 - z(e, .08, .34) : 1, c = e < 1.2 ? K(R, "#8e8e93", z(e, 0, .2)) : R, f = -21 + Y(o, 13) + 2, p = e < 1.2 ? e < .12 : e > 1.42 && Math.floor((e - 1.42) / .3) % 2 == 0;
		return /* @__PURE__ */ d(l, { children: [
			/* @__PURE__ */ u("defs", { children: /* @__PURE__ */ u("clipPath", {
				id: `${t}s`,
				children: /* @__PURE__ */ u("rect", {
					x: -52.5,
					y: -17,
					width: Math.max(0, i - 4),
					height: 34,
					rx: 17
				})
			}) }),
			/* @__PURE__ */ u("rect", {
				x: -54.5,
				y: -19,
				width: i,
				height: 38,
				rx: 19,
				fill: "none",
				stroke: R,
				strokeWidth: 2.2
			}),
			/* @__PURE__ */ d("g", {
				transform: "translate(-35.5 0)",
				children: [/* @__PURE__ */ u("circle", {
					cx: -1,
					cy: -1.5,
					r: 6,
					fill: "none",
					stroke: R,
					strokeWidth: 2.2
				}), /* @__PURE__ */ u("path", {
					d: "M 3.4 2.9 L 7.5 7",
					stroke: R,
					strokeWidth: 2.4,
					strokeLinecap: "round"
				})]
			}),
			/* @__PURE__ */ d("g", {
				clipPath: `url(#${t}s)`,
				opacity: s,
				children: [/* @__PURE__ */ u(Q, {
					x: -21,
					y: .5,
					text: o,
					size: 13,
					color: c
				}), p && /* @__PURE__ */ u("rect", {
					x: f,
					y: -8,
					width: 1.6,
					height: 16,
					fill: "#ffffff"
				})]
			})
		] });
	}
}, ct = {
	id: "submit",
	n: "11",
	name: "Submit",
	zh: "提交",
	desc: "Continue 按下后收成圆形转圈，打勾，再展开成 ✓ Done。",
	mode: "cycle",
	period: 2.4,
	phase: 0,
	rest: 2.39,
	aria: () => "Submit",
	draw: ({ e, id: t }) => {
		let n = V(z(e, .08, .3)), r = z(e, .4, .55), i = z(e, .6, .72), a = V(z(e, .74, 1.04)), o = z(e, .86, 1.48), s = z(e, 1.46, 1.66), c = V(z(e, 1.74, 2.1)), f = e < 1.6 ? B(105, 38, a) : B(38, 105, c), p = Y("Done", 15.5), m = (e, t = 1) => /* @__PURE__ */ d("g", {
			opacity: t,
			children: [/* @__PURE__ */ u(Z, {
				x: e,
				y: .5,
				s: 1.05,
				w: 2.3
			}), /* @__PURE__ */ u(Q, {
				x: e + 10,
				text: "Done",
				size: 15.5
			})]
		}), h = -(p + 20) / 2 + 6, g = /* @__PURE__ */ u(Q, {
			x: 0,
			y: .5,
			text: "Continue",
			size: 15.5,
			anchor: "middle",
			color: K(R, "#8e8e93", r)
		});
		return /* @__PURE__ */ d(l, { children: [
			/* @__PURE__ */ u("defs", { children: /* @__PURE__ */ u("clipPath", {
				id: `${t}c`,
				children: /* @__PURE__ */ u("rect", {
					x: -f / 2 + 2,
					y: -17,
					width: Math.max(0, f - 4),
					height: 34,
					rx: 17
				})
			}) }),
			/* @__PURE__ */ u("rect", {
				x: -f / 2,
				y: -19,
				width: f,
				height: 38,
				rx: 19,
				fill: "none",
				stroke: R,
				strokeWidth: 2.2
			}),
			e < .75 && /* @__PURE__ */ u("g", {
				opacity: 1 - i,
				children: /* @__PURE__ */ u(X, {
					clipId: `${t}c`,
					u: n,
					dir: 1,
					from: m(h),
					to: g,
					dist: 24
				})
			}),
			o > 0 && o < 1 && /* @__PURE__ */ u("path", {
				d: q(9.5, 720 * o * o - 90, 720 * o * o - 90 + B(40, 280, Math.sin(Math.PI * o))),
				fill: "none",
				stroke: "#ffffff",
				strokeWidth: 2.2,
				strokeLinecap: "round"
			}),
			s > 0 && e < 1.7 && /* @__PURE__ */ u(Z, {
				s: 1.1,
				w: 2.3,
				draw: s
			}),
			e >= 1.7 && /* @__PURE__ */ d("g", {
				clipPath: `url(#${t}c)`,
				children: [/* @__PURE__ */ u(Z, {
					x: B(0, h, c),
					y: .5,
					s: 1.05,
					w: 2.3
				}), /* @__PURE__ */ u("g", {
					opacity: z(e, 1.84, 2.06),
					children: /* @__PURE__ */ u(Q, {
						x: h + 10,
						text: "Done",
						size: 15.5
					})
				})]
			})
		] });
	}
}, lt = {
	id: "menu",
	n: "12",
	name: "Menu",
	zh: "菜单",
	desc: "三条线边转边分开：叉号先转成加号，再散开成倾斜的汉堡菜单；反之合拢回叉号。",
	mode: "toggle",
	period: 4 / 3,
	phase: .05,
	onAfter: !0,
	scale: 1.25,
	aria: (e) => e.on ? "Open menu" : "Close menu",
	draw: ({ on: e, e: t }) => {
		let n, r, i;
		e ? (n = 45 + 115 * V(z(t, 0, .45)) + 6 * z(t, .45, .67), r = 90 * (1 - V(z(t, .1, .42))), i = 8 * V(z(t, .18, .45))) : (n = 166 - 121 * V(z(t, 0, .5)), r = 90 * V(z(t, .05, .4)), i = 8 * (1 - V(z(t, 0, .32))));
		let a = B(24, 32, r / 90);
		return /* @__PURE__ */ u(l, { children: [
			0,
			1,
			2
		].map((e) => /* @__PURE__ */ u("g", {
			transform: `rotate(${n + (e - 1) * r}) translate(0 ${(e - 1) * i})`,
			children: /* @__PURE__ */ u("line", {
				x1: -a / 2,
				x2: a / 2,
				stroke: R,
				strokeWidth: 2.1,
				strokeLinecap: "round"
			})
		}, e)) });
	}
}, ut = [
	Ge,
	Ke,
	qe,
	Qe,
	$e,
	et,
	nt,
	rt,
	at,
	st,
	ct,
	lt
];
// src/lib/moments/set-b.tsx
function dt({ on: e, e: t, id: n, offW: r, onW: i, off: a, onRow: o, h: s = 36 }) {
	let c = V(z(t, 0, .46)), f = B(r, i, e ? c : 1 - c);
	return /* @__PURE__ */ d(l, { children: [
		/* @__PURE__ */ u("defs", { children: /* @__PURE__ */ u("clipPath", {
			id: `${n}c`,
			children: /* @__PURE__ */ u("rect", {
				x: -f / 2 + 2,
				y: -s / 2 + 2,
				width: f - 4,
				height: s - 4,
				rx: s / 2 - 2
			})
		}) }),
		/* @__PURE__ */ u("rect", {
			x: -f / 2,
			y: -s / 2,
			width: f,
			height: s,
			rx: s / 2,
			fill: "none",
			stroke: R,
			strokeWidth: 2.2
		}),
		/* @__PURE__ */ u(X, {
			clipId: `${n}c`,
			u: c,
			dir: e ? 1 : -1,
			from: e ? a(0) : o(0),
			to: e ? o(0) : a(0),
			dist: 22
		})
	] });
}
var ft = ({ x: e, lift: t = 0 }) => /* @__PURE__ */ d("g", {
	transform: `translate(${e} 0)`,
	fill: "none",
	stroke: R,
	strokeWidth: 1.8,
	strokeLinejoin: "round",
	children: [/* @__PURE__ */ u("rect", {
		x: -3.5,
		y: -6.5,
		width: 9,
		height: 10,
		rx: 2
	}), /* @__PURE__ */ u("rect", {
		x: -6.5,
		y: -3.5 - t,
		width: 9,
		height: 10,
		rx: 2,
		fill: "#161618"
	})]
}), pt = {
	id: "copy",
	n: "13",
	name: "Copy",
	zh: "复制",
	desc: "Copy 与 ✓ Copied 上下滚动切换，按钮宽度随文字伸缩。",
	mode: "toggle",
	period: 1.74,
	phase: .1,
	split: .52,
	onAfter: !1,
	aria: (e) => e.on ? "Copied" : "Copy",
	draw: ({ on: e, e: t, id: n }) => {
		let r = Y("Copy", 15.5), i = Y("Copied", 15.5), a = e ? 0 : 3 * Math.sin(Math.PI * z(t, .5, .85));
		return dt({
			on: e,
			e: t,
			id: n,
			offW: 80,
			onW: 103,
			off: () => {
				let e = -(r + 19) / 2;
				return /* @__PURE__ */ d(l, { children: [/* @__PURE__ */ u(ft, {
					x: e + 6,
					lift: a
				}), /* @__PURE__ */ u(Q, {
					x: e + 18,
					text: "Copy",
					size: 15.5
				})] });
			},
			onRow: () => {
				let e = -(i + 21) / 2;
				return /* @__PURE__ */ d(l, { children: [/* @__PURE__ */ u(Z, {
					x: e + 6,
					y: .5,
					s: 1,
					w: 2.1
				}), /* @__PURE__ */ u(Q, {
					x: e + 19,
					text: "Copied",
					size: 15.5
				})] });
			}
		});
	}
}, mt = {
	id: "slider",
	n: "14",
	name: "Slider",
	zh: "滑块",
	desc: "拖动白色圆钮；移动越快圆钮越大，停下时缩回。",
	mode: "value",
	period: 1.72,
	min: 0,
	max: 1,
	auto: (e) => .5 + .5 * Math.cos(2 * Math.PI * e / 1.72),
	aria: (e) => `Slider ${Math.round(e.v * 100)}%`,
	draw: ({ v: e, speed: t, set: n, manual: r }) => {
		let i = B(-44, 44.5, e), a = 8 + Math.min(4.5, t * (r ? 3 : 2.6));
		return /* @__PURE__ */ d("g", {
			style: {
				cursor: "pointer",
				touchAction: "none"
			},
			onPointerDown: (e) => {
				let t = e.currentTarget.ownerSVGElement.getBoundingClientRect(), r = (e) => ((e - t.left) / t.width * 140 - 70 + 44) / 88.5;
				n(r(e.clientX)), e.target.setPointerCapture?.(e.pointerId);
				let i = (e) => n(r(e.clientX)), a = () => {
					window.removeEventListener("pointermove", i), window.removeEventListener("pointerup", a);
				};
				window.addEventListener("pointermove", i), window.addEventListener("pointerup", a);
			},
			children: [
				/* @__PURE__ */ u("rect", {
					x: -62,
					y: -20,
					width: 124,
					height: 40,
					fill: "transparent"
				}),
				/* @__PURE__ */ u("line", {
					x1: -44,
					x2: 44.5,
					stroke: "#48484d",
					strokeWidth: 3,
					strokeLinecap: "round"
				}),
				/* @__PURE__ */ u("line", {
					x1: -44,
					x2: i,
					stroke: R,
					strokeWidth: 3,
					strokeLinecap: "round"
				}),
				/* @__PURE__ */ u("circle", {
					cx: i,
					cy: 0,
					r: a,
					fill: R
				}),
				/* @__PURE__ */ u("foreignObject", {
					x: -60,
					y: -14,
					width: 120,
					height: 28,
					style: { overflow: "visible" },
					children: /* @__PURE__ */ u("input", {
						type: "range",
						min: 0,
						max: 100,
						value: Math.round(e * 100),
						"aria-label": "Slider",
						onChange: (e) => n(Number(e.target.value) / 100),
						className: "lm-sr-range"
					})
				})
			]
		});
	}
}, ht = {
	scale: 1.18,
	id: "dark-mode",
	n: "15",
	name: "Dark Mode",
	zh: "深色模式",
	desc: "月牙被“咬口”移开变成满月，再伸出光芒成为太阳；反之亦然。",
	mode: "toggle",
	period: 1.2,
	phase: .16,
	onAfter: !0,
	aria: (e) => e.on ? "Light mode" : "Dark mode",
	draw: ({ on: e, e: t, id: n }) => {
		let r = z(t, 0, .34), i = e ? r : 1 - r, a = 1 - V(z(i, 0, .5)), o = V(z(i, .45, 1)), s = B(13, 8.5, o), c = 6.5 + 14 * (1 - a);
		return /* @__PURE__ */ d(l, { children: [
			/* @__PURE__ */ u("defs", { children: /* @__PURE__ */ d("mask", {
				id: `${n}m`,
				children: [/* @__PURE__ */ u("rect", {
					x: -30,
					y: -30,
					width: 60,
					height: 60,
					fill: "white"
				}), /* @__PURE__ */ u("circle", {
					cx: c,
					cy: -c,
					r: 11 * Math.max(.2, a),
					fill: "black"
				})]
			}) }),
			/* @__PURE__ */ u("circle", {
				r: s,
				fill: R,
				mask: `url(#${n}m)`
			}),
			o > .01 && Array.from({ length: 8 }, (n, r) => {
				let i = r * 45 + 25 * (e ? 1 - o : o) + 8 * Math.sin(t * 3), a = G(13, i), s = G(13 + 5 * o, i);
				return /* @__PURE__ */ u("line", {
					x1: a.x,
					y1: a.y,
					x2: s.x,
					y2: s.y,
					stroke: "#ffffff",
					strokeWidth: 2,
					strokeLinecap: "round",
					opacity: o
				}, r);
			})
		] });
	}
}, gt = [-1, 1].flatMap((e) => [-1, 1].flatMap((t) => [-1, 1].map((n) => [
	e,
	t,
	n
]))), _t = [];
for (let e = 0; e < 8; e++) for (let t = e + 1; t < 8; t++) gt[e].reduce((e, n, r) => e + (n === gt[t][r] ? 0 : 1), 0) === 1 && _t.push([e, t]);
function vt(e, t, n, r = 0, i = 15) {
	let [a, o, s] = e, c = Math.cos(t), l = Math.sin(t);
	[a, s] = [a * c + s * l, -a * l + s * c];
	let u = Math.cos(n), d = Math.sin(n);
	[o, s] = [o * u - s * d, o * d + s * u];
	let f = Math.cos(r), p = Math.sin(r);
	return [a, o] = [a * f - o * p, a * p + o * f], {
		x: a * i,
		y: o * i,
		z: s
	};
}
var yt = {
	id: "wire-cube",
	n: "16",
	name: "Wire Cube",
	zh: "线框立方体",
	desc: "线框立方体在空中翻滚。点击暂停 / 继续。",
	mode: "loop",
	period: 4,
	draw: ({ t: e }) => {
		let t = W(30 + 90 * (e - .75)), n = W(25 * Math.sin(2 * Math.PI * (e - .75) / 4) + 10), r = W(12 * Math.sin(2 * Math.PI * (e - .75) / 4 + 1)), i = gt.map((e) => vt(e, t, n, r, 14.5));
		return /* @__PURE__ */ u("g", {
			stroke: "#d6d6da",
			strokeWidth: 1.1,
			strokeLinecap: "round",
			children: _t.map(([e, t], n) => /* @__PURE__ */ u("line", {
				x1: i[e].x,
				y1: i[e].y,
				x2: i[t].x,
				y2: i[t].y,
				opacity: .55 + .45 * ((i[e].z + i[t].z) / 2 > -.4 ? 1 : .5)
			}, n))
		});
	}
}, bt = "M -13 -6 H 13 L 10.5 13 H -10.5 Z", xt = ({ s: e, x: t = 13, y: n = -11 }) => e > .01 ? /* @__PURE__ */ d("g", {
	transform: `translate(${t} ${n}) scale(${e})`,
	children: [/* @__PURE__ */ u("circle", {
		r: 7,
		fill: R,
		stroke: "#161618",
		strokeWidth: 1.5
	}), /* @__PURE__ */ u("text", {
		fontSize: 9,
		fontWeight: 700,
		fill: "#111",
		textAnchor: "middle",
		dominantBaseline: "central",
		y: .5,
		className: "lm-text",
		children: "1"
	})]
}) : null, St = {
	scale: 1.25,
	id: "add-to-cart",
	n: "17",
	name: "Add to Cart",
	zh: "加入购物车",
	desc: "徽标收起，商品从上方旋转落入袋中，袋子一沉，徽标“1”弹出。",
	mode: "cycle",
	period: 4 / 3,
	phase: 0,
	rest: 1.33,
	aria: () => "Add to cart",
	draw: ({ e, id: t }) => {
		let n = 1 - V(z(e, .16, .38)), r = z(e, .5, .72), i = z(e, .68, .86), a = 1 - .1 * Math.sin(Math.PI * i), o = e < .6 ? n : U(z(e, .86, 1.08)), s = B(-34, 0, Re(r));
		return /* @__PURE__ */ d(l, { children: [
			/* @__PURE__ */ u("defs", { children: /* @__PURE__ */ u("clipPath", {
				id: `${t}b`,
				children: /* @__PURE__ */ u("rect", {
					x: -30,
					y: -80,
					width: 60,
					height: 77
				})
			}) }),
			r > 0 && r < 1 && /* @__PURE__ */ u("g", {
				clipPath: `url(#${t}b)`,
				children: /* @__PURE__ */ u("rect", {
					x: -3.5,
					y: s - 3.5,
					width: 7,
					height: 7,
					rx: 1.6,
					fill: "#ffffff",
					transform: `rotate(${B(50, 0, r)} 0 ${s})`
				})
			}),
			/* @__PURE__ */ d("g", {
				transform: `translate(0 2) scale(${1 + (1 - a) * .5} ${a})`,
				style: { transformOrigin: "0 13px" },
				children: [/* @__PURE__ */ u("path", {
					d: "M -6.5 -6 V -9 A 6.5 6.5 0 0 1 6.5 -9 V -6",
					fill: "none",
					stroke: R,
					strokeWidth: 2.2,
					strokeLinecap: "round"
				}), /* @__PURE__ */ u("path", {
					d: bt,
					fill: "none",
					stroke: R,
					strokeWidth: 2.2,
					strokeLinejoin: "round"
				})]
			}),
			/* @__PURE__ */ u(xt, {
				s: o,
				x: 14,
				y: -9
			})
		] });
	}
}, Ct = {
	id: "follow",
	n: "18",
	name: "Follow",
	zh: "关注",
	desc: "+ Follow 与 ✓ Following 滚动切换，加号转半圈。",
	mode: "toggle",
	period: 1.71,
	phase: .1,
	split: .53,
	onAfter: !1,
	aria: (e) => e.on ? "Following" : "Follow",
	draw: ({ on: e, e: t, id: n }) => {
		let r = Y("Follow", 14.5), i = Y("Following", 14.5), a = e ? 0 : 90 * (1 - H(z(t, .1, .45)));
		return dt({
			on: e,
			e: t,
			id: n,
			offW: 80,
			onW: 105,
			off: () => {
				let e = -(r + 17) / 2;
				return /* @__PURE__ */ d(l, { children: [/* @__PURE__ */ u("g", {
					transform: `translate(${e + 5} 0) rotate(${a})`,
					children: /* @__PURE__ */ u("path", {
						d: "M -4.5 0 H 4.5 M 0 -4.5 V 4.5",
						stroke: R,
						strokeWidth: 2,
						strokeLinecap: "round"
					})
				}), /* @__PURE__ */ u(Q, {
					x: e + 15,
					text: "Follow",
					size: 14.5
				})] });
			},
			onRow: () => {
				let e = -(i + 18) / 2;
				return /* @__PURE__ */ d(l, { children: [/* @__PURE__ */ u(Z, {
					x: e + 5,
					y: .5,
					s: .9,
					w: 2
				}), /* @__PURE__ */ u(Q, {
					x: e + 16,
					text: "Following",
					size: 14.5
				})] });
			}
		});
	}
}, wt = {
	id: "pendulum",
	n: "19",
	name: "Pendulum",
	zh: "钟摆",
	desc: "细线吊着小球来回摆动。点击暂停 / 继续。",
	mode: "loop",
	period: 2,
	draw: ({ t: e }) => {
		let t = 42 * Math.cos(Math.PI * e), n = {
			x: 36 * Math.sin(W(t)) - 2,
			y: -21 + 36 * Math.cos(W(t))
		};
		return /* @__PURE__ */ d(l, { children: [/* @__PURE__ */ u("line", {
			x1: -2,
			y1: -21,
			x2: n.x,
			y2: n.y,
			stroke: "#d0d0d4",
			strokeWidth: 1.5,
			strokeLinecap: "round"
		}), /* @__PURE__ */ u("circle", {
			cx: n.x,
			cy: n.y,
			r: 3.6,
			fill: R
		})] });
	}
}, Tt = "M 0 -9 V 5 M -5 0 L 0 5 L 5 0", Et = {
	id: "download",
	n: "20",
	name: "Download",
	zh: "下载",
	desc: "对勾变回下载箭头，进度环从顶部顺时针走满，箭头落下化为对勾。",
	mode: "cycle",
	period: 2.4,
	phase: 0,
	rest: 2.39,
	aria: () => "Download",
	draw: ({ e }) => {
		let t = V(z(e, .08, .3)), n = V(z(e, .45, 1.55)), r = z(e, 1.66, 1.84), i = z(e, 1.76, 1.92), a = e < .3 ? 1 - t : z(e, 1.6, 1.7), o = t > 0 && r < 1;
		return /* @__PURE__ */ d(l, { children: [
			/* @__PURE__ */ u("circle", {
				r: 21,
				fill: "none",
				stroke: K("#55555a", R, a),
				strokeWidth: 2
			}),
			e > .28 && e < 1.7 && n > .002 && /* @__PURE__ */ u("path", {
				d: q(21, -90, -90 + 360 * n),
				fill: "none",
				stroke: "#ffffff",
				strokeWidth: 2.2,
				strokeLinecap: "round"
			}),
			e < .3 && /* @__PURE__ */ u(Z, {
				s: 1.35,
				w: 2.2,
				draw: 1
			}),
			o && /* @__PURE__ */ d("g", {
				opacity: e < .3 ? t : 1 - r,
				transform: `translate(0 ${B(-4, 0, t) + 8 * Re(r)})`,
				children: [/* @__PURE__ */ u("path", {
					d: Tt,
					fill: "none",
					stroke: "#ffffff",
					strokeWidth: 2.1,
					strokeLinecap: "round",
					strokeLinejoin: "round"
				}), /* @__PURE__ */ u("line", {
					x1: -7,
					x2: 7,
					y1: 10,
					y2: 10,
					stroke: "#ffffff",
					strokeWidth: 2.1,
					strokeLinecap: "round",
					opacity: 1 - r
				})]
			}),
			i > 0 && /* @__PURE__ */ u(Z, {
				s: 1.35,
				w: 2.2,
				draw: i
			})
		] });
	}
}, Dt = {
	id: "twist-lines",
	n: "21",
	name: "Twist Lines",
	zh: "扭转线束",
	desc: "一束细线组成沙漏，上下两端先后翻转、收拢再展开。点击暂停 / 继续。",
	mode: "loop",
	period: 2,
	draw: ({ t: e }) => {
		let t = Math.sin(Math.PI * (e - .38) / 2), n = Math.sin(Math.PI * (e - .55) / 2);
		return /* @__PURE__ */ u("g", {
			stroke: "#e6e6ea",
			strokeWidth: .9,
			opacity: .9,
			children: Array.from({ length: 15 }, (e, r) => {
				let i = Math.cos(Math.PI * r / 14);
				return /* @__PURE__ */ u("line", {
					x1: 15 * i * t,
					y1: -22,
					x2: -15 * i * n,
					y2: 22
				}, r);
			})
		});
	}
}, Ot = ((e, t, n = -90) => Array.from({ length: 10 }, (r, i) => {
	let a = G(i % 2 ? t : e, n + i * 36);
	return `${i ? "L" : "M"} ${a.x.toFixed(2)} ${a.y.toFixed(2)}`;
}).join(" ") + " Z")(17, 7.6), kt = {
	id: "favorite",
	n: "22",
	name: "Favorite",
	zh: "星标",
	desc: "点亮时星星弹出并迸出八道光线；取消时实心收缩成空心。",
	mode: "toggle",
	period: 1.5,
	phase: .12,
	onAfter: !1,
	aria: (e) => `Favorite ${e.on ? "on" : "off"}`,
	draw: ({ on: e, e: t }) => {
		let n = e ? U(z(t, .08, .42)) : 1 - V(z(t, 0, .32)), r = e ? z(t, 0, .5) : 1, i = e ? 1 + .12 * Math.sin(Math.PI * z(t, 0, .4)) : 1;
		return /* @__PURE__ */ d("g", {
			transform: `translate(0 1) scale(${i})`,
			children: [
				/* @__PURE__ */ u("path", {
					d: Ot,
					fill: "none",
					stroke: R,
					strokeWidth: 2.1,
					strokeLinejoin: "round"
				}),
				n > .001 && /* @__PURE__ */ u("path", {
					d: Ot,
					fill: "#ffffff",
					transform: `scale(${Math.min(1.02, n)})`
				}),
				r < 1 && Array.from({ length: 8 }, (e, t) => {
					let n = t * 45 - 90 + 22.5, i = 20 + 10 * H(r), a = G(i, n), o = G(i + 5 * (1 - r), n);
					return /* @__PURE__ */ u("line", {
						x1: a.x,
						y1: a.y,
						x2: o.x,
						y2: o.y,
						stroke: "#ffffff",
						strokeWidth: 1.6,
						strokeLinecap: "round",
						opacity: 1 - r
					}, t);
				})
			]
		});
	}
}, At = {
	id: "dot-ring",
	n: "23",
	name: "Dot Ring",
	zh: "点阵进度环",
	desc: "十二个小点围成圆，一串亮点顺时针流动。点击暂停 / 继续。",
	mode: "loop",
	period: 2,
	draw: ({ t: e }) => {
		let t = 20 + 180 * e;
		return /* @__PURE__ */ u(l, { children: Array.from({ length: 12 }, (e, n) => {
			let r = n * 30, i = ((t - r) % 360 + 360) % 360, a = i < 140 ? 1 - i / 140 : 0, o = G(22, r);
			return /* @__PURE__ */ u("circle", {
				cx: o.x,
				cy: o.y,
				r: 1.5 + 1.4 * a,
				fill: K("#86868b", R, a)
			}, n);
		}) });
	}
}, jt = "M -18 -4.5 H -13 L -6 -10.5 V 10.5 L -13 4.5 H -18 Z", Mt = {
	scale: 1.45,
	id: "mute",
	n: "24",
	name: "Mute",
	zh: "静音",
	desc: "取消静音时 × 消失、两道声波依次画出；静音时声波褪去、× 画回。",
	mode: "toggle",
	period: 1.74,
	phase: .12,
	split: .55,
	onAfter: !0,
	aria: (e) => e.on ? "Mute" : "Unmute",
	draw: ({ on: e, e: t }) => {
		let n = e ? 1 - z(t, 0, .22) : z(t, .1, .36), r = e ? V(z(t, .08, .45)) : 1 - z(t, 0, .28), i = e ? V(z(t, .25, .68)) : 1 - z(t, 0, .22), a = e ? K("#7a7a7f", R, z(t, .3, .75)) : R;
		return /* @__PURE__ */ d(l, { children: [
			/* @__PURE__ */ u("path", {
				d: jt,
				fill: "none",
				stroke: R,
				strokeWidth: 1.9,
				strokeLinejoin: "round"
			}),
			n > .01 && /* @__PURE__ */ u("g", {
				transform: "translate(9 0)",
				opacity: Math.min(1, n * 1.3),
				children: /* @__PURE__ */ u("path", {
					d: "M -4.5 -4.5 L 4.5 4.5 M 4.5 -4.5 L -4.5 4.5",
					stroke: "#ffffff",
					strokeWidth: 1.9,
					strokeLinecap: "round",
					pathLength: 1,
					strokeDasharray: `${n} 1`
				})
			}),
			r > .01 && /* @__PURE__ */ u("path", {
				d: q(8, -65, -65 + 130 * r, -3, 0),
				fill: "none",
				stroke: a,
				strokeWidth: 1.9,
				strokeLinecap: "round",
				opacity: e ? 1 : r
			}),
			i > .01 && /* @__PURE__ */ u("path", {
				d: q(14.5, -65, -65 + 130 * i, -3, 0),
				fill: "none",
				stroke: a,
				strokeWidth: 1.9,
				strokeLinecap: "round",
				opacity: e ? 1 : i
			})
		] });
	}
}, Nt = [
	pt,
	mt,
	ht,
	yt,
	St,
	Ct,
	wt,
	Et,
	Dt,
	kt,
	At,
	Mt
], Pt = [
	[.2, 4],
	[.7, 5],
	[1.2, 4],
	[1.7, 3]
], Ft = {
	id: "stepper",
	n: "25",
	name: "Stepper",
	zh: "计数器",
	desc: "点 − / + 改变数字，数字上下滚动，被按的按钮放大一下。",
	mode: "value",
	period: 2,
	min: 0,
	max: 9,
	auto: (e) => {
		let t = (e % 2 + 2) % 2, n = 3;
		for (let [e, r] of Pt) t >= e && (n = r);
		return n;
	},
	aria: (e) => `Count ${e.v}`,
	draw: ({ v: e, pv: t, ve: n, set: r, id: i }) => {
		let a = V(z(n, 0, .26)), o = e > t, s = Math.sin(Math.PI * z(n, 0, .3)), c = (e, t) => {
			let i = (t ? o : !o) && n < .3, a = i ? 1 + .18 * s : 1;
			return /* @__PURE__ */ d("g", {
				transform: `translate(${e} 0) scale(${a})`,
				style: { cursor: "pointer" },
				role: "button",
				"aria-label": t ? "Increase" : "Decrease",
				tabIndex: 0,
				onClick: (e) => {
					e.stopPropagation(), r((e) => e + (t ? 1 : -1));
				},
				onKeyDown: (e) => {
					(e.key === "Enter" || e.key === " ") && (e.preventDefault(), r((e) => e + (t ? 1 : -1)));
				},
				children: [
					/* @__PURE__ */ u("circle", {
						r: 15,
						fill: "transparent"
					}),
					/* @__PURE__ */ u("circle", {
						r: 13.5,
						fill: "none",
						stroke: i ? R : "#e4e4e8",
						strokeWidth: i ? 2.1 : 1.7
					}),
					/* @__PURE__ */ u("path", {
						d: t ? "M -5.5 0 H 5.5 M 0 -5.5 V 5.5" : "M -5.5 0 H 5.5",
						stroke: R,
						strokeWidth: 2,
						strokeLinecap: "round"
					})
				]
			});
		}, f = (e) => /* @__PURE__ */ u(Q, {
			x: 0,
			y: 1,
			text: String(e),
			size: 19,
			anchor: "middle"
		});
		return /* @__PURE__ */ d(l, { children: [
			/* @__PURE__ */ u("defs", { children: /* @__PURE__ */ u("clipPath", {
				id: `${i}n`,
				children: /* @__PURE__ */ u("rect", {
					x: -12,
					y: -13,
					width: 24,
					height: 26
				})
			}) }),
			/* @__PURE__ */ u("rect", {
				x: -53,
				y: -20,
				width: 106,
				height: 40,
				rx: 20,
				fill: "none",
				stroke: "#5a5a5f",
				strokeWidth: 1.6
			}),
			c(-31, !1),
			c(31, !0),
			/* @__PURE__ */ u(X, {
				clipId: `${i}n`,
				u: n > 1e5 ? 1 : a,
				dir: o ? 1 : -1,
				from: f(t),
				to: f(e),
				dist: 18
			})
		] });
	}
}, It = [
	-36,
	-12,
	12,
	36
], Lt = {
	id: "page-dots",
	n: "26",
	name: "Page Dots",
	zh: "分页指示",
	desc: "当前页的白色胶囊在圆点间伸缩滑动；点圆点即可跳页。",
	mode: "value",
	period: 3,
	min: 0,
	max: 3,
	tween: .32,
	auto: (e) => {
		let t = [
			0,
			1,
			2,
			3,
			2,
			1
		], n = (e % 3 + 3) % 3, r = Math.floor(n / .5), i = V(z(n - r * .5, 0, .3));
		return B(t[r], t[(r + 1) % 6], i);
	},
	aria: (e) => `Page ${Math.round(e.v) + 1} of 4`,
	draw: ({ v: e, speed: t, set: n }) => {
		let r = B(-36, 36, e / 3), i = 24 + Math.min(12, t * 5);
		return /* @__PURE__ */ d(l, { children: [It.map((e, t) => /* @__PURE__ */ d("g", {
			style: { cursor: "pointer" },
			onClick: (e) => {
				e.stopPropagation(), n(t);
			},
			role: "button",
			"aria-label": `Page ${t + 1}`,
			children: [/* @__PURE__ */ u("circle", {
				cx: e,
				r: 10,
				fill: "transparent"
			}), /* @__PURE__ */ u("circle", {
				cx: e,
				r: 4.2,
				fill: "#5e5e63"
			})]
		}, t)), /* @__PURE__ */ u("rect", {
			x: r - i / 2,
			y: -5,
			width: i,
			height: 10,
			rx: 5,
			fill: R,
			pointerEvents: "none"
		})] });
	}
}, Rt = (e, t) => Array.from({ length: 10 }, (n, r) => G(r % 2 ? t : e, -90 + r * 36)), zt = {
	id: "star-trace",
	n: "27",
	name: "Star Trace",
	zh: "星形描边",
	desc: "一段白色虚线沿星形轮廓不停描画。点击暂停 / 继续。",
	mode: "loop",
	period: 3,
	draw: ({ t: e }) => {
		let t = Rt(23, 10).map((e, t) => `${t ? "L" : "M"} ${e.x.toFixed(2)} ${e.y.toFixed(2)}`).join(" ") + " Z", n = -((.82 + e / 3) % 1), r = 6 * Math.sin(2 * Math.PI * e / 3);
		return /* @__PURE__ */ d("g", {
			transform: `rotate(${r})`,
			children: [/* @__PURE__ */ u("path", {
				d: t,
				fill: "none",
				stroke: "#8d8d92",
				strokeWidth: 1.1,
				strokeLinejoin: "round"
			}), /* @__PURE__ */ u("path", {
				d: t,
				fill: "none",
				stroke: R,
				strokeWidth: 1.3,
				pathLength: 100,
				strokeDasharray: "1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 75.6",
				strokeDashoffset: n * 100,
				strokeLinejoin: "round"
			})]
		});
	}
}, Bt = "M -9 6 V -2.5 A 9 9 0 0 1 9 -2.5 V 6 L 11 9 H -11 Z", Vt = {
	scale: 1.25,
	id: "notify",
	n: "28",
	name: "Notify",
	zh: "通知",
	desc: "徽标收起，铃铛左右摇晃并发出声波，然后新的“1”弹出。",
	mode: "cycle",
	period: 4 / 3,
	phase: 0,
	rest: 1.33,
	aria: () => "Notifications",
	draw: ({ e }) => {
		let t = 1 - V(z(e, .12, .33)), n = z(e, .46, 1.1), r = n > 0 && n < 1 ? 16 * Math.sin(n * Math.PI * 4) * (1 - n) : 0, i = n > 0 && n < 1 ? Math.sin(Math.PI * n) : 0, a = e < .6 ? t : U(z(e, .84, 1));
		return /* @__PURE__ */ d(l, { children: [
			/* @__PURE__ */ d("g", {
				transform: `translate(0 -2) rotate(${r} 0 -13)`,
				children: [/* @__PURE__ */ u("path", {
					d: Bt,
					fill: "none",
					stroke: R,
					strokeWidth: 2.1,
					strokeLinejoin: "round"
				}), /* @__PURE__ */ u("circle", {
					cy: 13.5,
					r: 1.8,
					fill: R
				})]
			}),
			i > .01 && /* @__PURE__ */ d("g", {
				stroke: "#8e8e93",
				strokeWidth: 1.5,
				fill: "none",
				strokeLinecap: "round",
				opacity: i,
				children: [/* @__PURE__ */ u("path", { d: q(18, -30, 30, 0, -1) }), /* @__PURE__ */ u("path", { d: q(18, 150, 210, 0, -1) })]
			}),
			a > .01 && /* @__PURE__ */ d("g", {
				transform: `translate(10 -12) scale(${a})`,
				children: [/* @__PURE__ */ u("circle", {
					r: 6.5,
					fill: "#ffffff",
					stroke: "#161618",
					strokeWidth: 1.5
				}), /* @__PURE__ */ u("text", {
					fontSize: 8.5,
					fontWeight: 700,
					fill: "#111",
					textAnchor: "middle",
					dominantBaseline: "central",
					y: .5,
					className: "lm-text",
					children: "1"
				})]
			})
		] });
	}
}, Ht = {
	scale: 1.35,
	id: "refresh",
	n: "29",
	name: "Refresh",
	zh: "刷新",
	desc: "刷新箭头持续顺时针旋转。点击暂停 / 继续。",
	mode: "loop",
	period: 1,
	draw: ({ t: e }) => {
		let t = 360 * e, n = G(14, 320), r = W(410), i = (e) => ({
			x: n.x - 6 * Math.cos(r + W(e)),
			y: n.y - 6 * Math.sin(r + W(e))
		}), a = i(40), o = i(-40);
		return /* @__PURE__ */ d("g", {
			transform: `rotate(${t})`,
			children: [/* @__PURE__ */ u("path", {
				d: q(14, 20, 320),
				fill: "none",
				stroke: R,
				strokeWidth: 2.1,
				strokeLinecap: "round"
			}), /* @__PURE__ */ u("path", {
				d: `M ${a.x} ${a.y} L ${n.x} ${n.y} L ${o.x} ${o.y}`,
				fill: "none",
				stroke: R,
				strokeWidth: 2.1,
				strokeLinecap: "round",
				strokeLinejoin: "round"
			})]
		});
	}
}, Ut = {
	scale: 1.3,
	id: "lock",
	n: "30",
	name: "Lock",
	zh: "锁",
	desc: "锁梁落下扣上，再弹起歪向一侧打开。",
	mode: "toggle",
	period: 1.5,
	phase: .3,
	onAfter: !0,
	aria: (e) => e.on ? "Locked" : "Unlocked",
	draw: ({ on: e, e: t }) => {
		let n = e ? V(z(t, 0, .18)) : U(z(t, 0, .24)), r = e ? n : 1 - n, i = B(-5, 0, r), a = B(-28, 0, r);
		return /* @__PURE__ */ d(l, { children: [
			/* @__PURE__ */ u("g", {
				transform: `translate(0 ${i}) rotate(${a} -7 0)`,
				children: /* @__PURE__ */ u("path", {
					d: "M -7 0 V -6 A 7 7 0 0 1 7 -6 V 0",
					fill: "none",
					stroke: R,
					strokeWidth: 2.1,
					strokeLinecap: "round"
				})
			}),
			/* @__PURE__ */ u("rect", {
				x: -11.5,
				y: -1,
				width: 23,
				height: 17,
				rx: 3.5,
				fill: "#161618",
				stroke: R,
				strokeWidth: 2.1
			}),
			/* @__PURE__ */ u("line", {
				x1: 0,
				x2: 0,
				y1: 5,
				y2: 10,
				stroke: R,
				strokeWidth: 2.1,
				strokeLinecap: "round"
			})
		] });
	}
}, Wt = [
	-21.5,
	0,
	21.5
], Gt = {
	id: "dot-grid",
	n: "31",
	name: "Dot Grid",
	zh: "点阵波浪",
	desc: "九宫格圆点的亮度像波浪一样扫过。点击暂停 / 继续。",
	mode: "loop",
	period: 3,
	draw: ({ t: e, data: t }) => /* @__PURE__ */ u(l, { children: Wt.flatMap((n, r) => Wt.map((i, a) => {
		let o = (r + a) / 4, s = t, c = s ? s[r * 3 + a] : .5 + .5 * Math.cos(2 * Math.PI * (e / 3 - o));
		return /* @__PURE__ */ u("circle", {
			cx: i,
			cy: n,
			r: B(4.4, 6.2, c),
			fill: K("#3e3e43", R, c)
		}, `${r}${a}`);
	})) })
}, Kt = [[
	-6,
	4,
	45,
	8.5
], [
	3.25,
	.5,
	-46,
	18
]], qt = [[
	0,
	0,
	0,
	22
], [
	0,
	0,
	-90,
	22
]], Jt = {
	scale: 1.3,
	id: "add",
	n: "32",
	name: "Add",
	zh: "添加",
	desc: "对勾的两笔一边旋转一边变形成加号（反之亦然），外圈一闪。",
	mode: "toggle",
	period: 1.2,
	phase: .05,
	onAfter: !0,
	aria: (e) => e.on ? "Add" : "Added",
	draw: ({ on: e, e: t, k: n }) => {
		let r = V(z(t, .02, .48)), i = e ? r : 1 - r, a = 180 * (n + r), o = z(t, 0, .5), s = Kt.map((e, t) => {
			let [n, r, a, o] = e.map((e, n) => B(e, qt[t][n], i)), s = Math.cos(W(a)) * o / 2, c = Math.sin(W(a)) * o / 2;
			return [
				n - s,
				r - c,
				n + s,
				r + c
			];
		});
		return /* @__PURE__ */ d(l, { children: [o < 1 && /* @__PURE__ */ u("circle", {
			r: 21,
			fill: "none",
			stroke: K("#ffffff", "#4a4a4f", o),
			strokeWidth: 1.5,
			opacity: Math.min(1, o * 10) * (1 - o * o)
		}), /* @__PURE__ */ u("g", {
			transform: `rotate(${a})`,
			children: s.map((e, t) => /* @__PURE__ */ u("line", {
				x1: e[0],
				y1: e[1],
				x2: e[2],
				y2: e[3],
				stroke: R,
				strokeWidth: 2.2,
				strokeLinecap: "round"
			}, t))
		})] });
	}
}, Yt = [
	[
		-1,
		-.8,
		.3
	],
	[
		1,
		-1,
		-.2
	],
	[
		.8,
		.9,
		.4
	],
	[
		-.9,
		1,
		-.3
	],
	[
		0,
		0,
		0
	]
], Xt = {
	scale: 1.2,
	id: "constellation",
	n: "33",
	name: "Constellation",
	zh: "星座",
	desc: "五颗星点和连线在空间里缓慢转动。点击暂停 / 继续。",
	mode: "loop",
	period: 8,
	draw: ({ t: e }) => {
		let t = W(55 * Math.sin(2 * Math.PI * e / 8)), n = W(20 * Math.sin(2 * Math.PI * e / 8 + 1.3)), r = W(-25 + 25 * Math.sin(2 * Math.PI * e / 8 + .4)), i = Yt.map(([e, i, a]) => {
			let o = Math.cos(t), s = Math.sin(t), c = e * o + a * s, l = -e * s + a * o, u = i * Math.cos(n) - l * Math.sin(n);
			return {
				x: (c * Math.cos(r) - u * Math.sin(r)) * 13,
				y: (c * Math.sin(r) + u * Math.cos(r)) * 14
			};
		});
		return /* @__PURE__ */ d(l, { children: [[
			[0, 1],
			[1, 2],
			[2, 3],
			[3, 0],
			[0, 4],
			[4, 2]
		].map(([e, t], n) => /* @__PURE__ */ u("line", {
			x1: i[e].x,
			y1: i[e].y,
			x2: i[t].x,
			y2: i[t].y,
			stroke: "#9a9aa0",
			strokeWidth: .9
		}, n)), i.map((e, t) => /* @__PURE__ */ u("circle", {
			cx: e.x,
			cy: e.y,
			r: t === 4 ? 2.4 : 1.7,
			fill: R
		}, t))] });
	}
}, Zt = "M -5.5 -14 H 5.5 M -4 -14 V -5 L -8 1 H 8 L 4 -5 V -14 M 0 1 V 12", Qt = {
	scale: 1.35,
	id: "pin",
	n: "34",
	name: "Pin",
	zh: "图钉",
	desc: "取消置顶时图钉拔起、歪着飞走；置顶时落下扎稳，底部出现投影。",
	mode: "toggle",
	period: 1.5,
	phase: .2,
	onAfter: !1,
	aria: (e) => e.on ? "Pinned" : "Unpinned",
	draw: ({ on: e, e: t }) => {
		let n = e ? z(t, 0, .3) : H(z(t, 0, .32)), r = e ? 1 - n * n : n, i = e ? Math.sin(Math.PI * z(t, .28, .42)) : 0;
		return /* @__PURE__ */ d(l, { children: [/* @__PURE__ */ u("line", {
			x1: -8,
			x2: 8,
			y1: 15,
			y2: 15,
			stroke: R,
			strokeWidth: 1.8,
			strokeLinecap: "round",
			opacity: .25 + .75 * (1 - r),
			transform: `scale(${B(1, .4, r)} 1)`
		}), /* @__PURE__ */ u("g", {
			transform: `translate(${-2 * r} ${-30 * r + 1.5 * i}) rotate(${-40 * r})`,
			children: /* @__PURE__ */ u("path", {
				d: Zt,
				fill: "none",
				stroke: R,
				strokeWidth: 1.9,
				strokeLinecap: "round",
				strokeLinejoin: "round"
			})
		})] });
	}
}, $t = "M -12 -1 H -6.5 V 13 H -12 Z M -6.5 0 L -1.5 -10 C -1 -12 2 -12.5 2.5 -10 L 1.8 -3.5 H 9.5 C 12 -3.5 13.2 -1.5 12.5 0.8 L 10 10.5 C 9.5 12.3 8.3 13 6.5 13 H -6.5", en = {
	scale: 1.35,
	id: "thumbs-up",
	n: "35",
	name: "Thumbs Up",
	zh: "赞同",
	desc: "点赞时拇指一翘、由灰变白填满，“+1”飘起；取消时褪回描边。",
	mode: "toggle",
	period: 4 / 3,
	phase: .18,
	split: .43,
	onAfter: !1,
	aria: (e) => `Thumbs up ${e.on ? "on" : "off"}`,
	draw: ({ on: e, e: t }) => {
		let n = z(t, 0, e ? .38 : .3), r = e ? B(.35, 1, V(n)) * +(n > 0) : 1 - V(n), i = e ? -16 * (1 - U(z(t, 0, .32))) : 0, a = e ? z(t, .02, .5) : 1;
		return /* @__PURE__ */ d(l, { children: [/* @__PURE__ */ d("g", {
			transform: `rotate(${i} -9 13)`,
			children: [r > .01 && /* @__PURE__ */ u("path", {
				d: $t,
				fill: K("#8e8e93", "#ffffff", r),
				opacity: Math.min(1, r * 1.4)
			}), /* @__PURE__ */ u("path", {
				d: $t,
				fill: "none",
				stroke: R,
				strokeWidth: 1.9,
				strokeLinejoin: "round"
			})]
		}), a < 1 && /* @__PURE__ */ u("text", {
			x: 19,
			y: -14 - 8 * a,
			fontSize: 9,
			fontWeight: 600,
			fill: "#ffffff",
			opacity: Math.sin(Math.PI * Math.min(1, a * 1.2)),
			className: "lm-text",
			children: "+1"
		})] });
	}
}, tn = {
	id: "square-trace",
	n: "36",
	name: "Square Trace",
	zh: "方框描边",
	desc: "一段白线沿圆角方框顺时针奔跑。点击暂停 / 继续。",
	mode: "loop",
	period: 2,
	draw: ({ t: e }) => {
		let t = "M 0 -23 H 11 A 12 12 0 0 1 23 -11 V 11 A 12 12 0 0 1 11 23 H -11 A 12 12 0 0 1 -23 11 V -11 A 12 12 0 0 1 -11 -23 Z", n = .375 + e / 2, r = .2, i = -((n - r / 2) % 1 + 1) % 1;
		return /* @__PURE__ */ d(l, { children: [/* @__PURE__ */ u("path", {
			d: t,
			fill: "none",
			stroke: "#3c3c41",
			strokeWidth: 3
		}), /* @__PURE__ */ u("path", {
			d: t,
			fill: "none",
			stroke: R,
			strokeWidth: 3,
			strokeLinecap: "round",
			pathLength: 1,
			strokeDasharray: `${r} 0.8`,
			strokeDashoffset: i
		})] });
	}
}, nn = [
	Ft,
	Lt,
	zt,
	Vt,
	Ht,
	Ut,
	Gt,
	Jt,
	Xt,
	Qt,
	en,
	tn
], rn = [
	...ut,
	...Nt,
	...nn
], an = (e) => rn.find((t) => t.id === e);
export { Ie as FocusTimer, Me as GlowRating, Ce as GlowSearch, Pe as GlowSegment, Te as GlowSlider, ke as GlowStepper, ge as GlowSwitch, we as GlowUpload, De as HoloPass, he as LightAnchor, me as LightStage, rn as MOMENTS, Be as Moment, Ve as MomentCard, Ae as RATING_COLORS, Oe as RollingText, ut as SET_A, Nt as SET_B, nn as SET_C, Ot as STAR, Jt as add, St as addToCart, at as bookmark, $e as checkbox, Xt as constellation, pt as copy, ht as darkMode, et as dashRing, Gt as dotGrid, At as dotRing, Et as download, kt as favorite, Ct as follow, Fe as formatClock, qe as like, Ut as lock, lt as menu, an as momentById, Mt as mute, Vt as notify, g as now, Ge as orbitPair, Lt as pageDots, wt as pendulum, Qt as pin, Qe as playPause, Ht as refresh, A as route, st as search, rt as segmented, nt as send, mt as slider, tn as squareTrace, zt as starTrace, Ft as stepper, ct as submit, v as subscribe, en as thumbsUp, Ke as toggleSwitch, Dt as twistLines, k as useControllable, D as useFrame, ce as useStageClock, le as useStageFrame, O as useTween, yt as wireCube };
