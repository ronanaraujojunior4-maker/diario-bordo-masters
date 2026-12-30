-- Envios de reembolso dos veículos particulares. O próprio relatório é o marco: as viagens enviadas ficam ligadas a um envio
-- e o relatório seguinte traz só as que ainda não foram enviadas. Nenhuma viagem é alterada; "Desfazer" devolve as viagens para pendentes.
-- Gravação só pelas funções abaixo (administradores). Só acrescenta tabelas, view, funções e um gatilho.
create table if not exists public.reimbursements (
  id            uuid primary key,                -- gerado no aparelho (reenvio não duplica)
  vehicle_id    uuid not null references public.vehicles(id),
  valor_km      numeric(8,2) not null check (valor_km > 0),   -- valor vigente no envio; mudanças futuras não alteram envios antigos
  viagens       integer not null,
  km            integer not null,
  total         numeric(12,2) not null,
  data_ini      date not null,
  data_fim      date not null,
  criado_em     timestamptz not null default now(),
  criado_por    uuid not null references public.profiles(id),
  desfeito_em   timestamptz,
  desfeito_por  uuid references public.profiles(id)
);
create table if not exists public.reimbursement_items (
  reimbursement_id uuid not null references public.reimbursements(id),
  trip_id          uuid not null references public.trips(id),
  ativo            boolean not null default true,
  primary key (reimbursement_id, trip_id)
);
create unique index if not exists reimbursement_items_uma_vez on public.reimbursement_items (trip_id) where ativo;  -- viagem nunca é cobrada duas vezes
create index if not exists reimbursements_vehicle on public.reimbursements (vehicle_id, criado_em desc);

alter table public.reimbursements enable row level security;
alter table public.reimbursement_items enable row level security;
revoke all on public.reimbursements, public.reimbursement_items from anon, authenticated;
grant select on public.reimbursements, public.reimbursement_items to authenticated;
create policy reimb_sel on public.reimbursements for select to authenticated using (pode_ver_veiculo(vehicle_id));
create policy reimb_items_sel on public.reimbursement_items for select to authenticated
  using (exists (select 1 from public.reimbursements r where r.id = reimbursement_id and pode_ver_veiculo(r.vehicle_id)));
create trigger audit_reimbursements after insert or update on public.reimbursements for each row execute function public.audit_trigger();

-- Viagens de veículos particulares ainda não enviadas (desde quando carregar o histórico).
create or replace view public.vehicle_reimbursement_pending with (security_invoker = on) as
select t.vehicle_id, min(t.data) as desde, count(*) as viagens
from public.trips t join public.vehicles v on v.id = t.vehicle_id and v.tipo_propriedade = 'particular'
where t.excluido_em is null and not exists (select 1 from public.reimbursement_items i where i.trip_id = t.id and i.ativo)
group by t.vehicle_id;
revoke all on public.vehicle_reimbursement_pending from anon, authenticated;
grant select on public.vehicle_reimbursement_pending to authenticated;

create or replace function public.enviar_reembolso(p_id uuid, p_vehicle uuid, p_trips uuid[], p_valor_km numeric) returns uuid
language plpgsql security definer set search_path = public as $$
declare n integer; k integer; i date; f date; pedidas integer;
begin
  if not is_admin() then raise exception 'Somente administradores enviam para reembolso.'; end if;
  if exists (select 1 from reimbursements where id = p_id) then return p_id; end if;
  if not exists (select 1 from vehicles where id = p_vehicle and tipo_propriedade = 'particular') then raise exception 'Reembolso é só para veículos particulares.'; end if;
  perform 1 from trips where id = any(p_trips) for share;
  select count(distinct x) into pedidas from unnest(p_trips) x;
  select count(*), sum(km_chegada - km_saida), min(data), max(data) into n, k, i, f
    from trips where id = any(p_trips) and vehicle_id = p_vehicle and excluido_em is null;
  if n = 0 or n <> pedidas then raise exception 'As viagens mudaram desde que o relatório foi aberto. Atualize e tente de novo.'; end if;
  if exists (select 1 from reimbursement_items where trip_id = any(p_trips) and ativo) then raise exception 'Há viagem já enviada para reembolso. Atualize e tente de novo.'; end if;
  insert into reimbursements(id, vehicle_id, valor_km, viagens, km, total, data_ini, data_fim, criado_por)
    values (p_id, p_vehicle, p_valor_km, n, k, round(k * p_valor_km, 2), i, f, auth.uid());
  insert into reimbursement_items(reimbursement_id, trip_id) select distinct p_id, x from unnest(p_trips) x;
  return p_id;
end $$;

create or replace function public.desfazer_reembolso(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Somente administradores desfazem um envio.'; end if;
  update reimbursements set desfeito_em = now(), desfeito_por = auth.uid() where id = p_id and desfeito_em is null;
  if not found then raise exception 'Envio não encontrado ou já desfeito.'; end if;
  update reimbursement_items set ativo = false where reimbursement_id = p_id;
end $$;

-- Viagem enviada: data, veículo e km não mudam (nem exclusão) sem antes desfazer o envio, para o valor cobrado sempre bater com as viagens.
create or replace function public.protege_viagem_reembolsada() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (new.km_saida, new.km_chegada, new.data, new.vehicle_id) is distinct from (old.km_saida, old.km_chegada, old.data, old.vehicle_id)
     or (old.excluido_em is null and new.excluido_em is not null) then
    if exists (select 1 from reimbursement_items where trip_id = old.id and ativo) then
      raise exception 'Esta viagem já foi enviada para reembolso. Desfaça o envio em Relatórios antes de mudar data ou km, ou de excluir.';
    end if;
  end if;
  return new;
end $$;
create trigger trips_reembolsada before update on public.trips for each row execute function public.protege_viagem_reembolsada();

revoke all on function public.enviar_reembolso(uuid, uuid, uuid[], numeric), public.desfazer_reembolso(uuid) from public, anon;
grant execute on function public.enviar_reembolso(uuid, uuid, uuid[], numeric), public.desfazer_reembolso(uuid) to authenticated;
revoke all on function public.protege_viagem_reembolsada() from public, anon, authenticated;
