// Lõi động tác con giáp có xương — không phụ thuộc React/Remotion, dùng chung cho clip và trang thử.
// Hai loại xương:
//   • 'tripo': xương Tripo (Ngọ, Mùi) — có clip Walk của Tripo.
//   • 'code' : xương tự dựng bằng code (rig/rig.mjs) — khớp cg_*, mỗi chân 1 khớp, dáng đi viết bằng code.
// Mỗi khung: đưa xương về tư thế gốc → trộn Walk (nếu có) → xoay khớp quanh trục của con vật bằng
// q' = pq⁻¹ · r · pq · q  (pq: quaternion của khớp cha trong hệ mô hình).
// Đầu/cổ xoay theo hướng MẶT; thân/chân/đuôi xoay theo hướng THÂN (nhiều tượng có thân chéo, mặt nhìn thẳng).
// Tài liệu: Project "Monetize" → claude/kho-3d/con-giap-rig-2026-12-17.md
import * as THREE from 'three';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';

export type RigId = 'tys' | 'suu' | 'dan' | 'mao' | 'thin' | 'tyr' | 'ngo' | 'mui' | 'than' | 'dau' | 'tuat' | 'hoi';
export const RIG_IDS: RigId[] = ['tys', 'suu', 'dan', 'mao', 'thin', 'tyr', 'ngo', 'mui', 'than', 'dau', 'tuat', 'hoi'];
type V3 = [number, number, number];
export type RigDef = {
	kind: 'tripo' | 'code';
	body: string;
	neck: string[];
	head: string;
	tail: string[];
	ears: string[];
	frontUp: string[];
	frontLow: string[];
	hindUp: string[];
	hindLow: string[];
	/** tripo: khớp mõm để lấy hướng mặt */
	muzzle?: string;
	/** code: hướng mặt và hướng thân (radian, 0 = +Z) đo lúc dựng xương */
	faceAng?: number;
	bodyAng?: number;
	/** rắn: không có chân, cổ nhiều khớp */
	snake?: boolean;
};

const cg = (n: string) => 'cg_' + n;
const codeRig = (faceAng: number, bodyAng: number, o: {feet: 2 | 4; tail: number; snake?: boolean}): RigDef =>
	o.snake
		? {kind: 'code', snake: true, body: cg('body'), neck: [cg('neck0'), cg('neck1'), cg('neck2')], head: cg('head'), tail: [], ears: [], frontUp: [], frontLow: [], hindUp: [], hindLow: [], faceAng, bodyAng}
		: {
				kind: 'code',
				body: cg('body'),
				neck: [cg('neck')],
				head: cg('head'),
				tail: Array.from({length: o.tail}, (_, i) => cg('tail' + i)),
				ears: [],
				frontUp: o.feet === 4 ? [cg('leg_F0'), cg('leg_F1')] : [],
				frontLow: [],
				hindUp: [cg('leg_B0'), cg('leg_B1')],
				hindLow: [],
				faceAng,
				bodyAng,
			};

export const RIGS: Record<RigId, RigDef> = {
	ngo: {
		kind: 'tripo',
		body: 'tripo::Head_0',
		neck: ['tripo::Head_1', 'tripo::Head_2'],
		head: 'tripo::Head_3',
		muzzle: 'bone_7',
		tail: ['tripo::Tail_0', 'bone_27'],
		ears: ['bone_6'],
		frontUp: ['tripo::1_Right_Limb_0', 'tripo::1_Left_Limb_0'],
		frontLow: ['tripo::1_Right_Limb_1', 'tripo::1_Left_Limb_1'],
		hindUp: ['tripo::0_Right_Limb_0', 'tripo::0_Left_Limb_0'],
		hindLow: ['tripo::0_Right_Limb_1', 'tripo::0_Left_Limb_1'],
	},
	mui: {
		kind: 'tripo',
		body: 'tripo::Spine_0',
		neck: ['tripo::Head_0', 'bone_3'],
		head: 'bone_4',
		muzzle: 'bone_5',
		tail: ['bone_34'],
		ears: ['bone_12', 'bone_14'],
		frontUp: ['bone_18', 'bone_22'],
		frontLow: ['tripo::0_Left_Limb_0', 'tripo::0_Right_Limb_0'],
		hindUp: ['tripo::1_Left_Limb_0', 'tripo::1_Right_Limb_0'],
		hindLow: ['tripo::1_Left_Limb_1', 'tripo::1_Right_Limb_1'],
	},
	// --- xương dựng bằng code (rig/rig.mjs, 18/12/2026): góc mặt, góc thân đo từ bàn chân ---
	tys: codeRig(0, 0, {feet: 2, tail: 2}),
	suu: codeRig(0, 0.459, {feet: 4, tail: 2}),
	dan: codeRig(0, -0.914, {feet: 4, tail: 3}),
	mao: codeRig(0, -0.548, {feet: 4, tail: 3}),
	thin: codeRig(0, 0.265, {feet: 4, tail: 3}),
	tyr: codeRig(0, 0, {feet: 2, tail: 0, snake: true}),
	than: codeRig(0, 0.768, {feet: 4, tail: 3}),
	dau: codeRig(0.5, 0.5, {feet: 2, tail: 2}),
	tuat: codeRig(0, 0.806, {feet: 4, tail: 2}),
	hoi: codeRig(0, 0.72, {feet: 4, tail: 2}),
};

// ---------------- một bản sao có xương ----------------
export type Inst = {
	root: THREE.Object3D;
	bones: THREE.Bone[];
	rest: Map<THREE.Bone, {q: THREE.Quaternion; p: THREE.Vector3}>;
	get: (n: string) => THREE.Object3D | undefined;
	mixer: THREE.AnimationMixer | null;
	walk: THREE.AnimationAction | null;
	walkDur: number;
	height: number;
	off: V3;
	yaw0: number;
	side: THREE.Vector3;
	up: THREE.Vector3;
	fwd: THREE.Vector3;
	bSide: THREE.Vector3;
	bFwd: THREE.Vector3;
	def: RigDef;
};
type GltfLike = {scene: THREE.Object3D; animations: THREE.AnimationClip[]};
const dirOf = (a: number) => new THREE.Vector3(Math.sin(a), 0, Math.cos(a));

export const makeInstFrom = (g: GltfLike, def: RigDef): Inst => {
	const root = SkeletonUtils.clone(g.scene);
	const bones: THREE.Bone[] = [];
	root.traverse((o) => {
		const b = o as THREE.Bone;
		if (b.isBone) bones.push(b);
		const m = o as THREE.SkinnedMesh;
		if (m.isMesh) {
			m.frustumCulled = false;
			const mat = m.material as THREE.MeshStandardMaterial;
			if (mat && 'normalMap' in mat) {
				const c = mat.clone();
				c.normalMap = null; // bản đồ pháp tuyến Tripo làm thú tối sạm trong three.js
				c.metalness = 0;
				c.roughness = Math.max(0.55, c.roughness);
				m.material = c;
			}
		}
	});
	// xương code là Object3D thường khi nạp lại? GLTFLoader dựng Bone cho mọi khớp của skin.
	const rest = new Map<THREE.Bone, {q: THREE.Quaternion; p: THREE.Vector3}>();
	bones.forEach((b) => rest.set(b, {q: b.quaternion.clone(), p: b.position.clone()}));
	const get = (n: string) => root.getObjectByName(THREE.PropertyBinding.sanitizeNodeName(n)) ?? root.getObjectByName(n);
	root.updateMatrixWorld(true);
	let f: THREE.Vector3;
	let bf: THREE.Vector3;
	if (def.kind === 'tripo' && def.muzzle) {
		const mz = new THREE.Vector3();
		const tl = new THREE.Vector3();
		get(def.muzzle)?.getWorldPosition(mz);
		get(def.tail[def.tail.length - 1])?.getWorldPosition(tl);
		f = mz.clone().sub(tl).setY(0).normalize();
		bf = f.clone();
	} else {
		f = dirOf(def.faceAng ?? 0);
		bf = dirOf(def.bodyAng ?? def.faceAng ?? 0);
	}
	const yaw0 = Math.atan2(f.x, f.z);
	const up = new THREE.Vector3(0, 1, 0);
	const side = new THREE.Vector3().crossVectors(up, f).normalize();
	const bSide = new THREE.Vector3().crossVectors(up, bf).normalize();
	const box = new THREE.Box3().setFromObject(root);
	const size = box.getSize(new THREE.Vector3());
	const c = box.getCenter(new THREE.Vector3());
	let mixer: THREE.AnimationMixer | null = null;
	let walk: THREE.AnimationAction | null = null;
	let walkDur = 1;
	const clip = g.animations.find((a) => /walk/i.test(a.name)) ?? g.animations[0];
	if (clip) {
		mixer = new THREE.AnimationMixer(root);
		walk = mixer.clipAction(clip);
		walk.play();
		walkDur = clip.duration;
	}
	return {root, bones, rest, get, mixer, walk, walkDur, height: size.y, off: [-c.x, -box.min.y, -c.z], yaw0, side, up, fwd: f, bSide, bFwd: bf, def};
};

// ---------------- động tác ----------------
export type ActKind = 'nod' | 'shake' | 'wag' | 'jump' | 'tremble' | 'startle' | 'rear' | 'bow' | 'look' | 'happy' | 'proud' | 'sway';
/** at, dur tính bằng giây (thời gian toàn clip). amp: hệ số (look: góc quay đầu, radian). */
export type Act = {at: number; dur?: number; kind: ActKind; amp?: number};
const DUR: Record<ActKind, number> = {nod: 1.1, shake: 1.2, wag: 2.2, jump: 1.05, tremble: 2.2, startle: 1.0, rear: 1.8, bow: 1.5, look: 1.6, happy: 1.8, proud: 2.0, sway: 2.6};
const ss = (a: number, b: number, x: number) => {
	const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
	return k * k * (3 - 2 * k);
};
type Ch = {bodyP: number; bodyR: number; bodyY: number; neckP: number; neckY: number; headP: number; headY: number; headR: number; tailY: number; tailP: number; frontB: number; hindB: number; earR: number; dy: number; sway: number};
const zero = (): Ch => ({bodyP: 0, bodyR: 0, bodyY: 0, neckP: 0, neckY: 0, headP: 0, headY: 0, headR: 0, tailY: 0, tailP: 0, frontB: 0, hindB: 0, earR: 0, dy: 0, sway: 0});

/** Kênh xoay tại thời điểm t (giây). Dương: headP/neckP/bodyP = cúi mõm xuống. dy tính theo chiều cao con vật. */
export const channels = (t: number, acts: Act[] = [], seed = 0): Ch => {
	const c = zero();
	// sống động nền: thở, liếc, đuôi đung đưa
	c.bodyP += 0.012 * Math.sin(t * 2.2 + seed);
	c.headY += 0.07 * Math.sin(t * 0.7 + seed * 2);
	c.headP += 0.03 * Math.sin(t * 1.3 + seed);
	c.tailY += 0.14 * Math.sin(t * 1.9 + seed);
	c.earR += 0.08 * Math.sin(t * 2.7 + seed);
	for (const a of acts) {
		const d = a.dur ?? DUR[a.kind];
		const u = (t - a.at) / d;
		if (u < 0 || u > 1) continue;
		const k = ss(0, 0.18, u) * (1 - ss(0.8, 1, u));
		const A = a.amp ?? 1;
		switch (a.kind) {
			case 'nod':
				c.headP += A * 0.32 * Math.sin(u * Math.PI * 4) * k + 0.08 * k;
				c.neckP += A * 0.12 * Math.sin(u * Math.PI * 4) * k;
				break;
			case 'bow':
				c.headP += A * 0.42 * k;
				c.neckP += A * 0.3 * k;
				c.bodyP += A * 0.08 * k;
				c.frontB += A * 0.25 * k;
				break;
			case 'shake':
				c.headY += A * 0.5 * Math.sin(u * Math.PI * 6) * k;
				c.neckY += A * 0.18 * Math.sin(u * Math.PI * 6) * k;
				c.headP += 0.1 * k;
				break;
			case 'wag':
				c.tailY += A * 0.75 * Math.sin((t - a.at) * 17) * k;
				c.tailP -= 0.3 * k;
				c.earR += 0.15 * Math.sin((t - a.at) * 9) * k;
				break;
			case 'happy':
				c.tailY += 0.75 * Math.sin((t - a.at) * 17) * k;
				c.tailP -= 0.3 * k;
				c.dy += A * 0.07 * Math.abs(Math.sin(u * Math.PI * 4)) * k;
				c.headP -= 0.16 * k;
				c.bodyR += 0.05 * Math.sin(u * Math.PI * 4) * k;
				break;
			case 'proud':
				c.headP -= A * 0.22 * k;
				c.neckP -= A * 0.12 * k;
				c.bodyP -= 0.05 * k;
				c.tailP -= 0.35 * k;
				c.tailY += 0.35 * Math.sin((t - a.at) * 8) * k;
				break;
			case 'sway':
				// uốn lượn chữ S qua thân, cổ, đầu, đuôi (rắn, rồng)
				c.sway += A * k;
				c.dy += 0.012 * A * k * (1 + Math.sin((t - a.at) * 8.4)) * 0.5;
				break;
			case 'jump': {
				if (u < 0.22) {
					const q = Math.sin((u / 0.22) * Math.PI * 0.5);
					c.dy -= 0.06 * q;
					c.bodyP += 0.1 * q;
					c.frontB += 0.3 * q;
					c.hindB += 0.35 * q;
				} else if (u < 0.82) {
					const q = (u - 0.22) / 0.6;
					c.dy += A * 0.5 * 4 * q * (1 - q);
					c.bodyP += -0.32 * Math.cos(q * Math.PI);
					c.frontB += 0.95 * Math.sin(q * Math.PI);
					c.hindB += 0.8 * Math.sin(q * Math.PI);
					c.headP -= 0.2 * Math.sin(q * Math.PI);
					c.tailP -= 0.4 * Math.sin(q * Math.PI);
				} else {
					const q = Math.sin(((u - 0.82) / 0.18) * Math.PI);
					c.dy -= 0.05 * q;
					c.frontB += 0.25 * q;
					c.hindB += 0.25 * q;
				}
				break;
			}
			case 'rear':
				c.bodyP -= A * 0.55 * k;
				c.frontB += 1.0 * k;
				c.dy += 0.2 * k;
				c.hindB -= 0.15 * k;
				c.headP += 0.2 * Math.sin(u * Math.PI * 4) * k;
				c.tailP -= 0.3 * k;
				break;
			case 'tremble':
				c.bodyR += 0.04 * Math.sin((t - a.at) * 55) * k;
				c.bodyY += 0.025 * Math.sin((t - a.at) * 47) * k;
				c.headP += 0.28 * k;
				c.headR += 0.05 * Math.sin((t - a.at) * 61) * k;
				c.tailP += 0.35 * k;
				c.tailY *= 1 - 0.8 * k;
				c.dy -= 0.025 * k;
				c.frontB += 0.12 * k;
				c.hindB += 0.18 * k;
				break;
			case 'startle': {
				const s = u < 0.14 ? u / 0.14 : Math.exp(-(u - 0.14) * 4.5);
				c.bodyP -= 0.3 * s;
				c.headP -= 0.38 * s;
				c.dy += 0.09 * Math.sin(Math.min(1, u / 0.36) * Math.PI);
				c.frontB += 0.4 * s;
				c.earR += 0.3 * s;
				break;
			}
			case 'look':
				c.headY += A * k;
				c.neckY += A * 0.5 * k;
				break;
		}
	}
	return c;
};

const pq = new THREE.Quaternion();
const rq = new THREE.Quaternion();
const mq = new THREE.Quaternion();
const modelQ = (o: THREE.Object3D | null, root: THREE.Object3D, out: THREE.Quaternion) => {
	out.identity();
	for (let p = o; p && p !== root; p = p.parent) out.premultiply(p.quaternion);
	return out;
};
const rot = (inst: Inst, n: string | undefined, axis: THREE.Vector3, ang: number) => {
	if (!n || Math.abs(ang) < 1e-5) return;
	const b = inst.get(n);
	if (!b || !b.parent) return;
	modelQ(b.parent, inst.root, pq);
	rq.setFromAxisAngle(axis, ang);
	mq.copy(pq).invert().multiply(rq).multiply(pq);
	b.quaternion.premultiply(mq);
};

/** Đặt tư thế cho khung t. walk (0–1): Tripo dùng clip Walk; xương code dùng dáng đi viết bằng code. */
export const pose = (inst: Inst, t: number, acts: Act[], walk: number, walkSpeed: number, seed: number) => {
	for (const b of inst.bones) {
		const r = inst.rest.get(b)!;
		b.quaternion.copy(r.q);
		b.position.copy(r.p);
	}
	if (walk > 0.001 && inst.mixer && inst.walk) {
		inst.walk.setEffectiveWeight(Math.min(1, walk));
		inst.mixer.setTime((((t * walkSpeed) % inst.walkDur) + inst.walkDur) % inst.walkDur);
	}
	const c = channels(t, acts, seed);
	const d = inst.def;
	const {side, up, fwd, bSide, bFwd} = inst;
	// dáng đi bằng code (xương code không có clip Walk): nước kiệu chéo cho thú 4 chân, bước luân phiên cho thú 2 chân
	if (walk > 0.001 && !inst.walk && !d.snake) {
		const W = Math.min(1, walk);
		const ph = t * walkSpeed * Math.PI * 2 * 1.6;
		const A = 0.3 * W;
		d.frontUp.forEach((n, i) => rot(inst, n, bSide, A * Math.sin(ph + i * Math.PI)));
		const biped = d.frontUp.length === 0;
		d.hindUp.forEach((n, i) => rot(inst, n, bSide, A * Math.sin(ph + (biped ? i : 1 - i) * Math.PI)));
		c.dy += 0.012 * W * Math.abs(Math.cos(ph));
		c.bodyR += 0.035 * W * Math.sin(ph);
		c.headP += 0.05 * W * Math.cos(ph * 2);
		c.tailY += 0.25 * W * Math.sin(ph);
	}
	rot(inst, d.body, bSide, c.bodyP);
	rot(inst, d.body, bFwd, c.bodyR);
	rot(inst, d.body, up, c.bodyY);
	// uốn lượn: sóng chữ S chạy dọc cổ → đầu, ngược pha ở đuôi
	if (c.sway > 0.001) {
		const ph = t * 4.2;
		rot(inst, d.body, up, 0.12 * c.sway * Math.sin(ph));
		d.neck.forEach((n, k) => rot(inst, n, up, (d.snake ? 0.32 : 0.18) * c.sway * Math.sin(ph + 0.9 + k * 0.9) * (k % 2 ? -1 : 1)));
		c.headY += (d.snake ? 0.25 : 0.16) * c.sway * Math.sin(ph + 1.8 + d.neck.length * 0.9);
		c.headR += 0.08 * c.sway * Math.sin(ph + 1.2);
		d.tail.forEach((n, k) => rot(inst, n, up, 0.45 * c.sway * Math.sin(ph - 1.2 - k * 0.9)));
	}
	d.neck.forEach((n) => {
		rot(inst, n, side, c.neckP / d.neck.length);
		rot(inst, n, up, c.neckY / d.neck.length);
	});
	// rắn: cổ nhiều khớp chia nhau cả phần cúi/ngửa và lắc của đầu cho mềm
	if (d.snake) {
		d.neck.forEach((n) => {
			rot(inst, n, side, (c.headP * 0.5) / d.neck.length);
			rot(inst, n, up, (c.headY * 0.4) / d.neck.length);
		});
		rot(inst, d.head, side, c.headP * 0.5);
		rot(inst, d.head, up, c.headY * 0.6);
	} else {
		rot(inst, d.head, side, c.headP);
		rot(inst, d.head, up, c.headY);
	}
	rot(inst, d.head, fwd, c.headR);
	d.tail.forEach((n, k) => {
		rot(inst, n, up, c.tailY * (k === 0 ? 0.6 : 1));
		rot(inst, n, bSide, c.tailP * (k === 0 ? 0.7 : 0.5));
	});
	d.ears.forEach((n, k) => rot(inst, n, fwd, c.earR * (k % 2 ? -1 : 1)));
	d.frontUp.forEach((n) => rot(inst, n, bSide, -0.55 * c.frontB));
	d.frontLow.forEach((n) => rot(inst, n, bSide, 1.25 * c.frontB));
	d.hindUp.forEach((n) => rot(inst, n, bSide, 0.5 * c.hindB));
	d.hindLow.forEach((n) => rot(inst, n, bSide, -1.0 * c.hindB));
	return c;
};
