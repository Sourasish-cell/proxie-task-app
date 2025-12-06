import { fail, redirect } from '@sveltejs/kit';
import { superValidate } from 'sveltekit-superforms';
import { zod } from 'sveltekit-superforms/adapters';
import { registerSchema, type RegisterSchema } from '$lib/schemas';
import type { SuperValidated } from 'sveltekit-superforms';

export const load = async ({ locals: { safeGetSession } }) => {
    const { session } = await safeGetSession();
    if (session) {
        throw redirect(303, '/');
    }

    const form = await superValidate(zod(registerSchema)) as SuperValidated<RegisterSchema>;
    return { form };
};

export const actions = {
    default: async ({ request, locals: { supabase } }) => {
        const form = await superValidate(request, zod(registerSchema)) as SuperValidated<RegisterSchema>;

        if (!form.valid) {
            return fail(400, { form, error: 'Invalid form' });
        }

        const { email, password } = form.data;

        const { error } = await supabase.auth.signUp({
            email: email as string,
            password: password as string
        });

        if (error) {
            return fail(400, {
                form,
                error: error.message
            });
        }

        // Redirect to login or show success message (if email confirmation needed)
        // For this task, we assume auto-login or redirect to login
        throw redirect(303, '/login?message=Registration successful. Please sign in.');
    }
};
