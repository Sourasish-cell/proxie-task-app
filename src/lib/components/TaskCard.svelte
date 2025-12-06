<script lang="ts">
	import type { Task } from '$lib/types';
	import { Calendar, Edit, Trash2, CheckCircle2, Circle } from 'lucide-svelte';
	import { enhance } from '$app/forms';

	export let task: Task;
	export let onEdit: (() => void) | undefined;

	const priorityColors = {
		Low: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
		Medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
		High: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
	};

	const statusColors = {
		Pending: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
		'In Progress': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
		Completed: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
	};

	function formatDate(dateString: string) {
		const date = new Date(dateString);
		return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
	}

	function isOverdue(dateString: string) {
		return new Date(dateString) < new Date() && task.status !== 'Completed';
	}
</script>

<div
	class="rounded-lg bg-white dark:bg-gray-800 shadow p-6 hover:shadow-lg transition-shadow"
	class:border-red-500={isOverdue(task.due_date)}
	class:border-2={isOverdue(task.due_date)}
>
	<div class="flex justify-between items-start mb-4">
		<div class="flex-1">
			<h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-1">{task.title}</h3>
			{#if task.description}
				<p class="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">{task.description}</p>
			{/if}
		</div>
	</div>

	<div class="flex flex-wrap gap-2 mb-4">
		<span class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium {priorityColors[task.priority]}">
			{task.priority}
		</span>
		<span class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium {statusColors[task.status]}">
			{task.status}
		</span>
	</div>

	<div class="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-4" class:text-red-600={isOverdue(task.due_date)} class:dark:text-red-400={isOverdue(task.due_date)}>
		<Calendar class="mr-2 h-4 w-4" />
		<span>{formatDate(task.due_date)}</span>
		{#if isOverdue(task.due_date)}
			<span class="ml-2 font-semibold">(Overdue)</span>
		{/if}
	</div>

	<div class="flex justify-end space-x-2">
		{#if task.status !== 'Completed'}
			<form method="POST" action="?/toggleStatus" use:enhance>
				<input type="hidden" name="id" value={task.id} />
				<input type="hidden" name="status" value={task.status} />
				<button
					type="submit"
					class="inline-flex items-center rounded-md bg-green-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-green-500"
					title="Mark as completed"
				>
					<CheckCircle2 class="h-4 w-4" />
				</button>
			</form>
		{:else}
			<form method="POST" action="?/toggleStatus" use:enhance>
				<input type="hidden" name="id" value={task.id} />
				<input type="hidden" name="status" value={task.status} />
				<button
					type="submit"
					class="inline-flex items-center rounded-md bg-gray-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-gray-500"
					title="Mark as pending"
				>
					<Circle class="h-4 w-4" />
				</button>
			</form>
		{/if}
		{#if onEdit}
			<button
				type="button"
				on:click={onEdit}
				class="inline-flex items-center rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
				title="Edit task"
			>
				<Edit class="h-4 w-4" />
			</button>
		{/if}
		<form method="POST" action="?/delete" use:enhance>
			<input type="hidden" name="id" value={task.id} />
			<button
				type="submit"
				class="inline-flex items-center rounded-md bg-red-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-red-500"
				title="Delete task"
			>
				<Trash2 class="h-4 w-4" />
			</button>
		</form>
	</div>
</div>

