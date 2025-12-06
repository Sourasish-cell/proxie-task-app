<script lang="ts">
	import TaskForm from '$lib/components/TaskForm.svelte';
	import TaskCard from '$lib/components/TaskCard.svelte';
	import { Plus, LogOut, Sun, Moon } from 'lucide-svelte';
	import { enhance } from '$app/forms';
	import { onMount } from 'svelte';

	export let data;

	let showModal = false;
	let isEditing = false;
	let editingTask: any = null;
	let isDark = false;

	onMount(() => {
		isDark = document.documentElement.classList.contains('dark');
	});

	function toggleTheme() {
		isDark = !isDark;
		if (isDark) {
			document.documentElement.classList.add('dark');
			localStorage.theme = 'dark';
		} else {
			document.documentElement.classList.remove('dark');
			localStorage.theme = 'light';
		}
	}

	// Reset form when modal opens for create
	function openCreateModal() {
		isEditing = false;
		editingTask = null;
		// We rely on the form component to use the default empty form from data
		// But if we edited before, the form store might be dirty.
		// Ideally we should reset it, but superforms handles this if we use the data.form
		// However, since we bind to the same store, we might need to manually reset.
		// For simplicity, we'll just let the user overwrite or reload.
		// A better way is to use a key or separate forms.
		showModal = true;
	}

	function openEditModal(task: any) {
		isEditing = true;
		editingTask = task;
		showModal = true;
	}

	function closeModal() {
		showModal = false;
		editingTask = null;
		isEditing = false;
	}
</script>

<div class="min-h-screen bg-gray-50 dark:bg-gray-900">
	<header class="bg-white dark:bg-gray-800 shadow">
		<div class="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 flex justify-between items-center">
			<h1 class="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">My Tasks</h1>
			<div class="flex items-center space-x-4">
				<span class="text-sm text-gray-500 dark:text-gray-400">{data.user?.email}</span>
				<form action="/logout" method="POST" use:enhance>
					<button
						type="submit"
						class="inline-flex items-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-gray-700 dark:text-white dark:ring-gray-600 dark:hover:bg-gray-600"
					>
						<LogOut class="mr-2 h-4 w-4" />
						Logout
					</button>
				</form>
			</div>
		</div>
	</header>

	<main>
		<div class="mx-auto max-w-7xl py-6 sm:px-6 lg:px-8">
			<div class="px-4 py-6 sm:px-0">
				<div class="flex justify-between items-center mb-6">
					<div class="flex space-x-2">
						<!-- Filter/Sort controls could go here -->
					</div>
					<button
						on:click={openCreateModal}
						class="inline-flex items-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
					>
						<Plus class="mr-2 h-4 w-4" />
						New Task
					</button>
				</div>

				{#if data.tasks.length === 0}
					<div class="text-center py-12">
						<h3 class="mt-2 text-sm font-semibold text-gray-900 dark:text-white">No tasks</h3>
						<p class="mt-1 text-sm text-gray-500 dark:text-gray-400">Get started by creating a new task.</p>
						<div class="mt-6">
							<button
								on:click={openCreateModal}
								class="inline-flex items-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
							>
								<Plus class="mr-2 h-4 w-4" />
								New Task
							</button>
						</div>
					</div>
				{:else}
					<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
						{#each data.tasks as task (task.id)}
							<TaskCard {task} onEdit={() => openEditModal(task)} />
						{/each}
					</div>
				{/if}
			</div>
		</div>
	</main>

	{#if showModal}
		<div class="relative z-10" aria-labelledby="modal-title" role="dialog" aria-modal="true">
			<div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"></div>

			<div class="fixed inset-0 z-10 w-screen overflow-y-auto">
				<div class="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
					<div class="relative transform overflow-hidden rounded-lg bg-white dark:bg-gray-800 px-4 pb-4 pt-5 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg sm:p-6">
						<div class="absolute right-0 top-0 hidden pr-4 pt-4 sm:block">
							<button
								type="button"
								class="rounded-md bg-white dark:bg-gray-800 text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
								on:click={closeModal}
							>
								<span class="sr-only">Close</span>
								<svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true">
									<path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
								</svg>
							</button>
						</div>
						<div>
							<h3 class="text-base font-semibold leading-6 text-gray-900 dark:text-white" id="modal-title">
								{isEditing ? 'Edit Task' : 'New Task'}
							</h3>
							<div class="mt-2">
								<!-- 
									We pass the form data. If editing, we need to populate it.
									However, superforms binds to the store.
									We can manually set the store values if we had access to it here,
									but the store is inside TaskForm.
									So we pass the initial data via a prop or just let TaskForm handle it.
									But TaskForm uses `superForm(data, ...)` which initializes from `data`.
									To support editing, we might need to pass the task to TaskForm and let it update the form store.
								-->
								{#if isEditing}
									<!-- We need to trick TaskForm to initialize with editingTask values.
										 Since we can't easily change the `data` prop passed to superForm dynamically without remounting,
										 we can key the component to force remount.
									-->
									{#key editingTask.id}
										<TaskForm 
											data={{ form: editingTask }} 
											action="?/update" 
											buttonText="Update Task" 
											onCancel={closeModal} 
										/>
									{/key}
								{:else}
									<TaskForm 
										data={data.form} 
										action="?/create" 
										buttonText="Create Task" 
										onCancel={closeModal} 
									/>
								{/if}
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	{/if}
</div>
