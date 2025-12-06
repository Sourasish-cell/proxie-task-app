<script lang="ts">
	import { superForm } from 'sveltekit-superforms';
	import { zodClient } from 'sveltekit-superforms/adapters';
	import { taskSchema, type TaskSchema } from '$lib/schemas';
	import type { SuperValidated } from 'sveltekit-superforms';
	import type { Task } from '$lib/types';

	export let data: { form: SuperValidated<TaskSchema> | Task };
	export let action: string;
	export let buttonText: string = 'Create Task';
	export let onCancel: (() => void) | undefined;

	// Convert Task to SuperValidated format if needed
	let formData: SuperValidated<TaskSchema>;
	if ('valid' in data.form) {
		// It's already a SuperValidated object
		formData = data.form;
	} else {
		// It's a Task object, convert it
		const task = data.form as Task;
		formData = {
			id: task.id,
			valid: true,
			errors: {},
			data: {
				id: task.id,
				title: task.title,
				description: task.description ?? '',
				priority: task.priority,
				due_date: task.due_date.split('T')[0], // Convert ISO date to date input format
				status: task.status
			},
			posted: false,
			message: undefined
		} as SuperValidated<TaskSchema>;
	}

	const { form, errors, enhance, delayed } = superForm<TaskSchema>(formData, {
		validators: zodClient(taskSchema),
		resetForm: false
	});
</script>

<form method="POST" action={action} use:enhance>
	<input type="hidden" name="id" bind:value={$form.id} />

	<div class="space-y-4">
		<div>
			<label for="title" class="block text-sm font-medium text-gray-700 dark:text-gray-300">
				Title <span class="text-red-500">*</span>
			</label>
			<input
				type="text"
				id="title"
				name="title"
				bind:value={$form.title}
				required
				maxlength="100"
				class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white px-3 py-2"
			/>
			{#if $errors.title}
				<p class="mt-1 text-sm text-red-600">{$errors.title}</p>
			{/if}
		</div>

		<div>
			<label for="description" class="block text-sm font-medium text-gray-700 dark:text-gray-300">
				Description
			</label>
			<textarea
				id="description"
				name="description"
				bind:value={$form.description}
				rows="4"
				maxlength="500"
				class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white px-3 py-2"
			></textarea>
			{#if $errors.description}
				<p class="mt-1 text-sm text-red-600">{$errors.description}</p>
			{/if}
		</div>

		<div>
			<label for="priority" class="block text-sm font-medium text-gray-700 dark:text-gray-300">
				Priority <span class="text-red-500">*</span>
			</label>
			<select
				id="priority"
				name="priority"
				bind:value={$form.priority}
				required
				class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white px-3 py-2"
			>
				<option value="Low">Low</option>
				<option value="Medium">Medium</option>
				<option value="High">High</option>
			</select>
			{#if $errors.priority}
				<p class="mt-1 text-sm text-red-600">{$errors.priority}</p>
			{/if}
		</div>

		<div>
			<label for="due_date" class="block text-sm font-medium text-gray-700 dark:text-gray-300">
				Due Date <span class="text-red-500">*</span>
			</label>
			<input
				type="date"
				id="due_date"
				name="due_date"
				bind:value={$form.due_date}
				required
				class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white px-3 py-2"
			/>
			{#if $errors.due_date}
				<p class="mt-1 text-sm text-red-600">{$errors.due_date}</p>
			{/if}
		</div>

		<div>
			<label for="status" class="block text-sm font-medium text-gray-700 dark:text-gray-300">
				Status
			</label>
			<select
				id="status"
				name="status"
				bind:value={$form.status}
				class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white px-3 py-2"
			>
				<option value="Pending">Pending</option>
				<option value="In Progress">In Progress</option>
				<option value="Completed">Completed</option>
			</select>
			{#if $errors.status}
				<p class="mt-1 text-sm text-red-600">{$errors.status}</p>
			{/if}
		</div>
	</div>

	<div class="mt-6 flex justify-end space-x-3">
		{#if onCancel}
			<button
				type="button"
				on:click={onCancel}
				class="rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-gray-700 dark:text-white dark:ring-gray-600 dark:hover:bg-gray-600"
			>
				Cancel
			</button>
		{/if}
		<button
			type="submit"
			disabled={$delayed}
			class="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50"
		>
			{#if $delayed}
				Saving...
			{:else}
				{buttonText}
			{/if}
		</button>
	</div>
</form>

