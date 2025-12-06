# Proxie Frontend - Task Management Application

A modern, full-stack task management application built with SvelteKit and Supabase. This application provides user authentication and CRUD operations for managing tasks with priorities, due dates, and status tracking.

##  Tech Stack

- **Framework**: [SvelteKit](https://kit.svelte.dev/) v2.0.0
- **Language**: TypeScript
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) v4.1.17
- **Database & Auth**: [Supabase](https://supabase.com/)
- **Form Validation**: [SvelteKit Superforms](https://superforms.rocks/) with [Zod](https://zod.dev/)
- **Icons**: [Lucide Svelte](https://lucide.dev/)
- **Build Tool**: [Vite](https://vitejs.dev/)

##  Features

- **User Authentication**
  - Email/password registration
  - Email/password login
  - Session persistence
  - Protected routes with automatic redirects
  - Secure logout functionality

- **Task Management**
  - Create, read, update, and delete tasks
  - Task fields:
    - Title (required, max 100 characters)
    - Description (optional, max 500 characters)
    - Priority (Low, Medium, High)
    - Due date (required)
    - Status (Pending, In Progress, Completed)
  - Toggle task completion status
  - Visual indicators for overdue tasks
  - Responsive grid layout for task cards

- **User Experience**
  - Dark mode support (via Tailwind dark mode)
  - Real-time form validation
  - Modal-based task creation/editing
  - Clean, modern UI with Tailwind CSS

## 🛠️ Setup Instructions

### Prerequisites

- **Node.js**: v20.0.0 or higher (required for Supabase compatibility)
- **npm**: v9.0.0 or higher
- **Supabase Account**: Create a free account at [supabase.com](https://supabase.com)

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd Proxie_FRONTEND
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Set Up Supabase

1. Create a new project in [Supabase Dashboard](https://app.supabase.com/)
2. Go to **Settings** → **API** to get your project credentials
3. Create the `tasks` table in your Supabase database (see Database Schema section below)

### Step 4: Configure Environment Variables

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Then add your Supabase credentials:

```env
PUBLIC_SUPABASE_URL=your_supabase_project_url
PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

**Where to find these values:**
- Go to your Supabase project dashboard
- Navigate to **Settings** → **API**
- Copy the **Project URL** → `PUBLIC_SUPABASE_URL`
- Copy the **anon/public** key → `PUBLIC_SUPABASE_ANON_KEY`

### Step 5: Set Up Database Schema

Run the following SQL in your Supabase SQL Editor to create the `tasks` table:

```sql
-- Create tasks table
CREATE TABLE tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title VARCHAR(100) NOT NULL,
  description TEXT,
  priority VARCHAR(20) NOT NULL CHECK (priority IN ('Low', 'Medium', 'High')),
  due_date DATE NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'In Progress', 'Completed')),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Create policy: Users can only see their own tasks
CREATE POLICY "Users can view own tasks"
  ON tasks FOR SELECT
  USING (auth.uid() = user_id);

-- Create policy: Users can insert their own tasks
CREATE POLICY "Users can insert own tasks"
  ON tasks FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Create policy: Users can update their own tasks
CREATE POLICY "Users can update own tasks"
  ON tasks FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create policy: Users can delete their own tasks
CREATE POLICY "Users can delete own tasks"
  ON tasks FOR DELETE
  USING (auth.uid() = user_id);

-- Create index for better query performance
CREATE INDEX idx_tasks_user_id ON tasks(user_id);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);
```

### Step 6: Start Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173/`

##  Project Structure

```
Proxie_FRONTEND/
├── src/
│   ├── app.css              # Global styles with Tailwind imports
│   ├── app.d.ts             # TypeScript type definitions
│   ├── app.html             # HTML template
│   ├── hooks.server.ts      # Server-side hooks for Supabase setup
│   ├── lib/
│   │   ├── assets/          # Static assets (favicon, etc.)
│   │   ├── components/      # Reusable Svelte components
│   │   │   ├── TaskCard.svelte
│   │   │   └── TaskForm.svelte
│   │   ├── schemas.ts       # Zod validation schemas
│   │   ├── types.ts         # TypeScript type definitions
│   │   ├── utils.ts         # Utility functions
│   │   └── supabaseClient.ts # Supabase client (legacy, not used in SSR)
│   └── routes/
│       ├── +layout.server.ts # Server-side layout logic
│       ├── +layout.ts        # Client-side layout logic
│       ├── +layout.svelte    # Root layout component
│       ├── +page.server.ts   # Home page server logic (tasks CRUD)
│       ├── +page.svelte      # Home page component
│       ├── auth/
│       │   └── callback/     # OAuth callback handler
│       ├── login/            # Login page
│       ├── register/         # Registration page
│       └── logout/           # Logout endpoint
├── static/                   # Static files
├── .env                      # Environment variables (not in git)
├── package.json
├── svelte.config.js          # SvelteKit configuration
├── vite.config.ts            # Vite configuration
├── tailwind.config.js        # Tailwind CSS configuration
├── postcss.config.js         # PostCSS configuration
└── tsconfig.json             # TypeScript configuration
```

##  Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `PUBLIC_SUPABASE_URL` | Your Supabase project URL | Yes |
| `PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anonymous/public API key | Yes |

**Note**: The `PUBLIC_` prefix is required for SvelteKit to expose these variables to the client-side code.

##  Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server (runs `svelte-kit sync` first to generate types) |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build locally |
| `npm run check` | Run TypeScript and Svelte type checking |
| `npm run check:watch` | Run type checking in watch mode |
| `npm run prepare` | Generate SvelteKit types (runs automatically on install) |

##  Design Decisions & Assumptions

### Authentication & Security

1. **Server-Side Rendering (SSR)**: All authentication logic runs on the server using `@supabase/ssr` for security
2. **Row Level Security (RLS)**: Database policies ensure users can only access their own tasks
3. **Protected Routes**: All routes except `/login`, `/register`, and `/auth/*` require authentication
4. **Session Management**: Sessions are managed via HTTP-only cookies for security

### Form Validation

1. **Zod Schemas**: All form validation uses Zod schemas for type-safe validation
2. **SvelteKit Superforms**: Provides progressive enhancement and client-side validation
3. **Validation Rules**:
   - Title: Required, max 100 characters
   - Description: Optional, max 500 characters
   - Password: Minimum 6 characters for registration
   - Email: Must be valid email format

### Database Design

1. **Task Schema**:
   - Uses UUID for primary keys
   - Foreign key relationship to `auth.users` table
   - Enums enforced at database level (priority, status)
   - Automatic timestamps for `created_at` and `updated_at`

2. **Data Isolation**: Each user can only see and modify their own tasks

### UI/UX Decisions

1. **Modal-Based Forms**: Task creation/editing uses modals to avoid page navigation
2. **Responsive Design**: Grid layout adapts from 1 column (mobile) to 3 columns (desktop)
3. **Visual Feedback**: 
   - Overdue tasks are highlighted with red border
   - Priority badges use color coding (green/yellow/red)
   - Status badges provide visual status indicators
4. **Dark Mode**: Implemented via Tailwind's dark mode (ready for theme toggle)

### Technical Assumptions

1. **Node.js Version**: Assumes Node.js 20+ for Supabase compatibility
2. **Supabase Setup**: Assumes Supabase project is already created and configured
3. **Database**: Assumes PostgreSQL database (Supabase default)
4. **Browser Support**: Modern browsers with ES6+ support
5. **Type Safety**: Full TypeScript coverage for type safety

### Code Organization

1. **Component Structure**: Reusable components in `src/lib/components/`
2. **Type Definitions**: Centralized in `src/lib/types.ts`
3. **Validation Schemas**: Centralized in `src/lib/schemas.ts`
4. **Server Logic**: Separated into `+page.server.ts` files for each route
5. **Hooks**: Server-side setup in `hooks.server.ts` for Supabase client initialization

##  Troubleshooting

### Types Not Found Error

If you encounter `Failed to load url ./$types`:
```bash
rm -rf .svelte-kit
npm run prepare
npm run dev
```

### Supabase Connection Issues

1. Verify your `.env` file has correct values
2. Check that your Supabase project is active
3. Ensure RLS policies are set up correctly
4. Check browser console for specific error messages

### Build Errors

1. Clear cache: `rm -rf .svelte-kit node_modules/.vite`
2. Reinstall dependencies: `rm -rf node_modules && npm install`
3. Regenerate types: `npm run prepare`

##  Notes

- The application uses SvelteKit's file-based routing
- All API calls are handled server-side for security
- Form submissions use progressive enhancement (works without JavaScript)
- The `supabaseClient.ts` file exists but is not used (SSR uses hooks.server.ts instead)

##  Deployment

For production deployment:

1. Build the application: `npm run build`
2. The build output will be in `.svelte-kit/output/`
3. Deploy using an appropriate adapter (see [SvelteKit adapters](https://kit.svelte.dev/docs/adapters))
4. Set environment variables in your hosting platform
