import { a as e, c as t, i as n, l as r, n as i, o as a, s as o, t as s } from "./registry-BNcJnwu5.js";
import { d as c, l, t as u, u as d } from "./builtins-D94Wz7s1.js";
import { _ as f, g as p, t as m, v as h, x as g, y as _ } from "./cat-BWSYl3m3.js";
import { C as ee, D as v, E as te, b as ne, c as re, d as ie, f as ae, l as oe, m as y, w as se, x as ce } from "./registry-BER5Ru1c.js";
// src/behaviors/builtins.ts
var b = [
	"walk1",
	"walk2",
	"walk3",
	"walk4",
	"walk5",
	"walk6"
], x = i({
	id: "climb-platform",
	label: "跳回踏板",
	activity: "jump",
	tempo: "active",
	refractoryMs: 3e4,
	weight(e) {
		return !e.currentSurface.isViewportFloor || e.layout.platforms.length === 0 ? 0 : 1.6 + e.species.temperament.playfulness * .8;
	},
	enter(e) {
		let n = t(e.layout.platforms), r = o(e.pos.x, n.left + 16, Math.max(n.left + 16, n.right - 16));
		e.scheduleJump(n, r);
	}
}), S = i({
	id: "zoomies",
	label: "突发跑酷",
	activity: "zoomies",
	tempo: "active",
	relieves: { boredom: .85 },
	refractoryMs: 9e4,
	weight(e) {
		return e.currentSurface.right - e.currentSurface.left < 160 || e.mood.energy < .35 ? 0 : e.species.temperament.chaos * .42;
	},
	enter(e) {
		let t = r(2700, 3900);
		e.startActivity("zoomies", t, {
			locked: !0,
			priority: 3,
			force: !0
		}), e.state.launched = !1, e.state.skidUntil = 0, e.state.nextDustAt = e.now, e.state.hopped = !1, e.setFacing(Math.random() < .5 ? -1 : 1), e.setSquashTarget(.76), e.emitEmote("zoomies", "#d96b43");
	},
	step(e, t, n) {
		if (t < 340) return;
		if (e.state.launched || (e.state.launched = !0, e.setSquashTarget(1), e.impulseSquash(3), e.impulseHop(-175), e.emitDust(1), e.playSound("boing", .65)), t >= n - 50) {
			e.emitDust(.9), e.impulseSquash(-1.6), e.species.temperament.pride > .45 ? (e.emitRawEmote("…", "#6b7a72"), e.endActivity("sit", 2400)) : e.endActivity("sit", 1800);
			return;
		}
		if (e.now < (e.state.skidUntil || 0)) return;
		let r = e.species.personality.chaseSpeed * 2.1;
		e.walkStep(r) ? (e.setFacing(e.pos.facing === 1 ? -1 : 1), e.state.skidUntil = e.now + 110, e.impulseSquash(-2.2), e.emitDust(1.25)) : (e.now >= (e.state.nextDustAt || 0) && (e.state.nextDustAt = e.now + 125, e.emitDust(.55)), !e.state.hopped && t > n * .5 && (e.state.hopped = !0, e.impulseHop(-235), e.impulseSquash(2.2)));
	},
	resolveVisual(e, t) {
		if (t < 340) {
			let n = 38 - t / 340 * 16;
			return {
				pose: "crouch",
				shakeX: Math.sin(e.now / Math.max(18, n)) * 1.9
			};
		}
		return e.now < (e.state.skidUntil || 0) ? {
			pose: "crouch",
			shakeX: Math.sin(e.now / 18) * 1.6
		} : { pose: b[Math.floor(e.now / (46 / e.speed)) % b.length] };
	}
}), C = i({
	id: "phantom-hunt",
	label: "抓隐形虫",
	activity: "phantom-hunt",
	tempo: "active",
	relieves: { boredom: .45 },
	refractoryMs: 6e4,
	weight(e) {
		return e.species.temperament.chaos * e.species.temperament.playfulness * .55;
	},
	enter(e) {
		e.startActivity("phantom-hunt", 2400, {
			locked: !1,
			priority: 2,
			force: !0
		}), e.state.stage = 0;
		let t = e.pos.x - e.currentSurface.left > e.currentSurface.right - e.pos.x ? -1 : 1;
		e.setFacing(t), e.impulseSquash(1.6), e.emitEmote("phantom", "#588976");
	},
	step(e, t) {
		t > 600 && e.state.stage === 0 ? (e.state.stage = 1, e.setSquashTarget(.78)) : t > 1360 && e.state.stage === 1 ? (e.state.stage = 2, e.setSquashTarget(1), e.lunge(e.species.personality.chaseSpeed * 2.4), e.impulseSquash(2.6), e.impulseHop(-175), e.emitDust(.8), e.playSound("swat", .7), e.emitSlash(e.pos.x + e.pos.facing * 42, e.pos.y - 36)) : t > 1820 && e.state.stage === 2 && (e.state.stage = 3, e.impulseSquash(-.8), e.emitRawEmote("?", "#588976"));
	},
	resolveVisual(e, t) {
		let n = e.state.stage ?? 0;
		if (n === 0) return {
			pose: "alert",
			breath: Math.sin(e.now / 260) * .015
		};
		if (n === 1) {
			let n = o((t - 600) / 760, 0, 1), r = 42 - n * 22;
			return {
				pose: "crouch",
				shakeX: Math.sin(e.now / r) * (1.5 + n * 1.3)
			};
		}
		return n === 2 ? { pose: "swat" } : {
			pose: "sit",
			breath: Math.sin(e.now / 520) * .016
		};
	}
}), w = i({
	id: "ledge-peek",
	label: "边缘探头",
	activity: "ledge-peek",
	relieves: { boredom: .2 },
	refractoryMs: 6e4,
	weight(e) {
		return e.currentSurface.isViewportFloor || e.currentSurface.right - e.currentSurface.left < 100 ? 0 : .25 + e.species.temperament.chaos * .35;
	},
	enter(e) {
		e.startActivity("ledge-peek", 3400, {
			priority: 1,
			force: !0
		});
		let t = e.pos.x - e.currentSurface.left < e.currentSurface.right - e.pos.x;
		e.state.targetX = t ? e.currentSurface.left + 4 : e.currentSurface.right - 4, e.state.edgeDir = t ? -1 : 1, e.state.peeking = !1, e.state.resolved = !1, e.state.recoiling = !1;
	},
	step(e, t) {
		let n = e.state.targetX;
		if (!e.state.peeking) {
			let r = n - e.pos.x;
			if (Math.abs(r) > 8 && (e.setFacing(r > 0 ? 1 : -1), !e.walkStep(e.species.personality.walkSpeed))) return;
			e.state.peeking = !0, e.state.peekAt = t, e.setFacing(e.state.edgeDir), e.impulseSquash(-.7), e.emitEmote("ledgePeek", "#588976");
		} else if (!e.state.resolved && t - (e.state.peekAt || 0) > 1050) {
			e.state.resolved = !0;
			let t = Math.random();
			t < e.species.temperament.chaos * .22 ? (e.emitEmote("startle", "#c4633e"), e.launchFreefall(e.state.edgeDir * 95, -90), e.startActivity("fall", 1e400, {
				priority: 4,
				force: !0
			})) : t < .58 && (e.state.recoiling = !0, e.setFacing(e.state.edgeDir === 1 ? -1 : 1), e.lunge(e.species.personality.walkSpeed * 3), e.impulseHop(-135), e.impulseSquash(1.8), e.emitDust(.6), e.emitRawEmote("好高!", "#588976"));
		}
	},
	resolveVisual(e) {
		return e.state.peeking ? e.state.recoiling ? {
			pose: "alert",
			breath: Math.sin(e.now / 320) * .018
		} : {
			pose: "peek",
			breath: Math.sin(e.now / 480) * .018,
			shakeX: Math.sin(e.now / 260) * .6
		} : { pose: b[Math.floor(e.now / (92 / e.speed)) % b.length] };
	}
}), T = i({
	id: "poke-cursor",
	label: "试探光标",
	activity: "poke-cursor",
	tempo: "active",
	relieves: {
		boredom: .3,
		social: .15
	},
	weight(e) {
		if (e.pointer.x == null || e.pointer.y == null || e.pointer.idleMs < 3500) return 0;
		let t = Math.abs(e.pointer.x - e.pos.x), n = Math.abs(e.pointer.y - e.pos.y);
		return t > 240 || n > 150 ? 0 : .45 + e.species.temperament.playfulness * .45;
	},
	enter(e) {
		e.startActivity("poke-cursor", 2800, {
			priority: 2,
			force: !0
		}), e.state.targetX = o(e.pointer.x ?? e.pos.x, e.currentSurface.left, e.currentSurface.right), e.state.poked = !1, e.state.startPointerX = e.pointer.x, e.state.startPointerY = e.pointer.y;
	},
	step(e) {
		if (e.pointer.x != null && e.state.startPointerX != null && Math.hypot(e.pointer.x - e.state.startPointerX, (e.pointer.y ?? 0) - (e.state.startPointerY ?? 0)) > 28) {
			e.impulseHop(-200), e.impulseSquash(2.4), e.emitEmote("startle", "#c4633e"), e.startActivity("startle", 560, {
				locked: !0,
				priority: 3,
				force: !0
			});
			return;
		}
		let t = e.state.targetX - e.pos.x;
		if (!e.state.poked) {
			if (Math.abs(t) > 42 && (e.setFacing(t > 0 ? 1 : -1), !e.walkStep(e.species.personality.walkSpeed * .8))) return;
			e.state.poked = !0, e.setFacing(t >= 0 ? 1 : -1), e.impulseSquash(1.5), e.emitEmote("pokeCursor", "#588976"), e.emitSlash(e.pos.x + e.pos.facing * 36, e.pos.y - 34);
		}
	},
	resolveVisual(e) {
		return e.state.poked ? { pose: "swat" } : { pose: b[Math.floor(e.now / (110 / e.speed)) % b.length] };
	}
}), E = i({
	id: "nod-off",
	label: "打瞌睡",
	activity: "nod-off",
	tempo: "restful",
	weight(e) {
		let t = e.bodyClock !== null && (e.bodyClock >= 23 || e.bodyClock < 5);
		if (!(e.quietMs > 26e3 || e.mood.energy < .35 || t)) return 0;
		let n = o(1.5 - e.mood.energy * 1.1, .35, 1.2);
		return (.7 + e.species.temperament.laziness * 1.1 + (t ? 1.1 : 0)) * n;
	},
	enter(e) {
		e.startActivity("nod-off", 5200, {
			priority: 1,
			force: !0
		}), e.state.firstBob = !1, e.state.jerked = !1, e.state.isLateNight = e.bodyClock !== null && (e.bodyClock >= 23 || e.bodyClock < 5);
	},
	step(e, t, n) {
		let i = o(t / Math.max(1, n), 0, 1);
		if (i < .28) e.setSquashTarget(1 - i / .28 * .1);
		else if (i < .42) e.state.firstBob || (e.state.firstBob = !0, e.setSquashTarget(1), e.impulseSquash(.7));
		else if (i < .7) {
			let t = (i - .42) / .28;
			e.setSquashTarget(1 - t * .18);
		} else if (i < .86) e.state.jerked || (e.state.jerked = !0, e.setSquashTarget(1), e.impulseSquash(1.9), e.impulseHop(-95), e.emitEmote(e.state.isLateNight ? "lateNight" : "nodOff", "#588976"));
		else if (i < .98) {
			let t = (i - .86) / .12;
			e.setSquashTarget(1 - t * .1);
		} else e.startActivity("sleep", r(16e3, 26e3), {
			priority: 1,
			force: !0
		});
	},
	resolveVisual(e, t, n) {
		let r = o(t / Math.max(1, n), 0, 1);
		return r < .1 ? {
			pose: "loaf",
			breath: Math.sin(e.now / 820) * .02
		} : r < .28 ? {
			pose: "dozy",
			breath: Math.sin(e.now / 900) * .026
		} : r < .42 ? {
			pose: "loaf",
			breath: Math.sin(e.now / 760) * .02
		} : r < .58 ? {
			pose: "dozy",
			breath: Math.sin(e.now / 960) * .028
		} : r < .7 ? {
			pose: "sleep",
			breath: Math.sin(e.now / 1e3) * .03
		} : r < .85 ? { pose: "alert" } : {
			pose: "dozy",
			breath: Math.sin(e.now / 950) * .028
		};
	}
}), D = i({
	id: "belly-trap",
	label: "翻肚皮",
	activity: "belly-trap",
	tempo: "restful",
	relieves: { social: .2 },
	refractoryMs: 8e4,
	weight(e) {
		let t = .35 + e.species.temperament.aloofness * .35;
		return e.mood.affection < t ? 0 : .35 + e.mood.affection * .35;
	},
	enter(e) {
		e.startActivity("belly-trap", r(9e3, 15e3), {
			priority: 1,
			force: !0
		}), e.state.rolled = !1, e.state.gotUp = !1, e.setSquashTarget(.84);
	},
	step(e, t, n) {
		let r = Math.min(650, n * .14), i = Math.min(700, n * .14);
		t >= r && !e.state.rolled ? (e.state.rolled = !0, e.setSquashTarget(.95), e.impulseSquash(-1.35), e.emitEmote("belly", "#e07569")) : t >= n - i && !e.state.gotUp && (e.state.gotUp = !0, e.setSquashTarget(1), e.impulseSquash(1.2));
	},
	resolveVisual(e, t, n) {
		let r = Math.min(650, n * .14), i = Math.min(700, n * .14);
		if (t < r) return {
			pose: "loaf",
			shakeX: Math.sin(t / Math.max(1, r) * Math.PI) * 1.4
		};
		if (t >= n - i) return {
			pose: "sit",
			breath: Math.sin(e.now / 520) * .018
		};
		let a = t - r, o = 5600 / e.speed;
		if (a % o / o < .55) {
			let t = [
				"belly",
				"belly2",
				"belly",
				"belly3"
			];
			return {
				pose: t[Math.floor(a / (580 / e.speed)) % t.length],
				breath: Math.sin(e.now / 620) * .024
			};
		}
		return {
			pose: "belly3",
			breath: Math.sin(e.now / 740) * .028
		};
	}
}), le = i({
	id: "wander",
	label: "闲逛巡逻",
	activity: "wander",
	tempo: "active",
	relieves: { boredom: .12 },
	refractoryMs: 22e3,
	weight(e) {
		return .75 + (1 - e.species.temperament.laziness) * .6;
	},
	enter(e) {
		let n = e.layout.platforms.filter((t) => t.id !== e.currentSurface.id);
		if (n.length > 0 && Math.random() < .2) {
			let i = t(n), a = r(i.left + 14, Math.max(i.left + 14, i.right - 14));
			e.scheduleJump(i, a);
			return;
		}
		let i = e.currentSurface.right - e.currentSurface.left;
		if (i < 48) {
			e.startActivity("sit", r(5500, 9500), { force: !0 });
			return;
		}
		let a = Math.random() < .5 ? -1 : 1, s = r(65, Math.min(240, i * .65)), c = e.pos.x + a * s;
		(c < e.currentSurface.left || c > e.currentSurface.right) && (c = o(e.pos.x - a * s, e.currentSurface.left, e.currentSurface.right)), e.startActivity("wander", 4600, { force: !0 }), e.state.destX = c;
	},
	step(e) {
		let t = e.state.destX;
		if (t == null) {
			e.endActivity("rest", r(6e3, 11e3));
			return;
		}
		let n = t - e.pos.x;
		Math.abs(n) < 6 ? e.endActivity(Math.random() < .45 ? "sit" : "rest", r(6e3, 12e3)) : (e.setFacing(n > 0 ? 1 : -1), e.walkStep(e.species.personality.walkSpeed) && e.endActivity("sit", r(5e3, 9e3)));
	}
}), ue = i({
	id: "stretch",
	label: "伸懒腰",
	activity: "stretch",
	refractoryMs: 7e4,
	weight(e) {
		let t = e.bodyClock !== null && e.bodyClock >= 6 && e.bodyClock <= 10;
		return .35 + e.species.temperament.laziness * .3 + (t ? .35 : 0);
	},
	enter(e) {
		e.startActivity("stretch", r(2500, 3200), { force: !0 }), e.state.rebounded = !1;
	},
	step(e, t, n) {
		let r = o(t / Math.max(1, n), 0, 1);
		if (r < .2) e.setSquashTarget(1 - r / .2 * .16);
		else if (r < .78) {
			let t = (r - .2) / .58;
			e.setSquashTarget(.84 - Math.sin(t * Math.PI) * .14);
		} else e.state.rebounded || (e.state.rebounded = !0, e.setSquashTarget(1), e.impulseSquash(1.7), e.emitRawEmote("呼~", "#588976"));
	},
	resolveVisual(e, t, n) {
		let r = o(t / Math.max(1, n), 0, 1);
		return r < .2 ? { pose: "crouch" } : r < .78 ? {
			pose: "stretch",
			shakeX: r > .42 && r < .66 ? Math.sin(e.now / 26) * .9 : 0
		} : {
			pose: "happy",
			breath: Math.sin(e.now / 360) * .02
		};
	}
}), de = i({
	id: "shake-off",
	label: "甩毛抖身",
	activity: "shake-off",
	relieves: { grooming: .2 },
	refractoryMs: 7e4,
	weight(e) {
		return e.mood.energy < .25 ? 0 : .28 + e.species.temperament.pride * .2;
	},
	enter(e) {
		e.startActivity("shake-off", 1420, {
			priority: 2,
			force: !0
		}), e.state.shook = !1, e.state.burst2 = !1, e.state.finished = !1, e.setSquashTarget(.84);
	},
	step(e, t) {
		t >= 220 && !e.state.shook ? (e.state.shook = !0, e.setSquashTarget(1.08), e.impulseSquash(1.2), e.emitDust(.95)) : t >= 640 && !e.state.burst2 ? (e.state.burst2 = !0, e.impulseSquash(-.9), e.emitDust(.75)) : t >= 1040 && !e.state.finished && (e.state.finished = !0, e.setSquashTarget(1), e.impulseSquash(1.5), e.emitDust(.45), e.emitRawEmote("✦ 抖抖~", "#e5a93c"));
	},
	resolveVisual(e, t) {
		if (t < 220) return { pose: "crouch" };
		if (t < 1040) {
			let n = o((t - 220) / 820, 0, 1), r = Math.sin(n * Math.PI), i = [
				"shake1",
				"shake2",
				"shake3"
			], a = 54 / e.speed;
			return {
				pose: i[Math.floor((t - 220) / a) % i.length],
				shakeX: Math.sin(e.now / 14) * (1.8 + r * 1.9)
			};
		}
		return {
			pose: "happy",
			breath: Math.sin(e.now / 300) * .02
		};
	}
}), fe = i({
	id: "scratch-ear",
	label: "后脚挠耳",
	activity: "scratch-ear",
	relieves: { grooming: .25 },
	refractoryMs: 6e4,
	weight(e) {
		return .3 + e.species.temperament.laziness * .25;
	},
	enter(e) {
		e.startActivity("scratch-ear", r(1900, 2600), {
			priority: 1,
			force: !0
		}), e.state.nextTickAt = e.now + 240, e.emitRawEmote("挠挠~", "#588976");
	},
	step(e, t, n) {
		e.now >= (e.state.nextTickAt || 0) && t < n - 250 && (e.state.nextTickAt = e.now + 280, e.impulseSquash(-.45));
	},
	resolveVisual(e, t, n) {
		let r = o(t / Math.max(1, n), 0, 1);
		if (r < .12) return { pose: "sit" };
		if (r > .88) return {
			pose: "happy",
			breath: Math.sin(e.now / 420) * .02
		};
		let i = [
			"scratch1",
			"scratch3",
			"scratch2",
			"scratch3"
		];
		return {
			pose: i[Math.floor(e.now / (115 / e.speed)) % i.length],
			shakeX: Math.sin(e.now / 36) * .8
		};
	}
}), pe = i({
	id: "seek-attention",
	label: "求关注",
	activity: "seek-attention",
	relieves: { social: .3 },
	weight(e) {
		if (e.quietMs < 14e3 || e.pointer.x == null) return 0;
		let t = 1 - e.species.temperament.aloofness * .6 + e.mood.affection * .7;
		return o(t * .55, .08, .9);
	},
	enter(e) {
		e.startActivity("seek-attention", 4200, { force: !0 });
		let t = o(e.pointer.x ?? e.pos.x, e.currentSurface.left, e.currentSurface.right), n = e.species.temperament.aloofness > .6 ? t > e.pos.x ? -55 : 55 : 0;
		e.state.targetX = o(t + n, e.currentSurface.left, e.currentSurface.right), e.state.arrived = !1;
	},
	step(e) {
		let t = e.state.targetX - e.pos.x;
		!e.state.arrived && Math.abs(t) > 14 && (e.setFacing(t > 0 ? 1 : -1), !e.walkStep(e.species.personality.walkSpeed)) || e.state.arrived || (e.state.arrived = !0, e.impulseSquash(1.3), e.emitEmote("attention", "#e07569"));
	},
	resolveVisual(e) {
		return e.state.arrived ? {
			pose: "sit",
			breath: Math.sin(e.now / 650) * .018
		} : { pose: b[Math.floor(e.now / (115 / e.speed)) % b.length] };
	}
}), me = i({
	id: "yawn",
	label: "打大哈欠",
	activity: "yawn",
	tempo: "restful",
	refractoryMs: 75e3,
	weight(e) {
		let t = e.bodyClock !== null && (e.bodyClock >= 22 || e.bodyClock <= 9);
		return .28 + e.species.temperament.laziness * .35 + (t ? .22 : 0);
	},
	enter(e) {
		e.startActivity("yawn", r(3600, 4400), {
			priority: 1,
			force: !0
		}), e.state.peaked = !1, e.state.closed = !1;
	},
	step(e, t, n) {
		let r = o(t / Math.max(1, n), 0, 1);
		if (r < .14) e.setSquashTarget(.96);
		else if (r < .3) {
			let t = (r - .14) / .16;
			e.setSquashTarget(.96 + t * .14);
		} else r < .68 ? (e.setSquashTarget(1.1), e.state.peaked || (e.state.peaked = !0, e.impulseSquash(.6), e.playSound("yawn"), e.emitRawEmote("哈——欠", "#7b8c82"))) : r < .84 ? e.setSquashTarget(.94) : e.state.closed || (e.state.closed = !0, e.setSquashTarget(1), e.impulseSquash(.7));
	},
	resolveVisual(e, t, n) {
		let r = o(t / Math.max(1, n), 0, 1);
		return r < .14 ? {
			pose: "sit",
			breath: Math.sin(e.now / 520) * .015
		} : r < .3 ? { pose: "yawn1" } : r < .68 ? {
			pose: "yawn2",
			shakeX: r > .38 && r < .62 ? Math.sin(e.now / 32) * .75 : 0
		} : r < .84 ? { pose: "yawn1" } : {
			pose: "dozy",
			breath: Math.sin(e.now / 650) * .022
		};
	}
}), he = i({
	id: "sunbathe",
	label: "晒猫饼",
	activity: "sunbathe",
	tempo: "restful",
	refractoryMs: 12e4,
	weight(e) {
		let t = e.hour !== null && e.hour >= 9 && e.hour <= 16;
		return .25 + e.species.temperament.laziness * .4 + (t ? .3 : 0);
	},
	enter(e) {
		e.startActivity("sunbathe", r(26e3, 4e4), {
			priority: 1,
			force: !0
		}), e.state.nextSparkleAt = e.now + 1100, e.state.woke = !1;
	},
	step(e, t, n) {
		let i = Math.min(650, n * .14), a = Math.min(800, n * .14);
		t < i ? e.setSquashTarget(1 - t / Math.max(1, i) * .14) : t < n - a ? (e.setSquashTarget(.86), e.now >= (e.state.nextSparkleAt || 0) && (e.state.nextSparkleAt = e.now + r(5500, 9500) / e.speed, e.emitRawEmote("☀ ✦", "#e5a93c"))) : e.state.woke || (e.state.woke = !0, e.setSquashTarget(1), e.impulseSquash(.8));
	},
	resolveVisual(e, t, n) {
		let r = Math.min(650, n * .14), i = Math.min(800, n * .14);
		if (t < r) return {
			pose: "loaf",
			breath: Math.sin(e.now / 650) * .02
		};
		if (t < n - i) {
			let n = t - r, i = 6e3 / e.speed, a = n % i / i, o = "sunbathe1";
			return a >= .56 && a < .63 ? o = "sunbathe3" : a >= .63 && a < .71 ? o = "sunbathe2" : a >= .71 && a < .8 ? o = "sunbathe4" : a >= .8 && a < .88 ? o = "sunbathe2" : a >= .88 && a < .95 && (o = "sunbathe3"), {
				pose: o,
				breath: Math.sin(e.now / 1050) * .032
			};
		}
		return t < n - i * .4 ? {
			pose: "dozy",
			breath: Math.sin(e.now / 680) * .02
		} : {
			pose: "loaf",
			breath: Math.sin(e.now / 650) * .018
		};
	}
}), ge = i({
	id: "sneeze",
	label: "打喷嚏",
	activity: "sneeze",
	refractoryMs: 15e4,
	weight(e) {
		return .22 + e.species.temperament.chaos * .22;
	},
	enter(e) {
		e.startActivity("sneeze", 3600, {
			priority: 2,
			force: !0
		}), e.state.inhale2 = !1, e.state.sneezed = !1, e.state.recovered = !1, e.setSquashTarget(1.08), e.emitRawEmote("啊…", "#6b7a72");
	},
	step(e, t) {
		t >= 900 && !e.state.inhale2 ? (e.state.inhale2 = !0, e.setSquashTarget(1.16), e.emitRawEmote("啊…啊…", "#6b7a72")) : t >= 1800 && !e.state.sneezed ? (e.state.sneezed = !0, e.setSquashTarget(.84), e.impulseSquash(-2.2), e.impulseHop(-165), e.emitDust(1), e.playSound("sneeze"), e.emitRawEmote("阿嚏!", "#d96b43")) : t >= 2600 && !e.state.recovered && (e.state.recovered = !0, e.setSquashTarget(1), e.impulseSquash(.7), e.emitRawEmote("吸溜…", "#588976"));
	},
	resolveVisual(e, t) {
		return t < 900 ? {
			pose: "sneeze1",
			shakeX: Math.sin(e.now / 54) * .5
		} : t < 1800 ? {
			pose: "sneeze2",
			shakeX: Math.sin(e.now / 32) * 1.15
		} : t < 2600 ? {
			pose: "sneeze3",
			shakeX: +Math.sin(e.now / 26)
		} : {
			pose: "sit",
			breath: Math.sin(e.now / 520) * .016
		};
	}
}), _e = i({
	id: "curl-ball",
	label: "蜷成毛球",
	activity: "curl-ball",
	tempo: "restful",
	refractoryMs: 12e4,
	weight(e) {
		let t = e.bodyClock !== null && (e.bodyClock >= 20 || e.bodyClock <= 8), n = o(1.6 - e.mood.energy * 1.3, .25, 1.2);
		return (.24 + e.species.temperament.laziness * .45 + (t ? .28 : 0)) * n;
	},
	enter(e) {
		e.startActivity("curl-ball", r(18e4, 36e4), {
			priority: 1,
			force: !0
		}), e.state.nextNoteAt = e.now + 2400, e.state.unrolled = !1;
	},
	step(e, t, n) {
		let i = Math.min(720, n * .14), a = Math.min(850, n * .14);
		t < i ? e.setSquashTarget(1 - t / Math.max(1, i) * .08) : t < n - a ? (e.setSquashTarget(.92), e.now >= (e.state.nextNoteAt || 0) && (e.state.nextNoteAt = e.now + r(18e3, 32e3) / e.speed, e.emitRawEmote(Math.random() < .5 ? "呼噜…" : "zzZ", "#7b8c82"))) : e.state.unrolled || (e.state.unrolled = !0, e.setSquashTarget(1), e.impulseSquash(.75));
	},
	resolveVisual(e, t, n) {
		let r = Math.min(720, n * .14), i = Math.min(850, n * .14);
		if (t < r) return {
			pose: "loaf",
			breath: Math.sin(e.now / 620) * .018
		};
		if (t < n - i) {
			let n = t - r, i = 7800 / e.speed, a = n % i / i, o = "curl1";
			return a >= .42 && a < .58 ? o = "curl2" : a >= .72 && a < .88 && (o = "curl3"), {
				pose: o,
				breath: Math.sin(e.now / 1200) * .036
			};
		}
		return {
			pose: "dozy",
			breath: Math.sin(e.now / 680) * .02
		};
	}
}), ve = i({
	id: "sit",
	label: "端坐发呆",
	activity: "sit",
	refractoryMs: 18e3,
	weight: () => .75,
	enter(e) {
		e.startActivity("sit", r(1e4, 18e3), { force: !0 });
	}
}), O = i({
	id: "rest",
	label: "揣手趴着",
	activity: "rest",
	tempo: "restful",
	refractoryMs: 18e3,
	weight(e) {
		return .9 + e.species.temperament.laziness * .7;
	},
	enter(e) {
		e.startActivity("rest", r(12e3, 24e3), { force: !0 });
	}
}), k = [
	x,
	S,
	C,
	w,
	T,
	E,
	D,
	le,
	ue,
	de,
	fe,
	me,
	he,
	ge,
	_e,
	pe,
	ve,
	O
], ye = !1;
function A() {
	if (!ye) {
		ye = !0;
		for (let e of k) n(e);
		oe(m);
		for (let e of u) c(e);
	}
}
// src/style.css?inline
var be = ".pp-stage{pointer-events:none;-webkit-user-select:none;user-select:none;position:fixed;inset:0;overflow:hidden}.pp-stage.is-local{position:absolute}.pp-fx-canvas{pointer-events:none;position:absolute;inset:0}.pp-pet{pointer-events:auto;cursor:grab;touch-action:none;will-change:transform;background:0 0;border:0;border-radius:10px;margin:0;padding:0;position:absolute;top:0;left:0}.pp-pet:active{cursor:grabbing}.pp-pet:focus-visible{outline-offset:2px;outline:2px solid #22604a}.pp-body{transform-origin:50% 100%;will-change:transform;width:100%;height:100%;position:relative}.pp-body canvas{image-rendering:pixelated;pointer-events:none;display:block;position:absolute}.pp-shadow{pointer-events:none;transform-origin:50%;will-change:transform, opacity;background:#1e2a2238;border-radius:50%;width:68px;height:7px;position:absolute;bottom:-2px;left:50%}.pp-prop{pointer-events:auto;transform-origin:50% 80%;will-change:transform;cursor:pointer;touch-action:none;position:absolute;top:0;left:0}.pp-prop.is-draggable{cursor:grab}.pp-prop.is-draggable:active{cursor:grabbing}.pp-prop img{width:100%;height:100%;image-rendering:pixelated;pointer-events:none;display:block}.pp-menu{pointer-events:auto;color:#22352c;background:#fffdf6;border:2px solid #2c4338;border-radius:10px;width:196px;padding:10px;font:12px/1.4 PingFang SC,system-ui,sans-serif;position:fixed;box-shadow:0 4px #c2cdb8,0 12px 28px #182a2224}.pp-profile{justify-content:space-between;align-items:center;gap:8px;display:flex}.pp-profile strong{color:#22352c;padding:0 2px;font-size:13px;display:block}.pp-hearts{flex:none;align-items:center;gap:2px;display:inline-flex}.pp-heart{image-rendering:pixelated;display:block}.pp-menu-grid{grid-template-columns:1fr 1fr;gap:6px;display:grid}.pp-menu-sep{background:#e7eee2;height:2px;margin:8px 0}.pp-menu-btn{color:#22352c;cursor:pointer;background:#fff;border:2px solid #2c4338;border-radius:7px;padding:5px 7px;font:600 12px/1.2 inherit;transition:transform 80ms,box-shadow 80ms,background-color .12s;box-shadow:0 2px #c2cdb8}.pp-menu-btn:hover{background:#eff4ee}.pp-menu-btn:active{transform:translateY(1px);box-shadow:0 1px #c2cdb8}", j = "pixel-pet-styles";
function xe() {
	if (typeof document > "u" || document.getElementById("pixel-pet-styles")) return;
	let e = document.createElement("style");
	e.id = j, e.textContent = be, (document.head ?? document.documentElement).appendChild(e);
}
// src/core/fences.ts
function Se(e, t, n, r, i, a, o) {
	let s = t.y, c = Math.max(0, n), l = Math.min(e.viewportWidth, r), u = Math.max(e.minY, s), d = Math.min(e.viewportHeight, i);
	if (l - c < 2 * a || d - u < o || e.fences?.some((e) => c < e.right && l > e.left && u < e.bottom && d > e.top)) return;
	let f = s >= e.minY && s <= e.viewportHeight - 14 && t.left <= t.right, p = {
		...e.floor,
		id: t.id + ":floor",
		y: d,
		left: c + a,
		right: l - a
	}, m = {
		roomId: t.id,
		viewportWidth: e.viewportWidth,
		viewportHeight: e.viewportHeight,
		minX: p.left,
		maxX: p.right,
		minY: u + o,
		platforms: [],
		allSurfaces: [p],
		floor: p
	}, h = {
		id: t.id,
		left: c,
		right: l,
		top: u,
		bottom: d,
		roof: t,
		interior: m
	};
	(e.fences ??= []).push(h), f && e.platforms.push(t);
}
function M(e, t, n, r = 0) {
	let i = n - r * .5;
	return e.fences?.find((e) => t > e.left && t < e.right && i > e.top && i < e.bottom);
}
function Ce(e, t, n, r, i) {
	if (!e.fences?.length) return e;
	if (i) {
		let t = e.fences.find((e) => e.interior.allSurfaces.some((e) => e.id === i));
		return t ? t.interior : e;
	}
	return M(e, t, n, r)?.interior ?? e;
}
function we(e, t) {
	e.x = o(e.x, t.minX, t.maxX), e.y = o(e.y, t.minY, t.floor.y);
}
function Te(e, t, n, r) {
	let i = M(e, t.x, t.y, r);
	if (i) return t.x = o(t.x, i.left + n, i.right - n), t.y = o(t.y, i.top + r, i.bottom), i;
	De(e, t, n, r);
}
function N(e, t, n, r, i) {
	return i !== void 0 && t.left < 2 * n || e.some((e) => e !== t && e.right <= t.left && t.left - e.right < 2 * n && e.top < t.bottom + r && t.top < e.bottom + r);
}
function Ee(e, t, n, r, i) {
	return i !== void 0 && i - t.right < 2 * n || e.some((e) => e !== t && e.left >= t.right && e.left - t.right < 2 * n && e.top < t.bottom + r && t.top < e.bottom + r);
}
function P(e, t, n, r, i, a, o) {
	return !(n <= t.left - i || n >= t.right + i || r <= t.top || r >= t.bottom + a || !N(e, t, i, a, o) && r - t.top + n < t.left || !Ee(e, t, i, a, o) && r - t.top + t.right < n);
}
function F(e, t, n, r, i, a, o, s) {
	let c = r - t, l = i - n, u;
	for (let r of e) {
		let i = r.left - a, d = r.right + a, f = r.top, p = r.bottom + o, m = N(e, r, a, o, s), h = Ee(e, r, a, o, s), g = -1e400, _ = 1e400, ee = "top";
		function v(e, t, n) {
			t === 0 ? e <= 0 && (_ = -1e400) : t < 0 ? _ = Math.min(_, -e / t) : -e / t > g && (g = -e / t, ee = n);
		}
		if (v(n - f, l, "top"), v(p - n, -l, "bottom"), v(t - i, c, "left"), v(d - t, -c, "right"), m || v(t - r.left + n - f, c + l, "left"), h || v(r.right - t + n - f, l - c, "right"), g >= -1e-8 && g <= 1 && g < _ && (!u || g < u.t)) {
			let e = Math.max(0, g);
			u = {
				fence: r,
				face: ee,
				t: e,
				x: t + c * e,
				y: n + l * e
			};
		}
	}
	return u;
}
function De(e, t, n, r) {
	let i = e.fences;
	if (!i?.length) return;
	let a = Math.max(n, e.viewportWidth - n), s = (t) => t.x >= n && t.x <= a && t.y >= e.minY && t.y <= e.viewportHeight, c = (t) => i.every((a) => !P(i, a, t.x, t.y, n, r, e.viewportWidth)), l = (e) => Math.abs(e.x - t.x) + Math.abs(e.y - t.y);
	for (let u = 0; u < 4; u++) {
		let u = i.filter((a) => P(i, a, t.x, t.y, n, r, e.viewportWidth));
		if (!u.length) return;
		let d = [];
		for (let e of u) d.push({
			x: o(t.x, n, a),
			y: e.top
		}, {
			x: e.left - n,
			y: t.y
		}, {
			x: e.right + n,
			y: t.y
		}, {
			x: o(t.x, n, a),
			y: e.bottom + r
		});
		let f = d.filter(s), p = f.filter(c), m = (p.length ? p : f).sort((e, t) => l(e) - l(t))[0];
		if (m) {
			if (Object.assign(t, m), p.length) return;
		} else {
			t.x = o(t.x, n, a), t.y = Math.max(e.minY, Math.min(...u.map((e) => e.top)));
			return;
		}
	}
}
function I(e, t, n) {
	let r = e.fences?.filter((n) => t.y > n.top && t.y < n.bottom + e.bodyHeight);
	if (!r?.length) return n;
	let i = [o(n, t.left, t.right)];
	for (let t of r) i.push(t.left - e.minX, t.right + e.minX);
	return i.filter((n) => n >= t.left && n <= t.right && r.every((t) => n <= t.left - e.minX || n >= t.right + e.minX)).sort((e, t) => Math.abs(e - n) - Math.abs(t - n))[0];
}
// src/render/posture.ts
var Oe = /^(loaf|dozy|sleep|curl|sunbathe|belly|dizzy|stretch)/, L = /^(sit|groom|scratch|yawn|sneeze[12]|sulk|boxPeek|bipedal)/, ke = {
	lying: 0,
	seated: 1,
	standing: 2
};
function Ae(e, t) {
	let n = t?.[e]?.posture;
	return n ? ke[n] : Oe.test(e) ? 0 : L.test(e) ? 1 : 2;
}
// src/render/spine-rig.ts
var je = Object.freeze({
	breathHz: .36,
	breathAmp: .8,
	gait: 0,
	gallop: 0,
	phase: 0,
	arch: 0,
	touchX: null
}), R = Math.PI * 2, Me = .62, Ne = 2;
function Pe(e, t, n) {
	let r = Math.max(0, Math.min(1, (n - e) / (t - e)));
	return r * r * (3 - 2 * r);
}
function Fe(e, t, n) {
	let r = (e - t) / n;
	return Math.exp(-r * r);
}
var Ie = class {
	breathPhase = Math.random() * R;
	bounce = 0;
	bounceVel = 0;
	touch = 0;
	touchX = 0;
	arch = 0;
	gait = 0;
	gallop = 0;
	phase = 0;
	breathAmp = 0;
	quantized = [];
	reset() {
		this.bounce = 0, this.bounceVel = 0, this.touch = 0, this.arch = 0, this.quantized = [];
	}
	step(e, t, n = 0) {
		let r = Math.max(0, Math.min(e, .05)), i = (e) => 1 - Math.exp(-r * e);
		this.breathPhase = (this.breathPhase + r * R * Math.max(.05, t.breathHz)) % R, this.breathAmp += (t.breathAmp - this.breathAmp) * i(4), this.gait += (t.gait - this.gait) * i(10), this.gallop += (t.gallop - this.gallop) * i(10), this.arch += (t.arch - this.arch) * i(9), this.phase = t.phase, t.touchX === null ? this.touch += (0 - this.touch) * i(5) : (this.touchX += (t.touchX - this.touchX) * (this.touch < .05 ? 1 : i(18)), this.touch += (1 - this.touch) * i(9)), this.bounceVel += Math.max(-34, Math.min(34, n * .26));
		let a = r > .02 ? 2 : 1, o = r / a;
		for (let e = 0; e < a; e++) this.bounceVel += (-150 * this.bounce - 13 * this.bounceVel) * o, this.bounce += this.bounceVel * o;
		this.bounce = Math.max(-1.6, Math.min(1.6, this.bounce));
	}
	lift(e, t) {
		let n = this.breathAmp * (.5 - .5 * Math.cos(this.breathPhase)) * (1 - Pe(.42, .9, e));
		n += this.gait * .95 * Math.sin(R * 2 * this.phase - Math.PI * 1.15 * e);
		let r = Math.cos(R * (this.phase - .625));
		return r > 0 && (n += this.gallop * 1.75 * r * Fe(e, .5, .42)), n += this.arch * Fe(e, .5, .44), n += this.bounce * Fe(e, .5, .55), n += this.touch * 1.3 * Fe(t, this.touchX, 2.6), n;
	}
	warp(e) {
		let t = e.top.length;
		this.quantized.length !== t && (this.quantized = Array(t).fill(0));
		let n = Array(t);
		for (let r = 0; r < t; r++) {
			let i = t > 1 ? r / (t - 1) : .5, a = this.lift(i, e.x + r);
			Math.abs(a - this.quantized[r]) > Me && (this.quantized[r] = Math.round(a));
			let o = e.canLower[r] ? -1 : 0;
			n[r] = Math.max(o, Math.min(Ne, this.quantized[r]));
		}
		let r = (t) => e.top[t] - n[t];
		for (let i = 0; i < 2; i++) {
			for (let i = 1; i < t; i++) r(i) < r(i - 1) - 1 ? n[i] = e.top[i] - (r(i - 1) - 1) : r(i - 1) < r(i) - 1 && (n[i - 1] = e.top[i - 1] - (r(i) - 1));
			for (let i = t - 2; i >= 0; i--) r(i) < r(i + 1) - 1 ? n[i] = e.top[i] - (r(i + 1) - 1) : r(i + 1) < r(i) - 1 && (n[i + 1] = e.top[i + 1] - (r(i) - 1));
		}
		return {
			offsets: n,
			key: n.join(",")
		};
	}
};
// src/core/activity-visuals.ts
function Le(e, t, n) {
	return e[Math.floor(t / n) % e.length];
}
var z = () => ({
	pose: "happy",
	breath: 0,
	shakeX: 0
}), B = () => ({
	pose: "swat",
	breath: 0,
	shakeX: 0
}), V = (e) => ({
	pose: e.stridePose,
	breath: 0,
	shakeX: 0
}), Re = [
	"belly",
	"belly2",
	"belly",
	"belly3"
], ze = [
	"eat",
	"crouch",
	"happy"
], Be = (e) => {
	if (e.blinkFrame("sit")) return {
		pose: "blink",
		breath: e.breath,
		shakeX: 0
	};
	let t = 4200 / e.speed, n = e.now % t / t, r = "sit";
	return n >= .52 && n < .6 ? r = "sitSway" : n >= .6 && n < .68 ? r = "sitSway2" : n >= .68 && n < .78 ? r = "sitSway3" : n >= .78 && n < .86 ? r = "sitSway2" : n >= .86 && n < .94 && (r = "sitSway"), {
		pose: r,
		breath: e.breath,
		shakeX: 0
	};
}, H = (e) => {
	if (e.blinkFrame("loaf")) return {
		pose: "dozy",
		breath: e.breath,
		shakeX: 0
	};
	let t = 4600 / e.speed, n = e.now % t / t, r = "loaf";
	return n >= .44 && n < .53 ? r = "loafSway2" : n >= .53 && n < .63 ? r = "loafSway" : n >= .63 && n < .72 ? r = "loafSway2" : n >= .72 && n < .82 ? r = "loaf" : n >= .82 && n < .92 && (r = "loafSway3"), {
		pose: r,
		breath: e.breath,
		shakeX: 0
	};
}, U = {
	rest: H,
	sit: Be,
	"seek-attention": Be,
	"idle-stand": (e) => ({
		pose: e.blinkFrame("stand") ? "blink" : "stand",
		breath: e.breath,
		shakeX: 0
	}),
	sleep: (e) => ({
		pose: "sleep",
		breath: Math.sin(e.now / 1050) * .042,
		shakeX: 0
	}),
	purr(e) {
		let t = Math.sin(e.now / 360) * .028;
		return e.purrPosture === "loaf" && e.hasLiveEyes("loaf") ? {
			pose: "loaf",
			breath: t,
			shakeX: 0,
			lid: .92
		} : e.purrPosture === "sit" && e.hasLiveEyes("sit") ? {
			pose: "sit",
			breath: t,
			shakeX: 0,
			lid: .92
		} : {
			pose: "happy",
			breath: t,
			shakeX: 0
		};
	},
	"belly-trap": (e) => ({
		pose: Le(Re, e.now, 560 / e.speed),
		breath: Math.sin(e.now / 620) * .025,
		shakeX: 0
	}),
	boing: z,
	celebrate: z,
	"happy-spin": z,
	"peer-greet": (e) => ({
		pose: e.state.swat ? "swat" : "happy",
		breath: 0,
		shakeX: 0
	}),
	angry: (e) => ({
		pose: "angry",
		breath: 0,
		shakeX: Math.sin(e.now / 20) * 1.8
	}),
	sulk: (e) => ({
		pose: "sulk",
		breath: e.breath * .6,
		shakeX: 0
	}),
	dizzy: (e) => ({
		pose: "dizzy",
		breath: 0,
		shakeX: Math.sin(e.now / 45) * 1.1
	}),
	bonk: (e) => ({
		pose: "dizzy",
		breath: 0,
		shakeX: Math.sin(e.now / 18) * 2.4
	}),
	startle: () => ({
		pose: "alert",
		breath: 0,
		shakeX: 0
	}),
	stretch: () => ({
		pose: "stretch",
		breath: 0,
		shakeX: 0
	}),
	wander: V,
	"chase-prop": (e) => e.bipedal ? {
		pose: Math.floor(e.now / (80 / e.speed)) % 2 == 0 ? "bipedal1" : "bipedal2",
		breath: 0,
		shakeX: 0
	} : V(e),
	"crouch-prop": (e) => e.teaseSwat ? B(e) : {
		pose: "crouch",
		breath: 0,
		shakeX: Math.sin(e.now / 46) * 1.5
	},
	"bat-prop": B,
	"swat-prop": B,
	"push-prop": (e) => e.elapsedMs < 540 / e.speed ? {
		pose: "sit",
		breath: Math.sin(e.now / 520) * .015,
		shakeX: 0
	} : B(e),
	"eat-prop": (e) => ({
		pose: Le(ze, e.now, 155 / e.speed),
		breath: 0,
		shakeX: 0
	}),
	"box-hide": (e) => {
		let t = 2600 / e.speed, n = e.elapsedMs % t / t;
		return {
			pose: "boxPeek",
			breath: n < .3 ? -.1 : Math.sin(e.now / 540) * .025,
			shakeX: n > .45 && n < .65 ? Math.sin(e.now / 90) * .9 : 0
		};
	}
};
function W(e, t) {
	return (Object.prototype.hasOwnProperty.call(U, e) ? U[e] : H)(t);
}
// src/core/rhythm.ts
function G(e, t, n) {
	let r = Math.abs((e % 24 + 24) % 24 - t);
	return r > 12 && (r = 24 - r), Math.exp(-(r * r) / (2 * n * n));
}
function K(e) {
	let t = .62 + .52 * G(e, 7, 1.8) + .58 * G(e, 19.5, 2.2) - .34 * G(e, 2.5, 2.4) - .2 * G(e, 13.5, 1.8);
	return o(t, .25, 1.25);
}
function q(e) {
	let t = .62 + .5 * G(e, 10, 2.5) + .45 * G(e, 16.5, 2.5) - .36 * G(e, 2.5, 2.6);
	return o(t, .25, 1.25);
}
function J(e) {
	return q(e + 12);
}
var Ve = .8;
function He(e) {
	let t, n = 0;
	return e === "diurnal" ? t = q : e === "nocturnal" ? (t = J, n = 12) : e && typeof e == "object" ? (t = e.activity, n = e.bodyClockOffset ?? 0) : t = K, {
		level: (e) => e === null ? Ve : o(t(e), .1, 1.5),
		bodyClock: (e) => e === null ? null : ((e + n) % 24 + 24) % 24
	};
}
// src/core/drives.ts
var Y = [
	"hunger",
	"boredom",
	"grooming",
	"social"
], Ue = {
	hunger: 840,
	boredom: 240,
	grooming: 360,
	social: 420
};
function X(e) {
	return e === null ? .8 : K(e);
}
function Z(e) {
	return 6 * o(e, 0, 1) ** 2.3;
}
var We = .5, Ge = class {
	mood;
	metabolism;
	everFed = !1;
	fillSeconds = Ue;
	constructor(e, t = 1) {
		this.mood = e, this.metabolism = Math.max(0, t);
	}
	configure(e) {
		this.fillSeconds = e;
	}
	step(e, t) {
		let { mood: n } = this, r = this.fillSeconds, i = t.tags ?? y(t.activity), a = i.has("asleep"), s = i.has("play"), c = this.metabolism * e;
		if (c > 0) {
			let i = this.everFed || t.foodAvailable ? 1 : We, l = n.hunger + c / r.hunger * (a ? .4 : s ? 1.5 : 1);
			if (n.hunger = o(Math.min(l, Math.max(i, n.hunger)), 0, 1), n.grooming = o(n.grooming + c / r.grooming * (a ? .3 : 1), 0, 1), s) n.boredom = o(n.boredom - e * .11, 0, 1);
			else {
				let e = .6 + t.temperament.playfulness * .8;
				n.boredom = o(n.boredom + c / r.boredom * e * (a ? .15 : 1), 0, 1);
			}
			let u = 1.3 - t.temperament.aloofness * .7;
			n.social = t.activity === "sulk" || t.activity === "angry" ? o(n.social - e * .2, 0, 1) : o(n.social + c / r.social * u * (a ? .25 : 1), 0, 1);
		}
		let l = a ? .02 : o(.06 + .16 * t.circadian * n.energy, 0, .35), u = a ? 1.6 : 3.4;
		if (n.arousal = l + (n.arousal - l) * .5 ** (e / u), !a && this.metabolism > 0) {
			let e = n.energy - c / 1560 * (1.35 - t.circadian * .45);
			n.energy = Math.max(Math.min(n.energy, .12), e);
		}
	}
	relieve(e, t) {
		e === "hunger" && t > .2 && (this.everFed = !0), this.mood[e] = o(this.mood[e] - t, 0, 1);
	}
	raise(e, t) {
		this.metabolism <= 0 || (this.mood[e] = o(this.mood[e] + t, 0, 1));
	}
	excite(e) {
		this.mood.arousal = o(this.mood.arousal + e, 0, 1);
	}
	evolveOffline(e) {
		if (this.metabolism <= 0) return;
		let t = Math.max(0, e) / 1e3;
		for (let e of Y) {
			let n = this.mood[e] + t * this.metabolism / (this.fillSeconds[e] * 2.5);
			this.mood[e] = o(n, 0, .85);
		}
		this.mood.arousal = .1;
	}
	mostUrgent(e = .6) {
		let t = null;
		for (let n of Y) {
			let r = this.mood[n];
			r >= e && (!t || r > t.level) && (t = {
				name: n,
				level: r
			});
		}
		return t;
	}
}, Ke = {
	sleep: {
		stretch: 6,
		yawn: 4,
		"shake-off": 1.6
	},
	"curl-ball": {
		stretch: 6,
		yawn: 4
	},
	"nod-off": { yawn: 2 },
	"eat-prop": {
		"curl-ball": 1.8,
		sunbathe: 1.5,
		rest: 1.5
	},
	zoomies: {
		rest: 2,
		sit: 1.5
	},
	"swat-prop": { sit: 1.3 },
	stretch: {
		wander: 2.2,
		"scratch-ear": 1.4,
		"climb-platform": 1.6
	},
	yawn: {
		"nod-off": 2.2,
		stretch: 2.2,
		"curl-ball": 1.6
	},
	sunbathe: {
		stretch: 2.6,
		yawn: 2
	},
	"belly-trap": { stretch: 1.6 },
	dizzy: { "shake-off": 2.4 },
	bonk: { "shake-off": 2.5 },
	fall: { "shake-off": 2.6 },
	held: { "shake-off": 3 },
	purr: {
		"belly-trap": 1.8,
		rest: 1.4
	},
	sneeze: { "shake-off": 1.5 }
}, Q = {
	hunger: 14,
	boredom: 4,
	grooming: 6,
	social: 7
}, qe = [
	"walk1",
	"walk2",
	"walk3",
	"walk4",
	"walk5",
	"walk6"
], Je = [
	"run1",
	"run2",
	"run3",
	"run4"
], Ye = 128, Xe = 72;
function Ze(e) {
	let t = e.grid.width * e.pixelSize / Ye, n = e.grid.height * e.pixelSize / Xe, r = e.metrics ?? {};
	return {
		head: r.head ?? {
			x: Math.round(30 * t),
			y: Math.round(40 * n)
		},
		paw: r.paw ?? {
			x: Math.round(36 * t),
			y: Math.round(34 * n)
		},
		restNose: r.restNose ?? {
			x: Math.round(38 * t),
			y: Math.round(16 * n)
		},
		emoteY: r.emoteY ?? Math.round(66 * n),
		shadowWidth: r.shadowWidth ?? Math.round(68 * t),
		reach: r.reach ?? Math.round(36 * t),
		rumpColumn: r.rumpColumn ?? Math.round(e.grid.width * 19 / 32)
	};
}
function Qe(e, t) {
	if (!t) return e;
	let n = { ...e };
	for (let [e, r] of Object.entries(t)) n[e] = {
		...n[e],
		...r
	};
	return n;
}
var $e = /* @__PURE__ */ new WeakMap();
function et(t) {
	let n = $e.get(t);
	if (n) return n;
	let r = t.gaits?.walk?.length ? t.gaits.walk : qe, i = t.gaits?.run?.length ? t.gaits.run : Je, a = {};
	for (let e of Object.keys(Q)) {
		let n = t.needs?.[e];
		a[e] = (typeof n == "number" && n > 0 ? n : Q[e]) * 60;
	}
	let o = /* @__PURE__ */ new Map(), c = -1, l = (n) => {
		let r = s();
		r !== c && (o = /* @__PURE__ */ new Map(), c = r);
		let i = o.get(n);
		if (!i) {
			let r = t.activities?.[n]?.tags ?? e(t).find((e) => e.activity === n && e.tags)?.tags;
			i = r ? new Set(r) : y(n), o.set(n, i);
		}
		return i;
	}, u = {
		metrics: Ze(t),
		ethogram: Qe(Ke, t.ethogram),
		fillSeconds: a,
		rhythm: He(t.rhythm),
		walkCycle: r,
		runCycle: i,
		stridePoses: /* @__PURE__ */ new Set([...qe, ...r]),
		tagsOf: l,
		visualOf: (e) => t.activities?.[e]?.visual
	};
	return $e.set(t, u), u;
}
// src/core/behavior-selector.ts
var tt = 32e3, nt = 45e3;
function rt() {
	return {
		lastAt: /* @__PURE__ */ new Map(),
		recent: []
	};
}
function it(e, t, n, r = null) {
	e.recent[0]?.activity === t ? e.recent[0].at = n : (e.recent.unshift({
		activity: t,
		at: n,
		spec: r
	}), e.recent.length > 4 && (e.recent.length = 4));
}
function at(e, t, n) {
	let r = Math.max(0, e.weight(t)), i = 1;
	if (e.relieves) for (let n of Y) {
		let r = e.relieves[n];
		r && (i += r * Z(t.mood[n]));
	}
	let a = n.lastAt.get(e.id), o = e.refractoryMs ?? nt, s = a === void 0 ? 1 : 1 - .9 * Math.exp(-Math.max(0, t.now - a) / o), c = et(t.species).ethogram, l = 1;
	for (let r = 0; r < n.recent.length; r++) {
		let i = n.recent[r];
		if (t.now - i.at > tt) break;
		let a = (c[i.activity]?.[e.id] ?? 1) * (i.spec?.leadsTo?.[e.id] ?? 1);
		l *= r === 0 ? a : a ** .6;
	}
	let u = 1;
	return e.tempo === "active" ? u = (.45 + .9 * t.circadian) * (.5 + .7 * t.mood.energy) * (1 + .6 * t.mood.arousal) : e.tempo === "restful" && (u = (1.4 - .6 * t.circadian) * (1.45 - .65 * t.mood.energy) * (1 - .5 * t.mood.arousal)), {
		spec: e,
		base: r,
		need: i,
		novelty: s,
		flow: l,
		tempo: u,
		score: r * i * s * l * Math.max(0, u)
	};
}
function ot(e, t, n) {
	return e.map((e) => at(e, t, n)).filter((e) => e.score > 0);
}
function st(e, t = Math.random) {
	if (e.length === 0) return null;
	let n = e.reduce((e, t) => e + t.score, 0), r = t() * n;
	for (let t of e) if (r -= t.score, r <= 0) return t;
	return e[e.length - 1];
}
function ct(e, t, n) {
	let r = t.reduce((e, t) => e + t.score, 0) || 1, i = [...t].sort((e, t) => t.score - e.score).slice(0, 5).map((e) => ({
		id: e.spec.id,
		label: e.spec.label,
		score: o(e.score / r, 0, 1)
	}));
	return {
		chosenId: e.spec.id,
		chosenLabel: e.spec.label,
		candidates: i,
		urge: n
	};
}
// src/core/bond.ts
var lt = [[.45, "close"], [.75, "devoted"]], ut = class {
	mood;
	onMilestone;
	rate;
	heat = /* @__PURE__ */ new Map();
	constructor(e, t = 1, n) {
		this.mood = e, this.onMilestone = n, this.rate = Math.max(0, t);
	}
	heatLevel(e, t) {
		let n = this.heat.get(e);
		return n ? n.level * .5 ** (Math.max(0, t - n.at) / 75e3) : 0;
	}
	reward(e, t, n, r) {
		if (e <= 0) {
			this.adjust(e);
			return;
		}
		let i = n ?? "misc", a = r ?? (n ? this.mood[n] : .45), s = this.heatLevel(i, t);
		this.heat.set(i, {
			level: Math.min(1, s + .3),
			at: t
		}), this.adjust(e * .25 * this.rate * (.3 + 1.4 * o(a, 0, 1)) * (1 - s) ** 2);
	}
	adjust(e) {
		let t = this.mood.affection, n = o(t + e, 0, 1);
		if (this.mood.affection = n, !(e <= 0)) {
			for (let [e, r] of lt) if (t < e && n >= e) {
				this.onMilestone?.(r);
				break;
			}
		}
	}
}, dt = class {
	host;
	physics;
	particles;
	pointer;
	lastUserAt;
	purrPosture = "stand";
	heldStartedAt = 0;
	recentTaps = [];
	strokeTimestamps = [];
	lastStrokePos = null;
	touchX = null;
	touchAt = -1e400;
	heldSpeed = 0;
	lastDragMoveAt = 0;
	cursorWiggleSamples = [];
	constructor(e, t, n, r) {
		this.host = e, this.physics = t, this.particles = n, this.lastUserAt = r, this.pointer = {
			x: null,
			y: null,
			lastMoveAt: r - 5e3
		};
	}
	irritation(e) {
		let t = 0;
		for (let n of this.recentTaps) e - n < 2300 && t++;
		return o((t - 1) / Math.max(1, this.host.species.personality.annoyanceThreshold - 2), 0, 1);
	}
	touchColumn(e) {
		return this.touchX !== null && e - this.touchAt < 300 ? this.touchX : null;
	}
	track(e, t, n) {
		let r = this.pointer, i = r.x == null || r.y == null ? null : Math.hypot(e - r.x, t - r.y);
		(i === null || i > 4) && (r.x = e, r.y = t, r.lastMoveAt = n, this.lastUserAt = n, i !== null && this.noteCursorMotion(e, t, i), this.maybeCursorPounce(e, t, n));
	}
	noteCursorMotion(e, t, n) {
		let r = this.host.headPoint(), i = Math.hypot(e - r.x, t - r.y);
		if (i > 360) return;
		let a = 1 - i / 420;
		this.host.senses.noticeMotion(o(n / 220, 0, .3) * a), this.host.tags.has("asleep") || this.host.drives.excite(o(n / 2600, 0, .03) * a);
	}
	maybeCursorPounce(e, t, n) {
		let { host: r, physics: i } = this, a = r.layout;
		if (!r.pounceCursor || !a) return;
		let s = r.activity;
		if (i.mode !== "ground" || r.slotLocked || r.hasPendingJump || r.busyWithProp || s === "sleep" || s === "angry" || s === "sulk" || s === "belly-trap" || r.isOnCooldown("pounce-cursor", n)) return;
		let c = e - i.x, l = t - i.y, u = Math.hypot(c, l);
		if (u < 52 || u > 260 || Math.abs(l) > 170) {
			u > 300 && (this.cursorWiggleSamples = []);
			return;
		}
		if (this.cursorWiggleSamples.push({
			x: e,
			y: t,
			t: n
		}), this.cursorWiggleSamples = this.cursorWiggleSamples.filter((e) => n - e.t <= 650), this.cursorWiggleSamples.length < 4) return;
		let d = 0, f = 0, p = 0;
		for (let e = 1; e < this.cursorWiggleSamples.length; e++) {
			let t = this.cursorWiggleSamples[e].x - this.cursorWiggleSamples[e - 1].x, n = this.cursorWiggleSamples[e].y - this.cursorWiggleSamples[e - 1].y;
			if (d += Math.hypot(t, n), Math.abs(t) >= 6) {
				let e = Math.sign(t);
				p !== 0 && e !== p && f++, p = e;
			}
		}
		if (!(d >= 135 && f >= 2 || d >= 220)) return;
		let m = a.allSurfaces.find((e) => e.id === i.groundedSurfaceId) ?? a.floor, h = i.x + Math.sign(c) * Math.min(Math.abs(c), 145), g = o(h, m.left, m.right);
		Math.abs(g - i.x) < 36 || (this.cursorWiggleSamples = [], s === "curl-ball" && Math.random() >= .3 ? (r.setCooldown("pounce-cursor", 5e3, n), i.squash.impulse(.35)) : (r.setCooldown("pounce-cursor", 9500, n), r.drives.excite(.45), r.beginCursorPounce(), r.emitSpeciesEmote("stare", "#c4633e", 12), r.playSound("boing", .65), r.scheduleJump(m, g, n, !0)));
	}
	stroke(e, t) {
		this.touchX = e, e !== null && (this.touchAt = t);
	}
	hoverEnter(e) {
		let { host: t, physics: n } = this;
		if (n.mode !== "ground" || t.teetering) return;
		let r = t.activity;
		if (r === "sleep" || r === "curl-ball" || r === "angry" || r === "sulk" || t.isOnCooldown("hover", e)) return;
		t.setCooldown("hover", 2200, e), e - this.lastUserAt > 4e4 && t.mood.affection > .4 && !t.isOnCooldown("hello", e) && (t.setCooldown("hello", 6e4, e), t.playSound("greet", .8));
		let i = t.species.temperament.aloofness;
		n.squash.impulse(i > .65 ? .65 : 1.25), r === "rest" && Math.random() > i * .55 && t.enter("idle-stand", 1800, e, { priority: 1 });
	}
	hoverMove(e, t, n) {
		let { host: r, physics: i } = this;
		if (i.mode !== "ground" || r.teetering || r.activity === "angry" || r.activity === "swat-prop") return;
		if (this.lastStrokePos) {
			let n = Math.max(1, t - this.lastStrokePos.t), r = Math.abs(e - this.lastStrokePos.x) / n;
			r > .04 && r < .95 && this.strokeTimestamps.push(t);
		}
		if (this.lastStrokePos = {
			x: e,
			t
		}, this.strokeTimestamps = this.strokeTimestamps.filter((e) => t - e < 950), this.strokeTimestamps.length < 13 || r.isOnCooldown("purr", t)) return;
		if (this.strokeTimestamps = [], r.setCooldown("purr", 2200, t), r.activity === "sulk") {
			r.mood.annoyed = 0, r.bond(.08, "social"), r.enter("purr", 1800, t, {
				priority: 3,
				force: !0
			}), i.squash.target = .9, r.playSound("purr"), r.emitSpeciesEmote("forgive", "#e07569");
			return;
		}
		let a = n ?? r.layout, o = r.species.behaviors?.hooks?.onPet;
		if (a && o && o(r.buildContext(.016, t, a))) {
			r.playSound("purr");
			return;
		}
		if (r.mood.social < .06 && r.bondEconomy.heatLevel("social", t) > .55) {
			if (r.mood.annoyed = Math.min(1, r.mood.annoyed + .32), i.squash.impulse(.8), r.mood.annoyed >= .85) {
				let e = r.metrics.paw;
				this.particles.emitSlash(i.x + i.facing * (e.x - 10), i.y - e.y, i.facing), r.playSound("swat", .8), r.emitSpeciesEmote("sulk", "#6b7a72"), r.adjustAffection(-.01), r.enter("sulk", 2800, t, {
					priority: 2,
					force: !0
				});
			} else r.emitSpeciesEmote("enough", "#6b7a72", 6);
			return;
		}
		let s = r.currentPosture(t);
		r.enter("purr", 1900, t, {
			locked: !1,
			priority: 2
		}) && (this.purrPosture = s === 0 ? "loaf" : s === 1 ? "sit" : "stand", i.squash.target = .9, i.squash.impulse(-.9), r.bond(.11, "social"), r.drives.relieve("social", .35), r.mood.annoyed = Math.max(0, r.mood.annoyed - .4), r.playSound("purr"), r.emitSpeciesEmote("purr", "#e07569"));
	}
	hoverLeave() {
		this.lastStrokePos = null, this.strokeTimestamps = [];
	}
	tap(e, n) {
		let { host: r, physics: i } = this;
		if (this.lastUserAt = e, i.mode !== "ground" || r.teetering || (r.drives.excite(.14), r.tapShelter(e))) return;
		if (r.activity === "sleep" || r.activity === "nod-off") {
			this.startleAwake(e, 650, .84, 3.2, -190);
			return;
		}
		this.recentTaps = this.recentTaps.filter((t) => e - t < 2300), this.recentTaps.push(e);
		let a = r.species.personality.annoyanceThreshold;
		if (this.recentTaps.length === a - 2 && !r.isOnCooldown("growl", e) && (r.setCooldown("growl", 4e3, e), r.playSound("warn", .8)), this.recentTaps.length >= a) {
			this.recentTaps = [], r.mood.annoyed = 1, r.enter("angry", 1800, e, {
				locked: !0,
				priority: 4,
				force: !0
			}) && (i.squash.value = 1.18, i.squash.impulse(-2.2), i.hop.impulse(-140), r.playSound("angry"), r.emitSpeciesEmote("angry", "#b4492f"), r.adjustAffection(-.015));
			return;
		}
		if (r.activity === "sulk") {
			r.isOnCooldown("sulkTap", e) || (r.setCooldown("sulkTap", 900, e), i.squash.impulse(.7), r.emitSpeciesEmote("sulk", "#6b7a72"));
			return;
		}
		if (r.activity === "curl-ball") {
			Math.random() < .55 ? this.startleAwake(e, 620, .86, 2.8, -170) : (i.squash.impulse(.45), r.emitSpeciesEmote("dozing", "#7b8c82", 12));
			return;
		}
		let o = n ?? r.layout, s = r.species.behaviors?.hooks?.onTap;
		if (o && s) {
			let t = r.buildContext(.016, e, o);
			if (t.state.__activity = r.activity, s(t, this.recentTaps.length)) return;
		}
		if (r.isOnCooldown("tap", e) || !r.canTransition("boing", 2, e)) {
			i.squash.impulse(.85);
			return;
		}
		r.setCooldown("tap", 320, e), r.enter("boing", 520, e, {
			locked: !0,
			priority: 2
		}), i.squash.value = .78, i.squash.impulse(4.4), i.hop.impulse(-235), r.playSound("boing"), r.bond(.04, "social"), r.drives.relieve("social", .08);
		let c = r.mood.affection > .7 ? "♥♥" : t(r.species.personality.emotes.greet);
		r.say(c, "#e07569", -2);
	}
	startleAwake(e, t, n, r, i) {
		let { host: a, physics: o } = this;
		a.enter("startle", t, e, {
			locked: !0,
			priority: 3,
			force: !0
		}), o.squash.value = n, o.squash.impulse(r), o.hop.impulse(i), a.playSound("startle"), a.emitSpeciesEmote("startle", "#c4633e");
	}
	touchUser(e) {
		this.lastUserAt = e;
	}
	dragStart(e) {
		let { host: t, physics: n } = this;
		this.lastUserAt = e, this.heldStartedAt = e, this.heldSpeed = 0, this.lastDragMoveAt = e, t.abandonPlans(), t.drives.excite(.5), t.drives.raise("grooming", .1), n.mode = "held", n.groundedSurfaceId = null, n.vx = 0, n.vy = 0, t.enter("held", 1e400, e, {
			locked: !0,
			priority: 5,
			force: !0
		}), n.squash.impulse(3.2), n.squash.target = 1.18 + t.species.temperament.laziness * .14, t.playSound("startle", .8), t.emitSpeciesEmote("startle", "#c4633e");
	}
	dragMove(e, t = 0) {
		let { host: n, physics: r } = this;
		this.lastDragMoveAt = performance.now(), this.heldSpeed = Math.hypot(e, t), r.tilt.target = o(e * .046, -36, 36);
		let i = 1.18 + n.species.temperament.laziness * .16, a = o(-t * 28e-5, -.24, .22);
		r.squash.target = o(i + a, .9, 1.44), Math.abs(e) > 120 && (r.facing = e > 0 ? 1 : -1);
	}
	dragEnd(e, t, n) {
		let { host: r, physics: i } = this;
		this.heldSpeed = 0, i.squash.target = 1, i.tilt.target = 0, i.launchFreefall(o(e, -950, 950), o(t, -850, 850)), r.enter("fall", 1e400, n, {
			locked: !1,
			priority: 4,
			force: !0
		});
	}
	stepHeld(e) {
		let { host: t, physics: n } = this, r = Math.max(0, e - this.heldStartedAt), i = o(r / 900, 0, 1);
		if (e - this.lastDragMoveAt > 70) {
			this.heldSpeed *= .85;
			let r = 1.16 + t.species.temperament.laziness * .16 + i * .1;
			n.squash.target = o(r, 1.12, 1.38), n.tilt.target = Math.sin(e / 420) * 3.5;
		}
	}
}, ft = class e {
	physics;
	props;
	particles;
	activePropUid = null;
	shelterPropUid = null;
	approach = "walk";
	teaseSwatUntil = 0;
	pounceDone = !1;
	attackExecuted = !1;
	nextEatBiteAt = 0;
	pushDir = 1;
	playNeed = .4;
	static giftFactor(e) {
		return e?.fromUser ? 1 : .25;
	}
	curlIgnoredPropUids = /* @__PURE__ */ new Set();
	curlDragIgnoreUntil = 0;
	constructor(e, t, n) {
		this.physics = e, this.props = t, this.particles = n;
	}
	resetAttack() {
		this.attackExecuted = !1;
	}
	popOutOfShelter(e, t, n) {
		if (this.shelterPropUid !== t || e.activity !== "box-hide") return !1;
		let r = this.props.props.find((e) => e.uid === t);
		return this.shelterPropUid = null, this.activePropUid = null, r && (this.particles.emitCrumbs(r.x, r.y - 14, r.def.accentColor), this.props.consume(r)), this.physics.hop.impulse(-250), this.physics.squash.impulse(2.4), e.playSound("boing", 1), e.bond(.08, "boredom", this.playNeed), this.particles.emitEmote(this.physics.x, this.physics.y - (e.metrics.emoteY + 2), "吓你!", "#e8645a"), e.enter("boing", 620, n, {
			locked: !0,
			priority: 3,
			force: !0
		}), !0;
	}
	cancel() {
		this.activePropUid = null, this.shelterPropUid = null, this.attackExecuted = !1;
	}
	checkHeadBonk(e, t, n) {
		let r = this.props.findHeadBonk(this.physics.x, this.physics.y, e.metrics.head.y + 6, e.metrics.reach - 2);
		if (!r || e.isOnCooldown("bonk", t)) return !1;
		e.setCooldown("bonk", 1400, t), this.physics.squash.value = .68, this.physics.squash.impulse(-2.5), e.playSound("swat", 1.15), e.emitSpeciesEmote("bonk", "#b4492f");
		let i = r.x >= this.physics.x ? 1 : -1;
		return this.physics.facing = i, this.props.swatOffScreen(r, i, n.viewportWidth), this.particles.emitSlash(r.x, r.y - 12, i), e.enter("bonk", 600, t, {
			locked: !0,
			priority: 4,
			force: !0
		}), !0;
	}
	bestPropScore = 0;
	leaveScore = 0;
	selectTarget(e, t, n) {
		this.leaveScore = .12 + .65 * (1 - e.mood.energy) ** 2, this.bestPropScore = 0;
		let r = null;
		for (let i of this.props.props) {
			if (i.unreachable || i.phase === "consumed" || i.phase === "swatted" || n && i.phase !== "dragged" && n.has(i.uid) || e.activity === "curl-ball" && i.phase !== "dragged" && this.curlIgnoredPropUids.has(i.uid)) continue;
			if (i.phase === "carried") return this.bestPropScore = 1, i;
			let a = i.def.kind === "treat", s = i.def.kind === "shelter", c = i.def.kind === "edge-push";
			if (e.activity === "sulk" && !a || i.pushedOffEdge) continue;
			let l = i.x - this.physics.x, u = i.y - (this.physics.y - (e.metrics.head.y - 4)), d = 1 / (1 + Math.hypot(l, u) / 650), f = a ? .8 + .35 * e.mood.hunger : s ? .92 : c ? .86 : e.mood.energy * (.65 + .35 * e.species.temperament.playfulness) * (.82 + .5 * e.mood.boredom);
			if (i.phase === "dragged") {
				let e = t - (i.dragMotion?.at ?? i.createdAt);
				f *= 1.6 * o(1 - e / 3200, 0, 1);
			}
			f *= d, this.activePropUid === i.uid && (f *= 1.2), f > this.bestPropScore && (this.bestPropScore = f, r = i);
		}
		return this.bestPropScore > this.leaveScore ? r : null;
	}
	step(e, t, n, r, i) {
		let a = e.activity;
		a !== "curl-ball" && this.curlIgnoredPropUids.size > 0 && this.curlIgnoredPropUids.clear();
		let o = this.selectTarget(e, n, i);
		if (!o || a === "sleep" || a === "nod-off" || a === "angry" || a === "held" || a === "startle" || a === "bonk" || a === "sulk" && o.def.kind !== "treat") return this.activePropUid !== null && (this.activePropUid = null, this.shelterPropUid = null, a === "chase-prop" || a === "crouch-prop" || a === "idle-stand" || a === "bat-prop" || a === "swat-prop" || a === "push-prop" || a === "box-hide") && (e.enter("sit", 2e3, n, {
			priority: 1,
			force: !0
		}), !0);
		if (a === "curl-ball") {
			if (o.phase === "dragged") {
				if (n < this.curlDragIgnoreUntil) return !1;
				if (Math.random() >= .55) return this.curlDragIgnoreUntil = n + 3600, this.physics.squash.impulse(.35), this.particles.emitEmote(this.physics.x, this.physics.y - (e.metrics.emoteY - 12), "呼…", "#7b8c82"), !1;
			} else {
				let t = o.def.kind === "treat" ? .65 : .35;
				if (Math.random() >= t) return this.curlIgnoredPropUids.add(o.uid), this.physics.squash.impulse(.3), this.particles.emitEmote(this.physics.x, this.physics.y - (e.metrics.emoteY - 12), "呼…", "#7b8c82"), !1;
			}
			this.curlIgnoredPropUids.clear();
		}
		return a === "sulk" && o.def.kind === "treat" && e.emitSpeciesEmote("forgive", "#e07569"), this.stepTarget(e, o, t, n, r), !0;
	}
	pickApproach(e, n) {
		let r = e.species.behaviors?.propApproaches ?? [
			"walk",
			"sprint",
			"pounce"
		];
		return n.def.kind === "treat" && r.includes("sprint") && Math.random() < .45 ? "sprint" : e.species.temperament.chaos > .5 && r.includes("pounce") && Math.random() < .38 ? "pounce" : t(r);
	}
	stepTarget(t, n, r, i, a) {
		let s = a.allSurfaces.find((e) => e.id === this.physics.groundedSurfaceId) ?? a.floor;
		if (this.activePropUid !== n.uid && (this.activePropUid = n.uid, this.playNeed = t.mood.boredom, this.approach = this.pickApproach(t, n), this.pounceDone = !1, this.physics.facing = n.x >= this.physics.x ? 1 : -1, t.isOnCooldown("noticeProp", i) || (t.setCooldown("noticeProp", 1500, i), this.physics.squash.impulse(1.8), t.drives.excite(.35), this.particles.emitEmote(this.physics.x, this.physics.y - t.metrics.emoteY, n.def.kind === "treat" ? "♥!" : this.approach === "bipedal" ? "冲!" : "!", n.def.accentColor)), t.enter("chase-prop", 1e400, i, {
			priority: 2,
			force: !0
		})), n.phase === "dragged") {
			if (t.activity === "box-hide" && this.shelterPropUid === n.uid) {
				this.shelterPropUid = null, this.physics.hop.impulse(-170), t.enter("idle-stand", 700, i, {
					priority: 2,
					force: !0
				});
				return;
			}
			let e = n.x - this.physics.x;
			Math.abs(e) > 10 && (this.physics.facing = e > 0 ? 1 : -1);
			let a = i - (n.dragMotion?.at ?? n.createdAt), o = Math.abs(n.y - (this.physics.y - (t.metrics.head.y - 4))), c = o < 110 && n.x >= s.left - 36 && n.x <= s.right + 36, l = "idle-stand";
			c && a < 950 && (l = Math.abs(e) > t.metrics.reach ? "chase-prop" : "crouch-prop"), t.activity !== l && t.enter(l, 1e400, i, {
				priority: 2,
				force: !0
			}), l === "chase-prop" ? this.physics.walkStep(t.species.personality.chaseSpeed * t.speed, r, s) : l === "crouch-prop" && (this.physics.squash.target = .82, Math.hypot(e, o) < 82 && i - t.slotStartedAt >= 240 / t.speed && !t.isOnCooldown("wandHop", i) && (t.setCooldown("wandHop", 1800 / t.speed, i), this.teaseSwatUntil = i + 280 / t.speed, t.mood.energy = Math.max(.15, t.mood.energy - .065), this.physics.hop.impulse(-220), this.physics.squash.impulse(2), t.playSound("swat", .7), this.particles.emitSlash(n.x, n.y - n.height * .5, this.physics.facing)));
			return;
		}
		if (n.phase === "falling" && n.y < s.y - 140) {
			this.physics.facing = n.x >= this.physics.x ? 1 : -1, t.enter("idle-stand", 1e400, i, {
				priority: 2,
				force: !0
			});
			return;
		}
		if (t.activity === "crouch-prop" && Number.isFinite(t.slotUntil)) {
			if (this.physics.facing = n.x >= this.physics.x ? 1 : -1, this.physics.squash.target = .8, i >= t.slotUntil) {
				let e = t.species.personality.swatToysOffLedge && n.bats >= (n.def.batsBeforeSwat ?? 2);
				t.enter(e ? "swat-prop" : "bat-prop", e ? 540 : 400, i, {
					locked: !0,
					priority: 3,
					force: !0
				});
			}
			return;
		}
		if (t.activity === "bat-prop") {
			if (!this.attackExecuted && i - t.slotStartedAt >= 120 / t.speed) {
				this.attackExecuted = !0;
				let e = n.x >= this.physics.x ? 1 : -1;
				this.physics.facing = e, this.physics.squash.impulse(2), t.playSound("swat", .8), this.props.bat(n, e), this.particles.emitSlash(n.x, n.y - 16, e);
			}
			i >= t.slotUntil && (this.approach = this.pickApproach(t, n), this.pounceDone = !1, t.enter("chase-prop", 1e400, i, {
				priority: 2,
				force: !0
			}));
			return;
		}
		if (t.activity === "swat-prop") {
			if (!this.attackExecuted && i - t.slotStartedAt >= 130 / t.speed) {
				this.attackExecuted = !0;
				let r = n.x >= this.physics.x ? 1 : -1;
				this.physics.facing = r, this.physics.squash.value = 1.2, this.physics.squash.impulse(-2.6), this.physics.hop.impulse(-125), t.playSound("swat", 1.2), this.props.swatOffScreen(n, r, a.viewportWidth), this.particles.emitSlash(n.x, n.y - 18, r), t.emitSpeciesEmote("swat", n.def.accentColor), t.drives.relieve("boredom", .25), t.bond(.06 * e.giftFactor(n), "boredom", this.playNeed);
			}
			i >= t.slotUntil && (this.activePropUid = null, t.enter("sit", 2400, i, {
				priority: 1,
				force: !0
			}));
			return;
		}
		if (t.activity === "box-hide") {
			if (n.def.kind !== "shelter" || n.phase !== "grounded") {
				this.shelterPropUid = null, this.activePropUid = null, this.physics.hop.impulse(-170), t.enter("idle-stand", 700, i, {
					priority: 2,
					force: !0
				});
				return;
			}
			this.physics.x = n.x, this.physics.y = n.y, i >= t.slotUntil && (this.shelterPropUid = null, this.activePropUid = null, this.particles.emitCrumbs(n.x, n.y - 14, n.def.accentColor), this.props.consume(n), this.physics.hop.impulse(-180), this.physics.squash.impulse(1.8), t.playSound("boing", .8), t.bond(.08 * e.giftFactor(n), "boredom", this.playNeed), this.particles.emitEmote(this.physics.x, this.physics.y - (t.metrics.emoteY - 2), "舒服~", "#e07569"), t.enter("happy-spin", 680, i, {
				priority: 2,
				force: !0
			}));
			return;
		}
		if (t.activity === "push-prop") {
			this.physics.facing = this.pushDir;
			let r = 560 / t.speed;
			if (!this.attackExecuted && i - t.slotStartedAt >= r && (this.attackExecuted = !0, this.physics.squash.impulse(1.5), t.playSound("swat", .65), this.props.nudge(n, this.pushDir, 215), this.particles.emitSlash(n.x, n.y - 16, this.pushDir), s.isViewportFloor && n.bats >= 3)) {
				this.particles.emitCrumbs(n.x, n.y - 10, "#6ec4eb"), this.particles.emitCrumbs(n.x, n.y - 10, "#fffdf8"), this.particles.emitEmote(this.physics.x, this.physics.y - (t.metrics.emoteY - 2), "哗啦!", "#58a8d8"), this.props.consume(n), this.activePropUid = null, t.enter("sit", 2400, i, {
					priority: 1,
					force: !0
				});
				return;
			}
			if (n.pushedOffEdge) {
				this.activePropUid = null, this.particles.emitEmote(this.physics.x, this.physics.y - (t.metrics.emoteY - 2), "不关我事", "#6b7a72"), t.bond(.04 * e.giftFactor(n), "boredom", this.playNeed), t.enter("sit", 2600, i, {
					priority: 1,
					force: !0
				});
				return;
			}
			i >= t.slotUntil && t.enter("chase-prop", 1e400, i, {
				priority: 2,
				force: !0
			});
			return;
		}
		if (t.activity === "eat-prop") {
			this.physics.facing = n.x >= this.physics.x ? 1 : -1, i >= this.nextEatBiteAt && (this.nextEatBiteAt = i + 520 / t.speed, this.physics.squash.impulse(-1.4), t.playSound("crunch"), this.particles.emitCrumbs(n.x, n.y - 6, n.def.accentColor), this.props.takeBite(n) ? (this.activePropUid = null, t.bond(.16 * e.giftFactor(n), "hunger"), t.mood.energy = o(t.mood.energy + .15, 0, 1), t.drives.relieve("hunger", .55), t.drives.raise("grooming", .3), t.emitSpeciesEmote("eat", "#e07569"), t.enter("purr", 1800, i, {
				priority: 2,
				force: !0
			})) : n.bitesLeft === 2 && this.particles.emitEmote(this.physics.x, this.physics.y - (t.metrics.emoteY - 6), "嚼嚼", "#d69049"));
			return;
		}
		let c = n.surfaceId ? a.allSurfaces.find((e) => e.id === n.surfaceId) : void 0;
		if (c && c.id !== s.id) {
			let e = (a.fences?.some((e) => e.roof === c) ? this.physics.x : o(n.x, s.left, s.right)) - this.physics.x;
			if (Math.abs(e) > 22) this.physics.facing = e > 0 ? 1 : -1, t.enter("chase-prop", 1e400, i, {
				priority: 2,
				force: !0
			}), this.physics.walkStep(t.species.personality.chaseSpeed * t.speed, r, s);
			else {
				let e = o(n.x - (n.x > this.physics.x ? 34 : -34), c.left, c.right);
				t.scheduleJump(c, e, i, this.approach === "pounce");
			}
			return;
		}
		let l = n.x - this.physics.x, u = Math.abs(l), d = t.metrics.reach, f = n.def.kind === "shelter" ? d - 8 : n.def.kind === "treat" ? d : d + 8;
		if (n.def.kind === "toy" && this.approach === "pounce" && !this.pounceDone && u > d + 32 && u < d + 112) {
			this.pounceDone = !0;
			let e = o(n.x - Math.sign(l) * (d - 4), s.left, s.right);
			this.particles.emitEmote(this.physics.x, this.physics.y - (t.metrics.emoteY - 2), "扑!", n.def.accentColor), t.scheduleJump(s, e, i, !0);
		} else if (n.def.kind === "edge-push") {
			let e = n.x - s.left, a = s.right - n.x, c = s.isViewportFloor ? l >= 0 ? 1 : -1 : e < a ? -1 : 1, u = o(n.x - c * 36, s.left, s.right) - this.physics.x;
			if (Math.abs(u) > 16 && (this.physics.facing = u > 0 ? 1 : -1, t.enter("chase-prop", 1e400, i, {
				priority: 2,
				force: !0
			}), !this.physics.walkStep(t.species.personality.walkSpeed * 1.15 * t.speed, r, s))) return;
			this.pushDir = c, this.physics.facing = c, this.attackExecuted = !1, this.particles.emitEmote(this.physics.x, this.physics.y - (t.metrics.emoteY - 2), n.bats === 0 ? "盯…" : "再推一点…", "#58a8d8"), t.enter("push-prop", 1150, i, {
				locked: !0,
				priority: 3,
				force: !0
			});
		} else if (u > f) {
			this.physics.facing = l > 0 ? 1 : -1, t.enter("chase-prop", 1e400, i, {
				priority: 2,
				force: !0
			});
			let e = n.def.kind === "shelter" ? .85 : this.approach === "bipedal" ? 1.24 : this.approach === "sprint" ? 1.15 : .86, a = this.physics.walkStep(t.species.personality.chaseSpeed * e * t.speed, r, s);
			this.approach === "bipedal" && n.def.kind !== "shelter" && Math.random() < r * 7 * t.speed && this.particles.emitDust(this.physics.x, this.physics.y, .45), a && u > f + 24 && t.enter("sit", 2e3, i, {
				priority: 1,
				force: !0
			});
		} else {
			if (this.physics.facing = l >= 0 ? 1 : -1, t.species.behaviors?.hooks?.onPropReach) {
				let e = t.buildContext(r, i, a);
				if (t.species.behaviors.hooks.onPropReach(e, n)) return;
			}
			if (n.def.kind === "shelter") {
				if (n.phase !== "grounded") return;
				this.shelterPropUid = n.uid, this.physics.x = n.x, this.physics.y = n.y, this.physics.hop.impulse(-150), this.physics.squash.impulse(1.8), this.particles.emitDust(n.x, n.y, .8), t.playSound("boing", .75), this.particles.emitEmote(n.x, n.y - 64, "纸箱!", n.def.accentColor), t.enter("box-hide", 8800, i, {
					locked: !1,
					priority: 3,
					force: !0
				});
			} else if (n.def.kind === "treat") this.nextEatBiteAt = i + 320 / t.speed, t.enter("eat-prop", 3600, i, {
				locked: !0,
				priority: 3,
				force: !0
			});
			else {
				let e = n.bats >= (n.def.batsBeforeSwat ?? 2) ? 760 : 580;
				t.enter("crouch-prop", e, i, {
					locked: !0,
					priority: 3,
					force: !0
				}), n.bats === 0 && t.emitSpeciesEmote("curious", "#588976");
			}
		}
	}
}, pt = class {
	eyes = {
		lookX: 0,
		lookY: 0,
		dilation: .4,
		lid: 0
	};
	attention = "none";
	lookOffset = 0;
	lookTargetX = 0;
	lookTargetY = 0;
	gazeHold = null;
	cursorInterest = 0;
	cursorHabituation = 0;
	cursorWatching = !1;
	typingTargetX = null;
	typingGazeUntil = 0;
	peerX = null;
	idleGlanceDir = 0;
	idleGlanceY = 0;
	nextIdleGlanceAt;
	nextBlinkAt;
	blinkUntil = 0;
	blinkStartAt = -1e400;
	slowBlinkStartAt = -1e400;
	lidBase = 0;
	earFlickSide = "back";
	earFlickUntil = 0;
	earFlickAgainAt = 0;
	nextEarFlickAt;
	constructor(e) {
		this.nextBlinkAt = e + r(2200, 5e3), this.nextIdleGlanceAt = e + r(3200, 6200), this.nextEarFlickAt = e + r(2500, 6e3);
	}
	get gaze() {
		return this.lookOffset;
	}
	get focused() {
		return this.attention === "cursor" || this.attention === "prop";
	}
	noticeMotion(e) {
		this.cursorInterest = o(this.cursorInterest + e, 0, 1);
	}
	holdGaze(e, t, n) {
		this.gazeHold = {
			x: e,
			y: t,
			until: n
		};
	}
	releaseGaze() {
		this.gazeHold = null;
	}
	watchTyping(e, t) {
		this.typingTargetX = e, this.typingGazeUntil = t;
	}
	notePeer(e) {
		this.peerX = e;
	}
	startSlowBlink(e) {
		this.slowBlinkStartAt = e;
	}
	flickEar(e, t, n = !1) {
		this.earFlickSide = e, this.earFlickUntil = t + r(110, 170), this.earFlickAgainAt = n ? this.earFlickUntil + 130 : 0;
	}
	blinking(e) {
		return e < this.blinkUntil;
	}
	earFlick(e) {
		return e < this.earFlickUntil ? this.earFlickSide : null;
	}
	decay(e) {
		this.cursorInterest *= .5 ** (e / 1.5);
		let t = this.cursorWatching && this.attention === "cursor";
		this.cursorHabituation = o(this.cursorHabituation + (t ? e * .14 : -e * .035), 0, .9);
	}
	observe(e) {
		let { now: t } = e, n = this.updateGaze(e);
		if (t >= this.nextBlinkAt && (this.blinkUntil = t + 135, this.blinkStartAt = t, this.nextBlinkAt = t + (Math.random() < .16 ? 300 : r(2600, 5600))), this.earFlickAgainAt && t >= this.earFlickAgainAt && (this.earFlickAgainAt = 0, this.earFlickUntil = t + 120), t >= this.nextEarFlickAt) {
			let n = e.tags.has("deep-rest");
			this.nextEarFlickAt = t + r(3200, 9e3) * (n ? 2.2 : 1) * (1 - e.arousal * .5);
			let i = Math.random();
			this.flickEar(i < .55 ? "back" : i < .85 ? "front" : "both", t, Math.random() < .3);
		}
		return n;
	}
	updateEyes(e, t, n, r) {
		let i = 1 - Math.exp(-e * 15);
		this.eyes.lookX += (this.lookTargetX - this.eyes.lookX) * i, this.eyes.lookY += (this.lookTargetY - this.eyes.lookY) * i, this.eyes.dilation += (n - this.eyes.dilation) * (1 - Math.exp(-e * 7)), this.lidBase += (r - this.lidBase) * (1 - Math.exp(-e * 5));
		let a = this.lidBase, s = t - this.blinkStartAt;
		s >= 0 && s < 170 && (a = Math.max(a, s < 60 ? s / 60 : s < 95 ? 1 : 1 - (s - 95) / 75));
		let c = t - this.slowBlinkStartAt;
		c >= 0 && c < 1500 && (a = Math.max(a, c < 400 ? c / 400 : c < 880 ? 1 : 1 - (c - 880) / 620)), this.eyes.lid = o(a, 0, 1);
	}
	lookToward(e, t, n, r, i) {
		let a = t - e.x, s = Math.abs(a) < r ? 0 : Math.sign(a);
		this.lookOffset = e.facing < 0 ? s : -s;
		let c = (t - e.head.x) * (e.facing < 0 ? 1 : -1);
		this.lookTargetX = o(c / 80, -1, 1), this.lookTargetY = n == null ? 0 : o((n - e.head.y) / 80, -1, 1), this.attention = i;
	}
	lookAhead() {
		this.lookOffset = 0, this.lookTargetX = 0, this.lookTargetY = 0, this.attention = "none";
	}
	updateGaze(e) {
		let { now: t, activity: n, tags: i, pointer: a } = e, o = this.cursorWatching;
		if (this.cursorWatching = !1, this.gazeHold) {
			if (t < this.gazeHold.until) return this.lookToward(e, this.gazeHold.x, this.gazeHold.y, 12, "point"), !1;
			this.gazeHold = null;
		}
		if (e.prop) return this.lookToward(e, e.prop.x, e.prop.y, 16, "prop"), !1;
		if (n === "peer-greet" && this.peerX != null) return this.lookToward(e, this.peerX, null, 16, "peer"), !1;
		if (n === "sulk" || n === "angry") {
			if (a.x != null) {
				let t = a.x - e.x >= 0 ? -1 : 1;
				this.lookOffset = e.facing < 0 ? t : -t;
			} else this.lookOffset = 0;
			return this.lookTargetX = this.lookOffset, this.lookTargetY = 0, this.attention = "none", !1;
		}
		if (t < this.typingGazeUntil && this.typingTargetX != null) return this.lookToward(e, this.typingTargetX, null, 18, "typing"), !1;
		if ((i.has("watch-cursor") || e.stalkingCursor) && a.x != null) return this.lookToward(e, a.x, a.y, 18, "cursor"), !1;
		if (!e.grounded || i.has("eyes-ahead")) return this.lookAhead(), !1;
		let s = this.cursorInterest * (1 - this.cursorHabituation);
		if (a.x != null && a.y != null && s > (o ? .2 : .5)) return this.cursorWatching = !0, this.lookToward(e, a.x, a.y, 18, "cursor"), !o;
		if (t >= this.nextIdleGlanceAt) {
			let e = Math.random();
			e < .66 ? (this.idleGlanceDir = 0, this.idleGlanceY = 0, this.nextIdleGlanceAt = t + r(2800, 5600)) : e < .94 ? (this.idleGlanceDir = e < .8 ? -1 : 1, this.idleGlanceY = r(-.5, .35), this.nextIdleGlanceAt = t + r(2e3, 4600)) : (this.idleGlanceDir = -1, this.idleGlanceY = -1, this.nextIdleGlanceAt = t + r(3200, 5200));
		}
		return this.lookOffset = this.idleGlanceDir, this.lookTargetX = this.idleGlanceDir, this.lookTargetY = this.idleGlanceY, this.attention = "none", !1;
	}
}, mt = class {
	physics;
	props;
	particles;
	species;
	traits;
	mood = {
		affection: .35,
		annoyed: 0,
		energy: .85,
		hunger: .3,
		boredom: .35,
		grooming: .25,
		social: .3,
		arousal: .15
	};
	drives;
	memory = rt();
	senses;
	bondEconomy;
	interaction;
	thought = null;
	circadian;
	pounceCursor;
	speed;
	propAI;
	sound;
	getHour;
	durations;
	decisionInterval;
	slot;
	activityState = {};
	cooldowns = /* @__PURE__ */ new Map();
	nextDecisionAt = 0;
	circadianNow = .8;
	hourNow = null;
	exertion = 0;
	pantPhase = 0;
	nextDreamAt = 0;
	dreamUntil = 0;
	queuedBehavior = null;
	clock = 0;
	nextSleepZAt = 0;
	coyoteFallAt = null;
	pendingJump = null;
	pendingCursorPounce = !1;
	pendingSaveFace = !1;
	lastLayout = null;
	propSuppressUntil = 0;
	suppressedPropUids = /* @__PURE__ */ new Set();
	pendingBehavior = null;
	constructor(e, t, n, i, a) {
		this.physics = t, this.props = n, this.particles = i, this.species = e, this.traits = et(e), this.sound = a?.sound, this.sound?.setVoice(e.voice), this.circadian = a?.circadian ?? !0, this.pounceCursor = a?.pounceCursor ?? !0, this.speed = o(a?.speed ?? 1, .25, 3), this.durations = a?.durations, this.decisionInterval = a?.decisionInterval ?? [8500, 16e3], this.getHour = a?.getHour ?? (() => (/* @__PURE__ */ new Date()).getHours()), this.propAI = new ft(t, n, i), this.drives = new Ge(this.mood, a?.metabolism ?? 1), this.drives.configure(this.traits.fillSeconds), this.bondEconomy = new ut(this.mood, a?.bondRate ?? 1, (e) => this.onBondMilestone(e)), this.hourNow = this.circadian ? this.getHour() : null, this.circadianNow = this.traits.rhythm.level(this.hourNow);
		let s = performance.now();
		this.senses = new pt(s), this.interaction = new dt(this, t, i, s);
		let [c, l] = this.decisionInterval;
		this.nextDecisionAt = s + o(r(5500, 9500), c * .65, Math.max(c, l)) / this.speed, this.slot = {
			activity: "rest",
			tags: this.traits.tagsOf("rest"),
			startedAt: s,
			until: 1e400,
			locked: !1,
			priority: 0
		};
	}
	get activity() {
		return this.slot.activity;
	}
	get tags() {
		return this.slot.tags;
	}
	get slotStartedAt() {
		return this.slot.startedAt;
	}
	get slotUntil() {
		return this.slot.until;
	}
	get slotLocked() {
		return this.slot.locked;
	}
	get hasPendingJump() {
		return this.pendingJump !== null;
	}
	get busyWithProp() {
		return this.propAI.activePropUid !== null;
	}
	get teetering() {
		return this.coyoteFallAt !== null;
	}
	get layout() {
		return this.lastLayout;
	}
	get metrics() {
		return this.traits.metrics;
	}
	get propScores() {
		return {
			play: this.propAI.bestPropScore,
			leave: this.propAI.leaveScore
		};
	}
	get eyes() {
		return this.senses.eyes;
	}
	get attention() {
		return this.senses.attention;
	}
	get gaze() {
		return this.senses.gaze;
	}
	get purrLevel() {
		return f(this.species, this.bodyInput(this.clock, null));
	}
	get isBusyForSocial() {
		return this.physics.mode !== "ground" || this.slot.locked || this.slot.activity === "sleep" || this.slot.activity === "angry" || this.slot.activity === "sulk" || this.propAI.activePropUid !== null;
	}
	headPoint() {
		let e = this.metrics.head;
		return {
			x: this.physics.x + this.physics.facing * e.x,
			y: this.physics.y - e.y
		};
	}
	setSpecies(e) {
		this.species = e, this.traits = et(e), this.activityState = {}, this.drives.configure(this.traits.fillSeconds), this.sound?.setVoice(e.voice), this.physics.configureBounce(e.personality.bounce.stiffness, e.personality.bounce.damping), this.physics.squash.impulse(2.2), this.enter("idle-stand", 1200, performance.now(), { force: !0 });
	}
	setSpeed(e) {
		Number.isFinite(e) && (this.speed = o(e, .25, 3));
	}
	playSound(e, t = 1) {
		(e !== "purr" || this.species.bodyLanguage?.purr) && this.sound?.play(e, t);
	}
	say(e, t, n = 0) {
		this.particles.emitEmote(this.physics.x, this.physics.y - (this.metrics.emoteY - n), e, t);
	}
	emitSpeciesEmote(e, n, r = 0) {
		let i = this.species.personality.emotes[e];
		i?.length && this.say(t(i), n, r);
	}
	bond(e, t, n) {
		this.bondEconomy.reward(e, this.clock, t, n);
	}
	adjustAffection(e) {
		this.bondEconomy.adjust(e);
	}
	onBondMilestone(e) {
		this.physics.hop.impulse(e === "close" ? -160 : -210), this.emitSpeciesEmote(e === "close" ? "bondUp" : "bondMax", "#e8645a", -2);
	}
	isOnCooldown(e, t) {
		return t < (this.cooldowns.get(e) ?? 0);
	}
	setCooldown(e, t, n) {
		this.cooldowns.set(e, n + t);
	}
	canTransition(e, t, n) {
		return !(this.slot.activity === e || this.slot.locked && n < this.slot.until && t <= this.slot.priority);
	}
	resolveDuration(e, t, n) {
		if (!Number.isFinite(n)) return n;
		let i = this.durations?.[e];
		if (i !== void 0) {
			if (Array.isArray(i)) {
				let [e, t] = i;
				return Math.max(100, r(e, Math.max(e, t)));
			}
			return Math.max(100, i);
		}
		return t.has("reflex") ? n : Math.max(150, n / this.speed);
	}
	nextIdleDelay(e) {
		let [t, n] = this.decisionInterval;
		if (this.mood.energy < .42) return r(Math.min(t, 2400), Math.min(n, 4200));
		let i = e - this.interaction.lastUserAt < 45e3, a = Math.max(this.mood.boredom, this.mood.grooming);
		i && (a = Math.max(a, this.mood.hunger, this.mood.social));
		let s = 1 - o((a - .55) / .45, 0, 1) * .4 - this.mood.arousal * .25;
		return r(t, Math.max(t, n)) / this.speed * o(s, .45, 1);
	}
	enter(e, t, n, r = {}) {
		let i = r.priority ?? 0;
		if (!r.force && !this.canTransition(e, i, n)) return !1;
		let a = this.traits.tagsOf(e), o = this.resolveDuration(e, a, t), s = this.slot;
		s.activity !== e && !s.tags.has("filler") && it(this.memory, s.activity, n, s.behaviorSpec ?? null), this.slot = {
			activity: e,
			tags: a,
			startedAt: n,
			until: Number.isFinite(o) ? n + o : 1e400,
			locked: r.locked ?? !1,
			priority: i,
			behaviorSpec: r.behaviorSpec
		};
		for (let e of Object.keys(this.activityState)) delete this.activityState[e];
		return this.propAI.resetAttack(), a.has("keep-squash") || (this.physics.squash.target = 1), !0;
	}
	buildContext(e, t, n) {
		let r = n.allSurfaces.find((e) => e.id === this.physics.groundedSurfaceId) ?? n.floor, i = this.interaction.pointer, a = this.circadian ? this.getHour() : null;
		return {
			species: this.species,
			mood: this.mood,
			layout: n,
			currentSurface: r,
			now: t,
			dt: e,
			speed: this.speed,
			quietMs: t - this.interaction.lastUserAt,
			hour: a,
			bodyClock: this.traits.rhythm.bodyClock(a),
			circadian: this.circadianNow,
			tags: this.slot.tags,
			metrics: this.metrics,
			pointer: {
				x: i.x,
				y: i.y,
				idleMs: t - i.lastMoveAt
			},
			pos: {
				x: this.physics.x,
				y: this.physics.y,
				facing: this.physics.facing,
				mode: this.physics.mode
			},
			setFacing: (e) => {
				this.physics.facing = e;
			},
			walkStep: (t) => this.physics.walkStep(t * this.speed, e, r),
			lunge: (e) => this.physics.lunge(e * this.speed),
			lookAt: (e, n = null, r = 1200) => {
				e == null ? this.senses.releaseGaze() : this.senses.holdGaze(e, n, t + r);
			},
			slowBlink: () => this.senses.startSlowBlink(t),
			excite: (e) => this.drives.excite(e),
			relieve: (e, t) => this.drives.relieve(e, t),
			setSquashTarget: (e) => {
				this.physics.squash.target = e;
			},
			impulseSquash: (e) => {
				this.physics.squash.impulse(e);
			},
			impulseHop: (e) => {
				this.physics.hop.impulse(e);
			},
			scheduleJump: (e, n, r = !1) => {
				this.scheduleJump(e, n, t, r);
			},
			launchFreefall: (e = 0, t = 0) => {
				this.physics.launchFreefall(e, t);
			},
			startActivity: (e, n, r) => this.enter(e, n, t, r),
			endActivity: (e = "rest", n = 5e3) => {
				this.enter(e, n, t, { force: !0 }), this.nextDecisionAt = t + this.nextIdleDelay(t);
			},
			adjustAffection: (e, t) => this.bond(e, t),
			emitEmote: (e, t = "#e07569", n) => {
				n ? this.say(n, t) : this.emitSpeciesEmote(e, t);
			},
			emitRawEmote: (e, t = "#e07569") => {
				this.say(e, t);
			},
			emitDust: (e = 1) => {
				this.particles.emitDust(this.physics.x, this.physics.y, e);
			},
			emitSlash: (e, t) => {
				let n = this.metrics.paw;
				this.particles.emitSlash(e ?? this.physics.x + this.physics.facing * n.x, t ?? this.physics.y - n.y, this.physics.facing);
			},
			emitCrumbs: (e, t, n) => {
				this.particles.emitCrumbs(e, t, n);
			},
			emitConfetti: (e) => {
				this.particles.emitConfetti(this.physics.x, this.physics.y, e);
			},
			playSound: (e, t) => this.playSound(e, t),
			batProp: (e, t) => {
				this.props.bat(e, t);
			},
			swatPropOffScreen: (e, t) => {
				this.props.swatOffScreen(e, t, n.viewportWidth);
			},
			carryProp: (e) => {
				this.props.carry(e);
			},
			releaseCarriedProp: (e, t, n) => {
				this.props.releaseCarried(e, t, n);
			},
			state: this.activityState
		};
	}
	onPointerTrack(e, t, n) {
		this.interaction.track(e, t, n);
	}
	onStroke(e, t) {
		this.interaction.stroke(e, t);
	}
	onHoverEnter(e) {
		this.interaction.hoverEnter(e);
	}
	onHoverMove(e, t, n) {
		this.clock = t, this.interaction.hoverMove(e, t, n);
	}
	onHoverLeave() {
		this.interaction.hoverLeave();
	}
	onTap(e, t) {
		this.clock = e, this.interaction.tap(e, t);
	}
	onDragStart(e) {
		this.interaction.dragStart(e);
	}
	onDragMove(e, t = 0) {
		this.interaction.dragMove(e, t);
	}
	onDragEnd(e, t, n) {
		this.interaction.dragEnd(e, t, n);
	}
	onShelterPoke(e, t) {
		return this.interaction.touchUser(t), this.propAI.popOutOfShelter(this, e, t);
	}
	tapShelter(e) {
		return this.slot.activity !== "box-hide" || this.propAI.shelterPropUid === null ? !1 : (this.propAI.popOutOfShelter(this, this.propAI.shelterPropUid, e), !0);
	}
	abandonPlans() {
		this.coyoteFallAt = null, this.pendingJump = null, this.pendingSaveFace = !1, this.pendingBehavior = null, this.queuedBehavior = null, this.senses.releaseGaze(), this.propSuppressUntil = 0, this.suppressedPropUids.clear();
	}
	beginCursorPounce() {
		this.pendingCursorPounce = !0;
	}
	startSlowBlink(e) {
		this.senses.startSlowBlink(e);
	}
	flickEar(e, t, n = !1) {
		this.senses.flickEar(e, t, n);
	}
	onNoise(e, t) {
		let n = (e - this.physics.x) * this.physics.facing < 0;
		this.senses.flickEar(n ? "back" : "front", t, !0), this.slot.tags.has("deep-rest") || this.drives.excite(.06);
	}
	onFootingLost(e) {
		this.physics.mode === "ground" && this.coyoteFallAt === null && (this.pendingJump = null, this.propAI.cancel(), this.enter("startle", 260, e, {
			locked: !0,
			priority: 4,
			force: !0
		}), this.physics.squash.impulse(2.4), this.playSound("startle"), this.emitSpeciesEmote("startle", "#c4633e"), this.coyoteFallAt = e + 200);
	}
	onLand(e, t, n) {
		let i = o(e.impactSpeed / 520, .4, 1.9);
		if (this.particles.emitDust(this.physics.x, e.surface.y, i), this.playSound("land", i), this.drives.excite(i * .12), !e.final) return;
		if (this.pendingCursorPounce) {
			this.pendingCursorPounce = !1;
			let e = this.interaction.pointer;
			if (e.x != null && e.y != null && Math.hypot(e.x - this.physics.x, e.y - this.physics.y) < 82) {
				let e = this.metrics.paw;
				this.particles.emitSlash(this.physics.x + this.physics.facing * (e.x - 10), this.physics.y - (e.y - 4), this.physics.facing), this.emitSpeciesEmote("caught", "#e07569", 12), this.bond(.03, "boredom"), this.drives.relieve("boredom", .3), this.playSound("swat", .85), this.enter("boing", 560, t, {
					priority: 2,
					force: !0
				});
			} else this.emitSpeciesEmote("missed", "#6b7a72", 12), this.enter("idle-stand", 650, t, {
				priority: 1,
				force: !0
			}), this.species.temperament.pride > .45 && (this.pendingSaveFace = !0);
			this.nextDecisionAt = t + r(1800, 3200);
			return;
		}
		let a = n ?? this.lastLayout;
		if (a && this.species.behaviors?.hooks?.onLand) {
			let n = this.buildContext(.016, t, a);
			if (this.species.behaviors.hooks.onLand(n, e)) return;
		}
		if (e.dropHeight > 105) {
			let n = o(.24 + this.species.temperament.chaos * .28, .2, .55);
			Math.random() < n ? (this.particles.emitDust(this.physics.x, e.surface.y, 1.8), this.physics.squash.value = .58, this.enter("dizzy", 1050, t, {
				locked: !1,
				priority: 3,
				force: !0
			}), this.drives.raise("grooming", .25), this.emitSpeciesEmote("crashLand", "#b4492f"), this.species.temperament.pride > .45 && (this.pendingSaveFace = !0)) : (this.enter("idle-stand", 800, t, {
				priority: 2,
				force: !0
			}), this.emitSpeciesEmote("safeLand", "#588976"));
		} else {
			if (this.pendingBehavior) {
				let e = this.pendingBehavior;
				if (this.pendingBehavior = null, t < e.expiresAt && a && this.triggerBehavior(e.id, a, t)) return;
			}
			this.enter("idle-stand", 850, t, {
				priority: 1,
				force: !0
			}), this.nextDecisionAt = t + r(1600, 3e3);
		}
	}
	onPeerEncounter(e, t, n) {
		if (!this.isBusyForSocial) {
			if (this.drives.excite(.2), this.drives.relieve("social", .2), this.senses.notePeer(e.x), this.physics.facing = e.x >= this.physics.x ? 1 : -1, t === "swat") {
				this.enter("peer-greet", 620, n, {
					locked: !0,
					priority: 2,
					force: !0
				}), this.activityState.swat = !0, this.physics.squash.impulse(2), this.playSound("swat", .75);
				let e = this.metrics.paw;
				this.particles.emitSlash(this.physics.x + this.physics.facing * (e.x - 4), this.physics.y - e.y, this.physics.facing), this.emitSpeciesEmote("peerSwat", "#c4633e");
			} else this.enter("peer-greet", 950, n, {
				locked: !1,
				priority: 2,
				force: !0
			}), this.activityState.swat = !1, this.physics.hop.impulse(-150), this.physics.squash.impulse(1.6), this.playSound("boing", .75), this.emitSpeciesEmote("peerGreet", "#e07569");
		}
	}
	recoverEnergy(e) {
		this.mood.energy = o(this.mood.energy + Math.max(0, e) / 18e5, 0, 1);
	}
	onReturnFromBackground(e, t) {
		this.recoverEnergy(e), this.drives.evolveOffline(e), e < 35e3 || this.physics.mode !== "ground" || this.slot.tags.has("asleep") || (this.physics.squash.impulse(1.6), (this.species.temperament.aloofness < .4 || this.mood.affection >= .75) && this.physics.hop.impulse(-190), this.playSound("welcome", .8), this.emitSpeciesEmote("welcomeBack", "#588976"));
	}
	react(e, t, n) {
		if (this.physics.mode === "ground" && !(e === "typing" && this.slot.tags.has("asleep"))) {
			if (t != null && Math.abs(t - this.physics.x) > 18 && (this.physics.facing = t > this.physics.x ? 1 : -1), e === "typing") {
				if (t != null && this.senses.watchTyping(t, n + 1500), this.isOnCooldown("typing", n)) return;
				this.setCooldown("typing", 650, n), this.physics.squash.impulse(1.05), t != null && this.onNoise(t, n);
			} else this.drives.excite(e === "curious" ? .15 : .3), e === "celebrate" ? this.enter("celebrate", 1200, n, {
				locked: !0,
				priority: 3,
				force: !0
			}) && (this.physics.squash.value = .76, this.physics.squash.impulse(4.8), this.physics.hop.impulse(-280), this.particles.emitConfetti(this.physics.x, this.physics.y, 16), this.playSound("celebrate"), this.emitSpeciesEmote("celebrate", "#e86f68")) : e === "happy" ? this.enter("boing", 560, n, {
				locked: !0,
				priority: 2
			}) && (this.physics.squash.value = .8, this.physics.squash.impulse(4), this.physics.hop.impulse(-210), this.playSound("boing"), this.emitSpeciesEmote("greet", "#e07569")) : e === "curious" ? (this.physics.squash.impulse(1.2), this.emitSpeciesEmote("curious", "#588976")) : e === "startle" && this.enter("startle", 550, n, {
				locked: !0,
				priority: 3
			}) && (this.physics.hop.impulse(-190), this.playSound("startle"), this.emitSpeciesEmote("startle", "#c4633e"));
		}
	}
	triggerBehavior(t, n, r) {
		let i = e(this.species).find((e) => e.id === t);
		if (!i || this.coyoteFallAt !== null) return !1;
		if (this.physics.mode === "arc" || this.physics.mode === "air") return this.pendingBehavior = {
			id: t,
			expiresAt: r + 1800
		}, !0;
		if (this.physics.mode !== "ground") return !1;
		this.pendingBehavior = null, this.pendingJump = null, this.pendingSaveFace = !1, this.propAI.cancel();
		let a = this.buildContext(.016, r, n);
		return this.memory.lastAt.set(i.id, r), i.enter(a), this.slot.behaviorSpec = i, t !== "wander" && Number.isFinite(this.slot.until) && (this.propSuppressUntil = this.slot.until, this.suppressedPropUids = new Set(this.props.props.map((e) => e.uid))), !0;
	}
	commandWalk(e, n) {
		if (this.physics.mode !== "ground" || this.coyoteFallAt !== null) return;
		let i = e.allSurfaces.find((e) => e.id === this.physics.groundedSurfaceId) ?? e.floor;
		if (i.isViewportFloor && e.fences) {
			let t = e.fences.find((t) => t.bottom + e.bodyHeight <= i.y);
			if (t) {
				this.abandonPlans(), this.propAI.cancel(), this.enter("wander", 1e400, n, { force: !0 });
				let r = this.physics.x < (t.left + t.right) / 2;
				this.activityState.fenceWalkTo = o(r ? t.right + e.minX + 8 : t.left - e.minX - 8, i.left, i.right);
				return;
			}
		}
		let a = e.platforms.filter((e) => e.id !== i.id);
		if (a.length > 0) {
			let e = t(a), i = r(e.left + 16, Math.max(e.left + 16, e.right - 16));
			this.scheduleJump(e, i, n, !1);
		} else this.triggerBehavior("wander", e, n);
	}
	commandJump(e, t) {
		if (this.physics.mode !== "ground" || this.coyoteFallAt !== null) return;
		let n = e.allSurfaces.find((e) => e.id === this.physics.groundedSurfaceId) ?? e.floor;
		if (n.isViewportFloor && e.platforms.length > 0) {
			let n = e.platforms[e.platforms.length - 1];
			this.scheduleJump(n, o(this.physics.x, n.left + 12, n.right - 12), t, !1);
			return;
		}
		let r = o(this.physics.x + this.physics.facing * 90, n.left, n.right);
		this.scheduleJump(n, r, t, !1);
	}
	commandSleep(e) {
		this.physics.mode === "ground" && this.coyoteFallAt === null && this.enter("sleep", r(16e3, 26e3), e, {
			priority: 2,
			force: !0
		});
	}
	scheduleJump(e, t, n, r) {
		this.physics.facing = t >= this.physics.x ? 1 : -1, this.physics.squash.target = r ? .72 : .78;
		let i = (r ? 380 : 250) / o(this.speed, .4, 2.4);
		this.enter("crouch-prop", i + 40, n, {
			locked: !0,
			priority: 3,
			force: !0
		}), this.pendingJump = {
			surface: e,
			x: t,
			triggerAt: n + i,
			pounce: r
		};
	}
	step(e, t, n) {
		this.lastLayout = n, this.clock = t, this.hourNow = this.circadian ? this.getHour() : null, this.circadianNow = this.traits.rhythm.level(this.hourNow), this.drives.step(e, {
			activity: this.slot.activity,
			tags: this.slot.tags,
			temperament: this.species.temperament,
			circadian: this.circadianNow,
			foodAvailable: this.props.offersTreats
		}), this.props.treatBias = o((this.mood.hunger - .55) / .4, 0, .85), this.senses.decay(e), this.stepExertion(e), this.think(e, t, n), this.senses.updateEyes(e, t, p(this.species, this.bodyInput(t, null)), this.restingLid(t));
	}
	stepExertion(e) {
		let t = this.slot.tags, n = t.has("sprint") || t.has("exertion") && this.physics.groundSpeed > 50;
		this.exertion = o(this.exertion + (n ? e * .34 : -e * .075), 0, 1), this.pantPhase += e * Math.PI * 2 * (1.8 + this.exertion * 2.6);
	}
	restingLid(e) {
		if (this.senses.focused || this.physics.mode !== "ground") return 0;
		let t = 0;
		return this.slot.activity === "rest" && e - this.slot.startedAt > 4e3 && (t = .24), this.mood.energy < .42 && this.slot.tags.has("at-ease") && (t = .38), t;
	}
	maybeSlowBlink(e) {
		if (!this.species.bodyLanguage?.slowBlink) return;
		let t = this.interaction.pointer;
		if (t.x == null || t.y == null || !this.slot.tags.has("at-ease") || this.mood.annoyed > .2 || this.isOnCooldown("slowBlink", e)) return;
		let n = e - t.lastMoveAt;
		if (n < 900 || n > 6e3) return;
		let i = this.headPoint();
		Math.hypot(t.x - i.x, t.y - i.y) > 130 || this.mood.affection < .12 + this.species.temperament.aloofness * .25 || (this.setCooldown("slowBlink", r(22e3, 38e3), e), this.senses.startSlowBlink(e), this.senses.holdGaze(t.x, t.y, e + 1700), this.emitSpeciesEmote("slowBlink", "#e07569"), this.bond(.02, "social"), this.drives.relieve("social", .12));
	}
	think(e, n, r) {
		if (this.physics.mode === "held") {
			this.interaction.stepHeld(n);
			return;
		}
		if (this.coyoteFallAt !== null) {
			n >= this.coyoteFallAt && (this.coyoteFallAt = null, this.physics.launchFreefall(0, 75), this.enter("fall", 1e400, n, {
				locked: !1,
				priority: 4,
				force: !0
			}));
			return;
		}
		if (typeof this.activityState.fenceWalkTo == "number" && this.physics.mode === "ground") {
			let t = this.activityState.fenceWalkTo - this.physics.x;
			this.physics.facing = t > 0 ? 1 : -1, (!r.fences || Math.abs(t) < 5 || n - this.slot.startedAt > 8e3 || this.physics.walkStep(this.species.personality.chaseSpeed * this.speed, e, r.floor)) && this.enter("idle-stand", 500, n, { force: !0 });
			return;
		}
		if (this.pendingJump && n >= this.pendingJump.triggerAt) {
			let { surface: e, x: t, pounce: i } = this.pendingJump;
			this.pendingJump = null;
			let a = r.allSurfaces.find((t) => t.id === e.id), o = a && r.fences ? I(r, a, t) : t;
			if (!a || o === void 0) {
				this.enter("idle-stand", 600, n, {
					priority: 1,
					force: !0
				});
				return;
			}
			this.particles.emitDust(this.physics.x, this.physics.y, i ? .95 : .65), !i && a.y < this.physics.y - 30 && Math.random() < .3 && this.playSound("hop", .45), this.physics.launchArcJump(a, o, i, this.speed), this.enter(i ? "pounce-prop" : "jump", 1400, n, {
				locked: !0,
				priority: 3,
				force: !0
			});
			return;
		}
		if (this.mood.annoyed = Math.max(0, this.mood.annoyed - e * .08), this.stepRestAndEffort(e, n), this.observe(n), this.physics.mode !== "ground" || this.propAI.checkHeadBonk(this, n, r)) return;
		if (this.pendingSaveFace && n >= this.slot.until) {
			this.pendingSaveFace = !1, this.emitSpeciesEmote("saveFace", "#6b7a72"), this.enter("sit", 2400, n, {
				priority: 1,
				force: !0
			});
			let e = this.species.routines?.saveFace;
			e && (this.queuedBehavior = {
				id: e,
				notBefore: n + 1100,
				expiresAt: n + 4e3
			});
			return;
		}
		let i = n - this.slot.startedAt, a = this.slot.until - this.slot.startedAt, s = this.slot.behaviorSpec;
		if (s?.relieves && s.activity === this.slot.activity) {
			let t = o(a / 1e3, 1.5, 12);
			for (let n of Y) {
				let r = s.relieves[n];
				r && this.drives.relieve(n, r * e / t);
			}
		}
		if (this.maybeSlowBlink(n), this.species.behaviors?.hooks?.onActivityStep) {
			let t = this.buildContext(e, n, r);
			if (this.species.behaviors.hooks.onActivityStep(t, this.slot.activity, i, a)) {
				n >= this.slot.until && this.enter("rest", 1e400, n, { force: !0 });
				return;
			}
		}
		let c = n < this.propSuppressUntil ? this.suppressedPropUids : void 0;
		if (!this.propAI.step(this, e, n, r, c)) {
			if (this.slot.behaviorSpec?.step) {
				let t = this.buildContext(e, n, r);
				if (this.slot.behaviorSpec.step(t, i, a), this.physics.mode !== "ground") return;
			}
			if (this.slot.activity === "celebrate" && i > 420 && !this.activityState.hop2 && (this.activityState.hop2 = !0, this.physics.facing = this.physics.facing === 1 ? -1 : 1, this.physics.hop.impulse(-240), this.physics.squash.impulse(3.2)), n >= this.slot.until) {
				if (this.slot.activity === "angry") {
					if (this.species.temperament.aloofness > .45) {
						this.physics.facing = this.physics.facing === 1 ? -1 : 1, this.enter("sulk", 5200, n, {
							priority: 2,
							force: !0
						}), this.emitSpeciesEmote("sulk", "#6b7a72");
						return;
					}
					this.enter("sit", 2e3, n, { force: !0 }), this.nextDecisionAt = n + 2e3;
					return;
				}
				let e = this.slot.tags.has("asleep");
				if (this.enter("rest", 1e400, n, { force: !0 }), this.nextDecisionAt = n + this.nextIdleDelay(n), e && Math.random() < .85) {
					let e = this.species.routines?.wake;
					this.queuedBehavior = {
						id: e?.length ? t(e) : Math.random() < .65 ? "stretch" : "yawn",
						notBefore: n + 700,
						expiresAt: n + 6e3
					};
				}
			}
			if (this.slot.tags.has("at-ease")) {
				let t = this.queuedBehavior;
				if (t && n >= t.notBefore && (this.queuedBehavior = null, n < t.expiresAt && this.triggerBehavior(t.id, r, n))) return;
				n >= this.nextDecisionAt && this.pickNextAutonomousBehavior(e, n, r);
			}
		}
	}
	stepRestAndEffort(e, n) {
		let i = this.slot.tags;
		this.slot.activity === "sleep" ? (this.mood.energy = o(this.mood.energy + e * .06, 0, 1), n >= this.nextSleepZAt && (this.nextSleepZAt = n + 1500, this.particles.emitEmote(this.physics.x + this.physics.facing * 12, this.physics.y - (this.metrics.emoteY - 12), t(this.species.personality.emotes.sleep), "#588976"))) : i.has("asleep") && (this.mood.energy = o(this.mood.energy + e * .035, 0, 1)), i.has("asleep") ? n >= this.nextDreamAt && (this.nextDreamAt = n + r(7e3, 16e3), n - this.slot.startedAt > 5e3 && (this.dreamUntil = n + 900, this.physics.squash.impulse(r(-.3, .3)), Math.random() < .4 && (this.emitSpeciesEmote("dream", "#7b8c82"), Math.random() < .5 && this.playSound("dream", .3)))) : i.has("exertion") && (this.mood.energy = o(this.mood.energy - e * .018, .15, 1));
	}
	observe(e) {
		let t = this.slot.activity, n = this.interaction.pointer, r = this.props.props.find((e) => !e.unreachable && e.uid === this.propAI.activePropUid);
		this.senses.observe({
			now: e,
			activity: t,
			tags: this.slot.tags,
			grounded: this.physics.mode === "ground",
			x: this.physics.x,
			facing: this.physics.facing,
			head: this.headPoint(),
			pointer: n,
			prop: r ? {
				x: r.x,
				y: r.y - r.height * .5
			} : null,
			stalkingCursor: this.pendingCursorPounce && (t === "crouch-prop" || t === "pounce-prop"),
			arousal: this.mood.arousal
		}) && n.x != null && this.onNoise(n.x, e);
	}
	pickNextAutonomousBehavior(t, n, r) {
		let i = this.buildContext(t, n, r);
		if (this.mood.energy < .42 && this.triggerBehavior("nod-off", r, n)) {
			this.thought = {
				chosenId: "nod-off",
				chosenLabel: "打瞌睡",
				candidates: [],
				urge: "sleep"
			};
			return;
		}
		let a = ot(e(this.species), i, this.memory), o = st(a);
		o && (this.thought = ct(o, a, this.drives.mostUrgent()?.name ?? null), this.memory.lastAt.set(o.spec.id, n), o.spec.enter(i), this.slot.behaviorSpec = o.spec), this.nextDecisionAt = n + this.nextIdleDelay(n);
	}
	bodyInput(e, t) {
		return {
			activity: this.slot.activity,
			tags: this.slot.tags,
			mode: this.physics.mode,
			mood: this.mood,
			irritation: this.interaction.irritation(e),
			groundSpeed: this.physics.groundSpeed,
			elapsedMs: e - this.slot.startedAt,
			dreaming: e < this.dreamUntil,
			focused: this.senses.focused,
			hour: this.hourNow,
			stroked: t,
			state: this.activityState
		};
	}
	resolveVisual(e) {
		let t = this.resolvePose(e), n = this.slot.activity, r = this.slot.tags, i = this.physics.mode === "ground", a = t.pose, s = t.breath ?? 0, c = this.physics.groundSpeed, l = this.species.personality.gallopSpeed, u = !1, d = !1;
		if (i && this.traits.stridePoses.has(a)) {
			u = c > 2, d = u && l !== void 0 && c >= l;
			let e = d ? this.traits.runCycle : this.traits.walkCycle;
			a = u ? e[Math.floor(this.physics.stridePhase * e.length) % e.length] : "stand";
		}
		i && this.exertion > .05 && r.has("at-ease") && (s += Math.sin(this.pantPhase) * .024 * this.exertion);
		let f = this.interaction.touchColumn(e), p = i && f !== null && this.mood.annoyed < .4 && n !== "angry" && n !== "sulk" && n !== "startle", m = p ? f >= this.metrics.rumpColumn && !r.has("deep-rest") ? "rump" : "back" : null, g = this.bodyInput(e, m), ee = {
			..._(this.species, g),
			...t.tail
		}, v = {
			...je,
			phase: this.physics.stridePhase,
			touchX: p ? f : null
		};
		return i ? u ? (v.breathAmp = 0, v.gallop = +!!d, v.gait = d ? 0 : o(c / 40, .55, 1)) : r.has("deep-rest") ? (v.breathHz = .26, v.breathAmp = 1) : r.has("at-ease") ? (v.breathHz = .36 + this.exertion * 1.3, v.breathAmp = .8 + this.exertion * .4) : (v.breathHz = .42, v.breathAmp = .6) : v.breathAmp = 0, Object.assign(v, h(this.species, g), t.spine), {
			pose: a,
			breath: s,
			shakeX: t.shakeX ?? 0,
			tail: ee,
			spine: v,
			ears: this.senses.earFlick(e),
			lid: t.lid ?? 0
		};
	}
	currentPosture(e) {
		return Ae(this.resolvePose(e).pose, this.species.poses);
	}
	hasLiveEyes(e) {
		return !!this.species.eyeAnchors?.[e]?.length;
	}
	resolvePose(e) {
		if (this.physics.mode === "held") return {
			pose: Math.max(0, e - this.interaction.heldStartedAt) < 380 ? "held1" : "held2",
			breath: Math.sin(e / 620) * .022,
			shakeX: 0
		};
		if (this.physics.mode === "arc") {
			let e = this.physics.arcProgress;
			return {
				pose: e < .34 ? "jump" : e < .86 ? this.physics.isPouncing ? "pounce" : "jump" : "land",
				breath: 0,
				shakeX: 0
			};
		}
		if (this.physics.mode === "air") return {
			pose: this.physics.vy > 180 ? "land" : "jump",
			breath: 0,
			shakeX: 0
		};
		if (this.coyoteFallAt !== null) return {
			pose: "alert",
			breath: 0,
			shakeX: Math.sin(e / 18) * 1.8
		};
		let t = this.slot.activity, n = e - this.slot.startedAt, r = this.slot.behaviorSpec?.resolveVisual ?? this.traits.visualOf(t);
		if (r && this.lastLayout) {
			let t = r(this.buildContext(.016, e, this.lastLayout), n, this.slot.until - this.slot.startedAt);
			if (t) return t;
		}
		return W(t, {
			now: e,
			elapsedMs: n,
			speed: this.speed,
			breath: Math.sin(e / 680) * .018,
			state: this.activityState,
			blinkFrame: (t) => this.senses.blinking(e) && !this.hasLiveEyes(t),
			hasLiveEyes: (e) => this.hasLiveEyes(e),
			purrPosture: this.interaction.purrPosture,
			stridePose: this.traits.walkCycle[0],
			teaseSwat: e < this.propAI.teaseSwatUntil,
			bipedal: this.propAI.approach === "bipedal"
		});
	}
}, ht = [
	"#e86f68",
	"#f5c754",
	"#588976",
	"#5698c6",
	"#ee9aa0",
	"#e6a56b"
], gt = 1, _t = class {
	particles = [];
	emitEmote(e, t, n, i = "#e07569") {
		this.particles.push({
			id: gt++,
			kind: "emote",
			text: n,
			color: i,
			x: e + r(-10, 10),
			y: t,
			vx: r(-14, 14),
			vy: -48,
			size: 13,
			rotation: r(-6, 6),
			age: 0,
			lifetime: .95,
			opacity: 1,
			scale: .5
		});
	}
	emitDust(e, t, n = 1) {
		let i = Math.min(8, Math.max(3, Math.round(3 + n * 3)));
		for (let a = 0; a < i; a++) {
			let i = a % 2 == 0 ? -1 : 1;
			this.particles.push({
				id: gt++,
				kind: "dust",
				color: "#c9c1b0",
				x: e + i * r(6, 22),
				y: t - r(1, 5),
				vx: i * r(28, 72) * Math.min(1.5, n),
				vy: -r(16, 48),
				size: r(4, 7),
				rotation: 0,
				age: 0,
				lifetime: r(.32, .52),
				opacity: .85,
				scale: 1
			});
		}
	}
	emitCrumbs(e, t, n = "#d89b58") {
		for (let i = 0; i < 5; i++) this.particles.push({
			id: gt++,
			kind: "crumb",
			color: n,
			x: e + r(-8, 8),
			y: t - r(4, 10),
			vx: r(-68, 68),
			vy: -r(70, 145),
			size: r(3, 5),
			rotation: r(0, 360),
			age: 0,
			lifetime: r(.38, .62),
			opacity: 1,
			scale: 1
		});
	}
	emitSlash(e, t, n) {
		this.particles.push({
			id: gt++,
			kind: "slash",
			color: "#ee9a88",
			x: e,
			y: t,
			vx: n * 28,
			vy: -10,
			size: 3,
			rotation: 0,
			age: 0,
			lifetime: .22,
			opacity: 1,
			scale: .85,
			flipX: n > 0
		});
	}
	emitConfetti(e, n, i = 14) {
		for (let a = 0; a < i; a++) {
			let i = r(-Math.PI * .88, -Math.PI * .12), a = r(120, 270);
			this.particles.push({
				id: gt++,
				kind: "confetti",
				color: t(ht),
				x: e + r(-12, 12),
				y: n - r(18, 42),
				vx: Math.cos(i) * a,
				vy: Math.sin(i) * a,
				size: r(4, 6),
				rotation: r(0, 360),
				age: 0,
				lifetime: r(.75, 1.25),
				opacity: 1,
				scale: 1
			});
		}
	}
	step(e) {
		for (let t = this.particles.length - 1; t >= 0; t--) {
			let n = this.particles[t];
			if (n.age += e, n.age >= n.lifetime) {
				this.particles.splice(t, 1);
				continue;
			}
			let r = n.age / n.lifetime;
			n.kind === "emote" ? (n.x += n.vx * e, n.y += n.vy * e * (1 - r * .55), n.scale = r < .18 ? .5 + r / .18 * .72 : r < .35 ? 1.22 - (r - .18) / .17 * .22 : 1, n.opacity = r > .65 ? 1 - (r - .65) / .35 : 1) : n.kind === "dust" ? (n.x += n.vx * e, n.y += n.vy * e, n.vx *= .08 ** e, n.scale = 1 + r * .6, n.opacity = (1 - r) * .75) : n.kind === "crumb" ? (n.vy += 620 * e, n.x += n.vx * e, n.y += n.vy * e, n.rotation += 260 * e, n.opacity = r > .65 ? 1 - (r - .65) / .35 : 1) : n.kind === "confetti" ? (n.vy += 420 * e, n.vx *= .35 ** e, n.x += n.vx * e, n.y += n.vy * e, n.rotation += 340 * e, n.opacity = r > .68 ? 1 - (r - .68) / .32 : 1) : n.kind === "slash" && (n.x += n.vx * e, n.y += n.vy * e, n.scale = .85 + r * .45, n.opacity = 1 - r * r);
		}
	}
	clear() {
		this.particles.length = 0;
	}
}, vt = 1, yt = class {
	peers = /* @__PURE__ */ new Map();
	lastEncounterAt = 0;
	register(e, t) {
		let n = `peer-${vt++}`;
		return this.peers.set(n, {
			id: n,
			getSnapshot: e,
			onEncounter: t
		}), {
			id: n,
			unregister: () => {
				this.peers.delete(n);
			}
		};
	}
	get peerCount() {
		return this.peers.size;
	}
	checkEncounter(e, t, n) {
		if (this.peers.size < 2 || t - this.lastEncounterAt < 11e3) return null;
		let r = this.peers.get(e);
		if (!r) return null;
		let i = r.getSnapshot();
		if (i.busy || !i.surfaceId) return null;
		for (let [r, a] of this.peers) {
			if (r === e) continue;
			let o = a.getSnapshot();
			if (!(o.busy || o.surfaceId !== i.surfaceId) && Math.abs(o.x - i.x) < 88) {
				this.lastEncounterAt = t;
				let e = Math.random() < n * .55 ? "swat" : "greet";
				return a.onEncounter(i, e === "swat" ? "swat" : "greet", t), {
					peer: o,
					kind: e
				};
			}
		}
		return null;
	}
}, bt = new yt(), xt = 1580;
function St(e) {
	return o(21 + e * .16, 24, 52);
}
var Ct = class {
	x = 240;
	y = 240;
	vx = 0;
	vy = 0;
	facing = -1;
	mode = "ground";
	groundedSurfaceId = null;
	lastGroundedY = 0;
	groundSpeed = 0;
	stridePhase = 0;
	walkRequested = !1;
	lastWalkFacing = -1;
	bouncedInAir = !1;
	arc = null;
	get arcTargetSurfaceId() {
		return this.mode === "arc" ? this.arc?.targetSurfaceId ?? null : null;
	}
	squash = new a(1, 310, 12);
	tilt = new a(0, 130, 8);
	hop = new a(0, 420, 17);
	configureBounce(e, t) {
		this.squash.stiffness = e, this.squash.damping = t;
	}
	perch(e, t = this.x) {
		this.x = o(t, e.left, e.right), this.y = e.y, this.vx = 0, this.vy = 0, this.mode = "ground", this.groundedSurfaceId = e.id, this.lastGroundedY = e.y, this.bouncedInAir = !1, this.arc = null, this.groundSpeed = 0, this.tilt.target = 0, this.squash.target = 1;
	}
	reconcileWithLayout(e) {
		if (this.mode === "held" || this.mode === "arc" || this.mode === "air") return this.x = o(this.x, e.minX, e.maxX), { footingLost: !1 };
		let t = e.allSurfaces.find((e) => e.id === this.groundedSurfaceId);
		if (!t) return this.groundedSurfaceId = null, this.lastGroundedY = this.y, { footingLost: !0 };
		let n = this.y;
		if (this.y = t.y, this.x < t.left || this.x > t.right) {
			if (t.isViewportFloor) this.x = o(this.x, t.left, t.right);
			else if (Math.abs(this.x - o(this.x, t.left, t.right)) > 26) return this.groundedSurfaceId = null, this.lastGroundedY = n, { footingLost: !0 };
			else this.x = o(this.x, t.left, t.right);
		}
		return this.lastGroundedY = this.y, {
			footingLost: !1,
			surface: t
		};
	}
	launchFreefall(e = 0, t = 0) {
		this.mode = "air", this.groundedSurfaceId = null, this.lastGroundedY = this.y, this.vx = e, this.vy = t, this.bouncedInAir = !1, this.arc = null;
	}
	get isPouncing() {
		return this.mode === "arc" && !!this.arc?.pounce;
	}
	get arcProgress() {
		return this.mode !== "arc" || !this.arc || this.arc.duration <= 0 ? 0 : o(this.arc.elapsed / this.arc.duration, 0, 1);
	}
	launchArcJump(e, t, n = !1, r = 1) {
		let i = o(t, e.left, e.right), a = i - this.x, s = e.y - this.y, c = Math.hypot(a, s), l = o(r, .4, 2.4), u = (n ? o(.42 + c / 760, .42, .64) : o(.5 + c / 860, .5, .86)) / l, d = n ? o(24 + c * .16, 24, 52) : o(Math.max(42, Math.abs(s) * .3 + 32), 42, 125);
		Math.abs(a) > 4 && (this.facing = a > 0 ? 1 : -1), this.mode = "arc", this.groundedSurfaceId = null, this.lastGroundedY = this.y, this.vx = 0, this.vy = 0, this.arc = {
			startX: this.x,
			startY: this.y,
			endX: i,
			endY: e.y,
			peakHeight: d,
			elapsed: 0,
			duration: u,
			targetSurfaceId: e.id,
			pounce: n
		}, this.squash.value = n ? 1.24 : 1.2, this.squash.target = 1, this.squash.impulse(-.55);
	}
	walkStep(e, t, n) {
		this.walkRequested = !0, this.facing !== this.lastWalkFacing && (this.groundSpeed *= .3, this.lastWalkFacing = this.facing);
		let r = Math.max(240, e * 4.2);
		return this.groundSpeed = this.groundSpeed < e ? Math.min(e, this.groundSpeed + r * t) : Math.max(e, this.groundSpeed - r * 1.5 * t), this.advanceOnGround(this.groundSpeed * t, n);
	}
	lunge(e) {
		this.mode === "ground" && (this.lastWalkFacing = this.facing, this.groundSpeed = Math.max(this.groundSpeed, e));
	}
	advanceOnGround(e, t) {
		let n = this.x, r = this.x + this.facing * e, i = !1;
		r <= t.left ? (this.x = t.left, i = !0) : r >= t.right ? (this.x = t.right, i = !0) : (this.x = r, this.y = t.y);
		let a = Math.abs(this.x - n);
		return a > 0 && (this.stridePhase = (this.stridePhase + a / St(this.groundSpeed)) % 1), i && (this.groundSpeed = 0), i;
	}
	findSurfaceBelow(e, t, n, r) {
		for (let i of e.allSurfaces) if (!e.fences?.some((e) => e.roof === i) && t >= i.left - 8 && t <= i.right + 8 && i.y >= n - 2 && i.y <= r + 1) return i;
	}
	step(e, t, n = this.x, r = this.y) {
		let i = this.mode === "arc", a = null;
		if (this.mode !== "ground") this.groundSpeed = 0;
		else if (!this.walkRequested && this.groundSpeed > 0) {
			let n = Math.max(380, this.groundSpeed * 7);
			this.groundSpeed = Math.max(0, this.groundSpeed - n * e);
			let r = t.allSurfaces.find((e) => e.id === this.groundedSurfaceId);
			r && this.groundSpeed > 0 && this.advanceOnGround(this.groundSpeed * e, r);
		}
		if (this.walkRequested = !1, this.mode === "arc" && this.arc) {
			this.arc.elapsed += e;
			let n = Math.min(1, this.arc.elapsed / this.arc.duration), r = 1 - (1 - n) ** 1.45, i = this.arc.startX + (this.arc.endX - this.arc.startX) * r, s = this.arc.startY + (this.arc.endY - this.arc.startY) * n, c = Math.sin(Math.PI * n) * this.arc.peakHeight;
			this.x = o(i, t.minX, t.maxX), this.y = Math.max(t.minY, s - c);
			let l = this.arc.pounce ? 11 : 9;
			if (this.tilt.target = -this.facing * Math.cos(Math.PI * n) * l, n >= 1) {
				let e = this.arc.pounce, n = t.allSurfaces.find((e) => e.id === this.arc.targetSurfaceId);
				if (!n) this.launchFreefall(0, 60);
				else {
					let r = t.fences && !t.fences.some((e) => e.roof === n) ? I(t, n, this.arc.endX) : this.arc.endX;
					if (r === void 0) this.launchFreefall(0, 60);
					else {
						let t = Math.max(0, n.y - this.lastGroundedY);
						this.perch(n, r);
						let i = e ? 360 : 320;
						this.applyLandingSquash(i), a = {
							surface: n,
							impactSpeed: i,
							dropHeight: t,
							final: !0
						};
					}
				}
			}
		} else if (this.mode === "air") {
			let n = this.y;
			this.vy += xt * e, this.vx *= .32 ** e;
			let r = this.x + this.vx * e, i = o(r, t.minX, t.maxX);
			r !== i && (this.vx *= -.42), this.x = i;
			let s = this.y + this.vy * e;
			s < t.minY && (s = t.minY, this.vy = Math.abs(this.vy) * .35), this.tilt.target = o(this.vx * .024, -18, 18);
			let c = this.vy >= 0 ? this.findSurfaceBelow(t, this.x, n, s) : void 0;
			if (c) {
				let e = this.vy, t = Math.max(0, c.y - this.lastGroundedY);
				this.y = c.y, this.applyLandingSquash(e), e > 240 && !this.bouncedInAir ? (this.vy = -e * .28, this.vx *= .65, this.bouncedInAir = !0, a = {
					surface: c,
					impactSpeed: e,
					dropHeight: t,
					final: !1
				}) : (this.perch(c, this.x), a = {
					surface: c,
					impactSpeed: e,
					dropHeight: t,
					final: !0
				});
			} else if (s >= t.floor.y) {
				let e = Math.max(120, this.vy), n = Math.max(0, t.floor.y - this.lastGroundedY);
				this.applyLandingSquash(e), this.perch(t.floor, this.x), a = {
					surface: t.floor,
					impactSpeed: e,
					dropHeight: n,
					final: !0
				};
			} else this.y = s;
		}
		if (t.roomId && this.mode !== "held" && (this.x = o(this.x, t.minX, t.maxX), this.y = o(this.y, t.minY, t.floor.y)), !i && t.fences && this.mode !== "held") {
			let e = F(t.fences, n, r, this.x, this.y, t.minX, t.bodyHeight, t.viewportWidth);
			if (e && e.fence.roof !== a?.surface) {
				if (this.x = e.x, this.y = e.y, e.face === "top") {
					let t = e.fence.roof, n = Math.max(0, this.vy), r = Math.max(0, e.y - this.lastGroundedY);
					this.perch(t, e.x), a = {
						surface: t,
						impactSpeed: n,
						dropHeight: r,
						final: !0
					};
				} else {
					let t = e.face === "left" ? -1 : +(e.face === "right");
					t && (this.facing = t), this.groundSpeed = 0, (this.mode !== "ground" || a) && (this.launchFreefall(t * 150, t ? 30 : Math.max(30, this.vy)), a = null);
				}
			}
		}
		return this.squash.step(e), this.tilt.step(e), this.hop.step(e), a;
	}
	applyLandingSquash(e) {
		let t = o(e / 900, .16, .44);
		this.squash.value = o(1 - t, .56, .9), this.squash.impulse(-t * 4.5), this.squash.target = 1;
	}
	getAltitude(e) {
		if (this.mode === "ground") return 0;
		let t = this.findSurfaceBelow(e, this.x, this.y, e.floor.y) ?? e.floor;
		return Math.max(0, t.y - this.y);
	}
};
// src/core/pet-position.ts
function wt(e, t) {
	let n = t.allSurfaces.find((t) => t.id === e.groundedSurfaceId), r = {
		x: e.x / Math.max(1, t.viewportWidth),
		y: e.y / Math.max(1, t.viewportHeight),
		facing: e.facing
	};
	return e.mode === "ground" && n && (r.surface = {
		floor: n.isViewportFloor,
		elementId: n.element?.id ?? "",
		label: n.label,
		offset: (e.x - n.left) / Math.max(1, n.right - n.left)
	}), r;
}
function Tt(e, t, n) {
	if (!n || !Number.isFinite(n.x) || !Number.isFinite(n.y)) return;
	let r = o(n.x * t.viewportWidth, t.minX, t.maxX), i = o(n.y * t.viewportHeight, t.minY, t.floor.y), a = n.surface;
	if (e.facing = n.facing === 1 ? 1 : -1, a && Number.isFinite(a.offset)) {
		let n = a.elementId ? t.platforms.filter((e) => e.element?.id === a.elementId) : [], s = n.length > 0 ? n : a.label ? t.platforms.filter((e) => e.label === a.label) : [], c = (e) => Math.hypot(e.left + a.offset * (e.right - e.left) - r, e.y - i), l = a.floor ? t.floor : s.sort((e, t) => c(e) - c(t))[0];
		if (l) {
			e.perch(l, l.left + (l.right - l.left) * o(a.offset, 0, 1));
			return;
		}
	}
	e.x = r, e.y = i, e.launchFreefall();
}
// src/core/platform-registry.ts
var Et = "__pixel_pet_floor__", Dt = 1;
function Ot(e) {
	return typeof e == "object" && !!e && "getBoundingClientRect" in e;
}
var kt = class {
	selectors = [];
	elements = /* @__PURE__ */ new Map();
	configs = /* @__PURE__ */ new Map();
	set(e) {
		this.selectors = [], this.elements.clear(), this.configs.clear();
		let t = e == null ? [] : Array.isArray(e) ? e : [e];
		for (let e of t) e && this.add(e);
	}
	add(e, t) {
		if (typeof e == "string") {
			let t = e.split(",").map((e) => e.trim()).filter(Boolean), n = !1;
			for (let e of t) this.selectors.includes(e) || (this.selectors.push(e), n = !0);
			return n;
		}
		if (Ot(e)) {
			let n = t;
			return this.elements.has(e) && this.elements.get(e) === n ? !1 : (this.elements.set(e, n), !0);
		}
		if (e.element) {
			let n = t ?? e.label;
			return this.elements.has(e.element) && this.elements.get(e.element) === n ? !1 : (this.elements.set(e.element, n), !0);
		}
		return this.configs.set(e, t ?? e.label), !0;
	}
	remove(e) {
		if (typeof e == "string") {
			let t = new Set(e.split(",").map((e) => e.trim()).filter(Boolean)), n = !1, r = this.selectors.filter((e) => !t.has(e));
			r.length !== this.selectors.length && (this.selectors = r, n = !0);
			for (let e of [...this.configs.keys()]) (e.selector && t.has(e.selector) || e.id && t.has(e.id)) && (this.configs.delete(e), n = !0);
			return n;
		}
		if (Ot(e)) return this.elements.delete(e);
		if (e.element) return this.elements.delete(e.element);
		if (this.configs.delete(e)) return !0;
		if (e.id) {
			for (let t of [...this.configs.keys()]) if (t.id === e.id) return this.configs.delete(t), !0;
		}
		return !1;
	}
	hasAny() {
		return this.selectors.length > 0 || this.elements.size > 0 || this.configs.size > 0;
	}
	allSelectors() {
		let e = [...this.selectors];
		for (let t of this.configs.keys()) t.selector && e.push(t.selector);
		return e;
	}
}, At = class {
	entries = /* @__PURE__ */ new Map();
	elementIds = /* @__PURE__ */ new WeakMap();
	listeners = /* @__PURE__ */ new Set();
	platformBucket = new kt();
	fenceBucket = new kt();
	ignoreSelector = "[data-pet-ignore]";
	rootEl = null;
	getStableElementId(e) {
		let t = this.elementIds.get(e);
		return t || (t = `el-${Dt++}`, this.elementIds.set(e, t)), t;
	}
	setRoot(e) {
		this.rootEl = e, this.notify();
	}
	setSelectors(e, t) {
		this.platformBucket.set(e), t !== void 0 && (this.ignoreSelector = t.trim() ? `[data-pet-ignore], ${t.trim()}` : "[data-pet-ignore]"), this.notify();
	}
	setFences(e) {
		this.fenceBucket.set(e), this.notify();
	}
	addPlatform(e, t) {
		Ot(e) ? this.register(e, t ?? "", !0) : typeof e != "string" && e.element ? this.register(e.element, t ?? e.label ?? "", !0) : this.platformBucket.add(e, t) && this.notify();
	}
	removePlatform(e) {
		Ot(e) ? (this.unregister(e), this.platformBucket.remove(e) && this.notify()) : (typeof e != "string" && e.element && this.unregister(e.element), this.platformBucket.remove(e) && this.notify());
	}
	addFence(e, t) {
		this.fenceBucket.add(e, t) && this.notify();
	}
	removeFence(e) {
		this.fenceBucket.remove(e) && this.notify();
	}
	hasSelectors() {
		return this.platformBucket.hasAny();
	}
	getSelectors() {
		return this.platformBucket.selectors;
	}
	register(e, t, n = !0) {
		let r = this.entries.get(e);
		r ? (r.label = t, r.enabled = n) : this.entries.set(e, {
			id: `platform-${Dt++}`,
			element: e,
			label: t,
			enabled: n
		}), e.dataset.petPlatform = n ? t || "platform" : "", this.notify();
	}
	update(e, t, n = !0) {
		let r = this.entries.get(e);
		r ? (r.label !== t || r.enabled !== n) && (r.label = t, r.enabled = n, e.dataset.petPlatform = n ? t || "platform" : "", this.notify()) : this.register(e, t, n);
	}
	unregister(e) {
		this.entries.delete(e) && (delete e.dataset.petPlatform, this.notify());
	}
	subscribe(e) {
		return this.listeners.add(e), () => {
			this.listeners.delete(e);
		};
	}
	notify() {
		for (let e of this.listeners) e();
	}
	getObservedElements() {
		let e = /* @__PURE__ */ new Set();
		for (let t of this.entries.values()) t.enabled && t.element.isConnected && e.add(t.element);
		for (let t of [...this.platformBucket.elements.keys(), ...this.fenceBucket.elements.keys()]) t.isConnected && !this.isIgnored(t) && e.add(t);
		if (typeof document < "u") {
			let t = this.rootEl ?? document;
			for (let n of [...this.platformBucket.allSelectors(), ...this.fenceBucket.allSelectors()]) try {
				t.querySelectorAll(n).forEach((t) => {
					this.isIgnored(t) || e.add(t);
				});
			} catch {}
			t.querySelectorAll("[data-pet-platform]").forEach((t) => {
				t.dataset.petPlatform?.trim() && !this.isIgnored(t) && e.add(t);
			});
		}
		return [...e];
	}
	measure(e, t) {
		let n = !!this.rootEl && this.rootEl.isConnected, r = n ? this.rootEl.getBoundingClientRect() : null, i = r ? r.left : 0, a = r ? r.top : 0, o = r ? r.width : typeof window < "u" ? window.innerWidth : 1024, s = r ? r.height : typeof window < "u" ? window.innerHeight : 768, c = Math.min(e, o / 2), l = Math.max(c, o - e), u = Math.max(t * .6, 24), d = [], f = /* @__PURE__ */ new Set(), p = (e, t, r) => {
			if (f.has(e) || !e.isConnected || n && !this.rootEl.contains(e) || this.isIgnored(e)) return;
			f.add(e);
			let o = e.getBoundingClientRect();
			if (o.width < 56 || o.height < 8) return;
			let u = o.top - a, p = o.left - i, m = o.right - i;
			if (u < 28 || u > s - 14 || m <= c || p >= l) return;
			let h = Math.min(34, Math.max(12, o.width * .12)), g = Math.max(c, p + h), _ = Math.min(l, m - h);
			g > _ || d.push({
				id: t,
				label: r || "平台",
				element: e,
				y: u,
				left: g,
				right: _,
				isViewportFloor: !1
			});
		};
		for (let e of this.entries.values()) e.enabled && p(e.element, e.id, e.label);
		for (let [e, t] of this.platformBucket.elements) p(e, this.getStableElementId(e), t || e.dataset.petPlatform?.trim() || e.getAttribute("aria-label") || "平台");
		let m = n ? this.rootEl : typeof document < "u" ? document : null;
		if (m) {
			for (let e of this.platformBucket.selectors) try {
				m.querySelectorAll(e).forEach((t) => {
					let n = t.dataset.petPlatform?.trim() || t.getAttribute("aria-label") || e;
					p(t, this.getStableElementId(t), n);
				});
			} catch {}
			m.querySelectorAll("[data-pet-platform]").forEach((e) => {
				let t = e.dataset.petPlatform?.trim();
				t && p(e, this.getStableElementId(e), t);
			});
		}
		let h = {
			id: Et,
			label: n ? "容器底部" : "屏幕底部",
			element: null,
			y: s,
			left: c,
			right: l,
			isViewportFloor: !0
		}, g = {
			viewportWidth: o,
			viewportHeight: s,
			minX: c,
			maxX: l,
			minY: u,
			platforms: d,
			floor: h,
			allSurfaces: []
		}, _ = (n, r, i, a, o, u, f, p) => {
			if (![
				a,
				o,
				u,
				f
			].every(Number.isFinite) || u <= 0 || f <= 0) return;
			let m = a + u, h = {
				element: r,
				id: n,
				label: i,
				y: o,
				isViewportFloor: !1,
				left: Math.max(c, a),
				right: Math.min(l, m)
			};
			p ? Se(g, h, a, m, o + f, e, t) : h.left < h.right && o >= 28 && o <= s - 14 && d.push(h);
		}, ee = (e, t) => {
			if (e.isConnected === !1 || n && typeof this.rootEl.contains == "function" && !this.rootEl.contains(e) || this.isIgnored(e)) return;
			let r = e.getBoundingClientRect();
			_(this.getStableElementId(e), e, t || e.getAttribute?.("aria-label") || "围栏", r.left - i, r.top - a, r.right - r.left, r.bottom - r.top, !0);
		}, v = (e, t, n) => {
			if (!m) return;
			let r;
			try {
				r = m.querySelectorAll(e);
			} catch {
				return;
			}
			for (let i of r) this.isIgnored(i) || (t ? ee(i, n) : p(i, this.getStableElementId(i), n || e));
		}, te = (e, t) => {
			let n = t ? "fence" : "platform";
			for (let [r, i] of e.configs) if (r.selector !== void 0) v(r.selector, t, i);
			else if (!r.element) {
				let { x: e, y: a, width: o, height: s } = r, c = "rect:" + (r.id || [
					n,
					e,
					a,
					o,
					s
				].join(":"));
				_(c, null, i || (t ? "围栏" : "平台"), e, a, o, s, t);
			}
		};
		te(this.platformBucket, !1);
		for (let [e, t] of this.fenceBucket.elements) ee(e, t);
		for (let e of this.fenceBucket.selectors) v(e, !0);
		if (te(this.fenceBucket, !0), g.fences) {
			g.bodyHeight = Math.ceil(t * .85);
			for (let e of g.fences) {
				for (let t = d.length - 1; t >= 0; t--) {
					let n = d[t];
					if (n !== e.roof) {
						if (n.element && n.element === e.roof.element) d.splice(t, 1);
						else if (n.y > e.top && n.y <= e.bottom && n.left >= e.left && n.right <= e.right && (d.splice(t, 1), n.y >= e.interior.minY && n.y < e.bottom)) {
							let t = Math.max(n.left, e.interior.minX), r = Math.min(n.right, e.interior.maxX);
							t <= r && e.interior.platforms.push({
								...n,
								left: t,
								right: r
							});
						}
					}
				}
				e.interior.platforms.sort((e, t) => e.y - t.y), e.interior.allSurfaces = [...e.interior.platforms, e.interior.floor];
			}
		}
		return d.sort((e, t) => e.y - t.y), g.allSurfaces = [...d, h], g;
	}
	isIgnored(e) {
		try {
			return e.matches(this.ignoreSelector);
		} catch {
			return e.hasAttribute("data-pet-ignore");
		}
	}
}, jt = new At(), Mt = [
	"wand",
	"yarn",
	"paper",
	"fish",
	"box",
	"cup"
], Nt = 1, Pt = class {
	props = [];
	treatBias = 0;
	nextDropAt = 0;
	config = {
		enabled: !0,
		interval: [24e3, 44e3],
		pool: Mt,
		maxActive: 1,
		maxTotal: 12
	};
	constructor(e) {
		this.configure(e);
	}
	configure(e) {
		this.config = {
			enabled: e?.enabled ?? !0,
			interval: e?.interval ?? [24e3, 44e3],
			pool: e?.pool?.length ? e.pool : Mt,
			maxActive: e?.maxActive ?? 1,
			maxTotal: e?.maxTotal ?? 12
		}, this.scheduleNext(performance.now(), !0);
	}
	scheduleNext(e, t = !1) {
		let [n, i] = this.config.interval, a = t ? r(Math.min(11e3, n), Math.min(18e3, i)) : r(n, i);
		this.nextDropAt = e + a;
	}
	poolTreats() {
		return this.config.enabled ? this.config.pool.filter((e) => l(e)?.kind === "treat") : [];
	}
	get offersTreats() {
		return this.poolTreats().length > 0;
	}
	spawn(e, n, i) {
		let a = n ?? t(this.config.pool);
		if (n == null && this.treatBias > 0 && Math.random() < this.treatBias) {
			let e = this.poolTreats();
			e.length > 0 && (a = t(e));
		}
		let s = l(a);
		if (!s || this.props.filter((e) => e.phase !== "swatted" && e.phase !== "consumed").length >= Math.max(this.config.maxActive, this.config.maxTotal)) return null;
		let c = (s.grid[0]?.length ?? 10) * s.pixelSize, u = s.grid.length * s.pixelSize, d = i;
		if (d == null) {
			let n = e.platforms.length > 0 ? t(e.platforms) : e.floor, i = Math.min(48, (n.right - n.left) * .2);
			d = r(n.left + i, Math.max(n.left + i, n.right - i));
		}
		let f = {
			uid: Nt++,
			def: s,
			x: o(d, e.minX, e.maxX),
			y: e.roomId ? e.minY : -u - 8,
			vx: r(-28, 28),
			vy: 40,
			width: c,
			height: u,
			rotation: r(-25, 25),
			angularVelocity: r(-110, 110),
			phase: "falling",
			surfaceId: null,
			bats: 0,
			bitesLeft: s.kind === "treat" ? 3 : 0,
			scale: 1,
			createdAt: performance.now(),
			hasLandedOnce: !1
		};
		return this.props.push(f), f;
	}
	bat(e, t) {
		e.phase !== "swatted" && e.phase !== "consumed" && (e.phase = "falling", e.surfaceId = null, e.bats += 1, e.vx = t * r(165, 245), e.vy = -r(160, 230), e.angularVelocity = t * r(260, 420) * e.def.physics.spinFactor);
	}
	nudge(e, t, n = 155) {
		e.phase !== "swatted" && e.phase !== "consumed" && (e.bats += 1, e.vx = t * n, e.rotation = t * 6);
	}
	consume(e) {
		e.phase !== "consumed" && (e.scale = 0, e.phase = "consumed");
	}
	swatOffScreen(e, t, n = 1280) {
		if (e.phase === "swatted" || e.phase === "consumed") return;
		e.phase = "swatted", e.surfaceId = null;
		let i = t > 0 ? n - e.x : e.x;
		e.vx = t * o(i * 1.15 + 220, 720, 1180), e.vy = -r(380, 490), e.angularVelocity = t * r(720, 1080) * e.def.physics.spinFactor;
	}
	takeBite(e) {
		return e.def.kind !== "treat" || e.phase === "consumed" || (e.bitesLeft = Math.max(0, e.bitesLeft - 1), e.scale = e.bitesLeft === 2 ? .78 : e.bitesLeft === 1 ? .54 : 0, e.bitesLeft <= 0 && (e.phase = "consumed", !0));
	}
	poke(e, t) {
		if (e.phase === "swatted" || e.phase === "consumed") return;
		e.fromUser = !0;
		let n = t != null && Math.abs(e.x - t) > 2 ? e.x >= t ? 1 : -1 : Math.random() < .5 ? -1 : 1;
		e.phase = "falling", e.surfaceId = null, e.vx = n * r(110, 180), e.vy = -r(200, 270), e.angularVelocity = n * 320;
	}
	carry(e) {
		e.phase !== "swatted" && e.phase !== "consumed" && (e.phase = "carried", e.surfaceId = null, e.vx = 0, e.vy = 0, e.angularVelocity = 0);
	}
	releaseCarried(e, t, n) {
		e.phase === "carried" && (e.phase = "falling", e.surfaceId = null, e.vx = t, e.vy = n, e.angularVelocity = t * 1.4);
	}
	dragTo(e, t, n, r) {
		e.fromUser = !0;
		let i = e.dragMotion;
		(e.phase !== "dragged" || !i || Math.hypot(t - i.x, n - i.y) >= 8) && (e.dragMotion = {
			x: t,
			y: n,
			at: r
		}), e.phase = "dragged", e.surfaceId = null, e.x = t, e.y = n;
	}
	findHeadBonk(e, t, n = 46, r = 34) {
		for (let i of this.props) {
			if (i.unreachable || i.phase !== "falling" || i.vy < 180) continue;
			let a = Math.abs(i.x - e), o = i.y - (t - n);
			if (a < r && o > -18 && o < 22) return i;
		}
		return null;
	}
	step(e, t, n, r, i, a = n) {
		this.config.enabled && r && this.props.filter((e) => (!a.fences || M(a, e.x, e.y, e.height)?.id === n.roomId) && e.phase !== "swatted" && e.phase !== "consumed").length < this.config.maxActive && t >= this.nextDropAt && (this.spawn(n), this.scheduleNext(t, !1));
		for (let t = this.props.length - 1; t >= 0; t--) {
			let r = this.props[t];
			if (r.phase === "consumed") {
				this.props.splice(t, 1), i?.onRemoved?.(r, "eaten");
				continue;
			}
			let s = a.fences ? M(a, r.x, r.y, r.height) : void 0, c = s?.interior ?? a;
			if (r.unreachable = !!a.fences && r.phase !== "carried" && s?.id !== n.roomId, r.phase === "dragged" || r.phase === "carried") {
				r.phase === "dragged" && (r.rotation *= .08 ** e);
				continue;
			}
			let l = r.x, u = r.y;
			if (r.phase === "swatted") {
				r.vy += r.def.physics.gravity * .92 * e, r.x += r.vx * e, r.y += r.vy * e, r.rotation += r.angularVelocity * e;
				let n = r.x < -120 || r.x > c.viewportWidth + 120, o = r.y > c.viewportHeight + 140, d = s ? r.x < s.left || r.x > s.right || r.y < s.top || r.y > s.bottom : a.fences && F(a.fences, l, u, r.x, r.y, r.width / 2, r.height, a.viewportWidth);
				(n || o || d) && (this.props.splice(t, 1), i?.onRemoved?.(r, "swatted"));
				continue;
			}
			if (s && (r.x = o(r.x, s.left + r.width / 2, s.right - r.width / 2), r.y = o(r.y, s.top + r.height, s.bottom)), r.phase === "grounded") {
				let t = c.allSurfaces.find((e) => e.id === r.surfaceId);
				if (!t || r.x < t.left - 16 || r.x > t.right + 16) r.phase = "falling", r.surfaceId = null;
				else {
					r.y = t.y, r.vx *= Math.exp(-r.def.physics.friction * e), Math.abs(r.vx) > 4 ? (r.x += r.vx * e, r.rotation += r.vx * .45 * r.def.physics.spinFactor * e, !t.isViewportFloor && (r.x < t.left - 14 || r.x > t.right + 14) ? (r.phase = "falling", r.surfaceId = null, r.def.kind === "edge-push" && (r.pushedOffEdge = !0, r.angularVelocity = Math.sign(r.vx || 1) * 280)) : t.isViewportFloor && (r.x < c.minX || r.x > c.maxX) && (r.x = o(r.x, c.minX, c.maxX), r.vx *= -.5)) : (r.vx = 0, (r.def.kind === "shelter" || r.def.kind === "edge-push") && (r.rotation *= .05 ** e)), c.fences && this.collide(r, c, l, u);
					continue;
				}
			}
			let d = r.y;
			r.vy += r.def.physics.gravity * e, r.x += r.vx * e, r.y += r.vy * e, r.rotation += r.angularVelocity * e, r.x < 24 ? (r.x = 24, r.vx = Math.abs(r.vx) * .55) : r.x > c.viewportWidth - 24 && (r.x = c.viewportWidth - 24, r.vx = -Math.abs(r.vx) * .55);
			let f;
			if (s) {
				let e = o(r.x, s.left + r.width / 2, s.right - r.width / 2);
				e !== r.x && (r.vx *= -.55), r.x = e, r.y < s.top + r.height && (r.y = s.top + r.height, r.vy = Math.abs(r.vy) * .55);
			} else c.fences && (f = this.collide(r, c, l, u));
			if (r.vy > 0) {
				let e = f ?? this.findSurfaceForProp(c, r.x, d, r.y);
				if (e) {
					let t = r.vy;
					if (r.y = e.y, r.hasLandedOnce || (r.hasLandedOnce = !0, i?.onLand?.(r, e, t)), r.pushedOffEdge && t > 180) {
						r.phase = "consumed", i?.onShatter?.(r);
						continue;
					}
					t > 165 ? (r.vy = -t * r.def.physics.bounciness, r.vx *= .8, r.angularVelocity *= .65) : (r.vy = 0, r.angularVelocity = 0, (r.def.kind === "shelter" || r.def.kind === "edge-push") && (r.rotation = 0), r.phase = "grounded", r.surfaceId = e.id);
				} else if (r.y >= c.floor.y) {
					let e = r.vy;
					if (r.y = c.floor.y, r.pushedOffEdge) {
						r.phase = "consumed", i?.onShatter?.(r);
						continue;
					}
					r.hasLandedOnce || (r.hasLandedOnce = !0, i?.onLand?.(r, c.floor, e)), r.vy = 0, r.angularVelocity = 0, (r.def.kind === "shelter" || r.def.kind === "edge-push") && (r.rotation = 0), r.phase = "grounded", r.surfaceId = c.floor.id;
				}
			}
		}
	}
	collide(e, t, n, r) {
		let i = F(t.fences, n, r, e.x, e.y, e.width / 2, e.height, t.viewportWidth);
		if (i) {
			if (e.x = i.x, e.y = i.y, i.face === "top") return i.fence.roof;
			if (i.face === "bottom") e.vy = Math.abs(e.vy) * .5;
			else {
				let t = i.face === "left" ? -1 : 1;
				e.vx = t * Math.max(35, Math.abs(e.vx) * .55), i.y < i.fence.top + e.width / 2 && (e.vx = t * Math.max(120, Math.abs(e.vx)), e.vy = Math.min(30, e.vy));
			}
		}
	}
	findSurfaceForProp(e, t, n, r) {
		for (let i of e.allSurfaces) if (!e.fences?.some((e) => e.roof === i) && t >= i.left - 12 && t <= i.right + 12 && i.y >= n - 2 && i.y <= r + 1) return i;
	}
	clear() {
		this.props.length = 0;
	}
}, Ft = {
	boing(e, t) {
		let n = e.vary(340, .06);
		e.tone({
			from: n,
			to: n * 1.82,
			duration: .11,
			gain: t * .28
		});
	},
	swat(e, t) {
		e.noise({
			duration: .06,
			gain: t * .3,
			filter: "bandpass",
			freq: e.vary(1900, .15),
			q: .8
		}), e.tone({
			type: "triangle",
			from: e.vary(520, .08),
			to: 180,
			duration: .09,
			gain: t * .24
		});
	},
	land(e, t) {
		e.tone({
			from: e.vary(150, .08),
			to: 58,
			duration: .09,
			gain: t * .3
		}), e.noise({
			duration: .05,
			gain: t * .12,
			filter: "lowpass",
			freq: 420
		});
	},
	step(e, t) {
		e.noise({
			duration: .03,
			gain: t * .6,
			filter: "lowpass",
			freq: e.vary(520, .25),
			attack: .004
		});
	},
	crunch(e, t) {
		e.noise({
			duration: .04,
			gain: t * .24,
			filter: "highpass",
			freq: e.vary(1500, .2)
		}), e.noise({
			duration: .03,
			gain: t * .16,
			filter: "highpass",
			freq: 2400,
			delay: .055
		}), e.tone({
			type: "square",
			from: e.vary(280, .1),
			to: 190,
			duration: .04,
			gain: t * .1
		});
	},
	lick(e, t) {
		e.noise({
			duration: .022,
			gain: t * .16,
			filter: "bandpass",
			freq: e.vary(2600, .2),
			q: 2.5
		}), e.tone({
			from: e.vary(900, .15),
			to: 560,
			duration: .03,
			gain: t * .1
		});
	},
	startle(e, t) {
		let n = e.vary(540, .08);
		e.tone({
			type: "triangle",
			from: n,
			to: n * 1.8,
			duration: .1,
			gain: t * .3
		});
	},
	angry(e, t) {
		e.tone({
			type: "sawtooth",
			from: e.vary(230, .06),
			to: 120,
			duration: .22,
			gain: t * .16
		}), e.noise({
			duration: .16,
			gain: t * .1,
			filter: "bandpass",
			freq: 1800,
			q: .8,
			attack: .02
		});
	},
	growl(e, t) {
		let n = e.vary(92, .08), r = e.vary(.6, .12);
		e.voice({
			type: "sawtooth",
			pitch: [
				[0, n],
				[r * .6, n * 1.12],
				[r, n * .94]
			],
			formants: [{
				sweep: [[0, 380], [r, 520]],
				q: 1.2,
				gain: 1
			}],
			duration: r,
			gain: t * .13,
			attack: .09,
			release: .2,
			tremolo: [e.vary(23, .1), .6],
			breath: .06
		});
	},
	yawn(e, t) {
		let n = e.vary(.95, .1);
		e.noise({
			duration: n,
			gain: t * .11,
			filter: "bandpass",
			freq: [
				[0, 650],
				[n * .4, 1150],
				[n, 520]
			],
			q: 1.4,
			attack: n * .35
		});
		let r = e.vary(430, .08);
		e.voice({
			type: "triangle",
			pitch: [
				[0, r],
				[n * .35, r * 1.12],
				[n, r * .68]
			],
			formants: [{
				sweep: [
					[0, 700],
					[n * .4, 1100],
					[n, 560]
				],
				q: 2,
				gain: 1
			}],
			duration: n,
			gain: t * .11,
			attack: n * .3,
			release: n * .45
		});
	},
	sneeze(e, t) {
		e.noise({
			duration: .09,
			gain: t * .3,
			filter: "highpass",
			freq: 1900,
			attack: .004
		}), e.tone({
			type: "triangle",
			from: e.vary(1500, .1),
			to: 700,
			duration: .07,
			gain: t * .12,
			delay: .01
		});
	},
	celebrate(e, t) {
		e.tone({
			type: "triangle",
			from: 523,
			duration: .08,
			gain: t * .22
		}), e.tone({
			type: "triangle",
			from: 659,
			duration: .08,
			gain: t * .22,
			delay: .08
		}), e.tone({
			type: "triangle",
			from: 784,
			to: 988,
			duration: .16,
			gain: t * .24,
			delay: .16
		});
	}
}, It = { warn: "growl" }, Lt = /* @__PURE__ */ new Set(["step", "lick"]), Rt = 10, zt = 2.2, Bt = .05, Vt = class {
	random;
	enabled;
	volume;
	pan = 0;
	ctx = null;
	ownsContext = !1;
	bus = null;
	noiseBuffer = null;
	voices = 0;
	purr = null;
	purrWanted = 0;
	purrKickUntil = 0;
	purrKickLevel = 0;
	voiceBank = null;
	constructor(e = !1, t = .32, n = Math.random) {
		this.random = n, this.enabled = e, this.volume = o(t, 0, 1);
	}
	configure(e, t) {
		this.enabled = e, t != null && (this.volume = o(t, 0, 1)), this.bus && this.ctx && this.bus.gain.setTargetAtTime(this.volume * zt, this.ctx.currentTime, .03), e || this.setPurr(0);
	}
	useContext(e) {
		this.teardown(), this.ctx = e, this.ownsContext = !1;
	}
	setVoice(e) {
		this.voiceBank = e ?? null;
	}
	canPlay(e) {
		return this.resolve(e) !== null;
	}
	play(e, t = 1) {
		if (!this.enabled || this.volume <= 0) return;
		let n = this.resolve(e);
		if (!n) return;
		let r = this.ensureContext();
		if (!r || (this.reapPurr(r), this.voices >= (Lt.has(n.name) ? 6 : Rt))) return;
		let i = o(t, .2, 1.5);
		n.recipe ? n.recipe(this.synth(r, r.currentTime), i) : this.kickPurr(i);
	}
	resolve(e) {
		let t = e;
		for (let e = 0; e < 5; e++) {
			let e = this.voiceBank;
			if (e && Object.prototype.hasOwnProperty.call(e, t)) {
				let n = e[t];
				if (n === null) return null;
				if (typeof n == "function") return {
					name: t,
					recipe: n
				};
				t = n;
				continue;
			}
			if (t === "purr") return {
				name: t,
				recipe: null
			};
			let n = Object.prototype.hasOwnProperty.call(Ft, t) ? Ft[t] : null;
			if (n) return {
				name: t,
				recipe: n
			};
			let r = Object.prototype.hasOwnProperty.call(It, t) ? It[t] : null;
			if (!r) return null;
			t = r;
		}
		return null;
	}
	synth(e, t) {
		return {
			random: () => this.random(),
			vary: (e, t) => e * (1 + (this.random() * 2 - 1) * t),
			tone: (n) => this.tone(e, n.type ?? "sine", n.from, n.to ?? n.from, n.duration, n.gain, t + (n.delay ?? 0)),
			noise: (n) => this.noise(e, {
				...n,
				startTime: t + (n.delay ?? 0)
			}),
			voice: (n) => this.voice(e, {
				...n,
				startTime: t + (n.delay ?? 0)
			})
		};
	}
	setPurr(e) {
		this.purrWanted = this.enabled && this.volume > 0 ? o(e, 0, 1) : 0;
		let t = this.ctx, n = t ? t.currentTime : 0, r = n < this.purrKickUntil ? this.purrKickLevel : 0, i = Math.max(this.purrWanted, r);
		if (i > .02) {
			let e = this.ensureContext();
			if (!e) return;
			this.purr ||= this.startPurr(e), this.purr.level.gain.cancelScheduledValues(e.currentTime), this.purr.level.gain.setTargetAtTime(i * Bt, e.currentTime, .09);
		} else this.purr && t && (this.purr.level.gain.setTargetAtTime(0, n, .12), this.purr.stop(n + .7), this.purr = null);
	}
	destroy() {
		this.teardown();
	}
	teardown() {
		if (this.purr && this.ctx && this.purr.stop(this.ctx.currentTime), this.purr = null, this.ctx && this.ownsContext) {
			let e = this.ctx;
			typeof e.close == "function" && e.close().catch(() => void 0);
		}
		this.ctx = null, this.bus = null, this.noiseBuffer = null, this.voices = 0;
	}
	ensureContext() {
		if (!this.ctx) {
			if (typeof window > "u") return null;
			let e = window.AudioContext || window.webkitAudioContext;
			if (!e) return null;
			try {
				this.ctx = new e(), this.ownsContext = !0;
			} catch {
				return null;
			}
		}
		let e = this.ctx;
		return e.state === "suspended" && typeof e.resume == "function" && e.resume().catch(() => void 0), this.ctx;
	}
	output(e) {
		if (this.bus) return this.bus;
		let t = e.createGain();
		t.gain.value = this.volume * zt;
		let n = e.createDynamicsCompressor();
		return n.threshold.value = -16, n.knee.value = 10, n.ratio.value = 5, n.attack.value = .004, n.release.value = .14, t.connect(n), n.connect(e.destination), this.bus = t, t;
	}
	channel(e) {
		let t = this.output(e);
		if (typeof e.createStereoPanner != "function") return t;
		let n = e.createStereoPanner();
		return n.pan.value = o(this.pan, -1, 1), n.connect(t), n;
	}
	track(e) {
		this.voices++, e.onended = () => {
			this.voices = Math.max(0, this.voices - 1);
		};
	}
	noiseSource(e, t = !1) {
		if (!this.noiseBuffer) {
			let t = Math.floor(e.sampleRate * 1.5), n = e.createBuffer(1, t, e.sampleRate), r = n.getChannelData(0);
			for (let e = 0; e < t; e++) r[e] = this.random() * 2 - 1;
			this.noiseBuffer = n;
		}
		let n = e.createBufferSource();
		return n.buffer = this.noiseBuffer, n.loop = t, n;
	}
	sweep(e, t, n) {
		e.setValueAtTime(t[0][1], n);
		for (let r = 1; r < t.length; r++) e.linearRampToValueAtTime(t[r][1], n + t[r][0]);
	}
	tone(e, t, n, r, i, a, o) {
		let s = e.createOscillator(), c = e.createGain();
		s.type = t, s.frequency.setValueAtTime(n, o), s.frequency.exponentialRampToValueAtTime(Math.max(20, r), o + i), c.gain.setValueAtTime(1e-4, o), c.gain.linearRampToValueAtTime(a, o + .01), c.gain.exponentialRampToValueAtTime(1e-4, o + i), s.connect(c), c.connect(this.channel(e)), this.track(s), s.start(o), s.stop(o + i + .01);
	}
	noise(e, t) {
		let { startTime: n, duration: r } = t, i = this.noiseSource(e), a = e.createGain(), o = Math.min(t.attack ?? .002, r * .6);
		a.gain.setValueAtTime(1e-4, n), a.gain.linearRampToValueAtTime(t.gain, n + o), a.gain.exponentialRampToValueAtTime(1e-4, n + r);
		let s = i;
		if (t.filter && t.freq !== void 0) {
			let r = e.createBiquadFilter();
			r.type = t.filter, r.Q.value = t.q ?? .7, typeof t.freq == "number" ? r.frequency.value = t.freq : this.sweep(r.frequency, t.freq, n), s.connect(r), s = r;
		}
		s.connect(a), a.connect(this.channel(e)), this.track(i), i.start(n, this.random() * 1.2, r + .02);
	}
	voice(e, t) {
		let { startTime: n, duration: r } = t, i = n + r, a = [], o = e.createOscillator();
		if (o.type = t.type, this.sweep(o.frequency, t.pitch, n), t.vibrato) {
			let n = e.createOscillator();
			n.frequency.value = t.vibrato[0];
			let r = e.createGain();
			r.gain.value = t.pitch[0][1] * t.vibrato[1], n.connect(r), r.connect(o.frequency), a.push(n);
		}
		let s = e.createGain();
		s.gain.setValueAtTime(1e-4, n), s.gain.linearRampToValueAtTime(t.gain, n + t.attack), s.gain.setValueAtTime(t.gain, Math.max(n + t.attack, i - t.release)), s.gain.exponentialRampToValueAtTime(1e-4, i);
		let c = e.createGain();
		if (t.formants?.length) for (let r of t.formants) {
			let t = e.createBiquadFilter();
			t.type = "bandpass", t.Q.value = r.q, this.sweep(t.frequency, r.sweep, n);
			let i = e.createGain();
			i.gain.value = r.gain, o.connect(t), t.connect(i), i.connect(c);
		}
		else o.connect(c);
		if (t.breath) {
			let i = this.noiseSource(e), a = e.createBiquadFilter();
			a.type = "bandpass", a.frequency.value = 3e3, a.Q.value = .8;
			let o = e.createGain();
			o.gain.value = t.breath, i.connect(a), a.connect(o), o.connect(c), i.start(n, this.random(), r + .02);
		}
		let l = c;
		if (t.tremolo) {
			let [n, r] = t.tremolo, i = e.createGain();
			i.gain.value = 1 - r / 2;
			let o = e.createOscillator();
			o.frequency.value = n;
			let s = e.createGain();
			s.gain.value = r / 2, o.connect(s), s.connect(i.gain), l.connect(i), l = i, a.push(o);
		}
		l.connect(s), s.connect(this.channel(e)), this.track(o), o.start(n), o.stop(i + .02);
		for (let e of a) e.start(n), e.stop(i + .02);
	}
	kickPurr(e) {
		let t = this.ensureContext();
		if (!t) return;
		this.purrKickLevel = o(e, .2, 1), this.purrKickUntil = t.currentTime + 1, this.purr ||= this.startPurr(t);
		let n = this.purr.level.gain;
		n.cancelScheduledValues(t.currentTime), n.setTargetAtTime(Math.max(this.purrWanted, this.purrKickLevel) * Bt, t.currentTime, .09), this.purrWanted <= .02 && n.setTargetAtTime(0, this.purrKickUntil, .14);
	}
	reapPurr(e) {
		this.purr && this.purrWanted <= .02 && e.currentTime > this.purrKickUntil + .9 && (this.purr.stop(e.currentTime), this.purr = null);
	}
	startPurr(e) {
		let t = e.currentTime, n = e.createGain();
		n.gain.value = 0, n.connect(this.channel(e));
		let r = e.createGain();
		r.gain.value = .75, r.connect(n);
		let i = e.createOscillator();
		i.type = "sawtooth", i.frequency.value = 25 + this.random() * 3;
		let a = e.createBiquadFilter();
		a.type = "lowpass", a.frequency.value = 260, a.Q.value = .8, i.connect(a), a.connect(r);
		let o = this.noiseSource(e, !0), s = e.createBiquadFilter();
		s.type = "bandpass", s.frequency.value = 480, s.Q.value = .9;
		let c = e.createGain();
		c.gain.value = .22;
		let l = e.createGain();
		l.gain.value = .22, i.connect(l), l.connect(c.gain), o.connect(s), s.connect(c), c.connect(r);
		let u = e.createOscillator();
		u.frequency.value = .42 + this.random() * .1;
		let d = e.createGain();
		d.gain.value = 1.6, u.connect(d), d.connect(i.frequency);
		let f = e.createGain();
		return f.gain.value = .25, u.connect(f), f.connect(r.gain), this.track(i), i.start(t), o.start(t, this.random()), u.start(t), {
			level: n,
			stop: (e) => {
				i.stop(e), o.stop(e), u.stop(e);
			}
		};
	}
}, Ht = "<svg class=\"pp-heart is-full\" viewBox=\"0 0 7 6\" width=\"12\" height=\"10\" shape-rendering=\"crispEdges\" aria-hidden=\"true\"><path fill=\"#b83b36\" d=\"M1 0h2v1H1zm3 0h2v1H4zM0 1h1v2H0zm6 0h1v2H6zM1 3h1v1H1zm4 0h1v1H5zM2 4h1v1H2zm2 0h1v1H4zM3 5h1v1H3z\"/><path fill=\"#e8645a\" d=\"M1 1h2v1H1zm3 0h2v1H4zM1 2h5v1H1zm1 1h3v1H2zm1 1h1v1H3z\"/><rect x=\"1\" y=\"1\" width=\"1\" height=\"1\" fill=\"#ffb8b0\"/></svg>", Ut = "<svg class=\"pp-heart\" viewBox=\"0 0 7 6\" width=\"12\" height=\"10\" shape-rendering=\"crispEdges\" aria-hidden=\"true\"><path fill=\"#b7c2b3\" d=\"M1 0h2v1H1zm3 0h2v1H4zM0 1h1v2H0zm6 0h1v2H6zM1 3h1v1H1zm4 0h1v1H5zM2 4h1v1H2zm2 0h1v1H4zM3 5h1v1H3z\"/><path fill=\"#edf2ea\" d=\"M1 1h2v1H1zm3 0h2v1H4zM1 2h5v1H1zm1 1h3v1H2zm1 1h1v1H3z\"/></svg>";
function Wt(e) {
	return Math.max(0, Math.min(5, Math.round(e * 5)));
}
function Gt(e) {
	let t = Wt(e), n = "";
	for (let e = 0; e < 5; e++) n += e < t ? Ht : Ut;
	return n;
}
// src/create-pet.ts
var $ = /* @__PURE__ */ new WeakMap();
function Kt(e) {
	if (!e) return bt;
	let t = $.get(e);
	return t || (t = new yt(), $.set(e, t)), t;
}
function qt(e) {
	if (typeof document > "u" || !e) return null;
	if (typeof e == "string") {
		let t = document.querySelector(e);
		return t && t !== document.body ? t : null;
	}
	return e === document.body ? null : e;
}
var Jt = /* @__PURE__ */ new Map();
function Yt(e = {}) {
	A(), xe(), e.petId && Jt.get(e.petId)?.destroy();
	let t = ae(e.species ?? "cat", e.skin);
	if (!t) throw Error("[pixel-pet] 未找到指定物种，请传入有效物种 ID 或物种定义对象。");
	let n = t.species, r = t.skin, i = !1, a = null, s = qt(e.container), c = !!s, l = Kt(s), u = new At();
	s && (typeof window < "u" && window.getComputedStyle(s).position === "static" && (s.style.position = "relative"), u.setRoot(s)), e.fences && u.setFences(e.fences), (e.platforms || e.ignore) && u.setSelectors(e.platforms, e.ignore);
	let f = e.contextMenu ?? !1, p = e.watchTyping ?? !0, m = e.autoDestroy ?? !0, h = e.zIndex ?? 1e3, _ = () => r?.name ?? n.name, oe = () => n.grid.width * n.pixelSize, y = () => n.grid.height * n.pixelSize, b = () => n.footBaseline * n.pixelSize, x = typeof document < "u" && typeof window < "u", S = new Ct(), C = new _t(), w = new Pt(e.propDrop), T = new Vt(e.sound ?? !1, e.volume ?? .32), E = x ? ce(n, r) : null;
	S.configureBounce(n.personality.bounce.stiffness, n.personality.bounce.damping);
	let D = new mt(n, S, w, C, {
		sound: T,
		circadian: e.circadian ?? !0,
		pounceCursor: e.pounceCursor ?? !0,
		speed: e.speed,
		durations: e.durations,
		decisionInterval: e.decisionInterval,
		metabolism: e.metabolism,
		bondRate: e.bondRate
	}), le = e.proceduralTail ?? !0, ue = null;
	function de() {
		let e = le ? E?.tail : null;
		ue = e ? new g(e.length, e.rampColors.length) : null;
	}
	de();
	let fe = new Ie(), pe = null, me = 0, he = 0, ge = 0, _e = 0, ve = null, O = null, k, ye = 0, be = x ? window.location.pathname : "", j = x && e.petId ? `pixel-pet:session:${e.petId}` : null;
	if (j) try {
		let e = JSON.parse(localStorage.getItem(j) ?? "null");
		if (e && Number.isFinite(e.energy) && e.energy >= 0 && e.energy <= 1 && Number.isFinite(e.savedAt) && e.savedAt > 0) {
			D.mood.energy = e.energy;
			let t = Math.max(0, Date.now() - e.savedAt);
			if (D.recoverEnergy(t), e.path && e.path !== be || (k = e.position), Number.isFinite(e.affection) && (D.mood.affection = o(e.affection, 0, 1)), e.drives && typeof e.drives == "object") {
				for (let t of [
					"hunger",
					"boredom",
					"grooming",
					"social"
				]) {
					let n = e.drives[t];
					Number.isFinite(n) && (D.mood[t] = o(n, 0, 1));
				}
				D.drives.everFed = e.drives.fed === !0, D.drives.evolveOffline(t);
			}
			Number.isFinite(e.sleepUntil) && (ye = o(e.sleepUntil - Date.now(), 0, 16e3));
		}
	} catch {}
	function Se() {
		if (!j) return;
		let e = F ?? Date.now();
		try {
			let t = D.activity === "sleep" ? Math.max(0, D.slotUntil - performance.now()) : 0;
			localStorage.setItem(j, JSON.stringify({
				savedAt: e,
				path: be,
				energy: D.mood.energy,
				affection: D.mood.affection,
				drives: {
					hunger: D.mood.hunger,
					boredom: D.mood.boredom,
					grooming: D.mood.grooming,
					social: D.mood.social,
					fed: D.drives.everFed
				},
				sleepUntil: Date.now() + t,
				position: wt(S, Z())
			}));
		} catch {}
	}
	let M = /* @__PURE__ */ new Map(), N = /* @__PURE__ */ new Map(), Ee = 0, P = 0, F = null, De = !0, I = null, Oe = "", L = !1, ke = e.reducedMotion ?? "auto", je = null, R = null, Me = null, Ne = null, Pe = !!(s && s.isConnected), Fe = !1, Le = null, z = null, B = null, V = null, Re = !1, ze = !1, Be = null, H = null, U = null, W = null, G = null, K = null, q = null, J = null, Ve = null;
	function He() {
		let e = oe(), t = y();
		if (G && (G.style.width = `${e}px`, G.style.height = `${t}px`, G.setAttribute("aria-label", `${_()}，可点击、撸毛、拖动，右键扔道具`)), K && (K.style.width = `${D.metrics.shadowWidth}px`), J) {
			let r = n.pixelSize, i = ne.x * r, a = ne.top * r, o = e + i * 2, s = t + a + ne.bottom * r;
			J.width = o, J.height = s, J.style.position = "absolute", J.style.left = `${-i}px`, J.style.top = `${-a}px`, J.style.width = `${o}px`, J.style.height = `${s}px`;
		}
	}
	function Y(e, t) {
		if (s && s.isConnected) {
			let n = s.getBoundingClientRect();
			return {
				x: e - n.left,
				y: t - n.top
			};
		}
		return {
			x: e,
			y: t
		};
	}
	function Ue(e) {
		let t = M.get(e.id);
		if (t) return t;
		let n = se(e.grid, e.palette).toDataURL("image/png");
		return M.set(e.id, n), n;
	}
	function X() {
		if (!I || De) {
			if (I = u.measure(oe() / 2, y()), I.fences) {
				if (!B?.moved && S.mode !== "arc") {
					let e = S.y;
					Te(I, S, oe() / 2, I.bodyHeight), S.y !== e && S.mode === "ground" && S.launchFreefall();
				}
				for (let e of w.props) {
					if (e.phase === "dragged" || e.phase === "carried") continue;
					let t = e.y;
					Te(I, e, e.width / 2, e.height), t !== e.y && e.phase === "grounded" && (e.phase = "falling");
				}
			}
			De = !1;
		}
		return I;
	}
	function Z() {
		let e = X();
		return Ce(e, S.x, S.y, e.bodyHeight ?? y(), S.arcTargetSurfaceId);
	}
	function We() {
		De = !0;
	}
	function Ge() {
		if (R) {
			R.disconnect(), s && R.observe(s);
			for (let e of u.getObservedElements()) R.observe(e);
		}
	}
	function Ke() {
		if (!U || typeof window > "u") return;
		let e = Z(), t = Math.max(1, Math.round(e.viewportWidth)), n = Math.max(1, Math.round(e.viewportHeight)), r = Math.min(window.devicePixelRatio || 1, 2);
		U.width = Math.round(t * r), U.height = Math.round(n * r), U.style.width = `${t}px`, U.style.height = `${n}px`, W = U.getContext("2d"), W && W.setTransform(r, 0, 0, r, 0, 0);
	}
	function Q() {
		ze = !1, Be &&= (Be.remove(), null);
	}
	function qe(e, t) {
		if (!f || !H) return;
		Q();
		let n = o(e, 12, Math.max(12, window.innerWidth - 188 - 12)), r = o(t - 128 - 8, 12, Math.max(12, window.innerHeight - 128 - 12)), i = document.createElement("div");
		i.className = "pp-menu", i.setAttribute("role", "menu"), i.style.left = `${n}px`, i.style.top = `${r}px`;
		let a = document.createElement("div");
		a.className = "pp-profile";
		let s = document.createElement("strong");
		s.textContent = _(), a.appendChild(s);
		let c = document.createElement("span");
		c.className = "pp-hearts", c.innerHTML = Gt(D.mood.affection), a.appendChild(c), i.appendChild(a);
		let l = document.createElement("div");
		l.className = "pp-menu-sep", i.appendChild(l);
		let u = document.createElement("div");
		u.className = "pp-menu-grid";
		for (let e of d()) {
			let t = document.createElement("button");
			t.type = "button", t.className = "pp-menu-btn", t.setAttribute("role", "menuitem"), t.textContent = `${e.kind === "treat" ? "喂" : "扔"}${e.name}`, t.addEventListener("click", () => Ot(e.id)), u.appendChild(t);
		}
		i.appendChild(u), H.appendChild(i), Be = i, ze = !0;
	}
	function Je(e) {
		if (!W) return;
		let t = D.activity, n = D.metrics, r = oe() / 2, i = S.x + S.facing * (n.head.x - 4), a = S.y - y() + 14;
		if (t === "sleep") {
			let t = 3.2 + (Math.sin(e / 1050) * .5 + .5) * 4.2, r = S.x + S.facing * n.restNose.x, i = S.y - n.restNose.y;
			W.save(), W.fillStyle = "rgba(186, 224, 245, 0.58)", W.strokeStyle = "rgba(92, 134, 168, 0.72)", W.lineWidth = 1.5, W.beginPath(), W.arc(r, i, t, 0, Math.PI * 2), W.fill(), W.stroke(), W.fillStyle = "rgba(255, 255, 255, 0.9)", W.fillRect(r - t * .4, i - t * .45, 2, 2), W.restore();
		} else if (t === "dizzy" || t === "bonk") {
			W.save();
			for (let t = 0; t < 3; t++) {
				let n = e / 260 + t * Math.PI * 2 / 3, r = S.x + Math.cos(n) * 20, i = a - 6 + Math.sin(n) * 5.5;
				W.fillStyle = t % 2 == 0 ? "#f4c542" : "#ffe478", W.fillRect(Math.round(r) - 1, Math.round(i) - 3, 2, 6), W.fillRect(Math.round(r) - 3, Math.round(i) - 1, 6, 2);
			}
			W.restore();
		} else if (t === "angry") {
			let t = 1 + Math.sin(e / 90) * .14;
			W.save(), W.translate(i - S.facing * 10, a - 8), W.scale(t, t), W.fillStyle = "#d9483b", W.fillRect(-5, -5, 4, 2), W.fillRect(-5, -5, 2, 4), W.fillRect(1, -5, 4, 2), W.fillRect(3, -5, 2, 4), W.fillRect(-5, 3, 4, 2), W.fillRect(-5, 1, 2, 4), W.fillRect(1, 3, 4, 2), W.fillRect(3, 1, 2, 4), W.restore();
		} else if (t === "shake-off") {
			let t = e - D.slotStartedAt;
			if (t >= 220 && t < 1040) {
				let t = Math.floor(e / 58) % 3, n = Math.round(S.x), i = Math.round(S.y - y() * .45);
				W.save(), W.fillStyle = "rgba(72, 86, 78, 0.72)";
				let a = n - (r - 10) - (t === 1 ? 3 : 0), o = n + (r - 12) + (t === 2 ? 3 : 0), s = (t - 1) * 3;
				W.fillRect(a, i - 12 + s, 3, 3), W.fillRect(a - 3, i - 7 + s, 3, 5), W.fillRect(a, i + 0 + s, 3, 3), W.fillRect(o, i - 10 - s, 3, 3), W.fillRect(o + 3, i - 5 - s, 3, 5), W.fillRect(o, i + 2 - s, 3, 3), W.fillStyle = "rgba(98, 114, 104, 0.65)", W.fillRect(n - 12 + t * 6, i - 28, 3, 5), W.fillRect(n + 8 - t * 5, i - 30, 3, 5), W.restore();
			}
		} else if (t === "sneeze") {
			let t = e - D.slotStartedAt;
			if (t >= 1800 && t < 2480) {
				let e = o((t - 1800) / 680, 0, 1), r = S.facing, i = Math.round(S.x + r * (n.restNose.x + 6 + e * 26)), a = Math.round(S.y - (n.restNose.y + 6) + e * 4);
				W.save(), W.globalAlpha = 1 - e * .85, W.fillStyle = "#d4e9f7", W.fillRect(i, a - 8 - Math.round(e * 6), 5, 3), W.fillRect(i + r * 6, a, 7, 3), W.fillRect(i + r * 2, a + 7 + Math.round(e * 5), 5, 3), W.fillStyle = "#ffffff", W.fillRect(i + r * 12, a - 5 - Math.round(e * 4), 3, 3), W.fillRect(i + r * 14, a + 5 + Math.round(e * 4), 3, 3), W.restore();
			}
		} else if (t === "sulk") {
			let t = Math.sin(e / 420) * 1.5, n = Math.round(S.x + S.facing * 8), r = Math.round(a - 12 + t);
			W.save(), W.fillStyle = "rgba(104, 118, 126, 0.78)", W.fillRect(n - 8, r, 16, 6), W.fillRect(n - 5, r - 3, 10, 4), W.fillStyle = "rgba(148, 164, 174, 0.65)", W.fillRect(n - 4, r + 8, 2, 3), W.fillRect(n + 2, r + 8, 2, 3), W.restore();
		}
	}
	function Ye(e) {
		if (!W || !U) return;
		let t = Z();
		W.clearRect(0, 0, t.viewportWidth, t.viewportHeight), Je(e);
		for (let e of C.particles) {
			if (W.save(), W.globalAlpha = o(e.opacity, 0, 1), W.translate(e.x, e.y), e.rotation && W.rotate(e.rotation * Math.PI / 180), W.scale(e.flipX ? -e.scale : e.scale, e.scale), e.kind === "emote" && e.text) W.font = "700 13px ui-monospace, \"PingFang SC\", Menlo, sans-serif", W.textAlign = "center", W.textBaseline = "middle", W.lineWidth = 3, W.strokeStyle = "rgba(255, 254, 250, 0.92)", W.strokeText(e.text, 0, 0), W.fillStyle = e.color, W.fillText(e.text, 0, 0);
			else if (e.kind === "dust") W.fillStyle = e.color, W.beginPath(), W.arc(0, 0, e.size * .5, 0, Math.PI * 2), W.fill();
			else if (e.kind === "crumb" || e.kind === "confetti") {
				W.fillStyle = e.color;
				let t = e.kind === "confetti" ? e.size * 1.4 : e.size;
				W.fillRect(-t * .5, -e.size * .5, t, e.size);
			} else if (e.kind === "slash") {
				let t = e.size, n = [
					[-4, -5],
					[-3, -4],
					[-2, -3],
					[-1, -2],
					[0, -1],
					[-5, -2],
					[-4, -1],
					[-3, 0],
					[-2, 1],
					[-1, 2],
					[0, 3],
					[1, 4],
					[-3, 3],
					[-2, 4],
					[-1, 5],
					[0, 6]
				];
				W.fillStyle = "#4e352c";
				for (let [e, r] of n) W.fillRect(e * t + 1, r * t + 1, t, t);
				W.fillStyle = e.color;
				for (let [e, r] of n) W.fillRect(e * t, r * t, t, t);
				W.fillStyle = "#fffdf7";
				for (let [e, n] of [
					[2, -3],
					[2, -2],
					[2, -1],
					[1, -2],
					[3, -2]
				]) W.fillRect(e * t, n * t, t, t);
			}
			W.restore();
		}
	}
	function Xe(e) {
		let t = document.createElement("div");
		t.className = "pp-prop", t.title = `${e.def.name}（可点击或拖动逗它）`;
		let n = document.createElement("img");
		return n.src = Ue(e.def), n.alt = e.def.name, n.draggable = !1, t.appendChild(n), t.addEventListener("pointerdown", (t) => st(e.uid, t)), t.addEventListener("pointermove", ct), t.addEventListener("pointerup", lt), t.addEventListener("pointercancel", lt), t;
	}
	function Ze() {
		if (!H) return;
		let e = w.props, t = /* @__PURE__ */ new Set();
		for (let n of e) {
			t.add(n.uid);
			let e = N.get(n.uid);
			e || (e = Xe(n), N.set(n.uid, e), G ? H.insertBefore(e, G) : H.appendChild(e));
			let r = !!n.def.draggable && n.phase !== "swatted" && n.phase !== "carried";
			e.classList.toggle("is-draggable", r), e.style.zIndex = n.def.kind === "shelter" ? "2" : "", e.style.width = `${n.width}px`, e.style.height = `${n.height}px`, e.style.transform = `translate3d(${Math.round(n.x - n.width / 2)}px, ${Math.round(n.y - n.height)}px, 0) rotate(${n.rotation.toFixed(1)}deg) scale(${n.scale})`;
		}
		for (let [e, n] of N) t.has(e) || (n.remove(), N.delete(e));
	}
	function Qe(t) {
		if (i) return;
		if (s) {
			if (s.isConnected) Pe = !0;
			else if (Pe) {
				if (m) {
					Wt();
					return;
				}
				P = 0, Ee = requestAnimationFrame(Qe);
				return;
			}
		} else if (m && H && !H.isConnected) {
			Wt();
			return;
		}
		Ee = requestAnimationFrame(Qe);
		let a = P ? o((t - P) / 1e3, 0, .033) : .016;
		if (P = t, document.hidden) return;
		let c = B?.moved ? X() : Z();
		c.roomId && !B?.moved && we(S, c);
		let { footingLost: u } = S.reconcileWithLayout(c);
		u && D.onFootingLost(t);
		let d = !L && !B && !V;
		if (w.step(a, t, Z(), d, {
			onLand(n, r, i) {
				i > 180 && (C.emitDust(n.x, r.y, o(i / 600, .4, 1.2)), D.onNoise(n.x, t)), e.onPropLand?.(n.def.id);
			},
			onShatter(e) {
				C.emitCrumbs(e.x, e.y - 8, "#6ec4eb"), C.emitCrumbs(e.x, e.y - 8, "#fffdf8"), C.emitDust(e.x, e.y, 1.3), C.emitEmote(e.x, e.y - 44, "哗啦!", "#58a8d8"), T.play("crunch", 1.1);
			},
			onRemoved(t, n) {
				e.onPropRemoved?.(t.def.id, n);
			}
		}, X()), L) S.mode !== "ground" && S.perch(c.platforms[c.platforms.length - 1] ?? c.floor, S.x);
		else {
			let e = S.x, r = S.y;
			D.step(a, t, c);
			let i = S.step(a, c, e, r);
			if (i && D.onLand(i, t, c), z && l.peerCount > 1 && !D.isBusyForSocial) {
				let e = l.checkEncounter(z.id, t, n.temperament.aloofness);
				e && D.onPeerEncounter(e.peer, e.kind, t);
			}
		}
		if (C.step(a), Ye(t), Ze(), T.enabled && (T.pan = o(S.x / Math.max(1, c.viewportWidth) * 2 - 1, -1, 1) * .8, T.setPurr(L ? 0 : D.purrLevel), !L && S.mode === "ground" && S.groundSpeed > 8)) {
			let e = Math.floor(S.stridePhase * 4);
			e !== _e && (_e = e, T.play("step", o(S.groundSpeed / 130, .3, 1.3)));
		}
		let f = D.resolveVisual(t), { pose: p, breath: h, shakeX: g } = f, _ = L ? 1 : o(S.squash.value + h, .52, 1.48), ne = L ? 1 : 1 / Math.sqrt(Math.max(.45, _)), re = L ? 0 : S.tilt.value, ie = L ? 0 : Math.min(0, S.hop.value * .08), ae = S.facing > 0 ? -1 : 1;
		(O === null || L) && (O = ae), O += (ae - O) * (1 - Math.exp(-a * 26)), Math.abs(ae - O) < .03 && (O = ae);
		let y = Math.abs(O) < .16 ? .16 * (O < 0 ? -1 : 1) : O, se = Ae(p, n.poses);
		ve !== null && se !== ve && S.mode === "ground" && !L && S.squash.impulse(se < ve ? -.95 : .85), ve = se;
		let ce = n.pixelSize, x = Math.max(a, 1 / 240), le = pe === null ? 0 : (S.x - pe) / x, de = pe === null ? 0 : (S.y - me + (ie - he)) / x, k = null, ye = "", A = E && !L ? te(E, p, !!ue) : null;
		if (L || fe.step(a, f.spine, (de - ge) / ce), A) {
			let e = fe.warp(A);
			k = e.offsets, ye = e.key;
		}
		ge = de;
		let be = null;
		if (ue && E && !L) {
			let e = v(E, p);
			if (e) {
				let t = ce, r = 0;
				if (A && k) {
					let t = Math.max(0, Math.min(A.top.length - 1, Math.floor(e.x) - A.x));
					e.y - A.top[t] <= 3 && (r = k[t]);
				}
				ue.step(a, {
					rootX: e.x,
					rootY: e.y - r,
					shape: e.shape,
					intent: f.tail,
					velX: -S.facing * le / t,
					velY: de / t,
					grounded: S.mode === "ground",
					groundY: n.grid.height,
					tilt: re * Math.PI / 180 * (S.facing > 0 ? -1 : 1)
				}), be = ue.rasterize();
			}
		}
		if (pe = S.x, me = S.y, he = ie, G) {
			let e = Math.round(S.x - oe() / 2), t = Math.round(S.y - b());
			G.style.transform = `translate3d(${e}px, ${t}px, 0)`, G.dataset.activity = D.activity, G.dataset.pose = p;
		}
		if (q && (q.style.transformOrigin = S.mode === "held" ? "50% 15%" : "50% 100%", q.style.transform = `translate3d(${g.toFixed(1)}px, ${ie.toFixed(1)}px, 0) rotate(${re.toFixed(2)}deg) scale(${(ne * y).toFixed(3)}, ${_.toFixed(3)})`), K) {
			let e = S.getAltitude(c), t = o(e / 180, 0, 1), n = (1 - t * .65) * o(ne, .75, 1.35);
			K.style.transform = `translate3d(-50%, ${Math.round(e)}px, 0) scale(${n.toFixed(3)}, 1)`, K.style.opacity = String(o((1 - t * .75) * (S.mode === "held" ? .45 : .85), .1, .9));
		}
		let j = L ? {
			lookX: D.gaze,
			lookY: 0,
			dilation: .4,
			lid: 0
		} : {
			...D.eyes,
			lid: Math.max(D.eyes.lid, f.lid)
		}, xe = n.pixelSize, Se = `${Math.round(j.lookX * .45 * xe)},${Math.round(j.lookY * .3 * xe)},${Math.round(j.dilation * 2 * xe)},${Math.round(j.lid * 2 * xe)}`, M = L ? null : f.ears, Ce = `${n.id}:${r?.id ?? ""}:${p}:${Se}:${ye}:${M ?? ""}:${be?.key ?? ""}`;
		Ce !== Oe && Ve && E && (Oe = Ce, ee(Ve, E, p, {
			eyes: j,
			tail: be,
			spine: k,
			ears: M
		}));
	}
	function $e(e) {
		e.button === 0 && G && (Q(), G.setPointerCapture(e.pointerId), Re = !1, B = {
			pointerId: e.pointerId,
			startX: e.clientX,
			startY: e.clientY,
			originX: S.x,
			originY: S.y,
			lastX: e.clientX,
			lastY: e.clientY,
			lastTime: performance.now(),
			vx: 0,
			vy: 0,
			moved: !1
		});
	}
	function et(e) {
		let t = performance.now();
		if (!B) {
			if (e.pointerType === "mouse") {
				let r = Y(e.clientX, e.clientY);
				if (D.onHoverMove(r.x, t, Z()), G) {
					let r = G.getBoundingClientRect(), i = (e.clientX - r.left) / Math.max(1, r.width), a = S.facing > 0;
					D.onStroke((a ? 1 - i : i) * n.grid.width, t);
				}
			}
			return;
		}
		if (B.pointerId !== e.pointerId) return;
		let r = e.clientX - B.startX, i = e.clientY - B.startY;
		if (!B.moved && Math.hypot(r, i) < 5) return;
		B.moved || (B.moved = !0, D.onDragStart(t));
		let a = Math.max(.012, (t - B.lastTime) / 1e3);
		B.vx = B.vx * .4 + (e.clientX - B.lastX) / a * .6, B.vy = B.vy * .4 + (e.clientY - B.lastY) / a * .6, B.lastX = e.clientX, B.lastY = e.clientY, B.lastTime = t;
		let s = X();
		S.x = o(B.originX + r, s.minX, s.maxX), S.y = o(B.originY + i, s.minY, s.floor.y), D.onDragMove(B.vx, B.vy);
	}
	function tt(e) {
		if (!B || B.pointerId !== e.pointerId) return;
		let t = B;
		B = null;
		let n = performance.now(), r = e.type !== "pointerup";
		if (Re = t.moved || r, !t.moved) return;
		let i = X();
		i.fences && Te(i, S, oe() / 2, i.bodyHeight);
		let a = !r && n - t.lastTime < 90;
		D.onDragEnd(a ? t.vx * .65 : 0, a ? t.vy * .65 : 0, n);
	}
	function nt(e) {
		e.pointerType !== "mouse" || B || D.onHoverEnter(performance.now());
	}
	function rt() {
		D.onHoverLeave(), D.onStroke(null, performance.now());
	}
	function it(e) {
		Re && e.detail !== 0 ? Re = !1 : (Re = !1, Q(), D.onTap(performance.now(), Z()));
	}
	function at(e) {
		f && (e.preventDefault(), qe(e.clientX, e.clientY));
	}
	function ot(e) {
		if (B) return;
		let t = Z(), n = performance.now();
		if (e.key === "Home") e.preventDefault(), St();
		else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
			e.preventDefault();
			let n = t.allSurfaces.find((e) => e.id === S.groundedSurfaceId) ?? t.floor, r = e.key === "ArrowLeft" ? -1 : 1;
			S.facing = r;
			let i = S.x;
			S.perch(n, S.x + r * 24), t.fences && S.step(0, t, i, S.y), S.squash.impulse(.9);
		} else e.key === "ArrowUp" || e.key === " " ? (e.preventDefault(), D.commandJump(t, n)) : e.key === "Escape" && Q();
	}
	function st(e, t) {
		if (t.button !== 0) return;
		let n = w.props.find((t) => t.uid === e);
		n && n.phase !== "swatted" && n.phase !== "consumed" && n.phase !== "carried" && (t.currentTarget?.setPointerCapture(t.pointerId), n.def.draggable && w.dragTo(n, n.x, n.y, performance.now()), V = {
			uid: e,
			pointerId: t.pointerId,
			startX: t.clientX,
			startY: t.clientY,
			lastX: t.clientX,
			lastY: t.clientY,
			lastTime: performance.now(),
			vx: 0,
			vy: 0,
			moved: !1
		});
	}
	function ct(e) {
		if (!V || V.pointerId !== e.pointerId) return;
		let t = w.props.find((e) => e.uid === V.uid);
		if (!t) {
			V = null;
			return;
		}
		let n = e.clientX - V.startX, r = e.clientY - V.startY;
		if (!V.moved && Math.hypot(n, r) < 4 || !t.def.draggable) return;
		let i = performance.now(), a = Math.max(.012, (i - V.lastTime) / 1e3);
		V.moved = !0, V.vx = V.vx * .4 + (e.clientX - V.lastX) / a * .6, V.vy = V.vy * .4 + (e.clientY - V.lastY) / a * .6, V.lastX = e.clientX, V.lastY = e.clientY, V.lastTime = i;
		let s = X(), c = Y(e.clientX, e.clientY);
		w.dragTo(t, o(c.x, 16, s.viewportWidth - 16), o(c.y + t.height * .4, 24, s.viewportHeight), i), t.rotation = o(-V.vx * .04, -35, 35);
	}
	function lt(e) {
		if (!V || V.pointerId !== e.pointerId) return;
		let t = V;
		V = null;
		let n = w.props.find((e) => e.uid === t.uid);
		if (!n) return;
		if (!t.moved) {
			if (D.onShelterPoke(n.uid, performance.now())) return;
			let t = Y(e.clientX, e.clientY);
			w.poke(n, t.x);
			return;
		}
		let r = X();
		r.fences && e.type === "pointerup" && Te(r, n, n.width / 2, n.height);
		let i = performance.now() - t.lastTime < 90;
		n.phase = "falling", n.vx = i ? o(t.vx * .55, -620, 620) : 0, n.vy = i ? o(t.vy * .55, -620, 620) : 0, n.angularVelocity = o(n.vx * .7, -360, 360);
	}
	function ut(e) {
		if (e.pointerType !== "mouse" || V) return;
		let t = Y(e.clientX, e.clientY);
		D.onPointerTrack(t.x, t.y, performance.now());
	}
	function dt(e) {
		ze && (Be && Be.contains(e.target) || Q());
	}
	function ft(e) {
		if (!p) return;
		let t = e.target;
		if (!t || !(t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement)) return;
		let n = t.getBoundingClientRect(), r = Y(n.left + n.width / 2, n.top);
		D.react("typing", r.x, performance.now());
	}
	function pt() {
		We(), Ke();
	}
	function ht() {
		We();
	}
	function gt() {
		let e = performance.now();
		if (document.hidden) F = Date.now(), Se(), P = 0;
		else if (P = 0, We(), F !== null) {
			let t = Date.now() - F;
			F = null, D.onReturnFromBackground(t, e);
		}
	}
	function vt() {
		L = ke === "always" || ke === "auto" && !!je?.matches;
	}
	function yt(e) {
		ke = e, vt(), P = 0;
	}
	function bt() {
		Q(), D.commandWalk(Z(), performance.now());
	}
	function xt() {
		Q(), D.commandJump(Z(), performance.now());
	}
	function St() {
		Q();
		let e = Z(), t = e.platforms[e.platforms.length - 1] ?? e.floor;
		S.facing = -1, S.perch(t, t.right - 24), S.squash.impulse(1.8);
	}
	function Et() {
		Q(), D.commandSleep(performance.now());
	}
	function Dt(e) {
		return Q(), D.triggerBehavior(e, Z(), performance.now());
	}
	function Ot(e, t) {
		Q();
		let n = w.spawn(Z(), e, t);
		n && (n.fromUser = !0);
	}
	function kt(t, i) {
		let a = ae(t, i);
		a && (Q(), n = a.species, r = a.skin, E = x ? ce(a.species, a.skin) : null, de(), D.setSpecies(a.species), fe.reset(), ve = null, We(), He(), Oe = "", e.onSpeciesChange?.(a.species.id), a.skin && e.onSkinChange?.(a.skin.id));
	}
	function jt(t) {
		let i = ie(n, t);
		return i ? (r = i, E = x ? ce(n, i) : null, de(), He(), Oe = "", S.squash.impulse(1.6), e.onSkinChange?.(i.id), !0) : !1;
	}
	function Mt() {
		return re(n).map((e) => e.id);
	}
	function Nt(e, t) {
		T.configure(e, t);
	}
	function Ft(e, t) {
		D.react(e, t, performance.now());
	}
	function It(e, t) {
		u.addPlatform(e, t);
	}
	function Lt(e) {
		u.removePlatform(e);
	}
	function Rt(e, t) {
		u.setSelectors(e, t);
	}
	function zt(e, t) {
		u.addFence(e, t);
	}
	function Bt(e) {
		u.removeFence(e);
	}
	function Ht(e) {
		u.setFences(e);
	}
	function Ut() {
		let e = Z(), t = e.allSurfaces.find((e) => e.id === S.groundedSurfaceId), { pose: i } = D.resolveVisual(performance.now());
		return {
			speciesId: n.id,
			speciesName: n.name,
			skinId: r?.id ?? null,
			skinName: _(),
			activity: D.activity,
			pose: i,
			x: S.x,
			y: S.y,
			facing: S.facing,
			insideFence: !!e.roomId,
			surfaceLabel: t?.label ?? "空中",
			mood: { ...D.mood },
			propScores: D.propScores,
			activeProps: w.props.length,
			soundEnabled: T.enabled,
			reducedMotion: L,
			thought: D.thought,
			attention: D.attention
		};
	}
	function Wt() {
		if (!i) {
			if (i = !0, Se(), x) {
				cancelAnimationFrame(Ee), Q();
				for (let e of N.values()) e.remove();
				N.clear(), H?.remove(), H = null, je?.removeEventListener("change", vt), window.removeEventListener("pagehide", Se), window.removeEventListener("resize", pt), window.removeEventListener("scroll", ht, !0), window.removeEventListener("pointermove", ut), window.removeEventListener("pointerdown", dt), document.removeEventListener("input", ft), document.removeEventListener("visibilitychange", gt);
			}
			z?.unregister(), R?.disconnect(), Me?.disconnect(), Ne?.disconnect(), Le?.(), T.destroy(), C.clear(), w.clear(), e.petId && a && Jt.get(e.petId) === a && Jt.delete(e.petId);
		}
	}
	if (x) {
		if (H = document.createElement("div"), H.className = c ? "pp-stage is-local" : "pp-stage", H.style.zIndex = String(h), U = document.createElement("canvas"), U.className = "pp-fx-canvas", U.setAttribute("aria-hidden", "true"), H.appendChild(U), G = document.createElement("button"), G.type = "button", G.className = "pp-pet", G.style.zIndex = "1", K = document.createElement("div"), K.className = "pp-shadow", K.setAttribute("aria-hidden", "true"), G.appendChild(K), q = document.createElement("div"), q.className = "pp-body", J = document.createElement("canvas"), J.setAttribute("aria-hidden", "true"), q.appendChild(J), G.appendChild(q), H.appendChild(G), (s ?? document.body).appendChild(H), He(), Ve = J.getContext("2d"), Ke(), G.addEventListener("pointerdown", $e), G.addEventListener("pointermove", et), G.addEventListener("pointerup", tt), G.addEventListener("pointercancel", tt), G.addEventListener("lostpointercapture", tt), G.addEventListener("pointerenter", nt), G.addEventListener("pointerleave", rt), G.addEventListener("click", it), G.addEventListener("contextmenu", at), G.addEventListener("keydown", ot), je = window.matchMedia("(prefers-reduced-motion: reduce)"), vt(), je.addEventListener("change", vt), typeof ResizeObserver < "u" && (R = new ResizeObserver(() => {
			We(), c && Ke();
		})), typeof MutationObserver < "u") {
			let e = s ?? document.body;
			Me = new MutationObserver((e) => {
				let t = !1;
				for (let n of e) {
					let e = n.target;
					if (!(H && e && H.contains(e)) && !(e instanceof HTMLElement && (e.classList.contains("pp-stage") || e.closest(".pp-stage")))) {
						t = !0;
						break;
					}
				}
				t && !Fe && (Fe = !0, queueMicrotask(() => {
					Fe = !1, i || (We(), Ge());
				}));
			}), Me.observe(e, {
				childList: !0,
				subtree: !0,
				attributes: !0,
				attributeFilter: [
					"data-pet-platform",
					"data-pet-ignore",
					"class",
					"style"
				]
			}), c && m && document.body && (Ne = new MutationObserver(() => {
				s && (s.isConnected ? Pe = !0 : Pe && Wt());
			}), Ne.observe(document.body, {
				childList: !0,
				subtree: !0
			}));
		}
		Ge(), window.addEventListener("pagehide", Se), window.addEventListener("resize", pt, { passive: !0 }), window.addEventListener("scroll", ht, {
			passive: !0,
			capture: !0
		}), window.addEventListener("pointermove", ut, { passive: !0 }), window.addEventListener("pointerdown", dt, { passive: !0 }), document.addEventListener("input", ft, { passive: !0 }), document.addEventListener("visibilitychange", gt);
	}
	Le = u.subscribe(() => {
		We(), Ge();
	});
	let $ = X(), Yt = k && $.fences ? Ce($, k.x * $.viewportWidth, k.y * $.viewportHeight, $.bodyHeight) : $, Xt = Yt.platforms[Yt.platforms.length - 1] ?? Yt.floor, Zt = o(Xt.right - 28 - l.peerCount * 110, Xt.left, Xt.right);
	if (S.facing = -1, S.perch(Xt, e.initialX ?? Zt), Tt(S, Yt, k), $.fences) {
		let e = S.y;
		Te($, S, oe() / 2, $.bodyHeight), e !== S.y && S.launchFreefall();
	}
	return ye > 0 && S.mode === "ground" && D.enter("sleep", ye, performance.now(), {
		priority: 1,
		force: !0
	}), z = l.register(() => ({
		id: z?.id ?? "",
		speciesId: n.id,
		x: S.x,
		y: S.y,
		surfaceId: S.groundedSurfaceId,
		busy: D.isBusyForSocial
	}), (e, t, n) => {
		D.onPeerEncounter(e, t, n);
	}), x && (Ee = requestAnimationFrame(Qe)), a = {
		walk: bt,
		jump: xt,
		home: St,
		sleep: Et,
		triggerBehavior: Dt,
		dropProp: Ot,
		setSpecies: kt,
		setSkin: jt,
		listSkins: Mt,
		setSound: Nt,
		setSpeed: (e) => D.setSpeed(e),
		setReducedMotion: yt,
		react: Ft,
		addPlatform: It,
		removePlatform: Lt,
		setPlatforms: Rt,
		addFence: zt,
		removeFence: Bt,
		setFences: Ht,
		getState: Ut,
		destroy: Wt
	}, e.petId && Jt.set(e.petId, a), a;
}
export { _e as A, ge as B, U as C, D, A as E, O as F, S as G, he as H, fe as I, pe as L, E as M, C as N, k as O, T as P, de as R, He as S, Ie as T, le as U, ue as V, me as W, X as _, Et as a, q as b, bt as c, Ke as d, Q as f, Ge as g, Y as h, At as i, w as j, x as k, ut as l, et as m, Vt as n, jt as o, Ze as p, Ft as r, yt as s, Yt as t, ot as u, Z as v, je as w, J as x, K as y, ve as z };
