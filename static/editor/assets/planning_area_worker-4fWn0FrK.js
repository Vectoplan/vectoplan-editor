(function() {
	Object.freeze(["debug_grass", "debug_dirt"]);
	const Ii = "vectoplan.line-brush-building-program.v1", Ei = 3e3, Ai = 2.645, J = "vp.hochbau.decken.massivdecken.decke_stahlbeton";
	Object.freeze({
		libraryItemId: J,
		familyId: J,
		packageId: `vplib.${J}`,
		vplibUid: "cafedb8f-da7a-4ab5-af01-01f488ebee0a",
		variantId: "dicke_250_mm",
		objectKind: "cell_block",
		label: "Decke Stahlbeton · 25 cm",
		libraryRef: Object.freeze({
			familyId: J,
			packageId: `vplib.${J}`,
			vplibUid: "cafedb8f-da7a-4ab5-af01-01f488ebee0a",
			variantId: "dicke_250_mm",
			objectKind: "cell_block"
		}),
		placementCommand: Object.freeze({
			kind: "SetBlock",
			runtimeBlockTypeId: J,
			blockTypeId: J
		})
	});
	const Q = "building-templates";
	Object.freeze([
		{
			id: "standard",
			label: "Standard",
			shortLabel: "Standard",
			description: "Neutraler, vollständig editierbarer Baukörper mit VECTOPLAN-Standardaufbau.",
			marketplaceCategory: Q,
			marketplaceChildCategory: null,
			marketplaceQuery: "",
			searchTerms: [
				"standard",
				"basis",
				"neutral"
			]
		},
		{
			id: "houses",
			label: "Häuser",
			shortLabel: "Haus",
			description: "Ein-, Doppel- und Reihenhäuser.",
			marketplaceCategory: Q,
			marketplaceChildCategory: "residential",
			marketplaceQuery: "Haus",
			searchTerms: [
				"haus",
				"häuser",
				"einfamilienhaus",
				"doppelhaus",
				"reihenhaus",
				"villa"
			]
		},
		{
			id: "multi-family-housing",
			label: "Wohnungen / Mehrfamilienhäuser",
			shortLabel: "Wohnungen / MFH",
			description: "Mehrfamilienhäuser, Wohnblöcke und Apartmentgebäude.",
			marketplaceCategory: Q,
			marketplaceChildCategory: "residential",
			marketplaceQuery: "Mehrfamilienhaus",
			searchTerms: [
				"mehrfamilienhaus",
				"mehrfamilienhäuser",
				"wohnung",
				"wohnblock",
				"apartment"
			]
		},
		{
			id: "industrial-logistics",
			label: "Halle / Lager / Industrie",
			shortLabel: "Halle / Industrie",
			description: "Produktionshallen, Lager, Werkstätten und Logistikgebäude.",
			marketplaceCategory: Q,
			marketplaceChildCategory: "industrial-logistics",
			marketplaceQuery: "Halle",
			searchTerms: [
				"halle",
				"lager",
				"industrie",
				"logistik",
				"produktion",
				"werkstatt",
				"warehouse"
			]
		},
		{
			id: "office-commercial",
			label: "Büro / Gewerbe",
			shortLabel: "Büro / Gewerbe",
			description: "Büro-, Handels- und sonstige Gewerbegebäude.",
			marketplaceCategory: Q,
			marketplaceChildCategory: "office-commercial",
			marketplaceQuery: "Büro",
			searchTerms: [
				"büro",
				"buero",
				"office",
				"gewerbe",
				"handel",
				"geschäft"
			]
		},
		{
			id: "mixed-use",
			label: "Mischnutzung",
			shortLabel: "Mischnutzung",
			description: "Kombinierte Wohn-, Büro- und Gewerbenutzungen.",
			marketplaceCategory: Q,
			marketplaceChildCategory: "office-commercial",
			marketplaceQuery: "Mischnutzung",
			searchTerms: [
				"mischnutzung",
				"mixed use",
				"mixed-use",
				"wohnen und gewerbe"
			]
		},
		{
			id: "public-building",
			label: "Öffentliche Gebäude",
			shortLabel: "Öffentlich",
			description: "Schulen, Kitas, Verwaltungs-, Kultur- und Gesundheitsbauten.",
			marketplaceCategory: Q,
			marketplaceChildCategory: "public-buildings",
			marketplaceQuery: "Öffentlich",
			searchTerms: [
				"öffentlich",
				"oeffentlich",
				"schule",
				"kita",
				"verwaltung",
				"kultur",
				"klinik"
			]
		},
		{
			id: "hospitality",
			label: "Hotel / Beherbergung",
			shortLabel: "Hotel",
			description: "Hotels, Hostels und weitere Beherbergungsgebäude.",
			marketplaceCategory: Q,
			marketplaceChildCategory: "office-commercial",
			marketplaceQuery: "Hotel",
			searchTerms: [
				"hotel",
				"hostel",
				"beherbergung",
				"pension"
			]
		}
	]);
	Object.freeze({
		schemaVersion: Ii,
		generator: Object.freeze({
			kind: "line-brush-building",
			worldEditSystem: "room",
			pathBrushKind: "building",
			footprintRule: "constant-width-polyline-union",
			editableCenterline: !0,
			editableControlPoints: !0
		}),
		storey: Object.freeze({
			heightMeters: 3,
			heightMillimeters: Ei,
			defaultCount: 1,
			minimumCount: 1
		}),
		assemblies: Object.freeze({
			exteriorWall: Object.freeze({
				role: "exterior-wall",
				semanticRole: "building.exterior-wall",
				objectKind: "block-wall",
				generationTool: "room",
				editableWith: Object.freeze(["selection", "paint"]),
				materialSlot: "exterior-wall",
				chunkPersistence: "whole-blocks",
				editable: !0,
				breakable: !0,
				defaultThicknessMeters: .365,
				metadata: Object.freeze({
					blockPolicy: "whole-block-at-envelope-edge",
					gridAlignment: "building-envelope-first",
					layerFunction: "exterior"
				})
			}),
			roof: Object.freeze({
				role: "roof",
				semanticRole: "building.roof",
				objectKind: "building-roof",
				generationTool: "roof",
				editableWith: Object.freeze([
					"roof",
					"selection",
					"paint"
				]),
				materialSlot: "roof",
				chunkPersistence: "semantic-object-ref",
				editable: !0,
				breakable: !1,
				defaultThicknessMeters: .24,
				metadata: Object.freeze({
					roofType: "flat",
					pitchDegrees: 0,
					overhangMeters: .5,
					generatedBy: "world-edit.roof"
				})
			}),
			floorSlab: Object.freeze({
				role: "floor-slab",
				semanticRole: "building.floor-slab",
				objectKind: "floor-slab",
				generationTool: "room",
				editableWith: Object.freeze(["selection", "paint"]),
				materialSlot: "floor-slab",
				chunkPersistence: "whole-blocks",
				editable: !0,
				breakable: !0,
				defaultThicknessMeters: .25,
				metadata: Object.freeze({
					placement: "at-each-storey-base",
					includesGroundSlab: !0,
					generatedBy: "world-edit.room",
					runtimeBlockTypeId: J,
					variantId: "dicke_250_mm"
				})
			})
		}),
		persistence: Object.freeze({
			mode: "chunks-with-semantic-object-refs",
			preservePathBrushDraft: !0,
			preserveTemplateReference: !0
		})
	});
	const Oi = "vectoplan.storey-height-profile.v1", Nt = (i) => /^\d+$/.test(i) ? `segment:${i}` : i, Ni = (i) => i === "all" || /^segment:\d+$/.test(i), ee = (i) => Math.round(i * 1e9) / 1e9;
	function Ri(i) {
		if (!Number.isSafeInteger(i) || i < 1 || i > 512) throw new Error("Ungültige Geschossanzahl (1 bis 512).");
		return i;
	}
	function Pi(i) {
		if (!Number.isFinite(i) || i <= 0 || i > 1e3) throw new Error("Ungültige Geschosshöhe.");
		return i;
	}
	function ke(i, t, e) {
		if (Ri(i), e === void 0) return Array.from({ length: i + 1 }, (n, r) => ee(r * t));
		if (!Number.isFinite(e) || e <= 0) throw new Error("Ungültige Gebäudehöhe.");
		const s = e > (i - 1) * t ? t : e / i;
		return [...Array.from({ length: i }, (n, r) => ee(r * s)), ee(e)];
	}
	function Vi(i) {
		const t = Pi(i.defaultHeightMeters ?? 3), e = Object.fromEntries(Object.entries(i.scopeCounts ?? {}).map(([r, o]) => [Nt(r), o])), s = Object.fromEntries(Object.entries(i.scopeTopHeights ?? {}).map(([r, o]) => [Nt(r), o])), n = { all: ke(i.baseCount, t, i.topHeightMeters) };
		for (const r of new Set([...Object.keys(e), ...Object.keys(s)])) {
			const o = Nt(r);
			if (!Ni(o) || o === "all") continue;
			const a = s[o];
			n[o] = ke(e[o] ?? (a === void 0 ? i.baseCount : Math.max(1, Math.ceil((a - 1e-6) / t))), t, a);
		}
		return {
			schemaVersion: Oi,
			defaultHeightMeters: t,
			boundariesByScope: n
		};
	}
	function Fi(i, t = "all") {
		return i.boundariesByScope[Nt(t)] ?? i.boundariesByScope.all;
	}
	const ve = 1e3, Rt = 1001, ze = 1002, Bi = 1006, Di = 1008, Li = 1009, ji = 1023, Pt = 2300, ie = 2301, se = 2302, Ce = 2303, Te = 2400, Ie = 2401, Ee = 2402, Z = "srgb", Ae = "srgb-linear", Oe = "linear", Ui = "srgb", Ne = 2e3;
	function Wi(i) {
		return ArrayBuffer.isView(i) && !(i instanceof DataView);
	}
	function Re(i) {
		return document.createElementNS("http://www.w3.org/1999/xhtml", i);
	}
	const Pe = {};
	function Ve(i) {
		const t = i[0];
		if (typeof t == "string" && t.startsWith("TSL:")) {
			const e = i[1];
			e && e.isStackTrace ? i[0] += " " + e.getLocation() : i[1] = "Stack trace not available. Enable \"THREE.Node.captureStackTrace\" to capture stack traces.";
		}
		return i;
	}
	function D(...i) {
		i = Ve(i);
		const t = "THREE." + i.shift();
		{
			const e = i[0];
			e && e.isStackTrace ? console.warn(e.getError(t)) : console.warn(t, ...i);
		}
	}
	function R(...i) {
		i = Ve(i);
		const t = "THREE." + i.shift();
		{
			const e = i[0];
			e && e.isStackTrace ? console.error(e.getError(t)) : console.error(t, ...i);
		}
	}
	function Fe(...i) {
		const t = i.join(" ");
		t in Pe || (Pe[t] = !0, D(...i));
	}
	var Be = class {
		addEventListener(i, t) {
			this._listeners === void 0 && (this._listeners = {});
			const e = this._listeners;
			e[i] === void 0 && (e[i] = []), e[i].indexOf(t) === -1 && e[i].push(t);
		}
		hasEventListener(i, t) {
			const e = this._listeners;
			return e === void 0 ? !1 : e[i] !== void 0 && e[i].indexOf(t) !== -1;
		}
		removeEventListener(i, t) {
			const e = this._listeners;
			if (e === void 0) return;
			const s = e[i];
			if (s !== void 0) {
				const n = s.indexOf(t);
				n !== -1 && s.splice(n, 1);
			}
		}
		dispatchEvent(i) {
			const t = this._listeners;
			if (t === void 0) return;
			const e = t[i.type];
			if (e !== void 0) {
				i.target = this;
				const s = e.slice(0);
				for (let n = 0, r = s.length; n < r; n++) s[n].call(this, i);
				i.target = null;
			}
		}
	};
	const P = [
		"00",
		"01",
		"02",
		"03",
		"04",
		"05",
		"06",
		"07",
		"08",
		"09",
		"0a",
		"0b",
		"0c",
		"0d",
		"0e",
		"0f",
		"10",
		"11",
		"12",
		"13",
		"14",
		"15",
		"16",
		"17",
		"18",
		"19",
		"1a",
		"1b",
		"1c",
		"1d",
		"1e",
		"1f",
		"20",
		"21",
		"22",
		"23",
		"24",
		"25",
		"26",
		"27",
		"28",
		"29",
		"2a",
		"2b",
		"2c",
		"2d",
		"2e",
		"2f",
		"30",
		"31",
		"32",
		"33",
		"34",
		"35",
		"36",
		"37",
		"38",
		"39",
		"3a",
		"3b",
		"3c",
		"3d",
		"3e",
		"3f",
		"40",
		"41",
		"42",
		"43",
		"44",
		"45",
		"46",
		"47",
		"48",
		"49",
		"4a",
		"4b",
		"4c",
		"4d",
		"4e",
		"4f",
		"50",
		"51",
		"52",
		"53",
		"54",
		"55",
		"56",
		"57",
		"58",
		"59",
		"5a",
		"5b",
		"5c",
		"5d",
		"5e",
		"5f",
		"60",
		"61",
		"62",
		"63",
		"64",
		"65",
		"66",
		"67",
		"68",
		"69",
		"6a",
		"6b",
		"6c",
		"6d",
		"6e",
		"6f",
		"70",
		"71",
		"72",
		"73",
		"74",
		"75",
		"76",
		"77",
		"78",
		"79",
		"7a",
		"7b",
		"7c",
		"7d",
		"7e",
		"7f",
		"80",
		"81",
		"82",
		"83",
		"84",
		"85",
		"86",
		"87",
		"88",
		"89",
		"8a",
		"8b",
		"8c",
		"8d",
		"8e",
		"8f",
		"90",
		"91",
		"92",
		"93",
		"94",
		"95",
		"96",
		"97",
		"98",
		"99",
		"9a",
		"9b",
		"9c",
		"9d",
		"9e",
		"9f",
		"a0",
		"a1",
		"a2",
		"a3",
		"a4",
		"a5",
		"a6",
		"a7",
		"a8",
		"a9",
		"aa",
		"ab",
		"ac",
		"ad",
		"ae",
		"af",
		"b0",
		"b1",
		"b2",
		"b3",
		"b4",
		"b5",
		"b6",
		"b7",
		"b8",
		"b9",
		"ba",
		"bb",
		"bc",
		"bd",
		"be",
		"bf",
		"c0",
		"c1",
		"c2",
		"c3",
		"c4",
		"c5",
		"c6",
		"c7",
		"c8",
		"c9",
		"ca",
		"cb",
		"cc",
		"cd",
		"ce",
		"cf",
		"d0",
		"d1",
		"d2",
		"d3",
		"d4",
		"d5",
		"d6",
		"d7",
		"d8",
		"d9",
		"da",
		"db",
		"dc",
		"dd",
		"de",
		"df",
		"e0",
		"e1",
		"e2",
		"e3",
		"e4",
		"e5",
		"e6",
		"e7",
		"e8",
		"e9",
		"ea",
		"eb",
		"ec",
		"ed",
		"ee",
		"ef",
		"f0",
		"f1",
		"f2",
		"f3",
		"f4",
		"f5",
		"f6",
		"f7",
		"f8",
		"f9",
		"fa",
		"fb",
		"fc",
		"fd",
		"fe",
		"ff"
	];
	Math.PI / 180;
	180 / Math.PI;
	function ne() {
		const i = Math.random() * 4294967295 | 0, t = Math.random() * 4294967295 | 0, e = Math.random() * 4294967295 | 0, s = Math.random() * 4294967295 | 0;
		return (P[i & 255] + P[i >> 8 & 255] + P[i >> 16 & 255] + P[i >> 24 & 255] + "-" + P[t & 255] + P[t >> 8 & 255] + "-" + P[t >> 16 & 15 | 64] + P[t >> 24 & 255] + "-" + P[e & 63 | 128] + P[e >> 8 & 255] + "-" + P[e >> 16 & 255] + P[e >> 24 & 255] + P[s & 255] + P[s >> 8 & 255] + P[s >> 16 & 255] + P[s >> 24 & 255]).toLowerCase();
	}
	function z(i, t, e) {
		return Math.max(t, Math.min(e, i));
	}
	function Hi(i, t) {
		return (i % t + t) % t;
	}
	function re(i, t, e) {
		return (1 - e) * i + e * t;
	}
	var rt = class ki {
		constructor(t = 0, e = 0) {
			ki.prototype.isVector2 = !0, this.x = t, this.y = e;
		}
		get width() {
			return this.x;
		}
		set width(t) {
			this.x = t;
		}
		get height() {
			return this.y;
		}
		set height(t) {
			this.y = t;
		}
		set(t, e) {
			return this.x = t, this.y = e, this;
		}
		setScalar(t) {
			return this.x = t, this.y = t, this;
		}
		setX(t) {
			return this.x = t, this;
		}
		setY(t) {
			return this.y = t, this;
		}
		setComponent(t, e) {
			switch (t) {
				case 0:
					this.x = e;
					break;
				case 1:
					this.y = e;
					break;
				default: throw new Error("index is out of range: " + t);
			}
			return this;
		}
		getComponent(t) {
			switch (t) {
				case 0: return this.x;
				case 1: return this.y;
				default: throw new Error("index is out of range: " + t);
			}
		}
		clone() {
			return new this.constructor(this.x, this.y);
		}
		copy(t) {
			return this.x = t.x, this.y = t.y, this;
		}
		add(t) {
			return this.x += t.x, this.y += t.y, this;
		}
		addScalar(t) {
			return this.x += t, this.y += t, this;
		}
		addVectors(t, e) {
			return this.x = t.x + e.x, this.y = t.y + e.y, this;
		}
		addScaledVector(t, e) {
			return this.x += t.x * e, this.y += t.y * e, this;
		}
		sub(t) {
			return this.x -= t.x, this.y -= t.y, this;
		}
		subScalar(t) {
			return this.x -= t, this.y -= t, this;
		}
		subVectors(t, e) {
			return this.x = t.x - e.x, this.y = t.y - e.y, this;
		}
		multiply(t) {
			return this.x *= t.x, this.y *= t.y, this;
		}
		multiplyScalar(t) {
			return this.x *= t, this.y *= t, this;
		}
		divide(t) {
			return this.x /= t.x, this.y /= t.y, this;
		}
		divideScalar(t) {
			return this.multiplyScalar(1 / t);
		}
		applyMatrix3(t) {
			const e = this.x, s = this.y, n = t.elements;
			return this.x = n[0] * e + n[3] * s + n[6], this.y = n[1] * e + n[4] * s + n[7], this;
		}
		min(t) {
			return this.x = Math.min(this.x, t.x), this.y = Math.min(this.y, t.y), this;
		}
		max(t) {
			return this.x = Math.max(this.x, t.x), this.y = Math.max(this.y, t.y), this;
		}
		clamp(t, e) {
			return this.x = z(this.x, t.x, e.x), this.y = z(this.y, t.y, e.y), this;
		}
		clampScalar(t, e) {
			return this.x = z(this.x, t, e), this.y = z(this.y, t, e), this;
		}
		clampLength(t, e) {
			const s = this.length();
			return this.divideScalar(s || 1).multiplyScalar(z(s, t, e));
		}
		floor() {
			return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this;
		}
		ceil() {
			return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this;
		}
		round() {
			return this.x = Math.round(this.x), this.y = Math.round(this.y), this;
		}
		roundToZero() {
			return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this;
		}
		negate() {
			return this.x = -this.x, this.y = -this.y, this;
		}
		dot(t) {
			return this.x * t.x + this.y * t.y;
		}
		cross(t) {
			return this.x * t.y - this.y * t.x;
		}
		lengthSq() {
			return this.x * this.x + this.y * this.y;
		}
		length() {
			return Math.sqrt(this.x * this.x + this.y * this.y);
		}
		manhattanLength() {
			return Math.abs(this.x) + Math.abs(this.y);
		}
		normalize() {
			return this.divideScalar(this.length() || 1);
		}
		angle() {
			return Math.atan2(-this.y, -this.x) + Math.PI;
		}
		angleTo(t) {
			const e = Math.sqrt(this.lengthSq() * t.lengthSq());
			if (e === 0) return Math.PI / 2;
			const s = this.dot(t) / e;
			return Math.acos(z(s, -1, 1));
		}
		distanceTo(t) {
			return Math.sqrt(this.distanceToSquared(t));
		}
		distanceToSquared(t) {
			const e = this.x - t.x, s = this.y - t.y;
			return e * e + s * s;
		}
		manhattanDistanceTo(t) {
			return Math.abs(this.x - t.x) + Math.abs(this.y - t.y);
		}
		setLength(t) {
			return this.normalize().multiplyScalar(t);
		}
		lerp(t, e) {
			return this.x += (t.x - this.x) * e, this.y += (t.y - this.y) * e, this;
		}
		lerpVectors(t, e, s) {
			return this.x = t.x + (e.x - t.x) * s, this.y = t.y + (e.y - t.y) * s, this;
		}
		equals(t) {
			return t.x === this.x && t.y === this.y;
		}
		fromArray(t, e = 0) {
			return this.x = t[e], this.y = t[e + 1], this;
		}
		toArray(t = [], e = 0) {
			return t[e] = this.x, t[e + 1] = this.y, t;
		}
		fromBufferAttribute(t, e) {
			return this.x = t.getX(e), this.y = t.getY(e), this;
		}
		rotateAround(t, e) {
			const s = Math.cos(e), n = Math.sin(e), r = this.x - t.x, o = this.y - t.y;
			return this.x = r * s - o * n + t.x, this.y = r * n + o * s + t.y, this;
		}
		random() {
			return this.x = Math.random(), this.y = Math.random(), this;
		}
		*[Symbol.iterator]() {
			yield this.x, yield this.y;
		}
	}, ht = class {
		constructor(i = 0, t = 0, e = 0, s = 1) {
			this.isQuaternion = !0, this._x = i, this._y = t, this._z = e, this._w = s;
		}
		static slerpFlat(i, t, e, s, n, r, o) {
			let a = e[s + 0], l = e[s + 1], h = e[s + 2], c = e[s + 3], u = n[r + 0], d = n[r + 1], f = n[r + 2], p = n[r + 3];
			if (c !== p || a !== u || l !== d || h !== f) {
				let m = a * u + l * d + h * f + c * p;
				m < 0 && (u = -u, d = -d, f = -f, p = -p, m = -m);
				let y = 1 - o;
				if (m < .9995) {
					const g = Math.acos(m), _ = Math.sin(g);
					y = Math.sin(y * g) / _, o = Math.sin(o * g) / _, a = a * y + u * o, l = l * y + d * o, h = h * y + f * o, c = c * y + p * o;
				} else {
					a = a * y + u * o, l = l * y + d * o, h = h * y + f * o, c = c * y + p * o;
					const g = 1 / Math.sqrt(a * a + l * l + h * h + c * c);
					a *= g, l *= g, h *= g, c *= g;
				}
			}
			i[t] = a, i[t + 1] = l, i[t + 2] = h, i[t + 3] = c;
		}
		static multiplyQuaternionsFlat(i, t, e, s, n, r) {
			const o = e[s], a = e[s + 1], l = e[s + 2], h = e[s + 3], c = n[r], u = n[r + 1], d = n[r + 2], f = n[r + 3];
			return i[t] = o * f + h * c + a * d - l * u, i[t + 1] = a * f + h * u + l * c - o * d, i[t + 2] = l * f + h * d + o * u - a * c, i[t + 3] = h * f - o * c - a * u - l * d, i;
		}
		get x() {
			return this._x;
		}
		set x(i) {
			this._x = i, this._onChangeCallback();
		}
		get y() {
			return this._y;
		}
		set y(i) {
			this._y = i, this._onChangeCallback();
		}
		get z() {
			return this._z;
		}
		set z(i) {
			this._z = i, this._onChangeCallback();
		}
		get w() {
			return this._w;
		}
		set w(i) {
			this._w = i, this._onChangeCallback();
		}
		set(i, t, e, s) {
			return this._x = i, this._y = t, this._z = e, this._w = s, this._onChangeCallback(), this;
		}
		clone() {
			return new this.constructor(this._x, this._y, this._z, this._w);
		}
		copy(i) {
			return this._x = i.x, this._y = i.y, this._z = i.z, this._w = i.w, this._onChangeCallback(), this;
		}
		setFromEuler(i, t = !0) {
			const e = i._x, s = i._y, n = i._z, r = i._order, o = Math.cos, a = Math.sin, l = o(e / 2), h = o(s / 2), c = o(n / 2), u = a(e / 2), d = a(s / 2), f = a(n / 2);
			switch (r) {
				case "XYZ":
					this._x = u * h * c + l * d * f, this._y = l * d * c - u * h * f, this._z = l * h * f + u * d * c, this._w = l * h * c - u * d * f;
					break;
				case "YXZ":
					this._x = u * h * c + l * d * f, this._y = l * d * c - u * h * f, this._z = l * h * f - u * d * c, this._w = l * h * c + u * d * f;
					break;
				case "ZXY":
					this._x = u * h * c - l * d * f, this._y = l * d * c + u * h * f, this._z = l * h * f + u * d * c, this._w = l * h * c - u * d * f;
					break;
				case "ZYX":
					this._x = u * h * c - l * d * f, this._y = l * d * c + u * h * f, this._z = l * h * f - u * d * c, this._w = l * h * c + u * d * f;
					break;
				case "YZX":
					this._x = u * h * c + l * d * f, this._y = l * d * c + u * h * f, this._z = l * h * f - u * d * c, this._w = l * h * c - u * d * f;
					break;
				case "XZY":
					this._x = u * h * c - l * d * f, this._y = l * d * c - u * h * f, this._z = l * h * f + u * d * c, this._w = l * h * c + u * d * f;
					break;
				default: D("Quaternion: .setFromEuler() encountered an unknown order: " + r);
			}
			return t === !0 && this._onChangeCallback(), this;
		}
		setFromAxisAngle(i, t) {
			const e = t / 2, s = Math.sin(e);
			return this._x = i.x * s, this._y = i.y * s, this._z = i.z * s, this._w = Math.cos(e), this._onChangeCallback(), this;
		}
		setFromRotationMatrix(i) {
			const t = i.elements, e = t[0], s = t[4], n = t[8], r = t[1], o = t[5], a = t[9], l = t[2], h = t[6], c = t[10], u = e + o + c;
			if (u > 0) {
				const d = .5 / Math.sqrt(u + 1);
				this._w = .25 / d, this._x = (h - a) * d, this._y = (n - l) * d, this._z = (r - s) * d;
			} else if (e > o && e > c) {
				const d = 2 * Math.sqrt(1 + e - o - c);
				this._w = (h - a) / d, this._x = .25 * d, this._y = (s + r) / d, this._z = (n + l) / d;
			} else if (o > c) {
				const d = 2 * Math.sqrt(1 + o - e - c);
				this._w = (n - l) / d, this._x = (s + r) / d, this._y = .25 * d, this._z = (a + h) / d;
			} else {
				const d = 2 * Math.sqrt(1 + c - e - o);
				this._w = (r - s) / d, this._x = (n + l) / d, this._y = (a + h) / d, this._z = .25 * d;
			}
			return this._onChangeCallback(), this;
		}
		setFromUnitVectors(i, t) {
			let e = i.dot(t) + 1;
			return e < 1e-8 ? (e = 0, Math.abs(i.x) > Math.abs(i.z) ? (this._x = -i.y, this._y = i.x, this._z = 0, this._w = e) : (this._x = 0, this._y = -i.z, this._z = i.y, this._w = e)) : (this._x = i.y * t.z - i.z * t.y, this._y = i.z * t.x - i.x * t.z, this._z = i.x * t.y - i.y * t.x, this._w = e), this.normalize();
		}
		angleTo(i) {
			return 2 * Math.acos(Math.abs(z(this.dot(i), -1, 1)));
		}
		rotateTowards(i, t) {
			const e = this.angleTo(i);
			if (e === 0) return this;
			const s = Math.min(1, t / e);
			return this.slerp(i, s), this;
		}
		identity() {
			return this.set(0, 0, 0, 1);
		}
		invert() {
			return this.conjugate();
		}
		conjugate() {
			return this._x *= -1, this._y *= -1, this._z *= -1, this._onChangeCallback(), this;
		}
		dot(i) {
			return this._x * i._x + this._y * i._y + this._z * i._z + this._w * i._w;
		}
		lengthSq() {
			return this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w;
		}
		length() {
			return Math.sqrt(this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w);
		}
		normalize() {
			let i = this.length();
			return i === 0 ? (this._x = 0, this._y = 0, this._z = 0, this._w = 1) : (i = 1 / i, this._x = this._x * i, this._y = this._y * i, this._z = this._z * i, this._w = this._w * i), this._onChangeCallback(), this;
		}
		multiply(i) {
			return this.multiplyQuaternions(this, i);
		}
		premultiply(i) {
			return this.multiplyQuaternions(i, this);
		}
		multiplyQuaternions(i, t) {
			const e = i._x, s = i._y, n = i._z, r = i._w, o = t._x, a = t._y, l = t._z, h = t._w;
			return this._x = e * h + r * o + s * l - n * a, this._y = s * h + r * a + n * o - e * l, this._z = n * h + r * l + e * a - s * o, this._w = r * h - e * o - s * a - n * l, this._onChangeCallback(), this;
		}
		slerp(i, t) {
			let e = i._x, s = i._y, n = i._z, r = i._w, o = this.dot(i);
			o < 0 && (e = -e, s = -s, n = -n, r = -r, o = -o);
			let a = 1 - t;
			if (o < .9995) {
				const l = Math.acos(o), h = Math.sin(l);
				a = Math.sin(a * l) / h, t = Math.sin(t * l) / h, this._x = this._x * a + e * t, this._y = this._y * a + s * t, this._z = this._z * a + n * t, this._w = this._w * a + r * t, this._onChangeCallback();
			} else this._x = this._x * a + e * t, this._y = this._y * a + s * t, this._z = this._z * a + n * t, this._w = this._w * a + r * t, this.normalize();
			return this;
		}
		slerpQuaternions(i, t, e) {
			return this.copy(i).slerp(t, e);
		}
		random() {
			const i = 2 * Math.PI * Math.random(), t = 2 * Math.PI * Math.random(), e = Math.random(), s = Math.sqrt(1 - e), n = Math.sqrt(e);
			return this.set(s * Math.sin(i), s * Math.cos(i), n * Math.sin(t), n * Math.cos(t));
		}
		equals(i) {
			return i._x === this._x && i._y === this._y && i._z === this._z && i._w === this._w;
		}
		fromArray(i, t = 0) {
			return this._x = i[t], this._y = i[t + 1], this._z = i[t + 2], this._w = i[t + 3], this._onChangeCallback(), this;
		}
		toArray(i = [], t = 0) {
			return i[t] = this._x, i[t + 1] = this._y, i[t + 2] = this._z, i[t + 3] = this._w, i;
		}
		fromBufferAttribute(i, t) {
			return this._x = i.getX(t), this._y = i.getY(t), this._z = i.getZ(t), this._w = i.getW(t), this._onChangeCallback(), this;
		}
		toJSON() {
			return this.toArray();
		}
		_onChange(i) {
			return this._onChangeCallback = i, this;
		}
		_onChangeCallback() {}
		*[Symbol.iterator]() {
			yield this._x, yield this._y, yield this._z, yield this._w;
		}
	}, O = class vi {
		constructor(t = 0, e = 0, s = 0) {
			vi.prototype.isVector3 = !0, this.x = t, this.y = e, this.z = s;
		}
		set(t, e, s) {
			return s === void 0 && (s = this.z), this.x = t, this.y = e, this.z = s, this;
		}
		setScalar(t) {
			return this.x = t, this.y = t, this.z = t, this;
		}
		setX(t) {
			return this.x = t, this;
		}
		setY(t) {
			return this.y = t, this;
		}
		setZ(t) {
			return this.z = t, this;
		}
		setComponent(t, e) {
			switch (t) {
				case 0:
					this.x = e;
					break;
				case 1:
					this.y = e;
					break;
				case 2:
					this.z = e;
					break;
				default: throw new Error("index is out of range: " + t);
			}
			return this;
		}
		getComponent(t) {
			switch (t) {
				case 0: return this.x;
				case 1: return this.y;
				case 2: return this.z;
				default: throw new Error("index is out of range: " + t);
			}
		}
		clone() {
			return new this.constructor(this.x, this.y, this.z);
		}
		copy(t) {
			return this.x = t.x, this.y = t.y, this.z = t.z, this;
		}
		add(t) {
			return this.x += t.x, this.y += t.y, this.z += t.z, this;
		}
		addScalar(t) {
			return this.x += t, this.y += t, this.z += t, this;
		}
		addVectors(t, e) {
			return this.x = t.x + e.x, this.y = t.y + e.y, this.z = t.z + e.z, this;
		}
		addScaledVector(t, e) {
			return this.x += t.x * e, this.y += t.y * e, this.z += t.z * e, this;
		}
		sub(t) {
			return this.x -= t.x, this.y -= t.y, this.z -= t.z, this;
		}
		subScalar(t) {
			return this.x -= t, this.y -= t, this.z -= t, this;
		}
		subVectors(t, e) {
			return this.x = t.x - e.x, this.y = t.y - e.y, this.z = t.z - e.z, this;
		}
		multiply(t) {
			return this.x *= t.x, this.y *= t.y, this.z *= t.z, this;
		}
		multiplyScalar(t) {
			return this.x *= t, this.y *= t, this.z *= t, this;
		}
		multiplyVectors(t, e) {
			return this.x = t.x * e.x, this.y = t.y * e.y, this.z = t.z * e.z, this;
		}
		applyEuler(t) {
			return this.applyQuaternion(De.setFromEuler(t));
		}
		applyAxisAngle(t, e) {
			return this.applyQuaternion(De.setFromAxisAngle(t, e));
		}
		applyMatrix3(t) {
			const e = this.x, s = this.y, n = this.z, r = t.elements;
			return this.x = r[0] * e + r[3] * s + r[6] * n, this.y = r[1] * e + r[4] * s + r[7] * n, this.z = r[2] * e + r[5] * s + r[8] * n, this;
		}
		applyNormalMatrix(t) {
			return this.applyMatrix3(t).normalize();
		}
		applyMatrix4(t) {
			const e = this.x, s = this.y, n = this.z, r = t.elements, o = 1 / (r[3] * e + r[7] * s + r[11] * n + r[15]);
			return this.x = (r[0] * e + r[4] * s + r[8] * n + r[12]) * o, this.y = (r[1] * e + r[5] * s + r[9] * n + r[13]) * o, this.z = (r[2] * e + r[6] * s + r[10] * n + r[14]) * o, this;
		}
		applyQuaternion(t) {
			const e = this.x, s = this.y, n = this.z, r = t.x, o = t.y, a = t.z, l = t.w, h = 2 * (o * n - a * s), c = 2 * (a * e - r * n), u = 2 * (r * s - o * e);
			return this.x = e + l * h + o * u - a * c, this.y = s + l * c + a * h - r * u, this.z = n + l * u + r * c - o * h, this;
		}
		project(t) {
			return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix);
		}
		unproject(t) {
			return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld);
		}
		transformDirection(t) {
			const e = this.x, s = this.y, n = this.z, r = t.elements;
			return this.x = r[0] * e + r[4] * s + r[8] * n, this.y = r[1] * e + r[5] * s + r[9] * n, this.z = r[2] * e + r[6] * s + r[10] * n, this.normalize();
		}
		divide(t) {
			return this.x /= t.x, this.y /= t.y, this.z /= t.z, this;
		}
		divideScalar(t) {
			return this.multiplyScalar(1 / t);
		}
		min(t) {
			return this.x = Math.min(this.x, t.x), this.y = Math.min(this.y, t.y), this.z = Math.min(this.z, t.z), this;
		}
		max(t) {
			return this.x = Math.max(this.x, t.x), this.y = Math.max(this.y, t.y), this.z = Math.max(this.z, t.z), this;
		}
		clamp(t, e) {
			return this.x = z(this.x, t.x, e.x), this.y = z(this.y, t.y, e.y), this.z = z(this.z, t.z, e.z), this;
		}
		clampScalar(t, e) {
			return this.x = z(this.x, t, e), this.y = z(this.y, t, e), this.z = z(this.z, t, e), this;
		}
		clampLength(t, e) {
			const s = this.length();
			return this.divideScalar(s || 1).multiplyScalar(z(s, t, e));
		}
		floor() {
			return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this.z = Math.floor(this.z), this;
		}
		ceil() {
			return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this.z = Math.ceil(this.z), this;
		}
		round() {
			return this.x = Math.round(this.x), this.y = Math.round(this.y), this.z = Math.round(this.z), this;
		}
		roundToZero() {
			return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this.z = Math.trunc(this.z), this;
		}
		negate() {
			return this.x = -this.x, this.y = -this.y, this.z = -this.z, this;
		}
		dot(t) {
			return this.x * t.x + this.y * t.y + this.z * t.z;
		}
		lengthSq() {
			return this.x * this.x + this.y * this.y + this.z * this.z;
		}
		length() {
			return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
		}
		manhattanLength() {
			return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z);
		}
		normalize() {
			return this.divideScalar(this.length() || 1);
		}
		setLength(t) {
			return this.normalize().multiplyScalar(t);
		}
		lerp(t, e) {
			return this.x += (t.x - this.x) * e, this.y += (t.y - this.y) * e, this.z += (t.z - this.z) * e, this;
		}
		lerpVectors(t, e, s) {
			return this.x = t.x + (e.x - t.x) * s, this.y = t.y + (e.y - t.y) * s, this.z = t.z + (e.z - t.z) * s, this;
		}
		cross(t) {
			return this.crossVectors(this, t);
		}
		crossVectors(t, e) {
			const s = t.x, n = t.y, r = t.z, o = e.x, a = e.y, l = e.z;
			return this.x = n * l - r * a, this.y = r * o - s * l, this.z = s * a - n * o, this;
		}
		projectOnVector(t) {
			const e = t.lengthSq();
			if (e === 0) return this.set(0, 0, 0);
			const s = t.dot(this) / e;
			return this.copy(t).multiplyScalar(s);
		}
		projectOnPlane(t) {
			return oe.copy(this).projectOnVector(t), this.sub(oe);
		}
		reflect(t) {
			return this.sub(oe.copy(t).multiplyScalar(2 * this.dot(t)));
		}
		angleTo(t) {
			const e = Math.sqrt(this.lengthSq() * t.lengthSq());
			if (e === 0) return Math.PI / 2;
			const s = this.dot(t) / e;
			return Math.acos(z(s, -1, 1));
		}
		distanceTo(t) {
			return Math.sqrt(this.distanceToSquared(t));
		}
		distanceToSquared(t) {
			const e = this.x - t.x, s = this.y - t.y, n = this.z - t.z;
			return e * e + s * s + n * n;
		}
		manhattanDistanceTo(t) {
			return Math.abs(this.x - t.x) + Math.abs(this.y - t.y) + Math.abs(this.z - t.z);
		}
		setFromSpherical(t) {
			return this.setFromSphericalCoords(t.radius, t.phi, t.theta);
		}
		setFromSphericalCoords(t, e, s) {
			const n = Math.sin(e) * t;
			return this.x = n * Math.sin(s), this.y = Math.cos(e) * t, this.z = n * Math.cos(s), this;
		}
		setFromCylindrical(t) {
			return this.setFromCylindricalCoords(t.radius, t.theta, t.y);
		}
		setFromCylindricalCoords(t, e, s) {
			return this.x = t * Math.sin(e), this.y = s, this.z = t * Math.cos(e), this;
		}
		setFromMatrixPosition(t) {
			const e = t.elements;
			return this.x = e[12], this.y = e[13], this.z = e[14], this;
		}
		setFromMatrixScale(t) {
			const e = this.setFromMatrixColumn(t, 0).length(), s = this.setFromMatrixColumn(t, 1).length(), n = this.setFromMatrixColumn(t, 2).length();
			return this.x = e, this.y = s, this.z = n, this;
		}
		setFromMatrixColumn(t, e) {
			return this.fromArray(t.elements, e * 4);
		}
		setFromMatrix3Column(t, e) {
			return this.fromArray(t.elements, e * 3);
		}
		setFromEuler(t) {
			return this.x = t._x, this.y = t._y, this.z = t._z, this;
		}
		setFromColor(t) {
			return this.x = t.r, this.y = t.g, this.z = t.b, this;
		}
		equals(t) {
			return t.x === this.x && t.y === this.y && t.z === this.z;
		}
		fromArray(t, e = 0) {
			return this.x = t[e], this.y = t[e + 1], this.z = t[e + 2], this;
		}
		toArray(t = [], e = 0) {
			return t[e] = this.x, t[e + 1] = this.y, t[e + 2] = this.z, t;
		}
		fromBufferAttribute(t, e) {
			return this.x = t.getX(e), this.y = t.getY(e), this.z = t.getZ(e), this;
		}
		random() {
			return this.x = Math.random(), this.y = Math.random(), this.z = Math.random(), this;
		}
		randomDirection() {
			const t = Math.random() * Math.PI * 2, e = Math.random() * 2 - 1, s = Math.sqrt(1 - e * e);
			return this.x = s * Math.cos(t), this.y = e, this.z = s * Math.sin(t), this;
		}
		*[Symbol.iterator]() {
			yield this.x, yield this.y, yield this.z;
		}
	};
	const oe = new O(), De = new ht();
	var bt = class zi {
		constructor(t, e, s, n, r, o, a, l, h) {
			zi.prototype.isMatrix3 = !0, this.elements = [
				1,
				0,
				0,
				0,
				1,
				0,
				0,
				0,
				1
			], t !== void 0 && this.set(t, e, s, n, r, o, a, l, h);
		}
		set(t, e, s, n, r, o, a, l, h) {
			const c = this.elements;
			return c[0] = t, c[1] = n, c[2] = a, c[3] = e, c[4] = r, c[5] = l, c[6] = s, c[7] = o, c[8] = h, this;
		}
		identity() {
			return this.set(1, 0, 0, 0, 1, 0, 0, 0, 1), this;
		}
		copy(t) {
			const e = this.elements, s = t.elements;
			return e[0] = s[0], e[1] = s[1], e[2] = s[2], e[3] = s[3], e[4] = s[4], e[5] = s[5], e[6] = s[6], e[7] = s[7], e[8] = s[8], this;
		}
		extractBasis(t, e, s) {
			return t.setFromMatrix3Column(this, 0), e.setFromMatrix3Column(this, 1), s.setFromMatrix3Column(this, 2), this;
		}
		setFromMatrix4(t) {
			const e = t.elements;
			return this.set(e[0], e[4], e[8], e[1], e[5], e[9], e[2], e[6], e[10]), this;
		}
		multiply(t) {
			return this.multiplyMatrices(this, t);
		}
		premultiply(t) {
			return this.multiplyMatrices(t, this);
		}
		multiplyMatrices(t, e) {
			const s = t.elements, n = e.elements, r = this.elements, o = s[0], a = s[3], l = s[6], h = s[1], c = s[4], u = s[7], d = s[2], f = s[5], p = s[8], m = n[0], y = n[3], g = n[6], _ = n[1], b = n[4], x = n[7], w = n[2], S = n[5], M = n[8];
			return r[0] = o * m + a * _ + l * w, r[3] = o * y + a * b + l * S, r[6] = o * g + a * x + l * M, r[1] = h * m + c * _ + u * w, r[4] = h * y + c * b + u * S, r[7] = h * g + c * x + u * M, r[2] = d * m + f * _ + p * w, r[5] = d * y + f * b + p * S, r[8] = d * g + f * x + p * M, this;
		}
		multiplyScalar(t) {
			const e = this.elements;
			return e[0] *= t, e[3] *= t, e[6] *= t, e[1] *= t, e[4] *= t, e[7] *= t, e[2] *= t, e[5] *= t, e[8] *= t, this;
		}
		determinant() {
			const t = this.elements, e = t[0], s = t[1], n = t[2], r = t[3], o = t[4], a = t[5], l = t[6], h = t[7], c = t[8];
			return e * o * c - e * a * h - s * r * c + s * a * l + n * r * h - n * o * l;
		}
		invert() {
			const t = this.elements, e = t[0], s = t[1], n = t[2], r = t[3], o = t[4], a = t[5], l = t[6], h = t[7], c = t[8], u = c * o - a * h, d = a * l - c * r, f = h * r - o * l, p = e * u + s * d + n * f;
			if (p === 0) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0);
			const m = 1 / p;
			return t[0] = u * m, t[1] = (n * h - c * s) * m, t[2] = (a * s - n * o) * m, t[3] = d * m, t[4] = (c * e - n * l) * m, t[5] = (n * r - a * e) * m, t[6] = f * m, t[7] = (s * l - h * e) * m, t[8] = (o * e - s * r) * m, this;
		}
		transpose() {
			let t;
			const e = this.elements;
			return t = e[1], e[1] = e[3], e[3] = t, t = e[2], e[2] = e[6], e[6] = t, t = e[5], e[5] = e[7], e[7] = t, this;
		}
		getNormalMatrix(t) {
			return this.setFromMatrix4(t).invert().transpose();
		}
		transposeIntoArray(t) {
			const e = this.elements;
			return t[0] = e[0], t[1] = e[3], t[2] = e[6], t[3] = e[1], t[4] = e[4], t[5] = e[7], t[6] = e[2], t[7] = e[5], t[8] = e[8], this;
		}
		setUvTransform(t, e, s, n, r, o, a) {
			const l = Math.cos(r), h = Math.sin(r);
			return this.set(s * l, s * h, -s * (l * o + h * a) + o + t, -n * h, n * l, -n * (-h * o + l * a) + a + e, 0, 0, 1), this;
		}
		scale(t, e) {
			return this.premultiply(ae.makeScale(t, e)), this;
		}
		rotate(t) {
			return this.premultiply(ae.makeRotation(-t)), this;
		}
		translate(t, e) {
			return this.premultiply(ae.makeTranslation(t, e)), this;
		}
		makeTranslation(t, e) {
			return t.isVector2 ? this.set(1, 0, t.x, 0, 1, t.y, 0, 0, 1) : this.set(1, 0, t, 0, 1, e, 0, 0, 1), this;
		}
		makeRotation(t) {
			const e = Math.cos(t), s = Math.sin(t);
			return this.set(e, -s, 0, s, e, 0, 0, 0, 1), this;
		}
		makeScale(t, e) {
			return this.set(t, 0, 0, 0, e, 0, 0, 0, 1), this;
		}
		equals(t) {
			const e = this.elements, s = t.elements;
			for (let n = 0; n < 9; n++) if (e[n] !== s[n]) return !1;
			return !0;
		}
		fromArray(t, e = 0) {
			for (let s = 0; s < 9; s++) this.elements[s] = t[s + e];
			return this;
		}
		toArray(t = [], e = 0) {
			const s = this.elements;
			return t[e] = s[0], t[e + 1] = s[1], t[e + 2] = s[2], t[e + 3] = s[3], t[e + 4] = s[4], t[e + 5] = s[5], t[e + 6] = s[6], t[e + 7] = s[7], t[e + 8] = s[8], t;
		}
		clone() {
			return new this.constructor().fromArray(this.elements);
		}
	};
	const ae = new bt(), Le = new bt().set(.4123908, .3575843, .1804808, .212639, .7151687, .0721923, .0193308, .1191948, .9505322), je = new bt().set(3.2409699, -1.5373832, -.4986108, -.9692436, 1.8759675, .0415551, .0556301, -.203977, 1.0569715);
	function Zi() {
		const i = {
			enabled: !0,
			workingColorSpace: Ae,
			spaces: {},
			convert: function(n, r, o) {
				return this.enabled === !1 || r === o || !r || !o || (this.spaces[r].transfer === "srgb" && (n.r = X(n.r), n.g = X(n.g), n.b = X(n.b)), this.spaces[r].primaries !== this.spaces[o].primaries && (n.applyMatrix3(this.spaces[r].toXYZ), n.applyMatrix3(this.spaces[o].fromXYZ)), this.spaces[o].transfer === "srgb" && (n.r = lt(n.r), n.g = lt(n.g), n.b = lt(n.b))), n;
			},
			workingToColorSpace: function(n, r) {
				return this.convert(n, this.workingColorSpace, r);
			},
			colorSpaceToWorking: function(n, r) {
				return this.convert(n, r, this.workingColorSpace);
			},
			getPrimaries: function(n) {
				return this.spaces[n].primaries;
			},
			getTransfer: function(n) {
				return n === "" ? Oe : this.spaces[n].transfer;
			},
			getToneMappingMode: function(n) {
				return this.spaces[n].outputColorSpaceConfig.toneMappingMode || "standard";
			},
			getLuminanceCoefficients: function(n, r = this.workingColorSpace) {
				return n.fromArray(this.spaces[r].luminanceCoefficients);
			},
			define: function(n) {
				Object.assign(this.spaces, n);
			},
			_getMatrix: function(n, r, o) {
				return n.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ);
			},
			_getDrawingBufferColorSpace: function(n) {
				return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace;
			},
			_getUnpackColorSpace: function(n = this.workingColorSpace) {
				return this.spaces[n].workingColorSpaceConfig.unpackColorSpace;
			},
			fromWorkingColorSpace: function(n, r) {
				return Fe("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."), i.workingToColorSpace(n, r);
			},
			toWorkingColorSpace: function(n, r) {
				return Fe("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."), i.colorSpaceToWorking(n, r);
			}
		}, t = [
			.64,
			.33,
			.3,
			.6,
			.15,
			.06
		], e = [
			.2126,
			.7152,
			.0722
		], s = [.3127, .329];
		return i.define({
			[Ae]: {
				primaries: t,
				whitePoint: s,
				transfer: Oe,
				toXYZ: Le,
				fromXYZ: je,
				luminanceCoefficients: e,
				workingColorSpaceConfig: { unpackColorSpace: Z },
				outputColorSpaceConfig: { drawingBufferColorSpace: Z }
			},
			[Z]: {
				primaries: t,
				whitePoint: s,
				transfer: Ui,
				toXYZ: Le,
				fromXYZ: je,
				luminanceCoefficients: e,
				outputColorSpaceConfig: { drawingBufferColorSpace: Z }
			}
		}), i;
	}
	const W = Zi();
	function X(i) {
		return i < .04045 ? i * .0773993808 : Math.pow(i * .9478672986 + .0521327014, 2.4);
	}
	function lt(i) {
		return i < .0031308 ? i * 12.92 : 1.055 * Math.pow(i, .41666) - .055;
	}
	let ct;
	var Yi = class {
		static getDataURL(i, t = "image/png") {
			if (/^data:/i.test(i.src) || typeof HTMLCanvasElement > "u") return i.src;
			let e;
			if (i instanceof HTMLCanvasElement) e = i;
			else {
				ct === void 0 && (ct = Re("canvas")), ct.width = i.width, ct.height = i.height;
				const s = ct.getContext("2d");
				i instanceof ImageData ? s.putImageData(i, 0, 0) : s.drawImage(i, 0, 0, i.width, i.height), e = ct;
			}
			return e.toDataURL(t);
		}
		static sRGBToLinear(i) {
			if (typeof HTMLImageElement < "u" && i instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && i instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && i instanceof ImageBitmap) {
				const t = Re("canvas");
				t.width = i.width, t.height = i.height;
				const e = t.getContext("2d");
				e.drawImage(i, 0, 0, i.width, i.height);
				const s = e.getImageData(0, 0, i.width, i.height), n = s.data;
				for (let r = 0; r < n.length; r++) n[r] = X(n[r] / 255) * 255;
				return e.putImageData(s, 0, 0), t;
			} else if (i.data) {
				const t = i.data.slice(0);
				for (let e = 0; e < t.length; e++) t instanceof Uint8Array || t instanceof Uint8ClampedArray ? t[e] = Math.floor(X(t[e] / 255) * 255) : t[e] = X(t[e]);
				return {
					data: t,
					width: i.width,
					height: i.height
				};
			} else return D("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."), i;
		}
	};
	let Gi = 0;
	var qi = class {
		constructor(i = null) {
			this.isSource = !0, Object.defineProperty(this, "id", { value: Gi++ }), this.uuid = ne(), this.data = i, this.dataReady = !0, this.version = 0;
		}
		getSize(i) {
			const t = this.data;
			return typeof HTMLVideoElement < "u" && t instanceof HTMLVideoElement ? i.set(t.videoWidth, t.videoHeight, 0) : typeof VideoFrame < "u" && t instanceof VideoFrame ? i.set(t.displayHeight, t.displayWidth, 0) : t !== null ? i.set(t.width, t.height, t.depth || 0) : i.set(0, 0, 0), i;
		}
		set needsUpdate(i) {
			i === !0 && this.version++;
		}
		toJSON(i) {
			const t = i === void 0 || typeof i == "string";
			if (!t && i.images[this.uuid] !== void 0) return i.images[this.uuid];
			const e = {
				uuid: this.uuid,
				url: ""
			}, s = this.data;
			if (s !== null) {
				let n;
				if (Array.isArray(s)) {
					n = [];
					for (let r = 0, o = s.length; r < o; r++) s[r].isDataTexture ? n.push(he(s[r].image)) : n.push(he(s[r]));
				} else n = he(s);
				e.url = n;
			}
			return t || (i.images[this.uuid] = e), e;
		}
	};
	function he(i) {
		return typeof HTMLImageElement < "u" && i instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && i instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && i instanceof ImageBitmap ? Yi.getDataURL(i) : i.data ? {
			data: Array.from(i.data),
			width: i.width,
			height: i.height,
			type: i.data.constructor.name
		} : (D("Texture: Unable to serialize Texture."), {});
	}
	let Xi = 0;
	const le = new O();
	var ce = class Qt extends Be {
		constructor(t = Qt.DEFAULT_IMAGE, e = Qt.DEFAULT_MAPPING, s = Rt, n = Rt, r = Bi, o = Di, a = ji, l = Li, h = Qt.DEFAULT_ANISOTROPY, c = "") {
			super(), this.isTexture = !0, Object.defineProperty(this, "id", { value: Xi++ }), this.uuid = ne(), this.name = "", this.source = new qi(t), this.mipmaps = [], this.mapping = e, this.channel = 0, this.wrapS = s, this.wrapT = n, this.magFilter = r, this.minFilter = o, this.anisotropy = h, this.format = a, this.internalFormat = null, this.type = l, this.offset = new rt(0, 0), this.repeat = new rt(1, 1), this.center = new rt(0, 0), this.rotation = 0, this.matrixAutoUpdate = !0, this.matrix = new bt(), this.generateMipmaps = !0, this.premultiplyAlpha = !1, this.flipY = !0, this.unpackAlignment = 4, this.colorSpace = c, this.userData = {}, this.updateRanges = [], this.version = 0, this.onUpdate = null, this.renderTarget = null, this.isRenderTargetTexture = !1, this.isArrayTexture = !!(t && t.depth && t.depth > 1), this.pmremVersion = 0;
		}
		get width() {
			return this.source.getSize(le).x;
		}
		get height() {
			return this.source.getSize(le).y;
		}
		get depth() {
			return this.source.getSize(le).z;
		}
		get image() {
			return this.source.data;
		}
		set image(t = null) {
			this.source.data = t;
		}
		updateMatrix() {
			this.matrix.setUvTransform(this.offset.x, this.offset.y, this.repeat.x, this.repeat.y, this.rotation, this.center.x, this.center.y);
		}
		addUpdateRange(t, e) {
			this.updateRanges.push({
				start: t,
				count: e
			});
		}
		clearUpdateRanges() {
			this.updateRanges.length = 0;
		}
		clone() {
			return new this.constructor().copy(this);
		}
		copy(t) {
			return this.name = t.name, this.source = t.source, this.mipmaps = t.mipmaps.slice(0), this.mapping = t.mapping, this.channel = t.channel, this.wrapS = t.wrapS, this.wrapT = t.wrapT, this.magFilter = t.magFilter, this.minFilter = t.minFilter, this.anisotropy = t.anisotropy, this.format = t.format, this.internalFormat = t.internalFormat, this.type = t.type, this.offset.copy(t.offset), this.repeat.copy(t.repeat), this.center.copy(t.center), this.rotation = t.rotation, this.matrixAutoUpdate = t.matrixAutoUpdate, this.matrix.copy(t.matrix), this.generateMipmaps = t.generateMipmaps, this.premultiplyAlpha = t.premultiplyAlpha, this.flipY = t.flipY, this.unpackAlignment = t.unpackAlignment, this.colorSpace = t.colorSpace, this.renderTarget = t.renderTarget, this.isRenderTargetTexture = t.isRenderTargetTexture, this.isArrayTexture = t.isArrayTexture, this.userData = JSON.parse(JSON.stringify(t.userData)), this.needsUpdate = !0, this;
		}
		setValues(t) {
			for (const e in t) {
				const s = t[e];
				if (s === void 0) {
					D(`Texture.setValues(): parameter '${e}' has value of undefined.`);
					continue;
				}
				const n = this[e];
				if (n === void 0) {
					D(`Texture.setValues(): property '${e}' does not exist.`);
					continue;
				}
				n && s && n.isVector2 && s.isVector2 || n && s && n.isVector3 && s.isVector3 || n && s && n.isMatrix3 && s.isMatrix3 ? n.copy(s) : this[e] = s;
			}
		}
		toJSON(t) {
			const e = t === void 0 || typeof t == "string";
			if (!e && t.textures[this.uuid] !== void 0) return t.textures[this.uuid];
			const s = {
				metadata: {
					version: 4.7,
					type: "Texture",
					generator: "Texture.toJSON"
				},
				uuid: this.uuid,
				name: this.name,
				image: this.source.toJSON(t).uuid,
				mapping: this.mapping,
				channel: this.channel,
				repeat: [this.repeat.x, this.repeat.y],
				offset: [this.offset.x, this.offset.y],
				center: [this.center.x, this.center.y],
				rotation: this.rotation,
				wrap: [this.wrapS, this.wrapT],
				format: this.format,
				internalFormat: this.internalFormat,
				type: this.type,
				colorSpace: this.colorSpace,
				minFilter: this.minFilter,
				magFilter: this.magFilter,
				anisotropy: this.anisotropy,
				flipY: this.flipY,
				generateMipmaps: this.generateMipmaps,
				premultiplyAlpha: this.premultiplyAlpha,
				unpackAlignment: this.unpackAlignment
			};
			return Object.keys(this.userData).length > 0 && (s.userData = this.userData), e || (t.textures[this.uuid] = s), s;
		}
		dispose() {
			this.dispatchEvent({ type: "dispose" });
		}
		transformUv(t) {
			if (this.mapping !== 300) return t;
			if (t.applyMatrix3(this.matrix), t.x < 0 || t.x > 1) switch (this.wrapS) {
				case ve:
					t.x = t.x - Math.floor(t.x);
					break;
				case Rt:
					t.x = t.x < 0 ? 0 : 1;
					break;
				case ze:
					Math.abs(Math.floor(t.x) % 2) === 1 ? t.x = Math.ceil(t.x) - t.x : t.x = t.x - Math.floor(t.x);
					break;
			}
			if (t.y < 0 || t.y > 1) switch (this.wrapT) {
				case ve:
					t.y = t.y - Math.floor(t.y);
					break;
				case Rt:
					t.y = t.y < 0 ? 0 : 1;
					break;
				case ze:
					Math.abs(Math.floor(t.y) % 2) === 1 ? t.y = Math.ceil(t.y) - t.y : t.y = t.y - Math.floor(t.y);
					break;
			}
			return this.flipY && (t.y = 1 - t.y), t;
		}
		set needsUpdate(t) {
			t === !0 && (this.version++, this.source.needsUpdate = !0);
		}
		set needsPMREMUpdate(t) {
			t === !0 && this.pmremVersion++;
		}
	};
	ce.DEFAULT_IMAGE = null, ce.DEFAULT_MAPPING = 300, ce.DEFAULT_ANISOTROPY = 1;
	var ut = class Se {
		constructor(t, e, s, n, r, o, a, l, h, c, u, d, f, p, m, y) {
			Se.prototype.isMatrix4 = !0, this.elements = [
				1,
				0,
				0,
				0,
				0,
				1,
				0,
				0,
				0,
				0,
				1,
				0,
				0,
				0,
				0,
				1
			], t !== void 0 && this.set(t, e, s, n, r, o, a, l, h, c, u, d, f, p, m, y);
		}
		set(t, e, s, n, r, o, a, l, h, c, u, d, f, p, m, y) {
			const g = this.elements;
			return g[0] = t, g[4] = e, g[8] = s, g[12] = n, g[1] = r, g[5] = o, g[9] = a, g[13] = l, g[2] = h, g[6] = c, g[10] = u, g[14] = d, g[3] = f, g[7] = p, g[11] = m, g[15] = y, this;
		}
		identity() {
			return this.set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this;
		}
		clone() {
			return new Se().fromArray(this.elements);
		}
		copy(t) {
			const e = this.elements, s = t.elements;
			return e[0] = s[0], e[1] = s[1], e[2] = s[2], e[3] = s[3], e[4] = s[4], e[5] = s[5], e[6] = s[6], e[7] = s[7], e[8] = s[8], e[9] = s[9], e[10] = s[10], e[11] = s[11], e[12] = s[12], e[13] = s[13], e[14] = s[14], e[15] = s[15], this;
		}
		copyPosition(t) {
			const e = this.elements, s = t.elements;
			return e[12] = s[12], e[13] = s[13], e[14] = s[14], this;
		}
		setFromMatrix3(t) {
			const e = t.elements;
			return this.set(e[0], e[3], e[6], 0, e[1], e[4], e[7], 0, e[2], e[5], e[8], 0, 0, 0, 0, 1), this;
		}
		extractBasis(t, e, s) {
			return this.determinant() === 0 ? (t.set(1, 0, 0), e.set(0, 1, 0), s.set(0, 0, 1), this) : (t.setFromMatrixColumn(this, 0), e.setFromMatrixColumn(this, 1), s.setFromMatrixColumn(this, 2), this);
		}
		makeBasis(t, e, s) {
			return this.set(t.x, e.x, s.x, 0, t.y, e.y, s.y, 0, t.z, e.z, s.z, 0, 0, 0, 0, 1), this;
		}
		extractRotation(t) {
			if (t.determinant() === 0) return this.identity();
			const e = this.elements, s = t.elements, n = 1 / dt.setFromMatrixColumn(t, 0).length(), r = 1 / dt.setFromMatrixColumn(t, 1).length(), o = 1 / dt.setFromMatrixColumn(t, 2).length();
			return e[0] = s[0] * n, e[1] = s[1] * n, e[2] = s[2] * n, e[3] = 0, e[4] = s[4] * r, e[5] = s[5] * r, e[6] = s[6] * r, e[7] = 0, e[8] = s[8] * o, e[9] = s[9] * o, e[10] = s[10] * o, e[11] = 0, e[12] = 0, e[13] = 0, e[14] = 0, e[15] = 1, this;
		}
		makeRotationFromEuler(t) {
			const e = this.elements, s = t.x, n = t.y, r = t.z, o = Math.cos(s), a = Math.sin(s), l = Math.cos(n), h = Math.sin(n), c = Math.cos(r), u = Math.sin(r);
			if (t.order === "XYZ") {
				const d = o * c, f = o * u, p = a * c, m = a * u;
				e[0] = l * c, e[4] = -l * u, e[8] = h, e[1] = f + p * h, e[5] = d - m * h, e[9] = -a * l, e[2] = m - d * h, e[6] = p + f * h, e[10] = o * l;
			} else if (t.order === "YXZ") {
				const d = l * c, f = l * u, p = h * c, m = h * u;
				e[0] = d + m * a, e[4] = p * a - f, e[8] = o * h, e[1] = o * u, e[5] = o * c, e[9] = -a, e[2] = f * a - p, e[6] = m + d * a, e[10] = o * l;
			} else if (t.order === "ZXY") {
				const d = l * c, f = l * u, p = h * c, m = h * u;
				e[0] = d - m * a, e[4] = -o * u, e[8] = p + f * a, e[1] = f + p * a, e[5] = o * c, e[9] = m - d * a, e[2] = -o * h, e[6] = a, e[10] = o * l;
			} else if (t.order === "ZYX") {
				const d = o * c, f = o * u, p = a * c, m = a * u;
				e[0] = l * c, e[4] = p * h - f, e[8] = d * h + m, e[1] = l * u, e[5] = m * h + d, e[9] = f * h - p, e[2] = -h, e[6] = a * l, e[10] = o * l;
			} else if (t.order === "YZX") {
				const d = o * l, f = o * h, p = a * l, m = a * h;
				e[0] = l * c, e[4] = m - d * u, e[8] = p * u + f, e[1] = u, e[5] = o * c, e[9] = -a * c, e[2] = -h * c, e[6] = f * u + p, e[10] = d - m * u;
			} else if (t.order === "XZY") {
				const d = o * l, f = o * h, p = a * l, m = a * h;
				e[0] = l * c, e[4] = -u, e[8] = h * c, e[1] = d * u + m, e[5] = o * c, e[9] = f * u - p, e[2] = p * u - f, e[6] = a * c, e[10] = m * u + d;
			}
			return e[3] = 0, e[7] = 0, e[11] = 0, e[12] = 0, e[13] = 0, e[14] = 0, e[15] = 1, this;
		}
		makeRotationFromQuaternion(t) {
			return this.compose($i, t, Ki);
		}
		lookAt(t, e, s) {
			const n = this.elements;
			return j.subVectors(t, e), j.lengthSq() === 0 && (j.z = 1), j.normalize(), tt.crossVectors(s, j), tt.lengthSq() === 0 && (Math.abs(s.z) === 1 ? j.x += 1e-4 : j.z += 1e-4, j.normalize(), tt.crossVectors(s, j)), tt.normalize(), Ft.crossVectors(j, tt), n[0] = tt.x, n[4] = Ft.x, n[8] = j.x, n[1] = tt.y, n[5] = Ft.y, n[9] = j.y, n[2] = tt.z, n[6] = Ft.z, n[10] = j.z, this;
		}
		multiply(t) {
			return this.multiplyMatrices(this, t);
		}
		premultiply(t) {
			return this.multiplyMatrices(t, this);
		}
		multiplyMatrices(t, e) {
			const s = t.elements, n = e.elements, r = this.elements, o = s[0], a = s[4], l = s[8], h = s[12], c = s[1], u = s[5], d = s[9], f = s[13], p = s[2], m = s[6], y = s[10], g = s[14], _ = s[3], b = s[7], x = s[11], w = s[15], S = n[0], M = n[4], k = n[8], F = n[12], N = n[1], B = n[5], L = n[9], U = n[13], q = n[2], C = n[6], Gt = n[10], qt = n[14], Xt = n[3], $t = n[7], Kt = n[11], Jt = n[15];
			return r[0] = o * S + a * N + l * q + h * Xt, r[4] = o * M + a * B + l * C + h * $t, r[8] = o * k + a * L + l * Gt + h * Kt, r[12] = o * F + a * U + l * qt + h * Jt, r[1] = c * S + u * N + d * q + f * Xt, r[5] = c * M + u * B + d * C + f * $t, r[9] = c * k + u * L + d * Gt + f * Kt, r[13] = c * F + u * U + d * qt + f * Jt, r[2] = p * S + m * N + y * q + g * Xt, r[6] = p * M + m * B + y * C + g * $t, r[10] = p * k + m * L + y * Gt + g * Kt, r[14] = p * F + m * U + y * qt + g * Jt, r[3] = _ * S + b * N + x * q + w * Xt, r[7] = _ * M + b * B + x * C + w * $t, r[11] = _ * k + b * L + x * Gt + w * Kt, r[15] = _ * F + b * U + x * qt + w * Jt, this;
		}
		multiplyScalar(t) {
			const e = this.elements;
			return e[0] *= t, e[4] *= t, e[8] *= t, e[12] *= t, e[1] *= t, e[5] *= t, e[9] *= t, e[13] *= t, e[2] *= t, e[6] *= t, e[10] *= t, e[14] *= t, e[3] *= t, e[7] *= t, e[11] *= t, e[15] *= t, this;
		}
		determinant() {
			const t = this.elements, e = t[0], s = t[4], n = t[8], r = t[12], o = t[1], a = t[5], l = t[9], h = t[13], c = t[2], u = t[6], d = t[10], f = t[14], p = t[3], m = t[7], y = t[11], g = t[15], _ = l * f - h * d, b = a * f - h * u, x = a * d - l * u, w = o * f - h * c, S = o * d - l * c, M = o * u - a * c;
			return e * (m * _ - y * b + g * x) - s * (p * _ - y * w + g * S) + n * (p * b - m * w + g * M) - r * (p * x - m * S + y * M);
		}
		transpose() {
			const t = this.elements;
			let e;
			return e = t[1], t[1] = t[4], t[4] = e, e = t[2], t[2] = t[8], t[8] = e, e = t[6], t[6] = t[9], t[9] = e, e = t[3], t[3] = t[12], t[12] = e, e = t[7], t[7] = t[13], t[13] = e, e = t[11], t[11] = t[14], t[14] = e, this;
		}
		setPosition(t, e, s) {
			const n = this.elements;
			return t.isVector3 ? (n[12] = t.x, n[13] = t.y, n[14] = t.z) : (n[12] = t, n[13] = e, n[14] = s), this;
		}
		invert() {
			const t = this.elements, e = t[0], s = t[1], n = t[2], r = t[3], o = t[4], a = t[5], l = t[6], h = t[7], c = t[8], u = t[9], d = t[10], f = t[11], p = t[12], m = t[13], y = t[14], g = t[15], _ = e * a - s * o, b = e * l - n * o, x = e * h - r * o, w = s * l - n * a, S = s * h - r * a, M = n * h - r * l, k = c * m - u * p, F = c * y - d * p, N = c * g - f * p, B = u * y - d * m, L = u * g - f * m, U = d * g - f * y, q = _ * U - b * L + x * B + w * N - S * F + M * k;
			if (q === 0) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
			const C = 1 / q;
			return t[0] = (a * U - l * L + h * B) * C, t[1] = (n * L - s * U - r * B) * C, t[2] = (m * M - y * S + g * w) * C, t[3] = (d * S - u * M - f * w) * C, t[4] = (l * N - o * U - h * F) * C, t[5] = (e * U - n * N + r * F) * C, t[6] = (y * x - p * M - g * b) * C, t[7] = (c * M - d * x + f * b) * C, t[8] = (o * L - a * N + h * k) * C, t[9] = (s * N - e * L - r * k) * C, t[10] = (p * S - m * x + g * _) * C, t[11] = (u * x - c * S - f * _) * C, t[12] = (a * F - o * B - l * k) * C, t[13] = (e * B - s * F + n * k) * C, t[14] = (m * b - p * w - y * _) * C, t[15] = (c * w - u * b + d * _) * C, this;
		}
		scale(t) {
			const e = this.elements, s = t.x, n = t.y, r = t.z;
			return e[0] *= s, e[4] *= n, e[8] *= r, e[1] *= s, e[5] *= n, e[9] *= r, e[2] *= s, e[6] *= n, e[10] *= r, e[3] *= s, e[7] *= n, e[11] *= r, this;
		}
		getMaxScaleOnAxis() {
			const t = this.elements, e = t[0] * t[0] + t[1] * t[1] + t[2] * t[2], s = t[4] * t[4] + t[5] * t[5] + t[6] * t[6], n = t[8] * t[8] + t[9] * t[9] + t[10] * t[10];
			return Math.sqrt(Math.max(e, s, n));
		}
		makeTranslation(t, e, s) {
			return t.isVector3 ? this.set(1, 0, 0, t.x, 0, 1, 0, t.y, 0, 0, 1, t.z, 0, 0, 0, 1) : this.set(1, 0, 0, t, 0, 1, 0, e, 0, 0, 1, s, 0, 0, 0, 1), this;
		}
		makeRotationX(t) {
			const e = Math.cos(t), s = Math.sin(t);
			return this.set(1, 0, 0, 0, 0, e, -s, 0, 0, s, e, 0, 0, 0, 0, 1), this;
		}
		makeRotationY(t) {
			const e = Math.cos(t), s = Math.sin(t);
			return this.set(e, 0, s, 0, 0, 1, 0, 0, -s, 0, e, 0, 0, 0, 0, 1), this;
		}
		makeRotationZ(t) {
			const e = Math.cos(t), s = Math.sin(t);
			return this.set(e, -s, 0, 0, s, e, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this;
		}
		makeRotationAxis(t, e) {
			const s = Math.cos(e), n = Math.sin(e), r = 1 - s, o = t.x, a = t.y, l = t.z, h = r * o, c = r * a;
			return this.set(h * o + s, h * a - n * l, h * l + n * a, 0, h * a + n * l, c * a + s, c * l - n * o, 0, h * l - n * a, c * l + n * o, r * l * l + s, 0, 0, 0, 0, 1), this;
		}
		makeScale(t, e, s) {
			return this.set(t, 0, 0, 0, 0, e, 0, 0, 0, 0, s, 0, 0, 0, 0, 1), this;
		}
		makeShear(t, e, s, n, r, o) {
			return this.set(1, s, r, 0, t, 1, o, 0, e, n, 1, 0, 0, 0, 0, 1), this;
		}
		compose(t, e, s) {
			const n = this.elements, r = e._x, o = e._y, a = e._z, l = e._w, h = r + r, c = o + o, u = a + a, d = r * h, f = r * c, p = r * u, m = o * c, y = o * u, g = a * u, _ = l * h, b = l * c, x = l * u, w = s.x, S = s.y, M = s.z;
			return n[0] = (1 - (m + g)) * w, n[1] = (f + x) * w, n[2] = (p - b) * w, n[3] = 0, n[4] = (f - x) * S, n[5] = (1 - (d + g)) * S, n[6] = (y + _) * S, n[7] = 0, n[8] = (p + b) * M, n[9] = (y - _) * M, n[10] = (1 - (d + m)) * M, n[11] = 0, n[12] = t.x, n[13] = t.y, n[14] = t.z, n[15] = 1, this;
		}
		decompose(t, e, s) {
			const n = this.elements;
			t.x = n[12], t.y = n[13], t.z = n[14];
			const r = this.determinant();
			if (r === 0) return s.set(1, 1, 1), e.identity(), this;
			let o = dt.set(n[0], n[1], n[2]).length();
			const a = dt.set(n[4], n[5], n[6]).length(), l = dt.set(n[8], n[9], n[10]).length();
			r < 0 && (o = -o), H.copy(this);
			const h = 1 / o, c = 1 / a, u = 1 / l;
			return H.elements[0] *= h, H.elements[1] *= h, H.elements[2] *= h, H.elements[4] *= c, H.elements[5] *= c, H.elements[6] *= c, H.elements[8] *= u, H.elements[9] *= u, H.elements[10] *= u, e.setFromRotationMatrix(H), s.x = o, s.y = a, s.z = l, this;
		}
		makePerspective(t, e, s, n, r, o, a = Ne, l = !1) {
			const h = this.elements, c = 2 * r / (e - t), u = 2 * r / (s - n), d = (e + t) / (e - t), f = (s + n) / (s - n);
			let p, m;
			if (l) p = r / (o - r), m = o * r / (o - r);
			else if (a === 2e3) p = -(o + r) / (o - r), m = -2 * o * r / (o - r);
			else if (a === 2001) p = -o / (o - r), m = -o * r / (o - r);
			else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: " + a);
			return h[0] = c, h[4] = 0, h[8] = d, h[12] = 0, h[1] = 0, h[5] = u, h[9] = f, h[13] = 0, h[2] = 0, h[6] = 0, h[10] = p, h[14] = m, h[3] = 0, h[7] = 0, h[11] = -1, h[15] = 0, this;
		}
		makeOrthographic(t, e, s, n, r, o, a = Ne, l = !1) {
			const h = this.elements, c = 2 / (e - t), u = 2 / (s - n), d = -(e + t) / (e - t), f = -(s + n) / (s - n);
			let p, m;
			if (l) p = 1 / (o - r), m = o / (o - r);
			else if (a === 2e3) p = -2 / (o - r), m = -(o + r) / (o - r);
			else if (a === 2001) p = -1 / (o - r), m = -r / (o - r);
			else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: " + a);
			return h[0] = c, h[4] = 0, h[8] = 0, h[12] = d, h[1] = 0, h[5] = u, h[9] = 0, h[13] = f, h[2] = 0, h[6] = 0, h[10] = p, h[14] = m, h[3] = 0, h[7] = 0, h[11] = 0, h[15] = 1, this;
		}
		equals(t) {
			const e = this.elements, s = t.elements;
			for (let n = 0; n < 16; n++) if (e[n] !== s[n]) return !1;
			return !0;
		}
		fromArray(t, e = 0) {
			for (let s = 0; s < 16; s++) this.elements[s] = t[s + e];
			return this;
		}
		toArray(t = [], e = 0) {
			const s = this.elements;
			return t[e] = s[0], t[e + 1] = s[1], t[e + 2] = s[2], t[e + 3] = s[3], t[e + 4] = s[4], t[e + 5] = s[5], t[e + 6] = s[6], t[e + 7] = s[7], t[e + 8] = s[8], t[e + 9] = s[9], t[e + 10] = s[10], t[e + 11] = s[11], t[e + 12] = s[12], t[e + 13] = s[13], t[e + 14] = s[14], t[e + 15] = s[15], t;
		}
	};
	const dt = new O(), H = new ut(), $i = new O(0, 0, 0), Ki = new O(1, 1, 1), tt = new O(), Ft = new O(), j = new O(), Ue = new ut(), We = new ht();
	var He = class Ci {
		constructor(t = 0, e = 0, s = 0, n = Ci.DEFAULT_ORDER) {
			this.isEuler = !0, this._x = t, this._y = e, this._z = s, this._order = n;
		}
		get x() {
			return this._x;
		}
		set x(t) {
			this._x = t, this._onChangeCallback();
		}
		get y() {
			return this._y;
		}
		set y(t) {
			this._y = t, this._onChangeCallback();
		}
		get z() {
			return this._z;
		}
		set z(t) {
			this._z = t, this._onChangeCallback();
		}
		get order() {
			return this._order;
		}
		set order(t) {
			this._order = t, this._onChangeCallback();
		}
		set(t, e, s, n = this._order) {
			return this._x = t, this._y = e, this._z = s, this._order = n, this._onChangeCallback(), this;
		}
		clone() {
			return new this.constructor(this._x, this._y, this._z, this._order);
		}
		copy(t) {
			return this._x = t._x, this._y = t._y, this._z = t._z, this._order = t._order, this._onChangeCallback(), this;
		}
		setFromRotationMatrix(t, e = this._order, s = !0) {
			const n = t.elements, r = n[0], o = n[4], a = n[8], l = n[1], h = n[5], c = n[9], u = n[2], d = n[6], f = n[10];
			switch (e) {
				case "XYZ":
					this._y = Math.asin(z(a, -1, 1)), Math.abs(a) < .9999999 ? (this._x = Math.atan2(-c, f), this._z = Math.atan2(-o, r)) : (this._x = Math.atan2(d, h), this._z = 0);
					break;
				case "YXZ":
					this._x = Math.asin(-z(c, -1, 1)), Math.abs(c) < .9999999 ? (this._y = Math.atan2(a, f), this._z = Math.atan2(l, h)) : (this._y = Math.atan2(-u, r), this._z = 0);
					break;
				case "ZXY":
					this._x = Math.asin(z(d, -1, 1)), Math.abs(d) < .9999999 ? (this._y = Math.atan2(-u, f), this._z = Math.atan2(-o, h)) : (this._y = 0, this._z = Math.atan2(l, r));
					break;
				case "ZYX":
					this._y = Math.asin(-z(u, -1, 1)), Math.abs(u) < .9999999 ? (this._x = Math.atan2(d, f), this._z = Math.atan2(l, r)) : (this._x = 0, this._z = Math.atan2(-o, h));
					break;
				case "YZX":
					this._z = Math.asin(z(l, -1, 1)), Math.abs(l) < .9999999 ? (this._x = Math.atan2(-c, h), this._y = Math.atan2(-u, r)) : (this._x = 0, this._y = Math.atan2(a, f));
					break;
				case "XZY":
					this._z = Math.asin(-z(o, -1, 1)), Math.abs(o) < .9999999 ? (this._x = Math.atan2(d, h), this._y = Math.atan2(a, r)) : (this._x = Math.atan2(-c, f), this._y = 0);
					break;
				default: D("Euler: .setFromRotationMatrix() encountered an unknown order: " + e);
			}
			return this._order = e, s === !0 && this._onChangeCallback(), this;
		}
		setFromQuaternion(t, e, s) {
			return Ue.makeRotationFromQuaternion(t), this.setFromRotationMatrix(Ue, e, s);
		}
		setFromVector3(t, e = this._order) {
			return this.set(t.x, t.y, t.z, e);
		}
		reorder(t) {
			return We.setFromEuler(this), this.setFromQuaternion(We, t);
		}
		equals(t) {
			return t._x === this._x && t._y === this._y && t._z === this._z && t._order === this._order;
		}
		fromArray(t) {
			return this._x = t[0], this._y = t[1], this._z = t[2], t[3] !== void 0 && (this._order = t[3]), this._onChangeCallback(), this;
		}
		toArray(t = [], e = 0) {
			return t[e] = this._x, t[e + 1] = this._y, t[e + 2] = this._z, t[e + 3] = this._order, t;
		}
		_onChange(t) {
			return this._onChangeCallback = t, this;
		}
		_onChangeCallback() {}
		*[Symbol.iterator]() {
			yield this._x, yield this._y, yield this._z, yield this._order;
		}
	};
	He.DEFAULT_ORDER = "XYZ";
	var Ji = class {
		constructor() {
			this.mask = 1;
		}
		set(i) {
			this.mask = (1 << i | 0) >>> 0;
		}
		enable(i) {
			this.mask |= 1 << i | 0;
		}
		enableAll() {
			this.mask = -1;
		}
		toggle(i) {
			this.mask ^= 1 << i | 0;
		}
		disable(i) {
			this.mask &= ~(1 << i | 0);
		}
		disableAll() {
			this.mask = 0;
		}
		test(i) {
			return (this.mask & i.mask) !== 0;
		}
		isEnabled(i) {
			return (this.mask & (1 << i | 0)) !== 0;
		}
	};
	let Qi = 0;
	const Ze = new O(), ft = new ht(), $ = new ut(), Bt = new O(), _t = new O(), ts = new O(), es = new ht(), Ye = new O(1, 0, 0), Ge = new O(0, 1, 0), qe = new O(0, 0, 1), Xe = { type: "added" }, is = { type: "removed" }, pt = {
		type: "childadded",
		child: null
	}, ue = {
		type: "childremoved",
		child: null
	};
	var de = class te extends Be {
		constructor() {
			super(), this.isObject3D = !0, Object.defineProperty(this, "id", { value: Qi++ }), this.uuid = ne(), this.name = "", this.type = "Object3D", this.parent = null, this.children = [], this.up = te.DEFAULT_UP.clone();
			const t = new O(), e = new He(), s = new ht(), n = new O(1, 1, 1);
			function r() {
				s.setFromEuler(e, !1);
			}
			function o() {
				e.setFromQuaternion(s, void 0, !1);
			}
			e._onChange(r), s._onChange(o), Object.defineProperties(this, {
				position: {
					configurable: !0,
					enumerable: !0,
					value: t
				},
				rotation: {
					configurable: !0,
					enumerable: !0,
					value: e
				},
				quaternion: {
					configurable: !0,
					enumerable: !0,
					value: s
				},
				scale: {
					configurable: !0,
					enumerable: !0,
					value: n
				},
				modelViewMatrix: { value: new ut() },
				normalMatrix: { value: new bt() }
			}), this.matrix = new ut(), this.matrixWorld = new ut(), this.matrixAutoUpdate = te.DEFAULT_MATRIX_AUTO_UPDATE, this.matrixWorldAutoUpdate = te.DEFAULT_MATRIX_WORLD_AUTO_UPDATE, this.matrixWorldNeedsUpdate = !1, this.layers = new Ji(), this.visible = !0, this.castShadow = !1, this.receiveShadow = !1, this.frustumCulled = !0, this.renderOrder = 0, this.animations = [], this.customDepthMaterial = void 0, this.customDistanceMaterial = void 0, this.static = !1, this.userData = {}, this.pivot = null;
		}
		onBeforeShadow() {}
		onAfterShadow() {}
		onBeforeRender() {}
		onAfterRender() {}
		applyMatrix4(t) {
			this.matrixAutoUpdate && this.updateMatrix(), this.matrix.premultiply(t), this.matrix.decompose(this.position, this.quaternion, this.scale);
		}
		applyQuaternion(t) {
			return this.quaternion.premultiply(t), this;
		}
		setRotationFromAxisAngle(t, e) {
			this.quaternion.setFromAxisAngle(t, e);
		}
		setRotationFromEuler(t) {
			this.quaternion.setFromEuler(t, !0);
		}
		setRotationFromMatrix(t) {
			this.quaternion.setFromRotationMatrix(t);
		}
		setRotationFromQuaternion(t) {
			this.quaternion.copy(t);
		}
		rotateOnAxis(t, e) {
			return ft.setFromAxisAngle(t, e), this.quaternion.multiply(ft), this;
		}
		rotateOnWorldAxis(t, e) {
			return ft.setFromAxisAngle(t, e), this.quaternion.premultiply(ft), this;
		}
		rotateX(t) {
			return this.rotateOnAxis(Ye, t);
		}
		rotateY(t) {
			return this.rotateOnAxis(Ge, t);
		}
		rotateZ(t) {
			return this.rotateOnAxis(qe, t);
		}
		translateOnAxis(t, e) {
			return Ze.copy(t).applyQuaternion(this.quaternion), this.position.add(Ze.multiplyScalar(e)), this;
		}
		translateX(t) {
			return this.translateOnAxis(Ye, t);
		}
		translateY(t) {
			return this.translateOnAxis(Ge, t);
		}
		translateZ(t) {
			return this.translateOnAxis(qe, t);
		}
		localToWorld(t) {
			return this.updateWorldMatrix(!0, !1), t.applyMatrix4(this.matrixWorld);
		}
		worldToLocal(t) {
			return this.updateWorldMatrix(!0, !1), t.applyMatrix4($.copy(this.matrixWorld).invert());
		}
		lookAt(t, e, s) {
			t.isVector3 ? Bt.copy(t) : Bt.set(t, e, s);
			const n = this.parent;
			this.updateWorldMatrix(!0, !1), _t.setFromMatrixPosition(this.matrixWorld), this.isCamera || this.isLight ? $.lookAt(_t, Bt, this.up) : $.lookAt(Bt, _t, this.up), this.quaternion.setFromRotationMatrix($), n && ($.extractRotation(n.matrixWorld), ft.setFromRotationMatrix($), this.quaternion.premultiply(ft.invert()));
		}
		add(t) {
			if (arguments.length > 1) {
				for (let e = 0; e < arguments.length; e++) this.add(arguments[e]);
				return this;
			}
			return t === this ? (R("Object3D.add: object can't be added as a child of itself.", t), this) : (t && t.isObject3D ? (t.removeFromParent(), t.parent = this, this.children.push(t), t.dispatchEvent(Xe), pt.child = t, this.dispatchEvent(pt), pt.child = null) : R("Object3D.add: object not an instance of THREE.Object3D.", t), this);
		}
		remove(t) {
			if (arguments.length > 1) {
				for (let s = 0; s < arguments.length; s++) this.remove(arguments[s]);
				return this;
			}
			const e = this.children.indexOf(t);
			return e !== -1 && (t.parent = null, this.children.splice(e, 1), t.dispatchEvent(is), ue.child = t, this.dispatchEvent(ue), ue.child = null), this;
		}
		removeFromParent() {
			const t = this.parent;
			return t !== null && t.remove(this), this;
		}
		clear() {
			return this.remove(...this.children);
		}
		attach(t) {
			return this.updateWorldMatrix(!0, !1), $.copy(this.matrixWorld).invert(), t.parent !== null && (t.parent.updateWorldMatrix(!0, !1), $.multiply(t.parent.matrixWorld)), t.applyMatrix4($), t.removeFromParent(), t.parent = this, this.children.push(t), t.updateWorldMatrix(!1, !0), t.dispatchEvent(Xe), pt.child = t, this.dispatchEvent(pt), pt.child = null, this;
		}
		getObjectById(t) {
			return this.getObjectByProperty("id", t);
		}
		getObjectByName(t) {
			return this.getObjectByProperty("name", t);
		}
		getObjectByProperty(t, e) {
			if (this[t] === e) return this;
			for (let s = 0, n = this.children.length; s < n; s++) {
				const r = this.children[s].getObjectByProperty(t, e);
				if (r !== void 0) return r;
			}
		}
		getObjectsByProperty(t, e, s = []) {
			this[t] === e && s.push(this);
			const n = this.children;
			for (let r = 0, o = n.length; r < o; r++) n[r].getObjectsByProperty(t, e, s);
			return s;
		}
		getWorldPosition(t) {
			return this.updateWorldMatrix(!0, !1), t.setFromMatrixPosition(this.matrixWorld);
		}
		getWorldQuaternion(t) {
			return this.updateWorldMatrix(!0, !1), this.matrixWorld.decompose(_t, t, ts), t;
		}
		getWorldScale(t) {
			return this.updateWorldMatrix(!0, !1), this.matrixWorld.decompose(_t, es, t), t;
		}
		getWorldDirection(t) {
			this.updateWorldMatrix(!0, !1);
			const e = this.matrixWorld.elements;
			return t.set(e[8], e[9], e[10]).normalize();
		}
		raycast() {}
		traverse(t) {
			t(this);
			const e = this.children;
			for (let s = 0, n = e.length; s < n; s++) e[s].traverse(t);
		}
		traverseVisible(t) {
			if (this.visible === !1) return;
			t(this);
			const e = this.children;
			for (let s = 0, n = e.length; s < n; s++) e[s].traverseVisible(t);
		}
		traverseAncestors(t) {
			const e = this.parent;
			e !== null && (t(e), e.traverseAncestors(t));
		}
		updateMatrix() {
			this.matrix.compose(this.position, this.quaternion, this.scale);
			const t = this.pivot;
			if (t !== null) {
				const e = t.x, s = t.y, n = t.z, r = this.matrix.elements;
				r[12] += e - r[0] * e - r[4] * s - r[8] * n, r[13] += s - r[1] * e - r[5] * s - r[9] * n, r[14] += n - r[2] * e - r[6] * s - r[10] * n;
			}
			this.matrixWorldNeedsUpdate = !0;
		}
		updateMatrixWorld(t) {
			this.matrixAutoUpdate && this.updateMatrix(), (this.matrixWorldNeedsUpdate || t) && (this.matrixWorldAutoUpdate === !0 && (this.parent === null ? this.matrixWorld.copy(this.matrix) : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)), this.matrixWorldNeedsUpdate = !1, t = !0);
			const e = this.children;
			for (let s = 0, n = e.length; s < n; s++) e[s].updateMatrixWorld(t);
		}
		updateWorldMatrix(t, e) {
			const s = this.parent;
			if (t === !0 && s !== null && s.updateWorldMatrix(!0, !1), this.matrixAutoUpdate && this.updateMatrix(), this.matrixWorldAutoUpdate === !0 && (this.parent === null ? this.matrixWorld.copy(this.matrix) : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)), e === !0) {
				const n = this.children;
				for (let r = 0, o = n.length; r < o; r++) n[r].updateWorldMatrix(!1, !0);
			}
		}
		toJSON(t) {
			const e = t === void 0 || typeof t == "string", s = {};
			e && (t = {
				geometries: {},
				materials: {},
				textures: {},
				images: {},
				shapes: {},
				skeletons: {},
				animations: {},
				nodes: {}
			}, s.metadata = {
				version: 4.7,
				type: "Object",
				generator: "Object3D.toJSON"
			});
			const n = {};
			n.uuid = this.uuid, n.type = this.type, this.name !== "" && (n.name = this.name), this.castShadow === !0 && (n.castShadow = !0), this.receiveShadow === !0 && (n.receiveShadow = !0), this.visible === !1 && (n.visible = !1), this.frustumCulled === !1 && (n.frustumCulled = !1), this.renderOrder !== 0 && (n.renderOrder = this.renderOrder), this.static !== !1 && (n.static = this.static), Object.keys(this.userData).length > 0 && (n.userData = this.userData), n.layers = this.layers.mask, n.matrix = this.matrix.toArray(), n.up = this.up.toArray(), this.pivot !== null && (n.pivot = this.pivot.toArray()), this.matrixAutoUpdate === !1 && (n.matrixAutoUpdate = !1), this.morphTargetDictionary !== void 0 && (n.morphTargetDictionary = Object.assign({}, this.morphTargetDictionary)), this.morphTargetInfluences !== void 0 && (n.morphTargetInfluences = this.morphTargetInfluences.slice()), this.isInstancedMesh && (n.type = "InstancedMesh", n.count = this.count, n.instanceMatrix = this.instanceMatrix.toJSON(), this.instanceColor !== null && (n.instanceColor = this.instanceColor.toJSON())), this.isBatchedMesh && (n.type = "BatchedMesh", n.perObjectFrustumCulled = this.perObjectFrustumCulled, n.sortObjects = this.sortObjects, n.drawRanges = this._drawRanges, n.reservedRanges = this._reservedRanges, n.geometryInfo = this._geometryInfo.map((a) => ({
				...a,
				boundingBox: a.boundingBox ? a.boundingBox.toJSON() : void 0,
				boundingSphere: a.boundingSphere ? a.boundingSphere.toJSON() : void 0
			})), n.instanceInfo = this._instanceInfo.map((a) => ({ ...a })), n.availableInstanceIds = this._availableInstanceIds.slice(), n.availableGeometryIds = this._availableGeometryIds.slice(), n.nextIndexStart = this._nextIndexStart, n.nextVertexStart = this._nextVertexStart, n.geometryCount = this._geometryCount, n.maxInstanceCount = this._maxInstanceCount, n.maxVertexCount = this._maxVertexCount, n.maxIndexCount = this._maxIndexCount, n.geometryInitialized = this._geometryInitialized, n.matricesTexture = this._matricesTexture.toJSON(t), n.indirectTexture = this._indirectTexture.toJSON(t), this._colorsTexture !== null && (n.colorsTexture = this._colorsTexture.toJSON(t)), this.boundingSphere !== null && (n.boundingSphere = this.boundingSphere.toJSON()), this.boundingBox !== null && (n.boundingBox = this.boundingBox.toJSON()));
			function r(a, l) {
				return a[l.uuid] === void 0 && (a[l.uuid] = l.toJSON(t)), l.uuid;
			}
			if (this.isScene) this.background && (this.background.isColor ? n.background = this.background.toJSON() : this.background.isTexture && (n.background = this.background.toJSON(t).uuid)), this.environment && this.environment.isTexture && this.environment.isRenderTargetTexture !== !0 && (n.environment = this.environment.toJSON(t).uuid);
			else if (this.isMesh || this.isLine || this.isPoints) {
				n.geometry = r(t.geometries, this.geometry);
				const a = this.geometry.parameters;
				if (a !== void 0 && a.shapes !== void 0) {
					const l = a.shapes;
					if (Array.isArray(l)) for (let h = 0, c = l.length; h < c; h++) {
						const u = l[h];
						r(t.shapes, u);
					}
					else r(t.shapes, l);
				}
			}
			if (this.isSkinnedMesh && (n.bindMode = this.bindMode, n.bindMatrix = this.bindMatrix.toArray(), this.skeleton !== void 0 && (r(t.skeletons, this.skeleton), n.skeleton = this.skeleton.uuid)), this.material !== void 0) if (Array.isArray(this.material)) {
				const a = [];
				for (let l = 0, h = this.material.length; l < h; l++) a.push(r(t.materials, this.material[l]));
				n.material = a;
			} else n.material = r(t.materials, this.material);
			if (this.children.length > 0) {
				n.children = [];
				for (let a = 0; a < this.children.length; a++) n.children.push(this.children[a].toJSON(t).object);
			}
			if (this.animations.length > 0) {
				n.animations = [];
				for (let a = 0; a < this.animations.length; a++) {
					const l = this.animations[a];
					n.animations.push(r(t.animations, l));
				}
			}
			if (e) {
				const a = o(t.geometries), l = o(t.materials), h = o(t.textures), c = o(t.images), u = o(t.shapes), d = o(t.skeletons), f = o(t.animations), p = o(t.nodes);
				a.length > 0 && (s.geometries = a), l.length > 0 && (s.materials = l), h.length > 0 && (s.textures = h), c.length > 0 && (s.images = c), u.length > 0 && (s.shapes = u), d.length > 0 && (s.skeletons = d), f.length > 0 && (s.animations = f), p.length > 0 && (s.nodes = p);
			}
			return s.object = n, s;
			function o(a) {
				const l = [];
				for (const h in a) {
					const c = a[h];
					delete c.metadata, l.push(c);
				}
				return l;
			}
		}
		clone(t) {
			return new this.constructor().copy(this, t);
		}
		copy(t, e = !0) {
			if (this.name = t.name, this.up.copy(t.up), this.position.copy(t.position), this.rotation.order = t.rotation.order, this.quaternion.copy(t.quaternion), this.scale.copy(t.scale), t.pivot !== null && (this.pivot = t.pivot.clone()), this.matrix.copy(t.matrix), this.matrixWorld.copy(t.matrixWorld), this.matrixAutoUpdate = t.matrixAutoUpdate, this.matrixWorldAutoUpdate = t.matrixWorldAutoUpdate, this.matrixWorldNeedsUpdate = t.matrixWorldNeedsUpdate, this.layers.mask = t.layers.mask, this.visible = t.visible, this.castShadow = t.castShadow, this.receiveShadow = t.receiveShadow, this.frustumCulled = t.frustumCulled, this.renderOrder = t.renderOrder, this.static = t.static, this.animations = t.animations.slice(), this.userData = JSON.parse(JSON.stringify(t.userData)), e === !0) for (let s = 0; s < t.children.length; s++) {
				const n = t.children[s];
				this.add(n.clone());
			}
			return this;
		}
	};
	de.DEFAULT_UP = new O(0, 1, 0), de.DEFAULT_MATRIX_AUTO_UPDATE = !0, de.DEFAULT_MATRIX_WORLD_AUTO_UPDATE = !0;
	const $e = {
		aliceblue: 15792383,
		antiquewhite: 16444375,
		aqua: 65535,
		aquamarine: 8388564,
		azure: 15794175,
		beige: 16119260,
		bisque: 16770244,
		black: 0,
		blanchedalmond: 16772045,
		blue: 255,
		blueviolet: 9055202,
		brown: 10824234,
		burlywood: 14596231,
		cadetblue: 6266528,
		chartreuse: 8388352,
		chocolate: 13789470,
		coral: 16744272,
		cornflowerblue: 6591981,
		cornsilk: 16775388,
		crimson: 14423100,
		cyan: 65535,
		darkblue: 139,
		darkcyan: 35723,
		darkgoldenrod: 12092939,
		darkgray: 11119017,
		darkgreen: 25600,
		darkgrey: 11119017,
		darkkhaki: 12433259,
		darkmagenta: 9109643,
		darkolivegreen: 5597999,
		darkorange: 16747520,
		darkorchid: 10040012,
		darkred: 9109504,
		darksalmon: 15308410,
		darkseagreen: 9419919,
		darkslateblue: 4734347,
		darkslategray: 3100495,
		darkslategrey: 3100495,
		darkturquoise: 52945,
		darkviolet: 9699539,
		deeppink: 16716947,
		deepskyblue: 49151,
		dimgray: 6908265,
		dimgrey: 6908265,
		dodgerblue: 2003199,
		firebrick: 11674146,
		floralwhite: 16775920,
		forestgreen: 2263842,
		fuchsia: 16711935,
		gainsboro: 14474460,
		ghostwhite: 16316671,
		gold: 16766720,
		goldenrod: 14329120,
		gray: 8421504,
		green: 32768,
		greenyellow: 11403055,
		grey: 8421504,
		honeydew: 15794160,
		hotpink: 16738740,
		indianred: 13458524,
		indigo: 4915330,
		ivory: 16777200,
		khaki: 15787660,
		lavender: 15132410,
		lavenderblush: 16773365,
		lawngreen: 8190976,
		lemonchiffon: 16775885,
		lightblue: 11393254,
		lightcoral: 15761536,
		lightcyan: 14745599,
		lightgoldenrodyellow: 16448210,
		lightgray: 13882323,
		lightgreen: 9498256,
		lightgrey: 13882323,
		lightpink: 16758465,
		lightsalmon: 16752762,
		lightseagreen: 2142890,
		lightskyblue: 8900346,
		lightslategray: 7833753,
		lightslategrey: 7833753,
		lightsteelblue: 11584734,
		lightyellow: 16777184,
		lime: 65280,
		limegreen: 3329330,
		linen: 16445670,
		magenta: 16711935,
		maroon: 8388608,
		mediumaquamarine: 6737322,
		mediumblue: 205,
		mediumorchid: 12211667,
		mediumpurple: 9662683,
		mediumseagreen: 3978097,
		mediumslateblue: 8087790,
		mediumspringgreen: 64154,
		mediumturquoise: 4772300,
		mediumvioletred: 13047173,
		midnightblue: 1644912,
		mintcream: 16121850,
		mistyrose: 16770273,
		moccasin: 16770229,
		navajowhite: 16768685,
		navy: 128,
		oldlace: 16643558,
		olive: 8421376,
		olivedrab: 7048739,
		orange: 16753920,
		orangered: 16729344,
		orchid: 14315734,
		palegoldenrod: 15657130,
		palegreen: 10025880,
		paleturquoise: 11529966,
		palevioletred: 14381203,
		papayawhip: 16773077,
		peachpuff: 16767673,
		peru: 13468991,
		pink: 16761035,
		plum: 14524637,
		powderblue: 11591910,
		purple: 8388736,
		rebeccapurple: 6697881,
		red: 16711680,
		rosybrown: 12357519,
		royalblue: 4286945,
		saddlebrown: 9127187,
		salmon: 16416882,
		sandybrown: 16032864,
		seagreen: 3050327,
		seashell: 16774638,
		sienna: 10506797,
		silver: 12632256,
		skyblue: 8900331,
		slateblue: 6970061,
		slategray: 7372944,
		slategrey: 7372944,
		snow: 16775930,
		springgreen: 65407,
		steelblue: 4620980,
		tan: 13808780,
		teal: 32896,
		thistle: 14204888,
		tomato: 16737095,
		turquoise: 4251856,
		violet: 15631086,
		wheat: 16113331,
		white: 16777215,
		whitesmoke: 16119285,
		yellow: 16776960,
		yellowgreen: 10145074
	}, et = {
		h: 0,
		s: 0,
		l: 0
	}, Dt = {
		h: 0,
		s: 0,
		l: 0
	};
	function fe(i, t, e) {
		return e < 0 && (e += 1), e > 1 && (e -= 1), e < 1 / 6 ? i + (t - i) * 6 * e : e < 1 / 2 ? t : e < 2 / 3 ? i + (t - i) * 6 * (2 / 3 - e) : i;
	}
	var Ke = class {
		constructor(i, t, e) {
			return this.isColor = !0, this.r = 1, this.g = 1, this.b = 1, this.set(i, t, e);
		}
		set(i, t, e) {
			if (t === void 0 && e === void 0) {
				const s = i;
				s && s.isColor ? this.copy(s) : typeof s == "number" ? this.setHex(s) : typeof s == "string" && this.setStyle(s);
			} else this.setRGB(i, t, e);
			return this;
		}
		setScalar(i) {
			return this.r = i, this.g = i, this.b = i, this;
		}
		setHex(i, t = Z) {
			return i = Math.floor(i), this.r = (i >> 16 & 255) / 255, this.g = (i >> 8 & 255) / 255, this.b = (i & 255) / 255, W.colorSpaceToWorking(this, t), this;
		}
		setRGB(i, t, e, s = W.workingColorSpace) {
			return this.r = i, this.g = t, this.b = e, W.colorSpaceToWorking(this, s), this;
		}
		setHSL(i, t, e, s = W.workingColorSpace) {
			if (i = Hi(i, 1), t = z(t, 0, 1), e = z(e, 0, 1), t === 0) this.r = this.g = this.b = e;
			else {
				const n = e <= .5 ? e * (1 + t) : e + t - e * t, r = 2 * e - n;
				this.r = fe(r, n, i + 1 / 3), this.g = fe(r, n, i), this.b = fe(r, n, i - 1 / 3);
			}
			return W.colorSpaceToWorking(this, s), this;
		}
		setStyle(i, t = Z) {
			function e(n) {
				n !== void 0 && parseFloat(n) < 1 && D("Color: Alpha component of " + i + " will be ignored.");
			}
			let s;
			if (s = /^(\w+)\(([^\)]*)\)/.exec(i)) {
				let n;
				const r = s[1], o = s[2];
				switch (r) {
					case "rgb":
					case "rgba":
						if (n = /^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o)) return e(n[4]), this.setRGB(Math.min(255, parseInt(n[1], 10)) / 255, Math.min(255, parseInt(n[2], 10)) / 255, Math.min(255, parseInt(n[3], 10)) / 255, t);
						if (n = /^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o)) return e(n[4]), this.setRGB(Math.min(100, parseInt(n[1], 10)) / 100, Math.min(100, parseInt(n[2], 10)) / 100, Math.min(100, parseInt(n[3], 10)) / 100, t);
						break;
					case "hsl":
					case "hsla":
						if (n = /^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o)) return e(n[4]), this.setHSL(parseFloat(n[1]) / 360, parseFloat(n[2]) / 100, parseFloat(n[3]) / 100, t);
						break;
					default: D("Color: Unknown color model " + i);
				}
			} else if (s = /^\#([A-Fa-f\d]+)$/.exec(i)) {
				const n = s[1], r = n.length;
				if (r === 3) return this.setRGB(parseInt(n.charAt(0), 16) / 15, parseInt(n.charAt(1), 16) / 15, parseInt(n.charAt(2), 16) / 15, t);
				if (r === 6) return this.setHex(parseInt(n, 16), t);
				D("Color: Invalid hex color " + i);
			} else if (i && i.length > 0) return this.setColorName(i, t);
			return this;
		}
		setColorName(i, t = Z) {
			const e = $e[i.toLowerCase()];
			return e !== void 0 ? this.setHex(e, t) : D("Color: Unknown color " + i), this;
		}
		clone() {
			return new this.constructor(this.r, this.g, this.b);
		}
		copy(i) {
			return this.r = i.r, this.g = i.g, this.b = i.b, this;
		}
		copySRGBToLinear(i) {
			return this.r = X(i.r), this.g = X(i.g), this.b = X(i.b), this;
		}
		copyLinearToSRGB(i) {
			return this.r = lt(i.r), this.g = lt(i.g), this.b = lt(i.b), this;
		}
		convertSRGBToLinear() {
			return this.copySRGBToLinear(this), this;
		}
		convertLinearToSRGB() {
			return this.copyLinearToSRGB(this), this;
		}
		getHex(i = Z) {
			return W.workingToColorSpace(V.copy(this), i), Math.round(z(V.r * 255, 0, 255)) * 65536 + Math.round(z(V.g * 255, 0, 255)) * 256 + Math.round(z(V.b * 255, 0, 255));
		}
		getHexString(i = Z) {
			return ("000000" + this.getHex(i).toString(16)).slice(-6);
		}
		getHSL(i, t = W.workingColorSpace) {
			W.workingToColorSpace(V.copy(this), t);
			const e = V.r, s = V.g, n = V.b, r = Math.max(e, s, n), o = Math.min(e, s, n);
			let a, l;
			const h = (o + r) / 2;
			if (o === r) a = 0, l = 0;
			else {
				const c = r - o;
				switch (l = h <= .5 ? c / (r + o) : c / (2 - r - o), r) {
					case e:
						a = (s - n) / c + (s < n ? 6 : 0);
						break;
					case s:
						a = (n - e) / c + 2;
						break;
					case n:
						a = (e - s) / c + 4;
						break;
				}
				a /= 6;
			}
			return i.h = a, i.s = l, i.l = h, i;
		}
		getRGB(i, t = W.workingColorSpace) {
			return W.workingToColorSpace(V.copy(this), t), i.r = V.r, i.g = V.g, i.b = V.b, i;
		}
		getStyle(i = Z) {
			W.workingToColorSpace(V.copy(this), i);
			const t = V.r, e = V.g, s = V.b;
			return i !== "srgb" ? `color(${i} ${t.toFixed(3)} ${e.toFixed(3)} ${s.toFixed(3)})` : `rgb(${Math.round(t * 255)},${Math.round(e * 255)},${Math.round(s * 255)})`;
		}
		offsetHSL(i, t, e) {
			return this.getHSL(et), this.setHSL(et.h + i, et.s + t, et.l + e);
		}
		add(i) {
			return this.r += i.r, this.g += i.g, this.b += i.b, this;
		}
		addColors(i, t) {
			return this.r = i.r + t.r, this.g = i.g + t.g, this.b = i.b + t.b, this;
		}
		addScalar(i) {
			return this.r += i, this.g += i, this.b += i, this;
		}
		sub(i) {
			return this.r = Math.max(0, this.r - i.r), this.g = Math.max(0, this.g - i.g), this.b = Math.max(0, this.b - i.b), this;
		}
		multiply(i) {
			return this.r *= i.r, this.g *= i.g, this.b *= i.b, this;
		}
		multiplyScalar(i) {
			return this.r *= i, this.g *= i, this.b *= i, this;
		}
		lerp(i, t) {
			return this.r += (i.r - this.r) * t, this.g += (i.g - this.g) * t, this.b += (i.b - this.b) * t, this;
		}
		lerpColors(i, t, e) {
			return this.r = i.r + (t.r - i.r) * e, this.g = i.g + (t.g - i.g) * e, this.b = i.b + (t.b - i.b) * e, this;
		}
		lerpHSL(i, t) {
			this.getHSL(et), i.getHSL(Dt);
			const e = re(et.h, Dt.h, t), s = re(et.s, Dt.s, t), n = re(et.l, Dt.l, t);
			return this.setHSL(e, s, n), this;
		}
		setFromVector3(i) {
			return this.r = i.x, this.g = i.y, this.b = i.z, this;
		}
		applyMatrix3(i) {
			const t = this.r, e = this.g, s = this.b, n = i.elements;
			return this.r = n[0] * t + n[3] * e + n[6] * s, this.g = n[1] * t + n[4] * e + n[7] * s, this.b = n[2] * t + n[5] * e + n[8] * s, this;
		}
		equals(i) {
			return i.r === this.r && i.g === this.g && i.b === this.b;
		}
		fromArray(i, t = 0) {
			return this.r = i[t], this.g = i[t + 1], this.b = i[t + 2], this;
		}
		toArray(i = [], t = 0) {
			return i[t] = this.r, i[t + 1] = this.g, i[t + 2] = this.b, i;
		}
		fromBufferAttribute(i, t) {
			return this.r = i.getX(t), this.g = i.getY(t), this.b = i.getZ(t), this;
		}
		toJSON() {
			return this.getHex();
		}
		*[Symbol.iterator]() {
			yield this.r, yield this.g, yield this.b;
		}
	};
	const V = new Ke();
	Ke.NAMES = $e;
	function ss(i, t, e = 2) {
		const s = t && t.length, n = s ? t[0] * e : i.length;
		let r = Je(i, 0, n, e, !0);
		const o = [];
		if (!r || r.next === r.prev) return o;
		let a, l, h;
		if (s && (r = hs(i, t, r, e)), i.length > 80 * e) {
			a = i[0], l = i[1];
			let c = a, u = l;
			for (let d = e; d < n; d += e) {
				const f = i[d], p = i[d + 1];
				f < a && (a = f), p < l && (l = p), f > c && (c = f), p > u && (u = p);
			}
			h = Math.max(c - a, u - l), h = h !== 0 ? 32767 / h : 0;
		}
		return Mt(r, o, e, a, l, h, 0), o;
	}
	function Je(i, t, e, s, n) {
		let r;
		if (n === bs(i, t, e, s) > 0) for (let o = t; o < e; o += s) r = ii(o / s | 0, i[o], i[o + 1], r);
		else for (let o = e - s; o >= t; o -= s) r = ii(o / s | 0, i[o], i[o + 1], r);
		return r && mt(r, r.next) && (kt(r), r = r.next), r;
	}
	function ot(i, t) {
		if (!i) return i;
		t || (t = i);
		let e = i, s;
		do
			if (s = !1, !e.steiner && (mt(e, e.next) || T(e.prev, e, e.next) === 0)) {
				if (kt(e), e = t = e.prev, e === e.next) break;
				s = !0;
			} else e = e.next;
		while (s || e !== t);
		return t;
	}
	function Mt(i, t, e, s, n, r, o) {
		if (!i) return;
		!o && r && fs(i, s, n, r);
		let a = i;
		for (; i.prev !== i.next;) {
			const l = i.prev, h = i.next;
			if (r ? rs(i, s, n, r) : ns(i)) {
				t.push(l.i, i.i, h.i), kt(i), i = h.next, a = h.next;
				continue;
			}
			if (i = h, i === a) {
				o ? o === 1 ? (i = os(ot(i), t), Mt(i, t, e, s, n, r, 2)) : o === 2 && as(i, t, e, s, n, r) : Mt(ot(i), t, e, s, n, r, 1);
				break;
			}
		}
	}
	function ns(i) {
		const t = i.prev, e = i, s = i.next;
		if (T(t, e, s) >= 0) return !1;
		const n = t.x, r = e.x, o = s.x, a = t.y, l = e.y, h = s.y, c = Math.min(n, r, o), u = Math.min(a, l, h), d = Math.max(n, r, o), f = Math.max(a, l, h);
		let p = s.next;
		for (; p !== t;) {
			if (p.x >= c && p.x <= d && p.y >= u && p.y <= f && wt(n, a, r, l, o, h, p.x, p.y) && T(p.prev, p, p.next) >= 0) return !1;
			p = p.next;
		}
		return !0;
	}
	function rs(i, t, e, s) {
		const n = i.prev, r = i, o = i.next;
		if (T(n, r, o) >= 0) return !1;
		const a = n.x, l = r.x, h = o.x, c = n.y, u = r.y, d = o.y, f = Math.min(a, l, h), p = Math.min(c, u, d), m = Math.max(a, l, h), y = Math.max(c, u, d), g = pe(f, p, t, e, s), _ = pe(m, y, t, e, s);
		let b = i.prevZ, x = i.nextZ;
		for (; b && b.z >= g && x && x.z <= _;) {
			if (b.x >= f && b.x <= m && b.y >= p && b.y <= y && b !== n && b !== o && wt(a, c, l, u, h, d, b.x, b.y) && T(b.prev, b, b.next) >= 0 || (b = b.prevZ, x.x >= f && x.x <= m && x.y >= p && x.y <= y && x !== n && x !== o && wt(a, c, l, u, h, d, x.x, x.y) && T(x.prev, x, x.next) >= 0)) return !1;
			x = x.nextZ;
		}
		for (; b && b.z >= g;) {
			if (b.x >= f && b.x <= m && b.y >= p && b.y <= y && b !== n && b !== o && wt(a, c, l, u, h, d, b.x, b.y) && T(b.prev, b, b.next) >= 0) return !1;
			b = b.prevZ;
		}
		for (; x && x.z <= _;) {
			if (x.x >= f && x.x <= m && x.y >= p && x.y <= y && x !== n && x !== o && wt(a, c, l, u, h, d, x.x, x.y) && T(x.prev, x, x.next) >= 0) return !1;
			x = x.nextZ;
		}
		return !0;
	}
	function os(i, t) {
		let e = i;
		do {
			const s = e.prev, n = e.next.next;
			!mt(s, n) && ti(s, e, e.next, n) && St(s, n) && St(n, s) && (t.push(s.i, e.i, n.i), kt(e), kt(e.next), e = i = n), e = e.next;
		} while (e !== i);
		return ot(e);
	}
	function as(i, t, e, s, n, r) {
		let o = i;
		do {
			let a = o.next.next;
			for (; a !== o.prev;) {
				if (o.i !== a.i && gs(o, a)) {
					let l = ei(o, a);
					o = ot(o, o.next), l = ot(l, l.next), Mt(o, t, e, s, n, r, 0), Mt(l, t, e, s, n, r, 0);
					return;
				}
				a = a.next;
			}
			o = o.next;
		} while (o !== i);
	}
	function hs(i, t, e, s) {
		const n = [];
		for (let r = 0, o = t.length; r < o; r++) {
			const a = Je(i, t[r] * s, r < o - 1 ? t[r + 1] * s : i.length, s, !1);
			a === a.next && (a.steiner = !0), n.push(ms(a));
		}
		n.sort(ls);
		for (let r = 0; r < n.length; r++) e = cs(n[r], e);
		return e;
	}
	function ls(i, t) {
		let e = i.x - t.x;
		return e === 0 && (e = i.y - t.y, e === 0 && (e = (i.next.y - i.y) / (i.next.x - i.x) - (t.next.y - t.y) / (t.next.x - t.x))), e;
	}
	function cs(i, t) {
		const e = us(i, t);
		if (!e) return t;
		const s = ei(e, i);
		return ot(s, s.next), ot(e, e.next);
	}
	function us(i, t) {
		let e = t;
		const s = i.x, n = i.y;
		let r = -Infinity, o;
		if (mt(i, e)) return e;
		do {
			if (mt(i, e.next)) return e.next;
			if (n <= e.y && n >= e.next.y && e.next.y !== e.y) {
				const u = e.x + (n - e.y) * (e.next.x - e.x) / (e.next.y - e.y);
				if (u <= s && u > r && (r = u, o = e.x < e.next.x ? e : e.next, u === s)) return o;
			}
			e = e.next;
		} while (e !== t);
		if (!o) return null;
		const a = o, l = o.x, h = o.y;
		let c = Infinity;
		e = o;
		do {
			if (s >= e.x && e.x >= l && s !== e.x && Qe(n < h ? s : r, n, l, h, n < h ? r : s, n, e.x, e.y)) {
				const u = Math.abs(n - e.y) / (s - e.x);
				St(e, i) && (u < c || u === c && (e.x > o.x || e.x === o.x && ds(o, e))) && (o = e, c = u);
			}
			e = e.next;
		} while (e !== a);
		return o;
	}
	function ds(i, t) {
		return T(i.prev, i, t.prev) < 0 && T(t.next, i, i.next) < 0;
	}
	function fs(i, t, e, s) {
		let n = i;
		do
			n.z === 0 && (n.z = pe(n.x, n.y, t, e, s)), n.prevZ = n.prev, n.nextZ = n.next, n = n.next;
		while (n !== i);
		n.prevZ.nextZ = null, n.prevZ = null, ps(n);
	}
	function ps(i) {
		let t, e = 1;
		do {
			let s = i, n;
			i = null;
			let r = null;
			for (t = 0; s;) {
				t++;
				let o = s, a = 0;
				for (let h = 0; h < e && (a++, o = o.nextZ, !!o); h++);
				let l = e;
				for (; a > 0 || l > 0 && o;) a !== 0 && (l === 0 || !o || s.z <= o.z) ? (n = s, s = s.nextZ, a--) : (n = o, o = o.nextZ, l--), r ? r.nextZ = n : i = n, n.prevZ = r, r = n;
				s = o;
			}
			r.nextZ = null, e *= 2;
		} while (t > 1);
		return i;
	}
	function pe(i, t, e, s, n) {
		return i = (i - e) * n | 0, t = (t - s) * n | 0, i = (i | i << 8) & 16711935, i = (i | i << 4) & 252645135, i = (i | i << 2) & 858993459, i = (i | i << 1) & 1431655765, t = (t | t << 8) & 16711935, t = (t | t << 4) & 252645135, t = (t | t << 2) & 858993459, t = (t | t << 1) & 1431655765, i | t << 1;
	}
	function ms(i) {
		let t = i, e = i;
		do
			(t.x < e.x || t.x === e.x && t.y < e.y) && (e = t), t = t.next;
		while (t !== i);
		return e;
	}
	function Qe(i, t, e, s, n, r, o, a) {
		return (n - o) * (t - a) >= (i - o) * (r - a) && (i - o) * (s - a) >= (e - o) * (t - a) && (e - o) * (r - a) >= (n - o) * (s - a);
	}
	function wt(i, t, e, s, n, r, o, a) {
		return !(i === o && t === a) && Qe(i, t, e, s, n, r, o, a);
	}
	function gs(i, t) {
		return i.next.i !== t.i && i.prev.i !== t.i && !ys(i, t) && (St(i, t) && St(t, i) && xs(i, t) && (T(i.prev, i, t.prev) || T(i, t.prev, t)) || mt(i, t) && T(i.prev, i, i.next) > 0 && T(t.prev, t, t.next) > 0);
	}
	function T(i, t, e) {
		return (t.y - i.y) * (e.x - t.x) - (t.x - i.x) * (e.y - t.y);
	}
	function mt(i, t) {
		return i.x === t.x && i.y === t.y;
	}
	function ti(i, t, e, s) {
		const n = jt(T(i, t, e)), r = jt(T(i, t, s)), o = jt(T(e, s, i)), a = jt(T(e, s, t));
		return !!(n !== r && o !== a || n === 0 && Lt(i, e, t) || r === 0 && Lt(i, s, t) || o === 0 && Lt(e, i, s) || a === 0 && Lt(e, t, s));
	}
	function Lt(i, t, e) {
		return t.x <= Math.max(i.x, e.x) && t.x >= Math.min(i.x, e.x) && t.y <= Math.max(i.y, e.y) && t.y >= Math.min(i.y, e.y);
	}
	function jt(i) {
		return i > 0 ? 1 : i < 0 ? -1 : 0;
	}
	function ys(i, t) {
		let e = i;
		do {
			if (e.i !== i.i && e.next.i !== i.i && e.i !== t.i && e.next.i !== t.i && ti(e, e.next, i, t)) return !0;
			e = e.next;
		} while (e !== i);
		return !1;
	}
	function St(i, t) {
		return T(i.prev, i, i.next) < 0 ? T(i, t, i.next) >= 0 && T(i, i.prev, t) >= 0 : T(i, t, i.prev) < 0 || T(i, i.next, t) < 0;
	}
	function xs(i, t) {
		let e = i, s = !1;
		const n = (i.x + t.x) / 2, r = (i.y + t.y) / 2;
		do
			e.y > r != e.next.y > r && e.next.y !== e.y && n < (e.next.x - e.x) * (r - e.y) / (e.next.y - e.y) + e.x && (s = !s), e = e.next;
		while (e !== i);
		return s;
	}
	function ei(i, t) {
		const e = me(i.i, i.x, i.y), s = me(t.i, t.x, t.y), n = i.next, r = t.prev;
		return i.next = t, t.prev = i, e.next = n, n.prev = e, s.next = e, e.prev = s, r.next = s, s.prev = r, s;
	}
	function ii(i, t, e, s) {
		const n = me(i, t, e);
		return s ? (n.next = s.next, n.prev = s, s.next.prev = n, s.next = n) : (n.prev = n, n.next = n), n;
	}
	function kt(i) {
		i.next.prev = i.prev, i.prev.next = i.next, i.prevZ && (i.prevZ.nextZ = i.nextZ), i.nextZ && (i.nextZ.prevZ = i.prevZ);
	}
	function me(i, t, e) {
		return {
			i,
			x: t,
			y: e,
			prev: null,
			next: null,
			z: 0,
			prevZ: null,
			nextZ: null,
			steiner: !1
		};
	}
	function bs(i, t, e, s) {
		let n = 0;
		for (let r = t, o = e - s; r < e; r += s) n += (i[o] - i[r]) * (i[r + 1] + i[o + 1]), o = r;
		return n;
	}
	var _s = class {
		static triangulate(i, t, e = 2) {
			return ss(i, t, e);
		}
	}, si = class Ti {
		static area(t) {
			const e = t.length;
			let s = 0;
			for (let n = e - 1, r = 0; r < e; n = r++) s += t[n].x * t[r].y - t[r].x * t[n].y;
			return s * .5;
		}
		static isClockWise(t) {
			return Ti.area(t) < 0;
		}
		static triangulateShape(t, e) {
			const s = [], n = [], r = [];
			ni(t), ri(s, t);
			let o = t.length;
			e.forEach(ni);
			for (let l = 0; l < e.length; l++) n.push(o), o += e[l].length, ri(s, e[l]);
			const a = _s.triangulate(s, n);
			for (let l = 0; l < a.length; l += 3) r.push(a.slice(l, l + 3));
			return r;
		}
	};
	function ni(i) {
		const t = i.length;
		t > 2 && i[t - 1].equals(i[0]) && i.pop();
	}
	function ri(i, t) {
		for (let e = 0; e < t.length; e++) i.push(t[e].x), i.push(t[e].y);
	}
	function Ut(i, t) {
		return !i || i.constructor === t ? i : typeof t.BYTES_PER_ELEMENT == "number" ? new t(i) : Array.prototype.slice.call(i);
	}
	var vt = class {
		constructor(i, t, e, s) {
			this.parameterPositions = i, this._cachedIndex = 0, this.resultBuffer = s !== void 0 ? s : new t.constructor(e), this.sampleValues = t, this.valueSize = e, this.settings = null, this.DefaultSettings_ = {};
		}
		evaluate(i) {
			const t = this.parameterPositions;
			let e = this._cachedIndex, s = t[e], n = t[e - 1];
			i: {
				t: {
					let r;
					e: {
						s: if (!(i < s)) {
							for (let o = e + 2;;) {
								if (s === void 0) {
									if (i < n) break s;
									return e = t.length, this._cachedIndex = e, this.copySampleValue_(e - 1);
								}
								if (e === o) break;
								if (n = s, s = t[++e], i < s) break t;
							}
							r = t.length;
							break e;
						}
						if (!(i >= n)) {
							const o = t[1];
							i < o && (e = 2, n = o);
							for (let a = e - 2;;) {
								if (n === void 0) return this._cachedIndex = 0, this.copySampleValue_(0);
								if (e === a) break;
								if (s = n, n = t[--e - 1], i >= n) break t;
							}
							r = e, e = 0;
							break e;
						}
						break i;
					}
					for (; e < r;) {
						const o = e + r >>> 1;
						i < t[o] ? r = o : e = o + 1;
					}
					if (s = t[e], n = t[e - 1], n === void 0) return this._cachedIndex = 0, this.copySampleValue_(0);
					if (s === void 0) return e = t.length, this._cachedIndex = e, this.copySampleValue_(e - 1);
				}
				this._cachedIndex = e, this.intervalChanged_(e, n, s);
			}
			return this.interpolate_(e, n, i, s);
		}
		getSettings_() {
			return this.settings || this.DefaultSettings_;
		}
		copySampleValue_(i) {
			const t = this.resultBuffer, e = this.sampleValues, s = this.valueSize, n = i * s;
			for (let r = 0; r !== s; ++r) t[r] = e[n + r];
			return t;
		}
		interpolate_() {
			throw new Error("call to abstract method");
		}
		intervalChanged_() {}
	}, Ms = class extends vt {
		constructor(i, t, e, s) {
			super(i, t, e, s), this._weightPrev = -0, this._offsetPrev = -0, this._weightNext = -0, this._offsetNext = -0, this.DefaultSettings_ = {
				endingStart: Te,
				endingEnd: Te
			};
		}
		intervalChanged_(i, t, e) {
			const s = this.parameterPositions;
			let n = i - 2, r = i + 1, o = s[n], a = s[r];
			if (o === void 0) switch (this.getSettings_().endingStart) {
				case Ie:
					n = i, o = 2 * t - e;
					break;
				case Ee:
					n = s.length - 2, o = t + s[n] - s[n + 1];
					break;
				default: n = i, o = e;
			}
			if (a === void 0) switch (this.getSettings_().endingEnd) {
				case Ie:
					r = i, a = 2 * e - t;
					break;
				case Ee:
					r = 1, a = e + s[1] - s[0];
					break;
				default: r = i - 1, a = t;
			}
			const l = (e - t) * .5, h = this.valueSize;
			this._weightPrev = l / (t - o), this._weightNext = l / (a - e), this._offsetPrev = n * h, this._offsetNext = r * h;
		}
		interpolate_(i, t, e, s) {
			const n = this.resultBuffer, r = this.sampleValues, o = this.valueSize, a = i * o, l = a - o, h = this._offsetPrev, c = this._offsetNext, u = this._weightPrev, d = this._weightNext, f = (e - t) / (s - t), p = f * f, m = p * f, y = -u * m + 2 * u * p - u * f, g = (1 + u) * m + (-1.5 - 2 * u) * p + (-.5 + u) * f + 1, _ = (-1 - d) * m + (1.5 + d) * p + .5 * f, b = d * m - d * p;
			for (let x = 0; x !== o; ++x) n[x] = y * r[h + x] + g * r[l + x] + _ * r[a + x] + b * r[c + x];
			return n;
		}
	}, ws = class extends vt {
		constructor(i, t, e, s) {
			super(i, t, e, s);
		}
		interpolate_(i, t, e, s) {
			const n = this.resultBuffer, r = this.sampleValues, o = this.valueSize, a = i * o, l = a - o, h = (e - t) / (s - t), c = 1 - h;
			for (let u = 0; u !== o; ++u) n[u] = r[l + u] * c + r[a + u] * h;
			return n;
		}
	}, Ss = class extends vt {
		constructor(i, t, e, s) {
			super(i, t, e, s);
		}
		interpolate_(i) {
			return this.copySampleValue_(i - 1);
		}
	}, ks = class extends vt {
		interpolate_(i, t, e, s) {
			const n = this.resultBuffer, r = this.sampleValues, o = this.valueSize, a = i * o, l = a - o, h = this.settings || this.DefaultSettings_, c = h.inTangents, u = h.outTangents;
			if (!c || !u) {
				const p = (e - t) / (s - t), m = 1 - p;
				for (let y = 0; y !== o; ++y) n[y] = r[l + y] * m + r[a + y] * p;
				return n;
			}
			const d = o * 2, f = i - 1;
			for (let p = 0; p !== o; ++p) {
				const m = r[l + p], y = r[a + p], g = f * d + p * 2, _ = u[g], b = u[g + 1], x = i * d + p * 2, w = c[x], S = c[x + 1];
				let M = (e - t) / (s - t), k, F, N, B, L;
				for (let U = 0; U < 8; U++) {
					k = M * M, F = k * M, N = 1 - M, B = N * N, L = B * N;
					const q = L * t + 3 * B * M * _ + 3 * N * k * w + F * s - e;
					if (Math.abs(q) < 1e-10) break;
					const C = 3 * B * (_ - t) + 6 * N * M * (w - _) + 3 * k * (s - w);
					if (Math.abs(C) < 1e-10) break;
					M = M - q / C, M = Math.max(0, Math.min(1, M));
				}
				n[p] = L * m + 3 * B * M * b + 3 * N * k * S + F * y;
			}
			return n;
		}
	}, Y = class {
		constructor(i, t, e, s) {
			if (i === void 0) throw new Error("THREE.KeyframeTrack: track name is undefined");
			if (t === void 0 || t.length === 0) throw new Error("THREE.KeyframeTrack: no keyframes in track named " + i);
			this.name = i, this.times = Ut(t, this.TimeBufferType), this.values = Ut(e, this.ValueBufferType), this.setInterpolation(s || this.DefaultInterpolation);
		}
		static toJSON(i) {
			const t = i.constructor;
			let e;
			if (t.toJSON !== this.toJSON) e = t.toJSON(i);
			else {
				e = {
					name: i.name,
					times: Ut(i.times, Array),
					values: Ut(i.values, Array)
				};
				const s = i.getInterpolation();
				s !== i.DefaultInterpolation && (e.interpolation = s);
			}
			return e.type = i.ValueTypeName, e;
		}
		InterpolantFactoryMethodDiscrete(i) {
			return new Ss(this.times, this.values, this.getValueSize(), i);
		}
		InterpolantFactoryMethodLinear(i) {
			return new ws(this.times, this.values, this.getValueSize(), i);
		}
		InterpolantFactoryMethodSmooth(i) {
			return new Ms(this.times, this.values, this.getValueSize(), i);
		}
		InterpolantFactoryMethodBezier(i) {
			const t = new ks(this.times, this.values, this.getValueSize(), i);
			return this.settings && (t.settings = this.settings), t;
		}
		setInterpolation(i) {
			let t;
			switch (i) {
				case Pt:
					t = this.InterpolantFactoryMethodDiscrete;
					break;
				case ie:
					t = this.InterpolantFactoryMethodLinear;
					break;
				case se:
					t = this.InterpolantFactoryMethodSmooth;
					break;
				case Ce:
					t = this.InterpolantFactoryMethodBezier;
					break;
			}
			if (t === void 0) {
				const e = "unsupported interpolation for " + this.ValueTypeName + " keyframe track named " + this.name;
				if (this.createInterpolant === void 0) if (i !== this.DefaultInterpolation) this.setInterpolation(this.DefaultInterpolation);
				else throw new Error(e);
				return D("KeyframeTrack:", e), this;
			}
			return this.createInterpolant = t, this;
		}
		getInterpolation() {
			switch (this.createInterpolant) {
				case this.InterpolantFactoryMethodDiscrete: return Pt;
				case this.InterpolantFactoryMethodLinear: return ie;
				case this.InterpolantFactoryMethodSmooth: return se;
				case this.InterpolantFactoryMethodBezier: return Ce;
			}
		}
		getValueSize() {
			return this.values.length / this.times.length;
		}
		shift(i) {
			if (i !== 0) {
				const t = this.times;
				for (let e = 0, s = t.length; e !== s; ++e) t[e] += i;
			}
			return this;
		}
		scale(i) {
			if (i !== 1) {
				const t = this.times;
				for (let e = 0, s = t.length; e !== s; ++e) t[e] *= i;
			}
			return this;
		}
		trim(i, t) {
			const e = this.times, s = e.length;
			let n = 0, r = s - 1;
			for (; n !== s && e[n] < i;) ++n;
			for (; r !== -1 && e[r] > t;) --r;
			if (++r, n !== 0 || r !== s) {
				n >= r && (r = Math.max(r, 1), n = r - 1);
				const o = this.getValueSize();
				this.times = e.slice(n, r), this.values = this.values.slice(n * o, r * o);
			}
			return this;
		}
		validate() {
			let i = !0;
			const t = this.getValueSize();
			t - Math.floor(t) !== 0 && (R("KeyframeTrack: Invalid value size in track.", this), i = !1);
			const e = this.times, s = this.values, n = e.length;
			n === 0 && (R("KeyframeTrack: Track is empty.", this), i = !1);
			let r = null;
			for (let o = 0; o !== n; o++) {
				const a = e[o];
				if (typeof a == "number" && isNaN(a)) {
					R("KeyframeTrack: Time is not a valid number.", this, o, a), i = !1;
					break;
				}
				if (r !== null && r > a) {
					R("KeyframeTrack: Out of order keys.", this, o, a, r), i = !1;
					break;
				}
				r = a;
			}
			if (s !== void 0 && Wi(s)) for (let o = 0, a = s.length; o !== a; ++o) {
				const l = s[o];
				if (isNaN(l)) {
					R("KeyframeTrack: Value is not a valid number.", this, o, l), i = !1;
					break;
				}
			}
			return i;
		}
		optimize() {
			const i = this.times.slice(), t = this.values.slice(), e = this.getValueSize(), s = this.getInterpolation() === se, n = i.length - 1;
			let r = 1;
			for (let o = 1; o < n; ++o) {
				let a = !1;
				const l = i[o];
				if (l !== i[o + 1] && (o !== 1 || l !== i[0])) if (s) a = !0;
				else {
					const h = o * e, c = h - e, u = h + e;
					for (let d = 0; d !== e; ++d) {
						const f = t[h + d];
						if (f !== t[c + d] || f !== t[u + d]) {
							a = !0;
							break;
						}
					}
				}
				if (a) {
					if (o !== r) {
						i[r] = i[o];
						const h = o * e, c = r * e;
						for (let u = 0; u !== e; ++u) t[c + u] = t[h + u];
					}
					++r;
				}
			}
			if (n > 0) {
				i[r] = i[n];
				for (let o = n * e, a = r * e, l = 0; l !== e; ++l) t[a + l] = t[o + l];
				++r;
			}
			return r !== i.length ? (this.times = i.slice(0, r), this.values = t.slice(0, r * e)) : (this.times = i, this.values = t), this;
		}
		clone() {
			const i = this.times.slice(), t = this.values.slice(), e = this.constructor, s = new e(this.name, i, t);
			return s.createInterpolant = this.createInterpolant, s;
		}
	};
	Y.prototype.ValueTypeName = "", Y.prototype.TimeBufferType = Float32Array, Y.prototype.ValueBufferType = Float32Array, Y.prototype.DefaultInterpolation = ie;
	var zt = class extends Y {
		constructor(i, t, e) {
			super(i, t, e);
		}
	};
	zt.prototype.ValueTypeName = "bool", zt.prototype.ValueBufferType = Array, zt.prototype.DefaultInterpolation = Pt, zt.prototype.InterpolantFactoryMethodLinear = void 0, zt.prototype.InterpolantFactoryMethodSmooth = void 0;
	var vs = class extends Y {
		constructor(i, t, e, s) {
			super(i, t, e, s);
		}
	};
	vs.prototype.ValueTypeName = "color";
	var zs = class extends Y {
		constructor(i, t, e, s) {
			super(i, t, e, s);
		}
	};
	zs.prototype.ValueTypeName = "number";
	var Cs = class extends vt {
		constructor(i, t, e, s) {
			super(i, t, e, s);
		}
		interpolate_(i, t, e, s) {
			const n = this.resultBuffer, r = this.sampleValues, o = this.valueSize, a = (e - t) / (s - t);
			let l = i * o;
			for (let h = l + o; l !== h; l += 4) ht.slerpFlat(n, 0, r, l - o, r, l, a);
			return n;
		}
	}, oi = class extends Y {
		constructor(i, t, e, s) {
			super(i, t, e, s);
		}
		InterpolantFactoryMethodLinear(i) {
			return new Cs(this.times, this.values, this.getValueSize(), i);
		}
	};
	oi.prototype.ValueTypeName = "quaternion", oi.prototype.InterpolantFactoryMethodSmooth = void 0;
	var Ct = class extends Y {
		constructor(i, t, e) {
			super(i, t, e);
		}
	};
	Ct.prototype.ValueTypeName = "string", Ct.prototype.ValueBufferType = Array, Ct.prototype.DefaultInterpolation = Pt, Ct.prototype.InterpolantFactoryMethodLinear = void 0, Ct.prototype.InterpolantFactoryMethodSmooth = void 0;
	var Ts = class extends Y {
		constructor(i, t, e, s) {
			super(i, t, e, s);
		}
	};
	Ts.prototype.ValueTypeName = "vector";
	var Is = class {
		constructor(i, t, e) {
			const s = this;
			let n = !1, r = 0, o = 0, a;
			const l = [];
			this.onStart = void 0, this.onLoad = i, this.onProgress = t, this.onError = e, this._abortController = null, this.itemStart = function(h) {
				o++, n === !1 && s.onStart !== void 0 && s.onStart(h, r, o), n = !0;
			}, this.itemEnd = function(h) {
				r++, s.onProgress !== void 0 && s.onProgress(h, r, o), r === o && (n = !1, s.onLoad !== void 0 && s.onLoad());
			}, this.itemError = function(h) {
				s.onError !== void 0 && s.onError(h);
			}, this.resolveURL = function(h) {
				return a ? a(h) : h;
			}, this.setURLModifier = function(h) {
				return a = h, this;
			}, this.addHandler = function(h, c) {
				return l.push(h, c), this;
			}, this.removeHandler = function(h) {
				const c = l.indexOf(h);
				return c !== -1 && l.splice(c, 2), this;
			}, this.getHandler = function(h) {
				for (let c = 0, u = l.length; c < u; c += 2) {
					const d = l[c], f = l[c + 1];
					if (d.global && (d.lastIndex = 0), d.test(h)) return f;
				}
				return null;
			}, this.abort = function() {
				return this.abortController.abort(), this._abortController = null, this;
			};
		}
		get abortController() {
			return this._abortController || (this._abortController = new AbortController()), this._abortController;
		}
	};
	const Es = new Is();
	var As = class {
		constructor(i) {
			this.manager = i !== void 0 ? i : Es, this.crossOrigin = "anonymous", this.withCredentials = !1, this.path = "", this.resourcePath = "", this.requestHeader = {}, typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe", { detail: this }));
		}
		load() {}
		loadAsync(i, t) {
			const e = this;
			return new Promise(function(s, n) {
				e.load(i, s, t, n);
			});
		}
		parse() {}
		setCrossOrigin(i) {
			return this.crossOrigin = i, this;
		}
		setWithCredentials(i) {
			return this.withCredentials = i, this;
		}
		setPath(i) {
			return this.path = i, this;
		}
		setResourcePath(i) {
			return this.resourcePath = i, this;
		}
		setRequestHeader(i) {
			return this.requestHeader = i, this;
		}
		abort() {
			return this;
		}
	};
	As.DEFAULT_MATERIAL_NAME = "__DEFAULT";
	const ge = "\\[\\]\\.:\\/", Os = new RegExp("[" + ge + "]", "g"), ye = "[^" + ge + "]", Ns = "[^" + ge.replace("\\.", "") + "]", Rs = /((?:WC+[\/:])*)/.source.replace("WC", ye), Ps = /(WCOD+)?/.source.replace("WCOD", Ns), Vs = /(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC", ye), Fs = /\.(WC+)(?:\[(.+)\])?/.source.replace("WC", ye), Bs = new RegExp("^" + Rs + Ps + Vs + Fs + "$"), Ds = [
		"material",
		"materials",
		"bones",
		"map"
	];
	var Ls = class {
		constructor(i, t, e) {
			const s = e || I.parseTrackName(t);
			this._targetGroup = i, this._bindings = i.subscribe_(t, s);
		}
		getValue(i, t) {
			this.bind();
			const e = this._targetGroup.nCachedObjects_, s = this._bindings[e];
			s !== void 0 && s.getValue(i, t);
		}
		setValue(i, t) {
			const e = this._bindings;
			for (let s = this._targetGroup.nCachedObjects_, n = e.length; s !== n; ++s) e[s].setValue(i, t);
		}
		bind() {
			const i = this._bindings;
			for (let t = this._targetGroup.nCachedObjects_, e = i.length; t !== e; ++t) i[t].bind();
		}
		unbind() {
			const i = this._bindings;
			for (let t = this._targetGroup.nCachedObjects_, e = i.length; t !== e; ++t) i[t].unbind();
		}
	}, I = class xt {
		constructor(t, e, s) {
			this.path = e, this.parsedPath = s || xt.parseTrackName(e), this.node = xt.findNode(t, this.parsedPath.nodeName), this.rootNode = t, this.getValue = this._getValue_unbound, this.setValue = this._setValue_unbound;
		}
		static create(t, e, s) {
			return t && t.isAnimationObjectGroup ? new xt.Composite(t, e, s) : new xt(t, e, s);
		}
		static sanitizeNodeName(t) {
			return t.replace(/\s/g, "_").replace(Os, "");
		}
		static parseTrackName(t) {
			const e = Bs.exec(t);
			if (e === null) throw new Error("PropertyBinding: Cannot parse trackName: " + t);
			const s = {
				nodeName: e[2],
				objectName: e[3],
				objectIndex: e[4],
				propertyName: e[5],
				propertyIndex: e[6]
			}, n = s.nodeName && s.nodeName.lastIndexOf(".");
			if (n !== void 0 && n !== -1) {
				const r = s.nodeName.substring(n + 1);
				Ds.indexOf(r) !== -1 && (s.nodeName = s.nodeName.substring(0, n), s.objectName = r);
			}
			if (s.propertyName === null || s.propertyName.length === 0) throw new Error("PropertyBinding: can not parse propertyName from trackName: " + t);
			return s;
		}
		static findNode(t, e) {
			if (e === void 0 || e === "" || e === "." || e === -1 || e === t.name || e === t.uuid) return t;
			if (t.skeleton) {
				const s = t.skeleton.getBoneByName(e);
				if (s !== void 0) return s;
			}
			if (t.children) {
				const s = function(r) {
					for (let o = 0; o < r.length; o++) {
						const a = r[o];
						if (a.name === e || a.uuid === e) return a;
						const l = s(a.children);
						if (l) return l;
					}
					return null;
				}, n = s(t.children);
				if (n) return n;
			}
			return null;
		}
		_getValue_unavailable() {}
		_setValue_unavailable() {}
		_getValue_direct(t, e) {
			t[e] = this.targetObject[this.propertyName];
		}
		_getValue_array(t, e) {
			const s = this.resolvedProperty;
			for (let n = 0, r = s.length; n !== r; ++n) t[e++] = s[n];
		}
		_getValue_arrayElement(t, e) {
			t[e] = this.resolvedProperty[this.propertyIndex];
		}
		_getValue_toArray(t, e) {
			this.resolvedProperty.toArray(t, e);
		}
		_setValue_direct(t, e) {
			this.targetObject[this.propertyName] = t[e];
		}
		_setValue_direct_setNeedsUpdate(t, e) {
			this.targetObject[this.propertyName] = t[e], this.targetObject.needsUpdate = !0;
		}
		_setValue_direct_setMatrixWorldNeedsUpdate(t, e) {
			this.targetObject[this.propertyName] = t[e], this.targetObject.matrixWorldNeedsUpdate = !0;
		}
		_setValue_array(t, e) {
			const s = this.resolvedProperty;
			for (let n = 0, r = s.length; n !== r; ++n) s[n] = t[e++];
		}
		_setValue_array_setNeedsUpdate(t, e) {
			const s = this.resolvedProperty;
			for (let n = 0, r = s.length; n !== r; ++n) s[n] = t[e++];
			this.targetObject.needsUpdate = !0;
		}
		_setValue_array_setMatrixWorldNeedsUpdate(t, e) {
			const s = this.resolvedProperty;
			for (let n = 0, r = s.length; n !== r; ++n) s[n] = t[e++];
			this.targetObject.matrixWorldNeedsUpdate = !0;
		}
		_setValue_arrayElement(t, e) {
			this.resolvedProperty[this.propertyIndex] = t[e];
		}
		_setValue_arrayElement_setNeedsUpdate(t, e) {
			this.resolvedProperty[this.propertyIndex] = t[e], this.targetObject.needsUpdate = !0;
		}
		_setValue_arrayElement_setMatrixWorldNeedsUpdate(t, e) {
			this.resolvedProperty[this.propertyIndex] = t[e], this.targetObject.matrixWorldNeedsUpdate = !0;
		}
		_setValue_fromArray(t, e) {
			this.resolvedProperty.fromArray(t, e);
		}
		_setValue_fromArray_setNeedsUpdate(t, e) {
			this.resolvedProperty.fromArray(t, e), this.targetObject.needsUpdate = !0;
		}
		_setValue_fromArray_setMatrixWorldNeedsUpdate(t, e) {
			this.resolvedProperty.fromArray(t, e), this.targetObject.matrixWorldNeedsUpdate = !0;
		}
		_getValue_unbound(t, e) {
			this.bind(), this.getValue(t, e);
		}
		_setValue_unbound(t, e) {
			this.bind(), this.setValue(t, e);
		}
		bind() {
			let t = this.node;
			const e = this.parsedPath, s = e.objectName, n = e.propertyName;
			let r = e.propertyIndex;
			if (t || (t = xt.findNode(this.rootNode, e.nodeName), this.node = t), this.getValue = this._getValue_unavailable, this.setValue = this._setValue_unavailable, !t) {
				D("PropertyBinding: No target node found for track: " + this.path + ".");
				return;
			}
			if (s) {
				let h = e.objectIndex;
				switch (s) {
					case "materials":
						if (!t.material) {
							R("PropertyBinding: Can not bind to material as node does not have a material.", this);
							return;
						}
						if (!t.material.materials) {
							R("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.", this);
							return;
						}
						t = t.material.materials;
						break;
					case "bones":
						if (!t.skeleton) {
							R("PropertyBinding: Can not bind to bones as node does not have a skeleton.", this);
							return;
						}
						t = t.skeleton.bones;
						for (let c = 0; c < t.length; c++) if (t[c].name === h) {
							h = c;
							break;
						}
						break;
					case "map":
						if ("map" in t) {
							t = t.map;
							break;
						}
						if (!t.material) {
							R("PropertyBinding: Can not bind to material as node does not have a material.", this);
							return;
						}
						if (!t.material.map) {
							R("PropertyBinding: Can not bind to material.map as node.material does not have a map.", this);
							return;
						}
						t = t.material.map;
						break;
					default:
						if (t[s] === void 0) {
							R("PropertyBinding: Can not bind to objectName of node undefined.", this);
							return;
						}
						t = t[s];
				}
				if (h !== void 0) {
					if (t[h] === void 0) {
						R("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.", this, t);
						return;
					}
					t = t[h];
				}
			}
			const o = t[n];
			if (o === void 0) {
				const h = e.nodeName;
				R("PropertyBinding: Trying to update property for track: " + h + "." + n + " but it wasn't found.", t);
				return;
			}
			let a = this.Versioning.None;
			this.targetObject = t, t.isMaterial === !0 ? a = this.Versioning.NeedsUpdate : t.isObject3D === !0 && (a = this.Versioning.MatrixWorldNeedsUpdate);
			let l = this.BindingType.Direct;
			if (r !== void 0) {
				if (n === "morphTargetInfluences") {
					if (!t.geometry) {
						R("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.", this);
						return;
					}
					if (!t.geometry.morphAttributes) {
						R("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.", this);
						return;
					}
					t.morphTargetDictionary[r] !== void 0 && (r = t.morphTargetDictionary[r]);
				}
				l = this.BindingType.ArrayElement, this.resolvedProperty = o, this.propertyIndex = r;
			} else o.fromArray !== void 0 && o.toArray !== void 0 ? (l = this.BindingType.HasFromToArray, this.resolvedProperty = o) : Array.isArray(o) ? (l = this.BindingType.EntireArray, this.resolvedProperty = o) : this.propertyName = n;
			this.getValue = this.GetterByBindingType[l], this.setValue = this.SetterByBindingTypeAndVersioning[l][a];
		}
		unbind() {
			this.node = null, this.getValue = this._getValue_unbound, this.setValue = this._setValue_unbound;
		}
	};
	I.Composite = Ls, I.prototype.BindingType = {
		Direct: 0,
		EntireArray: 1,
		ArrayElement: 2,
		HasFromToArray: 3
	}, I.prototype.Versioning = {
		None: 0,
		NeedsUpdate: 1,
		MatrixWorldNeedsUpdate: 2
	}, I.prototype.GetterByBindingType = [
		I.prototype._getValue_direct,
		I.prototype._getValue_array,
		I.prototype._getValue_arrayElement,
		I.prototype._getValue_toArray
	], I.prototype.SetterByBindingTypeAndVersioning = [
		[
			I.prototype._setValue_direct,
			I.prototype._setValue_direct_setNeedsUpdate,
			I.prototype._setValue_direct_setMatrixWorldNeedsUpdate
		],
		[
			I.prototype._setValue_array,
			I.prototype._setValue_array_setNeedsUpdate,
			I.prototype._setValue_array_setMatrixWorldNeedsUpdate
		],
		[
			I.prototype._setValue_arrayElement,
			I.prototype._setValue_arrayElement_setNeedsUpdate,
			I.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate
		],
		[
			I.prototype._setValue_fromArray,
			I.prototype._setValue_fromArray_setNeedsUpdate,
			I.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate
		]
	], typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register", { detail: { revision: "183" } })), typeof window < "u" && (window.__THREE__ ? D("WARNING: Multiple instances of Three.js being imported.") : window.__THREE__ = "183");
	const ai = 1e-8, v = 1e-7;
	function it(i, t, e, s) {
		return i * s - t * e;
	}
	function js(i) {
		if (i.length === 0) return [];
		const t = [...i], e = t[0], s = t.at(-1);
		return Math.hypot(e[0] - s[0], e[1] - s[1]) > v && t.push(e), t;
	}
	function at(i) {
		const t = [];
		for (const e of i) {
			if (!Number.isFinite(e[0]) || !Number.isFinite(e[1])) continue;
			const s = t.at(-1);
			(!s || Math.hypot(e[0] - s[0], e[1] - s[1]) > v) && t.push([Number(e[0]), Number(e[1])]);
		}
		if (t.length > 1) {
			const e = t[0], s = t.at(-1);
			Math.hypot(e[0] - s[0], e[1] - s[1]) <= v && t.pop();
		}
		return t;
	}
	function Us(i, t, e, s = v) {
		const n = e[0] - t[0], r = e[1] - t[1], o = i[0] - t[0], a = i[1] - t[1];
		if (Math.abs(it(n, r, o, a)) > s * Math.max(1, Math.hypot(n, r))) return !1;
		const l = o * n + a * r;
		return l >= -s && l <= n * n + r * r + s;
	}
	function hi(i, t) {
		const e = at(t);
		if (e.length < 3) return !1;
		let s = !1;
		for (let n = 0, r = e.length - 1; n < e.length; r = n, n += 1) {
			const o = e[r], a = e[n];
			if (Us(i, o, a)) return !0;
			o[1] > i[1] != a[1] > i[1] && i[0] < (a[0] - o[0]) * (i[1] - o[1]) / (a[1] - o[1]) + o[0] && (s = !s);
		}
		return s;
	}
	function li(i, t) {
		return t.some((e) => hi(i, e));
	}
	function Ws(i) {
		return i <= v ? 0 : i >= 1 - v ? 1 : i;
	}
	function gt(i, t) {
		if (!Number.isFinite(t) || t < -v || t > 1 + v) return;
		const e = Ws(t);
		i.some((s) => Math.abs(s - e) <= v) || i.push(e);
	}
	function Hs(i, t, e, s) {
		const n = i.end[0] - i.start[0], r = i.end[1] - i.start[1], o = t.end[0] - t.start[0], a = t.end[1] - t.start[1], l = t.start[0] - i.start[0], h = t.start[1] - i.start[1], c = it(n, r, o, a);
		if (Math.abs(c) > v) {
			const f = it(l, h, o, a) / c, p = it(l, h, n, r) / c;
			f >= -v && f <= 1 + v && p >= -v && p <= 1 + v && (gt(e, f), gt(s, p));
			return;
		}
		if (Math.abs(it(l, h, n, r)) > v) return;
		const u = n * n + r * r, d = o * o + a * a;
		u <= ai || d <= ai || (gt(e, (l * n + h * r) / u), gt(e, ((t.end[0] - i.start[0]) * n + (t.end[1] - i.start[1]) * r) / u), gt(s, ((i.start[0] - t.start[0]) * o + (i.start[1] - t.start[1]) * a) / d), gt(s, ((i.end[0] - t.start[0]) * o + (i.end[1] - t.start[1]) * a) / d));
	}
	function xe(i) {
		return [Math.round(i[0] / v) * v, Math.round(i[1] / v) * v];
	}
	function yt(i) {
		const t = xe(i);
		return `${t[0].toFixed(7)}:${t[1].toFixed(7)}`;
	}
	function ci(i, t) {
		return [i.start[0] + (i.end[0] - i.start[0]) * t, i.start[1] + (i.end[1] - i.start[1]) * t];
	}
	function Wt(i) {
		const t = at(i);
		let e = 0;
		for (let s = 0; s < t.length; s += 1) {
			const n = t[s], r = t[(s + 1) % t.length];
			e += n[0] * r[1] - r[0] * n[1];
		}
		return e * .5;
	}
	function Zs(i) {
		const t = [...at(i)];
		if (t.length < 3) return [];
		let e = !0;
		for (; e && t.length >= 3;) {
			e = !1;
			for (let s = 0; s < t.length; s += 1) {
				const n = t[(s + t.length - 1) % t.length], r = t[s], o = t[(s + 1) % t.length], a = r[0] - n[0], l = r[1] - n[1], h = o[0] - r[0], c = o[1] - r[1];
				if (Math.abs(it(a, l, h, c)) <= v && a * h + l * c >= -v) {
					t.splice(s, 1), e = !0;
					break;
				}
			}
		}
		return js(t);
	}
	function Ys(i, t) {
		const e = i.map(at).filter((c) => c.length >= 3), s = e.flatMap((c) => c.map((u, d) => ({
			start: u,
			end: c[(d + 1) % c.length]
		}))), n = s.map(() => [0, 1]);
		for (let c = 0; c < s.length; c += 1) {
			const u = s[c], d = Math.min(u.start[0], u.end[0]), f = Math.max(u.start[0], u.end[0]), p = Math.min(u.start[1], u.end[1]), m = Math.max(u.start[1], u.end[1]);
			for (let y = c + 1; y < s.length; y += 1) {
				const g = s[y];
				Math.max(d, Math.min(g.start[0], g.end[0])) > Math.min(f, Math.max(g.start[0], g.end[0])) + v || Math.max(p, Math.min(g.start[1], g.end[1])) > Math.min(m, Math.max(g.start[1], g.end[1])) + v || Hs(u, g, n[c], n[y]);
			}
		}
		const r = /* @__PURE__ */ new Map();
		for (let c = 0; c < s.length; c += 1) {
			const u = s[c], d = [...n[c]].sort((f, p) => f - p);
			for (let f = 0; f < d.length - 1; f += 1) {
				const p = xe(ci(u, d[f])), m = xe(ci(u, d[f + 1])), y = m[0] - p[0], g = m[1] - p[1], _ = Math.hypot(y, g);
				if (_ <= v) continue;
				const b = [(p[0] + m[0]) * .5, (p[1] + m[1]) * .5], x = Math.max(v * 16, Math.min(t * 1e-5, _ * .05)), w = -g / _ * x, S = y / _ * x, M = li([b[0] + w, b[1] + S], e);
				if (M === li([b[0] - w, b[1] - S], e)) continue;
				const k = M ? {
					start: p,
					end: m
				} : {
					start: m,
					end: p
				};
				r.set(`${yt(k.start)}>${yt(k.end)}`, k);
			}
		}
		const o = [...r.values()], a = /* @__PURE__ */ new Map();
		for (const [c, u] of o.entries()) {
			const d = yt(u.start), f = a.get(d) ?? [];
			f.push(c), a.set(d, f);
		}
		const l = /* @__PURE__ */ new Set(), h = [];
		for (let c = 0; c < o.length; c += 1) {
			if (l.has(c)) continue;
			const u = o[c], d = [u.start];
			let f = c, p = !1;
			for (let y = 0; y <= o.length && !l.has(f); y += 1) {
				const g = o[f];
				if (l.add(f), d.push(g.end), yt(g.end) === yt(u.start)) {
					p = !0;
					break;
				}
				const _ = (a.get(yt(g.end)) ?? []).filter((w) => !l.has(w));
				if (_.length === 0) break;
				if (_.length === 1) {
					f = _[0];
					continue;
				}
				const b = g.end[0] - g.start[0], x = g.end[1] - g.start[1];
				f = _.reduce((w, S) => {
					const M = o[w], k = o[S], F = Math.atan2(it(b, x, M.end[0] - M.start[0], M.end[1] - M.start[1]), b * (M.end[0] - M.start[0]) + x * (M.end[1] - M.start[1]));
					return Math.atan2(it(b, x, k.end[0] - k.start[0], k.end[1] - k.start[1]), b * (k.end[0] - k.start[0]) + x * (k.end[1] - k.start[1])) > F ? S : w;
				}, _[0]);
			}
			const m = Zs(d);
			p && m.length >= 4 && Math.abs(Wt(m)) > v && h.push(m);
		}
		return h;
	}
	function Gs(i) {
		const t = i.filter((n) => Wt(n) > v), e = i.filter((n) => Wt(n) < -v);
		if (t.length === 0) return [];
		const s = t.map(() => []);
		for (const n of e) {
			const r = at(n)[0];
			if (!r) continue;
			let o = -1, a = Number.POSITIVE_INFINITY;
			for (let l = 0; l < t.length; l += 1) {
				const h = t[l], c = Math.abs(Wt(h));
				c < a && hi(r, h) && (o = l, a = c);
			}
			o >= 0 && s[o].push(n);
		}
		return t.map((n, r) => ({
			outer: n,
			holes: s[r]
		}));
	}
	function qs(i) {
		return Gs(Ys(i, 1)).map(({ outer: t, holes: e }) => [at(t), ...e.map(at)]);
	}
	const E = 1e-8;
	function Ht(i) {
		if (i.length < 3) return 0;
		let t = 0;
		for (let e = 0; e < i.length; e += 1) {
			const s = i[e], n = i[(e + 1) % i.length];
			t += s[0] * n[1] - n[0] * s[1];
		}
		return t * .5;
	}
	function A(i) {
		return Math.abs(Ht(i));
	}
	function G(i) {
		const t = [];
		for (const s of i) {
			if (!Number.isFinite(s[0]) || !Number.isFinite(s[1])) continue;
			const n = t[t.length - 1];
			n && Math.hypot(s[0] - n[0], s[1] - n[1]) <= E || t.push([s[0], s[1]]);
		}
		if (t.length > 1) {
			const s = t[0], n = t[t.length - 1];
			Math.hypot(s[0] - n[0], s[1] - n[1]) <= E && t.pop();
		}
		if (t.length < 3) return [];
		let e = !0;
		for (; e && t.length >= 3;) {
			e = !1;
			for (let s = 0; s < t.length; s += 1) {
				const n = t[(s + t.length - 1) % t.length], r = t[s], o = t[(s + 1) % t.length], a = (r[0] - n[0]) * (o[1] - r[1]) - (r[1] - n[1]) * (o[0] - r[0]);
				if (!(Math.abs(a) > E)) {
					t.splice(s, 1), e = !0;
					break;
				}
			}
		}
		return t.length >= 3 ? t : [];
	}
	function Xs(i, t, e) {
		return (t[0] - i[0]) * (e[1] - i[1]) - (t[1] - i[1]) * (e[0] - i[0]);
	}
	function be(i, t, e, s, n) {
		if (i.length < 3) return [];
		const r = [], o = (l) => Xs(t, e, l) * s, a = (l) => n ? l >= -E : l <= E;
		for (let l = 0; l < i.length; l += 1) {
			const h = i[l], c = i[(l + 1) % i.length], u = o(h), d = o(c), f = a(u), p = a(d);
			if (f && r.push(h), f === p) continue;
			const m = u - d;
			if (Math.abs(m) <= E) continue;
			const y = Math.max(0, Math.min(1, u / m));
			r.push([h[0] + (c[0] - h[0]) * y, h[1] + (c[1] - h[1]) * y]);
		}
		return G(r);
	}
	function Zt(i, t) {
		let e = G(i);
		const s = G(t);
		if (e.length < 3 || s.length < 3) return [];
		const n = Ht(s) >= 0 ? 1 : -1;
		for (let r = 0; r < s.length; r += 1) if (e = be(e, s[r], s[(r + 1) % s.length], n, !0), e.length < 3) return [];
		return e;
	}
	function ui(i, t) {
		const e = G(i), s = G(t);
		if (e.length < 3) return [];
		if (s.length < 3 || Zt(e, s).length < 3) return [e];
		const n = Ht(s) >= 0 ? 1 : -1;
		let r = [e];
		const o = [];
		for (let a = 0; a < s.length; a += 1) {
			const l = [], h = s[a], c = s[(a + 1) % s.length];
			for (const u of r) {
				const d = be(u, h, c, n, !0), f = be(u, h, c, n, !1);
				A(f) > E && o.push(f), A(d) > E && l.push(d);
			}
			if (r = l, r.length === 0) break;
		}
		return o;
	}
	function $s(i) {
		const t = [...new Map(i.map((r) => [`${r[0].toFixed(8)}:${r[1].toFixed(8)}`, r])).values()].sort((r, o) => r[0] - o[0] || r[1] - o[1]);
		if (t.length <= 3) return G(t);
		const e = (r, o, a) => (o[0] - r[0]) * (a[1] - r[1]) - (o[1] - r[1]) * (a[0] - r[0]), s = [];
		for (const r of t) {
			for (; s.length >= 2 && e(s[s.length - 2], s[s.length - 1], r) <= E;) s.pop();
			s.push(r);
		}
		const n = [];
		for (const r of [...t].reverse()) {
			for (; n.length >= 2 && e(n[n.length - 2], n[n.length - 1], r) <= E;) n.pop();
			n.push(r);
		}
		return s.pop(), n.pop(), G([...s, ...n]);
	}
	function di(i) {
		return {
			minimumX: Math.min(...i.map((t) => t[0])),
			maximumX: Math.max(...i.map((t) => t[0])),
			minimumZ: Math.min(...i.map((t) => t[1])),
			maximumZ: Math.max(...i.map((t) => t[1]))
		};
	}
	function Ks(i, t) {
		return i.minimumX <= t.maximumX + E && i.maximumX + E >= t.minimumX && i.minimumZ <= t.maximumZ + E && i.maximumZ + E >= t.minimumZ;
	}
	function fi(i) {
		const t = i.map(G).filter((s) => A(s) > E).map((s) => [...s]);
		let e = !0;
		for (; e;) {
			e = !1;
			for (let s = 0; s < t.length && !e; s += 1) for (let n = s + 1; n < t.length; n += 1) {
				const r = t[s], o = t[n];
				if (!Ks(di(r), di(o))) continue;
				const a = $s([...r, ...o]), l = A(r) + A(o), h = Math.max(1e-7, l * 1e-6);
				if (!(A(a) > l + h)) {
					t[s] = a, t.splice(n, 1), e = !0;
					break;
				}
			}
		}
		return t;
	}
	function _e(i) {
		return `${i[0].toFixed(7)}:${i[1].toFixed(7)}`;
	}
	function Js(i, t, e) {
		const s = e[0] - t[0], n = e[1] - t[1], r = s * s + n * n;
		if (r <= E * E) return null;
		const o = ((i[0] - t[0]) * s + (i[1] - t[1]) * n) / r;
		if (o <= E || o >= 1 - E) return null;
		const a = t[0] + s * o, l = t[1] + n * o;
		return Math.hypot(i[0] - a, i[1] - l) <= 1e-7 ? o : null;
	}
	function Qs(i) {
		const t = i.map(G).filter((u) => A(u) > E).map((u) => Ht(u) >= 0 ? u : [...u].reverse());
		if (t.length <= 1) return t;
		const e = [...new Map(t.flat().map((u) => [_e(u), u])).values()], s = /* @__PURE__ */ new Map();
		for (const u of t) for (let d = 0; d < u.length; d += 1) {
			const f = u[d], p = u[(d + 1) % u.length], m = [0, 1];
			for (const y of e) {
				const g = Js(y, f, p);
				g !== null && m.push(g);
			}
			m.sort((y, g) => y - g);
			for (let y = 1; y < m.length; y += 1) {
				const g = m[y - 1], _ = m[y];
				if (_ - g <= E) continue;
				const b = [f[0] + (p[0] - f[0]) * g, f[1] + (p[1] - f[1]) * g], x = [f[0] + (p[0] - f[0]) * _, f[1] + (p[1] - f[1]) * _], w = _e(b), S = _e(x);
				if (w === S) continue;
				const M = w < S ? `${w}|${S}` : `${S}|${w}`, k = s.get(M) ?? [];
				k.push({
					start: b,
					end: x,
					startKey: w,
					endKey: S
				}), s.set(M, k);
			}
		}
		const n = [];
		for (const u of s.values()) u.length % 2 === 1 && n.push(u[0]);
		if (n.length === 0) return [];
		const r = /* @__PURE__ */ new Map();
		n.forEach((u, d) => {
			const f = r.get(u.startKey) ?? [];
			f.push(d), r.set(u.startKey, f);
		});
		const o = new Set(n.map((u, d) => d)), a = [];
		for (; o.size > 0;) {
			const u = o.values().next().value, d = n[u], f = [d.start];
			let p = u, m = !1;
			for (let g = 0; g <= n.length && o.delete(p); g += 1) {
				const _ = n[p];
				if (f.push(_.end), _.endKey === d.startKey) {
					m = !0;
					break;
				}
				const b = (r.get(_.endKey) ?? []).find((x) => o.has(x));
				if (b === void 0) break;
				p = b;
			}
			if (!m) continue;
			const y = G(f);
			A(y) > E && a.push(y);
		}
		const l = t.reduce((u, d) => u + A(d), 0), h = a.reduce((u, d) => u + A(d), 0), c = Math.max(1e-6, l * 1e-6);
		return Math.abs(l - h) <= c ? a : fi(t);
	}
	const Me = /* @__PURE__ */ new WeakMap();
	function tn(i) {
		if (!i || typeof i != "object") return [];
		const t = i, e = String(t.input_fingerprint ?? t.calculation_id ?? "");
		if (e && Me.get(i)?.key === e) return Me.get(i).triangles;
		const s = [], n = /* @__PURE__ */ new Set();
		for (const r of (t.geometry?.faces ?? []).slice(0, 8192)) {
			const o = (r?.polygon_3d_mm ?? []).map((a) => Array.isArray(a) && a.length >= 3 && a.every(Number.isFinite) ? [
				a[0] / 1e3,
				a[2] / 1e3,
				a[1] / 1e3
			] : null).filter(Boolean);
			for (let a = 1; a < o.length - 1; a++) {
				const l = [
					o[0],
					o[a],
					o[a + 1]
				], h = l.map((c) => c.map((u) => u.toFixed(6)).join(":")).sort().join("|");
				n.has(h) || (n.add(h), s.push(l));
			}
		}
		return e && Me.set(i, {
			key: e,
			triangles: s
		}), s;
	}
	const st = (i) => ({
		type: "MultiPolygon",
		coordinateSpace: "world-cell-xz",
		coordinates: i
	});
	function we(i) {
		return i.coordinates.flatMap((t) => {
			const e = t.flat();
			return si.triangulateShape(t[0].map((s) => new rt(...s)), t.slice(1).map((s) => s.map((n) => new rt(...n)))).map((s) => s.map((n) => e[n]));
		});
	}
	function pi(i) {
		return i.coordinates.reduce((t, e) => t + A(e[0]) - e.slice(1).reduce((s, n) => s + A(n), 0), 0);
	}
	function mi(i, t) {
		return Math.min(...t.map((e, s) => {
			const n = t[(s + 1) % t.length], r = n[0] - e[0], o = n[1] - e[1], a = Math.max(0, Math.min(1, ((i[0] - e[0]) * r + (i[1] - e[1]) * o) / Math.max(1e-12, r * r + o * o)));
			return (i[0] - e[0] - r * a) ** 2 + (i[1] - e[1] - o * a) ** 2;
		}));
	}
	function en(i, t, e) {
		const s = (n) => (e[0] - t[0]) * (n[1] - t[1]) - (e[1] - t[1]) * (n[0] - t[0]);
		return !i.some((n) => s(n) > 1e-8) || !i.some((n) => s(n) < -1e-8) ? [i] : [1, -1].map((n) => {
			const r = [];
			return i.forEach((o, a) => {
				const l = i[(a + 1) % i.length], h = n * s(o), c = n * s(l);
				h >= -1e-8 && r.push(o), (h > 1e-8 && c < -1e-8 || h < -1e-8 && c > 1e-8) && r.push([o[0] + (l[0] - o[0]) * h / (h - c), o[1] + (l[1] - o[1]) * h / (h - c)]);
			}), r;
		}).filter((n) => A(n) > 1e-8);
	}
	function gi(i) {
		if (!i.length) return st([]);
		const t = i.filter((n) => A(n) >= 1e-6);
		if (!t.length) return st([]);
		let e = st(qs(t).filter((n) => A(n[0]) >= 1e-6));
		const s = i.reduce((n, r) => n + A(r), 0);
		if (Math.abs(pi(e) - s) > Math.max(1e-4, s * 1e-6) && (e = st(Qs(t).filter((n) => A(n) >= 1e-6).map((n) => [n]))), Ot(e) || (e = st(fi(t).filter((n) => A(n) >= 1e-6).map((n) => [n]))), Math.abs(pi(e) - s) > Math.max(1e-4, s * 1e-6)) throw new Error("Die Gebäudeteilflächen konnten nicht lückenlos zusammengefügt werden.");
		if (!Ot(e)) throw new Error("Die Dachteilbereiche enthalten ungültige Flächengrenzen.");
		return e;
	}
	function sn(i) {
		return tn(i.calculation).map((t) => t.map((e) => [e[0], e[2]])).filter((t) => A(t) > 1e-8);
	}
	function Yt(i) {
		return i.storeyPartitions ? i.storeyPartitions.map((t, e) => ({
			...t,
			index: e
		})).filter((t) => t.footprint.coordinates.length > 0) : i.footprint.coordinates.map((t, e) => {
			const s = i.source?.roofs.filter((n) => on(i, n) === e) ?? [];
			return {
				index: e,
				id: `component:${e}`,
				footprint: st([t]),
				sourceComponentIndex: e,
				roofObjectIds: s.map((n) => n.objectInstanceId),
				originalEavesY: s.length ? Math.max(...s.map((n) => n.eavesY)) : i.source?.originalEavesY ?? i.baseY
			};
		});
	}
	function nn(i) {
		if (i.storeyPartitions || !i.source?.roofs.length) return i;
		const t = [...i.source.roofs].sort((s, n) => s.eavesY - n.eavesY || s.objectInstanceId.localeCompare(n.objectInstanceId)).map((s) => ({
			roof: s,
			plans: sn(s)
		}));
		if (t.reduce((s, n) => s + n.plans.length, 0) > 1e3) throw new Error("Die Gebäudeteile überschreiten das sichere Bearbeitungslimit von 1.000 Dachdreiecken.");
		const e = [];
		if (i.footprint.coordinates.forEach((s, n) => {
			const r = t.map(() => []);
			for (const o of we(st([s]))) {
				let a = [o];
				t.forEach((l, h) => {
					for (const c of l.plans) {
						const u = [];
						for (const d of a) {
							const f = Zt(d, c);
							if (A(f) <= 1e-8) {
								u.push(d);
								continue;
							}
							r[h].push(f), u.push(...ui(d, c));
						}
						a = u;
					}
				});
				for (const l of a) {
					const h = [l.reduce((d, f) => d + f[0], 0) / l.length, l.reduce((d, f) => d + f[1], 0) / l.length];
					let c = -1, u = Infinity;
					if (t.forEach((d, f) => {
						const p = Math.min(...d.plans.map((m) => mi(h, m)));
						p < u && (c = f, u = p);
					}), c < 0) throw new Error("Für die Gebäudegrundfläche fehlen gültige Dachbereiche.");
					r[c].push(l);
				}
			}
			r.forEach((o, a) => {
				if (!o.length) return;
				const l = gi(o), h = t[a];
				e.push({
					id: `lod2-region:${n}:${h.roof.objectInstanceId}`,
					footprint: l,
					roofObjectIds: [h.roof.objectInstanceId],
					sourceComponentIndex: n,
					originalEavesY: h.roof.eavesY
				});
			});
		}), !e.length || e.length > 256) throw new Error("Keine sicher bearbeitbare Aufteilung der Gebäudeteile gefunden.");
		return {
			...i,
			storeyPartitions: e
		};
	}
	function rn(i, t) {
		if (!i.storeyPartitions) return;
		if (JSON.stringify(i.footprint.coordinates) === JSON.stringify(t.coordinates)) return i.storeyPartitions;
		const e = i.footprint.coordinates.flat(2), s = t.coordinates.flat(2);
		if (e.length === s.length && e.length && i.footprint.coordinates.every((l, h) => l.length === t.coordinates[h]?.length && l.every((c, u) => c.length === t.coordinates[h]?.[u]?.length))) {
			const l = s[0][0] - e[0][0], h = s[0][1] - e[0][1];
			if (e.every((c, u) => Math.hypot(s[u][0] - c[0] - l, s[u][1] - c[1] - h) < 1e-7)) return i.storeyPartitions.map((c) => ({
				...c,
				footprint: st(c.footprint.coordinates.map((u) => u.map((d) => d.map((f) => [f[0] + l, f[1] + h]))))
			}));
		}
		const n = i.storeyPartitions.map((l) => ({
			scope: l,
			plans: we(l.footprint)
		})), r = n.map(() => []), o = n.flatMap((l, h) => l.scope.footprint.coordinates.flatMap((c) => c.flatMap((u) => u.map((d, f) => ({
			a: d,
			b: u[(f + 1) % u.length],
			index: h
		}))))), a = o.filter((l) => o.some((h) => {
			if (l.index === h.index) return !1;
			const c = l.b[0] - l.a[0], u = l.b[1] - l.a[1], d = Math.hypot(c, u);
			if (d < 1e-8) return !1;
			const f = (p) => ((p[0] - l.a[0]) * c + (p[1] - l.a[1]) * u) / d;
			return [h.a, h.b].every((p) => Math.abs(c * (p[1] - l.a[1]) - u * (p[0] - l.a[0])) < d * 1e-6) && Math.min(d, Math.max(f(h.a), f(h.b))) - Math.max(0, Math.min(f(h.a), f(h.b))) > 1e-6;
		}));
		for (const l of we(t)) {
			let h = [l];
			n.forEach((c, u) => {
				for (const d of c.plans) {
					const f = [];
					for (const p of h) {
						const m = Zt(p, d);
						if (A(m) <= 1e-8) {
							f.push(p);
							continue;
						}
						r[u].push(m), f.push(...ui(p, d));
					}
					h = f;
				}
			});
			for (const c of a) if (h = h.flatMap((u) => en(u, c.a, c.b)), h.length > 8192) throw new Error("Die Gebäudeteil-Ergänzung überschreitet das sichere Flächenlimit.");
			for (const c of h) {
				const u = [c.reduce((p, m) => p + m[0], 0) / c.length, c.reduce((p, m) => p + m[1], 0) / c.length];
				let d = -1, f = Infinity;
				if (n.forEach((p, m) => {
					const y = Math.min(...p.plans.map((g) => mi(u, g)));
					y < f && (d = m, f = y);
				}), d < 0) throw new Error("Die neue Grundfläche besitzt keinen zuordenbaren Gebäudeteil.");
				r[d].push(c);
			}
		}
		return n.map((l, h) => ({
			...l.scope,
			footprint: gi(r[h])
		}));
	}
	const yi = (i) => i && typeof i == "object" && !Array.isArray(i) ? i : {};
	function xi(i) {
		const t = i.flat();
		return si.triangulateShape(i[0].map((e) => new rt(...e)), i.slice(1).map((e) => e.map((s) => new rt(...s)))).map((e) => e.map((s) => t[s]));
	}
	function on(i, t) {
		const e = i.source?.originalFootprint.coordinates ?? i.footprint.coordinates, s = (h, c) => {
			let u = !1;
			for (let d = 0, f = c.length - 1; d < c.length; f = d++) {
				const p = c[d], m = c[f];
				p[1] > h[1] != m[1] > h[1] && h[0] < (m[0] - p[0]) * (h[1] - p[1]) / (m[1] - p[1]) + p[0] && (u = !u);
			}
			return u;
		}, n = yi(t.calculation.geometry).faces;
		for (const h of Array.isArray(n) ? n : []) {
			const c = yi(h).polygon_3d_mm;
			if (!Array.isArray(c) || !c.length) continue;
			const u = c.reduce((f, p) => Array.isArray(p) ? [f[0] + Number(p[0]) / c.length / 1e3, f[1] + Number(p[1]) / c.length / 1e3] : f, [0, 0]), d = e.findIndex((f) => s(u, f[0]) && !f.slice(1).some((p) => s(u, p)));
			if (d >= 0) return d;
		}
		const r = Ot(t.footprint);
		let o = 0, a = 0;
		const l = r?.coordinates.flatMap(xi) ?? [];
		return e.forEach((h, c) => {
			const u = xi(h).reduce((d, f) => d + l.reduce((p, m) => p + A(Zt(f, m)), 0), 0);
			u > a && (a = u, o = c);
		}), o;
	}
	const bi = "vectoplan.contour-building.v1", K = (i) => i && typeof i == "object" && !Array.isArray(i) ? i : {}, nt = (i) => JSON.parse(JSON.stringify(i)), Tt = (i) => i.reduce((t, e, s) => {
		const n = i[(s + 1) % i.length];
		return t + e[0] * n[1] - n[0] * e[1];
	}, 0) / 2, _i = (i, t) => Math.hypot(i[0] - t[0], i[1] - t[1]) < 1e-8, It = (i, t, e) => (t[0] - i[0]) * (e[1] - i[1]) - (t[1] - i[1]) * (e[0] - i[0]);
	function Et(i, t, e) {
		return Math.abs(It(i, t, e)) < 1e-8 && e[0] >= Math.min(i[0], t[0]) - 1e-8 && e[0] <= Math.max(i[0], t[0]) + 1e-8 && e[1] >= Math.min(i[1], t[1]) - 1e-8 && e[1] <= Math.max(i[1], t[1]) + 1e-8;
	}
	function Mi(i, t, e, s) {
		return It(i, t, e) * It(i, t, s) < -1e-12 && It(e, s, i) * It(e, s, t) < -1e-12 || Et(i, t, e) || Et(i, t, s) || Et(e, s, i) || Et(e, s, t);
	}
	function At(i, t) {
		let e = !1;
		for (let s = 0, n = t.length - 1; s < t.length; n = s++) {
			const r = t[s], o = t[n];
			if (Et(r, o, i)) return !1;
			r[1] > i[1] != o[1] > i[1] && i[0] < (o[0] - r[0]) * (i[1] - r[1]) / (o[1] - r[1]) + r[0] && (e = !e);
		}
		return e;
	}
	function wi(i, t) {
		return i.some((e, s) => t.some((n, r) => Mi(e, i[(s + 1) % i.length], n, t[(r + 1) % t.length])));
	}
	function an(i) {
		if (!Array.isArray(i) || i.length > 8192) return null;
		const t = [];
		for (const e of i) {
			if (!Array.isArray(e) || e.length !== 2 || !e.every(Number.isFinite)) return null;
			const s = [e[0], e[1]];
			(!t.length || !_i(t.at(-1), s)) && t.push(s);
		}
		if (t.length > 1 && _i(t[0], t.at(-1)) && t.pop(), t.length < 3 || Math.abs(Tt(t)) < 1e-6) return null;
		for (let e = 0; e < t.length; e++) for (let s = e + 1; s < t.length; s++) if (!(s === e + 1 || e === 0 && s === t.length - 1) && Mi(t[e], t[(e + 1) % t.length], t[s], t[(s + 1) % t.length])) return null;
		return t;
	}
	function Ot(i) {
		const t = K(i);
		if (t.coordinateSpace !== void 0 && t.coordinateSpace !== "world-cell-xz") return null;
		const e = Array.isArray(i) ? i : t.type === "Polygon" ? [t.coordinates] : t.coordinates;
		if (!Array.isArray(e) || !e.length || e.length > 256) return null;
		const s = [];
		for (const n of e) {
			if (!Array.isArray(n) || !n.length) return null;
			const r = n.map(an);
			if (r.some((a) => !a)) return null;
			const o = r[0];
			for (let a = 1; a < r.length; a++) {
				const l = r[a];
				if (!At(l[0], o) || wi(o, l)) return null;
				for (let h = 1; h < a; h++) if (wi(l, r[h]) || At(l[0], r[h]) || At(r[h][0], l)) return null;
			}
			s.push(r);
		}
		for (let n = 0; n < s.length; n++) for (let r = 0; r < n; r++) {
			const o = s[n], a = s[r], l = (h, c) => At(h, c[0]) && !c.slice(1).some((u) => At(h, u));
			if (o[0].some((h) => l(h, a)) || a[0].some((h) => l(h, o))) return null;
		}
		return {
			type: "MultiPolygon",
			coordinateSpace: "world-cell-xz",
			coordinates: s
		};
	}
	function hn(i, t, e = i.activePolygonIndex, s = i.activeRingIndex) {
		if (!i.footprint.coordinates[e]?.[s]) return null;
		const n = nt(i.footprint.coordinates);
		n[e][s] = t.map((o) => [o.x, o.z]);
		const r = Ot(n);
		return r ? {
			...i,
			footprint: r,
			activePolygonIndex: e,
			activeRingIndex: s,
			...i.storeyPartitions ? { storeyPartitions: rn(i, r) } : {}
		} : null;
	}
	function Si(i, t) {
		const e = t ? hn(i, t) : i;
		if (!e) return null;
		const s = ([a, l]) => ({
			x: a,
			y: e.baseY,
			z: l
		}), n = e.footprint.coordinates[e.activePolygonIndex][e.activeRingIndex].map(s), r = e.footprint.coordinates.flatMap((a) => a.flat()), o = Yt(e);
		return {
			schemaVersion: "vectoplan-path-brush-draft.v1",
			kind: "building",
			footprintMode: "contour",
			interpolation: "linear",
			width: 1,
			points: n,
			centerline: [],
			segments: o.map(({ footprint: a, index: l }) => {
				const h = a.coordinates.reduce((d, f) => Math.abs(Tt(f[0])) > Math.abs(Tt(d[0])) ? f : d)[0];
				let c = 0, u = 0;
				return h.forEach((d, f) => {
					const p = h[(f + 1) % h.length], m = Math.hypot(p[0] - d[0], p[1] - d[1]);
					m > u && (c = f, u = m);
				}), {
					index: l,
					start: s(h[c]),
					end: s(h[(c + 1) % h.length]),
					length: u,
					rectangle: h
				};
			}),
			...e.storeyPartitions ? {
				contourScopeFootprints: Object.fromEntries(o.map((a) => [String(a.index), a.footprint])),
				contourScopeIds: Object.fromEntries(o.map((a) => [String(a.index), a.id]))
			} : {},
			polygons: o.flatMap(({ footprint: a, index: l }) => a.coordinates.map((h) => ({
				role: "segment",
				segmentIndex: l,
				coordinates: h[0],
				holes: h.slice(1)
			}))),
			footprint: e.footprint,
			bounds: {
				minimum: {
					x: Math.min(...r.map((a) => a[0])),
					y: e.baseY,
					z: Math.min(...r.map((a) => a[1]))
				},
				maximum: {
					x: Math.max(...r.map((a) => a[0])),
					y: e.baseY,
					z: Math.max(...r.map((a) => a[1]))
				}
			},
			estimatedAreaM2: e.footprint.coordinates.reduce((a, l) => a + Math.abs(Tt(l[0])) - l.slice(1).reduce((h, c) => h + Math.abs(Tt(c)), 0), 0)
		};
	}
	function ln(i) {
		const t = [], e = [], s = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
		let r = "", o = null;
		for (const u of i) {
			const d = K(u), f = K(d.metadata), p = K(f.roofParameters), m = K(p.importedSource), y = String(f.lod2BuildingId ?? m.buildingId ?? "");
			if (!["building_roof", "building_facade_source"].includes(String(d.objectTypeId)) || !y) continue;
			if (r && r !== y) return null;
			r = y, o || (o = Ot(m.groundFootprints));
			for (const b of Array.isArray(m.facadeSegments) ? m.facadeSegments : []) {
				const x = K(b), w = JSON.stringify(x);
				Number.isFinite(x.minimumY) && Number.isFinite(x.maximumY) && !n.has(w) && (n.add(w), e.push(nt(x)));
			}
			const g = String(d.objectInstanceId ?? "");
			if (!g || s.has(g)) continue;
			const _ = Number(p.eavesHeightMm) / 1e3;
			if (!Number.isFinite(_)) return null;
			s.add(g), t.push({
				objectInstanceId: g,
				anchor: nt(d.anchor),
				footprint: nt(K(d.footprint)),
				parameters: nt(p),
				calculation: nt(K(f.roofCalculation)),
				eavesY: _,
				storeyCount: 1,
				...d.objectTypeId === "building_facade_source" ? { facadeSource: nt(K(f.lod2FacadeSource)) } : {}
			});
		}
		if (!r || !o || !e.length || !t.length) return null;
		const a = Math.min(...e.map((u) => Number(u.minimumY))), l = Math.max(...t.map((u) => u.eavesY)), h = (u) => Math.max(1, Math.ceil((u - a - 1e-6) / 3)), c = Si({
			schemaVersion: bi,
			footprint: o,
			activePolygonIndex: 0,
			activeRingIndex: 0,
			baseY: a
		});
		return nn({
			schemaVersion: bi,
			footprint: o,
			activePolygonIndex: 0,
			activeRingIndex: 0,
			baseY: a,
			preserveImportedRoof: !0,
			source: {
				kind: "lod2",
				buildingId: r,
				roofObjectIds: [...new Set(t.map((u) => String(u.facadeSource?.originalRoofObjectInstanceId ?? u.objectInstanceId)))],
				originalEavesY: l,
				standardStoreyHeightMeters: 3,
				originalFootprint: nt(o),
				originalStoreyCount: h(l),
				roofs: t.map((u) => ({
					...u,
					storeyCount: h(u.eavesY)
				})),
				facadeSegments: e,
				originalWallBounds: {
					minimum: c.bounds.minimum,
					maximum: {
						...c.bounds.maximum,
						y: Math.max(...e.map((u) => Number(u.maximumY)))
					}
				}
			}
		});
	}
	function cn(i) {
		const t = i.source?.standardStoreyHeightMeters;
		return typeof t == "number" && Number.isFinite(t) && t > 0 && t <= 1e3 ? t : Ai;
	}
	function un(i) {
		if (!i.source) return {};
		const t = { all: i.source.originalEavesY - i.baseY };
		return Yt(i).forEach((e) => {
			t[`segment:${e.index}`] = e.originalEavesY - i.baseY;
		}), t;
	}
	function dn(i) {
		if (!i.source) throw new Error("Keine gespeicherte Bestandsgebäudehöhe vorhanden.");
		const t = un(i);
		return Vi({
			baseCount: i.source.originalStoreyCount,
			defaultHeightMeters: cn(i),
			topHeightMeters: t.all,
			scopeTopHeights: t,
			scopeCounts: i.storeyPartitions ? Object.fromEntries(Yt(i).flatMap((e) => i.source.originalPartitionStoreyCounts?.[e.id] === void 0 ? [] : [[`segment:${e.index}`, i.source.originalPartitionStoreyCounts[e.id]]])) : i.source.originalComponentStoreyCounts
		});
	}
	function fn(i, t) {
		const e = ln(t);
		if (!e?.source) return null;
		const s = Si(e), n = dn(e), r = Object.fromEntries(Yt(e).map(({ index: o }) => [String(o), Fi(n, `segment:${o}`).length - 1 - e.source.originalStoreyCount]));
		return {
			objectInstanceId: `lod2_building_${i}`,
			anchor: {
				x: Math.floor(s.bounds.minimum.x),
				y: Math.floor(e.baseY),
				z: Math.floor(s.bounds.minimum.z)
			},
			footprint: s.footprint,
			metadata: {
				schemaVersion: "vectoplan-planning-build-area.v1",
				semanticRole: "planning_build_area",
				contourBuilding: e,
				pathBrush: {
					schemaVersion: s.schemaVersion,
					kind: s.kind,
					interpolation: s.interpolation,
					width: s.width,
					points: s.points
				},
				virtualLod2: !0,
				label: `Bestandsgebäude ${i}`,
				storeyCount: e.source.originalStoreyCount,
				storeyProfile: {
					baseCount: e.source.originalStoreyCount,
					segmentAdjustments: r,
					heightProfile: n
				},
				wallBlockTypeId: "lod2_exterior_wall",
				preserveImportedRoof: !0,
				generatedObjects: e.source.roofs.map((o) => ({
					objectInstanceId: o.objectInstanceId,
					anchor: o.anchor,
					scope: "all",
					role: "roof"
				}))
			}
		};
	}
	self.onmessage = (i) => {
		try {
			const t = performance.now(), e = fn(i.data.buildingId, i.data.refs);
			self.postMessage({
				value: e,
				bytes: JSON.stringify(e).length * 2,
				durationMs: performance.now() - t
			});
		} catch (t) {
			self.postMessage({ error: String(t) });
		}
	};
})();
