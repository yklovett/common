// src/render/pixel-composer.ts
var e = {
	x: 7,
	top: 6,
	bottom: 4
}, t = {
	loaf: "sit",
	sit: "stand",
	blink: "stand",
	walk1: "stand",
	walk2: "walk1",
	walk3: "walk1",
	walk4: "walk2",
	sleep: "loaf",
	dozy: "loaf",
	alert: "stand",
	happy: "stand",
	angry: "alert",
	held1: "alert",
	held2: "held1",
	jump: "alert",
	land: "crouch",
	crouch: "loaf",
	swat: "alert",
	groom: "sit",
	stretch: "crouch",
	eat: "crouch",
	walk5: "walk2",
	walk6: "walk4",
	dizzy: "land",
	belly: "happy",
	belly2: "happy",
	belly3: "dozy",
	groom2: "groom",
	groom3: "groom",
	sitSway: "sit",
	sitSway2: "sit",
	sitSway3: "sit",
	loafSway: "loaf",
	loafSway2: "loaf",
	loafSway3: "loaf",
	scratch1: "groom",
	scratch2: "sit",
	scratch3: "groom",
	shake1: "angry",
	shake2: "stand",
	shake3: "angry",
	sneeze1: "sit",
	sneeze2: "angry",
	sneeze3: "crouch",
	curl1: "sleep",
	curl2: "dozy",
	curl3: "sleep",
	knead1: "crouch",
	knead2: "loaf",
	knead3: "crouch",
	knead4: "loaf",
	pounce: "jump",
	run1: "walk1",
	run2: "walk3",
	run3: "walk4",
	run4: "walk2",
	bipedal1: "walk1",
	bipedal2: "walk3",
	sulk: "sit",
	peek: "crouch",
	yawn1: "sit",
	yawn2: "happy",
	sunbathe1: "sleep",
	sunbathe2: "dozy",
	sunbathe3: "sleep",
	sunbathe4: "dozy",
	boxPeek: "crouch"
}, n = t;
function r(e, n, r) {
	let i = n;
	for (let n = 0; n < 8; n++) {
		if (e[i]) return i;
		let n = r?.[i]?.fallback ?? t[i];
		if (!n || n === i) break;
		i = n;
	}
	return "stand";
}
function i(e, t, n) {
	let r = Array.from({ length: t }, () => Array(e).fill("."));
	for (let i of n) {
		if (!i) continue;
		let { grid: n, x: a, y: o, recolor: s, flipY: c } = i;
		for (let i = 0; i < n.length; i++) {
			let l = c ? n[n.length - 1 - i] : n[i], u = o + i;
			if (!(u < 0 || u >= t)) for (let t = 0; t < l.length; t++) {
				let n = l[t];
				if (n === "." || n === " ") continue;
				s && s[n] && (n = s[n]);
				let i = a + t;
				i >= 0 && i < e && (r[u][i] = n);
			}
		}
	}
	return r.map((e) => e.join(""));
}
function a(e, t) {
	let n = e.length, r = e[0]?.length ?? 0, i = document.createElement("canvas");
	i.width = r, i.height = n;
	let a = i.getContext("2d");
	if (!a) return i;
	for (let r = 0; r < n; r++) {
		let n = e[r];
		for (let e = 0; e < n.length; e++) {
			let i = n[e];
			if (i === "." || i === " ") continue;
			let o = t[i];
			o && (a.fillStyle = o, a.fillRect(e, r, 1, 1));
		}
	}
	return i;
}
function o(e, t) {
	let n = t?.palette ?? e.palette, r = t?.frames ?? e.frames, i = t?.eyeAnchors ?? e.eyeAnchors, o = t ? t.rig : e.rig, s = {};
	for (let e of Object.keys(r)) {
		let t = r[e];
		t && (s[e] = a(t, n));
	}
	let c = null, l = o?.tail;
	if (o && l && l.ramp.length > 0) {
		let e = {};
		for (let t of Object.keys(o.bodyFrames)) {
			let r = o.bodyFrames[t];
			r && o.tailAnchors[t] && (e[t] = a(r, n));
		}
		let t = n.l ?? n[l.ramp[0]] ?? "#888888";
		c = {
			bodyCanvases: e,
			anchors: o.tailAnchors,
			length: l.length,
			rampColors: l.ramp.map((e) => n[e] ?? t),
			outlineColor: n[l.outline] ?? "#222222"
		};
	}
	let u = {}, d = {};
	if (o) {
		let e = n[l?.outline ?? "o"] ?? "#222222";
		for (let t of Object.keys(o.spines ?? {})) {
			let r = o.spines[t];
			u[t] = {
				x: r.x,
				top: r.top,
				canLower: r.canLower,
				edgeColors: r.edge.map((t) => n[t] ?? e),
				fillColors: r.fill.map((t) => n[t] ?? e)
			};
		}
		for (let t of Object.keys(o.ears ?? {})) {
			let r = o.ears[t], i = (t) => t.map(([t, r, i]) => [
				t,
				r,
				i ? n[i] ?? e : null
			]);
			d[t] = {
				front: i(r.front),
				back: i(r.back)
			};
		}
	}
	return {
		species: e,
		skinId: t?.id ?? null,
		skinName: t?.name ?? e.name,
		palette: n,
		frames: r,
		eyeAnchors: i,
		canvases: s,
		tail: c,
		spines: u,
		ears: d
	};
}
var s = Object.freeze({
	lookX: 0,
	lookY: 0,
	dilation: .4,
	lid: 0
});
function c(e) {
	let t = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(e.trim());
	return t ? (.2126 * parseInt(t[1], 16) + .7152 * parseInt(t[2], 16) + .0722 * parseInt(t[3], 16)) / 255 : 0;
}
function l(e, t, n) {
	let i = r(e.frames, t, e.species.poses), a = e.spines[i];
	return a ? e.tail?.anchors[i] && !n ? null : a : null;
}
var u = null;
function d(e, t, n, r) {
	u ||= document.createElement("canvas"), (u.width !== e.width || u.height !== e.height) && (u.width = e.width, u.height = e.height);
	let i = u.getContext("2d");
	if (!i) return e;
	if (i.clearRect(0, 0, u.width, u.height), i.drawImage(e, 0, 0), t && n) for (let e = 0; e < t.top.length; e++) {
		let r = n[e] ?? 0;
		if (r === 0) continue;
		let a = t.x + e, o = t.top[e];
		r > 0 ? (i.fillStyle = t.fillColors[e], i.fillRect(a, o - r + 1, 1, r), i.fillStyle = t.edgeColors[e], i.fillRect(a, o - r, 1, 1)) : (i.clearRect(a, o, 1, -r), i.fillStyle = t.edgeColors[e], i.fillRect(a, o - r, 1, 1));
	}
	if (r) for (let [e, t, n] of r) n ? (i.fillStyle = n, i.fillRect(e, t, 1, 1)) : i.clearRect(e, t, 1, 1);
	return u;
}
function f(e, t) {
	if (!e.tail) return null;
	let n = r(e.frames, t, e.species.poses);
	return e.tail.bodyCanvases[n] ? e.tail.anchors[n] ?? null : null;
}
function p(e, t, n, r, i) {
	let a = Math.max(-.5, Math.min(.5, r.lookX * .45)), o = Math.max(-.3, Math.min(.3, r.lookY * .3)), s = Math.max(0, Math.min(1, r.dilation)), l = Math.max(0, Math.min(1, r.lid));
	for (let r of n) {
		let n = (r.width ?? 2) * i, u = (r.height ?? 1.5) * i, d = !!r.slitColor || c(r.pupilColor) > .3, f = d ? 1 : .92 + .2 * s, p = Math.round(n * f), m = Math.round(u * f), h = Math.round((r.x + a) * i - (p - n) / 2), g = Math.round((r.y + o) * i - (m - u) / 2);
		if (l >= .86) {
			e.fillStyle = r.lidToken && t.palette[r.lidToken] || r.pupilColor;
			let n = Math.max(1, Math.round(i * .5));
			e.fillRect(h, g + m - n - Math.round(i * .25), p, n);
			continue;
		}
		let _ = Math.round(m * l);
		if (e.save(), e.beginPath(), e.rect(h, g + _, p, m - _), e.clip(), e.fillStyle = r.pupilColor, e.fillRect(h, g, p, m), d) {
			let t = Math.max(2, Math.round(p * (.26 + .62 * s))), n = Math.round(m * (.86 + .14 * s)), o = Math.round(h + (p - t) / 2 + a * i * .35), c = g + Math.round((m - n) / 2);
			e.fillStyle = r.slitColor ?? "#15110e", e.fillRect(Math.max(h, Math.min(h + p - t, o)), c, t, n);
		}
		r.sparkleColor && (e.fillStyle = r.sparkleColor, e.fillRect(Math.round(h + (a > 0 ? p - i * .75 : 0)), g, Math.max(1, Math.round(i * .75)), Math.max(1, Math.round(i * .6)))), e.restore();
	}
}
function m(t, n, i, a = {}) {
	let { species: o, frames: c, eyeAnchors: l, canvases: u } = n, f = typeof a == "number" ? { eyes: a } : a, m = r(c, i, o.poses), h = o.pixelSize, g = n.tail, _ = !!(f.tail && g && g.bodyCanvases[m] && g.anchors[m]), v = (_ ? g.bodyCanvases[m] : u[m]) ?? u.stand;
	if (!v) return;
	let y = f.spine?.some((e) => e !== 0) ? n.spines[m] : void 0, b = f.ears ? n.ears[m] : void 0, x = b ? f.ears === "both" ? [...b.front, ...b.back] : b[f.ears] : null, S = y || x?.length ? d(v, y, f.spine, x) : v;
	if (t.setTransform(1, 0, 0, 1, 0, 0), t.imageSmoothingEnabled = !1, t.clearRect(0, 0, t.canvas.width, t.canvas.height), t.translate(e.x * h, e.top * h), _) {
		let { fill: e, outline: n } = f.tail;
		t.fillStyle = g.outlineColor;
		for (let e = 0; e < n.length; e += 2) t.fillRect(n[e] * h, n[e + 1] * h, h, h);
		let r = g.rampColors;
		for (let n = 0; n < e.length; n += 3) t.fillStyle = r[e[n + 2]] ?? r[0], t.fillRect(e[n] * h, e[n + 1] * h, h, h);
	}
	t.drawImage(S, 0, 0, o.grid.width * h, o.grid.height * h);
	let C = l?.[m];
	C && C.length > 0 && p(t, n, C, typeof f.eyes == "number" ? {
		...s,
		lookX: f.eyes
	} : f.eyes ?? s, h);
}
// src/render/rig-recorder.ts
var h = 4;
function g(e) {
	let t = e.tails ?? /* @__PURE__ */ new Map(), n = e.tailRoot ?? ((e, t, n) => ({
		x: t + .5,
		y: n + .5,
		shape: e
	})), r = new Set(e.flexBodies ?? []), a = new Set(e.ears?.heads ?? []), o = e.ears, s = (e, t) => {
		let n = t.find((e) => !!e && r.has(e.grid));
		if (!n) return null;
		let i = n.grid, a = (e, t) => e.findIndex((e) => (e[t] ?? ".") !== "."), o = [];
		for (let t = 0; t < i[0].length; t++) {
			let r = a(i, t), s = n.x + t, c = n.y + r, l = (n) => {
				let a = i[r + n]?.[t] ?? ".";
				return a !== "." && e[c + n]?.[s] === a ? a : null;
			};
			r < 0 || a(e, s) !== c || !l(0) || !l(1) ? o.push(null) : o.push({
				x: s,
				top: c,
				edge: l(0),
				fill: l(1),
				canLower: !!l(2) && !!l(3)
			});
		}
		let s = [0, 0];
		for (let e = 0; e < o.length;) {
			if (!o[e]) {
				e++;
				continue;
			}
			let t = e;
			for (; t < o.length && o[t];) t++;
			t - e > s[1] - s[0] && (s = [e, t]), e = t;
		}
		let c = o.slice(s[0], s[1]);
		return c.length < h ? null : {
			x: c[0].x,
			top: c.map((e) => e.top),
			edge: c.map((e) => e.edge),
			fill: c.map((e) => e.fill),
			canLower: c.map((e) => e.canLower)
		};
	}, c = (e, t) => {
		if (!o) return null;
		let n = t.find((e) => !!e && a.has(e.grid) && !e.flipY);
		if (!n || n.y < 0) return null;
		let r = o.rest, i = (t) => {
			let i = [];
			for (let a = 0; a < r.length; a++) {
				if (t[a] === r[a]) continue;
				let o = n.x + a;
				if ((e[n.y]?.[o] ?? ".") !== r[a]) return [];
				i.push([
					o,
					n.y,
					t[a] === "." ? null : t[a]
				]);
			}
			return i;
		}, s = i(o.front), c = i(o.back);
		return s.length || c.length ? {
			front: s,
			back: c
		} : null;
	}, l = /* @__PURE__ */ new Map();
	return {
		compose(e, r, a) {
			let o = i(e, r, a), u = a.find((e) => !!e && t.has(e.grid)), d = u ? i(e, r, a.filter((e) => e !== u)) : o;
			return l.set(o, {
				body: d,
				anchor: u ? n(t.get(u.grid), u.x, u.y) : null,
				spine: s(d, a),
				ears: c(d, a)
			}), o;
		},
		build(e) {
			let t = {
				bodyFrames: {},
				tailAnchors: {},
				spines: {},
				ears: {}
			};
			for (let n of Object.keys(e)) {
				let r = l.get(e[n]);
				r && (r.anchor && (t.bodyFrames[n] = r.body, t.tailAnchors[n] = r.anchor), r.spine && (t.spines[n] = r.spine), r.ears && (t.ears[n] = r.ears));
			}
			return t;
		}
	};
}
// src/render/quadruped-kit.ts
var _ = 32, v = 18, y = {
	stand: [
		"..ooooooooooo..",
		".olllmlllmlllo.",
		"ollllmlllmllllo",
		"olllllllllllrmo",
		"ollllllllllrrro",
		"occccccrrrrrro.",
		"..ooooooooooo.."
	],
	loaf: [
		"..ooooooooooo..",
		".olllmlllmlllo.",
		"ollllmlllmllllo",
		"olllllllllllrmo",
		"ollllllllllrrro",
		"olllllllllrrrro",
		"orrrrrrrrrrrrro",
		".occooocccoooo.",
		"..ooooooooooo.."
	],
	sit: [
		"..ooooo.....",
		".olllllo....",
		".ollmlllo...",
		".olllllllo..",
		".ollmlllllo.",
		".olllllllro.",
		".ollclllrroo",
		".olccclrrrro",
		".occcclrrro.",
		"..oooooooo.."
	],
	sleep: [
		"..ooooooooooo..",
		".olllmlllmlllo.",
		"ollllmlllmllllo",
		"ollllllllllrrro",
		"orrrrrrrrrrrrro",
		".ooooooooooooo.",
		"..............."
	],
	angry: [
		"...ooooooooo...",
		"..olllmllmllo..",
		".olllmlllmlllo.",
		"ollllmllllmlllo",
		"olllllllllllrro",
		"olllrrrrrrrlrro",
		".ooooooooooooo.",
		"..............."
	],
	stretch: [
		"........ooooooo.",
		".......olllmlllo",
		".....ooolllllllo",
		"...oolllmllllrro",
		".oolllllllllrrro",
		"occcclllllllrrro",
		"ooccccccccllrrro",
		".oooooooooooooo."
	],
	belly: [
		"..ooooooooooo..",
		".occccccccccco.",
		"occcccccccclllo",
		"olccccccccmlllo",
		"olllllmllllrrro",
		".orrrrrrrrrrro.",
		"..ooooooooooo.."
	]
}, b = [
	"olo",
	"olo",
	"oco",
	"ooo"
], x = [
	"..oo",
	".olo",
	"oco.",
	"ooo."
], S = [
	".olo",
	"olo.",
	"oco.",
	"ooo."
], C = [
	"olo.",
	".olo",
	".oco",
	".ooo"
], w = [
	"olo",
	"oco",
	"ooo"
], T = [
	".olo",
	"oco.",
	"ooo."
], E = [
	"olo.",
	".oco",
	".ooo"
], D = [
	"olo",
	"olo",
	"olo",
	"oco",
	"ooo"
], O = [
	"olo",
	"olo",
	"olo",
	"oco",
	"ooo"
], k = [
	"..oo",
	".olo",
	"oco.",
	"ooo."
], A = [
	"oo..",
	"olo.",
	".oco",
	".ooo"
], ee = [
	".ooo..",
	"ocpco.",
	"occco.",
	".oloo.",
	"..oo.."
], te = [
	".oo...",
	"ocpo..",
	".oloo.",
	"..oloo",
	"...oo."
], ne = [
	".oo....",
	"ocpo...",
	".oloo..",
	"..oloo.",
	"...oloo"
], re = [
	".oo.....",
	"ocpo....",
	".oloo...",
	"..oloo..",
	"...oloo.",
	"....oo.."
], j = [
	".oo.",
	"ocpo",
	"olo.",
	".oo."
], M = [
	".olo",
	"ocpo",
	".oo."
], ie = [
	"..olo",
	".olo.",
	"ocpco",
	"ooooo"
], ae = [
	"ooo...",
	".ollo.",
	"..olmo",
	"..ollo",
	"..olco",
	"...oo."
], oe = [
	".ooo.",
	"occlo",
	".ooo."
], se = [
	"..oo.",
	".oclo",
	"ocoo."
], N = [
	".ooo",
	"occo",
	"oooo"
], P = [
	"ooo.",
	"oclo",
	"oooo"
], ce = [
	"...o...o...o.....",
	"..olooooloooolo..",
	".ollllmlllmllllo.",
	"oolllllllllllrmoo",
	".ollllllllllrrro.",
	".occccccrrrrrrro.",
	"..ooo.ooooo.ooo.."
], le = [
	".....o...o...o...",
	"..oooloooolooolo.",
	"oollllmlllmlllloo",
	".olllllllllllrmo.",
	"oollllllllllrrroo",
	".occccccrrrrrro..",
	"...ooooooooooo..."
], ue = [
	"..o....o....o....",
	".olooooolooooloo.",
	".ollllmlllmllllo.",
	"oolllllllllllrmoo",
	".ollllllllllrrroo",
	"..occcccrrrrrro..",
	"..ooooooooooooo.."
], F = [
	"....oooooooooo....",
	"..oolllmlllmlloo..",
	".ollllmlllmlllllo.",
	"olllllllllllllrrmo",
	"ollllllllllllrrrro",
	"olllccclllllrrrrro",
	".occcccclllrrrrro.",
	"..occccccrrrrrro..",
	"...oooooooooooo..."
], de = [
	".ooooooo.",
	"occllmllo",
	".ooooooo."
], fe = [
	".oo......",
	"ocoooooo.",
	"oollmlloo",
	".ooooooo."
], pe = [
	"..oooooo.",
	"occllmllo",
	".ooooooo."
], I = [
	"o.............o",
	"...............",
	"o.............o",
	"..............."
], me = [
	"...............",
	"o.............o",
	"...............",
	"o.............o"
], he = {
	l: "f",
	c: "r"
};
function ge(e, t, n) {
	return e === "low" ? {
		x: t + .5,
		y: n + 2.5,
		shape: e
	} : e === "droop" ? {
		x: t + 1.5,
		y: n + .5,
		shape: e
	} : {
		x: t + 1.5,
		y: Math.min(n + 8.5, 16.5),
		shape: e
	};
}
function _e(e) {
	let t = [];
	for (let n = e.length - 1; n >= 0; n--) {
		let r = e[n].replace(/[.o ]/g, "");
		r && t.push(r[r.length - 1]);
	}
	return t.length ? t : ["l"];
}
function L(e, t, n) {
	return e.map((e) => ({
		...e,
		x: e.x + t,
		y: e.y + n
	}));
}
function R(e) {
	let { head: t } = e, n = {
		up: e.tails.up,
		mid: e.tails.mid ?? e.tails.up,
		sway: e.tails.sway,
		curl: e.tails.curl ?? e.tails.up,
		low: e.tails.low,
		puff: e.tails.puff
	}, r = e.legRecolor?.near, i = e.legRecolor?.far ?? he, a = (e, t, n, a = !1) => {
		let o = a ? i : r;
		return o ? {
			grid: e,
			x: t,
			y: n,
			recolor: o
		} : {
			grid: e,
			x: t,
			y: n
		};
	}, o = {
		stand: e.bodies?.stand ?? y.stand,
		loaf: e.bodies?.loaf ?? y.loaf,
		sit: e.bodies?.sit ?? y.sit,
		sleep: e.bodies?.sleep ?? y.sleep,
		angry: e.bodies?.angry ?? y.angry,
		stretch: e.bodies?.stretch ?? y.stretch,
		belly: e.bodies?.belly ?? y.belly
	}, s = t.open[0], c = Math.floor(s.length / 2), l = g({
		tails: /* @__PURE__ */ new Map([
			[ae, "droop"],
			[n.puff, "puff"],
			[n.low, "low"],
			[n.curl, "curl"],
			[n.mid, "mid"],
			[n.sway, "sway"],
			[n.up, "up"]
		]),
		tailRoot: ge,
		flexBodies: [
			o.stand,
			o.loaf,
			o.sit,
			o.sleep,
			o.angry
		],
		ears: {
			heads: [
				t.open,
				t.blink,
				t.happy,
				t.dozy,
				t.sleep,
				t.dizzy
			].filter((e) => !!e && e[0] === s),
			rest: s,
			front: t.alert[0].slice(0, c) + s.slice(c),
			back: s.slice(0, c + 1) + t.alert[0].slice(c + 1)
		}
	}), u = l.compose, d = (e = {}) => {
		let r = e.bodyY ?? 8, i = e.headY ?? 4;
		return u(_, v, [
			{
				grid: e.tail ?? n.up,
				x: 24,
				y: e.tailY ?? r - 5
			},
			a(e.frontFar ?? b, 14 + (e.ffDx ?? 0), 14 + (e.ffDy ?? 0), !0),
			a(e.backFar ?? b, 22 + (e.bfDx ?? 0), 14 + (e.bfDy ?? 0), !0),
			{
				grid: o.stand,
				x: 11,
				y: r
			},
			a(e.frontNear ?? b, 11 + (e.fnDx ?? 0), 14 + (e.fnDy ?? 0), !1),
			a(e.backNear ?? b, 19 + (e.bnDx ?? 0), 14 + (e.bnDy ?? 0), !1),
			{
				grid: e.headGrid ?? t.open,
				x: 2,
				y: i
			}
		]);
	}, f = u(_, v, [
		{
			grid: n.up,
			x: 24,
			y: 5
		},
		{
			grid: o.loaf,
			x: 12,
			y: 9
		},
		{
			grid: t.open,
			x: 2,
			y: 7
		}
	]), p = d(), m = d({ headGrid: t.blink }), h = u(_, v, [
		{
			grid: n.sway,
			x: 24,
			y: 5
		},
		{
			grid: o.loaf,
			x: 12,
			y: 9
		},
		{
			grid: t.dozy,
			x: 2,
			y: 7
		}
	]), R = d({
		headGrid: t.alert,
		headY: 3,
		tail: n.up,
		tailY: 2
	}), z = d({
		headGrid: t.happy,
		headY: 3,
		tail: n.sway,
		tailY: 2
	}), B = d({
		frontNear: x,
		fnDx: -2,
		frontFar: C,
		backNear: C,
		bnDx: 1,
		backFar: T,
		bfDx: -1,
		tail: n.sway,
		tailY: 3
	}), V = d({
		bodyY: 7,
		headY: 3,
		frontNear: S,
		fnDx: -1,
		frontFar: T,
		ffDx: -1,
		backNear: E,
		bnDx: 1,
		backFar: x,
		bfDx: -2,
		tail: n.mid,
		tailY: 2
	}), H = d({
		frontNear: b,
		frontFar: x,
		ffDx: -2,
		backNear: T,
		bnDx: -1,
		backFar: b,
		tail: n.up,
		tailY: 3
	}), U = d({
		frontNear: C,
		fnDx: 1,
		frontFar: S,
		ffDx: -1,
		backNear: x,
		bnDx: -2,
		backFar: C,
		tail: n.curl,
		tailY: 3
	}), ve = d({
		bodyY: 7,
		headY: 3,
		frontNear: E,
		fnDx: 1,
		frontFar: b,
		backNear: b,
		backFar: E,
		tail: n.up,
		tailY: 2
	}), ye = d({
		frontNear: T,
		fnDx: -1,
		frontFar: C,
		backNear: C,
		backFar: T,
		bfDx: -1,
		tail: n.mid,
		tailY: 3
	}), W = d({
		bodyY: 7,
		headY: 3,
		frontNear: x,
		fnDx: -3,
		fnDy: -1,
		frontFar: x,
		ffDx: -2,
		ffDy: -1,
		backNear: A,
		bnDx: 2,
		bnDy: -1,
		backFar: A,
		bfDx: 2,
		bfDy: -1,
		tail: n.curl,
		tailY: 3
	}), G = d({
		bodyY: 8,
		headY: 5,
		frontNear: S,
		fnDx: -1,
		frontFar: b,
		backNear: T,
		bnDx: -2,
		backFar: T,
		bfDx: -3,
		tail: n.up,
		tailY: 3
	}), be = d({
		bodyY: 7,
		headY: 4,
		frontNear: C,
		fnDx: 1,
		frontFar: C,
		backNear: S,
		bnDx: -3,
		backFar: x,
		bfDx: -3,
		tail: n.mid,
		tailY: 2
	}), K = d({
		bodyY: 7,
		headY: 3,
		frontNear: T,
		fnDx: -2,
		fnDy: -1,
		frontFar: T,
		ffDx: -1,
		ffDy: -1,
		backNear: C,
		bnDx: 1,
		backFar: b,
		bfDx: 1,
		tail: n.curl,
		tailY: 3
	}), xe = u(_, v, [
		{
			grid: n.low,
			x: 22,
			y: 13
		},
		{
			grid: o.sit,
			x: 11,
			y: 8
		},
		a(D, 14, 13, !0),
		a(D, 12, 13, !1),
		{
			grid: t.open,
			x: 5,
			y: 2
		}
	]), q = u(_, v, [
		{
			grid: n.low,
			x: 22,
			y: 13
		},
		{
			grid: o.sit,
			x: 11,
			y: 8
		},
		a(D, 12, 13, !0),
		{
			grid: t.happy,
			x: 5,
			y: 2
		},
		{
			grid: te,
			x: 7,
			y: 9
		}
	]), J = u(_, v, [
		{
			grid: n.low,
			x: 24,
			y: 13
		},
		{
			grid: o.sleep,
			x: 12,
			y: 12
		},
		{
			grid: t.sleep,
			x: 3,
			y: 8
		}
	]), Se = u(_, v, [
		{
			grid: n.puff,
			x: 24,
			y: 2
		},
		a(b, 14, 14, !0),
		a(b, 22, 14, !0),
		{
			grid: o.angry,
			x: 11,
			y: 7
		},
		a(b, 11, 14, !1),
		a(b, 19, 14, !1),
		{
			grid: t.angry,
			x: 2,
			y: 5
		}
	]), Ce = u(_, v, [
		{
			grid: n.low,
			x: 24,
			y: 9
		},
		a(w, 14, 13, !0),
		a(b, 22, 13, !0),
		{
			grid: o.stand,
			x: 11,
			y: 7
		},
		a(w, 11, 13, !1),
		a(b, 19, 13, !1),
		{
			grid: t.alert,
			x: 2,
			y: 3
		}
	]), we = u(_, v, [
		{
			grid: ae,
			x: 24,
			y: 9
		},
		a(O, 14, 13, !0),
		a(O, 22, 13, !0),
		{
			grid: o.stand,
			x: 11,
			y: 7
		},
		a(O, 11, 13, !1),
		a(O, 19, 13, !1),
		{
			grid: t.dozy,
			x: 2,
			y: 4
		}
	]), Te = u(_, v, [
		{
			grid: n.sway,
			x: 24,
			y: 4
		},
		a(k, 12, 12, !0),
		a(A, 22, 12, !0),
		{
			grid: o.stand,
			x: 11,
			y: 6
		},
		a(k, 9, 12, !1),
		a(A, 20, 12, !1),
		{
			grid: t.alert,
			x: 2,
			y: 2
		}
	]), Ee = u(_, v, [
		{
			grid: n.low,
			x: 24,
			y: 12
		},
		a(S, 13, 14, !0),
		a(C, 22, 14, !0),
		{
			grid: o.stand,
			x: 11,
			y: 9
		},
		a(S, 10, 14, !1),
		a(C, 19, 14, !1),
		{
			grid: t.blink,
			x: 2,
			y: 6
		}
	]), Y = u(_, v, [
		{
			grid: n.low,
			x: 24,
			y: 12
		},
		a(C, 22, 14, !0),
		{
			grid: o.stand,
			x: 11,
			y: 9
		},
		a(S, 11, 14, !1),
		a(C, 19, 14, !1),
		{
			grid: t.alert,
			x: 2,
			y: 7
		}
	]), X = u(_, v, [
		{
			grid: n.up,
			x: 24,
			y: 2
		},
		a(b, 15, 14, !0),
		a(b, 22, 14, !0),
		{
			grid: o.stand,
			x: 12,
			y: 8
		},
		a(C, 20, 14, !1),
		{
			grid: t.alert,
			x: 4,
			y: 3
		},
		{
			grid: ee,
			x: 0,
			y: 9
		}
	]), De = u(_, v, [
		{
			grid: n.up,
			x: 24,
			y: 2
		},
		{
			grid: N,
			x: 0,
			y: 15
		},
		{
			grid: o.stretch,
			x: 10,
			y: 8
		},
		a(b, 22, 14, !0),
		a(b, 19, 14, !1),
		{
			grid: t.dozy,
			x: 2,
			y: 8
		}
	]), Oe = u(_, v, [
		{
			grid: n.sway,
			x: 24,
			y: 4
		},
		a(b, 15, 14, !0),
		a(b, 22, 14, !0),
		{
			grid: o.stand,
			x: 12,
			y: 9
		},
		a(b, 12, 14, !1),
		a(b, 19, 14, !1),
		{
			grid: t.happy,
			x: 2,
			y: 8
		}
	]), ke = u(_, v, [
		{
			grid: n.low,
			x: 24,
			y: 13
		},
		{
			grid: N,
			x: 0,
			y: 15
		},
		{
			grid: P,
			x: 24,
			y: 15
		},
		{
			grid: o.sleep,
			x: 12,
			y: 12
		},
		{
			grid: t.dizzy ?? t.blink,
			x: 3,
			y: 8
		}
	]), Ae = u(_, v, [
		{
			grid: n.low,
			x: 24,
			y: 13
		},
		a(j, 15, 8, !0),
		a(j, 22, 8, !0),
		{
			grid: o.belly,
			x: 12,
			y: 11
		},
		a(j, 12, 9, !1),
		a(j, 20, 9, !1),
		{
			grid: t.happy,
			x: 2,
			y: 9,
			flipY: !0
		}
	]), je = u(_, v, [
		{
			grid: n.curl,
			x: 24,
			y: 10
		},
		a(j, 14, 9, !0),
		a(j, 21, 7, !0),
		{
			grid: o.belly,
			x: 12,
			y: 11
		},
		a(j, 13, 7, !1),
		a(j, 21, 9, !1),
		{
			grid: t.happy,
			x: 2,
			y: 9,
			flipY: !0
		}
	]), Me = u(_, v, [
		{
			grid: n.mid,
			x: 24,
			y: 10
		},
		a(j, 14, 10, !0),
		a(j, 22, 9, !0),
		{
			grid: o.belly,
			x: 12,
			y: 11
		},
		a(j, 11, 10, !1),
		a(j, 20, 10, !1),
		{
			grid: t.dozy,
			x: 2,
			y: 9,
			flipY: !0
		}
	]), Ne = u(_, v, [
		{
			grid: n.curl,
			x: 22,
			y: 8
		},
		{
			grid: o.sit,
			x: 11,
			y: 8
		},
		a(D, 12, 13, !0),
		{
			grid: t.dozy,
			x: 5,
			y: 3
		},
		{
			grid: ne,
			x: 5,
			y: 8
		}
	]), Pe = u(_, v, [
		{
			grid: n.mid,
			x: 22,
			y: 7
		},
		{
			grid: o.sit,
			x: 11,
			y: 8
		},
		a(D, 12, 13, !0),
		{
			grid: t.happy,
			x: 5,
			y: 3
		},
		{
			grid: re,
			x: 3,
			y: 6
		}
	]), Fe = u(_, v, [
		{
			grid: n.curl,
			x: 22,
			y: 8
		},
		{
			grid: o.sit,
			x: 11,
			y: 8
		},
		a(D, 14, 13, !0),
		a(D, 12, 13, !1),
		{
			grid: t.open,
			x: 5,
			y: 2
		}
	]), Ie = u(_, v, [
		{
			grid: n.up,
			x: 22,
			y: 8
		},
		{
			grid: o.sit,
			x: 11,
			y: 8
		},
		a(D, 14, 13, !0),
		a(D, 12, 13, !1),
		{
			grid: t.open,
			x: 5,
			y: 2
		}
	]), Le = u(_, v, [
		{
			grid: n.mid,
			x: 22,
			y: 8
		},
		{
			grid: o.sit,
			x: 11,
			y: 8
		},
		a(D, 14, 13, !0),
		a(D, 12, 13, !1),
		{
			grid: t.open,
			x: 5,
			y: 2
		}
	]), Re = u(_, v, [
		{
			grid: n.sway,
			x: 24,
			y: 5
		},
		{
			grid: o.loaf,
			x: 12,
			y: 9
		},
		{
			grid: t.open,
			x: 2,
			y: 7
		}
	]), ze = u(_, v, [
		{
			grid: n.mid,
			x: 24,
			y: 5
		},
		{
			grid: o.loaf,
			x: 12,
			y: 9
		},
		{
			grid: t.open,
			x: 2,
			y: 7
		}
	]), Be = u(_, v, [
		{
			grid: n.curl,
			x: 24,
			y: 5
		},
		{
			grid: o.loaf,
			x: 12,
			y: 9
		},
		{
			grid: t.open,
			x: 2,
			y: 7
		}
	]), Ve = u(_, v, [
		{
			grid: n.low,
			x: 22,
			y: 13
		},
		{
			grid: o.sit,
			x: 11,
			y: 8
		},
		a(D, 14, 13, !0),
		a(D, 12, 13, !1),
		{
			grid: t.happy,
			x: 4,
			y: 3
		},
		{
			grid: j,
			x: 13,
			y: 6
		}
	]), He = u(_, v, [
		{
			grid: n.curl,
			x: 22,
			y: 9
		},
		{
			grid: o.sit,
			x: 11,
			y: 8
		},
		a(D, 14, 13, !0),
		a(D, 12, 13, !1),
		{
			grid: t.blink,
			x: 4,
			y: 4
		},
		{
			grid: j,
			x: 13,
			y: 8
		}
	]), Ue = u(_, v, [
		{
			grid: n.up,
			x: 22,
			y: 8
		},
		{
			grid: o.sit,
			x: 11,
			y: 8
		},
		a(D, 14, 13, !0),
		a(D, 12, 13, !1),
		{
			grid: t.dozy,
			x: 4,
			y: 3
		},
		{
			grid: j,
			x: 13,
			y: 7
		}
	]), We = u(_, v, [
		{
			grid: n.puff,
			x: 24,
			y: 2
		},
		a(S, 13, 14, !0),
		a(C, 22, 14, !0),
		{
			grid: ce,
			x: 10,
			y: 8
		},
		a(S, 10, 14, !1),
		a(C, 19, 14, !1),
		{
			grid: t.blink,
			x: 2,
			y: 5
		},
		{
			grid: I,
			x: 1,
			y: 8
		}
	]), Ge = u(_, v, [
		{
			grid: n.puff,
			x: 24,
			y: 4
		},
		a(b, 14, 14, !0),
		a(b, 22, 14, !0),
		{
			grid: le,
			x: 10,
			y: 8
		},
		a(b, 11, 14, !1),
		a(b, 19, 14, !1),
		{
			grid: t.dozy,
			x: 2,
			y: 6
		},
		{
			grid: me,
			x: 1,
			y: 9
		}
	]), Ke = u(_, v, [
		{
			grid: n.puff,
			x: 24,
			y: 1
		},
		a(S, 13, 14, !0),
		a(C, 22, 14, !0),
		{
			grid: ue,
			x: 10,
			y: 7
		},
		a(S, 10, 14, !1),
		a(C, 19, 14, !1),
		{
			grid: t.angry,
			x: 2,
			y: 5
		},
		{
			grid: I,
			x: 1,
			y: 8
		}
	]), qe = [
		".oo.",
		"oppo",
		".oo."
	], Je = u(_, v, [
		{
			grid: n.curl,
			x: 22,
			y: 8
		},
		{
			grid: o.sit,
			x: 11,
			y: 8
		},
		a(D, 14, 13, !0),
		a(D, 12, 13, !1),
		{
			grid: t.dozy,
			x: 5,
			y: 2
		}
	]), Ye = u(_, v, [
		{
			grid: n.mid,
			x: 22,
			y: 6
		},
		{
			grid: o.sit,
			x: 11,
			y: 8
		},
		a(D, 14, 13, !0),
		a(D, 12, 13, !1),
		{
			grid: t.angry,
			x: 6,
			y: 1
		}
	]), Xe = u(_, v, [
		{
			grid: n.puff,
			x: 24,
			y: 2
		},
		a(S, 12, 14, !0),
		a(C, 22, 14, !0),
		{
			grid: o.stand,
			x: 11,
			y: 9
		},
		a(S, 9, 14, !1),
		a(C, 19, 14, !1),
		{
			grid: t.angry,
			x: 1,
			y: 7
		},
		{
			grid: qe,
			x: 5,
			y: 13
		}
	]), Ze = u(_, v, [
		{
			grid: F,
			x: 9,
			y: 9
		},
		{
			grid: t.sleep,
			x: 6,
			y: 8
		},
		{
			grid: de,
			x: 10,
			y: 15
		}
	]), Qe = u(_, v, [
		{
			grid: F,
			x: 9,
			y: 9
		},
		{
			grid: t.dozy,
			x: 6,
			y: 8
		},
		{
			grid: fe,
			x: 9,
			y: 14
		}
	]), $e = u(_, v, [
		{
			grid: F,
			x: 9,
			y: 9
		},
		{
			grid: t.sleep,
			x: 7,
			y: 8
		},
		{
			grid: pe,
			x: 11,
			y: 15
		}
	]), et = d({
		headGrid: t.dozy,
		bodyY: 8,
		headY: 4,
		frontNear: M,
		fnDx: -2,
		fnDy: -1,
		frontFar: b,
		ffDx: -1,
		backNear: b,
		backFar: b,
		tail: n.sway,
		tailY: 3
	}), tt = d({
		headGrid: t.happy,
		bodyY: 9,
		headY: 5,
		frontNear: ie,
		fnDx: -4,
		frontFar: b,
		backNear: b,
		backFar: b,
		tail: n.mid,
		tailY: 4
	}), nt = d({
		headGrid: t.dozy,
		bodyY: 8,
		headY: 4,
		frontNear: b,
		fnDx: 1,
		frontFar: M,
		ffDx: -5,
		ffDy: -1,
		backNear: b,
		backFar: b,
		tail: n.up,
		tailY: 3
	}), rt = d({
		headGrid: t.dozy,
		bodyY: 9,
		headY: 5,
		frontNear: b,
		fnDx: 1,
		frontFar: ie,
		ffDx: -6,
		backNear: b,
		backFar: b,
		tail: n.mid,
		tailY: 4
	}), it = [
		".oo.",
		"oppo",
		".oo."
	], at = [
		".ooo.",
		"opppo",
		"opppo",
		".ooo."
	], ot = u(_, v, [
		{
			grid: n.curl,
			x: 22,
			y: 8
		},
		{
			grid: o.sit,
			x: 11,
			y: 8
		},
		a(D, 14, 13, !0),
		a(D, 12, 13, !1),
		{
			grid: t.dozy,
			x: 5,
			y: 2
		},
		{
			grid: it,
			x: 9,
			y: 9
		}
	]), st = u(_, v, [
		{
			grid: n.up,
			x: 22,
			y: 5
		},
		{
			grid: o.sit,
			x: 11,
			y: 8
		},
		a(D, 14, 13, !0),
		a(D, 12, 13, !1),
		{
			grid: t.happy,
			x: 5,
			y: 1
		},
		{
			grid: at,
			x: 9,
			y: 7
		}
	]), ct = u(_, v, [
		{
			grid: n.low,
			x: 24,
			y: 13
		},
		{
			grid: N,
			x: 0,
			y: 15
		},
		{
			grid: P,
			x: 24,
			y: 15
		},
		{
			grid: o.sleep,
			x: 11,
			y: 12
		},
		{
			grid: t.sleep,
			x: 2,
			y: 9
		}
	]), lt = u(_, v, [
		{
			grid: n.mid,
			x: 24,
			y: 9
		},
		{
			grid: N,
			x: 0,
			y: 15
		},
		{
			grid: P,
			x: 24,
			y: 15
		},
		{
			grid: o.sleep,
			x: 11,
			y: 12
		},
		{
			grid: t.dozy,
			x: 2,
			y: 9
		}
	]), ut = u(_, v, [
		{
			grid: n.curl,
			x: 24,
			y: 9
		},
		{
			grid: N,
			x: 0,
			y: 15
		},
		{
			grid: P,
			x: 24,
			y: 15
		},
		{
			grid: o.sleep,
			x: 11,
			y: 12
		},
		{
			grid: t.sleep,
			x: 2,
			y: 9
		}
	]), dt = u(_, v, [
		{
			grid: n.sway,
			x: 24,
			y: 9
		},
		{
			grid: N,
			x: 0,
			y: 15
		},
		{
			grid: P,
			x: 24,
			y: 15
		},
		{
			grid: o.sleep,
			x: 11,
			y: 12
		},
		{
			grid: t.dozy,
			x: 2,
			y: 9
		}
	]), ft = [
		".oo.",
		"ocpo",
		"olco",
		".oo."
	], pt = u(_, v, [
		{
			grid: t.open,
			x: 9,
			y: 2
		},
		{
			grid: ft,
			x: 6,
			y: 9
		},
		{
			grid: ft,
			x: 21,
			y: 9
		}
	]), mt = {
		loaf: f,
		stand: p,
		blink: m,
		walk1: B,
		walk2: V,
		walk3: H,
		walk4: U,
		walk5: ve,
		walk6: ye,
		run1: W,
		run2: G,
		run3: be,
		run4: K,
		sit: xe,
		sleep: J,
		dozy: h,
		alert: R,
		happy: z,
		angry: Se,
		held1: Ce,
		held2: we,
		jump: Te,
		land: Ee,
		crouch: Y,
		swat: X,
		groom: q,
		stretch: De,
		eat: Oe,
		dizzy: ke,
		belly: Ae,
		belly2: je,
		belly3: Me,
		groom2: Ne,
		groom3: Pe,
		sitSway: Fe,
		sitSway2: Ie,
		sitSway3: Le,
		loafSway: Re,
		loafSway2: ze,
		loafSway3: Be,
		scratch1: Ve,
		scratch2: He,
		scratch3: Ue,
		shake1: We,
		shake2: Ge,
		shake3: Ke,
		sneeze1: Je,
		sneeze2: Ye,
		sneeze3: Xe,
		curl1: Ze,
		curl2: Qe,
		curl3: $e,
		knead1: et,
		knead2: tt,
		knead3: nt,
		knead4: rt,
		pounce: u(_, v, [
			{
				grid: n.low,
				x: 24,
				y: 7
			},
			a(k, 10, 11, !0),
			a(A, 23, 11, !0),
			{
				grid: o.stand,
				x: 11,
				y: 6
			},
			a(k, 7, 11, !1),
			a(A, 20, 12, !1),
			{
				grid: t.alert,
				x: 2,
				y: 3
			}
		]),
		bipedal1: u(_, v, [
			{
				grid: n.up,
				x: 21,
				y: 5
			},
			a(C, 16, 14, !0),
			{
				grid: o.sit,
				x: 11,
				y: 6
			},
			a(S, 11, 14, !1),
			{
				grid: oe,
				x: 7,
				y: 10
			},
			{
				grid: t.alert,
				x: 6,
				y: 0
			}
		]),
		bipedal2: u(_, v, [
			{
				grid: n.sway,
				x: 21,
				y: 4
			},
			a(S, 15, 14, !0),
			{
				grid: o.sit,
				x: 11,
				y: 5
			},
			a(C, 12, 14, !1),
			{
				grid: se,
				x: 7,
				y: 9
			},
			{
				grid: t.alert,
				x: 6,
				y: 0
			}
		]),
		sulk: u(_, v, [
			{
				grid: n.low,
				x: 22,
				y: 13
			},
			{
				grid: o.sit,
				x: 11,
				y: 8
			},
			a(D, 14, 13, !0),
			a(D, 12, 13, !1),
			{
				grid: t.angry,
				x: 5,
				y: 2
			}
		]),
		peek: u(_, v, [
			{
				grid: n.up,
				x: 23,
				y: 3
			},
			a(b, 14, 14, !0),
			a(C, 21, 14, !0),
			{
				grid: o.stand,
				x: 10,
				y: 9
			},
			a(b, 11, 14, !1),
			a(C, 18, 14, !1),
			{
				grid: t.alert,
				x: 0,
				y: 7
			}
		]),
		yawn1: ot,
		yawn2: st,
		sunbathe1: ct,
		sunbathe2: lt,
		sunbathe3: ut,
		sunbathe4: dt,
		boxPeek: pt
	}, ht = t.eyeAnchors.map((e) => {
		let n = Math.round(e.y + .5), r = Math.round(e.x), i = t.blink[n]?.[r];
		return i && i !== "." && i !== t.open[n]?.[r] ? i : void 0;
	}), gt = ht.find(Boolean), Z = t.eyeAnchors.map((e, t) => ({
		...e,
		lidToken: e.lidToken ?? ht[t] ?? gt
	})), Q = Z.map((e) => ({
		...e,
		width: 2,
		height: 2,
		sparkleColor: void 0
	})), _t = Z.map((e) => ({
		...e,
		y: e.y + .7
	})), vt = {
		loaf: L(Z, 2, 7),
		loafSway: L(Z, 2, 7),
		loafSway2: L(Z, 2, 7),
		loafSway3: L(Z, 2, 7),
		stand: L(Z, 2, 4),
		walk1: L(Z, 2, 4),
		walk2: L(Z, 2, 3),
		walk3: L(Z, 2, 4),
		walk4: L(Z, 2, 4),
		walk5: L(Z, 2, 3),
		walk6: L(Z, 2, 4),
		run1: L(Z, 2, 3),
		run2: L(Z, 2, 5),
		run3: L(Z, 2, 4),
		run4: L(Z, 2, 3),
		sit: L(Z, 5, 2),
		sitSway: L(Z, 5, 2),
		sitSway2: L(Z, 5, 2),
		sitSway3: L(Z, 5, 2),
		alert: L(Z, 2, 3),
		held1: L(Q, 2, 3),
		jump: L(Z, 2, 2),
		crouch: L(Z, 2, 7),
		swat: L(Z, 4, 3),
		pounce: L(Z, 2, 3),
		bipedal1: L(Q, 6, 0),
		bipedal2: L(Q, 6, 0),
		peek: L(_t, 0, 7),
		boxPeek: L(Z, 9, 2)
	}, $ = _e(n.up);
	return {
		grid: {
			width: _,
			height: v
		},
		footBaseline: v,
		frames: mt,
		eyeAnchors: vt,
		rig: {
			...l.build(mt),
			tail: {
				length: $.length + 2,
				ramp: $,
				outline: "o"
			}
		}
	};
}
function z(e) {
	return [
		"o",
		"l",
		"m",
		"r",
		"f",
		"c",
		"p",
		"e",
		"w"
	].filter((t) => !e[t]);
}
// src/core/activities.ts
var B = {
	rest: ["at-ease", "filler"],
	"idle-stand": ["at-ease", "filler"],
	sit: ["at-ease", "filler"],
	sleep: [
		"asleep",
		"deep-rest",
		"eyes-ahead"
	],
	"nod-off": [
		"asleep",
		"deep-rest",
		"eyes-ahead",
		"keep-squash"
	],
	"curl-ball": [
		"asleep",
		"deep-rest",
		"eyes-ahead"
	],
	sunbathe: ["deep-rest", "eyes-ahead"],
	wander: [
		"moving",
		"exertion",
		"eyes-ahead"
	],
	jump: ["filler", "eyes-ahead"],
	fall: ["eyes-ahead"],
	held: ["keep-squash"],
	zoomies: [
		"play",
		"moving",
		"exertion",
		"sprint",
		"thrill",
		"eyes-ahead"
	],
	"seek-attention": ["moving", "watch-cursor"],
	boing: [
		"reflex",
		"filler",
		"delighted"
	],
	celebrate: ["delighted"],
	"happy-spin": ["delighted"],
	purr: ["delighted", "keep-squash"],
	"belly-trap": ["eyes-ahead"],
	angry: [],
	sulk: [],
	startle: ["reflex", "filler"],
	dizzy: ["reflex", "eyes-ahead"],
	bonk: ["reflex"],
	"peer-greet": ["filler"],
	stretch: ["keep-squash", "eyes-ahead"],
	"shake-off": ["eyes-ahead"],
	"scratch-ear": ["eyes-ahead"],
	yawn: ["eyes-ahead"],
	sneeze: ["eyes-ahead"],
	"phantom-hunt": [
		"play",
		"hunting",
		"thrill"
	],
	"ledge-peek": ["hunting"],
	"poke-cursor": [
		"play",
		"hunting",
		"watch-cursor"
	],
	"box-hide": ["play"],
	"push-prop": ["play", "hunting"],
	"chase-prop": [
		"play",
		"moving",
		"exertion",
		"thrill",
		"eyes-ahead"
	],
	"pounce-prop": [
		"play",
		"thrill",
		"eyes-ahead"
	],
	"crouch-prop": [
		"play",
		"hunting",
		"thrill",
		"filler",
		"keep-squash",
		"eyes-ahead"
	],
	"bat-prop": ["play", "thrill"],
	"swat-prop": [
		"play",
		"thrill",
		"eyes-ahead"
	],
	"eat-prop": ["delighted", "eyes-ahead"]
}, V = /* @__PURE__ */ new Set([
	"asleep",
	"deep-rest",
	"at-ease",
	"filler",
	"reflex",
	"play",
	"exertion",
	"sprint",
	"hunting",
	"moving",
	"delighted",
	"thrill",
	"eyes-ahead",
	"watch-cursor",
	"keep-squash"
]), H = /* @__PURE__ */ new Set(), U = new Map(Object.entries(B).map(([e, t]) => [e, new Set(t)]));
function ve(e) {
	return U.get(e) ?? H;
}
function ye(e) {
	return U.has(e);
}
// src/species/registry.ts
var W = ["stand"], G = Object.freeze({
	greet: [
		"♥",
		"♪",
		"打招呼"
	],
	purr: [
		"♥",
		"HP+1",
		"♪"
	],
	curious: [
		"?",
		"盯…",
		"嗅嗅"
	],
	startle: ["?!", "惊!"],
	angry: [
		"#!",
		"怒!",
		"警觉!"
	],
	sulk: ["冷战中", "无视…"],
	forgive: [
		"消气",
		"好感+1",
		"♥"
	],
	swat: [
		"拍飞!",
		"暴击!",
		"啪!"
	],
	eat: [
		"嚼嚼",
		"饱食+1",
		"♥"
	],
	sleep: ["z", "Z"],
	nodOff: ["困意+1", "点头…"],
	lateNight: [
		"深夜模式",
		"困意+1",
		"Zzz"
	],
	celebrate: [
		"CLEAR!",
		"★",
		"撒花!"
	],
	peerGreet: [
		"嗅嗅",
		"打招呼",
		"♥"
	],
	peerSwat: ["推开!", "啪!"],
	attention: [
		"贴近…",
		"♪",
		"摇晃"
	],
	zoomies: [
		"冲刺!",
		"暴走!",
		"加速!"
	],
	phantom: [
		"虚空索敌",
		"锁定!",
		"?"
	],
	safeLand: ["稳!", "完美落地"],
	crashLand: [
		"啪叽!",
		"眩晕…",
		"HP-1"
	],
	saveFace: ["装作无事", "强行理毛"],
	welcomeBack: ["已上线", "盯…"],
	bonk: [
		"咚!",
		"命中!",
		"?!"
	],
	belly: ["翻肚皮"],
	bellyTrap: ["反击!", "暴击!"],
	ledgePeek: ["探头…", "张望…"],
	pokeCursor: ["试探", "戳!"],
	hungry: [
		"饿…",
		"开饭?",
		"咕噜~"
	],
	slowBlink: ["眨…", "♥"],
	dream: ["…", "zZ"],
	stare: ["盯…"],
	caught: ["抓到了!"],
	missed: ["扑空…"],
	enough: ["够了…"],
	dozing: ["Zz…", "别吵…"],
	bondUp: ["亲近 +1 ♥"],
	bondMax: ["♥♥♥"]
});
function be(e) {
	return Object.freeze({
		...G,
		...e
	});
}
function K(e, t, n) {
	let r = [];
	for (let n of W) {
		let i = t[n];
		i && i.length !== 0 || r.push(`${e} missing required pose frame "${n}".`);
	}
	for (let i of Object.keys(t)) {
		let a = t[i];
		if (a) for (let t = 0; t < a.length; t++) {
			let o = a[t];
			for (let a = 0; a < o.length; a++) {
				let s = o[a];
				if (s !== "." && s !== " " && !n[s]) {
					r.push(`${e} pose "${i}" uses undefined palette token "${s}" at (${a}, ${t}).`);
					break;
				}
			}
		}
	}
	return r;
}
function xe(e) {
	let t = [];
	if (e.id.trim() || t.push("Skin \"id\" must be non-empty."), e.name.trim() || t.push("Skin \"name\" must be non-empty."), t.push(...K(`Skin "${e.id || "?"}"`, e.frames, e.palette)), t.length > 0) throw Error(`[vue-pixel-pet] Invalid skin:\n- ${t.join("\n- ")}`);
	return Object.freeze(e);
}
var q = /* @__PURE__ */ new Map(), J = /* @__PURE__ */ new Map();
function Se(e) {
	let t = [], n = (e, n) => {
		for (let r of n ?? []) V.has(r) || t.push(`${e} uses unknown activity tag "${r}" (known: ${[...V].join(", ")}).`);
	};
	for (let [r, i] of Object.entries(e.activities ?? {})) n(`Species "activities.${r}"`, i.tags), i.visual !== void 0 && typeof i.visual != "function" && t.push(`Species "activities.${r}.visual" must be a function.`);
	for (let t of e.behaviors?.extra ?? []) n(`Behavior "${t.id}"`, t.tags);
	for (let n of ["walk", "run"]) {
		let r = e.gaits?.[n];
		r !== void 0 && r.length === 0 && t.push(`Species "gaits.${n}" must list at least one pose (or be omitted).`);
	}
	for (let [n, r] of Object.entries(e.needs ?? {})) typeof r == "number" && r > 0 || t.push(`Species "needs.${n}" must be a positive number of minutes.`);
	let r = e.metrics;
	if (r) for (let e of [
		"emoteY",
		"shadowWidth",
		"reach",
		"rumpColumn"
	]) {
		let n = r[e];
		n !== void 0 && !(n >= 0) && t.push(`Species "metrics.${e}" must be a non-negative number.`);
	}
	let i = e.rhythm;
	i !== void 0 && i !== "crepuscular" && i !== "diurnal" && i !== "nocturnal" && (typeof i != "object" || typeof i.activity != "function") && t.push("Species \"rhythm\" must be \"crepuscular\", \"diurnal\", \"nocturnal\" or { activity(hour) }.");
	for (let [n, r] of Object.entries(e.voice ?? {})) r !== null && typeof r != "function" && typeof r != "string" && t.push(`Species "voice.${n}" must be a recipe function, the name of another sound, or null.`);
	return t;
}
function Ce(e) {
	let t = [];
	e.id.trim() || t.push("Species \"id\" must be a non-empty string."), e.name.trim() || t.push("Species \"name\" must be a non-empty string."), e.profile?.bio?.trim() || t.push("Species \"profile.bio\" must describe the pet and its personality."), e.profile?.summary?.trim() || t.push("Species \"profile.summary\" must be a non-empty one-line tagline.");
	for (let n of [
		"aloofness",
		"chaos",
		"playfulness",
		"laziness",
		"pride"
	]) {
		let r = e.temperament?.[n];
		(typeof r != "number" || r < 0 || r > 1) && t.push(`Species "temperament.${n}" must be a number in [0, 1].`);
	}
	if ((e.grid.width <= 0 || e.grid.height <= 0) && t.push("Species \"grid\" dimensions must be positive."), t.push(...K(`Species "${e.id || "?"}"`, e.frames, e.palette)), t.push(...Se(e)), t.length > 0) throw Error(`[vue-pixel-pet] Invalid species "${e.id || "?"}":\n- ${t.join("\n- ")}`);
	return Object.freeze(e);
}
function we(e, n) {
	let i = n ? X(e, n) : null, a = i?.frames ?? e.frames, o = i ? i.rig : e.rig, s = i?.eyeAnchors ?? e.eyeAnchors, c = ["stand", ...Object.keys(t)], l = new Set(c), u = Object.keys(a).filter((e) => !!a[e]);
	return {
		speciesId: e.id,
		skinId: i?.id ?? null,
		drawn: u,
		borrowed: c.filter((e) => !a[e]).map((t) => ({
			pose: t,
			shownAs: r(a, t, e.poses)
		})),
		custom: u.filter((e) => !l.has(e)),
		contract: {
			rig: {
				tail: !!o?.tail && Object.keys(o.tailAnchors).length > 0,
				spine: Object.keys(o?.spines ?? {}).length > 0,
				ears: Object.keys(o?.ears ?? {}).length > 0
			},
			liveEyes: Object.keys(s ?? {}).length > 0,
			metrics: !!e.metrics,
			bodyLanguage: !!e.bodyLanguage,
			voice: Object.keys(e.voice ?? {}).length > 0,
			rhythm: e.rhythm !== void 0,
			needs: Object.keys(e.needs ?? {}).length > 0,
			ethogram: Object.keys(e.ethogram ?? {}).length > 0,
			activities: Object.keys(e.activities ?? {})
		}
	};
}
function Te(e) {
	return q.set(e.id, e), e;
}
function Ee(e, t) {
	let n = J.get(e);
	return n || (n = /* @__PURE__ */ new Map(), J.set(e, n)), n.set(t.id, t), t;
}
function Y(e, t) {
	let n = e && typeof e == "object" ? e : (e ? q.get(e) : void 0) ?? q.values().next().value;
	if (n) return {
		species: n,
		skin: X(n, t) ?? (n.defaultSkin ? X(n, n.defaultSkin) : null)
	};
}
function X(e, t) {
	let n = t ?? e.defaultSkin;
	return n ? J.get(e.id)?.get(n) || (e.skins?.[n] ?? null) : null;
}
function De(e) {
	let t = /* @__PURE__ */ new Map();
	if (e.skins) for (let [n, r] of Object.entries(e.skins)) t.set(n, r);
	let n = J.get(e.id);
	if (n) for (let [e, r] of n.entries()) t.set(e, r);
	return [...t.values()];
}
function Oe(e) {
	return Y(e)?.species;
}
function ke() {
	return [...q.values()];
}
export { m as C, f as D, l as E, i as S, r as T, z as _, xe as a, e as b, De as c, X as d, Y as f, R as g, ye as h, Ce as i, Te as l, ve as m, we as n, Oe as o, V as p, be as r, ke as s, G as t, Ee as u, n as v, a as w, o as x, t as y };
