// card sounds, made from noise. nothing plays until you press a button
let ac: AudioContext | undefined;
let noise: AudioBuffer;
let on = true;

export const mute = (m: boolean) => (on = !m);

export const wake = () => {
	if (!on) return;
	ac ??= new AudioContext();
	if (ac.state === 'suspended') ac.resume();
	if (!noise) {
		noise = ac.createBuffer(1, ac.sampleRate / 4, ac.sampleRate);
		const d = noise.getChannelData(0);
		for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
	}
};

// t seconds from now, f = brightness, v = volume, l = length
const tick = (t: number, f: number, v: number, l: number) => {
	if (!on || !ac || ac.state !== 'running') return;
	const s = ac.createBufferSource(),
		b = ac.createBiquadFilter(),
		g = ac.createGain();
	const at = ac.currentTime + t;
	s.buffer = noise;
	b.type = 'bandpass';
	b.frequency.setValueAtTime(f, at);
	b.frequency.exponentialRampToValueAtTime(f * 0.45, at + l);
	b.Q.value = 0.8;
	g.gain.setValueAtTime(0, at);
	g.gain.linearRampToValueAtTime(v, at + 0.002);
	g.gain.exponentialRampToValueAtTime(0.0001, at + l);
	s.connect(b).connect(g).connect(ac.destination);
	s.start(at, Math.random() * 0.12, l + 0.02);
};

export const flick = (t = 0) => tick(t, 2600 + Math.random() * 1400, 0.16, 0.06);
export const riffle = (t = 0, n = 26, s = 0.42) => {
	for (let i = 0; i < n; i++) tick(t + (i / n) * s, 3200 + Math.random() * 1500, 0.07, 0.03);
};
export const slap = (t = 0) => {
	tick(t, 1500, 0.4, 0.09);
	tick(t + 0.004, 420, 0.5, 0.12);
};
