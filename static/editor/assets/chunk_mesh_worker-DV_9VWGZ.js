(function() {
	const _t = "srgb", nn = "srgb-linear", sn = "linear", Js = "srgb";
	function Ls(e) {
		for (let t = e.length - 1; t >= 0; --t) if (e[t] >= 65535) return !0;
		return !1;
	}
	function Ws(e) {
		return ArrayBuffer.isView(e) && !(e instanceof DataView);
	}
	function ei(e) {
		return document.createElementNS("http://www.w3.org/1999/xhtml", e);
	}
	const rn = {};
	function on(...e) {
		const t = "THREE." + e.shift();
		console.log(t, ...e);
	}
	function hn(e) {
		const t = e[0];
		if (typeof t == "string" && t.startsWith("TSL:")) {
			const a = e[1];
			a && a.isStackTrace ? e[0] += " " + a.getLocation() : e[1] = "Stack trace not available. Enable \"THREE.Node.captureStackTrace\" to capture stack traces.";
		}
		return e;
	}
	function pt(...e) {
		e = hn(e);
		const t = "THREE." + e.shift();
		{
			const a = e[0];
			a && a.isStackTrace ? console.warn(a.getError(t)) : console.warn(t, ...e);
		}
	}
	function dt(...e) {
		e = hn(e);
		const t = "THREE." + e.shift();
		{
			const a = e[0];
			a && a.isStackTrace ? console.error(a.getError(t)) : console.error(t, ...e);
		}
	}
	function cn(...e) {
		const t = e.join(" ");
		t in rn || (rn[t] = !0, pt(...e));
	}
	var Ma = class {
		addEventListener(e, t) {
			this._listeners === void 0 && (this._listeners = {});
			const a = this._listeners;
			a[e] === void 0 && (a[e] = []), a[e].indexOf(t) === -1 && a[e].push(t);
		}
		hasEventListener(e, t) {
			const a = this._listeners;
			return a === void 0 ? !1 : a[e] !== void 0 && a[e].indexOf(t) !== -1;
		}
		removeEventListener(e, t) {
			const a = this._listeners;
			if (a === void 0) return;
			const i = a[e];
			if (i !== void 0) {
				const n = i.indexOf(t);
				n !== -1 && i.splice(n, 1);
			}
		}
		dispatchEvent(e) {
			const t = this._listeners;
			if (t === void 0) return;
			const a = t[e.type];
			if (a !== void 0) {
				e.target = this;
				const i = a.slice(0);
				for (let n = 0, s = i.length; n < s; n++) i[n].call(this, e);
				e.target = null;
			}
		}
	};
	const Mt = [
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
	function Kt() {
		const e = Math.random() * 4294967295 | 0, t = Math.random() * 4294967295 | 0, a = Math.random() * 4294967295 | 0, i = Math.random() * 4294967295 | 0;
		return (Mt[e & 255] + Mt[e >> 8 & 255] + Mt[e >> 16 & 255] + Mt[e >> 24 & 255] + "-" + Mt[t & 255] + Mt[t >> 8 & 255] + "-" + Mt[t >> 16 & 15 | 64] + Mt[t >> 24 & 255] + "-" + Mt[a & 63 | 128] + Mt[a >> 8 & 255] + "-" + Mt[a >> 16 & 255] + Mt[a >> 24 & 255] + Mt[i & 255] + Mt[i >> 8 & 255] + Mt[i >> 16 & 255] + Mt[i >> 24 & 255]).toLowerCase();
	}
	function tt(e, t, a) {
		return Math.max(t, Math.min(a, e));
	}
	function Ks(e, t) {
		return (e % t + t) % t;
	}
	function ai(e, t, a) {
		return (1 - a) * e + a * t;
	}
	function Xt(e, t) {
		switch (t.constructor) {
			case Float32Array: return e;
			case Uint32Array: return e / 4294967295;
			case Uint16Array: return e / 65535;
			case Uint8Array: return e / 255;
			case Int32Array: return Math.max(e / 2147483647, -1);
			case Int16Array: return Math.max(e / 32767, -1);
			case Int8Array: return Math.max(e / 127, -1);
			default: throw new Error("Invalid component type.");
		}
	}
	function rt(e, t) {
		switch (t.constructor) {
			case Float32Array: return e;
			case Uint32Array: return Math.round(e * 4294967295);
			case Uint16Array: return Math.round(e * 65535);
			case Uint8Array: return Math.round(e * 255);
			case Int32Array: return Math.round(e * 2147483647);
			case Int16Array: return Math.round(e * 32767);
			case Int8Array: return Math.round(e * 127);
			default: throw new Error("Invalid component type.");
		}
	}
	var L = class Ts {
		constructor(t = 0, a = 0) {
			Ts.prototype.isVector2 = !0, this.x = t, this.y = a;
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
		set(t, a) {
			return this.x = t, this.y = a, this;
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
		setComponent(t, a) {
			switch (t) {
				case 0:
					this.x = a;
					break;
				case 1:
					this.y = a;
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
		addVectors(t, a) {
			return this.x = t.x + a.x, this.y = t.y + a.y, this;
		}
		addScaledVector(t, a) {
			return this.x += t.x * a, this.y += t.y * a, this;
		}
		sub(t) {
			return this.x -= t.x, this.y -= t.y, this;
		}
		subScalar(t) {
			return this.x -= t, this.y -= t, this;
		}
		subVectors(t, a) {
			return this.x = t.x - a.x, this.y = t.y - a.y, this;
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
			const a = this.x, i = this.y, n = t.elements;
			return this.x = n[0] * a + n[3] * i + n[6], this.y = n[1] * a + n[4] * i + n[7], this;
		}
		min(t) {
			return this.x = Math.min(this.x, t.x), this.y = Math.min(this.y, t.y), this;
		}
		max(t) {
			return this.x = Math.max(this.x, t.x), this.y = Math.max(this.y, t.y), this;
		}
		clamp(t, a) {
			return this.x = tt(this.x, t.x, a.x), this.y = tt(this.y, t.y, a.y), this;
		}
		clampScalar(t, a) {
			return this.x = tt(this.x, t, a), this.y = tt(this.y, t, a), this;
		}
		clampLength(t, a) {
			const i = this.length();
			return this.divideScalar(i || 1).multiplyScalar(tt(i, t, a));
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
			const a = Math.sqrt(this.lengthSq() * t.lengthSq());
			if (a === 0) return Math.PI / 2;
			const i = this.dot(t) / a;
			return Math.acos(tt(i, -1, 1));
		}
		distanceTo(t) {
			return Math.sqrt(this.distanceToSquared(t));
		}
		distanceToSquared(t) {
			const a = this.x - t.x, i = this.y - t.y;
			return a * a + i * i;
		}
		manhattanDistanceTo(t) {
			return Math.abs(this.x - t.x) + Math.abs(this.y - t.y);
		}
		setLength(t) {
			return this.normalize().multiplyScalar(t);
		}
		lerp(t, a) {
			return this.x += (t.x - this.x) * a, this.y += (t.y - this.y) * a, this;
		}
		lerpVectors(t, a, i) {
			return this.x = t.x + (a.x - t.x) * i, this.y = t.y + (a.y - t.y) * i, this;
		}
		equals(t) {
			return t.x === this.x && t.y === this.y;
		}
		fromArray(t, a = 0) {
			return this.x = t[a], this.y = t[a + 1], this;
		}
		toArray(t = [], a = 0) {
			return t[a] = this.x, t[a + 1] = this.y, t;
		}
		fromBufferAttribute(t, a) {
			return this.x = t.getX(a), this.y = t.getY(a), this;
		}
		rotateAround(t, a) {
			const i = Math.cos(a), n = Math.sin(a), s = this.x - t.x, r = this.y - t.y;
			return this.x = s * i - r * n + t.x, this.y = s * n + r * i + t.y, this;
		}
		random() {
			return this.x = Math.random(), this.y = Math.random(), this;
		}
		*[Symbol.iterator]() {
			yield this.x, yield this.y;
		}
	}, Ne = class {
		constructor(e = 0, t = 0, a = 0, i = 1) {
			this.isQuaternion = !0, this._x = e, this._y = t, this._z = a, this._w = i;
		}
		static slerpFlat(e, t, a, i, n, s, r) {
			let o = a[i + 0], h = a[i + 1], c = a[i + 2], l = a[i + 3], d = n[s + 0], u = n[s + 1], f = n[s + 2], b = n[s + 3];
			if (l !== b || o !== d || h !== u || c !== f) {
				let p = o * d + h * u + c * f + l * b;
				p < 0 && (d = -d, u = -u, f = -f, b = -b, p = -p);
				let M = 1 - r;
				if (p < .9995) {
					const x = Math.acos(p), m = Math.sin(x);
					M = Math.sin(M * x) / m, r = Math.sin(r * x) / m, o = o * M + d * r, h = h * M + u * r, c = c * M + f * r, l = l * M + b * r;
				} else {
					o = o * M + d * r, h = h * M + u * r, c = c * M + f * r, l = l * M + b * r;
					const x = 1 / Math.sqrt(o * o + h * h + c * c + l * l);
					o *= x, h *= x, c *= x, l *= x;
				}
			}
			e[t] = o, e[t + 1] = h, e[t + 2] = c, e[t + 3] = l;
		}
		static multiplyQuaternionsFlat(e, t, a, i, n, s) {
			const r = a[i], o = a[i + 1], h = a[i + 2], c = a[i + 3], l = n[s], d = n[s + 1], u = n[s + 2], f = n[s + 3];
			return e[t] = r * f + c * l + o * u - h * d, e[t + 1] = o * f + c * d + h * l - r * u, e[t + 2] = h * f + c * u + r * d - o * l, e[t + 3] = c * f - r * l - o * d - h * u, e;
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
		set(e, t, a, i) {
			return this._x = e, this._y = t, this._z = a, this._w = i, this._onChangeCallback(), this;
		}
		clone() {
			return new this.constructor(this._x, this._y, this._z, this._w);
		}
		copy(e) {
			return this._x = e.x, this._y = e.y, this._z = e.z, this._w = e.w, this._onChangeCallback(), this;
		}
		setFromEuler(e, t = !0) {
			const a = e._x, i = e._y, n = e._z, s = e._order, r = Math.cos, o = Math.sin, h = r(a / 2), c = r(i / 2), l = r(n / 2), d = o(a / 2), u = o(i / 2), f = o(n / 2);
			switch (s) {
				case "XYZ":
					this._x = d * c * l + h * u * f, this._y = h * u * l - d * c * f, this._z = h * c * f + d * u * l, this._w = h * c * l - d * u * f;
					break;
				case "YXZ":
					this._x = d * c * l + h * u * f, this._y = h * u * l - d * c * f, this._z = h * c * f - d * u * l, this._w = h * c * l + d * u * f;
					break;
				case "ZXY":
					this._x = d * c * l - h * u * f, this._y = h * u * l + d * c * f, this._z = h * c * f + d * u * l, this._w = h * c * l - d * u * f;
					break;
				case "ZYX":
					this._x = d * c * l - h * u * f, this._y = h * u * l + d * c * f, this._z = h * c * f - d * u * l, this._w = h * c * l + d * u * f;
					break;
				case "YZX":
					this._x = d * c * l + h * u * f, this._y = h * u * l + d * c * f, this._z = h * c * f - d * u * l, this._w = h * c * l - d * u * f;
					break;
				case "XZY":
					this._x = d * c * l - h * u * f, this._y = h * u * l - d * c * f, this._z = h * c * f + d * u * l, this._w = h * c * l + d * u * f;
					break;
				default: pt("Quaternion: .setFromEuler() encountered an unknown order: " + s);
			}
			return t === !0 && this._onChangeCallback(), this;
		}
		setFromAxisAngle(e, t) {
			const a = t / 2, i = Math.sin(a);
			return this._x = e.x * i, this._y = e.y * i, this._z = e.z * i, this._w = Math.cos(a), this._onChangeCallback(), this;
		}
		setFromRotationMatrix(e) {
			const t = e.elements, a = t[0], i = t[4], n = t[8], s = t[1], r = t[5], o = t[9], h = t[2], c = t[6], l = t[10], d = a + r + l;
			if (d > 0) {
				const u = .5 / Math.sqrt(d + 1);
				this._w = .25 / u, this._x = (c - o) * u, this._y = (n - h) * u, this._z = (s - i) * u;
			} else if (a > r && a > l) {
				const u = 2 * Math.sqrt(1 + a - r - l);
				this._w = (c - o) / u, this._x = .25 * u, this._y = (i + s) / u, this._z = (n + h) / u;
			} else if (r > l) {
				const u = 2 * Math.sqrt(1 + r - a - l);
				this._w = (n - h) / u, this._x = (i + s) / u, this._y = .25 * u, this._z = (o + c) / u;
			} else {
				const u = 2 * Math.sqrt(1 + l - a - r);
				this._w = (s - i) / u, this._x = (n + h) / u, this._y = (o + c) / u, this._z = .25 * u;
			}
			return this._onChangeCallback(), this;
		}
		setFromUnitVectors(e, t) {
			let a = e.dot(t) + 1;
			return a < 1e-8 ? (a = 0, Math.abs(e.x) > Math.abs(e.z) ? (this._x = -e.y, this._y = e.x, this._z = 0, this._w = a) : (this._x = 0, this._y = -e.z, this._z = e.y, this._w = a)) : (this._x = e.y * t.z - e.z * t.y, this._y = e.z * t.x - e.x * t.z, this._z = e.x * t.y - e.y * t.x, this._w = a), this.normalize();
		}
		angleTo(e) {
			return 2 * Math.acos(Math.abs(tt(this.dot(e), -1, 1)));
		}
		rotateTowards(e, t) {
			const a = this.angleTo(e);
			if (a === 0) return this;
			const i = Math.min(1, t / a);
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
		multiplyQuaternions(e, t) {
			const a = e._x, i = e._y, n = e._z, s = e._w, r = t._x, o = t._y, h = t._z, c = t._w;
			return this._x = a * c + s * r + i * h - n * o, this._y = i * c + s * o + n * r - a * h, this._z = n * c + s * h + a * o - i * r, this._w = s * c - a * r - i * o - n * h, this._onChangeCallback(), this;
		}
		slerp(e, t) {
			let a = e._x, i = e._y, n = e._z, s = e._w, r = this.dot(e);
			r < 0 && (a = -a, i = -i, n = -n, s = -s, r = -r);
			let o = 1 - t;
			if (r < .9995) {
				const h = Math.acos(r), c = Math.sin(h);
				o = Math.sin(o * h) / c, t = Math.sin(t * h) / c, this._x = this._x * o + a * t, this._y = this._y * o + i * t, this._z = this._z * o + n * t, this._w = this._w * o + s * t, this._onChangeCallback();
			} else this._x = this._x * o + a * t, this._y = this._y * o + i * t, this._z = this._z * o + n * t, this._w = this._w * o + s * t, this.normalize();
			return this;
		}
		slerpQuaternions(e, t, a) {
			return this.copy(e).slerp(t, a);
		}
		random() {
			const e = 2 * Math.PI * Math.random(), t = 2 * Math.PI * Math.random(), a = Math.random(), i = Math.sqrt(1 - a), n = Math.sqrt(a);
			return this.set(i * Math.sin(e), i * Math.cos(e), n * Math.sin(t), n * Math.cos(t));
		}
		equals(e) {
			return e._x === this._x && e._y === this._y && e._z === this._z && e._w === this._w;
		}
		fromArray(e, t = 0) {
			return this._x = e[t], this._y = e[t + 1], this._z = e[t + 2], this._w = e[t + 3], this._onChangeCallback(), this;
		}
		toArray(e = [], t = 0) {
			return e[t] = this._x, e[t + 1] = this._y, e[t + 2] = this._z, e[t + 3] = this._w, e;
		}
		fromBufferAttribute(e, t) {
			return this._x = e.getX(t), this._y = e.getY(t), this._z = e.getZ(t), this._w = e.getW(t), this._onChangeCallback(), this;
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
	}, S = class Bs {
		constructor(t = 0, a = 0, i = 0) {
			Bs.prototype.isVector3 = !0, this.x = t, this.y = a, this.z = i;
		}
		set(t, a, i) {
			return i === void 0 && (i = this.z), this.x = t, this.y = a, this.z = i, this;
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
		setComponent(t, a) {
			switch (t) {
				case 0:
					this.x = a;
					break;
				case 1:
					this.y = a;
					break;
				case 2:
					this.z = a;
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
		addVectors(t, a) {
			return this.x = t.x + a.x, this.y = t.y + a.y, this.z = t.z + a.z, this;
		}
		addScaledVector(t, a) {
			return this.x += t.x * a, this.y += t.y * a, this.z += t.z * a, this;
		}
		sub(t) {
			return this.x -= t.x, this.y -= t.y, this.z -= t.z, this;
		}
		subScalar(t) {
			return this.x -= t, this.y -= t, this.z -= t, this;
		}
		subVectors(t, a) {
			return this.x = t.x - a.x, this.y = t.y - a.y, this.z = t.z - a.z, this;
		}
		multiply(t) {
			return this.x *= t.x, this.y *= t.y, this.z *= t.z, this;
		}
		multiplyScalar(t) {
			return this.x *= t, this.y *= t, this.z *= t, this;
		}
		multiplyVectors(t, a) {
			return this.x = t.x * a.x, this.y = t.y * a.y, this.z = t.z * a.z, this;
		}
		applyEuler(t) {
			return this.applyQuaternion(ln.setFromEuler(t));
		}
		applyAxisAngle(t, a) {
			return this.applyQuaternion(ln.setFromAxisAngle(t, a));
		}
		applyMatrix3(t) {
			const a = this.x, i = this.y, n = this.z, s = t.elements;
			return this.x = s[0] * a + s[3] * i + s[6] * n, this.y = s[1] * a + s[4] * i + s[7] * n, this.z = s[2] * a + s[5] * i + s[8] * n, this;
		}
		applyNormalMatrix(t) {
			return this.applyMatrix3(t).normalize();
		}
		applyMatrix4(t) {
			const a = this.x, i = this.y, n = this.z, s = t.elements, r = 1 / (s[3] * a + s[7] * i + s[11] * n + s[15]);
			return this.x = (s[0] * a + s[4] * i + s[8] * n + s[12]) * r, this.y = (s[1] * a + s[5] * i + s[9] * n + s[13]) * r, this.z = (s[2] * a + s[6] * i + s[10] * n + s[14]) * r, this;
		}
		applyQuaternion(t) {
			const a = this.x, i = this.y, n = this.z, s = t.x, r = t.y, o = t.z, h = t.w, c = 2 * (r * n - o * i), l = 2 * (o * a - s * n), d = 2 * (s * i - r * a);
			return this.x = a + h * c + r * d - o * l, this.y = i + h * l + o * c - s * d, this.z = n + h * d + s * l - r * c, this;
		}
		project(t) {
			return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix);
		}
		unproject(t) {
			return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld);
		}
		transformDirection(t) {
			const a = this.x, i = this.y, n = this.z, s = t.elements;
			return this.x = s[0] * a + s[4] * i + s[8] * n, this.y = s[1] * a + s[5] * i + s[9] * n, this.z = s[2] * a + s[6] * i + s[10] * n, this.normalize();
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
		clamp(t, a) {
			return this.x = tt(this.x, t.x, a.x), this.y = tt(this.y, t.y, a.y), this.z = tt(this.z, t.z, a.z), this;
		}
		clampScalar(t, a) {
			return this.x = tt(this.x, t, a), this.y = tt(this.y, t, a), this.z = tt(this.z, t, a), this;
		}
		clampLength(t, a) {
			const i = this.length();
			return this.divideScalar(i || 1).multiplyScalar(tt(i, t, a));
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
		lerp(t, a) {
			return this.x += (t.x - this.x) * a, this.y += (t.y - this.y) * a, this.z += (t.z - this.z) * a, this;
		}
		lerpVectors(t, a, i) {
			return this.x = t.x + (a.x - t.x) * i, this.y = t.y + (a.y - t.y) * i, this.z = t.z + (a.z - t.z) * i, this;
		}
		cross(t) {
			return this.crossVectors(this, t);
		}
		crossVectors(t, a) {
			const i = t.x, n = t.y, s = t.z, r = a.x, o = a.y, h = a.z;
			return this.x = n * h - s * o, this.y = s * r - i * h, this.z = i * o - n * r, this;
		}
		projectOnVector(t) {
			const a = t.lengthSq();
			if (a === 0) return this.set(0, 0, 0);
			const i = t.dot(this) / a;
			return this.copy(t).multiplyScalar(i);
		}
		projectOnPlane(t) {
			return ii.copy(this).projectOnVector(t), this.sub(ii);
		}
		reflect(t) {
			return this.sub(ii.copy(t).multiplyScalar(2 * this.dot(t)));
		}
		angleTo(t) {
			const a = Math.sqrt(this.lengthSq() * t.lengthSq());
			if (a === 0) return Math.PI / 2;
			const i = this.dot(t) / a;
			return Math.acos(tt(i, -1, 1));
		}
		distanceTo(t) {
			return Math.sqrt(this.distanceToSquared(t));
		}
		distanceToSquared(t) {
			const a = this.x - t.x, i = this.y - t.y, n = this.z - t.z;
			return a * a + i * i + n * n;
		}
		manhattanDistanceTo(t) {
			return Math.abs(this.x - t.x) + Math.abs(this.y - t.y) + Math.abs(this.z - t.z);
		}
		setFromSpherical(t) {
			return this.setFromSphericalCoords(t.radius, t.phi, t.theta);
		}
		setFromSphericalCoords(t, a, i) {
			const n = Math.sin(a) * t;
			return this.x = n * Math.sin(i), this.y = Math.cos(a) * t, this.z = n * Math.cos(i), this;
		}
		setFromCylindrical(t) {
			return this.setFromCylindricalCoords(t.radius, t.theta, t.y);
		}
		setFromCylindricalCoords(t, a, i) {
			return this.x = t * Math.sin(a), this.y = i, this.z = t * Math.cos(a), this;
		}
		setFromMatrixPosition(t) {
			const a = t.elements;
			return this.x = a[12], this.y = a[13], this.z = a[14], this;
		}
		setFromMatrixScale(t) {
			const a = this.setFromMatrixColumn(t, 0).length(), i = this.setFromMatrixColumn(t, 1).length(), n = this.setFromMatrixColumn(t, 2).length();
			return this.x = a, this.y = i, this.z = n, this;
		}
		setFromMatrixColumn(t, a) {
			return this.fromArray(t.elements, a * 4);
		}
		setFromMatrix3Column(t, a) {
			return this.fromArray(t.elements, a * 3);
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
		fromArray(t, a = 0) {
			return this.x = t[a], this.y = t[a + 1], this.z = t[a + 2], this;
		}
		toArray(t = [], a = 0) {
			return t[a] = this.x, t[a + 1] = this.y, t[a + 2] = this.z, t;
		}
		fromBufferAttribute(t, a) {
			return this.x = t.getX(a), this.y = t.getY(a), this.z = t.getZ(a), this;
		}
		random() {
			return this.x = Math.random(), this.y = Math.random(), this.z = Math.random(), this;
		}
		randomDirection() {
			const t = Math.random() * Math.PI * 2, a = Math.random() * 2 - 1, i = Math.sqrt(1 - a * a);
			return this.x = i * Math.cos(t), this.y = a, this.z = i * Math.sin(t), this;
		}
		*[Symbol.iterator]() {
			yield this.x, yield this.y, yield this.z;
		}
	};
	const ii = new S(), ln = new Ne();
	var ue = class _s {
		constructor(t, a, i, n, s, r, o, h, c) {
			_s.prototype.isMatrix3 = !0, this.elements = [
				1,
				0,
				0,
				0,
				1,
				0,
				0,
				0,
				1
			], t !== void 0 && this.set(t, a, i, n, s, r, o, h, c);
		}
		set(t, a, i, n, s, r, o, h, c) {
			const l = this.elements;
			return l[0] = t, l[1] = n, l[2] = o, l[3] = a, l[4] = s, l[5] = h, l[6] = i, l[7] = r, l[8] = c, this;
		}
		identity() {
			return this.set(1, 0, 0, 0, 1, 0, 0, 0, 1), this;
		}
		copy(t) {
			const a = this.elements, i = t.elements;
			return a[0] = i[0], a[1] = i[1], a[2] = i[2], a[3] = i[3], a[4] = i[4], a[5] = i[5], a[6] = i[6], a[7] = i[7], a[8] = i[8], this;
		}
		extractBasis(t, a, i) {
			return t.setFromMatrix3Column(this, 0), a.setFromMatrix3Column(this, 1), i.setFromMatrix3Column(this, 2), this;
		}
		setFromMatrix4(t) {
			const a = t.elements;
			return this.set(a[0], a[4], a[8], a[1], a[5], a[9], a[2], a[6], a[10]), this;
		}
		multiply(t) {
			return this.multiplyMatrices(this, t);
		}
		premultiply(t) {
			return this.multiplyMatrices(t, this);
		}
		multiplyMatrices(t, a) {
			const i = t.elements, n = a.elements, s = this.elements, r = i[0], o = i[3], h = i[6], c = i[1], l = i[4], d = i[7], u = i[2], f = i[5], b = i[8], p = n[0], M = n[3], x = n[6], m = n[1], g = n[4], y = n[7], w = n[2], A = n[5], k = n[8];
			return s[0] = r * p + o * m + h * w, s[3] = r * M + o * g + h * A, s[6] = r * x + o * y + h * k, s[1] = c * p + l * m + d * w, s[4] = c * M + l * g + d * A, s[7] = c * x + l * y + d * k, s[2] = u * p + f * m + b * w, s[5] = u * M + f * g + b * A, s[8] = u * x + f * y + b * k, this;
		}
		multiplyScalar(t) {
			const a = this.elements;
			return a[0] *= t, a[3] *= t, a[6] *= t, a[1] *= t, a[4] *= t, a[7] *= t, a[2] *= t, a[5] *= t, a[8] *= t, this;
		}
		determinant() {
			const t = this.elements, a = t[0], i = t[1], n = t[2], s = t[3], r = t[4], o = t[5], h = t[6], c = t[7], l = t[8];
			return a * r * l - a * o * c - i * s * l + i * o * h + n * s * c - n * r * h;
		}
		invert() {
			const t = this.elements, a = t[0], i = t[1], n = t[2], s = t[3], r = t[4], o = t[5], h = t[6], c = t[7], l = t[8], d = l * r - o * c, u = o * h - l * s, f = c * s - r * h, b = a * d + i * u + n * f;
			if (b === 0) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0);
			const p = 1 / b;
			return t[0] = d * p, t[1] = (n * c - l * i) * p, t[2] = (o * i - n * r) * p, t[3] = u * p, t[4] = (l * a - n * h) * p, t[5] = (n * s - o * a) * p, t[6] = f * p, t[7] = (i * h - c * a) * p, t[8] = (r * a - i * s) * p, this;
		}
		transpose() {
			let t;
			const a = this.elements;
			return t = a[1], a[1] = a[3], a[3] = t, t = a[2], a[2] = a[6], a[6] = t, t = a[5], a[5] = a[7], a[7] = t, this;
		}
		getNormalMatrix(t) {
			return this.setFromMatrix4(t).invert().transpose();
		}
		transposeIntoArray(t) {
			const a = this.elements;
			return t[0] = a[0], t[1] = a[3], t[2] = a[6], t[3] = a[1], t[4] = a[4], t[5] = a[7], t[6] = a[2], t[7] = a[5], t[8] = a[8], this;
		}
		setUvTransform(t, a, i, n, s, r, o) {
			const h = Math.cos(s), c = Math.sin(s);
			return this.set(i * h, i * c, -i * (h * r + c * o) + r + t, -n * c, n * h, -n * (-c * r + h * o) + o + a, 0, 0, 1), this;
		}
		scale(t, a) {
			return this.premultiply(ni.makeScale(t, a)), this;
		}
		rotate(t) {
			return this.premultiply(ni.makeRotation(-t)), this;
		}
		translate(t, a) {
			return this.premultiply(ni.makeTranslation(t, a)), this;
		}
		makeTranslation(t, a) {
			return t.isVector2 ? this.set(1, 0, t.x, 0, 1, t.y, 0, 0, 1) : this.set(1, 0, t, 0, 1, a, 0, 0, 1), this;
		}
		makeRotation(t) {
			const a = Math.cos(t), i = Math.sin(t);
			return this.set(a, -i, 0, i, a, 0, 0, 0, 1), this;
		}
		makeScale(t, a) {
			return this.set(t, 0, 0, 0, a, 0, 0, 0, 1), this;
		}
		equals(t) {
			const a = this.elements, i = t.elements;
			for (let n = 0; n < 9; n++) if (a[n] !== i[n]) return !1;
			return !0;
		}
		fromArray(t, a = 0) {
			for (let i = 0; i < 9; i++) this.elements[i] = t[i + a];
			return this;
		}
		toArray(t = [], a = 0) {
			const i = this.elements;
			return t[a] = i[0], t[a + 1] = i[1], t[a + 2] = i[2], t[a + 3] = i[3], t[a + 4] = i[4], t[a + 5] = i[5], t[a + 6] = i[6], t[a + 7] = i[7], t[a + 8] = i[8], t;
		}
		clone() {
			return new this.constructor().fromArray(this.elements);
		}
	};
	const ni = new ue(), dn = new ue().set(.4123908, .3575843, .1804808, .212639, .7151687, .0721923, .0193308, .1191948, .9505322), un = new ue().set(3.2409699, -1.5373832, -.4986108, -.9692436, 1.8759675, .0415551, .0556301, -.203977, 1.0569715);
	function Ys() {
		const e = {
			enabled: !0,
			workingColorSpace: nn,
			spaces: {},
			convert: function(n, s, r) {
				return this.enabled === !1 || s === r || !s || !r || (this.spaces[s].transfer === "srgb" && (n.r = Yt(n.r), n.g = Yt(n.g), n.b = Yt(n.b)), this.spaces[s].primaries !== this.spaces[r].primaries && (n.applyMatrix3(this.spaces[s].toXYZ), n.applyMatrix3(this.spaces[r].fromXYZ)), this.spaces[r].transfer === "srgb" && (n.r = Se(n.r), n.g = Se(n.g), n.b = Se(n.b))), n;
			},
			workingToColorSpace: function(n, s) {
				return this.convert(n, this.workingColorSpace, s);
			},
			colorSpaceToWorking: function(n, s) {
				return this.convert(n, s, this.workingColorSpace);
			},
			getPrimaries: function(n) {
				return this.spaces[n].primaries;
			},
			getTransfer: function(n) {
				return n === "" ? sn : this.spaces[n].transfer;
			},
			getToneMappingMode: function(n) {
				return this.spaces[n].outputColorSpaceConfig.toneMappingMode || "standard";
			},
			getLuminanceCoefficients: function(n, s = this.workingColorSpace) {
				return n.fromArray(this.spaces[s].luminanceCoefficients);
			},
			define: function(n) {
				Object.assign(this.spaces, n);
			},
			_getMatrix: function(n, s, r) {
				return n.copy(this.spaces[s].toXYZ).multiply(this.spaces[r].fromXYZ);
			},
			_getDrawingBufferColorSpace: function(n) {
				return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace;
			},
			_getUnpackColorSpace: function(n = this.workingColorSpace) {
				return this.spaces[n].workingColorSpaceConfig.unpackColorSpace;
			},
			fromWorkingColorSpace: function(n, s) {
				return cn("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."), e.workingToColorSpace(n, s);
			},
			toWorkingColorSpace: function(n, s) {
				return cn("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."), e.colorSpaceToWorking(n, s);
			}
		}, t = [
			.64,
			.33,
			.3,
			.6,
			.15,
			.06
		], a = [
			.2126,
			.7152,
			.0722
		], i = [.3127, .329];
		return e.define({
			[nn]: {
				primaries: t,
				whitePoint: i,
				transfer: sn,
				toXYZ: dn,
				fromXYZ: un,
				luminanceCoefficients: a,
				workingColorSpaceConfig: { unpackColorSpace: _t },
				outputColorSpaceConfig: { drawingBufferColorSpace: _t }
			},
			[_t]: {
				primaries: t,
				whitePoint: i,
				transfer: Js,
				toXYZ: dn,
				fromXYZ: un,
				luminanceCoefficients: a,
				outputColorSpaceConfig: { drawingBufferColorSpace: _t }
			}
		}), e;
	}
	const Ft = Ys();
	function Yt(e) {
		return e < .04045 ? e * .0773993808 : Math.pow(e * .9478672986 + .0521327014, 2.4);
	}
	function Se(e) {
		return e < .0031308 ? e * 12.92 : 1.055 * Math.pow(e, .41666) - .055;
	}
	let ze;
	var qs = class {
		static getDataURL(e, t = "image/png") {
			if (/^data:/i.test(e.src) || typeof HTMLCanvasElement > "u") return e.src;
			let a;
			if (e instanceof HTMLCanvasElement) a = e;
			else {
				ze === void 0 && (ze = ei("canvas")), ze.width = e.width, ze.height = e.height;
				const i = ze.getContext("2d");
				e instanceof ImageData ? i.putImageData(e, 0, 0) : i.drawImage(e, 0, 0, e.width, e.height), a = ze;
			}
			return a.toDataURL(t);
		}
		static sRGBToLinear(e) {
			if (typeof HTMLImageElement < "u" && e instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && e instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && e instanceof ImageBitmap) {
				const t = ei("canvas");
				t.width = e.width, t.height = e.height;
				const a = t.getContext("2d");
				a.drawImage(e, 0, 0, e.width, e.height);
				const i = a.getImageData(0, 0, e.width, e.height), n = i.data;
				for (let s = 0; s < n.length; s++) n[s] = Yt(n[s] / 255) * 255;
				return a.putImageData(i, 0, 0), t;
			} else if (e.data) {
				const t = e.data.slice(0);
				for (let a = 0; a < t.length; a++) t instanceof Uint8Array || t instanceof Uint8ClampedArray ? t[a] = Math.floor(Yt(t[a] / 255) * 255) : t[a] = Yt(t[a]);
				return {
					data: t,
					width: e.width,
					height: e.height
				};
			} else return pt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."), e;
		}
	};
	let Gs = 0;
	var Zs = class {
		constructor(e = null) {
			this.isSource = !0, Object.defineProperty(this, "id", { value: Gs++ }), this.uuid = Kt(), this.data = e, this.dataReady = !0, this.version = 0;
		}
		getSize(e) {
			const t = this.data;
			return typeof HTMLVideoElement < "u" && t instanceof HTMLVideoElement ? e.set(t.videoWidth, t.videoHeight, 0) : typeof VideoFrame < "u" && t instanceof VideoFrame ? e.set(t.displayHeight, t.displayWidth, 0) : t !== null ? e.set(t.width, t.height, t.depth || 0) : e.set(0, 0, 0), e;
		}
		set needsUpdate(e) {
			e === !0 && this.version++;
		}
		toJSON(e) {
			const t = e === void 0 || typeof e == "string";
			if (!t && e.images[this.uuid] !== void 0) return e.images[this.uuid];
			const a = {
				uuid: this.uuid,
				url: ""
			}, i = this.data;
			if (i !== null) {
				let n;
				if (Array.isArray(i)) {
					n = [];
					for (let s = 0, r = i.length; s < r; s++) i[s].isDataTexture ? n.push(si(i[s].image)) : n.push(si(i[s]));
				} else n = si(i);
				a.url = n;
			}
			return t || (e.images[this.uuid] = a), a;
		}
	};
	function si(e) {
		return typeof HTMLImageElement < "u" && e instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && e instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && e instanceof ImageBitmap ? qs.getDataURL(e) : e.data ? {
			data: Array.from(e.data),
			width: e.width,
			height: e.height,
			type: e.data.constructor.name
		} : (pt("Texture: Unable to serialize Texture."), {});
	}
	let $s = 0;
	const ri = new S();
	var je = class Qa extends Ma {
		constructor(t = Qa.DEFAULT_IMAGE, a = Qa.DEFAULT_MAPPING, i = 1001, n = 1001, s = 1006, r = 1008, o = 1023, h = 1009, c = Qa.DEFAULT_ANISOTROPY, l = "") {
			super(), this.isTexture = !0, Object.defineProperty(this, "id", { value: $s++ }), this.uuid = Kt(), this.name = "", this.source = new Zs(t), this.mipmaps = [], this.mapping = a, this.channel = 0, this.wrapS = i, this.wrapT = n, this.magFilter = s, this.minFilter = r, this.anisotropy = c, this.format = o, this.internalFormat = null, this.type = h, this.offset = new L(0, 0), this.repeat = new L(1, 1), this.center = new L(0, 0), this.rotation = 0, this.matrixAutoUpdate = !0, this.matrix = new ue(), this.generateMipmaps = !0, this.premultiplyAlpha = !1, this.flipY = !0, this.unpackAlignment = 4, this.colorSpace = l, this.userData = {}, this.updateRanges = [], this.version = 0, this.onUpdate = null, this.renderTarget = null, this.isRenderTargetTexture = !1, this.isArrayTexture = !!(t && t.depth && t.depth > 1), this.pmremVersion = 0;
		}
		get width() {
			return this.source.getSize(ri).x;
		}
		get height() {
			return this.source.getSize(ri).y;
		}
		get depth() {
			return this.source.getSize(ri).z;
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
		addUpdateRange(t, a) {
			this.updateRanges.push({
				start: t,
				count: a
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
			for (const a in t) {
				const i = t[a];
				if (i === void 0) {
					pt(`Texture.setValues(): parameter '${a}' has value of undefined.`);
					continue;
				}
				const n = this[a];
				if (n === void 0) {
					pt(`Texture.setValues(): property '${a}' does not exist.`);
					continue;
				}
				n && i && n.isVector2 && i.isVector2 || n && i && n.isVector3 && i.isVector3 || n && i && n.isMatrix3 && i.isMatrix3 ? n.copy(i) : this[a] = i;
			}
		}
		toJSON(t) {
			const a = t === void 0 || typeof t == "string";
			if (!a && t.textures[this.uuid] !== void 0) return t.textures[this.uuid];
			const i = {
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
			return Object.keys(this.userData).length > 0 && (i.userData = this.userData), a || (t.textures[this.uuid] = i), i;
		}
		dispose() {
			this.dispatchEvent({ type: "dispose" });
		}
		transformUv(t) {
			if (this.mapping !== 300) return t;
			if (t.applyMatrix3(this.matrix), t.x < 0 || t.x > 1) switch (this.wrapS) {
				case 1e3:
					t.x = t.x - Math.floor(t.x);
					break;
				case 1001:
					t.x = t.x < 0 ? 0 : 1;
					break;
				case 1002:
					Math.abs(Math.floor(t.x) % 2) === 1 ? t.x = Math.ceil(t.x) - t.x : t.x = t.x - Math.floor(t.x);
					break;
			}
			if (t.y < 0 || t.y > 1) switch (this.wrapT) {
				case 1e3:
					t.y = t.y - Math.floor(t.y);
					break;
				case 1001:
					t.y = t.y < 0 ? 0 : 1;
					break;
				case 1002:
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
	je.DEFAULT_IMAGE = null, je.DEFAULT_MAPPING = 300, je.DEFAULT_ANISOTROPY = 1;
	var oi = class Rs {
		constructor(t = 0, a = 0, i = 0, n = 1) {
			Rs.prototype.isVector4 = !0, this.x = t, this.y = a, this.z = i, this.w = n;
		}
		get width() {
			return this.z;
		}
		set width(t) {
			this.z = t;
		}
		get height() {
			return this.w;
		}
		set height(t) {
			this.w = t;
		}
		set(t, a, i, n) {
			return this.x = t, this.y = a, this.z = i, this.w = n, this;
		}
		setScalar(t) {
			return this.x = t, this.y = t, this.z = t, this.w = t, this;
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
		setW(t) {
			return this.w = t, this;
		}
		setComponent(t, a) {
			switch (t) {
				case 0:
					this.x = a;
					break;
				case 1:
					this.y = a;
					break;
				case 2:
					this.z = a;
					break;
				case 3:
					this.w = a;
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
				case 3: return this.w;
				default: throw new Error("index is out of range: " + t);
			}
		}
		clone() {
			return new this.constructor(this.x, this.y, this.z, this.w);
		}
		copy(t) {
			return this.x = t.x, this.y = t.y, this.z = t.z, this.w = t.w !== void 0 ? t.w : 1, this;
		}
		add(t) {
			return this.x += t.x, this.y += t.y, this.z += t.z, this.w += t.w, this;
		}
		addScalar(t) {
			return this.x += t, this.y += t, this.z += t, this.w += t, this;
		}
		addVectors(t, a) {
			return this.x = t.x + a.x, this.y = t.y + a.y, this.z = t.z + a.z, this.w = t.w + a.w, this;
		}
		addScaledVector(t, a) {
			return this.x += t.x * a, this.y += t.y * a, this.z += t.z * a, this.w += t.w * a, this;
		}
		sub(t) {
			return this.x -= t.x, this.y -= t.y, this.z -= t.z, this.w -= t.w, this;
		}
		subScalar(t) {
			return this.x -= t, this.y -= t, this.z -= t, this.w -= t, this;
		}
		subVectors(t, a) {
			return this.x = t.x - a.x, this.y = t.y - a.y, this.z = t.z - a.z, this.w = t.w - a.w, this;
		}
		multiply(t) {
			return this.x *= t.x, this.y *= t.y, this.z *= t.z, this.w *= t.w, this;
		}
		multiplyScalar(t) {
			return this.x *= t, this.y *= t, this.z *= t, this.w *= t, this;
		}
		applyMatrix4(t) {
			const a = this.x, i = this.y, n = this.z, s = this.w, r = t.elements;
			return this.x = r[0] * a + r[4] * i + r[8] * n + r[12] * s, this.y = r[1] * a + r[5] * i + r[9] * n + r[13] * s, this.z = r[2] * a + r[6] * i + r[10] * n + r[14] * s, this.w = r[3] * a + r[7] * i + r[11] * n + r[15] * s, this;
		}
		divide(t) {
			return this.x /= t.x, this.y /= t.y, this.z /= t.z, this.w /= t.w, this;
		}
		divideScalar(t) {
			return this.multiplyScalar(1 / t);
		}
		setAxisAngleFromQuaternion(t) {
			this.w = 2 * Math.acos(t.w);
			const a = Math.sqrt(1 - t.w * t.w);
			return a < 1e-4 ? (this.x = 1, this.y = 0, this.z = 0) : (this.x = t.x / a, this.y = t.y / a, this.z = t.z / a), this;
		}
		setAxisAngleFromRotationMatrix(t) {
			let a, i, n, s;
			const h = t.elements, c = h[0], l = h[4], d = h[8], u = h[1], f = h[5], b = h[9], p = h[2], M = h[6], x = h[10];
			if (Math.abs(l - u) < .01 && Math.abs(d - p) < .01 && Math.abs(b - M) < .01) {
				if (Math.abs(l + u) < .1 && Math.abs(d + p) < .1 && Math.abs(b + M) < .1 && Math.abs(c + f + x - 3) < .1) return this.set(1, 0, 0, 0), this;
				a = Math.PI;
				const g = (c + 1) / 2, y = (f + 1) / 2, w = (x + 1) / 2, A = (l + u) / 4, k = (d + p) / 4, z = (b + M) / 4;
				return g > y && g > w ? g < .01 ? (i = 0, n = .707106781, s = .707106781) : (i = Math.sqrt(g), n = A / i, s = k / i) : y > w ? y < .01 ? (i = .707106781, n = 0, s = .707106781) : (n = Math.sqrt(y), i = A / n, s = z / n) : w < .01 ? (i = .707106781, n = .707106781, s = 0) : (s = Math.sqrt(w), i = k / s, n = z / s), this.set(i, n, s, a), this;
			}
			let m = Math.sqrt((M - b) * (M - b) + (d - p) * (d - p) + (u - l) * (u - l));
			return Math.abs(m) < .001 && (m = 1), this.x = (M - b) / m, this.y = (d - p) / m, this.z = (u - l) / m, this.w = Math.acos((c + f + x - 1) / 2), this;
		}
		setFromMatrixPosition(t) {
			const a = t.elements;
			return this.x = a[12], this.y = a[13], this.z = a[14], this.w = a[15], this;
		}
		min(t) {
			return this.x = Math.min(this.x, t.x), this.y = Math.min(this.y, t.y), this.z = Math.min(this.z, t.z), this.w = Math.min(this.w, t.w), this;
		}
		max(t) {
			return this.x = Math.max(this.x, t.x), this.y = Math.max(this.y, t.y), this.z = Math.max(this.z, t.z), this.w = Math.max(this.w, t.w), this;
		}
		clamp(t, a) {
			return this.x = tt(this.x, t.x, a.x), this.y = tt(this.y, t.y, a.y), this.z = tt(this.z, t.z, a.z), this.w = tt(this.w, t.w, a.w), this;
		}
		clampScalar(t, a) {
			return this.x = tt(this.x, t, a), this.y = tt(this.y, t, a), this.z = tt(this.z, t, a), this.w = tt(this.w, t, a), this;
		}
		clampLength(t, a) {
			const i = this.length();
			return this.divideScalar(i || 1).multiplyScalar(tt(i, t, a));
		}
		floor() {
			return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this.z = Math.floor(this.z), this.w = Math.floor(this.w), this;
		}
		ceil() {
			return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this.z = Math.ceil(this.z), this.w = Math.ceil(this.w), this;
		}
		round() {
			return this.x = Math.round(this.x), this.y = Math.round(this.y), this.z = Math.round(this.z), this.w = Math.round(this.w), this;
		}
		roundToZero() {
			return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this.z = Math.trunc(this.z), this.w = Math.trunc(this.w), this;
		}
		negate() {
			return this.x = -this.x, this.y = -this.y, this.z = -this.z, this.w = -this.w, this;
		}
		dot(t) {
			return this.x * t.x + this.y * t.y + this.z * t.z + this.w * t.w;
		}
		lengthSq() {
			return this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w;
		}
		length() {
			return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w);
		}
		manhattanLength() {
			return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z) + Math.abs(this.w);
		}
		normalize() {
			return this.divideScalar(this.length() || 1);
		}
		setLength(t) {
			return this.normalize().multiplyScalar(t);
		}
		lerp(t, a) {
			return this.x += (t.x - this.x) * a, this.y += (t.y - this.y) * a, this.z += (t.z - this.z) * a, this.w += (t.w - this.w) * a, this;
		}
		lerpVectors(t, a, i) {
			return this.x = t.x + (a.x - t.x) * i, this.y = t.y + (a.y - t.y) * i, this.z = t.z + (a.z - t.z) * i, this.w = t.w + (a.w - t.w) * i, this;
		}
		equals(t) {
			return t.x === this.x && t.y === this.y && t.z === this.z && t.w === this.w;
		}
		fromArray(t, a = 0) {
			return this.x = t[a], this.y = t[a + 1], this.z = t[a + 2], this.w = t[a + 3], this;
		}
		toArray(t = [], a = 0) {
			return t[a] = this.x, t[a + 1] = this.y, t[a + 2] = this.z, t[a + 3] = this.w, t;
		}
		fromBufferAttribute(t, a) {
			return this.x = t.getX(a), this.y = t.getY(a), this.z = t.getZ(a), this.w = t.getW(a), this;
		}
		random() {
			return this.x = Math.random(), this.y = Math.random(), this.z = Math.random(), this.w = Math.random(), this;
		}
		*[Symbol.iterator]() {
			yield this.x, yield this.y, yield this.z, yield this.w;
		}
	}, xt = class an {
		constructor(t, a, i, n, s, r, o, h, c, l, d, u, f, b, p, M) {
			an.prototype.isMatrix4 = !0, this.elements = [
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
			], t !== void 0 && this.set(t, a, i, n, s, r, o, h, c, l, d, u, f, b, p, M);
		}
		set(t, a, i, n, s, r, o, h, c, l, d, u, f, b, p, M) {
			const x = this.elements;
			return x[0] = t, x[4] = a, x[8] = i, x[12] = n, x[1] = s, x[5] = r, x[9] = o, x[13] = h, x[2] = c, x[6] = l, x[10] = d, x[14] = u, x[3] = f, x[7] = b, x[11] = p, x[15] = M, this;
		}
		identity() {
			return this.set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this;
		}
		clone() {
			return new an().fromArray(this.elements);
		}
		copy(t) {
			const a = this.elements, i = t.elements;
			return a[0] = i[0], a[1] = i[1], a[2] = i[2], a[3] = i[3], a[4] = i[4], a[5] = i[5], a[6] = i[6], a[7] = i[7], a[8] = i[8], a[9] = i[9], a[10] = i[10], a[11] = i[11], a[12] = i[12], a[13] = i[13], a[14] = i[14], a[15] = i[15], this;
		}
		copyPosition(t) {
			const a = this.elements, i = t.elements;
			return a[12] = i[12], a[13] = i[13], a[14] = i[14], this;
		}
		setFromMatrix3(t) {
			const a = t.elements;
			return this.set(a[0], a[3], a[6], 0, a[1], a[4], a[7], 0, a[2], a[5], a[8], 0, 0, 0, 0, 1), this;
		}
		extractBasis(t, a, i) {
			return this.determinant() === 0 ? (t.set(1, 0, 0), a.set(0, 1, 0), i.set(0, 0, 1), this) : (t.setFromMatrixColumn(this, 0), a.setFromMatrixColumn(this, 1), i.setFromMatrixColumn(this, 2), this);
		}
		makeBasis(t, a, i) {
			return this.set(t.x, a.x, i.x, 0, t.y, a.y, i.y, 0, t.z, a.z, i.z, 0, 0, 0, 0, 1), this;
		}
		extractRotation(t) {
			if (t.determinant() === 0) return this.identity();
			const a = this.elements, i = t.elements, n = 1 / Ce.setFromMatrixColumn(t, 0).length(), s = 1 / Ce.setFromMatrixColumn(t, 1).length(), r = 1 / Ce.setFromMatrixColumn(t, 2).length();
			return a[0] = i[0] * n, a[1] = i[1] * n, a[2] = i[2] * n, a[3] = 0, a[4] = i[4] * s, a[5] = i[5] * s, a[6] = i[6] * s, a[7] = 0, a[8] = i[8] * r, a[9] = i[9] * r, a[10] = i[10] * r, a[11] = 0, a[12] = 0, a[13] = 0, a[14] = 0, a[15] = 1, this;
		}
		makeRotationFromEuler(t) {
			const a = this.elements, i = t.x, n = t.y, s = t.z, r = Math.cos(i), o = Math.sin(i), h = Math.cos(n), c = Math.sin(n), l = Math.cos(s), d = Math.sin(s);
			if (t.order === "XYZ") {
				const u = r * l, f = r * d, b = o * l, p = o * d;
				a[0] = h * l, a[4] = -h * d, a[8] = c, a[1] = f + b * c, a[5] = u - p * c, a[9] = -o * h, a[2] = p - u * c, a[6] = b + f * c, a[10] = r * h;
			} else if (t.order === "YXZ") {
				const u = h * l, f = h * d, b = c * l, p = c * d;
				a[0] = u + p * o, a[4] = b * o - f, a[8] = r * c, a[1] = r * d, a[5] = r * l, a[9] = -o, a[2] = f * o - b, a[6] = p + u * o, a[10] = r * h;
			} else if (t.order === "ZXY") {
				const u = h * l, f = h * d, b = c * l, p = c * d;
				a[0] = u - p * o, a[4] = -r * d, a[8] = b + f * o, a[1] = f + b * o, a[5] = r * l, a[9] = p - u * o, a[2] = -r * c, a[6] = o, a[10] = r * h;
			} else if (t.order === "ZYX") {
				const u = r * l, f = r * d, b = o * l, p = o * d;
				a[0] = h * l, a[4] = b * c - f, a[8] = u * c + p, a[1] = h * d, a[5] = p * c + u, a[9] = f * c - b, a[2] = -c, a[6] = o * h, a[10] = r * h;
			} else if (t.order === "YZX") {
				const u = r * h, f = r * c, b = o * h, p = o * c;
				a[0] = h * l, a[4] = p - u * d, a[8] = b * d + f, a[1] = d, a[5] = r * l, a[9] = -o * l, a[2] = -c * l, a[6] = f * d + b, a[10] = u - p * d;
			} else if (t.order === "XZY") {
				const u = r * h, f = r * c, b = o * h, p = o * c;
				a[0] = h * l, a[4] = -d, a[8] = c * l, a[1] = u * d + p, a[5] = r * l, a[9] = f * d - b, a[2] = b * d - f, a[6] = o * l, a[10] = p * d + u;
			}
			return a[3] = 0, a[7] = 0, a[11] = 0, a[12] = 0, a[13] = 0, a[14] = 0, a[15] = 1, this;
		}
		makeRotationFromQuaternion(t) {
			return this.compose(Qs, t, tr);
		}
		lookAt(t, a, i) {
			const n = this.elements;
			return zt.subVectors(t, a), zt.lengthSq() === 0 && (zt.z = 1), zt.normalize(), ne.crossVectors(i, zt), ne.lengthSq() === 0 && (Math.abs(i.z) === 1 ? zt.x += 1e-4 : zt.z += 1e-4, zt.normalize(), ne.crossVectors(i, zt)), ne.normalize(), wa.crossVectors(zt, ne), n[0] = ne.x, n[4] = wa.x, n[8] = zt.x, n[1] = ne.y, n[5] = wa.y, n[9] = zt.y, n[2] = ne.z, n[6] = wa.z, n[10] = zt.z, this;
		}
		multiply(t) {
			return this.multiplyMatrices(this, t);
		}
		premultiply(t) {
			return this.multiplyMatrices(t, this);
		}
		multiplyMatrices(t, a) {
			const i = t.elements, n = a.elements, s = this.elements, r = i[0], o = i[4], h = i[8], c = i[12], l = i[1], d = i[5], u = i[9], f = i[13], b = i[2], p = i[6], M = i[10], x = i[14], m = i[3], g = i[7], y = i[11], w = i[15], A = n[0], k = n[4], z = n[8], T = n[12], C = n[1], R = n[5], B = n[9], j = n[13], I = n[2], v = n[6], N = n[10], _ = n[14], U = n[3], O = n[7], F = n[11], H = n[15];
			return s[0] = r * A + o * C + h * I + c * U, s[4] = r * k + o * R + h * v + c * O, s[8] = r * z + o * B + h * N + c * F, s[12] = r * T + o * j + h * _ + c * H, s[1] = l * A + d * C + u * I + f * U, s[5] = l * k + d * R + u * v + f * O, s[9] = l * z + d * B + u * N + f * F, s[13] = l * T + d * j + u * _ + f * H, s[2] = b * A + p * C + M * I + x * U, s[6] = b * k + p * R + M * v + x * O, s[10] = b * z + p * B + M * N + x * F, s[14] = b * T + p * j + M * _ + x * H, s[3] = m * A + g * C + y * I + w * U, s[7] = m * k + g * R + y * v + w * O, s[11] = m * z + g * B + y * N + w * F, s[15] = m * T + g * j + y * _ + w * H, this;
		}
		multiplyScalar(t) {
			const a = this.elements;
			return a[0] *= t, a[4] *= t, a[8] *= t, a[12] *= t, a[1] *= t, a[5] *= t, a[9] *= t, a[13] *= t, a[2] *= t, a[6] *= t, a[10] *= t, a[14] *= t, a[3] *= t, a[7] *= t, a[11] *= t, a[15] *= t, this;
		}
		determinant() {
			const t = this.elements, a = t[0], i = t[4], n = t[8], s = t[12], r = t[1], o = t[5], h = t[9], c = t[13], l = t[2], d = t[6], u = t[10], f = t[14], b = t[3], p = t[7], M = t[11], x = t[15], m = h * f - c * u, g = o * f - c * d, y = o * u - h * d, w = r * f - c * l, A = r * u - h * l, k = r * d - o * l;
			return a * (p * m - M * g + x * y) - i * (b * m - M * w + x * A) + n * (b * g - p * w + x * k) - s * (b * y - p * A + M * k);
		}
		transpose() {
			const t = this.elements;
			let a;
			return a = t[1], t[1] = t[4], t[4] = a, a = t[2], t[2] = t[8], t[8] = a, a = t[6], t[6] = t[9], t[9] = a, a = t[3], t[3] = t[12], t[12] = a, a = t[7], t[7] = t[13], t[13] = a, a = t[11], t[11] = t[14], t[14] = a, this;
		}
		setPosition(t, a, i) {
			const n = this.elements;
			return t.isVector3 ? (n[12] = t.x, n[13] = t.y, n[14] = t.z) : (n[12] = t, n[13] = a, n[14] = i), this;
		}
		invert() {
			const t = this.elements, a = t[0], i = t[1], n = t[2], s = t[3], r = t[4], o = t[5], h = t[6], c = t[7], l = t[8], d = t[9], u = t[10], f = t[11], b = t[12], p = t[13], M = t[14], x = t[15], m = a * o - i * r, g = a * h - n * r, y = a * c - s * r, w = i * h - n * o, A = i * c - s * o, k = n * c - s * h, z = l * p - d * b, T = l * M - u * b, C = l * x - f * b, R = d * M - u * p, B = d * x - f * p, j = u * x - f * M, I = m * j - g * B + y * R + w * C - A * T + k * z;
			if (I === 0) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
			const v = 1 / I;
			return t[0] = (o * j - h * B + c * R) * v, t[1] = (n * B - i * j - s * R) * v, t[2] = (p * k - M * A + x * w) * v, t[3] = (u * A - d * k - f * w) * v, t[4] = (h * C - r * j - c * T) * v, t[5] = (a * j - n * C + s * T) * v, t[6] = (M * y - b * k - x * g) * v, t[7] = (l * k - u * y + f * g) * v, t[8] = (r * B - o * C + c * z) * v, t[9] = (i * C - a * B - s * z) * v, t[10] = (b * A - p * y + x * m) * v, t[11] = (d * y - l * A - f * m) * v, t[12] = (o * T - r * R - h * z) * v, t[13] = (a * R - i * T + n * z) * v, t[14] = (p * g - b * w - M * m) * v, t[15] = (l * w - d * g + u * m) * v, this;
		}
		scale(t) {
			const a = this.elements, i = t.x, n = t.y, s = t.z;
			return a[0] *= i, a[4] *= n, a[8] *= s, a[1] *= i, a[5] *= n, a[9] *= s, a[2] *= i, a[6] *= n, a[10] *= s, a[3] *= i, a[7] *= n, a[11] *= s, this;
		}
		getMaxScaleOnAxis() {
			const t = this.elements, a = t[0] * t[0] + t[1] * t[1] + t[2] * t[2], i = t[4] * t[4] + t[5] * t[5] + t[6] * t[6], n = t[8] * t[8] + t[9] * t[9] + t[10] * t[10];
			return Math.sqrt(Math.max(a, i, n));
		}
		makeTranslation(t, a, i) {
			return t.isVector3 ? this.set(1, 0, 0, t.x, 0, 1, 0, t.y, 0, 0, 1, t.z, 0, 0, 0, 1) : this.set(1, 0, 0, t, 0, 1, 0, a, 0, 0, 1, i, 0, 0, 0, 1), this;
		}
		makeRotationX(t) {
			const a = Math.cos(t), i = Math.sin(t);
			return this.set(1, 0, 0, 0, 0, a, -i, 0, 0, i, a, 0, 0, 0, 0, 1), this;
		}
		makeRotationY(t) {
			const a = Math.cos(t), i = Math.sin(t);
			return this.set(a, 0, i, 0, 0, 1, 0, 0, -i, 0, a, 0, 0, 0, 0, 1), this;
		}
		makeRotationZ(t) {
			const a = Math.cos(t), i = Math.sin(t);
			return this.set(a, -i, 0, 0, i, a, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this;
		}
		makeRotationAxis(t, a) {
			const i = Math.cos(a), n = Math.sin(a), s = 1 - i, r = t.x, o = t.y, h = t.z, c = s * r, l = s * o;
			return this.set(c * r + i, c * o - n * h, c * h + n * o, 0, c * o + n * h, l * o + i, l * h - n * r, 0, c * h - n * o, l * h + n * r, s * h * h + i, 0, 0, 0, 0, 1), this;
		}
		makeScale(t, a, i) {
			return this.set(t, 0, 0, 0, 0, a, 0, 0, 0, 0, i, 0, 0, 0, 0, 1), this;
		}
		makeShear(t, a, i, n, s, r) {
			return this.set(1, i, s, 0, t, 1, r, 0, a, n, 1, 0, 0, 0, 0, 1), this;
		}
		compose(t, a, i) {
			const n = this.elements, s = a._x, r = a._y, o = a._z, h = a._w, c = s + s, l = r + r, d = o + o, u = s * c, f = s * l, b = s * d, p = r * l, M = r * d, x = o * d, m = h * c, g = h * l, y = h * d, w = i.x, A = i.y, k = i.z;
			return n[0] = (1 - (p + x)) * w, n[1] = (f + y) * w, n[2] = (b - g) * w, n[3] = 0, n[4] = (f - y) * A, n[5] = (1 - (u + x)) * A, n[6] = (M + m) * A, n[7] = 0, n[8] = (b + g) * k, n[9] = (M - m) * k, n[10] = (1 - (u + p)) * k, n[11] = 0, n[12] = t.x, n[13] = t.y, n[14] = t.z, n[15] = 1, this;
		}
		decompose(t, a, i) {
			const n = this.elements;
			t.x = n[12], t.y = n[13], t.z = n[14];
			const s = this.determinant();
			if (s === 0) return i.set(1, 1, 1), a.identity(), this;
			let r = Ce.set(n[0], n[1], n[2]).length();
			const o = Ce.set(n[4], n[5], n[6]).length(), h = Ce.set(n[8], n[9], n[10]).length();
			s < 0 && (r = -r), Ut.copy(this);
			const c = 1 / r, l = 1 / o, d = 1 / h;
			return Ut.elements[0] *= c, Ut.elements[1] *= c, Ut.elements[2] *= c, Ut.elements[4] *= l, Ut.elements[5] *= l, Ut.elements[6] *= l, Ut.elements[8] *= d, Ut.elements[9] *= d, Ut.elements[10] *= d, a.setFromRotationMatrix(Ut), i.x = r, i.y = o, i.z = h, this;
		}
		makePerspective(t, a, i, n, s, r, o = 2e3, h = !1) {
			const c = this.elements, l = 2 * s / (a - t), d = 2 * s / (i - n), u = (a + t) / (a - t), f = (i + n) / (i - n);
			let b, p;
			if (h) b = s / (r - s), p = r * s / (r - s);
			else if (o === 2e3) b = -(r + s) / (r - s), p = -2 * r * s / (r - s);
			else if (o === 2001) b = -r / (r - s), p = -r * s / (r - s);
			else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: " + o);
			return c[0] = l, c[4] = 0, c[8] = u, c[12] = 0, c[1] = 0, c[5] = d, c[9] = f, c[13] = 0, c[2] = 0, c[6] = 0, c[10] = b, c[14] = p, c[3] = 0, c[7] = 0, c[11] = -1, c[15] = 0, this;
		}
		makeOrthographic(t, a, i, n, s, r, o = 2e3, h = !1) {
			const c = this.elements, l = 2 / (a - t), d = 2 / (i - n), u = -(a + t) / (a - t), f = -(i + n) / (i - n);
			let b, p;
			if (h) b = 1 / (r - s), p = r / (r - s);
			else if (o === 2e3) b = -2 / (r - s), p = -(r + s) / (r - s);
			else if (o === 2001) b = -1 / (r - s), p = -s / (r - s);
			else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: " + o);
			return c[0] = l, c[4] = 0, c[8] = 0, c[12] = u, c[1] = 0, c[5] = d, c[9] = 0, c[13] = f, c[2] = 0, c[6] = 0, c[10] = b, c[14] = p, c[3] = 0, c[7] = 0, c[11] = 0, c[15] = 1, this;
		}
		equals(t) {
			const a = this.elements, i = t.elements;
			for (let n = 0; n < 16; n++) if (a[n] !== i[n]) return !1;
			return !0;
		}
		fromArray(t, a = 0) {
			for (let i = 0; i < 16; i++) this.elements[i] = t[i + a];
			return this;
		}
		toArray(t = [], a = 0) {
			const i = this.elements;
			return t[a] = i[0], t[a + 1] = i[1], t[a + 2] = i[2], t[a + 3] = i[3], t[a + 4] = i[4], t[a + 5] = i[5], t[a + 6] = i[6], t[a + 7] = i[7], t[a + 8] = i[8], t[a + 9] = i[9], t[a + 10] = i[10], t[a + 11] = i[11], t[a + 12] = i[12], t[a + 13] = i[13], t[a + 14] = i[14], t[a + 15] = i[15], t;
		}
	};
	const Ce = new S(), Ut = new xt(), Qs = new S(0, 0, 0), tr = new S(1, 1, 1), ne = new S(), wa = new S(), zt = new S(), fn = new xt(), bn = new Ne();
	var Aa = class Es {
		constructor(t = 0, a = 0, i = 0, n = Es.DEFAULT_ORDER) {
			this.isEuler = !0, this._x = t, this._y = a, this._z = i, this._order = n;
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
		set(t, a, i, n = this._order) {
			return this._x = t, this._y = a, this._z = i, this._order = n, this._onChangeCallback(), this;
		}
		clone() {
			return new this.constructor(this._x, this._y, this._z, this._order);
		}
		copy(t) {
			return this._x = t._x, this._y = t._y, this._z = t._z, this._order = t._order, this._onChangeCallback(), this;
		}
		setFromRotationMatrix(t, a = this._order, i = !0) {
			const n = t.elements, s = n[0], r = n[4], o = n[8], h = n[1], c = n[5], l = n[9], d = n[2], u = n[6], f = n[10];
			switch (a) {
				case "XYZ":
					this._y = Math.asin(tt(o, -1, 1)), Math.abs(o) < .9999999 ? (this._x = Math.atan2(-l, f), this._z = Math.atan2(-r, s)) : (this._x = Math.atan2(u, c), this._z = 0);
					break;
				case "YXZ":
					this._x = Math.asin(-tt(l, -1, 1)), Math.abs(l) < .9999999 ? (this._y = Math.atan2(o, f), this._z = Math.atan2(h, c)) : (this._y = Math.atan2(-d, s), this._z = 0);
					break;
				case "ZXY":
					this._x = Math.asin(tt(u, -1, 1)), Math.abs(u) < .9999999 ? (this._y = Math.atan2(-d, f), this._z = Math.atan2(-r, c)) : (this._y = 0, this._z = Math.atan2(h, s));
					break;
				case "ZYX":
					this._y = Math.asin(-tt(d, -1, 1)), Math.abs(d) < .9999999 ? (this._x = Math.atan2(u, f), this._z = Math.atan2(h, s)) : (this._x = 0, this._z = Math.atan2(-r, c));
					break;
				case "YZX":
					this._z = Math.asin(tt(h, -1, 1)), Math.abs(h) < .9999999 ? (this._x = Math.atan2(-l, c), this._y = Math.atan2(-d, s)) : (this._x = 0, this._y = Math.atan2(o, f));
					break;
				case "XZY":
					this._z = Math.asin(-tt(r, -1, 1)), Math.abs(r) < .9999999 ? (this._x = Math.atan2(u, c), this._y = Math.atan2(o, s)) : (this._x = Math.atan2(-l, f), this._y = 0);
					break;
				default: pt("Euler: .setFromRotationMatrix() encountered an unknown order: " + a);
			}
			return this._order = a, i === !0 && this._onChangeCallback(), this;
		}
		setFromQuaternion(t, a, i) {
			return fn.makeRotationFromQuaternion(t), this.setFromRotationMatrix(fn, a, i);
		}
		setFromVector3(t, a = this._order) {
			return this.set(t.x, t.y, t.z, a);
		}
		reorder(t) {
			return bn.setFromEuler(this), this.setFromQuaternion(bn, t);
		}
		equals(t) {
			return t._x === this._x && t._y === this._y && t._z === this._z && t._order === this._order;
		}
		fromArray(t) {
			return this._x = t[0], this._y = t[1], this._z = t[2], t[3] !== void 0 && (this._order = t[3]), this._onChangeCallback(), this;
		}
		toArray(t = [], a = 0) {
			return t[a] = this._x, t[a + 1] = this._y, t[a + 2] = this._z, t[a + 3] = this._order, t;
		}
		_onChange(t) {
			return this._onChangeCallback = t, this;
		}
		_onChangeCallback() {}
		*[Symbol.iterator]() {
			yield this._x, yield this._y, yield this._z, yield this._order;
		}
	};
	Aa.DEFAULT_ORDER = "XYZ";
	var er = class {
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
	let ar = 0;
	const mn = new S(), Te = new Ne(), qt = new xt(), va = new S(), $e = new S(), ir = new S(), nr = new Ne(), pn = new S(1, 0, 0), gn = new S(0, 1, 0), yn = new S(0, 0, 1), xn = { type: "added" }, sr = { type: "removed" }, Be = {
		type: "childadded",
		child: null
	}, hi = {
		type: "childremoved",
		child: null
	};
	var fe = class ti extends Ma {
		constructor() {
			super(), this.isObject3D = !0, Object.defineProperty(this, "id", { value: ar++ }), this.uuid = Kt(), this.name = "", this.type = "Object3D", this.parent = null, this.children = [], this.up = ti.DEFAULT_UP.clone();
			const t = new S(), a = new Aa(), i = new Ne(), n = new S(1, 1, 1);
			function s() {
				i.setFromEuler(a, !1);
			}
			function r() {
				a.setFromQuaternion(i, void 0, !1);
			}
			a._onChange(s), i._onChange(r), Object.defineProperties(this, {
				position: {
					configurable: !0,
					enumerable: !0,
					value: t
				},
				rotation: {
					configurable: !0,
					enumerable: !0,
					value: a
				},
				quaternion: {
					configurable: !0,
					enumerable: !0,
					value: i
				},
				scale: {
					configurable: !0,
					enumerable: !0,
					value: n
				},
				modelViewMatrix: { value: new xt() },
				normalMatrix: { value: new ue() }
			}), this.matrix = new xt(), this.matrixWorld = new xt(), this.matrixAutoUpdate = ti.DEFAULT_MATRIX_AUTO_UPDATE, this.matrixWorldAutoUpdate = ti.DEFAULT_MATRIX_WORLD_AUTO_UPDATE, this.matrixWorldNeedsUpdate = !1, this.layers = new er(), this.visible = !0, this.castShadow = !1, this.receiveShadow = !1, this.frustumCulled = !0, this.renderOrder = 0, this.animations = [], this.customDepthMaterial = void 0, this.customDistanceMaterial = void 0, this.static = !1, this.userData = {}, this.pivot = null;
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
		setRotationFromAxisAngle(t, a) {
			this.quaternion.setFromAxisAngle(t, a);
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
		rotateOnAxis(t, a) {
			return Te.setFromAxisAngle(t, a), this.quaternion.multiply(Te), this;
		}
		rotateOnWorldAxis(t, a) {
			return Te.setFromAxisAngle(t, a), this.quaternion.premultiply(Te), this;
		}
		rotateX(t) {
			return this.rotateOnAxis(pn, t);
		}
		rotateY(t) {
			return this.rotateOnAxis(gn, t);
		}
		rotateZ(t) {
			return this.rotateOnAxis(yn, t);
		}
		translateOnAxis(t, a) {
			return mn.copy(t).applyQuaternion(this.quaternion), this.position.add(mn.multiplyScalar(a)), this;
		}
		translateX(t) {
			return this.translateOnAxis(pn, t);
		}
		translateY(t) {
			return this.translateOnAxis(gn, t);
		}
		translateZ(t) {
			return this.translateOnAxis(yn, t);
		}
		localToWorld(t) {
			return this.updateWorldMatrix(!0, !1), t.applyMatrix4(this.matrixWorld);
		}
		worldToLocal(t) {
			return this.updateWorldMatrix(!0, !1), t.applyMatrix4(qt.copy(this.matrixWorld).invert());
		}
		lookAt(t, a, i) {
			t.isVector3 ? va.copy(t) : va.set(t, a, i);
			const n = this.parent;
			this.updateWorldMatrix(!0, !1), $e.setFromMatrixPosition(this.matrixWorld), this.isCamera || this.isLight ? qt.lookAt($e, va, this.up) : qt.lookAt(va, $e, this.up), this.quaternion.setFromRotationMatrix(qt), n && (qt.extractRotation(n.matrixWorld), Te.setFromRotationMatrix(qt), this.quaternion.premultiply(Te.invert()));
		}
		add(t) {
			if (arguments.length > 1) {
				for (let a = 0; a < arguments.length; a++) this.add(arguments[a]);
				return this;
			}
			return t === this ? (dt("Object3D.add: object can't be added as a child of itself.", t), this) : (t && t.isObject3D ? (t.removeFromParent(), t.parent = this, this.children.push(t), t.dispatchEvent(xn), Be.child = t, this.dispatchEvent(Be), Be.child = null) : dt("Object3D.add: object not an instance of THREE.Object3D.", t), this);
		}
		remove(t) {
			if (arguments.length > 1) {
				for (let i = 0; i < arguments.length; i++) this.remove(arguments[i]);
				return this;
			}
			const a = this.children.indexOf(t);
			return a !== -1 && (t.parent = null, this.children.splice(a, 1), t.dispatchEvent(sr), hi.child = t, this.dispatchEvent(hi), hi.child = null), this;
		}
		removeFromParent() {
			const t = this.parent;
			return t !== null && t.remove(this), this;
		}
		clear() {
			return this.remove(...this.children);
		}
		attach(t) {
			return this.updateWorldMatrix(!0, !1), qt.copy(this.matrixWorld).invert(), t.parent !== null && (t.parent.updateWorldMatrix(!0, !1), qt.multiply(t.parent.matrixWorld)), t.applyMatrix4(qt), t.removeFromParent(), t.parent = this, this.children.push(t), t.updateWorldMatrix(!1, !0), t.dispatchEvent(xn), Be.child = t, this.dispatchEvent(Be), Be.child = null, this;
		}
		getObjectById(t) {
			return this.getObjectByProperty("id", t);
		}
		getObjectByName(t) {
			return this.getObjectByProperty("name", t);
		}
		getObjectByProperty(t, a) {
			if (this[t] === a) return this;
			for (let i = 0, n = this.children.length; i < n; i++) {
				const s = this.children[i].getObjectByProperty(t, a);
				if (s !== void 0) return s;
			}
		}
		getObjectsByProperty(t, a, i = []) {
			this[t] === a && i.push(this);
			const n = this.children;
			for (let s = 0, r = n.length; s < r; s++) n[s].getObjectsByProperty(t, a, i);
			return i;
		}
		getWorldPosition(t) {
			return this.updateWorldMatrix(!0, !1), t.setFromMatrixPosition(this.matrixWorld);
		}
		getWorldQuaternion(t) {
			return this.updateWorldMatrix(!0, !1), this.matrixWorld.decompose($e, t, ir), t;
		}
		getWorldScale(t) {
			return this.updateWorldMatrix(!0, !1), this.matrixWorld.decompose($e, nr, t), t;
		}
		getWorldDirection(t) {
			this.updateWorldMatrix(!0, !1);
			const a = this.matrixWorld.elements;
			return t.set(a[8], a[9], a[10]).normalize();
		}
		raycast() {}
		traverse(t) {
			t(this);
			const a = this.children;
			for (let i = 0, n = a.length; i < n; i++) a[i].traverse(t);
		}
		traverseVisible(t) {
			if (this.visible === !1) return;
			t(this);
			const a = this.children;
			for (let i = 0, n = a.length; i < n; i++) a[i].traverseVisible(t);
		}
		traverseAncestors(t) {
			const a = this.parent;
			a !== null && (t(a), a.traverseAncestors(t));
		}
		updateMatrix() {
			this.matrix.compose(this.position, this.quaternion, this.scale);
			const t = this.pivot;
			if (t !== null) {
				const a = t.x, i = t.y, n = t.z, s = this.matrix.elements;
				s[12] += a - s[0] * a - s[4] * i - s[8] * n, s[13] += i - s[1] * a - s[5] * i - s[9] * n, s[14] += n - s[2] * a - s[6] * i - s[10] * n;
			}
			this.matrixWorldNeedsUpdate = !0;
		}
		updateMatrixWorld(t) {
			this.matrixAutoUpdate && this.updateMatrix(), (this.matrixWorldNeedsUpdate || t) && (this.matrixWorldAutoUpdate === !0 && (this.parent === null ? this.matrixWorld.copy(this.matrix) : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)), this.matrixWorldNeedsUpdate = !1, t = !0);
			const a = this.children;
			for (let i = 0, n = a.length; i < n; i++) a[i].updateMatrixWorld(t);
		}
		updateWorldMatrix(t, a) {
			const i = this.parent;
			if (t === !0 && i !== null && i.updateWorldMatrix(!0, !1), this.matrixAutoUpdate && this.updateMatrix(), this.matrixWorldAutoUpdate === !0 && (this.parent === null ? this.matrixWorld.copy(this.matrix) : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)), a === !0) {
				const n = this.children;
				for (let s = 0, r = n.length; s < r; s++) n[s].updateWorldMatrix(!1, !0);
			}
		}
		toJSON(t) {
			const a = t === void 0 || typeof t == "string", i = {};
			a && (t = {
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
			const n = {};
			n.uuid = this.uuid, n.type = this.type, this.name !== "" && (n.name = this.name), this.castShadow === !0 && (n.castShadow = !0), this.receiveShadow === !0 && (n.receiveShadow = !0), this.visible === !1 && (n.visible = !1), this.frustumCulled === !1 && (n.frustumCulled = !1), this.renderOrder !== 0 && (n.renderOrder = this.renderOrder), this.static !== !1 && (n.static = this.static), Object.keys(this.userData).length > 0 && (n.userData = this.userData), n.layers = this.layers.mask, n.matrix = this.matrix.toArray(), n.up = this.up.toArray(), this.pivot !== null && (n.pivot = this.pivot.toArray()), this.matrixAutoUpdate === !1 && (n.matrixAutoUpdate = !1), this.morphTargetDictionary !== void 0 && (n.morphTargetDictionary = Object.assign({}, this.morphTargetDictionary)), this.morphTargetInfluences !== void 0 && (n.morphTargetInfluences = this.morphTargetInfluences.slice()), this.isInstancedMesh && (n.type = "InstancedMesh", n.count = this.count, n.instanceMatrix = this.instanceMatrix.toJSON(), this.instanceColor !== null && (n.instanceColor = this.instanceColor.toJSON())), this.isBatchedMesh && (n.type = "BatchedMesh", n.perObjectFrustumCulled = this.perObjectFrustumCulled, n.sortObjects = this.sortObjects, n.drawRanges = this._drawRanges, n.reservedRanges = this._reservedRanges, n.geometryInfo = this._geometryInfo.map((o) => ({
				...o,
				boundingBox: o.boundingBox ? o.boundingBox.toJSON() : void 0,
				boundingSphere: o.boundingSphere ? o.boundingSphere.toJSON() : void 0
			})), n.instanceInfo = this._instanceInfo.map((o) => ({ ...o })), n.availableInstanceIds = this._availableInstanceIds.slice(), n.availableGeometryIds = this._availableGeometryIds.slice(), n.nextIndexStart = this._nextIndexStart, n.nextVertexStart = this._nextVertexStart, n.geometryCount = this._geometryCount, n.maxInstanceCount = this._maxInstanceCount, n.maxVertexCount = this._maxVertexCount, n.maxIndexCount = this._maxIndexCount, n.geometryInitialized = this._geometryInitialized, n.matricesTexture = this._matricesTexture.toJSON(t), n.indirectTexture = this._indirectTexture.toJSON(t), this._colorsTexture !== null && (n.colorsTexture = this._colorsTexture.toJSON(t)), this.boundingSphere !== null && (n.boundingSphere = this.boundingSphere.toJSON()), this.boundingBox !== null && (n.boundingBox = this.boundingBox.toJSON()));
			function s(o, h) {
				return o[h.uuid] === void 0 && (o[h.uuid] = h.toJSON(t)), h.uuid;
			}
			if (this.isScene) this.background && (this.background.isColor ? n.background = this.background.toJSON() : this.background.isTexture && (n.background = this.background.toJSON(t).uuid)), this.environment && this.environment.isTexture && this.environment.isRenderTargetTexture !== !0 && (n.environment = this.environment.toJSON(t).uuid);
			else if (this.isMesh || this.isLine || this.isPoints) {
				n.geometry = s(t.geometries, this.geometry);
				const o = this.geometry.parameters;
				if (o !== void 0 && o.shapes !== void 0) {
					const h = o.shapes;
					if (Array.isArray(h)) for (let c = 0, l = h.length; c < l; c++) {
						const d = h[c];
						s(t.shapes, d);
					}
					else s(t.shapes, h);
				}
			}
			if (this.isSkinnedMesh && (n.bindMode = this.bindMode, n.bindMatrix = this.bindMatrix.toArray(), this.skeleton !== void 0 && (s(t.skeletons, this.skeleton), n.skeleton = this.skeleton.uuid)), this.material !== void 0) if (Array.isArray(this.material)) {
				const o = [];
				for (let h = 0, c = this.material.length; h < c; h++) o.push(s(t.materials, this.material[h]));
				n.material = o;
			} else n.material = s(t.materials, this.material);
			if (this.children.length > 0) {
				n.children = [];
				for (let o = 0; o < this.children.length; o++) n.children.push(this.children[o].toJSON(t).object);
			}
			if (this.animations.length > 0) {
				n.animations = [];
				for (let o = 0; o < this.animations.length; o++) {
					const h = this.animations[o];
					n.animations.push(s(t.animations, h));
				}
			}
			if (a) {
				const o = r(t.geometries), h = r(t.materials), c = r(t.textures), l = r(t.images), d = r(t.shapes), u = r(t.skeletons), f = r(t.animations), b = r(t.nodes);
				o.length > 0 && (i.geometries = o), h.length > 0 && (i.materials = h), c.length > 0 && (i.textures = c), l.length > 0 && (i.images = l), d.length > 0 && (i.shapes = d), u.length > 0 && (i.skeletons = u), f.length > 0 && (i.animations = f), b.length > 0 && (i.nodes = b);
			}
			return i.object = n, i;
			function r(o) {
				const h = [];
				for (const c in o) {
					const l = o[c];
					delete l.metadata, h.push(l);
				}
				return h;
			}
		}
		clone(t) {
			return new this.constructor().copy(this, t);
		}
		copy(t, a = !0) {
			if (this.name = t.name, this.up.copy(t.up), this.position.copy(t.position), this.rotation.order = t.rotation.order, this.quaternion.copy(t.quaternion), this.scale.copy(t.scale), t.pivot !== null && (this.pivot = t.pivot.clone()), this.matrix.copy(t.matrix), this.matrixWorld.copy(t.matrixWorld), this.matrixAutoUpdate = t.matrixAutoUpdate, this.matrixWorldAutoUpdate = t.matrixWorldAutoUpdate, this.matrixWorldNeedsUpdate = t.matrixWorldNeedsUpdate, this.layers.mask = t.layers.mask, this.visible = t.visible, this.castShadow = t.castShadow, this.receiveShadow = t.receiveShadow, this.frustumCulled = t.frustumCulled, this.renderOrder = t.renderOrder, this.static = t.static, this.animations = t.animations.slice(), this.userData = JSON.parse(JSON.stringify(t.userData)), a === !0) for (let i = 0; i < t.children.length; i++) {
				const n = t.children[i];
				this.add(n.clone());
			}
			return this;
		}
	};
	fe.DEFAULT_UP = new S(0, 1, 0), fe.DEFAULT_MATRIX_AUTO_UPDATE = !0, fe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE = !0;
	var rr = class extends fe {
		constructor() {
			super(), this.isGroup = !0, this.type = "Group";
		}
	};
	const Mn = {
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
	}, se = {
		h: 0,
		s: 0,
		l: 0
	}, Ia = {
		h: 0,
		s: 0,
		l: 0
	};
	function ci(e, t, a) {
		return a < 0 && (a += 1), a > 1 && (a -= 1), a < 1 / 6 ? e + (t - e) * 6 * a : a < 1 / 2 ? t : a < 2 / 3 ? e + (t - e) * 6 * (2 / 3 - a) : e;
	}
	var Nt = class {
		constructor(e, t, a) {
			return this.isColor = !0, this.r = 1, this.g = 1, this.b = 1, this.set(e, t, a);
		}
		set(e, t, a) {
			if (t === void 0 && a === void 0) {
				const i = e;
				i && i.isColor ? this.copy(i) : typeof i == "number" ? this.setHex(i) : typeof i == "string" && this.setStyle(i);
			} else this.setRGB(e, t, a);
			return this;
		}
		setScalar(e) {
			return this.r = e, this.g = e, this.b = e, this;
		}
		setHex(e, t = _t) {
			return e = Math.floor(e), this.r = (e >> 16 & 255) / 255, this.g = (e >> 8 & 255) / 255, this.b = (e & 255) / 255, Ft.colorSpaceToWorking(this, t), this;
		}
		setRGB(e, t, a, i = Ft.workingColorSpace) {
			return this.r = e, this.g = t, this.b = a, Ft.colorSpaceToWorking(this, i), this;
		}
		setHSL(e, t, a, i = Ft.workingColorSpace) {
			if (e = Ks(e, 1), t = tt(t, 0, 1), a = tt(a, 0, 1), t === 0) this.r = this.g = this.b = a;
			else {
				const n = a <= .5 ? a * (1 + t) : a + t - a * t, s = 2 * a - n;
				this.r = ci(s, n, e + 1 / 3), this.g = ci(s, n, e), this.b = ci(s, n, e - 1 / 3);
			}
			return Ft.colorSpaceToWorking(this, i), this;
		}
		setStyle(e, t = _t) {
			function a(n) {
				n !== void 0 && parseFloat(n) < 1 && pt("Color: Alpha component of " + e + " will be ignored.");
			}
			let i;
			if (i = /^(\w+)\(([^\)]*)\)/.exec(e)) {
				let n;
				const s = i[1], r = i[2];
				switch (s) {
					case "rgb":
					case "rgba":
						if (n = /^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(r)) return a(n[4]), this.setRGB(Math.min(255, parseInt(n[1], 10)) / 255, Math.min(255, parseInt(n[2], 10)) / 255, Math.min(255, parseInt(n[3], 10)) / 255, t);
						if (n = /^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(r)) return a(n[4]), this.setRGB(Math.min(100, parseInt(n[1], 10)) / 100, Math.min(100, parseInt(n[2], 10)) / 100, Math.min(100, parseInt(n[3], 10)) / 100, t);
						break;
					case "hsl":
					case "hsla":
						if (n = /^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(r)) return a(n[4]), this.setHSL(parseFloat(n[1]) / 360, parseFloat(n[2]) / 100, parseFloat(n[3]) / 100, t);
						break;
					default: pt("Color: Unknown color model " + e);
				}
			} else if (i = /^\#([A-Fa-f\d]+)$/.exec(e)) {
				const n = i[1], s = n.length;
				if (s === 3) return this.setRGB(parseInt(n.charAt(0), 16) / 15, parseInt(n.charAt(1), 16) / 15, parseInt(n.charAt(2), 16) / 15, t);
				if (s === 6) return this.setHex(parseInt(n, 16), t);
				pt("Color: Invalid hex color " + e);
			} else if (e && e.length > 0) return this.setColorName(e, t);
			return this;
		}
		setColorName(e, t = _t) {
			const a = Mn[e.toLowerCase()];
			return a !== void 0 ? this.setHex(a, t) : pt("Color: Unknown color " + e), this;
		}
		clone() {
			return new this.constructor(this.r, this.g, this.b);
		}
		copy(e) {
			return this.r = e.r, this.g = e.g, this.b = e.b, this;
		}
		copySRGBToLinear(e) {
			return this.r = Yt(e.r), this.g = Yt(e.g), this.b = Yt(e.b), this;
		}
		copyLinearToSRGB(e) {
			return this.r = Se(e.r), this.g = Se(e.g), this.b = Se(e.b), this;
		}
		convertSRGBToLinear() {
			return this.copySRGBToLinear(this), this;
		}
		convertLinearToSRGB() {
			return this.copyLinearToSRGB(this), this;
		}
		getHex(e = _t) {
			return Ft.workingToColorSpace(wt.copy(this), e), Math.round(tt(wt.r * 255, 0, 255)) * 65536 + Math.round(tt(wt.g * 255, 0, 255)) * 256 + Math.round(tt(wt.b * 255, 0, 255));
		}
		getHexString(e = _t) {
			return ("000000" + this.getHex(e).toString(16)).slice(-6);
		}
		getHSL(e, t = Ft.workingColorSpace) {
			Ft.workingToColorSpace(wt.copy(this), t);
			const a = wt.r, i = wt.g, n = wt.b, s = Math.max(a, i, n), r = Math.min(a, i, n);
			let o, h;
			const c = (r + s) / 2;
			if (r === s) o = 0, h = 0;
			else {
				const l = s - r;
				switch (h = c <= .5 ? l / (s + r) : l / (2 - s - r), s) {
					case a:
						o = (i - n) / l + (i < n ? 6 : 0);
						break;
					case i:
						o = (n - a) / l + 2;
						break;
					case n:
						o = (a - i) / l + 4;
						break;
				}
				o /= 6;
			}
			return e.h = o, e.s = h, e.l = c, e;
		}
		getRGB(e, t = Ft.workingColorSpace) {
			return Ft.workingToColorSpace(wt.copy(this), t), e.r = wt.r, e.g = wt.g, e.b = wt.b, e;
		}
		getStyle(e = _t) {
			Ft.workingToColorSpace(wt.copy(this), e);
			const t = wt.r, a = wt.g, i = wt.b;
			return e !== "srgb" ? `color(${e} ${t.toFixed(3)} ${a.toFixed(3)} ${i.toFixed(3)})` : `rgb(${Math.round(t * 255)},${Math.round(a * 255)},${Math.round(i * 255)})`;
		}
		offsetHSL(e, t, a) {
			return this.getHSL(se), this.setHSL(se.h + e, se.s + t, se.l + a);
		}
		add(e) {
			return this.r += e.r, this.g += e.g, this.b += e.b, this;
		}
		addColors(e, t) {
			return this.r = e.r + t.r, this.g = e.g + t.g, this.b = e.b + t.b, this;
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
		lerp(e, t) {
			return this.r += (e.r - this.r) * t, this.g += (e.g - this.g) * t, this.b += (e.b - this.b) * t, this;
		}
		lerpColors(e, t, a) {
			return this.r = e.r + (t.r - e.r) * a, this.g = e.g + (t.g - e.g) * a, this.b = e.b + (t.b - e.b) * a, this;
		}
		lerpHSL(e, t) {
			this.getHSL(se), e.getHSL(Ia);
			const a = ai(se.h, Ia.h, t), i = ai(se.s, Ia.s, t), n = ai(se.l, Ia.l, t);
			return this.setHSL(a, i, n), this;
		}
		setFromVector3(e) {
			return this.r = e.x, this.g = e.y, this.b = e.z, this;
		}
		applyMatrix3(e) {
			const t = this.r, a = this.g, i = this.b, n = e.elements;
			return this.r = n[0] * t + n[3] * a + n[6] * i, this.g = n[1] * t + n[4] * a + n[7] * i, this.b = n[2] * t + n[5] * a + n[8] * i, this;
		}
		equals(e) {
			return e.r === this.r && e.g === this.g && e.b === this.b;
		}
		fromArray(e, t = 0) {
			return this.r = e[t], this.g = e[t + 1], this.b = e[t + 2], this;
		}
		toArray(e = [], t = 0) {
			return e[t] = this.r, e[t + 1] = this.g, e[t + 2] = this.b, e;
		}
		fromBufferAttribute(e, t) {
			return this.r = e.getX(t), this.g = e.getY(t), this.b = e.getZ(t), this;
		}
		toJSON() {
			return this.getHex();
		}
		*[Symbol.iterator]() {
			yield this.r, yield this.g, yield this.b;
		}
	};
	const wt = new Nt();
	Nt.NAMES = Mn;
	const Pt = new S(), Gt = new S(), li = new S(), Zt = new S(), _e = new S(), Re = new S(), wn = new S(), di = new S(), ui = new S(), fi = new S(), bi = new oi(), mi = new oi(), pi = new oi();
	var be = class Ge {
		constructor(t = new S(), a = new S(), i = new S()) {
			this.a = t, this.b = a, this.c = i;
		}
		static getNormal(t, a, i, n) {
			n.subVectors(i, a), Pt.subVectors(t, a), n.cross(Pt);
			const s = n.lengthSq();
			return s > 0 ? n.multiplyScalar(1 / Math.sqrt(s)) : n.set(0, 0, 0);
		}
		static getBarycoord(t, a, i, n, s) {
			Pt.subVectors(n, a), Gt.subVectors(i, a), li.subVectors(t, a);
			const r = Pt.dot(Pt), o = Pt.dot(Gt), h = Pt.dot(li), c = Gt.dot(Gt), l = Gt.dot(li), d = r * c - o * o;
			if (d === 0) return s.set(0, 0, 0), null;
			const u = 1 / d, f = (c * h - o * l) * u, b = (r * l - o * h) * u;
			return s.set(1 - f - b, b, f);
		}
		static containsPoint(t, a, i, n) {
			return this.getBarycoord(t, a, i, n, Zt) === null ? !1 : Zt.x >= 0 && Zt.y >= 0 && Zt.x + Zt.y <= 1;
		}
		static getInterpolation(t, a, i, n, s, r, o, h) {
			return this.getBarycoord(t, a, i, n, Zt) === null ? (h.x = 0, h.y = 0, "z" in h && (h.z = 0), "w" in h && (h.w = 0), null) : (h.setScalar(0), h.addScaledVector(s, Zt.x), h.addScaledVector(r, Zt.y), h.addScaledVector(o, Zt.z), h);
		}
		static getInterpolatedAttribute(t, a, i, n, s, r) {
			return bi.setScalar(0), mi.setScalar(0), pi.setScalar(0), bi.fromBufferAttribute(t, a), mi.fromBufferAttribute(t, i), pi.fromBufferAttribute(t, n), r.setScalar(0), r.addScaledVector(bi, s.x), r.addScaledVector(mi, s.y), r.addScaledVector(pi, s.z), r;
		}
		static isFrontFacing(t, a, i, n) {
			return Pt.subVectors(i, a), Gt.subVectors(t, a), Pt.cross(Gt).dot(n) < 0;
		}
		set(t, a, i) {
			return this.a.copy(t), this.b.copy(a), this.c.copy(i), this;
		}
		setFromPointsAndIndices(t, a, i, n) {
			return this.a.copy(t[a]), this.b.copy(t[i]), this.c.copy(t[n]), this;
		}
		setFromAttributeAndIndices(t, a, i, n) {
			return this.a.fromBufferAttribute(t, a), this.b.fromBufferAttribute(t, i), this.c.fromBufferAttribute(t, n), this;
		}
		clone() {
			return new this.constructor().copy(this);
		}
		copy(t) {
			return this.a.copy(t.a), this.b.copy(t.b), this.c.copy(t.c), this;
		}
		getArea() {
			return Pt.subVectors(this.c, this.b), Gt.subVectors(this.a, this.b), Pt.cross(Gt).length() * .5;
		}
		getMidpoint(t) {
			return t.addVectors(this.a, this.b).add(this.c).multiplyScalar(1 / 3);
		}
		getNormal(t) {
			return Ge.getNormal(this.a, this.b, this.c, t);
		}
		getPlane(t) {
			return t.setFromCoplanarPoints(this.a, this.b, this.c);
		}
		getBarycoord(t, a) {
			return Ge.getBarycoord(t, this.a, this.b, this.c, a);
		}
		getInterpolation(t, a, i, n, s) {
			return Ge.getInterpolation(t, this.a, this.b, this.c, a, i, n, s);
		}
		containsPoint(t) {
			return Ge.containsPoint(t, this.a, this.b, this.c);
		}
		isFrontFacing(t) {
			return Ge.isFrontFacing(this.a, this.b, this.c, t);
		}
		intersectsBox(t) {
			return t.intersectsTriangle(this);
		}
		closestPointToPoint(t, a) {
			const i = this.a, n = this.b, s = this.c;
			let r, o;
			_e.subVectors(n, i), Re.subVectors(s, i), di.subVectors(t, i);
			const h = _e.dot(di), c = Re.dot(di);
			if (h <= 0 && c <= 0) return a.copy(i);
			ui.subVectors(t, n);
			const l = _e.dot(ui), d = Re.dot(ui);
			if (l >= 0 && d <= l) return a.copy(n);
			const u = h * d - l * c;
			if (u <= 0 && h >= 0 && l <= 0) return r = h / (h - l), a.copy(i).addScaledVector(_e, r);
			fi.subVectors(t, s);
			const f = _e.dot(fi), b = Re.dot(fi);
			if (b >= 0 && f <= b) return a.copy(s);
			const p = f * c - h * b;
			if (p <= 0 && c >= 0 && b <= 0) return o = c / (c - b), a.copy(i).addScaledVector(Re, o);
			const M = l * b - f * d;
			if (M <= 0 && d - l >= 0 && f - b >= 0) return wn.subVectors(s, n), o = (d - l) / (d - l + (f - b)), a.copy(n).addScaledVector(wn, o);
			const x = 1 / (M + p + u);
			return r = p * x, o = u * x, a.copy(i).addScaledVector(_e, r).addScaledVector(Re, o);
		}
		equals(t) {
			return t.a.equals(this.a) && t.b.equals(this.b) && t.c.equals(this.c);
		}
	}, $t = class {
		constructor(e = new S(Infinity, Infinity, Infinity), t = new S(-Infinity, -Infinity, -Infinity)) {
			this.isBox3 = !0, this.min = e, this.max = t;
		}
		set(e, t) {
			return this.min.copy(e), this.max.copy(t), this;
		}
		setFromArray(e) {
			this.makeEmpty();
			for (let t = 0, a = e.length; t < a; t += 3) this.expandByPoint(Ht.fromArray(e, t));
			return this;
		}
		setFromBufferAttribute(e) {
			this.makeEmpty();
			for (let t = 0, a = e.count; t < a; t++) this.expandByPoint(Ht.fromBufferAttribute(e, t));
			return this;
		}
		setFromPoints(e) {
			this.makeEmpty();
			for (let t = 0, a = e.length; t < a; t++) this.expandByPoint(e[t]);
			return this;
		}
		setFromCenterAndSize(e, t) {
			const a = Ht.copy(t).multiplyScalar(.5);
			return this.min.copy(e).sub(a), this.max.copy(e).add(a), this;
		}
		setFromObject(e, t = !1) {
			return this.makeEmpty(), this.expandByObject(e, t);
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
		expandByObject(e, t = !1) {
			e.updateWorldMatrix(!1, !1);
			const a = e.geometry;
			if (a !== void 0) {
				const n = a.getAttribute("position");
				if (t === !0 && n !== void 0 && e.isInstancedMesh !== !0) for (let s = 0, r = n.count; s < r; s++) e.isMesh === !0 ? e.getVertexPosition(s, Ht) : Ht.fromBufferAttribute(n, s), Ht.applyMatrix4(e.matrixWorld), this.expandByPoint(Ht);
				else e.boundingBox !== void 0 ? (e.boundingBox === null && e.computeBoundingBox(), ka.copy(e.boundingBox)) : (a.boundingBox === null && a.computeBoundingBox(), ka.copy(a.boundingBox)), ka.applyMatrix4(e.matrixWorld), this.union(ka);
			}
			const i = e.children;
			for (let n = 0, s = i.length; n < s; n++) this.expandByObject(i[n], t);
			return this;
		}
		containsPoint(e) {
			return e.x >= this.min.x && e.x <= this.max.x && e.y >= this.min.y && e.y <= this.max.y && e.z >= this.min.z && e.z <= this.max.z;
		}
		containsBox(e) {
			return this.min.x <= e.min.x && e.max.x <= this.max.x && this.min.y <= e.min.y && e.max.y <= this.max.y && this.min.z <= e.min.z && e.max.z <= this.max.z;
		}
		getParameter(e, t) {
			return t.set((e.x - this.min.x) / (this.max.x - this.min.x), (e.y - this.min.y) / (this.max.y - this.min.y), (e.z - this.min.z) / (this.max.z - this.min.z));
		}
		intersectsBox(e) {
			return e.max.x >= this.min.x && e.min.x <= this.max.x && e.max.y >= this.min.y && e.min.y <= this.max.y && e.max.z >= this.min.z && e.min.z <= this.max.z;
		}
		intersectsSphere(e) {
			return this.clampPoint(e.center, Ht), Ht.distanceToSquared(e.center) <= e.radius * e.radius;
		}
		intersectsPlane(e) {
			let t, a;
			return e.normal.x > 0 ? (t = e.normal.x * this.min.x, a = e.normal.x * this.max.x) : (t = e.normal.x * this.max.x, a = e.normal.x * this.min.x), e.normal.y > 0 ? (t += e.normal.y * this.min.y, a += e.normal.y * this.max.y) : (t += e.normal.y * this.max.y, a += e.normal.y * this.min.y), e.normal.z > 0 ? (t += e.normal.z * this.min.z, a += e.normal.z * this.max.z) : (t += e.normal.z * this.max.z, a += e.normal.z * this.min.z), t <= -e.constant && a >= -e.constant;
		}
		intersectsTriangle(e) {
			if (this.isEmpty()) return !1;
			this.getCenter(Qe), Na.subVectors(this.max, Qe), Ee.subVectors(e.a, Qe), Oe.subVectors(e.b, Qe), Fe.subVectors(e.c, Qe), re.subVectors(Oe, Ee), oe.subVectors(Fe, Oe), me.subVectors(Ee, Fe);
			let t = [
				0,
				-re.z,
				re.y,
				0,
				-oe.z,
				oe.y,
				0,
				-me.z,
				me.y,
				re.z,
				0,
				-re.x,
				oe.z,
				0,
				-oe.x,
				me.z,
				0,
				-me.x,
				-re.y,
				re.x,
				0,
				-oe.y,
				oe.x,
				0,
				-me.y,
				me.x,
				0
			];
			return !gi(t, Ee, Oe, Fe, Na) || (t = [
				1,
				0,
				0,
				0,
				1,
				0,
				0,
				0,
				1
			], !gi(t, Ee, Oe, Fe, Na)) ? !1 : (Sa.crossVectors(re, oe), t = [
				Sa.x,
				Sa.y,
				Sa.z
			], gi(t, Ee, Oe, Fe, Na));
		}
		clampPoint(e, t) {
			return t.copy(e).clamp(this.min, this.max);
		}
		distanceToPoint(e) {
			return this.clampPoint(e, Ht).distanceTo(e);
		}
		getBoundingSphere(e) {
			return this.isEmpty() ? e.makeEmpty() : (this.getCenter(e.center), e.radius = this.getSize(Ht).length() * .5), e;
		}
		intersect(e) {
			return this.min.max(e.min), this.max.min(e.max), this.isEmpty() && this.makeEmpty(), this;
		}
		union(e) {
			return this.min.min(e.min), this.max.max(e.max), this;
		}
		applyMatrix4(e) {
			return this.isEmpty() ? this : (Qt[0].set(this.min.x, this.min.y, this.min.z).applyMatrix4(e), Qt[1].set(this.min.x, this.min.y, this.max.z).applyMatrix4(e), Qt[2].set(this.min.x, this.max.y, this.min.z).applyMatrix4(e), Qt[3].set(this.min.x, this.max.y, this.max.z).applyMatrix4(e), Qt[4].set(this.max.x, this.min.y, this.min.z).applyMatrix4(e), Qt[5].set(this.max.x, this.min.y, this.max.z).applyMatrix4(e), Qt[6].set(this.max.x, this.max.y, this.min.z).applyMatrix4(e), Qt[7].set(this.max.x, this.max.y, this.max.z).applyMatrix4(e), this.setFromPoints(Qt), this);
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
	const Qt = [
		new S(),
		new S(),
		new S(),
		new S(),
		new S(),
		new S(),
		new S(),
		new S()
	], Ht = new S(), ka = new $t(), Ee = new S(), Oe = new S(), Fe = new S(), re = new S(), oe = new S(), me = new S(), Qe = new S(), Na = new S(), Sa = new S(), pe = new S();
	function gi(e, t, a, i, n) {
		for (let s = 0, r = e.length - 3; s <= r; s += 3) {
			pe.fromArray(e, s);
			const o = n.x * Math.abs(pe.x) + n.y * Math.abs(pe.y) + n.z * Math.abs(pe.z), h = t.dot(pe), c = a.dot(pe), l = i.dot(pe);
			if (Math.max(-Math.max(h, c, l), Math.min(h, c, l)) > o) return !1;
		}
		return !0;
	}
	const mt = new S(), za = new L();
	let or = 0;
	var Rt = class {
		constructor(e, t, a = !1) {
			if (Array.isArray(e)) throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");
			this.isBufferAttribute = !0, Object.defineProperty(this, "id", { value: or++ }), this.name = "", this.array = e, this.itemSize = t, this.count = e !== void 0 ? e.length / t : 0, this.normalized = a, this.usage = 35044, this.updateRanges = [], this.gpuType = 1015, this.version = 0;
		}
		onUploadCallback() {}
		set needsUpdate(e) {
			e === !0 && this.version++;
		}
		setUsage(e) {
			return this.usage = e, this;
		}
		addUpdateRange(e, t) {
			this.updateRanges.push({
				start: e,
				count: t
			});
		}
		clearUpdateRanges() {
			this.updateRanges.length = 0;
		}
		copy(e) {
			return this.name = e.name, this.array = new e.array.constructor(e.array), this.itemSize = e.itemSize, this.count = e.count, this.normalized = e.normalized, this.usage = e.usage, this.gpuType = e.gpuType, this;
		}
		copyAt(e, t, a) {
			e *= this.itemSize, a *= t.itemSize;
			for (let i = 0, n = this.itemSize; i < n; i++) this.array[e + i] = t.array[a + i];
			return this;
		}
		copyArray(e) {
			return this.array.set(e), this;
		}
		applyMatrix3(e) {
			if (this.itemSize === 2) for (let t = 0, a = this.count; t < a; t++) za.fromBufferAttribute(this, t), za.applyMatrix3(e), this.setXY(t, za.x, za.y);
			else if (this.itemSize === 3) for (let t = 0, a = this.count; t < a; t++) mt.fromBufferAttribute(this, t), mt.applyMatrix3(e), this.setXYZ(t, mt.x, mt.y, mt.z);
			return this;
		}
		applyMatrix4(e) {
			for (let t = 0, a = this.count; t < a; t++) mt.fromBufferAttribute(this, t), mt.applyMatrix4(e), this.setXYZ(t, mt.x, mt.y, mt.z);
			return this;
		}
		applyNormalMatrix(e) {
			for (let t = 0, a = this.count; t < a; t++) mt.fromBufferAttribute(this, t), mt.applyNormalMatrix(e), this.setXYZ(t, mt.x, mt.y, mt.z);
			return this;
		}
		transformDirection(e) {
			for (let t = 0, a = this.count; t < a; t++) mt.fromBufferAttribute(this, t), mt.transformDirection(e), this.setXYZ(t, mt.x, mt.y, mt.z);
			return this;
		}
		set(e, t = 0) {
			return this.array.set(e, t), this;
		}
		getComponent(e, t) {
			let a = this.array[e * this.itemSize + t];
			return this.normalized && (a = Xt(a, this.array)), a;
		}
		setComponent(e, t, a) {
			return this.normalized && (a = rt(a, this.array)), this.array[e * this.itemSize + t] = a, this;
		}
		getX(e) {
			let t = this.array[e * this.itemSize];
			return this.normalized && (t = Xt(t, this.array)), t;
		}
		setX(e, t) {
			return this.normalized && (t = rt(t, this.array)), this.array[e * this.itemSize] = t, this;
		}
		getY(e) {
			let t = this.array[e * this.itemSize + 1];
			return this.normalized && (t = Xt(t, this.array)), t;
		}
		setY(e, t) {
			return this.normalized && (t = rt(t, this.array)), this.array[e * this.itemSize + 1] = t, this;
		}
		getZ(e) {
			let t = this.array[e * this.itemSize + 2];
			return this.normalized && (t = Xt(t, this.array)), t;
		}
		setZ(e, t) {
			return this.normalized && (t = rt(t, this.array)), this.array[e * this.itemSize + 2] = t, this;
		}
		getW(e) {
			let t = this.array[e * this.itemSize + 3];
			return this.normalized && (t = Xt(t, this.array)), t;
		}
		setW(e, t) {
			return this.normalized && (t = rt(t, this.array)), this.array[e * this.itemSize + 3] = t, this;
		}
		setXY(e, t, a) {
			return e *= this.itemSize, this.normalized && (t = rt(t, this.array), a = rt(a, this.array)), this.array[e + 0] = t, this.array[e + 1] = a, this;
		}
		setXYZ(e, t, a, i) {
			return e *= this.itemSize, this.normalized && (t = rt(t, this.array), a = rt(a, this.array), i = rt(i, this.array)), this.array[e + 0] = t, this.array[e + 1] = a, this.array[e + 2] = i, this;
		}
		setXYZW(e, t, a, i, n) {
			return e *= this.itemSize, this.normalized && (t = rt(t, this.array), a = rt(a, this.array), i = rt(i, this.array), n = rt(n, this.array)), this.array[e + 0] = t, this.array[e + 1] = a, this.array[e + 2] = i, this.array[e + 3] = n, this;
		}
		onUpload(e) {
			return this.onUploadCallback = e, this;
		}
		clone() {
			return new this.constructor(this.array, this.itemSize).copy(this);
		}
		toJSON() {
			const e = {
				itemSize: this.itemSize,
				type: this.array.constructor.name,
				array: Array.from(this.array),
				normalized: this.normalized
			};
			return this.name !== "" && (e.name = this.name), this.usage !== 35044 && (e.usage = this.usage), e;
		}
	}, hr = class extends Rt {
		constructor(e, t, a) {
			super(new Uint16Array(e), t, a);
		}
	}, cr = class extends Rt {
		constructor(e, t, a) {
			super(new Uint32Array(e), t, a);
		}
	}, ot = class extends Rt {
		constructor(e, t, a) {
			super(new Float32Array(e), t, a);
		}
	};
	const lr = new $t(), ta = new S(), yi = new S();
	var Ue = class {
		constructor(e = new S(), t = -1) {
			this.isSphere = !0, this.center = e, this.radius = t;
		}
		set(e, t) {
			return this.center.copy(e), this.radius = t, this;
		}
		setFromPoints(e, t) {
			const a = this.center;
			t !== void 0 ? a.copy(t) : lr.setFromPoints(e).getCenter(a);
			let i = 0;
			for (let n = 0, s = e.length; n < s; n++) i = Math.max(i, a.distanceToSquared(e[n]));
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
			const t = this.radius + e.radius;
			return e.center.distanceToSquared(this.center) <= t * t;
		}
		intersectsBox(e) {
			return e.intersectsSphere(this);
		}
		intersectsPlane(e) {
			return Math.abs(e.distanceToPoint(this.center)) <= this.radius;
		}
		clampPoint(e, t) {
			const a = this.center.distanceToSquared(e);
			return t.copy(e), a > this.radius * this.radius && (t.sub(this.center).normalize(), t.multiplyScalar(this.radius).add(this.center)), t;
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
			ta.subVectors(e, this.center);
			const t = ta.lengthSq();
			if (t > this.radius * this.radius) {
				const a = Math.sqrt(t), i = (a - this.radius) * .5;
				this.center.addScaledVector(ta, i / a), this.radius += i;
			}
			return this;
		}
		union(e) {
			return e.isEmpty() ? this : this.isEmpty() ? (this.copy(e), this) : (this.center.equals(e.center) === !0 ? this.radius = Math.max(this.radius, e.radius) : (yi.subVectors(e.center, this.center).setLength(e.radius), this.expandByPoint(ta.copy(e.center).add(yi)), this.expandByPoint(ta.copy(e.center).sub(yi))), this);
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
	let dr = 0;
	const Et = new xt(), xi = new fe(), Pe = new S(), jt = new $t(), ea = new $t(), gt = new S();
	var At = class Os extends Ma {
		constructor() {
			super(), this.isBufferGeometry = !0, Object.defineProperty(this, "id", { value: dr++ }), this.uuid = Kt(), this.name = "", this.type = "BufferGeometry", this.index = null, this.indirect = null, this.indirectOffset = 0, this.attributes = {}, this.morphAttributes = {}, this.morphTargetsRelative = !1, this.groups = [], this.boundingBox = null, this.boundingSphere = null, this.drawRange = {
				start: 0,
				count: Infinity
			}, this.userData = {};
		}
		getIndex() {
			return this.index;
		}
		setIndex(t) {
			return Array.isArray(t) ? this.index = new (Ls(t) ? cr : hr)(t, 1) : this.index = t, this;
		}
		setIndirect(t, a = 0) {
			return this.indirect = t, this.indirectOffset = a, this;
		}
		getIndirect() {
			return this.indirect;
		}
		getAttribute(t) {
			return this.attributes[t];
		}
		setAttribute(t, a) {
			return this.attributes[t] = a, this;
		}
		deleteAttribute(t) {
			return delete this.attributes[t], this;
		}
		hasAttribute(t) {
			return this.attributes[t] !== void 0;
		}
		addGroup(t, a, i = 0) {
			this.groups.push({
				start: t,
				count: a,
				materialIndex: i
			});
		}
		clearGroups() {
			this.groups = [];
		}
		setDrawRange(t, a) {
			this.drawRange.start = t, this.drawRange.count = a;
		}
		applyMatrix4(t) {
			const a = this.attributes.position;
			a !== void 0 && (a.applyMatrix4(t), a.needsUpdate = !0);
			const i = this.attributes.normal;
			if (i !== void 0) {
				const s = new ue().getNormalMatrix(t);
				i.applyNormalMatrix(s), i.needsUpdate = !0;
			}
			const n = this.attributes.tangent;
			return n !== void 0 && (n.transformDirection(t), n.needsUpdate = !0), this.boundingBox !== null && this.computeBoundingBox(), this.boundingSphere !== null && this.computeBoundingSphere(), this;
		}
		applyQuaternion(t) {
			return Et.makeRotationFromQuaternion(t), this.applyMatrix4(Et), this;
		}
		rotateX(t) {
			return Et.makeRotationX(t), this.applyMatrix4(Et), this;
		}
		rotateY(t) {
			return Et.makeRotationY(t), this.applyMatrix4(Et), this;
		}
		rotateZ(t) {
			return Et.makeRotationZ(t), this.applyMatrix4(Et), this;
		}
		translate(t, a, i) {
			return Et.makeTranslation(t, a, i), this.applyMatrix4(Et), this;
		}
		scale(t, a, i) {
			return Et.makeScale(t, a, i), this.applyMatrix4(Et), this;
		}
		lookAt(t) {
			return xi.lookAt(t), xi.updateMatrix(), this.applyMatrix4(xi.matrix), this;
		}
		center() {
			return this.computeBoundingBox(), this.boundingBox.getCenter(Pe).negate(), this.translate(Pe.x, Pe.y, Pe.z), this;
		}
		setFromPoints(t) {
			const a = this.getAttribute("position");
			if (a === void 0) {
				const i = [];
				for (let n = 0, s = t.length; n < s; n++) {
					const r = t[n];
					i.push(r.x, r.y, r.z || 0);
				}
				this.setAttribute("position", new ot(i, 3));
			} else {
				const i = Math.min(t.length, a.count);
				for (let n = 0; n < i; n++) {
					const s = t[n];
					a.setXYZ(n, s.x, s.y, s.z || 0);
				}
				t.length > a.count && pt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."), a.needsUpdate = !0;
			}
			return this;
		}
		computeBoundingBox() {
			this.boundingBox === null && (this.boundingBox = new $t());
			const t = this.attributes.position, a = this.morphAttributes.position;
			if (t && t.isGLBufferAttribute) {
				dt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.", this), this.boundingBox.set(new S(-Infinity, -Infinity, -Infinity), new S(Infinity, Infinity, Infinity));
				return;
			}
			if (t !== void 0) {
				if (this.boundingBox.setFromBufferAttribute(t), a) for (let i = 0, n = a.length; i < n; i++) {
					const s = a[i];
					jt.setFromBufferAttribute(s), this.morphTargetsRelative ? (gt.addVectors(this.boundingBox.min, jt.min), this.boundingBox.expandByPoint(gt), gt.addVectors(this.boundingBox.max, jt.max), this.boundingBox.expandByPoint(gt)) : (this.boundingBox.expandByPoint(jt.min), this.boundingBox.expandByPoint(jt.max));
				}
			} else this.boundingBox.makeEmpty();
			(isNaN(this.boundingBox.min.x) || isNaN(this.boundingBox.min.y) || isNaN(this.boundingBox.min.z)) && dt("BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The \"position\" attribute is likely to have NaN values.", this);
		}
		computeBoundingSphere() {
			this.boundingSphere === null && (this.boundingSphere = new Ue());
			const t = this.attributes.position, a = this.morphAttributes.position;
			if (t && t.isGLBufferAttribute) {
				dt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.", this), this.boundingSphere.set(new S(), Infinity);
				return;
			}
			if (t) {
				const i = this.boundingSphere.center;
				if (jt.setFromBufferAttribute(t), a) for (let s = 0, r = a.length; s < r; s++) {
					const o = a[s];
					ea.setFromBufferAttribute(o), this.morphTargetsRelative ? (gt.addVectors(jt.min, ea.min), jt.expandByPoint(gt), gt.addVectors(jt.max, ea.max), jt.expandByPoint(gt)) : (jt.expandByPoint(ea.min), jt.expandByPoint(ea.max));
				}
				jt.getCenter(i);
				let n = 0;
				for (let s = 0, r = t.count; s < r; s++) gt.fromBufferAttribute(t, s), n = Math.max(n, i.distanceToSquared(gt));
				if (a) for (let s = 0, r = a.length; s < r; s++) {
					const o = a[s], h = this.morphTargetsRelative;
					for (let c = 0, l = o.count; c < l; c++) gt.fromBufferAttribute(o, c), h && (Pe.fromBufferAttribute(t, c), gt.add(Pe)), n = Math.max(n, i.distanceToSquared(gt));
				}
				this.boundingSphere.radius = Math.sqrt(n), isNaN(this.boundingSphere.radius) && dt("BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The \"position\" attribute is likely to have NaN values.", this);
			}
		}
		computeTangents() {
			const t = this.index, a = this.attributes;
			if (t === null || a.position === void 0 || a.normal === void 0 || a.uv === void 0) {
				dt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");
				return;
			}
			const i = a.position, n = a.normal, s = a.uv;
			this.hasAttribute("tangent") === !1 && this.setAttribute("tangent", new Rt(new Float32Array(4 * i.count), 4));
			const r = this.getAttribute("tangent"), o = [], h = [];
			for (let z = 0; z < i.count; z++) o[z] = new S(), h[z] = new S();
			const c = new S(), l = new S(), d = new S(), u = new L(), f = new L(), b = new L(), p = new S(), M = new S();
			function x(z, T, C) {
				c.fromBufferAttribute(i, z), l.fromBufferAttribute(i, T), d.fromBufferAttribute(i, C), u.fromBufferAttribute(s, z), f.fromBufferAttribute(s, T), b.fromBufferAttribute(s, C), l.sub(c), d.sub(c), f.sub(u), b.sub(u);
				const R = 1 / (f.x * b.y - b.x * f.y);
				isFinite(R) && (p.copy(l).multiplyScalar(b.y).addScaledVector(d, -f.y).multiplyScalar(R), M.copy(d).multiplyScalar(f.x).addScaledVector(l, -b.x).multiplyScalar(R), o[z].add(p), o[T].add(p), o[C].add(p), h[z].add(M), h[T].add(M), h[C].add(M));
			}
			let m = this.groups;
			m.length === 0 && (m = [{
				start: 0,
				count: t.count
			}]);
			for (let z = 0, T = m.length; z < T; ++z) {
				const C = m[z], R = C.start, B = C.count;
				for (let j = R, I = R + B; j < I; j += 3) x(t.getX(j + 0), t.getX(j + 1), t.getX(j + 2));
			}
			const g = new S(), y = new S(), w = new S(), A = new S();
			function k(z) {
				w.fromBufferAttribute(n, z), A.copy(w);
				const T = o[z];
				g.copy(T), g.sub(w.multiplyScalar(w.dot(T))).normalize(), y.crossVectors(A, T);
				const C = y.dot(h[z]) < 0 ? -1 : 1;
				r.setXYZW(z, g.x, g.y, g.z, C);
			}
			for (let z = 0, T = m.length; z < T; ++z) {
				const C = m[z], R = C.start, B = C.count;
				for (let j = R, I = R + B; j < I; j += 3) k(t.getX(j + 0)), k(t.getX(j + 1)), k(t.getX(j + 2));
			}
		}
		computeVertexNormals() {
			const t = this.index, a = this.getAttribute("position");
			if (a !== void 0) {
				let i = this.getAttribute("normal");
				if (i === void 0) i = new Rt(new Float32Array(a.count * 3), 3), this.setAttribute("normal", i);
				else for (let u = 0, f = i.count; u < f; u++) i.setXYZ(u, 0, 0, 0);
				const n = new S(), s = new S(), r = new S(), o = new S(), h = new S(), c = new S(), l = new S(), d = new S();
				if (t) for (let u = 0, f = t.count; u < f; u += 3) {
					const b = t.getX(u + 0), p = t.getX(u + 1), M = t.getX(u + 2);
					n.fromBufferAttribute(a, b), s.fromBufferAttribute(a, p), r.fromBufferAttribute(a, M), l.subVectors(r, s), d.subVectors(n, s), l.cross(d), o.fromBufferAttribute(i, b), h.fromBufferAttribute(i, p), c.fromBufferAttribute(i, M), o.add(l), h.add(l), c.add(l), i.setXYZ(b, o.x, o.y, o.z), i.setXYZ(p, h.x, h.y, h.z), i.setXYZ(M, c.x, c.y, c.z);
				}
				else for (let u = 0, f = a.count; u < f; u += 3) n.fromBufferAttribute(a, u + 0), s.fromBufferAttribute(a, u + 1), r.fromBufferAttribute(a, u + 2), l.subVectors(r, s), d.subVectors(n, s), l.cross(d), i.setXYZ(u + 0, l.x, l.y, l.z), i.setXYZ(u + 1, l.x, l.y, l.z), i.setXYZ(u + 2, l.x, l.y, l.z);
				this.normalizeNormals(), i.needsUpdate = !0;
			}
		}
		normalizeNormals() {
			const t = this.attributes.normal;
			for (let a = 0, i = t.count; a < i; a++) gt.fromBufferAttribute(t, a), gt.normalize(), t.setXYZ(a, gt.x, gt.y, gt.z);
		}
		toNonIndexed() {
			function t(o, h) {
				const c = o.array, l = o.itemSize, d = o.normalized, u = new c.constructor(h.length * l);
				let f = 0, b = 0;
				for (let p = 0, M = h.length; p < M; p++) {
					o.isInterleavedBufferAttribute ? f = h[p] * o.data.stride + o.offset : f = h[p] * l;
					for (let x = 0; x < l; x++) u[b++] = c[f++];
				}
				return new Rt(u, l, d);
			}
			if (this.index === null) return pt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."), this;
			const a = new Os(), i = this.index.array, n = this.attributes;
			for (const o in n) {
				const h = n[o], c = t(h, i);
				a.setAttribute(o, c);
			}
			const s = this.morphAttributes;
			for (const o in s) {
				const h = [], c = s[o];
				for (let l = 0, d = c.length; l < d; l++) {
					const u = c[l], f = t(u, i);
					h.push(f);
				}
				a.morphAttributes[o] = h;
			}
			a.morphTargetsRelative = this.morphTargetsRelative;
			const r = this.groups;
			for (let o = 0, h = r.length; o < h; o++) {
				const c = r[o];
				a.addGroup(c.start, c.count, c.materialIndex);
			}
			return a;
		}
		toJSON() {
			const t = { metadata: {
				version: 4.7,
				type: "BufferGeometry",
				generator: "BufferGeometry.toJSON"
			} };
			if (t.uuid = this.uuid, t.type = this.type, this.name !== "" && (t.name = this.name), Object.keys(this.userData).length > 0 && (t.userData = this.userData), this.parameters !== void 0) {
				const h = this.parameters;
				for (const c in h) h[c] !== void 0 && (t[c] = h[c]);
				return t;
			}
			t.data = { attributes: {} };
			const a = this.index;
			a !== null && (t.data.index = {
				type: a.array.constructor.name,
				array: Array.prototype.slice.call(a.array)
			});
			const i = this.attributes;
			for (const h in i) {
				const c = i[h];
				t.data.attributes[h] = c.toJSON(t.data);
			}
			const n = {};
			let s = !1;
			for (const h in this.morphAttributes) {
				const c = this.morphAttributes[h], l = [];
				for (let d = 0, u = c.length; d < u; d++) {
					const f = c[d];
					l.push(f.toJSON(t.data));
				}
				l.length > 0 && (n[h] = l, s = !0);
			}
			s && (t.data.morphAttributes = n, t.data.morphTargetsRelative = this.morphTargetsRelative);
			const r = this.groups;
			r.length > 0 && (t.data.groups = JSON.parse(JSON.stringify(r)));
			const o = this.boundingSphere;
			return o !== null && (t.data.boundingSphere = o.toJSON()), t;
		}
		clone() {
			return new this.constructor().copy(this);
		}
		copy(t) {
			this.index = null, this.attributes = {}, this.morphAttributes = {}, this.groups = [], this.boundingBox = null, this.boundingSphere = null;
			const a = {};
			this.name = t.name;
			const i = t.index;
			i !== null && this.setIndex(i.clone());
			const n = t.attributes;
			for (const c in n) {
				const l = n[c];
				this.setAttribute(c, l.clone(a));
			}
			const s = t.morphAttributes;
			for (const c in s) {
				const l = [], d = s[c];
				for (let u = 0, f = d.length; u < f; u++) l.push(d[u].clone(a));
				this.morphAttributes[c] = l;
			}
			this.morphTargetsRelative = t.morphTargetsRelative;
			const r = t.groups;
			for (let c = 0, l = r.length; c < l; c++) {
				const d = r[c];
				this.addGroup(d.start, d.count, d.materialIndex);
			}
			const o = t.boundingBox;
			o !== null && (this.boundingBox = o.clone());
			const h = t.boundingSphere;
			return h !== null && (this.boundingSphere = h.clone()), this.drawRange.start = t.drawRange.start, this.drawRange.count = t.drawRange.count, this.userData = t.userData, this;
		}
		dispose() {
			this.dispatchEvent({ type: "dispose" });
		}
	}, ur = class {
		constructor(e, t) {
			this.isInterleavedBuffer = !0, this.array = e, this.stride = t, this.count = e !== void 0 ? e.length / t : 0, this.usage = 35044, this.updateRanges = [], this.version = 0, this.uuid = Kt();
		}
		onUploadCallback() {}
		set needsUpdate(e) {
			e === !0 && this.version++;
		}
		setUsage(e) {
			return this.usage = e, this;
		}
		addUpdateRange(e, t) {
			this.updateRanges.push({
				start: e,
				count: t
			});
		}
		clearUpdateRanges() {
			this.updateRanges.length = 0;
		}
		copy(e) {
			return this.array = new e.array.constructor(e.array), this.count = e.count, this.stride = e.stride, this.usage = e.usage, this;
		}
		copyAt(e, t, a) {
			e *= this.stride, a *= t.stride;
			for (let i = 0, n = this.stride; i < n; i++) this.array[e + i] = t.array[a + i];
			return this;
		}
		set(e, t = 0) {
			return this.array.set(e, t), this;
		}
		clone(e) {
			e.arrayBuffers === void 0 && (e.arrayBuffers = {}), this.array.buffer._uuid === void 0 && (this.array.buffer._uuid = Kt()), e.arrayBuffers[this.array.buffer._uuid] === void 0 && (e.arrayBuffers[this.array.buffer._uuid] = this.array.slice(0).buffer);
			const t = new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]), a = new this.constructor(t, this.stride);
			return a.setUsage(this.usage), a;
		}
		onUpload(e) {
			return this.onUploadCallback = e, this;
		}
		toJSON(e) {
			return e.arrayBuffers === void 0 && (e.arrayBuffers = {}), this.array.buffer._uuid === void 0 && (this.array.buffer._uuid = Kt()), e.arrayBuffers[this.array.buffer._uuid] === void 0 && (e.arrayBuffers[this.array.buffer._uuid] = Array.from(new Uint32Array(this.array.buffer))), {
				uuid: this.uuid,
				buffer: this.array.buffer._uuid,
				type: this.array.constructor.name,
				stride: this.stride
			};
		}
	};
	const It = new S();
	var An = class Fs {
		constructor(t, a, i, n = !1) {
			this.isInterleavedBufferAttribute = !0, this.name = "", this.data = t, this.itemSize = a, this.offset = i, this.normalized = n;
		}
		get count() {
			return this.data.count;
		}
		get array() {
			return this.data.array;
		}
		set needsUpdate(t) {
			this.data.needsUpdate = t;
		}
		applyMatrix4(t) {
			for (let a = 0, i = this.data.count; a < i; a++) It.fromBufferAttribute(this, a), It.applyMatrix4(t), this.setXYZ(a, It.x, It.y, It.z);
			return this;
		}
		applyNormalMatrix(t) {
			for (let a = 0, i = this.count; a < i; a++) It.fromBufferAttribute(this, a), It.applyNormalMatrix(t), this.setXYZ(a, It.x, It.y, It.z);
			return this;
		}
		transformDirection(t) {
			for (let a = 0, i = this.count; a < i; a++) It.fromBufferAttribute(this, a), It.transformDirection(t), this.setXYZ(a, It.x, It.y, It.z);
			return this;
		}
		getComponent(t, a) {
			let i = this.array[t * this.data.stride + this.offset + a];
			return this.normalized && (i = Xt(i, this.array)), i;
		}
		setComponent(t, a, i) {
			return this.normalized && (i = rt(i, this.array)), this.data.array[t * this.data.stride + this.offset + a] = i, this;
		}
		setX(t, a) {
			return this.normalized && (a = rt(a, this.array)), this.data.array[t * this.data.stride + this.offset] = a, this;
		}
		setY(t, a) {
			return this.normalized && (a = rt(a, this.array)), this.data.array[t * this.data.stride + this.offset + 1] = a, this;
		}
		setZ(t, a) {
			return this.normalized && (a = rt(a, this.array)), this.data.array[t * this.data.stride + this.offset + 2] = a, this;
		}
		setW(t, a) {
			return this.normalized && (a = rt(a, this.array)), this.data.array[t * this.data.stride + this.offset + 3] = a, this;
		}
		getX(t) {
			let a = this.data.array[t * this.data.stride + this.offset];
			return this.normalized && (a = Xt(a, this.array)), a;
		}
		getY(t) {
			let a = this.data.array[t * this.data.stride + this.offset + 1];
			return this.normalized && (a = Xt(a, this.array)), a;
		}
		getZ(t) {
			let a = this.data.array[t * this.data.stride + this.offset + 2];
			return this.normalized && (a = Xt(a, this.array)), a;
		}
		getW(t) {
			let a = this.data.array[t * this.data.stride + this.offset + 3];
			return this.normalized && (a = Xt(a, this.array)), a;
		}
		setXY(t, a, i) {
			return t = t * this.data.stride + this.offset, this.normalized && (a = rt(a, this.array), i = rt(i, this.array)), this.data.array[t + 0] = a, this.data.array[t + 1] = i, this;
		}
		setXYZ(t, a, i, n) {
			return t = t * this.data.stride + this.offset, this.normalized && (a = rt(a, this.array), i = rt(i, this.array), n = rt(n, this.array)), this.data.array[t + 0] = a, this.data.array[t + 1] = i, this.data.array[t + 2] = n, this;
		}
		setXYZW(t, a, i, n, s) {
			return t = t * this.data.stride + this.offset, this.normalized && (a = rt(a, this.array), i = rt(i, this.array), n = rt(n, this.array), s = rt(s, this.array)), this.data.array[t + 0] = a, this.data.array[t + 1] = i, this.data.array[t + 2] = n, this.data.array[t + 3] = s, this;
		}
		clone(t) {
			if (t === void 0) {
				on("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");
				const a = [];
				for (let i = 0; i < this.count; i++) {
					const n = i * this.data.stride + this.offset;
					for (let s = 0; s < this.itemSize; s++) a.push(this.data.array[n + s]);
				}
				return new Rt(new this.array.constructor(a), this.itemSize, this.normalized);
			} else return t.interleavedBuffers === void 0 && (t.interleavedBuffers = {}), t.interleavedBuffers[this.data.uuid] === void 0 && (t.interleavedBuffers[this.data.uuid] = this.data.clone(t)), new Fs(t.interleavedBuffers[this.data.uuid], this.itemSize, this.offset, this.normalized);
		}
		toJSON(t) {
			if (t === void 0) {
				on("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");
				const a = [];
				for (let i = 0; i < this.count; i++) {
					const n = i * this.data.stride + this.offset;
					for (let s = 0; s < this.itemSize; s++) a.push(this.data.array[n + s]);
				}
				return {
					itemSize: this.itemSize,
					type: this.array.constructor.name,
					array: a,
					normalized: this.normalized
				};
			} else return t.interleavedBuffers === void 0 && (t.interleavedBuffers = {}), t.interleavedBuffers[this.data.uuid] === void 0 && (t.interleavedBuffers[this.data.uuid] = this.data.toJSON(t)), {
				isInterleavedBufferAttribute: !0,
				itemSize: this.itemSize,
				data: this.data.uuid,
				offset: this.offset,
				normalized: this.normalized
			};
		}
	};
	let fr = 0;
	var Mi = class extends Ma {
		constructor() {
			super(), this.isMaterial = !0, Object.defineProperty(this, "id", { value: fr++ }), this.uuid = Kt(), this.name = "", this.type = "Material", this.blending = 1, this.side = 0, this.vertexColors = !1, this.opacity = 1, this.transparent = !1, this.alphaHash = !1, this.blendSrc = 204, this.blendDst = 205, this.blendEquation = 100, this.blendSrcAlpha = null, this.blendDstAlpha = null, this.blendEquationAlpha = null, this.blendColor = new Nt(0, 0, 0), this.blendAlpha = 0, this.depthFunc = 3, this.depthTest = !0, this.depthWrite = !0, this.stencilWriteMask = 255, this.stencilFunc = 519, this.stencilRef = 0, this.stencilFuncMask = 255, this.stencilFail = 7680, this.stencilZFail = 7680, this.stencilZPass = 7680, this.stencilWrite = !1, this.clippingPlanes = null, this.clipIntersection = !1, this.clipShadows = !1, this.shadowSide = null, this.colorWrite = !0, this.precision = null, this.polygonOffset = !1, this.polygonOffsetFactor = 0, this.polygonOffsetUnits = 0, this.dithering = !1, this.alphaToCoverage = !1, this.premultipliedAlpha = !1, this.forceSinglePass = !1, this.allowOverride = !0, this.visible = !0, this.toneMapped = !0, this.userData = {}, this.version = 0, this._alphaTest = 0;
		}
		get alphaTest() {
			return this._alphaTest;
		}
		set alphaTest(e) {
			this._alphaTest > 0 != e > 0 && this.version++, this._alphaTest = e;
		}
		onBeforeRender() {}
		onBeforeCompile() {}
		customProgramCacheKey() {
			return this.onBeforeCompile.toString();
		}
		setValues(e) {
			if (e !== void 0) for (const t in e) {
				const a = e[t];
				if (a === void 0) {
					pt(`Material: parameter '${t}' has value of undefined.`);
					continue;
				}
				const i = this[t];
				if (i === void 0) {
					pt(`Material: '${t}' is not a property of THREE.${this.type}.`);
					continue;
				}
				i && i.isColor ? i.set(a) : i && i.isVector3 && a && a.isVector3 ? i.copy(a) : this[t] = a;
			}
		}
		toJSON(e) {
			const t = e === void 0 || typeof e == "string";
			t && (e = {
				textures: {},
				images: {}
			});
			const a = { metadata: {
				version: 4.7,
				type: "Material",
				generator: "Material.toJSON"
			} };
			a.uuid = this.uuid, a.type = this.type, this.name !== "" && (a.name = this.name), this.color && this.color.isColor && (a.color = this.color.getHex()), this.roughness !== void 0 && (a.roughness = this.roughness), this.metalness !== void 0 && (a.metalness = this.metalness), this.sheen !== void 0 && (a.sheen = this.sheen), this.sheenColor && this.sheenColor.isColor && (a.sheenColor = this.sheenColor.getHex()), this.sheenRoughness !== void 0 && (a.sheenRoughness = this.sheenRoughness), this.emissive && this.emissive.isColor && (a.emissive = this.emissive.getHex()), this.emissiveIntensity !== void 0 && this.emissiveIntensity !== 1 && (a.emissiveIntensity = this.emissiveIntensity), this.specular && this.specular.isColor && (a.specular = this.specular.getHex()), this.specularIntensity !== void 0 && (a.specularIntensity = this.specularIntensity), this.specularColor && this.specularColor.isColor && (a.specularColor = this.specularColor.getHex()), this.shininess !== void 0 && (a.shininess = this.shininess), this.clearcoat !== void 0 && (a.clearcoat = this.clearcoat), this.clearcoatRoughness !== void 0 && (a.clearcoatRoughness = this.clearcoatRoughness), this.clearcoatMap && this.clearcoatMap.isTexture && (a.clearcoatMap = this.clearcoatMap.toJSON(e).uuid), this.clearcoatRoughnessMap && this.clearcoatRoughnessMap.isTexture && (a.clearcoatRoughnessMap = this.clearcoatRoughnessMap.toJSON(e).uuid), this.clearcoatNormalMap && this.clearcoatNormalMap.isTexture && (a.clearcoatNormalMap = this.clearcoatNormalMap.toJSON(e).uuid, a.clearcoatNormalScale = this.clearcoatNormalScale.toArray()), this.sheenColorMap && this.sheenColorMap.isTexture && (a.sheenColorMap = this.sheenColorMap.toJSON(e).uuid), this.sheenRoughnessMap && this.sheenRoughnessMap.isTexture && (a.sheenRoughnessMap = this.sheenRoughnessMap.toJSON(e).uuid), this.dispersion !== void 0 && (a.dispersion = this.dispersion), this.iridescence !== void 0 && (a.iridescence = this.iridescence), this.iridescenceIOR !== void 0 && (a.iridescenceIOR = this.iridescenceIOR), this.iridescenceThicknessRange !== void 0 && (a.iridescenceThicknessRange = this.iridescenceThicknessRange), this.iridescenceMap && this.iridescenceMap.isTexture && (a.iridescenceMap = this.iridescenceMap.toJSON(e).uuid), this.iridescenceThicknessMap && this.iridescenceThicknessMap.isTexture && (a.iridescenceThicknessMap = this.iridescenceThicknessMap.toJSON(e).uuid), this.anisotropy !== void 0 && (a.anisotropy = this.anisotropy), this.anisotropyRotation !== void 0 && (a.anisotropyRotation = this.anisotropyRotation), this.anisotropyMap && this.anisotropyMap.isTexture && (a.anisotropyMap = this.anisotropyMap.toJSON(e).uuid), this.map && this.map.isTexture && (a.map = this.map.toJSON(e).uuid), this.matcap && this.matcap.isTexture && (a.matcap = this.matcap.toJSON(e).uuid), this.alphaMap && this.alphaMap.isTexture && (a.alphaMap = this.alphaMap.toJSON(e).uuid), this.lightMap && this.lightMap.isTexture && (a.lightMap = this.lightMap.toJSON(e).uuid, a.lightMapIntensity = this.lightMapIntensity), this.aoMap && this.aoMap.isTexture && (a.aoMap = this.aoMap.toJSON(e).uuid, a.aoMapIntensity = this.aoMapIntensity), this.bumpMap && this.bumpMap.isTexture && (a.bumpMap = this.bumpMap.toJSON(e).uuid, a.bumpScale = this.bumpScale), this.normalMap && this.normalMap.isTexture && (a.normalMap = this.normalMap.toJSON(e).uuid, a.normalMapType = this.normalMapType, a.normalScale = this.normalScale.toArray()), this.displacementMap && this.displacementMap.isTexture && (a.displacementMap = this.displacementMap.toJSON(e).uuid, a.displacementScale = this.displacementScale, a.displacementBias = this.displacementBias), this.roughnessMap && this.roughnessMap.isTexture && (a.roughnessMap = this.roughnessMap.toJSON(e).uuid), this.metalnessMap && this.metalnessMap.isTexture && (a.metalnessMap = this.metalnessMap.toJSON(e).uuid), this.emissiveMap && this.emissiveMap.isTexture && (a.emissiveMap = this.emissiveMap.toJSON(e).uuid), this.specularMap && this.specularMap.isTexture && (a.specularMap = this.specularMap.toJSON(e).uuid), this.specularIntensityMap && this.specularIntensityMap.isTexture && (a.specularIntensityMap = this.specularIntensityMap.toJSON(e).uuid), this.specularColorMap && this.specularColorMap.isTexture && (a.specularColorMap = this.specularColorMap.toJSON(e).uuid), this.envMap && this.envMap.isTexture && (a.envMap = this.envMap.toJSON(e).uuid, this.combine !== void 0 && (a.combine = this.combine)), this.envMapRotation !== void 0 && (a.envMapRotation = this.envMapRotation.toArray()), this.envMapIntensity !== void 0 && (a.envMapIntensity = this.envMapIntensity), this.reflectivity !== void 0 && (a.reflectivity = this.reflectivity), this.refractionRatio !== void 0 && (a.refractionRatio = this.refractionRatio), this.gradientMap && this.gradientMap.isTexture && (a.gradientMap = this.gradientMap.toJSON(e).uuid), this.transmission !== void 0 && (a.transmission = this.transmission), this.transmissionMap && this.transmissionMap.isTexture && (a.transmissionMap = this.transmissionMap.toJSON(e).uuid), this.thickness !== void 0 && (a.thickness = this.thickness), this.thicknessMap && this.thicknessMap.isTexture && (a.thicknessMap = this.thicknessMap.toJSON(e).uuid), this.attenuationDistance !== void 0 && this.attenuationDistance !== Infinity && (a.attenuationDistance = this.attenuationDistance), this.attenuationColor !== void 0 && (a.attenuationColor = this.attenuationColor.getHex()), this.size !== void 0 && (a.size = this.size), this.shadowSide !== null && (a.shadowSide = this.shadowSide), this.sizeAttenuation !== void 0 && (a.sizeAttenuation = this.sizeAttenuation), this.blending !== 1 && (a.blending = this.blending), this.side !== 0 && (a.side = this.side), this.vertexColors === !0 && (a.vertexColors = !0), this.opacity < 1 && (a.opacity = this.opacity), this.transparent === !0 && (a.transparent = !0), this.blendSrc !== 204 && (a.blendSrc = this.blendSrc), this.blendDst !== 205 && (a.blendDst = this.blendDst), this.blendEquation !== 100 && (a.blendEquation = this.blendEquation), this.blendSrcAlpha !== null && (a.blendSrcAlpha = this.blendSrcAlpha), this.blendDstAlpha !== null && (a.blendDstAlpha = this.blendDstAlpha), this.blendEquationAlpha !== null && (a.blendEquationAlpha = this.blendEquationAlpha), this.blendColor && this.blendColor.isColor && (a.blendColor = this.blendColor.getHex()), this.blendAlpha !== 0 && (a.blendAlpha = this.blendAlpha), this.depthFunc !== 3 && (a.depthFunc = this.depthFunc), this.depthTest === !1 && (a.depthTest = this.depthTest), this.depthWrite === !1 && (a.depthWrite = this.depthWrite), this.colorWrite === !1 && (a.colorWrite = this.colorWrite), this.stencilWriteMask !== 255 && (a.stencilWriteMask = this.stencilWriteMask), this.stencilFunc !== 519 && (a.stencilFunc = this.stencilFunc), this.stencilRef !== 0 && (a.stencilRef = this.stencilRef), this.stencilFuncMask !== 255 && (a.stencilFuncMask = this.stencilFuncMask), this.stencilFail !== 7680 && (a.stencilFail = this.stencilFail), this.stencilZFail !== 7680 && (a.stencilZFail = this.stencilZFail), this.stencilZPass !== 7680 && (a.stencilZPass = this.stencilZPass), this.stencilWrite === !0 && (a.stencilWrite = this.stencilWrite), this.rotation !== void 0 && this.rotation !== 0 && (a.rotation = this.rotation), this.polygonOffset === !0 && (a.polygonOffset = !0), this.polygonOffsetFactor !== 0 && (a.polygonOffsetFactor = this.polygonOffsetFactor), this.polygonOffsetUnits !== 0 && (a.polygonOffsetUnits = this.polygonOffsetUnits), this.linewidth !== void 0 && this.linewidth !== 1 && (a.linewidth = this.linewidth), this.dashSize !== void 0 && (a.dashSize = this.dashSize), this.gapSize !== void 0 && (a.gapSize = this.gapSize), this.scale !== void 0 && (a.scale = this.scale), this.dithering === !0 && (a.dithering = !0), this.alphaTest > 0 && (a.alphaTest = this.alphaTest), this.alphaHash === !0 && (a.alphaHash = !0), this.alphaToCoverage === !0 && (a.alphaToCoverage = !0), this.premultipliedAlpha === !0 && (a.premultipliedAlpha = !0), this.forceSinglePass === !0 && (a.forceSinglePass = !0), this.allowOverride === !1 && (a.allowOverride = !1), this.wireframe === !0 && (a.wireframe = !0), this.wireframeLinewidth > 1 && (a.wireframeLinewidth = this.wireframeLinewidth), this.wireframeLinecap !== "round" && (a.wireframeLinecap = this.wireframeLinecap), this.wireframeLinejoin !== "round" && (a.wireframeLinejoin = this.wireframeLinejoin), this.flatShading === !0 && (a.flatShading = !0), this.visible === !1 && (a.visible = !1), this.toneMapped === !1 && (a.toneMapped = !1), this.fog === !1 && (a.fog = !1), Object.keys(this.userData).length > 0 && (a.userData = this.userData);
			function i(n) {
				const s = [];
				for (const r in n) {
					const o = n[r];
					delete o.metadata, s.push(o);
				}
				return s;
			}
			if (t) {
				const n = i(e.textures), s = i(e.images);
				n.length > 0 && (a.textures = n), s.length > 0 && (a.images = s);
			}
			return a;
		}
		clone() {
			return new this.constructor().copy(this);
		}
		copy(e) {
			this.name = e.name, this.blending = e.blending, this.side = e.side, this.vertexColors = e.vertexColors, this.opacity = e.opacity, this.transparent = e.transparent, this.blendSrc = e.blendSrc, this.blendDst = e.blendDst, this.blendEquation = e.blendEquation, this.blendSrcAlpha = e.blendSrcAlpha, this.blendDstAlpha = e.blendDstAlpha, this.blendEquationAlpha = e.blendEquationAlpha, this.blendColor.copy(e.blendColor), this.blendAlpha = e.blendAlpha, this.depthFunc = e.depthFunc, this.depthTest = e.depthTest, this.depthWrite = e.depthWrite, this.stencilWriteMask = e.stencilWriteMask, this.stencilFunc = e.stencilFunc, this.stencilRef = e.stencilRef, this.stencilFuncMask = e.stencilFuncMask, this.stencilFail = e.stencilFail, this.stencilZFail = e.stencilZFail, this.stencilZPass = e.stencilZPass, this.stencilWrite = e.stencilWrite;
			const t = e.clippingPlanes;
			let a = null;
			if (t !== null) {
				const i = t.length;
				a = new Array(i);
				for (let n = 0; n !== i; ++n) a[n] = t[n].clone();
			}
			return this.clippingPlanes = a, this.clipIntersection = e.clipIntersection, this.clipShadows = e.clipShadows, this.shadowSide = e.shadowSide, this.colorWrite = e.colorWrite, this.precision = e.precision, this.polygonOffset = e.polygonOffset, this.polygonOffsetFactor = e.polygonOffsetFactor, this.polygonOffsetUnits = e.polygonOffsetUnits, this.dithering = e.dithering, this.alphaTest = e.alphaTest, this.alphaHash = e.alphaHash, this.alphaToCoverage = e.alphaToCoverage, this.premultipliedAlpha = e.premultipliedAlpha, this.forceSinglePass = e.forceSinglePass, this.allowOverride = e.allowOverride, this.visible = e.visible, this.toneMapped = e.toneMapped, this.userData = JSON.parse(JSON.stringify(e.userData)), this;
		}
		dispose() {
			this.dispatchEvent({ type: "dispose" });
		}
		set needsUpdate(e) {
			e === !0 && this.version++;
		}
	}, vn = class extends Mi {
		constructor(e) {
			super(), this.isSpriteMaterial = !0, this.type = "SpriteMaterial", this.color = new Nt(16777215), this.map = null, this.alphaMap = null, this.rotation = 0, this.sizeAttenuation = !0, this.transparent = !0, this.fog = !0, this.setValues(e);
		}
		copy(e) {
			return super.copy(e), this.color.copy(e.color), this.map = e.map, this.alphaMap = e.alphaMap, this.rotation = e.rotation, this.sizeAttenuation = e.sizeAttenuation, this.fog = e.fog, this;
		}
	};
	let He;
	const aa = new S(), Ve = new S(), De = new S(), Xe = new L(), ia = new L(), In = new xt(), ja = new S(), na = new S(), Ca = new S(), kn = new L(), wi = new L(), Nn = new L();
	var br = class extends fe {
		constructor(e = new vn()) {
			if (super(), this.isSprite = !0, this.type = "Sprite", He === void 0) {
				He = new At();
				const t = new ur(new Float32Array([
					-.5,
					-.5,
					0,
					0,
					0,
					.5,
					-.5,
					0,
					1,
					0,
					.5,
					.5,
					0,
					1,
					1,
					-.5,
					.5,
					0,
					0,
					1
				]), 5);
				He.setIndex([
					0,
					1,
					2,
					0,
					2,
					3
				]), He.setAttribute("position", new An(t, 3, 0, !1)), He.setAttribute("uv", new An(t, 2, 3, !1));
			}
			this.geometry = He, this.material = e, this.center = new L(.5, .5), this.count = 1;
		}
		raycast(e, t) {
			e.camera === null && dt("Sprite: \"Raycaster.camera\" needs to be set in order to raycast against sprites."), Ve.setFromMatrixScale(this.matrixWorld), In.copy(e.camera.matrixWorld), this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse, this.matrixWorld), De.setFromMatrixPosition(this.modelViewMatrix), e.camera.isPerspectiveCamera && this.material.sizeAttenuation === !1 && Ve.multiplyScalar(-De.z);
			const a = this.material.rotation;
			let i, n;
			a !== 0 && (n = Math.cos(a), i = Math.sin(a));
			const s = this.center;
			Ta(ja.set(-.5, -.5, 0), De, s, Ve, i, n), Ta(na.set(.5, -.5, 0), De, s, Ve, i, n), Ta(Ca.set(.5, .5, 0), De, s, Ve, i, n), kn.set(0, 0), wi.set(1, 0), Nn.set(1, 1);
			let r = e.ray.intersectTriangle(ja, na, Ca, !1, aa);
			if (r === null && (Ta(na.set(-.5, .5, 0), De, s, Ve, i, n), wi.set(0, 1), r = e.ray.intersectTriangle(ja, Ca, na, !1, aa), r === null)) return;
			const o = e.ray.origin.distanceTo(aa);
			o < e.near || o > e.far || t.push({
				distance: o,
				point: aa.clone(),
				uv: be.getInterpolation(aa, ja, na, Ca, kn, wi, Nn, new L()),
				face: null,
				object: this
			});
		}
		copy(e, t) {
			return super.copy(e, t), e.center !== void 0 && this.center.copy(e.center), this.material = e.material, this;
		}
	};
	function Ta(e, t, a, i, n, s) {
		Xe.subVectors(e, a).addScalar(.5).multiply(i), n !== void 0 ? (ia.x = s * Xe.x - n * Xe.y, ia.y = n * Xe.x + s * Xe.y) : ia.copy(Xe), e.copy(t), e.x += ia.x, e.y += ia.y, e.applyMatrix4(In);
	}
	const te = new S(), Ai = new S(), Ba = new S(), he = new S(), vi = new S(), _a = new S(), Ii = new S();
	var mr = class {
		constructor(e = new S(), t = new S(0, 0, -1)) {
			this.origin = e, this.direction = t;
		}
		set(e, t) {
			return this.origin.copy(e), this.direction.copy(t), this;
		}
		copy(e) {
			return this.origin.copy(e.origin), this.direction.copy(e.direction), this;
		}
		at(e, t) {
			return t.copy(this.origin).addScaledVector(this.direction, e);
		}
		lookAt(e) {
			return this.direction.copy(e).sub(this.origin).normalize(), this;
		}
		recast(e) {
			return this.origin.copy(this.at(e, te)), this;
		}
		closestPointToPoint(e, t) {
			t.subVectors(e, this.origin);
			const a = t.dot(this.direction);
			return a < 0 ? t.copy(this.origin) : t.copy(this.origin).addScaledVector(this.direction, a);
		}
		distanceToPoint(e) {
			return Math.sqrt(this.distanceSqToPoint(e));
		}
		distanceSqToPoint(e) {
			const t = te.subVectors(e, this.origin).dot(this.direction);
			return t < 0 ? this.origin.distanceToSquared(e) : (te.copy(this.origin).addScaledVector(this.direction, t), te.distanceToSquared(e));
		}
		distanceSqToSegment(e, t, a, i) {
			Ai.copy(e).add(t).multiplyScalar(.5), Ba.copy(t).sub(e).normalize(), he.copy(this.origin).sub(Ai);
			const n = e.distanceTo(t) * .5, s = -this.direction.dot(Ba), r = he.dot(this.direction), o = -he.dot(Ba), h = he.lengthSq(), c = Math.abs(1 - s * s);
			let l, d, u, f;
			if (c > 0) if (l = s * o - r, d = s * r - o, f = n * c, l >= 0) if (d >= -f) if (d <= f) {
				const b = 1 / c;
				l *= b, d *= b, u = l * (l + s * d + 2 * r) + d * (s * l + d + 2 * o) + h;
			} else d = n, l = Math.max(0, -(s * d + r)), u = -l * l + d * (d + 2 * o) + h;
			else d = -n, l = Math.max(0, -(s * d + r)), u = -l * l + d * (d + 2 * o) + h;
			else d <= -f ? (l = Math.max(0, -(-s * n + r)), d = l > 0 ? -n : Math.min(Math.max(-n, -o), n), u = -l * l + d * (d + 2 * o) + h) : d <= f ? (l = 0, d = Math.min(Math.max(-n, -o), n), u = d * (d + 2 * o) + h) : (l = Math.max(0, -(s * n + r)), d = l > 0 ? n : Math.min(Math.max(-n, -o), n), u = -l * l + d * (d + 2 * o) + h);
			else d = s > 0 ? -n : n, l = Math.max(0, -(s * d + r)), u = -l * l + d * (d + 2 * o) + h;
			return a && a.copy(this.origin).addScaledVector(this.direction, l), i && i.copy(Ai).addScaledVector(Ba, d), u;
		}
		intersectSphere(e, t) {
			te.subVectors(e.center, this.origin);
			const a = te.dot(this.direction), i = te.dot(te) - a * a, n = e.radius * e.radius;
			if (i > n) return null;
			const s = Math.sqrt(n - i), r = a - s, o = a + s;
			return o < 0 ? null : r < 0 ? this.at(o, t) : this.at(r, t);
		}
		intersectsSphere(e) {
			return e.radius < 0 ? !1 : this.distanceSqToPoint(e.center) <= e.radius * e.radius;
		}
		distanceToPlane(e) {
			const t = e.normal.dot(this.direction);
			if (t === 0) return e.distanceToPoint(this.origin) === 0 ? 0 : null;
			const a = -(this.origin.dot(e.normal) + e.constant) / t;
			return a >= 0 ? a : null;
		}
		intersectPlane(e, t) {
			const a = this.distanceToPlane(e);
			return a === null ? null : this.at(a, t);
		}
		intersectsPlane(e) {
			const t = e.distanceToPoint(this.origin);
			return t === 0 || e.normal.dot(this.direction) * t < 0;
		}
		intersectBox(e, t) {
			let a, i, n, s, r, o;
			const h = 1 / this.direction.x, c = 1 / this.direction.y, l = 1 / this.direction.z, d = this.origin;
			return h >= 0 ? (a = (e.min.x - d.x) * h, i = (e.max.x - d.x) * h) : (a = (e.max.x - d.x) * h, i = (e.min.x - d.x) * h), c >= 0 ? (n = (e.min.y - d.y) * c, s = (e.max.y - d.y) * c) : (n = (e.max.y - d.y) * c, s = (e.min.y - d.y) * c), a > s || n > i || ((n > a || isNaN(a)) && (a = n), (s < i || isNaN(i)) && (i = s), l >= 0 ? (r = (e.min.z - d.z) * l, o = (e.max.z - d.z) * l) : (r = (e.max.z - d.z) * l, o = (e.min.z - d.z) * l), a > o || r > i) || ((r > a || a !== a) && (a = r), (o < i || i !== i) && (i = o), i < 0) ? null : this.at(a >= 0 ? a : i, t);
		}
		intersectsBox(e) {
			return this.intersectBox(e, te) !== null;
		}
		intersectTriangle(e, t, a, i, n) {
			vi.subVectors(t, e), _a.subVectors(a, e), Ii.crossVectors(vi, _a);
			let s = this.direction.dot(Ii), r;
			if (s > 0) {
				if (i) return null;
				r = 1;
			} else if (s < 0) r = -1, s = -s;
			else return null;
			he.subVectors(this.origin, e);
			const o = r * this.direction.dot(_a.crossVectors(he, _a));
			if (o < 0) return null;
			const h = r * this.direction.dot(vi.cross(he));
			if (h < 0 || o + h > s) return null;
			const c = -r * he.dot(Ii);
			return c < 0 ? null : this.at(c / s, n);
		}
		applyMatrix4(e) {
			return this.origin.applyMatrix4(e), this.direction.transformDirection(e), this;
		}
		equals(e) {
			return e.origin.equals(this.origin) && e.direction.equals(this.direction);
		}
		clone() {
			return new this.constructor().copy(this);
		}
	}, ki = class extends Mi {
		constructor(e) {
			super(), this.isMeshBasicMaterial = !0, this.type = "MeshBasicMaterial", this.color = new Nt(16777215), this.map = null, this.lightMap = null, this.lightMapIntensity = 1, this.aoMap = null, this.aoMapIntensity = 1, this.specularMap = null, this.alphaMap = null, this.envMap = null, this.envMapRotation = new Aa(), this.combine = 0, this.reflectivity = 1, this.refractionRatio = .98, this.wireframe = !1, this.wireframeLinewidth = 1, this.wireframeLinecap = "round", this.wireframeLinejoin = "round", this.fog = !0, this.setValues(e);
		}
		copy(e) {
			return super.copy(e), this.color.copy(e.color), this.map = e.map, this.lightMap = e.lightMap, this.lightMapIntensity = e.lightMapIntensity, this.aoMap = e.aoMap, this.aoMapIntensity = e.aoMapIntensity, this.specularMap = e.specularMap, this.alphaMap = e.alphaMap, this.envMap = e.envMap, this.envMapRotation.copy(e.envMapRotation), this.combine = e.combine, this.reflectivity = e.reflectivity, this.refractionRatio = e.refractionRatio, this.wireframe = e.wireframe, this.wireframeLinewidth = e.wireframeLinewidth, this.wireframeLinecap = e.wireframeLinecap, this.wireframeLinejoin = e.wireframeLinejoin, this.fog = e.fog, this;
		}
	};
	const Sn = new xt(), ge = new mr(), Ra = new Ue(), zn = new S(), Ea = new S(), Oa = new S(), Fa = new S(), Ni = new S(), Ua = new S(), jn = new S(), Pa = new S();
	var Jt = class extends fe {
		constructor(e = new At(), t = new ki()) {
			super(), this.isMesh = !0, this.type = "Mesh", this.geometry = e, this.material = t, this.morphTargetDictionary = void 0, this.morphTargetInfluences = void 0, this.count = 1, this.updateMorphTargets();
		}
		copy(e, t) {
			return super.copy(e, t), e.morphTargetInfluences !== void 0 && (this.morphTargetInfluences = e.morphTargetInfluences.slice()), e.morphTargetDictionary !== void 0 && (this.morphTargetDictionary = Object.assign({}, e.morphTargetDictionary)), this.material = Array.isArray(e.material) ? e.material.slice() : e.material, this.geometry = e.geometry, this;
		}
		updateMorphTargets() {
			const e = this.geometry.morphAttributes, t = Object.keys(e);
			if (t.length > 0) {
				const a = e[t[0]];
				if (a !== void 0) {
					this.morphTargetInfluences = [], this.morphTargetDictionary = {};
					for (let i = 0, n = a.length; i < n; i++) {
						const s = a[i].name || String(i);
						this.morphTargetInfluences.push(0), this.morphTargetDictionary[s] = i;
					}
				}
			}
		}
		getVertexPosition(e, t) {
			const a = this.geometry, i = a.attributes.position, n = a.morphAttributes.position, s = a.morphTargetsRelative;
			t.fromBufferAttribute(i, e);
			const r = this.morphTargetInfluences;
			if (n && r) {
				Ua.set(0, 0, 0);
				for (let o = 0, h = n.length; o < h; o++) {
					const c = r[o], l = n[o];
					c !== 0 && (Ni.fromBufferAttribute(l, e), s ? Ua.addScaledVector(Ni, c) : Ua.addScaledVector(Ni.sub(t), c));
				}
				t.add(Ua);
			}
			return t;
		}
		raycast(e, t) {
			const a = this.geometry, i = this.material, n = this.matrixWorld;
			i !== void 0 && (a.boundingSphere === null && a.computeBoundingSphere(), Ra.copy(a.boundingSphere), Ra.applyMatrix4(n), ge.copy(e.ray).recast(e.near), !(Ra.containsPoint(ge.origin) === !1 && (ge.intersectSphere(Ra, zn) === null || ge.origin.distanceToSquared(zn) > (e.far - e.near) ** 2)) && (Sn.copy(n).invert(), ge.copy(e.ray).applyMatrix4(Sn), !(a.boundingBox !== null && ge.intersectsBox(a.boundingBox) === !1) && this._computeIntersections(e, t, ge)));
		}
		_computeIntersections(e, t, a) {
			let i;
			const n = this.geometry, s = this.material, r = n.index, o = n.attributes.position, h = n.attributes.uv, c = n.attributes.uv1, l = n.attributes.normal, d = n.groups, u = n.drawRange;
			if (r !== null) if (Array.isArray(s)) for (let f = 0, b = d.length; f < b; f++) {
				const p = d[f], M = s[p.materialIndex], x = Math.max(p.start, u.start), m = Math.min(r.count, Math.min(p.start + p.count, u.start + u.count));
				for (let g = x, y = m; g < y; g += 3) {
					const w = r.getX(g), A = r.getX(g + 1), k = r.getX(g + 2);
					i = Ha(this, M, e, a, h, c, l, w, A, k), i && (i.faceIndex = Math.floor(g / 3), i.face.materialIndex = p.materialIndex, t.push(i));
				}
			}
			else {
				const f = Math.max(0, u.start), b = Math.min(r.count, u.start + u.count);
				for (let p = f, M = b; p < M; p += 3) {
					const x = r.getX(p), m = r.getX(p + 1), g = r.getX(p + 2);
					i = Ha(this, s, e, a, h, c, l, x, m, g), i && (i.faceIndex = Math.floor(p / 3), t.push(i));
				}
			}
			else if (o !== void 0) if (Array.isArray(s)) for (let f = 0, b = d.length; f < b; f++) {
				const p = d[f], M = s[p.materialIndex], x = Math.max(p.start, u.start), m = Math.min(o.count, Math.min(p.start + p.count, u.start + u.count));
				for (let g = x, y = m; g < y; g += 3) {
					const w = g, A = g + 1, k = g + 2;
					i = Ha(this, M, e, a, h, c, l, w, A, k), i && (i.faceIndex = Math.floor(g / 3), i.face.materialIndex = p.materialIndex, t.push(i));
				}
			}
			else {
				const f = Math.max(0, u.start), b = Math.min(o.count, u.start + u.count);
				for (let p = f, M = b; p < M; p += 3) {
					const x = p, m = p + 1, g = p + 2;
					i = Ha(this, s, e, a, h, c, l, x, m, g), i && (i.faceIndex = Math.floor(p / 3), t.push(i));
				}
			}
		}
	};
	function pr(e, t, a, i, n, s, r, o) {
		let h;
		if (t.side === 1 ? h = i.intersectTriangle(r, s, n, !0, o) : h = i.intersectTriangle(n, s, r, t.side === 0, o), h === null) return null;
		Pa.copy(o), Pa.applyMatrix4(e.matrixWorld);
		const c = a.ray.origin.distanceTo(Pa);
		return c < a.near || c > a.far ? null : {
			distance: c,
			point: Pa.clone(),
			object: e
		};
	}
	function Ha(e, t, a, i, n, s, r, o, h, c) {
		e.getVertexPosition(o, Ea), e.getVertexPosition(h, Oa), e.getVertexPosition(c, Fa);
		const l = pr(e, t, a, i, Ea, Oa, Fa, jn);
		if (l) {
			const d = new S();
			be.getBarycoord(jn, Ea, Oa, Fa, d), n && (l.uv = be.getInterpolatedAttribute(n, o, h, c, d, new L())), s && (l.uv1 = be.getInterpolatedAttribute(s, o, h, c, d, new L())), r && (l.normal = be.getInterpolatedAttribute(r, o, h, c, d, new S()), l.normal.dot(i.direction) > 0 && l.normal.multiplyScalar(-1));
			const u = {
				a: o,
				b: h,
				c,
				normal: new S(),
				materialIndex: 0
			};
			be.getNormal(Ea, Oa, Fa, u.normal), l.face = u, l.barycoord = d;
		}
		return l;
	}
	var gr = class extends je {
		constructor(e = null, t = 1, a = 1, i, n, s, r, o, h = 1003, c = 1003, l, d) {
			super(null, s, r, o, h, c, i, n, l, d), this.isDataTexture = !0, this.image = {
				data: e,
				width: t,
				height: a
			}, this.generateMipmaps = !1, this.flipY = !1, this.unpackAlignment = 1;
		}
	}, Cn = class extends Rt {
		constructor(e, t, a, i = 1) {
			super(e, t, a), this.isInstancedBufferAttribute = !0, this.meshPerAttribute = i;
		}
		copy(e) {
			return super.copy(e), this.meshPerAttribute = e.meshPerAttribute, this;
		}
		toJSON() {
			const e = super.toJSON();
			return e.meshPerAttribute = this.meshPerAttribute, e.isInstancedBufferAttribute = !0, e;
		}
	};
	const Je = new xt(), Tn = new xt(), Va = [], Bn = new $t(), yr = new xt(), sa = new Jt(), ra = new Ue();
	var xr = class extends Jt {
		constructor(e, t, a) {
			super(e, t), this.isInstancedMesh = !0, this.instanceMatrix = new Cn(new Float32Array(a * 16), 16), this.previousInstanceMatrix = null, this.instanceColor = null, this.morphTexture = null, this.count = a, this.boundingBox = null, this.boundingSphere = null;
			for (let i = 0; i < a; i++) this.setMatrixAt(i, yr);
		}
		computeBoundingBox() {
			const e = this.geometry, t = this.count;
			this.boundingBox === null && (this.boundingBox = new $t()), e.boundingBox === null && e.computeBoundingBox(), this.boundingBox.makeEmpty();
			for (let a = 0; a < t; a++) this.getMatrixAt(a, Je), Bn.copy(e.boundingBox).applyMatrix4(Je), this.boundingBox.union(Bn);
		}
		computeBoundingSphere() {
			const e = this.geometry, t = this.count;
			this.boundingSphere === null && (this.boundingSphere = new Ue()), e.boundingSphere === null && e.computeBoundingSphere(), this.boundingSphere.makeEmpty();
			for (let a = 0; a < t; a++) this.getMatrixAt(a, Je), ra.copy(e.boundingSphere).applyMatrix4(Je), this.boundingSphere.union(ra);
		}
		copy(e, t) {
			return super.copy(e, t), this.instanceMatrix.copy(e.instanceMatrix), e.previousInstanceMatrix !== null && (this.previousInstanceMatrix = e.previousInstanceMatrix.clone()), e.morphTexture !== null && (this.morphTexture = e.morphTexture.clone()), e.instanceColor !== null && (this.instanceColor = e.instanceColor.clone()), this.count = e.count, e.boundingBox !== null && (this.boundingBox = e.boundingBox.clone()), e.boundingSphere !== null && (this.boundingSphere = e.boundingSphere.clone()), this;
		}
		getColorAt(e, t) {
			t.fromArray(this.instanceColor.array, e * 3);
		}
		getMatrixAt(e, t) {
			t.fromArray(this.instanceMatrix.array, e * 16);
		}
		getMorphAt(e, t) {
			const a = t.morphTargetInfluences, i = this.morphTexture.source.data.data, n = e * (a.length + 1) + 1;
			for (let s = 0; s < a.length; s++) a[s] = i[n + s];
		}
		raycast(e, t) {
			const a = this.matrixWorld, i = this.count;
			if (sa.geometry = this.geometry, sa.material = this.material, sa.material !== void 0 && (this.boundingSphere === null && this.computeBoundingSphere(), ra.copy(this.boundingSphere), ra.applyMatrix4(a), e.ray.intersectsSphere(ra) !== !1)) for (let n = 0; n < i; n++) {
				this.getMatrixAt(n, Je), Tn.multiplyMatrices(a, Je), sa.matrixWorld = Tn, sa.raycast(e, Va);
				for (let s = 0, r = Va.length; s < r; s++) {
					const o = Va[s];
					o.instanceId = n, o.object = this, t.push(o);
				}
				Va.length = 0;
			}
		}
		setColorAt(e, t) {
			this.instanceColor === null && (this.instanceColor = new Cn(new Float32Array(this.instanceMatrix.count * 3).fill(1), 3)), t.toArray(this.instanceColor.array, e * 3);
		}
		setMatrixAt(e, t) {
			t.toArray(this.instanceMatrix.array, e * 16);
		}
		setMorphAt(e, t) {
			const a = t.morphTargetInfluences, i = a.length + 1;
			this.morphTexture === null && (this.morphTexture = new gr(new Float32Array(i * this.count), i, this.count, 1028, 1015));
			const n = this.morphTexture.source.data.data;
			let s = 0;
			for (let h = 0; h < a.length; h++) s += a[h];
			const r = this.geometry.morphTargetsRelative ? 1 : 1 - s, o = i * e;
			n[o] = r, n.set(a, o + 1);
		}
		updateMorphTargets() {}
		dispose() {
			this.dispatchEvent({ type: "dispose" }), this.morphTexture !== null && (this.morphTexture.dispose(), this.morphTexture = null);
		}
	}, Mr = class extends je {
		constructor(e, t, a, i, n, s, r, o, h) {
			super(e, t, a, i, n, s, r, o, h), this.isCanvasTexture = !0, this.needsUpdate = !0;
		}
	}, Vt = class Us extends At {
		constructor(t = 1, a = 1, i = 1, n = 1, s = 1, r = 1) {
			super(), this.type = "BoxGeometry", this.parameters = {
				width: t,
				height: a,
				depth: i,
				widthSegments: n,
				heightSegments: s,
				depthSegments: r
			};
			const o = this;
			n = Math.floor(n), s = Math.floor(s), r = Math.floor(r);
			const h = [], c = [], l = [], d = [];
			let u = 0, f = 0;
			b("z", "y", "x", -1, -1, i, a, t, r, s, 0), b("z", "y", "x", 1, -1, i, a, -t, r, s, 1), b("x", "z", "y", 1, 1, t, i, a, n, r, 2), b("x", "z", "y", 1, -1, t, i, -a, n, r, 3), b("x", "y", "z", 1, -1, t, a, i, n, s, 4), b("x", "y", "z", -1, -1, t, a, -i, n, s, 5), this.setIndex(h), this.setAttribute("position", new ot(c, 3)), this.setAttribute("normal", new ot(l, 3)), this.setAttribute("uv", new ot(d, 2));
			function b(p, M, x, m, g, y, w, A, k, z, T) {
				const C = y / k, R = w / z, B = y / 2, j = w / 2, I = A / 2, v = k + 1, N = z + 1;
				let _ = 0, U = 0;
				const O = new S();
				for (let F = 0; F < N; F++) {
					const H = F * R - j;
					for (let D = 0; D < v; D++) O[p] = (D * C - B) * m, O[M] = H * g, O[x] = I, c.push(O.x, O.y, O.z), O[p] = 0, O[M] = 0, O[x] = A > 0 ? 1 : -1, l.push(O.x, O.y, O.z), d.push(D / k), d.push(1 - F / z), _ += 1;
				}
				for (let F = 0; F < z; F++) for (let H = 0; H < k; H++) {
					const D = u + H + v * F, K = u + H + v * (F + 1), q = u + (H + 1) + v * (F + 1), Z = u + (H + 1) + v * F;
					h.push(D, K, Z), h.push(K, q, Z), U += 6;
				}
				o.addGroup(f, U, T), f += U, u += _;
			}
		}
		copy(t) {
			return super.copy(t), this.parameters = Object.assign({}, t.parameters), this;
		}
		static fromJSON(t) {
			return new Us(t.width, t.height, t.depth, t.widthSegments, t.heightSegments, t.depthSegments);
		}
	}, Da = class Ps extends At {
		constructor(t = 1, a = 1, i = 1, n = 32, s = 1, r = !1, o = 0, h = Math.PI * 2) {
			super(), this.type = "CylinderGeometry", this.parameters = {
				radiusTop: t,
				radiusBottom: a,
				height: i,
				radialSegments: n,
				heightSegments: s,
				openEnded: r,
				thetaStart: o,
				thetaLength: h
			};
			const c = this;
			n = Math.floor(n), s = Math.floor(s);
			const l = [], d = [], u = [], f = [];
			let b = 0;
			const p = [], M = i / 2;
			let x = 0;
			m(), r === !1 && (t > 0 && g(!0), a > 0 && g(!1)), this.setIndex(l), this.setAttribute("position", new ot(d, 3)), this.setAttribute("normal", new ot(u, 3)), this.setAttribute("uv", new ot(f, 2));
			function m() {
				const y = new S(), w = new S();
				let A = 0;
				const k = (a - t) / i;
				for (let z = 0; z <= s; z++) {
					const T = [], C = z / s, R = C * (a - t) + t;
					for (let B = 0; B <= n; B++) {
						const j = B / n, I = j * h + o, v = Math.sin(I), N = Math.cos(I);
						w.x = R * v, w.y = -C * i + M, w.z = R * N, d.push(w.x, w.y, w.z), y.set(v, k, N).normalize(), u.push(y.x, y.y, y.z), f.push(j, 1 - C), T.push(b++);
					}
					p.push(T);
				}
				for (let z = 0; z < n; z++) for (let T = 0; T < s; T++) {
					const C = p[T][z], R = p[T + 1][z], B = p[T + 1][z + 1], j = p[T][z + 1];
					(t > 0 || T !== 0) && (l.push(C, R, j), A += 3), (a > 0 || T !== s - 1) && (l.push(R, B, j), A += 3);
				}
				c.addGroup(x, A, 0), x += A;
			}
			function g(y) {
				const w = b, A = new L(), k = new S();
				let z = 0;
				const T = y === !0 ? t : a, C = y === !0 ? 1 : -1;
				for (let B = 1; B <= n; B++) d.push(0, M * C, 0), u.push(0, C, 0), f.push(.5, .5), b++;
				const R = b;
				for (let B = 0; B <= n; B++) {
					const j = B / n * h + o, I = Math.cos(j), v = Math.sin(j);
					k.x = T * v, k.y = M * C, k.z = T * I, d.push(k.x, k.y, k.z), u.push(0, C, 0), A.x = I * .5 + .5, A.y = v * .5 * C + .5, f.push(A.x, A.y), b++;
				}
				for (let B = 0; B < n; B++) {
					const j = w + B, I = R + B;
					y === !0 ? l.push(I, I + 1, j) : l.push(I + 1, I, j), z += 3;
				}
				c.addGroup(x, z, y === !0 ? 1 : 2), x += z;
			}
		}
		copy(t) {
			return super.copy(t), this.parameters = Object.assign({}, t.parameters), this;
		}
		static fromJSON(t) {
			return new Ps(t.radiusTop, t.radiusBottom, t.height, t.radialSegments, t.heightSegments, t.openEnded, t.thetaStart, t.thetaLength);
		}
	}, Lt = class {
		constructor() {
			this.type = "Curve", this.arcLengthDivisions = 200, this.needsUpdate = !1, this.cacheArcLengths = null;
		}
		getPoint() {
			pt("Curve: .getPoint() not implemented.");
		}
		getPointAt(e, t) {
			const a = this.getUtoTmapping(e);
			return this.getPoint(a, t);
		}
		getPoints(e = 5) {
			const t = [];
			for (let a = 0; a <= e; a++) t.push(this.getPoint(a / e));
			return t;
		}
		getSpacedPoints(e = 5) {
			const t = [];
			for (let a = 0; a <= e; a++) t.push(this.getPointAt(a / e));
			return t;
		}
		getLength() {
			const e = this.getLengths();
			return e[e.length - 1];
		}
		getLengths(e = this.arcLengthDivisions) {
			if (this.cacheArcLengths && this.cacheArcLengths.length === e + 1 && !this.needsUpdate) return this.cacheArcLengths;
			this.needsUpdate = !1;
			const t = [];
			let a, i = this.getPoint(0), n = 0;
			t.push(0);
			for (let s = 1; s <= e; s++) a = this.getPoint(s / e), n += a.distanceTo(i), t.push(n), i = a;
			return this.cacheArcLengths = t, t;
		}
		updateArcLengths() {
			this.needsUpdate = !0, this.getLengths();
		}
		getUtoTmapping(e, t = null) {
			const a = this.getLengths();
			let i = 0;
			const n = a.length;
			let s;
			t ? s = t : s = e * a[n - 1];
			let r = 0, o = n - 1, h;
			for (; r <= o;) if (i = Math.floor(r + (o - r) / 2), h = a[i] - s, h < 0) r = i + 1;
			else if (h > 0) o = i - 1;
			else {
				o = i;
				break;
			}
			if (i = o, a[i] === s) return i / (n - 1);
			const c = a[i], l = a[i + 1] - c, d = (s - c) / l;
			return (i + d) / (n - 1);
		}
		getTangent(e, t) {
			let i = e - 1e-4, n = e + 1e-4;
			i < 0 && (i = 0), n > 1 && (n = 1);
			const s = this.getPoint(i), r = this.getPoint(n), o = t || (s.isVector2 ? new L() : new S());
			return o.copy(r).sub(s).normalize(), o;
		}
		getTangentAt(e, t) {
			const a = this.getUtoTmapping(e);
			return this.getTangent(a, t);
		}
		computeFrenetFrames(e, t = !1) {
			const a = new S(), i = [], n = [], s = [], r = new S(), o = new xt();
			for (let u = 0; u <= e; u++) {
				const f = u / e;
				i[u] = this.getTangentAt(f, new S());
			}
			n[0] = new S(), s[0] = new S();
			let h = Number.MAX_VALUE;
			const c = Math.abs(i[0].x), l = Math.abs(i[0].y), d = Math.abs(i[0].z);
			c <= h && (h = c, a.set(1, 0, 0)), l <= h && (h = l, a.set(0, 1, 0)), d <= h && a.set(0, 0, 1), r.crossVectors(i[0], a).normalize(), n[0].crossVectors(i[0], r), s[0].crossVectors(i[0], n[0]);
			for (let u = 1; u <= e; u++) {
				if (n[u] = n[u - 1].clone(), s[u] = s[u - 1].clone(), r.crossVectors(i[u - 1], i[u]), r.length() > Number.EPSILON) {
					r.normalize();
					const f = Math.acos(tt(i[u - 1].dot(i[u]), -1, 1));
					n[u].applyMatrix4(o.makeRotationAxis(r, f));
				}
				s[u].crossVectors(i[u], n[u]);
			}
			if (t === !0) {
				let u = Math.acos(tt(n[0].dot(n[e]), -1, 1));
				u /= e, i[0].dot(r.crossVectors(n[0], n[e])) > 0 && (u = -u);
				for (let f = 1; f <= e; f++) n[f].applyMatrix4(o.makeRotationAxis(i[f], u * f)), s[f].crossVectors(i[f], n[f]);
			}
			return {
				tangents: i,
				normals: n,
				binormals: s
			};
		}
		clone() {
			return new this.constructor().copy(this);
		}
		copy(e) {
			return this.arcLengthDivisions = e.arcLengthDivisions, this;
		}
		toJSON() {
			const e = { metadata: {
				version: 4.7,
				type: "Curve",
				generator: "Curve.toJSON"
			} };
			return e.arcLengthDivisions = this.arcLengthDivisions, e.type = this.type, e;
		}
		fromJSON(e) {
			return this.arcLengthDivisions = e.arcLengthDivisions, this;
		}
	}, Si = class extends Lt {
		constructor(e = 0, t = 0, a = 1, i = 1, n = 0, s = Math.PI * 2, r = !1, o = 0) {
			super(), this.isEllipseCurve = !0, this.type = "EllipseCurve", this.aX = e, this.aY = t, this.xRadius = a, this.yRadius = i, this.aStartAngle = n, this.aEndAngle = s, this.aClockwise = r, this.aRotation = o;
		}
		getPoint(e, t = new L()) {
			const a = t, i = Math.PI * 2;
			let n = this.aEndAngle - this.aStartAngle;
			const s = Math.abs(n) < Number.EPSILON;
			for (; n < 0;) n += i;
			for (; n > i;) n -= i;
			n < Number.EPSILON && (s ? n = 0 : n = i), this.aClockwise === !0 && !s && (n === i ? n = -i : n = n - i);
			const r = this.aStartAngle + e * n;
			let o = this.aX + this.xRadius * Math.cos(r), h = this.aY + this.yRadius * Math.sin(r);
			if (this.aRotation !== 0) {
				const c = Math.cos(this.aRotation), l = Math.sin(this.aRotation), d = o - this.aX, u = h - this.aY;
				o = d * c - u * l + this.aX, h = d * l + u * c + this.aY;
			}
			return a.set(o, h);
		}
		copy(e) {
			return super.copy(e), this.aX = e.aX, this.aY = e.aY, this.xRadius = e.xRadius, this.yRadius = e.yRadius, this.aStartAngle = e.aStartAngle, this.aEndAngle = e.aEndAngle, this.aClockwise = e.aClockwise, this.aRotation = e.aRotation, this;
		}
		toJSON() {
			const e = super.toJSON();
			return e.aX = this.aX, e.aY = this.aY, e.xRadius = this.xRadius, e.yRadius = this.yRadius, e.aStartAngle = this.aStartAngle, e.aEndAngle = this.aEndAngle, e.aClockwise = this.aClockwise, e.aRotation = this.aRotation, e;
		}
		fromJSON(e) {
			return super.fromJSON(e), this.aX = e.aX, this.aY = e.aY, this.xRadius = e.xRadius, this.yRadius = e.yRadius, this.aStartAngle = e.aStartAngle, this.aEndAngle = e.aEndAngle, this.aClockwise = e.aClockwise, this.aRotation = e.aRotation, this;
		}
	}, wr = class extends Si {
		constructor(e, t, a, i, n, s) {
			super(e, t, a, a, i, n, s), this.isArcCurve = !0, this.type = "ArcCurve";
		}
	};
	function zi() {
		let e = 0, t = 0, a = 0, i = 0;
		function n(s, r, o, h) {
			e = s, t = o, a = -3 * s + 3 * r - 2 * o - h, i = 2 * s - 2 * r + o + h;
		}
		return {
			initCatmullRom: function(s, r, o, h, c) {
				n(r, o, c * (o - s), c * (h - r));
			},
			initNonuniformCatmullRom: function(s, r, o, h, c, l, d) {
				let u = (r - s) / c - (o - s) / (c + l) + (o - r) / l, f = (o - r) / l - (h - r) / (l + d) + (h - o) / d;
				u *= l, f *= l, n(r, o, u, f);
			},
			calc: function(s) {
				const r = s * s, o = r * s;
				return e + t * s + a * r + i * o;
			}
		};
	}
	const Xa = new S(), ji = new zi(), Ci = new zi(), Ti = new zi();
	var Ar = class extends Lt {
		constructor(e = [], t = !1, a = "centripetal", i = .5) {
			super(), this.isCatmullRomCurve3 = !0, this.type = "CatmullRomCurve3", this.points = e, this.closed = t, this.curveType = a, this.tension = i;
		}
		getPoint(e, t = new S()) {
			const a = t, i = this.points, n = i.length, s = (n - (this.closed ? 0 : 1)) * e;
			let r = Math.floor(s), o = s - r;
			this.closed ? r += r > 0 ? 0 : (Math.floor(Math.abs(r) / n) + 1) * n : o === 0 && r === n - 1 && (r = n - 2, o = 1);
			let h, c;
			this.closed || r > 0 ? h = i[(r - 1) % n] : (Xa.subVectors(i[0], i[1]).add(i[0]), h = Xa);
			const l = i[r % n], d = i[(r + 1) % n];
			if (this.closed || r + 2 < n ? c = i[(r + 2) % n] : (Xa.subVectors(i[n - 1], i[n - 2]).add(i[n - 1]), c = Xa), this.curveType === "centripetal" || this.curveType === "chordal") {
				const u = this.curveType === "chordal" ? .5 : .25;
				let f = Math.pow(h.distanceToSquared(l), u), b = Math.pow(l.distanceToSquared(d), u), p = Math.pow(d.distanceToSquared(c), u);
				b < 1e-4 && (b = 1), f < 1e-4 && (f = b), p < 1e-4 && (p = b), ji.initNonuniformCatmullRom(h.x, l.x, d.x, c.x, f, b, p), Ci.initNonuniformCatmullRom(h.y, l.y, d.y, c.y, f, b, p), Ti.initNonuniformCatmullRom(h.z, l.z, d.z, c.z, f, b, p);
			} else this.curveType === "catmullrom" && (ji.initCatmullRom(h.x, l.x, d.x, c.x, this.tension), Ci.initCatmullRom(h.y, l.y, d.y, c.y, this.tension), Ti.initCatmullRom(h.z, l.z, d.z, c.z, this.tension));
			return a.set(ji.calc(o), Ci.calc(o), Ti.calc(o)), a;
		}
		copy(e) {
			super.copy(e), this.points = [];
			for (let t = 0, a = e.points.length; t < a; t++) {
				const i = e.points[t];
				this.points.push(i.clone());
			}
			return this.closed = e.closed, this.curveType = e.curveType, this.tension = e.tension, this;
		}
		toJSON() {
			const e = super.toJSON();
			e.points = [];
			for (let t = 0, a = this.points.length; t < a; t++) {
				const i = this.points[t];
				e.points.push(i.toArray());
			}
			return e.closed = this.closed, e.curveType = this.curveType, e.tension = this.tension, e;
		}
		fromJSON(e) {
			super.fromJSON(e), this.points = [];
			for (let t = 0, a = e.points.length; t < a; t++) {
				const i = e.points[t];
				this.points.push(new S().fromArray(i));
			}
			return this.closed = e.closed, this.curveType = e.curveType, this.tension = e.tension, this;
		}
	};
	function _n(e, t, a, i, n) {
		const s = (i - t) * .5, r = (n - a) * .5, o = e * e, h = e * o;
		return (2 * a - 2 * i + s + r) * h + (-3 * a + 3 * i - 2 * s - r) * o + s * e + a;
	}
	function vr(e, t) {
		const a = 1 - e;
		return a * a * t;
	}
	function Ir(e, t) {
		return 2 * (1 - e) * e * t;
	}
	function kr(e, t) {
		return e * e * t;
	}
	function oa(e, t, a, i) {
		return vr(e, t) + Ir(e, a) + kr(e, i);
	}
	function Nr(e, t) {
		const a = 1 - e;
		return a * a * a * t;
	}
	function Sr(e, t) {
		const a = 1 - e;
		return 3 * a * a * e * t;
	}
	function zr(e, t) {
		return 3 * (1 - e) * e * e * t;
	}
	function jr(e, t) {
		return e * e * e * t;
	}
	function ha(e, t, a, i, n) {
		return Nr(e, t) + Sr(e, a) + zr(e, i) + jr(e, n);
	}
	var Rn = class extends Lt {
		constructor(e = new L(), t = new L(), a = new L(), i = new L()) {
			super(), this.isCubicBezierCurve = !0, this.type = "CubicBezierCurve", this.v0 = e, this.v1 = t, this.v2 = a, this.v3 = i;
		}
		getPoint(e, t = new L()) {
			const a = t, i = this.v0, n = this.v1, s = this.v2, r = this.v3;
			return a.set(ha(e, i.x, n.x, s.x, r.x), ha(e, i.y, n.y, s.y, r.y)), a;
		}
		copy(e) {
			return super.copy(e), this.v0.copy(e.v0), this.v1.copy(e.v1), this.v2.copy(e.v2), this.v3.copy(e.v3), this;
		}
		toJSON() {
			const e = super.toJSON();
			return e.v0 = this.v0.toArray(), e.v1 = this.v1.toArray(), e.v2 = this.v2.toArray(), e.v3 = this.v3.toArray(), e;
		}
		fromJSON(e) {
			return super.fromJSON(e), this.v0.fromArray(e.v0), this.v1.fromArray(e.v1), this.v2.fromArray(e.v2), this.v3.fromArray(e.v3), this;
		}
	}, Cr = class extends Lt {
		constructor(e = new S(), t = new S(), a = new S(), i = new S()) {
			super(), this.isCubicBezierCurve3 = !0, this.type = "CubicBezierCurve3", this.v0 = e, this.v1 = t, this.v2 = a, this.v3 = i;
		}
		getPoint(e, t = new S()) {
			const a = t, i = this.v0, n = this.v1, s = this.v2, r = this.v3;
			return a.set(ha(e, i.x, n.x, s.x, r.x), ha(e, i.y, n.y, s.y, r.y), ha(e, i.z, n.z, s.z, r.z)), a;
		}
		copy(e) {
			return super.copy(e), this.v0.copy(e.v0), this.v1.copy(e.v1), this.v2.copy(e.v2), this.v3.copy(e.v3), this;
		}
		toJSON() {
			const e = super.toJSON();
			return e.v0 = this.v0.toArray(), e.v1 = this.v1.toArray(), e.v2 = this.v2.toArray(), e.v3 = this.v3.toArray(), e;
		}
		fromJSON(e) {
			return super.fromJSON(e), this.v0.fromArray(e.v0), this.v1.fromArray(e.v1), this.v2.fromArray(e.v2), this.v3.fromArray(e.v3), this;
		}
	}, En = class extends Lt {
		constructor(e = new L(), t = new L()) {
			super(), this.isLineCurve = !0, this.type = "LineCurve", this.v1 = e, this.v2 = t;
		}
		getPoint(e, t = new L()) {
			const a = t;
			return e === 1 ? a.copy(this.v2) : (a.copy(this.v2).sub(this.v1), a.multiplyScalar(e).add(this.v1)), a;
		}
		getPointAt(e, t) {
			return this.getPoint(e, t);
		}
		getTangent(e, t = new L()) {
			return t.subVectors(this.v2, this.v1).normalize();
		}
		getTangentAt(e, t) {
			return this.getTangent(e, t);
		}
		copy(e) {
			return super.copy(e), this.v1.copy(e.v1), this.v2.copy(e.v2), this;
		}
		toJSON() {
			const e = super.toJSON();
			return e.v1 = this.v1.toArray(), e.v2 = this.v2.toArray(), e;
		}
		fromJSON(e) {
			return super.fromJSON(e), this.v1.fromArray(e.v1), this.v2.fromArray(e.v2), this;
		}
	}, Tr = class extends Lt {
		constructor(e = new S(), t = new S()) {
			super(), this.isLineCurve3 = !0, this.type = "LineCurve3", this.v1 = e, this.v2 = t;
		}
		getPoint(e, t = new S()) {
			const a = t;
			return e === 1 ? a.copy(this.v2) : (a.copy(this.v2).sub(this.v1), a.multiplyScalar(e).add(this.v1)), a;
		}
		getPointAt(e, t) {
			return this.getPoint(e, t);
		}
		getTangent(e, t = new S()) {
			return t.subVectors(this.v2, this.v1).normalize();
		}
		getTangentAt(e, t) {
			return this.getTangent(e, t);
		}
		copy(e) {
			return super.copy(e), this.v1.copy(e.v1), this.v2.copy(e.v2), this;
		}
		toJSON() {
			const e = super.toJSON();
			return e.v1 = this.v1.toArray(), e.v2 = this.v2.toArray(), e;
		}
		fromJSON(e) {
			return super.fromJSON(e), this.v1.fromArray(e.v1), this.v2.fromArray(e.v2), this;
		}
	}, On = class extends Lt {
		constructor(e = new L(), t = new L(), a = new L()) {
			super(), this.isQuadraticBezierCurve = !0, this.type = "QuadraticBezierCurve", this.v0 = e, this.v1 = t, this.v2 = a;
		}
		getPoint(e, t = new L()) {
			const a = t, i = this.v0, n = this.v1, s = this.v2;
			return a.set(oa(e, i.x, n.x, s.x), oa(e, i.y, n.y, s.y)), a;
		}
		copy(e) {
			return super.copy(e), this.v0.copy(e.v0), this.v1.copy(e.v1), this.v2.copy(e.v2), this;
		}
		toJSON() {
			const e = super.toJSON();
			return e.v0 = this.v0.toArray(), e.v1 = this.v1.toArray(), e.v2 = this.v2.toArray(), e;
		}
		fromJSON(e) {
			return super.fromJSON(e), this.v0.fromArray(e.v0), this.v1.fromArray(e.v1), this.v2.fromArray(e.v2), this;
		}
	}, Br = class extends Lt {
		constructor(e = new S(), t = new S(), a = new S()) {
			super(), this.isQuadraticBezierCurve3 = !0, this.type = "QuadraticBezierCurve3", this.v0 = e, this.v1 = t, this.v2 = a;
		}
		getPoint(e, t = new S()) {
			const a = t, i = this.v0, n = this.v1, s = this.v2;
			return a.set(oa(e, i.x, n.x, s.x), oa(e, i.y, n.y, s.y), oa(e, i.z, n.z, s.z)), a;
		}
		copy(e) {
			return super.copy(e), this.v0.copy(e.v0), this.v1.copy(e.v1), this.v2.copy(e.v2), this;
		}
		toJSON() {
			const e = super.toJSON();
			return e.v0 = this.v0.toArray(), e.v1 = this.v1.toArray(), e.v2 = this.v2.toArray(), e;
		}
		fromJSON(e) {
			return super.fromJSON(e), this.v0.fromArray(e.v0), this.v1.fromArray(e.v1), this.v2.fromArray(e.v2), this;
		}
	}, Fn = class extends Lt {
		constructor(e = []) {
			super(), this.isSplineCurve = !0, this.type = "SplineCurve", this.points = e;
		}
		getPoint(e, t = new L()) {
			const a = t, i = this.points, n = (i.length - 1) * e, s = Math.floor(n), r = n - s, o = i[s === 0 ? s : s - 1], h = i[s], c = i[s > i.length - 2 ? i.length - 1 : s + 1], l = i[s > i.length - 3 ? i.length - 1 : s + 2];
			return a.set(_n(r, o.x, h.x, c.x, l.x), _n(r, o.y, h.y, c.y, l.y)), a;
		}
		copy(e) {
			super.copy(e), this.points = [];
			for (let t = 0, a = e.points.length; t < a; t++) {
				const i = e.points[t];
				this.points.push(i.clone());
			}
			return this;
		}
		toJSON() {
			const e = super.toJSON();
			e.points = [];
			for (let t = 0, a = this.points.length; t < a; t++) {
				const i = this.points[t];
				e.points.push(i.toArray());
			}
			return e;
		}
		fromJSON(e) {
			super.fromJSON(e), this.points = [];
			for (let t = 0, a = e.points.length; t < a; t++) {
				const i = e.points[t];
				this.points.push(new L().fromArray(i));
			}
			return this;
		}
	}, Bi = Object.freeze({
		__proto__: null,
		ArcCurve: wr,
		CatmullRomCurve3: Ar,
		CubicBezierCurve: Rn,
		CubicBezierCurve3: Cr,
		EllipseCurve: Si,
		LineCurve: En,
		LineCurve3: Tr,
		QuadraticBezierCurve: On,
		QuadraticBezierCurve3: Br,
		SplineCurve: Fn
	}), _r = class extends Lt {
		constructor() {
			super(), this.type = "CurvePath", this.curves = [], this.autoClose = !1;
		}
		add(e) {
			this.curves.push(e);
		}
		closePath() {
			const e = this.curves[0].getPoint(0), t = this.curves[this.curves.length - 1].getPoint(1);
			if (!e.equals(t)) {
				const a = e.isVector2 === !0 ? "LineCurve" : "LineCurve3";
				this.curves.push(new Bi[a](t, e));
			}
			return this;
		}
		getPoint(e, t) {
			const a = e * this.getLength(), i = this.getCurveLengths();
			let n = 0;
			for (; n < i.length;) {
				if (i[n] >= a) {
					const s = i[n] - a, r = this.curves[n], o = r.getLength(), h = o === 0 ? 0 : 1 - s / o;
					return r.getPointAt(h, t);
				}
				n++;
			}
			return null;
		}
		getLength() {
			const e = this.getCurveLengths();
			return e[e.length - 1];
		}
		updateArcLengths() {
			this.needsUpdate = !0, this.cacheLengths = null, this.getCurveLengths();
		}
		getCurveLengths() {
			if (this.cacheLengths && this.cacheLengths.length === this.curves.length) return this.cacheLengths;
			const e = [];
			let t = 0;
			for (let a = 0, i = this.curves.length; a < i; a++) t += this.curves[a].getLength(), e.push(t);
			return this.cacheLengths = e, e;
		}
		getSpacedPoints(e = 40) {
			const t = [];
			for (let a = 0; a <= e; a++) t.push(this.getPoint(a / e));
			return this.autoClose && t.push(t[0]), t;
		}
		getPoints(e = 12) {
			const t = [];
			let a;
			for (let i = 0, n = this.curves; i < n.length; i++) {
				const s = n[i], r = s.isEllipseCurve ? e * 2 : s.isLineCurve || s.isLineCurve3 ? 1 : s.isSplineCurve ? e * s.points.length : e, o = s.getPoints(r);
				for (let h = 0; h < o.length; h++) {
					const c = o[h];
					a && a.equals(c) || (t.push(c), a = c);
				}
			}
			return this.autoClose && t.length > 1 && !t[t.length - 1].equals(t[0]) && t.push(t[0]), t;
		}
		copy(e) {
			super.copy(e), this.curves = [];
			for (let t = 0, a = e.curves.length; t < a; t++) {
				const i = e.curves[t];
				this.curves.push(i.clone());
			}
			return this.autoClose = e.autoClose, this;
		}
		toJSON() {
			const e = super.toJSON();
			e.autoClose = this.autoClose, e.curves = [];
			for (let t = 0, a = this.curves.length; t < a; t++) {
				const i = this.curves[t];
				e.curves.push(i.toJSON());
			}
			return e;
		}
		fromJSON(e) {
			super.fromJSON(e), this.autoClose = e.autoClose, this.curves = [];
			for (let t = 0, a = e.curves.length; t < a; t++) {
				const i = e.curves[t];
				this.curves.push(new Bi[i.type]().fromJSON(i));
			}
			return this;
		}
	}, Un = class extends _r {
		constructor(e) {
			super(), this.type = "Path", this.currentPoint = new L(), e && this.setFromPoints(e);
		}
		setFromPoints(e) {
			this.moveTo(e[0].x, e[0].y);
			for (let t = 1, a = e.length; t < a; t++) this.lineTo(e[t].x, e[t].y);
			return this;
		}
		moveTo(e, t) {
			return this.currentPoint.set(e, t), this;
		}
		lineTo(e, t) {
			const a = new En(this.currentPoint.clone(), new L(e, t));
			return this.curves.push(a), this.currentPoint.set(e, t), this;
		}
		quadraticCurveTo(e, t, a, i) {
			const n = new On(this.currentPoint.clone(), new L(e, t), new L(a, i));
			return this.curves.push(n), this.currentPoint.set(a, i), this;
		}
		bezierCurveTo(e, t, a, i, n, s) {
			const r = new Rn(this.currentPoint.clone(), new L(e, t), new L(a, i), new L(n, s));
			return this.curves.push(r), this.currentPoint.set(n, s), this;
		}
		splineThru(e) {
			const t = new Fn([this.currentPoint.clone()].concat(e));
			return this.curves.push(t), this.currentPoint.copy(e[e.length - 1]), this;
		}
		arc(e, t, a, i, n, s) {
			const r = this.currentPoint.x, o = this.currentPoint.y;
			return this.absarc(e + r, t + o, a, i, n, s), this;
		}
		absarc(e, t, a, i, n, s) {
			return this.absellipse(e, t, a, a, i, n, s), this;
		}
		ellipse(e, t, a, i, n, s, r, o) {
			const h = this.currentPoint.x, c = this.currentPoint.y;
			return this.absellipse(e + h, t + c, a, i, n, s, r, o), this;
		}
		absellipse(e, t, a, i, n, s, r, o) {
			const h = new Si(e, t, a, i, n, s, r, o);
			if (this.curves.length > 0) {
				const l = h.getPoint(0);
				l.equals(this.currentPoint) || this.lineTo(l.x, l.y);
			}
			this.curves.push(h);
			const c = h.getPoint(1);
			return this.currentPoint.copy(c), this;
		}
		copy(e) {
			return super.copy(e), this.currentPoint.copy(e.currentPoint), this;
		}
		toJSON() {
			const e = super.toJSON();
			return e.currentPoint = this.currentPoint.toArray(), e;
		}
		fromJSON(e) {
			return super.fromJSON(e), this.currentPoint.fromArray(e.currentPoint), this;
		}
	}, Ja = class extends Un {
		constructor(e) {
			super(e), this.uuid = Kt(), this.type = "Shape", this.holes = [];
		}
		getPointsHoles(e) {
			const t = [];
			for (let a = 0, i = this.holes.length; a < i; a++) t[a] = this.holes[a].getPoints(e);
			return t;
		}
		extractPoints(e) {
			return {
				shape: this.getPoints(e),
				holes: this.getPointsHoles(e)
			};
		}
		copy(e) {
			super.copy(e), this.holes = [];
			for (let t = 0, a = e.holes.length; t < a; t++) {
				const i = e.holes[t];
				this.holes.push(i.clone());
			}
			return this;
		}
		toJSON() {
			const e = super.toJSON();
			e.uuid = this.uuid, e.holes = [];
			for (let t = 0, a = this.holes.length; t < a; t++) {
				const i = this.holes[t];
				e.holes.push(i.toJSON());
			}
			return e;
		}
		fromJSON(e) {
			super.fromJSON(e), this.uuid = e.uuid, this.holes = [];
			for (let t = 0, a = e.holes.length; t < a; t++) {
				const i = e.holes[t];
				this.holes.push(new Un().fromJSON(i));
			}
			return this;
		}
	};
	function Rr(e, t, a = 2) {
		const i = t && t.length, n = i ? t[0] * a : e.length;
		let s = Pn(e, 0, n, a, !0);
		const r = [];
		if (!s || s.next === s.prev) return r;
		let o, h, c;
		if (i && (s = Pr(e, t, s, a)), e.length > 80 * a) {
			o = e[0], h = e[1];
			let l = o, d = h;
			for (let u = a; u < n; u += a) {
				const f = e[u], b = e[u + 1];
				f < o && (o = f), b < h && (h = b), f > l && (l = f), b > d && (d = b);
			}
			c = Math.max(l - o, d - h), c = c !== 0 ? 32767 / c : 0;
		}
		return ca(s, r, a, o, h, c, 0), r;
	}
	function Pn(e, t, a, i, n) {
		let s;
		if (n === Gr(e, t, a, i) > 0) for (let r = t; r < a; r += i) s = Xn(r / i | 0, e[r], e[r + 1], s);
		else for (let r = a - i; r >= t; r -= i) s = Xn(r / i | 0, e[r], e[r + 1], s);
		return s && Le(s, s.next) && (ua(s), s = s.next), s;
	}
	function ye(e, t) {
		if (!e) return e;
		t || (t = e);
		let a = e, i;
		do
			if (i = !1, !a.steiner && (Le(a, a.next) || ut(a.prev, a, a.next) === 0)) {
				if (ua(a), a = t = a.prev, a === a.next) break;
				i = !0;
			} else a = a.next;
		while (i || a !== t);
		return t;
	}
	function ca(e, t, a, i, n, s, r) {
		if (!e) return;
		!r && s && Jr(e, i, n, s);
		let o = e;
		for (; e.prev !== e.next;) {
			const h = e.prev, c = e.next;
			if (s ? Or(e, i, n, s) : Er(e)) {
				t.push(h.i, e.i, c.i), ua(e), e = c.next, o = c.next;
				continue;
			}
			if (e = c, e === o) {
				r ? r === 1 ? (e = Fr(ye(e), t), ca(e, t, a, i, n, s, 2)) : r === 2 && Ur(e, t, a, i, n, s) : ca(ye(e), t, a, i, n, s, 1);
				break;
			}
		}
	}
	function Er(e) {
		const t = e.prev, a = e, i = e.next;
		if (ut(t, a, i) >= 0) return !1;
		const n = t.x, s = a.x, r = i.x, o = t.y, h = a.y, c = i.y, l = Math.min(n, s, r), d = Math.min(o, h, c), u = Math.max(n, s, r), f = Math.max(o, h, c);
		let b = i.next;
		for (; b !== t;) {
			if (b.x >= l && b.x <= u && b.y >= d && b.y <= f && la(n, o, s, h, r, c, b.x, b.y) && ut(b.prev, b, b.next) >= 0) return !1;
			b = b.next;
		}
		return !0;
	}
	function Or(e, t, a, i) {
		const n = e.prev, s = e, r = e.next;
		if (ut(n, s, r) >= 0) return !1;
		const o = n.x, h = s.x, c = r.x, l = n.y, d = s.y, u = r.y, f = Math.min(o, h, c), b = Math.min(l, d, u), p = Math.max(o, h, c), M = Math.max(l, d, u), x = _i(f, b, t, a, i), m = _i(p, M, t, a, i);
		let g = e.prevZ, y = e.nextZ;
		for (; g && g.z >= x && y && y.z <= m;) {
			if (g.x >= f && g.x <= p && g.y >= b && g.y <= M && g !== n && g !== r && la(o, l, h, d, c, u, g.x, g.y) && ut(g.prev, g, g.next) >= 0 || (g = g.prevZ, y.x >= f && y.x <= p && y.y >= b && y.y <= M && y !== n && y !== r && la(o, l, h, d, c, u, y.x, y.y) && ut(y.prev, y, y.next) >= 0)) return !1;
			y = y.nextZ;
		}
		for (; g && g.z >= x;) {
			if (g.x >= f && g.x <= p && g.y >= b && g.y <= M && g !== n && g !== r && la(o, l, h, d, c, u, g.x, g.y) && ut(g.prev, g, g.next) >= 0) return !1;
			g = g.prevZ;
		}
		for (; y && y.z <= m;) {
			if (y.x >= f && y.x <= p && y.y >= b && y.y <= M && y !== n && y !== r && la(o, l, h, d, c, u, y.x, y.y) && ut(y.prev, y, y.next) >= 0) return !1;
			y = y.nextZ;
		}
		return !0;
	}
	function Fr(e, t) {
		let a = e;
		do {
			const i = a.prev, n = a.next.next;
			!Le(i, n) && Vn(i, a, a.next, n) && da(i, n) && da(n, i) && (t.push(i.i, a.i, n.i), ua(a), ua(a.next), a = e = n), a = a.next;
		} while (a !== e);
		return ye(a);
	}
	function Ur(e, t, a, i, n, s) {
		let r = e;
		do {
			let o = r.next.next;
			for (; o !== r.prev;) {
				if (r.i !== o.i && Kr(r, o)) {
					let h = Dn(r, o);
					r = ye(r, r.next), h = ye(h, h.next), ca(r, t, a, i, n, s, 0), ca(h, t, a, i, n, s, 0);
					return;
				}
				o = o.next;
			}
			r = r.next;
		} while (r !== e);
	}
	function Pr(e, t, a, i) {
		const n = [];
		for (let s = 0, r = t.length; s < r; s++) {
			const o = Pn(e, t[s] * i, s < r - 1 ? t[s + 1] * i : e.length, i, !1);
			o === o.next && (o.steiner = !0), n.push(Wr(o));
		}
		n.sort(Hr);
		for (let s = 0; s < n.length; s++) a = Vr(n[s], a);
		return a;
	}
	function Hr(e, t) {
		let a = e.x - t.x;
		return a === 0 && (a = e.y - t.y, a === 0 && (a = (e.next.y - e.y) / (e.next.x - e.x) - (t.next.y - t.y) / (t.next.x - t.x))), a;
	}
	function Vr(e, t) {
		const a = Dr(e, t);
		if (!a) return t;
		const i = Dn(a, e);
		return ye(i, i.next), ye(a, a.next);
	}
	function Dr(e, t) {
		let a = t;
		const i = e.x, n = e.y;
		let s = -Infinity, r;
		if (Le(e, a)) return a;
		do {
			if (Le(e, a.next)) return a.next;
			if (n <= a.y && n >= a.next.y && a.next.y !== a.y) {
				const d = a.x + (n - a.y) * (a.next.x - a.x) / (a.next.y - a.y);
				if (d <= i && d > s && (s = d, r = a.x < a.next.x ? a : a.next, d === i)) return r;
			}
			a = a.next;
		} while (a !== t);
		if (!r) return null;
		const o = r, h = r.x, c = r.y;
		let l = Infinity;
		a = r;
		do {
			if (i >= a.x && a.x >= h && i !== a.x && Hn(n < c ? i : s, n, h, c, n < c ? s : i, n, a.x, a.y)) {
				const d = Math.abs(n - a.y) / (i - a.x);
				da(a, e) && (d < l || d === l && (a.x > r.x || a.x === r.x && Xr(r, a))) && (r = a, l = d);
			}
			a = a.next;
		} while (a !== o);
		return r;
	}
	function Xr(e, t) {
		return ut(e.prev, e, t.prev) < 0 && ut(t.next, e, e.next) < 0;
	}
	function Jr(e, t, a, i) {
		let n = e;
		do
			n.z === 0 && (n.z = _i(n.x, n.y, t, a, i)), n.prevZ = n.prev, n.nextZ = n.next, n = n.next;
		while (n !== e);
		n.prevZ.nextZ = null, n.prevZ = null, Lr(n);
	}
	function Lr(e) {
		let t, a = 1;
		do {
			let i = e, n;
			e = null;
			let s = null;
			for (t = 0; i;) {
				t++;
				let r = i, o = 0;
				for (let c = 0; c < a && (o++, r = r.nextZ, !!r); c++);
				let h = a;
				for (; o > 0 || h > 0 && r;) o !== 0 && (h === 0 || !r || i.z <= r.z) ? (n = i, i = i.nextZ, o--) : (n = r, r = r.nextZ, h--), s ? s.nextZ = n : e = n, n.prevZ = s, s = n;
				i = r;
			}
			s.nextZ = null, a *= 2;
		} while (t > 1);
		return e;
	}
	function _i(e, t, a, i, n) {
		return e = (e - a) * n | 0, t = (t - i) * n | 0, e = (e | e << 8) & 16711935, e = (e | e << 4) & 252645135, e = (e | e << 2) & 858993459, e = (e | e << 1) & 1431655765, t = (t | t << 8) & 16711935, t = (t | t << 4) & 252645135, t = (t | t << 2) & 858993459, t = (t | t << 1) & 1431655765, e | t << 1;
	}
	function Wr(e) {
		let t = e, a = e;
		do
			(t.x < a.x || t.x === a.x && t.y < a.y) && (a = t), t = t.next;
		while (t !== e);
		return a;
	}
	function Hn(e, t, a, i, n, s, r, o) {
		return (n - r) * (t - o) >= (e - r) * (s - o) && (e - r) * (i - o) >= (a - r) * (t - o) && (a - r) * (s - o) >= (n - r) * (i - o);
	}
	function la(e, t, a, i, n, s, r, o) {
		return !(e === r && t === o) && Hn(e, t, a, i, n, s, r, o);
	}
	function Kr(e, t) {
		return e.next.i !== t.i && e.prev.i !== t.i && !Yr(e, t) && (da(e, t) && da(t, e) && qr(e, t) && (ut(e.prev, e, t.prev) || ut(e, t.prev, t)) || Le(e, t) && ut(e.prev, e, e.next) > 0 && ut(t.prev, t, t.next) > 0);
	}
	function ut(e, t, a) {
		return (t.y - e.y) * (a.x - t.x) - (t.x - e.x) * (a.y - t.y);
	}
	function Le(e, t) {
		return e.x === t.x && e.y === t.y;
	}
	function Vn(e, t, a, i) {
		const n = Wa(ut(e, t, a)), s = Wa(ut(e, t, i)), r = Wa(ut(a, i, e)), o = Wa(ut(a, i, t));
		return !!(n !== s && r !== o || n === 0 && La(e, a, t) || s === 0 && La(e, i, t) || r === 0 && La(a, e, i) || o === 0 && La(a, t, i));
	}
	function La(e, t, a) {
		return t.x <= Math.max(e.x, a.x) && t.x >= Math.min(e.x, a.x) && t.y <= Math.max(e.y, a.y) && t.y >= Math.min(e.y, a.y);
	}
	function Wa(e) {
		return e > 0 ? 1 : e < 0 ? -1 : 0;
	}
	function Yr(e, t) {
		let a = e;
		do {
			if (a.i !== e.i && a.next.i !== e.i && a.i !== t.i && a.next.i !== t.i && Vn(a, a.next, e, t)) return !0;
			a = a.next;
		} while (a !== e);
		return !1;
	}
	function da(e, t) {
		return ut(e.prev, e, e.next) < 0 ? ut(e, t, e.next) >= 0 && ut(e, e.prev, t) >= 0 : ut(e, t, e.prev) < 0 || ut(e, e.next, t) < 0;
	}
	function qr(e, t) {
		let a = e, i = !1;
		const n = (e.x + t.x) / 2, s = (e.y + t.y) / 2;
		do
			a.y > s != a.next.y > s && a.next.y !== a.y && n < (a.next.x - a.x) * (s - a.y) / (a.next.y - a.y) + a.x && (i = !i), a = a.next;
		while (a !== e);
		return i;
	}
	function Dn(e, t) {
		const a = Ri(e.i, e.x, e.y), i = Ri(t.i, t.x, t.y), n = e.next, s = t.prev;
		return e.next = t, t.prev = e, a.next = n, n.prev = a, i.next = a, a.prev = i, s.next = i, i.prev = s, i;
	}
	function Xn(e, t, a, i) {
		const n = Ri(e, t, a);
		return i ? (n.next = i.next, n.prev = i, i.next.prev = n, i.next = n) : (n.prev = n, n.next = n), n;
	}
	function ua(e) {
		e.next.prev = e.prev, e.prev.next = e.next, e.prevZ && (e.prevZ.nextZ = e.nextZ), e.nextZ && (e.nextZ.prevZ = e.prevZ);
	}
	function Ri(e, t, a) {
		return {
			i: e,
			x: t,
			y: a,
			prev: null,
			next: null,
			z: 0,
			prevZ: null,
			nextZ: null,
			steiner: !1
		};
	}
	function Gr(e, t, a, i) {
		let n = 0;
		for (let s = t, r = a - i; s < a; s += i) n += (e[r] - e[s]) * (e[s + 1] + e[r + 1]), r = s;
		return n;
	}
	var Zr = class {
		static triangulate(e, t, a = 2) {
			return Rr(e, t, a);
		}
	}, ce = class Hs {
		static area(t) {
			const a = t.length;
			let i = 0;
			for (let n = a - 1, s = 0; s < a; n = s++) i += t[n].x * t[s].y - t[s].x * t[n].y;
			return i * .5;
		}
		static isClockWise(t) {
			return Hs.area(t) < 0;
		}
		static triangulateShape(t, a) {
			const i = [], n = [], s = [];
			Jn(t), Ln(i, t);
			let r = t.length;
			a.forEach(Jn);
			for (let h = 0; h < a.length; h++) n.push(r), r += a[h].length, Ln(i, a[h]);
			const o = Zr.triangulate(i, n);
			for (let h = 0; h < o.length; h += 3) s.push(o.slice(h, h + 3));
			return s;
		}
	};
	function Jn(e) {
		const t = e.length;
		t > 2 && e[t - 1].equals(e[0]) && e.pop();
	}
	function Ln(e, t) {
		for (let a = 0; a < t.length; a++) e.push(t[a].x), e.push(t[a].y);
	}
	var $r = class Vs extends At {
		constructor(t = new Ja([
			new L(.5, .5),
			new L(-.5, .5),
			new L(-.5, -.5),
			new L(.5, -.5)
		]), a = {}) {
			super(), this.type = "ExtrudeGeometry", this.parameters = {
				shapes: t,
				options: a
			}, t = Array.isArray(t) ? t : [t];
			const i = this, n = [], s = [];
			for (let o = 0, h = t.length; o < h; o++) {
				const c = t[o];
				r(c);
			}
			this.setAttribute("position", new ot(n, 3)), this.setAttribute("uv", new ot(s, 2)), this.computeVertexNormals();
			function r(o) {
				const h = [], c = a.curveSegments !== void 0 ? a.curveSegments : 12, l = a.steps !== void 0 ? a.steps : 1, d = a.depth !== void 0 ? a.depth : 1;
				let u = a.bevelEnabled !== void 0 ? a.bevelEnabled : !0, f = a.bevelThickness !== void 0 ? a.bevelThickness : .2, b = a.bevelSize !== void 0 ? a.bevelSize : f - .1, p = a.bevelOffset !== void 0 ? a.bevelOffset : 0, M = a.bevelSegments !== void 0 ? a.bevelSegments : 3;
				const x = a.extrudePath, m = a.UVGenerator !== void 0 ? a.UVGenerator : Qr;
				let g, y = !1, w, A, k, z;
				if (x) {
					g = x.getSpacedPoints(l), y = !0, u = !1;
					const E = x.isCatmullRomCurve3 ? x.closed : !1;
					w = x.computeFrenetFrames(l, E), A = new S(), k = new S(), z = new S();
				}
				u || (M = 0, f = 0, b = 0, p = 0);
				const T = o.extractPoints(c);
				let C = T.shape;
				const R = T.holes;
				if (!ce.isClockWise(C)) {
					C = C.reverse();
					for (let E = 0, P = R.length; E < P; E++) {
						const V = R[E];
						ce.isClockWise(V) && (R[E] = V.reverse());
					}
				}
				function B(E) {
					const V = 10000000000000001e-36;
					let W = E[0];
					for (let J = 1; J <= E.length; J++) {
						const $ = J % E.length, G = E[$], it = G.x - W.x, nt = G.y - W.y, lt = it * it + nt * nt, yt = Math.max(Math.abs(G.x), Math.abs(G.y), Math.abs(W.x), Math.abs(W.y));
						if (lt <= V * yt * yt) {
							E.splice($, 1), J--;
							continue;
						}
						W = G;
					}
				}
				B(C), R.forEach(B);
				const j = R.length, I = C;
				for (let E = 0; E < j; E++) {
					const P = R[E];
					C = C.concat(P);
				}
				function v(E, P, V) {
					return P || dt("ExtrudeGeometry: vec does not exist"), E.clone().addScaledVector(P, V);
				}
				const N = C.length;
				function _(E, P, V) {
					let W, J, $;
					const G = E.x - P.x, it = E.y - P.y, nt = V.x - E.x, lt = V.y - E.y, yt = G * G + it * it, Bt = G * lt - it * nt;
					if (Math.abs(Bt) > Number.EPSILON) {
						const bt = Math.sqrt(yt), ie = Math.sqrt(nt * nt + lt * lt), ve = P.x - it / bt, Ie = P.y + G / bt, qe = V.x - lt / ie, xa = V.y + nt / ie, js = ((qe - ve) * lt - (xa - Ie) * nt) / (G * lt - it * nt);
						W = ve + G * js - E.x, J = Ie + it * js - E.y;
						const Cs = W * W + J * J;
						if (Cs <= 2) return new L(W, J);
						$ = Math.sqrt(Cs / 2);
					} else {
						let bt = !1;
						G > Number.EPSILON ? nt > Number.EPSILON && (bt = !0) : G < -Number.EPSILON ? nt < -Number.EPSILON && (bt = !0) : Math.sign(it) === Math.sign(lt) && (bt = !0), bt ? (W = -it, J = G, $ = Math.sqrt(yt)) : (W = G, J = it, $ = Math.sqrt(yt / 2));
					}
					return new L(W / $, J / $);
				}
				const U = [];
				for (let E = 0, P = I.length, V = P - 1, W = E + 1; E < P; E++, V++, W++) V === P && (V = 0), W === P && (W = 0), U[E] = _(I[E], I[V], I[W]);
				const O = [];
				let F, H = U.concat();
				for (let E = 0, P = j; E < P; E++) {
					const V = R[E];
					F = [];
					for (let W = 0, J = V.length, $ = J - 1, G = W + 1; W < J; W++, $++, G++) $ === J && ($ = 0), G === J && (G = 0), F[W] = _(V[W], V[$], V[G]);
					O.push(F), H = H.concat(F);
				}
				let D;
				if (M === 0) D = ce.triangulateShape(I, R);
				else {
					const E = [], P = [];
					for (let V = 0; V < M; V++) {
						const W = V / M, J = f * Math.cos(W * Math.PI / 2), $ = b * Math.sin(W * Math.PI / 2) + p;
						for (let G = 0, it = I.length; G < it; G++) {
							const nt = v(I[G], U[G], $);
							Y(nt.x, nt.y, -J), W === 0 && E.push(nt);
						}
						for (let G = 0, it = j; G < it; G++) {
							const nt = R[G];
							F = O[G];
							const lt = [];
							for (let yt = 0, Bt = nt.length; yt < Bt; yt++) {
								const bt = v(nt[yt], F[yt], $);
								Y(bt.x, bt.y, -J), W === 0 && lt.push(bt);
							}
							W === 0 && P.push(lt);
						}
					}
					D = ce.triangulateShape(E, P);
				}
				const K = D.length, q = b + p;
				for (let E = 0; E < N; E++) {
					const P = u ? v(C[E], H[E], q) : C[E];
					y ? (k.copy(w.normals[0]).multiplyScalar(P.x), A.copy(w.binormals[0]).multiplyScalar(P.y), z.copy(g[0]).add(k).add(A), Y(z.x, z.y, z.z)) : Y(P.x, P.y, 0);
				}
				for (let E = 1; E <= l; E++) for (let P = 0; P < N; P++) {
					const V = u ? v(C[P], H[P], q) : C[P];
					y ? (k.copy(w.normals[E]).multiplyScalar(V.x), A.copy(w.binormals[E]).multiplyScalar(V.y), z.copy(g[E]).add(k).add(A), Y(z.x, z.y, z.z)) : Y(V.x, V.y, d / l * E);
				}
				for (let E = M - 1; E >= 0; E--) {
					const P = E / M, V = f * Math.cos(P * Math.PI / 2), W = b * Math.sin(P * Math.PI / 2) + p;
					for (let J = 0, $ = I.length; J < $; J++) {
						const G = v(I[J], U[J], W);
						Y(G.x, G.y, d + V);
					}
					for (let J = 0, $ = R.length; J < $; J++) {
						const G = R[J];
						F = O[J];
						for (let it = 0, nt = G.length; it < nt; it++) {
							const lt = v(G[it], F[it], W);
							y ? Y(lt.x, lt.y + g[l - 1].y, g[l - 1].x + V) : Y(lt.x, lt.y, d + V);
						}
					}
				}
				Z(), st();
				function Z() {
					const E = n.length / 3;
					if (u) {
						let P = 0, V = N * P;
						for (let W = 0; W < K; W++) {
							const J = D[W];
							et(J[2] + V, J[1] + V, J[0] + V);
						}
						P = l + M * 2, V = N * P;
						for (let W = 0; W < K; W++) {
							const J = D[W];
							et(J[0] + V, J[1] + V, J[2] + V);
						}
					} else {
						for (let P = 0; P < K; P++) {
							const V = D[P];
							et(V[2], V[1], V[0]);
						}
						for (let P = 0; P < K; P++) {
							const V = D[P];
							et(V[0] + N * l, V[1] + N * l, V[2] + N * l);
						}
					}
					i.addGroup(E, n.length / 3 - E, 0);
				}
				function st() {
					const E = n.length / 3;
					let P = 0;
					X(I, P), P += I.length;
					for (let V = 0, W = R.length; V < W; V++) {
						const J = R[V];
						X(J, P), P += J.length;
					}
					i.addGroup(E, n.length / 3 - E, 1);
				}
				function X(E, P) {
					let V = E.length;
					for (; --V >= 0;) {
						const W = V;
						let J = V - 1;
						J < 0 && (J = E.length - 1);
						for (let $ = 0, G = l + M * 2; $ < G; $++) {
							const it = N * $, nt = N * ($ + 1);
							at(P + W + it, P + J + it, P + J + nt, P + W + nt);
						}
					}
				}
				function Y(E, P, V) {
					h.push(E), h.push(P), h.push(V);
				}
				function et(E, P, V) {
					Q(E), Q(P), Q(V);
					const W = n.length / 3, J = m.generateTopUV(i, n, W - 3, W - 2, W - 1);
					ht(J[0]), ht(J[1]), ht(J[2]);
				}
				function at(E, P, V, W) {
					Q(E), Q(P), Q(W), Q(P), Q(V), Q(W);
					const J = n.length / 3, $ = m.generateSideWallUV(i, n, J - 6, J - 3, J - 2, J - 1);
					ht($[0]), ht($[1]), ht($[3]), ht($[1]), ht($[2]), ht($[3]);
				}
				function Q(E) {
					n.push(h[E * 3 + 0]), n.push(h[E * 3 + 1]), n.push(h[E * 3 + 2]);
				}
				function ht(E) {
					s.push(E.x), s.push(E.y);
				}
			}
		}
		copy(t) {
			return super.copy(t), this.parameters = Object.assign({}, t.parameters), this;
		}
		toJSON() {
			const t = super.toJSON(), a = this.parameters.shapes, i = this.parameters.options;
			return to(a, i, t);
		}
		static fromJSON(t, a) {
			const i = [];
			for (let s = 0, r = t.shapes.length; s < r; s++) {
				const o = a[t.shapes[s]];
				i.push(o);
			}
			const n = t.options.extrudePath;
			return n !== void 0 && (t.options.extrudePath = new Bi[n.type]().fromJSON(n)), new Vs(i, t.options);
		}
	};
	const Qr = {
		generateTopUV: function(e, t, a, i, n) {
			const s = t[a * 3], r = t[a * 3 + 1], o = t[i * 3], h = t[i * 3 + 1], c = t[n * 3], l = t[n * 3 + 1];
			return [
				new L(s, r),
				new L(o, h),
				new L(c, l)
			];
		},
		generateSideWallUV: function(e, t, a, i, n, s) {
			const r = t[a * 3], o = t[a * 3 + 1], h = t[a * 3 + 2], c = t[i * 3], l = t[i * 3 + 1], d = t[i * 3 + 2], u = t[n * 3], f = t[n * 3 + 1], b = t[n * 3 + 2], p = t[s * 3], M = t[s * 3 + 1], x = t[s * 3 + 2];
			return Math.abs(o - l) < Math.abs(r - c) ? [
				new L(r, 1 - h),
				new L(c, 1 - d),
				new L(u, 1 - b),
				new L(p, 1 - x)
			] : [
				new L(o, 1 - h),
				new L(l, 1 - d),
				new L(f, 1 - b),
				new L(M, 1 - x)
			];
		}
	};
	function to(e, t, a) {
		if (a.shapes = [], Array.isArray(e)) for (let i = 0, n = e.length; i < n; i++) {
			const s = e[i];
			a.shapes.push(s.uuid);
		}
		else a.shapes.push(e.uuid);
		return a.options = Object.assign({}, t), t.extrudePath !== void 0 && (a.options.extrudePath = t.extrudePath.toJSON()), a;
	}
	var eo = class Ds extends At {
		constructor(t = new Ja([
			new L(0, .5),
			new L(-.5, -.5),
			new L(.5, -.5)
		]), a = 12) {
			super(), this.type = "ShapeGeometry", this.parameters = {
				shapes: t,
				curveSegments: a
			};
			const i = [], n = [], s = [], r = [];
			let o = 0, h = 0;
			if (Array.isArray(t) === !1) c(t);
			else for (let l = 0; l < t.length; l++) c(t[l]), this.addGroup(o, h, l), o += h, h = 0;
			this.setIndex(i), this.setAttribute("position", new ot(n, 3)), this.setAttribute("normal", new ot(s, 3)), this.setAttribute("uv", new ot(r, 2));
			function c(l) {
				const d = n.length / 3, u = l.extractPoints(a);
				let f = u.shape;
				const b = u.holes;
				ce.isClockWise(f) === !1 && (f = f.reverse());
				for (let M = 0, x = b.length; M < x; M++) {
					const m = b[M];
					ce.isClockWise(m) === !0 && (b[M] = m.reverse());
				}
				const p = ce.triangulateShape(f, b);
				for (let M = 0, x = b.length; M < x; M++) {
					const m = b[M];
					f = f.concat(m);
				}
				for (let M = 0, x = f.length; M < x; M++) {
					const m = f[M];
					n.push(m.x, m.y, 0), s.push(0, 0, 1), r.push(m.x, m.y);
				}
				for (let M = 0, x = p.length; M < x; M++) {
					const m = p[M], g = m[0] + d, y = m[1] + d, w = m[2] + d;
					i.push(g, y, w), h += 3;
				}
			}
		}
		copy(t) {
			return super.copy(t), this.parameters = Object.assign({}, t.parameters), this;
		}
		toJSON() {
			const t = super.toJSON(), a = this.parameters.shapes;
			return ao(a, t);
		}
		static fromJSON(t, a) {
			const i = [];
			for (let n = 0, s = t.shapes.length; n < s; n++) {
				const r = a[t.shapes[n]];
				i.push(r);
			}
			return new Ds(i, t.curveSegments);
		}
	};
	function ao(e, t) {
		if (t.shapes = [], Array.isArray(e)) for (let a = 0, i = e.length; a < i; a++) {
			const n = e[a];
			t.shapes.push(n.uuid);
		}
		else t.shapes.push(e.uuid);
		return t;
	}
	var io = class Xs extends At {
		constructor(t = 1, a = 32, i = 16, n = 0, s = Math.PI * 2, r = 0, o = Math.PI) {
			super(), this.type = "SphereGeometry", this.parameters = {
				radius: t,
				widthSegments: a,
				heightSegments: i,
				phiStart: n,
				phiLength: s,
				thetaStart: r,
				thetaLength: o
			}, a = Math.max(3, Math.floor(a)), i = Math.max(2, Math.floor(i));
			const h = Math.min(r + o, Math.PI);
			let c = 0;
			const l = [], d = new S(), u = new S(), f = [], b = [], p = [], M = [];
			for (let x = 0; x <= i; x++) {
				const m = [], g = x / i;
				let y = 0;
				x === 0 && r === 0 ? y = .5 / a : x === i && h === Math.PI && (y = -.5 / a);
				for (let w = 0; w <= a; w++) {
					const A = w / a;
					d.x = -t * Math.cos(n + A * s) * Math.sin(r + g * o), d.y = t * Math.cos(r + g * o), d.z = t * Math.sin(n + A * s) * Math.sin(r + g * o), b.push(d.x, d.y, d.z), u.copy(d).normalize(), p.push(u.x, u.y, u.z), M.push(A + y, 1 - g), m.push(c++);
				}
				l.push(m);
			}
			for (let x = 0; x < i; x++) for (let m = 0; m < a; m++) {
				const g = l[x][m + 1], y = l[x][m], w = l[x + 1][m], A = l[x + 1][m + 1];
				(x !== 0 || r > 0) && f.push(g, y, A), (x !== i - 1 || h < Math.PI) && f.push(y, w, A);
			}
			this.setIndex(f), this.setAttribute("position", new ot(b, 3)), this.setAttribute("normal", new ot(p, 3)), this.setAttribute("uv", new ot(M, 2));
		}
		copy(t) {
			return super.copy(t), this.parameters = Object.assign({}, t.parameters), this;
		}
		static fromJSON(t) {
			return new Xs(t.radius, t.widthSegments, t.heightSegments, t.phiStart, t.phiLength, t.thetaStart, t.thetaLength);
		}
	}, Dt = class extends Mi {
		constructor(e) {
			super(), this.isMeshStandardMaterial = !0, this.type = "MeshStandardMaterial", this.defines = { STANDARD: "" }, this.color = new Nt(16777215), this.roughness = 1, this.metalness = 0, this.map = null, this.lightMap = null, this.lightMapIntensity = 1, this.aoMap = null, this.aoMapIntensity = 1, this.emissive = new Nt(0), this.emissiveIntensity = 1, this.emissiveMap = null, this.bumpMap = null, this.bumpScale = 1, this.normalMap = null, this.normalMapType = 0, this.normalScale = new L(1, 1), this.displacementMap = null, this.displacementScale = 1, this.displacementBias = 0, this.roughnessMap = null, this.metalnessMap = null, this.alphaMap = null, this.envMap = null, this.envMapRotation = new Aa(), this.envMapIntensity = 1, this.wireframe = !1, this.wireframeLinewidth = 1, this.wireframeLinecap = "round", this.wireframeLinejoin = "round", this.flatShading = !1, this.fog = !0, this.setValues(e);
		}
		copy(e) {
			return super.copy(e), this.defines = { STANDARD: "" }, this.color.copy(e.color), this.roughness = e.roughness, this.metalness = e.metalness, this.map = e.map, this.lightMap = e.lightMap, this.lightMapIntensity = e.lightMapIntensity, this.aoMap = e.aoMap, this.aoMapIntensity = e.aoMapIntensity, this.emissive.copy(e.emissive), this.emissiveMap = e.emissiveMap, this.emissiveIntensity = e.emissiveIntensity, this.bumpMap = e.bumpMap, this.bumpScale = e.bumpScale, this.normalMap = e.normalMap, this.normalMapType = e.normalMapType, this.normalScale.copy(e.normalScale), this.displacementMap = e.displacementMap, this.displacementScale = e.displacementScale, this.displacementBias = e.displacementBias, this.roughnessMap = e.roughnessMap, this.metalnessMap = e.metalnessMap, this.alphaMap = e.alphaMap, this.envMap = e.envMap, this.envMapRotation.copy(e.envMapRotation), this.envMapIntensity = e.envMapIntensity, this.wireframe = e.wireframe, this.wireframeLinewidth = e.wireframeLinewidth, this.wireframeLinecap = e.wireframeLinecap, this.wireframeLinejoin = e.wireframeLinejoin, this.flatShading = e.flatShading, this.fog = e.fog, this;
		}
	}, no = class extends Dt {
		constructor(e) {
			super(), this.isMeshPhysicalMaterial = !0, this.defines = {
				STANDARD: "",
				PHYSICAL: ""
			}, this.type = "MeshPhysicalMaterial", this.anisotropyRotation = 0, this.anisotropyMap = null, this.clearcoatMap = null, this.clearcoatRoughness = 0, this.clearcoatRoughnessMap = null, this.clearcoatNormalScale = new L(1, 1), this.clearcoatNormalMap = null, this.ior = 1.5, Object.defineProperty(this, "reflectivity", {
				get: function() {
					return tt(2.5 * (this.ior - 1) / (this.ior + 1), 0, 1);
				},
				set: function(t) {
					this.ior = (1 + .4 * t) / (1 - .4 * t);
				}
			}), this.iridescenceMap = null, this.iridescenceIOR = 1.3, this.iridescenceThicknessRange = [100, 400], this.iridescenceThicknessMap = null, this.sheenColor = new Nt(0), this.sheenColorMap = null, this.sheenRoughness = 1, this.sheenRoughnessMap = null, this.transmissionMap = null, this.thickness = 0, this.thicknessMap = null, this.attenuationDistance = Infinity, this.attenuationColor = new Nt(1, 1, 1), this.specularIntensity = 1, this.specularIntensityMap = null, this.specularColor = new Nt(1, 1, 1), this.specularColorMap = null, this._anisotropy = 0, this._clearcoat = 0, this._dispersion = 0, this._iridescence = 0, this._sheen = 0, this._transmission = 0, this.setValues(e);
		}
		get anisotropy() {
			return this._anisotropy;
		}
		set anisotropy(e) {
			this._anisotropy > 0 != e > 0 && this.version++, this._anisotropy = e;
		}
		get clearcoat() {
			return this._clearcoat;
		}
		set clearcoat(e) {
			this._clearcoat > 0 != e > 0 && this.version++, this._clearcoat = e;
		}
		get iridescence() {
			return this._iridescence;
		}
		set iridescence(e) {
			this._iridescence > 0 != e > 0 && this.version++, this._iridescence = e;
		}
		get dispersion() {
			return this._dispersion;
		}
		set dispersion(e) {
			this._dispersion > 0 != e > 0 && this.version++, this._dispersion = e;
		}
		get sheen() {
			return this._sheen;
		}
		set sheen(e) {
			this._sheen > 0 != e > 0 && this.version++, this._sheen = e;
		}
		get transmission() {
			return this._transmission;
		}
		set transmission(e) {
			this._transmission > 0 != e > 0 && this.version++, this._transmission = e;
		}
		copy(e) {
			return super.copy(e), this.defines = {
				STANDARD: "",
				PHYSICAL: ""
			}, this.anisotropy = e.anisotropy, this.anisotropyRotation = e.anisotropyRotation, this.anisotropyMap = e.anisotropyMap, this.clearcoat = e.clearcoat, this.clearcoatMap = e.clearcoatMap, this.clearcoatRoughness = e.clearcoatRoughness, this.clearcoatRoughnessMap = e.clearcoatRoughnessMap, this.clearcoatNormalMap = e.clearcoatNormalMap, this.clearcoatNormalScale.copy(e.clearcoatNormalScale), this.dispersion = e.dispersion, this.ior = e.ior, this.iridescence = e.iridescence, this.iridescenceMap = e.iridescenceMap, this.iridescenceIOR = e.iridescenceIOR, this.iridescenceThicknessRange = [...e.iridescenceThicknessRange], this.iridescenceThicknessMap = e.iridescenceThicknessMap, this.sheen = e.sheen, this.sheenColor.copy(e.sheenColor), this.sheenColorMap = e.sheenColorMap, this.sheenRoughness = e.sheenRoughness, this.sheenRoughnessMap = e.sheenRoughnessMap, this.transmission = e.transmission, this.transmissionMap = e.transmissionMap, this.thickness = e.thickness, this.thicknessMap = e.thicknessMap, this.attenuationDistance = e.attenuationDistance, this.attenuationColor.copy(e.attenuationColor), this.specularIntensity = e.specularIntensity, this.specularIntensityMap = e.specularIntensityMap, this.specularColor.copy(e.specularColor), this.specularColorMap = e.specularColorMap, this;
		}
	};
	function Ka(e, t) {
		return !e || e.constructor === t ? e : typeof t.BYTES_PER_ELEMENT == "number" ? new t(e) : Array.prototype.slice.call(e);
	}
	var fa = class {
		constructor(e, t, a, i) {
			this.parameterPositions = e, this._cachedIndex = 0, this.resultBuffer = i !== void 0 ? i : new t.constructor(a), this.sampleValues = t, this.valueSize = a, this.settings = null, this.DefaultSettings_ = {};
		}
		evaluate(e) {
			const t = this.parameterPositions;
			let a = this._cachedIndex, i = t[a], n = t[a - 1];
			t: {
				e: {
					let s;
					a: {
						i: if (!(e < i)) {
							for (let r = a + 2;;) {
								if (i === void 0) {
									if (e < n) break i;
									return a = t.length, this._cachedIndex = a, this.copySampleValue_(a - 1);
								}
								if (a === r) break;
								if (n = i, i = t[++a], e < i) break e;
							}
							s = t.length;
							break a;
						}
						if (!(e >= n)) {
							const r = t[1];
							e < r && (a = 2, n = r);
							for (let o = a - 2;;) {
								if (n === void 0) return this._cachedIndex = 0, this.copySampleValue_(0);
								if (a === o) break;
								if (i = n, n = t[--a - 1], e >= n) break e;
							}
							s = a, a = 0;
							break a;
						}
						break t;
					}
					for (; a < s;) {
						const r = a + s >>> 1;
						e < t[r] ? s = r : a = r + 1;
					}
					if (i = t[a], n = t[a - 1], n === void 0) return this._cachedIndex = 0, this.copySampleValue_(0);
					if (i === void 0) return a = t.length, this._cachedIndex = a, this.copySampleValue_(a - 1);
				}
				this._cachedIndex = a, this.intervalChanged_(a, n, i);
			}
			return this.interpolate_(a, n, e, i);
		}
		getSettings_() {
			return this.settings || this.DefaultSettings_;
		}
		copySampleValue_(e) {
			const t = this.resultBuffer, a = this.sampleValues, i = this.valueSize, n = e * i;
			for (let s = 0; s !== i; ++s) t[s] = a[n + s];
			return t;
		}
		interpolate_() {
			throw new Error("call to abstract method");
		}
		intervalChanged_() {}
	}, so = class extends fa {
		constructor(e, t, a, i) {
			super(e, t, a, i), this._weightPrev = -0, this._offsetPrev = -0, this._weightNext = -0, this._offsetNext = -0, this.DefaultSettings_ = {
				endingStart: 2400,
				endingEnd: 2400
			};
		}
		intervalChanged_(e, t, a) {
			const i = this.parameterPositions;
			let n = e - 2, s = e + 1, r = i[n], o = i[s];
			if (r === void 0) switch (this.getSettings_().endingStart) {
				case 2401:
					n = e, r = 2 * t - a;
					break;
				case 2402:
					n = i.length - 2, r = t + i[n] - i[n + 1];
					break;
				default: n = e, r = a;
			}
			if (o === void 0) switch (this.getSettings_().endingEnd) {
				case 2401:
					s = e, o = 2 * a - t;
					break;
				case 2402:
					s = 1, o = a + i[1] - i[0];
					break;
				default: s = e - 1, o = t;
			}
			const h = (a - t) * .5, c = this.valueSize;
			this._weightPrev = h / (t - r), this._weightNext = h / (o - a), this._offsetPrev = n * c, this._offsetNext = s * c;
		}
		interpolate_(e, t, a, i) {
			const n = this.resultBuffer, s = this.sampleValues, r = this.valueSize, o = e * r, h = o - r, c = this._offsetPrev, l = this._offsetNext, d = this._weightPrev, u = this._weightNext, f = (a - t) / (i - t), b = f * f, p = b * f, M = -d * p + 2 * d * b - d * f, x = (1 + d) * p + (-1.5 - 2 * d) * b + (-.5 + d) * f + 1, m = (-1 - u) * p + (1.5 + u) * b + .5 * f, g = u * p - u * b;
			for (let y = 0; y !== r; ++y) n[y] = M * s[c + y] + x * s[h + y] + m * s[o + y] + g * s[l + y];
			return n;
		}
	}, ro = class extends fa {
		constructor(e, t, a, i) {
			super(e, t, a, i);
		}
		interpolate_(e, t, a, i) {
			const n = this.resultBuffer, s = this.sampleValues, r = this.valueSize, o = e * r, h = o - r, c = (a - t) / (i - t), l = 1 - c;
			for (let d = 0; d !== r; ++d) n[d] = s[h + d] * l + s[o + d] * c;
			return n;
		}
	}, oo = class extends fa {
		constructor(e, t, a, i) {
			super(e, t, a, i);
		}
		interpolate_(e) {
			return this.copySampleValue_(e - 1);
		}
	}, ho = class extends fa {
		interpolate_(e, t, a, i) {
			const n = this.resultBuffer, s = this.sampleValues, r = this.valueSize, o = e * r, h = o - r, c = this.settings || this.DefaultSettings_, l = c.inTangents, d = c.outTangents;
			if (!l || !d) {
				const b = (a - t) / (i - t), p = 1 - b;
				for (let M = 0; M !== r; ++M) n[M] = s[h + M] * p + s[o + M] * b;
				return n;
			}
			const u = r * 2, f = e - 1;
			for (let b = 0; b !== r; ++b) {
				const p = s[h + b], M = s[o + b], x = f * u + b * 2, m = d[x], g = d[x + 1], y = e * u + b * 2, w = l[y], A = l[y + 1];
				let k = (a - t) / (i - t), z, T, C, R, B;
				for (let j = 0; j < 8; j++) {
					z = k * k, T = z * k, C = 1 - k, R = C * C, B = R * C;
					const I = B * t + 3 * R * k * m + 3 * C * z * w + T * i - a;
					if (Math.abs(I) < 1e-10) break;
					const v = 3 * R * (m - t) + 6 * C * k * (w - m) + 3 * z * (i - w);
					if (Math.abs(v) < 1e-10) break;
					k = k - I / v, k = Math.max(0, Math.min(1, k));
				}
				n[b] = B * p + 3 * R * k * g + 3 * C * z * A + T * M;
			}
			return n;
		}
	}, Wt = class {
		constructor(e, t, a, i) {
			if (e === void 0) throw new Error("THREE.KeyframeTrack: track name is undefined");
			if (t === void 0 || t.length === 0) throw new Error("THREE.KeyframeTrack: no keyframes in track named " + e);
			this.name = e, this.times = Ka(t, this.TimeBufferType), this.values = Ka(a, this.ValueBufferType), this.setInterpolation(i || this.DefaultInterpolation);
		}
		static toJSON(e) {
			const t = e.constructor;
			let a;
			if (t.toJSON !== this.toJSON) a = t.toJSON(e);
			else {
				a = {
					name: e.name,
					times: Ka(e.times, Array),
					values: Ka(e.values, Array)
				};
				const i = e.getInterpolation();
				i !== e.DefaultInterpolation && (a.interpolation = i);
			}
			return a.type = e.ValueTypeName, a;
		}
		InterpolantFactoryMethodDiscrete(e) {
			return new oo(this.times, this.values, this.getValueSize(), e);
		}
		InterpolantFactoryMethodLinear(e) {
			return new ro(this.times, this.values, this.getValueSize(), e);
		}
		InterpolantFactoryMethodSmooth(e) {
			return new so(this.times, this.values, this.getValueSize(), e);
		}
		InterpolantFactoryMethodBezier(e) {
			const t = new ho(this.times, this.values, this.getValueSize(), e);
			return this.settings && (t.settings = this.settings), t;
		}
		setInterpolation(e) {
			let t;
			switch (e) {
				case 2300:
					t = this.InterpolantFactoryMethodDiscrete;
					break;
				case 2301:
					t = this.InterpolantFactoryMethodLinear;
					break;
				case 2302:
					t = this.InterpolantFactoryMethodSmooth;
					break;
				case 2303:
					t = this.InterpolantFactoryMethodBezier;
					break;
			}
			if (t === void 0) {
				const a = "unsupported interpolation for " + this.ValueTypeName + " keyframe track named " + this.name;
				if (this.createInterpolant === void 0) if (e !== this.DefaultInterpolation) this.setInterpolation(this.DefaultInterpolation);
				else throw new Error(a);
				return pt("KeyframeTrack:", a), this;
			}
			return this.createInterpolant = t, this;
		}
		getInterpolation() {
			switch (this.createInterpolant) {
				case this.InterpolantFactoryMethodDiscrete: return 2300;
				case this.InterpolantFactoryMethodLinear: return 2301;
				case this.InterpolantFactoryMethodSmooth: return 2302;
				case this.InterpolantFactoryMethodBezier: return 2303;
			}
		}
		getValueSize() {
			return this.values.length / this.times.length;
		}
		shift(e) {
			if (e !== 0) {
				const t = this.times;
				for (let a = 0, i = t.length; a !== i; ++a) t[a] += e;
			}
			return this;
		}
		scale(e) {
			if (e !== 1) {
				const t = this.times;
				for (let a = 0, i = t.length; a !== i; ++a) t[a] *= e;
			}
			return this;
		}
		trim(e, t) {
			const a = this.times, i = a.length;
			let n = 0, s = i - 1;
			for (; n !== i && a[n] < e;) ++n;
			for (; s !== -1 && a[s] > t;) --s;
			if (++s, n !== 0 || s !== i) {
				n >= s && (s = Math.max(s, 1), n = s - 1);
				const r = this.getValueSize();
				this.times = a.slice(n, s), this.values = this.values.slice(n * r, s * r);
			}
			return this;
		}
		validate() {
			let e = !0;
			const t = this.getValueSize();
			t - Math.floor(t) !== 0 && (dt("KeyframeTrack: Invalid value size in track.", this), e = !1);
			const a = this.times, i = this.values, n = a.length;
			n === 0 && (dt("KeyframeTrack: Track is empty.", this), e = !1);
			let s = null;
			for (let r = 0; r !== n; r++) {
				const o = a[r];
				if (typeof o == "number" && isNaN(o)) {
					dt("KeyframeTrack: Time is not a valid number.", this, r, o), e = !1;
					break;
				}
				if (s !== null && s > o) {
					dt("KeyframeTrack: Out of order keys.", this, r, o, s), e = !1;
					break;
				}
				s = o;
			}
			if (i !== void 0 && Ws(i)) for (let r = 0, o = i.length; r !== o; ++r) {
				const h = i[r];
				if (isNaN(h)) {
					dt("KeyframeTrack: Value is not a valid number.", this, r, h), e = !1;
					break;
				}
			}
			return e;
		}
		optimize() {
			const e = this.times.slice(), t = this.values.slice(), a = this.getValueSize(), i = this.getInterpolation() === 2302, n = e.length - 1;
			let s = 1;
			for (let r = 1; r < n; ++r) {
				let o = !1;
				const h = e[r];
				if (h !== e[r + 1] && (r !== 1 || h !== e[0])) if (i) o = !0;
				else {
					const c = r * a, l = c - a, d = c + a;
					for (let u = 0; u !== a; ++u) {
						const f = t[c + u];
						if (f !== t[l + u] || f !== t[d + u]) {
							o = !0;
							break;
						}
					}
				}
				if (o) {
					if (r !== s) {
						e[s] = e[r];
						const c = r * a, l = s * a;
						for (let d = 0; d !== a; ++d) t[l + d] = t[c + d];
					}
					++s;
				}
			}
			if (n > 0) {
				e[s] = e[n];
				for (let r = n * a, o = s * a, h = 0; h !== a; ++h) t[o + h] = t[r + h];
				++s;
			}
			return s !== e.length ? (this.times = e.slice(0, s), this.values = t.slice(0, s * a)) : (this.times = e, this.values = t), this;
		}
		clone() {
			const e = this.times.slice(), t = this.values.slice(), a = this.constructor, i = new a(this.name, e, t);
			return i.createInterpolant = this.createInterpolant, i;
		}
	};
	Wt.prototype.ValueTypeName = "", Wt.prototype.TimeBufferType = Float32Array, Wt.prototype.ValueBufferType = Float32Array, Wt.prototype.DefaultInterpolation = 2301;
	var ba = class extends Wt {
		constructor(e, t, a) {
			super(e, t, a);
		}
	};
	ba.prototype.ValueTypeName = "bool", ba.prototype.ValueBufferType = Array, ba.prototype.DefaultInterpolation = 2300, ba.prototype.InterpolantFactoryMethodLinear = void 0, ba.prototype.InterpolantFactoryMethodSmooth = void 0;
	var co = class extends Wt {
		constructor(e, t, a, i) {
			super(e, t, a, i);
		}
	};
	co.prototype.ValueTypeName = "color";
	var lo = class extends Wt {
		constructor(e, t, a, i) {
			super(e, t, a, i);
		}
	};
	lo.prototype.ValueTypeName = "number";
	var uo = class extends fa {
		constructor(e, t, a, i) {
			super(e, t, a, i);
		}
		interpolate_(e, t, a, i) {
			const n = this.resultBuffer, s = this.sampleValues, r = this.valueSize, o = (a - t) / (i - t);
			let h = e * r;
			for (let c = h + r; h !== c; h += 4) Ne.slerpFlat(n, 0, s, h - r, s, h, o);
			return n;
		}
	}, Wn = class extends Wt {
		constructor(e, t, a, i) {
			super(e, t, a, i);
		}
		InterpolantFactoryMethodLinear(e) {
			return new uo(this.times, this.values, this.getValueSize(), e);
		}
	};
	Wn.prototype.ValueTypeName = "quaternion", Wn.prototype.InterpolantFactoryMethodSmooth = void 0;
	var ma = class extends Wt {
		constructor(e, t, a) {
			super(e, t, a);
		}
	};
	ma.prototype.ValueTypeName = "string", ma.prototype.ValueBufferType = Array, ma.prototype.DefaultInterpolation = 2300, ma.prototype.InterpolantFactoryMethodLinear = void 0, ma.prototype.InterpolantFactoryMethodSmooth = void 0;
	var fo = class extends Wt {
		constructor(e, t, a, i) {
			super(e, t, a, i);
		}
	};
	fo.prototype.ValueTypeName = "vector";
	const Ei = {
		enabled: !1,
		files: {},
		add: function(e, t) {
			this.enabled !== !1 && (Kn(e) || (this.files[e] = t));
		},
		get: function(e) {
			if (this.enabled !== !1 && !Kn(e)) return this.files[e];
		},
		remove: function(e) {
			delete this.files[e];
		},
		clear: function() {
			this.files = {};
		}
	};
	function Kn(e) {
		try {
			const t = e.slice(e.indexOf(":") + 1);
			return new URL(t).protocol === "blob:";
		} catch {
			return !1;
		}
	}
	var bo = class {
		constructor(e, t, a) {
			const i = this;
			let n = !1, s = 0, r = 0, o;
			const h = [];
			this.onStart = void 0, this.onLoad = e, this.onProgress = t, this.onError = a, this._abortController = null, this.itemStart = function(c) {
				r++, n === !1 && i.onStart !== void 0 && i.onStart(c, s, r), n = !0;
			}, this.itemEnd = function(c) {
				s++, i.onProgress !== void 0 && i.onProgress(c, s, r), s === r && (n = !1, i.onLoad !== void 0 && i.onLoad());
			}, this.itemError = function(c) {
				i.onError !== void 0 && i.onError(c);
			}, this.resolveURL = function(c) {
				return o ? o(c) : c;
			}, this.setURLModifier = function(c) {
				return o = c, this;
			}, this.addHandler = function(c, l) {
				return h.push(c, l), this;
			}, this.removeHandler = function(c) {
				const l = h.indexOf(c);
				return l !== -1 && h.splice(l, 2), this;
			}, this.getHandler = function(c) {
				for (let l = 0, d = h.length; l < d; l += 2) {
					const u = h[l], f = h[l + 1];
					if (u.global && (u.lastIndex = 0), u.test(c)) return f;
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
	const mo = new bo();
	var Oi = class {
		constructor(e) {
			this.manager = e !== void 0 ? e : mo, this.crossOrigin = "anonymous", this.withCredentials = !1, this.path = "", this.resourcePath = "", this.requestHeader = {}, typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe", { detail: this }));
		}
		load() {}
		loadAsync(e, t) {
			const a = this;
			return new Promise(function(i, n) {
				a.load(e, i, t, n);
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
	Oi.DEFAULT_MATERIAL_NAME = "__DEFAULT";
	const We = /* @__PURE__ */ new WeakMap();
	var po = class extends Oi {
		constructor(e) {
			super(e);
		}
		load(e, t, a, i) {
			this.path !== void 0 && (e = this.path + e), e = this.manager.resolveURL(e);
			const n = this, s = Ei.get(`image:${e}`);
			if (s !== void 0) {
				if (s.complete === !0) n.manager.itemStart(e), setTimeout(function() {
					t && t(s), n.manager.itemEnd(e);
				}, 0);
				else {
					let l = We.get(s);
					l === void 0 && (l = [], We.set(s, l)), l.push({
						onLoad: t,
						onError: i
					});
				}
				return s;
			}
			const r = ei("img");
			function o() {
				c(), t && t(this);
				const l = We.get(this) || [];
				for (let d = 0; d < l.length; d++) {
					const u = l[d];
					u.onLoad && u.onLoad(this);
				}
				We.delete(this), n.manager.itemEnd(e);
			}
			function h(l) {
				c(), i && i(l), Ei.remove(`image:${e}`);
				const d = We.get(this) || [];
				for (let u = 0; u < d.length; u++) {
					const f = d[u];
					f.onError && f.onError(l);
				}
				We.delete(this), n.manager.itemError(e), n.manager.itemEnd(e);
			}
			function c() {
				r.removeEventListener("load", o, !1), r.removeEventListener("error", h, !1);
			}
			return r.addEventListener("load", o, !1), r.addEventListener("error", h, !1), e.slice(0, 5) !== "data:" && this.crossOrigin !== void 0 && (r.crossOrigin = this.crossOrigin), Ei.add(`image:${e}`, r), n.manager.itemStart(e), r.src = e, r;
		}
	}, go = class extends Oi {
		constructor(e) {
			super(e);
		}
		load(e, t, a, i) {
			const n = new je(), s = new po(this.manager);
			return s.setCrossOrigin(this.crossOrigin), s.setPath(this.path), s.load(e, function(r) {
				n.image = r, n.needsUpdate = !0, t !== void 0 && t(n);
			}, a, i), n;
		}
	};
	const Fi = "\\[\\]\\.:\\/", yo = new RegExp("[" + Fi + "]", "g"), Ui = "[^" + Fi + "]", xo = "[^" + Fi.replace("\\.", "") + "]", Mo = /((?:WC+[\/:])*)/.source.replace("WC", Ui), wo = /(WCOD+)?/.source.replace("WCOD", xo), Ao = /(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC", Ui), vo = /\.(WC+)(?:\[(.+)\])?/.source.replace("WC", Ui), Io = new RegExp("^" + Mo + wo + Ao + vo + "$"), ko = [
		"material",
		"materials",
		"bones",
		"map"
	];
	var No = class {
		constructor(e, t, a) {
			const i = a || ft.parseTrackName(t);
			this._targetGroup = e, this._bindings = e.subscribe_(t, i);
		}
		getValue(e, t) {
			this.bind();
			const a = this._targetGroup.nCachedObjects_, i = this._bindings[a];
			i !== void 0 && i.getValue(e, t);
		}
		setValue(e, t) {
			const a = this._bindings;
			for (let i = this._targetGroup.nCachedObjects_, n = a.length; i !== n; ++i) a[i].setValue(e, t);
		}
		bind() {
			const e = this._bindings;
			for (let t = this._targetGroup.nCachedObjects_, a = e.length; t !== a; ++t) e[t].bind();
		}
		unbind() {
			const e = this._bindings;
			for (let t = this._targetGroup.nCachedObjects_, a = e.length; t !== a; ++t) e[t].unbind();
		}
	}, ft = class Ze {
		constructor(t, a, i) {
			this.path = a, this.parsedPath = i || Ze.parseTrackName(a), this.node = Ze.findNode(t, this.parsedPath.nodeName), this.rootNode = t, this.getValue = this._getValue_unbound, this.setValue = this._setValue_unbound;
		}
		static create(t, a, i) {
			return t && t.isAnimationObjectGroup ? new Ze.Composite(t, a, i) : new Ze(t, a, i);
		}
		static sanitizeNodeName(t) {
			return t.replace(/\s/g, "_").replace(yo, "");
		}
		static parseTrackName(t) {
			const a = Io.exec(t);
			if (a === null) throw new Error("PropertyBinding: Cannot parse trackName: " + t);
			const i = {
				nodeName: a[2],
				objectName: a[3],
				objectIndex: a[4],
				propertyName: a[5],
				propertyIndex: a[6]
			}, n = i.nodeName && i.nodeName.lastIndexOf(".");
			if (n !== void 0 && n !== -1) {
				const s = i.nodeName.substring(n + 1);
				ko.indexOf(s) !== -1 && (i.nodeName = i.nodeName.substring(0, n), i.objectName = s);
			}
			if (i.propertyName === null || i.propertyName.length === 0) throw new Error("PropertyBinding: can not parse propertyName from trackName: " + t);
			return i;
		}
		static findNode(t, a) {
			if (a === void 0 || a === "" || a === "." || a === -1 || a === t.name || a === t.uuid) return t;
			if (t.skeleton) {
				const i = t.skeleton.getBoneByName(a);
				if (i !== void 0) return i;
			}
			if (t.children) {
				const i = function(s) {
					for (let r = 0; r < s.length; r++) {
						const o = s[r];
						if (o.name === a || o.uuid === a) return o;
						const h = i(o.children);
						if (h) return h;
					}
					return null;
				}, n = i(t.children);
				if (n) return n;
			}
			return null;
		}
		_getValue_unavailable() {}
		_setValue_unavailable() {}
		_getValue_direct(t, a) {
			t[a] = this.targetObject[this.propertyName];
		}
		_getValue_array(t, a) {
			const i = this.resolvedProperty;
			for (let n = 0, s = i.length; n !== s; ++n) t[a++] = i[n];
		}
		_getValue_arrayElement(t, a) {
			t[a] = this.resolvedProperty[this.propertyIndex];
		}
		_getValue_toArray(t, a) {
			this.resolvedProperty.toArray(t, a);
		}
		_setValue_direct(t, a) {
			this.targetObject[this.propertyName] = t[a];
		}
		_setValue_direct_setNeedsUpdate(t, a) {
			this.targetObject[this.propertyName] = t[a], this.targetObject.needsUpdate = !0;
		}
		_setValue_direct_setMatrixWorldNeedsUpdate(t, a) {
			this.targetObject[this.propertyName] = t[a], this.targetObject.matrixWorldNeedsUpdate = !0;
		}
		_setValue_array(t, a) {
			const i = this.resolvedProperty;
			for (let n = 0, s = i.length; n !== s; ++n) i[n] = t[a++];
		}
		_setValue_array_setNeedsUpdate(t, a) {
			const i = this.resolvedProperty;
			for (let n = 0, s = i.length; n !== s; ++n) i[n] = t[a++];
			this.targetObject.needsUpdate = !0;
		}
		_setValue_array_setMatrixWorldNeedsUpdate(t, a) {
			const i = this.resolvedProperty;
			for (let n = 0, s = i.length; n !== s; ++n) i[n] = t[a++];
			this.targetObject.matrixWorldNeedsUpdate = !0;
		}
		_setValue_arrayElement(t, a) {
			this.resolvedProperty[this.propertyIndex] = t[a];
		}
		_setValue_arrayElement_setNeedsUpdate(t, a) {
			this.resolvedProperty[this.propertyIndex] = t[a], this.targetObject.needsUpdate = !0;
		}
		_setValue_arrayElement_setMatrixWorldNeedsUpdate(t, a) {
			this.resolvedProperty[this.propertyIndex] = t[a], this.targetObject.matrixWorldNeedsUpdate = !0;
		}
		_setValue_fromArray(t, a) {
			this.resolvedProperty.fromArray(t, a);
		}
		_setValue_fromArray_setNeedsUpdate(t, a) {
			this.resolvedProperty.fromArray(t, a), this.targetObject.needsUpdate = !0;
		}
		_setValue_fromArray_setMatrixWorldNeedsUpdate(t, a) {
			this.resolvedProperty.fromArray(t, a), this.targetObject.matrixWorldNeedsUpdate = !0;
		}
		_getValue_unbound(t, a) {
			this.bind(), this.getValue(t, a);
		}
		_setValue_unbound(t, a) {
			this.bind(), this.setValue(t, a);
		}
		bind() {
			let t = this.node;
			const a = this.parsedPath, i = a.objectName, n = a.propertyName;
			let s = a.propertyIndex;
			if (t || (t = Ze.findNode(this.rootNode, a.nodeName), this.node = t), this.getValue = this._getValue_unavailable, this.setValue = this._setValue_unavailable, !t) {
				pt("PropertyBinding: No target node found for track: " + this.path + ".");
				return;
			}
			if (i) {
				let c = a.objectIndex;
				switch (i) {
					case "materials":
						if (!t.material) {
							dt("PropertyBinding: Can not bind to material as node does not have a material.", this);
							return;
						}
						if (!t.material.materials) {
							dt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.", this);
							return;
						}
						t = t.material.materials;
						break;
					case "bones":
						if (!t.skeleton) {
							dt("PropertyBinding: Can not bind to bones as node does not have a skeleton.", this);
							return;
						}
						t = t.skeleton.bones;
						for (let l = 0; l < t.length; l++) if (t[l].name === c) {
							c = l;
							break;
						}
						break;
					case "map":
						if ("map" in t) {
							t = t.map;
							break;
						}
						if (!t.material) {
							dt("PropertyBinding: Can not bind to material as node does not have a material.", this);
							return;
						}
						if (!t.material.map) {
							dt("PropertyBinding: Can not bind to material.map as node.material does not have a map.", this);
							return;
						}
						t = t.material.map;
						break;
					default:
						if (t[i] === void 0) {
							dt("PropertyBinding: Can not bind to objectName of node undefined.", this);
							return;
						}
						t = t[i];
				}
				if (c !== void 0) {
					if (t[c] === void 0) {
						dt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.", this, t);
						return;
					}
					t = t[c];
				}
			}
			const r = t[n];
			if (r === void 0) {
				const c = a.nodeName;
				dt("PropertyBinding: Trying to update property for track: " + c + "." + n + " but it wasn't found.", t);
				return;
			}
			let o = this.Versioning.None;
			this.targetObject = t, t.isMaterial === !0 ? o = this.Versioning.NeedsUpdate : t.isObject3D === !0 && (o = this.Versioning.MatrixWorldNeedsUpdate);
			let h = this.BindingType.Direct;
			if (s !== void 0) {
				if (n === "morphTargetInfluences") {
					if (!t.geometry) {
						dt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.", this);
						return;
					}
					if (!t.geometry.morphAttributes) {
						dt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.", this);
						return;
					}
					t.morphTargetDictionary[s] !== void 0 && (s = t.morphTargetDictionary[s]);
				}
				h = this.BindingType.ArrayElement, this.resolvedProperty = r, this.propertyIndex = s;
			} else r.fromArray !== void 0 && r.toArray !== void 0 ? (h = this.BindingType.HasFromToArray, this.resolvedProperty = r) : Array.isArray(r) ? (h = this.BindingType.EntireArray, this.resolvedProperty = r) : this.propertyName = n;
			this.getValue = this.GetterByBindingType[h], this.setValue = this.SetterByBindingTypeAndVersioning[h][o];
		}
		unbind() {
			this.node = null, this.getValue = this._getValue_unbound, this.setValue = this._setValue_unbound;
		}
	};
	ft.Composite = No, ft.prototype.BindingType = {
		Direct: 0,
		EntireArray: 1,
		ArrayElement: 2,
		HasFromToArray: 3
	}, ft.prototype.Versioning = {
		None: 0,
		NeedsUpdate: 1,
		MatrixWorldNeedsUpdate: 2
	}, ft.prototype.GetterByBindingType = [
		ft.prototype._getValue_direct,
		ft.prototype._getValue_array,
		ft.prototype._getValue_arrayElement,
		ft.prototype._getValue_toArray
	], ft.prototype.SetterByBindingTypeAndVersioning = [
		[
			ft.prototype._setValue_direct,
			ft.prototype._setValue_direct_setNeedsUpdate,
			ft.prototype._setValue_direct_setMatrixWorldNeedsUpdate
		],
		[
			ft.prototype._setValue_array,
			ft.prototype._setValue_array_setNeedsUpdate,
			ft.prototype._setValue_array_setMatrixWorldNeedsUpdate
		],
		[
			ft.prototype._setValue_arrayElement,
			ft.prototype._setValue_arrayElement_setNeedsUpdate,
			ft.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate
		],
		[
			ft.prototype._setValue_fromArray,
			ft.prototype._setValue_fromArray_setNeedsUpdate,
			ft.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate
		]
	], typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register", { detail: { revision: "183" } })), typeof window < "u" && (window.__THREE__ ? pt("WARNING: Multiple instances of Three.js being imported.") : window.__THREE__ = "183");
	const So = (e, t) => Math.abs(e[0] - t[0]) < 1e-7 && Math.abs(e[1] - t[1]) < 1e-7 && Math.abs(e[2] - t[2]) < 1e-7;
	function ee(e, t) {
		const a = e.filter((s, r) => !So(s, e[(r + e.length - 1) % e.length]));
		if (a.length < 3) return;
		let i = 0;
		for (let s = 1; s < a.length; s++) {
			const r = a[s], o = a[i];
			(r[0] < o[0] || r[0] === o[0] && (r[1] < o[1] || r[1] === o[1] && r[2] < o[2])) && (i = s);
		}
		const n = a[i];
		for (let s = 1; s + 1 < a.length; s++) {
			const r = a[(i + s) % a.length], o = a[(i + s + 1) % a.length], h = r[0] - n[0], c = r[1] - n[1], l = r[2] - n[2], d = o[0] - n[0], u = o[1] - n[1], f = o[2] - n[2];
			(c * f - l * u) ** 2 + (l * d - h * f) ** 2 + (h * u - c * d) ** 2 > 1e-16 && t.push(...n, ...r, ...o);
		}
	}
	function Pi(e, t) {
		const a = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
		let n = 0;
		const s = (o) => {
			const h = Math.round(e[o] * 1e6), c = Math.round(e[o + 1] * 1e6), l = Math.round(e[o + 2] * 1e6);
			let d = i.get(h);
			d || (d = /* @__PURE__ */ new Map(), i.set(h, d));
			let u = d.get(c);
			u || (u = /* @__PURE__ */ new Map(), d.set(c, u));
			let f = u.get(l);
			return f === void 0 && (f = n++, u.set(l, f)), f;
		};
		for (let o = 0; o + 8 < e.length; o += 9) {
			let h = s(o), c = s(o + 3), l = s(o + 6), d = 1;
			if (h === c || c === l || h === l) continue;
			if (h > c) {
				const b = h;
				h = c, c = b, d = -d;
			}
			if (c > l) {
				const b = c;
				c = l, l = b, d = -d;
			}
			if (h > c) {
				const b = h;
				h = c, c = b, d = -d;
			}
			const u = `${t?.(o) ?? ""}|${h},${c},${l}`, f = a.get(u);
			f ? f.orientation !== d && (f.internal = !0) : a.set(u, {
				offset: o,
				orientation: d,
				internal: !1
			});
		}
		const r = [];
		for (const o of a.values()) o.internal || r.push(o.offset);
		return {
			offsets: r,
			removedTriangleCount: e.length / 9 - r.length
		};
	}
	function zo(e) {
		return (e.logicalCellId ? `${e.logicalCellId}:${e.y}` : `${e.x}:${e.y}:${e.z}`) + (e.minimumY === void 0 ? "" : `:${e.minimumY}:${e.maximumY}`);
	}
	function Yn(e, t, a = !1) {
		const i = /* @__PURE__ */ new Map();
		for (const n of e) {
			const s = a ? "lod2_exterior_wall" : n.materialBlockTypeId || t, r = i.get(s) ?? [];
			r.push(n), i.set(s, r);
		}
		return i;
	}
	function qn(e, t, a = 1) {
		const i = [...new Map(e.map((b) => [zo(b), b])).values()], n = [], s = [], r = [], o = [], h = [], c = (b) => {
			const p = n[b], M = n[b + 1], x = n[b + 2], m = n[b + 3] - p, g = n[b + 4] - M, y = n[b + 5] - x, w = n[b + 6] - p, A = n[b + 7] - M, k = n[b + 8] - x, z = Math.abs(g * k - y * A), T = Math.abs(y * w - m * k), C = Math.abs(m * A - g * w), R = T >= Math.max(z, C), B = R ? 0 : z > C ? 2 : 0, j = R ? 2 : 1;
			for (let I = b; I < b + 9; I += 3) s.push(n[I] * a, n[I + 1] * a, n[I + 2] * a), r.push(n[I + B] * a, n[I + j] * a);
		};
		for (const b of i) {
			const p = n.length / 9, M = b.minimumY ?? b.y, x = b.maximumY ?? b.y + 1;
			for (const [m, g] of (b.footprintPolygons ?? [[
				[b.x, b.z],
				[b.x + 1, b.z],
				[b.x + 1, b.z + 1],
				[b.x, b.z + 1]
			]]).entries()) {
				const y = g.map((A, k) => ({
					point: A,
					bottom: b.minimumHeights?.[m]?.[k] ?? M,
					top: b.maximumHeights?.[m]?.[k] ?? x
				}));
				if (y.length > 1 && Math.hypot(y[0].point[0] - y.at(-1).point[0], y[0].point[1] - y.at(-1).point[1]) < 1e-8 && y.pop(), y.length < 3) continue;
				y.reduce((A, k, z) => {
					const T = k.point, C = y[(z + 1) % y.length].point;
					return A + T[0] * C[1] - C[0] * T[1];
				}, 0) < 0 && y.reverse();
				const w = (A, k) => [
					y[A].point[0],
					y[A][k],
					y[A].point[1]
				];
				ee(y.map((A, k) => w(k, "top")).reverse(), n), ee(y.map((A, k) => w(k, "bottom")), n);
				for (let A = 0; A < y.length; A += 1) {
					const k = (A + 1) % y.length;
					ee([
						w(A, "bottom"),
						w(A, "top"),
						w(k, "top"),
						w(k, "bottom")
					], n);
				}
			}
			h.push({
				firstTriangle: p,
				endTriangle: n.length / 9,
				cell: b
			});
		}
		const l = Pi(n);
		let d = 0;
		for (const b of l.offsets) {
			for (; h[d].endTriangle <= b / 9;) d++;
			const p = h[d].cell, M = s.length / 9;
			c(b);
			const x = o.at(-1);
			x?.cell === p ? x.endTriangle = s.length / 9 : o.push({
				firstTriangle: M,
				endTriangle: s.length / 9,
				cell: p
			});
		}
		if (!s.length) return null;
		const u = new At();
		u.setAttribute("position", new ot(s, 3)), u.setAttribute("uv", new ot(r, 2)), u.computeVertexNormals(), u.computeBoundingSphere();
		const f = new Jt(u, t);
		return f.userData.constructionCellRanges = o, f.userData.constructionCellCount = i.length, f.userData.removedInteriorTriangleCount = l.removedTriangleCount, f.castShadow = !0, f.receiveShadow = !0, f;
	}
	function Gn(e) {
		const t = /* @__PURE__ */ new Map();
		for (const i of e) {
			if (!i.userData.constructionCellRanges || i.geometry.index) continue;
			const n = i.userData.semanticObjectRef?.metadata, s = n?.generatedFromAreaId ?? n?.lod2BuildingId;
			if (typeof s != "string" || !s) continue;
			const r = t.get(s) ?? [];
			r.push(i), t.set(s, r);
		}
		let a = 0;
		for (const i of t.values()) {
			if (i.length < 2) continue;
			const n = [], s = [];
			for (const h of i) {
				const c = h.geometry.getAttribute("position"), l = n.length;
				for (let d = 0; d < c.count; d++) n.push(c.getX(d), c.getY(d), c.getZ(d));
				s.push({
					mesh: h,
					start: l,
					end: n.length
				});
			}
			const r = Pi(n);
			a += r.removedTriangleCount;
			let o = 0;
			for (const { mesh: h, start: c, end: l } of s) {
				const d = [];
				for (; o < r.offsets.length && r.offsets[o] < l;) d.push(r.offsets[o++] - c);
				if (d.length * 9 === l - c) continue;
				const u = h.userData.constructionCellRanges, f = [];
				let b = 0;
				for (const [p, M] of d.entries()) {
					for (; u[b].endTriangle <= M / 9;) b++;
					const x = u[b].cell, m = f.at(-1);
					m?.cell === x ? m.endTriangle = p + 1 : f.push({
						firstTriangle: p,
						endTriangle: p + 1,
						cell: x
					});
				}
				for (const [p, M] of Object.entries(h.geometry.attributes)) {
					const x = M, m = new Float32Array(d.length * 3 * x.itemSize);
					let g = 0;
					for (const y of d) for (let w = 0; w < 3; w++) for (let A = 0; A < x.itemSize; A++) m[g++] = x.array[(y / 3 + w) * x.itemSize + A];
					h.geometry.setAttribute(p, new ot(m, x.itemSize, x.normalized));
				}
				h.geometry.computeBoundingBox(), h.geometry.computeBoundingSphere(), h.userData.constructionCellRanges = f, h.userData.removedObjectInterfaceTriangleCount = (l - c) / 9 - d.length;
			}
		}
		return a;
	}
	function Zn(e, t) {
		if (!Array.isArray(e)) return [];
		const a = new Set(t.map((i) => `${i.x}:${i.y}:${i.z}`));
		return e.filter((i) => i && typeof i == "object" && [
			i.x,
			i.y,
			i.z
		].every(Number.isSafeInteger) && a.has(`${i.x}:${i.y}:${i.z}`) && Array.isArray(i.footprintPolygons) && i.footprintPolygons.every((n) => Array.isArray(n) && n.length >= 3 && n.every((s) => Array.isArray(s) && s.length === 2 && s.every(Number.isFinite))) && [i.minimumHeights, i.maximumHeights].every((n) => n === void 0 || Array.isArray(n) && n.length === i.footprintPolygons.length && n.every((s, r) => Array.isArray(s) && s.length === i.footprintPolygons[r].length && s.every(Number.isFinite))));
	}
	function $n(e) {
		if (!e.length) return [];
		const t = new ki(), a = [];
		try {
			for (const i of e) {
				const n = qn(i.cells, t, i.scale);
				n && (n.userData.semanticObjectRef = { metadata: { generatedFromAreaId: i.interfaceKey } }, a.push({
					group: i,
					mesh: n
				}));
			}
			return Gn(a.map(({ mesh: i }) => i)), a.map(({ group: i, mesh: n }) => {
				const s = n.geometry;
				s.computeBoundingBox();
				const r = s.boundingBox, o = s.boundingSphere, h = new Map(i.cells.map((d, u) => [d, u])), c = n.userData.constructionCellRanges, l = new Uint32Array(c.length * 3);
				return c.forEach((d, u) => {
					l.set([
						d.firstTriangle,
						d.endTriangle,
						h.get(d.cell)
					], u * 3);
				}), {
					id: i.id,
					positions: s.getAttribute("position").array,
					normals: s.getAttribute("normal").array,
					uvs: s.getAttribute("uv").array,
					ranges: l,
					cellCount: n.userData.constructionCellCount,
					removedInteriorTriangleCount: n.userData.removedInteriorTriangleCount ?? 0,
					removedObjectInterfaceTriangleCount: n.userData.removedObjectInterfaceTriangleCount ?? 0,
					bounds: [
						r.min.x,
						r.min.y,
						r.min.z,
						r.max.x,
						r.max.y,
						r.max.z
					],
					sphere: [
						o.center.x,
						o.center.y,
						o.center.z,
						o.radius
					]
				};
			});
		} finally {
			for (const { mesh: i } of a) i.geometry.dispose();
			t.dispose();
		}
	}
	function jo(e) {
		return e.flatMap((t) => [
			t.positions.buffer,
			t.normals.buffer,
			t.uvs.buffer,
			t.ranges.buffer
		]);
	}
	function Hi(e) {
		return String(e ?? "").trim().toLowerCase();
	}
	function Qn(e) {
		return Hi(e.objectKind) === "vplib_parametric" || Hi(e.objectKind) === "library_object" && Hi(e.metadata.schemaVersion) === "vectoplan-vplib-parametric.v1";
	}
	function Co(e, t) {
		const a = [];
		for (const i of t) {
			if (i.metadata.renderProfile !== "construction-grid" || i.objectTypeId === "building_roof" || Qn(i)) continue;
			const n = Zn(i.metadata.constructionCells, i.occupiedCells).filter((s) => Math.floor(s.x / e.chunkSize) === e.chunkX && Math.floor(s.y / e.chunkSize) === e.chunkY && Math.floor(s.z / e.chunkSize) === e.chunkZ);
			for (const [s, r] of Yn(n, i.fillBlockTypeId, !!i.metadata.lod2BuildingId)) {
				const o = i.metadata.generatedFromAreaId ?? i.metadata.lod2BuildingId;
				a.push({
					ref: i,
					blockTypeId: s,
					request: {
						id: a.length,
						cells: r,
						scale: e.cellSize,
						interfaceKey: typeof o == "string" && o ? o : null
					}
				});
			}
		}
		return a;
	}
	function To(e, t, a) {
		const i = new At();
		i.setAttribute("position", new Rt(e.positions, 3)), i.setAttribute("normal", new Rt(e.normals, 3)), i.setAttribute("uv", new Rt(e.uvs, 2)), i.boundingBox = new $t(new S(...e.bounds.slice(0, 3)), new S(...e.bounds.slice(3, 6))), i.boundingSphere = new Ue(new S(...e.sphere.slice(0, 3)), e.sphere[3]);
		const n = [];
		for (let r = 0; r < e.ranges.length; r += 3) n.push({
			firstTriangle: e.ranges[r],
			endTriangle: e.ranges[r + 1],
			cell: t.request.cells[e.ranges[r + 2]]
		});
		const s = new Jt(i, a);
		return s.name = `construction:${t.ref.objectInstanceId}:${t.blockTypeId}`, Object.assign(s.userData, {
			semanticObjectRef: t.ref,
			objectInstanceId: t.ref.objectInstanceId,
			constructionGrid: !0,
			constructionCells: t.request.cells,
			constructionCellRanges: n,
			constructionCellCount: e.cellCount,
			removedInteriorTriangleCount: e.removedInteriorTriangleCount,
			removedObjectInterfaceTriangleCount: e.removedObjectInterfaceTriangleCount,
			constructionMeshingThread: "worker"
		}), s.castShadow = !0, s.receiveShadow = !0, s;
	}
	const Vi = /* @__PURE__ */ new WeakMap();
	function Di(e) {
		if (!e || typeof e != "object") return [];
		const t = e, a = String(t.input_fingerprint ?? t.calculation_id ?? "");
		if (a && Vi.get(e)?.key === a) return Vi.get(e).triangles;
		const i = [], n = /* @__PURE__ */ new Set();
		for (const s of (t.geometry?.faces ?? []).slice(0, 8192)) {
			const r = (s?.polygon_3d_mm ?? []).map((o) => Array.isArray(o) && o.length >= 3 && o.every(Number.isFinite) ? [
				o[0] / 1e3,
				o[2] / 1e3,
				o[1] / 1e3
			] : null).filter(Boolean);
			for (let o = 1; o < r.length - 1; o++) {
				const h = [
					r[0],
					r[o],
					r[o + 1]
				], c = h.map((l) => l.map((d) => d.toFixed(6)).join(":")).sort().join("|");
				n.has(c) || (n.add(c), i.push(h));
			}
		}
		return a && Vi.set(e, {
			key: a,
			triangles: i
		}), i;
	}
	const Bo = "lod2SourceCellIndex", _o = "lod2BuildingIndex";
	function Ya(e, t) {
		const a = [];
		for (let i = 0; i < e.length; i++) {
			const n = e[i], s = e[(i + 1) % e.length], r = t(n), o = t(s);
			if (r >= -1e-9 && a.push(n), r >= 0 != o >= 0) {
				const h = r / (r - o);
				a.push([
					n[0] + (s[0] - n[0]) * h,
					n[1] + (s[1] - n[1]) * h,
					n[2] + (s[2] - n[2]) * h
				]);
			}
		}
		return a;
	}
	function Xi(e) {
		return Math.abs(e.reduce((t, a, i) => {
			const n = e[(i + 1) % e.length];
			return t + a[0] * n[2] - n[0] * a[2];
		}, 0)) / 2;
	}
	function ts(e, t, a, i) {
		if (e.length < 3 || Xi(e) < 1e-9) return;
		const n = [...e];
		n.reduce((r, o, h) => {
			const c = n[(h + 1) % n.length];
			return r + o[0] * c[2] - c[0] * o[2];
		}, 0) > 0 && n.reverse();
		const s = n.map(([r, , o]) => [
			r,
			t,
			o
		]);
		ee(n, a), ee([...s].reverse(), a);
		for (let r = 0; r < n.length; r++) {
			if (i && !i.includes(r)) continue;
			const o = (r + 1) % n.length;
			ee([
				s[r],
				s[o],
				n[o],
				n[r]
			], a);
		}
	}
	function Ro(e, t, a) {
		if (e.length !== 4 || t.length !== 4 || Xi(e) < 1e-9) return;
		const i = [...e], n = [...t];
		i.reduce((s, r, o) => {
			const h = i[(o + 1) % i.length];
			return s + r[0] * h[2] - h[0] * r[2];
		}, 0) > 0 && (i.reverse(), n.reverse()), ee(i, a), ee([...n].reverse(), a);
		for (let s = 0; s < 4; s++) {
			const r = (s + 1) % 4;
			ee([
				n[s],
				n[r],
				i[r],
				i[s]
			], a);
		}
	}
	const ct = .005, es = .005, xe = (e) => e && typeof e == "object" && !Array.isArray(e) ? e : {}, as = (e, t) => [e, t].map((a) => `${a[0].toFixed(4)}:${a[1].toFixed(4)}`).sort().join("|"), is = (e, t) => {
		const [a, i, n] = t.map((c) => [c[0], c[2]]), s = (c, l, d) => (c[0] - d[0]) * (l[1] - d[1]) - (l[0] - d[0]) * (c[1] - d[1]), r = s(e, a, i), o = s(e, i, n), h = s(e, n, a);
		return !((r < -1e-7 || o < -1e-7 || h < -1e-7) && (r > 1e-7 || o > 1e-7 || h > 1e-7));
	};
	function Eo(e, t) {
		const a = [];
		for (const [i, n, s] of t) {
			const r = (n[2] - s[2]) * (i[0] - s[0]) + (s[0] - n[0]) * (i[2] - s[2]);
			if (Math.abs(r) < 1e-12) continue;
			const o = ((n[2] - s[2]) * (e[0] - s[0]) + (s[0] - n[0]) * (e[1] - s[2])) / r, h = ((s[2] - i[2]) * (e[0] - s[0]) + (i[0] - s[0]) * (e[1] - s[2])) / r, c = 1 - o - h;
			o < -1e-6 || h < -1e-6 || c < -1e-6 || a.push(o * i[1] + h * n[1] + c * s[1]);
		}
		return a;
	}
	function Oo(e, t, a) {
		const i = t[0] - e[0], n = t[1] - e[1], s = Math.hypot(i, n), r = [], o = (h, c, l, d) => h * d - c * l;
		for (const h of a) for (let c = 0; c < 3; c++) {
			const l = h[c], d = h[(c + 1) % 3], u = d[0] - l[0], f = d[2] - l[2], b = o(i, n, u, f);
			if (Math.abs(b) < 1e-10) continue;
			const p = l[0] - e[0], M = l[2] - e[1], x = o(p, M, u, f) / b, m = o(p, M, i, n) / b;
			if (x < -1e-7 || x > 1.0000001 || m < -1e-7 || m > 1.0000001) continue;
			const g = Math.max(0, Math.min(s, x * s));
			r.push(g, Math.max(0, g - .001), Math.min(s, g + .001));
		}
		return r;
	}
	function Fo(e) {
		const t = [];
		for (const a of e) {
			for (; t.length >= 2;) {
				const i = t[t.length - 2], n = t[t.length - 1], s = a[0] - i[0], r = Math.abs(s) < 1e-10 ? i[1] : i[1] + (a[1] - i[1]) * (n[0] - i[0]) / s;
				if (Math.abs(r - n[1]) > 1e-5) break;
				t.pop();
			}
			t.push(a);
		}
		return t;
	}
	function Uo(e, t) {
		const a = (e.end[0] - e.start[0]) / e.length, i = (e.end[1] - e.start[1]) / e.length, n = [
			0,
			e.length,
			...e.topProfile.map((s) => s[0]),
			...Oo(e.start, e.end, t)
		];
		for (let s = 0; s <= e.divisions; s++) n.push(e.length * s / e.divisions);
		return Fo([...new Set(n.map((s) => Math.max(0, Math.min(e.length, s))).map((s) => Math.round(s * 1e6) / 1e6))].sort((s, r) => s - r).map((s) => {
			const r = e.start[0] + a * s, o = e.start[1] + i * s, h = qa(e.topProfile, s, e.length, e.maximumY), c = qa(e.bottomProfile, s, e.length, e.minimumY);
			return [s, ([
				.08,
				.02,
				0
			].map((l) => Eo([r + e.inward[0] * l, o + e.inward[1] * l], t).filter((d) => d > c + ct)).find((l) => l.length) ?? []).sort((l, d) => Math.abs(l - h) - Math.abs(d - h))[0] ?? h];
		}));
	}
	function Po(e, t, a, i) {
		const n = t[0] - e[0], s = t[1] - e[1];
		let r = 0, o = 1;
		const h = (c, l, d, u) => {
			if (Math.abs(l) < 1e-12) return c >= d - 1e-8 && c <= u + 1e-8;
			let f = (d - c) / l, b = (u - c) / l;
			return f > b && ([f, b] = [b, f]), r = Math.max(r, f), o = Math.min(o, b), r <= o + 1e-9;
		};
		return h(e[0], n, a, a + 1) && h(e[1], s, i, i + 1) ? [r, o] : null;
	}
	function Me(e, t) {
		return qa(e.topProfile, t, e.length, e.maximumY);
	}
	function qa(e, t, a, i) {
		if (!e.length) return i;
		const n = Math.max(0, Math.min(a, t));
		if (n <= e[0][0]) return e[0][1];
		for (let s = 1; s < e.length; s++) {
			const r = e[s - 1], o = e[s];
			if (n > o[0] + 1e-8) continue;
			const h = o[0] - r[0];
			if (h <= 1e-9) return Math.max(r[1], o[1]);
			const c = (n - r[0]) / h;
			return r[1] + (o[1] - r[1]) * c;
		}
		return e.at(-1)[1];
	}
	function we(e, t) {
		return qa(e.bottomProfile, t, e.length, e.minimumY);
	}
	function ns(e, t) {
		const a = t * e.columnWidth, i = (t + 1) * e.columnWidth, n = [...e.topProfile, ...e.bottomProfile].map((s) => s[0]).filter((s) => s > a + 1e-8 && s < i - 1e-8);
		return [...new Set([
			a,
			i,
			...n
		])].sort((s, r) => s - r);
	}
	function Ji(e, t, a) {
		const i = ns(e, t), n = [];
		for (let s = 0; s + 1 < i.length; s++) {
			let r = i[s], o = i[s + 1];
			const h = Me(e, r), c = Me(e, o);
			if (h <= a + ct && c <= a + ct) continue;
			if (h <= a + ct) {
				const p = (a + ct - h) / (c - h);
				r = r + (o - r) * Math.max(0, Math.min(1, p));
			} else if (c <= a + ct) {
				const p = (h - a - ct) / (h - c);
				o = r + (o - r) * Math.max(0, Math.min(1, p));
			}
			const l = we(e, r), d = we(e, o);
			if (l >= a + 1 - ct && d >= a + 1 - ct) continue;
			if (l >= a + 1 - ct) {
				const p = (l - (a + 1 - ct)) / (l - d);
				r = r + (o - r) * Math.max(0, Math.min(1, p));
			} else if (d >= a + 1 - ct) {
				const p = (a + 1 - ct - l) / (d - l);
				o = r + (o - r) * Math.max(0, Math.min(1, p));
			}
			const u = Me(e, r) - we(e, r), f = Me(e, o) - we(e, o);
			if (u <= ct && f <= ct) continue;
			if (u <= ct) {
				const p = (ct - u) / (f - u);
				r = r + (o - r) * Math.max(0, Math.min(1, p));
			} else if (f <= ct) {
				const p = (u - ct) / (u - f);
				o = r + (o - r) * Math.max(0, Math.min(1, p));
			}
			if (o - r <= es) continue;
			const b = n.at(-1);
			b && r - b[1] <= 1e-7 ? b[1] = o : n.push([r, o]);
		}
		return n;
	}
	function Li(e, t) {
		let a = t[0];
		for (let n = 1; n < t.length; n++) {
			const s = t[n], r = s[1] - s[0] - (a[1] - a[0]);
			(r > 0 || r === 0 && s[0] < a[0]) && (a = s);
		}
		const i = (a[0] + a[1]) / 2;
		return [Math.floor(e.start[0] + (e.end[0] - e.start[0]) / e.length * i + 1e-7), Math.floor(e.start[1] + (e.end[1] - e.start[1]) / e.length * i + 1e-7)];
	}
	function Ho(e) {
		const t = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Map();
		e.forEach((s, r) => {
			const o = xe(s), h = "calculation" in o ? o.calculation : s, c = String(o.buildingId ?? xe(xe(h).metadata).lod2BuildingId ?? `roof-${r}`);
			o.repairFacadeRoofSeams === !0 && a.add(c), t.set(c, [...t.get(c) ?? [], ...Di(h)]);
			const l = i.get(c) ?? /* @__PURE__ */ new Map();
			for (const d of Array.isArray(o.facadeSegments) ? o.facadeSegments : []) {
				const u = xe(d), f = u.start, b = u.end;
				if (!Array.isArray(f) || !Array.isArray(b)) continue;
				const p = [Number(f[0]), Number(f[1])], M = [Number(b[0]), Number(b[1])], x = Number(u.minimumY), m = Number(u.maximumY);
				if (![
					...p,
					...M,
					x,
					m
				].every(Number.isFinite) || m <= x) continue;
				const g = as(p, M), y = l.get(g), w = Math.hypot(M[0] - p[0], M[1] - p[1]), A = (Array.isArray(u.topProfile) ? u.topProfile : []).map((B) => Array.isArray(B) ? [Number(B[0]), Number(B[1])] : null).filter((B) => B !== null && B.every(Number.isFinite)).filter(([B]) => B >= -.01 && B <= w + .01).sort((B, j) => B[0] - j[0]), k = A.length >= 2 ? A : [[0, m], [w, m]], z = (Array.isArray(u.bottomProfile) ? u.bottomProfile : []).map((B) => Array.isArray(B) ? [Number(B[0]), Number(B[1])] : null).filter((B) => B !== null && B.every(Number.isFinite)).filter(([B]) => B >= -.01 && B <= w + .01).sort((B, j) => B[0] - j[0]), T = z.length >= 2 ? z : [[0, x], [w, x]], C = String(u.facadeRole ?? "exterior"), R = C === "connector" || C === "source" ? C : "exterior";
				l.set(g, {
					start: y?.start ?? p,
					end: y?.end ?? M,
					minimumY: Math.min(y?.minimumY ?? x, x),
					maximumY: Math.max(y?.maximumY ?? m, m),
					topProfile: y?.topProfile.length ? y.topProfile : k,
					bottomProfile: y?.bottomProfile.length ? y.bottomProfile : T,
					facadeRole: y?.facadeRole === "exterior" || R === "exterior" ? "exterior" : y?.facadeRole ?? R
				});
			}
			i.set(c, l);
		});
		const n = [];
		for (const [s, r] of t) {
			const o = i.get(s), h = /* @__PURE__ */ new Map();
			if (!o?.size) for (const l of r) for (let d = 0; d < 3; d++) {
				const u = l[d], f = l[(d + 1) % 3], b = [u[0], u[2]], p = [f[0], f[2]];
				if (Math.hypot(p[0] - b[0], p[1] - b[1]) < 1e-5) continue;
				const M = as(b, p), x = h.get(M);
				h.set(M, {
					start: x?.start ?? b,
					end: x?.end ?? p,
					count: (x?.count ?? 0) + 1
				});
			}
			const c = o?.size ? [...o.entries()].map(([l, d]) => [l, {
				...d,
				count: 1
			}]) : [...h.entries()];
			for (const [l, d] of c) {
				if (d.count !== 1) continue;
				const u = d.end[0] - d.start[0], f = d.end[1] - d.start[1], b = Math.hypot(u, f);
				if (b < .05) continue;
				const p = [(d.start[0] + d.end[0]) / 2, (d.start[1] + d.end[1]) / 2];
				let M = [-f / b, u / b];
				const x = [p[0] + M[0] * .04, p[1] + M[1] * .04], m = [p[0] - M[0] * .04, p[1] - M[1] * .04], g = r.some((C) => is(x, C)), y = r.some((C) => is(m, C));
				!g && y && (M = [-M[0], -M[1]]);
				const w = Math.max(1, Math.round(b)), A = "minimumY" in d ? d.minimumY : Number.NEGATIVE_INFINITY;
				let k = "maximumY" in d ? d.maximumY : Number.POSITIVE_INFINITY;
				const z = "bottomProfile" in d ? d.bottomProfile : [[0, Number.NEGATIVE_INFINITY], [b, Number.NEGATIVE_INFINITY]];
				let T = "topProfile" in d ? d.topProfile : [[0, Number.POSITIVE_INFINITY], [b, Number.POSITIVE_INFINITY]];
				o?.size && a.has(s) && (T = Uo({
					start: d.start,
					end: d.end,
					length: b,
					divisions: w,
					inward: M,
					minimumY: A,
					maximumY: k,
					topProfile: T,
					bottomProfile: z
				}, r), k = Math.max(...T.map((C) => C[1]))), n.push({
					buildingId: s,
					edgeKey: l,
					start: d.start,
					end: d.end,
					inward: M,
					length: b,
					divisions: w,
					columnWidth: b / w,
					minimumY: A,
					maximumY: k,
					topProfile: T,
					bottomProfile: z,
					facadeRole: "facadeRole" in d ? d.facadeRole : "source",
					exactFacade: !!o?.size
				});
			}
		}
		return n;
	}
	function Vo(e, t, a) {
		const i = e.paletteByBlockTypeId.get("lod2_exterior_wall")?.cellValue, n = (I) => ({
			chunk: I,
			geometry: null,
			cappedCellIndices: [],
			alignedCellIndices: [],
			renderedBodyKeys: [],
			delegatedBodyKeys: [],
			discardedBodyKeys: [],
			unrepresentedCellIndices: []
		});
		if (!i) return n(e);
		const s = t.map((I, v) => {
			const N = xe(I), _ = "calculation" in N ? N.calculation : I;
			return {
				buildingId: String(N.buildingId ?? xe(xe(_).metadata).lod2BuildingId ?? `roof-${v}`),
				calculation: _,
				triangles: Di(_)
			};
		}).flatMap((I) => I.triangles).filter((I) => Math.max(...I.map((v) => v[0])) >= e.chunkX * e.chunkSize && Math.min(...I.map((v) => v[0])) <= (e.chunkX + 1) * e.chunkSize && Math.max(...I.map((v) => v[2])) >= e.chunkZ * e.chunkSize && Math.min(...I.map((v) => v[2])) <= (e.chunkZ + 1) * e.chunkSize);
		if (!s.length) return n(e);
		const r = [...e.cells], o = [], h = [], c = [], l = [], d = [], u = [], f = [], b = (I, v, N = "") => {
			const _ = (c.length - I) / 3;
			let U = u.indexOf(N);
			U < 0 && (U = u.length, u.push(N));
			for (let O = 0; O < _; O++) d.push(v), f.push(U);
		}, p = e.chunkSize, M = Ho(t), x = /* @__PURE__ */ new Map(), m = /* @__PURE__ */ new Map(), g = /* @__PURE__ */ new Set(), y = (I, v, N) => {
			const _ = `${I}:${v}:${N}`, U = m.get(_);
			if (U !== void 0) return U;
			const O = /* @__PURE__ */ new Map();
			for (const H of M) {
				if (!H.exactFacade || v + 1 <= H.minimumY + 1e-7 || v >= H.maximumY - 1e-7) continue;
				const D = Po(H.start, H.end, I, N);
				if (!D || (g.add(_), D[1] - D[0] <= 1e-8)) continue;
				const K = Math.max(0, Math.min(H.divisions - 1, Math.floor((D[0] * H.length + 1e-8) / H.columnWidth))), q = Math.max(K, Math.min(H.divisions - 1, Math.floor((D[1] * H.length - 1e-8) / H.columnWidth)));
				for (let Z = K; Z <= q; Z++) {
					const st = Ji(H, Z, v);
					if (!st.length) continue;
					const [X, Y] = Li(H, st);
					X !== I || Y !== N || O.set(`${H.buildingId}:${H.edgeKey}:${Z}`, {
						edge: H,
						column: Z
					});
				}
			}
			const F = [...O.values()];
			return m.set(_, F), F;
		}, w = (I, v, N, _, U = !1) => {
			const O = `${I.buildingId}:${I.edgeKey}:${v}:${N}`, F = x.get(O);
			if (F && F !== "discarded" && !(U && F === "delegated")) return F;
			const H = [(I.end[0] - I.start[0]) / I.length, (I.end[1] - I.start[1]) / I.length], D = (E, P, V) => [
				I.start[0] + H[0] * E + I.inward[0] * P,
				V,
				I.start[1] + H[1] * E + I.inward[1] * P
			], K = Ji(I, v, N);
			if (!K.length) return x.set(O, "discarded"), "discarded";
			const [q, Z] = Li(I, K), st = [
				Math.floor(q / p),
				Math.floor(N / p),
				Math.floor(Z / p)
			];
			if (st[0] !== e.chunkX || st[1] !== e.chunkY || st[2] !== e.chunkZ) return x.set(O, "delegated"), "delegated";
			const X = c.length;
			let Y = !0;
			const et = ns(I, v), at = [];
			for (let E = 0; E + 1 < et.length; E++) {
				const P = et[E], V = et[E + 1];
				for (const W of [Me, we]) for (const J of [N, N + 1]) {
					const $ = W(I, P) - J, G = W(I, V) - J;
					$ * G >= 0 || Math.abs($ - G) <= 1e-10 || at.push(P + (V - P) * $ / ($ - G));
				}
			}
			const Q = [...new Set([
				...et,
				...K.flat(),
				...at
			])].sort((E, P) => E - P);
			for (let E = 0; E + 1 < Q.length; E++) {
				const P = Q[E], V = Q[E + 1];
				if (V - P <= es) continue;
				const W = Me(I, P), J = Me(I, V), $ = we(I, P), G = we(I, V), it = Math.min(N + 1, W), nt = Math.min(N + 1, J), lt = Math.max(N, $), yt = Math.max(N, G);
				(it < N + 1 - 1e-8 || nt < N + 1 - 1e-8 || lt > N + 1e-8 || yt > N + 1e-8) && (Y = !1);
				let Bt = P, bt = V;
				const ie = it - lt, ve = nt - yt;
				if (ie <= ct && ve <= ct) continue;
				ie <= ct ? Bt = P + (V - P) * Math.max(0, Math.min(1, (ct - ie) / (ve - ie))) : ve <= ct && (bt = P + (V - P) * Math.max(0, Math.min(1, (ie - ct) / (ie - ve))));
				const Ie = (xa) => it + (nt - it) * (xa - P) / (V - P), qe = (xa) => lt + (yt - lt) * (xa - P) / (V - P);
				Ro([
					D(Bt, 0, Ie(Bt)),
					D(bt, 0, Ie(bt)),
					D(bt, 1, Ie(bt)),
					D(Bt, 1, Ie(Bt))
				], [
					D(Bt, 0, qe(Bt)),
					D(bt, 0, qe(bt)),
					D(bt, 1, qe(bt)),
					D(Bt, 1, qe(Bt))
				], c);
			}
			b(X, _, I.buildingId);
			const ht = c.length > X ? Y ? "aligned" : "capped" : "discarded";
			return x.set(O, ht), ht;
		};
		for (let I = 0; I < r.length; I++) {
			if (r[I] !== i) continue;
			const v = I % p, N = Math.floor(I / p) % p, _ = Math.floor(I / (p * p)), U = e.chunkX * p + v, O = e.chunkY * p + N, F = e.chunkZ * p + _, H = y(U, O, F);
			if (!H.length) {
				g.has(`${U}:${O}:${F}`) && (r[I] = 0, o.push(I));
				continue;
			}
			r[I] = 0;
			let D = "discarded", K = !1;
			for (const q of H) {
				const Z = w(q.edge, q.column, O, I);
				Z === "discarded" && (K = !0), (Z === "capped" || D === "discarded") && (D = Z);
			}
			D === "discarded" && K && l.push(I), D === "aligned" ? h.push(I) : o.push(I);
		}
		for (const I of M.filter((v) => v.exactFacade)) for (let v = 0; v < I.divisions; v++) {
			const N = Math.max(Math.floor(I.minimumY), e.chunkY * p), _ = Math.min(Math.ceil(I.maximumY), (e.chunkY + 1) * p);
			for (let U = N; U < _; U++) {
				const O = `${I.buildingId}:${I.edgeKey}:${v}:${U}`;
				if (["aligned", "capped"].includes(x.get(O) ?? "")) continue;
				const F = Ji(I, v, U);
				if (!F.length) continue;
				const [H, D] = Li(I, F);
				if (Math.floor(H / p) !== e.chunkX || Math.floor(U / p) !== e.chunkY || Math.floor(D / p) !== e.chunkZ) continue;
				const K = H - e.chunkX * p + (U - e.chunkY * p) * p + (D - e.chunkZ * p) * p * p;
				e.cells[K] === i && w(I, v, U, K, !0);
			}
		}
		const A = /* @__PURE__ */ new Map();
		for (let I = 0; I < r.length; I++) {
			if (r[I] !== i) continue;
			const v = I % p, N = Math.floor(I / p) % p, _ = Math.floor(I / (p * p)), U = e.chunkX * p + v, O = e.chunkY * p + N, F = e.chunkZ * p + _, H = N < p - 1 ? Number(e.cells[I + p]) > 0 : a?.(U, O + 1, F) ?? !1, D = v + p * _;
			let K = A.get(D);
			if (!K) {
				K = [];
				for (const X of s) {
					if (Math.max(...X.map((E) => E[0])) < U || Math.min(...X.map((E) => E[0])) > U + 1 || Math.max(...X.map((E) => E[2])) < F || Math.min(...X.map((E) => E[2])) > F + 1) continue;
					let Y = X.map(([E, P, V]) => [
						E,
						P,
						V
					]);
					for (const E of [
						(P) => P[0] - U,
						(P) => U + 1 - P[0],
						(P) => P[2] - F,
						(P) => F + 1 - P[2]
					]) Y = Ya(Y, E);
					if (Y.length < 3 || Xi(Y) < 1e-9) continue;
					const et = new S(U + .5, 0, F + .5), at = new be(...X.map((E) => new S(E[0], 0, E[2]))).closestPointToPoint(et, new S()), Q = Math.min(...Y.map((E) => E[1])), ht = Math.max(...Y.map((E) => E[1]));
					K.push({
						points: Y,
						distance: et.distanceToSquared(at),
						min: Q,
						max: ht,
						mid: (Q + ht) / 2
					});
				}
				A.set(D, K);
			}
			let q, Z = Infinity;
			for (const X of K) {
				if (X.max < O - 1.025 || H && X.max < O + 1) continue;
				const Y = X.distance * 1e6 + Math.abs(X.mid - O - 1);
				Y < Z && (Z = Y, q = X);
			}
			if (!q || q.min >= O + 1 - 1e-8) continue;
			r[I] = 0, o.push(I);
			const st = c.length;
			for (const X of K) {
				if (X.max < O - 1.025 || Math.abs(X.mid - q.mid) > 1.25) continue;
				const Y = Ya(X.points, (Q) => Q[1] - O), et = Ya(Y, (Q) => O + 1 - Q[1]), at = X.max > O + 1 + 1e-8 ? Ya(Y, (Q) => Q[1] - (O + 1)).map(([Q, , ht]) => [
					Q,
					O + 1,
					ht
				]) : [];
				ts(et, O, c), ts(at, O, c);
			}
			b(st, I);
		}
		if (![...new Set([...o, ...h])].sort((I, v) => I - v).length) return n(e);
		const k = (I) => [...x].filter(([, v]) => v === I).map(([v]) => v).sort(), z = {
			renderedBodyKeys: [...k("aligned"), ...k("capped")],
			delegatedBodyKeys: k("delegated"),
			discardedBodyKeys: k("discarded"),
			unrepresentedCellIndices: l
		};
		if (!c.length) return {
			chunk: {
				...e,
				cells: r
			},
			geometry: null,
			cappedCellIndices: o,
			alignedCellIndices: h,
			...z
		};
		const T = Pi(c, (I) => f[I / 3] ?? -1), C = [], R = [], B = [];
		for (const I of T.offsets) for (let v = 0; v < 3; v++) {
			const N = I + v * 3;
			C.push(c[N] * e.cellSize, c[N + 1] * e.cellSize, c[N + 2] * e.cellSize), R.push(d[N / 3]), B.push(f[N / 3]);
		}
		const j = new At();
		return j.setAttribute("position", new ot(C, 3)), j.setAttribute(Bo, new ot(R, 1)), j.setAttribute(_o, new ot(B, 1)), j.userData.lod2BuildingIds = u, j.userData.removedInteriorTriangleCount = T.removedTriangleCount, j.addGroup(0, C.length / 3, 0), j.computeVertexNormals(), j.computeBoundingBox(), j.computeBoundingSphere(), {
			chunk: {
				...e,
				cells: r
			},
			geometry: j,
			cappedCellIndices: o,
			alignedCellIndices: h,
			...z
		};
	}
	const ss = "#f1f3f5", Do = ss, Xo = "#dce1e5", rs = .001;
	function Ct(e) {
		return e && typeof e == "object" && !Array.isArray(e) ? e : {};
	}
	function os(e, t) {
		const a = Ct(e);
		return String(a.face_ref ?? a.faceRef ?? t);
	}
	function Jo(e, t) {
		const a = Number(e), i = Number(t);
		return Number.isFinite(a) && Number.isFinite(i) && Math.abs(a - i) <= rs;
	}
	function Ga(e, t) {
		return Array.isArray(e) && Array.isArray(t) && e.length === t.length && e.every((a, i) => Jo(a, t[i]));
	}
	function Wi(e) {
		return !Array.isArray(e) || e.length < 3 ? null : e.length > 3 && Ga(e[0], e.at(-1)) ? e.slice(0, -1) : e;
	}
	function Lo(e, t) {
		const a = Wi(e), i = Wi(t);
		if (!a || !i || a.length !== i.length) return !1;
		for (let n = 0; n < i.length; n += 1) if (Ga(a[0], i[n]) && (a.every((s, r) => Ga(s, i[(n + r) % i.length])) || a.every((s, r) => Ga(s, i[(n - r + i.length) % i.length])))) return !0;
		return !1;
	}
	const Wo = rs * 2;
	function hs(e) {
		const t = Wi(e);
		if (!t) return null;
		const a = [
			0,
			0,
			0
		];
		for (const n of t) {
			if (!Array.isArray(n) || n.length !== 3) return null;
			for (let s = 0; s < 3; s += 1) {
				const r = Number(n[s]);
				if (!Number.isFinite(r)) return null;
				a[s] += r;
			}
		}
		const i = a.map((n) => Math.floor(n / t.length / Wo));
		return {
			pointCount: t.length,
			cells: i
		};
	}
	function cs(e, t) {
		return `${e}:${t[0]}:${t[1]}:${t[2]}`;
	}
	function Ko(e) {
		const t = [];
		for (let a = -1; a <= 1; a += 1) for (let i = -1; i <= 1; i += 1) for (let n = -1; n <= 1; n += 1) t.push(cs(e.pointCount, [
			e.cells[0] + a,
			e.cells[1] + i,
			e.cells[2] + n
		]));
		return t;
	}
	function ls(e, t, a) {
		if (!e) return -1;
		for (let i = e.length - 1; i >= 0; i -= 1) {
			const n = e[i], s = t[n];
			if (s.used) {
				e[i] = e.at(-1), e.pop();
				continue;
			}
			if (Lo(a, s.face.polygon_3d_mm)) return e[i] = e.at(-1), e.pop(), s.used = !0, n;
		}
		return -1;
	}
	function Yo(e, t) {
		if (!Array.isArray(e) || !Array.isArray(t) || e.length === 0 || e.length !== t.length) return !1;
		const a = t.map((s, r) => {
			const o = Ct(s);
			return {
				face: o,
				faceKey: os(s, r),
				spatialBucket: hs(o.polygon_3d_mm),
				used: !1
			};
		}), i = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
		a.forEach((s, r) => {
			if (s.spatialBucket) {
				const h = cs(s.spatialBucket.pointCount, s.spatialBucket.cells), c = i.get(h) ?? [];
				c.push(r), i.set(h, c);
			}
			const o = n.get(s.faceKey) ?? [];
			o.push(r), n.set(s.faceKey, o);
		});
		for (const [s, r] of e.entries()) {
			const o = Ct(r);
			let h = ls(n.get(os(r, s)), a, o.polygon_3d_mm);
			if (h < 0) {
				const c = hs(o.polygon_3d_mm);
				if (c) {
					for (const l of Ko(c)) if (h = ls(i.get(l), a, o.polygon_3d_mm), h >= 0) break;
				}
			}
			if (h < 0) return !1;
		}
		return !0;
	}
	function qo(e, t) {
		const a = Ct(t), i = Ct(a.metadata ?? a), n = Ct(i.roofParameters), s = Ct(i.roofRequest), r = Ct(e.normalized_request);
		return Ct(n.importedSource ?? n.imported_source ?? Ct(s.parameters).imported_source ?? Ct(r.parameters).imported_source);
	}
	function Go(e, t) {
		const a = Ct(e);
		if (a.ok !== !0 || a.roof_type !== "imported" || a.source !== "lod2-original-surfaces") return !1;
		const i = qo(a, t), n = Ct(a.geometry).faces;
		return Yo(n, i.faces);
	}
	function Ot(e, t = "") {
		try {
			if (typeof e == "number" || typeof e == "boolean" || typeof e == "bigint") return String(e);
			if (typeof e != "string") return t;
			const a = e.trim();
			return a.length > 0 ? a : t;
		} catch {
			return t;
		}
	}
	function kt(e, t = 0, a) {
		try {
			const i = typeof e == "number" ? e : typeof e == "string" ? Number.parseFloat(e.trim()) : NaN;
			if (!Number.isFinite(i)) return t;
			const n = a?.min ?? Number.NEGATIVE_INFINITY, s = a?.max ?? Number.POSITIVE_INFINITY;
			return Math.min(s, Math.max(n, i));
		} catch {
			return t;
		}
	}
	function ds(e, t = 0, a) {
		try {
			return Math.trunc(kt(e, t, a));
		} catch {
			return t;
		}
	}
	function Zo(e, t = !1) {
		try {
			if (typeof e == "boolean") return e;
			if (typeof e == "number" && Number.isFinite(e)) {
				if (e === 1) return !0;
				if (e === 0) return !1;
			}
			if (typeof e != "string") return t;
			const a = e.trim().toLowerCase();
			return [
				"1",
				"true",
				"t",
				"yes",
				"y",
				"on",
				"enabled"
			].includes(a) ? !0 : [
				"0",
				"false",
				"f",
				"no",
				"n",
				"off",
				"disabled"
			].includes(a) ? !1 : t;
		} catch {
			return t;
		}
	}
	const $o = /* @__PURE__ */ new Map(), Ki = /* @__PURE__ */ new Map(), Qo = new go();
	function th(e) {
		return e && typeof e == "object" && !Array.isArray(e) ? e : {};
	}
	function Ae(e) {
		try {
			return (typeof e == "string" ? e.trim() : "") || null;
		} catch {
			return null;
		}
	}
	function eh(e, t, a, i) {
		const n = typeof e == "number" ? e : typeof e == "string" ? Number.parseFloat(e) : NaN;
		return Number.isFinite(n) ? Math.min(i, Math.max(a, n)) : t;
	}
	function ah(e) {
		const t = Ae(e);
		if (!t) return null;
		try {
			const a = new URL(t, window.location.href);
			return a.protocol === "http:" || a.protocol === "https:" ? a.href : null;
		} catch {
			return null;
		}
	}
	function ih(e) {
		const t = e.flatMap((i) => [
			i.familyId,
			i.family_id,
			i.runtimeBlockTypeId,
			i.runtime_block_type_id,
			i.blockTypeId,
			i.block_type_id
		]).map((i) => Ae(i)?.toLowerCase() ?? "").find(Boolean) ?? "", a = t.includes("brettsperrholz") || t.includes("_holz") ? "timber.webp" : t.includes("stahlbeton") || t.includes("kalksandstein") || t.includes("porenbeton") ? "concrete.webp" : t.includes("stahlverbund") || t.includes("wand_stahl") ? "steel.webp" : t.includes("mauerwerk") ? "masonry.webp" : null;
		if (!a) return null;
		try {
			const i = document.querySelector("[data-editor-root], [data-vectoplan-editor-root], #vectoplan-editor-root"), n = th(window.__VECTOPLAN_EDITOR_LIBRARY_CONFIG__), s = i?.dataset.creativeInventoryUrl ?? i?.dataset.userInventoryUrl ?? Ae(n.creativeInventoryUrl) ?? Ae(n.userInventoryUrl) ?? null;
			if (s) return new URL(`/static/textures/materials/${a}`, s).href;
			const r = document.querySelector("iframe[src*=\"/creative-inventar\"], iframe[src*=\"/user-inventar\"]");
			return r?.src ? new URL(`/static/textures/materials/${a}`, r.src).href : null;
		} catch {
			return null;
		}
	}
	function nh(e) {
		const t = ih([{ blockTypeId: e }]);
		if (!t) return null;
		const a = Ae(e)?.toLowerCase() ?? "", i = a.includes("stahl") && !a.includes("stahlbeton");
		return {
			textureUrl: t,
			textureKey: `vplib-family:${a}`,
			color: null,
			materialType: i ? "steel" : a.includes("holz") ? "wood" : "concrete",
			roughness: i ? .52 : a.includes("holz") ? .76 : .88,
			metalness: i ? .66 : .02,
			anisotropy: 4,
			generateMipmaps: !0
		};
	}
	function sh(e) {
		const t = Ae(e);
		return t ? $o.get(t) ?? null : null;
	}
	function rh(e, t, a) {
		const i = ah(e);
		if (!i) return null;
		const n = Ae(t) ?? i, s = Ki.get(n);
		if (s) return s;
		const r = Qo.loadAsync(i).then((o) => (o.name = `vplib-texture:${n}`, o.colorSpace = _t, o.wrapS = 1e3, o.wrapT = 1e3, o.minFilter = 1008, o.magFilter = 1006, o.generateMipmaps = a?.generateMipmaps ?? !0, o.anisotropy = eh(a?.anisotropy, 2, 1, 2), o.needsUpdate = !0, o)).catch((o) => {
			throw Ki.delete(n), o;
		});
		return Ki.set(n, r), r;
	}
	function oh(e, t) {
		if (!t) return;
		const a = [
			t.textureKey ?? t.textureUrl ?? "no-texture",
			t.color ?? "no-color",
			t.roughness.toFixed(4),
			t.metalness.toFixed(4)
		].join("|");
		if (e.userData.vectoplanAppearanceKey === a) return;
		if (e.userData.vectoplanAppearanceKey = a, t.color) try {
			e.color.setStyle(t.color);
		} catch {}
		e.roughness = t.roughness, e.metalness = t.metalness;
		const i = rh(t.textureUrl, t.textureKey, {
			anisotropy: t.anisotropy,
			generateMipmaps: t.generateMipmaps
		});
		i && i.then((n) => {
			e.userData.vectoplanDisposed !== !0 && e.userData.vectoplanAppearanceKey === a && e.map !== n && (e.map = n, e.needsUpdate = !0);
		}).catch(() => {});
	}
	function hh(e) {
		const t = Ot(e?.blockTypeId, "runtime-block");
		if (t === "lod2_exterior_wall") return new Nt(ss);
		if (t.startsWith("system_terrain")) return new Nt("#f8fafc");
		const a = Ot(e?.color, "");
		if (a) return new Nt(a);
		let i = 0;
		for (let n = 0; n < t.length; n++) i = (i << 5) - i + t.charCodeAt(n) | 0;
		return new Nt().setHSL(Math.abs(i % 360) / 360, .52, .48);
	}
	function Tt(e) {
		const t = new Dt({
			color: hh(e),
			roughness: .88,
			metalness: .02
		});
		return t.userData.vectoplanBlockTypeId = e?.blockTypeId ?? null, e?.blockTypeId !== "lod2_exterior_wall" && oh(t, sh(e?.blockTypeId) ?? nh(e?.blockTypeId)), t;
	}
	function ch(e, t = !1) {
		const a = e[0].index !== null, i = new Set(Object.keys(e[0].attributes)), n = new Set(Object.keys(e[0].morphAttributes)), s = {}, r = {}, o = e[0].morphTargetsRelative, h = new At();
		let c = 0;
		for (let l = 0; l < e.length; ++l) {
			const d = e[l];
			let u = 0;
			if (a !== (d.index !== null)) return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + l + ". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."), null;
			for (const f in d.attributes) {
				if (!i.has(f)) return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + l + ". All geometries must have compatible attributes; make sure \"" + f + "\" attribute exists among all geometries, or in none of them."), null;
				s[f] === void 0 && (s[f] = []), s[f].push(d.attributes[f]), u++;
			}
			if (u !== i.size) return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + l + ". Make sure all geometries have the same number of attributes."), null;
			if (o !== d.morphTargetsRelative) return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + l + ". .morphTargetsRelative must be consistent throughout all geometries."), null;
			for (const f in d.morphAttributes) {
				if (!n.has(f)) return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + l + ".  .morphAttributes must be consistent throughout all geometries."), null;
				r[f] === void 0 && (r[f] = []), r[f].push(d.morphAttributes[f]);
			}
			if (t) {
				let f;
				if (a) f = d.index.count;
				else if (d.attributes.position !== void 0) f = d.attributes.position.count;
				else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + l + ". The geometry must have either an index or a position attribute"), null;
				h.addGroup(c, f, l), c += f;
			}
		}
		if (a) {
			let l = 0;
			const d = [];
			for (let u = 0; u < e.length; ++u) {
				const f = e[u].index;
				for (let b = 0; b < f.count; ++b) d.push(f.getX(b) + l);
				l += e[u].attributes.position.count;
			}
			h.setIndex(d);
		}
		for (const l in s) {
			const d = us(s[l]);
			if (!d) return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " + l + " attribute."), null;
			h.setAttribute(l, d);
		}
		for (const l in r) {
			const d = r[l][0].length;
			if (d === 0) break;
			h.morphAttributes = h.morphAttributes || {}, h.morphAttributes[l] = [];
			for (let u = 0; u < d; ++u) {
				const f = [];
				for (let p = 0; p < r[l].length; ++p) f.push(r[l][p][u]);
				const b = us(f);
				if (!b) return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " + l + " morphAttribute."), null;
				h.morphAttributes[l].push(b);
			}
		}
		return h;
	}
	function us(e) {
		let t, a, i, n = -1, s = 0;
		for (let c = 0; c < e.length; ++c) {
			const l = e[c];
			if (t === void 0 && (t = l.array.constructor), t !== l.array.constructor) return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."), null;
			if (a === void 0 && (a = l.itemSize), a !== l.itemSize) return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."), null;
			if (i === void 0 && (i = l.normalized), i !== l.normalized) return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."), null;
			if (n === -1 && (n = l.gpuType), n !== l.gpuType) return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."), null;
			s += l.count * a;
		}
		const r = new t(s), o = new Rt(r, a, i);
		let h = 0;
		for (let c = 0; c < e.length; ++c) {
			const l = e[c];
			if (l.isInterleavedBufferAttribute) {
				const d = h / a;
				for (let u = 0, f = l.count; u < f; u++) for (let b = 0; b < a; b++) {
					const p = l.getComponent(u, b);
					o.setComponent(u + d, b, p);
				}
			} else r.set(l.array, h);
			h += l.count * a;
		}
		return n !== void 0 && (o.gpuType = n), o;
	}
	function le(e) {
		return e && typeof e == "object" && !Array.isArray(e) ? e : {};
	}
	function lh(e) {
		const t = le(e), a = le(le(t.structure).bearing_model);
		return Object.freeze({
			calculation_id: String(t.calculation_id ?? "").trim(),
			input_fingerprint: String(t.input_fingerprint ?? "").trim(),
			structure: Object.freeze({ bearing_model: Object.freeze({
				purlin_vertical_reference: String(a.purlin_vertical_reference ?? "").trim(),
				roof_zone_top_mm: Number(a.roof_zone_top_mm),
				lowest_purlin_bottom_mm: Number(a.lowest_purlin_bottom_mm)
			}) })
		});
	}
	function fs(e) {
		const t = le(le(le(e).structure).bearing_model), a = Number(t.roof_zone_top_mm), i = Number(t.lowest_purlin_bottom_mm);
		return t.purlin_vertical_reference === "roof_zone_top" && Number.isFinite(a) && Number.isFinite(i) && Math.abs(a - i) <= .001;
	}
	function dh(e, t) {
		const a = le(e), i = le(t);
		if (fs(a) && !fs(i)) return !1;
		const n = String(a.input_fingerprint ?? "").trim(), s = String(i.input_fingerprint ?? "").trim();
		if (n && s) return n === s;
		const r = String(a.calculation_id ?? "").trim(), o = String(i.calculation_id ?? "").trim();
		return !!(r && o && r === o);
	}
	function St(e) {
		return e && typeof e == "object" && !Array.isArray(e) ? e : {};
	}
	function de(e, t) {
		if (!Array.isArray(e) || e.length < 3) return null;
		const a = e.slice(0, 3).map(Number);
		return a.every(Number.isFinite) ? new S(a[0] / 1e3 * t, a[2] / 1e3 * t, a[1] / 1e3 * t) : null;
	}
	function uh(e) {
		if (!Array.isArray(e) || e.length < 3) return null;
		const t = e.slice(0, 3).map(Number);
		if (!t.every(Number.isFinite)) return null;
		const a = new S(t[0], t[2], t[1]);
		return a.lengthSq() > 1e-12 ? a.normalize() : null;
	}
	function bs(e) {
		const t = [];
		for (const a of e) t.at(-1)?.equals(a) || t.push(a.clone());
		return t.length > 2 && t[0].equals(t.at(-1)) && t.pop(), t;
	}
	function ms(e) {
		if (e.length < 3) return null;
		const t = new S();
		for (let a = 0; a < e.length; a += 1) {
			const i = e[a], n = e[(a + 1) % e.length];
			t.x += (i.y - n.y) * (i.z + n.z), t.y += (i.z - n.z) * (i.x + n.x), t.z += (i.x - n.x) * (i.y + n.y);
		}
		return t.lengthSq() > 1e-12 ? t.normalize() : null;
	}
	function ps(e, t) {
		const a = [
			Math.abs(t.x),
			Math.abs(t.y),
			Math.abs(t.z)
		], i = a.indexOf(Math.max(...a)), n = e.map((o) => i === 0 ? new L(o.y, o.z) : i === 1 ? new L(o.x, o.z) : new L(o.x, o.y)), s = ce.triangulateShape(n, []), r = [];
		for (const o of s) {
			let [h, c, l] = o;
			new S().crossVectors(e[c].clone().sub(e[h]), e[l].clone().sub(e[h])).dot(t) < 0 && ([c, l] = [l, c]), r.push(h, c, l);
		}
		return r;
	}
	function Yi(e) {
		const t = bs(e), a = ms(t);
		if (!a) return null;
		const i = ps(t, a);
		if (i.length < 3) return null;
		const n = new At().setFromPoints(t);
		return n.setIndex(i), n.computeVertexNormals(), n.computeBoundingBox(), n.computeBoundingSphere(), n;
	}
	function fh(e, t) {
		const a = bs(e);
		if (a.length < 3 || !Number.isFinite(t) || t <= 1e-6) return Yi(a);
		const i = ms(a);
		if (!i) return null;
		const n = i.clone();
		n.y < 0 && n.negate();
		const s = a.map((d) => d.clone().addScaledVector(n, -t)), r = [...a, ...s], o = a.length, h = ps(a, n);
		if (h.length < 3) return null;
		const c = [...h];
		for (let d = 0; d < h.length; d += 3) c.push(o + h[d], o + h[d + 2], o + h[d + 1]);
		for (let d = 0; d < o; d += 1) {
			const u = (d + 1) % o;
			c.push(d, u, o + u, d, o + u, o + d);
		}
		const l = new At().setFromPoints(r);
		return l.setIndex(c), l.computeVertexNormals(), l.computeBoundingBox(), l.computeBoundingSphere(), l;
	}
	function gs(e) {
		if (!Array.isArray(e) || e.length < 3) return null;
		const t = e.slice(0, 3).map(Number);
		return t.every(Number.isFinite) ? t : null;
	}
	function bh(e, t) {
		const a = (s) => s.map((r) => r.toFixed(3)).join(":"), i = a(e), n = a(t);
		return i <= n ? `${i}|${n}` : `${n}|${i}`;
	}
	function mh(e, t, a) {
		const i = (Array.isArray(e.notches) ? e.notches : []).map(St).map((s) => {
			const r = Math.max(0, Math.min(1, Number(s.center_ratio ?? .5))) * t, o = Math.max(0, Number(s.length_mm ?? 0) / 1e3 * a);
			return {
				start: Math.max(0, r - o / 2),
				end: Math.min(t, r + o / 2),
				depth: Math.max(0, Number(s.depth_mm ?? 0) / 1e3 * a)
			};
		}).filter((s) => s.end - s.start > 1e-6 && s.depth > 1e-6).sort((s, r) => s.start - r.start), n = [];
		for (const s of i) {
			const r = n.at(-1);
			r && s.start <= r.end + 1e-6 ? n[n.length - 1] = {
				start: r.start,
				end: Math.max(r.end, s.end),
				depth: Math.max(r.depth, s.depth)
			} : n.push(s);
		}
		return n;
	}
	function ph(e, t) {
		const a = de(e.start_3d_mm, t), i = de(e.end_3d_mm, t);
		if (!a || !i) return [];
		const n = St(e.section_mm), s = Math.max(.015, Number(n.width ?? 80) / 1e3) * t, r = Math.max(.015, Number(n.height ?? 200) / 1e3) * t, o = i.clone().sub(a), h = o.length();
		if (!Number.isFinite(h) || h <= 1e-6) return [];
		o.normalize();
		const c = e.section_orientation === "vertical" || String(e.role ?? "").toLowerCase().includes("purlin");
		let l = c ? new S(0, 1, 0) : uh(e.height_axis_3d) ?? new S(0, 1, 0);
		c || (l = l.addScaledVector(o, -l.dot(o)), l.lengthSq() <= 1e-10 && (l = new S(0, 1, 0).addScaledVector(o, -o.y))), l.normalize();
		const d = l.clone().cross(o).normalize(), u = new xt().makeBasis(d, l, o), f = mh(e, h, t), b = new Set([0, h]);
		f.forEach(({ start: x, end: m }) => {
			b.add(x), b.add(m);
		});
		const p = [...b].sort((x, m) => x - m), M = [];
		for (let x = 0; x < p.length - 1; x += 1) {
			const m = p[x], g = p[x + 1], y = g - m;
			if (y <= 1e-6) continue;
			const w = (m + g) / 2, A = f.find(({ start: C, end: R }) => w >= C - 1e-6 && w <= R + 1e-6)?.depth ?? 0, k = Math.max(.01 * t, r - Math.min(r - .01 * t, A)), z = a.clone().addScaledVector(o, w).addScaledVector(l, A / 2), T = new Vt(s, k, y);
			T.applyMatrix4(u), T.translate(z.x, z.y, z.z), T.computeVertexNormals(), T.computeBoundingBox(), T.computeBoundingSphere(), M.push(T);
		}
		return M;
	}
	function ys(e, t, a, i) {
		const n = Array.isArray(e.height_axis_3d) ? e.height_axis_3d.map(Number) : [
			0,
			0,
			1
		], s = (r) => Array.isArray(r) && r.length >= 3 ? r.slice(0, 3).map((o, h) => Number(o) + Number(n[h] ?? 0) * t) : r;
		return {
			...e,
			start_3d_mm: s(e.start_3d_mm),
			end_3d_mm: s(e.end_3d_mm),
			section_mm: {
				width: a,
				height: i
			},
			notches: []
		};
	}
	function xs(e) {
		return [
			"counter-batten",
			"tile-batten",
			"tile-edge",
			"roof-cap",
			"tile-row",
			"tile-joint",
			"tiles",
			"insulation",
			"sheathing",
			"rafter",
			"purlin"
		].find((t) => e.startsWith(`${t}-`)) ?? e;
	}
	function gh(e, t) {
		const a = /* @__PURE__ */ new Map();
		for (const n of e) {
			const s = n.material, r = xs(String(n.userData.roofPart)), o = Object.keys(n.geometry.attributes).sort().map((l) => {
				const d = n.geometry.getAttribute(l);
				return `${l}:${d.itemSize}:${d.normalized}:${d.array.constructor.name}`;
			}).join("|"), h = s.transparent ? n.uuid : `${s.id}:${r}:${!!n.geometry.index}:${o}`, c = a.get(h) ?? [];
			c.push(n), a.set(h, c);
		}
		const i = [];
		for (const n of a.values()) {
			const s = n.length > 1 ? ch(n.map((c) => c.geometry), !1) : null;
			if (!s) {
				i.push(...n);
				continue;
			}
			let r = 0;
			const o = n.map((c) => {
				const l = c.geometry.index?.count ?? c.geometry.getAttribute("position").count, d = {
					part: c.userData.roofPart,
					indexOffset: r,
					indexCount: l
				};
				return r += l, d;
			}), h = n[0];
			n.forEach((c) => c.geometry.dispose()), h.geometry = s, h.userData.roofPart = `${xs(String(h.userData.roofPart))}-batch`, h.userData.roofParts = o, h.name = `roof:${h.userData.objectInstanceId ?? "preview"}:${h.userData.roofPart}`, s.computeBoundingBox(), s.computeBoundingSphere(), i.push(h);
		}
		e.splice(0, e.length, ...i), t.splice(0, t.length, ...i.map((n) => n.geometry));
	}
	function yh(e, t = {}) {
		const a = St(e);
		if (a.ok !== !0) return {
			meshes: [],
			materials: [],
			geometries: []
		};
		const i = lh(a), n = Number.isFinite(t.scale) && Number(t.scale) > 0 ? Number(t.scale) : 1, s = t.preview === !0, r = Go(e, t.semanticObjectRef), o = new Dt({
			color: r ? Do : 12142364,
			roughness: .86,
			metalness: .01,
			transparent: !1,
			opacity: 1,
			depthWrite: !0,
			side: 2,
			polygonOffset: !0,
			polygonOffsetFactor: -1
		}), h = new Dt({
			color: r ? Xo : 8330525,
			roughness: .92
		}), c = new Dt({
			color: 14071162,
			roughness: .96,
			side: 2
		}), l = new Dt({
			color: 15384389,
			roughness: 1,
			transparent: !0,
			opacity: s ? .34 : .5,
			depthWrite: !1,
			side: 2
		}), d = new Dt({
			color: 12024134,
			roughness: .9
		}), u = new Dt({
			color: 7684645,
			roughness: .9
		}), f = new Dt({
			color: 13804649,
			roughness: .92
		}), b = [
			o,
			h,
			c,
			l,
			d,
			u,
			f
		], p = [], M = [], x = (X, Y, et) => {
			const at = new Jt(X, Y);
			at.name = `roof:${t.objectInstanceId ?? "preview"}:${et}`, at.castShadow = !s, at.receiveShadow = !0, at.renderOrder = s ? 86 : 0, at.userData.semanticRoof = !0, at.userData.roofPart = et, at.userData.objectInstanceId = t.objectInstanceId, at.userData.semanticObjectRef = t.semanticObjectRef, at.userData.roofCalculationVersion = i, at.userData.existingLod2Roof = r, p.push(at), M.push(X);
		}, m = St(a.geometry), g = Array.isArray(m.faces) ? m.faces : [], y = St(a.roof_build_up), w = (Array.isArray(y.layers) ? y.layers : []).map(St), A = (X) => w.find((Y) => Y.role === X) ?? {}, k = A("roof_tile"), z = k.top_offset_mm !== void 0 && k.bottom_offset_mm !== void 0, T = Number(k.thickness_mm ?? (z ? Number(k.top_offset_mm) - Number(k.bottom_offset_mm) : 20)), C = Math.max(.008, T / 1e3) * n, R = Number(y.exterior_offset_mm ?? 0), B = Array.isArray(y.top_faces) && y.top_faces.length > 0 ? y.top_faces : g;
		B.forEach((X, Y) => {
			const et = St(X), at = fh((Array.isArray(et.polygon_3d_mm) ? et.polygon_3d_mm : []).map((Q) => de(Q, n)).filter((Q) => Q !== null), C);
			at && x(at, o, `tiles-${String(et.face_ref ?? Y + 1)}`);
		});
		const j = new Map(g.map((X, Y) => {
			const et = St(X);
			return [String(et.face_ref ?? Y + 1), et];
		})), I = /* @__PURE__ */ new Map();
		B.forEach((X, Y) => {
			const et = St(X), at = String(et.face_ref ?? Y + 1), Q = j.get(at), ht = Array.isArray(et.polygon_3d_mm) ? et.polygon_3d_mm : [], E = Array.isArray(Q?.polygon_3d_mm) ? Q.polygon_3d_mm : [];
			if (!(ht.length < 3 || ht.length !== E.length || R <= 1e-6)) for (let P = 0; P < E.length; P += 1) {
				const V = (P + 1) % E.length, W = gs(E[P]), J = gs(E[V]), $ = de(ht[P], n), G = de(ht[V], n), it = de(E[P], n), nt = de(E[V], n);
				if (!W || !J || !$ || !G || !it || !nt) continue;
				const lt = bh(W, J), yt = I.get(lt) ?? [];
				yt.push({
					topStart: $,
					topEnd: G,
					bottomStart: it,
					bottomEnd: nt
				}), I.set(lt, yt);
			}
		});
		let v = 0;
		I.forEach((X) => {
			if (X.length !== 1) return;
			const Y = X[0], et = Yi([
				Y.topStart,
				Y.topEnd,
				Y.bottomEnd,
				Y.bottomStart
			]);
			et && x(et, o, `tile-edge-${++v}`);
		});
		const N = A("roof_sheathing"), _ = A("insulation"), U = (X, Y, et) => {
			const at = (Number(X.bottom_offset_mm ?? 0) + Number(X.top_offset_mm ?? 0)) / 2;
			g.forEach((Q, ht) => {
				const E = St(Q), P = (Array.isArray(E.polygon_3d_mm) ? E.polygon_3d_mm : []).map((J) => de(J, n)).filter((J) => J !== null);
				if (P.length < 3) return;
				const V = new S().crossVectors(P[1].clone().sub(P[0]), P[2].clone().sub(P[0])).normalize();
				V.y < 0 && V.negate(), P.forEach((J) => J.addScaledVector(V, at / 1e3 * n));
				const W = Yi(P);
				W && x(W, Y, `${et}-${String(E.face_ref ?? ht + 1)}`);
			});
		};
		Object.keys(_).length > 0 && U(_, l, "insulation"), Object.keys(N).length > 0 && U(N, c, "sheathing");
		const O = (X, Y, et) => {
			(Array.isArray(X) ? X : []).slice(0, 8192).forEach((at, Q) => {
				const ht = St(at);
				ph(ht, n).forEach((E, P) => {
					x(E, Y, `${et}-${String(ht.member_ref ?? Q + 1)}-${P + 1}`);
				});
			});
		}, F = St(a.structure);
		O(F.rafters, d, "rafter"), O(F.purlins, u, "purlin"), O(y.counter_battens, f, "counter-batten"), O(y.tile_battens, f, "tile-batten"), O(y.roof_caps, o, "roof-cap");
		const H = A("tile_batten"), D = A("counter_batten"), K = (Number(H.bottom_offset_mm ?? 0) + Number(H.top_offset_mm ?? 0)) / 2, q = (Number(D.bottom_offset_mm ?? 0) + Number(D.top_offset_mm ?? 0)) / 2, Z = (Array.isArray(y.tile_battens) ? y.tile_battens : []).map((X) => ys(St(X), R - K + 2, 14, 4)), st = (Array.isArray(y.counter_battens) ? y.counter_battens : []).map((X) => ys(St(X), R - q + 2, 8, 3));
		return O(Z, h, "tile-row"), O(st, h, "tile-joint"), t.mergeParts !== !1 && p.length > 1 && gh(p, M), p.length === 0 && b.forEach((X) => X.dispose()), {
			meshes: p,
			materials: p.length === 0 ? [] : b,
			geometries: M
		};
	}
	const vt = (e, t, a, i) => Number.isFinite(Number(e)) ? Math.max(a, Math.min(i, Number(e))) : t, xh = (e, t) => (Math.atan2(e, t) * 180 / Math.PI % 360 + 360) % 360, Ms = (e) => (e % 360 + 360) % 360;
	function ws(e) {
		const t = e && typeof e == "object" ? e : {}, a = t.module, i = a && typeof a.packageId == "string" && [
			a.widthM,
			a.lengthM,
			a.thicknessM,
			a.powerWp
		].every((r) => typeof r == "number" && Number.isFinite(r) && r > 0) ? {
			packageId: a.packageId,
			revision: String(a.revision ?? ""),
			label: String(a.label ?? "PV-Modul"),
			widthM: vt(a.widthM, 1, .2, 3),
			lengthM: vt(a.lengthM, 1, .2, 4),
			thicknessM: vt(a.thicknessM, .035, .01, .2),
			powerWp: vt(a.powerWp, 450, 1, 1500),
			...typeof a.variantId == "string" ? { variantId: a.variantId } : {},
			...typeof a.sourceUrl == "string" ? { sourceUrl: a.sourceUrl } : {}
		} : null, n = Object.fromEntries(Object.entries(t.faceLayouts ?? {}).filter(([r, o]) => r.length > 0 && (o === "portrait" || o === "landscape")).slice(0, 128)), s = Object.fromEntries(Object.entries(t.faceAzimuthDeg ?? {}).filter(([r, o]) => r.length > 0 && Number.isFinite(Number(o))).slice(0, 128).map(([r, o]) => [r, Ms(vt(o, 180, 0, 360))]));
		return {
			schemaVersion: "vplib-roof-solar.v1",
			module: i,
			selectedFaces: Array.isArray(t.selectedFaces) ? t.selectedFaces.filter((r) => typeof r == "string").slice(0, 128) : [],
			targetAreaM2: t.targetAreaM2 === null || t.targetAreaM2 === void 0 ? null : vt(t.targetAreaM2, 0, 0, 1e6),
			faceLayouts: n,
			faceAzimuthDeg: s,
			edgeMarginM: vt(t.edgeMarginM, .3, 0, 5),
			gapM: vt(t.gapM, .02, .02, 5),
			flatAzimuthDeg: Ms(vt(t.flatAzimuthDeg, 180, 0, 360)),
			flatTiltDeg: vt(t.flatTiltDeg, 10, 0, 45),
			systemLossPercent: vt(t.systemLossPercent, 14, 0, 50),
			electricityPriceEurPerKwh: vt(t.electricityPriceEurPerKwh, .3869, 0, 5),
			selfConsumptionPercent: vt(t.selfConsumptionPercent, 30, 0, 100),
			metricScale: {
				x: vt(t.metricScale?.x, 1, 1e-6, 1e3),
				y: vt(t.metricScale?.y, 1, 1e-6, 1e3),
				z: vt(t.metricScale?.z, 1, 1e-6, 1e3)
			}
		};
	}
	function Mh(e) {
		let t = 2166136261;
		for (let a = 0; a < e.length; a++) t = Math.imul(t ^ e.charCodeAt(a), 16777619);
		return (t >>> 0).toString(36);
	}
	const qi = /* @__PURE__ */ new WeakMap();
	function wh(e, t = {
		x: 1,
		y: 1,
		z: 1
	}) {
		if (!e || typeof e != "object") return [];
		const a = e, i = a.input_fingerprint ? `${a.input_fingerprint}:${JSON.stringify(t)}` : null;
		if (i && qi.get(a)?.key === i) return qi.get(a).faces;
		const n = a.roof_build_up?.top_faces, s = Di(Array.isArray(n) && n.length ? {
			...a,
			geometry: { faces: n }
		} : a).map((h) => h.map((c) => [
			c[0] * t.x,
			c[1] * t.y,
			c[2] * t.z
		])), r = /* @__PURE__ */ new Map();
		for (const h of s) {
			const c = new S(...h[0]), l = new S(...h[1]), d = new S(...h[2]), u = l.sub(c).cross(d.sub(c)), f = u.length() / 2;
			if (f < 1e-6 || (u.normalize(), u.y < 0 && u.negate(), u.y < .1)) continue;
			const b = [
				u.x.toFixed(4),
				u.y.toFixed(4),
				u.z.toFixed(4),
				u.dot(c).toFixed(3)
			].join(":"), p = r.get(b) ?? {
				triangles: [],
				normal: u,
				area: 0
			};
			p.triangles.push(h), p.area += f, r.set(b, p);
		}
		const o = [...r.values()].map((h) => ({
			id: "face-" + Mh(h.triangles.map((c) => c.map((l) => `${l[0].toFixed(3)}:${l[2].toFixed(3)}`).sort().join("|")).sort().join(";")),
			triangles: h.triangles,
			normal: h.normal,
			areaM2: h.area,
			azimuthDeg: xh(h.normal.x, h.normal.z),
			tiltDeg: Math.acos(Math.min(1, h.normal.y)) * 180 / Math.PI
		}));
		return i && qi.set(a, {
			key: i,
			faces: o
		}), o;
	}
	function Za(e, t, a, i) {
		const n = [];
		for (let s = 0; s < e.length; s++) {
			const r = e[s], o = e[(s + 1) % e.length], h = (r[t] - a) * i, c = (o[t] - a) * i;
			if (h >= 0 && n.push(r), h >= 0 != c >= 0) {
				const l = h / (h - c);
				n.push([r[0] + (o[0] - r[0]) * l, r[1] + (o[1] - r[1]) * l]);
			}
		}
		return n;
	}
	function Ah(e) {
		return Math.abs(e.reduce((t, a, i) => {
			const n = e[(i + 1) % e.length];
			return t + a[0] * n[1] - n[0] * a[1];
		}, 0)) / 2;
	}
	function vh(e, t, a, i, n, s) {
		const r = t - s, o = t + i + s, h = a - s, c = a + n + s;
		let l = 0;
		for (const d of e) {
			if (Math.max(...d.map((f) => f[0])) < r || Math.min(...d.map((f) => f[0])) > o || Math.max(...d.map((f) => f[1])) < h || Math.min(...d.map((f) => f[1])) > c) continue;
			let u = Za(d, 0, r, 1);
			u = Za(u, 0, o, -1), u = Za(u, 1, h, 1), u = Za(u, 1, c, -1), l += Ah(u);
		}
		return Math.abs(l - (o - r) * (c - h)) < 1e-5;
	}
	function Ih(e, t) {
		const a = ws(t), i = wh(e, a.metricScale), n = a.module, s = {
			panels: [],
			faces: i,
			powerKwp: 0,
			occupiedAreaM2: 0,
			selectedAreaM2: i.filter((h) => a.selectedFaces.includes(h.id)).reduce((h, c) => h + c.areaM2, 0),
			availableAreaM2: 0,
			availablePanelCount: 0,
			truncated: !1,
			groups: []
		};
		if (!n) return s;
		const r = n.widthM * n.lengthM, o = a.targetAreaM2 === null ? 5e3 : Math.max(0, Math.min(5e3, Math.floor((a.targetAreaM2 + 1e-9) / r)));
		for (const h of i) {
			if (!a.selectedFaces.includes(h.id)) continue;
			const c = h.tiltDeg < .1, l = c ? a.flatAzimuthDeg : h.azimuthDeg, d = c ? a.flatTiltDeg : h.tiltDeg, u = (y) => {
				const w = y === "landscape" ? n.lengthM : n.widthM, A = y === "landscape" ? n.widthM : n.lengthM, k = l * Math.PI / 180, z = d * Math.PI / 180, T = c ? new S(Math.sin(k) * Math.sin(z), Math.cos(z), Math.cos(k) * Math.sin(z)) : h.normal.clone(), C = new S(Math.cos(k), 0, -Math.sin(k)), R = new S().crossVectors(C, h.normal).normalize(), B = new S().crossVectors(C, T).normalize(), j = new S(...h.triangles[0][0]), I = (X) => {
					const Y = new S(X[0], X[1], X[2]).sub(j);
					return [Y.dot(C), Y.dot(R)];
				}, v = h.triangles.map((X) => X.map(I)), N = v.flat(), _ = Math.min(...N.map((X) => X[0])), U = Math.max(...N.map((X) => X[0])), O = Math.min(...N.map((X) => X[1])), F = Math.max(...N.map((X) => X[1])), H = A * (c ? Math.cos(z) : 1), D = A * Math.sin(z) / Math.tan(18 * Math.PI / 180), K = c ? Math.max(a.gapM, .8, D) : a.gapM, q = [];
				let Z = 0, st = !1;
				t: for (let X = O + a.edgeMarginM; X + H <= F - a.edgeMarginM + 1e-6; X += H + K) for (let Y = _ + a.edgeMarginM; Y + w <= U - a.edgeMarginM + 1e-6; Y += w + a.gapM) {
					if (++Z > 1e5) {
						st = !0;
						break t;
					}
					if (!vh(v, Y, X, w, H, a.edgeMarginM)) continue;
					const et = j.clone().addScaledVector(C, Y + w / 2).addScaledVector(R, X + H / 2);
					et.addScaledVector(h.normal, c ? A * Math.sin(z) / 2 + .12 : .08);
					const at = (Q) => new S(Q.x / a.metricScale.x, Q.y / a.metricScale.y, Q.z / a.metricScale.z);
					if (q.push({
						center: at(et),
						u: at(C),
						v: at(B),
						normal: at(T),
						faceId: h.id,
						widthM: w,
						lengthM: A,
						layout: y
					}), q.length >= 5e3) {
						st = !0;
						break t;
					}
				}
				return {
					panels: q,
					truncated: st
				};
			}, f = u("portrait"), b = u("landscape"), p = b.panels.length > f.panels.length ? b : f, M = Math.max(0, 5e3 - s.availablePanelCount), x = Math.min(M, p.panels.length), m = Math.max(0, o - s.panels.length), g = Math.min(x, m);
			if (s.availablePanelCount += x, s.panels.push(...p.panels.slice(0, g)), s.truncated ||= p.truncated || p.panels.length > M, s.groups.push({
				faceId: h.id,
				azimuthDeg: l,
				tiltDeg: d,
				count: g,
				powerKwp: g * n.powerWp / 1e3
			}), s.availablePanelCount >= 5e3) {
				s.truncated = !0;
				break;
			}
		}
		return s.powerKwp = s.panels.length * n.powerWp / 1e3, s.occupiedAreaM2 = s.panels.length * r, s.availableAreaM2 = s.availablePanelCount * r, s;
	}
	function kh(e, t) {
		if (!t || !e.panels.length) return null;
		const a = new xr(new Vt(1, 1, 1), new Dt({
			color: 1521749,
			metalness: .35,
			roughness: .42
		}), e.panels.length), i = new xt(), n = new S();
		return e.panels.forEach((s, r) => {
			n.set(s.widthM, t.thicknessM, s.lengthM), i.makeBasis(s.u, s.normal, s.v).scale(n).setPosition(s.center), a.setMatrixAt(r, i);
		}), a.instanceMatrix.needsUpdate = !0, a.computeBoundingBox(), a.computeBoundingSphere(), a.name = "vplib-roof-solar", a.castShadow = !0, a.receiveShadow = !0, a;
	}
	const Nh = 1e4, Gi = /* @__PURE__ */ new Map();
	function Sh(e) {
		return String(e ?? "").trim();
	}
	function zh(e, t, a = null, i = Date.now()) {
		const n = Sh(e), s = Gi.get(n);
		return s ? dh(s.calculation, t) ? (a !== null && (s.confirmedChunkRevision = Math.max(s.confirmedChunkRevision ?? a, a)), s.confirmedSince === null ? s.confirmedSince = i : s.confirmedChunkRevision === null && i - s.confirmedSince >= Nh && Gi.delete(n), t) : s.confirmedChunkRevision !== null && a !== null && a > s.confirmedChunkRevision ? (Gi.delete(n), t) : (s.confirmedSince = null, s.calculation) : t;
	}
	const Ch = [
		"library",
		"vectoplan-library",
		"editor-inventory",
		"vplib",
		"library-service",
		"creative-library"
	], Th = [
		"chunk-service",
		"editor-placeholder",
		"chunk-palette",
		"static-fallback",
		"runtime-generated"
	], Bh = [
		"empty-fallback",
		"fallback",
		"error",
		"unknown"
	];
	[
		...Ch,
		...Th,
		...Bh
	];
	function _h(e) {
		try {
			return typeof e == "object" && e !== null && !Array.isArray(e);
		} catch {
			return !1;
		}
	}
	function Rh(e) {
		try {
			return _h(e) ? e : {};
		} catch {
			return {};
		}
	}
	function Eh(e, t) {
		const { stairType: a, startSide: i, endSide: n, widthMm: s, treadCount: r, heightMm: o, strideMm: h } = t;
		if (e.length < 3 || ![
			o,
			h,
			s,
			r
		].every(Number.isFinite) || !Number.isInteger(r) || r < 3 || r > 64 || s < 300 || s > 5e3 || o < 300 || o > 12e3) throw Error("Abmessungen der Treppe prüfen.");
		const c = o / 1e3, l = c / (r + 1), d = h / 1e3 - 2 * l, u = s / 1e3;
		if (d < .08 || d > 1.2) throw Error("Schrittmaß und Anzahl der Auftritte passen nicht zur Höhe.");
		const f = e.map((v) => v[0]), b = e.map((v) => v[1]), p = (Math.min(...f) + Math.max(...f)) / 2, M = (Math.min(...b) + Math.max(...b)) / 2, x = {
			bottom: 0,
			right: 1,
			top: 2,
			left: 3
		}, m = x[i] * Math.PI / 2, g = (x[n] - x[i] + 4) % 4 === 3 ? -1 : 1, y = [], w = (v) => y.push({
			ring: v,
			top: l * (y.length + 1)
		}), A = (v, N, _, U) => w([
			[v, N],
			[v + _, N],
			[v + _, N + U],
			[v, N + U]
		]), k = (v, N, _, U, O) => {
			for (let F = 0; F < O; F++) {
				const H = (D, K) => [v - K * Math.cos(U * D / O), N + K * Math.sin(U * D / O)];
				w([
					H(F, _),
					H(F, _ + u),
					H(F + 1, _ + u),
					H(F + 1, _)
				]);
			}
		};
		if (a === "straight") for (let v = 0; v < r; v++) A(0, v * d, u, d);
		else if (a === "straight_landing" || a === "l_landing") {
			const v = Math.floor(r / 2), N = v * d;
			for (let _ = 0; _ < v; _++) A(0, _ * d, u, d);
			A(0, N, u, u);
			for (let _ = 0; _ < r - v - 1; _++) a === "l_landing" ? A(u + _ * d, N, d, u) : A(0, N + u + _ * d, u, d);
		} else if (a === "three_u") {
			if (r < 5) throw Error("Drei Läufe erfordern mindestens fünf Auftritte.");
			const v = Math.floor((r - 2) / 3), N = r - 2 - 2 * v, _ = v * d;
			for (let U = 0; U < v; U++) A(0, U * d, u, d);
			A(0, _, u, u);
			for (let U = 0; U < N; U++) A(u + U * d, _, d, u);
			A(u + N * d, _, u, u);
			for (let U = 0; U < v; U++) A(u + N * d, _ - (U + 1) * d, u, d);
		} else if (a === "split_t" || a === "split_e" || a === "merge_t" || a === "merge_e") {
			const v = a.endsWith("_t"), N = Math.floor(r / 2), _ = N * d, U = u + .15;
			for (let O = 0; O < N; O++) A(0, O * d, u, d);
			A(v ? 0 : -U, _, v ? u : 2 * U + u, u);
			for (const O of [-1, 1]) for (let F = 0; F < r - N - 1; F++) v ? A(O === 1 ? u + F * d : -(F + 1) * d, _, d, u) : A(O * U, _ - (F + 1) * d, u, d), y[y.length - 1].top = (N + 2 + F) * l;
			if (a.startsWith("merge")) for (const O of y) O.top = c - O.top;
		} else if (a === "spiral") {
			const v = Math.max(.08, d * Math.max(10, Math.min(18, r)) / (2 * Math.PI) - u * .55);
			k(v + u, 0, v, r * d / (v + .55 * u), r);
		} else {
			const v = a === "quarter_turn", N = v ? Math.PI / 2 : Math.PI, _ = a === "u_shaped" ? 1 : Math.max(2, Math.round((.1 + u / 2) * N / d));
			if (r < _ + 2) throw Error("Für die Wende sind mehr Auftritte erforderlich.");
			const U = Math.floor((r - _) / 2), O = U * d;
			for (let F = 0; F < U; F++) A(0, F * d, u, d);
			a === "u_shaped" ? A(0, O, 2 * u + .2, u) : k(u + .1, O, .1, N, _);
			for (let F = 0; F < r - U - _; F++) v ? A(u + .1 + F * d, O + .1, d, u) : A(u + .2, O - (F + 1) * d, u, d);
		}
		const z = y.flatMap((v) => v.ring), T = (v) => (Math.min(...z.map((N) => N[v])) + Math.max(...z.map((N) => N[v]))) / 2, C = T(0), R = T(1);
		function B([v, N]) {
			let _ = !1;
			for (let U = 0; U < e.length; U++) {
				const [O, F] = e[U], [H, D] = e[(U + 1) % e.length];
				if (Math.abs((v - O) * (D - F) - (N - F) * (H - O)) < 1e-7 && (v - O) * (v - H) <= 1e-7 && (N - F) * (N - D) <= 1e-7) return !0;
				F > N != D > N && v < O + (H - O) * (N - F) / (D - F) && (_ = !_);
			}
			return _;
		}
		for (const v of y) if (v.ring = v.ring.map(([N, _]) => [p + g * (N - C) * Math.cos(m) - (_ - R) * Math.sin(m), M - g * (N - C) * Math.sin(m) - (_ - R) * Math.cos(m)]), t.direction === "down" && (v.top = c - v.top), v.ring.some((N, _) => {
			const U = v.ring[(_ + 1) % 4];
			return !B(N) || !B([(N[0] + U[0]) / 2, (N[1] + U[1]) / 2]);
		})) throw Error("Lauf passt nicht in die Fläche. Antritt, Typ oder Maße anpassen.");
		const j = [], I = t.construction || "solid";
		for (const v of y) {
			const N = I === "solid" ? l : Math.min(l * .42, I === "glass" ? .032 : .055);
			if (j.push({
				...v,
				thickness: N
			}), I === "solid") continue;
			const _ = v.ring, U = (q, Z) => Math.hypot(_[q][0] - _[Z][0], _[q][1] - _[Z][1]), O = U(0, 1) >= U(1, 2) ? 0 : 1, F = (q, Z) => {
				const st = _[(O + q) % 4], X = _[(O + (q === 0 ? 1 : 2)) % 4];
				return [st[0] + Z * (X[0] - st[0]), st[1] + Z * (X[1] - st[1])];
			}, H = (q, Z, st, X) => {
				j.push({
					ring: [
						F(0, q),
						F(0, Z),
						F(3, Z),
						F(3, q)
					],
					top: st,
					thickness: X
				});
			}, D = I.includes("stringer"), K = D ? 0 : .16;
			if (I !== "folded") for (const q of [K, .92 - K]) H(q, q + .08, v.top + (D ? .065 : -N), l + (D ? .11 : .055));
			if (I.startsWith("closed") || I === "folded") {
				const q = (Z) => {
					const st = F(0, Z), X = F(3, Z);
					return [.88 * st[0] + .12 * X[0], .88 * st[1] + .12 * X[1]];
				};
				j.push({
					ring: [
						F(0, 0),
						F(0, 1),
						q(1),
						q(0)
					],
					top: v.top - N,
					thickness: l
				});
			}
		}
		return {
			slabs: y,
			parts: j,
			going: d,
			rise: l,
			height: c
		};
	}
	function Oh(e, t, a, i = 1) {
		const { parts: n } = Eh(e, a), s = [];
		for (const { ring: o, top: h, thickness: c } of n) {
			const l = [h - c, h].flatMap((u) => o.map(([f, b]) => [
				f * i,
				(t + u) * i,
				b * i
			])), d = (o[1][1] - o[0][1]) * (o[2][0] - o[0][0]) - (o[1][0] - o[0][0]) * (o[2][1] - o[0][1]);
			for (const u of [
				[
					4,
					5,
					6,
					7
				],
				[
					3,
					2,
					1,
					0
				],
				[
					0,
					1,
					5,
					4
				],
				[
					1,
					2,
					6,
					5
				],
				[
					2,
					3,
					7,
					6
				],
				[
					3,
					0,
					4,
					7
				]
			]) {
				d < 0 && u.reverse();
				for (const f of [
					0,
					1,
					2,
					0,
					2,
					3
				]) s.push(...l[u[f]]);
			}
		}
		const r = new At();
		return r.setAttribute("position", new ot(s, 3)), r.computeVertexNormals(), r;
	}
	const Fh = Object.freeze({
		stairType: "straight",
		heightMm: 3e3,
		strideMm: 630,
		widthMm: 1e3,
		treadCount: 15,
		startSide: "bottom",
		endSide: "top",
		direction: "up"
	}), Uh = 4096;
	function pa(e) {
		return Rh(e);
	}
	function Ph(e) {
		return `cell_${e}`;
	}
	function As(e) {
		try {
			return ds(e, 0, {
				min: -1,
				max: Number.MAX_SAFE_INTEGER
			}) !== 0;
		} catch {
			return !1;
		}
	}
	const Hh = [
		{
			axis: 0,
			sign: 1,
			uAxis: 1,
			vAxis: 2,
			normal: [
				1,
				0,
				0
			]
		},
		{
			axis: 0,
			sign: -1,
			uAxis: 2,
			vAxis: 1,
			normal: [
				-1,
				0,
				0
			]
		},
		{
			axis: 1,
			sign: 1,
			uAxis: 2,
			vAxis: 0,
			normal: [
				0,
				1,
				0
			]
		},
		{
			axis: 1,
			sign: -1,
			uAxis: 0,
			vAxis: 2,
			normal: [
				0,
				-1,
				0
			]
		},
		{
			axis: 2,
			sign: 1,
			uAxis: 0,
			vAxis: 1,
			normal: [
				0,
				0,
				1
			]
		},
		{
			axis: 2,
			sign: -1,
			uAxis: 1,
			vAxis: 0,
			normal: [
				0,
				0,
				-1
			]
		}
	];
	function vs(e, t, a, i) {
		return e + i * (t + i * a);
	}
	function Vh() {
		return {
			positions: [],
			normals: [],
			uvs: [],
			indices: [],
			quadCount: 0
		};
	}
	function Dh(e, t, a, i, n, s, r, o, h) {
		const c = [
			0,
			0,
			0
		], l = [
			0,
			0,
			0
		], d = [
			0,
			0,
			0
		];
		c[a.axis] = i + (a.sign > 0 ? 1 : 0), c[a.uAxis] = n, c[a.vAxis] = s, l[a.uAxis] = r, d[a.vAxis] = o;
		const u = [
			t.chunkX * t.chunkSize,
			t.chunkY * t.chunkSize,
			t.chunkZ * t.chunkSize
		], f = [
			c,
			c.map((p, M) => p + l[M]),
			c.map((p, M) => p + l[M] + d[M]),
			c.map((p, M) => p + d[M])
		], b = e.positions.length / 3;
		for (const p of f) e.positions.push((u[0] + p[0]) * h, (u[1] + p[1]) * h, (u[2] + p[2]) * h), e.normals.push(...a.normal);
		e.uvs.push(0, 0, r, 0, r, o, 0, o), e.indices.push(b, b + 1, b + 2, b, b + 2, b + 3), e.quadCount += 1;
	}
	function Xh(e, t) {
		const a = new rr();
		a.name = `chunk:${e.chunkKey}`, a.userData.chunkKey = e.chunkKey;
		const i = kt(e.cellSize, 1, {
			min: 1e-6,
			max: 1e3
		}), n = Math.min(e.cells.length, Uh), s = e.chunkSize, r = /* @__PURE__ */ new Map();
		function o(u, f, b) {
			if (u >= 0 && u < s && f >= 0 && f < s && b >= 0 && b < s) {
				const p = vs(u, f, b, s);
				return p >= n ? 0 : ds(e.cells[p], 0, {
					min: 0,
					max: Number.MAX_SAFE_INTEGER
				});
			}
			return t && t(e.chunkX * s + u, e.chunkY * s + f, e.chunkZ * s + b) ? 1 : 0;
		}
		for (const u of Hh) for (let f = 0; f < s; f += 1) {
			const b = new Int32Array(s * s);
			for (let p = 0; p < s; p += 1) for (let M = 0; M < s; M += 1) {
				const x = [
					0,
					0,
					0
				];
				x[u.axis] = f, x[u.uAxis] = M, x[u.vAxis] = p;
				const m = o(x[0], x[1], x[2]);
				if (!As(m)) continue;
				const g = [...x];
				g[u.axis] += u.sign, !As(o(g[0], g[1], g[2])) && (b[M + p * s] = m);
			}
			for (let p = 0; p < s; p += 1) for (let M = 0; M < s;) {
				const x = b[M + p * s];
				if (x <= 0) {
					M += 1;
					continue;
				}
				let m = 1;
				for (; M + m < s && b[M + m + p * s] === x;) m += 1;
				let g = 1;
				t: for (; p + g < s;) {
					for (let w = 0; w < m; w += 1) if (b[M + w + (p + g) * s] !== x) break t;
					g += 1;
				}
				let y = r.get(x);
				y || (y = Vh(), r.set(x, y)), Dh(y, e, u, f, M, p, m, g, i);
				for (let w = 0; w < g; w += 1) for (let A = 0; A < m; A += 1) b[M + A + (p + w) * s] = 0;
				M += m;
			}
		}
		const h = [], c = [], l = [];
		let d = 0;
		for (const [u, f] of r.entries()) {
			const b = Tt(e.paletteByCellValue.get(u) ?? null);
			b.name = Ph(u);
			const p = new At();
			p.setAttribute("position", new ot(f.positions, 3)), p.setAttribute("normal", new ot(f.normals, 3)), p.setAttribute("uv", new ot(f.uvs, 2)), p.setIndex(f.indices), p.computeBoundingBox(), p.computeBoundingSphere();
			const M = new Jt(p, b);
			M.name = `chunk:${e.chunkKey}:cell:${u}`, M.frustumCulled = !0, M.castShadow = !1, M.receiveShadow = !0, M.userData.chunkKey = e.chunkKey, M.userData.cellValue = u, M.userData.quadCount = f.quadCount, a.add(M), h.push(M), c.push(b), l.push(p), d += f.quadCount;
		}
		return a.userData.quadCount = d, a.userData.triangleCount = d * 2, {
			chunkKey: e.chunkKey,
			group: a,
			meshes: h,
			materials: c,
			geometries: l,
			quadCount: d,
			triangleCount: d * 2
		};
	}
	function Jh(e, t) {
		if (!t.geometry) return e;
		const a = Tt(t.chunk.paletteByBlockTypeId.get("lod2_exterior_wall") ?? null);
		a.side = 2;
		const i = new Jt(t.geometry, a);
		return i.name = `lod2-wall-caps:${t.chunk.chunkKey}`, i.receiveShadow = !0, i.userData.chunkKey = t.chunk.chunkKey, i.userData.lod2WallCaps = !0, i.userData.cappedCellIndices = t.cappedCellIndices, i.userData.alignedCellIndices = t.alignedCellIndices, e.group.add(i), {
			...e,
			meshes: [...e.meshes, i],
			materials: [...e.materials, a],
			geometries: [...e.geometries, t.geometry]
		};
	}
	function Lh(e) {
		const t = (Array.isArray(e) ? e : []).map((a) => {
			if (!Array.isArray(a) || a.length < 2) return null;
			const i = Number(a[0]), n = Number(a[1]);
			return Number.isFinite(i) && Number.isFinite(n) ? [i, n] : null;
		}).filter((a) => a !== null);
		return t.length > 1 && Math.hypot(t[0][0] - t[t.length - 1][0], t[0][1] - t[t.length - 1][1]) < 1e-6 && t.pop(), t;
	}
	function Zi(e) {
		const t = Array.isArray(e.coordinates) ? e.coordinates : [];
		return (Ot(e.type, "Polygon") === "MultiPolygon" ? t : [t]).map((a) => Lh(Array.isArray(a) ? a[0] : null)).filter((a) => a.length >= 3);
	}
	function Ke(e) {
		return Zi(e.footprint);
	}
	function Wh(e, t, a) {
		const i = Zi(e);
		if (i.length === 0) return null;
		const n = i.map((h) => {
			const c = new Ja();
			c.moveTo(h[0][0] * a, -h[0][1] * a);
			for (const l of h.slice(1)) c.lineTo(l[0] * a, -l[1] * a);
			return c.closePath(), c;
		}), s = kt(e.height, 1, {
			min: .01,
			max: 256
		}) * a, r = kt(e.baseY, t, {
			min: -1e6,
			max: 1e6
		}) * a, o = new $r(n, {
			depth: s,
			bevelEnabled: !1,
			steps: 1,
			curveSegments: 1
		});
		return o.rotateX(-Math.PI / 2), o.translate(0, r, 0), o.computeVertexNormals(), o.computeBoundingBox(), o.computeBoundingSphere(), o;
	}
	function Kh(e, t, a) {
		const i = pa(e.metadata.geometryProfile), n = Ot(i["geometry.profile_id"], "").toLowerCase().replace(/-/g, "_"), s = Ot(i["geometry.primitive_shape"], "box").toLowerCase().replace(/-/g, "_"), r = Ot(i["geometry.axis"], "x").toLowerCase(), o = pa(e.metadata.interactionState), h = e.anchor ?? e.occupiedCells[0] ?? {
			x: 0,
			y: 0,
			z: 0
		}, c = t.paletteByBlockTypeId.get(e.fillBlockTypeId) ?? null, l = Math.max(.1, e.dimensions.x - .04), d = Math.max(.1, e.dimensions.y - .04), u = Math.max(.1, e.dimensions.z - .04), f = (j, I, v) => kt(i[j], I * 1e3, {
			min: 1,
			max: 256e3
		}) / 1e3 * a > v * a ? v * a : Math.max(.025 * a, kt(i[j], I * 1e3, {
			min: 1,
			max: 256e3
		}) / 1e3 * a), b = f("dimensions.width_mm", 1, l), p = f("dimensions.height_mm", 1, d), M = Ot(i["geometry.height_mode"], "dimensions").toLowerCase(), x = kt(i["geometry.height_fraction"], M === "half" ? .5 : 1, {
			min: .01,
			max: 32
		}), m = n === "half_block" || M === "half" ? Math.min(d * a, x * a) : p, g = f("dimensions.depth_mm", .12, u), y = h.x * a, w = h.y * a, A = h.z * a, k = [], z = [], T = [], C = (j, I, v) => {
			j.computeVertexNormals(), j.computeBoundingBox(), j.computeBoundingSphere();
			const N = new Jt(j, I);
			N.name = `vplib:${e.objectInstanceId}:${v}`, N.castShadow = !0, N.receiveShadow = !0, N.userData.objectInstanceId = e.objectInstanceId, N.userData.vplibParametric = !0, N.userData.vplibProfileId = n, N.userData.vplibInteractionKind = Ot(o.kind, "none"), N.userData.semanticObjectRef = e, k.push(N), z.includes(I) || z.push(I), T.push(j);
		}, R = (j, I) => {
			const v = Tt(c);
			v.userData.vectoplanExplicitAppearance = !0;
			const N = Ot(j, "");
			/^#[0-9a-f]{6}$/i.test(N) && v.color.set(N);
			const _ = kt(I, 1, {
				min: 0,
				max: 1
			});
			return _ < .999 && (v.transparent = !0, v.opacity = _, v.depthWrite = !1), v;
		}, B = (() => {
			const j = i["geometry.parts_json"];
			if (Array.isArray(j)) return j;
			if (typeof j != "string" || j.trim().length === 0) return [];
			try {
				const I = JSON.parse(j);
				return Array.isArray(I) ? I : [];
			} catch {
				return [];
			}
		})();
		if (n === "composite_parts" && B.length > 0) {
			for (const [j, I] of B.slice(0, 64).entries()) {
				const v = pa(I), N = (D, K) => {
					const q = v[D], Z = Array.isArray(q) ? q : [];
					return [
						kt(Z[0], K[0], {
							min: -1e3,
							max: 1e3
						}),
						kt(Z[1], K[1], {
							min: -1e3,
							max: 1e3
						}),
						kt(Z[2], K[2], {
							min: -1e3,
							max: 1e3
						})
					];
				}, _ = N("size", [
					1,
					1,
					1
				]).map((D) => Math.max(.001, Math.abs(D))), U = N("position", [
					0,
					0,
					0
				]), O = N("rotation", [
					0,
					0,
					0
				]), F = Ot(v.shape, "box").toLowerCase();
				let H;
				if (["cylinder", "pipe"].includes(F)) H = new Da(_[0] * a * .5, _[0] * a * .5, _[1] * a, 20);
				else if (F === "wedge") {
					const D = new Vt(_[0] * a, _[1] * a, _[2] * a), K = D.getAttribute("position");
					for (let q = 0; q < K.count; q += 1) K.getZ(q) < 0 && K.setY(q, K.getY(q) - _[1] * a * .5);
					K.needsUpdate = !0, H = D;
				} else H = new Vt(_[0] * a, _[1] * a, _[2] * a);
				H.rotateX(O[0] * Math.PI / 180), H.rotateY(O[1] * Math.PI / 180), H.rotateZ(O[2] * Math.PI / 180), H.translate(y + (U[0] + .5) * a, w + (U[1] + _[1] * .5) * a, A + (U[2] + .5) * a), C(H, R(v.color, v.opacity), Ot(v.part_id ?? v.id, `part-${j + 1}`));
			}
			return {
				meshes: k,
				materials: z,
				geometries: T
			};
		}
		if (n === "pipe_segment" || s === "pipe") {
			const j = f("dimensions.length_mm", 1, r === "y" ? d : r === "z" ? u : l), I = Math.max(.045 * a, Math.min(Math.max(.06 * a, Math.min(m, g)), .86 * a)), v = new Da(I * .5, I * .5, j, 20, 1, !1);
			return r === "x" && v.rotateZ(Math.PI / 2), r === "z" && v.rotateX(Math.PI / 2), v.translate(y + (r === "x" ? j * .5 : a * .5), w + (r === "y" ? j * .5 : a * .5), A + (r === "z" ? j * .5 : a * .5)), C(v, Tt(c), "pipe"), {
				meshes: k,
				materials: z,
				geometries: T
			};
		}
		if (n === "vertical_cylinder" || s === "cylinder") {
			const j = Math.max(.08 * a, Math.min(b, g, e.dimensions.x * a * .94)), I = new Da(j * .5, j * .5, m, 24, 1, !0);
			return I.translate(y + e.dimensions.x * a * .5, w + m * .5, A + e.dimensions.z * a * .5), C(I, Tt(c), "cylinder"), {
				meshes: k,
				materials: z,
				geometries: T
			};
		}
		if (n === "conveyor_segment" || s === "conveyor") {
			const j = Math.min(r === "z" ? b : g, .72 * a), I = r === "z" ? g : b, v = Math.max(.055 * a, Math.min(m, .18 * a)), N = y + e.dimensions.x * a * .5, _ = A + e.dimensions.z * a * .5, U = new Vt(r === "z" ? j : I, v, r === "z" ? I : Math.min(g, .72 * a));
			U.translate(N, w + v * 1.6, _), C(U, R("#334155", 1), "belt");
			const O = R("#94a3b8", 1);
			for (const F of [
				-.34,
				0,
				.34
			]) {
				const H = new Da(.075 * a, .075 * a, Math.min(g, .74 * a), 16);
				H.rotateZ(Math.PI / 2), r === "z" && H.rotateY(Math.PI / 2), H.translate(N + (r === "z" ? 0 : F * a), w + v * 2.15, _ + (r === "z" ? F * a : 0)), C(H, O, `roller-${F}`);
			}
			return {
				meshes: k,
				materials: z,
				geometries: T
			};
		}
		if (n === "stair_run" || s === "stairs") {
			const j = Math.max(2, Math.min(16, Math.round(Math.max(b, g) / (.22 * a)))), I = r === "x" ? b : g, v = r === "x" ? g : b, N = Tt(c);
			for (let _ = 0; _ < j; _ += 1) {
				const U = I / j, O = m * (_ + 1) / j, F = new Vt(r === "x" ? U : v, O, r === "x" ? v : U);
				F.translate(y + (r === "x" ? U * (_ + .5) : e.dimensions.x * a * .5), w + O * .5, A + (r === "x" ? e.dimensions.z * a * .5 : U * (_ + .5))), C(F, N, `step-${_ + 1}`);
			}
			return {
				meshes: k,
				materials: z,
				geometries: T
			};
		}
		if ([
			"block",
			"half_block",
			"slab",
			"wall_segment",
			"beam",
			"column"
		].includes(n)) {
			const j = new Vt(b, m, g);
			return j.translate(y + e.dimensions.x * a * .5, w + m * .5, A + e.dimensions.z * a * .5), C(j, Tt(c), n), {
				meshes: k,
				materials: z,
				geometries: T
			};
		}
		if (n === "thin_window") {
			const j = y + e.dimensions.x * a * .5, I = w + m * .5, v = A + a * .5, N = Math.max(.045 * a, Math.min(b, m) * .085), _ = Math.max(.055 * a, Math.min(g, .16 * a)), U = Tt(c), O = new no({
				color: 10214642,
				transparent: !0,
				opacity: .38,
				roughness: .08,
				metalness: 0,
				transmission: .35,
				depthWrite: !1,
				side: 2
			}), F = new Vt(Math.max(N, b - N * 2), Math.max(N, m - N * 2), Math.max(.018 * a, _ * .22));
			return F.translate(j, I, v), C(F, O, "glass"), [
				[
					b,
					N,
					j,
					w + N * .5
				],
				[
					b,
					N,
					j,
					w + m - N * .5
				],
				[
					N,
					Math.max(N, m - N * 2),
					y + (e.dimensions.x * a - b) * .5 + N * .5,
					I
				],
				[
					N,
					Math.max(N, m - N * 2),
					y + (e.dimensions.x * a + b) * .5 - N * .5,
					I
				]
			].forEach((H, D) => {
				const K = new Vt(H[0], H[1], _);
				K.translate(H[2], H[3], v), C(K, U, `frame-${D}`);
			}), {
				meshes: k,
				materials: z,
				geometries: T
			};
		}
		if (n === "hinged_door") {
			const j = Math.max(.055 * a, Math.min(g, .18 * a)), I = Math.max(.045 * a, Math.min(b * .07, .08 * a)), v = R("#334155", 1);
			[
				[
					I,
					m,
					y + I * .5,
					w + m * .5
				],
				[
					I,
					m,
					y + b - I * .5,
					w + m * .5
				],
				[
					b,
					I,
					y + b * .5,
					w + m - I * .5
				]
			].forEach((O, F) => {
				const H = new Vt(O[0], O[1], j * 1.25);
				H.translate(O[2], O[3], A + a * .5), C(H, v, `door-frame-${F + 1}`);
			});
			const N = new Vt(b, m, j);
			N.translate(b * .5, m * .5, 0);
			const _ = Zo(o.open, !1);
			_ && N.rotateY(-Math.PI / 2), N.translate(y + .035 * a, w, A + a * .5), C(N, Tt(c), "door-panel");
			const U = new io(Math.max(.025 * a, I * .42), 14, 10);
			return U.translate(b * .82, m * .52, -j * .62), _ && U.rotateY(-Math.PI / 2), U.translate(y + .035 * a, w, A + a * .5), C(U, R("#d4af37", 1), "door-handle"), {
				meshes: k,
				materials: z,
				geometries: T
			};
		}
		return {
			meshes: k,
			materials: z,
			geometries: T
		};
	}
	function Yh(e, t, a) {
		const i = Zi(e);
		if (i.length === 0) return null;
		const n = i.map((o) => {
			const h = new Ja();
			h.moveTo(o[0][0] * a, -o[0][1] * a);
			for (const c of o.slice(1)) h.lineTo(c[0] * a, -c[1] * a);
			return h.closePath(), h;
		}), s = kt(e.baseY, t, {
			min: -1e6,
			max: 1e6
		}) * a, r = new eo(n);
		return r.rotateX(-Math.PI / 2), r.translate(0, s + Math.max(.018, a * .018), 0), r.computeBoundingBox(), r.computeBoundingSphere(), r;
	}
	function qh(e, t) {
		if (typeof document > "u") return null;
		const a = Ke(e).flat();
		if (a.length < 3) return null;
		const i = Math.min(...a.map((x) => x[0])), n = Math.max(...a.map((x) => x[0])), s = Math.min(...a.map((x) => x[1])), r = Math.max(...a.map((x) => x[1])), o = Ot(e.metadata.label, "Raum"), h = Math.max(0, (n - i) * (r - s)), c = kt(e.metadata.areaM2, h, {
			min: 0,
			max: 1e7
		}), l = document.createElement("canvas");
		l.width = 512, l.height = 176;
		const d = l.getContext("2d");
		if (!d) return null;
		d.clearRect(0, 0, l.width, l.height), d.fillStyle = "rgba(255,255,255,.92)", d.strokeStyle = "rgba(21,128,61,.7)", d.lineWidth = 5, d.beginPath(), d.roundRect(8, 8, l.width - 16, l.height - 16, 24), d.fill(), d.stroke(), d.fillStyle = "#14532d", d.font = "700 54px system-ui, sans-serif", d.textAlign = "center", d.fillText(o.slice(0, 32), l.width / 2, 74), d.fillStyle = "#166534", d.font = "600 42px system-ui, sans-serif", d.fillText(`${c.toFixed(2)} m²`, l.width / 2, 132);
		const u = new Mr(l);
		u.colorSpace = _t;
		const b = new br(new vn({
			map: u,
			depthTest: !1,
			depthWrite: !1
		})), p = kt(e.footprint.baseY, e.occupiedCells[0]?.y ?? 0, {
			min: -1e6,
			max: 1e6
		});
		b.position.set((i + n) * .5 * t, (p + .08) * t, (s + r) * .5 * t);
		const M = Math.max(2.8, Math.min(7, (n - i) * .65)) * t;
		return b.scale.set(M, M * (l.height / l.width), 1), b.renderOrder = 96, b.userData.semanticRoomLabel = !0, b.userData.objectInstanceId = e.objectInstanceId, b;
	}
	function Gh(e, t) {
		const a = t.map((i) => [[...i, i[0]]]);
		return t.length === 1 ? {
			...e,
			type: "Polygon",
			coordinates: a[0]
		} : {
			...e,
			type: "MultiPolygon",
			coordinates: a
		};
	}
	function Zh(e, t) {
		const a = Ke(e), i = Ke(t);
		if (a.length === 0 || i.length === 0) return !1;
		const n = (r) => ({
			minX: Math.min(...r.map((o) => o[0])),
			maxX: Math.max(...r.map((o) => o[0])),
			minZ: Math.min(...r.map((o) => o[1])),
			maxZ: Math.max(...r.map((o) => o[1]))
		}), s = .03;
		return a.some((r) => i.some((o) => {
			const h = n(r), c = n(o);
			return h.minX <= c.maxX + s && h.maxX + s >= c.minX && h.minZ <= c.maxZ + s && h.maxZ + s >= c.minZ;
		}));
	}
	function $i(e) {
		const t = [];
		for (const a of e) {
			const i = a.mergeKey ? t.findIndex((r) => r.mergeKey === a.mergeKey && r.objectTypeId === a.objectTypeId && a.objectTypeId !== "space_room" && a.objectTypeId !== "planning_build_area" && r.fillBlockTypeId === a.fillBlockTypeId && Zh(r, a)) : -1;
			if (i < 0) {
				t.push(a);
				continue;
			}
			const n = t[i], s = [...Ke(n), ...Ke(a)];
			t[i] = {
				...n,
				objectInstanceId: `${n.objectInstanceId}+${a.objectInstanceId}`,
				footprint: Gh(n.footprint, s),
				occupiedCells: [...n.occupiedCells, ...a.occupiedCells]
			};
		}
		return t;
	}
	function $h(e, t) {
		if (t.length === 0) return e;
		const a = [...e.cells];
		for (const i of $i(t)) if (i.metadata.voxelOccupancy !== "none") for (const n of i.occupiedCells) {
			const s = n.x - e.chunkX * e.chunkSize, r = n.y - e.chunkY * e.chunkSize, o = n.z - e.chunkZ * e.chunkSize;
			s < 0 || r < 0 || o < 0 || s >= e.chunkSize || r >= e.chunkSize || o >= e.chunkSize || (a[vs(s, r, o, e.chunkSize)] = 0);
		}
		return {
			...e,
			cells: a
		};
	}
	function Qh(e, t, a, i) {
		const n = [], s = [], r = [];
		for (const o of $i(a)) {
			if (o.objectTypeId === "building_facade_source" || o.primaryChunkKey !== t.chunkKey && o.metadata.renderProfile !== "construction-grid") continue;
			const h = kt(t.cellSize, 1, {
				min: 1e-6,
				max: 1e3
			});
			if (Qn(o)) {
				const m = Kh(o, t, h);
				for (const g of m.meshes) e.group.add(g);
				n.push(...m.meshes), s.push(...m.materials), r.push(...m.geometries);
				continue;
			}
			if (o.objectTypeId === "building_roof") {
				const m = zh(o.objectInstanceId, o.metadata.roofCalculation, t.chunkRevision), g = yh(m, {
					scale: h,
					semanticObjectRef: o,
					objectInstanceId: o.objectInstanceId
				});
				for (const A of g.meshes) e.group.add(A);
				n.push(...g.meshes), s.push(...g.materials), r.push(...g.geometries);
				const y = ws(o.metadata.solar), w = kh(Ih(m, y), y.module);
				w && (w.scale.setScalar(h), w.userData = {
					...g.meshes[0]?.userData,
					semanticRoof: !0,
					objectInstanceId: o.objectInstanceId,
					semanticObjectRef: o,
					solarArray: !0
				}, e.group.add(w), n.push(w), s.push(w.material), r.push(w.geometry));
				continue;
			}
			if (o.metadata.renderProfile === "construction-grid") {
				if (i) continue;
				const m = Zn(o.metadata.constructionCells, o.occupiedCells).filter((g) => Math.floor(g.x / t.chunkSize) === t.chunkX && Math.floor(g.y / t.chunkSize) === t.chunkY && Math.floor(g.z / t.chunkSize) === t.chunkZ);
				for (const [g, y] of Yn(m, o.fillBlockTypeId, !!o.metadata.lod2BuildingId)) {
					const w = Tt(o.metadata.lod2BuildingId ? { blockTypeId: "lod2_exterior_wall" } : t.paletteByBlockTypeId.get(g) ?? { blockTypeId: g }), A = qn(y, w, h);
					A ? (A.name = `construction:${o.objectInstanceId}:${g}`, A.userData.semanticObjectRef = o, A.userData.objectInstanceId = o.objectInstanceId, A.userData.constructionGrid = !0, A.userData.constructionCells = y, e.group.add(A), n.push(A), s.push(w), r.push(A.geometry)) : w.dispose();
				}
				continue;
			}
			if (o.metadata.renderProfile === "voxel-only") continue;
			const c = Number(o.metadata.heightMm), l = o.metadata.source === "vectoplan-cad" && Number.isFinite(c) && c > 0 ? {
				...o.footprint,
				height: c / (h * 1e3)
			} : o.footprint;
			let d = null;
			if (o.objectTypeId === "building_stair" && o.metadata.stairParameters) {
				const m = {
					...Fh,
					...pa(o.metadata.stairParameters)
				};
				try {
					d = Oh(Ke(o)[0] ?? [], Number(l.baseY ?? 0), m, h);
				} catch {}
			}
			d ??= Wh(l, o.occupiedCells[0]?.y ?? 0, h);
			const u = o.objectTypeId === "planning_build_area", f = o.objectTypeId === "space_room" || u ? Yh(o.footprint, o.occupiedCells[0]?.y ?? 0, h) : null, b = f ?? d;
			if (!b) continue;
			f && d && d.dispose();
			const p = t.paletteByBlockTypeId.get(o.fillBlockTypeId) ?? null, M = o.objectTypeId === "building_stair" && pa(o.metadata.stairParameters)?.construction === "glass" ? new Dt({
				color: 11656939,
				roughness: .2,
				transparent: !0,
				opacity: .62,
				depthWrite: !1,
				side: 2
			}) : o.objectTypeId === "space_room" || u ? new ki({
				color: u ? 1013358 : 2278750,
				transparent: !0,
				opacity: u ? .28 : .22,
				depthWrite: !1,
				side: 2,
				toneMapped: !1
			}) : Tt(p), x = new Jt(b, M);
			if (x.name = `semantic:${o.objectInstanceId}`, x.castShadow = !1, x.receiveShadow = !0, x.userData.objectInstanceId = o.objectInstanceId, x.userData.semanticFootprint = !0, x.userData.semanticRoom = o.objectTypeId === "space_room", x.userData.semanticPlanningBuildArea = u, x.userData.semanticObjectRef = o, x.userData.roomType = o.metadata.roomType, x.userData.roomLabel = o.metadata.label, e.group.add(x), o.objectTypeId === "space_room" || u) {
				const m = qh(o, h);
				m && (e.group.add(m), s.push(m.material));
			}
			n.push(x), s.push(M), r.push(b);
		}
		if (i) for (const o of i.buffers) {
			const h = i.groups[o.id];
			if (!h) continue;
			const c = Tt(h.ref.metadata.lod2BuildingId ? { blockTypeId: "lod2_exterior_wall" } : t.paletteByBlockTypeId.get(h.blockTypeId) ?? { blockTypeId: h.blockTypeId }), l = To(o, h, c);
			e.group.add(l), n.push(l), s.push(c), r.push(l.geometry);
		}
		else Gn(n);
		return {
			...e,
			meshes: [...e.meshes, ...n],
			materials: [...e.materials, ...s],
			geometries: [...e.geometries, ...r]
		};
	}
	const ae = 1e-7;
	function tc(e, t, a, i) {
		const n = t + e.chunkSize * (a + e.chunkSize * i), s = Number(e.cells[n] ?? 0);
		if (s <= 0 || !e.paletteByCellValue.get(s)?.blockTypeId.startsWith("system_terrain")) return null;
		const r = e.raw.metadata?.terrainSurface;
		if (r?.schemaVersion !== "terrain-cut-cells.v1" || r.fullCellIndices?.includes(n)) return null;
		const o = e.chunkSize + 1, h = r.cornerHeights;
		if (!h || h.length !== o * o) return null;
		const c = [
			h[t + o * i],
			h[t + 1 + o * i],
			h[t + 1 + o * (i + 1)],
			h[t + o * (i + 1)]
		];
		if (!c.every(Number.isFinite)) return null;
		const l = e.chunkY * e.chunkSize + a;
		return Math.min(...c) >= l + 1 - ae ? null : {
			x: e.chunkX * e.chunkSize + t,
			y: l,
			z: e.chunkZ * e.chunkSize + i,
			heights: c
		};
	}
	function ga(e, t) {
		const a = [];
		for (let i = 0; i < e.length; i++) {
			const n = e[i], s = e[(i + 1) % e.length], r = t(n), o = t(s);
			if (r >= -ae && a.push(n), r > ae && o < -ae || r < -ae && o > ae) {
				const h = r / (r - o);
				a.push({
					x: n.x + (s.x - n.x) * h,
					y: n.y + (s.y - n.y) * h,
					z: n.z + (s.z - n.z) * h
				});
			}
		}
		return a;
	}
	function ec(e) {
		const { x: t, y: a, z: i, heights: n } = e, s = [
			{
				x: t,
				y: n[0],
				z: i
			},
			{
				x: t + 1,
				y: n[1],
				z: i
			},
			{
				x: t + 1,
				y: n[2],
				z: i + 1
			},
			{
				x: t,
				y: n[3],
				z: i + 1
			}
		], r = [];
		function o(h, c = !1, l = "surface") {
			for (let d = 1; d + 1 < h.length; d++) {
				const u = c ? [
					h[0],
					h[d + 1],
					h[d]
				] : [
					h[0],
					h[d],
					h[d + 1]
				], [f, b, p] = u, M = b.x - f.x, x = b.y - f.y, m = b.z - f.z, g = p.x - f.x, y = p.y - f.y, w = p.z - f.z;
				Math.hypot(x * w - m * y, m * g - M * w, M * y - x * g) > ae && r.push({
					points: u,
					face: l
				});
			}
		}
		for (const h of [[
			0,
			1,
			2
		], [
			0,
			2,
			3
		]]) {
			const c = h.map((l) => s[l]);
			o(ga(ga(c, (l) => l.y - a), (l) => a + 1 - l.y), !0), o(ga(c, (l) => l.y - a - 1).map((l) => ({
				...l,
				y: a + 1
			})), !0, "top"), o(ga(c, (l) => l.y - a).map((l) => ({
				...l,
				y: a
			})), !1, "bottom");
		}
		for (let h = 0; h < 4; h++) {
			let c = s[h], l = s[(h + 1) % 4];
			if (!(c.y <= a + ae && l.y <= a + ae)) {
				if (c.y < a) {
					const d = (a - c.y) / (l.y - c.y);
					c = {
						x: c.x + (l.x - c.x) * d,
						y: a,
						z: c.z + (l.z - c.z) * d
					};
				}
				if (l.y < a) {
					const d = (a - l.y) / (c.y - l.y);
					l = {
						x: l.x + (c.x - l.x) * d,
						y: a,
						z: l.z + (c.z - l.z) * d
					};
				}
				o(ga([
					c,
					l,
					{
						...l,
						y: a
					},
					{
						...c,
						y: a
					}
				], (d) => a + 1 - d.y), !1, [
					"south",
					"east",
					"north",
					"west"
				][h]);
			}
		}
		return r;
	}
	function ac(e, t) {
		if (!e.raw.metadata?.terrainSurface) return {
			chunk: e,
			surfaces: []
		};
		const a = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), n = e.raw.metadata.terrainSurface.cornerNormals, s = e.chunkSize + 1, r = n?.length === s * s * 3 && n.every(Number.isFinite), o = {
			top: [
				0,
				1,
				0
			],
			bottom: [
				0,
				-1,
				0
			],
			west: [
				-1,
				0,
				0
			],
			east: [
				1,
				0,
				0
			],
			south: [
				0,
				0,
				-1
			],
			north: [
				0,
				0,
				1
			]
		}, h = (f, b, p) => f >= 0 && f < e.chunkSize && b >= 0 && b < e.chunkSize && p >= 0 && p < e.chunkSize ? Number(e.cells[f + e.chunkSize * (b + e.chunkSize * p)]) !== 0 : t?.(f + e.chunkX * e.chunkSize, b + e.chunkY * e.chunkSize, p + e.chunkZ * e.chunkSize) ?? !1;
		let c = null;
		const l = e.chunkSize, d = e.cellSize;
		for (let f = 0; f < l; f++) for (let b = 0; b < l; b++) for (let p = 0; p < l; p++) {
			const M = tc(e, p, b, f);
			if (!M) continue;
			const x = p + l * (b + l * f), m = Number(e.cells[x]);
			c ??= Array.from(e.cells), c[x] = 0;
			let g = a.get(m);
			g || (g = [], a.set(m, g));
			let y = i.get(m);
			y || (y = [], i.set(m, y));
			for (const w of ec(M)) {
				const A = w.face && w.face !== "surface" ? o[w.face] : null;
				if (A && h(p + A[0], b + A[1], f + A[2])) continue;
				const [k, z, T] = w.points, C = new S().crossVectors(new S(z.x - k.x, z.y - k.y, z.z - k.z), new S(T.x - k.x, T.y - k.y, T.z - k.z)).normalize();
				for (const R of w.points) if (g.push(R.x * d, R.y * d, R.z * d), r && w.face === "surface") {
					const B = R.x - M.x, j = R.z - M.z, I = [
						p + s * f,
						p + 1 + s * f,
						p + 1 + s * (f + 1),
						p + s * (f + 1)
					], v = [
						(1 - B) * (1 - j),
						B * (1 - j),
						B * j,
						(1 - B) * j
					], N = new S();
					for (let _ = 0; _ < 4; _++) N.addScaledVector(new S().fromArray(n, I[_] * 3), v[_]);
					N.normalize(), y.push(N.x, N.y, N.z);
				} else y.push(C.x, C.y, C.z);
			}
		}
		const u = [...a].map(([f, b]) => {
			const p = new At();
			return p.setAttribute("position", new ot(b, 3)), p.setAttribute("uv", new ot(b.flatMap((M, x) => x % 3 === 0 ? [b[x], b[x + 2]] : []), 2)), p.setAttribute("normal", new ot(i.get(f), 3)), p.computeBoundingBox(), p.computeBoundingSphere(), {
				cellValue: f,
				geometry: p
			};
		});
		return {
			chunk: c ? {
				...e,
				cells: c
			} : e,
			surfaces: u
		};
	}
	const Is = "vectoplan-render-artifact.v12", ks = new TextEncoder();
	new TextDecoder();
	function ic(e) {
		const t = [], a = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map(), s = [];
		function r(x) {
			if (!x || typeof x != "object" || ArrayBuffer.isView(x)) return;
			const m = i.get(x) ?? 0;
			if (i.set(x, m + 1), !m) for (const g of Object.values(x)) r(g);
		}
		r(e);
		const o = (x) => Array.isArray(x) ? x.map(h) : Object.fromEntries(Object.entries(x).map(([m, g]) => [m, h(g)]));
		function h(x) {
			if (!x || typeof x != "object") return x;
			if (ArrayBuffer.isView(x)) {
				const m = x;
				let g = a.get(m);
				return g === void 0 && (g = t.length, a.set(m, g), t.push(m)), { $renderBuffer: g };
			}
			if ((i.get(x) ?? 0) > 1 || Object.hasOwn(x, "$renderBuffer") || Object.hasOwn(x, "$renderReference")) {
				let m = n.get(x);
				return m === void 0 && (m = s.length, n.set(x, m), s.push(null), s[m] = o(x)), { $renderReference: m };
			}
			return o(x);
		}
		const c = h(e), l = ks.encode(JSON.stringify({
			root: c,
			shared: s
		})), d = ks.encode(JSON.stringify(t.map((x) => ({
			type: x.constructor.name,
			length: x.length
		}))));
		let u = Math.ceil((8 + l.byteLength + d.byteLength) / 8) * 8;
		for (const x of t) u += Math.ceil(x.byteLength / 8) * 8;
		const f = new ArrayBuffer(u), b = new DataView(f), p = new Uint8Array(f);
		b.setUint32(0, l.byteLength, !0), b.setUint32(4, d.byteLength, !0), p.set(l, 8), p.set(d, 8 + l.byteLength);
		let M = Math.ceil((8 + l.byteLength + d.byteLength) / 8) * 8;
		for (const x of t) p.set(new Uint8Array(x.buffer, x.byteOffset, x.byteLength), M), M += Math.ceil(x.byteLength / 8) * 8;
		return f;
	}
	function nc(e) {
		e.computeBoundingBox(), e.computeBoundingSphere();
		const t = {};
		for (const [a, i] of Object.entries(e.attributes)) {
			if (i.isInterleavedBufferAttribute) throw new Error("Interleaved geometry must be normalized by its compiler.");
			t[a] = {
				array: i.array,
				itemSize: i.itemSize,
				normalized: i.normalized
			};
		}
		return {
			attributes: t,
			index: e.index?.array ?? null,
			groups: e.groups,
			bounds: [...e.boundingBox.min.toArray(), ...e.boundingBox.max.toArray()],
			sphere: [...e.boundingSphere.center.toArray(), e.boundingSphere.radius],
			userData: e.userData
		};
	}
	function sc(e, t, a) {
		const i = performance.now(), n = {}, s = e.snapshot, r = {
			...s,
			cells: t,
			paletteByCellValue: new Map(s.palette.map((m) => [m.cellValue, m])),
			paletteByBlockTypeId: new Map(s.palette.map((m) => [m.blockTypeId, m]))
		}, o = r.chunkSize, h = (m, g, y) => (m -= r.chunkX * o, g -= r.chunkY * o, y -= r.chunkZ * o, m >= 0 && m < o && g >= 0 && g < o && y >= 0 && y < o ? t[m + o * (g + o * y)] > 0 : m < 0 ? !!a.negativeX[g + y * o] : m >= o ? !!a.positiveX[g + y * o] : g < 0 ? !!a.negativeY[m + y * o] : g >= o ? !!a.positiveY[m + y * o] : y < 0 ? !!a.negativeZ[m + g * o] : !!a.positiveZ[m + g * o]), c = Vo($h(r, e.refs), e.roofs, h);
		n.wallCapsMs = performance.now() - i;
		const l = performance.now(), d = ac(c.chunk, h);
		n.terrainMs = performance.now() - l;
		const u = performance.now(), f = Co(r, $i(e.refs)), b = $n(f.map((m) => m.request));
		let p = Xh(d.chunk, h);
		p = Jh(Qh(p, r, e.refs, {
			groups: f,
			buffers: b
		}), c);
		const M = [...p.meshes];
		for (const m of d.surfaces) {
			const g = new Jt(m.geometry, Tt(r.paletteByCellValue.get(m.cellValue) ?? null));
			g.name = `chunk:${r.chunkKey}:terrain-cut:${m.cellValue}`, g.userData = {
				chunkKey: r.chunkKey,
				cellValue: m.cellValue,
				terrainSurface: !0
			}, g.receiveShadow = !0, M.push(g);
		}
		n.geometryMs = performance.now() - u;
		const x = M.map((m) => (m.updateMatrix(), {
			name: m.name,
			geometry: nc(m.geometry),
			matrix: m.matrix.toArray(),
			material: Array.isArray(m.material) ? m.material.map((g) => g.toJSON()) : m.material.toJSON(),
			...m.isInstancedMesh ? {
				instances: m.instanceMatrix.array,
				instanceCount: m.count
			} : {},
			userData: m.userData,
			castShadow: m.castShadow,
			receiveShadow: m.receiveShadow,
			renderOrder: m.renderOrder
		}));
		for (const m of M) {
			m.geometry.dispose();
			for (const g of Array.isArray(m.material) ? m.material : [m.material]) g.dispose();
		}
		return n.totalMs = performance.now() - i, {
			version: Is,
			chunkKey: r.chunkKey,
			revision: e.revision,
			meshes: x,
			quadCount: p.quadCount,
			triangleCount: x.reduce((m, g) => m + (g.geometry.index?.length ?? g.geometry.attributes.position.array.length / 3) / 3 * (g.instanceCount ?? 1), 0),
			timings: n
		};
	}
	const Ns = Object.freeze({
		targetFrameMs: 1e3 / 60,
		mainSliceMs: 2,
		installBytesPerFrame: 1024 * 1024,
		presentationBytesPerFrame: 4 * 1024 * 1024,
		presentationTransitionsPerFrame: 8,
		geometryBytes: 256 * 1024 * 1024,
		artifactBytes: 96 * 1024 * 1024,
		aggregateBytes: 32 * 1024 * 1024,
		aggregateJobBytes: 4 * 1024 * 1024,
		aggregateMembers: 16,
		planningModelBytes: 64 * 1024 * 1024,
		maxPendingBuilds: 256,
		maxDownloads: 2,
		screenErrorPixels: 2,
		protectedRadius: 48
	});
	function rc(e) {
		if (!Number.isSafeInteger(e) || e < 0) throw new RangeError("Render bytes must be a non-negative safe integer.");
	}
	var oc = class {
		entries = /* @__PURE__ */ new Map();
		usedBytes = 0;
		get bytes() {
			return this.usedBytes;
		}
		constructor(e, t = () => {}) {
			this.maxBytes = e, this.release = t, rc(e);
		}
		get(e) {
			const t = this.entries.get(e);
			if (t) return this.entries.delete(e), this.entries.set(e, t), t.value;
		}
		set(e, t, a) {
			if (!Number.isSafeInteger(a) || a < 0 || a > this.maxBytes) return !1;
			for (this.delete(e), this.entries.set(e, {
				value: t,
				bytes: a
			}), this.usedBytes += a; this.bytes > this.maxBytes;) this.delete(this.entries.keys().next().value);
			return !0;
		}
		delete(e) {
			const t = this.entries.get(e);
			t && (this.entries.delete(e), this.usedBytes -= t.bytes, this.release(t.value));
		}
		clear() {
			for (const e of this.entries.keys()) this.delete(e);
		}
		get size() {
			return this.entries.size;
		}
	};
	const ya = new oc(Ns.artifactBytes), hc = 256 * 1024 * 1024;
	let Qi;
	const Ye = {
		hits: 0,
		misses: 0,
		diskHits: 0,
		writes: 0
	};
	function Ss() {
		return Qi || (Qi = new Promise((e) => {
			if (typeof indexedDB > "u") {
				e(null);
				return;
			}
			const t = indexedDB.open("vectoplan-render-artifacts", 2);
			t.onupgradeneeded = () => {
				const a = t.result.objectStoreNames.contains("artifacts") ? t.transaction.objectStore("artifacts") : t.result.createObjectStore("artifacts", { keyPath: "key" });
				a.indexNames.contains("budget") || a.createIndex("budget", ["touched", "bytes"]);
			}, t.onerror = () => e(null), t.onblocked = () => e(null), t.onsuccess = () => {
				t.result.onversionchange = () => t.result.close(), e(t.result);
			};
		}));
	}
	async function cc(e) {
		const t = e.compilation, { loadedAt: a, raw: i, ...n } = t.snapshot, s = new TextEncoder().encode(JSON.stringify({
			version: Is,
			snapshot: n,
			metadata: i.metadata,
			refs: t.refs,
			roofs: t.roofs,
			cells: Array.from(e.cells),
			boundaries: Object.fromEntries(Object.entries(e.boundaries).map(([o, h]) => [o, Array.from(h)]))
		})), r = await crypto.subtle.digest("SHA-256", s);
		return [...new Uint8Array(r)].map((o) => o.toString(16).padStart(2, "0")).join("");
	}
	async function lc(e) {
		const t = ya.get(e);
		if (t) return Ye.hits++, t.slice(0);
		try {
			const a = await Ss();
			if (a) {
				const i = await new Promise((n) => {
					const s = a.transaction("artifacts", "readonly").objectStore("artifacts").get(e);
					s.onsuccess = () => n(s.result?.data), s.onerror = () => n(void 0);
				});
				if (i) return Ye.hits++, Ye.diskHits++, ya.set(e, i.slice(0), i.byteLength), i;
			}
		} catch {}
		Ye.misses++;
	}
	async function zs(e, t) {
		if (!(t.byteLength > Ns.artifactBytes)) {
			ya.set(e, t.slice(0), t.byteLength);
			try {
				const a = await Ss();
				if (!a) return;
				await new Promise((i) => {
					const n = a.transaction("artifacts", "readwrite"), s = n.objectStore("artifacts");
					s.put({
						key: e,
						data: t,
						bytes: t.byteLength,
						touched: Date.now()
					});
					const r = s.index("budget").openKeyCursor(null, "prev");
					let o = 0;
					r.onsuccess = () => {
						const h = r.result;
						h && (o += Number(h.key[1]), o > hc && s.delete(h.primaryKey), h.continue());
					}, n.oncomplete = () => {
						Ye.writes++, i();
					}, n.onerror = n.onabort = () => i();
				});
			} catch {}
		}
	}
	function dc() {
		return {
			...Ye,
			memoryBytes: ya.bytes,
			entries: ya.size
		};
	}
	var $a = (function() {
		var e = "b9H79Tebbbe:6eO9Geueu9Geub9Gbb9Gsuuuuuuuuuuuu99uueu9Gvuuuuub9Gruuuuuuub9Gouuuuuue999Gvuuuuueu9Gzuuuuuuuuuuu99uuuub9Gquuuuuuu99uueu9GPuuuuuuuuuuu99uueu9Gquuuuuuuu99ueu9Gruuuuuu99eu9Gwuuuuuu99ueu9Giuuue999Gluuuueu9Gluuuub9GiuuueuiLQdilvorlwDiqkxmPszbHHbelve9Weiiviebeoweuecj:Gdkr:Bdxo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bbz9TW79O9V9Wt9F79P9T9W29P9M95bw8E9TW79O9V9Wt9F79P9T9W29P9M959x9Pt9OcttV9P9I91tW7bD8A9TW79O9V9Wt9F79P9T9W29P9M959x9Pt9O9v9W9K9HtWbqQ9TW79O9V9Wt9F79P9T9W29P9M959t29V9W9W95bkX9TW79O9V9Wt9F79P9T9W29P9M959qV919UWbxQ9TW79O9V9Wt9F79P9T9W29P9M959q9V9P9Ut7bmX9TW79O9V9Wt9F79P9T9W29P9M959t9J9H2WbPa9TW79O9V9Wt9F9V9Wt9P9T9P96W9wWVtW94SWt9J9O9sW9T9H9Wbs59TW79O9V9Wt9F9NW9UWV9HtW9q9V79Pt9P9V9U9sW9T9H9Wbzl79IV9RbHDwebcekdCXq;y;WeQdbk;r:herYue99iuY99Xue9:D998Jjjjjbcj;sb9Rgs8Kjjjjbcbhzasc:Cefcbc;Kbz:tjjjb8AdnabaeSmbabaeadcdtzMjjjb8AkdnamcdGTmbalcrfci4cbyd1:H:cjbHjjjjbbhHasc:Cefasyd;8egecdtfaHBdbasaecefBd;8ecbhlcbhednadTmbabheadhOinaHaeydbci4fcb86bbaeclfheaOcufgOmbkcbhlabheadhOinaHaeydbgAci4fgCaCRbbgCceaAcrGgAtV86bbaCcu7aA4ceGalfhlaeclfheaOcufgOmbkcualcdtalcFFFFi0Ehekaecbyd1:H:cjbHjjjjbbhzasc:Cefasyd;8egecdtfazBdbasaecefBd;8ealcd4alfhOcehHinaHgecethHaeaO6mbkcbhXcuaecdtgOaecFFFFi0Ecbyd1:H:cjbHjjjjbbhHasc:Cefasyd;8egAcdtfaHBdbasaAcefBd;8eaHcFeaOz:tjjjbhQdnadTmbaecufhLcbhKindndnaQabaKcdtfgYydbgAc:v;t;h;Ev2aLGgOcdtfgCydbgHcuSmbceheinazaHcdtfydbaASmdaOaefhHaecefheaQaHaLGgOcdtfgCydbgHcu9hmbkkazaXcdtfaABdbaCaXBdbaXhHaXcefhXkaYaHBdbaKcefgKad9hmbkkaQcbyd:m:H:cjbH:bjjjbbasasyd;8ecufBd;8ekcbh8AcualcefgecdtaecFFFFi0Ecbyd1:H:cjbHjjjjbbhLasc:Cefasyd;8egecdtfaLBdbasaLBdNeasaecefBd;8ecuadcitadcFFFFe0Ecbyd1:H:cjbHjjjjbbhEasc:Cefasyd;8egecdtfaEBdbasaEBd:yeasaecefBd;8eascNefabadalcbz:cjjjbcualcdtgealcFFFFi0Eg3cbyd1:H:cjbHjjjjbbhOasc:Cefasyd;8egHcdtfaOBdbasaHcefBd;8ea3cbyd1:H:cjbHjjjjbbhQasc:Cefasyd;8egHcdtfaQBdbasaHcefBd;8eaOaQaialavazasc:Cefz:djjjbalcbyd1:H:cjbHjjjjbbhYasc:Cefasyd;8egHcdtfaYBdbasaHcefBd;8ea3cbyd1:H:cjbHjjjjbbhHasc:Cefasyd;8egAcdtfaHBdbasaAcefBd;8ea3cbyd1:H:cjbHjjjjbbhAasc:Cefasyd;8egCcdtfaABdbasaCcefBd;8eaHcFeaez:tjjjbh5aAcFeaez:tjjjbh8EdnalTmbindnaLa8AgAcefg8AcdtfydbgCaLaAcdtgefydbgHSmbaCaH9Rh8FaEaHcitfhaa8Eaefhha5aefhKcbhCindndnaaaCcitfydbgXaA9hmbaKaABdbahaABdbxekdnaLaXcdtggfgeclfydbgHaeydbgeSmbaHae9RhHaEaecitfheinaeydbaASmdaecwfheaHcufgHmbkka8EagfgeaAaXaeydbcuSEBdbaKaXaAaKydbcuSEBdbkaCcefgCa8F9hmbkka8Aal9hmbkaOhHaQhAa5hXa8EhCcbheindndnaeaHydbgK9hmbdnaeaAydbgK9hmbaXydbhKdnaCydbg8Fcu9hmbaKcu9hmbaYaefcb86bbxikdna8FcuSmbaKcuSmbaea8FSmbaOa8FcdtfydbaOaKcdtfydb9hmbaYaefcd86bbxikaYaefhadnaea8FSmbaeaKSmbaace86bbxikaacl86bbxdkdnaeaQaKcdtg8Ffydb9hmbdnaCydbgacuSmbaeaaSmbaXydbggcuSmbaeagSmba8Ea8FfydbghcuSmbahaKSmba5a8Ffydbg8FcuSmba8FaKSmbdnaOaacdtfydbgKaOa8Fcdtfydb9hmbaKaOagcdtfydbg8FSmba8FaOahcdtfydb9hmbaYaefcd86bbxlkaYaefcl86bbxikaYaefcl86bbxdkaYaefcl86bbxekaYaefaYaKfRbb86bbkaHclfhHaAclfhAaXclfhXaCclfhCalaecefge9hmbkdnamcaGTmbcbh8JindndnaYa8Jfg8KRbbg8Lc9:fPibebekdndndnaOa8Jcdtfydbgea8J9hmbdnaqmbcbh8FxdkdnazTmbcbh8Fa8JheinaqazaecdtgefydbfRbbce4a8FVceGh8FaQaefydbgea8J9hmbxikkcbh8Fa8JheinaqaefRbbce4a8FVceGh8FaQaecdtfydbgea8J9hmbxdkkaYaefRbbhexeka8JheindnaLaecdtg8AfgeclfydbgHaeydbgeSmbaHae9RhgaEaecitfhhaOa8AfhacbhKinahaKcitfydbgXhednindnaLaecdtgCfgeclfydbgHaeydbgeSmbaHae9RhHaEaecitfheaaydbhAdninaOaeydbcdtfydbaASmeaecwfheaHcufgHTmdxbkkcbhexdkaQaCfydbgeaX9hmbkceheka8FaeVh8FaKcefgKag9hmbkkaQa8Afydbgea8J9hmbka8Lcia8FceGEheka8Kae86bbka8Jcefg8Jal9hmbkkdnaqTmbdndnazTmbazheaOhHalhAindnaqaeydbfRbbceGTmbaYaHydbfcl86bbkaeclfheaHclfhHaAcufgAmbxdkkaqheaOhHalhAindnaeRbbceGTmbaYaHydbfcl86bbkaecefheaHclfhHaAcufgAmbkkaOhealhAaYhHindnaYaeydbfRbbcl9hmbaHcl86bbkaeclfheaHcefhHaAcufgAmbkkamceGTmbaYhealhHindnaeRbbce9hmbaecl86bbkaecefheaHcufgHmbkkcbh8Mcualcx2alc;v:Q;v:Qe0Ecbyd1:H:cjbHjjjjbbh8Nasc:Cefasyd;8egecdtfa8NBdbasaecefBd;8eascbBd:qeas9cb83i1ea8Naialavazasc1efz:ejjjbhydndnaDmbcbh8PcbhCxekcbhCawhecbhHindnaeIdbJbbbb9ETmbasaCcdtfaHBdbaCcefhCkaeclfheaDaHcefgH9hmbkcuaCal2gecdtaecFFFFi0Ecbyd1:H:cjbHjjjjbbh8Pasc:Cefasyd;8egecdtfa8PBdbasaecefBd;8ealTmbdnaCmbcbhCxekarcd4hgdnazTmbaCcdthhcbh8Fa8Phainaoaza8Fcdtfydbag2cdtfhKasheaahHaChAinaHaKaeydbcdtgXfIdbawaXfIdbNUdbaeclfheaHclfhHaAcufgAmbkaaahfhaa8Fcefg8Fal9hmbxdkkaCcdthhcbh8Fa8Phainaoa8Fag2cdtfhKasheaahHaChAinaHaKaeydbcdtgXfIdbawaXfIdbNUdbaeclfheaHclfhHaAcufgAmbkaaahfhaa8Fcefg8Fal9hmbkkcualc8S2gHalc;D;O;f8U0EgXcbyd1:H:cjbHjjjjbbheasc:Cefasyd;8egAcdtfaeBdbasaAcefBd;8eaecbaHz:tjjjbhIcbh8RcbhgdnaCTmbcbh8MaXcbyd1:H:cjbHjjjjbbhgasc:Cefasyd;8egecdtfagBdbasaecefBd;8eagcbaHz:tjjjb8AcuaCal2gecltgHaecFFFFb0Ecbyd1:H:cjbHjjjjbbh8Rasc:Cefasyd;8egecdtfa8RBdbasaecefBd;8ea8RcbaHz:tjjjb8AamcjjjjdGTmbcualcltgealcFFFFb0Ecbyd1:H:cjbHjjjjbbh8Masc:Cefasyd;8egHcdtfa8MBdbasaHcefBd;8ea8Mcbaez:tjjjb8AkdnadTmbcbhKabhHina8NaHclfydbg8Fcx2fgeIdba8NaHydbgacx2fgAIdbg8S:tgRa8NaHcwfydbghcx2fgXIdlaAIdlg8U:tg8VNaeIdla8U:tg8WaXIdba8S:tg8XN:tg8Ya8YNa8WaXIdwaAIdwg8Z:tg80NaeIdwa8Z:tg8Wa8VN:tg81a81Na8Wa8XNaRa80N:tg80a80NMMg8V:rhBa8Yh8Xa80h8Wa81hRdna8VJbbbb9EgATmba8YaB:vh8Xa80aB:vh8Wa81aB:vhRkaIaOaacdtfydbgXc8S2fgeaRaB:rg8VaRNNg83aeIdbMUdbaea8Wa8Va8WNgUNg85aeIdlMUdlaea8Xa8Va8XNg86Ng87aeIdwMUdwaeaRaUNgUaeIdxMUdxaea86aRNg88aeIdzMUdzaea8Wa86Ng89aeIdCMUdCaeaRa8Va8Xa8ZNaRa8SNa8Ua8WNMM:mg8:Ng86NgRaeIdKMUdKaea8Wa86Ng8WaeId3MUd3aea8Xa86Ng8XaeIdaMUdaaea86a8:Ng86aeId8KMUd8Kaea8VaeIdyMUdyaIaOa8Fcdtfydbg8Fc8S2fgea83aeIdbMUdbaea85aeIdlMUdlaea87aeIdwMUdwaeaUaeIdxMUdxaea88aeIdzMUdzaea89aeIdCMUdCaeaRaeIdKMUdKaea8WaeId3MUd3aea8XaeIdaMUdaaea86aeId8KMUd8Kaea8VaeIdyMUdyaIaOahcdtfydbgac8S2fgea83aeIdbMUdbaea85aeIdlMUdlaea87aeIdwMUdwaeaUaeIdxMUdxaea88aeIdzMUdzaea89aeIdCMUdCaeaRaeIdKMUdKaea8WaeId3MUd3aea8XaeIdaMUdaaea86aeId8KMUd8Kaea8VaeIdyMUdydna8MTmbdnaATmba8YaB:vh8Ya80aB:vh80a81aB:vh81ka8MaXcltfgeaBJbbbZNgRa80Ng8VaeIdlMUdlaeaRa8YNg8WaeIdwMUdwaeaRa81Ng8XaeIdbMUdbaeaRa8S:ma81Na8Ua80N:ta8Za8YN:tNgRaeIdxMUdxa8Ma8Fcltfgea8VaeIdlMUdlaea8WaeIdwMUdwaea8XaeIdbMUdbaeaRaeIdxMUdxa8Maacltfgea8VaeIdlMUdlaea8WaeIdwMUdwaea8XaeIdbMUdbaeaRaeIdxMUdxkaHcxfhHaKcifgKad6mbkkdnalTmbJq;x8J88J;n;m;m89J:v:;;w8ZamczGEamc;abGEh80cbhHaOhXazhKaIhea8NhAindnaHaXydb9hmbaHh8FdnazTmbaKydbh8Fka80hRdnaqTmbJbbjZa80aqa8FfRbbclGEhRkaecxfg8Fa8FIdbJbbbbMUdbaeczfg8Fa8FIdbJbbbbMUdbaecCfg8Fa8FIdbJbbbbMUdbaeaRaecyfg8FIdbg8YNgRaeIdbMUdbaeclfgaaRaaIdbMUdbaecwfgaaRaaIdbMUdbaecKfgaaaIdbaAIdbg8WaRN:tUdbaAcwfIdbh8Vaec3fgaaaIdbaRaAclfIdbg8XN:tUdbaecafgaaaIdbaRa8VN:tUdbaec8KfgaIdbh81a8Fa8YaRMUdbaaa81aRa8Va8VNa8Wa8WNa8Xa8XNMMNMUdbkaXclfhXaKclfhKaec8SfheaAcxfhAalaHcefgH9hmbkkdnadTmbcbh8Aabhainaba8Acdtfh8FcbhHinaYa8FaHc:G:G:cjbfydbcdtfydbgAfRbbhedndnaYaaaHfydbgXfRbbgKc99fcFeGcpe0mbaec99fcFeGc;:e6mekdnaKcufcFeGce0mba5aXcdtfydbaA9hmekdnaecufcFeGce0mba8EaAcdtfydbaX9hmekJbbacJbbacJbbbZaecFeGceSEaKcFeGceSEhUdna8Na8FaHc:K:G:cjbfydbcdtfydbcx2fgeIdwa8NaXcx2fgKIdwg86:tg8Sa8NaAcx2fghIdwa86:tg8Xa8XNahIdbaKIdbg8U:tg80a80NahIdlaKIdlg8Z:tg8Va8VNMMg81Na8Xa8Sa8XNaeIdba8U:tg83a80Na8VaeIdla8Z:tg85NMMg8WN:tg8Ya8YNa83a81Na80a8WN:tgRaRNa85a81Na8Va8WN:tg8Wa8WNMMgBJbbbb9ETmba8YaB:rgB:vh8Ya8WaB:vh8WaRaB:vhRkaUa81:rNgBa8Ya86NaRa8UNa8Za8WNMM:mg81Ng87a81Nh88a80a85Na8Va83N:tg81a81Na8Va8SNa8Xa85N:tg8Va8VNa8Xa83Na80a8SN:tg8Xa8XNMMg83:rh80a8Ya87Nh85a8Wa87Nh89aRa87Nh87a8WaBa8YNg8SNh8:a8SaRNhZaRaBa8WNgnNhca8Ya8SNh8Ya8WanNh8WaRaBaRNNh8Sdna83Jbbbb9ETmba81a80:vh81a8Xa80:vh8Xa8Va80:vh8VkaIaOaXcdtfydbc8S2fgeaeIdba8Sa8VaUa80:rNgRa8VNNMg80MUdbaea8Wa8XaRa8XNg8SNMg83aeIdlMUdlaea8Ya81aRa81Ng8WNMg8YaeIdwMUdwaeaca8Va8SNMg8SaeIdxMUdxaeaZa8Wa8VNMgUaeIdzMUdzaea8:a8Xa8WNMg8WaeIdCMUdCaea87a8VaRa81a86Na8Va8UNa8Za8XNMMg86:mNgRNMg8VaeIdKMUdKaea89a8XaRNMg8XaeId3MUd3aea85a81aRNMg81aeIdaMUdaaea88a86aRN:tgRaeId8KMUd8KaeaBaeIdyMUdyaIaOaAcdtfydbc8S2fgea80aeIdbMUdbaea83aeIdlMUdlaea8YaeIdwMUdwaea8SaeIdxMUdxaeaUaeIdzMUdzaea8WaeIdCMUdCaea8VaeIdKMUdKaea8XaeId3MUd3aea81aeIdaMUdaaeaRaeId8KMUd8KaeaBaeIdyMUdykaHclfgHcx9hmbkaacxfhaa8Acifg8Aad6mbkaCTmbcbhainJbbbbh80a8Nabaacdtfgeclfydbg8Fcx2fgHIdwa8Naeydbghcx2fgAIdwg8Z:tg8Va8VNaHIdbaAIdbg83:tg8Wa8WNaHIdlaAIdlg85:tg8Xa8XNMMg8Sa8Naecwfydbg8Acx2fgeIdwa8Z:tg8YNa8Va8YNa8WaeIdba83:tg81Na8XaeIdla85:tgBNMMgRa8VN:tJbbbbJbbjZa8Sa8Ya8YNa81a81NaBaBNMMg8UNaRaRN:tg86:va86Jbbbb9BEg86Nh88a8Ua8VNaRa8YN:ta86Nh89a8SaBNaRa8XN:ta86Nh8:a8Ua8XNaRaBN:ta86NhZa8Sa81NaRa8WN:ta86Nhna8Ua8WNaRa81N:ta86Nhca8WaBNa8Xa81N:tgRaRNa8Xa8YNa8VaBN:tgRaRNa8Va81Na8Wa8YN:tgRaRNMM:rJbbbZNhRa8PahaC2g8JcdtfhHa8Pa8AaC2gDcdtfhAa8Pa8FaC2g8KcdtfhXa8Z:mh9ca85:mhJa83:mh9eascjdfheaChKJbbbbhBJbbbbh86Jbbbbh8SJbbbbh8UJbbbbh8ZJbbbbh83Jbbbbh85Jbbbbh87JbbbbhUinaecwfaRa89aXIdbaHIdbg8Y:tg8XNa88aAIdba8Y:tg81NMg8VNUdbaeclfaRaZa8XNa8:a81NMg8WNUdbaeaRaca8XNana81NMg8XNUdbaecxfaRa9ca8VNaJa8WNa8Ya9ea8XNMMMg8YNUdbaRa8Va8WNNa8ZMh8ZaRa8Va8XNNa8UMh8UaRa8Wa8XNNa8SMh8SaRa8Ya8YNNaUMhUaRa8Va8YNNa87Mh87aRa8Wa8YNNa85Mh85aRa8Xa8YNNa83Mh83aRa8Va8VNNa86Mh86aRa8Wa8WNNaBMhBaRa8Xa8XNNa80Mh80aHclfhHaXclfhXaAclfhAaeczfheaKcufgKmbkagahc8S2fgea80aeIdbMUdbaeaBaeIdlMUdlaea86aeIdwMUdwaea8SaeIdxMUdxaea8UaeIdzMUdzaea8ZaeIdCMUdCaea83aeIdKMUdKaea85aeId3MUd3aea87aeIdaMUdaaeaUaeId8KMUd8KaeaRaeIdyMUdyaga8Fc8S2fgea80aeIdbMUdbaeaBaeIdlMUdlaea86aeIdwMUdwaea8SaeIdxMUdxaea8UaeIdzMUdzaea8ZaeIdCMUdCaea83aeIdKMUdKaea85aeId3MUd3aea87aeIdaMUdaaeaUaeId8KMUd8KaeaRaeIdyMUdyaga8Ac8S2fgea80aeIdbMUdbaeaBaeIdlMUdlaea86aeIdwMUdwaea8SaeIdxMUdxaea8UaeIdzMUdzaea8ZaeIdCMUdCaea83aeIdKMUdKaea85aeId3MUd3aea87aeIdaMUdaaeaUaeId8KMUd8KaeaRaeIdyMUdya8Ra8Jcltfh8FcbhHaChXina8FaHfgeascjdfaHfgAIdbaeIdbMUdbaeclfgKaAclfIdbaKIdbMUdbaecwfgKaAcwfIdbaKIdbMUdbaecxfgeaAcxfIdbaeIdbMUdbaHczfhHaXcufgXmbka8Ra8Kcltfh8FcbhHaChXina8FaHfgeascjdfaHfgAIdbaeIdbMUdbaeclfgKaAclfIdbaKIdbMUdbaecwfgKaAcwfIdbaKIdbMUdbaecxfgeaAcxfIdbaeIdbMUdbaHczfhHaXcufgXmbka8RaDcltfh8FcbhHaChXina8FaHfgeascjdfaHfgAIdbaeIdbMUdbaeclfgKaAclfIdbaKIdbMUdbaecwfgKaAcwfIdbaKIdbMUdbaecxfgeaAcxfIdbaeIdbMUdbaHczfhHaXcufgXmbkaacifgaad6mbkkcbhAdndnamcwGgTmbJbbbbh8ScbhScbh9hcbh9ixekcbhSa3cbyd1:H:cjbHjjjjbbh9iasc:Cefasyd;8egecdtfa9iBdbasaecefBd;8ecua9ialabadaOz:fjjjbgXcltaXcjjjjiGEcbyd1:H:cjbHjjjjbbh9hasc:Cefasyd;8egecdtfa9hBdbasaecefBd;8ea9haXa9ia8Nalz:gjjjbJFFuuh8SaXTmba9hheaXhHinaeIdbgRa8Sa8SaR9EEh8SaeclfheaHcufgHmbkaXhSkdnalTmbaLclfheaLydbhXaYhHalhKcbhAincbaeydbg8FaX9RaHRbbcpeGEaAfhAaHcefhHaeclfhea8FhXaKcufgKmbkaAce4hAkcuadaA9Rcifg6cx2a6c;v:Q;v:Qe0Ecbyd1:H:cjbHjjjjbbh9kasc:Cefasyd;8egecdtfa9kBdbasaecefBd;8ecua6cdta6cFFFFi0Ecbyd1:H:cjbHjjjjbbh0asc:Cefasyd;8egecdtfa0BdbasaecefBd;8ea3cbyd1:H:cjbHjjjjbbh9masc:Cefasyd;8egecdtfa9mBdbasaecefBd;8ealcbyd1:H:cjbHjjjjbbh9nasc:Cefasyd;8egecdtfa9nBdbasaecefBd;8eaxaxNayJbbjZamclGEgZaZN:vh87JbbbbhUdnadak9nmbdna6ci6mbaCclth9oa9kcwfh9pJbbbbh85JbbbbhUinascNefabadalaOz:cjjjbabh8Acbh9qcbh9rinaba9rcdtfhDcbheindnaOa8AaefydbgAcdtghfydbgXaOaDaec:W:G:cjbfydbcdtfydbgHcdtg8JfydbgKSmbaYaHfRbbgacv2aYaAfRbbg8FfRb;a:G:cjbg8La8Fcv2aafg8KRb;a:G:cjbg3VcFeGTmbdnaKaX9nmba8KRb;G:G:cjbcFeGmekdna8FcufcFeGce0mbaaTmba5ahfydbaH9hmekdna8FTmbaacufcFeGce0mba8Ea8JfydbaA9hmeka9ka9qcx2fgXaHaAa3cFeGgKEBdlaXaAaHaKEBdbaXaKa8LGcb9hBdwa9qcefh9qkaeclfgecx9hmbkdna9rcifg9rad9pmba8Acxfh8Aa9qcifa69nmekka9qTmdcbh8KinaIaOa9ka8Kcx2fghydbgKcdtgXfydbg8Ac8S2fgeIdwa8Nahydlg8Fcx2fgHIdwg8WNaeIdzaHIdbg8XNaeIdaMgRaRMMa8WNaeIdlaHIdlg8YNaeIdCa8WNaeId3MgRaRMMa8YNaeIdba8XNaeIdxa8YNaeIdKMgRaRMMa8XNaeId8KMMM:lhRJbbbbJbbjZaeIdyg8V:va8VJbbbb9BEh8VdndnahydwgDmbJFFuuh86xekJbbbbJbbjZaIaOa8Fcdtfydbc8S2fgeIdyg81:va81Jbbbb9BEaeIdwa8NaKcx2fgHIdwg81NaeIdzaHIdbg80NaeIdaMgBaBMMa81NaeIdlaHIdlgBNaeIdCa81NaeId3Mg81a81MMaBNaeIdba80NaeIdxaBNaeIdKMg81a81MMa80NaeId8KMMM:lNh86ka8VaRNhBdnaCTmbagaKc8S2fgAIdwa8WNaAIdza8XNaAIdaMgRaRMMa8WNaAIdla8YNaAIdCa8WNaAId3MgRaRMMa8YNaAIdba8XNaAIdxa8YNaAIdKMgRaRMMa8XNaAId8KMMMhRa8Pa8FaC2gacdtfhHa8RaKaC2g8JcltfheaAIdyh81aChAinaHIdbg8Va8Va81NaecxfIdba8WaecwfIdbNa8XaeIdbNa8YaeclfIdbNMMMg8Va8VM:tNaRMhRaHclfhHaeczfheaAcufgAmbkdndnaDmbJbbbbh8Vxekaga8Fc8S2fgAIdwa8NaKcx2fgeIdwg8XNaAIdzaeIdbg8YNaAIdaMg8Va8VMMa8XNaAIdlaeIdlg81NaAIdCa8XNaAId3Mg8Va8VMMa81NaAIdba8YNaAIdxa81NaAIdKMg8Va8VMMa8YNaAId8KMMMh8Va8Pa8JcdtfhHa8RaacltfheaAIdyh80aChAinaHIdbg8Wa8Wa80NaecxfIdba8XaecwfIdbNa8YaeIdbNa81aeclfIdbNMMMg8Wa8WM:tNa8VMh8VaHclfhHaeczfheaAcufgAmbka8V:lh8VkaBaR:lMhBa86a8VMh86dndndnaYaKfRbbc9:fPddbekaQaXfydbgXaKSmbaOa8Fcdtfydbh8Jindndna5aXcdtgafydbgecuSmbaOaecdtfydba8JSmekdna8EaafydbgecuSmbaOaecdtfydba8JSmeka8FhekagaXc8S2fgAIdwa8Naecx2fgHIdwg8WNaAIdzaHIdbg8XNaAIdaMgRaRMMa8WNaAIdlaHIdlg8YNaAIdCa8WNaAId3MgRaRMMa8YNaAIdba8XNaAIdxa8YNaAIdKMgRaRMMa8XNaAId8KMMMhRa8PaeaC2cdtfhHa8RaXaC2cltfheaAIdyh81aChAinaHIdbg8Va8Va81NaecxfIdba8WaecwfIdbNa8XaeIdbNa8YaeclfIdbNMMMg8Va8VM:tNaRMhRaHclfhHaeczfheaAcufgAmbkaBaR:lMhBaQaafydbgXaK9hmbkkaYa8FfRbbci9hmeaDTmeaQa8FcdtfydbgXa8FSmeindndna5aXcdtgafydbgecuSmbaOaecdtfydba8ASmekdna8EaafydbgecuSmbaOaecdtfydba8ASmekaKhekagaXc8S2fgAIdwa8Naecx2fgHIdwg8WNaAIdzaHIdbg8XNaAIdaMgRaRMMa8WNaAIdlaHIdlg8YNaAIdCa8WNaAId3MgRaRMMa8YNaAIdba8XNaAIdxa8YNaAIdKMgRaRMMa8XNaAId8KMMMhRa8PaeaC2cdtfhHa8RaXaC2cltfheaAIdyh81aChAinaHIdbg8Va8Va81NaecxfIdba8WaecwfIdbNa8XaeIdbNa8YaeclfIdbNMMMg8Va8VM:tNaRMhRaHclfhHaeczfheaAcufgAmbka86aR:lMh86aQaafydbgXa8F9hmbxdkkdna8Ea5a5aXfydba8FSEaQaXfydbgacdtfydbgXcu9hmbaQa8FcdtfydbhXkagaac8S2fgAIdwa8NaXcx2fgeIdwg8WNaAIdzaeIdbg8XNaAIdaMgRaRMMa8WNaAIdlaeIdlg8YNaAIdCa8WNaAId3MgRaRMMa8YNaAIdba8XNaAIdxa8YNaAIdKMgRaRMMa8XNaAId8KMMMhRa8PaXaC2g8AcdtfhHa8RaaaC2g8JcltfheaAIdyh81aChAinaHIdbg8Va8Va81NaecxfIdba8WaecwfIdbNa8XaeIdbNa8YaeclfIdbNMMMg8Va8VM:tNaRMhRaHclfhHaeczfheaAcufgAmbkdndnaDmbJbbbbh8VxekagaXc8S2fgAIdwa8Naacx2fgeIdwg8XNaAIdzaeIdbg8YNaAIdaMg8Va8VMMa8XNaAIdlaeIdlg81NaAIdCa8XNaAId3Mg8Va8VMMa81NaAIdba8YNaAIdxa81NaAIdKMg8Va8VMMa8YNaAId8KMMMh8Va8Pa8JcdtfhHa8Ra8AcltfheaAIdyh80aChAinaHIdbg8Wa8Wa80NaecxfIdba8XaecwfIdbNa8YaeIdbNa81aeclfIdbNMMMg8Wa8WM:tNa8VMh8VaHclfhHaeczfheaAcufgAmbka8V:lh8VkaBaR:lMhBa86a8VMh86kaha86aBa86aB9DgeEUdwahaKa8FaeaDcb9hGgeEBdlaha8FaKaeEBdba8Kcefg8Ka9q9hmbkascjdfcbcj;qbz:tjjjb8Aa9phea9qhHinascjdfaeydbcA4cF8FGgAcFAaAcFA6EcdtfgAaAydbcefBdbaecxfheaHcufgHmbkcbhecbhHinascjdfaefgAydbhXaAaHBdbaXaHfhHaeclfgecj;qb9hmbkcbhea9phHinascjdfaHydbcA4cF8FGgAcFAaAcFA6EcdtfgAaAydbgAcefBdba0aAcdtfaeBdbaHcxfhHa9qaecefge9hmbkadak9RgAci9Uh9sdnalTmbcbhea9mhHinaHaeBdbaHclfhHalaecefge9hmbkkcbh9ta9ncbalz:tjjjbh3aAcO9Uh9ua9sce4h9rcbh8Lcbh8Kdnina9ka0a8Kcdtfydbcx2fg8JIdwgRa879Emea8La9s9pmeJFFuuh8Vdna9ra9q9pmba9ka0a9rcdtfydbcx2fIdwJbb;aZNh8VkdnaRa8V9ETmbaRaU9ETmba8La9u0mdkdna3aOa8JydlgDcdtg9vfg8AydbgAfg9wRbba3aOa8Jydbghcdtg9xfydbgefg9yRbbVmbaYahfRbbh9zdndnaLaecdtfgHclfydbgXaHydbgHSmbaXaH9RhXa8NaAcx2fh8Fa8Naecx2fhaaEaHcitfheindna9maeydbcdtfydbgHaASmba9maeclfydbcdtfydbgKaASmbaHaKSmba8NaKcx2fgKIdba8NaHcx2fgHIdbg8W:tgRaaIdlaHIdlg8X:tg80NaKIdla8X:tg8VaaIdba8W:tgBN:tg8YaRa8FIdla8X:tg86Na8Va8FIdba8W:tg8UN:tg8XNa8VaaIdwaHIdwg81:tg8ZNaKIdwa81:tg8Wa80N:tg80a8Va8FIdwa81:tg83Na8Wa86N:tg8VNa8WaBNaRa8ZN:tg81a8Wa8UNaRa83N:tgRNMMa8Ya8YNa80a80Na81a81NMMa8Xa8XNa8Va8VNaRaRNMMN:rJbbj8:N9FmikaecwfheaXcufgXmbkkdndndndna9zc9:fPdebdkahheina8AydbhAdndna5aecdtgHfydbgecuSmbaOaecdtfydbaASmekdna8EaHfydbgecuSmbaOaecdtfydbaASmekaDheka9maHfaeBdbaQaHfydbgeah9hmbxikkdna8Ea5a5a9xfydbaDSEaQa9xfydbghcdtfydbgecu9hmbaQa9vfydbheka9ma9xfaDBdbaehDka9mahcdtfaDBdbka9yce86bba9wce86bba8JIdwgRaUaUaR9DEhUa9tcefh9tcecda9zceSEa8Lfh8Lxeka9rcefh9rka8Kcefg8Ka9q9hmbkka9tTmddnalTmbcbh8Fcbhhindna9mahcdtgefydbgAahSmbaOaAcdtfydbh8AdnahaOaefydb9hg8JmbaIa8Ac8S2fgeaIahc8S2fgHIdbaeIdbMUdbaeaHIdlaeIdlMUdlaeaHIdwaeIdwMUdwaeaHIdxaeIdxMUdxaeaHIdzaeIdzMUdzaeaHIdCaeIdCMUdCaeaHIdKaeIdKMUdKaeaHId3aeId3MUd3aeaHIdaaeIdaMUdaaeaHId8KaeId8KMUd8KaeaHIdyaeIdyMUdya8MTmba8Ma8Acltfgea8MahcltfgHIdbaeIdbMUdbaeaHIdlaeIdlMUdlaeaHIdwaeIdwMUdwaeaHIdxaeIdxMUdxkaCTmbagaAc8S2fgeagahc8S2gDfgHIdbaeIdbMUdbaeaHIdlaeIdlMUdlaeaHIdwaeIdwMUdwaeaHIdxaeIdxMUdxaeaHIdzaeIdzMUdzaeaHIdCaeIdCMUdCaeaHIdKaeIdKMUdKaeaHId3aeId3MUd3aeaHIdaaeIdaMUdaaeaHId8KaeId8KMUd8KaeaHIdyaeIdyMUdya9oaA2haa8RhHaChXinaHaafgeaHa8FfgAIdbaeIdbMUdbaeclfgKaAclfIdbaKIdbMUdbaecwfgKaAcwfIdbaKIdbMUdbaecxfgeaAcxfIdbaeIdbMUdbaHczfhHaXcufgXmbka8JmbJbbbbJbbjZaIaDfgeIdygR:vaRJbbbb9BEaeIdwa8Na8Acx2fgHIdwgRNaeIdzaHIdbg8VNaeIdaMg8Wa8WMMaRNaeIdlaHIdlg8WNaeIdCaRNaeId3MgRaRMMa8WNaeIdba8VNaeIdxa8WNaeIdKMgRaRMMa8VNaeId8KMMM:lNgRa85a85aR9DEh85ka8Fa9ofh8Fahcefghal9hmbkcbhHa5heindnaeydbgAcuSmbdnaHa9maAcdtgXfydbgA9hmbcuhAa5aXfydbgXcuSmba9maXcdtfydbhAkaeaABdbkaeclfhealaHcefgH9hmbkcbhHa8EheindnaeydbgAcuSmbdnaHa9maAcdtgXfydbgA9hmbcuhAa8EaXfydbgXcuSmba9maXcdtfydbhAkaeaABdbkaeclfhealaHcefgH9hmbkka85aUaCEh85cbhHabhecbhAindnaOa9maeydbcdtfydbg8FcdtfydbgXaOa9maeclfydbcdtfydbgacdtfydbgKSmbaXaOa9maecwfydbcdtfydbg8AcdtfydbghSmbaKahSmbabaHcdtfgXa8FBdbaXcwfa8ABdbaXclfaaBdbaHcifhHkaecxfheaAcifgAad6mbkdndnaTmbaHhdxekdnaHak0mbaHhdxekdna8Sa859FmbaHhdxekJFFuuh8ScbhdabhecbhAindna9ha9iaeydbgXcdtfydbcdtfIdbgRa859ETmbaeclf8Pdbh9AabadcdtfgKaXBdbaKclfa9A83dbaRa8Sa8SaR9EEh8SadcifhdkaecxfheaAcifgAaH6mbkkadak0mbxdkkascNefabadalaOz:cjjjbkdndnadak0mbadhaxekdnaTmbadhaxekdna8Sa879FmbadhaxekcehKina8SJbb;aZNgRa87aRa879DEh8WJbbbbhRdnaSTmba9hheaShHinaeIdbg8VaRa8Va8W9FEaRa8VaR9EEhRaeclfheaHcufgHmbkkJFFuuh8ScbhaabhecbhHindna9ha9iaeydbgAcdtfydbcdtfIdbg8Va8W9ETmbaeclf8Pdbh9AabaacdtfgXaABdbaXclfa9A83dba8Va8Sa8Sa8V9EEh8SaacifhakaecxfheaHcifgHad6mbkdnaKaaad9hVceGmbadhaxdkaRaUaUaR9DEhUaaak9nmecbhKaahda8Sa879FmbkkdnamcjjjjdGTmba9ncbalz:tjjjbh8AdnaaTmbabheaahHina8AaeydbgAfce86bba8AaOaAcdtfydbfce86bbaeclfheaHcufgHmbkkascNefabaaalaOz:cjjjbdndnalTmbcbhXindna8AaXfRbbTmbdnaYaXfRbbgecl0mbceaetcQGmekdnaOaXcdtg8FfydbgeaXSmba8NaXcx2fgHa8Naecx2fgeydwBdwaHae8Pdb83dbxekaIaXc8S2fgKIdygcacJL:3;rUNgRMh87aKIdwg9BaRMh8SaKIdlg9CaRMh8UaKIdbg9DaRMh81aKIdag9EaRa8NaXcx2fg8JIdwg88N:th8ZaKId3g9FaRa8JIdlg89N:th83aKIdKg9Ga8JIdbg8:aRN:th80JbbbbhnaKIdCg9HJbbbbMh85aKIdzg9IJbbbbMhBaKIdxg9JJbbbbMh86dndnaCTmbaXhAinJbbbba87agaAc8S2fgHIdygR:vaRJbbbb9BEhRa8RaAaC2cltfheaHIdaa87Na8ZMh8ZaHId3a87Na83Mh83aHIdKa87Na80Mh80aHIdCa87Na85Mh85aHIdza87NaBMhBaHIdxa87Na86Mh86aHIdwa87Na8SMh8SaHIdla87Na8UMh8UaHIdba87Na81Mh81aChHina8ZaecwfIdbg8VaecxfIdbg8YNaRN:th8Za83aeclfIdbg8Wa8YNaRN:th83a85a8Wa8VNaRN:th85a81aeIdbg8Xa8XNaRN:th81a80a8Xa8YNaRN:th80aBa8Xa8VNaRN:thBa86a8Xa8WNaRN:th86a8Sa8Va8VNaRN:th8Sa8Ua8Wa8WNaRN:th8UaeczfheaHcufgHmbkaQaAcdtfydbgAaX9hmbka8MTmba8MaXcltfgeIdxhxaeIdwh9caeIdlhJaeIdbhRxekJbbbbhxJbbbbh9cJbbbbhJJbbbbhRkaBa81:vg8Wa80Na8Z:ta85aBa86a81:vg8VN:tg8Za8Ua86a8VN:tg8Y:vg8Xa8Va80Na83:tg8UN:th83a9caRa8WN:taJaRa8VN:tg86a8XN:tg85a8SaBa8WN:ta8Za8XN:tgB:vg8S:mh8Za86a8Y:vg9c:mhJdnJbbbbaRaRa81:vg9eN:ta86a9cN:ta85a8SN:tg86:la87J:983:g81NgR9ETmba8Za83NaJa8UNa9ea80Nax:tMMa86:vhnka81:laR9ETmba8Y:laR9ETmbaB:laR9ETmba9e:manNa8W:ma8ZanNa83aB:vMgBNa8V:maJanNa8X:maBNa8Ua8Y:vMMg85Na80:ma81:vMMMh87aLa8FfgeclfydbgHaeydbge9RhhaEaecitfh8FJbbbbhRdnaHaeSgDmbJbbbbhRa8FheahhAina8Naeclfydbcx2fgHIdwa88:tg8Va8VNaHIdba8::tg8Va8VNaHIdla89:tg8Va8VNMMg8Va8Naeydbcx2fgHIdwa88:tg8Wa8WNaHIdba8::tg8Wa8WNaHIdla89:tg8Wa8WNMMg8WaRaRa8W9DEgRaRa8V9DEhRaecwfheaAcufgAmbkaR:rgRaRNhRkaBa88:tg8Va8VNa87a8::tg8Va8VNa85a89:tg8Va8VNMMaR9EmbaKId8KhndnaDmbina8Na8Fclfydbcx2fgeIdba8Na8Fydbcx2fgHIdbg8W:tgRa89aHIdlg8X:tg80NaeIdla8X:tg8Va8:a8W:tg86N:tg8YaRa85a8X:tg8SNa8Va87a8W:tg8UN:tg8XNa8Va88aHIdwg81:tg8ZNaeIdwa81:tg8Wa80N:tg80a8VaBa81:tg83Na8Wa8SN:tg8VNa8Wa86NaRa8ZN:tg81a8Wa8UNaRa83N:tgRNMMa8Ya8YNa80a80Na81a81NMMa8Xa8XNa8Va8VNaRaRNMMN:rJbbj8:N9Fmda8Fcwfh8FahcufghmbkkJbbbbJbbjZac:vacJbbbb9BEgRa9BaBNa9Ia87Na9EMg8Va8VMMaBNa9Ca85Na9HaBNa9FMg8Va8VMMa85Na9Da87Na9Ja85Na9GMg8Va8VMMa87NanMMM:lNaRa9Ba88Na9Ia8:Na9EMg8Va8VMMa88Na9Ca89Na9Ha88Na9FMg8Va8VMMa89Na9Da8:Na9Ja89Na9GMg8Va8VMMa8:NanMMM:lNJbb;aZNJ:983:g81M9Emba8JaBUdwa8Ja85Udla8Ja87UdbkaXcefgXal9hmbkdnaCmbcbhCxdkcbhXindna8AaXfRbbTmbaOaXcdtgefydbaX9hmbaYaXfhhaQaefh8Ja8NaXcx2fhAa8PaXaC2cdtfhDcbhEincuhLdnahRbbci9hmbaXhLa8JydbgeaXSmba8PaEcdtgHfhKaDaHfIdbhRaXhLinaLhHcuhLdnaKaeaC2cdtfIdbaR9CmbaHcuSmbaHhLagaec8S2fIdyagaHc8S2fIdy9ETmbaehLkaQaecdtfydbgeaX9hmbkka8PaEcdtfhKa8RaEcltfh8FaXheinaKaeaC2cdtfJbbbbJbbjZagaeaLaLcuSEgHc8S2fIdygR:vaRJbbbb9BEa8FaHaC2cltfgHIdwaAIdwNaHIdbaAIdbNaHIdlaAIdlNMMaHIdxMNUdbaQaecdtfydbgeaX9hmbkaEcefgEaC9hmbkkaXcefgXal9hmbxdkkaCmbcbhCkaiavaoarawaCala8Na8Pazasayasc1efaYa8Aaqz:hjjjbkdnamcjjjjlGTmbazmbaaTmbabhecbhLinaYaeydbgAfRbbc3thQaecwfgXydbhHcjjjj94hCdna5aAcdtgEfydbaeclfgKydbgOSmbcjjjj94cba8EaOcdtfydbaASEhCkaeaQaCVaAVBdbaYaOfRbbc3th8Fcjjjj94hCcjjjj94hQdna5aOcdtfydbaHSmbcjjjj94cba8EaHcdtfydbaOSEhQkaKa8FaQVaOVBdbaYaHfRbbc3thOdna5aHcdtfydbaASmbcjjjj94cba8EaEfydbaHSEhCkaXaOaCVaHVBdbaecxfheaLcifgLaa6mbkkdnazTmbaaTmbaaheinabazabydbcdtfydbBdbabclfhbaecufgembkkdnaPTmbaPaZaU:rNUdbkdnasyd;8egHTmbaHcdtasc:Ceffc98fheinaeydbcbyd:m:H:cjbH:bjjjbbaec98fheaHcufgHmbkkascj;sbf8Kjjjjbaak;Yieouabydlhvabydbclfcbaicdtz:tjjjbhoadci9UhrdnadTmbdnalTmbaehwadhDinaoalawydbcdtfydbcdtfgqaqydbcefBdbawclfhwaDcufgDmbxdkkaehwadhDinaoawydbcdtfgqaqydbcefBdbawclfhwaDcufgDmbkkdnaiTmbcbhDaohwinawydbhqawaDBdbawclfhwaqaDfhDaicufgimbkkdnadci6mbinaecwfydbhwaeclfydbhDaeydbhidnalTmbalawcdtfydbhwalaDcdtfydbhDalaicdtfydbhikavaoaicdtfgqydbcitfaDBdbavaqydbcitfawBdlaqaqydbcefBdbavaoaDcdtfgqydbcitfawBdbavaqydbcitfaiBdlaqaqydbcefBdbavaoawcdtfgwydbcitfaiBdbavawydbcitfaDBdlawawydbcefBdbaecxfhearcufgrmbkkabydbcbBdbk:todDue99aicd4aifhrcehwinawgDcethwaDar6mbkcuaDcdtgraDcFFFFi0Ecbyd1:H:cjbHjjjjbbhwaoaoyd9GgqcefBd9GaoaqcdtfawBdbawcFearz:tjjjbhkdnaiTmbalcd4hlaDcufhxcbhminamhDdnavTmbavamcdtfydbhDkcbadaDal2cdtfgDydlgwawcjjjj94SEgwcH4aw7c:F:b:DD2cbaDydbgwawcjjjj94SEgwcH4aw7c;D;O:B8J27cbaDydwgDaDcjjjj94SEgDcH4aD7c:3F;N8N27axGhwamcdthPdndndnavTmbakawcdtfgrydbgDcuSmeadavaPfydbal2cdtfgsIdbhzcehqinaqhrdnadavaDcdtfydbal2cdtfgqIdbaz9CmbaqIdlasIdl9CmbaqIdwasIdw9BmlkarcefhqakawarfaxGgwcdtfgrydbgDcu9hmbxdkkakawcdtfgrydbgDcuSmbadamal2cdtfgsIdbhzcehqinaqhrdnadaDal2cdtfgqIdbaz9CmbaqIdlasIdl9CmbaqIdwasIdw9BmikarcefhqakawarfaxGgwcdtfgrydbgDcu9hmbkkaramBdbamhDkabaPfaDBdbamcefgmai9hmbkkakcbyd:m:H:cjbH:bjjjbbaoaoyd9GcufBd9GdnaeTmbaiTmbcbhDaehwinawaDBdbawclfhwaiaDcefgD9hmbkcbhDaehwindnaDabydbgrSmbawaearcdtfgrydbBdbaraDBdbkabclfhbawclfhwaiaDcefgD9hmbkkk;:odvuv998Jjjjjbca9Rgocbyd1:G:cjbBdKaocb8Pdj:G:cjb83izaocbydN:G:cjbBdwaocb8Pd:m:G:cjb83ibdnadTmbaicd4hrdnabmbdnalTmbcbhwinaealawcdtfydbar2cdtfhDcbhiinaoczfaifgqaDaifIdbgkaqIdbgxaxak9EEUdbaoaifgqakaqIdbgxaxak9DEUdbaiclfgicx9hmbkawcefgwad9hmbxikkarcdthwcbhDincbhiinaoczfaifgqaeaifIdbgkaqIdbgxaxak9EEUdbaoaifgqakaqIdbgxaxak9DEUdbaiclfgicx9hmbkaeawfheaDcefgDad9hmbxdkkdnalTmbcbhwinabawcx2fgiaealawcdtfydbar2cdtfgDIdbUdbaiaDIdlUdlaiaDIdwUdwcbhiinaoczfaifgqaDaifIdbgkaqIdbgxaxak9EEUdbaoaifgqakaqIdbgxaxak9DEUdbaiclfgicx9hmbkawcefgwad9hmbxdkkarcdthlcbhwaehDinabawcx2fgiaeawar2cdtfgqIdbUdbaiaqIdlUdlaiaqIdwUdwcbhiinaoczfaifgqaDaifIdbgkaqIdbgxaxak9EEUdbaoaifgqakaqIdbgxaxak9DEUdbaiclfgicx9hmbkaDalfhDawcefgwad9hmbkkJbbbbaoIdbaoIdzgx:tgkakJbbbb9DEgkaoIdlaoIdCgm:tgPaPak9DEgkaoIdwaoIdKgP:tgsasak9DEhsdnabTmbadTmbJbbbbJbbjZas:vasJbbbb9BEhkinabakabIdbax:tNUdbabclfgoakaoIdbam:tNUdbabcwfgoakaoIdbaP:tNUdbabcxfhbadcufgdmbkkdnavTmbavaPUdwavamUdlavaxUdbkask:WlewudnaeTmbcbhvabhoinaoavBdbaoclfhoaeavcefgv9hmbkkdnaiTmbcbhrinadarcdtfhwcbhDinalawaDcdtgvyd:G:G:cjbcdtfydbcdtfydbhodnalawavfydbcdtfydbgqabaqcdtfgkydbgvSmbinakabavgqcdtfgxydbgvBdbaxhkaqav9hmbkkdnaoabaocdtfgkydbgvSmbinakabavgocdtfgxydbgvBdbaxhkaoav9hmbkkdnaqaoSmbabaqaoaqao0Ecdtfaqaoaqao6EBdbkaDcefgDci9hmbkarcifgrai6mbkkdnaembcbskcbhxindnalaxcdtgvfydbax9hmbaxhodnaxabavfgDydbgvSmbaDhqinaqabavgocdtfgkydbgvBdbakhqaoav9hmbkkaDaoBdbkaxcefgxae9hmbkcbhkabhvcbhoindndnaoalydbgq9hmbdnaoavydbgq9hmbavakBdbakcefhkxdkavabaqcdtfydbBdbxekavabaqcdtfydbBdbkalclfhlavclfhvaeaocefgo9hmbkakk;jiilud99euabcbaecltz:tjjjbhvdnalTmbadhoaihralhwinarcwfIdbhDarclfIdbhqavaoydbcltfgkarIdbakIdbMUdbakaqakIdlMUdlakaDakIdwMUdwakakIdxJbbjZMUdxaoclfhoarcxfhrawcufgwmbkkdnaeTmbavhkaehrinakcxfgoIdbhDaocbBdbakakIdbJbbbbJbbjZaD:vaDJbbbb9BEgDNUdbakclfgoaDaoIdbNUdbakcwfgoaDaoIdbNUdbakczfhkarcufgrmbkkdnalTmbinavadydbcltfgkaicwfIdbakIdw:tgDaDNaiIdbakIdb:tgDaDNaiclfIdbakIdl:tgDaDNMMgDakIdxgqaqaD9DEUdxadclfhdaicxfhialcufglmbkkdnaeTmbavcxfhkinabakIdbUdbakczfhkabclfhbaecufgembkkk:moerudnaoTmbaecd4hzdnavTmbaicd4hHavcdthOcbhAindnaPaAfRbbTmbaAhednaDTmbaDaAcdtfydbhekdnasTmbasaefRbbceGmekdnamaAfRbbclSmbabaeaz2cdtfgiaraAcx2fgCIdbakNaxIdbMUdbaiaCIdlakNaxIdlMUdlaiaCIdwakNaxIdwMUdwkadaeaH2cdtfhXaqheawhiavhCinaXaeydbcdtgQfaiIdbalaQfIdb:vUdbaeclfheaiclfhiaCcufgCmbkkawaOfhwaAcefgAao9hmbxdkkdnasmbcbheaDhiindnaPaefRbbTmbaehCdnaDTmbaiydbhCkamaefRbbclSmbabaCaz2cdtfgCarIdbakNaxIdbMUdbaCarclfIdbakNaxIdlMUdlaCarcwfIdbakNaxIdwMUdwkaiclfhiarcxfhraoaecefge9hmbxdkkdnaDTmbindnaPRbbTmbasaDydbgefRbbceGmbamRbbclSmbabaeaz2cdtfgearIdbakNaxIdbMUdbaearclfIdbakNaxIdlMUdlaearcwfIdbakNaxIdwMUdwkaPcefhPaDclfhDamcefhmarcxfhraocufgombxdkkazcdthicbheindnaPaefRbbTmbasaefRbbceGmbamaefRbbclSmbabarIdbakNaxIdbMUdbabclfarclfIdbakNaxIdlMUdbabcwfarcwfIdbakNaxIdwMUdbkarcxfhrabaifhbaoaecefge9hmbkkk8MbabaeadaialavcbcbcbcbcbaoarawaDz:bjjjbk8MbabaeadaialavaoarawaDaqakaxamaPz:bjjjbkRbababaeadaialavaoarawaDaqakaxcjjjjdVamz:bjjjbk:g8Koque99due99duq998Jjjjjbc;Wb9Rgq8Kjjjjbcbhkaqcxfcbc;Kbz:tjjjb8Aaqcualcx2alc;v:Q;v:Qe0Ecbyd1:H:cjbHjjjjbbgxBdxaqceBd2axaialavcbcbz:ejjjb8AaqcualcdtalcFFFFi0Egmcbyd1:H:cjbHjjjjbbgiBdzaqcdBd2dndnJFF959eJbbjZawJbbjZawJbbjZ9DE:vawJ9VO:d869DEgw:lJbbb9p9DTmbaw:OhPxekcjjjj94hPkadci9Uhsarco9UhzdndnaombaPcd9imekdnalTmbaPcuf:YhwdnaoTmbcbhvaihHaxhOindndnaoavfRbbceGTmbavcjjjjlVhAxekdndnaOclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhAxekcjjjj94hAkaAcqthAdndnaOcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaAaXVhAdndnaOIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaAaXcCtVhAkaHaABdbaHclfhHaOcxfhOalavcefgv9hmbxdkkaxhvaihOalhHindndnavIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhAxekcjjjj94hAkaAcCthAdndnavclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaXcqtaAVhAdndnavcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaOaAaXVBdbavcxfhvaOclfhOaHcufgHmbkkadTmbcbhkaehvcbhOinakaiavclfydbcdtfydbgHaiavcwfydbcdtfydbgA9haiavydbcdtfydbgXaH9haXaA9hGGfhkavcxfhvaOcifgOad6mbkkarci9UhQdndnaz:Z:rJbbbZMgw:lJbbb9p9DTmbaw:Ohvxekcjjjj94hvkaQ:ZhLcbhKc:bwhzdninakaQ9pmeazaP9Rcd9imeavazcufgOavaO9iEaPcefavaP9kEhYdnalTmbaYcuf:YhwdnaoTmbcbhOaihHaxhvindndnaoaOfRbbceGTmbaOcjjjjlVhAxekdndnavclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhAxekcjjjj94hAkaAcqthAdndnavcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaAaXVhAdndnavIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaAaXcCtVhAkaHaABdbaHclfhHavcxfhvalaOcefgO9hmbxdkkaxhvaihOalhHindndnavIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhAxekcjjjj94hAkaAcCthAdndnavclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaXcqtaAVhAdndnavcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaOaAaXVBdbavcxfhvaOclfhOaHcufgHmbkkcbhOdnadTmbaehvcbhHinaOaiavclfydbcdtfydbgAaiavcwfydbcdtfydbgX9haiavydbcdtfydbgraA9haraX9hGGfhOavcxfhvaHcifgHad6mbkkdnas:ZgCaL:taY:Ygwaz:Y:tg8ANak:ZgEaO:Zg3:tNaEaL:tawaP:Y:tg5Na3aC:tNMg8EJbbbb9BmbaCaE:ta5a8Aa3aL:tNNNa8E:vawMhwkdndnaOaQ0mbaOhkaYhPxekaOhsaYhzkdndnaKcl0mbdnawJbbbZMgw:lJbbb9p9DTmbaw:Ohvxdkcjjjj94hvxekaPazfcd9ThvkaKcefgKcs9hmbkkdndndnakmbJbbjZhwcbhOcdhvaDmexdkalcd4alfhHcehOinaOgvcethOavaH6mbkcbhOaqcuavcdtgYavcFFFFi0Ecbyd1:H:cjbHjjjjbbgKBdCaqciBd2aqamcbyd1:H:cjbHjjjjbbgzBdKaqclBd2dndndndnalTmbaPcuf:YhwaoTmecbhOaihAaxhHindndnaoaOfRbbceGTmbaOcjjjjlVhXxekdndnaHclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaXcqthXdndnaHcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:Ohrxekcjjjj94hrkaXarVhXdndnaHIdbawNJbbbZMgC:lJbbb9p9DTmbaC:Ohrxekcjjjj94hrkaXarcCtVhXkaAaXBdbaAclfhAaHcxfhHalaOcefgO9hmbxikkaKcFeaYz:tjjjb8AcbhPcbhvxdkaxhOaihHalhAindndnaOIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaXcCthXdndnaOclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:Ohrxekcjjjj94hrkarcqtaXVhXdndnaOcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:Ohrxekcjjjj94hrkaHaXarVBdbaOcxfhOaHclfhHaAcufgAmbkkaKcFeaYz:tjjjbhravcufhocbhPcbhYindndndnaraiaYcdtgKfydbgAcm4aA7c:v;t;h;Ev2gvcs4av7aoGgHcdtfgXydbgOcuSmbcehvinaiaOcdtgOfydbaASmdaHavfhOavcefhvaraOaoGgHcdtfgXydbgOcu9hmbkkaXaYBdbaPhvaPcefhPxekazaOfydbhvkazaKfavBdbaYcefgYal9hmbkcuaPc8S2gOaPc;D;O;f8U0EhvkcbhXaqavcbyd1:H:cjbHjjjjbbgvBd3aqcvBd2avcbaOz:tjjjbhOdnadTmbaehiinaxaiclfydbgrcx2fgvIdbaxaiydbgocx2fgHIdbg3:tgCaxaicwfydbgYcx2fgAIdlaHIdlg8A:tgwNavIdla8A:tgEaAIdba3:tg8EN:tgLaLNaEaAIdwaHIdwg5:tg8FNavIdwa5:tgEawN:tgwawNaEa8ENaCa8FN:tgCaCNMMg8E:rhEJbbnnJbbjZazaocdtfydbgvazarcdtfydbgASavazaYcdtfydbgrSGgHEh8Fdna8EJbbbb9ETmbaLaE:vhLaCaE:vhCawaE:vhwkaOavc8S2fgvavIdbawa8FaE:rNgEawNNg8FMUdbavaCaEaCNgaNghavIdlMUdlavaLaEaLNg8ENggavIdwMUdwavawaaNgaavIdxMUdxava8EawNg8JavIdzMUdzavaCa8ENg8EavIdCMUdCavawaEaLa5Nawa3Na8AaCNMM:mg8ANg3NgwavIdKMUdKavaCa3NgCavId3MUd3avaLa3NgLavIdaMUdaava3a8ANg3avId8KMUd8KavaEavIdyMUdydnaHmbaOaAc8S2fgva8FavIdbMUdbavahavIdlMUdlavagavIdwMUdwavaaavIdxMUdxava8JavIdzMUdzava8EavIdCMUdCavawavIdKMUdKavaCavId3MUd3avaLavIdaMUdaava3avId8KMUd8KavaEavIdyMUdyaOarc8S2fgva8FavIdbMUdbavahavIdlMUdlavagavIdwMUdwavaaavIdxMUdxava8JavIdzMUdzava8EavIdCMUdCavawavIdKMUdKavaCavId3MUd3avaLavIdaMUdaava3avId8KMUd8KavaEavIdyMUdykaicxfhiaXcifgXad6mbkkcbhAaqcuaPcdtgvaPcFFFFi0Egicbyd1:H:cjbHjjjjbbgHBdaaqcoBd2aqaicbyd1:H:cjbHjjjjbbgiBd8KaqcrBd2aHcFeavz:tjjjbhYdnalTmbazhHinJbbbbJbbjZaOaHydbgXc8S2fgvIdygw:vawJbbbb9BEavIdwaxcwfIdbgwNavIdzaxIdbgCNavIdaMgLaLMMawNavIdlaxclfIdbgLNavIdCawNavId3MgwawMMaLNavIdbaCNavIdxaLNavIdKMgwawMMaCNavId8KMMM:lNhwdndnaYaXcdtgvfgXydbcuSmbaiavfIdbaw9ETmekaXaABdbaiavfawUdbkaHclfhHaxcxfhxalaAcefgA9hmbkkdndnaPmbJbbbbhwxekJbbbbhwinaiIdbgCawawaC9DEhwaiclfhiaPcufgPmbkaw:rhwkakcd4akfhOcehiinaigvcethiavaO6mbkcbhOaqcuavcdtgiavcFFFFi0Ecbyd1:H:cjbHjjjjbbgHBdyaHcFeaiz:tjjjbhXdnadTmbavcufhrcbhPcbhxindnazaeaxcdtfgvydbcdtfydbgiazavclfydbcdtfydbgOSmbaiazavcwfydbcdtfydbgvSmbaOavSmbaYavcdtfydbhAdndnaYaOcdtfydbgvaYaicdtfydbgi9pmbavaA9pmbaAhlaihoavhAxekdnaAai9pmbaAav9pmbaihlavhoxekavhlaAhoaihAkabaPcx2fgvaABdbavcwfaoBdbavclfalBdbdnaXaoc:3F;N8N2alc:F:b:DD27aAc;D;O:B8J27arGgOcdtfgvydbgicuSmbcehHinaHhvdnabaicx2fgiydbaA9hmbaiydlal9hmbaiydwaoSmikavcefhHaXaOavfarGgOcdtfgvydbgicu9hmbkkavaPBdbaPcefhPkaxcifgxad6mbkaPci2hOkcwhvaDTmekaDawUdbkavcdthvaqcxfc98fhiinaiavfydbcbyd:m:H:cjbH:bjjjbbavc98fgvmbkaqc;Wbf8KjjjjbaOk:3ldrue9:8Jjjjjbc;Wb9Rgr8Kjjjjbcbhwarcxfcbc;Kbz:tjjjb8AdnabaeSmbabaeadcdtzMjjjb8AkarcualcdtalcFFFFi0EgDcbyd1:H:cjbHjjjjbbgqBdxarceBd2aqcbaialavcbarcxfz:djjjbcualcx2alc;v:Q;v:Qe0Ecbyd1:H:cjbHjjjjbbhkarcxfaryd2gxcdtfakBdbaraxcefgmBd2akaialavcbcbz:ejjjb8AarcxfamcdtfaDcbyd1:H:cjbHjjjjbbgiBdbaraxcdfgvBd2arcxfavcdtfcuaialaeadaqz:fjjjbgecltaecjjjjiGEcbyd1:H:cjbHjjjjbbgqBdbaqaeaiakalz:gjjjbaxcifhkdnadTmbaoaoNhocbhwabhlcbheindnaqaialydbgvcdtfydbcdtfIdbao9ETmbalclf8PdbhPabawcdtfgDavBdbaDclfaP83dbawcifhwkalcxfhlaecifgead6mbkkdnakTmbaxcdtarcxffcwfhlinalydbcbyd:m:H:cjbH:bjjjbbalc98fhlakcufgkmbkkarc;Wbf8Kjjjjbawk:WCoDud99vue99vuv998Jjjjjbc;Wb9Rgw8KjjjjbdndnarmbcbhDxekawcxfcbc;Kbz:tjjjb8Aawcuadcx2adc;v:Q;v:Qe0Ecbyd1:H:cjbHjjjjbbgqBdxawceBd2aqaeadaicbcbz:ejjjb8AawcuadcdtadcFFFFi0Egkcbyd1:H:cjbHjjjjbbgxBdzawcdBd2adcd4adfhmceheinaegicetheaiam6mbkcbhPawcuaicdtgsaicFFFFi0Ecbyd1:H:cjbHjjjjbbgzBdCawciBd2dndnar:ZgH:rJbbbZMgO:lJbbb9p9DTmbaO:Ohexekcjjjj94hekaicufhAc:bwhCcbhXadhQcbhLinaeaCcufgiaeai9iEaPcefaeaP9kEhDdndnadTmbaDcuf:YhOaqhiaxheadhmindndnaiIdbaONJbbbZMgK:lJbbb9p9DTmbaK:OhYxekcjjjj94hYkaYcCthYdndnaiclfIdbaONJbbbZMgK:lJbbb9p9DTmbaK:Oh8Axekcjjjj94h8Aka8AcqtaYVhYdndnaicwfIdbaONJbbbZMgK:lJbbb9p9DTmbaK:Oh8Axekcjjjj94h8AkaeaYa8AVBdbaicxfhiaeclfheamcufgmmbkazcFeasz:tjjjbhEcbh3cbh5indnaEaxa5cdtfydbgYcm4aY7c:v;t;h;Ev2gics4ai7aAGgmcdtfg8AydbgecuSmbaeaYSmbcehiinaEamaifaAGgmcdtfg8AydbgecuSmeaicefhiaeaY9hmbkka8AaYBdba3aecuSfh3a5cefg5ad9hmbxdkkazcFeasz:tjjjb8Acbh3kdnaQ:ZgKaH:taD:YgOaC:Y:tg8ENaX:Zg8Fa3:Zga:tNa8FaH:taOaP:Y:tghNaaaK:tNMggJbbbb9BmbaKa8F:taha8EaaaH:tNNNag:vaOMhOkaPaDa3ar0giEhPaXa3aiEhXdna3arSmbaDaCaiEgCaP9Rcd9imbdndnaLcl0mbdnaOJbbbZMgO:lJbbb9p9DTmbaO:Ohexdkcjjjj94hexekaPaCfcd9Theka3aQaiEhQaLcefgLcs9hmekkdndnaXmbcihicbhDxekcbhiawakcbyd1:H:cjbHjjjjbbg5BdKawclBd2aPcuf:YhKdndnadTmbaqhiaxheadhmindndnaiIdbaKNJbbbZMgO:lJbbb9p9DTmbaO:OhYxekcjjjj94hYkaYcCthYdndnaiclfIdbaKNJbbbZMgO:lJbbb9p9DTmbaO:Oh8Axekcjjjj94h8Aka8AcqtaYVhYdndnaicwfIdbaKNJbbbZMgO:lJbbb9p9DTmbaO:Oh8Axekcjjjj94h8AkaeaYa8AVBdbaicxfhiaeclfheamcufgmmbkazcFeasz:tjjjbhEcbhDcbh3indndndnaEaxa3cdtgCfydbgYcm4aY7c:v;t;h;Ev2gics4ai7aAGgmcdtfg8AydbgecuSmbcehiinaxaecdtgefydbaYSmdamaifheaicefhiaEaeaAGgmcdtfg8Aydbgecu9hmbkka8Aa3BdbaDhiaDcefhDxeka5aefydbhika5aCfaiBdba3cefg3ad9hmbkcuaDc32giaDc;j:KM;jb0EhexekazcFeasz:tjjjb8AcbhDcbhekawaecbyd1:H:cjbHjjjjbbgeBd3awcvBd2aecbaiz:tjjjbh8Aavcd4hxdnadTmbdnalTmbaxcdthEa5hYaqhealhmadhAina8AaYydbc32fgiaeIdbaiIdbMUdbaiaeclfIdbaiIdlMUdlaiaecwfIdbaiIdwMUdwaiamIdbaiIdxMUdxaiamclfIdbaiIdzMUdzaiamcwfIdbaiIdCMUdCaiaiIdKJbbjZMUdKaYclfhYaecxfheamaEfhmaAcufgAmbxdkka5hmaqheadhYina8Aamydbc32fgiaeIdbaiIdbMUdbaiaeclfIdbaiIdlMUdlaiaecwfIdbaiIdwMUdwaiaiIdxJbbbbMUdxaiaiIdzJbbbbMUdzaiaiIdCJbbbbMUdCaiaiIdKJbbjZMUdKamclfhmaecxfheaYcufgYmbkkdnaDTmba8AhiaDheinaiaiIdbJbbbbJbbjZaicKfIdbgO:vaOJbbbb9BEgONUdbaiclfgmaOamIdbNUdbaicwfgmaOamIdbNUdbaicxfgmaOamIdbNUdbaiczfgmaOamIdbNUdbaicCfgmaOamIdbNUdbaic3fhiaecufgembkkcbhYawcuaDcdtgCaDcFFFFi0Egicbyd1:H:cjbHjjjjbbgeBdaawcoBd2awaicbyd1:H:cjbHjjjjbbgEBd8KaecFeaCz:tjjjbh3dnadTmbaoJbbjZJbbjZaK:vaPceSENgOaONhKaxcdthxalheinaKaec;8:G:cjbalEgmIdwa8Aa5ydbgAc32fgiIdC:tgOaONamIdbaiIdx:tgOaONamIdlaiIdz:tgOaONMMNaqcwfIdbaiIdw:tgOaONaqIdbaiIdb:tgOaONaqclfIdbaiIdl:tgOaONMMMhOdndna3aAcdtgifgmydbcuSmbaEaifIdbaO9ETmekamaYBdbaEaifaOUdbka5clfh5aqcxfhqaeaxfheadaYcefgY9hmbkkaba3aCzMjjjb8Acrhikaicdthiawcxfc98fheinaeaifydbcbyd:m:H:cjbH:bjjjbbaic98fgimbkkawc;Wbf8KjjjjbaDk:Pdidui99ducbhi8Jjjjjbca9Rglcbyd1:G:cjbBdKalcb8Pdj:G:cjb83izalcbydN:G:cjbBdwalcb8Pd:m:G:cjb83ibdndnaembJbbjFhvJbbjFhoJbbjFhrxekadcd4cdthwincbhdinalczfadfgDabadfIdbgvaDIdbgoaoav9EEUdbaladfgDavaDIdbgoaoav9DEUdbadclfgdcx9hmbkabawfhbaicefgiae9hmbkalIdwalIdK:thralIdlalIdC:thoalIdbalIdz:thvkJbbbbavavJbbbb9DEgvaoaoav9DEgvararav9DEk9DeeuabcFeaicdtz:tjjjbhlcbhbdnadTmbindnalaeydbcdtfgiydbcu9hmbaiabBdbabcefhbkaeclfheadcufgdmbkkabk;Bidqui998Jjjjjbc;Wb9Rgl8Kjjjjbalcxfcbc;Kbz:tjjjb8Aadcd4adfhvcehoinaogrcethoarav6mbkalcuarcdtgoarcFFFFi0Ecbyd1:H:cjbHjjjjbbgvBdxavcFeaoz:tjjjbhwdnadTmbaicd4hDarcufhqcbhkindndnawcbaeakaD2cdtfgrydlgiaicjjjj94SEgocH4ao7c:F:b:DD2cbarydbgxaxcjjjj94SEgocH4ao7c;D;O:B8J27cbarydwgmamcjjjj94SEgrcH4ar7c:3F;N8N27aqGgvcdtfgrydbgocuSmbam::hPai::hsax::hzcehiinaihrdnaeaoaD2cdtfgiIdbaz9CmbaiIdlas9CmbaiIdwaP9BmikarcefhiawavarfaqGgvcdtfgrydbgocu9hmbkkarakBdbakhokabakcdtfaoBdbakcefgkad9hmbkkalydxcbyd:m:H:cjbH:bjjjbbalc;Wbf8Kjjjjbk9teiucbcbyd:q:H:cjbgeabcifc98GfgbBd:q:H:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaeczfheaiczfhiadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabk9teiucbcbyd:q:H:cjbgeabcrfc94GfgbBd:q:H:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikTeeucbabcbyd:q:H:cjbge9Rcifc98GaefgbBd:q:H:cjbdnabZbcztge9nmbabae9RcFFifcz4nb8Akkk:Kedbcj:Gdk1eFFuuFFuuFFuuFFuFFFuFFFuFbbbbbbbbebbbdbbbbbbbebbbebbbdbbbbbbbbbbbeeeeebebbebbebebbbeebbbbbbbbbbbbeeeeeebebbeeebeebbbbebebbbbbbbbbbbbbbbbbbc1:Hdkxebbbdbbb:G:qbb", t = new Uint8Array([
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
		var a, i = WebAssembly.instantiate(n(e), {}).then(function(m) {
			a = m.instance, a.exports.__wasm_call_ctors();
		});
		function n(m) {
			for (var g = new Uint8Array(m.length), y = 0; y < m.length; ++y) {
				var w = m.charCodeAt(y);
				g[y] = w > 96 ? w - 97 : w > 64 ? w - 39 : w + 4;
			}
			for (var A = 0, y = 0; y < m.length; ++y) g[A++] = g[y] < 60 ? t[g[y]] : (g[y] - 60) * 64 + g[++y];
			return g.buffer.slice(0, A);
		}
		function s(m) {
			if (!m) throw new Error("Assertion failed");
		}
		function r(m) {
			return new Uint8Array(m.buffer, m.byteOffset, m.byteLength);
		}
		function o(m, g, y, w) {
			var A = a.exports.sbrk, k = A(y * 4), z = A(y * w * 4), T = new Uint8Array(a.exports.memory.buffer);
			T.set(r(g), z), m(k, z, y, w * 4), T = new Uint8Array(a.exports.memory.buffer);
			var C = new Uint32Array(y);
			return new Uint8Array(C.buffer).set(T.subarray(k, k + y * 4)), A(k - A(0)), C;
		}
		function h(m, g, y) {
			var w = a.exports.sbrk, A = w(g.length * 4), k = w(y * 4), z = new Uint8Array(a.exports.memory.buffer), T = r(g);
			z.set(T, A);
			var C = m(k, A, g.length, y);
			z = new Uint8Array(a.exports.memory.buffer);
			var R = new Uint32Array(y);
			new Uint8Array(R.buffer).set(z.subarray(k, k + y * 4)), w(A - w(0));
			for (var B = 0; B < g.length; ++B) g[B] = R[g[B]];
			return [R, C];
		}
		function c(m) {
			for (var g = 0, y = 0; y < m.length; ++y) {
				var w = m[y];
				g = g < w ? w : g;
			}
			return g;
		}
		function l(m, g, y, w, A, k, z, T, C) {
			var R = a.exports.sbrk, B = R(4), j = R(y * 4), I = R(A * k), v = R(y * 4), N = new Uint8Array(a.exports.memory.buffer);
			N.set(r(w), I), N.set(r(g), v);
			var _ = m(j, v, y, I, A, k, z, T, C, B);
			N = new Uint8Array(a.exports.memory.buffer);
			var U = new Uint32Array(_);
			r(U).set(N.subarray(j, j + _ * 4));
			var O = new Float32Array(1);
			return r(O).set(N.subarray(B, B + 4)), R(B - R(0)), [U, O[0]];
		}
		function d(m, g, y, w, A, k, z, T, C, R, B, j, I) {
			var v = a.exports.sbrk, N = v(4), _ = v(y * 4), U = v(A * k), O = v(A * T), F = v(C.length * 4), H = v(y * 4), D = R ? v(A) : 0, K = new Uint8Array(a.exports.memory.buffer);
			K.set(r(w), U), K.set(r(z), O), K.set(r(C), F), K.set(r(g), H), R && K.set(r(R), D);
			var q = m(_, H, y, U, A, k, O, T, F, C.length, D, B, j, I, N);
			K = new Uint8Array(a.exports.memory.buffer);
			var Z = new Uint32Array(q);
			r(Z).set(K.subarray(_, _ + q * 4));
			var st = new Float32Array(1);
			return r(st).set(K.subarray(N, N + 4)), v(N - v(0)), [Z, st[0]];
		}
		function u(m, g, y, w, A, k, z, T, C, R, B, j, I) {
			var v = a.exports.sbrk, N = v(4), _ = v(A * k), U = v(A * T), O = v(C.length * 4), F = v(y * 4), H = R ? v(A) : 0, D = new Uint8Array(a.exports.memory.buffer);
			D.set(r(w), _), D.set(r(z), U), D.set(r(C), O), D.set(r(g), F), R && D.set(r(R), H);
			var K = m(F, y, _, A, k, U, T, O, C.length, H, B, j, I, N);
			D = new Uint8Array(a.exports.memory.buffer), r(g).set(D.subarray(F, F + K * 4)), r(w).set(D.subarray(_, _ + A * k)), r(z).set(D.subarray(U, U + A * T));
			var q = new Float32Array(1);
			return r(q).set(D.subarray(N, N + 4)), v(N - v(0)), [K, q[0]];
		}
		function f(m, g, y, w) {
			var A = a.exports.sbrk, k = A(y * w);
			new Uint8Array(a.exports.memory.buffer).set(r(g), k);
			var z = m(k, y, w);
			return A(k - A(0)), z;
		}
		function b(m, g, y, w, A, k, z, T) {
			var C = a.exports.sbrk, R = C(T * 4), B = C(y * w), j = A ? C(y * k) : 0, I = new Uint8Array(a.exports.memory.buffer);
			I.set(r(g), B), A && I.set(r(A), j);
			var v = m(R, B, y, w, j, k, z, T);
			I = new Uint8Array(a.exports.memory.buffer);
			var N = new Uint32Array(v);
			return r(N).set(I.subarray(R, R + v * 4)), C(R - C(0)), N;
		}
		function p(m, g, y, w, A, k, z, T, C) {
			var R = a.exports.sbrk, B = R(4), j = R(y * 4), I = R(A * k), v = R(y * 4), N = z ? R(A) : 0, _ = new Uint8Array(a.exports.memory.buffer);
			_.set(r(w), I), _.set(r(g), v), z && _.set(r(z), N);
			var U = m(j, v, y, I, A, k, N, T, C, B);
			_ = new Uint8Array(a.exports.memory.buffer);
			var O = new Uint32Array(U);
			r(O).set(_.subarray(j, j + U * 4));
			var F = new Float32Array(1);
			return r(F).set(_.subarray(B, B + 4)), R(B - R(0)), [O, F[0]];
		}
		function M(m, g, y, w, A, k, z) {
			var T = a.exports.sbrk, C = T(y * 4), R = T(A * k), B = T(y * 4), j = new Uint8Array(a.exports.memory.buffer);
			j.set(r(w), R), j.set(r(g), B);
			var I = m(C, B, y, R, A, k, z);
			j = new Uint8Array(a.exports.memory.buffer);
			var v = new Uint32Array(I);
			return r(v).set(j.subarray(C, C + I * 4)), T(C - T(0)), v;
		}
		var x = {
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
			compactMesh: function(m) {
				s(m instanceof Uint32Array || m instanceof Int32Array || m instanceof Uint16Array || m instanceof Int16Array), s(m.length % 3 == 0);
				var g = m.BYTES_PER_ELEMENT == 4 ? m : new Uint32Array(m), y = h(a.exports.meshopt_optimizeVertexFetchRemap, g, c(m) + 1);
				if (m !== g) for (var w = 0; w < g.length; ++w) m[w] = g[w];
				return y;
			},
			generatePositionRemap: function(m, g) {
				return s(m instanceof Float32Array), s(m.length % g == 0), s(g >= 3), o(a.exports.meshopt_generatePositionRemap, m, m.length / g, g);
			},
			simplify: function(m, g, y, w, A, k) {
				s(m instanceof Uint32Array || m instanceof Int32Array || m instanceof Uint16Array || m instanceof Int16Array), s(m.length % 3 == 0), s(g instanceof Float32Array), s(g.length % y == 0), s(y >= 3), s(w >= 0 && w <= m.length), s(w % 3 == 0), s(A >= 0);
				for (var z = 0, T = 0; T < (k ? k.length : 0); ++T) s(k[T] in x), z |= x[k[T]];
				var C = m.BYTES_PER_ELEMENT == 4 ? m : new Uint32Array(m), R = l(a.exports.meshopt_simplify, C, m.length, g, g.length / y, y * 4, w, A, z);
				return R[0] = m instanceof Uint32Array ? R[0] : new m.constructor(R[0]), R;
			},
			simplifyWithAttributes: function(m, g, y, w, A, k, z, T, C, R) {
				s(m instanceof Uint32Array || m instanceof Int32Array || m instanceof Uint16Array || m instanceof Int16Array), s(m.length % 3 == 0), s(g instanceof Float32Array), s(g.length % y == 0), s(y >= 3), s(w instanceof Float32Array), s(w.length == A * (g.length / y)), s(A >= 0), s(z == null || z instanceof Uint8Array), s(z == null || z.length == g.length / y), s(T >= 0 && T <= m.length), s(T % 3 == 0), s(C >= 0), s(Array.isArray(k)), s(A >= k.length), s(k.length <= 32);
				for (var B = 0; B < k.length; ++B) s(k[B] >= 0);
				for (var j = 0, B = 0; B < (R ? R.length : 0); ++B) s(R[B] in x), j |= x[R[B]];
				var I = m.BYTES_PER_ELEMENT == 4 ? m : new Uint32Array(m), v = d(a.exports.meshopt_simplifyWithAttributes, I, m.length, g, g.length / y, y * 4, w, A * 4, new Float32Array(k), z, T, C, j);
				return v[0] = m instanceof Uint32Array ? v[0] : new m.constructor(v[0]), v;
			},
			simplifyWithUpdate: function(m, g, y, w, A, k, z, T, C, R) {
				s(m instanceof Uint32Array || m instanceof Int32Array || m instanceof Uint16Array || m instanceof Int16Array), s(m.length % 3 == 0), s(g instanceof Float32Array), s(g.length % y == 0), s(y >= 3), s(w instanceof Float32Array), s(w.length == A * (g.length / y)), s(A >= 0), s(z == null || z instanceof Uint8Array), s(z == null || z.length == g.length / y), s(T >= 0 && T <= m.length), s(T % 3 == 0), s(C >= 0), s(Array.isArray(k)), s(A >= k.length), s(k.length <= 32);
				for (var B = 0; B < k.length; ++B) s(k[B] >= 0);
				for (var j = 0, B = 0; B < (R ? R.length : 0); ++B) s(R[B] in x), j |= x[R[B]];
				var I = m.BYTES_PER_ELEMENT == 4 ? m : new Uint32Array(m), v = u(a.exports.meshopt_simplifyWithUpdate, I, m.length, g, g.length / y, y * 4, w, A * 4, new Float32Array(k), z, T, C, j);
				if (m !== I) for (var B = 0; B < v[0]; ++B) m[B] = I[B];
				return v;
			},
			getScale: function(m, g) {
				return s(m instanceof Float32Array), s(m.length % g == 0), s(g >= 3), f(a.exports.meshopt_simplifyScale, m, m.length / g, g * 4);
			},
			simplifyPoints: function(m, g, y, w, A, k) {
				return s(m instanceof Float32Array), s(m.length % g == 0), s(g >= 3), s(y >= 0 && y <= m.length / g), w ? (s(w instanceof Float32Array), s(w.length % A == 0), s(A >= 3), s(m.length / g == w.length / A), b(a.exports.meshopt_simplifyPoints, m, m.length / g, g * 4, w, A * 4, k || 0, y)) : b(a.exports.meshopt_simplifyPoints, m, m.length / g, g * 4, void 0, 0, 0, y);
			},
			simplifySloppy: function(m, g, y, w, A, k) {
				s(m instanceof Uint32Array || m instanceof Int32Array || m instanceof Uint16Array || m instanceof Int16Array), s(m.length % 3 == 0), s(g instanceof Float32Array), s(g.length % y == 0), s(y >= 3), s(w == null || w instanceof Uint8Array), s(w == null || w.length == g.length / y), s(A >= 0 && A <= m.length), s(A % 3 == 0), s(k >= 0);
				var z = m.BYTES_PER_ELEMENT == 4 ? m : new Uint32Array(m), T = p(a.exports.meshopt_simplifySloppy, z, m.length, g, g.length / y, y * 4, w, A, k);
				return T[0] = m instanceof Uint32Array ? T[0] : new m.constructor(T[0]), T;
			},
			simplifyPrune: function(m, g, y, w) {
				s(m instanceof Uint32Array || m instanceof Int32Array || m instanceof Uint16Array || m instanceof Int16Array), s(m.length % 3 == 0), s(g instanceof Float32Array), s(g.length % y == 0), s(y >= 3), s(w >= 0);
				var A = m.BYTES_PER_ELEMENT == 4 ? m : new Uint32Array(m), k = M(a.exports.meshopt_simplifyPrune, A, m.length, g, g.length / y, y * 4, w);
				return k = m instanceof Uint32Array ? k : new m.constructor(k), k;
			}
		};
	})();
	function uc(e) {
		const { uuid: t, metadata: a, name: i, ...n } = e;
		return JSON.stringify(n);
	}
	function fc(e) {
		const t = [], a = [], i = [], n = [], s = /* @__PURE__ */ new Map(), r = new S(), o = new S(), h = new $t();
		for (const l of e) {
			const d = new xt().fromArray(l.matrix), u = new ue().getNormalMatrix(d), f = l.geometry.attributes, b = l.geometry.index?.length ?? f.position.array.length / 3;
			for (let p = 0; p < b; p++) {
				const M = l.geometry.index?.[p] ?? p;
				r.fromArray(f.position.array, M * 3).applyMatrix4(d), o.fromArray(f.normal.array, M * 3).applyNormalMatrix(u);
				const x = f.uv?.array[M * 2] ?? 0, m = f.uv?.array[M * 2 + 1] ?? 0, g = `${r.x},${r.y},${r.z},${o.x},${o.y},${o.z},${x},${m}`;
				let y = s.get(g);
				y === void 0 && (y = t.length / 3, s.set(g, y), t.push(r.x, r.y, r.z), a.push(o.x, o.y, o.z), i.push(x, m), h.expandByPoint(r)), n.push(y);
			}
		}
		const c = h.getBoundingSphere(new Ue());
		return {
			name: "render-tile:opaque",
			geometry: {
				attributes: {
					position: {
						array: new Float32Array(t),
						itemSize: 3,
						normalized: !1
					},
					normal: {
						array: new Float32Array(a),
						itemSize: 3,
						normalized: !1
					},
					uv: {
						array: new Float32Array(i),
						itemSize: 2,
						normalized: !1
					}
				},
				index: new Uint32Array(n),
				groups: [],
				bounds: [...h.min.toArray(), ...h.max.toArray()],
				sphere: [...c.center.toArray(), c.radius],
				userData: {}
			},
			material: e[0].material,
			matrix: new xt().toArray(),
			userData: {
				renderOnly: !0,
				renderSourceIndices: e.flatMap((l) => l.userData.renderSourceIndices ?? []),
				sourceObjectIds: [...new Set(e.map((l) => l.userData.objectInstanceId).filter(Boolean))]
			},
			castShadow: !1,
			receiveShadow: !0,
			renderOrder: e[0].renderOrder
		};
	}
	function bc(e, t) {
		const [a, i] = $a.compactMesh(t), n = {};
		for (const [s, r] of Object.entries(e.geometry.attributes)) {
			const o = new Float32Array(i * r.itemSize);
			for (let h = 0; h < a.length; h++) if (a[h] !== 4294967295) for (let c = 0; c < r.itemSize; c++) o[a[h] * r.itemSize + c] = r.array[h * r.itemSize + c];
			n[s] = {
				...r,
				array: o
			};
		}
		return {
			...e,
			geometry: {
				...e.geometry,
				attributes: n,
				index: t
			}
		};
	}
	async function mc(e, t = !0) {
		if (!$a.supported) return;
		await $a.ready;
		const a = /* @__PURE__ */ new Map(), i = [];
		for (const [o, h] of e.meshes.entries()) {
			const c = {
				...h,
				userData: {
					...h.userData,
					renderSourceIndices: [o]
				}
			}, l = c.material;
			if (Array.isArray(l) || ![
				"MeshStandardMaterial",
				"MeshLambertMaterial",
				"MeshPhongMaterial",
				"MeshBasicMaterial"
			].includes(l.type) || l.transparent || l.transmission > 0 || c.instances || Object.keys(c.geometry.attributes).some((b) => ![
				"position",
				"normal",
				"uv",
				"constructionCellIndex",
				"lod2BuildingIndex"
			].includes(b)) || c.renderOrder !== 0 || !c.geometry.attributes.normal || c.geometry.groups.length > 1) {
				i.push(c);
				continue;
			}
			const d = uc(l), u = a.get(d) ?? [[]];
			let f = u.at(-1);
			f.reduce((b, p) => b + p.geometry.attributes.position.array.length, 0) + c.geometry.attributes.position.array.length > 196608 && f.length && (f = [], u.push(f)), f.push(c), a.set(d, u);
		}
		const n = [...a.values()].flatMap((o) => o.map(fc));
		if (!n.length) return;
		const s = (o) => o.reduce((h, c) => h + (c.geometry.index?.length ?? c.geometry.attributes.position.array.length / 3) / 3 * (c.instanceCount ?? 1), 0), r = [...n, ...i];
		if (e.levels = [{
			error: 0,
			meshes: r,
			triangleCount: s(r)
		}], !!t) for (const [o, h] of [[.125, .55], [.5, .25]]) {
			const c = [...n.map((l) => {
				const d = l.geometry, u = d.attributes.position.array, f = new Uint32Array(d.index);
				if (f.length < 120) return l;
				const b = new Float32Array(u.length / 3 * 5);
				for (let M = 0; M < u.length / 3; M++) b.set(d.attributes.normal.array.subarray(M * 3, M * 3 + 3), M * 5), b.set(d.attributes.uv.array.subarray(M * 2, M * 2 + 2), M * 5 + 3);
				const [p] = $a.simplifyWithAttributes(f, u, 3, b, 5, [
					1,
					1,
					1,
					.25,
					.25
				], null, Math.max(12, Math.floor(f.length * h / 3) * 3), o, ["LockBorder", "ErrorAbsolute"]);
				return p.length < f.length ? bc(l, p) : l;
			}), ...i];
			s(c) < e.levels.at(-1).triangleCount && e.levels.push({
				error: o,
				meshes: c,
				triangleCount: s(c)
			});
		}
	}
	let tn = 0, en = !1;
	async function pc(e, t) {
		if (en) return;
		en = !0;
		let a = !1;
		const i = gc(e, t).then((s) => (s && a && zs(e, s), s)).finally(() => {
			en = !1;
		});
		let n;
		try {
			return await Promise.race([i, new Promise((s) => {
				n = setTimeout(() => {
					a = !0, s(void 0);
				}, 50);
			})]);
		} finally {
			clearTimeout(n);
		}
	}
	async function gc(e, t) {
		const a = t.compilation.snapshot;
		if (typeof location > "u" || !/^https?:$/.test(location.protocol) || Date.now() < tn || t.compilation.preferLocal) return;
		const i = `/editor/api/render/projects/${encodeURIComponent(a.projectId)}/worlds/${encodeURIComponent(a.worldId)}/artifacts/${e}`, n = new AbortController(), s = setTimeout(() => n.abort(), 3e3);
		try {
			let r = await fetch(i, {
				credentials: "same-origin",
				signal: n.signal
			});
			if (r.status === 404) {
				const o = JSON.stringify({ chunk: {
					...t,
					cells: Array.from(t.cells),
					boundaries: Object.fromEntries(Object.entries(t.boundaries).map(([h, c]) => [h, Array.from(c)]))
				} });
				if (o.length > 4 * 1024 * 1024) return;
				r = await fetch(i, {
					method: "POST",
					credentials: "same-origin",
					signal: n.signal,
					headers: { "Content-Type": "application/json" },
					body: o
				});
			}
			if (r.ok && r.headers.get("Content-Type")?.includes("application/vnd.vectoplan.render-artifact")) return await r.arrayBuffer();
			tn = Date.now() + 3e4;
		} catch {
			tn = Date.now() + 3e4;
		} finally {
			clearTimeout(s);
		}
	}
	const yc = [
		{
			axis: 0,
			sign: 1,
			uAxis: 1,
			vAxis: 2,
			normal: [
				1,
				0,
				0
			]
		},
		{
			axis: 0,
			sign: -1,
			uAxis: 2,
			vAxis: 1,
			normal: [
				-1,
				0,
				0
			]
		},
		{
			axis: 1,
			sign: 1,
			uAxis: 2,
			vAxis: 0,
			normal: [
				0,
				1,
				0
			]
		},
		{
			axis: 1,
			sign: -1,
			uAxis: 0,
			vAxis: 2,
			normal: [
				0,
				-1,
				0
			]
		},
		{
			axis: 2,
			sign: 1,
			uAxis: 0,
			vAxis: 1,
			normal: [
				0,
				0,
				1
			]
		},
		{
			axis: 2,
			sign: -1,
			uAxis: 1,
			vAxis: 0,
			normal: [
				0,
				0,
				-1
			]
		}
	];
	function xc(e, t, a, i) {
		return e + i * (t + i * a);
	}
	function Mc() {
		return {
			positions: [],
			normals: [],
			uvs: [],
			indices: [],
			quadCount: 0
		};
	}
	async function wc(e) {
		const t = performance.now(), a = e.chunk;
		if (a.compilation) {
			const f = sc(a.compilation, a.cells, a.boundaries);
			return await mc(f), {
				chunkKey: a.chunkKey,
				buffers: [],
				quadCount: f.quadCount,
				triangleCount: f.triangleCount,
				artifact: ic(f),
				buildMs: performance.now() - t
			};
		}
		const i = a.chunkSize, n = /* @__PURE__ */ new Map();
		function s(f, b, p) {
			return f >= 0 && f < i && b >= 0 && b < i && p >= 0 && p < i ? a.cells[xc(f, b, p, i)] ?? 0 : f < 0 ? a.boundaries.negativeX[b + p * i] ? 1 : 0 : f >= i ? a.boundaries.positiveX[b + p * i] ? 1 : 0 : b < 0 ? a.boundaries.negativeY[f + p * i] ? 1 : 0 : b >= i ? a.boundaries.positiveY[f + p * i] ? 1 : 0 : p < 0 ? a.boundaries.negativeZ[f + b * i] ? 1 : 0 : p >= i && a.boundaries.positiveZ[f + b * i] ? 1 : 0;
		}
		function r(f, b, p, M, x, m, g) {
			const y = [
				0,
				0,
				0
			], w = [
				0,
				0,
				0
			], A = [
				0,
				0,
				0
			];
			y[b.axis] = p + (b.sign > 0 ? 1 : 0), y[b.uAxis] = M, y[b.vAxis] = x, w[b.uAxis] = m, A[b.vAxis] = g;
			const k = [
				a.chunkX * i,
				a.chunkY * i,
				a.chunkZ * i
			], z = f.positions.length / 3;
			for (let T = 0; T < 4; T += 1) {
				const C = T === 1 || T === 2, R = T >= 2;
				for (let B = 0; B < 3; B += 1) {
					const j = y[B] + (C ? w[B] : 0) + (R ? A[B] : 0);
					f.positions.push((k[B] + j) * a.cellSize), f.normals.push(b.normal[B]);
				}
			}
			f.uvs.push(0, 0, m, 0, m, g, 0, g), f.indices.push(z, z + 1, z + 2, z, z + 2, z + 3), f.quadCount += 1;
		}
		const o = new Int32Array(i * i);
		for (const f of yc) for (let b = 0; b < i; b += 1) {
			o.fill(0);
			for (let p = 0; p < i; p += 1) for (let M = 0; M < i; M += 1) {
				let x = 0, m = 0, g = 0;
				f.axis === 0 ? x = b : f.axis === 1 ? m = b : g = b, f.uAxis === 0 ? x = M : f.uAxis === 1 ? m = M : g = M, f.vAxis === 0 ? x = p : f.vAxis === 1 ? m = p : g = p;
				const y = s(x, m, g);
				y <= 0 || s(x + (f.axis === 0 ? f.sign : 0), m + (f.axis === 1 ? f.sign : 0), g + (f.axis === 2 ? f.sign : 0)) > 0 || (o[M + p * i] = y);
			}
			for (let p = 0; p < i; p += 1) for (let M = 0; M < i;) {
				const x = o[M + p * i];
				if (x <= 0) {
					M += 1;
					continue;
				}
				let m = 1;
				for (; M + m < i && o[M + m + p * i] === x;) m += 1;
				let g = 1;
				t: for (; p + g < i;) {
					for (let w = 0; w < m; w += 1) if (o[M + w + (p + g) * i] !== x) break t;
					g += 1;
				}
				let y = n.get(x);
				y || (y = Mc(), n.set(x, y)), r(y, f, b, M, p, m, g);
				for (let w = 0; w < g; w += 1) for (let A = 0; A < m; A += 1) o[M + A + (p + w) * i] = 0;
				M += m;
			}
		}
		let h = 0;
		const c = [];
		for (const [f, b] of n.entries()) h += b.quadCount, c.push({
			cellValue: f,
			positions: new Float32Array(b.positions),
			normals: new Float32Array(b.normals),
			uvs: new Float32Array(b.uvs),
			indices: new Uint32Array(b.indices),
			quadCount: b.quadCount
		});
		const l = performance.now(), d = $n(a.constructionGroups ?? []), u = performance.now() - l;
		return {
			chunkKey: a.chunkKey,
			buffers: c,
			quadCount: h,
			triangleCount: h * 2,
			buildMs: performance.now() - t,
			constructionBuffers: d,
			constructionBuildMs: u
		};
	}
	self.onmessage = async (e) => {
		const t = e.data, a = performance.timeOrigin + performance.now();
		try {
			const i = t.chunk.compilation && globalThis.crypto?.subtle ? await cc(t.chunk) : null, n = i ? await lc(i) : void 0, s = n ?? (i ? await pc(i, t.chunk) : void 0), r = s ? {
				chunkKey: t.chunk.chunkKey,
				buffers: [],
				quadCount: 0,
				triangleCount: 0,
				artifact: s,
				buildMs: 0
			} : await wc(t);
			i && r.artifact && !n && await zs(i, r.artifact);
			const o = [];
			r.artifact && o.push(r.artifact);
			for (const c of r.buffers) o.push(c.positions.buffer, c.normals.buffer, c.uvs.buffer, c.indices.buffer);
			o.push(...jo(r.constructionBuffers ?? []));
			const h = {
				id: t.id,
				ok: !0,
				result: {
					...r,
					cache: dc(),
					workerStartedAtEpochMs: a,
					workerFinishedAtEpochMs: performance.timeOrigin + performance.now()
				}
			};
			self.postMessage(h, { transfer: o });
		} catch (i) {
			const n = {
				id: t.id,
				ok: !1,
				error: i instanceof Error ? i.message : String(i)
			};
			self.postMessage(n);
		}
	};
})();
