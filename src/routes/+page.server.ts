import { fail, redirect } from '@sveltejs/kit';
import { superValidate } from 'sveltekit-superforms';
import { zod } from 'sveltekit-superforms/adapters';
import { taskSchema } from '$lib/schemas';

export const load = async ({ locals: { safeGetSession, supabase } }) => {
    const { session } = await safeGetSession();

    if (!session) {
        throw redirect(303, '/login');
    }

    const { data: tasks, error } = await supabase
        .from('tasks')
        .select('*')
        .order('due_date', { ascending: true });

    if (error) {
        console.error('Error fetching tasks:', error);
    }

    const form = await superValidate(zod(taskSchema));

    return {
        tasks: tasks ?? [],
        form,
        user: session.user
    };
};

export const actions = {
    create: async ({ request, locals: { supabase, safeGetSession } }) => {
        const { session } = await safeGetSession();
        if (!session) {
            return fail(401, { message: 'Unauthorized' });
        }

        const form = await superValidate(request, zod(taskSchema));

        if (!form.valid) {
            return fail(400, { form });
        }

        const { error } = await supabase.from('tasks').insert({
            ...form.data,
            user_id: session.user.id
        });

        if (error) {
            return fail(500, { form, error: error.message });
        }

        return { form };
    },

    update: async ({ request, locals: { supabase, safeGetSession } }) => {
        const { session } = await safeGetSession();
        if (!session) {
            return fail(401, { message: 'Unauthorized' });
        }

        const formData = await request.formData();
        const id = formData.get('id') as string;

        // We need to reconstruct the form data for validation, 
        // but superValidate usually expects the request directly.
        // For update, we might want a separate schema or reuse taskSchema.
        // Here we'll just validate the fields.
        const form = await superValidate(formData, zod(taskSchema));

        if (!form.valid) {
            return fail(400, { form });
        }

        const { error } = await supabase
            .from('tasks')
            .update(form.data)
            .eq('id', id)
            .eq('user_id', session.user.id);

        if (error) {
            return fail(500, { form, error: error.message });
        }

        return { form };
    },

    delete: async ({ request, locals: { supabase, safeGetSession } }) => {
        const { session } = await safeGetSession();
        if (!session) {
            return fail(401, { message: 'Unauthorized' });
        }

        const formData = await request.formData();
        const id = formData.get('id') as string;

        const { error } = await supabase
            .from('tasks')
            .delete()
            .eq('id', id)
            .eq('user_id', session.user.id);

        if (error) {
            return fail(500, { error: error.message });
        }

        return { success: true };
    },

    toggleStatus: async ({ request, locals: { supabase, safeGetSession } }) => {
        const { session } = await safeGetSession();
        if (!session) {
            return fail(401, { message: 'Unauthorized' });
        }

        const formData = await request.formData();
        const id = formData.get('id') as string;
        const status = formData.get('status') as string;

        const newStatus = status === 'Completed' ? 'Pending' : 'Completed';

        const { error } = await supabase
            .from('tasks')
            .update({ status: newStatus })
            .eq('id', id)
            .eq('user_id', session.user.id);

        if (error) {
            return fail(500, { error: error.message });
        }

        return { success: true };
    }
};
