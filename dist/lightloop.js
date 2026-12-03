import { createContext as e, useCallback as t, useContext as n, useEffect as r, useLayoutEffect as i, useMemo as a, useRef as o, useState as s } from "react";
import { jsx as c, jsxs as l } from "react/jsx-runtime";
// \0rolldown/runtime.js
var u = Object.defineProperty, d = (e, t) => {
	let n = Object.setPrototypeOf({}, null);
	for (var r in e) u(n, r, {
		get: e[r],
		enumerable: !0
	});
	return t & 1 || u(n, Symbol.toStringTag, { value: "Module" }), t & 2 ? n : Object.preventExtensions(n);
}, f = /* @__PURE__ */ new Set(), p = 0, m = () => (typeof performance < "u" ? performance.now() : Date.now()) / 1e3;
function h() {
	let e = m();
	for (let t of Array.from(f)) t(e);
	p = f.size > 0 ? requestAnimationFrame(h) : 0;
}
function g(e) {
	return f.add(e), !p && typeof requestAnimationFrame < "u" && (p = requestAnimationFrame(h)), () => {
		f.delete(e);
	};
}
function _() {
	return typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
// src/lib/core/math.ts
var v = (e, t = 0, n = 1) => Math.min(n, Math.max(t, e)), y = (e, t) => (e % t + t) % t, b = (e) => e, x = (e) => e < .5 ? 4 * e * e * e : 1 - (-2 * e + 2) ** 3 / 2, S = (e) => 1 - (1 - e) ** 3, C = (e) => 1 + 2.4 * (e - 1) ** 3 + 1.4 * (e - 1) ** 2, w = typeof window < "u" ? i : r;
function T(e, t = !0) {
	let n = o(e);
	w(() => {
		n.current = e;
	}), r(() => {
		if (t) return g((e) => n.current(e));
	}, [t]);
}
function E(e, { duration: t = .35, ease: n = x } = {}) {
	let [i, a] = s(e), c = o({
		from: e,
		to: e,
		start: 0,
		current: e
	}), l = o(n);
	return l.current = n, r(() => {
		let n = c.current;
		if (n.to === e) return;
		if (n.from = n.current, n.to = e, n.start = m(), t <= 0 || _()) {
			n.current = e, a(e);
			return;
		}
		let r = null;
		return r = g((e) => {
			let i = v((e - n.start) / t);
			n.current = n.from + (n.to - n.from) * l.current(i), a(n.current), i >= 1 && r && (r(), r = null);
		}), () => {
			r && r();
		};
	}, [e, t]), i;
}
function D(e, n, r) {
	let [i, a] = s(n), o = e !== void 0;
	return [o ? e : i, t((e) => {
		o || a(e), r?.(e);
	}, [o, r])];
}
// src/lib/core/route.ts
var O = /* @__PURE__ */ d({
	Polyline: () => k,
	buildRoute: () => L,
	connector: () => I,
	inflate: () => j,
	lightAt: () => R,
	nearestIndex: () => P,
	portPoint: () => N,
	roundedRectPoints: () => M,
	stopIntensity: () => z,
	walkOutline: () => F
}), k = class {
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
}, A = {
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
function j(e, t) {
	let n = Math.min(e.r, e.w / 2, e.h / 2);
	return {
		x: e.x - t,
		y: e.y - t,
		w: e.w + t * 2,
		h: e.h + t * 2,
		r: Math.max(0, n + t)
	};
}
function M(e, t = 1.5) {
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
function N(e, t) {
	let n = v(t.at ?? .5);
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
function P(e, t) {
	let n = 0, r = 1e400;
	for (let i = 0; i < e.length; i++) {
		let a = (e[i].x - t.x) ** 2 + (e[i].y - t.y) ** 2;
		a < r && (r = a, n = i);
	}
	return n;
}
function F(e, t, n, r) {
	let i = e.length, a = r === "cw" ? 1 : -1, o = t, s = [e[o]];
	for (let t = 0; t < i && (o = y(o + a, i), s.push(e[o]), o !== n); t++);
	return s;
}
function I(e, t, n, r, i = 48) {
	let a = v(Math.hypot(n.x - e.x, n.y - e.y) * .42, 12, 180), o = {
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
function L(e) {
	let t = e.length;
	if (t === 0) return { legs: [] };
	let n = e.map((e) => M(j(e.box, e.offset ?? 0))), r = e.map((e, t) => {
		let r = j(e.box, e.offset ?? 0), i = n[t];
		return {
			pts: i,
			iin: P(i, N(r, e.enter)),
			iout: P(i, N(r, e.exit)),
			b: r
		};
	});
	return { legs: e.map((n, i) => {
		let a = r[i], o = F(a.pts, a.iin, a.iout, n.dir ?? "cw"), s = new k(o).length, c = e[(i + 1) % t], l = r[(i + 1) % t], u = a.pts[a.iout], d = l.pts[l.iin], f = t > 1 ? I(u, A[n.exit.side], d, A[c.enter.side]) : [];
		return {
			path: new k([...o, ...f.slice(1)]),
			outlineLength: s
		};
	}) };
}
function R(e, t, n) {
	let r = e.legs.length;
	if (!r || t <= 0) return null;
	let i = y(n, r * t), a = Math.min(r - 1, Math.floor(i / t)), o = i - a * t, s = e.legs[a].path;
	return {
		leg: a,
		inLeg: o,
		point: s.pointAt(o / t * s.length)
	};
}
function z(e, t, n, r, { rise: i = .18, fade: a = .55 } = {}) {
	let o = e.legs.length;
	if (!o) return 0;
	let s = o * t, c = e.legs[r];
	if (!c) return 0;
	let l = y(n - r * t, s), u = c.outlineLength / Math.max(1, c.path.length) * t;
	if (l < u) return v(l / i);
	let d = l - u, f = s - l, p = Math.exp(-d / a), m = f < i ? (1 - f / i) * .4 : 0;
	return v(Math.max(p, m));
}
// src/lib/core/cx.ts
function B(...e) {
	return e.filter(Boolean).join(" ");
}
// src/lib/LightStage.tsx
var V = e(null);
function H() {
	let e = n(V);
	return t(() => e ? e.time() : m(), [e]);
}
function U(e, t = !0) {
	let n = H();
	T(() => e(n()), t);
}
var W = [
	"#ffffff",
	"#ffd3ee",
	"#e0a8ff",
	"#98b4ff",
	"#74e2ff"
];
function G(e, t, n) {
	let r = parseFloat(e) || 0;
	return e.trim().endsWith("%") ? Math.min(t, n) * r / 100 : r;
}
function K(e) {
	let t = e.replace("#", ""), n = t.length === 3 ? t.split("").map((e) => e + e).join("") : t, r = parseInt(n, 16);
	return [
		r >> 16 & 255,
		r >> 8 & 255,
		r & 255
	];
}
function ee(e, t) {
	let n = Math.min(.9999, Math.max(0, t)) * (e.length - 1), r = Math.floor(n), i = n - r, a = e[r], o = e[r + 1] ?? a;
	return [
		a[0] + (o[0] - a[0]) * i,
		a[1] + (o[1] - a[1]) * i,
		a[2] + (o[2] - a[2]) * i
	];
}
function te({ route: e, legDuration: t = 1.5, comets: n = 2, trail: r = .6, trailColors: i = W, paused: s = !1, timeOffset: u = 0, spinSpeed: d = 22, offset: f = 6, className: p, style: h, children: g, ...v }) {
	let b = o(null), x = o(null), S = o(/* @__PURE__ */ new Map()), C = o(null), w = o(null), E = o(null), D = o({
		timeOffset: u,
		paused: s
	});
	D.current = {
		timeOffset: u,
		paused: s
	};
	let O = a(() => ({
		register(e, t) {
			return S.current.set(e, t), E.current = null, () => {
				S.current.get(e) === t && S.current.delete(e), E.current = null;
			};
		},
		time() {
			return C.current === null && (C.current = m()), D.current.paused ? (w.current === null && (w.current = m() - C.current), w.current + D.current.timeOffset) : (w.current !== null && (C.current = m() - w.current, w.current = null), m() - C.current + D.current.timeOffset);
		}
	}), []), k = a(() => i.map(K), [i]);
	return T(() => {
		let i = b.current, a = x.current;
		if (!i || !a) return;
		let o = O.time();
		i.style.setProperty("--ll-spin", `${y(o * d, 360).toFixed(2)}deg`);
		let s = i.getBoundingClientRect(), c = i.offsetWidth, l = i.offsetHeight;
		if (!c || !l) return;
		let u = s.width / c || 1, p = Math.min(2, (window.devicePixelRatio || 1) * u), m = Math.round(c * p), h = Math.round(l * p);
		(a.width !== m || a.height !== h) && (a.width = m, a.height = h);
		let g = [], v = [];
		for (let t of e) {
			let e = S.current.get(t);
			if (!e) continue;
			let n = e.el.querySelector("[data-ll-track]") ?? e.el, r = n.getBoundingClientRect(), i = r.width / u, a = r.height / u, o = {
				x: (r.left - s.left) / u,
				y: (r.top - s.top) / u,
				w: i,
				h: a,
				r: G(getComputedStyle(n).borderTopLeftRadius, i, a)
			};
			g.push({
				box: o,
				enter: e.enter,
				exit: e.exit,
				dir: e.dir,
				offset: e.offset ?? f
			}), v.push(e);
		}
		let C = JSON.stringify(g.map((e) => [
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
		E.current && E.current.key === C || (E.current = {
			key: C,
			route: L(g)
		});
		let w = E.current.route, T = a.getContext("2d");
		if (!T) return;
		T.setTransform(1, 0, 0, 1, 0, 0), T.clearRect(0, 0, m, h);
		let D = w.legs.length, A = _();
		if (!D || A) {
			v.forEach((e) => e.el.style.setProperty("--ll-hit", "0"));
			return;
		}
		let j = D * t, M = Math.max(1, Math.floor(n));
		v.forEach((e, n) => {
			let r = 0;
			for (let e = 0; e < M; e++) r = Math.max(r, z(w, t, o + e * j / M, n));
			e.el.style.setProperty("--ll-hit", r.toFixed(3));
		}), T.setTransform(p, 0, 0, p, 0, 0), T.globalCompositeOperation = "lighter", T.lineCap = "round", T.lineJoin = "round";
		for (let e = 0; e < M; e++) {
			let n = o + e * j / M, i = [];
			for (let e = 0; e <= 96; e++) {
				let a = R(w, t, n - e / 96 * r);
				a && i.push(a.point);
			}
			if (i.length < 2) continue;
			T.lineCap = "butt";
			let a = (e, t) => {
				for (let n = i.length - 1; n > 0; n -= 4) {
					let r = Math.max(0, n - 4), a = (n + r) / 2 / 96, [o, s, c] = ee(k, a);
					T.strokeStyle = `rgba(${o | 0},${s | 0},${c | 0},${t(a).toFixed(3)})`, T.lineWidth = e(a), T.beginPath(), T.moveTo(i[n].x, i[n].y);
					for (let e = n - 1; e >= r; e--) T.lineTo(i[e].x, i[e].y);
					T.stroke();
				}
			};
			a((e) => 12 - e * 6, (e) => .18 * (1 - e) ** 1.2), a((e) => 1 + 2.2 * (1 - e), (e) => Math.min(1, 1.05 * (1 - e) ** 1.15)), T.lineCap = "round";
			let s = i[0], c = T.createRadialGradient(s.x, s.y, 0, s.x, s.y, 26);
			c.addColorStop(0, "rgba(255,255,255,1)"), c.addColorStop(.14, "rgba(255,240,250,0.75)"), c.addColorStop(.38, "rgba(255,200,240,0.22)"), c.addColorStop(1, "rgba(255,190,235,0)"), T.fillStyle = c, T.beginPath(), T.arc(s.x, s.y, 26, 0, Math.PI * 2), T.fill(), T.fillStyle = "#fff", T.beginPath(), T.arc(s.x, s.y, 3, 0, Math.PI * 2), T.fill();
		}
	}), /* @__PURE__ */ c(V.Provider, {
		value: O,
		children: /* @__PURE__ */ l("div", {
			ref: b,
			className: B("ll-stage", p),
			style: h,
			...v,
			children: [g, /* @__PURE__ */ c("canvas", {
				ref: x,
				className: "ll-stage__canvas",
				"aria-hidden": "true"
			})]
		})
	});
}
function ne({ id: e, enter: t, exit: r, dir: a, offset: s, children: l, className: u, style: d }) {
	let f = n(V), p = o(null);
	return i(() => {
		if (f && p.current) return f.register(e, {
			el: p.current,
			enter: t,
			exit: r,
			dir: a,
			offset: s
		});
	}, [
		f,
		e,
		t.side,
		t.at,
		r.side,
		r.at,
		a,
		s
	]), /* @__PURE__ */ c("div", {
		ref: p,
		className: B("ll-anchor", u),
		style: d,
		children: l
	});
}
// src/lib/core/GlowRing.tsx
function q({ className: e }) {
	return /* @__PURE__ */ l("span", {
		className: B("ll-ring", e),
		"aria-hidden": !0,
		children: [/* @__PURE__ */ c("span", {
			className: "ll-ring__bloom",
			children: /* @__PURE__ */ c("i", {})
		}), /* @__PURE__ */ c("i", { className: "ll-ring__line" })]
	});
}
// src/lib/controls/GlowSwitch.tsx
function re({ checked: e, defaultChecked: t = !1, onCheckedChange: n, label: r, onLabel: i = "ON", offLabel: a = "OFF", className: o, style: s, disabled: u, ...d }) {
	let [f, p] = D(e, t, n), m = E(+!!f, {
		duration: .42,
		ease: x
	});
	return /* @__PURE__ */ l("div", {
		className: B("ll-switch", u && "is-disabled", o),
		style: {
			"--ll-pos": m,
			"--ll-i": .12 + .88 * m,
			...s
		},
		children: [r != null && /* @__PURE__ */ l("div", {
			className: "ll-switch__head",
			children: [/* @__PURE__ */ c("span", {
				className: "ll-switch__label",
				children: r
			}), /* @__PURE__ */ c("span", {
				className: "ll-switch__state",
				children: f ? i : a
			})]
		}), /* @__PURE__ */ l("button", {
			type: "button",
			role: "switch",
			"aria-checked": f,
			"aria-label": typeof r == "string" ? r : void 0,
			disabled: u,
			className: "ll-glow ll-switch__track",
			"data-ll-track": "",
			onClick: () => p(!f),
			...d,
			children: [
				/* @__PURE__ */ c(q, {}),
				/* @__PURE__ */ c("span", { className: "ll-switch__fill" }),
				/* @__PURE__ */ c("span", { className: "ll-switch__knob" })
			]
		})]
	});
}
// src/lib/core/icons.tsx
var J = {
	fill: "none",
	stroke: "currentColor",
	strokeWidth: 1.8,
	strokeLinecap: "round",
	strokeLinejoin: "round",
	"aria-hidden": !0
}, ie = (e) => /* @__PURE__ */ l("svg", {
	viewBox: "0 0 24 24",
	width: 16,
	height: 16,
	...J,
	...e,
	children: [/* @__PURE__ */ c("circle", {
		cx: "10.5",
		cy: "10.5",
		r: "6.5"
	}), /* @__PURE__ */ c("path", { d: "m15.5 15.5 4.5 4.5" })]
}), ae = (e) => /* @__PURE__ */ l("svg", {
	viewBox: "0 0 24 24",
	width: 16,
	height: 16,
	...J,
	...e,
	children: [
		/* @__PURE__ */ c("path", { d: "M12 16V5" }),
		/* @__PURE__ */ c("path", { d: "m7 10 5-5 5 5" }),
		/* @__PURE__ */ c("path", { d: "M5 19.5h14" })
	]
}), Y = (e) => /* @__PURE__ */ c("svg", {
	viewBox: "0 0 24 24",
	width: 16,
	height: 16,
	...J,
	strokeWidth: 2.2,
	...e,
	children: /* @__PURE__ */ c("path", { d: "m5.5 12.5 4.2 4.2L18.5 8" })
}), oe = (e) => /* @__PURE__ */ c("svg", {
	viewBox: "0 0 24 24",
	width: 14,
	height: 14,
	...J,
	...e,
	children: /* @__PURE__ */ c("path", { d: "M6 12h12" })
}), se = (e) => /* @__PURE__ */ c("svg", {
	viewBox: "0 0 24 24",
	width: 14,
	height: 14,
	...J,
	...e,
	children: /* @__PURE__ */ c("path", { d: "M6 12h12M12 6v12" })
}), X = ({ filled: e, ...t }) => /* @__PURE__ */ c("svg", {
	viewBox: "0 0 24 24",
	width: 27,
	height: 27,
	"aria-hidden": !0,
	...t,
	children: /* @__PURE__ */ c("path", {
		d: "M12 2.8l2.78 5.64 6.22.9-4.5 4.39 1.06 6.2L12 17.0l-5.56 2.93 1.06-6.2L3 9.34l6.22-.9L12 2.8z",
		fill: e ? "currentColor" : "none",
		stroke: "currentColor",
		strokeWidth: e ? 1 : 1.5,
		strokeLinejoin: "round"
	})
});
// src/lib/controls/GlowSearch.tsx
function ce({ value: e, defaultValue: t = "", onValueChange: n, placeholder: r = "Search", results: i, formatResults: a = (e) => `${e} RESULTS`, caret: u = "focus", className: d, style: f, onFocus: p, onBlur: m, ...h }) {
	let [g, _] = D(e, t, n), [v, y] = s(!1), b = o(0);
	i != null && (b.current = i);
	let C = E(i == null ? 0 : 1, {
		duration: .3,
		ease: x
	}), w = E(i ?? b.current, {
		duration: .35,
		ease: S
	}), T = E(Math.min(1, g.length / 6), { duration: .25 }), O = u === "always" || v, k = Array.from(g);
	return /* @__PURE__ */ l("div", {
		className: B("ll-search", d),
		style: {
			"--ll-i": .1 + .9 * T,
			...f
		},
		children: [/* @__PURE__ */ l("label", {
			className: "ll-glow ll-search__field",
			"data-ll-track": "",
			children: [
				/* @__PURE__ */ c(q, {}),
				/* @__PURE__ */ c(ie, { className: "ll-search__icon" }),
				/* @__PURE__ */ l("span", {
					className: "ll-search__mirror",
					"aria-hidden": !0,
					children: [
						k.map((e, t) => /* @__PURE__ */ c("span", {
							className: "ll-search__ch",
							children: e === " " ? "\xA0" : e
						}, t)),
						O && /* @__PURE__ */ c("span", { className: B("ll-search__caret", u === "always" && "is-steady") }),
						!g && /* @__PURE__ */ c("span", {
							className: "ll-search__ph",
							children: r
						})
					]
				}),
				/* @__PURE__ */ c("input", {
					className: "ll-search__input",
					type: "search",
					value: g,
					placeholder: r,
					"aria-label": h["aria-label"] ?? r,
					onChange: (e) => _(e.target.value),
					onFocus: (e) => {
						y(!0), p?.(e);
					},
					onBlur: (e) => {
						y(!1), m?.(e);
					},
					...h
				})
			]
		}), /* @__PURE__ */ c("div", {
			className: "ll-search__chip",
			role: "status",
			"aria-live": "polite",
			style: {
				opacity: C,
				transform: `translateY(${(1 - C) * -6}px) scale(${.92 + .08 * C})`
			},
			children: C > .01 ? a(Math.round(w)) : ""
		})]
	});
}
// src/lib/controls/GlowUpload.tsx
function le({ fileName: e, progress: t, status: n, doneLabel: r = "Done", className: i, style: a, ...o }) {
	let s = v(t), u = (n ?? (s >= 1 ? "done" : "uploading")) === "done", d = E(+!!u, { duration: .2 });
	return /* @__PURE__ */ l("div", {
		className: B("ll-glow ll-upload", u && "is-done", i),
		"data-ll-track": "",
		style: {
			"--ll-i": .12 + .35 * s + .53 * d,
			"--ll-p": s,
			...a
		},
		...o,
		children: [
			/* @__PURE__ */ c(q, {}),
			/* @__PURE__ */ l("span", {
				className: "ll-upload__icon",
				children: [/* @__PURE__ */ c("span", {
					className: "ll-upload__glyph",
					style: { opacity: 1 - d },
					children: /* @__PURE__ */ c(ae, {
						width: 18,
						height: 18
					})
				}), /* @__PURE__ */ c("span", {
					className: "ll-upload__glyph is-check",
					style: {
						opacity: d,
						transform: `scale(${.6 + .4 * d})`
					},
					children: /* @__PURE__ */ c(Y, {
						width: 18,
						height: 18
					})
				})]
			}),
			/* @__PURE__ */ l("span", {
				className: "ll-upload__body",
				children: [/* @__PURE__ */ c("span", {
					className: "ll-upload__name",
					children: e
				}), /* @__PURE__ */ c("span", {
					className: "ll-upload__bar",
					role: "progressbar",
					"aria-valuemin": 0,
					"aria-valuemax": 100,
					"aria-valuenow": Math.round(s * 100),
					children: /* @__PURE__ */ c("span", { className: "ll-upload__fill" })
				})]
			}),
			/* @__PURE__ */ c("span", {
				className: "ll-upload__meta",
				"aria-live": "polite",
				children: u ? r : `${Math.round(s * 100)}%`
			})
		]
	});
}
// src/lib/controls/GlowSlider.tsx
function ue({ value: e, defaultValue: t = 50, onValueChange: n, min: r = 0, max: i = 100, step: a = 1, label: u = "VOLUME", showValue: d = !0, formatValue: f = (e) => Math.round(e), disabled: p, className: m, style: h, "aria-label": g }) {
	let [_, y] = D(e, t, n), b = o(null), x = o(!1), [S, C] = s(!1), w = v((_ - r) / (i - r || 1)), T = E(+!!S, { duration: .2 }), O = (e) => {
		x.current = e, C(e);
	}, k = (e) => {
		let t = Math.round((e - r) / a) * a + r;
		return v(Number(t.toFixed(6)), r, i);
	}, A = (e) => {
		let t = b.current.getBoundingClientRect();
		y(k(r + v((e.clientX - t.left) / t.width) * (i - r)));
	}, j = (e) => {
		let t = (i - r) / 10, n = {
			ArrowRight: _ + a,
			ArrowUp: _ + a,
			ArrowLeft: _ - a,
			ArrowDown: _ - a,
			PageUp: _ + t,
			PageDown: _ - t,
			Home: r,
			End: i
		};
		e.key in n && (e.preventDefault(), y(k(n[e.key])));
	};
	return /* @__PURE__ */ l("div", {
		className: B("ll-slider", p && "is-disabled", m),
		style: {
			"--ll-pct": w,
			"--ll-i": .12 + .2 * w,
			...h
		},
		children: [(u != null || d) && /* @__PURE__ */ l("div", {
			className: "ll-slider__head",
			children: [/* @__PURE__ */ c("span", {
				className: "ll-slider__label",
				children: u
			}), d && /* @__PURE__ */ c("span", {
				className: "ll-slider__value",
				children: f(_)
			})]
		}), /* @__PURE__ */ l("div", {
			ref: b,
			className: "ll-glow ll-slider__track",
			"data-ll-track": "",
			onPointerDown: (e) => {
				p || (O(!0), e.currentTarget.setPointerCapture?.(e.pointerId), A(e));
			},
			onPointerMove: (e) => x.current && A(e),
			onPointerUp: () => O(!1),
			onPointerCancel: () => O(!1),
			children: [
				/* @__PURE__ */ c(q, {}),
				/* @__PURE__ */ c("span", { className: "ll-slider__fill" }),
				/* @__PURE__ */ c("span", {
					className: "ll-glow ll-slider__thumb",
					role: "slider",
					tabIndex: p ? -1 : 0,
					"aria-label": g ?? (typeof u == "string" ? u : void 0),
					"aria-valuemin": r,
					"aria-valuemax": i,
					"aria-valuenow": Math.round(_ * 1e3) / 1e3,
					"aria-disabled": p || void 0,
					onKeyDown: p ? void 0 : j,
					style: { "--ll-active": T },
					children: /* @__PURE__ */ c(q, {})
				})
			]
		})]
	});
}
// src/lib/controls/HoloPass.tsx
function de(e, t = 62) {
	let n = 0x811c9dc5;
	for (let t of e) n = Math.imul(n ^ t.charCodeAt(0), 16777619);
	let r = [];
	for (let e = 0; e < t; e++) n = Math.imul(n ^ n >>> 13, 0x4bf19f61), r.push(1 + +((n >>> 8) % 4 == 0));
	return r;
}
function fe({ brand: e = "LIGHTLOOP", serial: t = "NO. 001", title: n = "Prism", meta: r = "LOOP PASS · 8 STOPS", collected: i, defaultCollected: s = !1, onCollectedChange: u, collectedLabel: d = "Collected", float: f = !0, tilt: p = !0, code: m = "lightloop", className: h, style: g }) {
	let [_, v] = D(i, s, u), y = E(+!!_, {
		duration: .38,
		ease: C
	}), b = E(+!!_, { duration: .5 }), x = o(null), S = o(null), w = o({
		x: 0,
		y: 0
	}), O = H(), k = a(() => de(m), [m]);
	return T(() => {
		let e = x.current;
		if (!e) return;
		let t = O(), n = S.current ?? {
			x: 0,
			y: 0
		};
		w.current.x += (n.x - w.current.x) * .12, w.current.y += (n.y - w.current.y) * .12;
		let r = f ? Math.sin(t * Math.PI * 2 / 6.2) : 0, i = f ? Math.sin(t * Math.PI * 2 / 4.4 + 1.1) : 0, a = f ? Math.sin(t * Math.PI * 2 / 5.1 + .4) : 0, o = r * 4 + w.current.x * 12, s = i * 3 - w.current.y * 12;
		e.style.transform = `perspective(900px) translateY(${(a * 4).toFixed(2)}px) rotateX(${s.toFixed(2)}deg) rotateY(${o.toFixed(2)}deg)`, e.style.setProperty("--ll-sheen", `${(50 + r * 30 + w.current.x * 40).toFixed(1)}%`), e.style.setProperty("--ll-sheen-a", `${(120 + i * 25 + t * 8) % 360}deg`);
	}, f || p), /* @__PURE__ */ l("button", {
		ref: x,
		type: "button",
		"aria-pressed": _,
		className: B("ll-glow ll-pass", _ && "is-collected", h),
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
			/* @__PURE__ */ c("span", {
				className: "ll-pass__holo",
				"aria-hidden": !0
			}),
			/* @__PURE__ */ c(q, {}),
			/* @__PURE__ */ l("span", {
				className: "ll-pass__top",
				children: [/* @__PURE__ */ c("span", {
					className: "ll-pass__brand",
					children: e
				}), /* @__PURE__ */ c("span", {
					className: "ll-pass__serial",
					children: t
				})]
			}),
			/* @__PURE__ */ c("span", {
				className: "ll-pass__orb",
				"aria-hidden": !0,
				children: /* @__PURE__ */ c("span", { className: "ll-pass__orb-core" })
			}),
			/* @__PURE__ */ l("span", {
				className: "ll-pass__badge",
				style: {
					opacity: Math.min(1, y * 1.4),
					transform: `translateX(-50%) scale(${Math.max(0, y)})`
				},
				children: [
					/* @__PURE__ */ c(Y, {
						width: 12,
						height: 12
					}),
					" ",
					d
				]
			}),
			/* @__PURE__ */ c("span", {
				className: "ll-pass__title",
				children: n
			}),
			/* @__PURE__ */ c("span", {
				className: "ll-pass__meta",
				children: r
			}),
			/* @__PURE__ */ c("span", {
				className: "ll-pass__code",
				"aria-hidden": !0,
				children: k.map((e, t) => /* @__PURE__ */ c("i", { style: { width: e } }, t))
			})
		]
	});
}
// src/lib/core/RollingText.tsx
function Z({ text: e, direction: t, duration: n = .26, className: r }) {
	let [i, a] = s({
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
	let o = E(i.key, {
		duration: n,
		ease: x
	}), u = Math.min(1, Math.max(0, 1 - (i.key - o))), d = .62;
	return /* @__PURE__ */ l("span", {
		className: B("ll-roll", r),
		children: [
			/* @__PURE__ */ c("span", {
				className: "ll-roll__sizer",
				"aria-hidden": !0,
				children: i.to
			}),
			u < 1 && /* @__PURE__ */ c("span", {
				className: "ll-roll__item",
				"aria-hidden": !0,
				style: {
					transform: `translateY(${-i.dir * u * d * 100}%)`,
					opacity: 1 - u
				},
				children: i.from
			}),
			/* @__PURE__ */ c("span", {
				className: "ll-roll__item",
				style: {
					transform: `translateY(${i.dir * (1 - u) * d * 100}%)`,
					opacity: u < 1 ? u : 1
				},
				children: i.to
			})
		]
	});
}
// src/lib/controls/GlowStepper.tsx
function pe({ value: e, defaultValue: t = 21.5, onValueChange: n, min: r = -1e400, max: i = 1e400, step: a = .5, label: o = "LIVING ROOM", unit: s = "°C", format: u = (e) => e.toFixed(1), disabled: d, className: f, style: p }) {
	let [m, h] = D(e, t, n), g = (e) => h(v(Number(e.toFixed(6)), r, i)), _ = E(v(Number.isFinite(r) && Number.isFinite(i) ? (m - r) / (i - r) : .6), { duration: .4 });
	return /* @__PURE__ */ l("div", {
		className: B("ll-stepper", d && "is-disabled", f),
		style: {
			"--ll-i": .35 + .65 * _,
			...p
		},
		children: [o != null && /* @__PURE__ */ c("div", {
			className: "ll-stepper__label",
			children: o
		}), /* @__PURE__ */ l("div", {
			className: "ll-glow ll-stepper__body",
			"data-ll-track": "",
			role: "group",
			"aria-label": typeof o == "string" ? o : void 0,
			children: [
				/* @__PURE__ */ c(q, {}),
				/* @__PURE__ */ c("button", {
					type: "button",
					className: "ll-stepper__btn",
					"aria-label": "Decrease",
					disabled: d || m - a < r,
					onClick: () => g(m - a),
					children: /* @__PURE__ */ c(oe, {})
				}),
				/* @__PURE__ */ l("output", {
					className: "ll-stepper__value",
					"aria-live": "polite",
					children: [/* @__PURE__ */ c(Z, { text: u(m) }), s != null && /* @__PURE__ */ c("span", {
						className: "ll-stepper__unit",
						children: s
					})]
				}),
				/* @__PURE__ */ c("button", {
					type: "button",
					className: "ll-stepper__btn",
					"aria-label": "Increase",
					disabled: d || m + a > i,
					onClick: () => g(m + a),
					children: /* @__PURE__ */ c(se, {})
				})
			]
		})]
	});
}
// src/lib/controls/GlowRating.tsx
var Q = [
	"#ffb347",
	"#ff4f8b",
	"#b45cff",
	"#5674ff",
	"#3fd2ff"
];
function me({ filled: e, color: t, preview: n }) {
	let r = E(+!!e, {
		duration: .26,
		ease: x
	}), i = Math.sin(Math.PI * r) * (e ? .28 : .08);
	return /* @__PURE__ */ l("span", {
		className: "ll-rating__star",
		style: {
			"--ll-star": t,
			"--ll-f": r,
			transform: `scale(${1 + i + (n ? .08 : 0)})`
		},
		children: [/* @__PURE__ */ c(X, { className: "ll-rating__outline" }), /* @__PURE__ */ c(X, {
			className: "ll-rating__solid",
			filled: !0,
			style: { opacity: r }
		})]
	});
}
function he({ value: e, defaultValue: t = 0, onValueChange: n, max: r = 5, colors: i = Q, thanksLabel: a = "THANKS FOR RATING", label: o = "Rating", disabled: u, className: d, style: f }) {
	let [p, m] = D(e, t, n), [h, g] = s(null), _ = E(+(p >= r), { duration: .35 }), v = E(p / r, { duration: .3 }), y = h ?? p, b = (e) => {
		if (!u) {
			if (e.key === "ArrowRight" || e.key === "ArrowUp") m(Math.min(r, p + 1));
			else if (e.key === "ArrowLeft" || e.key === "ArrowDown") m(Math.max(0, p - 1));
			else return;
			e.preventDefault();
		}
	};
	return /* @__PURE__ */ l("div", {
		className: B("ll-rating", u && "is-disabled", d),
		style: {
			"--ll-i": .15 + .5 * v + .35 * _,
			...f
		},
		children: [/* @__PURE__ */ l("div", {
			className: "ll-glow ll-rating__body",
			"data-ll-track": "",
			role: "radiogroup",
			"aria-label": o,
			onKeyDown: b,
			onPointerLeave: () => g(null),
			children: [/* @__PURE__ */ c(q, {}), Array.from({ length: r }, (e, t) => /* @__PURE__ */ c("button", {
				type: "button",
				role: "radio",
				"aria-checked": p === t + 1,
				"aria-label": `${t + 1} of ${r}`,
				tabIndex: (p || 1) === t + 1 ? 0 : -1,
				disabled: u,
				className: "ll-rating__btn",
				onPointerEnter: () => g(t + 1),
				onClick: () => m(p === t + 1 ? 0 : t + 1),
				children: /* @__PURE__ */ c(me, {
					filled: t < y,
					color: i[t % i.length],
					preview: h !== null && t < h
				})
			}, t))]
		}), /* @__PURE__ */ c("div", {
			className: "ll-rating__thanks",
			"aria-live": "polite",
			style: { opacity: _ },
			children: p >= r || _ > .01 ? a : null
		})]
	});
}
// src/lib/controls/GlowSegment.tsx
var ge = (e) => typeof e == "string" ? {
	value: e,
	label: e
} : e;
function _e({ options: e = [
	"Day",
	"Week",
	"Month"
], value: t, defaultValue: n, onValueChange: r, label: i = "RANGE", disabled: a, className: o, style: s }) {
	let u = e.map(ge), [d, f] = D(t, n ?? u[0]?.value ?? "", r), p = Math.max(0, u.findIndex((e) => e.value === d)), m = E(p, {
		duration: .3,
		ease: x
	}), h = (e) => {
		if (a) return;
		let t = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
		t && (e.preventDefault(), f(u[(p + t + u.length) % u.length].value));
	};
	return /* @__PURE__ */ l("div", {
		className: B("ll-segment", a && "is-disabled", o),
		style: {
			"--ll-n": u.length,
			"--ll-pos": m,
			...s
		},
		children: [i != null && /* @__PURE__ */ c("div", {
			className: "ll-segment__label",
			children: i
		}), /* @__PURE__ */ l("div", {
			className: "ll-glow ll-segment__body",
			"data-ll-track": "",
			role: "radiogroup",
			"aria-label": typeof i == "string" ? i : void 0,
			onKeyDown: h,
			children: [
				/* @__PURE__ */ c(q, {}),
				/* @__PURE__ */ c("span", {
					className: "ll-glow ll-segment__thumb",
					"aria-hidden": !0,
					children: /* @__PURE__ */ c(q, {})
				}),
				u.map((e, t) => /* @__PURE__ */ c("button", {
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
var $ = (e) => {
	let t = Math.max(0, Math.ceil(e - 1e-6));
	return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};
function ve({ duration: e = 1500, remaining: t, status: n, autoStart: r = !1, onStatusChange: i, onComplete: a, label: u = "FOCUS", doneLabel: d = "DONE", format: f = $, className: p, style: h }) {
	let [g, _] = s(r ? "running" : "idle"), [y, x] = s(e), S = n ?? g, w = t ?? y, D = o(m()), O = (e) => {
		n === void 0 && _(e), i?.(e);
	};
	T(() => {
		let e = m(), n = e - D.current;
		if (D.current = e, t !== void 0 || S !== "running") return;
		let r = Math.max(0, y - n);
		x(r), r <= 0 && (O("done"), a?.());
	}, S === "running" && t === void 0);
	let k = S === "done", A = E(+!!k, {
		duration: k ? .42 : .7,
		ease: b
	}), j = E(+!!k, {
		duration: .42,
		ease: C
	}), M = E(k ? 1 : v(w / (e || 1)), { duration: k ? .4 : .12 });
	return /* @__PURE__ */ l("button", {
		type: "button",
		className: B("ll-glow ll-timer", k && "is-done", S === "running" && "is-running", p),
		"data-ll-track": "",
		"aria-label": k ? "Session complete. Restart timer" : S === "running" ? "Pause timer" : "Start timer",
		style: {
			"--ll-i": .2 + .35 * M + .2 * A,
			"--ll-frac": M,
			...h
		},
		onClick: () => {
			D.current = m(), k ? (t === void 0 && x(e), O("idle")) : O(S === "running" ? "idle" : "running");
		},
		children: [
			/* @__PURE__ */ c(q, {}),
			/* @__PURE__ */ c("span", {
				className: "ll-timer__arc",
				"aria-hidden": !0,
				children: /* @__PURE__ */ c(q, {})
			}),
			/* @__PURE__ */ c("span", {
				className: "ll-timer__digits",
				style: { opacity: 1 - A },
				"aria-live": "off",
				children: /* @__PURE__ */ c(Z, { text: f(w) })
			}),
			/* @__PURE__ */ c("span", {
				className: "ll-timer__check",
				"aria-hidden": !0,
				style: {
					opacity: A,
					transform: `translate(-50%, -50%) scale(${k ? Math.max(0, .4 + .6 * j) : 1})`
				},
				children: /* @__PURE__ */ c(Y, {
					width: 22,
					height: 22
				})
			}),
			/* @__PURE__ */ l("span", {
				className: "ll-timer__sub",
				children: [/* @__PURE__ */ c("span", {
					style: { opacity: 1 - A },
					children: u
				}), /* @__PURE__ */ c("span", {
					style: { opacity: A },
					children: d
				})]
			})
		]
	});
}
export { ve as FocusTimer, he as GlowRating, ce as GlowSearch, _e as GlowSegment, ue as GlowSlider, pe as GlowStepper, re as GlowSwitch, le as GlowUpload, fe as HoloPass, ne as LightAnchor, te as LightStage, Q as RATING_COLORS, Z as RollingText, $ as formatClock, m as now, O as route, g as subscribe, D as useControllable, T as useFrame, H as useStageClock, U as useStageFrame, E as useTween };
