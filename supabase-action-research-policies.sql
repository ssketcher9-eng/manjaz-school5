-- منجز: صلاحيات إضافة البحوث الإجرائية للمستخدمين المسجلين
-- شغّلي هذا الملف مرة واحدة في Supabase SQL Editor على مشروع منجز.
-- يقتصر السماح على بحث إجرائي ينشئه المستخدم بنفسه، ويبقى قيد المراجعة.

alter table public.achievements enable row level security;
alter table public.achievement_attachments enable row level security;

drop policy if exists "Authenticated users can submit action research" on public.achievements;
create policy "Authenticated users can submit action research"
on public.achievements
for insert
to authenticated
with check (
  auth.uid() is not null
  and created_by = auth.uid()
  and department = 'action-research'
  and category = 'بحوث إجرائية'
  and status = 'pending'
);

drop policy if exists "Creators can add action research attachment metadata" on public.achievement_attachments;
create policy "Creators can add action research attachment metadata"
on public.achievement_attachments
for insert
to authenticated
with check (
  uploaded_by = auth.uid()
  and mime_type = 'application/pdf'
  and exists (
    select 1
    from public.achievements a
    where a.id = achievement_id
      and a.created_by = auth.uid()
      and a.department = 'action-research'
      and a.status = 'pending'
  )
);

drop policy if exists "Creators can upload action research PDFs" on storage.objects;
create policy "Creators can upload action research PDFs"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'achievement-files'
  and split_part(name, '/', 1) = 'public'
  and exists (
    select 1
    from public.achievements a
    where a.id::text = split_part(name, '/', 2)
      and a.created_by = auth.uid()
      and a.department = 'action-research'
      and a.status = 'pending'
  )
);

grant insert on public.achievements to authenticated;
grant insert on public.achievement_attachments to authenticated;
