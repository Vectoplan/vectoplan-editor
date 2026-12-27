(function() {
	const _t = "vectoplan-render-artifact.v12", nt = new TextEncoder();
	new TextDecoder();
	function Xt(e) {
		const a = [], t = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), n = [];
		function r(p) {
			if (!p || typeof p != "object" || ArrayBuffer.isView(p)) return;
			const o = i.get(p) ?? 0;
			if (i.set(p, o + 1), !o) for (const g of Object.values(p)) r(g);
		}
		r(e);
		const d = (p) => Array.isArray(p) ? p.map(c) : Object.fromEntries(Object.entries(p).map(([o, g]) => [o, c(g)]));
		function c(p) {
			if (!p || typeof p != "object") return p;
			if (ArrayBuffer.isView(p)) {
				const o = p;
				let g = t.get(o);
				return g === void 0 && (g = a.length, t.set(o, g), a.push(o)), { $renderBuffer: g };
			}
			if ((i.get(p) ?? 0) > 1 || Object.hasOwn(p, "$renderBuffer") || Object.hasOwn(p, "$renderReference")) {
				let o = s.get(p);
				return o === void 0 && (o = n.length, s.set(p, o), n.push(null), n[o] = d(p)), { $renderReference: o };
			}
			return d(p);
		}
		const h = c(e), b = nt.encode(JSON.stringify({
			root: h,
			shared: n
		})), l = nt.encode(JSON.stringify(a.map((p) => ({
			type: p.constructor.name,
			length: p.length
		}))));
		let f = Math.ceil((8 + b.byteLength + l.byteLength) / 8) * 8;
		for (const p of a) f += Math.ceil(p.byteLength / 8) * 8;
		const u = new ArrayBuffer(f), y = new DataView(u), x = new Uint8Array(u);
		y.setUint32(0, b.byteLength, !0), y.setUint32(4, l.byteLength, !0), x.set(b, 8), x.set(l, 8 + b.byteLength);
		let j = Math.ceil((8 + b.byteLength + l.byteLength) / 8) * 8;
		for (const p of a) x.set(new Uint8Array(p.buffer, p.byteOffset, p.byteLength), j), j += Math.ceil(p.byteLength / 8) * 8;
		return u;
	}
	const rt = 1e3, va = 1001, ht = 1002, Dt = 1006, Wt = 1008, Kt = 1009, Jt = 1023, Ha = 2300, _a = 2301, Xa = 2302, dt = 2303, ct = 2400, bt = 2401, ot = 2402, G = "srgb", lt = "srgb-linear", ft = "linear", Pt = "srgb", ut = 2e3;
	function qt(e) {
		return ArrayBuffer.isView(e) && !(e instanceof DataView);
	}
	function gt(e) {
		return document.createElementNS("http://www.w3.org/1999/xhtml", e);
	}
	const mt = {};
	function yt(e) {
		const a = e[0];
		if (typeof a == "string" && a.startsWith("TSL:")) {
			const t = e[1];
			t && t.isStackTrace ? e[0] += " " + t.getLocation() : e[1] = "Stack trace not available. Enable \"THREE.Node.captureStackTrace\" to capture stack traces.";
		}
		return e;
	}
	function W(...e) {
		e = yt(e);
		const a = "THREE." + e.shift();
		{
			const t = e[0];
			t && t.isStackTrace ? console.warn(t.getError(a)) : console.warn(a, ...e);
		}
	}
	function O(...e) {
		e = yt(e);
		const a = "THREE." + e.shift();
		{
			const t = e[0];
			t && t.isStackTrace ? console.error(t.getError(a)) : console.error(a, ...e);
		}
	}
	function pt(...e) {
		const a = e.join(" ");
		a in mt || (mt[a] = !0, W(...e));
	}
	var xt = class {
		addEventListener(e, a) {
			this._listeners === void 0 && (this._listeners = {});
			const t = this._listeners;
			t[e] === void 0 && (t[e] = []), t[e].indexOf(a) === -1 && t[e].push(a);
		}
		hasEventListener(e, a) {
			const t = this._listeners;
			return t === void 0 ? !1 : t[e] !== void 0 && t[e].indexOf(a) !== -1;
		}
		removeEventListener(e, a) {
			const t = this._listeners;
			if (t === void 0) return;
			const i = t[e];
			if (i !== void 0) {
				const s = i.indexOf(a);
				s !== -1 && i.splice(s, 1);
			}
		}
		dispatchEvent(e) {
			const a = this._listeners;
			if (a === void 0) return;
			const t = a[e.type];
			if (t !== void 0) {
				e.target = this;
				const i = t.slice(0);
				for (let s = 0, n = i.length; s < n; s++) i[s].call(this, e);
				e.target = null;
			}
		}
	};
	const V = [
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
	function Da() {
		const e = Math.random() * 4294967295 | 0, a = Math.random() * 4294967295 | 0, t = Math.random() * 4294967295 | 0, i = Math.random() * 4294967295 | 0;
		return (V[e & 255] + V[e >> 8 & 255] + V[e >> 16 & 255] + V[e >> 24 & 255] + "-" + V[a & 255] + V[a >> 8 & 255] + "-" + V[a >> 16 & 15 | 64] + V[a >> 24 & 255] + "-" + V[t & 63 | 128] + V[t >> 8 & 255] + "-" + V[t >> 16 & 255] + V[t >> 24 & 255] + V[i & 255] + V[i >> 8 & 255] + V[i >> 16 & 255] + V[i >> 24 & 255]).toLowerCase();
	}
	function E(e, a, t) {
		return Math.max(a, Math.min(t, e));
	}
	function Yt(e, a) {
		return (e % a + a) % a;
	}
	function Wa(e, a, t) {
		return (1 - t) * e + t * a;
	}
	var Ka = class Tt {
		constructor(a = 0, t = 0) {
			Tt.prototype.isVector2 = !0, this.x = a, this.y = t;
		}
		get width() {
			return this.x;
		}
		set width(a) {
			this.x = a;
		}
		get height() {
			return this.y;
		}
		set height(a) {
			this.y = a;
		}
		set(a, t) {
			return this.x = a, this.y = t, this;
		}
		setScalar(a) {
			return this.x = a, this.y = a, this;
		}
		setX(a) {
			return this.x = a, this;
		}
		setY(a) {
			return this.y = a, this;
		}
		setComponent(a, t) {
			switch (a) {
				case 0:
					this.x = t;
					break;
				case 1:
					this.y = t;
					break;
				default: throw new Error("index is out of range: " + a);
			}
			return this;
		}
		getComponent(a) {
			switch (a) {
				case 0: return this.x;
				case 1: return this.y;
				default: throw new Error("index is out of range: " + a);
			}
		}
		clone() {
			return new this.constructor(this.x, this.y);
		}
		copy(a) {
			return this.x = a.x, this.y = a.y, this;
		}
		add(a) {
			return this.x += a.x, this.y += a.y, this;
		}
		addScalar(a) {
			return this.x += a, this.y += a, this;
		}
		addVectors(a, t) {
			return this.x = a.x + t.x, this.y = a.y + t.y, this;
		}
		addScaledVector(a, t) {
			return this.x += a.x * t, this.y += a.y * t, this;
		}
		sub(a) {
			return this.x -= a.x, this.y -= a.y, this;
		}
		subScalar(a) {
			return this.x -= a, this.y -= a, this;
		}
		subVectors(a, t) {
			return this.x = a.x - t.x, this.y = a.y - t.y, this;
		}
		multiply(a) {
			return this.x *= a.x, this.y *= a.y, this;
		}
		multiplyScalar(a) {
			return this.x *= a, this.y *= a, this;
		}
		divide(a) {
			return this.x /= a.x, this.y /= a.y, this;
		}
		divideScalar(a) {
			return this.multiplyScalar(1 / a);
		}
		applyMatrix3(a) {
			const t = this.x, i = this.y, s = a.elements;
			return this.x = s[0] * t + s[3] * i + s[6], this.y = s[1] * t + s[4] * i + s[7], this;
		}
		min(a) {
			return this.x = Math.min(this.x, a.x), this.y = Math.min(this.y, a.y), this;
		}
		max(a) {
			return this.x = Math.max(this.x, a.x), this.y = Math.max(this.y, a.y), this;
		}
		clamp(a, t) {
			return this.x = E(this.x, a.x, t.x), this.y = E(this.y, a.y, t.y), this;
		}
		clampScalar(a, t) {
			return this.x = E(this.x, a, t), this.y = E(this.y, a, t), this;
		}
		clampLength(a, t) {
			const i = this.length();
			return this.divideScalar(i || 1).multiplyScalar(E(i, a, t));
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
		dot(a) {
			return this.x * a.x + this.y * a.y;
		}
		cross(a) {
			return this.x * a.y - this.y * a.x;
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
		angleTo(a) {
			const t = Math.sqrt(this.lengthSq() * a.lengthSq());
			if (t === 0) return Math.PI / 2;
			const i = this.dot(a) / t;
			return Math.acos(E(i, -1, 1));
		}
		distanceTo(a) {
			return Math.sqrt(this.distanceToSquared(a));
		}
		distanceToSquared(a) {
			const t = this.x - a.x, i = this.y - a.y;
			return t * t + i * i;
		}
		manhattanDistanceTo(a) {
			return Math.abs(this.x - a.x) + Math.abs(this.y - a.y);
		}
		setLength(a) {
			return this.normalize().multiplyScalar(a);
		}
		lerp(a, t) {
			return this.x += (a.x - this.x) * t, this.y += (a.y - this.y) * t, this;
		}
		lerpVectors(a, t, i) {
			return this.x = a.x + (t.x - a.x) * i, this.y = a.y + (t.y - a.y) * i, this;
		}
		equals(a) {
			return a.x === this.x && a.y === this.y;
		}
		fromArray(a, t = 0) {
			return this.x = a[t], this.y = a[t + 1], this;
		}
		toArray(a = [], t = 0) {
			return a[t] = this.x, a[t + 1] = this.y, a;
		}
		fromBufferAttribute(a, t) {
			return this.x = a.getX(t), this.y = a.getY(t), this;
		}
		rotateAround(a, t) {
			const i = Math.cos(t), s = Math.sin(t), n = this.x - a.x, r = this.y - a.y;
			return this.x = n * i - r * s + a.x, this.y = n * s + r * i + a.y, this;
		}
		random() {
			return this.x = Math.random(), this.y = Math.random(), this;
		}
		*[Symbol.iterator]() {
			yield this.x, yield this.y;
		}
	}, ca = class {
		constructor(e = 0, a = 0, t = 0, i = 1) {
			this.isQuaternion = !0, this._x = e, this._y = a, this._z = t, this._w = i;
		}
		static slerpFlat(e, a, t, i, s, n, r) {
			let d = t[i + 0], c = t[i + 1], h = t[i + 2], b = t[i + 3], l = s[n + 0], f = s[n + 1], u = s[n + 2], y = s[n + 3];
			if (b !== y || d !== l || c !== f || h !== u) {
				let x = d * l + c * f + h * u + b * y;
				x < 0 && (l = -l, f = -f, u = -u, y = -y, x = -x);
				let j = 1 - r;
				if (x < .9995) {
					const p = Math.acos(x), o = Math.sin(p);
					j = Math.sin(j * p) / o, r = Math.sin(r * p) / o, d = d * j + l * r, c = c * j + f * r, h = h * j + u * r, b = b * j + y * r;
				} else {
					d = d * j + l * r, c = c * j + f * r, h = h * j + u * r, b = b * j + y * r;
					const p = 1 / Math.sqrt(d * d + c * c + h * h + b * b);
					d *= p, c *= p, h *= p, b *= p;
				}
			}
			e[a] = d, e[a + 1] = c, e[a + 2] = h, e[a + 3] = b;
		}
		static multiplyQuaternionsFlat(e, a, t, i, s, n) {
			const r = t[i], d = t[i + 1], c = t[i + 2], h = t[i + 3], b = s[n], l = s[n + 1], f = s[n + 2], u = s[n + 3];
			return e[a] = r * u + h * b + d * f - c * l, e[a + 1] = d * u + h * l + c * b - r * f, e[a + 2] = c * u + h * f + r * l - d * b, e[a + 3] = h * u - r * b - d * l - c * f, e;
		}
		get x() {
			return this._x;
		}
		set x(e) {
			this._x = e, this._onChangeCallback();
		}
		get y() {
			return this._y;
		}
		set y(e) {
			this._y = e, this._onChangeCallback();
		}
		get z() {
			return this._z;
		}
		set z(e) {
			this._z = e, this._onChangeCallback();
		}
		get w() {
			return this._w;
		}
		set w(e) {
			this._w = e, this._onChangeCallback();
		}
		set(e, a, t, i) {
			return this._x = e, this._y = a, this._z = t, this._w = i, this._onChangeCallback(), this;
		}
		clone() {
			return new this.constructor(this._x, this._y, this._z, this._w);
		}
		copy(e) {
			return this._x = e.x, this._y = e.y, this._z = e.z, this._w = e.w, this._onChangeCallback(), this;
		}
		setFromEuler(e, a = !0) {
			const t = e._x, i = e._y, s = e._z, n = e._order, r = Math.cos, d = Math.sin, c = r(t / 2), h = r(i / 2), b = r(s / 2), l = d(t / 2), f = d(i / 2), u = d(s / 2);
			switch (n) {
				case "XYZ":
					this._x = l * h * b + c * f * u, this._y = c * f * b - l * h * u, this._z = c * h * u + l * f * b, this._w = c * h * b - l * f * u;
					break;
				case "YXZ":
					this._x = l * h * b + c * f * u, this._y = c * f * b - l * h * u, this._z = c * h * u - l * f * b, this._w = c * h * b + l * f * u;
					break;
				case "ZXY":
					this._x = l * h * b - c * f * u, this._y = c * f * b + l * h * u, this._z = c * h * u + l * f * b, this._w = c * h * b - l * f * u;
					break;
				case "ZYX":
					this._x = l * h * b - c * f * u, this._y = c * f * b + l * h * u, this._z = c * h * u - l * f * b, this._w = c * h * b + l * f * u;
					break;
				case "YZX":
					this._x = l * h * b + c * f * u, this._y = c * f * b + l * h * u, this._z = c * h * u - l * f * b, this._w = c * h * b - l * f * u;
					break;
				case "XZY":
					this._x = l * h * b - c * f * u, this._y = c * f * b - l * h * u, this._z = c * h * u + l * f * b, this._w = c * h * b + l * f * u;
					break;
				default: W("Quaternion: .setFromEuler() encountered an unknown order: " + n);
			}
			return a === !0 && this._onChangeCallback(), this;
		}
		setFromAxisAngle(e, a) {
			const t = a / 2, i = Math.sin(t);
			return this._x = e.x * i, this._y = e.y * i, this._z = e.z * i, this._w = Math.cos(t), this._onChangeCallback(), this;
		}
		setFromRotationMatrix(e) {
			const a = e.elements, t = a[0], i = a[4], s = a[8], n = a[1], r = a[5], d = a[9], c = a[2], h = a[6], b = a[10], l = t + r + b;
			if (l > 0) {
				const f = .5 / Math.sqrt(l + 1);
				this._w = .25 / f, this._x = (h - d) * f, this._y = (s - c) * f, this._z = (n - i) * f;
			} else if (t > r && t > b) {
				const f = 2 * Math.sqrt(1 + t - r - b);
				this._w = (h - d) / f, this._x = .25 * f, this._y = (i + n) / f, this._z = (s + c) / f;
			} else if (r > b) {
				const f = 2 * Math.sqrt(1 + r - t - b);
				this._w = (s - c) / f, this._x = (i + n) / f, this._y = .25 * f, this._z = (d + h) / f;
			} else {
				const f = 2 * Math.sqrt(1 + b - t - r);
				this._w = (n - i) / f, this._x = (s + c) / f, this._y = (d + h) / f, this._z = .25 * f;
			}
			return this._onChangeCallback(), this;
		}
		setFromUnitVectors(e, a) {
			let t = e.dot(a) + 1;
			return t < 1e-8 ? (t = 0, Math.abs(e.x) > Math.abs(e.z) ? (this._x = -e.y, this._y = e.x, this._z = 0, this._w = t) : (this._x = 0, this._y = -e.z, this._z = e.y, this._w = t)) : (this._x = e.y * a.z - e.z * a.y, this._y = e.z * a.x - e.x * a.z, this._z = e.x * a.y - e.y * a.x, this._w = t), this.normalize();
		}
		angleTo(e) {
			return 2 * Math.acos(Math.abs(E(this.dot(e), -1, 1)));
		}
		rotateTowards(e, a) {
			const t = this.angleTo(e);
			if (t === 0) return this;
			const i = Math.min(1, a / t);
			return this.slerp(e, i), this;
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
		dot(e) {
			return this._x * e._x + this._y * e._y + this._z * e._z + this._w * e._w;
		}
		lengthSq() {
			return this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w;
		}
		length() {
			return Math.sqrt(this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w);
		}
		normalize() {
			let e = this.length();
			return e === 0 ? (this._x = 0, this._y = 0, this._z = 0, this._w = 1) : (e = 1 / e, this._x = this._x * e, this._y = this._y * e, this._z = this._z * e, this._w = this._w * e), this._onChangeCallback(), this;
		}
		multiply(e) {
			return this.multiplyQuaternions(this, e);
		}
		premultiply(e) {
			return this.multiplyQuaternions(e, this);
		}
		multiplyQuaternions(e, a) {
			const t = e._x, i = e._y, s = e._z, n = e._w, r = a._x, d = a._y, c = a._z, h = a._w;
			return this._x = t * h + n * r + i * c - s * d, this._y = i * h + n * d + s * r - t * c, this._z = s * h + n * c + t * d - i * r, this._w = n * h - t * r - i * d - s * c, this._onChangeCallback(), this;
		}
		slerp(e, a) {
			let t = e._x, i = e._y, s = e._z, n = e._w, r = this.dot(e);
			r < 0 && (t = -t, i = -i, s = -s, n = -n, r = -r);
			let d = 1 - a;
			if (r < .9995) {
				const c = Math.acos(r), h = Math.sin(c);
				d = Math.sin(d * c) / h, a = Math.sin(a * c) / h, this._x = this._x * d + t * a, this._y = this._y * d + i * a, this._z = this._z * d + s * a, this._w = this._w * d + n * a, this._onChangeCallback();
			} else this._x = this._x * d + t * a, this._y = this._y * d + i * a, this._z = this._z * d + s * a, this._w = this._w * d + n * a, this.normalize();
			return this;
		}
		slerpQuaternions(e, a, t) {
			return this.copy(e).slerp(a, t);
		}
		random() {
			const e = 2 * Math.PI * Math.random(), a = 2 * Math.PI * Math.random(), t = Math.random(), i = Math.sqrt(1 - t), s = Math.sqrt(t);
			return this.set(i * Math.sin(e), i * Math.cos(e), s * Math.sin(a), s * Math.cos(a));
		}
		equals(e) {
			return e._x === this._x && e._y === this._y && e._z === this._z && e._w === this._w;
		}
		fromArray(e, a = 0) {
			return this._x = e[a], this._y = e[a + 1], this._z = e[a + 2], this._w = e[a + 3], this._onChangeCallback(), this;
		}
		toArray(e = [], a = 0) {
			return e[a] = this._x, e[a + 1] = this._y, e[a + 2] = this._z, e[a + 3] = this._w, e;
		}
		fromBufferAttribute(e, a) {
			return this._x = e.getX(a), this._y = e.getY(a), this._z = e.getZ(a), this._w = e.getW(a), this._onChangeCallback(), this;
		}
		toJSON() {
			return this.toArray();
		}
		_onChange(e) {
			return this._onChangeCallback = e, this;
		}
		_onChangeCallback() {}
		*[Symbol.iterator]() {
			yield this._x, yield this._y, yield this._z, yield this._w;
		}
	}, S = class Bt {
		constructor(a = 0, t = 0, i = 0) {
			Bt.prototype.isVector3 = !0, this.x = a, this.y = t, this.z = i;
		}
		set(a, t, i) {
			return i === void 0 && (i = this.z), this.x = a, this.y = t, this.z = i, this;
		}
		setScalar(a) {
			return this.x = a, this.y = a, this.z = a, this;
		}
		setX(a) {
			return this.x = a, this;
		}
		setY(a) {
			return this.y = a, this;
		}
		setZ(a) {
			return this.z = a, this;
		}
		setComponent(a, t) {
			switch (a) {
				case 0:
					this.x = t;
					break;
				case 1:
					this.y = t;
					break;
				case 2:
					this.z = t;
					break;
				default: throw new Error("index is out of range: " + a);
			}
			return this;
		}
		getComponent(a) {
			switch (a) {
				case 0: return this.x;
				case 1: return this.y;
				case 2: return this.z;
				default: throw new Error("index is out of range: " + a);
			}
		}
		clone() {
			return new this.constructor(this.x, this.y, this.z);
		}
		copy(a) {
			return this.x = a.x, this.y = a.y, this.z = a.z, this;
		}
		add(a) {
			return this.x += a.x, this.y += a.y, this.z += a.z, this;
		}
		addScalar(a) {
			return this.x += a, this.y += a, this.z += a, this;
		}
		addVectors(a, t) {
			return this.x = a.x + t.x, this.y = a.y + t.y, this.z = a.z + t.z, this;
		}
		addScaledVector(a, t) {
			return this.x += a.x * t, this.y += a.y * t, this.z += a.z * t, this;
		}
		sub(a) {
			return this.x -= a.x, this.y -= a.y, this.z -= a.z, this;
		}
		subScalar(a) {
			return this.x -= a, this.y -= a, this.z -= a, this;
		}
		subVectors(a, t) {
			return this.x = a.x - t.x, this.y = a.y - t.y, this.z = a.z - t.z, this;
		}
		multiply(a) {
			return this.x *= a.x, this.y *= a.y, this.z *= a.z, this;
		}
		multiplyScalar(a) {
			return this.x *= a, this.y *= a, this.z *= a, this;
		}
		multiplyVectors(a, t) {
			return this.x = a.x * t.x, this.y = a.y * t.y, this.z = a.z * t.z, this;
		}
		applyEuler(a) {
			return this.applyQuaternion(Mt.setFromEuler(a));
		}
		applyAxisAngle(a, t) {
			return this.applyQuaternion(Mt.setFromAxisAngle(a, t));
		}
		applyMatrix3(a) {
			const t = this.x, i = this.y, s = this.z, n = a.elements;
			return this.x = n[0] * t + n[3] * i + n[6] * s, this.y = n[1] * t + n[4] * i + n[7] * s, this.z = n[2] * t + n[5] * i + n[8] * s, this;
		}
		applyNormalMatrix(a) {
			return this.applyMatrix3(a).normalize();
		}
		applyMatrix4(a) {
			const t = this.x, i = this.y, s = this.z, n = a.elements, r = 1 / (n[3] * t + n[7] * i + n[11] * s + n[15]);
			return this.x = (n[0] * t + n[4] * i + n[8] * s + n[12]) * r, this.y = (n[1] * t + n[5] * i + n[9] * s + n[13]) * r, this.z = (n[2] * t + n[6] * i + n[10] * s + n[14]) * r, this;
		}
		applyQuaternion(a) {
			const t = this.x, i = this.y, s = this.z, n = a.x, r = a.y, d = a.z, c = a.w, h = 2 * (r * s - d * i), b = 2 * (d * t - n * s), l = 2 * (n * i - r * t);
			return this.x = t + c * h + r * l - d * b, this.y = i + c * b + d * h - n * l, this.z = s + c * l + n * b - r * h, this;
		}
		project(a) {
			return this.applyMatrix4(a.matrixWorldInverse).applyMatrix4(a.projectionMatrix);
		}
		unproject(a) {
			return this.applyMatrix4(a.projectionMatrixInverse).applyMatrix4(a.matrixWorld);
		}
		transformDirection(a) {
			const t = this.x, i = this.y, s = this.z, n = a.elements;
			return this.x = n[0] * t + n[4] * i + n[8] * s, this.y = n[1] * t + n[5] * i + n[9] * s, this.z = n[2] * t + n[6] * i + n[10] * s, this.normalize();
		}
		divide(a) {
			return this.x /= a.x, this.y /= a.y, this.z /= a.z, this;
		}
		divideScalar(a) {
			return this.multiplyScalar(1 / a);
		}
		min(a) {
			return this.x = Math.min(this.x, a.x), this.y = Math.min(this.y, a.y), this.z = Math.min(this.z, a.z), this;
		}
		max(a) {
			return this.x = Math.max(this.x, a.x), this.y = Math.max(this.y, a.y), this.z = Math.max(this.z, a.z), this;
		}
		clamp(a, t) {
			return this.x = E(this.x, a.x, t.x), this.y = E(this.y, a.y, t.y), this.z = E(this.z, a.z, t.z), this;
		}
		clampScalar(a, t) {
			return this.x = E(this.x, a, t), this.y = E(this.y, a, t), this.z = E(this.z, a, t), this;
		}
		clampLength(a, t) {
			const i = this.length();
			return this.divideScalar(i || 1).multiplyScalar(E(i, a, t));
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
		dot(a) {
			return this.x * a.x + this.y * a.y + this.z * a.z;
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
		setLength(a) {
			return this.normalize().multiplyScalar(a);
		}
		lerp(a, t) {
			return this.x += (a.x - this.x) * t, this.y += (a.y - this.y) * t, this.z += (a.z - this.z) * t, this;
		}
		lerpVectors(a, t, i) {
			return this.x = a.x + (t.x - a.x) * i, this.y = a.y + (t.y - a.y) * i, this.z = a.z + (t.z - a.z) * i, this;
		}
		cross(a) {
			return this.crossVectors(this, a);
		}
		crossVectors(a, t) {
			const i = a.x, s = a.y, n = a.z, r = t.x, d = t.y, c = t.z;
			return this.x = s * c - n * d, this.y = n * r - i * c, this.z = i * d - s * r, this;
		}
		projectOnVector(a) {
			const t = a.lengthSq();
			if (t === 0) return this.set(0, 0, 0);
			const i = a.dot(this) / t;
			return this.copy(a).multiplyScalar(i);
		}
		projectOnPlane(a) {
			return Ja.copy(this).projectOnVector(a), this.sub(Ja);
		}
		reflect(a) {
			return this.sub(Ja.copy(a).multiplyScalar(2 * this.dot(a)));
		}
		angleTo(a) {
			const t = Math.sqrt(this.lengthSq() * a.lengthSq());
			if (t === 0) return Math.PI / 2;
			const i = this.dot(a) / t;
			return Math.acos(E(i, -1, 1));
		}
		distanceTo(a) {
			return Math.sqrt(this.distanceToSquared(a));
		}
		distanceToSquared(a) {
			const t = this.x - a.x, i = this.y - a.y, s = this.z - a.z;
			return t * t + i * i + s * s;
		}
		manhattanDistanceTo(a) {
			return Math.abs(this.x - a.x) + Math.abs(this.y - a.y) + Math.abs(this.z - a.z);
		}
		setFromSpherical(a) {
			return this.setFromSphericalCoords(a.radius, a.phi, a.theta);
		}
		setFromSphericalCoords(a, t, i) {
			const s = Math.sin(t) * a;
			return this.x = s * Math.sin(i), this.y = Math.cos(t) * a, this.z = s * Math.cos(i), this;
		}
		setFromCylindrical(a) {
			return this.setFromCylindricalCoords(a.radius, a.theta, a.y);
		}
		setFromCylindricalCoords(a, t, i) {
			return this.x = a * Math.sin(t), this.y = i, this.z = a * Math.cos(t), this;
		}
		setFromMatrixPosition(a) {
			const t = a.elements;
			return this.x = t[12], this.y = t[13], this.z = t[14], this;
		}
		setFromMatrixScale(a) {
			const t = this.setFromMatrixColumn(a, 0).length(), i = this.setFromMatrixColumn(a, 1).length(), s = this.setFromMatrixColumn(a, 2).length();
			return this.x = t, this.y = i, this.z = s, this;
		}
		setFromMatrixColumn(a, t) {
			return this.fromArray(a.elements, t * 4);
		}
		setFromMatrix3Column(a, t) {
			return this.fromArray(a.elements, t * 3);
		}
		setFromEuler(a) {
			return this.x = a._x, this.y = a._y, this.z = a._z, this;
		}
		setFromColor(a) {
			return this.x = a.r, this.y = a.g, this.z = a.b, this;
		}
		equals(a) {
			return a.x === this.x && a.y === this.y && a.z === this.z;
		}
		fromArray(a, t = 0) {
			return this.x = a[t], this.y = a[t + 1], this.z = a[t + 2], this;
		}
		toArray(a = [], t = 0) {
			return a[t] = this.x, a[t + 1] = this.y, a[t + 2] = this.z, a;
		}
		fromBufferAttribute(a, t) {
			return this.x = a.getX(t), this.y = a.getY(t), this.z = a.getZ(t), this;
		}
		random() {
			return this.x = Math.random(), this.y = Math.random(), this.z = Math.random(), this;
		}
		randomDirection() {
			const a = Math.random() * Math.PI * 2, t = Math.random() * 2 - 1, i = Math.sqrt(1 - t * t);
			return this.x = i * Math.cos(a), this.y = t, this.z = i * Math.sin(a), this;
		}
		*[Symbol.iterator]() {
			yield this.x, yield this.y, yield this.z;
		}
	};
	const Ja = new S(), Mt = new ca();
	var ba = class Ot {
		constructor(a, t, i, s, n, r, d, c, h) {
			Ot.prototype.isMatrix3 = !0, this.elements = [
				1,
				0,
				0,
				0,
				1,
				0,
				0,
				0,
				1
			], a !== void 0 && this.set(a, t, i, s, n, r, d, c, h);
		}
		set(a, t, i, s, n, r, d, c, h) {
			const b = this.elements;
			return b[0] = a, b[1] = s, b[2] = d, b[3] = t, b[4] = n, b[5] = c, b[6] = i, b[7] = r, b[8] = h, this;
		}
		identity() {
			return this.set(1, 0, 0, 0, 1, 0, 0, 0, 1), this;
		}
		copy(a) {
			const t = this.elements, i = a.elements;
			return t[0] = i[0], t[1] = i[1], t[2] = i[2], t[3] = i[3], t[4] = i[4], t[5] = i[5], t[6] = i[6], t[7] = i[7], t[8] = i[8], this;
		}
		extractBasis(a, t, i) {
			return a.setFromMatrix3Column(this, 0), t.setFromMatrix3Column(this, 1), i.setFromMatrix3Column(this, 2), this;
		}
		setFromMatrix4(a) {
			const t = a.elements;
			return this.set(t[0], t[4], t[8], t[1], t[5], t[9], t[2], t[6], t[10]), this;
		}
		multiply(a) {
			return this.multiplyMatrices(this, a);
		}
		premultiply(a) {
			return this.multiplyMatrices(a, this);
		}
		multiplyMatrices(a, t) {
			const i = a.elements, s = t.elements, n = this.elements, r = i[0], d = i[3], c = i[6], h = i[1], b = i[4], l = i[7], f = i[2], u = i[5], y = i[8], x = s[0], j = s[3], p = s[6], o = s[1], g = s[4], m = s[7], k = s[2], I = s[5], M = s[8];
			return n[0] = r * x + d * o + c * k, n[3] = r * j + d * g + c * I, n[6] = r * p + d * m + c * M, n[1] = h * x + b * o + l * k, n[4] = h * j + b * g + l * I, n[7] = h * p + b * m + l * M, n[2] = f * x + u * o + y * k, n[5] = f * j + u * g + y * I, n[8] = f * p + u * m + y * M, this;
		}
		multiplyScalar(a) {
			const t = this.elements;
			return t[0] *= a, t[3] *= a, t[6] *= a, t[1] *= a, t[4] *= a, t[7] *= a, t[2] *= a, t[5] *= a, t[8] *= a, this;
		}
		determinant() {
			const a = this.elements, t = a[0], i = a[1], s = a[2], n = a[3], r = a[4], d = a[5], c = a[6], h = a[7], b = a[8];
			return t * r * b - t * d * h - i * n * b + i * d * c + s * n * h - s * r * c;
		}
		invert() {
			const a = this.elements, t = a[0], i = a[1], s = a[2], n = a[3], r = a[4], d = a[5], c = a[6], h = a[7], b = a[8], l = b * r - d * h, f = d * c - b * n, u = h * n - r * c, y = t * l + i * f + s * u;
			if (y === 0) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0);
			const x = 1 / y;
			return a[0] = l * x, a[1] = (s * h - b * i) * x, a[2] = (d * i - s * r) * x, a[3] = f * x, a[4] = (b * t - s * c) * x, a[5] = (s * n - d * t) * x, a[6] = u * x, a[7] = (i * c - h * t) * x, a[8] = (r * t - i * n) * x, this;
		}
		transpose() {
			let a;
			const t = this.elements;
			return a = t[1], t[1] = t[3], t[3] = a, a = t[2], t[2] = t[6], t[6] = a, a = t[5], t[5] = t[7], t[7] = a, this;
		}
		getNormalMatrix(a) {
			return this.setFromMatrix4(a).invert().transpose();
		}
		transposeIntoArray(a) {
			const t = this.elements;
			return a[0] = t[0], a[1] = t[3], a[2] = t[6], a[3] = t[1], a[4] = t[4], a[5] = t[7], a[6] = t[2], a[7] = t[5], a[8] = t[8], this;
		}
		setUvTransform(a, t, i, s, n, r, d) {
			const c = Math.cos(n), h = Math.sin(n);
			return this.set(i * c, i * h, -i * (c * r + h * d) + r + a, -s * h, s * c, -s * (-h * r + c * d) + d + t, 0, 0, 1), this;
		}
		scale(a, t) {
			return this.premultiply(Pa.makeScale(a, t)), this;
		}
		rotate(a) {
			return this.premultiply(Pa.makeRotation(-a)), this;
		}
		translate(a, t) {
			return this.premultiply(Pa.makeTranslation(a, t)), this;
		}
		makeTranslation(a, t) {
			return a.isVector2 ? this.set(1, 0, a.x, 0, 1, a.y, 0, 0, 1) : this.set(1, 0, a, 0, 1, t, 0, 0, 1), this;
		}
		makeRotation(a) {
			const t = Math.cos(a), i = Math.sin(a);
			return this.set(t, -i, 0, i, t, 0, 0, 0, 1), this;
		}
		makeScale(a, t) {
			return this.set(a, 0, 0, 0, t, 0, 0, 0, 1), this;
		}
		equals(a) {
			const t = this.elements, i = a.elements;
			for (let s = 0; s < 9; s++) if (t[s] !== i[s]) return !1;
			return !0;
		}
		fromArray(a, t = 0) {
			for (let i = 0; i < 9; i++) this.elements[i] = a[i + t];
			return this;
		}
		toArray(a = [], t = 0) {
			const i = this.elements;
			return a[t] = i[0], a[t + 1] = i[1], a[t + 2] = i[2], a[t + 3] = i[3], a[t + 4] = i[4], a[t + 5] = i[5], a[t + 6] = i[6], a[t + 7] = i[7], a[t + 8] = i[8], a;
		}
		clone() {
			return new this.constructor().fromArray(this.elements);
		}
	};
	const Pa = new ba(), kt = new ba().set(.4123908, .3575843, .1804808, .212639, .7151687, .0721923, .0193308, .1191948, .9505322), It = new ba().set(3.2409699, -1.5373832, -.4986108, -.9692436, 1.8759675, .0415551, .0556301, -.203977, 1.0569715);
	function Lt() {
		const e = {
			enabled: !0,
			workingColorSpace: lt,
			spaces: {},
			convert: function(s, n, r) {
				return this.enabled === !1 || n === r || !n || !r || (this.spaces[n].transfer === "srgb" && (s.r = $(s.r), s.g = $(s.g), s.b = $(s.b)), this.spaces[n].primaries !== this.spaces[r].primaries && (s.applyMatrix3(this.spaces[n].toXYZ), s.applyMatrix3(this.spaces[r].fromXYZ)), this.spaces[r].transfer === "srgb" && (s.r = oa(s.r), s.g = oa(s.g), s.b = oa(s.b))), s;
			},
			workingToColorSpace: function(s, n) {
				return this.convert(s, this.workingColorSpace, n);
			},
			colorSpaceToWorking: function(s, n) {
				return this.convert(s, n, this.workingColorSpace);
			},
			getPrimaries: function(s) {
				return this.spaces[s].primaries;
			},
			getTransfer: function(s) {
				return s === "" ? ft : this.spaces[s].transfer;
			},
			getToneMappingMode: function(s) {
				return this.spaces[s].outputColorSpaceConfig.toneMappingMode || "standard";
			},
			getLuminanceCoefficients: function(s, n = this.workingColorSpace) {
				return s.fromArray(this.spaces[n].luminanceCoefficients);
			},
			define: function(s) {
				Object.assign(this.spaces, s);
			},
			_getMatrix: function(s, n, r) {
				return s.copy(this.spaces[n].toXYZ).multiply(this.spaces[r].fromXYZ);
			},
			_getDrawingBufferColorSpace: function(s) {
				return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace;
			},
			_getUnpackColorSpace: function(s = this.workingColorSpace) {
				return this.spaces[s].workingColorSpaceConfig.unpackColorSpace;
			},
			fromWorkingColorSpace: function(s, n) {
				return pt("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."), e.workingToColorSpace(s, n);
			},
			toWorkingColorSpace: function(s, n) {
				return pt("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."), e.colorSpaceToWorking(s, n);
			}
		}, a = [
			.64,
			.33,
			.3,
			.6,
			.15,
			.06
		], t = [
			.2126,
			.7152,
			.0722
		], i = [.3127, .329];
		return e.define({
			[lt]: {
				primaries: a,
				whitePoint: i,
				transfer: ft,
				toXYZ: kt,
				fromXYZ: It,
				luminanceCoefficients: t,
				workingColorSpaceConfig: { unpackColorSpace: G },
				outputColorSpaceConfig: { drawingBufferColorSpace: G }
			},
			[G]: {
				primaries: a,
				whitePoint: i,
				transfer: Pt,
				toXYZ: kt,
				fromXYZ: It,
				luminanceCoefficients: t,
				outputColorSpaceConfig: { drawingBufferColorSpace: G }
			}
		}), e;
	}
	const P = Lt();
	function $(e) {
		return e < .04045 ? e * .0773993808 : Math.pow(e * .9478672986 + .0521327014, 2.4);
	}
	function oa(e) {
		return e < .0031308 ? e * 12.92 : 1.055 * Math.pow(e, .41666) - .055;
	}
	let la;
	var Gt = class {
		static getDataURL(e, a = "image/png") {
			if (/^data:/i.test(e.src) || typeof HTMLCanvasElement > "u") return e.src;
			let t;
			if (e instanceof HTMLCanvasElement) t = e;
			else {
				la === void 0 && (la = gt("canvas")), la.width = e.width, la.height = e.height;
				const i = la.getContext("2d");
				e instanceof ImageData ? i.putImageData(e, 0, 0) : i.drawImage(e, 0, 0, e.width, e.height), t = la;
			}
			return t.toDataURL(a);
		}
		static sRGBToLinear(e) {
			if (typeof HTMLImageElement < "u" && e instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && e instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && e instanceof ImageBitmap) {
				const a = gt("canvas");
				a.width = e.width, a.height = e.height;
				const t = a.getContext("2d");
				t.drawImage(e, 0, 0, e.width, e.height);
				const i = t.getImageData(0, 0, e.width, e.height), s = i.data;
				for (let n = 0; n < s.length; n++) s[n] = $(s[n] / 255) * 255;
				return t.putImageData(i, 0, 0), a;
			} else if (e.data) {
				const a = e.data.slice(0);
				for (let t = 0; t < a.length; t++) a instanceof Uint8Array || a instanceof Uint8ClampedArray ? a[t] = Math.floor($(a[t] / 255) * 255) : a[t] = $(a[t]);
				return {
					data: a,
					width: e.width,
					height: e.height
				};
			} else return W("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."), e;
		}
	};
	let Zt = 0;
	var Qt = class {
		constructor(e = null) {
			this.isSource = !0, Object.defineProperty(this, "id", { value: Zt++ }), this.uuid = Da(), this.data = e, this.dataReady = !0, this.version = 0;
		}
		getSize(e) {
			const a = this.data;
			return typeof HTMLVideoElement < "u" && a instanceof HTMLVideoElement ? e.set(a.videoWidth, a.videoHeight, 0) : typeof VideoFrame < "u" && a instanceof VideoFrame ? e.set(a.displayHeight, a.displayWidth, 0) : a !== null ? e.set(a.width, a.height, a.depth || 0) : e.set(0, 0, 0), e;
		}
		set needsUpdate(e) {
			e === !0 && this.version++;
		}
		toJSON(e) {
			const a = e === void 0 || typeof e == "string";
			if (!a && e.images[this.uuid] !== void 0) return e.images[this.uuid];
			const t = {
				uuid: this.uuid,
				url: ""
			}, i = this.data;
			if (i !== null) {
				let s;
				if (Array.isArray(i)) {
					s = [];
					for (let n = 0, r = i.length; n < r; n++) i[n].isDataTexture ? s.push(qa(i[n].image)) : s.push(qa(i[n]));
				} else s = qa(i);
				t.url = s;
			}
			return a || (e.images[this.uuid] = t), t;
		}
	};
	function qa(e) {
		return typeof HTMLImageElement < "u" && e instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && e instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && e instanceof ImageBitmap ? Gt.getDataURL(e) : e.data ? {
			data: Array.from(e.data),
			width: e.width,
			height: e.height,
			type: e.data.constructor.name
		} : (W("Texture: Unable to serialize Texture."), {});
	}
	let $t = 0;
	const Ya = new S();
	var La = class Oa extends xt {
		constructor(a = Oa.DEFAULT_IMAGE, t = Oa.DEFAULT_MAPPING, i = va, s = va, n = Dt, r = Wt, d = Jt, c = Kt, h = Oa.DEFAULT_ANISOTROPY, b = "") {
			super(), this.isTexture = !0, Object.defineProperty(this, "id", { value: $t++ }), this.uuid = Da(), this.name = "", this.source = new Qt(a), this.mipmaps = [], this.mapping = t, this.channel = 0, this.wrapS = i, this.wrapT = s, this.magFilter = n, this.minFilter = r, this.anisotropy = h, this.format = d, this.internalFormat = null, this.type = c, this.offset = new Ka(0, 0), this.repeat = new Ka(1, 1), this.center = new Ka(0, 0), this.rotation = 0, this.matrixAutoUpdate = !0, this.matrix = new ba(), this.generateMipmaps = !0, this.premultiplyAlpha = !1, this.flipY = !0, this.unpackAlignment = 4, this.colorSpace = b, this.userData = {}, this.updateRanges = [], this.version = 0, this.onUpdate = null, this.renderTarget = null, this.isRenderTargetTexture = !1, this.isArrayTexture = !!(a && a.depth && a.depth > 1), this.pmremVersion = 0;
		}
		get width() {
			return this.source.getSize(Ya).x;
		}
		get height() {
			return this.source.getSize(Ya).y;
		}
		get depth() {
			return this.source.getSize(Ya).z;
		}
		get image() {
			return this.source.data;
		}
		set image(a = null) {
			this.source.data = a;
		}
		updateMatrix() {
			this.matrix.setUvTransform(this.offset.x, this.offset.y, this.repeat.x, this.repeat.y, this.rotation, this.center.x, this.center.y);
		}
		addUpdateRange(a, t) {
			this.updateRanges.push({
				start: a,
				count: t
			});
		}
		clearUpdateRanges() {
			this.updateRanges.length = 0;
		}
		clone() {
			return new this.constructor().copy(this);
		}
		copy(a) {
			return this.name = a.name, this.source = a.source, this.mipmaps = a.mipmaps.slice(0), this.mapping = a.mapping, this.channel = a.channel, this.wrapS = a.wrapS, this.wrapT = a.wrapT, this.magFilter = a.magFilter, this.minFilter = a.minFilter, this.anisotropy = a.anisotropy, this.format = a.format, this.internalFormat = a.internalFormat, this.type = a.type, this.offset.copy(a.offset), this.repeat.copy(a.repeat), this.center.copy(a.center), this.rotation = a.rotation, this.matrixAutoUpdate = a.matrixAutoUpdate, this.matrix.copy(a.matrix), this.generateMipmaps = a.generateMipmaps, this.premultiplyAlpha = a.premultiplyAlpha, this.flipY = a.flipY, this.unpackAlignment = a.unpackAlignment, this.colorSpace = a.colorSpace, this.renderTarget = a.renderTarget, this.isRenderTargetTexture = a.isRenderTargetTexture, this.isArrayTexture = a.isArrayTexture, this.userData = JSON.parse(JSON.stringify(a.userData)), this.needsUpdate = !0, this;
		}
		setValues(a) {
			for (const t in a) {
				const i = a[t];
				if (i === void 0) {
					W(`Texture.setValues(): parameter '${t}' has value of undefined.`);
					continue;
				}
				const s = this[t];
				if (s === void 0) {
					W(`Texture.setValues(): property '${t}' does not exist.`);
					continue;
				}
				s && i && s.isVector2 && i.isVector2 || s && i && s.isVector3 && i.isVector3 || s && i && s.isMatrix3 && i.isMatrix3 ? s.copy(i) : this[t] = i;
			}
		}
		toJSON(a) {
			const t = a === void 0 || typeof a == "string";
			if (!t && a.textures[this.uuid] !== void 0) return a.textures[this.uuid];
			const i = {
				metadata: {
					version: 4.7,
					type: "Texture",
					generator: "Texture.toJSON"
				},
				uuid: this.uuid,
				name: this.name,
				image: this.source.toJSON(a).uuid,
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
			return Object.keys(this.userData).length > 0 && (i.userData = this.userData), t || (a.textures[this.uuid] = i), i;
		}
		dispose() {
			this.dispatchEvent({ type: "dispose" });
		}
		transformUv(a) {
			if (this.mapping !== 300) return a;
			if (a.applyMatrix3(this.matrix), a.x < 0 || a.x > 1) switch (this.wrapS) {
				case rt:
					a.x = a.x - Math.floor(a.x);
					break;
				case va:
					a.x = a.x < 0 ? 0 : 1;
					break;
				case ht:
					Math.abs(Math.floor(a.x) % 2) === 1 ? a.x = Math.ceil(a.x) - a.x : a.x = a.x - Math.floor(a.x);
					break;
			}
			if (a.y < 0 || a.y > 1) switch (this.wrapT) {
				case rt:
					a.y = a.y - Math.floor(a.y);
					break;
				case va:
					a.y = a.y < 0 ? 0 : 1;
					break;
				case ht:
					Math.abs(Math.floor(a.y) % 2) === 1 ? a.y = Math.ceil(a.y) - a.y : a.y = a.y - Math.floor(a.y);
					break;
			}
			return this.flipY && (a.y = 1 - a.y), a;
		}
		set needsUpdate(a) {
			a === !0 && (this.version++, this.source.needsUpdate = !0);
		}
		set needsPMREMUpdate(a) {
			a === !0 && this.pmremVersion++;
		}
	};
	La.DEFAULT_IMAGE = null, La.DEFAULT_MAPPING = 300, La.DEFAULT_ANISOTROPY = 1;
	var ea = class st {
		constructor(a, t, i, s, n, r, d, c, h, b, l, f, u, y, x, j) {
			st.prototype.isMatrix4 = !0, this.elements = [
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
			], a !== void 0 && this.set(a, t, i, s, n, r, d, c, h, b, l, f, u, y, x, j);
		}
		set(a, t, i, s, n, r, d, c, h, b, l, f, u, y, x, j) {
			const p = this.elements;
			return p[0] = a, p[4] = t, p[8] = i, p[12] = s, p[1] = n, p[5] = r, p[9] = d, p[13] = c, p[2] = h, p[6] = b, p[10] = l, p[14] = f, p[3] = u, p[7] = y, p[11] = x, p[15] = j, this;
		}
		identity() {
			return this.set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this;
		}
		clone() {
			return new st().fromArray(this.elements);
		}
		copy(a) {
			const t = this.elements, i = a.elements;
			return t[0] = i[0], t[1] = i[1], t[2] = i[2], t[3] = i[3], t[4] = i[4], t[5] = i[5], t[6] = i[6], t[7] = i[7], t[8] = i[8], t[9] = i[9], t[10] = i[10], t[11] = i[11], t[12] = i[12], t[13] = i[13], t[14] = i[14], t[15] = i[15], this;
		}
		copyPosition(a) {
			const t = this.elements, i = a.elements;
			return t[12] = i[12], t[13] = i[13], t[14] = i[14], this;
		}
		setFromMatrix3(a) {
			const t = a.elements;
			return this.set(t[0], t[3], t[6], 0, t[1], t[4], t[7], 0, t[2], t[5], t[8], 0, 0, 0, 0, 1), this;
		}
		extractBasis(a, t, i) {
			return this.determinant() === 0 ? (a.set(1, 0, 0), t.set(0, 1, 0), i.set(0, 0, 1), this) : (a.setFromMatrixColumn(this, 0), t.setFromMatrixColumn(this, 1), i.setFromMatrixColumn(this, 2), this);
		}
		makeBasis(a, t, i) {
			return this.set(a.x, t.x, i.x, 0, a.y, t.y, i.y, 0, a.z, t.z, i.z, 0, 0, 0, 0, 1), this;
		}
		extractRotation(a) {
			if (a.determinant() === 0) return this.identity();
			const t = this.elements, i = a.elements, s = 1 / fa.setFromMatrixColumn(a, 0).length(), n = 1 / fa.setFromMatrixColumn(a, 1).length(), r = 1 / fa.setFromMatrixColumn(a, 2).length();
			return t[0] = i[0] * s, t[1] = i[1] * s, t[2] = i[2] * s, t[3] = 0, t[4] = i[4] * n, t[5] = i[5] * n, t[6] = i[6] * n, t[7] = 0, t[8] = i[8] * r, t[9] = i[9] * r, t[10] = i[10] * r, t[11] = 0, t[12] = 0, t[13] = 0, t[14] = 0, t[15] = 1, this;
		}
		makeRotationFromEuler(a) {
			const t = this.elements, i = a.x, s = a.y, n = a.z, r = Math.cos(i), d = Math.sin(i), c = Math.cos(s), h = Math.sin(s), b = Math.cos(n), l = Math.sin(n);
			if (a.order === "XYZ") {
				const f = r * b, u = r * l, y = d * b, x = d * l;
				t[0] = c * b, t[4] = -c * l, t[8] = h, t[1] = u + y * h, t[5] = f - x * h, t[9] = -d * c, t[2] = x - f * h, t[6] = y + u * h, t[10] = r * c;
			} else if (a.order === "YXZ") {
				const f = c * b, u = c * l, y = h * b, x = h * l;
				t[0] = f + x * d, t[4] = y * d - u, t[8] = r * h, t[1] = r * l, t[5] = r * b, t[9] = -d, t[2] = u * d - y, t[6] = x + f * d, t[10] = r * c;
			} else if (a.order === "ZXY") {
				const f = c * b, u = c * l, y = h * b, x = h * l;
				t[0] = f - x * d, t[4] = -r * l, t[8] = y + u * d, t[1] = u + y * d, t[5] = r * b, t[9] = x - f * d, t[2] = -r * h, t[6] = d, t[10] = r * c;
			} else if (a.order === "ZYX") {
				const f = r * b, u = r * l, y = d * b, x = d * l;
				t[0] = c * b, t[4] = y * h - u, t[8] = f * h + x, t[1] = c * l, t[5] = x * h + f, t[9] = u * h - y, t[2] = -h, t[6] = d * c, t[10] = r * c;
			} else if (a.order === "YZX") {
				const f = r * c, u = r * h, y = d * c, x = d * h;
				t[0] = c * b, t[4] = x - f * l, t[8] = y * l + u, t[1] = l, t[5] = r * b, t[9] = -d * b, t[2] = -h * b, t[6] = u * l + y, t[10] = f - x * l;
			} else if (a.order === "XZY") {
				const f = r * c, u = r * h, y = d * c, x = d * h;
				t[0] = c * b, t[4] = -l, t[8] = h * b, t[1] = f * l + x, t[5] = r * b, t[9] = u * l - y, t[2] = y * l - u, t[6] = d * b, t[10] = x * l + f;
			}
			return t[3] = 0, t[7] = 0, t[11] = 0, t[12] = 0, t[13] = 0, t[14] = 0, t[15] = 1, this;
		}
		makeRotationFromQuaternion(a) {
			return this.compose(ae, a, te);
		}
		lookAt(a, t, i) {
			const s = this.elements;
			return K.subVectors(a, t), K.lengthSq() === 0 && (K.z = 1), K.normalize(), ia.crossVectors(i, K), ia.lengthSq() === 0 && (Math.abs(i.z) === 1 ? K.x += 1e-4 : K.z += 1e-4, K.normalize(), ia.crossVectors(i, K)), ia.normalize(), Sa.crossVectors(K, ia), s[0] = ia.x, s[4] = Sa.x, s[8] = K.x, s[1] = ia.y, s[5] = Sa.y, s[9] = K.y, s[2] = ia.z, s[6] = Sa.z, s[10] = K.z, this;
		}
		multiply(a) {
			return this.multiplyMatrices(this, a);
		}
		premultiply(a) {
			return this.multiplyMatrices(a, this);
		}
		multiplyMatrices(a, t) {
			const i = a.elements, s = t.elements, n = this.elements, r = i[0], d = i[4], c = i[8], h = i[12], b = i[1], l = i[5], f = i[9], u = i[13], y = i[2], x = i[6], j = i[10], p = i[14], o = i[3], g = i[7], m = i[11], k = i[15], I = s[0], M = s[4], H = s[8], v = s[12], z = s[1], w = s[5], N = s[9], U = s[13], C = s[2], A = s[6], R = s[10], F = s[14], B = s[3], X = s[7], D = s[11], Q = s[15];
			return n[0] = r * I + d * z + c * C + h * B, n[4] = r * M + d * w + c * A + h * X, n[8] = r * H + d * N + c * R + h * D, n[12] = r * v + d * U + c * F + h * Q, n[1] = b * I + l * z + f * C + u * B, n[5] = b * M + l * w + f * A + u * X, n[9] = b * H + l * N + f * R + u * D, n[13] = b * v + l * U + f * F + u * Q, n[2] = y * I + x * z + j * C + p * B, n[6] = y * M + x * w + j * A + p * X, n[10] = y * H + x * N + j * R + p * D, n[14] = y * v + x * U + j * F + p * Q, n[3] = o * I + g * z + m * C + k * B, n[7] = o * M + g * w + m * A + k * X, n[11] = o * H + g * N + m * R + k * D, n[15] = o * v + g * U + m * F + k * Q, this;
		}
		multiplyScalar(a) {
			const t = this.elements;
			return t[0] *= a, t[4] *= a, t[8] *= a, t[12] *= a, t[1] *= a, t[5] *= a, t[9] *= a, t[13] *= a, t[2] *= a, t[6] *= a, t[10] *= a, t[14] *= a, t[3] *= a, t[7] *= a, t[11] *= a, t[15] *= a, this;
		}
		determinant() {
			const a = this.elements, t = a[0], i = a[4], s = a[8], n = a[12], r = a[1], d = a[5], c = a[9], h = a[13], b = a[2], l = a[6], f = a[10], u = a[14], y = a[3], x = a[7], j = a[11], p = a[15], o = c * u - h * f, g = d * u - h * l, m = d * f - c * l, k = r * u - h * b, I = r * f - c * b, M = r * l - d * b;
			return t * (x * o - j * g + p * m) - i * (y * o - j * k + p * I) + s * (y * g - x * k + p * M) - n * (y * m - x * I + j * M);
		}
		transpose() {
			const a = this.elements;
			let t;
			return t = a[1], a[1] = a[4], a[4] = t, t = a[2], a[2] = a[8], a[8] = t, t = a[6], a[6] = a[9], a[9] = t, t = a[3], a[3] = a[12], a[12] = t, t = a[7], a[7] = a[13], a[13] = t, t = a[11], a[11] = a[14], a[14] = t, this;
		}
		setPosition(a, t, i) {
			const s = this.elements;
			return a.isVector3 ? (s[12] = a.x, s[13] = a.y, s[14] = a.z) : (s[12] = a, s[13] = t, s[14] = i), this;
		}
		invert() {
			const a = this.elements, t = a[0], i = a[1], s = a[2], n = a[3], r = a[4], d = a[5], c = a[6], h = a[7], b = a[8], l = a[9], f = a[10], u = a[11], y = a[12], x = a[13], j = a[14], p = a[15], o = t * d - i * r, g = t * c - s * r, m = t * h - n * r, k = i * c - s * d, I = i * h - n * d, M = s * h - n * c, H = b * x - l * y, v = b * j - f * y, z = b * p - u * y, w = l * j - f * x, N = l * p - u * x, U = f * p - u * j, C = o * U - g * N + m * w + k * z - I * v + M * H;
			if (C === 0) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
			const A = 1 / C;
			return a[0] = (d * U - c * N + h * w) * A, a[1] = (s * N - i * U - n * w) * A, a[2] = (x * M - j * I + p * k) * A, a[3] = (f * I - l * M - u * k) * A, a[4] = (c * z - r * U - h * v) * A, a[5] = (t * U - s * z + n * v) * A, a[6] = (j * m - y * M - p * g) * A, a[7] = (b * M - f * m + u * g) * A, a[8] = (r * N - d * z + h * H) * A, a[9] = (i * z - t * N - n * H) * A, a[10] = (y * I - x * m + p * o) * A, a[11] = (l * m - b * I - u * o) * A, a[12] = (d * v - r * w - c * H) * A, a[13] = (t * w - i * v + s * H) * A, a[14] = (x * g - y * k - j * o) * A, a[15] = (b * k - l * g + f * o) * A, this;
		}
		scale(a) {
			const t = this.elements, i = a.x, s = a.y, n = a.z;
			return t[0] *= i, t[4] *= s, t[8] *= n, t[1] *= i, t[5] *= s, t[9] *= n, t[2] *= i, t[6] *= s, t[10] *= n, t[3] *= i, t[7] *= s, t[11] *= n, this;
		}
		getMaxScaleOnAxis() {
			const a = this.elements, t = a[0] * a[0] + a[1] * a[1] + a[2] * a[2], i = a[4] * a[4] + a[5] * a[5] + a[6] * a[6], s = a[8] * a[8] + a[9] * a[9] + a[10] * a[10];
			return Math.sqrt(Math.max(t, i, s));
		}
		makeTranslation(a, t, i) {
			return a.isVector3 ? this.set(1, 0, 0, a.x, 0, 1, 0, a.y, 0, 0, 1, a.z, 0, 0, 0, 1) : this.set(1, 0, 0, a, 0, 1, 0, t, 0, 0, 1, i, 0, 0, 0, 1), this;
		}
		makeRotationX(a) {
			const t = Math.cos(a), i = Math.sin(a);
			return this.set(1, 0, 0, 0, 0, t, -i, 0, 0, i, t, 0, 0, 0, 0, 1), this;
		}
		makeRotationY(a) {
			const t = Math.cos(a), i = Math.sin(a);
			return this.set(t, 0, i, 0, 0, 1, 0, 0, -i, 0, t, 0, 0, 0, 0, 1), this;
		}
		makeRotationZ(a) {
			const t = Math.cos(a), i = Math.sin(a);
			return this.set(t, -i, 0, 0, i, t, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this;
		}
		makeRotationAxis(a, t) {
			const i = Math.cos(t), s = Math.sin(t), n = 1 - i, r = a.x, d = a.y, c = a.z, h = n * r, b = n * d;
			return this.set(h * r + i, h * d - s * c, h * c + s * d, 0, h * d + s * c, b * d + i, b * c - s * r, 0, h * c - s * d, b * c + s * r, n * c * c + i, 0, 0, 0, 0, 1), this;
		}
		makeScale(a, t, i) {
			return this.set(a, 0, 0, 0, 0, t, 0, 0, 0, 0, i, 0, 0, 0, 0, 1), this;
		}
		makeShear(a, t, i, s, n, r) {
			return this.set(1, i, n, 0, a, 1, r, 0, t, s, 1, 0, 0, 0, 0, 1), this;
		}
		compose(a, t, i) {
			const s = this.elements, n = t._x, r = t._y, d = t._z, c = t._w, h = n + n, b = r + r, l = d + d, f = n * h, u = n * b, y = n * l, x = r * b, j = r * l, p = d * l, o = c * h, g = c * b, m = c * l, k = i.x, I = i.y, M = i.z;
			return s[0] = (1 - (x + p)) * k, s[1] = (u + m) * k, s[2] = (y - g) * k, s[3] = 0, s[4] = (u - m) * I, s[5] = (1 - (f + p)) * I, s[6] = (j + o) * I, s[7] = 0, s[8] = (y + g) * M, s[9] = (j - o) * M, s[10] = (1 - (f + x)) * M, s[11] = 0, s[12] = a.x, s[13] = a.y, s[14] = a.z, s[15] = 1, this;
		}
		decompose(a, t, i) {
			const s = this.elements;
			a.x = s[12], a.y = s[13], a.z = s[14];
			const n = this.determinant();
			if (n === 0) return i.set(1, 1, 1), t.identity(), this;
			let r = fa.set(s[0], s[1], s[2]).length();
			const d = fa.set(s[4], s[5], s[6]).length(), c = fa.set(s[8], s[9], s[10]).length();
			n < 0 && (r = -r), q.copy(this);
			const h = 1 / r, b = 1 / d, l = 1 / c;
			return q.elements[0] *= h, q.elements[1] *= h, q.elements[2] *= h, q.elements[4] *= b, q.elements[5] *= b, q.elements[6] *= b, q.elements[8] *= l, q.elements[9] *= l, q.elements[10] *= l, t.setFromRotationMatrix(q), i.x = r, i.y = d, i.z = c, this;
		}
		makePerspective(a, t, i, s, n, r, d = ut, c = !1) {
			const h = this.elements, b = 2 * n / (t - a), l = 2 * n / (i - s), f = (t + a) / (t - a), u = (i + s) / (i - s);
			let y, x;
			if (c) y = n / (r - n), x = r * n / (r - n);
			else if (d === 2e3) y = -(r + n) / (r - n), x = -2 * r * n / (r - n);
			else if (d === 2001) y = -r / (r - n), x = -r * n / (r - n);
			else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: " + d);
			return h[0] = b, h[4] = 0, h[8] = f, h[12] = 0, h[1] = 0, h[5] = l, h[9] = u, h[13] = 0, h[2] = 0, h[6] = 0, h[10] = y, h[14] = x, h[3] = 0, h[7] = 0, h[11] = -1, h[15] = 0, this;
		}
		makeOrthographic(a, t, i, s, n, r, d = ut, c = !1) {
			const h = this.elements, b = 2 / (t - a), l = 2 / (i - s), f = -(t + a) / (t - a), u = -(i + s) / (i - s);
			let y, x;
			if (c) y = 1 / (r - n), x = r / (r - n);
			else if (d === 2e3) y = -2 / (r - n), x = -(r + n) / (r - n);
			else if (d === 2001) y = -1 / (r - n), x = -n / (r - n);
			else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: " + d);
			return h[0] = b, h[4] = 0, h[8] = 0, h[12] = f, h[1] = 0, h[5] = l, h[9] = 0, h[13] = u, h[2] = 0, h[6] = 0, h[10] = y, h[14] = x, h[3] = 0, h[7] = 0, h[11] = 0, h[15] = 1, this;
		}
		equals(a) {
			const t = this.elements, i = a.elements;
			for (let s = 0; s < 16; s++) if (t[s] !== i[s]) return !1;
			return !0;
		}
		fromArray(a, t = 0) {
			for (let i = 0; i < 16; i++) this.elements[i] = a[i + t];
			return this;
		}
		toArray(a = [], t = 0) {
			const i = this.elements;
			return a[t] = i[0], a[t + 1] = i[1], a[t + 2] = i[2], a[t + 3] = i[3], a[t + 4] = i[4], a[t + 5] = i[5], a[t + 6] = i[6], a[t + 7] = i[7], a[t + 8] = i[8], a[t + 9] = i[9], a[t + 10] = i[10], a[t + 11] = i[11], a[t + 12] = i[12], a[t + 13] = i[13], a[t + 14] = i[14], a[t + 15] = i[15], a;
		}
	};
	const fa = new S(), q = new ea(), ae = new S(0, 0, 0), te = new S(1, 1, 1), ia = new S(), Sa = new S(), K = new S(), jt = new ea(), wt = new ca();
	var At = class Vt {
		constructor(a = 0, t = 0, i = 0, s = Vt.DEFAULT_ORDER) {
			this.isEuler = !0, this._x = a, this._y = t, this._z = i, this._order = s;
		}
		get x() {
			return this._x;
		}
		set x(a) {
			this._x = a, this._onChangeCallback();
		}
		get y() {
			return this._y;
		}
		set y(a) {
			this._y = a, this._onChangeCallback();
		}
		get z() {
			return this._z;
		}
		set z(a) {
			this._z = a, this._onChangeCallback();
		}
		get order() {
			return this._order;
		}
		set order(a) {
			this._order = a, this._onChangeCallback();
		}
		set(a, t, i, s = this._order) {
			return this._x = a, this._y = t, this._z = i, this._order = s, this._onChangeCallback(), this;
		}
		clone() {
			return new this.constructor(this._x, this._y, this._z, this._order);
		}
		copy(a) {
			return this._x = a._x, this._y = a._y, this._z = a._z, this._order = a._order, this._onChangeCallback(), this;
		}
		setFromRotationMatrix(a, t = this._order, i = !0) {
			const s = a.elements, n = s[0], r = s[4], d = s[8], c = s[1], h = s[5], b = s[9], l = s[2], f = s[6], u = s[10];
			switch (t) {
				case "XYZ":
					this._y = Math.asin(E(d, -1, 1)), Math.abs(d) < .9999999 ? (this._x = Math.atan2(-b, u), this._z = Math.atan2(-r, n)) : (this._x = Math.atan2(f, h), this._z = 0);
					break;
				case "YXZ":
					this._x = Math.asin(-E(b, -1, 1)), Math.abs(b) < .9999999 ? (this._y = Math.atan2(d, u), this._z = Math.atan2(c, h)) : (this._y = Math.atan2(-l, n), this._z = 0);
					break;
				case "ZXY":
					this._x = Math.asin(E(f, -1, 1)), Math.abs(f) < .9999999 ? (this._y = Math.atan2(-l, u), this._z = Math.atan2(-r, h)) : (this._y = 0, this._z = Math.atan2(c, n));
					break;
				case "ZYX":
					this._y = Math.asin(-E(l, -1, 1)), Math.abs(l) < .9999999 ? (this._x = Math.atan2(f, u), this._z = Math.atan2(c, n)) : (this._x = 0, this._z = Math.atan2(-r, h));
					break;
				case "YZX":
					this._z = Math.asin(E(c, -1, 1)), Math.abs(c) < .9999999 ? (this._x = Math.atan2(-b, h), this._y = Math.atan2(-l, n)) : (this._x = 0, this._y = Math.atan2(d, u));
					break;
				case "XZY":
					this._z = Math.asin(-E(r, -1, 1)), Math.abs(r) < .9999999 ? (this._x = Math.atan2(f, h), this._y = Math.atan2(d, n)) : (this._x = Math.atan2(-b, u), this._y = 0);
					break;
				default: W("Euler: .setFromRotationMatrix() encountered an unknown order: " + t);
			}
			return this._order = t, i === !0 && this._onChangeCallback(), this;
		}
		setFromQuaternion(a, t, i) {
			return jt.makeRotationFromQuaternion(a), this.setFromRotationMatrix(jt, t, i);
		}
		setFromVector3(a, t = this._order) {
			return this.set(a.x, a.y, a.z, t);
		}
		reorder(a) {
			return wt.setFromEuler(this), this.setFromQuaternion(wt, a);
		}
		equals(a) {
			return a._x === this._x && a._y === this._y && a._z === this._z && a._order === this._order;
		}
		fromArray(a) {
			return this._x = a[0], this._y = a[1], this._z = a[2], a[3] !== void 0 && (this._order = a[3]), this._onChangeCallback(), this;
		}
		toArray(a = [], t = 0) {
			return a[t] = this._x, a[t + 1] = this._y, a[t + 2] = this._z, a[t + 3] = this._order, a;
		}
		_onChange(a) {
			return this._onChangeCallback = a, this;
		}
		_onChangeCallback() {}
		*[Symbol.iterator]() {
			yield this._x, yield this._y, yield this._z, yield this._order;
		}
	};
	At.DEFAULT_ORDER = "XYZ";
	var ee = class {
		constructor() {
			this.mask = 1;
		}
		set(e) {
			this.mask = (1 << e | 0) >>> 0;
		}
		enable(e) {
			this.mask |= 1 << e | 0;
		}
		enableAll() {
			this.mask = -1;
		}
		toggle(e) {
			this.mask ^= 1 << e | 0;
		}
		disable(e) {
			this.mask &= ~(1 << e | 0);
		}
		disableAll() {
			this.mask = 0;
		}
		test(e) {
			return (this.mask & e.mask) !== 0;
		}
		isEnabled(e) {
			return (this.mask & (1 << e | 0)) !== 0;
		}
	};
	let ie = 0;
	const Nt = new S(), ua = new ca(), aa = new ea(), Ua = new S(), Ma = new S(), se = new S(), ne = new ca(), vt = new S(1, 0, 0), Ht = new S(0, 1, 0), zt = new S(0, 0, 1), St = { type: "added" }, re = { type: "removed" }, ga = {
		type: "childadded",
		child: null
	}, Ga = {
		type: "childremoved",
		child: null
	};
	var Za = class Va extends xt {
		constructor() {
			super(), this.isObject3D = !0, Object.defineProperty(this, "id", { value: ie++ }), this.uuid = Da(), this.name = "", this.type = "Object3D", this.parent = null, this.children = [], this.up = Va.DEFAULT_UP.clone();
			const a = new S(), t = new At(), i = new ca(), s = new S(1, 1, 1);
			function n() {
				i.setFromEuler(t, !1);
			}
			function r() {
				t.setFromQuaternion(i, void 0, !1);
			}
			t._onChange(n), i._onChange(r), Object.defineProperties(this, {
				position: {
					configurable: !0,
					enumerable: !0,
					value: a
				},
				rotation: {
					configurable: !0,
					enumerable: !0,
					value: t
				},
				quaternion: {
					configurable: !0,
					enumerable: !0,
					value: i
				},
				scale: {
					configurable: !0,
					enumerable: !0,
					value: s
				},
				modelViewMatrix: { value: new ea() },
				normalMatrix: { value: new ba() }
			}), this.matrix = new ea(), this.matrixWorld = new ea(), this.matrixAutoUpdate = Va.DEFAULT_MATRIX_AUTO_UPDATE, this.matrixWorldAutoUpdate = Va.DEFAULT_MATRIX_WORLD_AUTO_UPDATE, this.matrixWorldNeedsUpdate = !1, this.layers = new ee(), this.visible = !0, this.castShadow = !1, this.receiveShadow = !1, this.frustumCulled = !0, this.renderOrder = 0, this.animations = [], this.customDepthMaterial = void 0, this.customDistanceMaterial = void 0, this.static = !1, this.userData = {}, this.pivot = null;
		}
		onBeforeShadow() {}
		onAfterShadow() {}
		onBeforeRender() {}
		onAfterRender() {}
		applyMatrix4(a) {
			this.matrixAutoUpdate && this.updateMatrix(), this.matrix.premultiply(a), this.matrix.decompose(this.position, this.quaternion, this.scale);
		}
		applyQuaternion(a) {
			return this.quaternion.premultiply(a), this;
		}
		setRotationFromAxisAngle(a, t) {
			this.quaternion.setFromAxisAngle(a, t);
		}
		setRotationFromEuler(a) {
			this.quaternion.setFromEuler(a, !0);
		}
		setRotationFromMatrix(a) {
			this.quaternion.setFromRotationMatrix(a);
		}
		setRotationFromQuaternion(a) {
			this.quaternion.copy(a);
		}
		rotateOnAxis(a, t) {
			return ua.setFromAxisAngle(a, t), this.quaternion.multiply(ua), this;
		}
		rotateOnWorldAxis(a, t) {
			return ua.setFromAxisAngle(a, t), this.quaternion.premultiply(ua), this;
		}
		rotateX(a) {
			return this.rotateOnAxis(vt, a);
		}
		rotateY(a) {
			return this.rotateOnAxis(Ht, a);
		}
		rotateZ(a) {
			return this.rotateOnAxis(zt, a);
		}
		translateOnAxis(a, t) {
			return Nt.copy(a).applyQuaternion(this.quaternion), this.position.add(Nt.multiplyScalar(t)), this;
		}
		translateX(a) {
			return this.translateOnAxis(vt, a);
		}
		translateY(a) {
			return this.translateOnAxis(Ht, a);
		}
		translateZ(a) {
			return this.translateOnAxis(zt, a);
		}
		localToWorld(a) {
			return this.updateWorldMatrix(!0, !1), a.applyMatrix4(this.matrixWorld);
		}
		worldToLocal(a) {
			return this.updateWorldMatrix(!0, !1), a.applyMatrix4(aa.copy(this.matrixWorld).invert());
		}
		lookAt(a, t, i) {
			a.isVector3 ? Ua.copy(a) : Ua.set(a, t, i);
			const s = this.parent;
			this.updateWorldMatrix(!0, !1), Ma.setFromMatrixPosition(this.matrixWorld), this.isCamera || this.isLight ? aa.lookAt(Ma, Ua, this.up) : aa.lookAt(Ua, Ma, this.up), this.quaternion.setFromRotationMatrix(aa), s && (aa.extractRotation(s.matrixWorld), ua.setFromRotationMatrix(aa), this.quaternion.premultiply(ua.invert()));
		}
		add(a) {
			if (arguments.length > 1) {
				for (let t = 0; t < arguments.length; t++) this.add(arguments[t]);
				return this;
			}
			return a === this ? (O("Object3D.add: object can't be added as a child of itself.", a), this) : (a && a.isObject3D ? (a.removeFromParent(), a.parent = this, this.children.push(a), a.dispatchEvent(St), ga.child = a, this.dispatchEvent(ga), ga.child = null) : O("Object3D.add: object not an instance of THREE.Object3D.", a), this);
		}
		remove(a) {
			if (arguments.length > 1) {
				for (let i = 0; i < arguments.length; i++) this.remove(arguments[i]);
				return this;
			}
			const t = this.children.indexOf(a);
			return t !== -1 && (a.parent = null, this.children.splice(t, 1), a.dispatchEvent(re), Ga.child = a, this.dispatchEvent(Ga), Ga.child = null), this;
		}
		removeFromParent() {
			const a = this.parent;
			return a !== null && a.remove(this), this;
		}
		clear() {
			return this.remove(...this.children);
		}
		attach(a) {
			return this.updateWorldMatrix(!0, !1), aa.copy(this.matrixWorld).invert(), a.parent !== null && (a.parent.updateWorldMatrix(!0, !1), aa.multiply(a.parent.matrixWorld)), a.applyMatrix4(aa), a.removeFromParent(), a.parent = this, this.children.push(a), a.updateWorldMatrix(!1, !0), a.dispatchEvent(St), ga.child = a, this.dispatchEvent(ga), ga.child = null, this;
		}
		getObjectById(a) {
			return this.getObjectByProperty("id", a);
		}
		getObjectByName(a) {
			return this.getObjectByProperty("name", a);
		}
		getObjectByProperty(a, t) {
			if (this[a] === t) return this;
			for (let i = 0, s = this.children.length; i < s; i++) {
				const n = this.children[i].getObjectByProperty(a, t);
				if (n !== void 0) return n;
			}
		}
		getObjectsByProperty(a, t, i = []) {
			this[a] === t && i.push(this);
			const s = this.children;
			for (let n = 0, r = s.length; n < r; n++) s[n].getObjectsByProperty(a, t, i);
			return i;
		}
		getWorldPosition(a) {
			return this.updateWorldMatrix(!0, !1), a.setFromMatrixPosition(this.matrixWorld);
		}
		getWorldQuaternion(a) {
			return this.updateWorldMatrix(!0, !1), this.matrixWorld.decompose(Ma, a, se), a;
		}
		getWorldScale(a) {
			return this.updateWorldMatrix(!0, !1), this.matrixWorld.decompose(Ma, ne, a), a;
		}
		getWorldDirection(a) {
			this.updateWorldMatrix(!0, !1);
			const t = this.matrixWorld.elements;
			return a.set(t[8], t[9], t[10]).normalize();
		}
		raycast() {}
		traverse(a) {
			a(this);
			const t = this.children;
			for (let i = 0, s = t.length; i < s; i++) t[i].traverse(a);
		}
		traverseVisible(a) {
			if (this.visible === !1) return;
			a(this);
			const t = this.children;
			for (let i = 0, s = t.length; i < s; i++) t[i].traverseVisible(a);
		}
		traverseAncestors(a) {
			const t = this.parent;
			t !== null && (a(t), t.traverseAncestors(a));
		}
		updateMatrix() {
			this.matrix.compose(this.position, this.quaternion, this.scale);
			const a = this.pivot;
			if (a !== null) {
				const t = a.x, i = a.y, s = a.z, n = this.matrix.elements;
				n[12] += t - n[0] * t - n[4] * i - n[8] * s, n[13] += i - n[1] * t - n[5] * i - n[9] * s, n[14] += s - n[2] * t - n[6] * i - n[10] * s;
			}
			this.matrixWorldNeedsUpdate = !0;
		}
		updateMatrixWorld(a) {
			this.matrixAutoUpdate && this.updateMatrix(), (this.matrixWorldNeedsUpdate || a) && (this.matrixWorldAutoUpdate === !0 && (this.parent === null ? this.matrixWorld.copy(this.matrix) : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)), this.matrixWorldNeedsUpdate = !1, a = !0);
			const t = this.children;
			for (let i = 0, s = t.length; i < s; i++) t[i].updateMatrixWorld(a);
		}
		updateWorldMatrix(a, t) {
			const i = this.parent;
			if (a === !0 && i !== null && i.updateWorldMatrix(!0, !1), this.matrixAutoUpdate && this.updateMatrix(), this.matrixWorldAutoUpdate === !0 && (this.parent === null ? this.matrixWorld.copy(this.matrix) : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)), t === !0) {
				const s = this.children;
				for (let n = 0, r = s.length; n < r; n++) s[n].updateWorldMatrix(!1, !0);
			}
		}
		toJSON(a) {
			const t = a === void 0 || typeof a == "string", i = {};
			t && (a = {
				geometries: {},
				materials: {},
				textures: {},
				images: {},
				shapes: {},
				skeletons: {},
				animations: {},
				nodes: {}
			}, i.metadata = {
				version: 4.7,
				type: "Object",
				generator: "Object3D.toJSON"
			});
			const s = {};
			s.uuid = this.uuid, s.type = this.type, this.name !== "" && (s.name = this.name), this.castShadow === !0 && (s.castShadow = !0), this.receiveShadow === !0 && (s.receiveShadow = !0), this.visible === !1 && (s.visible = !1), this.frustumCulled === !1 && (s.frustumCulled = !1), this.renderOrder !== 0 && (s.renderOrder = this.renderOrder), this.static !== !1 && (s.static = this.static), Object.keys(this.userData).length > 0 && (s.userData = this.userData), s.layers = this.layers.mask, s.matrix = this.matrix.toArray(), s.up = this.up.toArray(), this.pivot !== null && (s.pivot = this.pivot.toArray()), this.matrixAutoUpdate === !1 && (s.matrixAutoUpdate = !1), this.morphTargetDictionary !== void 0 && (s.morphTargetDictionary = Object.assign({}, this.morphTargetDictionary)), this.morphTargetInfluences !== void 0 && (s.morphTargetInfluences = this.morphTargetInfluences.slice()), this.isInstancedMesh && (s.type = "InstancedMesh", s.count = this.count, s.instanceMatrix = this.instanceMatrix.toJSON(), this.instanceColor !== null && (s.instanceColor = this.instanceColor.toJSON())), this.isBatchedMesh && (s.type = "BatchedMesh", s.perObjectFrustumCulled = this.perObjectFrustumCulled, s.sortObjects = this.sortObjects, s.drawRanges = this._drawRanges, s.reservedRanges = this._reservedRanges, s.geometryInfo = this._geometryInfo.map((d) => ({
				...d,
				boundingBox: d.boundingBox ? d.boundingBox.toJSON() : void 0,
				boundingSphere: d.boundingSphere ? d.boundingSphere.toJSON() : void 0
			})), s.instanceInfo = this._instanceInfo.map((d) => ({ ...d })), s.availableInstanceIds = this._availableInstanceIds.slice(), s.availableGeometryIds = this._availableGeometryIds.slice(), s.nextIndexStart = this._nextIndexStart, s.nextVertexStart = this._nextVertexStart, s.geometryCount = this._geometryCount, s.maxInstanceCount = this._maxInstanceCount, s.maxVertexCount = this._maxVertexCount, s.maxIndexCount = this._maxIndexCount, s.geometryInitialized = this._geometryInitialized, s.matricesTexture = this._matricesTexture.toJSON(a), s.indirectTexture = this._indirectTexture.toJSON(a), this._colorsTexture !== null && (s.colorsTexture = this._colorsTexture.toJSON(a)), this.boundingSphere !== null && (s.boundingSphere = this.boundingSphere.toJSON()), this.boundingBox !== null && (s.boundingBox = this.boundingBox.toJSON()));
			function n(d, c) {
				return d[c.uuid] === void 0 && (d[c.uuid] = c.toJSON(a)), c.uuid;
			}
			if (this.isScene) this.background && (this.background.isColor ? s.background = this.background.toJSON() : this.background.isTexture && (s.background = this.background.toJSON(a).uuid)), this.environment && this.environment.isTexture && this.environment.isRenderTargetTexture !== !0 && (s.environment = this.environment.toJSON(a).uuid);
			else if (this.isMesh || this.isLine || this.isPoints) {
				s.geometry = n(a.geometries, this.geometry);
				const d = this.geometry.parameters;
				if (d !== void 0 && d.shapes !== void 0) {
					const c = d.shapes;
					if (Array.isArray(c)) for (let h = 0, b = c.length; h < b; h++) {
						const l = c[h];
						n(a.shapes, l);
					}
					else n(a.shapes, c);
				}
			}
			if (this.isSkinnedMesh && (s.bindMode = this.bindMode, s.bindMatrix = this.bindMatrix.toArray(), this.skeleton !== void 0 && (n(a.skeletons, this.skeleton), s.skeleton = this.skeleton.uuid)), this.material !== void 0) if (Array.isArray(this.material)) {
				const d = [];
				for (let c = 0, h = this.material.length; c < h; c++) d.push(n(a.materials, this.material[c]));
				s.material = d;
			} else s.material = n(a.materials, this.material);
			if (this.children.length > 0) {
				s.children = [];
				for (let d = 0; d < this.children.length; d++) s.children.push(this.children[d].toJSON(a).object);
			}
			if (this.animations.length > 0) {
				s.animations = [];
				for (let d = 0; d < this.animations.length; d++) {
					const c = this.animations[d];
					s.animations.push(n(a.animations, c));
				}
			}
			if (t) {
				const d = r(a.geometries), c = r(a.materials), h = r(a.textures), b = r(a.images), l = r(a.shapes), f = r(a.skeletons), u = r(a.animations), y = r(a.nodes);
				d.length > 0 && (i.geometries = d), c.length > 0 && (i.materials = c), h.length > 0 && (i.textures = h), b.length > 0 && (i.images = b), l.length > 0 && (i.shapes = l), f.length > 0 && (i.skeletons = f), u.length > 0 && (i.animations = u), y.length > 0 && (i.nodes = y);
			}
			return i.object = s, i;
			function r(d) {
				const c = [];
				for (const h in d) {
					const b = d[h];
					delete b.metadata, c.push(b);
				}
				return c;
			}
		}
		clone(a) {
			return new this.constructor().copy(this, a);
		}
		copy(a, t = !0) {
			if (this.name = a.name, this.up.copy(a.up), this.position.copy(a.position), this.rotation.order = a.rotation.order, this.quaternion.copy(a.quaternion), this.scale.copy(a.scale), a.pivot !== null && (this.pivot = a.pivot.clone()), this.matrix.copy(a.matrix), this.matrixWorld.copy(a.matrixWorld), this.matrixAutoUpdate = a.matrixAutoUpdate, this.matrixWorldAutoUpdate = a.matrixWorldAutoUpdate, this.matrixWorldNeedsUpdate = a.matrixWorldNeedsUpdate, this.layers.mask = a.layers.mask, this.visible = a.visible, this.castShadow = a.castShadow, this.receiveShadow = a.receiveShadow, this.frustumCulled = a.frustumCulled, this.renderOrder = a.renderOrder, this.static = a.static, this.animations = a.animations.slice(), this.userData = JSON.parse(JSON.stringify(a.userData)), t === !0) for (let i = 0; i < a.children.length; i++) {
				const s = a.children[i];
				this.add(s.clone());
			}
			return this;
		}
	};
	Za.DEFAULT_UP = new S(0, 1, 0), Za.DEFAULT_MATRIX_AUTO_UPDATE = !0, Za.DEFAULT_MATRIX_WORLD_AUTO_UPDATE = !0;
	const Ut = {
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
	}, sa = {
		h: 0,
		s: 0,
		l: 0
	}, Ca = {
		h: 0,
		s: 0,
		l: 0
	};
	function Qa(e, a, t) {
		return t < 0 && (t += 1), t > 1 && (t -= 1), t < 1 / 6 ? e + (a - e) * 6 * t : t < 1 / 2 ? a : t < 2 / 3 ? e + (a - e) * 6 * (2 / 3 - t) : e;
	}
	var Ct = class {
		constructor(e, a, t) {
			return this.isColor = !0, this.r = 1, this.g = 1, this.b = 1, this.set(e, a, t);
		}
		set(e, a, t) {
			if (a === void 0 && t === void 0) {
				const i = e;
				i && i.isColor ? this.copy(i) : typeof i == "number" ? this.setHex(i) : typeof i == "string" && this.setStyle(i);
			} else this.setRGB(e, a, t);
			return this;
		}
		setScalar(e) {
			return this.r = e, this.g = e, this.b = e, this;
		}
		setHex(e, a = G) {
			return e = Math.floor(e), this.r = (e >> 16 & 255) / 255, this.g = (e >> 8 & 255) / 255, this.b = (e & 255) / 255, P.colorSpaceToWorking(this, a), this;
		}
		setRGB(e, a, t, i = P.workingColorSpace) {
			return this.r = e, this.g = a, this.b = t, P.colorSpaceToWorking(this, i), this;
		}
		setHSL(e, a, t, i = P.workingColorSpace) {
			if (e = Yt(e, 1), a = E(a, 0, 1), t = E(t, 0, 1), a === 0) this.r = this.g = this.b = t;
			else {
				const s = t <= .5 ? t * (1 + a) : t + a - t * a, n = 2 * t - s;
				this.r = Qa(n, s, e + 1 / 3), this.g = Qa(n, s, e), this.b = Qa(n, s, e - 1 / 3);
			}
			return P.colorSpaceToWorking(this, i), this;
		}
		setStyle(e, a = G) {
			function t(s) {
				s !== void 0 && parseFloat(s) < 1 && W("Color: Alpha component of " + e + " will be ignored.");
			}
			let i;
			if (i = /^(\w+)\(([^\)]*)\)/.exec(e)) {
				let s;
				const n = i[1], r = i[2];
				switch (n) {
					case "rgb":
					case "rgba":
						if (s = /^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(r)) return t(s[4]), this.setRGB(Math.min(255, parseInt(s[1], 10)) / 255, Math.min(255, parseInt(s[2], 10)) / 255, Math.min(255, parseInt(s[3], 10)) / 255, a);
						if (s = /^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(r)) return t(s[4]), this.setRGB(Math.min(100, parseInt(s[1], 10)) / 100, Math.min(100, parseInt(s[2], 10)) / 100, Math.min(100, parseInt(s[3], 10)) / 100, a);
						break;
					case "hsl":
					case "hsla":
						if (s = /^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(r)) return t(s[4]), this.setHSL(parseFloat(s[1]) / 360, parseFloat(s[2]) / 100, parseFloat(s[3]) / 100, a);
						break;
					default: W("Color: Unknown color model " + e);
				}
			} else if (i = /^\#([A-Fa-f\d]+)$/.exec(e)) {
				const s = i[1], n = s.length;
				if (n === 3) return this.setRGB(parseInt(s.charAt(0), 16) / 15, parseInt(s.charAt(1), 16) / 15, parseInt(s.charAt(2), 16) / 15, a);
				if (n === 6) return this.setHex(parseInt(s, 16), a);
				W("Color: Invalid hex color " + e);
			} else if (e && e.length > 0) return this.setColorName(e, a);
			return this;
		}
		setColorName(e, a = G) {
			const t = Ut[e.toLowerCase()];
			return t !== void 0 ? this.setHex(t, a) : W("Color: Unknown color " + e), this;
		}
		clone() {
			return new this.constructor(this.r, this.g, this.b);
		}
		copy(e) {
			return this.r = e.r, this.g = e.g, this.b = e.b, this;
		}
		copySRGBToLinear(e) {
			return this.r = $(e.r), this.g = $(e.g), this.b = $(e.b), this;
		}
		copyLinearToSRGB(e) {
			return this.r = oa(e.r), this.g = oa(e.g), this.b = oa(e.b), this;
		}
		convertSRGBToLinear() {
			return this.copySRGBToLinear(this), this;
		}
		convertLinearToSRGB() {
			return this.copyLinearToSRGB(this), this;
		}
		getHex(e = G) {
			return P.workingToColorSpace(_.copy(this), e), Math.round(E(_.r * 255, 0, 255)) * 65536 + Math.round(E(_.g * 255, 0, 255)) * 256 + Math.round(E(_.b * 255, 0, 255));
		}
		getHexString(e = G) {
			return ("000000" + this.getHex(e).toString(16)).slice(-6);
		}
		getHSL(e, a = P.workingColorSpace) {
			P.workingToColorSpace(_.copy(this), a);
			const t = _.r, i = _.g, s = _.b, n = Math.max(t, i, s), r = Math.min(t, i, s);
			let d, c;
			const h = (r + n) / 2;
			if (r === n) d = 0, c = 0;
			else {
				const b = n - r;
				switch (c = h <= .5 ? b / (n + r) : b / (2 - n - r), n) {
					case t:
						d = (i - s) / b + (i < s ? 6 : 0);
						break;
					case i:
						d = (s - t) / b + 2;
						break;
					case s:
						d = (t - i) / b + 4;
						break;
				}
				d /= 6;
			}
			return e.h = d, e.s = c, e.l = h, e;
		}
		getRGB(e, a = P.workingColorSpace) {
			return P.workingToColorSpace(_.copy(this), a), e.r = _.r, e.g = _.g, e.b = _.b, e;
		}
		getStyle(e = G) {
			P.workingToColorSpace(_.copy(this), e);
			const a = _.r, t = _.g, i = _.b;
			return e !== "srgb" ? `color(${e} ${a.toFixed(3)} ${t.toFixed(3)} ${i.toFixed(3)})` : `rgb(${Math.round(a * 255)},${Math.round(t * 255)},${Math.round(i * 255)})`;
		}
		offsetHSL(e, a, t) {
			return this.getHSL(sa), this.setHSL(sa.h + e, sa.s + a, sa.l + t);
		}
		add(e) {
			return this.r += e.r, this.g += e.g, this.b += e.b, this;
		}
		addColors(e, a) {
			return this.r = e.r + a.r, this.g = e.g + a.g, this.b = e.b + a.b, this;
		}
		addScalar(e) {
			return this.r += e, this.g += e, this.b += e, this;
		}
		sub(e) {
			return this.r = Math.max(0, this.r - e.r), this.g = Math.max(0, this.g - e.g), this.b = Math.max(0, this.b - e.b), this;
		}
		multiply(e) {
			return this.r *= e.r, this.g *= e.g, this.b *= e.b, this;
		}
		multiplyScalar(e) {
			return this.r *= e, this.g *= e, this.b *= e, this;
		}
		lerp(e, a) {
			return this.r += (e.r - this.r) * a, this.g += (e.g - this.g) * a, this.b += (e.b - this.b) * a, this;
		}
		lerpColors(e, a, t) {
			return this.r = e.r + (a.r - e.r) * t, this.g = e.g + (a.g - e.g) * t, this.b = e.b + (a.b - e.b) * t, this;
		}
		lerpHSL(e, a) {
			this.getHSL(sa), e.getHSL(Ca);
			const t = Wa(sa.h, Ca.h, a), i = Wa(sa.s, Ca.s, a), s = Wa(sa.l, Ca.l, a);
			return this.setHSL(t, i, s), this;
		}
		setFromVector3(e) {
			return this.r = e.x, this.g = e.y, this.b = e.z, this;
		}
		applyMatrix3(e) {
			const a = this.r, t = this.g, i = this.b, s = e.elements;
			return this.r = s[0] * a + s[3] * t + s[6] * i, this.g = s[1] * a + s[4] * t + s[7] * i, this.b = s[2] * a + s[5] * t + s[8] * i, this;
		}
		equals(e) {
			return e.r === this.r && e.g === this.g && e.b === this.b;
		}
		fromArray(e, a = 0) {
			return this.r = e[a], this.g = e[a + 1], this.b = e[a + 2], this;
		}
		toArray(e = [], a = 0) {
			return e[a] = this.r, e[a + 1] = this.g, e[a + 2] = this.b, e;
		}
		fromBufferAttribute(e, a) {
			return this.r = e.getX(a), this.g = e.getY(a), this.b = e.getZ(a), this;
		}
		toJSON() {
			return this.getHex();
		}
		*[Symbol.iterator]() {
			yield this.r, yield this.g, yield this.b;
		}
	};
	const _ = new Ct();
	Ct.NAMES = Ut;
	var $a = class {
		constructor(e = new S(Infinity, Infinity, Infinity), a = new S(-Infinity, -Infinity, -Infinity)) {
			this.isBox3 = !0, this.min = e, this.max = a;
		}
		set(e, a) {
			return this.min.copy(e), this.max.copy(a), this;
		}
		setFromArray(e) {
			this.makeEmpty();
			for (let a = 0, t = e.length; a < t; a += 3) this.expandByPoint(Y.fromArray(e, a));
			return this;
		}
		setFromBufferAttribute(e) {
			this.makeEmpty();
			for (let a = 0, t = e.count; a < t; a++) this.expandByPoint(Y.fromBufferAttribute(e, a));
			return this;
		}
		setFromPoints(e) {
			this.makeEmpty();
			for (let a = 0, t = e.length; a < t; a++) this.expandByPoint(e[a]);
			return this;
		}
		setFromCenterAndSize(e, a) {
			const t = Y.copy(a).multiplyScalar(.5);
			return this.min.copy(e).sub(t), this.max.copy(e).add(t), this;
		}
		setFromObject(e, a = !1) {
			return this.makeEmpty(), this.expandByObject(e, a);
		}
		clone() {
			return new this.constructor().copy(this);
		}
		copy(e) {
			return this.min.copy(e.min), this.max.copy(e.max), this;
		}
		makeEmpty() {
			return this.min.x = this.min.y = this.min.z = Infinity, this.max.x = this.max.y = this.max.z = -Infinity, this;
		}
		isEmpty() {
			return this.max.x < this.min.x || this.max.y < this.min.y || this.max.z < this.min.z;
		}
		getCenter(e) {
			return this.isEmpty() ? e.set(0, 0, 0) : e.addVectors(this.min, this.max).multiplyScalar(.5);
		}
		getSize(e) {
			return this.isEmpty() ? e.set(0, 0, 0) : e.subVectors(this.max, this.min);
		}
		expandByPoint(e) {
			return this.min.min(e), this.max.max(e), this;
		}
		expandByVector(e) {
			return this.min.sub(e), this.max.add(e), this;
		}
		expandByScalar(e) {
			return this.min.addScalar(-e), this.max.addScalar(e), this;
		}
		expandByObject(e, a = !1) {
			e.updateWorldMatrix(!1, !1);
			const t = e.geometry;
			if (t !== void 0) {
				const s = t.getAttribute("position");
				if (a === !0 && s !== void 0 && e.isInstancedMesh !== !0) for (let n = 0, r = s.count; n < r; n++) e.isMesh === !0 ? e.getVertexPosition(n, Y) : Y.fromBufferAttribute(s, n), Y.applyMatrix4(e.matrixWorld), this.expandByPoint(Y);
				else e.boundingBox !== void 0 ? (e.boundingBox === null && e.computeBoundingBox(), Ea.copy(e.boundingBox)) : (t.boundingBox === null && t.computeBoundingBox(), Ea.copy(t.boundingBox)), Ea.applyMatrix4(e.matrixWorld), this.union(Ea);
			}
			const i = e.children;
			for (let s = 0, n = i.length; s < n; s++) this.expandByObject(i[s], a);
			return this;
		}
		containsPoint(e) {
			return e.x >= this.min.x && e.x <= this.max.x && e.y >= this.min.y && e.y <= this.max.y && e.z >= this.min.z && e.z <= this.max.z;
		}
		containsBox(e) {
			return this.min.x <= e.min.x && e.max.x <= this.max.x && this.min.y <= e.min.y && e.max.y <= this.max.y && this.min.z <= e.min.z && e.max.z <= this.max.z;
		}
		getParameter(e, a) {
			return a.set((e.x - this.min.x) / (this.max.x - this.min.x), (e.y - this.min.y) / (this.max.y - this.min.y), (e.z - this.min.z) / (this.max.z - this.min.z));
		}
		intersectsBox(e) {
			return e.max.x >= this.min.x && e.min.x <= this.max.x && e.max.y >= this.min.y && e.min.y <= this.max.y && e.max.z >= this.min.z && e.min.z <= this.max.z;
		}
		intersectsSphere(e) {
			return this.clampPoint(e.center, Y), Y.distanceToSquared(e.center) <= e.radius * e.radius;
		}
		intersectsPlane(e) {
			let a, t;
			return e.normal.x > 0 ? (a = e.normal.x * this.min.x, t = e.normal.x * this.max.x) : (a = e.normal.x * this.max.x, t = e.normal.x * this.min.x), e.normal.y > 0 ? (a += e.normal.y * this.min.y, t += e.normal.y * this.max.y) : (a += e.normal.y * this.max.y, t += e.normal.y * this.min.y), e.normal.z > 0 ? (a += e.normal.z * this.min.z, t += e.normal.z * this.max.z) : (a += e.normal.z * this.max.z, t += e.normal.z * this.min.z), a <= -e.constant && t >= -e.constant;
		}
		intersectsTriangle(e) {
			if (this.isEmpty()) return !1;
			this.getCenter(ka), Ra.subVectors(this.max, ka), ma.subVectors(e.a, ka), ya.subVectors(e.b, ka), pa.subVectors(e.c, ka), na.subVectors(ya, ma), ra.subVectors(pa, ya), ha.subVectors(ma, pa);
			let a = [
				0,
				-na.z,
				na.y,
				0,
				-ra.z,
				ra.y,
				0,
				-ha.z,
				ha.y,
				na.z,
				0,
				-na.x,
				ra.z,
				0,
				-ra.x,
				ha.z,
				0,
				-ha.x,
				-na.y,
				na.x,
				0,
				-ra.y,
				ra.x,
				0,
				-ha.y,
				ha.x,
				0
			];
			return !at(a, ma, ya, pa, Ra) || (a = [
				1,
				0,
				0,
				0,
				1,
				0,
				0,
				0,
				1
			], !at(a, ma, ya, pa, Ra)) ? !1 : (Fa.crossVectors(na, ra), a = [
				Fa.x,
				Fa.y,
				Fa.z
			], at(a, ma, ya, pa, Ra));
		}
		clampPoint(e, a) {
			return a.copy(e).clamp(this.min, this.max);
		}
		distanceToPoint(e) {
			return this.clampPoint(e, Y).distanceTo(e);
		}
		getBoundingSphere(e) {
			return this.isEmpty() ? e.makeEmpty() : (this.getCenter(e.center), e.radius = this.getSize(Y).length() * .5), e;
		}
		intersect(e) {
			return this.min.max(e.min), this.max.min(e.max), this.isEmpty() && this.makeEmpty(), this;
		}
		union(e) {
			return this.min.min(e.min), this.max.max(e.max), this;
		}
		applyMatrix4(e) {
			return this.isEmpty() ? this : (ta[0].set(this.min.x, this.min.y, this.min.z).applyMatrix4(e), ta[1].set(this.min.x, this.min.y, this.max.z).applyMatrix4(e), ta[2].set(this.min.x, this.max.y, this.min.z).applyMatrix4(e), ta[3].set(this.min.x, this.max.y, this.max.z).applyMatrix4(e), ta[4].set(this.max.x, this.min.y, this.min.z).applyMatrix4(e), ta[5].set(this.max.x, this.min.y, this.max.z).applyMatrix4(e), ta[6].set(this.max.x, this.max.y, this.min.z).applyMatrix4(e), ta[7].set(this.max.x, this.max.y, this.max.z).applyMatrix4(e), this.setFromPoints(ta), this);
		}
		translate(e) {
			return this.min.add(e), this.max.add(e), this;
		}
		equals(e) {
			return e.min.equals(this.min) && e.max.equals(this.max);
		}
		toJSON() {
			return {
				min: this.min.toArray(),
				max: this.max.toArray()
			};
		}
		fromJSON(e) {
			return this.min.fromArray(e.min), this.max.fromArray(e.max), this;
		}
	};
	const ta = [
		new S(),
		new S(),
		new S(),
		new S(),
		new S(),
		new S(),
		new S(),
		new S()
	], Y = new S(), Ea = new $a(), ma = new S(), ya = new S(), pa = new S(), na = new S(), ra = new S(), ha = new S(), ka = new S(), Ra = new S(), Fa = new S(), da = new S();
	function at(e, a, t, i, s) {
		for (let n = 0, r = e.length - 3; n <= r; n += 3) {
			da.fromArray(e, n);
			const d = s.x * Math.abs(da.x) + s.y * Math.abs(da.y) + s.z * Math.abs(da.z), c = a.dot(da), h = t.dot(da), b = i.dot(da);
			if (Math.max(-Math.max(c, h, b), Math.min(c, h, b)) > d) return !1;
		}
		return !0;
	}
	const he = new $a(), Ia = new S(), tt = new S();
	var de = class {
		constructor(e = new S(), a = -1) {
			this.isSphere = !0, this.center = e, this.radius = a;
		}
		set(e, a) {
			return this.center.copy(e), this.radius = a, this;
		}
		setFromPoints(e, a) {
			const t = this.center;
			a !== void 0 ? t.copy(a) : he.setFromPoints(e).getCenter(t);
			let i = 0;
			for (let s = 0, n = e.length; s < n; s++) i = Math.max(i, t.distanceToSquared(e[s]));
			return this.radius = Math.sqrt(i), this;
		}
		copy(e) {
			return this.center.copy(e.center), this.radius = e.radius, this;
		}
		isEmpty() {
			return this.radius < 0;
		}
		makeEmpty() {
			return this.center.set(0, 0, 0), this.radius = -1, this;
		}
		containsPoint(e) {
			return e.distanceToSquared(this.center) <= this.radius * this.radius;
		}
		distanceToPoint(e) {
			return e.distanceTo(this.center) - this.radius;
		}
		intersectsSphere(e) {
			const a = this.radius + e.radius;
			return e.center.distanceToSquared(this.center) <= a * a;
		}
		intersectsBox(e) {
			return e.intersectsSphere(this);
		}
		intersectsPlane(e) {
			return Math.abs(e.distanceToPoint(this.center)) <= this.radius;
		}
		clampPoint(e, a) {
			const t = this.center.distanceToSquared(e);
			return a.copy(e), t > this.radius * this.radius && (a.sub(this.center).normalize(), a.multiplyScalar(this.radius).add(this.center)), a;
		}
		getBoundingBox(e) {
			return this.isEmpty() ? (e.makeEmpty(), e) : (e.set(this.center, this.center), e.expandByScalar(this.radius), e);
		}
		applyMatrix4(e) {
			return this.center.applyMatrix4(e), this.radius = this.radius * e.getMaxScaleOnAxis(), this;
		}
		translate(e) {
			return this.center.add(e), this;
		}
		expandByPoint(e) {
			if (this.isEmpty()) return this.center.copy(e), this.radius = 0, this;
			Ia.subVectors(e, this.center);
			const a = Ia.lengthSq();
			if (a > this.radius * this.radius) {
				const t = Math.sqrt(a), i = (t - this.radius) * .5;
				this.center.addScaledVector(Ia, i / t), this.radius += i;
			}
			return this;
		}
		union(e) {
			return e.isEmpty() ? this : this.isEmpty() ? (this.copy(e), this) : (this.center.equals(e.center) === !0 ? this.radius = Math.max(this.radius, e.radius) : (tt.subVectors(e.center, this.center).setLength(e.radius), this.expandByPoint(Ia.copy(e.center).add(tt)), this.expandByPoint(Ia.copy(e.center).sub(tt))), this);
		}
		equals(e) {
			return e.center.equals(this.center) && e.radius === this.radius;
		}
		clone() {
			return new this.constructor().copy(this);
		}
		toJSON() {
			return {
				radius: this.radius,
				center: this.center.toArray()
			};
		}
		fromJSON(e) {
			return this.radius = e.radius, this.center.fromArray(e.center), this;
		}
	};
	function Ta(e, a) {
		return !e || e.constructor === a ? e : typeof a.BYTES_PER_ELEMENT == "number" ? new a(e) : Array.prototype.slice.call(e);
	}
	var ja = class {
		constructor(e, a, t, i) {
			this.parameterPositions = e, this._cachedIndex = 0, this.resultBuffer = i !== void 0 ? i : new a.constructor(t), this.sampleValues = a, this.valueSize = t, this.settings = null, this.DefaultSettings_ = {};
		}
		evaluate(e) {
			const a = this.parameterPositions;
			let t = this._cachedIndex, i = a[t], s = a[t - 1];
			e: {
				a: {
					let n;
					t: {
						i: if (!(e < i)) {
							for (let r = t + 2;;) {
								if (i === void 0) {
									if (e < s) break i;
									return t = a.length, this._cachedIndex = t, this.copySampleValue_(t - 1);
								}
								if (t === r) break;
								if (s = i, i = a[++t], e < i) break a;
							}
							n = a.length;
							break t;
						}
						if (!(e >= s)) {
							const r = a[1];
							e < r && (t = 2, s = r);
							for (let d = t - 2;;) {
								if (s === void 0) return this._cachedIndex = 0, this.copySampleValue_(0);
								if (t === d) break;
								if (i = s, s = a[--t - 1], e >= s) break a;
							}
							n = t, t = 0;
							break t;
						}
						break e;
					}
					for (; t < n;) {
						const r = t + n >>> 1;
						e < a[r] ? n = r : t = r + 1;
					}
					if (i = a[t], s = a[t - 1], s === void 0) return this._cachedIndex = 0, this.copySampleValue_(0);
					if (i === void 0) return t = a.length, this._cachedIndex = t, this.copySampleValue_(t - 1);
				}
				this._cachedIndex = t, this.intervalChanged_(t, s, i);
			}
			return this.interpolate_(t, s, e, i);
		}
		getSettings_() {
			return this.settings || this.DefaultSettings_;
		}
		copySampleValue_(e) {
			const a = this.resultBuffer, t = this.sampleValues, i = this.valueSize, s = e * i;
			for (let n = 0; n !== i; ++n) a[n] = t[s + n];
			return a;
		}
		interpolate_() {
			throw new Error("call to abstract method");
		}
		intervalChanged_() {}
	}, ce = class extends ja {
		constructor(e, a, t, i) {
			super(e, a, t, i), this._weightPrev = -0, this._offsetPrev = -0, this._weightNext = -0, this._offsetNext = -0, this.DefaultSettings_ = {
				endingStart: ct,
				endingEnd: ct
			};
		}
		intervalChanged_(e, a, t) {
			const i = this.parameterPositions;
			let s = e - 2, n = e + 1, r = i[s], d = i[n];
			if (r === void 0) switch (this.getSettings_().endingStart) {
				case bt:
					s = e, r = 2 * a - t;
					break;
				case ot:
					s = i.length - 2, r = a + i[s] - i[s + 1];
					break;
				default: s = e, r = t;
			}
			if (d === void 0) switch (this.getSettings_().endingEnd) {
				case bt:
					n = e, d = 2 * t - a;
					break;
				case ot:
					n = 1, d = t + i[1] - i[0];
					break;
				default: n = e - 1, d = a;
			}
			const c = (t - a) * .5, h = this.valueSize;
			this._weightPrev = c / (a - r), this._weightNext = c / (d - t), this._offsetPrev = s * h, this._offsetNext = n * h;
		}
		interpolate_(e, a, t, i) {
			const s = this.resultBuffer, n = this.sampleValues, r = this.valueSize, d = e * r, c = d - r, h = this._offsetPrev, b = this._offsetNext, l = this._weightPrev, f = this._weightNext, u = (t - a) / (i - a), y = u * u, x = y * u, j = -l * x + 2 * l * y - l * u, p = (1 + l) * x + (-1.5 - 2 * l) * y + (-.5 + l) * u + 1, o = (-1 - f) * x + (1.5 + f) * y + .5 * u, g = f * x - f * y;
			for (let m = 0; m !== r; ++m) s[m] = j * n[h + m] + p * n[c + m] + o * n[d + m] + g * n[b + m];
			return s;
		}
	}, be = class extends ja {
		constructor(e, a, t, i) {
			super(e, a, t, i);
		}
		interpolate_(e, a, t, i) {
			const s = this.resultBuffer, n = this.sampleValues, r = this.valueSize, d = e * r, c = d - r, h = (t - a) / (i - a), b = 1 - h;
			for (let l = 0; l !== r; ++l) s[l] = n[c + l] * b + n[d + l] * h;
			return s;
		}
	}, oe = class extends ja {
		constructor(e, a, t, i) {
			super(e, a, t, i);
		}
		interpolate_(e) {
			return this.copySampleValue_(e - 1);
		}
	}, le = class extends ja {
		interpolate_(e, a, t, i) {
			const s = this.resultBuffer, n = this.sampleValues, r = this.valueSize, d = e * r, c = d - r, h = this.settings || this.DefaultSettings_, b = h.inTangents, l = h.outTangents;
			if (!b || !l) {
				const y = (t - a) / (i - a), x = 1 - y;
				for (let j = 0; j !== r; ++j) s[j] = n[c + j] * x + n[d + j] * y;
				return s;
			}
			const f = r * 2, u = e - 1;
			for (let y = 0; y !== r; ++y) {
				const x = n[c + y], j = n[d + y], p = u * f + y * 2, o = l[p], g = l[p + 1], m = e * f + y * 2, k = b[m], I = b[m + 1];
				let M = (t - a) / (i - a), H, v, z, w, N;
				for (let U = 0; U < 8; U++) {
					H = M * M, v = H * M, z = 1 - M, w = z * z, N = w * z;
					const C = N * a + 3 * w * M * o + 3 * z * H * k + v * i - t;
					if (Math.abs(C) < 1e-10) break;
					const A = 3 * w * (o - a) + 6 * z * M * (k - o) + 3 * H * (i - k);
					if (Math.abs(A) < 1e-10) break;
					M = M - C / A, M = Math.max(0, Math.min(1, M));
				}
				s[y] = N * x + 3 * w * M * g + 3 * z * H * I + v * j;
			}
			return s;
		}
	}, Z = class {
		constructor(e, a, t, i) {
			if (e === void 0) throw new Error("THREE.KeyframeTrack: track name is undefined");
			if (a === void 0 || a.length === 0) throw new Error("THREE.KeyframeTrack: no keyframes in track named " + e);
			this.name = e, this.times = Ta(a, this.TimeBufferType), this.values = Ta(t, this.ValueBufferType), this.setInterpolation(i || this.DefaultInterpolation);
		}
		static toJSON(e) {
			const a = e.constructor;
			let t;
			if (a.toJSON !== this.toJSON) t = a.toJSON(e);
			else {
				t = {
					name: e.name,
					times: Ta(e.times, Array),
					values: Ta(e.values, Array)
				};
				const i = e.getInterpolation();
				i !== e.DefaultInterpolation && (t.interpolation = i);
			}
			return t.type = e.ValueTypeName, t;
		}
		InterpolantFactoryMethodDiscrete(e) {
			return new oe(this.times, this.values, this.getValueSize(), e);
		}
		InterpolantFactoryMethodLinear(e) {
			return new be(this.times, this.values, this.getValueSize(), e);
		}
		InterpolantFactoryMethodSmooth(e) {
			return new ce(this.times, this.values, this.getValueSize(), e);
		}
		InterpolantFactoryMethodBezier(e) {
			const a = new le(this.times, this.values, this.getValueSize(), e);
			return this.settings && (a.settings = this.settings), a;
		}
		setInterpolation(e) {
			let a;
			switch (e) {
				case Ha:
					a = this.InterpolantFactoryMethodDiscrete;
					break;
				case _a:
					a = this.InterpolantFactoryMethodLinear;
					break;
				case Xa:
					a = this.InterpolantFactoryMethodSmooth;
					break;
				case dt:
					a = this.InterpolantFactoryMethodBezier;
					break;
			}
			if (a === void 0) {
				const t = "unsupported interpolation for " + this.ValueTypeName + " keyframe track named " + this.name;
				if (this.createInterpolant === void 0) if (e !== this.DefaultInterpolation) this.setInterpolation(this.DefaultInterpolation);
				else throw new Error(t);
				return W("KeyframeTrack:", t), this;
			}
			return this.createInterpolant = a, this;
		}
		getInterpolation() {
			switch (this.createInterpolant) {
				case this.InterpolantFactoryMethodDiscrete: return Ha;
				case this.InterpolantFactoryMethodLinear: return _a;
				case this.InterpolantFactoryMethodSmooth: return Xa;
				case this.InterpolantFactoryMethodBezier: return dt;
			}
		}
		getValueSize() {
			return this.values.length / this.times.length;
		}
		shift(e) {
			if (e !== 0) {
				const a = this.times;
				for (let t = 0, i = a.length; t !== i; ++t) a[t] += e;
			}
			return this;
		}
		scale(e) {
			if (e !== 1) {
				const a = this.times;
				for (let t = 0, i = a.length; t !== i; ++t) a[t] *= e;
			}
			return this;
		}
		trim(e, a) {
			const t = this.times, i = t.length;
			let s = 0, n = i - 1;
			for (; s !== i && t[s] < e;) ++s;
			for (; n !== -1 && t[n] > a;) --n;
			if (++n, s !== 0 || n !== i) {
				s >= n && (n = Math.max(n, 1), s = n - 1);
				const r = this.getValueSize();
				this.times = t.slice(s, n), this.values = this.values.slice(s * r, n * r);
			}
			return this;
		}
		validate() {
			let e = !0;
			const a = this.getValueSize();
			a - Math.floor(a) !== 0 && (O("KeyframeTrack: Invalid value size in track.", this), e = !1);
			const t = this.times, i = this.values, s = t.length;
			s === 0 && (O("KeyframeTrack: Track is empty.", this), e = !1);
			let n = null;
			for (let r = 0; r !== s; r++) {
				const d = t[r];
				if (typeof d == "number" && isNaN(d)) {
					O("KeyframeTrack: Time is not a valid number.", this, r, d), e = !1;
					break;
				}
				if (n !== null && n > d) {
					O("KeyframeTrack: Out of order keys.", this, r, d, n), e = !1;
					break;
				}
				n = d;
			}
			if (i !== void 0 && qt(i)) for (let r = 0, d = i.length; r !== d; ++r) {
				const c = i[r];
				if (isNaN(c)) {
					O("KeyframeTrack: Value is not a valid number.", this, r, c), e = !1;
					break;
				}
			}
			return e;
		}
		optimize() {
			const e = this.times.slice(), a = this.values.slice(), t = this.getValueSize(), i = this.getInterpolation() === Xa, s = e.length - 1;
			let n = 1;
			for (let r = 1; r < s; ++r) {
				let d = !1;
				const c = e[r];
				if (c !== e[r + 1] && (r !== 1 || c !== e[0])) if (i) d = !0;
				else {
					const h = r * t, b = h - t, l = h + t;
					for (let f = 0; f !== t; ++f) {
						const u = a[h + f];
						if (u !== a[b + f] || u !== a[l + f]) {
							d = !0;
							break;
						}
					}
				}
				if (d) {
					if (r !== n) {
						e[n] = e[r];
						const h = r * t, b = n * t;
						for (let l = 0; l !== t; ++l) a[b + l] = a[h + l];
					}
					++n;
				}
			}
			if (s > 0) {
				e[n] = e[s];
				for (let r = s * t, d = n * t, c = 0; c !== t; ++c) a[d + c] = a[r + c];
				++n;
			}
			return n !== e.length ? (this.times = e.slice(0, n), this.values = a.slice(0, n * t)) : (this.times = e, this.values = a), this;
		}
		clone() {
			const e = this.times.slice(), a = this.values.slice(), t = this.constructor, i = new t(this.name, e, a);
			return i.createInterpolant = this.createInterpolant, i;
		}
	};
	Z.prototype.ValueTypeName = "", Z.prototype.TimeBufferType = Float32Array, Z.prototype.ValueBufferType = Float32Array, Z.prototype.DefaultInterpolation = _a;
	var wa = class extends Z {
		constructor(e, a, t) {
			super(e, a, t);
		}
	};
	wa.prototype.ValueTypeName = "bool", wa.prototype.ValueBufferType = Array, wa.prototype.DefaultInterpolation = Ha, wa.prototype.InterpolantFactoryMethodLinear = void 0, wa.prototype.InterpolantFactoryMethodSmooth = void 0;
	var fe = class extends Z {
		constructor(e, a, t, i) {
			super(e, a, t, i);
		}
	};
	fe.prototype.ValueTypeName = "color";
	var ue = class extends Z {
		constructor(e, a, t, i) {
			super(e, a, t, i);
		}
	};
	ue.prototype.ValueTypeName = "number";
	var ge = class extends ja {
		constructor(e, a, t, i) {
			super(e, a, t, i);
		}
		interpolate_(e, a, t, i) {
			const s = this.resultBuffer, n = this.sampleValues, r = this.valueSize, d = (t - a) / (i - a);
			let c = e * r;
			for (let h = c + r; c !== h; c += 4) ca.slerpFlat(s, 0, n, c - r, n, c, d);
			return s;
		}
	}, Et = class extends Z {
		constructor(e, a, t, i) {
			super(e, a, t, i);
		}
		InterpolantFactoryMethodLinear(e) {
			return new ge(this.times, this.values, this.getValueSize(), e);
		}
	};
	Et.prototype.ValueTypeName = "quaternion", Et.prototype.InterpolantFactoryMethodSmooth = void 0;
	var Aa = class extends Z {
		constructor(e, a, t) {
			super(e, a, t);
		}
	};
	Aa.prototype.ValueTypeName = "string", Aa.prototype.ValueBufferType = Array, Aa.prototype.DefaultInterpolation = Ha, Aa.prototype.InterpolantFactoryMethodLinear = void 0, Aa.prototype.InterpolantFactoryMethodSmooth = void 0;
	var me = class extends Z {
		constructor(e, a, t, i) {
			super(e, a, t, i);
		}
	};
	me.prototype.ValueTypeName = "vector";
	var ye = class {
		constructor(e, a, t) {
			const i = this;
			let s = !1, n = 0, r = 0, d;
			const c = [];
			this.onStart = void 0, this.onLoad = e, this.onProgress = a, this.onError = t, this._abortController = null, this.itemStart = function(h) {
				r++, s === !1 && i.onStart !== void 0 && i.onStart(h, n, r), s = !0;
			}, this.itemEnd = function(h) {
				n++, i.onProgress !== void 0 && i.onProgress(h, n, r), n === r && (s = !1, i.onLoad !== void 0 && i.onLoad());
			}, this.itemError = function(h) {
				i.onError !== void 0 && i.onError(h);
			}, this.resolveURL = function(h) {
				return d ? d(h) : h;
			}, this.setURLModifier = function(h) {
				return d = h, this;
			}, this.addHandler = function(h, b) {
				return c.push(h, b), this;
			}, this.removeHandler = function(h) {
				const b = c.indexOf(h);
				return b !== -1 && c.splice(b, 2), this;
			}, this.getHandler = function(h) {
				for (let b = 0, l = c.length; b < l; b += 2) {
					const f = c[b], u = c[b + 1];
					if (f.global && (f.lastIndex = 0), f.test(h)) return u;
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
	const pe = new ye();
	var xe = class {
		constructor(e) {
			this.manager = e !== void 0 ? e : pe, this.crossOrigin = "anonymous", this.withCredentials = !1, this.path = "", this.resourcePath = "", this.requestHeader = {}, typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe", { detail: this }));
		}
		load() {}
		loadAsync(e, a) {
			const t = this;
			return new Promise(function(i, s) {
				t.load(e, i, a, s);
			});
		}
		parse() {}
		setCrossOrigin(e) {
			return this.crossOrigin = e, this;
		}
		setWithCredentials(e) {
			return this.withCredentials = e, this;
		}
		setPath(e) {
			return this.path = e, this;
		}
		setResourcePath(e) {
			return this.resourcePath = e, this;
		}
		setRequestHeader(e) {
			return this.requestHeader = e, this;
		}
		abort() {
			return this;
		}
	};
	xe.DEFAULT_MATERIAL_NAME = "__DEFAULT";
	const et = "\\[\\]\\.:\\/", Me = new RegExp("[" + et + "]", "g"), it = "[^" + et + "]", ke = "[^" + et.replace("\\.", "") + "]", Ie = /((?:WC+[\/:])*)/.source.replace("WC", it), je = /(WCOD+)?/.source.replace("WCOD", ke), we = /(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC", it), Ae = /\.(WC+)(?:\[(.+)\])?/.source.replace("WC", it), Ne = new RegExp("^" + Ie + je + we + Ae + "$"), ve = [
		"material",
		"materials",
		"bones",
		"map"
	];
	var He = class {
		constructor(e, a, t) {
			const i = t || T.parseTrackName(a);
			this._targetGroup = e, this._bindings = e.subscribe_(a, i);
		}
		getValue(e, a) {
			this.bind();
			const t = this._targetGroup.nCachedObjects_, i = this._bindings[t];
			i !== void 0 && i.getValue(e, a);
		}
		setValue(e, a) {
			const t = this._bindings;
			for (let i = this._targetGroup.nCachedObjects_, s = t.length; i !== s; ++i) t[i].setValue(e, a);
		}
		bind() {
			const e = this._bindings;
			for (let a = this._targetGroup.nCachedObjects_, t = e.length; a !== t; ++a) e[a].bind();
		}
		unbind() {
			const e = this._bindings;
			for (let a = this._targetGroup.nCachedObjects_, t = e.length; a !== t; ++a) e[a].unbind();
		}
	}, T = class xa {
		constructor(a, t, i) {
			this.path = t, this.parsedPath = i || xa.parseTrackName(t), this.node = xa.findNode(a, this.parsedPath.nodeName), this.rootNode = a, this.getValue = this._getValue_unbound, this.setValue = this._setValue_unbound;
		}
		static create(a, t, i) {
			return a && a.isAnimationObjectGroup ? new xa.Composite(a, t, i) : new xa(a, t, i);
		}
		static sanitizeNodeName(a) {
			return a.replace(/\s/g, "_").replace(Me, "");
		}
		static parseTrackName(a) {
			const t = Ne.exec(a);
			if (t === null) throw new Error("PropertyBinding: Cannot parse trackName: " + a);
			const i = {
				nodeName: t[2],
				objectName: t[3],
				objectIndex: t[4],
				propertyName: t[5],
				propertyIndex: t[6]
			}, s = i.nodeName && i.nodeName.lastIndexOf(".");
			if (s !== void 0 && s !== -1) {
				const n = i.nodeName.substring(s + 1);
				ve.indexOf(n) !== -1 && (i.nodeName = i.nodeName.substring(0, s), i.objectName = n);
			}
			if (i.propertyName === null || i.propertyName.length === 0) throw new Error("PropertyBinding: can not parse propertyName from trackName: " + a);
			return i;
		}
		static findNode(a, t) {
			if (t === void 0 || t === "" || t === "." || t === -1 || t === a.name || t === a.uuid) return a;
			if (a.skeleton) {
				const i = a.skeleton.getBoneByName(t);
				if (i !== void 0) return i;
			}
			if (a.children) {
				const i = function(n) {
					for (let r = 0; r < n.length; r++) {
						const d = n[r];
						if (d.name === t || d.uuid === t) return d;
						const c = i(d.children);
						if (c) return c;
					}
					return null;
				}, s = i(a.children);
				if (s) return s;
			}
			return null;
		}
		_getValue_unavailable() {}
		_setValue_unavailable() {}
		_getValue_direct(a, t) {
			a[t] = this.targetObject[this.propertyName];
		}
		_getValue_array(a, t) {
			const i = this.resolvedProperty;
			for (let s = 0, n = i.length; s !== n; ++s) a[t++] = i[s];
		}
		_getValue_arrayElement(a, t) {
			a[t] = this.resolvedProperty[this.propertyIndex];
		}
		_getValue_toArray(a, t) {
			this.resolvedProperty.toArray(a, t);
		}
		_setValue_direct(a, t) {
			this.targetObject[this.propertyName] = a[t];
		}
		_setValue_direct_setNeedsUpdate(a, t) {
			this.targetObject[this.propertyName] = a[t], this.targetObject.needsUpdate = !0;
		}
		_setValue_direct_setMatrixWorldNeedsUpdate(a, t) {
			this.targetObject[this.propertyName] = a[t], this.targetObject.matrixWorldNeedsUpdate = !0;
		}
		_setValue_array(a, t) {
			const i = this.resolvedProperty;
			for (let s = 0, n = i.length; s !== n; ++s) i[s] = a[t++];
		}
		_setValue_array_setNeedsUpdate(a, t) {
			const i = this.resolvedProperty;
			for (let s = 0, n = i.length; s !== n; ++s) i[s] = a[t++];
			this.targetObject.needsUpdate = !0;
		}
		_setValue_array_setMatrixWorldNeedsUpdate(a, t) {
			const i = this.resolvedProperty;
			for (let s = 0, n = i.length; s !== n; ++s) i[s] = a[t++];
			this.targetObject.matrixWorldNeedsUpdate = !0;
		}
		_setValue_arrayElement(a, t) {
			this.resolvedProperty[this.propertyIndex] = a[t];
		}
		_setValue_arrayElement_setNeedsUpdate(a, t) {
			this.resolvedProperty[this.propertyIndex] = a[t], this.targetObject.needsUpdate = !0;
		}
		_setValue_arrayElement_setMatrixWorldNeedsUpdate(a, t) {
			this.resolvedProperty[this.propertyIndex] = a[t], this.targetObject.matrixWorldNeedsUpdate = !0;
		}
		_setValue_fromArray(a, t) {
			this.resolvedProperty.fromArray(a, t);
		}
		_setValue_fromArray_setNeedsUpdate(a, t) {
			this.resolvedProperty.fromArray(a, t), this.targetObject.needsUpdate = !0;
		}
		_setValue_fromArray_setMatrixWorldNeedsUpdate(a, t) {
			this.resolvedProperty.fromArray(a, t), this.targetObject.matrixWorldNeedsUpdate = !0;
		}
		_getValue_unbound(a, t) {
			this.bind(), this.getValue(a, t);
		}
		_setValue_unbound(a, t) {
			this.bind(), this.setValue(a, t);
		}
		bind() {
			let a = this.node;
			const t = this.parsedPath, i = t.objectName, s = t.propertyName;
			let n = t.propertyIndex;
			if (a || (a = xa.findNode(this.rootNode, t.nodeName), this.node = a), this.getValue = this._getValue_unavailable, this.setValue = this._setValue_unavailable, !a) {
				W("PropertyBinding: No target node found for track: " + this.path + ".");
				return;
			}
			if (i) {
				let h = t.objectIndex;
				switch (i) {
					case "materials":
						if (!a.material) {
							O("PropertyBinding: Can not bind to material as node does not have a material.", this);
							return;
						}
						if (!a.material.materials) {
							O("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.", this);
							return;
						}
						a = a.material.materials;
						break;
					case "bones":
						if (!a.skeleton) {
							O("PropertyBinding: Can not bind to bones as node does not have a skeleton.", this);
							return;
						}
						a = a.skeleton.bones;
						for (let b = 0; b < a.length; b++) if (a[b].name === h) {
							h = b;
							break;
						}
						break;
					case "map":
						if ("map" in a) {
							a = a.map;
							break;
						}
						if (!a.material) {
							O("PropertyBinding: Can not bind to material as node does not have a material.", this);
							return;
						}
						if (!a.material.map) {
							O("PropertyBinding: Can not bind to material.map as node.material does not have a map.", this);
							return;
						}
						a = a.material.map;
						break;
					default:
						if (a[i] === void 0) {
							O("PropertyBinding: Can not bind to objectName of node undefined.", this);
							return;
						}
						a = a[i];
				}
				if (h !== void 0) {
					if (a[h] === void 0) {
						O("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.", this, a);
						return;
					}
					a = a[h];
				}
			}
			const r = a[s];
			if (r === void 0) {
				const h = t.nodeName;
				O("PropertyBinding: Trying to update property for track: " + h + "." + s + " but it wasn't found.", a);
				return;
			}
			let d = this.Versioning.None;
			this.targetObject = a, a.isMaterial === !0 ? d = this.Versioning.NeedsUpdate : a.isObject3D === !0 && (d = this.Versioning.MatrixWorldNeedsUpdate);
			let c = this.BindingType.Direct;
			if (n !== void 0) {
				if (s === "morphTargetInfluences") {
					if (!a.geometry) {
						O("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.", this);
						return;
					}
					if (!a.geometry.morphAttributes) {
						O("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.", this);
						return;
					}
					a.morphTargetDictionary[n] !== void 0 && (n = a.morphTargetDictionary[n]);
				}
				c = this.BindingType.ArrayElement, this.resolvedProperty = r, this.propertyIndex = n;
			} else r.fromArray !== void 0 && r.toArray !== void 0 ? (c = this.BindingType.HasFromToArray, this.resolvedProperty = r) : Array.isArray(r) ? (c = this.BindingType.EntireArray, this.resolvedProperty = r) : this.propertyName = s;
			this.getValue = this.GetterByBindingType[c], this.setValue = this.SetterByBindingTypeAndVersioning[c][d];
		}
		unbind() {
			this.node = null, this.getValue = this._getValue_unbound, this.setValue = this._setValue_unbound;
		}
	};
	T.Composite = He, T.prototype.BindingType = {
		Direct: 0,
		EntireArray: 1,
		ArrayElement: 2,
		HasFromToArray: 3
	}, T.prototype.Versioning = {
		None: 0,
		NeedsUpdate: 1,
		MatrixWorldNeedsUpdate: 2
	}, T.prototype.GetterByBindingType = [
		T.prototype._getValue_direct,
		T.prototype._getValue_array,
		T.prototype._getValue_arrayElement,
		T.prototype._getValue_toArray
	], T.prototype.SetterByBindingTypeAndVersioning = [
		[
			T.prototype._setValue_direct,
			T.prototype._setValue_direct_setNeedsUpdate,
			T.prototype._setValue_direct_setMatrixWorldNeedsUpdate
		],
		[
			T.prototype._setValue_array,
			T.prototype._setValue_array_setNeedsUpdate,
			T.prototype._setValue_array_setMatrixWorldNeedsUpdate
		],
		[
			T.prototype._setValue_arrayElement,
			T.prototype._setValue_arrayElement_setNeedsUpdate,
			T.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate
		],
		[
			T.prototype._setValue_fromArray,
			T.prototype._setValue_fromArray_setNeedsUpdate,
			T.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate
		]
	], typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register", { detail: { revision: "183" } })), typeof window < "u" && (window.__THREE__ ? W("WARNING: Multiple instances of Three.js being imported.") : window.__THREE__ = "183");
	var Ba = (function() {
		var e = "b9H79Tebbbe:6eO9Geueu9Geub9Gbb9Gsuuuuuuuuuuuu99uueu9Gvuuuuub9Gruuuuuuub9Gouuuuuue999Gvuuuuueu9Gzuuuuuuuuuuu99uuuub9Gquuuuuuu99uueu9GPuuuuuuuuuuu99uueu9Gquuuuuuuu99ueu9Gruuuuuu99eu9Gwuuuuuu99ueu9Giuuue999Gluuuueu9Gluuuub9GiuuueuiLQdilvorlwDiqkxmPszbHHbelve9Weiiviebeoweuecj:Gdkr:Bdxo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bbz9TW79O9V9Wt9F79P9T9W29P9M95bw8E9TW79O9V9Wt9F79P9T9W29P9M959x9Pt9OcttV9P9I91tW7bD8A9TW79O9V9Wt9F79P9T9W29P9M959x9Pt9O9v9W9K9HtWbqQ9TW79O9V9Wt9F79P9T9W29P9M959t29V9W9W95bkX9TW79O9V9Wt9F79P9T9W29P9M959qV919UWbxQ9TW79O9V9Wt9F79P9T9W29P9M959q9V9P9Ut7bmX9TW79O9V9Wt9F79P9T9W29P9M959t9J9H2WbPa9TW79O9V9Wt9F9V9Wt9P9T9P96W9wWVtW94SWt9J9O9sW9T9H9Wbs59TW79O9V9Wt9F9NW9UWV9HtW9q9V79Pt9P9V9U9sW9T9H9Wbzl79IV9RbHDwebcekdCXq;y;WeQdbk;r:herYue99iuY99Xue9:D998Jjjjjbcj;sb9Rgs8Kjjjjbcbhzasc:Cefcbc;Kbz:tjjjb8AdnabaeSmbabaeadcdtzMjjjb8AkdnamcdGTmbalcrfci4cbyd1:H:cjbHjjjjbbhHasc:Cefasyd;8egecdtfaHBdbasaecefBd;8ecbhlcbhednadTmbabheadhOinaHaeydbci4fcb86bbaeclfheaOcufgOmbkcbhlabheadhOinaHaeydbgAci4fgCaCRbbgCceaAcrGgAtV86bbaCcu7aA4ceGalfhlaeclfheaOcufgOmbkcualcdtalcFFFFi0Ehekaecbyd1:H:cjbHjjjjbbhzasc:Cefasyd;8egecdtfazBdbasaecefBd;8ealcd4alfhOcehHinaHgecethHaeaO6mbkcbhXcuaecdtgOaecFFFFi0Ecbyd1:H:cjbHjjjjbbhHasc:Cefasyd;8egAcdtfaHBdbasaAcefBd;8eaHcFeaOz:tjjjbhQdnadTmbaecufhLcbhKindndnaQabaKcdtfgYydbgAc:v;t;h;Ev2aLGgOcdtfgCydbgHcuSmbceheinazaHcdtfydbaASmdaOaefhHaecefheaQaHaLGgOcdtfgCydbgHcu9hmbkkazaXcdtfaABdbaCaXBdbaXhHaXcefhXkaYaHBdbaKcefgKad9hmbkkaQcbyd:m:H:cjbH:bjjjbbasasyd;8ecufBd;8ekcbh8AcualcefgecdtaecFFFFi0Ecbyd1:H:cjbHjjjjbbhLasc:Cefasyd;8egecdtfaLBdbasaLBdNeasaecefBd;8ecuadcitadcFFFFe0Ecbyd1:H:cjbHjjjjbbhEasc:Cefasyd;8egecdtfaEBdbasaEBd:yeasaecefBd;8eascNefabadalcbz:cjjjbcualcdtgealcFFFFi0Eg3cbyd1:H:cjbHjjjjbbhOasc:Cefasyd;8egHcdtfaOBdbasaHcefBd;8ea3cbyd1:H:cjbHjjjjbbhQasc:Cefasyd;8egHcdtfaQBdbasaHcefBd;8eaOaQaialavazasc:Cefz:djjjbalcbyd1:H:cjbHjjjjbbhYasc:Cefasyd;8egHcdtfaYBdbasaHcefBd;8ea3cbyd1:H:cjbHjjjjbbhHasc:Cefasyd;8egAcdtfaHBdbasaAcefBd;8ea3cbyd1:H:cjbHjjjjbbhAasc:Cefasyd;8egCcdtfaABdbasaCcefBd;8eaHcFeaez:tjjjbh5aAcFeaez:tjjjbh8EdnalTmbindnaLa8AgAcefg8AcdtfydbgCaLaAcdtgefydbgHSmbaCaH9Rh8FaEaHcitfhaa8Eaefhha5aefhKcbhCindndnaaaCcitfydbgXaA9hmbaKaABdbahaABdbxekdnaLaXcdtggfgeclfydbgHaeydbgeSmbaHae9RhHaEaecitfheinaeydbaASmdaecwfheaHcufgHmbkka8EagfgeaAaXaeydbcuSEBdbaKaXaAaKydbcuSEBdbkaCcefgCa8F9hmbkka8Aal9hmbkaOhHaQhAa5hXa8EhCcbheindndnaeaHydbgK9hmbdnaeaAydbgK9hmbaXydbhKdnaCydbg8Fcu9hmbaKcu9hmbaYaefcb86bbxikdna8FcuSmbaKcuSmbaea8FSmbaOa8FcdtfydbaOaKcdtfydb9hmbaYaefcd86bbxikaYaefhadnaea8FSmbaeaKSmbaace86bbxikaacl86bbxdkdnaeaQaKcdtg8Ffydb9hmbdnaCydbgacuSmbaeaaSmbaXydbggcuSmbaeagSmba8Ea8FfydbghcuSmbahaKSmba5a8Ffydbg8FcuSmba8FaKSmbdnaOaacdtfydbgKaOa8Fcdtfydb9hmbaKaOagcdtfydbg8FSmba8FaOahcdtfydb9hmbaYaefcd86bbxlkaYaefcl86bbxikaYaefcl86bbxdkaYaefcl86bbxekaYaefaYaKfRbb86bbkaHclfhHaAclfhAaXclfhXaCclfhCalaecefge9hmbkdnamcaGTmbcbh8JindndnaYa8Jfg8KRbbg8Lc9:fPibebekdndndnaOa8Jcdtfydbgea8J9hmbdnaqmbcbh8FxdkdnazTmbcbh8Fa8JheinaqazaecdtgefydbfRbbce4a8FVceGh8FaQaefydbgea8J9hmbxikkcbh8Fa8JheinaqaefRbbce4a8FVceGh8FaQaecdtfydbgea8J9hmbxdkkaYaefRbbhexeka8JheindnaLaecdtg8AfgeclfydbgHaeydbgeSmbaHae9RhgaEaecitfhhaOa8AfhacbhKinahaKcitfydbgXhednindnaLaecdtgCfgeclfydbgHaeydbgeSmbaHae9RhHaEaecitfheaaydbhAdninaOaeydbcdtfydbaASmeaecwfheaHcufgHTmdxbkkcbhexdkaQaCfydbgeaX9hmbkceheka8FaeVh8FaKcefgKag9hmbkkaQa8Afydbgea8J9hmbka8Lcia8FceGEheka8Kae86bbka8Jcefg8Jal9hmbkkdnaqTmbdndnazTmbazheaOhHalhAindnaqaeydbfRbbceGTmbaYaHydbfcl86bbkaeclfheaHclfhHaAcufgAmbxdkkaqheaOhHalhAindnaeRbbceGTmbaYaHydbfcl86bbkaecefheaHclfhHaAcufgAmbkkaOhealhAaYhHindnaYaeydbfRbbcl9hmbaHcl86bbkaeclfheaHcefhHaAcufgAmbkkamceGTmbaYhealhHindnaeRbbce9hmbaecl86bbkaecefheaHcufgHmbkkcbh8Mcualcx2alc;v:Q;v:Qe0Ecbyd1:H:cjbHjjjjbbh8Nasc:Cefasyd;8egecdtfa8NBdbasaecefBd;8eascbBd:qeas9cb83i1ea8Naialavazasc1efz:ejjjbhydndnaDmbcbh8PcbhCxekcbhCawhecbhHindnaeIdbJbbbb9ETmbasaCcdtfaHBdbaCcefhCkaeclfheaDaHcefgH9hmbkcuaCal2gecdtaecFFFFi0Ecbyd1:H:cjbHjjjjbbh8Pasc:Cefasyd;8egecdtfa8PBdbasaecefBd;8ealTmbdnaCmbcbhCxekarcd4hgdnazTmbaCcdthhcbh8Fa8Phainaoaza8Fcdtfydbag2cdtfhKasheaahHaChAinaHaKaeydbcdtgXfIdbawaXfIdbNUdbaeclfheaHclfhHaAcufgAmbkaaahfhaa8Fcefg8Fal9hmbxdkkaCcdthhcbh8Fa8Phainaoa8Fag2cdtfhKasheaahHaChAinaHaKaeydbcdtgXfIdbawaXfIdbNUdbaeclfheaHclfhHaAcufgAmbkaaahfhaa8Fcefg8Fal9hmbkkcualc8S2gHalc;D;O;f8U0EgXcbyd1:H:cjbHjjjjbbheasc:Cefasyd;8egAcdtfaeBdbasaAcefBd;8eaecbaHz:tjjjbhIcbh8RcbhgdnaCTmbcbh8MaXcbyd1:H:cjbHjjjjbbhgasc:Cefasyd;8egecdtfagBdbasaecefBd;8eagcbaHz:tjjjb8AcuaCal2gecltgHaecFFFFb0Ecbyd1:H:cjbHjjjjbbh8Rasc:Cefasyd;8egecdtfa8RBdbasaecefBd;8ea8RcbaHz:tjjjb8AamcjjjjdGTmbcualcltgealcFFFFb0Ecbyd1:H:cjbHjjjjbbh8Masc:Cefasyd;8egHcdtfa8MBdbasaHcefBd;8ea8Mcbaez:tjjjb8AkdnadTmbcbhKabhHina8NaHclfydbg8Fcx2fgeIdba8NaHydbgacx2fgAIdbg8S:tgRa8NaHcwfydbghcx2fgXIdlaAIdlg8U:tg8VNaeIdla8U:tg8WaXIdba8S:tg8XN:tg8Ya8YNa8WaXIdwaAIdwg8Z:tg80NaeIdwa8Z:tg8Wa8VN:tg81a81Na8Wa8XNaRa80N:tg80a80NMMg8V:rhBa8Yh8Xa80h8Wa81hRdna8VJbbbb9EgATmba8YaB:vh8Xa80aB:vh8Wa81aB:vhRkaIaOaacdtfydbgXc8S2fgeaRaB:rg8VaRNNg83aeIdbMUdbaea8Wa8Va8WNgUNg85aeIdlMUdlaea8Xa8Va8XNg86Ng87aeIdwMUdwaeaRaUNgUaeIdxMUdxaea86aRNg88aeIdzMUdzaea8Wa86Ng89aeIdCMUdCaeaRa8Va8Xa8ZNaRa8SNa8Ua8WNMM:mg8:Ng86NgRaeIdKMUdKaea8Wa86Ng8WaeId3MUd3aea8Xa86Ng8XaeIdaMUdaaea86a8:Ng86aeId8KMUd8Kaea8VaeIdyMUdyaIaOa8Fcdtfydbg8Fc8S2fgea83aeIdbMUdbaea85aeIdlMUdlaea87aeIdwMUdwaeaUaeIdxMUdxaea88aeIdzMUdzaea89aeIdCMUdCaeaRaeIdKMUdKaea8WaeId3MUd3aea8XaeIdaMUdaaea86aeId8KMUd8Kaea8VaeIdyMUdyaIaOahcdtfydbgac8S2fgea83aeIdbMUdbaea85aeIdlMUdlaea87aeIdwMUdwaeaUaeIdxMUdxaea88aeIdzMUdzaea89aeIdCMUdCaeaRaeIdKMUdKaea8WaeId3MUd3aea8XaeIdaMUdaaea86aeId8KMUd8Kaea8VaeIdyMUdydna8MTmbdnaATmba8YaB:vh8Ya80aB:vh80a81aB:vh81ka8MaXcltfgeaBJbbbZNgRa80Ng8VaeIdlMUdlaeaRa8YNg8WaeIdwMUdwaeaRa81Ng8XaeIdbMUdbaeaRa8S:ma81Na8Ua80N:ta8Za8YN:tNgRaeIdxMUdxa8Ma8Fcltfgea8VaeIdlMUdlaea8WaeIdwMUdwaea8XaeIdbMUdbaeaRaeIdxMUdxa8Maacltfgea8VaeIdlMUdlaea8WaeIdwMUdwaea8XaeIdbMUdbaeaRaeIdxMUdxkaHcxfhHaKcifgKad6mbkkdnalTmbJq;x8J88J;n;m;m89J:v:;;w8ZamczGEamc;abGEh80cbhHaOhXazhKaIhea8NhAindnaHaXydb9hmbaHh8FdnazTmbaKydbh8Fka80hRdnaqTmbJbbjZa80aqa8FfRbbclGEhRkaecxfg8Fa8FIdbJbbbbMUdbaeczfg8Fa8FIdbJbbbbMUdbaecCfg8Fa8FIdbJbbbbMUdbaeaRaecyfg8FIdbg8YNgRaeIdbMUdbaeclfgaaRaaIdbMUdbaecwfgaaRaaIdbMUdbaecKfgaaaIdbaAIdbg8WaRN:tUdbaAcwfIdbh8Vaec3fgaaaIdbaRaAclfIdbg8XN:tUdbaecafgaaaIdbaRa8VN:tUdbaec8KfgaIdbh81a8Fa8YaRMUdbaaa81aRa8Va8VNa8Wa8WNa8Xa8XNMMNMUdbkaXclfhXaKclfhKaec8SfheaAcxfhAalaHcefgH9hmbkkdnadTmbcbh8Aabhainaba8Acdtfh8FcbhHinaYa8FaHc:G:G:cjbfydbcdtfydbgAfRbbhedndnaYaaaHfydbgXfRbbgKc99fcFeGcpe0mbaec99fcFeGc;:e6mekdnaKcufcFeGce0mba5aXcdtfydbaA9hmekdnaecufcFeGce0mba8EaAcdtfydbaX9hmekJbbacJbbacJbbbZaecFeGceSEaKcFeGceSEhUdna8Na8FaHc:K:G:cjbfydbcdtfydbcx2fgeIdwa8NaXcx2fgKIdwg86:tg8Sa8NaAcx2fghIdwa86:tg8Xa8XNahIdbaKIdbg8U:tg80a80NahIdlaKIdlg8Z:tg8Va8VNMMg81Na8Xa8Sa8XNaeIdba8U:tg83a80Na8VaeIdla8Z:tg85NMMg8WN:tg8Ya8YNa83a81Na80a8WN:tgRaRNa85a81Na8Va8WN:tg8Wa8WNMMgBJbbbb9ETmba8YaB:rgB:vh8Ya8WaB:vh8WaRaB:vhRkaUa81:rNgBa8Ya86NaRa8UNa8Za8WNMM:mg81Ng87a81Nh88a80a85Na8Va83N:tg81a81Na8Va8SNa8Xa85N:tg8Va8VNa8Xa83Na80a8SN:tg8Xa8XNMMg83:rh80a8Ya87Nh85a8Wa87Nh89aRa87Nh87a8WaBa8YNg8SNh8:a8SaRNhZaRaBa8WNgnNhca8Ya8SNh8Ya8WanNh8WaRaBaRNNh8Sdna83Jbbbb9ETmba81a80:vh81a8Xa80:vh8Xa8Va80:vh8VkaIaOaXcdtfydbc8S2fgeaeIdba8Sa8VaUa80:rNgRa8VNNMg80MUdbaea8Wa8XaRa8XNg8SNMg83aeIdlMUdlaea8Ya81aRa81Ng8WNMg8YaeIdwMUdwaeaca8Va8SNMg8SaeIdxMUdxaeaZa8Wa8VNMgUaeIdzMUdzaea8:a8Xa8WNMg8WaeIdCMUdCaea87a8VaRa81a86Na8Va8UNa8Za8XNMMg86:mNgRNMg8VaeIdKMUdKaea89a8XaRNMg8XaeId3MUd3aea85a81aRNMg81aeIdaMUdaaea88a86aRN:tgRaeId8KMUd8KaeaBaeIdyMUdyaIaOaAcdtfydbc8S2fgea80aeIdbMUdbaea83aeIdlMUdlaea8YaeIdwMUdwaea8SaeIdxMUdxaeaUaeIdzMUdzaea8WaeIdCMUdCaea8VaeIdKMUdKaea8XaeId3MUd3aea81aeIdaMUdaaeaRaeId8KMUd8KaeaBaeIdyMUdykaHclfgHcx9hmbkaacxfhaa8Acifg8Aad6mbkaCTmbcbhainJbbbbh80a8Nabaacdtfgeclfydbg8Fcx2fgHIdwa8Naeydbghcx2fgAIdwg8Z:tg8Va8VNaHIdbaAIdbg83:tg8Wa8WNaHIdlaAIdlg85:tg8Xa8XNMMg8Sa8Naecwfydbg8Acx2fgeIdwa8Z:tg8YNa8Va8YNa8WaeIdba83:tg81Na8XaeIdla85:tgBNMMgRa8VN:tJbbbbJbbjZa8Sa8Ya8YNa81a81NaBaBNMMg8UNaRaRN:tg86:va86Jbbbb9BEg86Nh88a8Ua8VNaRa8YN:ta86Nh89a8SaBNaRa8XN:ta86Nh8:a8Ua8XNaRaBN:ta86NhZa8Sa81NaRa8WN:ta86Nhna8Ua8WNaRa81N:ta86Nhca8WaBNa8Xa81N:tgRaRNa8Xa8YNa8VaBN:tgRaRNa8Va81Na8Wa8YN:tgRaRNMM:rJbbbZNhRa8PahaC2g8JcdtfhHa8Pa8AaC2gDcdtfhAa8Pa8FaC2g8KcdtfhXa8Z:mh9ca85:mhJa83:mh9eascjdfheaChKJbbbbhBJbbbbh86Jbbbbh8SJbbbbh8UJbbbbh8ZJbbbbh83Jbbbbh85Jbbbbh87JbbbbhUinaecwfaRa89aXIdbaHIdbg8Y:tg8XNa88aAIdba8Y:tg81NMg8VNUdbaeclfaRaZa8XNa8:a81NMg8WNUdbaeaRaca8XNana81NMg8XNUdbaecxfaRa9ca8VNaJa8WNa8Ya9ea8XNMMMg8YNUdbaRa8Va8WNNa8ZMh8ZaRa8Va8XNNa8UMh8UaRa8Wa8XNNa8SMh8SaRa8Ya8YNNaUMhUaRa8Va8YNNa87Mh87aRa8Wa8YNNa85Mh85aRa8Xa8YNNa83Mh83aRa8Va8VNNa86Mh86aRa8Wa8WNNaBMhBaRa8Xa8XNNa80Mh80aHclfhHaXclfhXaAclfhAaeczfheaKcufgKmbkagahc8S2fgea80aeIdbMUdbaeaBaeIdlMUdlaea86aeIdwMUdwaea8SaeIdxMUdxaea8UaeIdzMUdzaea8ZaeIdCMUdCaea83aeIdKMUdKaea85aeId3MUd3aea87aeIdaMUdaaeaUaeId8KMUd8KaeaRaeIdyMUdyaga8Fc8S2fgea80aeIdbMUdbaeaBaeIdlMUdlaea86aeIdwMUdwaea8SaeIdxMUdxaea8UaeIdzMUdzaea8ZaeIdCMUdCaea83aeIdKMUdKaea85aeId3MUd3aea87aeIdaMUdaaeaUaeId8KMUd8KaeaRaeIdyMUdyaga8Ac8S2fgea80aeIdbMUdbaeaBaeIdlMUdlaea86aeIdwMUdwaea8SaeIdxMUdxaea8UaeIdzMUdzaea8ZaeIdCMUdCaea83aeIdKMUdKaea85aeId3MUd3aea87aeIdaMUdaaeaUaeId8KMUd8KaeaRaeIdyMUdya8Ra8Jcltfh8FcbhHaChXina8FaHfgeascjdfaHfgAIdbaeIdbMUdbaeclfgKaAclfIdbaKIdbMUdbaecwfgKaAcwfIdbaKIdbMUdbaecxfgeaAcxfIdbaeIdbMUdbaHczfhHaXcufgXmbka8Ra8Kcltfh8FcbhHaChXina8FaHfgeascjdfaHfgAIdbaeIdbMUdbaeclfgKaAclfIdbaKIdbMUdbaecwfgKaAcwfIdbaKIdbMUdbaecxfgeaAcxfIdbaeIdbMUdbaHczfhHaXcufgXmbka8RaDcltfh8FcbhHaChXina8FaHfgeascjdfaHfgAIdbaeIdbMUdbaeclfgKaAclfIdbaKIdbMUdbaecwfgKaAcwfIdbaKIdbMUdbaecxfgeaAcxfIdbaeIdbMUdbaHczfhHaXcufgXmbkaacifgaad6mbkkcbhAdndnamcwGgTmbJbbbbh8ScbhScbh9hcbh9ixekcbhSa3cbyd1:H:cjbHjjjjbbh9iasc:Cefasyd;8egecdtfa9iBdbasaecefBd;8ecua9ialabadaOz:fjjjbgXcltaXcjjjjiGEcbyd1:H:cjbHjjjjbbh9hasc:Cefasyd;8egecdtfa9hBdbasaecefBd;8ea9haXa9ia8Nalz:gjjjbJFFuuh8SaXTmba9hheaXhHinaeIdbgRa8Sa8SaR9EEh8SaeclfheaHcufgHmbkaXhSkdnalTmbaLclfheaLydbhXaYhHalhKcbhAincbaeydbg8FaX9RaHRbbcpeGEaAfhAaHcefhHaeclfhea8FhXaKcufgKmbkaAce4hAkcuadaA9Rcifg6cx2a6c;v:Q;v:Qe0Ecbyd1:H:cjbHjjjjbbh9kasc:Cefasyd;8egecdtfa9kBdbasaecefBd;8ecua6cdta6cFFFFi0Ecbyd1:H:cjbHjjjjbbh0asc:Cefasyd;8egecdtfa0BdbasaecefBd;8ea3cbyd1:H:cjbHjjjjbbh9masc:Cefasyd;8egecdtfa9mBdbasaecefBd;8ealcbyd1:H:cjbHjjjjbbh9nasc:Cefasyd;8egecdtfa9nBdbasaecefBd;8eaxaxNayJbbjZamclGEgZaZN:vh87JbbbbhUdnadak9nmbdna6ci6mbaCclth9oa9kcwfh9pJbbbbh85JbbbbhUinascNefabadalaOz:cjjjbabh8Acbh9qcbh9rinaba9rcdtfhDcbheindnaOa8AaefydbgAcdtghfydbgXaOaDaec:W:G:cjbfydbcdtfydbgHcdtg8JfydbgKSmbaYaHfRbbgacv2aYaAfRbbg8FfRb;a:G:cjbg8La8Fcv2aafg8KRb;a:G:cjbg3VcFeGTmbdnaKaX9nmba8KRb;G:G:cjbcFeGmekdna8FcufcFeGce0mbaaTmba5ahfydbaH9hmekdna8FTmbaacufcFeGce0mba8Ea8JfydbaA9hmeka9ka9qcx2fgXaHaAa3cFeGgKEBdlaXaAaHaKEBdbaXaKa8LGcb9hBdwa9qcefh9qkaeclfgecx9hmbkdna9rcifg9rad9pmba8Acxfh8Aa9qcifa69nmekka9qTmdcbh8KinaIaOa9ka8Kcx2fghydbgKcdtgXfydbg8Ac8S2fgeIdwa8Nahydlg8Fcx2fgHIdwg8WNaeIdzaHIdbg8XNaeIdaMgRaRMMa8WNaeIdlaHIdlg8YNaeIdCa8WNaeId3MgRaRMMa8YNaeIdba8XNaeIdxa8YNaeIdKMgRaRMMa8XNaeId8KMMM:lhRJbbbbJbbjZaeIdyg8V:va8VJbbbb9BEh8VdndnahydwgDmbJFFuuh86xekJbbbbJbbjZaIaOa8Fcdtfydbc8S2fgeIdyg81:va81Jbbbb9BEaeIdwa8NaKcx2fgHIdwg81NaeIdzaHIdbg80NaeIdaMgBaBMMa81NaeIdlaHIdlgBNaeIdCa81NaeId3Mg81a81MMaBNaeIdba80NaeIdxaBNaeIdKMg81a81MMa80NaeId8KMMM:lNh86ka8VaRNhBdnaCTmbagaKc8S2fgAIdwa8WNaAIdza8XNaAIdaMgRaRMMa8WNaAIdla8YNaAIdCa8WNaAId3MgRaRMMa8YNaAIdba8XNaAIdxa8YNaAIdKMgRaRMMa8XNaAId8KMMMhRa8Pa8FaC2gacdtfhHa8RaKaC2g8JcltfheaAIdyh81aChAinaHIdbg8Va8Va81NaecxfIdba8WaecwfIdbNa8XaeIdbNa8YaeclfIdbNMMMg8Va8VM:tNaRMhRaHclfhHaeczfheaAcufgAmbkdndnaDmbJbbbbh8Vxekaga8Fc8S2fgAIdwa8NaKcx2fgeIdwg8XNaAIdzaeIdbg8YNaAIdaMg8Va8VMMa8XNaAIdlaeIdlg81NaAIdCa8XNaAId3Mg8Va8VMMa81NaAIdba8YNaAIdxa81NaAIdKMg8Va8VMMa8YNaAId8KMMMh8Va8Pa8JcdtfhHa8RaacltfheaAIdyh80aChAinaHIdbg8Wa8Wa80NaecxfIdba8XaecwfIdbNa8YaeIdbNa81aeclfIdbNMMMg8Wa8WM:tNa8VMh8VaHclfhHaeczfheaAcufgAmbka8V:lh8VkaBaR:lMhBa86a8VMh86dndndnaYaKfRbbc9:fPddbekaQaXfydbgXaKSmbaOa8Fcdtfydbh8Jindndna5aXcdtgafydbgecuSmbaOaecdtfydba8JSmekdna8EaafydbgecuSmbaOaecdtfydba8JSmeka8FhekagaXc8S2fgAIdwa8Naecx2fgHIdwg8WNaAIdzaHIdbg8XNaAIdaMgRaRMMa8WNaAIdlaHIdlg8YNaAIdCa8WNaAId3MgRaRMMa8YNaAIdba8XNaAIdxa8YNaAIdKMgRaRMMa8XNaAId8KMMMhRa8PaeaC2cdtfhHa8RaXaC2cltfheaAIdyh81aChAinaHIdbg8Va8Va81NaecxfIdba8WaecwfIdbNa8XaeIdbNa8YaeclfIdbNMMMg8Va8VM:tNaRMhRaHclfhHaeczfheaAcufgAmbkaBaR:lMhBaQaafydbgXaK9hmbkkaYa8FfRbbci9hmeaDTmeaQa8FcdtfydbgXa8FSmeindndna5aXcdtgafydbgecuSmbaOaecdtfydba8ASmekdna8EaafydbgecuSmbaOaecdtfydba8ASmekaKhekagaXc8S2fgAIdwa8Naecx2fgHIdwg8WNaAIdzaHIdbg8XNaAIdaMgRaRMMa8WNaAIdlaHIdlg8YNaAIdCa8WNaAId3MgRaRMMa8YNaAIdba8XNaAIdxa8YNaAIdKMgRaRMMa8XNaAId8KMMMhRa8PaeaC2cdtfhHa8RaXaC2cltfheaAIdyh81aChAinaHIdbg8Va8Va81NaecxfIdba8WaecwfIdbNa8XaeIdbNa8YaeclfIdbNMMMg8Va8VM:tNaRMhRaHclfhHaeczfheaAcufgAmbka86aR:lMh86aQaafydbgXa8F9hmbxdkkdna8Ea5a5aXfydba8FSEaQaXfydbgacdtfydbgXcu9hmbaQa8FcdtfydbhXkagaac8S2fgAIdwa8NaXcx2fgeIdwg8WNaAIdzaeIdbg8XNaAIdaMgRaRMMa8WNaAIdlaeIdlg8YNaAIdCa8WNaAId3MgRaRMMa8YNaAIdba8XNaAIdxa8YNaAIdKMgRaRMMa8XNaAId8KMMMhRa8PaXaC2g8AcdtfhHa8RaaaC2g8JcltfheaAIdyh81aChAinaHIdbg8Va8Va81NaecxfIdba8WaecwfIdbNa8XaeIdbNa8YaeclfIdbNMMMg8Va8VM:tNaRMhRaHclfhHaeczfheaAcufgAmbkdndnaDmbJbbbbh8VxekagaXc8S2fgAIdwa8Naacx2fgeIdwg8XNaAIdzaeIdbg8YNaAIdaMg8Va8VMMa8XNaAIdlaeIdlg81NaAIdCa8XNaAId3Mg8Va8VMMa81NaAIdba8YNaAIdxa81NaAIdKMg8Va8VMMa8YNaAId8KMMMh8Va8Pa8JcdtfhHa8Ra8AcltfheaAIdyh80aChAinaHIdbg8Wa8Wa80NaecxfIdba8XaecwfIdbNa8YaeIdbNa81aeclfIdbNMMMg8Wa8WM:tNa8VMh8VaHclfhHaeczfheaAcufgAmbka8V:lh8VkaBaR:lMhBa86a8VMh86kaha86aBa86aB9DgeEUdwahaKa8FaeaDcb9hGgeEBdlaha8FaKaeEBdba8Kcefg8Ka9q9hmbkascjdfcbcj;qbz:tjjjb8Aa9phea9qhHinascjdfaeydbcA4cF8FGgAcFAaAcFA6EcdtfgAaAydbcefBdbaecxfheaHcufgHmbkcbhecbhHinascjdfaefgAydbhXaAaHBdbaXaHfhHaeclfgecj;qb9hmbkcbhea9phHinascjdfaHydbcA4cF8FGgAcFAaAcFA6EcdtfgAaAydbgAcefBdba0aAcdtfaeBdbaHcxfhHa9qaecefge9hmbkadak9RgAci9Uh9sdnalTmbcbhea9mhHinaHaeBdbaHclfhHalaecefge9hmbkkcbh9ta9ncbalz:tjjjbh3aAcO9Uh9ua9sce4h9rcbh8Lcbh8Kdnina9ka0a8Kcdtfydbcx2fg8JIdwgRa879Emea8La9s9pmeJFFuuh8Vdna9ra9q9pmba9ka0a9rcdtfydbcx2fIdwJbb;aZNh8VkdnaRa8V9ETmbaRaU9ETmba8La9u0mdkdna3aOa8JydlgDcdtg9vfg8AydbgAfg9wRbba3aOa8Jydbghcdtg9xfydbgefg9yRbbVmbaYahfRbbh9zdndnaLaecdtfgHclfydbgXaHydbgHSmbaXaH9RhXa8NaAcx2fh8Fa8Naecx2fhaaEaHcitfheindna9maeydbcdtfydbgHaASmba9maeclfydbcdtfydbgKaASmbaHaKSmba8NaKcx2fgKIdba8NaHcx2fgHIdbg8W:tgRaaIdlaHIdlg8X:tg80NaKIdla8X:tg8VaaIdba8W:tgBN:tg8YaRa8FIdla8X:tg86Na8Va8FIdba8W:tg8UN:tg8XNa8VaaIdwaHIdwg81:tg8ZNaKIdwa81:tg8Wa80N:tg80a8Va8FIdwa81:tg83Na8Wa86N:tg8VNa8WaBNaRa8ZN:tg81a8Wa8UNaRa83N:tgRNMMa8Ya8YNa80a80Na81a81NMMa8Xa8XNa8Va8VNaRaRNMMN:rJbbj8:N9FmikaecwfheaXcufgXmbkkdndndndna9zc9:fPdebdkahheina8AydbhAdndna5aecdtgHfydbgecuSmbaOaecdtfydbaASmekdna8EaHfydbgecuSmbaOaecdtfydbaASmekaDheka9maHfaeBdbaQaHfydbgeah9hmbxikkdna8Ea5a5a9xfydbaDSEaQa9xfydbghcdtfydbgecu9hmbaQa9vfydbheka9ma9xfaDBdbaehDka9mahcdtfaDBdbka9yce86bba9wce86bba8JIdwgRaUaUaR9DEhUa9tcefh9tcecda9zceSEa8Lfh8Lxeka9rcefh9rka8Kcefg8Ka9q9hmbkka9tTmddnalTmbcbh8Fcbhhindna9mahcdtgefydbgAahSmbaOaAcdtfydbh8AdnahaOaefydb9hg8JmbaIa8Ac8S2fgeaIahc8S2fgHIdbaeIdbMUdbaeaHIdlaeIdlMUdlaeaHIdwaeIdwMUdwaeaHIdxaeIdxMUdxaeaHIdzaeIdzMUdzaeaHIdCaeIdCMUdCaeaHIdKaeIdKMUdKaeaHId3aeId3MUd3aeaHIdaaeIdaMUdaaeaHId8KaeId8KMUd8KaeaHIdyaeIdyMUdya8MTmba8Ma8Acltfgea8MahcltfgHIdbaeIdbMUdbaeaHIdlaeIdlMUdlaeaHIdwaeIdwMUdwaeaHIdxaeIdxMUdxkaCTmbagaAc8S2fgeagahc8S2gDfgHIdbaeIdbMUdbaeaHIdlaeIdlMUdlaeaHIdwaeIdwMUdwaeaHIdxaeIdxMUdxaeaHIdzaeIdzMUdzaeaHIdCaeIdCMUdCaeaHIdKaeIdKMUdKaeaHId3aeId3MUd3aeaHIdaaeIdaMUdaaeaHId8KaeId8KMUd8KaeaHIdyaeIdyMUdya9oaA2haa8RhHaChXinaHaafgeaHa8FfgAIdbaeIdbMUdbaeclfgKaAclfIdbaKIdbMUdbaecwfgKaAcwfIdbaKIdbMUdbaecxfgeaAcxfIdbaeIdbMUdbaHczfhHaXcufgXmbka8JmbJbbbbJbbjZaIaDfgeIdygR:vaRJbbbb9BEaeIdwa8Na8Acx2fgHIdwgRNaeIdzaHIdbg8VNaeIdaMg8Wa8WMMaRNaeIdlaHIdlg8WNaeIdCaRNaeId3MgRaRMMa8WNaeIdba8VNaeIdxa8WNaeIdKMgRaRMMa8VNaeId8KMMM:lNgRa85a85aR9DEh85ka8Fa9ofh8Fahcefghal9hmbkcbhHa5heindnaeydbgAcuSmbdnaHa9maAcdtgXfydbgA9hmbcuhAa5aXfydbgXcuSmba9maXcdtfydbhAkaeaABdbkaeclfhealaHcefgH9hmbkcbhHa8EheindnaeydbgAcuSmbdnaHa9maAcdtgXfydbgA9hmbcuhAa8EaXfydbgXcuSmba9maXcdtfydbhAkaeaABdbkaeclfhealaHcefgH9hmbkka85aUaCEh85cbhHabhecbhAindnaOa9maeydbcdtfydbg8FcdtfydbgXaOa9maeclfydbcdtfydbgacdtfydbgKSmbaXaOa9maecwfydbcdtfydbg8AcdtfydbghSmbaKahSmbabaHcdtfgXa8FBdbaXcwfa8ABdbaXclfaaBdbaHcifhHkaecxfheaAcifgAad6mbkdndnaTmbaHhdxekdnaHak0mbaHhdxekdna8Sa859FmbaHhdxekJFFuuh8ScbhdabhecbhAindna9ha9iaeydbgXcdtfydbcdtfIdbgRa859ETmbaeclf8Pdbh9AabadcdtfgKaXBdbaKclfa9A83dbaRa8Sa8SaR9EEh8SadcifhdkaecxfheaAcifgAaH6mbkkadak0mbxdkkascNefabadalaOz:cjjjbkdndnadak0mbadhaxekdnaTmbadhaxekdna8Sa879FmbadhaxekcehKina8SJbb;aZNgRa87aRa879DEh8WJbbbbhRdnaSTmba9hheaShHinaeIdbg8VaRa8Va8W9FEaRa8VaR9EEhRaeclfheaHcufgHmbkkJFFuuh8ScbhaabhecbhHindna9ha9iaeydbgAcdtfydbcdtfIdbg8Va8W9ETmbaeclf8Pdbh9AabaacdtfgXaABdbaXclfa9A83dba8Va8Sa8Sa8V9EEh8SaacifhakaecxfheaHcifgHad6mbkdnaKaaad9hVceGmbadhaxdkaRaUaUaR9DEhUaaak9nmecbhKaahda8Sa879FmbkkdnamcjjjjdGTmba9ncbalz:tjjjbh8AdnaaTmbabheaahHina8AaeydbgAfce86bba8AaOaAcdtfydbfce86bbaeclfheaHcufgHmbkkascNefabaaalaOz:cjjjbdndnalTmbcbhXindna8AaXfRbbTmbdnaYaXfRbbgecl0mbceaetcQGmekdnaOaXcdtg8FfydbgeaXSmba8NaXcx2fgHa8Naecx2fgeydwBdwaHae8Pdb83dbxekaIaXc8S2fgKIdygcacJL:3;rUNgRMh87aKIdwg9BaRMh8SaKIdlg9CaRMh8UaKIdbg9DaRMh81aKIdag9EaRa8NaXcx2fg8JIdwg88N:th8ZaKId3g9FaRa8JIdlg89N:th83aKIdKg9Ga8JIdbg8:aRN:th80JbbbbhnaKIdCg9HJbbbbMh85aKIdzg9IJbbbbMhBaKIdxg9JJbbbbMh86dndnaCTmbaXhAinJbbbba87agaAc8S2fgHIdygR:vaRJbbbb9BEhRa8RaAaC2cltfheaHIdaa87Na8ZMh8ZaHId3a87Na83Mh83aHIdKa87Na80Mh80aHIdCa87Na85Mh85aHIdza87NaBMhBaHIdxa87Na86Mh86aHIdwa87Na8SMh8SaHIdla87Na8UMh8UaHIdba87Na81Mh81aChHina8ZaecwfIdbg8VaecxfIdbg8YNaRN:th8Za83aeclfIdbg8Wa8YNaRN:th83a85a8Wa8VNaRN:th85a81aeIdbg8Xa8XNaRN:th81a80a8Xa8YNaRN:th80aBa8Xa8VNaRN:thBa86a8Xa8WNaRN:th86a8Sa8Va8VNaRN:th8Sa8Ua8Wa8WNaRN:th8UaeczfheaHcufgHmbkaQaAcdtfydbgAaX9hmbka8MTmba8MaXcltfgeIdxhxaeIdwh9caeIdlhJaeIdbhRxekJbbbbhxJbbbbh9cJbbbbhJJbbbbhRkaBa81:vg8Wa80Na8Z:ta85aBa86a81:vg8VN:tg8Za8Ua86a8VN:tg8Y:vg8Xa8Va80Na83:tg8UN:th83a9caRa8WN:taJaRa8VN:tg86a8XN:tg85a8SaBa8WN:ta8Za8XN:tgB:vg8S:mh8Za86a8Y:vg9c:mhJdnJbbbbaRaRa81:vg9eN:ta86a9cN:ta85a8SN:tg86:la87J:983:g81NgR9ETmba8Za83NaJa8UNa9ea80Nax:tMMa86:vhnka81:laR9ETmba8Y:laR9ETmbaB:laR9ETmba9e:manNa8W:ma8ZanNa83aB:vMgBNa8V:maJanNa8X:maBNa8Ua8Y:vMMg85Na80:ma81:vMMMh87aLa8FfgeclfydbgHaeydbge9RhhaEaecitfh8FJbbbbhRdnaHaeSgDmbJbbbbhRa8FheahhAina8Naeclfydbcx2fgHIdwa88:tg8Va8VNaHIdba8::tg8Va8VNaHIdla89:tg8Va8VNMMg8Va8Naeydbcx2fgHIdwa88:tg8Wa8WNaHIdba8::tg8Wa8WNaHIdla89:tg8Wa8WNMMg8WaRaRa8W9DEgRaRa8V9DEhRaecwfheaAcufgAmbkaR:rgRaRNhRkaBa88:tg8Va8VNa87a8::tg8Va8VNa85a89:tg8Va8VNMMaR9EmbaKId8KhndnaDmbina8Na8Fclfydbcx2fgeIdba8Na8Fydbcx2fgHIdbg8W:tgRa89aHIdlg8X:tg80NaeIdla8X:tg8Va8:a8W:tg86N:tg8YaRa85a8X:tg8SNa8Va87a8W:tg8UN:tg8XNa8Va88aHIdwg81:tg8ZNaeIdwa81:tg8Wa80N:tg80a8VaBa81:tg83Na8Wa8SN:tg8VNa8Wa86NaRa8ZN:tg81a8Wa8UNaRa83N:tgRNMMa8Ya8YNa80a80Na81a81NMMa8Xa8XNa8Va8VNaRaRNMMN:rJbbj8:N9Fmda8Fcwfh8FahcufghmbkkJbbbbJbbjZac:vacJbbbb9BEgRa9BaBNa9Ia87Na9EMg8Va8VMMaBNa9Ca85Na9HaBNa9FMg8Va8VMMa85Na9Da87Na9Ja85Na9GMg8Va8VMMa87NanMMM:lNaRa9Ba88Na9Ia8:Na9EMg8Va8VMMa88Na9Ca89Na9Ha88Na9FMg8Va8VMMa89Na9Da8:Na9Ja89Na9GMg8Va8VMMa8:NanMMM:lNJbb;aZNJ:983:g81M9Emba8JaBUdwa8Ja85Udla8Ja87UdbkaXcefgXal9hmbkdnaCmbcbhCxdkcbhXindna8AaXfRbbTmbaOaXcdtgefydbaX9hmbaYaXfhhaQaefh8Ja8NaXcx2fhAa8PaXaC2cdtfhDcbhEincuhLdnahRbbci9hmbaXhLa8JydbgeaXSmba8PaEcdtgHfhKaDaHfIdbhRaXhLinaLhHcuhLdnaKaeaC2cdtfIdbaR9CmbaHcuSmbaHhLagaec8S2fIdyagaHc8S2fIdy9ETmbaehLkaQaecdtfydbgeaX9hmbkka8PaEcdtfhKa8RaEcltfh8FaXheinaKaeaC2cdtfJbbbbJbbjZagaeaLaLcuSEgHc8S2fIdygR:vaRJbbbb9BEa8FaHaC2cltfgHIdwaAIdwNaHIdbaAIdbNaHIdlaAIdlNMMaHIdxMNUdbaQaecdtfydbgeaX9hmbkaEcefgEaC9hmbkkaXcefgXal9hmbxdkkaCmbcbhCkaiavaoarawaCala8Na8Pazasayasc1efaYa8Aaqz:hjjjbkdnamcjjjjlGTmbazmbaaTmbabhecbhLinaYaeydbgAfRbbc3thQaecwfgXydbhHcjjjj94hCdna5aAcdtgEfydbaeclfgKydbgOSmbcjjjj94cba8EaOcdtfydbaASEhCkaeaQaCVaAVBdbaYaOfRbbc3th8Fcjjjj94hCcjjjj94hQdna5aOcdtfydbaHSmbcjjjj94cba8EaHcdtfydbaOSEhQkaKa8FaQVaOVBdbaYaHfRbbc3thOdna5aHcdtfydbaASmbcjjjj94cba8EaEfydbaHSEhCkaXaOaCVaHVBdbaecxfheaLcifgLaa6mbkkdnazTmbaaTmbaaheinabazabydbcdtfydbBdbabclfhbaecufgembkkdnaPTmbaPaZaU:rNUdbkdnasyd;8egHTmbaHcdtasc:Ceffc98fheinaeydbcbyd:m:H:cjbH:bjjjbbaec98fheaHcufgHmbkkascj;sbf8Kjjjjbaak;Yieouabydlhvabydbclfcbaicdtz:tjjjbhoadci9UhrdnadTmbdnalTmbaehwadhDinaoalawydbcdtfydbcdtfgqaqydbcefBdbawclfhwaDcufgDmbxdkkaehwadhDinaoawydbcdtfgqaqydbcefBdbawclfhwaDcufgDmbkkdnaiTmbcbhDaohwinawydbhqawaDBdbawclfhwaqaDfhDaicufgimbkkdnadci6mbinaecwfydbhwaeclfydbhDaeydbhidnalTmbalawcdtfydbhwalaDcdtfydbhDalaicdtfydbhikavaoaicdtfgqydbcitfaDBdbavaqydbcitfawBdlaqaqydbcefBdbavaoaDcdtfgqydbcitfawBdbavaqydbcitfaiBdlaqaqydbcefBdbavaoawcdtfgwydbcitfaiBdbavawydbcitfaDBdlawawydbcefBdbaecxfhearcufgrmbkkabydbcbBdbk:todDue99aicd4aifhrcehwinawgDcethwaDar6mbkcuaDcdtgraDcFFFFi0Ecbyd1:H:cjbHjjjjbbhwaoaoyd9GgqcefBd9GaoaqcdtfawBdbawcFearz:tjjjbhkdnaiTmbalcd4hlaDcufhxcbhminamhDdnavTmbavamcdtfydbhDkcbadaDal2cdtfgDydlgwawcjjjj94SEgwcH4aw7c:F:b:DD2cbaDydbgwawcjjjj94SEgwcH4aw7c;D;O:B8J27cbaDydwgDaDcjjjj94SEgDcH4aD7c:3F;N8N27axGhwamcdthPdndndnavTmbakawcdtfgrydbgDcuSmeadavaPfydbal2cdtfgsIdbhzcehqinaqhrdnadavaDcdtfydbal2cdtfgqIdbaz9CmbaqIdlasIdl9CmbaqIdwasIdw9BmlkarcefhqakawarfaxGgwcdtfgrydbgDcu9hmbxdkkakawcdtfgrydbgDcuSmbadamal2cdtfgsIdbhzcehqinaqhrdnadaDal2cdtfgqIdbaz9CmbaqIdlasIdl9CmbaqIdwasIdw9BmikarcefhqakawarfaxGgwcdtfgrydbgDcu9hmbkkaramBdbamhDkabaPfaDBdbamcefgmai9hmbkkakcbyd:m:H:cjbH:bjjjbbaoaoyd9GcufBd9GdnaeTmbaiTmbcbhDaehwinawaDBdbawclfhwaiaDcefgD9hmbkcbhDaehwindnaDabydbgrSmbawaearcdtfgrydbBdbaraDBdbkabclfhbawclfhwaiaDcefgD9hmbkkk;:odvuv998Jjjjjbca9Rgocbyd1:G:cjbBdKaocb8Pdj:G:cjb83izaocbydN:G:cjbBdwaocb8Pd:m:G:cjb83ibdnadTmbaicd4hrdnabmbdnalTmbcbhwinaealawcdtfydbar2cdtfhDcbhiinaoczfaifgqaDaifIdbgkaqIdbgxaxak9EEUdbaoaifgqakaqIdbgxaxak9DEUdbaiclfgicx9hmbkawcefgwad9hmbxikkarcdthwcbhDincbhiinaoczfaifgqaeaifIdbgkaqIdbgxaxak9EEUdbaoaifgqakaqIdbgxaxak9DEUdbaiclfgicx9hmbkaeawfheaDcefgDad9hmbxdkkdnalTmbcbhwinabawcx2fgiaealawcdtfydbar2cdtfgDIdbUdbaiaDIdlUdlaiaDIdwUdwcbhiinaoczfaifgqaDaifIdbgkaqIdbgxaxak9EEUdbaoaifgqakaqIdbgxaxak9DEUdbaiclfgicx9hmbkawcefgwad9hmbxdkkarcdthlcbhwaehDinabawcx2fgiaeawar2cdtfgqIdbUdbaiaqIdlUdlaiaqIdwUdwcbhiinaoczfaifgqaDaifIdbgkaqIdbgxaxak9EEUdbaoaifgqakaqIdbgxaxak9DEUdbaiclfgicx9hmbkaDalfhDawcefgwad9hmbkkJbbbbaoIdbaoIdzgx:tgkakJbbbb9DEgkaoIdlaoIdCgm:tgPaPak9DEgkaoIdwaoIdKgP:tgsasak9DEhsdnabTmbadTmbJbbbbJbbjZas:vasJbbbb9BEhkinabakabIdbax:tNUdbabclfgoakaoIdbam:tNUdbabcwfgoakaoIdbaP:tNUdbabcxfhbadcufgdmbkkdnavTmbavaPUdwavamUdlavaxUdbkask:WlewudnaeTmbcbhvabhoinaoavBdbaoclfhoaeavcefgv9hmbkkdnaiTmbcbhrinadarcdtfhwcbhDinalawaDcdtgvyd:G:G:cjbcdtfydbcdtfydbhodnalawavfydbcdtfydbgqabaqcdtfgkydbgvSmbinakabavgqcdtfgxydbgvBdbaxhkaqav9hmbkkdnaoabaocdtfgkydbgvSmbinakabavgocdtfgxydbgvBdbaxhkaoav9hmbkkdnaqaoSmbabaqaoaqao0Ecdtfaqaoaqao6EBdbkaDcefgDci9hmbkarcifgrai6mbkkdnaembcbskcbhxindnalaxcdtgvfydbax9hmbaxhodnaxabavfgDydbgvSmbaDhqinaqabavgocdtfgkydbgvBdbakhqaoav9hmbkkaDaoBdbkaxcefgxae9hmbkcbhkabhvcbhoindndnaoalydbgq9hmbdnaoavydbgq9hmbavakBdbakcefhkxdkavabaqcdtfydbBdbxekavabaqcdtfydbBdbkalclfhlavclfhvaeaocefgo9hmbkakk;jiilud99euabcbaecltz:tjjjbhvdnalTmbadhoaihralhwinarcwfIdbhDarclfIdbhqavaoydbcltfgkarIdbakIdbMUdbakaqakIdlMUdlakaDakIdwMUdwakakIdxJbbjZMUdxaoclfhoarcxfhrawcufgwmbkkdnaeTmbavhkaehrinakcxfgoIdbhDaocbBdbakakIdbJbbbbJbbjZaD:vaDJbbbb9BEgDNUdbakclfgoaDaoIdbNUdbakcwfgoaDaoIdbNUdbakczfhkarcufgrmbkkdnalTmbinavadydbcltfgkaicwfIdbakIdw:tgDaDNaiIdbakIdb:tgDaDNaiclfIdbakIdl:tgDaDNMMgDakIdxgqaqaD9DEUdxadclfhdaicxfhialcufglmbkkdnaeTmbavcxfhkinabakIdbUdbakczfhkabclfhbaecufgembkkk:moerudnaoTmbaecd4hzdnavTmbaicd4hHavcdthOcbhAindnaPaAfRbbTmbaAhednaDTmbaDaAcdtfydbhekdnasTmbasaefRbbceGmekdnamaAfRbbclSmbabaeaz2cdtfgiaraAcx2fgCIdbakNaxIdbMUdbaiaCIdlakNaxIdlMUdlaiaCIdwakNaxIdwMUdwkadaeaH2cdtfhXaqheawhiavhCinaXaeydbcdtgQfaiIdbalaQfIdb:vUdbaeclfheaiclfhiaCcufgCmbkkawaOfhwaAcefgAao9hmbxdkkdnasmbcbheaDhiindnaPaefRbbTmbaehCdnaDTmbaiydbhCkamaefRbbclSmbabaCaz2cdtfgCarIdbakNaxIdbMUdbaCarclfIdbakNaxIdlMUdlaCarcwfIdbakNaxIdwMUdwkaiclfhiarcxfhraoaecefge9hmbxdkkdnaDTmbindnaPRbbTmbasaDydbgefRbbceGmbamRbbclSmbabaeaz2cdtfgearIdbakNaxIdbMUdbaearclfIdbakNaxIdlMUdlaearcwfIdbakNaxIdwMUdwkaPcefhPaDclfhDamcefhmarcxfhraocufgombxdkkazcdthicbheindnaPaefRbbTmbasaefRbbceGmbamaefRbbclSmbabarIdbakNaxIdbMUdbabclfarclfIdbakNaxIdlMUdbabcwfarcwfIdbakNaxIdwMUdbkarcxfhrabaifhbaoaecefge9hmbkkk8MbabaeadaialavcbcbcbcbcbaoarawaDz:bjjjbk8MbabaeadaialavaoarawaDaqakaxamaPz:bjjjbkRbababaeadaialavaoarawaDaqakaxcjjjjdVamz:bjjjbk:g8Koque99due99duq998Jjjjjbc;Wb9Rgq8Kjjjjbcbhkaqcxfcbc;Kbz:tjjjb8Aaqcualcx2alc;v:Q;v:Qe0Ecbyd1:H:cjbHjjjjbbgxBdxaqceBd2axaialavcbcbz:ejjjb8AaqcualcdtalcFFFFi0Egmcbyd1:H:cjbHjjjjbbgiBdzaqcdBd2dndnJFF959eJbbjZawJbbjZawJbbjZ9DE:vawJ9VO:d869DEgw:lJbbb9p9DTmbaw:OhPxekcjjjj94hPkadci9Uhsarco9UhzdndnaombaPcd9imekdnalTmbaPcuf:YhwdnaoTmbcbhvaihHaxhOindndnaoavfRbbceGTmbavcjjjjlVhAxekdndnaOclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhAxekcjjjj94hAkaAcqthAdndnaOcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaAaXVhAdndnaOIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaAaXcCtVhAkaHaABdbaHclfhHaOcxfhOalavcefgv9hmbxdkkaxhvaihOalhHindndnavIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhAxekcjjjj94hAkaAcCthAdndnavclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaXcqtaAVhAdndnavcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaOaAaXVBdbavcxfhvaOclfhOaHcufgHmbkkadTmbcbhkaehvcbhOinakaiavclfydbcdtfydbgHaiavcwfydbcdtfydbgA9haiavydbcdtfydbgXaH9haXaA9hGGfhkavcxfhvaOcifgOad6mbkkarci9UhQdndnaz:Z:rJbbbZMgw:lJbbb9p9DTmbaw:Ohvxekcjjjj94hvkaQ:ZhLcbhKc:bwhzdninakaQ9pmeazaP9Rcd9imeavazcufgOavaO9iEaPcefavaP9kEhYdnalTmbaYcuf:YhwdnaoTmbcbhOaihHaxhvindndnaoaOfRbbceGTmbaOcjjjjlVhAxekdndnavclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhAxekcjjjj94hAkaAcqthAdndnavcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaAaXVhAdndnavIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaAaXcCtVhAkaHaABdbaHclfhHavcxfhvalaOcefgO9hmbxdkkaxhvaihOalhHindndnavIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhAxekcjjjj94hAkaAcCthAdndnavclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaXcqtaAVhAdndnavcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaOaAaXVBdbavcxfhvaOclfhOaHcufgHmbkkcbhOdnadTmbaehvcbhHinaOaiavclfydbcdtfydbgAaiavcwfydbcdtfydbgX9haiavydbcdtfydbgraA9haraX9hGGfhOavcxfhvaHcifgHad6mbkkdnas:ZgCaL:taY:Ygwaz:Y:tg8ANak:ZgEaO:Zg3:tNaEaL:tawaP:Y:tg5Na3aC:tNMg8EJbbbb9BmbaCaE:ta5a8Aa3aL:tNNNa8E:vawMhwkdndnaOaQ0mbaOhkaYhPxekaOhsaYhzkdndnaKcl0mbdnawJbbbZMgw:lJbbb9p9DTmbaw:Ohvxdkcjjjj94hvxekaPazfcd9ThvkaKcefgKcs9hmbkkdndndnakmbJbbjZhwcbhOcdhvaDmexdkalcd4alfhHcehOinaOgvcethOavaH6mbkcbhOaqcuavcdtgYavcFFFFi0Ecbyd1:H:cjbHjjjjbbgKBdCaqciBd2aqamcbyd1:H:cjbHjjjjbbgzBdKaqclBd2dndndndnalTmbaPcuf:YhwaoTmecbhOaihAaxhHindndnaoaOfRbbceGTmbaOcjjjjlVhXxekdndnaHclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaXcqthXdndnaHcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:Ohrxekcjjjj94hrkaXarVhXdndnaHIdbawNJbbbZMgC:lJbbb9p9DTmbaC:Ohrxekcjjjj94hrkaXarcCtVhXkaAaXBdbaAclfhAaHcxfhHalaOcefgO9hmbxikkaKcFeaYz:tjjjb8AcbhPcbhvxdkaxhOaihHalhAindndnaOIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaXcCthXdndnaOclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:Ohrxekcjjjj94hrkarcqtaXVhXdndnaOcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:Ohrxekcjjjj94hrkaHaXarVBdbaOcxfhOaHclfhHaAcufgAmbkkaKcFeaYz:tjjjbhravcufhocbhPcbhYindndndnaraiaYcdtgKfydbgAcm4aA7c:v;t;h;Ev2gvcs4av7aoGgHcdtfgXydbgOcuSmbcehvinaiaOcdtgOfydbaASmdaHavfhOavcefhvaraOaoGgHcdtfgXydbgOcu9hmbkkaXaYBdbaPhvaPcefhPxekazaOfydbhvkazaKfavBdbaYcefgYal9hmbkcuaPc8S2gOaPc;D;O;f8U0EhvkcbhXaqavcbyd1:H:cjbHjjjjbbgvBd3aqcvBd2avcbaOz:tjjjbhOdnadTmbaehiinaxaiclfydbgrcx2fgvIdbaxaiydbgocx2fgHIdbg3:tgCaxaicwfydbgYcx2fgAIdlaHIdlg8A:tgwNavIdla8A:tgEaAIdba3:tg8EN:tgLaLNaEaAIdwaHIdwg5:tg8FNavIdwa5:tgEawN:tgwawNaEa8ENaCa8FN:tgCaCNMMg8E:rhEJbbnnJbbjZazaocdtfydbgvazarcdtfydbgASavazaYcdtfydbgrSGgHEh8Fdna8EJbbbb9ETmbaLaE:vhLaCaE:vhCawaE:vhwkaOavc8S2fgvavIdbawa8FaE:rNgEawNNg8FMUdbavaCaEaCNgaNghavIdlMUdlavaLaEaLNg8ENggavIdwMUdwavawaaNgaavIdxMUdxava8EawNg8JavIdzMUdzavaCa8ENg8EavIdCMUdCavawaEaLa5Nawa3Na8AaCNMM:mg8ANg3NgwavIdKMUdKavaCa3NgCavId3MUd3avaLa3NgLavIdaMUdaava3a8ANg3avId8KMUd8KavaEavIdyMUdydnaHmbaOaAc8S2fgva8FavIdbMUdbavahavIdlMUdlavagavIdwMUdwavaaavIdxMUdxava8JavIdzMUdzava8EavIdCMUdCavawavIdKMUdKavaCavId3MUd3avaLavIdaMUdaava3avId8KMUd8KavaEavIdyMUdyaOarc8S2fgva8FavIdbMUdbavahavIdlMUdlavagavIdwMUdwavaaavIdxMUdxava8JavIdzMUdzava8EavIdCMUdCavawavIdKMUdKavaCavId3MUd3avaLavIdaMUdaava3avId8KMUd8KavaEavIdyMUdykaicxfhiaXcifgXad6mbkkcbhAaqcuaPcdtgvaPcFFFFi0Egicbyd1:H:cjbHjjjjbbgHBdaaqcoBd2aqaicbyd1:H:cjbHjjjjbbgiBd8KaqcrBd2aHcFeavz:tjjjbhYdnalTmbazhHinJbbbbJbbjZaOaHydbgXc8S2fgvIdygw:vawJbbbb9BEavIdwaxcwfIdbgwNavIdzaxIdbgCNavIdaMgLaLMMawNavIdlaxclfIdbgLNavIdCawNavId3MgwawMMaLNavIdbaCNavIdxaLNavIdKMgwawMMaCNavId8KMMM:lNhwdndnaYaXcdtgvfgXydbcuSmbaiavfIdbaw9ETmekaXaABdbaiavfawUdbkaHclfhHaxcxfhxalaAcefgA9hmbkkdndnaPmbJbbbbhwxekJbbbbhwinaiIdbgCawawaC9DEhwaiclfhiaPcufgPmbkaw:rhwkakcd4akfhOcehiinaigvcethiavaO6mbkcbhOaqcuavcdtgiavcFFFFi0Ecbyd1:H:cjbHjjjjbbgHBdyaHcFeaiz:tjjjbhXdnadTmbavcufhrcbhPcbhxindnazaeaxcdtfgvydbcdtfydbgiazavclfydbcdtfydbgOSmbaiazavcwfydbcdtfydbgvSmbaOavSmbaYavcdtfydbhAdndnaYaOcdtfydbgvaYaicdtfydbgi9pmbavaA9pmbaAhlaihoavhAxekdnaAai9pmbaAav9pmbaihlavhoxekavhlaAhoaihAkabaPcx2fgvaABdbavcwfaoBdbavclfalBdbdnaXaoc:3F;N8N2alc:F:b:DD27aAc;D;O:B8J27arGgOcdtfgvydbgicuSmbcehHinaHhvdnabaicx2fgiydbaA9hmbaiydlal9hmbaiydwaoSmikavcefhHaXaOavfarGgOcdtfgvydbgicu9hmbkkavaPBdbaPcefhPkaxcifgxad6mbkaPci2hOkcwhvaDTmekaDawUdbkavcdthvaqcxfc98fhiinaiavfydbcbyd:m:H:cjbH:bjjjbbavc98fgvmbkaqc;Wbf8KjjjjbaOk:3ldrue9:8Jjjjjbc;Wb9Rgr8Kjjjjbcbhwarcxfcbc;Kbz:tjjjb8AdnabaeSmbabaeadcdtzMjjjb8AkarcualcdtalcFFFFi0EgDcbyd1:H:cjbHjjjjbbgqBdxarceBd2aqcbaialavcbarcxfz:djjjbcualcx2alc;v:Q;v:Qe0Ecbyd1:H:cjbHjjjjbbhkarcxfaryd2gxcdtfakBdbaraxcefgmBd2akaialavcbcbz:ejjjb8AarcxfamcdtfaDcbyd1:H:cjbHjjjjbbgiBdbaraxcdfgvBd2arcxfavcdtfcuaialaeadaqz:fjjjbgecltaecjjjjiGEcbyd1:H:cjbHjjjjbbgqBdbaqaeaiakalz:gjjjbaxcifhkdnadTmbaoaoNhocbhwabhlcbheindnaqaialydbgvcdtfydbcdtfIdbao9ETmbalclf8PdbhPabawcdtfgDavBdbaDclfaP83dbawcifhwkalcxfhlaecifgead6mbkkdnakTmbaxcdtarcxffcwfhlinalydbcbyd:m:H:cjbH:bjjjbbalc98fhlakcufgkmbkkarc;Wbf8Kjjjjbawk:WCoDud99vue99vuv998Jjjjjbc;Wb9Rgw8KjjjjbdndnarmbcbhDxekawcxfcbc;Kbz:tjjjb8Aawcuadcx2adc;v:Q;v:Qe0Ecbyd1:H:cjbHjjjjbbgqBdxawceBd2aqaeadaicbcbz:ejjjb8AawcuadcdtadcFFFFi0Egkcbyd1:H:cjbHjjjjbbgxBdzawcdBd2adcd4adfhmceheinaegicetheaiam6mbkcbhPawcuaicdtgsaicFFFFi0Ecbyd1:H:cjbHjjjjbbgzBdCawciBd2dndnar:ZgH:rJbbbZMgO:lJbbb9p9DTmbaO:Ohexekcjjjj94hekaicufhAc:bwhCcbhXadhQcbhLinaeaCcufgiaeai9iEaPcefaeaP9kEhDdndnadTmbaDcuf:YhOaqhiaxheadhmindndnaiIdbaONJbbbZMgK:lJbbb9p9DTmbaK:OhYxekcjjjj94hYkaYcCthYdndnaiclfIdbaONJbbbZMgK:lJbbb9p9DTmbaK:Oh8Axekcjjjj94h8Aka8AcqtaYVhYdndnaicwfIdbaONJbbbZMgK:lJbbb9p9DTmbaK:Oh8Axekcjjjj94h8AkaeaYa8AVBdbaicxfhiaeclfheamcufgmmbkazcFeasz:tjjjbhEcbh3cbh5indnaEaxa5cdtfydbgYcm4aY7c:v;t;h;Ev2gics4ai7aAGgmcdtfg8AydbgecuSmbaeaYSmbcehiinaEamaifaAGgmcdtfg8AydbgecuSmeaicefhiaeaY9hmbkka8AaYBdba3aecuSfh3a5cefg5ad9hmbxdkkazcFeasz:tjjjb8Acbh3kdnaQ:ZgKaH:taD:YgOaC:Y:tg8ENaX:Zg8Fa3:Zga:tNa8FaH:taOaP:Y:tghNaaaK:tNMggJbbbb9BmbaKa8F:taha8EaaaH:tNNNag:vaOMhOkaPaDa3ar0giEhPaXa3aiEhXdna3arSmbaDaCaiEgCaP9Rcd9imbdndnaLcl0mbdnaOJbbbZMgO:lJbbb9p9DTmbaO:Ohexdkcjjjj94hexekaPaCfcd9Theka3aQaiEhQaLcefgLcs9hmekkdndnaXmbcihicbhDxekcbhiawakcbyd1:H:cjbHjjjjbbg5BdKawclBd2aPcuf:YhKdndnadTmbaqhiaxheadhmindndnaiIdbaKNJbbbZMgO:lJbbb9p9DTmbaO:OhYxekcjjjj94hYkaYcCthYdndnaiclfIdbaKNJbbbZMgO:lJbbb9p9DTmbaO:Oh8Axekcjjjj94h8Aka8AcqtaYVhYdndnaicwfIdbaKNJbbbZMgO:lJbbb9p9DTmbaO:Oh8Axekcjjjj94h8AkaeaYa8AVBdbaicxfhiaeclfheamcufgmmbkazcFeasz:tjjjbhEcbhDcbh3indndndnaEaxa3cdtgCfydbgYcm4aY7c:v;t;h;Ev2gics4ai7aAGgmcdtfg8AydbgecuSmbcehiinaxaecdtgefydbaYSmdamaifheaicefhiaEaeaAGgmcdtfg8Aydbgecu9hmbkka8Aa3BdbaDhiaDcefhDxeka5aefydbhika5aCfaiBdba3cefg3ad9hmbkcuaDc32giaDc;j:KM;jb0EhexekazcFeasz:tjjjb8AcbhDcbhekawaecbyd1:H:cjbHjjjjbbgeBd3awcvBd2aecbaiz:tjjjbh8Aavcd4hxdnadTmbdnalTmbaxcdthEa5hYaqhealhmadhAina8AaYydbc32fgiaeIdbaiIdbMUdbaiaeclfIdbaiIdlMUdlaiaecwfIdbaiIdwMUdwaiamIdbaiIdxMUdxaiamclfIdbaiIdzMUdzaiamcwfIdbaiIdCMUdCaiaiIdKJbbjZMUdKaYclfhYaecxfheamaEfhmaAcufgAmbxdkka5hmaqheadhYina8Aamydbc32fgiaeIdbaiIdbMUdbaiaeclfIdbaiIdlMUdlaiaecwfIdbaiIdwMUdwaiaiIdxJbbbbMUdxaiaiIdzJbbbbMUdzaiaiIdCJbbbbMUdCaiaiIdKJbbjZMUdKamclfhmaecxfheaYcufgYmbkkdnaDTmba8AhiaDheinaiaiIdbJbbbbJbbjZaicKfIdbgO:vaOJbbbb9BEgONUdbaiclfgmaOamIdbNUdbaicwfgmaOamIdbNUdbaicxfgmaOamIdbNUdbaiczfgmaOamIdbNUdbaicCfgmaOamIdbNUdbaic3fhiaecufgembkkcbhYawcuaDcdtgCaDcFFFFi0Egicbyd1:H:cjbHjjjjbbgeBdaawcoBd2awaicbyd1:H:cjbHjjjjbbgEBd8KaecFeaCz:tjjjbh3dnadTmbaoJbbjZJbbjZaK:vaPceSENgOaONhKaxcdthxalheinaKaec;8:G:cjbalEgmIdwa8Aa5ydbgAc32fgiIdC:tgOaONamIdbaiIdx:tgOaONamIdlaiIdz:tgOaONMMNaqcwfIdbaiIdw:tgOaONaqIdbaiIdb:tgOaONaqclfIdbaiIdl:tgOaONMMMhOdndna3aAcdtgifgmydbcuSmbaEaifIdbaO9ETmekamaYBdbaEaifaOUdbka5clfh5aqcxfhqaeaxfheadaYcefgY9hmbkkaba3aCzMjjjb8Acrhikaicdthiawcxfc98fheinaeaifydbcbyd:m:H:cjbH:bjjjbbaic98fgimbkkawc;Wbf8KjjjjbaDk:Pdidui99ducbhi8Jjjjjbca9Rglcbyd1:G:cjbBdKalcb8Pdj:G:cjb83izalcbydN:G:cjbBdwalcb8Pd:m:G:cjb83ibdndnaembJbbjFhvJbbjFhoJbbjFhrxekadcd4cdthwincbhdinalczfadfgDabadfIdbgvaDIdbgoaoav9EEUdbaladfgDavaDIdbgoaoav9DEUdbadclfgdcx9hmbkabawfhbaicefgiae9hmbkalIdwalIdK:thralIdlalIdC:thoalIdbalIdz:thvkJbbbbavavJbbbb9DEgvaoaoav9DEgvararav9DEk9DeeuabcFeaicdtz:tjjjbhlcbhbdnadTmbindnalaeydbcdtfgiydbcu9hmbaiabBdbabcefhbkaeclfheadcufgdmbkkabk;Bidqui998Jjjjjbc;Wb9Rgl8Kjjjjbalcxfcbc;Kbz:tjjjb8Aadcd4adfhvcehoinaogrcethoarav6mbkalcuarcdtgoarcFFFFi0Ecbyd1:H:cjbHjjjjbbgvBdxavcFeaoz:tjjjbhwdnadTmbaicd4hDarcufhqcbhkindndnawcbaeakaD2cdtfgrydlgiaicjjjj94SEgocH4ao7c:F:b:DD2cbarydbgxaxcjjjj94SEgocH4ao7c;D;O:B8J27cbarydwgmamcjjjj94SEgrcH4ar7c:3F;N8N27aqGgvcdtfgrydbgocuSmbam::hPai::hsax::hzcehiinaihrdnaeaoaD2cdtfgiIdbaz9CmbaiIdlas9CmbaiIdwaP9BmikarcefhiawavarfaqGgvcdtfgrydbgocu9hmbkkarakBdbakhokabakcdtfaoBdbakcefgkad9hmbkkalydxcbyd:m:H:cjbH:bjjjbbalc;Wbf8Kjjjjbk9teiucbcbyd:q:H:cjbgeabcifc98GfgbBd:q:H:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaeczfheaiczfhiadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabk9teiucbcbyd:q:H:cjbgeabcrfc94GfgbBd:q:H:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikTeeucbabcbyd:q:H:cjbge9Rcifc98GaefgbBd:q:H:cjbdnabZbcztge9nmbabae9RcFFifcz4nb8Akkk:Kedbcj:Gdk1eFFuuFFuuFFuuFFuFFFuFFFuFbbbbbbbbebbbdbbbbbbbebbbebbbdbbbbbbbbbbbeeeeebebbebbebebbbeebbbbbbbbbbbbeeeeeebebbeeebeebbbbebebbbbbbbbbbbbbbbbbbc1:Hdkxebbbdbbb:G:qbb", a = new Uint8Array([
			32,
			0,
			65,
			2,
			1,
			106,
			34,
			33,
			3,
			128,
			11,
			4,
			13,
			64,
			6,
			253,
			10,
			7,
			15,
			116,
			127,
			5,
			8,
			12,
			40,
			16,
			19,
			54,
			20,
			9,
			27,
			255,
			113,
			17,
			42,
			67,
			24,
			23,
			146,
			148,
			18,
			14,
			22,
			45,
			70,
			69,
			56,
			114,
			101,
			21,
			25,
			63,
			75,
			136,
			108,
			28,
			118,
			29,
			73,
			115
		]);
		if (typeof WebAssembly != "object") return { supported: !1 };
		var t, i = WebAssembly.instantiate(s(e), {}).then(function(o) {
			t = o.instance, t.exports.__wasm_call_ctors();
		});
		function s(o) {
			for (var g = new Uint8Array(o.length), m = 0; m < o.length; ++m) {
				var k = o.charCodeAt(m);
				g[m] = k > 96 ? k - 97 : k > 64 ? k - 39 : k + 4;
			}
			for (var I = 0, m = 0; m < o.length; ++m) g[I++] = g[m] < 60 ? a[g[m]] : (g[m] - 60) * 64 + g[++m];
			return g.buffer.slice(0, I);
		}
		function n(o) {
			if (!o) throw new Error("Assertion failed");
		}
		function r(o) {
			return new Uint8Array(o.buffer, o.byteOffset, o.byteLength);
		}
		function d(o, g, m, k) {
			var I = t.exports.sbrk, M = I(m * 4), H = I(m * k * 4), v = new Uint8Array(t.exports.memory.buffer);
			v.set(r(g), H), o(M, H, m, k * 4), v = new Uint8Array(t.exports.memory.buffer);
			var z = new Uint32Array(m);
			return new Uint8Array(z.buffer).set(v.subarray(M, M + m * 4)), I(M - I(0)), z;
		}
		function c(o, g, m) {
			var k = t.exports.sbrk, I = k(g.length * 4), M = k(m * 4), H = new Uint8Array(t.exports.memory.buffer), v = r(g);
			H.set(v, I);
			var z = o(M, I, g.length, m);
			H = new Uint8Array(t.exports.memory.buffer);
			var w = new Uint32Array(m);
			new Uint8Array(w.buffer).set(H.subarray(M, M + m * 4)), k(I - k(0));
			for (var N = 0; N < g.length; ++N) g[N] = w[g[N]];
			return [w, z];
		}
		function h(o) {
			for (var g = 0, m = 0; m < o.length; ++m) {
				var k = o[m];
				g = g < k ? k : g;
			}
			return g;
		}
		function b(o, g, m, k, I, M, H, v, z) {
			var w = t.exports.sbrk, N = w(4), U = w(m * 4), C = w(I * M), A = w(m * 4), R = new Uint8Array(t.exports.memory.buffer);
			R.set(r(k), C), R.set(r(g), A);
			var F = o(U, A, m, C, I, M, H, v, z, N);
			R = new Uint8Array(t.exports.memory.buffer);
			var B = new Uint32Array(F);
			r(B).set(R.subarray(U, U + F * 4));
			var X = new Float32Array(1);
			return r(X).set(R.subarray(N, N + 4)), w(N - w(0)), [B, X[0]];
		}
		function l(o, g, m, k, I, M, H, v, z, w, N, U, C) {
			var A = t.exports.sbrk, R = A(4), F = A(m * 4), B = A(I * M), X = A(I * v), D = A(z.length * 4), Q = A(m * 4), J = w ? A(I) : 0, L = new Uint8Array(t.exports.memory.buffer);
			L.set(r(k), B), L.set(r(H), X), L.set(r(z), D), L.set(r(g), Q), w && L.set(r(w), J);
			var Na = o(F, Q, m, B, I, M, X, v, D, z.length, J, N, U, C, R);
			L = new Uint8Array(t.exports.memory.buffer);
			var Rt = new Uint32Array(Na);
			r(Rt).set(L.subarray(F, F + Na * 4));
			var Ft = new Float32Array(1);
			return r(Ft).set(L.subarray(R, R + 4)), A(R - A(0)), [Rt, Ft[0]];
		}
		function f(o, g, m, k, I, M, H, v, z, w, N, U, C) {
			var A = t.exports.sbrk, R = A(4), F = A(I * M), B = A(I * v), X = A(z.length * 4), D = A(m * 4), Q = w ? A(I) : 0, J = new Uint8Array(t.exports.memory.buffer);
			J.set(r(k), F), J.set(r(H), B), J.set(r(z), X), J.set(r(g), D), w && J.set(r(w), Q);
			var L = o(D, m, F, I, M, B, v, X, z.length, Q, N, U, C, R);
			J = new Uint8Array(t.exports.memory.buffer), r(g).set(J.subarray(D, D + L * 4)), r(k).set(J.subarray(F, F + I * M)), r(H).set(J.subarray(B, B + I * v));
			var Na = new Float32Array(1);
			return r(Na).set(J.subarray(R, R + 4)), A(R - A(0)), [L, Na[0]];
		}
		function u(o, g, m, k) {
			var I = t.exports.sbrk, M = I(m * k);
			new Uint8Array(t.exports.memory.buffer).set(r(g), M);
			var H = o(M, m, k);
			return I(M - I(0)), H;
		}
		function y(o, g, m, k, I, M, H, v) {
			var z = t.exports.sbrk, w = z(v * 4), N = z(m * k), U = I ? z(m * M) : 0, C = new Uint8Array(t.exports.memory.buffer);
			C.set(r(g), N), I && C.set(r(I), U);
			var A = o(w, N, m, k, U, M, H, v);
			C = new Uint8Array(t.exports.memory.buffer);
			var R = new Uint32Array(A);
			return r(R).set(C.subarray(w, w + A * 4)), z(w - z(0)), R;
		}
		function x(o, g, m, k, I, M, H, v, z) {
			var w = t.exports.sbrk, N = w(4), U = w(m * 4), C = w(I * M), A = w(m * 4), R = H ? w(I) : 0, F = new Uint8Array(t.exports.memory.buffer);
			F.set(r(k), C), F.set(r(g), A), H && F.set(r(H), R);
			var B = o(U, A, m, C, I, M, R, v, z, N);
			F = new Uint8Array(t.exports.memory.buffer);
			var X = new Uint32Array(B);
			r(X).set(F.subarray(U, U + B * 4));
			var D = new Float32Array(1);
			return r(D).set(F.subarray(N, N + 4)), w(N - w(0)), [X, D[0]];
		}
		function j(o, g, m, k, I, M, H) {
			var v = t.exports.sbrk, z = v(m * 4), w = v(I * M), N = v(m * 4), U = new Uint8Array(t.exports.memory.buffer);
			U.set(r(k), w), U.set(r(g), N);
			var C = o(z, N, m, w, I, M, H);
			U = new Uint8Array(t.exports.memory.buffer);
			var A = new Uint32Array(C);
			return r(A).set(U.subarray(z, z + C * 4)), v(z - v(0)), A;
		}
		var p = {
			LockBorder: 1,
			Sparse: 2,
			ErrorAbsolute: 4,
			Prune: 8,
			Regularize: 16,
			Permissive: 32,
			RegularizeLight: 64,
			_InternalDebug: 1 << 30
		};
		return {
			ready: i,
			supported: !0,
			compactMesh: function(o) {
				n(o instanceof Uint32Array || o instanceof Int32Array || o instanceof Uint16Array || o instanceof Int16Array), n(o.length % 3 == 0);
				var g = o.BYTES_PER_ELEMENT == 4 ? o : new Uint32Array(o), m = c(t.exports.meshopt_optimizeVertexFetchRemap, g, h(o) + 1);
				if (o !== g) for (var k = 0; k < g.length; ++k) o[k] = g[k];
				return m;
			},
			generatePositionRemap: function(o, g) {
				return n(o instanceof Float32Array), n(o.length % g == 0), n(g >= 3), d(t.exports.meshopt_generatePositionRemap, o, o.length / g, g);
			},
			simplify: function(o, g, m, k, I, M) {
				n(o instanceof Uint32Array || o instanceof Int32Array || o instanceof Uint16Array || o instanceof Int16Array), n(o.length % 3 == 0), n(g instanceof Float32Array), n(g.length % m == 0), n(m >= 3), n(k >= 0 && k <= o.length), n(k % 3 == 0), n(I >= 0);
				for (var H = 0, v = 0; v < (M ? M.length : 0); ++v) n(M[v] in p), H |= p[M[v]];
				var z = o.BYTES_PER_ELEMENT == 4 ? o : new Uint32Array(o), w = b(t.exports.meshopt_simplify, z, o.length, g, g.length / m, m * 4, k, I, H);
				return w[0] = o instanceof Uint32Array ? w[0] : new o.constructor(w[0]), w;
			},
			simplifyWithAttributes: function(o, g, m, k, I, M, H, v, z, w) {
				n(o instanceof Uint32Array || o instanceof Int32Array || o instanceof Uint16Array || o instanceof Int16Array), n(o.length % 3 == 0), n(g instanceof Float32Array), n(g.length % m == 0), n(m >= 3), n(k instanceof Float32Array), n(k.length == I * (g.length / m)), n(I >= 0), n(H == null || H instanceof Uint8Array), n(H == null || H.length == g.length / m), n(v >= 0 && v <= o.length), n(v % 3 == 0), n(z >= 0), n(Array.isArray(M)), n(I >= M.length), n(M.length <= 32);
				for (var N = 0; N < M.length; ++N) n(M[N] >= 0);
				for (var U = 0, N = 0; N < (w ? w.length : 0); ++N) n(w[N] in p), U |= p[w[N]];
				var C = o.BYTES_PER_ELEMENT == 4 ? o : new Uint32Array(o), A = l(t.exports.meshopt_simplifyWithAttributes, C, o.length, g, g.length / m, m * 4, k, I * 4, new Float32Array(M), H, v, z, U);
				return A[0] = o instanceof Uint32Array ? A[0] : new o.constructor(A[0]), A;
			},
			simplifyWithUpdate: function(o, g, m, k, I, M, H, v, z, w) {
				n(o instanceof Uint32Array || o instanceof Int32Array || o instanceof Uint16Array || o instanceof Int16Array), n(o.length % 3 == 0), n(g instanceof Float32Array), n(g.length % m == 0), n(m >= 3), n(k instanceof Float32Array), n(k.length == I * (g.length / m)), n(I >= 0), n(H == null || H instanceof Uint8Array), n(H == null || H.length == g.length / m), n(v >= 0 && v <= o.length), n(v % 3 == 0), n(z >= 0), n(Array.isArray(M)), n(I >= M.length), n(M.length <= 32);
				for (var N = 0; N < M.length; ++N) n(M[N] >= 0);
				for (var U = 0, N = 0; N < (w ? w.length : 0); ++N) n(w[N] in p), U |= p[w[N]];
				var C = o.BYTES_PER_ELEMENT == 4 ? o : new Uint32Array(o), A = f(t.exports.meshopt_simplifyWithUpdate, C, o.length, g, g.length / m, m * 4, k, I * 4, new Float32Array(M), H, v, z, U);
				if (o !== C) for (var N = 0; N < A[0]; ++N) o[N] = C[N];
				return A;
			},
			getScale: function(o, g) {
				return n(o instanceof Float32Array), n(o.length % g == 0), n(g >= 3), u(t.exports.meshopt_simplifyScale, o, o.length / g, g * 4);
			},
			simplifyPoints: function(o, g, m, k, I, M) {
				return n(o instanceof Float32Array), n(o.length % g == 0), n(g >= 3), n(m >= 0 && m <= o.length / g), k ? (n(k instanceof Float32Array), n(k.length % I == 0), n(I >= 3), n(o.length / g == k.length / I), y(t.exports.meshopt_simplifyPoints, o, o.length / g, g * 4, k, I * 4, M || 0, m)) : y(t.exports.meshopt_simplifyPoints, o, o.length / g, g * 4, void 0, 0, 0, m);
			},
			simplifySloppy: function(o, g, m, k, I, M) {
				n(o instanceof Uint32Array || o instanceof Int32Array || o instanceof Uint16Array || o instanceof Int16Array), n(o.length % 3 == 0), n(g instanceof Float32Array), n(g.length % m == 0), n(m >= 3), n(k == null || k instanceof Uint8Array), n(k == null || k.length == g.length / m), n(I >= 0 && I <= o.length), n(I % 3 == 0), n(M >= 0);
				var H = o.BYTES_PER_ELEMENT == 4 ? o : new Uint32Array(o), v = x(t.exports.meshopt_simplifySloppy, H, o.length, g, g.length / m, m * 4, k, I, M);
				return v[0] = o instanceof Uint32Array ? v[0] : new o.constructor(v[0]), v;
			},
			simplifyPrune: function(o, g, m, k) {
				n(o instanceof Uint32Array || o instanceof Int32Array || o instanceof Uint16Array || o instanceof Int16Array), n(o.length % 3 == 0), n(g instanceof Float32Array), n(g.length % m == 0), n(m >= 3), n(k >= 0);
				var I = o.BYTES_PER_ELEMENT == 4 ? o : new Uint32Array(o), M = j(t.exports.meshopt_simplifyPrune, I, o.length, g, g.length / m, m * 4, k);
				return M = o instanceof Uint32Array ? M : new o.constructor(M), M;
			}
		};
	})();
	function ze(e) {
		const { uuid: a, metadata: t, name: i, ...s } = e;
		return JSON.stringify(s);
	}
	function Se(e) {
		const a = [], t = [], i = [], s = [], n = /* @__PURE__ */ new Map(), r = new S(), d = new S(), c = new $a();
		for (const b of e) {
			const l = new ea().fromArray(b.matrix), f = new ba().getNormalMatrix(l), u = b.geometry.attributes, y = b.geometry.index?.length ?? u.position.array.length / 3;
			for (let x = 0; x < y; x++) {
				const j = b.geometry.index?.[x] ?? x;
				r.fromArray(u.position.array, j * 3).applyMatrix4(l), d.fromArray(u.normal.array, j * 3).applyNormalMatrix(f);
				const p = u.uv?.array[j * 2] ?? 0, o = u.uv?.array[j * 2 + 1] ?? 0, g = `${r.x},${r.y},${r.z},${d.x},${d.y},${d.z},${p},${o}`;
				let m = n.get(g);
				m === void 0 && (m = a.length / 3, n.set(g, m), a.push(r.x, r.y, r.z), t.push(d.x, d.y, d.z), i.push(p, o), c.expandByPoint(r)), s.push(m);
			}
		}
		const h = c.getBoundingSphere(new de());
		return {
			name: "render-tile:opaque",
			geometry: {
				attributes: {
					position: {
						array: new Float32Array(a),
						itemSize: 3,
						normalized: !1
					},
					normal: {
						array: new Float32Array(t),
						itemSize: 3,
						normalized: !1
					},
					uv: {
						array: new Float32Array(i),
						itemSize: 2,
						normalized: !1
					}
				},
				index: new Uint32Array(s),
				groups: [],
				bounds: [...c.min.toArray(), ...c.max.toArray()],
				sphere: [...h.center.toArray(), h.radius],
				userData: {}
			},
			material: e[0].material,
			matrix: new ea().toArray(),
			userData: {
				renderOnly: !0,
				renderSourceIndices: e.flatMap((b) => b.userData.renderSourceIndices ?? []),
				sourceObjectIds: [...new Set(e.map((b) => b.userData.objectInstanceId).filter(Boolean))]
			},
			castShadow: !1,
			receiveShadow: !0,
			renderOrder: e[0].renderOrder
		};
	}
	function Ue(e, a) {
		const [t, i] = Ba.compactMesh(a), s = {};
		for (const [n, r] of Object.entries(e.geometry.attributes)) {
			const d = new Float32Array(i * r.itemSize);
			for (let c = 0; c < t.length; c++) if (t[c] !== 4294967295) for (let h = 0; h < r.itemSize; h++) d[t[c] * r.itemSize + h] = r.array[c * r.itemSize + h];
			s[n] = {
				...r,
				array: d
			};
		}
		return {
			...e,
			geometry: {
				...e.geometry,
				attributes: s,
				index: a
			}
		};
	}
	async function Ce(e, a = !0) {
		if (!Ba.supported) return;
		await Ba.ready;
		const t = /* @__PURE__ */ new Map(), i = [];
		for (const [d, c] of e.meshes.entries()) {
			const h = {
				...c,
				userData: {
					...c.userData,
					renderSourceIndices: [d]
				}
			}, b = h.material;
			if (Array.isArray(b) || ![
				"MeshStandardMaterial",
				"MeshLambertMaterial",
				"MeshPhongMaterial",
				"MeshBasicMaterial"
			].includes(b.type) || b.transparent || b.transmission > 0 || h.instances || Object.keys(h.geometry.attributes).some((y) => ![
				"position",
				"normal",
				"uv",
				"constructionCellIndex",
				"lod2BuildingIndex"
			].includes(y)) || h.renderOrder !== 0 || !h.geometry.attributes.normal || h.geometry.groups.length > 1) {
				i.push(h);
				continue;
			}
			const l = ze(b), f = t.get(l) ?? [[]];
			let u = f.at(-1);
			u.reduce((y, x) => y + x.geometry.attributes.position.array.length, 0) + h.geometry.attributes.position.array.length > 196608 && u.length && (u = [], f.push(u)), u.push(h), t.set(l, f);
		}
		const s = [...t.values()].flatMap((d) => d.map(Se));
		if (!s.length) return;
		const n = (d) => d.reduce((c, h) => c + (h.geometry.index?.length ?? h.geometry.attributes.position.array.length / 3) / 3 * (h.instanceCount ?? 1), 0), r = [...s, ...i];
		if (e.levels = [{
			error: 0,
			meshes: r,
			triangleCount: n(r)
		}], !!a) for (const [d, c] of [[.125, .55], [.5, .25]]) {
			const h = [...s.map((b) => {
				const l = b.geometry, f = l.attributes.position.array, u = new Uint32Array(l.index);
				if (u.length < 120) return b;
				const y = new Float32Array(f.length / 3 * 5);
				for (let j = 0; j < f.length / 3; j++) y.set(l.attributes.normal.array.subarray(j * 3, j * 3 + 3), j * 5), y.set(l.attributes.uv.array.subarray(j * 2, j * 2 + 2), j * 5 + 3);
				const [x] = Ba.simplifyWithAttributes(u, f, 3, y, 5, [
					1,
					1,
					1,
					.25,
					.25
				], null, Math.max(12, Math.floor(u.length * c / 3) * 3), d, ["LockBorder", "ErrorAbsolute"]);
				return x.length < u.length ? Ue(b, x) : b;
			}), ...i];
			n(h) < e.levels.at(-1).triangleCount && e.levels.push({
				error: d,
				meshes: h,
				triangleCount: n(h)
			});
		}
	}
	async function Ee(e, a) {
		const t = {
			version: _t,
			chunkKey: e,
			revision: e,
			meshes: a,
			quadCount: 0,
			triangleCount: 0,
			timings: {}
		};
		await Ce(t, !1);
		const i = t.levels?.[0];
		return !i || i.meshes.length >= a.length ? null : {
			...t,
			levels: void 0,
			meshes: i.meshes,
			triangleCount: i.triangleCount
		};
	}
	self.onmessage = async (e) => {
		const { key: a, meshes: t } = e.data;
		try {
			const i = await Ee(a, t), s = i ? Xt(i) : null;
			self.postMessage({ buffer: s }, s ? [s] : []);
		} catch (i) {
			self.postMessage({ error: String(i) });
		}
	};
})();
