import type { Handle } from '@sveltejs/kit';

const HERE = '54.red9.me';
const OLD = ['ed.red9.me', 'ed.apexlinks.org', 'ed.apexlinks.workers.dev'];

export const handle: Handle = ({ event, resolve }) => {
	const { url, request } = event;
	if (OLD.includes(url.hostname) && (request.method === 'GET' || request.method === 'HEAD'))
		return new Response(null, {
			status: 301,
			headers: { location: `https://${HERE}${url.pathname}${url.search}` }
		});
	return resolve(event);
};
