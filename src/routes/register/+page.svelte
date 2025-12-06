<script lang="ts">
	import { superForm } from 'sveltekit-superforms';
	import { registerSchema, type RegisterSchema } from '$lib/schemas';
	import { zodClient } from 'sveltekit-superforms/adapters';

	import type { PageData, ActionData } from './$types';

	export let data: PageData;
	export let form: ActionData;

	const { form: formData, errors, enhance, message, delayed } = superForm<RegisterSchema>(data.form, {
		validators: zodClient(registerSchema)
	});
</script>

<div class="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
	<div class="w-full max-w-md space-y-8">
		<div>
			<h2 class="mt-6 text-center text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
				Create your account
			</h2>
		</div>
		<form class="mt-8 space-y-6" method="POST" use:enhance>
			{#if $message}
				<div class="rounded-md bg-red-50 p-4">
					<div class="flex">
						<div class="ml-3">
							<h3 class="text-sm font-medium text-red-800">{$message}</h3>
						</div>
					</div>
				</div>
			{/if}
			{#if form?.error}
				<div class="rounded-md bg-red-50 p-4">
					<div class="flex">
						<div class="ml-3">
							<h3 class="text-sm font-medium text-red-800">{form.error}</h3>
						</div>
					</div>
				</div>
			{/if}
			<div class="-space-y-px rounded-md shadow-sm">
				<div>
					<label for="email-address" class="sr-only">Email address</label>
					<input
						id="email-address"
						name="email"
						type="email"
						autocomplete="email"
						required
						class="relative block w-full rounded-t-md border-0 py-1.5 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:z-10 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 px-3"
						placeholder="Email address"
						bind:value={$formData.email}
					/>
					{#if $errors.email}
						<p class="text-red-500 text-xs mt-1">{$errors.email}</p>
					{/if}
				</div>
				<div>
					<label for="password" class="sr-only">Password</label>
					<input
						id="password"
						name="password"
						type="password"
						autocomplete="new-password"
						required
						class="relative block w-full border-0 py-1.5 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:z-10 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 px-3"
						placeholder="Password"
						bind:value={$formData.password}
					/>
					{#if $errors.password}
						<p class="text-red-500 text-xs mt-1">{$errors.password}</p>
					{/if}
				</div>
				<div>
					<label for="confirm-password" class="sr-only">Confirm Password</label>
					<input
						id="confirm-password"
						name="confirmPassword"
						type="password"
						autocomplete="new-password"
						required
						class="relative block w-full rounded-b-md border-0 py-1.5 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:z-10 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 px-3"
						placeholder="Confirm Password"
						bind:value={$formData.confirmPassword}
					/>
					{#if $errors.confirmPassword}
						<p class="text-red-500 text-xs mt-1">{$errors.confirmPassword}</p>
					{/if}
				</div>
			</div>

			<div>
				<button
					type="submit"
					disabled={$delayed}
					class="group relative flex w-full justify-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50"
				>
					{#if $delayed}
						Creating account...
					{:else}
						Sign up
					{/if}
				</button>
			</div>
			<div class="text-sm text-center">
				<a href="/login" class="font-medium text-indigo-600 hover:text-indigo-500">
					Already have an account? Sign in
				</a>
			</div>
		</form>
	</div>
</div>
