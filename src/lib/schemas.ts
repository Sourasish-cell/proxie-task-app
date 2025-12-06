import { z } from 'zod';

export const taskSchema = z.object({
	id: z.string().optional(),
	title: z.string().min(1, 'Title is required').max(100, 'Title must be 100 characters or less'),
	description: z.string().max(500, 'Description must be 500 characters or less').optional().nullable(),
	priority: z.enum(['Low', 'Medium', 'High']),
	due_date: z.string().min(1, 'Due date is required'),
	status: z.enum(['Pending', 'In Progress', 'Completed']).default('Pending')
});

export type TaskSchema = z.infer<typeof taskSchema>;

export const loginSchema = z.object({
	email: z.string().email('Invalid email address'),
	password: z.string().min(1, 'Password is required')
});

export type LoginSchema = z.infer<typeof loginSchema>;

export const registerSchema = z
	.object({
		email: z.string().email('Invalid email address'),
		password: z.string().min(6, 'Password must be at least 6 characters'),
		confirmPassword: z.string()
	})
	.refine((data) => data.password === data.confirmPassword, {
		message: "Passwords don't match",
		path: ['confirmPassword']
	});

export type RegisterSchema = z.infer<typeof registerSchema>;

