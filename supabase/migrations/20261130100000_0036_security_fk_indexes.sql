-- Restrict direct API execution of the trigger-only SECURITY DEFINER function.
-- PostgreSQL checks EXECUTE when the trigger is created; trigger invocations continue to work.
revoke all on function public.mark_lounge_message_reported() from public;
revoke all on function public.mark_lounge_message_reported() from anon;
revoke all on function public.mark_lounge_message_reported() from authenticated;

-- Cover foreign keys used by moderation and admin audit relationships.
create index if not exists admin_dev_logs_created_by_idx
  on public.admin_dev_logs (created_by);
create index if not exists app_error_logs_resolved_by_idx
  on public.app_error_logs (resolved_by);
create index if not exists app_error_logs_user_id_idx
  on public.app_error_logs (user_id);
create index if not exists chat_messages_moderated_by_idx
  on public.chat_messages (moderated_by);
create index if not exists chat_reports_handled_by_idx
  on public.chat_reports (handled_by);
create index if not exists chat_reports_reporter_user_id_idx
  on public.chat_reports (reporter_user_id);
