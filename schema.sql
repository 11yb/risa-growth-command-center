-- Demo-only persistence table. Stores workspace budgets/tasks, not attendee-level PII.
create table if not exists public.workspace_state (
  id text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.workspace_state enable row level security;
-- These policies are intentionally open for a single-user, non-sensitive assignment demo.
-- Do NOT use this policy design for a production app with private/team data.
drop policy if exists "demo read workspace" on public.workspace_state;
drop policy if exists "demo insert workspace" on public.workspace_state;
drop policy if exists "demo update workspace" on public.workspace_state;
create policy "demo read workspace" on public.workspace_state for select to anon using (true);
create policy "demo insert workspace" on public.workspace_state for insert to anon with check (true);
create policy "demo update workspace" on public.workspace_state for update to anon using (true) with check (true);
