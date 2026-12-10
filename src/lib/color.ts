function channel(hex: string, i: number) {
	const h = hex.replace('#', '');
	if (h.length === 3) return parseInt(h[i] + h[i], 16) / 255;
	return parseInt(h.slice(i * 2, i * 2 + 2), 16) / 255;
}

export function luminance(hex: string) {
	const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
	return (
		0.2126 * lin(channel(hex, 0)) + 0.7152 * lin(channel(hex, 1)) + 0.0722 * lin(channel(hex, 2))
	);
}

export function contrast(a: string, b: string) {
	const la = luminance(a);
	const lb = luminance(b);
	return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

export function grade(ratio: number) {
	return ratio >= 7 ? 'aaa' : ratio >= 4.5 ? 'aa' : 'fail';
}
