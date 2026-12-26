import type { Handle } from '@sveltejs/kit/hooks';

const HERE = '54.red9.me';
const CV = 'https://calm.red9.me/144126';

export const handle: Handle = ({ event, resolve }) => {
	const { url, request } = event;
	if (request.method === 'GET' || request.method === 'HEAD') {
		// 302: this name used to 301 here, so keep browsers from caching it again
		if (url.hostname === 'ed.red9.me')
			return new Response(null, {
				status: 302,
				headers: { location: CV, 'cache-control': 'no-store' }
			});
		if (url.hostname === 'ed.apexlinks.workers.dev')
			return new Response(null, {
				status: 301,
				headers: { location: `https://${HERE}${url.pathname}${url.search}` }
			});
	}
	return resolve(event);
};
