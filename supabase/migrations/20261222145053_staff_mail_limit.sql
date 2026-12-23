-- access_console already serializes writes per studio. Roll back revocation too
-- if a renewal arrives before the minimum interval.
create function rehab_private.guard_staff_mail() returns trigger
language plpgsql set search_path = '' as $$
begin
  if exists (select from rehab_private.staff_invites i
    where i.studio = new.studio and i.email = new.email
    and i.expires > clock_timestamp() + interval '47 hours 59 minutes') then
    raise exception 'mail cooldown' using errcode = 'P0060';
  end if;
  return new;
end $$;
revoke all on function rehab_private.guard_staff_mail() from public, anon, authenticated;
create trigger guard_staff_mail before insert on rehab_private.staff_invites
for each row execute function rehab_private.guard_staff_mail();
