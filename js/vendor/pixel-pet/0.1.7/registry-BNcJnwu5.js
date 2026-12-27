// src/core/spring.ts
var e = class {
	value;
	target;
	velocity = 0;
	stiffness;
	damping;
	constructor(e, t = 280, n = 12) {
		this.value = e, this.target = e, this.stiffness = t, this.damping = n;
	}
	impulse(e) {
		this.velocity += e;
	}
	reset(e) {
		this.value = e, this.target = e, this.velocity = 0;
	}
	step(e) {
		let t = Math.max(0, Math.min(e, .033)), n = -this.stiffness * (this.value - this.target) - this.damping * this.velocity;
		return this.velocity += n * t, this.value += this.velocity * t, this.value;
	}
	isSettled(e = .002) {
		return Math.abs(this.value - this.target) < e && Math.abs(this.velocity) < e;
	}
};
function t(e, t, n) {
	return Math.max(t, Math.min(n, e));
}
function n(e, t) {
	return e + Math.random() * (t - e);
}
function r(e) {
	return e[Math.floor(Math.random() * e.length)];
}
// src/behaviors/registry.ts
var i = /* @__PURE__ */ new Map(), a = 0;
function o() {
	return a;
}
function s(e) {
	if (!e.id.trim()) throw Error("[vue-pet] Behavior \"id\" must be non-empty.");
	return Object.freeze(e);
}
function c(e) {
	return i.set(e.id, e), a++, e;
}
function l() {
	return [...i.values()];
}
function u(e) {
	let t = new Set(e.behaviors?.disable ?? []), n = /* @__PURE__ */ new Map();
	for (let e of i.values()) t.has(e.id) || n.set(e.id, e);
	for (let t of e.behaviors?.extra ?? []) n.set(t.id, t);
	return [...n.values()];
}
export { u as a, r as c, c as i, n as l, s as n, e as o, l as r, t as s, o as t };
