import { l as e, n as t, s as n } from "./registry-BNcJnwu5.js";
import { catSkins as r, tuxedoCatSkin as i } from "./skins.js";
import { i as a, m as o, r as s } from "./registry-BER5Ru1c.js";
// src/render/tail-rig.ts
var c = Object.freeze({
	shape: null,
	sway: .3,
	swayHz: .35,
	twitch: 0,
	lash: 0,
	quiver: 0,
	puff: 0,
	limp: 0
}), l = {
	up: {
		base: 64,
		tip: 54,
		bendStart: .3
	},
	mid: {
		base: 63,
		tip: 94,
		bendStart: .3
	},
	sway: {
		base: 61,
		tip: 142,
		bendStart: .34
	},
	curl: {
		base: 56,
		tip: 36,
		bendStart: .15
	},
	low: {
		base: 3,
		tip: 16,
		bendStart: .6
	},
	puff: {
		base: 82,
		tip: 100,
		bendStart: .3
	},
	droop: {
		base: -58,
		tip: -90,
		bendStart: .1
	}
}, u = Math.PI / 180, d = Math.PI * 2, f = 8, p = .5, m = .62;
function h(e, t, n) {
	let r = Math.max(0, Math.min(1, (n - e) / Math.max(1e-6, t - e)));
	return r * r * (3 - 2 * r);
}
function g(e) {
	let t = e % d;
	return t > Math.PI ? t -= d : t < -Math.PI && (t += d), t;
}
function _(e, t) {
	let n = l[e];
	return (n.base + (n.tip - n.base) * h(n.bendStart, 1, t)) * u;
}
var v = class {
	rampLength;
	random;
	length;
	segLen;
	angle = [];
	vel = [];
	cellX = [];
	cellY = [];
	cellsReady = !1;
	rootX = 0;
	rootY = 0;
	groundY = 18;
	grounded = !0;
	puff = 0;
	prevVelX = 0;
	prevVelY = 0;
	hasPrevVel = !1;
	phaseSway = Math.random() * d;
	phaseLash = 0;
	phaseQuiver = 0;
	twitchTimer = .6;
	raster = {
		fill: [],
		outline: [],
		key: ""
	};
	dirty = !0;
	constructor(e, t, n = Math.random) {
		this.rampLength = t, this.random = n, this.length = Math.max(3, e), this.segLen = this.length / f, this.reset("up");
	}
	reset(e) {
		for (let t = 0; t < f; t++) this.angle[t] = _(e, (t + .5) / f), this.vel[t] = 0;
		this.hasPrevVel = !1, this.cellsReady = !1, this.dirty = !0;
	}
	segmentAngle(e) {
		return this.angle[Math.max(0, Math.min(7, e))];
	}
	get tip() {
		let e = this.rootX, t = this.rootY;
		for (let n = 0; n < f; n++) e += Math.cos(this.angle[n]) * this.segLen, t -= Math.sin(this.angle[n]) * this.segLen;
		return {
			x: e,
			y: t
		};
	}
	step(e, t) {
		let n = Math.max(0, Math.min(e, .05)), { intent: r } = t, i = r.shape ?? t.shape;
		this.rootX = t.rootX, this.rootY = t.rootY, this.groundY = t.groundY, this.grounded = t.grounded, this.puff = r.puff;
		let a = Math.max(-240, Math.min(240, t.velX)), o = Math.max(-240, Math.min(240, t.velY)), s = this.hasPrevVel ? a - this.prevVelX : 0, c = this.hasPrevVel ? o - this.prevVelY : 0;
		this.prevVelX = a, this.prevVelY = o, this.hasPrevVel = !0, this.phaseSway += n * d * Math.max(.05, r.swayHz), this.phaseLash += n * d * (1.5 + r.lash * 1.3), this.phaseQuiver += n * d * 11;
		let l = 0;
		r.twitch > .02 && (this.twitchTimer -= n, this.twitchTimer <= 0 && (this.twitchTimer = (.22 + this.random() * 1.1) / (.3 + r.twitch), l = (this.random() < .5 ? -1 : 1) * (5 + 9 * r.twitch)));
		let u = Math.hypot(a, o), p = Math.atan2(o, -a), m = Math.min(1, u / 60), h = -Math.PI / 2 + (t.tilt ?? 0), v = n > .02 ? 2 : 1, y = n / v;
		for (let e = 0; e < v; e++) for (let t = 0; t < f; t++) {
			let n = (t + .5) / f, a = _(i, n);
			a += r.sway * .4 * n ** 1.3 * Math.sin(this.phaseSway - n * 2.2), a += r.lash * .8 * n ** .9 * Math.sin(this.phaseLash - n * 1.3), a += r.quiver * .11 * (.3 + n) * Math.sin(this.phaseQuiver + t * .9), a += g(p - a) * m * (.1 + .55 * n), r.limp > 0 && !this.grounded && (a += g(h - a) * r.limp * .35 * n);
			let o = (150 - 104 * n) * (1 - .55 * r.limp), u = 2 * (.9 - .42 * n + .25 * r.limp) * Math.sqrt(o), d = o * g(a - this.angle[t]) - u * this.vel[t];
			if (this.vel[t] += d * y, e === 0) {
				let e = Math.cos(this.angle[t]) * c + Math.sin(this.angle[t]) * s;
				this.vel[t] += Math.max(-9, Math.min(9, e * .075 * n)), l !== 0 && t >= 5 && (this.vel[t] += l * (.4 + (t - 5) * .3));
			}
			this.vel[t] = Math.max(-40, Math.min(40, this.vel[t])), this.angle[t] += this.vel[t] * y;
		}
		this.dirty = !0;
	}
	rasterize() {
		if (!this.dirty) return this.raster;
		this.dirty = !1;
		let e = Math.ceil(this.length / p) + 1, t = this.grounded ? this.groundY - 2 : 1e400, n = /* @__PURE__ */ new Map(), r = (e, t) => (e + 512) * 2048 + (t + 512), i = this.rootX, a = this.rootY, o = 0, s = 0;
		for (let c = 0; c < e; c++) {
			let e = Math.min(this.length, c * p);
			for (; s < f && o + this.segLen <= e + 1e-6;) i += Math.cos(this.angle[s]) * this.segLen, a -= Math.sin(this.angle[s]) * this.segLen, o += this.segLen, s++;
			let l = this.angle[Math.min(s, 7)], u = e - o, d = i + Math.cos(l) * u, h = Math.min(t, a - Math.sin(l) * u);
			(!this.cellsReady || Math.abs(d - this.cellX[c]) > m || Math.abs(h - this.cellY[c]) > m) && (this.cellX[c] = Math.round(d), this.cellY[c] = Math.round(h));
			let g = this.cellX[c], _ = this.cellY[c], v = e / this.length, y = Math.min(this.rampLength - 1, Math.floor(v * this.rampLength)), b = +(this.puff > .5 && v > .28);
			for (let e = -1; e <= b; e++) for (let t = -1; t <= b; t++) n.set(r(g + t, _ + e), y);
		}
		this.cellsReady = !0;
		let c = [], l = /* @__PURE__ */ new Set();
		for (let [e, t] of n) {
			let i = Math.floor(e / 2048) - 512, a = e % 2048 - 512;
			c.push(i, a, t);
			let o = [
				r(i + 1, a),
				r(i - 1, a),
				r(i, a + 1),
				r(i, a - 1)
			];
			for (let e of o) n.has(e) || l.add(e);
		}
		let u = [];
		for (let e of l) u.push(Math.floor(e / 2048) - 512, e % 2048 - 512);
		return this.raster = {
			fill: c,
			outline: u,
			key: c.join(",")
		}, this.raster;
	}
};
// src/core/body-language.ts
function y(e) {
	return e.tags ?? o(e.activity);
}
function b(e) {
	let { mood: t } = e, r = y(e), i = { ...c };
	return e.mode === "held" ? (i.shape = "droop", i.limp = .9, i.sway = .04, i) : e.mode === "ground" ? r.has("deep-rest") ? (i.limp = .6, i.sway = .02, i.swayHz = .18, i) : r.has("moving") && e.groundSpeed > 6 ? (i.sway = n(.3 - e.groundSpeed / 900, .12, .3), i.swayHz = n(e.groundSpeed / 30, 1.1, 3.2), i) : (i.sway = n(.22 + t.arousal * .35, 0, .6), i.swayHz = .28 + t.arousal * .5, i) : (i.sway = 0, i.limp = .25, i);
}
function x(e) {
	let { activity: t, mood: r } = e;
	if (e.mode === "held" || t === "startle" || t === "fall") return 1;
	let i = .3 + r.arousal * .5, a = e.hour ?? null;
	return a !== null && (a >= 20 || a < 6) && (i += .14), r.energy < .4 && (i -= .1), e.focused && (i = Math.max(i, .7)), y(e).has("thrill") && (i = Math.max(i, .95)), n(i, .06, 1);
}
function S(e) {
	return e.activity === "dizzy" || e.activity === "bonk" ? { arch: -.7 } : null;
}
function C(e, t) {
	let n = b(t);
	return e.bodyLanguage?.tail ? e.bodyLanguage.tail(t, n) : n;
}
function w(e, t) {
	let r = x(t);
	return e.bodyLanguage?.pupils ? n(e.bodyLanguage.pupils(t, r), 0, 1) : r;
}
function T(e, t) {
	return e.bodyLanguage?.spine ? e.bodyLanguage.spine(t) : S(t);
}
function E(e, t) {
	return t.mode !== "ground" || !e.bodyLanguage?.purr ? 0 : n(e.bodyLanguage.purr(t), 0, 1);
}
// src/species/feline.ts
function D(e, t) {
	let { activity: r, mood: i } = e, a = y(e), o = { ...t };
	if (e.mode === "held") return o.puff = +(e.elapsedMs < 420), o;
	if (e.mode !== "ground") return o.puff = +(r === "fall" && e.elapsedMs < 500), o;
	if (r === "angry") return o.shape = "puff", o.puff = 1, o.lash = .3, o.sway = 0, o;
	if (r === "startle" || r === "bonk") return o.shape = "puff", o.puff = 1, o.sway = 0, o;
	if (r === "sulk") return o.lash = .7, o.sway = 0, o;
	if (r === "dizzy") return o.limp = .8, o.sway = .05, o;
	if (a.has("deep-rest")) return o.sway = a.has("asleep") ? .02 : .12, o.twitch = +!!e.dreaming, o;
	a.has("hunting") ? (o.sway = 0, o.twitch = 1) : a.has("moving") && e.groundSpeed > 6 || (a.has("delighted") ? (o.sway = .2, o.swayHz = .35, o.quiver = n(.35 + i.affection * .65, 0, 1)) : r === "hungry-meow" ? (o.shape = "mid", o.sway = .1, o.swayHz = .35, o.quiver = .85) : r === "belly-trap" ? (o.sway = .5, o.swayHz = .5) : o.twitch = e.focused ? .8 : i.arousal > .4 ? i.arousal * .8 : 0);
	let s = n(Math.max(e.irritation, i.annoyed * .8), 0, 1);
	return s > .12 && (o.lash = Math.max(o.lash, s * .95), o.sway *= 1 - s, o.quiver *= 1 - s), e.stroked === "rump" && (o.shape = "mid", o.quiver = Math.max(o.quiver, .6)), o;
}
function O(e) {
	let { activity: t } = e;
	return t === "startle" || t === "fall" && e.elapsedMs < 400 ? { arch: 1.6 } : t === "angry" ? { arch: .9 } : t === "sulk" ? { arch: .6 } : t === "dizzy" || t === "bonk" ? { arch: -.7 } : null;
}
function k(e) {
	switch (e.activity) {
		case "purr": return 1;
		case "head-bunt": {
			let t = e.state?.arrivedAt;
			return typeof t == "number" && t >= 0 ? .75 : 0;
		}
		case "knead": return .55;
		case "belly-trap": return e.mood.affection > .6 ? .35 : 0;
		default: return 0;
	}
}
var A = Object.freeze({
	tail: D,
	spine: O,
	purr: k,
	slowBlink: !0
}), j = Object.freeze({
	sleep: { groom: 2.2 },
	"curl-ball": { groom: 2.2 },
	"eat-prop": { groom: 7 },
	zoomies: { groom: 2.6 },
	"swat-prop": { groom: 1.6 },
	"phantom-hunt": { groom: 1.8 },
	knead: {
		"curl-ball": 4.5,
		rest: 2
	},
	stretch: { groom: 1.5 },
	groom: {
		rest: 1.8,
		sunbathe: 1.7,
		"curl-ball": 1.6,
		sit: 1.3
	},
	sunbathe: { groom: 1.5 },
	"belly-trap": { groom: 1.6 },
	dizzy: { groom: 3 },
	bonk: { groom: 1.8 },
	fall: { groom: 2.2 },
	held: { groom: 2.6 },
	purr: {
		knead: 2.4,
		"head-bunt": 2
	},
	"head-bunt": {
		knead: 1.8,
		"belly-trap": 1.5
	},
	sneeze: { groom: 1.8 },
	"hungry-meow": { "seek-attention": 1.8 }
}), M = (e, t) => {
	let r = (t, n) => t + e.random() * (n - t), i = n((t - .7) / .6, 0, 1), a = r(500, 630) * (1.08 - i * .14), o = r(.36, .5) * (.85 + i * .55), s = r(.12, .2) * o;
	e.voice({
		type: "sawtooth",
		pitch: [
			[0, a * .84],
			[s, a * r(1.18, 1.3)],
			[o * .5, a * 1.1],
			[o, a * r(.66, .78)]
		],
		formants: [{
			sweep: [
				[0, 700],
				[s, 1080],
				[o * .55, 920],
				[o, 520]
			],
			q: 4,
			gain: 1
		}, {
			sweep: [
				[0, 2100],
				[s, 2950],
				[o * .55, 2300],
				[o, 1300]
			],
			q: 6,
			gain: .5
		}],
		duration: o,
		gain: t * .37,
		attack: .035,
		release: o * .4,
		vibrato: [r(5, 7), .012 + i * .01],
		breath: .05
	});
}, N = (e, t) => {
	let n = e.vary(760, .1), r = e.vary(.2, .15);
	e.voice({
		type: "sawtooth",
		pitch: [
			[0, n * .9],
			[r * .45, n * 1.16],
			[r, n * 1.02]
		],
		formants: [{
			sweep: [
				[0, 950],
				[r * .5, 1250],
				[r, 1e3]
			],
			q: 4,
			gain: 1
		}, {
			sweep: [[0, 2700], [r, 3100]],
			q: 6,
			gain: .5
		}],
		duration: r,
		gain: t * .3,
		attack: .03,
		release: r * .45,
		breath: .05
	});
}, P = (e, t) => {
	let n = e.vary(430, .1), r = e.vary(.27, .12);
	e.voice({
		type: "triangle",
		pitch: [[0, n], [r, n * 1.62]],
		formants: [{
			sweep: [[0, 1200], [r, 2100]],
			q: 3.2,
			gain: 1
		}],
		duration: r,
		gain: t * .5,
		attack: .02,
		release: .1,
		tremolo: [e.vary(30, .1), .7]
	});
}, F = (e, t) => {
	e.noise({
		duration: .018,
		gain: t * .13,
		filter: "highpass",
		freq: 1800
	}), e.tone({
		type: "triangle",
		from: e.vary(1250, .08),
		to: 880,
		duration: .05,
		gain: t * .15
	});
}, I = (e, t) => {
	let n = e.vary(520, .1);
	e.voice({
		type: "triangle",
		pitch: [
			[0, n],
			[.07, n * 1.75],
			[.13, n * 1.5]
		],
		formants: [{
			sweep: [[0, 1300], [.13, 2400]],
			q: 3,
			gain: 1
		}],
		duration: .13,
		gain: t * .48,
		attack: .008,
		release: .06
	});
}, L = (e, t) => {
	e.noise({
		duration: e.vary(.45, .12),
		gain: t * .26,
		filter: "bandpass",
		freq: [
			[0, 5200],
			[.1, 4300],
			[.45, 3400]
		],
		q: .9,
		attack: .03
	});
}, R = Object.freeze({
	meow: M,
	mew: N,
	trill: P,
	chirp: F,
	hiss: L,
	startle: I,
	angry: (e, t) => {
		let n = e.vary(250, .08);
		e.voice({
			type: "sawtooth",
			pitch: [
				[0, n * 1.25],
				[.1, n * 1.5],
				[.36, n * .85]
			],
			formants: [{
				sweep: [
					[0, 900],
					[.12, 1400],
					[.36, 800]
				],
				q: 2.5,
				gain: 1
			}, {
				sweep: [[0, 2500], [.36, 2e3]],
				q: 4,
				gain: .4
			}],
			duration: .36,
			gain: t * .22,
			attack: .015,
			release: .14,
			tremolo: [28, .35],
			breath: .12
		}), L(e, t * .8);
	},
	greet: "mew",
	hop: "trill",
	welcome: "trill",
	dream: "mew"
}), z = t({
	id: "knead",
	label: "踩奶",
	activity: "knead",
	tags: ["delighted", "eyes-ahead"],
	relieves: { social: .15 },
	refractoryMs: 8e4,
	leadsTo: { "curl-ball": 3 },
	weight(e) {
		return e.mood.affection < .25 ? 0 : .32 + e.mood.affection * .45;
	},
	enter(t) {
		t.startActivity("knead", e(7500, 12e3), {
			priority: 1,
			force: !0
		}), t.state.nextBeatAt = t.now + 760, t.state.beats = 0, t.emitRawEmote("踩踩~", "#e07569");
	},
	step(e, t, n) {
		if (t < 450 || t >= n - 550) return;
		let r = 760 / e.speed;
		if (e.now >= (e.state.nextBeatAt || 0)) {
			e.state.nextBeatAt = e.now + r;
			let t = (e.state.beats || 0) + 1;
			e.state.beats = t, e.impulseSquash(-.55), t % 3 == 0 && e.emitRawEmote("♥", "#e07569");
		}
	},
	resolveVisual(e, t, n) {
		let r = Math.min(450, n * .12), i = Math.min(550, n * .12);
		if (t < r) return {
			pose: "loaf",
			breath: Math.sin(e.now / 620) * .018
		};
		if (t >= n - i) return {
			pose: "dozy",
			breath: Math.sin(e.now / 680) * .02
		};
		let a = [
			"knead1",
			"knead2",
			"knead3",
			"knead4"
		], o = 380 / e.speed;
		return {
			pose: a[Math.floor((t - r) / o) % a.length],
			breath: Math.sin(e.now / 680) * .022
		};
	}
}), B = [
	"groom",
	"groom",
	"groom2",
	"groom3",
	"groom2",
	"groom3",
	"groom2",
	"groom"
], V = t({
	id: "groom",
	label: "舔毛洗脸",
	activity: "groom",
	tags: ["eyes-ahead"],
	relieves: { grooming: .95 },
	refractoryMs: 6e4,
	leadsTo: {
		rest: 1.6,
		"curl-ball": 1.5,
		sunbathe: 1.5
	},
	weight(e) {
		return .16 + e.mood.grooming * .5;
	},
	enter(t) {
		t.startActivity("groom", e(5200, 8400), {
			priority: 1,
			force: !0
		}), t.state.nextLickAt = t.now + 520, t.state.finished = !1, t.emitEmote("groom", "#588976");
	},
	step(e, t, n) {
		t >= n - 520 ? e.state.finished || (e.state.finished = !0, e.impulseSquash(.6), e.slowBlink()) : t > 450 && e.now >= (e.state.nextLickAt || 0) && (e.state.nextLickAt = e.now + 330 / e.speed, e.impulseSquash(-.32), e.playSound("lick", .7));
	},
	resolveVisual(e, t, n) {
		return t < 450 || t >= n - 520 ? {
			pose: "sit",
			breath: Math.sin(e.now / 620) * .016
		} : {
			pose: B[Math.floor((t - 450) / (330 / e.speed)) % B.length],
			breath: Math.sin(e.now / 420) * .018,
			tail: {
				sway: .12,
				swayHz: .3
			}
		};
	}
}), H = t({
	id: "head-bunt",
	label: "蹭蹭",
	activity: "head-bunt",
	tags: ["delighted", "watch-cursor"],
	relieves: { social: .6 },
	refractoryMs: 55e3,
	leadsTo: {
		knead: 1.8,
		"belly-trap": 1.4
	},
	weight(e) {
		return e.pointer.x == null || e.pointer.y == null || e.mood.annoyed > .2 || e.mood.affection < .3 + e.species.temperament.aloofness * .25 || Math.abs(e.pointer.x - e.pos.x) > 320 || Math.abs(e.pointer.y - e.pos.y) > 170 ? 0 : .2 + e.mood.affection * .4 + e.mood.social * .35;
	},
	enter(e) {
		e.startActivity("head-bunt", 6200, {
			priority: 2,
			force: !0
		});
		let t = e.pointer.x ?? e.pos.x, r = t >= e.pos.x ? 1 : -1;
		e.state.targetX = n(t - r * 32, e.currentSurface.left, e.currentSurface.right), e.state.side = r, e.state.startPointerX = t, e.state.arrivedAt = -1, e.state.rubs = 0, e.state.nextRubAt = 0;
	},
	step(e, t) {
		let n = e.state.arrivedAt;
		if (n < 0) {
			if (e.pointer.x != null && Math.abs(e.pointer.x - e.state.startPointerX) > 110) {
				e.emitRawEmote("?", "#6b7a72"), e.endActivity("sit", 2600);
				return;
			}
			let n = e.state.targetX - e.pos.x;
			if (Math.abs(n) > 8 && (e.setFacing(n > 0 ? 1 : -1), !e.walkStep(e.species.personality.walkSpeed * 1.15))) return;
			e.state.arrivedAt = t, e.setFacing(e.state.side), e.playSound("trill", .9), e.emitEmote("bunt", "#e07569"), e.adjustAffection(.05, "social");
		} else if (t - n > 2500) e.slowBlink(), e.endActivity("sit", 3200);
		else if (e.now >= (e.state.nextRubAt || 0)) {
			e.state.nextRubAt = e.now + 560 / e.speed;
			let t = (e.state.rubs || 0) + 1;
			e.state.rubs = t, e.impulseSquash(.55), e.lunge(22);
		}
	},
	resolveVisual(e, t) {
		let n = e.state.arrivedAt;
		return n < 0 ? {
			pose: "walk1",
			tail: {
				shape: "mid",
				quiver: .5
			}
		} : {
			pose: "happy",
			breath: Math.sin(e.now / 340) * .024,
			shakeX: Math.sin((t - n) / 180) * 1.7,
			tail: {
				shape: "mid",
				quiver: 1,
				sway: .1
			}
		};
	}
}), U = t({
	id: "hungry-meow",
	label: "喵喵讨食",
	activity: "hungry-meow",
	tags: ["watch-cursor"],
	refractoryMs: 38e3,
	weight(e) {
		return e.mood.hunger < .6 || e.mood.annoyed > .3 ? 0 : .5 + (e.mood.hunger - .6) * 5;
	},
	enter(e) {
		e.startActivity("hungry-meow", 3600, {
			priority: 1,
			force: !0
		}), e.pointer.x != null && Math.abs(e.pointer.x - e.pos.x) > 20 && e.setFacing(e.pointer.x > e.pos.x ? 1 : -1), e.state.meows = 0, e.state.nextMeowAt = e.now + 380, e.state.mouthUntil = 0;
	},
	step(e) {
		let t = e.state.meows || 0;
		t < (e.mood.hunger > .85 ? 3 : 2) && e.now >= (e.state.nextMeowAt || 0) && (e.state.meows = t + 1, e.state.nextMeowAt = e.now + 1050, e.state.mouthUntil = e.now + 430, e.playSound("meow", .75 + e.mood.hunger * .45), e.emitEmote("hungry", "#d69049"), e.impulseSquash(1.1));
	},
	resolveVisual(e) {
		return e.now < (e.state.mouthUntil || 0) ? { pose: "yawn1" } : {
			pose: "sit",
			breath: Math.sin(e.now / 560) * .018
		};
	}
}), W = t({
	id: "chatter",
	label: "对空咔咔",
	activity: "chatter",
	tags: [
		"play",
		"hunting",
		"thrill",
		"watch-cursor"
	],
	tempo: "active",
	relieves: { boredom: .2 },
	refractoryMs: 7e4,
	weight(e) {
		return e.pointer.x == null || e.pointer.y == null || e.pointer.idleMs > 2500 || e.pos.y - e.pointer.y < 150 || Math.abs(e.pointer.x - e.pos.x) > 380 ? 0 : .5 + e.species.temperament.playfulness * .5 + e.mood.boredom * .4;
	},
	enter(e) {
		e.startActivity("chatter", 2700, {
			priority: 2,
			force: !0
		}), e.pointer.x != null && Math.abs(e.pointer.x - e.pos.x) > 20 && e.setFacing(e.pointer.x > e.pos.x ? 1 : -1), e.state.nextClickAt = e.now + 320, e.state.said = !1, e.excite(.4);
	},
	step(e, t) {
		(t > 320 && t < 1e3 || t > 1500 && t < 2200) && e.now >= (e.state.nextClickAt || 0) && (e.state.nextClickAt = e.now + 120, e.playSound("chirp", .6), e.state.said || (e.state.said = !0, e.emitEmote("chatter", "#588976")));
	},
	resolveVisual(e, t) {
		return {
			pose: "sit",
			shakeX: t > 320 && t < 1e3 || t > 1500 && t < 2200 ? Math.sin(e.now / 20) * .7 : 0,
			breath: Math.sin(e.now / 300) * .012,
			tail: {
				twitch: 1,
				sway: 0
			}
		};
	}
}), G = a({
	id: "cat",
	name: "奶牛猫",
	defaultSkin: "tuxedo",
	skins: r,
	profile: {
		summary: "高冷傲娇，但随时可能原地发神经",
		bio: "这是一只总爱霸占卡片顶部的工位小猫，性格高冷傲娇又带点突发神经——平时假装不屑理你，桌边有东西必一巴掌拍下屏幕，偶尔还会毫无征兆地半夜跑酷或对空气出拳，摔跤后死要面子，一定会淡定舔爪假装无事发生。",
		traits: [
			"高冷傲娇",
			"突发神经",
			"手贱拍桌",
			"死要面子"
		]
	},
	temperament: {
		aloofness: .78,
		chaos: .76,
		playfulness: .85,
		laziness: .62,
		pride: .92
	},
	grid: {
		width: 32,
		height: 18
	},
	pixelSize: 4,
	footBaseline: 18,
	palette: i.palette,
	frames: i.frames,
	eyeAnchors: i.eyeAnchors,
	rig: i.rig,
	personality: {
		walkSpeed: 44,
		chaseSpeed: 84,
		jumpSpeed: 480,
		gallopSpeed: 112,
		bounce: {
			stiffness: 310,
			damping: 12
		},
		annoyanceThreshold: 6,
		swatToysOffLedge: !0,
		emotes: s({
			greet: [
				"♥",
				"喵~",
				"瞥一眼"
			],
			purr: [
				"呼噜…",
				"HP+1",
				"♥"
			],
			curious: ["?", "盯…"],
			startle: ["?!", "炸毛!"],
			angry: [
				"炸毛!",
				"哈气!",
				"#!"
			],
			sulk: [
				"冷战中",
				"无视…",
				"哼"
			],
			forgive: [
				"消气",
				"好感+1",
				"♥"
			],
			swat: [
				"喵拳!",
				"拍飞!",
				"暴击!"
			],
			eat: [
				"嚼嚼",
				"干饭!",
				"饱食+1"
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
				"完美!"
			],
			peerGreet: ["嗅嗅", "打量…"],
			peerSwat: ["喵拳!", "驱逐!"],
			attention: [
				"喵?",
				"蹭蹭",
				"凝视…"
			],
			zoomies: [
				"暴走!",
				"疾走!",
				"加速!"
			],
			phantom: [
				"虚空索敌",
				"锁定!",
				"?"
			],
			safeLand: ["稳!", "猫步落地"],
			crashLand: [
				"啪叽!",
				"眩晕…",
				"HP-1"
			],
			saveFace: ["装作无事", "强行理毛"],
			welcomeBack: ["盯…", "已上线"],
			bonk: [
				"咚!",
				"暴击?!",
				"怒!"
			],
			belly: ["露肚皮"],
			bellyTrap: ["反击!", "喵拳!"],
			ledgePeek: ["探头…", "俯瞰…"],
			pokeCursor: ["试探", "戳!"],
			hungry: [
				"饿了喵",
				"开饭?",
				"罐罐呢"
			],
			groom: ["舔舔", "洗脸中"],
			bunt: [
				"蹭蹭",
				"♥",
				"盖章认领"
			],
			slowBlink: ["眨…", "♥"],
			chatter: ["咔咔咔", "够不着…"],
			dream: [
				"…",
				"喵呜…",
				"梦见小鱼干"
			],
			dozing: ["呼噜…", "别吵…"]
		})
	},
	bodyLanguage: A,
	voice: R,
	ethogram: j,
	rhythm: "crepuscular",
	routines: { saveFace: "groom" },
	behaviors: {
		extra: [
			z,
			V,
			H,
			U,
			W
		],
		propApproaches: [
			"walk",
			"pounce",
			"sprint"
		],
		hooks: { onTap(e, t) {
			return e.state.__activity === "belly-trap" ? t >= 2 && e.mood.affection < .75 ? (e.impulseSquash(2), e.emitSlash(e.pos.x + e.pos.facing * 26, e.pos.y - 34), e.playSound("swat"), e.emitEmote("bellyTrap", "#c4633e"), e.startActivity("sulk", 2400, {
				locked: !1,
				priority: 2,
				force: !0
			}), !0) : (e.impulseSquash(-1.2), e.playSound("purr"), e.adjustAffection(.06, "social"), e.emitRawEmote("♥♥", "#e07569"), !0) : e.mood.affection < .48 && t === 1 && Math.random() < e.species.temperament.aloofness * .32 && (e.setFacing(e.pos.facing === 1 ? -1 : 1), e.impulseSquash(1.2), e.emitEmote("sulk", "#6b7a72"), e.startActivity("sulk", 2200, {
				locked: !1,
				priority: 2,
				force: !0
			}), !0);
		} }
	}
});
export { _ as S, E as _, U as a, c as b, j as c, D as d, R as f, w as g, b as h, H as i, k as l, S as m, W as n, z as o, x as p, V as r, A as s, G as t, O as u, T as v, v as x, C as y };
