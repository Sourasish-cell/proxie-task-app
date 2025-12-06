import { fail, redirect } from '@sveltejs/kit';
import { superValidate } from 'sveltekit-superforms';
import { zod } from 'sveltekit-superforms/adapters';
import { loginSchema, type LoginSchema } from '$lib/schemas';
import type { SuperValidated } from 'sveltekit-superforms';

export const load = async ({ locals: { safeGetSession } }) => {
    const { session } = await safeGetSession();
    if (session) {
        throw redirect(303, '/');
    }

    const form = await superValidate(zod(loginSchema)) as SuperValidated<LoginSchema>;
    return { form };
};

export const actions = {
    default: async ({ request, locals: { supabase } }) => {
        const form = await superValidate(request, zod(loginSchema)) as SuperValidated<LoginSchema>;

        if (!form.valid) {
            return fail(400, { form, error: 'Invalid form' });
        }

        const { email, password } = form.data;

        const { error } = await supabase.auth.signInWithPassword({
            email: email as string,
            password: password as string
        });

        if (error) {
            return fail(400, {
                form,
                error: error.message
            });
        }

        throw redirect(303, '/');
    }
};
