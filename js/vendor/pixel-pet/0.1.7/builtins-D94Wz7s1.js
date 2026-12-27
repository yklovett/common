// src/props/registry.ts
var e = /* @__PURE__ */ new Map();
function t(e) {
	let t = [];
	e.id.trim() || t.push("Prop \"id\" must be non-empty."), e.grid.length || t.push("Prop \"grid\" must not be empty.");
	for (let n = 0; n < e.grid.length; n++) {
		let r = e.grid[n];
		for (let i = 0; i < r.length; i++) {
			let a = r[i];
			if (a !== "." && a !== " " && !e.palette[a]) {
				t.push(`Prop "${e.id}" uses undefined color "${a}" at (${i}, ${n}).`);
				break;
			}
		}
	}
	if (t.length > 0) throw Error(`[vue-pet] Invalid prop "${e.id || "?"}":\n- ${t.join("\n- ")}`);
	return Object.freeze(e);
}
function n(t) {
	return e.set(t.id, t), t;
}
function r(t) {
	return e.get(t);
}
function i() {
	return [...e.values()];
}
// src/props/builtins.ts
var a = t({
	id: "wand",
	name: "小木棒",
	kind: "toy",
	pixelSize: 3,
	batsBeforeSwat: 2,
	draggable: !0,
	accentColor: "#e56b6f",
	physics: {
		gravity: 1350,
		bounciness: .42,
		friction: 4.5,
		spinFactor: 1.15
	},
	palette: {
		o: "#422c24",
		s: "#c98e54",
		d: "#9f6838",
		y: "#f5c754",
		r: "#e86f68",
		p: "#f4a29c",
		t: "#62a88c",
		w: "#fff8ec"
	},
	grid: [
		"..........ooo.",
		".........orpro",
		"........orrtto",
		".......owrpto.",
		"......owoyoo..",
		".....osoo.....",
		"....osdo......",
		"...osdo.......",
		"..osdo........",
		".osdo.........",
		"osdo..........",
		"ooo..........."
	]
}), o = t({
	id: "yarn",
	name: "毛线球",
	kind: "toy",
	pixelSize: 3,
	batsBeforeSwat: 2,
	draggable: !0,
	accentColor: "#588976",
	physics: {
		gravity: 1450,
		bounciness: .58,
		friction: 2.2,
		spinFactor: 1.8
	},
	palette: {
		o: "#294037",
		m: "#588976",
		l: "#7fb39d",
		d: "#3e6656",
		h: "#b7decb"
	},
	grid: [
		"...oooo...",
		"..olhllo..",
		".olmmlmdo.",
		"olmdmlmdmo",
		"omdmlmdmmo",
		"ommlmdmmdo",
		"odmmdmddo.",
		".odddddoo.",
		"..ooooo.oo",
		"........oo"
	]
}), s = t({
	id: "paper",
	name: "小纸团",
	kind: "toy",
	pixelSize: 3,
	batsBeforeSwat: 1,
	draggable: !0,
	accentColor: "#b7b1a3",
	physics: {
		gravity: 1150,
		bounciness: .52,
		friction: 3.1,
		spinFactor: 2.1
	},
	palette: {
		o: "#6f6a5e",
		w: "#fffdf7",
		s: "#e5dfd1",
		d: "#c7c0b0"
	},
	grid: [
		"..ooo....",
		".owwwoo..",
		"owswswwo.",
		"owsdswswo",
		"oswdsswdo",
		".osdddsdo",
		"..ooosoo.",
		"....ooo.."
	]
}), c = t({
	id: "fish",
	name: "小鱼干",
	kind: "treat",
	pixelSize: 3,
	draggable: !0,
	accentColor: "#d69049",
	physics: {
		gravity: 1400,
		bounciness: .28,
		friction: 6,
		spinFactor: .9
	},
	palette: {
		o: "#4b3326",
		b: "#d89b58",
		l: "#f2c785",
		d: "#a66d37",
		e: "#2c1e16",
		w: "#fff6e0"
	},
	grid: [
		"....ooooo....",
		"..oollllboo.o",
		".olewllbbbdoo",
		"olllllbbbddbo",
		".obbbbddddboo",
		"..oodddddoo.o",
		"....ooooo...."
	]
}), l = t({
	id: "box",
	name: "纸箱",
	kind: "shelter",
	pixelSize: 3,
	draggable: !0,
	accentColor: "#c48a4c",
	physics: {
		gravity: 1480,
		bounciness: .14,
		friction: 9,
		spinFactor: .2
	},
	palette: {
		o: "#4d331d",
		l: "#e3b277",
		m: "#c99053",
		d: "#9f6c38",
		t: "#f2dcb8"
	},
	grid: [
		".oooo..........oooo.",
		"olllloooooooooooollo",
		"ollllddddddddddllllo",
		".oommmmmmmmmmmmmmoo.",
		"..ommmmmttmmmmmmmo..",
		"..ommmmmttmmmmmmmo..",
		"..ommmmmmmmmmmmmmo..",
		"..ommmmddddmmmmmmo..",
		"..ommmmmmmmmmmmmmo..",
		"..oddddddddddddddo..",
		"..oooooooooooooooo.."
	]
}), u = t({
	id: "cup",
	name: "水杯",
	kind: "edge-push",
	pixelSize: 3,
	draggable: !0,
	accentColor: "#58a8d8",
	physics: {
		gravity: 1500,
		bounciness: .1,
		friction: 4.2,
		spinFactor: .6
	},
	palette: {
		o: "#354854",
		w: "#fffdf8",
		s: "#dce6ec",
		b: "#6ec4eb",
		h: "#c7efff"
	},
	grid: [
		".oooooooo.",
		"ohbbbbbboo",
		"owwwwwwwso",
		"owwwwwwsoo",
		"owwwwwws.o",
		"owwwwwws.o",
		"owwwwwwsoo",
		"owwwwwwwso",
		"osssssssso",
		".oooooooo."
	]
}), d = [
	a,
	o,
	s,
	c,
	l,
	u
];
export { a, t as c, n as d, s as i, r as l, l as n, u as o, c as r, o as s, d as t, i as u };
