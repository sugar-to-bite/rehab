-- PL/pgSQL qualifies parameters with the original function name. Preserve
-- that name for the original body and point the public RPC at the role guard.
alter function rehab_private.access_console(uuid,text,jsonb) rename to guarded_console;
alter function rehab_private.personnel_console(uuid,text,jsonb) rename to access_console;
do $$
begin
  execute replace(pg_get_functiondef('rehab_private.guarded_console(uuid,text,jsonb)'::regprocedure),
    'rehab_private.personnel_console(', 'rehab_private.access_console(');
end $$;
create or replace function public.access_console(studio uuid,operation text,body jsonb)
returns jsonb language sql security invoker set search_path='' as $$
  select rehab_private.guarded_console($1,$2,$3)
$$;
