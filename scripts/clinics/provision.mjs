import { admin, checked, origin } from "./local.mjs";
import { execFileSync } from "node:child_process";
import process from "node:process";

// Trusted operator only. Pending invites can be renewed without changing identity.
async function provision(practice_id,email,role,isAdmin=role==="admin") {
  const table = () => admin.from("clinic_accounts");
  checked(await table().upsert({practice_id,email},{onConflict:"practice_id,email",ignoreDuplicates:true}));
  const row = checked(await table().select("alias,user_id").eq("practice_id",practice_id).eq("email",email).single());
  let user = row.user_id && checked(await admin.auth.admin.getUserById(row.user_id)).user;
  if (!user || (!user.email_confirmed_at && process.argv.includes("--reinvite"))) {
    const result = await admin.auth.admin.inviteUserByEmail(row.alias);
    user = checked(result).user;
    if (row.user_id && user.id !== row.user_id) throw new Error("Identità inattesa");
    checked(await table().update({user_id:user.id}).eq("alias",row.alias).select().single());
  }
  checked(await admin.from("practice_memberships").upsert({
    practice_id,user_id:user.id,role,is_admin:isAdmin,
  },{onConflict:"practice_id,user_id",ignoreDuplicates:true}));
  return user.id;
}

for (const slug of ["aurora","bosco"]) {
  const name = slug === "aurora" ? "Clinica Aurora" : "Clinica Bosco";
  const {id} = checked(await admin.from("practices").upsert({slug,name},{onConflict:"slug"}).select("id").single());
  await provision(id,"admin@example.test","admin");
  await pair(id,slug,"");
  if (slug==="aurora") {
    await provision(id,"segreteria@example.test","secretary");
    await pair(id,slug,"2");
  }
  process.stdout.write(name+" "+origin+"/area/clinica/"+slug+"\n");
}

async function pair(id,slug,suffix) {
  const therapist_id = await provision(id,"fisio"+suffix+"@example.test","therapist",suffix==="2");
  const patient_id = await provision(id,"paziente"+suffix+"@example.test","patient");
  checked(await admin.from("care_assignments").upsert({practice_id:id,therapist_id,patient_id},
    {onConflict:"practice_id,therapist_id,patient_id",ignoreDuplicates:true}));
  const card = checked(await admin.from("patient_cards").select("id").eq("practice_id",id).eq("patient_id",patient_id).single());
  if (!/^[0-9a-f-]{36}$/.test(card.id)) throw new Error("Scheda non valida");
  execFileSync("docker",["exec","-i","supabase_db_rehab-clinics","psql","-U","postgres","-v","ON_ERROR_STOP=1"],{
    input:`begin;
      insert into rehab_private.rehab_plans(card_id)
        select '${card.id}' where not exists
          (select from rehab_private.rehab_plans where card_id='${card.id}');
      with version as (
        insert into rehab_private.plan_versions(plan_id,version,author,objective,phase,restrictions,starts,weeks)
        select p.id,1,'RE.HAB Demo','Percorso dimostrativo ${slug}','Iniziale','',current_date,1
        from rehab_private.rehab_plans p where p.card_id='${card.id}' and p.state='open'
          and not exists(select from rehab_private.plan_versions v where v.plan_id=p.id)
        returning plan_id,version,author
      )
      insert into rehab_private.plan_events(plan_id,version,actor,author,action)
        select plan_id,version,therapist_id,author,'create'
        from version cross join public.patient_cards where id='${card.id}';
      commit;`,
  });
}
