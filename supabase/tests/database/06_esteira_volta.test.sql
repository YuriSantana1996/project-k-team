-- Volta da esteira: RN19 e o que ela não pode mexer (doc v3, 4.2 e 5.3).
-- Transação desfeita no fim: nada fica gravado.

begin;
create extension if not exists pgtap with schema extensions;
select plan(20);

insert into auth.users (id, email) values
  ('11111111-1111-4111-8111-111111111111', 'usuario-a@exemplo.test'),
  ('22222222-2222-4222-8222-222222222222', 'usuario-b@exemplo.test');

-- Quadro G: colunas 1 a 4 (final ...601 a ...604), com a esteira ligada.
insert into public.boards (id, user_id, name, context, auto_flow) values
  ('eeeeeeee-0000-4000-8000-000000000600', '11111111-1111-4111-8111-111111111111', 'Quadro G', 'estudo', true);
insert into public.board_columns (id, user_id, board_id, name, position) values
  ('eeeeeeee-0000-4000-8000-000000000601', '11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000600', 'Um', 0),
  ('eeeeeeee-0000-4000-8000-000000000602', '11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000600', 'Dois', 1),
  ('eeeeeeee-0000-4000-8000-000000000603', '11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000600', 'Tres', 2),
  ('eeeeeeee-0000-4000-8000-000000000604', '11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000600', 'Quatro', 3);

-- "vizinho" está em Um: o card que volta precisa ficar depois dele.
insert into public.cards (id, user_id, board_id, column_id, title, position) values
  ('eeeeeeee-0000-4000-8000-000000000610', '11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000600', 'eeeeeeee-0000-4000-8000-000000000601', 'card', 0),
  ('eeeeeeee-0000-4000-8000-000000000611', '11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000600', 'eeeeeeee-0000-4000-8000-000000000601', 'vizinho', 1);

-- Dois checklists no passo 1, um no 2, um no 3 e um sem passo.
insert into public.checklists (id, user_id, card_id, title, column_id) values
  ('eeeeeeee-0000-4000-8000-000000000621', '11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000610', 'Um A', 'eeeeeeee-0000-4000-8000-000000000601'),
  ('eeeeeeee-0000-4000-8000-000000000622', '11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000610', 'Um B', 'eeeeeeee-0000-4000-8000-000000000601'),
  ('eeeeeeee-0000-4000-8000-000000000623', '11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000610', 'Dois', 'eeeeeeee-0000-4000-8000-000000000602'),
  ('eeeeeeee-0000-4000-8000-000000000624', '11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000610', 'Tres', 'eeeeeeee-0000-4000-8000-000000000603'),
  ('eeeeeeee-0000-4000-8000-000000000625', '11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000610', 'Solto', null);
insert into public.checklist_items (user_id, checklist_id, content) values
  ('11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000621', 'a1'),
  ('11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000621', 'a2'),
  ('11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000622', 'b1'),
  ('11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000623', 'd1'),
  ('11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000624', 't1'),
  ('11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000625', 's1');

-- Atalhos do teste, desfeitos junto com a transação.
create function pg_temp.marcar(p_content text, p_done boolean default true) returns void
language sql as $$
  update public.checklist_items set done_at = case when p_done then now() end
   where content = p_content;
$$;
create function pg_temp.coluna() returns text language sql as $$
  select col.name from public.cards c join public.board_columns col on col.id = c.column_id
   where c.id = 'eeeeeeee-0000-4000-8000-000000000610';
$$;
create function pg_temp.mover(p_final text) returns void language sql as $$
  select public.move_card('eeeeeeee-0000-4000-8000-000000000610',
    ('eeeeeeee-0000-4000-8000-000000000' || p_final)::uuid, 0);
$$;

select is(
  (select count(*)::int
     from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     cross join (values ('anon'), ('authenticated')) as r(papel)
    where n.nspname = 'public' and p.proname = 'return_card'
      and has_function_privilege(r.papel, p.oid, 'execute')),
  0, 'ninguém chama direto a função do gatilho');

set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub": "11111111-1111-4111-8111-111111111111", "role": "authenticated"}', true);

-- RN19: volta para a coluna do passo
select pg_temp.marcar('a1'), pg_temp.marcar('a2'), pg_temp.marcar('b1');
select is(pg_temp.coluna(), 'Dois', 'passo 1 completo: o card avança');
select pg_temp.marcar('a1', false);
select is(pg_temp.coluna(), 'Um', 'RN19: desmarcar um item devolve o card ao passo dele');
select results_eq(
  $$ select title, position from public.cards
      where column_id = 'eeeeeeee-0000-4000-8000-000000000601' order by position $$,
  $$ values ('vizinho'::text, 0), ('card', 1) $$, 'RN19: o card volta para o fim da coluna');
select pg_temp.marcar('b1', false);
select is(pg_temp.coluna(), 'Um', 'desmarcar outro item, já na coluna do passo, não move');
select pg_temp.marcar('a1');
select is(pg_temp.coluna(), 'Um', 'marcar um dos dois pendentes ainda não avança');
select pg_temp.marcar('b1');
select is(pg_temp.coluna(), 'Dois', 'completar de novo faz avançar');

-- RN19: de mais longe, direto ao passo com a pendência
select pg_temp.marcar('d1');
select is(pg_temp.coluna(), 'Tres', 'passo 2 completo: o card chega à 3ª');
select pg_temp.marcar('b1', false);
select is(pg_temp.coluna(), 'Um', 'RN19: da 3ª, volta direto à 1ª, pelo outro checklist do passo');
select pg_temp.marcar('b1');
select is(pg_temp.coluna(), 'Dois', 'com o passo 2 já completo, marcar avança uma coluna só');

-- O que não devolve
select pg_temp.marcar('s1');
select pg_temp.marcar('s1', false);
select is(pg_temp.coluna(), 'Dois', 'RN16: checklist sem passo não devolve');
select pg_temp.marcar('t1');
select pg_temp.marcar('t1', false);
select is(pg_temp.coluna(), 'Dois', 'desmarcar item de um passo à frente não move');

select pg_temp.mover('601');
select pg_temp.marcar('a1', false);
select pg_temp.mover('603');
select pg_temp.marcar('a2', false);
select is(pg_temp.coluna(), 'Tres', 'RN12: levado à mão com pendência, não volta');
delete from public.checklist_items where content = 'a2';
select is(pg_temp.coluna(), 'Tres', 'apagar item não devolve');
select pg_temp.marcar('a1');

-- RN13: da última coluna, só à mão
select pg_temp.mover('604');
select pg_temp.marcar('a1', false);
select is(pg_temp.coluna(), 'Quatro', 'RN13: a esteira não tira card da última coluna');
select pg_temp.marcar('a1');

-- Card arquivado e esteira desligada
select pg_temp.mover('603');
update public.cards set archived_at = now() where title = 'card';
select pg_temp.marcar('a1', false);
select is(pg_temp.coluna(), 'Tres', 'card arquivado não volta');
update public.cards set archived_at = null where title = 'card';
select pg_temp.marcar('a1');
update public.boards set auto_flow = false where name = 'Quadro G';
select pg_temp.marcar('a1', false);
select is(pg_temp.coluna(), 'Tres', 'RF15: com a esteira desligada, não volta');
select pg_temp.marcar('a1');
update public.boards set auto_flow = true where name = 'Quadro G';

select throws_ok($$ select public.return_card() $$, '42501', null,
  'nem o dono chama return_card direto');

-- Outra pessoa
select set_config('request.jwt.claims',
  '{"sub": "22222222-2222-4222-8222-222222222222", "role": "authenticated"}', true);
select pg_temp.marcar('a1', false);
reset role;
select is(pg_temp.coluna(), 'Tres', 'B não desmarca nem devolve o card de A');
select isnt((select done_at from public.checklist_items where content = 'a1'), null,
  'o item de A continua marcado');

select * from finish();
rollback;
