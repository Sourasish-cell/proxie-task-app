import { createServerClient } from '@supabase/ssr';
import { type Handle, redirect } from '@sveltejs/kit';
import { sequence } from '@sveltejs/kit/hooks';
import { PUBLIC_SUPABASE_ANON_KEY, PUBLIC_SUPABASE_URL } from '$env/static/public';

const supabase: Handle = async ({ event, resolve }) => {
	event.locals.supabase = createServerClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, {
		cookies: {
			getAll() {
				return event.cookies.getAll();
			},
			setAll(cookiesToSet) {
				cookiesToSet.forEach(({ name, value, options }) => event.cookies.set(name, value, options));
			}
		}
	});

	event.locals.safeGetSession = async () => {
		const {
			data: { session }
		} = await event.locals.supabase.auth.getSession();
		return {
			session,
			user: session?.user ?? null
		};
	};

	return resolve(event, {
		filterSerializedResponseHeaders(name) {
			return name === 'content-range';
		}
	});
};

const authGuard: Handle = async ({ event, resolve }) => {
	const {
		data: { session }
	} = await event.locals.supabase.auth.getSession();
	event.locals.session = session;
	event.locals.user = session?.user ?? null;

	// Protect routes that require authentication (except login, register, and auth callback)
	if (
		!event.locals.session &&
		!event.url.pathname.startsWith('/login') &&
		!event.url.pathname.startsWith('/register') &&
		!event.url.pathname.startsWith('/auth')
	) {
		// Allow static assets and other non-page routes
		if (event.url.pathname.startsWith('/_') || event.url.pathname.startsWith('/api')) {
			return resolve(event);
		}
		// Redirect to login for protected pages (including root)
		throw redirect(303, '/login');
	}

	return resolve(event);
};

export const handle: Handle = sequence(supabase, authGuard);

