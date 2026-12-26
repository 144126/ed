import { describe, it, expect, vi } from 'vitest';
import { handle } from './hooks.server';

const resolve = vi.fn(async () => new Response('ok'));

function evt(href: string, method = 'GET') {
	return {
		request: new Request(href, { method }),
		url: new URL(href)
	} as never;
}

async function run(href: string, method = 'GET') {
	return handle({ event: evt(href, method), resolve } as never);
}

describe('hosts that are not 54', () => {
	it('sends ed.red9.me to the cv, any path', async () => {
		for (const p of ['/', '/work/oktai?c=us']) {
			const r = await run(`https://ed.red9.me${p}`);
			expect(r.status).toBe(302);
			expect(r.headers.get('location')).toBe('https://calm.red9.me/144126');
		}
	});

	it('sends the workers.dev host to 54', async () => {
		const r = await run('https://ed.apexlinks.workers.dev/work?c=us');
		expect(r).toBeInstanceOf(Response);
		expect(r.status).toBe(301);
		expect(r.headers.get('location')).toBe('https://54.red9.me/work?c=us');
	});

	it('never redirects a write', async () => {
		const r = await run('https://ed.red9.me/', 'POST');
		expect(r).toBeInstanceOf(Response);
		expect(r.status).toBe(200);
	});

	it('leaves 54 alone', async () => {
		const r = await run('https://54.red9.me/');
		expect(r).toBeInstanceOf(Response);
		expect(r.status).toBe(200);
	});

	it('leaves localhost alone', async () => {
		const r = await run('http://localhost:9270/');
		expect(r).toBeInstanceOf(Response);
		expect(r.status).toBe(200);
	});

	it('leaves a preview url alone', async () => {
		const r = await run('https://abc123-ed.apexlinks.workers.dev/');
		expect(r).toBeInstanceOf(Response);
		expect(r.status).toBe(200);
	});
});
