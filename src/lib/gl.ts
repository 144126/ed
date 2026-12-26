// draws every card and its shadow in one instanced webgl2 call.
// units are css pixels from the top left of the window. z points at you.
export const N = 54;
const BACK = N;
const F = 12; // floats per instance

const vs = `#version 300 es
precision highp float;
layout(location=0) in vec2 q;
layout(location=1) in vec4 a; // x y z w
layout(location=2) in vec4 r; // rx ry rz bend
layout(location=3) in vec4 k; // layer kind light alpha
uniform vec3 v; // width height distance
out vec2 uv; out vec2 px; flat out vec4 K; flat out vec2 S; out float lit;
void main(){
  float w=a.w, h=a.w*1.4;
  bool sh=k.y<.5;
  float pad=sh?14.+a.z*.35:1.;
  vec2 e=vec2(w,h)+pad*2.;
  px=q*e; uv=q*e/vec2(w,h)+.5;
  vec3 p=vec3(px,0.);
  float t=q.y*2.;
  if(!sh)p.z+=r.w*h*.5*(t*t-.35);
  vec3 s=sin(r.xyz), c=cos(r.xyz);
  vec3 n=normalize(vec3(0.,-r.w*2.*t,1.));
  p=vec3(p.x*c.y+p.z*s.y,p.y,-p.x*s.y+p.z*c.y); n=vec3(n.x*c.y+n.z*s.y,n.y,-n.x*s.y+n.z*c.y);
  p=vec3(p.x,p.y*c.x-p.z*s.x,p.y*s.x+p.z*c.x); n=vec3(n.x,n.y*c.x-n.z*s.x,n.y*s.x+n.z*c.x);
  p=vec3(p.x*c.z-p.y*s.z,p.x*s.z+p.y*c.z,p.z);
  lit=max(.62,1.-.55*pow(1.-abs(n.z),1.4)+n.y*sign(n.z)*-.12+n.x*sign(n.z)*.1);
  if(sh){p.z=0.;p.xy+=vec2(.10,.22)*a.z+vec2(1.,3.);}
  p+=vec3(a.xy-v.xy*.5,sh?0.:a.z);
  float d=(v.z-p.z)/v.z;
  gl_Position=vec4(p.x*2./v.x,-p.y*2./v.y,0.,max(d,.05));
  K=k; S=vec2(w,h);
}`;

const fs = `#version 300 es
precision highp float; precision highp sampler2DArray;
in vec2 uv; in vec2 px; flat in vec4 K; flat in vec2 S; in float lit;
uniform sampler2DArray T;
out vec4 o;
void main(){
  vec2 b=abs(px)-S*.5;
  float c=S.x*.055;
  float d=max(max(b.x,b.y),(b.x+b.y+c)*.70711);
  if(K.y<.5){float f=K.z;float m=smoothstep(f,-f,d);o=vec4(0.,0.,0.,m*K.w);return;}
  float m=clamp(.5-d/max(fwidth(d),1e-4),0.,1.);
  if(m<=0.)discard;
  bool front=!gl_FrontFacing;
  vec2 t=front?uv:vec2(1.-uv.x,uv.y);
  vec3 col=texture(T,vec3(t,front?K.x:${BACK}.)).rgb*lit+K.z;
  float A=m*K.w; o=vec4(col*A,A);
}`;

export type pose = {
	x: number;
	y: number;
	z: number;
	w: number;
	rx: number;
	ry: number;
	rz: number;
	b: number;
};

const back = (w: number, h: number) => {
	const c = document.createElement('canvas');
	c.width = w;
	c.height = h;
	const g = c.getContext('2d')!;
	const u = w / 100;
	const cut = (i: number, k: number) => {
		g.beginPath();
		g.moveTo(i + k, i);
		g.lineTo(w - i - k, i);
		g.lineTo(w - i, i + k);
		g.lineTo(w - i, h - i - k);
		g.lineTo(w - i - k, h - i);
		g.lineTo(i + k, h - i);
		g.lineTo(i, h - i - k);
		g.lineTo(i, i + k);
		g.closePath();
	};
	g.fillStyle = '#fff';
	g.fillRect(0, 0, w, h);
	g.fillStyle = '#f5372b';
	cut(5 * u, 4 * u);
	g.fill();
	g.save();
	cut(10 * u, 6 * u);
	g.strokeStyle = '#fff';
	g.lineWidth = 1.3 * u;
	g.stroke();
	g.clip();
	g.lineWidth = 1.1 * u;
	g.globalAlpha = 0.62;
	g.beginPath();
	for (let i = -16; i <= 16; i++) {
		const x = w / 2 + i * 10 * u;
		g.moveTo(x - h / 2, 0);
		g.lineTo(x + h / 2, h);
		g.moveTo(x + h / 2, 0);
		g.lineTo(x - h / 2, h);
	}
	g.stroke();
	g.restore();
	// the diamond in the middle
	const rh = (k: number) => {
		g.beginPath();
		g.moveTo(w / 2, h / 2 - 30 * u * k);
		g.lineTo(w / 2 + 30 * u * k, h / 2);
		g.lineTo(w / 2, h / 2 + 30 * u * k);
		g.lineTo(w / 2 - 30 * u * k, h / 2);
		g.closePath();
	};
	g.fillStyle = '#fff';
	rh(1);
	g.fill();
	g.fillStyle = '#f5372b';
	rh(0.8);
	g.fill();
	g.fillStyle = '#fff';
	rh(0.34);
	g.fill();
	return c;
};

export function gl(canvas: HTMLCanvasElement) {
	const g = canvas.getContext('webgl2', {
		alpha: true,
		antialias: false,
		depth: false,
		stencil: false,
		powerPreference: 'low-power'
	});
	if (!g) return null;
	const small = Math.min(innerWidth, innerHeight) < 700;
	const [tw, th] = small ? [320, 448] : [400, 560];

	const mk = (t: number, s: string) => {
		const x = g.createShader(t)!;
		g.shaderSource(x, s);
		g.compileShader(x);
		return x;
	};
	const p = g.createProgram();
	g.attachShader(p, mk(g.VERTEX_SHADER, vs));
	g.attachShader(p, mk(g.FRAGMENT_SHADER, fs));
	g.linkProgram(p);
	if (!g.getProgramParameter(p, g.LINK_STATUS)) return null;
	g.useProgram(p);
	const uv = g.getUniformLocation(p, 'v');

	// a grid per card so it can bend
	const X = 2,
		Y = 12;
	const verts: number[] = [],
		idx: number[] = [];
	for (let y = 0; y <= Y; y++) for (let x = 0; x <= X; x++) verts.push(x / X - 0.5, y / Y - 0.5);
	for (let y = 0; y < Y; y++)
		for (let x = 0; x < X; x++) {
			const i = y * (X + 1) + x;
			idx.push(i, i + 1, i + X + 1, i + 1, i + X + 2, i + X + 1);
		}
	g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
	g.bufferData(g.ARRAY_BUFFER, new Float32Array(verts), g.STATIC_DRAW);
	g.enableVertexAttribArray(0);
	g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
	g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer());
	g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), g.STATIC_DRAW);
	const data = new Float32Array(N * 2 * F);
	g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
	g.bufferData(g.ARRAY_BUFFER, data.byteLength, g.DYNAMIC_DRAW);
	for (let i = 0; i < 3; i++) {
		g.enableVertexAttribArray(i + 1);
		g.vertexAttribPointer(i + 1, 4, g.FLOAT, false, F * 4, i * 16);
		g.vertexAttribDivisor(i + 1, 1);
	}

	const A = g.TEXTURE_2D_ARRAY;
	g.bindTexture(A, g.createTexture());
	g.texStorage3D(A, 5, g.RGBA8, tw, th, N + 1);
	g.texParameteri(A, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
	g.texParameteri(A, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
	g.texParameteri(A, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
	const aniso = g.getExtension('EXT_texture_filter_anisotropic');
	if (aniso) g.texParameteri(A, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
	const put = (l: number, s: TexImageSource) =>
		g.texSubImage3D(A, 0, 0, 0, l, tw, th, 1, g.RGBA, g.UNSIGNED_BYTE, s);
	put(BACK, back(tw, th));
	g.generateMipmap(A);
	let stale = false;

	g.enable(g.BLEND);
	g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
	g.clearColor(0, 0, 0, 0);

	let W = 0,
		H = 0;
	return {
		async face(l: number, img: HTMLImageElement) {
			await img.decode();
			const b = await createImageBitmap(img, {
				resizeWidth: tw,
				resizeHeight: th,
				resizeQuality: 'high'
			}).catch(() => {
				const c = document.createElement('canvas');
				c.width = tw;
				c.height = th;
				c.getContext('2d')!.drawImage(img, 0, 0, tw, th);
				return c;
			});
			put(l, b);
			stale = true;
		},
		size() {
			const d = Math.min(devicePixelRatio || 1, 2);
			W = canvas.clientWidth;
			H = canvas.clientHeight;
			canvas.width = Math.round(W * d);
			canvas.height = Math.round(H * d);
			g.viewport(0, 0, canvas.width, canvas.height);
			g.uniform3f(uv, W, H, 1500);
		},
		draw(list: { i: number; p: pose; a: number; l: number }[]) {
			if (stale) {
				g.generateMipmap(A);
				stale = false;
			}
			list.sort((m, n) => m.p.z - n.p.z);
			let o = 0;
			for (const { i, p: c, a, l } of list) {
				const z = Math.max(0, c.z);
				// shadow, then card
				data.set(
					[c.x, c.y, z, c.w, 0, c.ry, c.rz, 0, 0, 0, 6 + z * 0.2, (a * 0.42) / (1 + z * 0.006)],
					o
				);
				data.set([c.x, c.y, c.z, c.w, c.rx, c.ry, c.rz, c.b, i, 1, l, a], o + F);
				o += F * 2;
			}
			g.clear(g.COLOR_BUFFER_BIT);
			if (!o) return;
			g.bufferSubData(g.ARRAY_BUFFER, 0, data, 0, o);
			g.drawElementsInstanced(g.TRIANGLES, idx.length, g.UNSIGNED_SHORT, 0, o / F);
		},
		lost: () => g.isContextLost()
	};
}
