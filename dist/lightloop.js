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
	buildRoute: () => re,
	connector: () => ne,
	inflate: () => ee,
	lightAt: () => ie,
	nearestIndex: () => F,
	portPoint: () => P,
	roundedRectPoints: () => N,
	stopIntensity: () => ae,
	walkOutline: () => te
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
function ee(e, t) {
	let n = Math.min(e.r, e.w / 2, e.h / 2);
	return {
		x: e.x - t,
		y: e.y - t,
		w: e.w + t * 2,
		h: e.h + t * 2,
		r: Math.max(0, n + t)
	};
}
function N(e, t = 1.5) {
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
function P(e, t) {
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
function F(e, t) {
	let n = 0, r = 1e400;
	for (let i = 0; i < e.length; i++) {
		let a = (e[i].x - t.x) ** 2 + (e[i].y - t.y) ** 2;
		a < r && (r = a, n = i);
	}
	return n;
}
function te(e, t, n, r) {
	let i = e.length, a = r === "cw" ? 1 : -1, o = t, s = [e[o]];
	for (let t = 0; t < i && (o = S(o + a, i), s.push(e[o]), o !== n); t++);
	return s;
}
function ne(e, t, n, r, i = 48) {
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
function re(e) {
	let t = e.length;
	if (t === 0) return { legs: [] };
	let n = e.map((e) => N(ee(e.box, e.offset ?? 0))), r = e.map((e, t) => {
		let r = ee(e.box, e.offset ?? 0), i = n[t];
		return {
			pts: i,
			iin: F(i, P(r, e.enter)),
			iout: F(i, P(r, e.exit)),
			b: r
		};
	});
	return { legs: e.map((n, i) => {
		let a = r[i], o = te(a.pts, a.iin, a.iout, n.dir ?? "cw"), s = new j(o).length, c = e[(i + 1) % t], l = r[(i + 1) % t], u = a.pts[a.iout], d = l.pts[l.iin], f = t > 1 ? ne(u, M[n.exit.side], d, M[c.enter.side]) : [];
		return {
			path: new j([...o, ...f.slice(1)]),
			outlineLength: s
		};
	}) };
}
function ie(e, t, n) {
	let r = e.legs.length;
	if (!r || t <= 0) return null;
	let i = S(n, r * t), a = Math.min(r - 1, Math.floor(i / t)), o = i - a * t, s = e.legs[a].path;
	return {
		leg: a,
		inLeg: o,
		point: s.pointAt(o / t * s.length)
	};
}
function ae(e, t, n, r, { rise: i = .18, fade: a = .55 } = {}) {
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
function I(...e) {
	return e.filter(Boolean).join(" ");
}
// src/lib/LightStage.tsx
var oe = e(null);
function L() {
	let e = n(oe);
	return t(() => e ? e.time() : g(), [e]);
}
function R(e, t = !0) {
	let n = L();
	D(() => e(n()), t);
}
var se = [
	"#ffffff",
	"#ffd3ee",
	"#e0a8ff",
	"#98b4ff",
	"#74e2ff"
];
function ce(e, t, n) {
	let r = parseFloat(e) || 0;
	return e.trim().endsWith("%") ? Math.min(t, n) * r / 100 : r;
}
function le(e) {
	let t = e.replace("#", ""), n = t.length === 3 ? t.split("").map((e) => e + e).join("") : t, r = parseInt(n, 16);
	return [
		r >> 16 & 255,
		r >> 8 & 255,
		r & 255
	];
}
function ue(e, t) {
	let n = Math.min(.9999, Math.max(0, t)) * (e.length - 1), r = Math.floor(n), i = n - r, a = e[r], o = e[r + 1] ?? a;
	return [
		a[0] + (o[0] - a[0]) * i,
		a[1] + (o[1] - a[1]) * i,
		a[2] + (o[2] - a[2]) * i
	];
}
function de({ route: e, legDuration: t = 1.5, comets: n = 2, trail: r = .6, trailColors: i = se, paused: a = !1, timeOffset: c = 0, clock: l, spinSpeed: f = 22, offset: p = 6, className: m, style: h, children: _, ...v }) {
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
	}), []), j = o(() => i.map(le), [i]);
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
				r: ce(getComputedStyle(n).borderTopLeftRadius, i, a)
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
			route: re(g)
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
			for (let e = 0; e < M; e++) r = Math.max(r, ae(b, t, o + e * k / M, n));
			e.el.style.setProperty("--ll-hit", r.toFixed(3));
		}), T.setTransform(d, 0, 0, d, 0, 0), T.globalCompositeOperation = "lighter", T.lineCap = "round", T.lineJoin = "round";
		for (let e = 0; e < M; e++) {
			let n = o + e * k / M, i = [];
			for (let e = 0; e <= 96; e++) {
				let a = ie(b, t, n - e / 96 * r);
				a && i.push(a.point);
			}
			if (i.length < 2) continue;
			T.lineCap = "butt";
			let a = (e, t) => {
				for (let n = i.length - 1; n > 0; n -= 4) {
					let r = Math.max(0, n - 4), a = (n + r) / 2 / 96, [o, s, c] = ue(j, a);
					T.strokeStyle = `rgba(${o | 0},${s | 0},${c | 0},${t(a).toFixed(3)})`, T.lineWidth = e(a), T.beginPath(), T.moveTo(i[n].x, i[n].y);
					for (let e = n - 1; e >= r; e--) T.lineTo(i[e].x, i[e].y);
					T.stroke();
				}
			};
			a((e) => 12 - e * 6, (e) => .18 * (1 - e) ** 1.2), a((e) => 1 + 2.2 * (1 - e), (e) => Math.min(1, 1.05 * (1 - e) ** 1.15)), T.lineCap = "round";
			let s = i[0], c = T.createRadialGradient(s.x, s.y, 0, s.x, s.y, 26);
			c.addColorStop(0, "rgba(255,255,255,1)"), c.addColorStop(.14, "rgba(255,240,250,0.75)"), c.addColorStop(.38, "rgba(255,200,240,0.22)"), c.addColorStop(1, "rgba(255,190,235,0)"), T.fillStyle = c, T.beginPath(), T.arc(s.x, s.y, 26, 0, Math.PI * 2), T.fill(), T.fillStyle = "#fff", T.beginPath(), T.arc(s.x, s.y, 3, 0, Math.PI * 2), T.fill();
		}
	}), /* @__PURE__ */ u(oe.Provider, {
		value: A,
		children: /* @__PURE__ */ u(b.Provider, {
			value: A.time,
			children: /* @__PURE__ */ d("div", {
				ref: x,
				className: I("ll-stage", m),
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
function fe({ id: e, enter: t, exit: r, dir: i, offset: o, children: c, className: l, style: d }) {
	let f = n(oe), p = s(null);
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
		className: I("ll-anchor", l),
		style: d,
		children: c
	});
}
// src/lib/core/GlowRing.tsx
function z({ className: e }) {
	return /* @__PURE__ */ d("span", {
		className: I("ll-ring", e),
		"aria-hidden": !0,
		children: [/* @__PURE__ */ u("span", {
			className: "ll-ring__bloom",
			children: /* @__PURE__ */ u("i", {})
		}), /* @__PURE__ */ u("i", { className: "ll-ring__line" })]
	});
}
// src/lib/controls/GlowSwitch.tsx
function pe({ checked: e, defaultChecked: t = !1, onCheckedChange: n, label: r, onLabel: i = "ON", offLabel: a = "OFF", className: o, style: s, disabled: c, ...l }) {
	let [f, p] = k(e, t, n), m = O(+!!f, {
		duration: .42,
		ease: w
	});
	return /* @__PURE__ */ d("div", {
		className: I("ll-switch", c && "is-disabled", o),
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
				/* @__PURE__ */ u(z, {}),
				/* @__PURE__ */ u("span", { className: "ll-switch__fill" }),
				/* @__PURE__ */ u("span", { className: "ll-switch__knob" })
			]
		})]
	});
}
// src/lib/core/icons.tsx
var me = {
	fill: "none",
	stroke: "currentColor",
	strokeWidth: 1.8,
	strokeLinecap: "round",
	strokeLinejoin: "round",
	"aria-hidden": !0
}, he = (e) => /* @__PURE__ */ d("svg", {
	viewBox: "0 0 24 24",
	width: 16,
	height: 16,
	...me,
	...e,
	children: [/* @__PURE__ */ u("circle", {
		cx: "10.5",
		cy: "10.5",
		r: "6.5"
	}), /* @__PURE__ */ u("path", { d: "m15.5 15.5 4.5 4.5" })]
}), ge = (e) => /* @__PURE__ */ d("svg", {
	viewBox: "0 0 24 24",
	width: 16,
	height: 16,
	...me,
	...e,
	children: [
		/* @__PURE__ */ u("path", { d: "M12 16V5" }),
		/* @__PURE__ */ u("path", { d: "m7 10 5-5 5 5" }),
		/* @__PURE__ */ u("path", { d: "M5 19.5h14" })
	]
}), _e = (e) => /* @__PURE__ */ u("svg", {
	viewBox: "0 0 24 24",
	width: 16,
	height: 16,
	...me,
	strokeWidth: 2.2,
	...e,
	children: /* @__PURE__ */ u("path", { d: "m5.5 12.5 4.2 4.2L18.5 8" })
}), ve = (e) => /* @__PURE__ */ u("svg", {
	viewBox: "0 0 24 24",
	width: 14,
	height: 14,
	...me,
	...e,
	children: /* @__PURE__ */ u("path", { d: "M6 12h12" })
}), ye = (e) => /* @__PURE__ */ u("svg", {
	viewBox: "0 0 24 24",
	width: 14,
	height: 14,
	...me,
	...e,
	children: /* @__PURE__ */ u("path", { d: "M6 12h12M12 6v12" })
}), be = ({ filled: e, ...t }) => /* @__PURE__ */ u("svg", {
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
function xe({ value: e, defaultValue: t = "", onValueChange: n, placeholder: r = "Search", results: i, formatResults: o = (e) => `${e} RESULTS`, caret: l = "focus", className: f, style: p, onFocus: m, onBlur: h, ...g }) {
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
		className: I("ll-search", f),
		style: {
			"--ll-i": .1 + .9 * T,
			...p
		},
		children: [/* @__PURE__ */ d("label", {
			className: "ll-glow ll-search__field",
			"data-ll-track": "",
			children: [
				/* @__PURE__ */ u(z, {}),
				/* @__PURE__ */ u(he, { className: "ll-search__icon" }),
				/* @__PURE__ */ d("span", {
					className: "ll-search__mirror",
					"aria-hidden": !0,
					ref: j,
					children: [
						D.map((e, t) => /* @__PURE__ */ u("span", {
							className: "ll-search__ch",
							children: e === " " ? "\xA0" : e
						}, t)),
						E && /* @__PURE__ */ u("span", { className: I("ll-search__caret", l === "always" && "is-steady") }),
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
function Se({ fileName: e, progress: t, status: n, doneLabel: r = "Done", className: i, style: a, ...o }) {
	let s = x(t), c = (n ?? (s >= 1 ? "done" : "uploading")) === "done", l = O(+!!c, { duration: .2 });
	return /* @__PURE__ */ d("div", {
		className: I("ll-glow ll-upload", c && "is-done", i),
		"data-ll-track": "",
		style: {
			"--ll-i": .12 + .35 * s + .53 * l,
			"--ll-p": s,
			...a
		},
		...o,
		children: [
			/* @__PURE__ */ u(z, {}),
			/* @__PURE__ */ d("span", {
				className: "ll-upload__icon",
				children: [/* @__PURE__ */ u("span", {
					className: "ll-upload__glyph",
					style: { opacity: 1 - l },
					children: /* @__PURE__ */ u(ge, {
						width: 18,
						height: 18
					})
				}), /* @__PURE__ */ u("span", {
					className: "ll-upload__glyph is-check",
					style: {
						opacity: l,
						transform: `scale(${.6 + .4 * l})`
					},
					children: /* @__PURE__ */ u(_e, {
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
function Ce({ value: e, defaultValue: t = 50, onValueChange: n, min: r = 0, max: i = 100, step: a = 1, label: o = "VOLUME", showValue: l = !0, formatValue: f = (e) => Math.round(e), disabled: p, className: m, style: h, "aria-label": g }) {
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
		className: I("ll-slider", p && "is-disabled", m),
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
				if (!p) {
					E(!0);
					try {
						e.currentTarget.setPointerCapture(e.pointerId);
					} catch {}
					A(e);
				}
			},
			onPointerMove: (e) => b.current && A(e),
			onPointerUp: () => E(!1),
			onPointerCancel: () => E(!1),
			children: [
				/* @__PURE__ */ u(z, {}),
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
					children: /* @__PURE__ */ u(z, {})
				})
			]
		})]
	});
}
// src/lib/controls/HoloPass.tsx
function we(e, t = 62) {
	let n = 0x811c9dc5;
	for (let t of e) n = Math.imul(n ^ t.charCodeAt(0), 16777619);
	let r = [];
	for (let e = 0; e < t; e++) n = Math.imul(n ^ n >>> 13, 0x4bf19f61), r.push(1 + +((n >>> 8) % 4 == 0));
	return r;
}
function Te({ brand: e = "LIGHTLOOP", serial: t = "NO. 001", title: n = "Prism", meta: r = "LOOP PASS · 8 STOPS", collected: i, defaultCollected: a = !1, onCollectedChange: c, collectedLabel: l = "Collected", float: f = !0, tilt: p = !0, code: m = "lightloop", className: h, style: g }) {
	let [_, v] = k(i, a, c), y = O(+!!_, {
		duration: .38,
		ease: T
	}), b = O(+!!_, { duration: .5 }), x = s(null), S = s(null), C = s({
		x: 0,
		y: 0
	}), w = L(), E = o(() => we(m), [m]);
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
		className: I("ll-glow ll-pass", _ && "is-collected", h),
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
			/* @__PURE__ */ u(z, {}),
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
					/* @__PURE__ */ u(_e, {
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
function Ee({ text: e, direction: t, duration: n = .26, className: r }) {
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
		className: I("ll-roll", r),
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
function De({ value: e, defaultValue: t = 21.5, onValueChange: n, min: r = -1e400, max: i = 1e400, step: a = .5, label: o = "LIVING ROOM", unit: s = "°C", format: c = (e) => e.toFixed(1), disabled: l, className: f, style: p }) {
	let [m, h] = k(e, t, n), g = (e) => h((t) => x(Number((t + e).toFixed(6)), r, i)), _ = O(x(Number.isFinite(r) && Number.isFinite(i) ? (m - r) / (i - r) : .6), { duration: .4 });
	return /* @__PURE__ */ d("div", {
		className: I("ll-stepper", l && "is-disabled", f),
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
				/* @__PURE__ */ u(z, {}),
				/* @__PURE__ */ u("button", {
					type: "button",
					className: "ll-stepper__btn",
					"aria-label": "Decrease",
					disabled: l || m - a < r,
					onClick: () => g(-a),
					children: /* @__PURE__ */ u(ve, {
						width: 22,
						height: 22
					})
				}),
				/* @__PURE__ */ d("output", {
					className: "ll-stepper__value",
					"aria-live": "polite",
					children: [/* @__PURE__ */ u(Ee, { text: c(m) }), s != null && /* @__PURE__ */ u("span", {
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
					children: /* @__PURE__ */ u(ye, {
						width: 22,
						height: 22
					})
				})
			]
		})]
	});
}
// src/lib/controls/GlowRating.tsx
var Oe = [
	"#ffb347",
	"#ff4f8b",
	"#b45cff",
	"#5674ff",
	"#3fd2ff"
];
function ke({ filled: e, color: t, preview: n }) {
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
		children: [/* @__PURE__ */ u(be, { className: "ll-rating__outline" }), /* @__PURE__ */ u(be, {
			className: "ll-rating__solid",
			filled: !0,
			style: { opacity: r }
		})]
	});
}
function Ae({ value: e, defaultValue: t = 0, onValueChange: n, max: r = 5, colors: i = Oe, thanksLabel: a = "THANKS FOR RATING", label: o = "Rating", disabled: s, className: l, style: f }) {
	let [p, m] = k(e, t, n), [h, g] = c(null), _ = O(+(p >= r), { duration: .35 }), v = O(p / r, { duration: .3 }), y = h ?? p, b = (e) => {
		if (!s) {
			if (e.key === "ArrowRight" || e.key === "ArrowUp") m((e) => Math.min(r, e + 1));
			else if (e.key === "ArrowLeft" || e.key === "ArrowDown") m((e) => Math.max(0, e - 1));
			else return;
			e.preventDefault();
		}
	};
	return /* @__PURE__ */ d("div", {
		className: I("ll-rating", s && "is-disabled", l),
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
			children: [/* @__PURE__ */ u(z, {}), Array.from({ length: r }, (e, t) => /* @__PURE__ */ u("button", {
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
				children: /* @__PURE__ */ u(ke, {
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
var je = (e) => typeof e == "string" ? {
	value: e,
	label: e
} : e;
function Me({ options: e = [
	"Day",
	"Week",
	"Month"
], value: t, defaultValue: n, onValueChange: r, label: i = "RANGE", disabled: a, className: o, style: s }) {
	let c = e.map(je), [l, f] = k(t, n ?? c[0]?.value ?? "", r), p = Math.max(0, c.findIndex((e) => e.value === l)), m = O(p, {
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
		className: I("ll-segment", a && "is-disabled", o),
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
				/* @__PURE__ */ u(z, {}),
				/* @__PURE__ */ u("span", {
					className: "ll-glow ll-segment__thumb",
					"aria-hidden": !0,
					children: /* @__PURE__ */ u(z, {})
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
var Ne = (e) => {
	let t = Math.max(0, Math.ceil(e - 1e-6));
	return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};
function Pe({ duration: e = 1500, remaining: t, status: n, autoStart: r = !1, onStatusChange: i, onComplete: a, label: o = "FOCUS", doneLabel: l = "DONE", format: f = Ne, className: p, style: m }) {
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
		className: I("ll-glow ll-timer", k && "is-done", b === "running" && "is-running", p),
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
			/* @__PURE__ */ u(z, {}),
			/* @__PURE__ */ u("span", {
				className: "ll-timer__arc",
				"aria-hidden": !0,
				children: /* @__PURE__ */ u(z, {})
			}),
			/* @__PURE__ */ u("span", {
				className: "ll-timer__digits",
				style: { opacity: 1 - A },
				"aria-live": "off",
				children: /* @__PURE__ */ u(Ee, { text: f(S) })
			}),
			/* @__PURE__ */ u("span", {
				className: "ll-timer__check",
				"aria-hidden": !0,
				style: {
					opacity: A,
					transform: `translate(-50%, -50%) scale(${k ? Math.max(0, .4 + .6 * j) : 1})`
				},
				children: /* @__PURE__ */ u(_e, {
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
var B = "#ffffff", Fe = "#a1a1a6", V = (e, t, n) => x((e - t) / (n - t)), H = (e, t, n) => e + (t - e) * n, U = (e) => e < .5 ? 4 * e * e * e : 1 - (-2 * e + 2) ** 3 / 2, Ie = (e) => 1 - (1 - e) ** 3, Le = (e) => e * e * e, Re = (e) => e <= 0 ? 0 : 1 + 2.7 * (e - 1) ** 3 + 1.7 * (e - 1) ** 2, W = (e) => e * Math.PI / 180, G = (e, t) => ({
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
var ze, Be = /* @__PURE__ */ new Map();
function J(e, t, n = 600) {
	let r = `${n}|${t}|${e}`, i = Be.get(r);
	if (i !== void 0) return i;
	if (ze === void 0) try {
		ze = typeof document < "u" ? document.createElement("canvas").getContext("2d") : null;
	} catch {
		ze = null;
	}
	let a = e.length * t * .56;
	if (ze) {
		ze.font = `${n} ${t}px Inter, -apple-system, system-ui, sans-serif`;
		let r = ze.measureText(e).width;
		r > 0 && (a = r);
	}
	return Be.set(r, a), a;
}
function Ve({ from: e, to: t, u: n, dir: r, dist: i = 24, clipId: a }) {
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
var Y = ({ x: e = 0, y: t = 0, s: n = 1, w: r = 2.2, color: i = B, draw: a = 1 }) => /* @__PURE__ */ u("path", {
	d: "M -5 0.5 L -1.6 4 L 5.5 -4",
	transform: `translate(${e} ${t}) scale(${n})`,
	fill: "none",
	stroke: i,
	strokeWidth: r / n,
	strokeLinecap: "round",
	strokeLinejoin: "round",
	pathLength: 1,
	strokeDasharray: a < 1 ? `${a} 1` : void 0
}), X = ({ x: e, y: t = 0, text: n, size: r = 15, weight: i = 600, color: a = B, anchor: o = "start" }) => /* @__PURE__ */ u("text", {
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
function He({ def: e, autoplay: n = !0, on: r, defaultOn: a, onToggle: o, value: l, defaultValue: d, onValueChange: f, autoValue: p, data: m, size: h = 140, className: g, style: _ }) {
	let v = L(), [, y] = c(0), b = s(null), S = s(r), C = s({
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
	R(() => y((e) => (e + 1) % 1e9));
	let O = i().replace(/:/g, ""), k = v(), A = Ue(e, k, b.current, p);
	A.id = O, m && !b.current && (A.data = m(k)), e.mode === "toggle" && r !== void 0 && r !== S.current && (S.current = r, r !== A.on && (b.current = {
		k: A.k + 1,
		at: k,
		on: r,
		shift: 0,
		paused: null,
		v: A.v,
		vFrom: NaN,
		vAt: -1e6
	}, Object.assign(A, Ue(e, k, b.current, p), { id: O }))), e.mode === "value" && l !== void 0 && b.current && l !== b.current.v && (b.current = {
		...b.current,
		vFrom: A.v,
		vAt: k,
		v: l
	}, Object.assign(A, Ue(e, k, b.current, p), { id: O }));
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
			let t = v(), n = Ue(e, t, null, p);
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
		let i = v(), a = Ue(e, i, n, p).v;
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
	let ee = () => {
		let t = v(), n = M();
		if (e.mode === "toggle") {
			let i = !Ue(e, t, n, p).on;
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
	}, N = e.mode !== "value", P = e.aria?.(A) ?? e.name;
	return /* @__PURE__ */ u("div", {
		className: I("lm-moment", g),
		style: {
			width: h,
			height: h * E / T,
			..._
		},
		role: N ? "button" : "group",
		tabIndex: N ? 0 : void 0,
		"aria-label": P,
		"aria-pressed": e.mode === "toggle" ? A.on : void 0,
		"data-moment": e.id,
		"data-state": e.mode === "toggle" ? A.on ? "on" : "off" : e.mode === "value" ? String(Math.round(A.v * 1e3) / 1e3) : void 0,
		onClick: N ? ee : void 0,
		onKeyDown: N ? (e) => {
			(e.key === "Enter" || e.key === " ") && (e.preventDefault(), ee());
		} : void 0,
		children: /* @__PURE__ */ u("svg", {
			viewBox: `${-T} ${-E} ${T * 2} ${E * 2}`,
			width: "100%",
			height: "100%",
			"aria-hidden": N || void 0,
			overflow: "visible",
			children: e.scale ? /* @__PURE__ */ u("g", {
				transform: `scale(${e.scale})`,
				children: e.draw(A)
			}) : e.draw(A)
		})
	});
}
function Ue(e, t, n, r) {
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
function We({ chrome: e = !0, className: t, style: n, ...r }) {
	return /* @__PURE__ */ d("section", {
		className: I("lm-card", t),
		style: n,
		"data-cell": r.def.n,
		children: [
			e && /* @__PURE__ */ u("span", {
				className: "lm-card__n",
				children: r.def.n
			}),
			/* @__PURE__ */ u(He, {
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
var Ge = "M0 11.5 C -9 5.5 -16.5 0 -16.5 -6.5 C -16.5 -11.5 -12.8 -14.5 -8.8 -14.5 C -5 -14.5 -1.8 -12.4 0 -9.2 C 1.8 -12.4 5 -14.5 8.8 -14.5 C 12.8 -14.5 16.5 -11.5 16.5 -6.5 C 16.5 0 9 5.5 0 11.5 Z", Ke = (e) => `M ${e.map((e) => e.join(" ")).join(" L ")} Z`, qe = (e, t, n) => e.map((e, r) => [H(e[0], t[r][0], n), H(e[1], t[r][1], n)]), Je = {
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
				fill: B
			})
		] });
	}
}, Ye = {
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
		let n = U(V(t, 0, .36)), r = e ? n : 1 - n, i = H(-23, 23, r), a = 24 + Math.sin(Math.PI * n) * 22, o = K(Fe, B, r), s = K("#8e8e93", B, r);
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
}, Xe = {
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
		let r = V(t, 0, e ? .5 : .38), i = e ? Re(V(t, .14, .46)) : 1 - U(r), a = e ? 1 + .14 * Math.sin(Math.PI * V(t, 0, .45)) : 1 - .08 * Math.sin(Math.PI * r), o = e ? V(t, 0, .62) : 1, s = U(V(t, .06, .36)), c = (e, t = B) => /* @__PURE__ */ u(X, {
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
						d: Ge,
						fill: "none",
						stroke: B,
						strokeWidth: 2.3,
						strokeLinejoin: "round"
					}),
					i > .001 && /* @__PURE__ */ u("path", {
						d: Ge,
						fill: "#ffffff",
						transform: `scale(${Math.min(1.02, i)})`
					}),
					o < 1 && Array.from({ length: 8 }, (e, t) => {
						let n = G(20 + 14 * Ie(o), t * 45 - 90);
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
			/* @__PURE__ */ u(Ve, {
				clipId: `${n}c`,
				u: s,
				dir: e ? 1 : -1,
				from: c(e ? "128" : "129"),
				to: c(e ? "129" : "128"),
				dist: 18
			})
		] });
	}
}, Ze = [
	[-13.5, -18.5],
	[-1.8, -18.5],
	[-1.8, 18.5],
	[-13.5, 18.5]
], Qe = [
	[1.8, -18.5],
	[13.5, -18.5],
	[13.5, 18.5],
	[1.8, 18.5]
], $e = [
	[-10, -19],
	[4, -10.8],
	[4, 10.8],
	[-10, 19]
], et = [
	[4, -10.8],
	[20, 0],
	[20, 0],
	[4, 10.8]
], tt = {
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
		let n = U(V(t, .03, .38)), r = e ? n : 1 - n, i = V(t, 0, .55), a = i < 1 ? Math.min(1, i * 8) * (1 - i) : 0;
		return /* @__PURE__ */ d(l, { children: [
			a > .01 && /* @__PURE__ */ u("circle", {
				r: 29 + 3 * i,
				fill: "none",
				stroke: "#ffffff",
				strokeWidth: 1.6,
				opacity: a * .85
			}),
			/* @__PURE__ */ u("path", {
				d: Ke(qe(Ze, $e, r)),
				fill: B
			}),
			/* @__PURE__ */ u("path", {
				d: Ke(qe(Qe, et, r)),
				fill: B
			})
		] });
	}
}, nt = {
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
		let n = V(t, 0, e ? .38 : .3), r = e ? U(n) : 1 - U(n), i = e ? 1 + .14 * Math.sin(Math.PI * n) : 1, a = e ? V(t, .12, .36) : 1 - V(t, 0, .12), o = Math.max(.001, r);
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
					stroke: K(Fe, B, r),
					strokeWidth: 1.8
				}),
				/* @__PURE__ */ u("rect", {
					x: -10,
					y: -10,
					width: 20,
					height: 20,
					rx: 5,
					fill: K("#8e8e93", B, V(r, .6, 1)),
					transform: `scale(${o})`,
					opacity: Math.min(1, r * 1.5)
				}),
				a > .01 && /* @__PURE__ */ u(Y, {
					s: 1.1,
					w: 2.4,
					color: "#111",
					draw: a
				})
			]
		}), /* @__PURE__ */ u(X, {
			x: -17,
			y: 1,
			text: "Remember",
			size: 14.5,
			color: K(Fe, B, r)
		})] });
	}
}, rt = {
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
			stroke: B,
			strokeWidth: 3.4,
			strokeLinecap: "round"
		})] });
	}
}, it = ({ x: e, y: t, rot: n, o: r = 1 }) => /* @__PURE__ */ u("g", {
	transform: `translate(${e} ${t}) rotate(${n})`,
	opacity: r,
	children: /* @__PURE__ */ u("path", {
		d: "M0 6.5 V -6.5 M -5 -1.5 L 0 -6.5 L 5 -1.5",
		fill: "none",
		stroke: B,
		strokeWidth: 2.2,
		strokeLinecap: "round",
		strokeLinejoin: "round"
	})
}), at = {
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
		let n = U(V(e, .15, .42)), r = U(V(e, .82, 1)), i = V(e, 1.06, 1.38), a = U(V(e, 1.12, 1.4)), o = U(V(e, 1.38, 1.7)), s = J("Send", 17), c = J("Sent", 17), f = 1 - a, p = e < 1 ? 97 : o > 0 ? H(84, 97, o) : H(97, 84, a), m = -(c + 18) / 2, h = H(-(s + 19) / 2, -s / 2, 1 - f), g = i >= 1, _ = /* @__PURE__ */ d(l, { children: [/* @__PURE__ */ u(X, {
			x: m,
			text: "Sent",
			size: 17
		}), /* @__PURE__ */ u(Y, {
			x: m + c + 9,
			y: .5,
			s: 1,
			w: 2.2
		})] }), v = /* @__PURE__ */ d(l, { children: [/* @__PURE__ */ u(X, {
			x: h,
			text: "Send",
			size: 17
		}), !g && /* @__PURE__ */ u(it, {
			x: h + s + 11 + 14 * U(i),
			y: -34 * i * i - 1,
			rot: H(45, 0, r) + 40 * i,
			o: 1 - V(i, .55, 1)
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
				stroke: B,
				strokeWidth: 2.2
			}),
			y ? /* @__PURE__ */ d(l, { children: [
				/* @__PURE__ */ u(Ve, {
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
						children: /* @__PURE__ */ u(X, {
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
						children: /* @__PURE__ */ u(it, {
							x: h + s + 11 + 14 * U(i),
							y: -34 * i * i - 1,
							rot: H(45, 0, r) + 40 * i,
							o: 1 - V(i, .55, 1)
						})
					})
				})
			] }) : /* @__PURE__ */ u(Ve, {
				clipId: `${t}c`,
				u: o,
				dir: 1,
				from: v,
				to: _,
				dist: 26
			})
		] });
	}
}, ot = {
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
		let n = Ie(V(t, 0, .26)), r = U(V(t, .07, .4)), i = {
			l: -52,
			r: -2
		}, a = {
			l: 1,
			r: 51
		}, o = e ? i : a, s = e ? a : i, c = e, f = H(o.l, s.l, c ? r : n), p = H(o.r, s.r, c ? n : r), m = e ? U(V(t, 0, .3)) : 1 - U(V(t, 0, .3));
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
				stroke: B,
				strokeWidth: 2.1
			}),
			/* @__PURE__ */ u(X, {
				x: -27,
				y: .5,
				text: "List",
				size: 14,
				anchor: "middle",
				weight: 500,
				color: K(B, "#8e8e93", m)
			}),
			/* @__PURE__ */ u(X, {
				x: 26,
				y: .5,
				text: "Grid",
				size: 14,
				anchor: "middle",
				weight: 600,
				color: K("#8e8e93", B, m)
			})
		] });
	}
}, st = "M -10.5 -17 H 10.5 V 17 L 0 9.5 L -10.5 17 Z", ct = {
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
		let r = e ? U(V(t, 0, .16)) : 1 - U(V(t, .32, .46)), i = e ? U(V(t, .14, .44)) : 1 - U(V(t, 0, .36)), a = H(-3.5, 2, r);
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
					d: st,
					fill: "none",
					stroke: B,
					strokeWidth: 2.2,
					strokeLinejoin: "round"
				}), /* @__PURE__ */ u("path", {
					d: st,
					fill: B,
					clipPath: `url(#${n}b)`
				})]
			})
		] });
	}
}, lt = [
	1.58,
	1.7,
	1.82,
	1.94,
	2.06,
	2.18
], ut = {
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
		let n = U(V(e, .3, .75)), r = U(V(e, 1.28, 1.72)), i = e < 1.2 ? H(109, 38, n) : H(38, 109, r), a = e < 1.2 ? 6 : lt.filter((t) => e >= t).length, o = "Search".slice(0, a), s = e < 1.2 ? 1 - V(e, .08, .34) : 1, c = e < 1.2 ? K(B, "#8e8e93", V(e, 0, .2)) : B, f = -21 + J(o, 13) + 2, p = e < 1.2 ? e < .12 : e > 1.42 && Math.floor((e - 1.42) / .3) % 2 == 0;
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
				stroke: B,
				strokeWidth: 2.2
			}),
			/* @__PURE__ */ d("g", {
				transform: "translate(-35.5 0)",
				children: [/* @__PURE__ */ u("circle", {
					cx: -1,
					cy: -1.5,
					r: 6,
					fill: "none",
					stroke: B,
					strokeWidth: 2.2
				}), /* @__PURE__ */ u("path", {
					d: "M 3.4 2.9 L 7.5 7",
					stroke: B,
					strokeWidth: 2.4,
					strokeLinecap: "round"
				})]
			}),
			/* @__PURE__ */ d("g", {
				clipPath: `url(#${t}s)`,
				opacity: s,
				children: [/* @__PURE__ */ u(X, {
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
}, dt = {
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
		let n = U(V(e, .08, .3)), r = V(e, .4, .55), i = V(e, .6, .72), a = U(V(e, .74, 1.04)), o = V(e, .86, 1.48), s = V(e, 1.46, 1.66), c = U(V(e, 1.74, 2.1)), f = e < 1.6 ? H(105, 38, a) : H(38, 105, c), p = J("Done", 15.5), m = (e, t = 1) => /* @__PURE__ */ d("g", {
			opacity: t,
			children: [/* @__PURE__ */ u(Y, {
				x: e,
				y: .5,
				s: 1.05,
				w: 2.3
			}), /* @__PURE__ */ u(X, {
				x: e + 10,
				text: "Done",
				size: 15.5
			})]
		}), h = -(p + 20) / 2 + 6, g = /* @__PURE__ */ u(X, {
			x: 0,
			y: .5,
			text: "Continue",
			size: 15.5,
			anchor: "middle",
			color: K(B, "#8e8e93", r)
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
				stroke: B,
				strokeWidth: 2.2
			}),
			e < .75 && /* @__PURE__ */ u("g", {
				opacity: 1 - i,
				children: /* @__PURE__ */ u(Ve, {
					clipId: `${t}c`,
					u: n,
					dir: 1,
					from: m(h),
					to: g,
					dist: 24
				})
			}),
			o > 0 && o < 1 && /* @__PURE__ */ u("path", {
				d: q(9.5, 720 * o * o - 90, 720 * o * o - 90 + H(40, 280, Math.sin(Math.PI * o))),
				fill: "none",
				stroke: "#ffffff",
				strokeWidth: 2.2,
				strokeLinecap: "round"
			}),
			s > 0 && e < 1.7 && /* @__PURE__ */ u(Y, {
				s: 1.1,
				w: 2.3,
				draw: s
			}),
			e >= 1.7 && /* @__PURE__ */ d("g", {
				clipPath: `url(#${t}c)`,
				children: [/* @__PURE__ */ u(Y, {
					x: H(0, h, c),
					y: .5,
					s: 1.05,
					w: 2.3
				}), /* @__PURE__ */ u("g", {
					opacity: V(e, 1.84, 2.06),
					children: /* @__PURE__ */ u(X, {
						x: h + 10,
						text: "Done",
						size: 15.5
					})
				})]
			})
		] });
	}
}, ft = {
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
		e ? (n = 45 + 115 * U(V(t, 0, .45)) + 6 * V(t, .45, .67), r = 90 * (1 - U(V(t, .1, .42))), i = 8 * U(V(t, .18, .45))) : (n = 166 - 121 * U(V(t, 0, .5)), r = 90 * U(V(t, .05, .4)), i = 8 * (1 - U(V(t, 0, .32))));
		let a = H(24, 32, r / 90);
		return /* @__PURE__ */ u(l, { children: [
			0,
			1,
			2
		].map((e) => /* @__PURE__ */ u("g", {
			transform: `rotate(${n + (e - 1) * r}) translate(0 ${(e - 1) * i})`,
			children: /* @__PURE__ */ u("line", {
				x1: -a / 2,
				x2: a / 2,
				stroke: B,
				strokeWidth: 2.1,
				strokeLinecap: "round"
			})
		}, e)) });
	}
}, pt = [
	Je,
	Ye,
	Xe,
	tt,
	nt,
	rt,
	at,
	ot,
	ct,
	ut,
	dt,
	ft
];
// src/lib/moments/set-b.tsx
function mt({ on: e, e: t, id: n, offW: r, onW: i, off: a, onRow: o, h: s = 36 }) {
	let c = U(V(t, 0, .46)), f = H(r, i, e ? c : 1 - c);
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
			stroke: B,
			strokeWidth: 2.2
		}),
		/* @__PURE__ */ u(Ve, {
			clipId: `${n}c`,
			u: c,
			dir: e ? 1 : -1,
			from: e ? a(0) : o(0),
			to: e ? o(0) : a(0),
			dist: 22
		})
	] });
}
var ht = ({ x: e, lift: t = 0 }) => /* @__PURE__ */ d("g", {
	transform: `translate(${e} 0)`,
	fill: "none",
	stroke: B,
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
}), gt = {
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
		let r = J("Copy", 15.5), i = J("Copied", 15.5), a = e ? 0 : 3 * Math.sin(Math.PI * V(t, .5, .85));
		return mt({
			on: e,
			e: t,
			id: n,
			offW: 80,
			onW: 103,
			off: () => {
				let e = -(r + 19) / 2;
				return /* @__PURE__ */ d(l, { children: [/* @__PURE__ */ u(ht, {
					x: e + 6,
					lift: a
				}), /* @__PURE__ */ u(X, {
					x: e + 18,
					text: "Copy",
					size: 15.5
				})] });
			},
			onRow: () => {
				let e = -(i + 21) / 2;
				return /* @__PURE__ */ d(l, { children: [/* @__PURE__ */ u(Y, {
					x: e + 6,
					y: .5,
					s: 1,
					w: 2.1
				}), /* @__PURE__ */ u(X, {
					x: e + 19,
					text: "Copied",
					size: 15.5
				})] });
			}
		});
	}
}, _t = {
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
		let i = H(-44, 44.5, e), a = 8 + Math.min(4.5, t * (r ? 3 : 2.6));
		return /* @__PURE__ */ d("g", {
			style: {
				cursor: "pointer",
				touchAction: "none"
			},
			onPointerDown: (e) => {
				let t = e.currentTarget.ownerSVGElement.getBoundingClientRect(), r = (e) => ((e - t.left) / t.width * 140 - 70 + 44) / 88.5;
				n(r(e.clientX));
				try {
					e.target.setPointerCapture(e.pointerId);
				} catch {}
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
					stroke: B,
					strokeWidth: 3,
					strokeLinecap: "round"
				}),
				/* @__PURE__ */ u("circle", {
					cx: i,
					cy: 0,
					r: a,
					fill: B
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
}, vt = {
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
		let r = V(t, 0, .34), i = e ? r : 1 - r, a = 1 - U(V(i, 0, .5)), o = U(V(i, .45, 1)), s = H(13, 8.5, o), c = 6.5 + 14 * (1 - a);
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
				fill: B,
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
}, yt = [-1, 1].flatMap((e) => [-1, 1].flatMap((t) => [-1, 1].map((n) => [
	e,
	t,
	n
]))), bt = [];
for (let e = 0; e < 8; e++) for (let t = e + 1; t < 8; t++) yt[e].reduce((e, n, r) => e + (n === yt[t][r] ? 0 : 1), 0) === 1 && bt.push([e, t]);
function xt(e, t, n, r = 0, i = 15) {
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
var St = {
	id: "wire-cube",
	n: "16",
	name: "Wire Cube",
	zh: "线框立方体",
	desc: "线框立方体在空中翻滚。点击暂停 / 继续。",
	mode: "loop",
	period: 4,
	draw: ({ t: e }) => {
		let t = W(30 + 90 * (e - .75)), n = W(25 * Math.sin(2 * Math.PI * (e - .75) / 4) + 10), r = W(12 * Math.sin(2 * Math.PI * (e - .75) / 4 + 1)), i = yt.map((e) => xt(e, t, n, r, 14.5));
		return /* @__PURE__ */ u("g", {
			stroke: "#d6d6da",
			strokeWidth: 1.1,
			strokeLinecap: "round",
			children: bt.map(([e, t], n) => /* @__PURE__ */ u("line", {
				x1: i[e].x,
				y1: i[e].y,
				x2: i[t].x,
				y2: i[t].y,
				opacity: .55 + .45 * ((i[e].z + i[t].z) / 2 > -.4 ? 1 : .5)
			}, n))
		});
	}
}, Ct = "M -13 -6 H 13 L 10.5 13 H -10.5 Z", wt = ({ s: e, x: t = 13, y: n = -11 }) => e > .01 ? /* @__PURE__ */ d("g", {
	transform: `translate(${t} ${n}) scale(${e})`,
	children: [/* @__PURE__ */ u("circle", {
		r: 7,
		fill: B,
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
}) : null, Tt = {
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
		let n = 1 - U(V(e, .16, .38)), r = V(e, .5, .72), i = V(e, .68, .86), a = 1 - .1 * Math.sin(Math.PI * i), o = e < .6 ? n : Re(V(e, .86, 1.08)), s = H(-34, 0, Le(r));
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
					transform: `rotate(${H(50, 0, r)} 0 ${s})`
				})
			}),
			/* @__PURE__ */ d("g", {
				transform: `translate(0 2) scale(${1 + (1 - a) * .5} ${a})`,
				style: { transformOrigin: "0 13px" },
				children: [/* @__PURE__ */ u("path", {
					d: "M -6.5 -6 V -9 A 6.5 6.5 0 0 1 6.5 -9 V -6",
					fill: "none",
					stroke: B,
					strokeWidth: 2.2,
					strokeLinecap: "round"
				}), /* @__PURE__ */ u("path", {
					d: Ct,
					fill: "none",
					stroke: B,
					strokeWidth: 2.2,
					strokeLinejoin: "round"
				})]
			}),
			/* @__PURE__ */ u(wt, {
				s: o,
				x: 14,
				y: -9
			})
		] });
	}
}, Et = {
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
		let r = J("Follow", 14.5), i = J("Following", 14.5), a = e ? 0 : 90 * (1 - Ie(V(t, .1, .45)));
		return mt({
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
						stroke: B,
						strokeWidth: 2,
						strokeLinecap: "round"
					})
				}), /* @__PURE__ */ u(X, {
					x: e + 15,
					text: "Follow",
					size: 14.5
				})] });
			},
			onRow: () => {
				let e = -(i + 18) / 2;
				return /* @__PURE__ */ d(l, { children: [/* @__PURE__ */ u(Y, {
					x: e + 5,
					y: .5,
					s: .9,
					w: 2
				}), /* @__PURE__ */ u(X, {
					x: e + 16,
					text: "Following",
					size: 14.5
				})] });
			}
		});
	}
}, Dt = {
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
			fill: B
		})] });
	}
}, Ot = "M 0 -9 V 5 M -5 0 L 0 5 L 5 0", kt = {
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
		let t = U(V(e, .08, .3)), n = U(V(e, .45, 1.55)), r = V(e, 1.66, 1.84), i = V(e, 1.76, 1.92), a = e < .3 ? 1 - t : V(e, 1.6, 1.7), o = t > 0 && r < 1;
		return /* @__PURE__ */ d(l, { children: [
			/* @__PURE__ */ u("circle", {
				r: 21,
				fill: "none",
				stroke: K("#55555a", B, a),
				strokeWidth: 2
			}),
			e > .28 && e < 1.7 && n > .002 && /* @__PURE__ */ u("path", {
				d: q(21, -90, -90 + 360 * n),
				fill: "none",
				stroke: "#ffffff",
				strokeWidth: 2.2,
				strokeLinecap: "round"
			}),
			e < .3 && /* @__PURE__ */ u(Y, {
				s: 1.35,
				w: 2.2,
				draw: 1
			}),
			o && /* @__PURE__ */ d("g", {
				opacity: e < .3 ? t : 1 - r,
				transform: `translate(0 ${H(-4, 0, t) + 8 * Le(r)})`,
				children: [/* @__PURE__ */ u("path", {
					d: Ot,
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
			i > 0 && /* @__PURE__ */ u(Y, {
				s: 1.35,
				w: 2.2,
				draw: i
			})
		] });
	}
}, At = {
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
}, jt = ((e, t, n = -90) => Array.from({ length: 10 }, (r, i) => {
	let a = G(i % 2 ? t : e, n + i * 36);
	return `${i ? "L" : "M"} ${a.x.toFixed(2)} ${a.y.toFixed(2)}`;
}).join(" ") + " Z")(17, 7.6), Mt = {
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
		let n = e ? Re(V(t, .08, .42)) : 1 - U(V(t, 0, .32)), r = e ? V(t, 0, .5) : 1, i = e ? 1 + .12 * Math.sin(Math.PI * V(t, 0, .4)) : 1;
		return /* @__PURE__ */ d("g", {
			transform: `translate(0 1) scale(${i})`,
			children: [
				/* @__PURE__ */ u("path", {
					d: jt,
					fill: "none",
					stroke: B,
					strokeWidth: 2.1,
					strokeLinejoin: "round"
				}),
				n > .001 && /* @__PURE__ */ u("path", {
					d: jt,
					fill: "#ffffff",
					transform: `scale(${Math.min(1.02, n)})`
				}),
				r < 1 && Array.from({ length: 8 }, (e, t) => {
					let n = t * 45 - 90 + 22.5, i = 20 + 10 * Ie(r), a = G(i, n), o = G(i + 5 * (1 - r), n);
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
}, Nt = {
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
				fill: K("#86868b", B, a)
			}, n);
		}) });
	}
}, Pt = "M -18 -4.5 H -13 L -6 -10.5 V 10.5 L -13 4.5 H -18 Z", Ft = {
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
		let n = e ? 1 - V(t, 0, .22) : V(t, .1, .36), r = e ? U(V(t, .08, .45)) : 1 - V(t, 0, .28), i = e ? U(V(t, .25, .68)) : 1 - V(t, 0, .22), a = e ? K("#7a7a7f", B, V(t, .3, .75)) : B;
		return /* @__PURE__ */ d(l, { children: [
			/* @__PURE__ */ u("path", {
				d: Pt,
				fill: "none",
				stroke: B,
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
}, It = [
	gt,
	_t,
	vt,
	St,
	Tt,
	Et,
	Dt,
	kt,
	At,
	Mt,
	Nt,
	Ft
], Lt = [
	[.2, 4],
	[.7, 5],
	[1.2, 4],
	[1.7, 3]
], Rt = {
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
		for (let [e, r] of Lt) t >= e && (n = r);
		return n;
	},
	aria: (e) => `Count ${e.v}`,
	draw: ({ v: e, pv: t, ve: n, set: r, id: i }) => {
		let a = U(V(n, 0, .26)), o = e > t, s = Math.sin(Math.PI * V(n, 0, .3)), c = (e, t) => {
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
						stroke: i ? B : "#e4e4e8",
						strokeWidth: i ? 2.1 : 1.7
					}),
					/* @__PURE__ */ u("path", {
						d: t ? "M -5.5 0 H 5.5 M 0 -5.5 V 5.5" : "M -5.5 0 H 5.5",
						stroke: B,
						strokeWidth: 2,
						strokeLinecap: "round"
					})
				]
			});
		}, f = (e) => /* @__PURE__ */ u(X, {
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
			/* @__PURE__ */ u(Ve, {
				clipId: `${i}n`,
				u: n > 1e5 ? 1 : a,
				dir: o ? 1 : -1,
				from: f(t),
				to: f(e),
				dist: 18
			})
		] });
	}
}, zt = [
	-36,
	-12,
	12,
	36
], Bt = {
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
		], n = (e % 3 + 3) % 3, r = Math.floor(n / .5), i = U(V(n - r * .5, 0, .3));
		return H(t[r], t[(r + 1) % 6], i);
	},
	aria: (e) => `Page ${Math.round(e.v) + 1} of 4`,
	draw: ({ v: e, speed: t, set: n }) => {
		let r = H(-36, 36, e / 3), i = 24 + Math.min(12, t * 5);
		return /* @__PURE__ */ d(l, { children: [zt.map((e, t) => /* @__PURE__ */ d("g", {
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
			fill: B,
			pointerEvents: "none"
		})] });
	}
}, Vt = (e, t) => Array.from({ length: 10 }, (n, r) => G(r % 2 ? t : e, -90 + r * 36)), Ht = {
	id: "star-trace",
	n: "27",
	name: "Star Trace",
	zh: "星形描边",
	desc: "一段白色虚线沿星形轮廓不停描画。点击暂停 / 继续。",
	mode: "loop",
	period: 3,
	draw: ({ t: e }) => {
		let t = Vt(23, 10).map((e, t) => `${t ? "L" : "M"} ${e.x.toFixed(2)} ${e.y.toFixed(2)}`).join(" ") + " Z", n = -((.82 + e / 3) % 1), r = 6 * Math.sin(2 * Math.PI * e / 3);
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
				stroke: B,
				strokeWidth: 1.3,
				pathLength: 100,
				strokeDasharray: "1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 75.6",
				strokeDashoffset: n * 100,
				strokeLinejoin: "round"
			})]
		});
	}
}, Ut = "M -9 6 V -2.5 A 9 9 0 0 1 9 -2.5 V 6 L 11 9 H -11 Z", Wt = {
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
		let t = 1 - U(V(e, .12, .33)), n = V(e, .46, 1.1), r = n > 0 && n < 1 ? 16 * Math.sin(n * Math.PI * 4) * (1 - n) : 0, i = n > 0 && n < 1 ? Math.sin(Math.PI * n) : 0, a = e < .6 ? t : Re(V(e, .84, 1));
		return /* @__PURE__ */ d(l, { children: [
			/* @__PURE__ */ d("g", {
				transform: `translate(0 -2) rotate(${r} 0 -13)`,
				children: [/* @__PURE__ */ u("path", {
					d: Ut,
					fill: "none",
					stroke: B,
					strokeWidth: 2.1,
					strokeLinejoin: "round"
				}), /* @__PURE__ */ u("circle", {
					cy: 13.5,
					r: 1.8,
					fill: B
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
}, Gt = {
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
				stroke: B,
				strokeWidth: 2.1,
				strokeLinecap: "round"
			}), /* @__PURE__ */ u("path", {
				d: `M ${a.x} ${a.y} L ${n.x} ${n.y} L ${o.x} ${o.y}`,
				fill: "none",
				stroke: B,
				strokeWidth: 2.1,
				strokeLinecap: "round",
				strokeLinejoin: "round"
			})]
		});
	}
}, Kt = {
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
		let n = e ? U(V(t, 0, .18)) : Re(V(t, 0, .24)), r = e ? n : 1 - n, i = H(-5, 0, r), a = H(-28, 0, r);
		return /* @__PURE__ */ d(l, { children: [
			/* @__PURE__ */ u("g", {
				transform: `translate(0 ${i}) rotate(${a} -7 0)`,
				children: /* @__PURE__ */ u("path", {
					d: "M -7 0 V -6 A 7 7 0 0 1 7 -6 V 0",
					fill: "none",
					stroke: B,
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
				stroke: B,
				strokeWidth: 2.1
			}),
			/* @__PURE__ */ u("line", {
				x1: 0,
				x2: 0,
				y1: 5,
				y2: 10,
				stroke: B,
				strokeWidth: 2.1,
				strokeLinecap: "round"
			})
		] });
	}
}, qt = [
	-21.5,
	0,
	21.5
], Jt = {
	id: "dot-grid",
	n: "31",
	name: "Dot Grid",
	zh: "点阵波浪",
	desc: "九宫格圆点的亮度像波浪一样扫过。点击暂停 / 继续。",
	mode: "loop",
	period: 3,
	draw: ({ t: e, data: t }) => /* @__PURE__ */ u(l, { children: qt.flatMap((n, r) => qt.map((i, a) => {
		let o = (r + a) / 4, s = t, c = s ? s[r * 3 + a] : .5 + .5 * Math.cos(2 * Math.PI * (e / 3 - o));
		return /* @__PURE__ */ u("circle", {
			cx: i,
			cy: n,
			r: H(4.4, 6.2, c),
			fill: K("#3e3e43", B, c)
		}, `${r}${a}`);
	})) })
}, Yt = [[
	-6,
	4,
	45,
	8.5
], [
	3.25,
	.5,
	-46,
	18
]], Xt = [[
	0,
	0,
	0,
	22
], [
	0,
	0,
	-90,
	22
]], Zt = {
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
		let r = U(V(t, .02, .48)), i = e ? r : 1 - r, a = 180 * (n + r), o = V(t, 0, .5), s = Yt.map((e, t) => {
			let [n, r, a, o] = e.map((e, n) => H(e, Xt[t][n], i)), s = Math.cos(W(a)) * o / 2, c = Math.sin(W(a)) * o / 2;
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
				stroke: B,
				strokeWidth: 2.2,
				strokeLinecap: "round"
			}, t))
		})] });
	}
}, Qt = [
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
], $t = {
	scale: 1.2,
	id: "constellation",
	n: "33",
	name: "Constellation",
	zh: "星座",
	desc: "五颗星点和连线在空间里缓慢转动。点击暂停 / 继续。",
	mode: "loop",
	period: 8,
	draw: ({ t: e }) => {
		let t = W(55 * Math.sin(2 * Math.PI * e / 8)), n = W(20 * Math.sin(2 * Math.PI * e / 8 + 1.3)), r = W(-25 + 25 * Math.sin(2 * Math.PI * e / 8 + .4)), i = Qt.map(([e, i, a]) => {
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
			fill: B
		}, t))] });
	}
}, en = "M -5.5 -14 H 5.5 M -4 -14 V -5 L -8 1 H 8 L 4 -5 V -14 M 0 1 V 12", tn = {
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
		let n = e ? V(t, 0, .3) : Ie(V(t, 0, .32)), r = e ? 1 - n * n : n, i = e ? Math.sin(Math.PI * V(t, .28, .42)) : 0;
		return /* @__PURE__ */ d(l, { children: [/* @__PURE__ */ u("line", {
			x1: -8,
			x2: 8,
			y1: 15,
			y2: 15,
			stroke: B,
			strokeWidth: 1.8,
			strokeLinecap: "round",
			opacity: .25 + .75 * (1 - r),
			transform: `scale(${H(1, .4, r)} 1)`
		}), /* @__PURE__ */ u("g", {
			transform: `translate(${-2 * r} ${-30 * r + 1.5 * i}) rotate(${-40 * r})`,
			children: /* @__PURE__ */ u("path", {
				d: en,
				fill: "none",
				stroke: B,
				strokeWidth: 1.9,
				strokeLinecap: "round",
				strokeLinejoin: "round"
			})
		})] });
	}
}, nn = "M -12 -1 H -6.5 V 13 H -12 Z M -6.5 0 L -1.5 -10 C -1 -12 2 -12.5 2.5 -10 L 1.8 -3.5 H 9.5 C 12 -3.5 13.2 -1.5 12.5 0.8 L 10 10.5 C 9.5 12.3 8.3 13 6.5 13 H -6.5", rn = {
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
		let n = V(t, 0, e ? .38 : .3), r = e ? H(.35, 1, U(n)) * +(n > 0) : 1 - U(n), i = e ? -16 * (1 - Re(V(t, 0, .32))) : 0, a = e ? V(t, .02, .5) : 1;
		return /* @__PURE__ */ d(l, { children: [/* @__PURE__ */ d("g", {
			transform: `rotate(${i} -9 13)`,
			children: [r > .01 && /* @__PURE__ */ u("path", {
				d: nn,
				fill: K("#8e8e93", "#ffffff", r),
				opacity: Math.min(1, r * 1.4)
			}), /* @__PURE__ */ u("path", {
				d: nn,
				fill: "none",
				stroke: B,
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
}, an = {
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
			stroke: B,
			strokeWidth: 3,
			strokeLinecap: "round",
			pathLength: 1,
			strokeDasharray: `${r} 0.8`,
			strokeDashoffset: i
		})] });
	}
}, on = [
	Rt,
	Bt,
	Ht,
	Wt,
	Gt,
	Kt,
	Jt,
	Zt,
	$t,
	tn,
	rn,
	an
], sn = [
	...pt,
	...It,
	...on
], cn = (e) => sn.find((t) => t.id === e), ln = "attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }";
function un(e, t, n = {}) {
	let r = null;
	try {
		r = e.getContext("webgl", {
			premultipliedAlpha: !0,
			alpha: !0,
			antialias: !1,
			preserveDrawingBuffer: !0
		});
	} catch {
		r = null;
	}
	if (!r) return null;
	let i = (e, t) => {
		let n = r.createShader(e);
		return r.shaderSource(n, t), r.compileShader(n), r.getShaderParameter(n, r.COMPILE_STATUS) ? n : (console.warn("[lightloop] shader:", r.getShaderInfoLog(n)), null);
	}, a = i(r.VERTEX_SHADER, ln), o = i(r.FRAGMENT_SHADER, t);
	if (!a || !o) return null;
	let s = r.createProgram();
	if (r.attachShader(s, a), r.attachShader(s, o), r.linkProgram(s), !r.getProgramParameter(s, r.LINK_STATUS)) return console.warn("[lightloop] link:", r.getProgramInfoLog(s)), null;
	r.useProgram(s);
	let c = r.createBuffer();
	r.bindBuffer(r.ARRAY_BUFFER, c), r.bufferData(r.ARRAY_BUFFER, new Float32Array([
		-1,
		-1,
		3,
		-1,
		-1,
		3
	]), r.STATIC_DRAW);
	let l = r.getAttribLocation(s, "aPos");
	r.enableVertexAttribArray(l), r.vertexAttribPointer(l, 2, r.FLOAT, !1, 0, 0);
	let u = null;
	n.texture && (u = r.createTexture(), r.bindTexture(r.TEXTURE_2D, u), r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL, !0), r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !0), r.texParameteri(r.TEXTURE_2D, r.TEXTURE_MIN_FILTER, r.LINEAR), r.texParameteri(r.TEXTURE_2D, r.TEXTURE_MAG_FILTER, r.LINEAR), r.texParameteri(r.TEXTURE_2D, r.TEXTURE_WRAP_S, r.CLAMP_TO_EDGE), r.texParameteri(r.TEXTURE_2D, r.TEXTURE_WRAP_T, r.CLAMP_TO_EDGE));
	let d = /* @__PURE__ */ new Map();
	return {
		gl: r,
		program: s,
		texture: u,
		uniform: (e) => (d.has(e) || d.set(e, r.getUniformLocation(s, e)), d.get(e)),
		draw: () => {
			r.viewport(0, 0, e.width, e.height), r.clearColor(0, 0, 0, 0), r.clear(r.COLOR_BUFFER_BIT), r.drawArrays(r.TRIANGLES, 0, 3);
		},
		dispose: () => {
			r.getExtension("WEBGL_lose_context")?.loseContext();
		}
	};
}
function dn(e, t, n, r = 2) {
	let i = Math.min(r, typeof window < "u" && window.devicePixelRatio || 1), a = Math.max(1, Math.round(t * i)), o = Math.max(1, Math.round(n * i));
	return (e.width !== a || e.height !== o) && (e.width = a, e.height = o), i;
}
// src/lib/glass/refract.ts
var fn = "\nprecision highp float;\nuniform sampler2D uSrc;\nuniform vec2 uRes;\nuniform vec4 uLens;   // cx, cy, hw, hh  (device px, y down)\nuniform float uRad;\nuniform float uRefract, uMag, uDisp, uFrost, uRim, uShadow, uSwirl, uBevel, uDpr;\nuniform vec4 uTint;\nuniform vec2 uSmear;\nuniform vec3 uBack;\n\nfloat sdBox(vec2 p, vec2 b, float r) {\n  vec2 q = abs(p) - b + r;\n  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;\n}\nvec4 src(vec2 px) {\n  vec2 uv = px / uRes;\n  uv.y = 1.0 - uv.y;\n  return texture2D(uSrc, clamp(uv, vec2(0.0), vec2(1.0)));\n}\nvoid main() {\n  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);\n  vec2 c = uLens.xy;\n  vec2 hb = uLens.zw;\n  float r = min(uRad, min(hb.x, hb.y));\n  float d = sdBox(p - c, hb, r);\n  vec4 base = src(p);\n  float aa = 1.0 * uDpr;\n\n  // soft drop shadow outside the glass\n  float sh = uShadow * (1.0 - smoothstep(-2.0 * uDpr, 22.0 * uDpr, sdBox(p - c - vec2(0.0, 7.0 * uDpr), hb, r)));\n  // premultiplied: a soft dark shadow over the (possibly transparent) content\n  vec4 outside = vec4(base.rgb * (1.0 - sh), base.a + sh * (1.0 - base.a));\n  if (d > aa) { gl_FragColor = outside; return; }\n\n  float e = 1e-0;\n  vec2 grad = vec2(\n    sdBox(p - c + vec2(e, 0.0), hb, r) - sdBox(p - c - vec2(e, 0.0), hb, r),\n    sdBox(p - c + vec2(0.0, e), hb, r) - sdBox(p - c - vec2(0.0, e), hb, r));\n  vec2 n = normalize(grad + 1e-6);\n  float bevel = max(1.0, min(hb.x, hb.y) * uBevel);\n  float t = clamp(-d / bevel, 0.0, 1.0);          // 0 at the rim → 1 inside\n  float bend = pow(1.0 - t, 2.2) * uRefract * uDpr;\n\n  vec2 q = p - c;\n  float ang = uSwirl * (1.0 - t);\n  q = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * q;\n  vec2 s0 = c + q * uMag;\n  vec2 off = -n * bend;\n  float k = uDisp;\n  vec2 sm = uSmear * uDpr;\n  vec4 sr = src(s0 + off * (1.0 + k) + sm * (1.0 + k));\n  vec4 sg = src(s0 + off + sm);\n  vec4 sb = src(s0 + off * (1.0 - k) + sm * (1.0 - k));\n  // composite the refracted samples over the glass backing colour\n  vec3 col = vec3(sr.r + uBack.r * (1.0 - sr.a), sg.g + uBack.g * (1.0 - sg.a), sb.b + uBack.b * (1.0 - sb.a));\n\n  // milky glass + tint\n  col = mix(col, vec3(1.0), uFrost);\n  col = mix(col, uTint.rgb, uTint.a);\n  // rim light: bright towards the top-left, darker bottom-right\n  float rimBand = 1.0 - smoothstep(0.0, 3.2 * uDpr, -d);\n  float lit = clamp(0.5 + 0.5 * dot(-n, normalize(vec2(-0.6, -0.8))), 0.0, 1.0);\n  col = mix(col, vec3(1.0), uRim * rimBand * (0.35 + 0.65 * lit));\n  float inner = (1.0 - smoothstep(0.0, 10.0 * uDpr, -d)) * (1.0 - lit);\n  col *= 1.0 - 0.10 * uRim * inner;\n\n  float cover = 1.0 - smoothstep(-aa, aa, d);\n  gl_FragColor = mix(outside, vec4(col, 1.0), cover);\n}\n", pn = class {
	canvas;
	prog;
	ok;
	constructor(e) {
		this.canvas = e, this.prog = un(e, fn, { texture: !0 }), this.ok = !!this.prog;
	}
	render(e, t, n, r = {}) {
		let i = this.prog;
		if (!i) return;
		let { gl: a } = i;
		a.bindTexture(a.TEXTURE_2D, i.texture), a.texImage2D(a.TEXTURE_2D, 0, a.RGBA, a.RGBA, a.UNSIGNED_BYTE, e), a.uniform2f(i.uniform("uRes"), this.canvas.width, this.canvas.height), a.uniform4f(i.uniform("uLens"), t.x * n, t.y * n, t.w / 2 * n, t.h / 2 * n), a.uniform1f(i.uniform("uRad"), t.r * n), a.uniform1f(i.uniform("uRefract"), r.refract ?? 14), a.uniform1f(i.uniform("uMag"), r.mag ?? .9), a.uniform1f(i.uniform("uDisp"), r.disp ?? .25), a.uniform1f(i.uniform("uFrost"), r.frost ?? 0), a.uniform4f(i.uniform("uTint"), ...r.tint ?? [
			1,
			1,
			1,
			0
		]), a.uniform1f(i.uniform("uRim"), r.rim ?? .6), a.uniform1f(i.uniform("uShadow"), r.shadow ?? .15), a.uniform2f(i.uniform("uSmear"), ...r.smear ?? [0, 0]), a.uniform1f(i.uniform("uSwirl"), r.swirl ?? 0), a.uniform1f(i.uniform("uBevel"), r.bevel ?? .6), a.uniform3f(i.uniform("uBack"), ...r.back ?? [
			1,
			1,
			1
		]), a.uniform1f(i.uniform("uDpr"), n), i.draw();
	}
	dispose() {
		this.prog?.dispose();
	}
};
// src/lib/glass/scene.tsx
function mn(e, t, n) {
	let i = s(null), a = s({
		src: null,
		gl: null,
		tried: !1
	}), o = s(n);
	o.current = n;
	let c = L();
	return r(() => {
		let e = a.current;
		return () => {
			e.gl?.dispose(), e.gl = null, e.tried = !1;
		};
	}, []), R(() => {
		let n = i.current;
		if (!n) return;
		let r = a.current, s = dn(n, e, t);
		r.src ||= document.createElement("canvas");
		let l = r.src;
		(l.width !== n.width || l.height !== n.height) && (l.width = n.width, l.height = n.height);
		let u = l.getContext("2d");
		if (!u) return;
		u.setTransform(s, 0, 0, s, 0, 0), u.clearRect(0, 0, e, t);
		let d = o.current(u, c());
		if (r.tried || (r.tried = !0, r.gl = new pn(n), r.gl.ok || (r.gl = null)), r.gl && d.lens) r.gl.render(l, d.lens, s, d.params);
		else if (r.gl) r.gl && !d.lens && r.gl.render(l, {
			x: -9999,
			y: -9999,
			w: 1,
			h: 1,
			r: 0
		}, s, { shadow: 0 });
		else {
			let e = n.getContext("2d");
			if (!e) return;
			if (e.setTransform(1, 0, 0, 1, 0, 0), e.clearRect(0, 0, n.width, n.height), e.drawImage(l, 0, 0), d.lens) {
				let t = d.lens;
				e.setTransform(s, 0, 0, s, 0, 0), e.fillStyle = "rgba(235,248,255,0.55)", e.strokeStyle = "rgba(255,255,255,0.9)", e.beginPath(), e.roundRect(t.x - t.w / 2, t.y - t.h / 2, t.w, t.h, t.r), e.fill(), e.stroke();
			}
		}
	}), {
		canvasRef: i,
		style: {
			width: e,
			height: t,
			display: "block"
		}
	};
}
var hn = {
	compass: {
		stroke: ["M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z"],
		fill: ["M15.6 8.4L13.1 13.1L8.4 15.6L10.9 10.9Z"]
	},
	layers: {
		stroke: [
			"M12 3.5L20.5 8L12 12.5L3.5 8Z",
			"M3.5 12L12 16.5L20.5 12",
			"M3.5 16L12 20.5L20.5 16"
		],
		fill: []
	},
	sliders: {
		stroke: [
			"M3.5 7H20.5",
			"M3.5 12H20.5",
			"M3.5 17H20.5",
			"M16.2 7a2 2 0 1 0-4 0a2 2 0 1 0 4 0z",
			"M10.2 12a2 2 0 1 0-4 0a2 2 0 1 0 4 0z",
			"M17.2 17a2 2 0 1 0-4 0a2 2 0 1 0 4 0z"
		],
		fill: [],
		knobs: [
			[14.2, 7],
			[8.2, 12],
			[15.2, 17]
		]
	},
	sparkle: {
		stroke: [],
		fill: ["M11 3.5C11.6 9 14.2 11.7 19.5 12.3C14.2 12.9 11.6 15.6 11 21C10.4 15.6 7.8 12.9 2.5 12.3C7.8 11.7 10.4 9 11 3.5Z", "M19 3.2a1.4 1.4 0 1 0 0.01 0z"]
	},
	search: {
		stroke: ["M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13z", "M15.4 15.4L20 20"],
		fill: []
	},
	home: {
		stroke: ["M4 10.5L12 4L20 10.5V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z", "M9.5 16.5H14.5"],
		fill: []
	},
	measure: {
		stroke: [
			"M5 4.5h14a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18V6A1.5 1.5 0 0 1 5 4.5z",
			"M8 9.5H16",
			"M8 13H13"
		],
		fill: []
	}
}, gn = /* @__PURE__ */ new Map(), _n = (e) => {
	let t = gn.get(e);
	return !t && typeof Path2D < "u" && (t = new Path2D(e), gn.set(e, t)), t;
};
function vn(e, t, n, r, i, a, o = 2, s = "#fff") {
	let c = hn[t];
	if (e.save(), e.translate(n - i / 2, r - i / 2), e.scale(i / 24, i / 24), e.lineWidth = o * 24 / i, e.lineCap = "round", e.lineJoin = "round", e.strokeStyle = a, e.fillStyle = a, "knobs" in c) {
		for (let t of c.stroke.slice(0, 3)) {
			let n = _n(t);
			n && e.stroke(n);
		}
		for (let [t, n] of c.knobs) e.beginPath(), e.arc(t, n, 2.1, 0, Math.PI * 2), e.fillStyle = s, e.fill(), e.stroke();
	} else {
		for (let t of c.stroke) {
			let n = _n(t);
			n && e.stroke(n);
		}
		for (let t of c.fill) {
			let n = _n(t);
			n && e.fill(n);
		}
	}
	e.restore();
}
function yn({ name: e, size: t = 24, stroke: n = 2, className: r }) {
	let i = hn[e];
	return /* @__PURE__ */ d("svg", {
		viewBox: "0 0 24 24",
		width: t,
		height: t,
		className: r,
		"aria-hidden": !0,
		fill: "none",
		stroke: "currentColor",
		strokeWidth: n,
		strokeLinecap: "round",
		strokeLinejoin: "round",
		children: [
			("knobs" in i ? i.stroke.slice(0, 3) : i.stroke).map((e) => /* @__PURE__ */ u("path", { d: e }, e)),
			"knobs" in i && i.knobs.map(([e, t]) => /* @__PURE__ */ u("circle", {
				cx: e,
				cy: t,
				r: 2.1,
				fill: "var(--lg-bg, #fff)"
			}, e)),
			i.fill.map((e) => /* @__PURE__ */ u("path", {
				d: e,
				fill: "currentColor",
				stroke: "none"
			}, e))
		]
	});
}
var bn = "Inter, -apple-system, BlinkMacSystemFont, \"Segoe UI\", system-ui, sans-serif", xn = "\"JetBrains Mono\", ui-monospace, \"SF Mono\", Menlo, monospace", Sn = [
	{
		id: "explore",
		label: "Explore",
		icon: "compass"
	},
	{
		id: "layers",
		label: "Layers",
		icon: "layers"
	},
	{
		id: "tune",
		label: "Tune",
		icon: "sliders"
	},
	{
		id: "magic",
		label: "Magic",
		icon: "sparkle"
	}
], Cn = [
	[.45, 1],
	[1.65, 2],
	[2.85, 3],
	[4.08, 0]
], wn = 5, Tn = 440, En = 150, Z = {
	x: 14,
	y: 46,
	w: 412,
	h: 92
}, Dn = (e, t) => Z.x + 61 + e * (Z.w - 122) / Math.max(1, t - 1);
function On(e) {
	let t = (e % wn + wn) % wn, n = Cn[Cn.length - 1];
	for (let e of Cn) t >= e[0] && (n = e);
	let r = Cn[(Cn.indexOf(n) - 1 + Cn.length) % Cn.length][1], i = t >= n[0] ? e - (t - n[0]) : e - (t + wn - n[0]);
	return {
		from: r,
		to: n[1],
		at: i
	};
}
function kn({ items: e = Sn, value: t, defaultValue: n = 0, onValueChange: r, autoplay: i = !1, caption: a = "DOCK · 60FPS", className: o, style: l }) {
	let f = L(), [p, m] = c(n), h = s(i ? null : {
		from: n,
		to: n,
		at: -1e6
	}), g = t ?? p, _ = s(g);
	t !== void 0 && t !== _.current && (h.current = {
		from: _.current,
		to: t,
		at: f()
	}, _.current = t);
	let v = (e) => {
		let n = f(), i = (h.current ?? On(n)).to;
		e === i && h.current || (h.current = {
			from: i,
			to: e,
			at: n
		}, _.current = e, t === void 0 && m(e), r?.(e));
	}, y = e.length, { canvasRef: b, style: x } = mn(Tn, En, (t, n) => {
		let r = h.current ?? On(n), i = n - r.at, o = .62 + .06 * Math.abs(r.to - r.from), s = r.to > r.from, c = U(V(i, 0, o * .86)), l = U(V(i, o * .14, o)), u = Dn(r.from, y), d = Dn(r.to, y), f = H(u, d, c), p = H(u, d, l), m = s ? p - 46 : f - 46, g = s ? f + 46 : p + 46, _ = i > 0 && i < o ? Math.sin(Math.PI * V(i, 0, o)) : 0;
		t.fillStyle = "rgba(232,236,239,1)", t.strokeStyle = "rgba(210,216,220,0.9)", t.lineWidth = 1, t.beginPath(), t.roundRect(Z.x, Z.y, Z.w, Z.h, Z.h / 2), t.fill(), t.stroke(), e.forEach((e, n) => vn(t, e.icon, Dn(n, y), Z.y + Z.h / 2, 28, "#121417", 2, "#e8ecef")), t.fillStyle = "#9aa3a9", t.font = `600 10px ${xn}`, t.textAlign = "center", t.textBaseline = "middle", a && t.fillText(a.split("").join(" "), Tn / 2, 8);
		let v = g - m;
		return {
			lens: {
				x: (m + g) / 2,
				y: Z.y + Z.h / 2,
				w: v,
				h: 88 - 10 * _,
				r: 44 - 5 * _
			},
			params: {
				refract: 22 + 26 * _,
				mag: .82,
				disp: .9,
				frost: .06 + .55 * _,
				tint: [
					.72,
					.95,
					1,
					.34 + .2 * _
				],
				rim: 1,
				shadow: .12,
				smear: [(s ? -1 : 1) * 10 * _, 0],
				swirl: .25 * _ * (s ? 1 : -1),
				bevel: .55
			}
		};
	}), S = (e) => {
		let t = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
		if (!t) return;
		e.preventDefault();
		let n = h.current?.to ?? On(f()).to;
		v((n + t + y) % y);
	}, C = h.current?.to ?? g;
	return /* @__PURE__ */ d("div", {
		className: I("lg-dock", o),
		style: {
			width: Tn,
			height: En,
			...l
		},
		children: [
			/* @__PURE__ */ u("div", {
				className: "lg-dock__glow",
				"aria-hidden": !0
			}),
			/* @__PURE__ */ u("canvas", {
				ref: b,
				style: x,
				className: "lg-dock__canvas",
				"aria-hidden": !0
			}),
			/* @__PURE__ */ u("div", {
				className: "lg-dock__hit",
				role: "tablist",
				"aria-label": "Dock",
				onKeyDown: S,
				style: {
					left: Z.x,
					top: Z.y,
					width: Z.w,
					height: Z.h
				},
				children: e.map((e, t) => /* @__PURE__ */ u("button", {
					type: "button",
					role: "tab",
					"aria-selected": C === t,
					"aria-label": e.label,
					tabIndex: C === t ? 0 : -1,
					onClick: () => v(t),
					style: {
						left: Dn(t, y) - Z.x - 40,
						width: 80
					}
				}, e.id))
			})
		]
	});
}
// src/lib/glass/LensText.tsx
var An = (e) => ({
	x: 135 * Math.sin(2 * Math.PI * e / 5),
	y: -43 * Math.sin(2 * Math.PI * e / 2.5)
});
function jn({ text: e = "Optics", caption: t = "REFRACTION · 1.52 IOR", radius: n = 59, autoplay: r = !0, width: i = 640, height: a = 360, className: o, style: c }) {
	let l = L(), d = s(null), f = s(!r), p = s({
		x: i / 2,
		y: a / 2
	}), m = i / 2, h = a / 2, { canvasRef: g, style: _ } = mn(i, a, (r, i) => {
		r.strokeStyle = "rgba(20,30,60,0.05)", r.lineWidth = 1;
		for (let e of [130, 180]) r.beginPath(), r.arc(m, h, e, 0, Math.PI * 2), r.stroke();
		r.beginPath(), r.moveTo(m - 210, h), r.lineTo(m + 210, h), r.moveTo(m, h - 180), r.lineTo(m, h + 180), r.stroke();
		let a = r.createRadialGradient(m, h - 6, 0, m, h - 6, 95);
		a.addColorStop(0, "rgba(70,150,255,0.55)"), a.addColorStop(.45, "rgba(90,140,255,0.22)"), a.addColorStop(1, "rgba(120,150,255,0)"), r.fillStyle = a, r.fillRect(m - 120, h - 120, 240, 240), r.fillStyle = "#0b0c10", r.font = `800 74px ${bn}`, r.textAlign = "center", r.textBaseline = "middle", r.letterSpacing = "-3px", r.fillText(e, m, h - 8), r.letterSpacing = "0px", r.fillStyle = "#a3a9b4", r.font = `600 10px ${xn}`, r.fillText(t.split("").join(" "), m, h + 62);
		let o, s;
		if (d.current) o = d.current.x, s = d.current.y;
		else if (f.current) o = p.current.x, s = p.current.y;
		else {
			let e = An(i);
			o = m + e.x, s = h + e.y;
		}
		return p.current = {
			x: o,
			y: s
		}, {
			lens: {
				x: o,
				y: s,
				w: n * 2,
				h: n * 2,
				r: n
			},
			params: {
				refract: 34,
				mag: -.62,
				disp: .55,
				frost: .06,
				tint: [
					.55,
					.75,
					1,
					.12
				],
				rim: .95,
				shadow: .12,
				bevel: .75
			}
		};
	}), v = (e) => {
		let t = e.currentTarget.getBoundingClientRect(), n = t.width / i || 1;
		return {
			x: (e.clientX - t.left) / n,
			y: (e.clientY - t.top) / n
		};
	};
	return /* @__PURE__ */ u("div", {
		className: I("lg-lens", o),
		style: {
			width: i,
			height: a,
			...c
		},
		role: "img",
		"aria-label": `${e} under a glass lens — drag to move the lens`,
		onPointerDown: (e) => {
			let t = v(e);
			if (!(Math.hypot(t.x - p.current.x, t.y - p.current.y) > n * 1.4)) {
				try {
					e.currentTarget.setPointerCapture(e.pointerId);
				} catch {}
				d.current = {
					...t,
					at: l()
				}, f.current = !0;
			}
		},
		onPointerMove: (e) => {
			d.current &&= {
				...v(e),
				at: l()
			};
		},
		onPointerUp: () => d.current = null,
		onPointerCancel: () => d.current = null,
		children: /* @__PURE__ */ u("canvas", {
			ref: g,
			style: _,
			"aria-hidden": !0
		})
	});
}
// src/lib/glass/GlassButton.tsx
var Mn = [
	[0, 0],
	[.1, 0],
	[.2, 1],
	[.3, 4],
	[.4, 9],
	[.5, 16],
	[.6, 24],
	[.7, 34],
	[.8, 44],
	[.9, 56],
	[1, 66],
	[1.1, 76],
	[1.2, 84],
	[1.3, 91],
	[1.4, 96],
	[1.5, 99],
	[1.6, 100]
];
function Nn(e) {
	if (e <= 0) return 0;
	for (let t = 1; t < Mn.length; t++) {
		let [n, r] = Mn[t], [i, a] = Mn[t - 1];
		if (e <= n) return a + (r - a) * (e - i) / (n - i);
	}
	return 100;
}
var Pn = {
	expand: [0, .12],
	sync: [.1, 1.7],
	shrink: [1.95, 2.12],
	done: 2.12,
	ring: [2.3, 3],
	check: [2.3, 2.6],
	end: 3.85
}, Fn = 340, In = 120, Q = 66, Ln = In / 2;
function Rn({ label: e = "Deploy", busyLabel: t = "Syncing", doneLabel: n = "Complete", progress: r, onAction: i, onComplete: a, autoplay: o = !1, className: l, style: f }) {
	let p = L(), m = s(o ? null : -1e6), h = s(!1), g = s(0), [_, v] = c("");
	R(() => {
		let e = Math.round(g.current), t = e > 0 && e < 100 ? `${e}%` : e >= 100 ? "100%" : "";
		t !== _ && v(t);
	});
	let y = (e) => m.current === null ? e - (e % 5 + 5) % 5 + 1.12 : m.current, { canvasRef: b, style: x } = mn(Fn, In, (i, o) => {
		let s = Pn, c = o - y(o), l = m.current === null, u = c < 0 || !l && c > s.end + 1e5, d = U(V(c, s.expand[0], s.expand[1])), f = U(V(c, s.shrink[0], s.shrink[1])), p = r ?? Nn(c - s.sync[0]);
		r !== void 0 && c > s.sync[0] && p < 100 && (m.current = o - Math.min(c, s.sync[1] - .01)), p = Math.max(0, Math.min(100, p)), g.current = u || c >= s.shrink[1] ? 0 : p, c >= s.done && !h.current && !l && (h.current = !0, a?.());
		let _ = c >= s.shrink[0], v = u ? 166 : _ ? H(292, 170, f) : H(166, 292, d), b = Fn / 2 - v / 2;
		if (i.save(), i.shadowColor = "rgba(40,70,120,0.16)", i.shadowBlur = 18, i.shadowOffsetY = 6, i.fillStyle = "#ffffff", i.beginPath(), i.roundRect(b, Ln - Q / 2, v, Q, Q / 2), i.fill(), i.restore(), i.strokeStyle = "rgba(220,228,240,1)", i.lineWidth = 1, i.stroke(), i.textBaseline = "middle", u || c < s.expand[1]) {
			i.globalAlpha = 1 - d, i.fillStyle = "#111317", i.font = `600 15px ${bn}`, i.textAlign = "center", i.fillText(e, 179, 61), i.strokeStyle = "#111317", i.lineWidth = 1.8, i.lineCap = "round", i.beginPath();
			let t = Fn / 2 - i.measureText(e).width / 2 - 4;
			i.moveTo(t, 66), i.lineTo(t, 55), i.moveTo(t - 4, 59), i.lineTo(t, 55), i.lineTo(t + 4, 59), i.stroke(), i.globalAlpha = 1;
		}
		if (!u && c >= .05 && !_ && (i.globalAlpha = d, i.fillStyle = "#121418", i.font = `700 17px ${bn}`, i.textAlign = "left", i.fillText(t, b + 22, 61), i.fillStyle = "#3d5bd9", i.font = `700 15px ${bn}`, i.textAlign = "right", i.fillText(`${Math.round(p)}%`, b + v - 22, 61), i.globalAlpha = 1), _) {
			let e = V(c, s.shrink[1] - .04, s.shrink[1] + .06);
			c < s.shrink[1] && (i.globalAlpha = 1 - f, i.fillStyle = "#121418", i.font = `700 17px ${bn}`, i.textAlign = "left", i.fillText(t, b + 22, 61), i.globalAlpha = 1), i.globalAlpha = e, i.fillStyle = "#121418", i.font = `600 17px ${bn}`, i.textAlign = "center", i.fillText(n, 181, 61);
			let r = 181 - i.measureText(n).width / 2 - 17, a = V(c, s.check[0], s.check[1]);
			i.strokeStyle = "#3d63e0", i.lineWidth = 2.2, i.lineCap = "round", i.lineJoin = "round", i.setLineDash([22 * a, 30]), i.beginPath(), i.moveTo(r - 6, 61), i.lineTo(r - 1.5, 65.5), i.lineTo(r + 7, 55), i.stroke(), i.setLineDash([]), i.globalAlpha = 1;
			let o = V(c, s.ring[0], s.ring[1]);
			if (o > 0 && o < 1) {
				i.strokeStyle = `rgba(150,190,235,${.7 * (1 - o)})`, i.lineWidth = 1.5;
				let e = 16 * Math.sqrt(o);
				i.beginPath(), i.roundRect(b - e, Ln - Q / 2 - e, v + e * 2, Q + e * 2, Q / 2 + e), i.stroke();
			}
		}
		if (!(!u && c >= s.sync[0] - .05 && c < s.shrink[1])) return { lens: null };
		let x = c >= s.shrink[0] ? v : Math.max(14, v * p / 100);
		return {
			lens: {
				x: b + x / 2,
				y: Ln,
				w: x,
				h: Q,
				r: Q / 2
			},
			params: {
				refract: 18,
				mag: .94,
				disp: .6,
				frost: .18,
				tint: [
					.62,
					.86,
					1,
					.34
				],
				rim: .75,
				shadow: 0,
				bevel: .45
			}
		};
	});
	return /* @__PURE__ */ d("div", {
		className: I("lg-button", l),
		style: {
			width: Fn,
			height: In,
			...f
		},
		children: [
			/* @__PURE__ */ u("div", {
				className: "lg-button__halo",
				"aria-hidden": !0
			}),
			/* @__PURE__ */ u("canvas", {
				ref: b,
				style: x,
				"aria-hidden": !0
			}),
			/* @__PURE__ */ u("button", {
				type: "button",
				className: "lg-button__hit",
				"aria-label": e,
				onClick: () => {
					let e = p(), t = e - y(e);
					t >= 0 && t < Pn.done || (t >= Pn.done && m.current !== null && t < 1e5 ? (m.current = -1e6, h.current = !1) : (m.current = e, h.current = !1, i?.()));
				},
				style: {
					left: Fn / 2 - 146,
					top: Ln - Q / 2,
					width: 292,
					height: Q
				}
			}),
			/* @__PURE__ */ u("span", {
				className: "lm-sr-range",
				role: "status",
				"aria-live": "polite",
				children: _
			})
		]
	});
}
// src/lib/glass/CommandBar.tsx
var zn = [
	{
		title: "Deploy Shaders",
		status: "GPU Pipeline · Ready"
	},
	{
		title: "Sync Optics",
		status: "Optical SDF · 1.52 IOR"
	},
	{
		title: "Export 60fps",
		status: "H.264 Loop · 60fps"
	}
], Bn = 396, Vn = 68, $ = 17;
function Hn(e) {
	let t = Math.PI * $ / 2, n = 792 + 4 * t, r = (e % 1 + 1) % 1 * n, i = (e) => r <= e || (r -= e, !1);
	if (i(362)) return {
		x: $ + r,
		y: 0
	};
	if (i(t)) {
		let e = -Math.PI / 2 + r / $;
		return {
			x: 379 + $ * Math.cos(e),
			y: $ + $ * Math.sin(e)
		};
	}
	if (i(34)) return {
		x: Bn,
		y: $ + r
	};
	if (i(t)) {
		let e = r / $;
		return {
			x: 379 + $ * Math.cos(e),
			y: 51 + $ * Math.sin(e)
		};
	}
	if (i(362)) return {
		x: 379 - r,
		y: Vn
	};
	if (i(t)) {
		let e = Math.PI / 2 + r / $;
		return {
			x: $ + $ * Math.cos(e),
			y: 51 + $ * Math.sin(e)
		};
	}
	if (i(34)) return {
		x: 0,
		y: 51 - r
	};
	let a = Math.PI + r / $;
	return {
		x: $ + $ * Math.cos(a),
		y: $ + $ * Math.sin(a)
	};
}
function Un({ commands: e = zn, interval: t = 5 / 3, lap: n = 2.5, shortcut: r = "⌘ K", onRun: i, className: a, style: o }) {
	let l = L(), [, f] = c(0), [p, m] = c(""), h = s(null);
	R(() => f((e) => (e + 1) % 1e9));
	let g = l(), _ = e.length, v = Math.floor(g / t), y = U(V(g - v * t, t - .3, t - .12)), b = e[(v % _ + _) % _], x = e[((v + 1) % _ + _) % _], S = Hn(g / n % 1), C = Hn((g / n - .04) % 1), w = 792 + 2 * Math.PI * $, T = -(g / n % 1) * w + 120;
	return /* @__PURE__ */ d("div", {
		className: I("lg-cmd", a),
		style: {
			width: 436,
			...o
		},
		children: [
			/* @__PURE__ */ u("div", {
				className: "lg-cmd__glow",
				"aria-hidden": !0,
				style: { transform: `translate(${C.x + 20 - 130}px, ${C.y - 130}px)` }
			}),
			/* @__PURE__ */ d("form", {
				className: "lg-cmd__bar",
				style: {
					width: Bn,
					height: Vn
				},
				onSubmit: (e) => {
					e.preventDefault(), i?.(p || b.title), m("");
				},
				children: [
					/* @__PURE__ */ d("svg", {
						className: "lg-cmd__ring",
						width: 398,
						height: 70,
						viewBox: "-1 -1 398 70",
						"aria-hidden": !0,
						children: [
							/* @__PURE__ */ u("rect", {
								x: 0,
								y: 0,
								width: Bn,
								height: Vn,
								rx: $,
								fill: "none",
								stroke: "rgba(255,255,255,0.08)",
								strokeWidth: 1
							}),
							/* @__PURE__ */ u("rect", {
								x: 0,
								y: 0,
								width: Bn,
								height: Vn,
								rx: $,
								fill: "none",
								stroke: "url(#lg-cmd-grad)",
								strokeWidth: 2,
								strokeDasharray: `120 ${w - 120}`,
								strokeDashoffset: T,
								strokeLinecap: "round"
							}),
							/* @__PURE__ */ u("defs", { children: /* @__PURE__ */ d("radialGradient", {
								id: "lg-cmd-grad",
								cx: S.x,
								cy: S.y,
								r: 120,
								gradientUnits: "userSpaceOnUse",
								children: [
									/* @__PURE__ */ u("stop", {
										offset: "0",
										stopColor: "#e8fbff"
									}),
									/* @__PURE__ */ u("stop", {
										offset: "0.35",
										stopColor: "#7fdcff"
									}),
									/* @__PURE__ */ u("stop", {
										offset: "1",
										stopColor: "#7fdcff",
										stopOpacity: 0
									})
								]
							}) })
						]
					}),
					/* @__PURE__ */ u(yn, {
						name: "search",
						size: 20,
						stroke: 2.2,
						className: "lg-cmd__icon"
					}),
					/* @__PURE__ */ d("div", {
						className: "lg-cmd__field",
						children: [!p && /* @__PURE__ */ d("div", {
							className: "lg-cmd__roll",
							"aria-hidden": !0,
							children: [/* @__PURE__ */ u("span", {
								style: {
									transform: `translateY(${-y * 100}%)`,
									opacity: 1 - y
								},
								children: b.title
							}), y > 0 && /* @__PURE__ */ u("span", {
								style: {
									transform: `translateY(${(1 - y) * 100}%)`,
									opacity: y
								},
								children: x.title
							})]
						}), /* @__PURE__ */ u("input", {
							ref: h,
							value: p,
							onChange: (e) => m(e.target.value),
							"aria-label": `Command, suggestion: ${b.title}`,
							spellCheck: !1
						})]
					}),
					/* @__PURE__ */ u("kbd", {
						className: "lg-cmd__kbd",
						children: r
					})
				]
			}),
			/* @__PURE__ */ d("div", {
				className: "lg-cmd__status",
				role: "status",
				children: [/* @__PURE__ */ u("i", {}), /* @__PURE__ */ u("span", {
					style: { opacity: 1 - .7 * Math.sin(Math.PI * y) },
					children: (y > .5 ? x : b).status
				})]
			})
		]
	});
}
// src/lib/glass/FocalDial.tsx
var Wn = [
	20.1,
	21.4,
	23.1,
	25.1,
	27.4,
	29.9,
	32.5,
	35.2,
	38,
	40.8,
	43.6,
	46.3,
	49.1,
	51.9,
	54.7,
	57.4,
	60.2,
	63,
	65.8,
	68.5,
	71.1,
	73.6,
	75.9,
	77.9,
	79.6,
	80.9,
	81.7,
	81.9,
	81.6,
	80.6,
	79,
	76.8,
	73.9,
	70.5,
	66.6,
	62.3,
	57.7,
	52.9,
	48.1,
	43.3,
	38.7,
	34.4,
	30.5,
	27.1,
	24.2,
	22,
	20.4,
	19.4,
	19.1,
	19.3
], Gn = (e) => {
	let t = (e % 5 + 5) % 5 / 5 * Wn.length, n = Math.floor(t), r = t - n;
	return Wn[n] + (Wn[(n + 1) % Wn.length] - Wn[n]) * r;
}, Kn = 440, qn = 92, Jn = 12.7;
function Yn({ value: e, defaultValue: t = 35, onValueChange: n, min: r = 12, max: i = 120, unit: a = "mm", label: o = "FOCAL LENGTH", autoplay: l = !1, className: f, style: p }) {
	let m = L(), [h, g] = c(t), _ = s(!l || e !== void 0), [, v] = c(0), y = s(null), b = s(null), S = s(t), C = s(e ?? t);
	C.current = _.current ? e ?? h : S.current;
	let w = (t) => {
		let a = Math.round(x(t, r, i) * 10) / 10;
		_.current = !0, C.current = a, e === void 0 && g(a), n?.(a);
	};
	R(() => {
		let t = m(), n = _.current ? e ?? h : Gn(t);
		S.current = n, v((e) => (e + 1) % 1e9);
		let a = y.current;
		if (!a) return;
		let o = dn(a, Kn, qn), s = a.getContext("2d");
		if (!s) return;
		s.setTransform(o, 0, 0, o, 0, 0), s.clearRect(0, 0, Kn, qn);
		let c = Kn / 2, l = Math.max(Math.ceil(r), Math.floor(n - c / Jn) - 1), u = Math.min(Math.floor(i), Math.ceil(n + c / Jn) + 1);
		s.lineCap = "round";
		for (let e = l; e <= u; e++) {
			let t = c + (e - n) * Jn, r = x(1 - (Math.abs(t - c) / (Kn / 2)) ** 1.6);
			if (r <= 0) continue;
			let i = (e % 5 + 5) % 5 == 2, a = Math.exp(-(((t - c) / 60) ** 2)), o = i ? 50 : 29 + 8 * a, l = 46 - o / 2, u = (.18 + .75 * a) * r;
			s.strokeStyle = `rgba(${Math.round(120 + 20 * a)},${Math.round(160 + 50 * a)},${Math.round(190 + 55 * a)},${u})`, s.lineWidth = 1.6, s.beginPath(), s.moveTo(t, l), s.lineTo(t, l + o), s.stroke(), i && a > .05 && (s.fillStyle = `rgba(150,215,255,${.8 * a * r})`, s.beginPath(), s.arc(t, l - 4, 1.4, 0, Math.PI * 2), s.fill());
		}
		s.strokeStyle = "rgba(120,210,255,0.95)", s.lineWidth = 2, s.beginPath(), s.moveTo(c, 15), s.lineTo(c, 78), s.stroke(), s.fillStyle = "#ffffff", s.beginPath(), s.arc(c, 9, 2.6, 0, Math.PI * 2), s.fill();
	});
	let T = _.current ? e ?? h : S.current;
	return /* @__PURE__ */ d("div", {
		className: I("lg-dial", f),
		style: p,
		children: [
			/* @__PURE__ */ d("div", {
				className: "lg-dial__value",
				children: [
					T.toFixed(1),
					" ",
					a
				]
			}),
			/* @__PURE__ */ u("div", {
				className: "lg-dial__label",
				children: o
			}),
			/* @__PURE__ */ d("div", {
				className: "lg-dial__ruler",
				role: "slider",
				tabIndex: 0,
				"aria-label": o,
				"aria-valuemin": r,
				"aria-valuemax": i,
				"aria-valuenow": Math.round(T * 10) / 10,
				"aria-valuetext": `${T.toFixed(1)} ${a}`,
				onKeyDown: (e) => {
					let t = e.shiftKey ? 5 : .5, n = C.current;
					if (e.key === "ArrowRight" || e.key === "ArrowUp") w(n + t);
					else if (e.key === "ArrowLeft" || e.key === "ArrowDown") w(n - t);
					else if (e.key === "Home") w(r);
					else if (e.key === "End") w(i);
					else return;
					e.preventDefault();
				},
				onPointerDown: (e) => {
					try {
						e.currentTarget.setPointerCapture(e.pointerId);
					} catch {}
					b.current = {
						x: e.clientX,
						v: C.current
					};
				},
				onPointerMove: (e) => {
					if (!b.current) return;
					let t = e.currentTarget.getBoundingClientRect().width / Kn || 1;
					w(b.current.v - (e.clientX - b.current.x) / t / Jn);
				},
				onPointerUp: () => b.current = null,
				onPointerCancel: () => b.current = null,
				style: {
					width: Kn,
					height: qn
				},
				children: [/* @__PURE__ */ u("div", {
					className: "lg-dial__glow",
					"aria-hidden": !0
				}), /* @__PURE__ */ u("canvas", {
					ref: y,
					style: {
						width: Kn,
						height: qn,
						display: "block"
					},
					"aria-hidden": !0
				})]
			})
		]
	});
}
// src/lib/glass/AtomOrbit.tsx
var Xn = (e, t) => [
	e[0],
	e[1] * Math.cos(t) - e[2] * Math.sin(t),
	e[1] * Math.sin(t) + e[2] * Math.cos(t)
], Zn = (e, t) => [
	e[0] * Math.cos(t) + e[2] * Math.sin(t),
	e[1],
	-e[0] * Math.sin(t) + e[2] * Math.cos(t)
], Qn = [
	{
		tilt: .22,
		az: 0,
		phase: 0
	},
	{
		tilt: .5,
		az: 2.1,
		phase: 2.1
	},
	{
		tilt: .72,
		az: 4.2,
		phase: 4.2
	}
];
function $n({ size: e = 360, period: t = 5, speed: n = .8, paused: r = !1, className: i, style: a }) {
	let o = L(), c = s(null), l = s(null);
	return R(() => {
		let i = c.current;
		if (!i) return;
		let a = o();
		r ? (l.current === null && (l.current = a), a = l.current) : l.current = null;
		let s = 16 / 9 * e, u = e, d = dn(i, s, u), f = i.getContext("2d");
		if (!f) return;
		f.setTransform(d, 0, 0, d, 0, 0), f.clearRect(0, 0, s, u);
		let p = s / 2, m = u / 2, h = e * .44, g = 2 * Math.PI * a / t, _ = 25 * Math.PI / 180 * Math.sin(g + .6), v = Math.cos(_), y = Math.sin(_), b = (e) => {
			let t = Zn(e, g);
			return t = Xn(t, .3), {
				x: p + t[0] * v - t[1] * y,
				y: m + t[0] * y + t[1] * v,
				z: t[2]
			};
		}, x = f.createRadialGradient(p, m, 0, p, m, e * .24);
		x.addColorStop(0, "rgba(40,110,255,0.42)"), x.addColorStop(.5, "rgba(20,70,200,0.12)"), x.addColorStop(1, "rgba(10,40,160,0)"), f.fillStyle = x, f.fillRect(0, 0, s, u);
		let S = [], C = [];
		Qn.forEach((e, t) => {
			let r = (t) => Zn(Xn([
				h * Math.cos(t),
				0,
				h * Math.sin(t)
			], e.tilt), e.az), i = Array.from({ length: 121 }, (e, t) => b(r(t / 120 * Math.PI * 2)));
			for (let e = 0; e < 120; e++) {
				let t = i[e], n = i[e + 1];
				((t.z + n.z) / 2 > 0 ? C : S).push(() => {
					if (f.strokeStyle = `rgba(150,190,220,${t.z > 0 ? .32 : .16})`, f.lineWidth = .8, f.beginPath(), f.moveTo(t.x, t.y), f.lineTo(n.x, n.y), f.stroke(), e % 6 == 0) {
						let e = n.x - t.x, r = n.y - t.y, i = Math.hypot(e, r) || 1;
						f.beginPath(), f.moveTo(t.x - r / i * 2.2, t.y + e / i * 2.2), f.lineTo(t.x + r / i * 2.2, t.y - e / i * 2.2), f.stroke();
					}
				});
			}
			let o = e.phase + 2 * Math.PI * n * a * (t === 2 ? -1 : 1), s = b(r(o)), c = Array.from({ length: 22 }, (e, n) => b(r(o - (t === 2 ? -1 : 1) * n * .045)));
			(s.z > 0 ? C : S).push(() => {
				for (let e = c.length - 1; e > 0; e--) {
					let t = 1 - e / c.length;
					f.strokeStyle = `rgba(150,230,255,${.75 * t})`, f.lineWidth = .6 + 2.2 * t, f.beginPath(), f.moveTo(c[e].x, c[e].y), f.lineTo(c[e - 1].x, c[e - 1].y), f.stroke();
				}
				let e = f.createRadialGradient(s.x, s.y, 0, s.x, s.y, 11);
				e.addColorStop(0, "rgba(235,252,255,1)"), e.addColorStop(.3, "rgba(120,220,255,0.7)"), e.addColorStop(1, "rgba(60,170,255,0)"), f.fillStyle = e, f.beginPath(), f.arc(s.x, s.y, 11, 0, Math.PI * 2), f.fill();
			});
		}), f.globalCompositeOperation = "lighter", S.forEach((e) => e()), f.globalCompositeOperation = "source-over";
		let w = e * .062, T = f.createRadialGradient(p, m, w * .6, p, m, w * 3.2);
		T.addColorStop(0, "rgba(70,140,255,0.55)"), T.addColorStop(1, "rgba(40,90,255,0)"), f.fillStyle = T, f.beginPath(), f.arc(p, m, w * 3.2, 0, Math.PI * 2), f.fill();
		let E = f.createRadialGradient(p - w * .35, m - w * .4, w * .1, p, m, w);
		E.addColorStop(0, "#bfe6ff"), E.addColorStop(.35, "#3d9bff"), E.addColorStop(.85, "#1450e0"), E.addColorStop(1, "#0d2f9a"), f.fillStyle = E, f.beginPath(), f.arc(p, m, w, 0, Math.PI * 2), f.fill(), f.strokeStyle = "rgba(160,200,255,0.55)", f.lineWidth = 1, f.beginPath(), f.arc(p, m, w + 2.5, 0, Math.PI * 2), f.stroke(), f.globalCompositeOperation = "lighter", C.forEach((e) => e()), f.globalCompositeOperation = "source-over";
	}), /* @__PURE__ */ u("div", {
		className: I("lg-atom", i),
		style: {
			width: 16 / 9 * e,
			height: e,
			...a
		},
		role: "img",
		"aria-label": "Atom with three orbiting electrons",
		children: /* @__PURE__ */ u("canvas", {
			ref: c,
			style: {
				width: "100%",
				height: "100%",
				display: "block"
			},
			"aria-hidden": !0
		})
	});
}
// src/lib/glass/PlasmaOrb.tsx
var er = "\nprecision highp float;\nuniform vec2 uRes;\nuniform float uTime, uDpr, uEnergy;\nuniform vec3 uHue;\n\nfloat hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }\nfloat noise(vec3 x){\n  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);\n  return mix(mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),\n             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);\n}\nfloat fbm(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++){ s += a * noise(p); p = p * 2.07 + 3.1; a *= 0.5; } return s; }\n\nvoid main(){\n  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / (0.5 * min(uRes.x, uRes.y));\n  float R = 0.625;              // sphere radius in canvas units (canvas = 1.6 × sphere)\n  float r = length(uv) / R;\n  float t = uTime;\n  // tight outer glow that reaches zero before the canvas edge\n  float halo = max(0.0, 1.0 - (r - 1.0) / 0.55);\n  float glow = r > 1.0 ? pow(halo, 4.0) * 0.45 : 0.0;\n  if (r > 1.0) { gl_FragColor = vec4(uHue * glow, glow); return; }\n\n  vec3 n = vec3(uv / R, sqrt(max(0.0, 1.0 - r * r)));\n  float ang = atan(n.y, n.x);\n  // plasma filaments: thin streaks from the core towards the glass, wandering with time\n  float fil = 0.0;\n  for (int k = 0; k < 3; k++) {\n    float fk = float(k);\n    float a = ang * (2.0 + fk) + 1.1 * fbm(vec3(n.xy * 1.4, t * (0.35 + 0.1 * fk) + fk * 7.0)) * 6.2832;\n    float line = abs(sin(a));\n    fil += pow(1.0 - line, 5.0 + 3.0 * fk) * (0.8 - 0.2 * fk);\n  }\n  fil *= smoothstep(0.05, 0.35, r) * (0.55 + 0.45 * smoothstep(1.0, 0.6, r));\n  // swirling cloudy body\n  float a2 = t * 0.4;\n  vec3 q = vec3(mat2(cos(a2), -sin(a2), sin(a2), cos(a2)) * n.xy, n.z) * 2.4;\n  float cloud = fbm(q + fbm(q + t * 0.25) * 1.6);\n  vec3 deep = vec3(0.17, 0.27, 0.48);\n  vec3 body = mix(deep, vec3(0.36, 0.55, 0.88), smoothstep(0.3, 0.85, cloud));\n  vec3 col = body * (0.7 + 0.3 * n.z);\n  col += vec3(0.45, 0.85, 1.0) * fil * (0.55 + 0.35 * uEnergy);\n  col += vec3(0.75, 0.9, 1.0) * exp(-r * r * 30.0) * 0.5;          // core\n  // glass: fresnel rim + specular\n  float fres = pow(1.0 - n.z, 2.2);\n  col += vec3(0.55, 0.8, 1.0) * fres * 1.3;\n  vec3 L = normalize(vec3(-0.5, 0.6, 0.65));\n  float spec = pow(max(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0), 30.0);\n  col += vec3(1.0) * spec * 0.55;\n  col = min(col, vec3(1.0));\n  float edge = 1.0 - smoothstep(0.985, 1.0, r);\n  float a = mix(glow, 1.0, edge);\n  gl_FragColor = vec4(col * edge + uHue * glow * (1.0 - edge), a);\n  gl_FragColor.rgb = max(gl_FragColor.rgb, vec3(0.55, 0.8, 1.0) * a * (1.0 - edge) * 0.9);\n}\n";
function tr({ size: e = 96, hue: t = [
	.22,
	.52,
	1
], energy: n = .5, className: i, style: a }) {
	let o = L(), c = s(null), l = s(void 0);
	r(() => () => l.current?.dispose(), []);
	let d = 1.6;
	return R(() => {
		let r = c.current;
		if (!r) return;
		let i = dn(r, e * d, e * d);
		l.current === void 0 && (l.current = un(r, er));
		let a = l.current;
		a && (a.gl.uniform2f(a.uniform("uRes"), r.width, r.height), a.gl.uniform1f(a.uniform("uTime"), o()), a.gl.uniform1f(a.uniform("uDpr"), i), a.gl.uniform1f(a.uniform("uEnergy"), n), a.gl.uniform3f(a.uniform("uHue"), ...t), a.gl.blendFunc(a.gl.ONE, a.gl.ONE_MINUS_SRC_ALPHA), a.draw());
	}), /* @__PURE__ */ u("span", {
		className: I("lg-orb", i),
		style: {
			width: e,
			height: e,
			...a
		},
		"aria-hidden": !0,
		children: /* @__PURE__ */ u("canvas", {
			ref: c,
			style: {
				width: e * d,
				height: e * d,
				margin: -e * .6000000000000001 / 2
			}
		})
	});
}
var nr = [{
	id: "home",
	label: "Home",
	icon: "home"
}, {
	id: "measure",
	label: "Measure Advanced",
	icon: "measure"
}];
function rr({ items: e = nr, value: t, defaultValue: n, onValueChange: r, onOrb: i, orbLabel: a = "Assistant", scale: o = 1, trailing: s, className: c, style: l }) {
	return /* @__PURE__ */ d("nav", {
		className: I("lg-orbnav", c),
		style: {
			"--s": o,
			...l
		},
		"aria-label": "Main",
		children: [
			/* @__PURE__ */ u("button", {
				type: "button",
				className: "lg-orbnav__orb",
				"aria-label": a,
				onClick: i,
				children: /* @__PURE__ */ u(tr, { size: 47 * o })
			}),
			e.map((e) => {
				let i = (t ?? n) === e.id;
				return /* @__PURE__ */ d("button", {
					type: "button",
					className: "lg-orbnav__item",
					"aria-current": i ? "page" : void 0,
					onClick: () => r?.(e.id),
					children: [e.icon && /* @__PURE__ */ u(yn, {
						name: e.icon,
						size: 21 * o,
						stroke: 1.6
					}), /* @__PURE__ */ u("span", { children: e.label })]
				}, e.id);
			}),
			s
		]
	});
}
// src/lib/beam/GlowBeam.tsx
var ir = {
	colorful: [
		"#ff4fa3",
		"#b86bff",
		"#5a7dff",
		"#3fd8ff",
		"#3dffa8",
		"#ffa24d"
	],
	mono: [
		"#ffffff",
		"#b9b9be",
		"#6e6e73",
		"#d9d9de"
	],
	ocean: [
		"#3d7bff",
		"#57d5ff",
		"#7a5cff",
		"#2fb4ff"
	],
	sunset: [
		"#ff6a3d",
		"#ffb056",
		"#ff3d6e",
		"#ffd25c"
	],
	forest: [
		"#35e08a",
		"#1fb3a0",
		"#9be15d",
		"#2fd2c2"
	],
	candy: [
		"#ff5cc8",
		"#ff7aa8",
		"#c46bff",
		"#ff9ad5"
	],
	ice: [
		"#9ff3ff",
		"#57d5ff",
		"#d9f7ff",
		"#7ab8ff"
	],
	gold: [
		"#ffcf5c",
		"#ffb02e",
		"#fff1a8",
		"#e8a23d"
	]
}, ar = {
	md: {
		radius: 16,
		stroke: 1,
		inner: 14,
		bloom: 10,
		strokeO: .55,
		innerO: .42,
		bloomO: .05,
		duration: 1.96
	},
	sm: {
		radius: 18,
		stroke: 1,
		inner: 6,
		bloom: 6,
		strokeO: .45,
		innerO: .25,
		bloomO: .12,
		duration: 1.96
	},
	line: {
		radius: 21,
		stroke: 1,
		inner: 16,
		bloom: 10,
		strokeO: .9,
		innerO: .7,
		bloomO: .45,
		duration: 2.4
	},
	"pulse-inner": {
		radius: 16,
		stroke: 1.2,
		inner: 10,
		bloom: 0,
		strokeO: 1,
		innerO: .6,
		bloomO: 0,
		duration: 2.3
	},
	"pulse-outside": {
		radius: 16,
		stroke: 1.2,
		inner: 0,
		bloom: 18,
		strokeO: .85,
		innerO: 0,
		bloomO: .36,
		duration: 2.3
	}
}, or = (e) => [...e, e[0]].map((e, t, n) => `${e} ${(t / (n.length - 1) * 100).toFixed(1)}%`).join(", ");
function sr({ children: e, size: t = "md", colorVariant: n = "colorful", colors: i, theme: o = "dark", duration: l, active: f = !0, strength: p = 1, brightness: m = 1.3, glowSize: h = 1, hueRange: g, borderRadius: _, onActivate: v, onDeactivate: y, className: b, style: S, ...C }) {
	let w = ar[t], T = s(null), E = L(), [D, O] = c(_ ?? w.radius), k = s({
		from: +!!f,
		to: +!!f,
		at: -1e6
	}), A = s({
		onActivate: v,
		onDeactivate: y
	});
	A.current = {
		onActivate: v,
		onDeactivate: y
	}, a(() => {
		if (_ !== void 0) {
			O(_);
			return;
		}
		let e = T.current?.firstElementChild;
		if (!e) return;
		let t = parseFloat(getComputedStyle(e).borderTopLeftRadius);
		if (!Number.isFinite(t) || t <= 0) return;
		let n = Math.min(e.offsetWidth, e.offsetHeight) / 2;
		O(n > 0 ? Math.min(t, n) : t);
	}, [_, e]);
	let j = s(f);
	r(() => {
		if (j.current === f) return;
		j.current = f;
		let e = k.current, t = E(), n = ur(e, t);
		k.current = {
			from: n,
			to: +!!f,
			at: t
		};
	}, [f, E]);
	let M = l ?? w.duration, ee = g ?? (n === "mono" ? 0 : 30), N = i ?? ir[n], P = o === "light";
	R((e) => {
		let n = T.current;
		if (!n) return;
		let r = k.current, i = ur(r, e);
		r.at > -1e5 && e - r.at >= cr && r.at !== -2e6 && (r.to === 1 ? A.current.onActivate?.() : A.current.onDeactivate?.(), r.at = -2e6, r.from = r.to);
		let a = ((e / M + lr[t]) % 1 + 1) % 1, o = .5 - .5 * Math.cos(2 * Math.PI * (e / M + lr[t]));
		n.style.setProperty("--bm-a", `${(a * 360).toFixed(2)}deg`), n.style.setProperty("--bm-slow", `${(e * 24 % 360).toFixed(2)}deg`), n.style.setProperty("--bm-hue", `${(ee * Math.sin(2 * Math.PI * e / (M * 3))).toFixed(2)}deg`), n.style.setProperty("--bm-x", `${(a * 100).toFixed(2)}%`), n.style.setProperty("--bm-edge", (Math.sin(Math.PI * a) ** .8).toFixed(3)), n.style.setProperty("--bm-breath", (.18 + .82 * o).toFixed(3)), n.style.setProperty("--bm-k", (x(p) * i).toFixed(3));
	}), or(N);
	let F = (e) => N[e % N.length], te = `conic-gradient(from var(--bm-a), transparent 0deg, ${F(0)}66 22deg, ${F(1)} 45deg, ${F(2)}66 68deg, transparent 95deg, transparent 180deg, ${F(3)}33 202deg, ${F(4)}99 225deg, ${F(3)}33 248deg, transparent 275deg)`, ne = `conic-gradient(from var(--bm-slow), ${N.map((e, t, n) => {
		let r = t / n.length * 100, i = 100 / n.length;
		return `${e} ${r.toFixed(1)}%, ${e}aa ${(r + i * .35).toFixed(1)}%, transparent ${(r + i * .75).toFixed(1)}%`;
	}).join(", ")}, ${N[0]} 100%)`, re = t === "pulse-inner" || t === "pulse-outside" ? ne : te, ie = {
		"--bm-r": `${D}px`,
		"--bm-stroke": `${w.stroke}px`,
		"--bm-inner": `${w.inner}px`,
		"--bm-inner-blur": `${(w.inner * .6 * h).toFixed(1)}px`,
		"--bm-bloom": `${(w.bloom * h).toFixed(1)}px`,
		"--bm-paint": re,
		"--bm-line": `radial-gradient(46px 22px at var(--bm-x) 100%, #ffffff, ${F(0)} 25%, ${F(1)}88 55%, transparent 75%), radial-gradient(80px 24px at calc(var(--bm-x) - 10%) 100%, ${F(3)}aa, transparent 70%), radial-gradient(80px 24px at calc(var(--bm-x) + 10%) 100%, ${F(4)}88, transparent 70%)`,
		"--bm-so": w.strokeO,
		"--bm-io": w.innerO * (P ? .75 : 1),
		"--bm-bo": w.bloomO * (P ? .6 : 1),
		"--bm-bright": m,
		"--bm-sat": P ? 1.4 : t.startsWith("pulse") ? 1.35 : 1
	};
	return /* @__PURE__ */ d("div", {
		ref: T,
		className: I("bm", `bm--${t}`, P && "bm--light", b),
		style: {
			...ie,
			...S
		},
		"data-beam": t,
		...C,
		children: [e, /* @__PURE__ */ d("span", {
			className: "bm__fx",
			"aria-hidden": !0,
			children: [
				w.bloom > 0 && /* @__PURE__ */ u("span", {
					className: "bm__bloom",
					children: /* @__PURE__ */ u("i", {})
				}),
				w.inner > 0 && /* @__PURE__ */ u("span", {
					className: "bm__clip",
					children: /* @__PURE__ */ u("span", {
						className: "bm__inner",
						children: /* @__PURE__ */ u("i", {})
					})
				}),
				/* @__PURE__ */ u("span", { className: "bm__stroke" })
			]
		})]
	});
}
var cr = .45, lr = {
	md: .33,
	sm: .33,
	line: .5,
	"pulse-inner": .24,
	"pulse-outside": .24
};
function ur(e, t) {
	if (e.at <= -1e5) return e.to;
	let n = x((t - e.at) / cr), r = n * n * (3 - 2 * n);
	return e.from + (e.to - e.from) * r;
}
export { $n as AtomOrbit, ir as BEAM_PALETTES, Un as CommandBar, zn as DEFAULT_COMMANDS, Sn as DEFAULT_DOCK, nr as DEFAULT_ORB_NAV, Pn as DEPLOY_TIMELINE, Wn as FOCAL_CURVE, Yn as FocalDial, Pe as FocusTimer, Rn as GlassButton, kn as GlassDock, yn as GlassIcon, pn as GlassRenderer, sr as GlowBeam, Ae as GlowRating, xe as GlowSearch, Me as GlowSegment, Ce as GlowSlider, De as GlowStepper, pe as GlowSwitch, Se as GlowUpload, Te as HoloPass, jn as LensText, fe as LightAnchor, de as LightStage, sn as MOMENTS, He as Moment, We as MomentCard, rr as OrbNav, tr as PlasmaOrb, Oe as RATING_COLORS, Ee as RollingText, pt as SET_A, It as SET_B, on as SET_C, jt as STAR, Zt as add, Tt as addToCart, ct as bookmark, nt as checkbox, $t as constellation, gt as copy, vt as darkMode, rt as dashRing, Jt as dotGrid, Nt as dotRing, kt as download, Mt as favorite, Gn as focalAt, Et as follow, Ne as formatClock, An as lensPath, Xe as like, Kt as lock, ft as menu, cn as momentById, Ft as mute, Wt as notify, g as now, Je as orbitPair, Bt as pageDots, Dt as pendulum, tn as pin, tt as playPause, Gt as refresh, A as route, ut as search, ot as segmented, at as send, _t as slider, an as squareTrace, Ht as starTrace, Rt as stepper, dt as submit, v as subscribe, rn as thumbsUp, Ye as toggleSwitch, At as twistLines, k as useControllable, D as useFrame, L as useStageClock, R as useStageFrame, O as useTween, St as wireCube };
