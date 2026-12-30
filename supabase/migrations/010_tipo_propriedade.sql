-- Tipo de propriedade do veículo: 'empresa' (controle sequencial do hodômetro) ou 'particular' (reembolso de km, sem sequência entre viagens).
-- Só acrescenta: nenhuma viagem, abastecimento ou veículo é apagado ou recriado. Veículos já cadastrados começam como 'empresa' (regras atuais).
-- Quem altera: somente administradores (política vehicles_adm, já existente). Cada alteração fica na auditoria (gatilho audit_vehicles).
begin;

alter table public.vehicles add column if not exists tipo_propriedade text not null default 'empresa'
  constraint vehicles_tipo_propriedade_check check (tipo_propriedade in ('empresa', 'particular'));
comment on column public.vehicles.tipo_propriedade is 'empresa = km sequencial obrigatório; particular = veículo do funcionário a serviço da Masters, sem exigência de sequência entre viagens.';

-- Nova viagem não pode começar abaixo da última km, exceto em veículo particular (e na importação histórica, como antes).
-- km_chegada >= km_saida continua obrigatório para todos (restrição da tabela trips).
create or replace function public.trips_valida_km() returns trigger
language plpgsql security definer set search_path = public as $$
declare ult integer;
begin
  if new.origem = 'app' and not exists (select 1 from vehicles where id = new.vehicle_id and tipo_propriedade = 'particular') then
    select ultima_km into ult from vehicle_last_km where vehicle_id = new.vehicle_id;
    if new.km_saida < coalesce(ult,0) then
      raise exception 'KM de saída (%) menor que a última km registrada do veículo (%).', new.km_saida, ult;
    end if;
  end if;
  return new;
end $$;
revoke execute on function public.trips_valida_km() from public, anon, authenticated;

-- Divergências de sequência: somente veículos da empresa.
create or replace view public.trip_inconsistencies with (security_invoker = on) as
select * from (
  select t.id, t.vehicle_id, t.user_id, t.data, t.hora_saida, t.hora_chegada, t.km_saida, t.km_chegada, t.origem_destino, t.motorista,
         t.finalidade, t.visto, t.usuario_texto, t.obs, t.origem, t.chave_import, t.criado_em, lag(t.km_chegada) over (partition by t.vehicle_id order by t.data, t.hora_saida, t.criado_em) as km_anterior
  from public.trips t join public.vehicles v on v.id = t.vehicle_id and v.tipo_propriedade = 'empresa'
  where t.excluido_em is null) x
where km_anterior is not null and km_saida <> km_anterior;

commit;

-- Conferência: lista os veículos e a classificação de cada um.
select nome, placa, tipo_propriedade from public.vehicles where excluido_em is null order by nome;
