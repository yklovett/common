import { a as e, g as t } from "./registry-BER5Ru1c.js";
// src/species/cat-skins.ts
var n = [
	".ooo....",
	"occlo...",
	".ollo...",
	"..olmo..",
	"..ollo..",
	".olmo...",
	".ollo...",
	"ollo....",
	"ooo.....",
	"........"
], r = [
	"...ooo..",
	"..olcco.",
	"..ollo..",
	"..olmo..",
	"..ollo..",
	".olmo...",
	".ollo...",
	"ollo....",
	"ooo.....",
	"........"
], i = [
	"....ooo.",
	"...olcco",
	"...ollo.",
	"..olmo..",
	"..ollo..",
	".olmo...",
	".ollo...",
	"ollo....",
	"ooo.....",
	"........"
], a = [
	"........",
	".....ooo",
	"....olco",
	"...olmo.",
	"..ollo..",
	"..olmo..",
	".ollo...",
	"ollo....",
	"ooo.....",
	"........"
], o = [
	"........",
	".oooooo.",
	"ollmllco",
	".oooooo.",
	"........"
], s = [
	"..ooooo.",
	".ollmcco",
	"olllmlco",
	"olmlmllo",
	"ollmlmo.",
	".olmlo..",
	".olmo...",
	"ollo....",
	"ooo.....",
	"........"
], c = {
	up: i,
	mid: r,
	sway: n,
	curl: a,
	low: o,
	puff: s
};
function l(e, t = "#fff8e3", n = "e") {
	let r = [
		"..oo.....oo..",
		".oplo...olpo.",
		".olploooolpo.",
		"oollmlllmlloo",
		"olllllllllllo",
		"olllllllllllo",
		"olclllplllclo",
		".occccecccco.",
		"..occccccco..",
		"...ooooooo..."
	], i = n;
	return {
		open: r,
		alert: [".oo.......oo.", ...r.slice(1)],
		blink: [
			...r.slice(0, 5),
			`oll${i}${i}${i}ll${i}${i}llo`.slice(0, 13),
			...r.slice(6)
		],
		happy: [
			...r.slice(0, 4),
			`oll${i}lllll${i}llo`,
			`ol${i}l${i}lll${i}l${i}lo`,
			r[6],
			".occccpcccco.",
			...r.slice(8)
		],
		dozy: [
			...r.slice(0, 5),
			`oll${i}${i}lll${i}${i}llo`,
			...r.slice(6)
		],
		sleep: [
			...r.slice(0, 5),
			`oll${i}${i}lll${i}${i}llo`,
			...r.slice(6)
		],
		angry: [
			".............",
			"oo.........oo",
			"opllooooollpo",
			r[3],
			`oll${i}lllll${i}llo`,
			`oll${i}${i}lll${i}${i}llo`,
			...r.slice(6)
		],
		dizzy: [
			...r.slice(0, 4),
			`ol${i}l${i}lll${i}l${i}lo`,
			`oll${i}lllll${i}llo`,
			...r.slice(6)
		],
		eyeAnchors: [{
			x: 3,
			y: 4.5,
			width: 1.8,
			height: 1.8,
			pupilColor: e,
			sparkleColor: t
		}, {
			x: 8,
			y: 4.5,
			width: 1.8,
			height: 1.8,
			pupilColor: e,
			sparkleColor: t
		}]
	};
}
function u(e, t = "#fff8e3", n = "e") {
	let r = l(e, t, n), i = `oll${n}${n}lll${n}${n}llo`;
	return {
		...r,
		blink: [
			...r.open.slice(0, 5),
			i,
			...r.open.slice(6)
		]
	};
}
function d(n, r, i, a, o = c, s, l) {
	let u = t({
		head: a,
		tails: o,
		bodies: s,
		legRecolor: l
	});
	return e({
		id: n,
		name: r,
		palette: i,
		frames: u.frames,
		eyeAnchors: u.eyeAnchors,
		rig: u.rig
	});
}
var f = [
	"..oo.....oo..",
	".oplo...olpo.",
	".olploooolpo.",
	"oollllllllloo",
	"ollllcllllllo",
	"olllccclllllo",
	"olccccpcccclo",
	".occccecccco.",
	"..occccccco..",
	"...ooooooo..."
], p = d("tuxedo", "奶牛猫", {
	o: "#16161c",
	l: "#353740",
	m: "#272932",
	r: "#282a32",
	f: "#1e2027",
	c: "#fbf8f1",
	p: "#ee9aa0",
	e: "#1c1816",
	y: "#f2be42",
	w: "#ffffff"
}, {
	open: f,
	alert: [".oo.......oo.", ...f.slice(1)],
	blink: [
		...f.slice(0, 5),
		"ollyycccyyllo",
		...f.slice(6)
	],
	happy: [
		...f.slice(0, 4),
		"ollylclllyllo",
		"oylylccclylyo",
		f[6],
		".occccpcccco.",
		...f.slice(8)
	],
	dozy: [
		...f.slice(0, 5),
		"ollyycccyyllo",
		...f.slice(6)
	],
	sleep: [
		...f.slice(0, 5),
		"ollyycccyyllo",
		...f.slice(6)
	],
	angry: [
		".............",
		"oo.........oo",
		"opllooooollpo",
		f[3],
		"ollylclllyllo",
		"ollyycccyyllo",
		...f.slice(6)
	],
	dizzy: [
		...f.slice(0, 4),
		"oylylccclylyo",
		"ollylclllyllo",
		...f.slice(6)
	],
	eyeAnchors: [{
		x: 3,
		y: 4.5,
		width: 1.8,
		height: 1.8,
		pupilColor: "#e8a832",
		sparkleColor: "#ffffff"
	}, {
		x: 8,
		y: 4.5,
		width: 1.8,
		height: 1.8,
		pupilColor: "#e8a832",
		sparkleColor: "#ffffff"
	}]
}, c, {
	stand: [
		"..ooooooooooo..",
		".olllllllllllo.",
		"olllllllllllllo",
		"olllllllllllrmo",
		"occlllllllllrro",
		"occcccccccrrro.",
		"..ooooooooooo.."
	],
	loaf: [
		"..ooooooooooo..",
		".olllllllllllo.",
		"olllllllllllllo",
		"olllllllllllrmo",
		"occlllllllllrro",
		"occclllllllrrro",
		"occcccccccrrrro",
		".occooocccoooo.",
		"..ooooooooooo.."
	],
	sit: [
		"..ooooo.....",
		".olllllo....",
		".ollllllo...",
		".occlllllo..",
		".occccllllo.",
		".occcclllro.",
		".occccllrroo",
		".occcclrrrro",
		".occcclrrro.",
		"..oooooooo.."
	],
	sleep: [
		"..ooooooooooo..",
		".olllllllllllo.",
		"olllllllllllllo",
		"occlllllllllrro",
		"occcccccccrrrro",
		".ooooooooooooo.",
		"..............."
	],
	angry: [
		"...ooooooooo...",
		"..olllllllllo..",
		".olllllllllllo.",
		"olllllllllllllo",
		"occlllllllllrro",
		"occcrrrrrrrrrro",
		".ooooooooooooo.",
		"..............."
	],
	stretch: [
		"........ooooooo.",
		".......olllllllo",
		".....ooolllllllo",
		"...oollllllllrro",
		".oolllllllllrrro",
		"occcccccccclrrro",
		"ooccccccccclrrro",
		".oooooooooooooo."
	]
}), m = d("orange", "小橘猫", {
	o: "#4e352c",
	l: "#e6a56b",
	m: "#bc754a",
	r: "#b46a44",
	f: "#a15d3c",
	c: "#fee3b8",
	p: "#ee9a88",
	e: "#342721",
	w: "#fff8e3"
}, u("#342721", "#fff8e3")), h = [
	"..oo.....oo..",
	".opmo...obpo.",
	".omploooobpo.",
	"oommmlllbbooo",
	"ommmlllllbbbo",
	"ommlllllllbbo",
	"olclllplllclo",
	".occccecccco.",
	"..occccccco..",
	"...ooooooo..."
], g = d("calico", "三花猫", {
	o: "#4a342b",
	l: "#faf3e6",
	m: "#e59250",
	b: "#634436",
	r: "#e3d5c0",
	f: "#cfc0aa",
	c: "#ffffff",
	p: "#ef9c96",
	e: "#2e221d",
	w: "#ffffff"
}, {
	open: h,
	alert: [".oo.......oo.", ...h.slice(1)],
	blink: [
		...h.slice(0, 5),
		"omeeelleebblo",
		...h.slice(6)
	],
	happy: [
		...h.slice(0, 4),
		"ommelclllebbo",
		"omelelllelebo",
		h[6],
		".occccpcccco.",
		...h.slice(8)
	],
	dozy: [
		...h.slice(0, 5),
		"omeeelleebblo",
		...h.slice(6)
	],
	sleep: [
		...h.slice(0, 5),
		"omeeelleebblo",
		...h.slice(6)
	],
	angry: [
		".............",
		"oo.........oo",
		"opmmoooobbppo",
		h[3],
		"ommelclllebbo",
		"omeeelleebblo",
		...h.slice(6)
	],
	dizzy: [
		...h.slice(0, 4),
		"omelelllelebo",
		"ommelclllebbo",
		...h.slice(6)
	],
	eyeAnchors: [{
		x: 3,
		y: 4.5,
		width: 1.8,
		height: 1.8,
		pupilColor: "#2e221d",
		sparkleColor: "#ffffff"
	}, {
		x: 8,
		y: 4.5,
		width: 1.8,
		height: 1.8,
		pupilColor: "#2e221d",
		sparkleColor: "#ffffff"
	}]
}, {
	up: [
		"....ooo.",
		"...ombco",
		"...ombo.",
		"..ommo..",
		"..ollo..",
		".obbo...",
		".ollo...",
		"ollo....",
		"ooo.....",
		"........"
	],
	mid: [
		"...ooo..",
		"..ombco.",
		"..ombo..",
		"..ommo..",
		"..ollo..",
		".obbo...",
		".ollo...",
		"ollo....",
		"ooo.....",
		"........"
	],
	sway: [
		".ooo....",
		"ocbmo...",
		".ombo...",
		"..ommo..",
		"..ollo..",
		".obbo...",
		".ollo...",
		"ollo....",
		"ooo.....",
		"........"
	],
	curl: [
		"........",
		".....ooo",
		"....obco",
		"...ommo.",
		"..ollo..",
		"..obbo..",
		".ollo...",
		"ollo....",
		"ooo.....",
		"........"
	],
	low: [
		"........",
		".oooooo.",
		"olmmbbco",
		".oooooo.",
		"........"
	],
	puff: s
}, {
	stand: [
		"..ooooooooooo..",
		".olmmmllbblllo.",
		"olmmmmllbbblllo",
		"olmmllllbbllrmo",
		"olllllllllllrro",
		"occccccrrrrrro.",
		"..ooooooooooo.."
	],
	loaf: [
		"..ooooooooooo..",
		".olmmmllbblllo.",
		"olmmmmllbbblllo",
		"olmmllllbbllrmo",
		"olllllllllllrro",
		"olllllllllrrrro",
		"orrrrrrrrrrrrro",
		".occooocccoooo.",
		"..ooooooooooo.."
	],
	sit: [
		"..ooooo.....",
		".olllllo....",
		".ommmlllo...",
		".ommlllbbo..",
		".olllllbbro.",
		".olllllbrro.",
		".ollcllrrroo",
		".olccclrrrro",
		".occcclrrro.",
		"..oooooooo.."
	]
});
function _(e, t, n, r) {
	let i = [
		"..oo.....oo..",
		".opmo...ompo.",
		".ompmoooompo.",
		"oommmmmmmmmmo",
		"olmmmmmmmmmmo",
		"olmmmmmmmmmmo",
		"olkmmpmmmmklo",
		".olkmmemmklo.",
		"..olllllllo..",
		"...ooooooo..."
	];
	return d(e, t, n, {
		open: i,
		alert: [".oo.......oo.", ...i.slice(1)],
		blink: [
			...i.slice(0, 5),
			"olmyymmmmymlo",
			...i.slice(6)
		],
		happy: [
			...i.slice(0, 4),
			"olmymmmmmymlo",
			"olymymmmymylo",
			i[6],
			".olkmpmmmklo.",
			...i.slice(8)
		],
		dozy: [
			...i.slice(0, 5),
			"olmyymmmmymlo",
			...i.slice(6)
		],
		sleep: [
			...i.slice(0, 5),
			"olmyymmmmymlo",
			...i.slice(6)
		],
		angry: [
			".............",
			"oo.........oo",
			"opmmooooommpo",
			i[3],
			"olmymmmmmymlo",
			"olmyymmmmymlo",
			...i.slice(6)
		],
		dizzy: [
			...i.slice(0, 4),
			"olymymmmymylo",
			"olmymmmmmymlo",
			...i.slice(6)
		],
		eyeAnchors: [{
			x: 3,
			y: 4.5,
			width: 1.8,
			height: 1.8,
			pupilColor: r,
			sparkleColor: "#ffffff"
		}, {
			x: 8,
			y: 4.5,
			width: 1.8,
			height: 1.8,
			pupilColor: r,
			sparkleColor: "#ffffff"
		}]
	}, {
		up: [
			"....ooo.",
			"...ommmo",
			"...ommo.",
			"..ommo..",
			"..ommo..",
			".ommo...",
			".okmo...",
			"oklo....",
			"ooo.....",
			"........"
		],
		mid: [
			"...ooo..",
			"..ommmo.",
			"..ommo..",
			"..ommo..",
			"..ommo..",
			".ommo...",
			".okmo...",
			"oklo....",
			"ooo.....",
			"........"
		],
		sway: [
			".ooo....",
			"ommmo...",
			".ommo...",
			"..ommo..",
			"..ommo..",
			".ommo...",
			".okmo...",
			"oklo....",
			"ooo.....",
			"........"
		],
		curl: [
			"........",
			".....ooo",
			"....ommo",
			"...ommo.",
			"..ommo..",
			"..ommo..",
			".okmo...",
			"oklo....",
			"ooo.....",
			"........"
		],
		low: [
			"........",
			".oooooo.",
			"okmmmmmo",
			".oooooo.",
			"........"
		],
		puff: [
			"..ooooo.",
			".ommmmmo",
			"ommmmmmo",
			"ommmmmmo",
			"ommmmmo.",
			".omkmo..",
			".okmo...",
			"oklo....",
			"ooo.....",
			"........"
		]
	}, {
		stand: [
			"..ooooooooooo..",
			".olkkkkkkklllo.",
			"ollkkkkkkkllllo",
			"olllllllllllklo",
			"ollllllllllkklo",
			"occcccckkkkklo.",
			"..ooooooooooo.."
		],
		loaf: [
			"..ooooooooooo..",
			".olkkkkkkklllo.",
			"ollkkkkkkkllllo",
			"olllllllllllklo",
			"ollllllllllkklo",
			"olllllllllkkklo",
			"okkkkkkkkkkkklo",
			".ommooommmmooo.",
			"..ooooooooooo.."
		],
		sit: [
			"..ooooo.....",
			".olllllo....",
			".olkllllo...",
			".olllllllo..",
			".olllllkklo.",
			".olllllkklo.",
			".ollcllkkloo",
			".olccclkkklo",
			".occcclkklo.",
			"..oooooooo.."
		],
		angry: [
			"...ooooooooo...",
			"..olkkkkklllo..",
			".ollkkkkkklllo.",
			"olllkkkkklllllo",
			"olllllllllllklo",
			"olllkkkkkkklklo",
			".ooooooooooooo.",
			"..............."
		]
	}, {
		near: {
			l: "m",
			c: "m"
		},
		far: {
			l: "f",
			c: "f"
		}
	});
}
var v = _("siamese-seal", "海豹暹罗", {
	o: "#291d19",
	l: "#f4e8d3",
	k: "#cfb99f",
	m: "#503930",
	r: "#cfb99f",
	f: "#3b2922",
	c: "#fff8ec",
	p: "#7c574d",
	e: "#291d19",
	y: "#6bb8eb",
	w: "#ffffff"
}, "#235789"), y = d("black", "小黑猫", {
	o: "#141318",
	l: "#37353f",
	m: "#292730",
	r: "#24222a",
	f: "#1d1b22",
	c: "#4d4a57",
	p: "#c77f85",
	e: "#f2c144",
	w: "#fffbe6"
}, u("#f2c144", "#fffbe6")), b = d("silver", "银虎斑", {
	o: "#2d343b",
	l: "#c6ccd2",
	m: "#69727c",
	r: "#98a1aa",
	f: "#7b848e",
	c: "#f4f6f7",
	p: "#e89ca4",
	e: "#252c31",
	w: "#ffffff"
}, u("#245c46", "#ffffff")), x = [
	"..oo.....oo..",
	".opmo...ompo.",
	".ompmoooompo.",
	"oommmlllmmmoo",
	"olmmlllllmmlo",
	"olmmllcllmmlo",
	"olclmmpmmlclo",
	".occccecccco.",
	"..occccccco..",
	"...ooooooo..."
], S = d("ragdoll", "布偶猫", {
	o: "#4b3b34",
	l: "#f7efe2",
	m: "#7d6152",
	r: "#e0d1be",
	f: "#b79e8d",
	c: "#fffdf7",
	p: "#ebb0ad",
	e: "#3f2f28",
	w: "#ffffff"
}, {
	open: x,
	alert: [".oo.......oo.", ...x.slice(1)],
	blink: [
		...x.slice(0, 5),
		"olmeeelleemlo",
		...x.slice(6)
	],
	happy: [
		...x.slice(0, 4),
		"olmelmlmlemmo",
		"olelelllelelo",
		x[6],
		".occccpcccco.",
		...x.slice(8)
	],
	dozy: [
		...x.slice(0, 5),
		"olmeeelleemlo",
		...x.slice(6)
	],
	sleep: [
		...x.slice(0, 5),
		"olmeeelleemlo",
		...x.slice(6)
	],
	angry: [
		".............",
		"oo.........oo",
		"opmmooooommpo",
		x[3],
		"olmelmlmlemmo",
		"olmeeelleemlo",
		...x.slice(6)
	],
	dizzy: [
		...x.slice(0, 4),
		"olelelllelelo",
		"olmelmlmlemmo",
		...x.slice(6)
	],
	eyeAnchors: [{
		x: 3,
		y: 4.5,
		width: 1.8,
		height: 1.8,
		pupilColor: "#274c77",
		sparkleColor: "#eef7ff"
	}, {
		x: 8,
		y: 4.5,
		width: 1.8,
		height: 1.8,
		pupilColor: "#274c77",
		sparkleColor: "#eef7ff"
	}]
}, {
	up: [
		"....ooo.",
		"...ommmo",
		"...ommo.",
		"..ommo..",
		"..ommo..",
		".ommo...",
		".olmo...",
		"ollo....",
		"ooo.....",
		"........"
	],
	mid: [
		"...ooo..",
		"..ommmo.",
		"..ommo..",
		"..ommo..",
		"..ommo..",
		".ommo...",
		".olmo...",
		"ollo....",
		"ooo.....",
		"........"
	],
	sway: [
		".ooo....",
		"ommmo...",
		".ommo...",
		"..ommo..",
		"..ommo..",
		".ommo...",
		".olmo...",
		"ollo....",
		"ooo.....",
		"........"
	],
	curl: [
		"........",
		".....ooo",
		"....ommo",
		"...ommo.",
		"..ommo..",
		"..ommo..",
		".olmo...",
		"ollo....",
		"ooo.....",
		"........"
	],
	low: [
		"........",
		".oooooo.",
		"ommmmmmo",
		".oooooo.",
		"........"
	],
	puff: s
}, {
	stand: [
		"..ooooooooooo..",
		".olllllllllllo.",
		"olllllllllllllo",
		"olllllllllllrro",
		"ollllllllllrrro",
		"occccccrrrrrro.",
		"..ooooooooooo.."
	],
	loaf: [
		"..ooooooooooo..",
		".olllllllllllo.",
		"olllllllllllllo",
		"olllllllllllrro",
		"ollllllllllrrro",
		"olllllllllrrrro",
		"orrrrrrrrrrrrro",
		".ommooommmmooo.",
		"..ooooooooooo.."
	],
	sit: [
		"..ooooo.....",
		".olllllo....",
		".ollllllo...",
		".olllllllo..",
		".olllllllro.",
		".ollllllrro.",
		".ollcllrrroo",
		".olccclrrrro",
		".occcclrrro.",
		"..oooooooo.."
	]
}), C = Object.freeze({
	tuxedo: p,
	orange: m,
	calico: g,
	"siamese-seal": v,
	black: y,
	silver: b,
	ragdoll: S
});
export { y as blackCatSkin, g as calicoCatSkin, C as catSkins, m as orangeCatSkin, S as ragdollCatSkin, v as siameseSealSkin, b as silverCatSkin, p as tuxedoCatSkin };
