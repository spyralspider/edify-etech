create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings(id) on delete cascade,
  learner_id uuid not null references public.profiles(id) on delete cascade,
  tutor_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  last_message_at timestamptz
);

create index if not exists idx_conversations_learner_id on public.conversations (learner_id);
create index if not exists idx_conversations_tutor_id on public.conversations (tutor_id);

alter table public.conversations enable row level security;
revoke all on table public.conversations from public, anon, authenticated;
grant select, insert on table public.conversations to authenticated;

drop policy if exists "conversations_participant_select" on public.conversations;
create policy "conversations_participant_select"
  on public.conversations for select to authenticated
  using (auth.uid() = learner_id or auth.uid() = tutor_id);

drop policy if exists "conversations_no_client_insert" on public.conversations;
create policy "conversations_no_client_insert"
  on public.conversations for insert to authenticated
  with check (false);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  attachment_path text,
  created_at timestamptz not null default now()
);

create index if not exists idx_messages_conversation_created_at
  on public.messages (conversation_id, created_at desc);

alter table public.messages enable row level security;
revoke all on table public.messages from public, anon, authenticated;
grant select, insert on table public.messages to authenticated;

drop policy if exists "messages_participant_select" on public.messages;
create policy "messages_participant_select"
  on public.messages for select to authenticated
  using (
    exists (
      select 1
      from public.conversations
      where conversations.id = messages.conversation_id
        and auth.uid() in (conversations.learner_id, conversations.tutor_id)
    )
  );

drop policy if exists "messages_participant_insert" on public.messages;
create policy "messages_participant_insert"
  on public.messages for insert to authenticated
  with check (
    sender_id = auth.uid()
    and exists (
      select 1
      from public.conversations
      where conversations.id = messages.conversation_id
        and auth.uid() in (conversations.learner_id, conversations.tutor_id)
    )
  );

create or replace function public.create_conversation_for_confirmed_booking()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.status = 'awaiting_payment' and new.status = 'confirmed' then
    insert into public.conversations (booking_id, learner_id, tutor_id)
    values (new.id, new.learner_id, new.tutor_id)
    on conflict (booking_id) do nothing;
  end if;
  return new;
end;
$$;

revoke all on function public.create_conversation_for_confirmed_booking() from public, anon, authenticated;
drop trigger if exists trg_create_conversation_for_confirmed_booking on public.bookings;
create trigger trg_create_conversation_for_confirmed_booking
  after update of status on public.bookings
  for each row execute procedure public.create_conversation_for_confirmed_booking();