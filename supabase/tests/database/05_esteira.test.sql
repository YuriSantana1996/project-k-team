-- Esteira automática: RF14, RF15, RN11 a RN16 e acesso (doc v3, 4.2 e 5.3).
-- Transação desfeita no fim: nada fica gravado.

begin;
create extension if not exists pgtap with schema extensions;
select plan(35);

insert into auth.users (id, email) values
  ('11111111-1111-4111-8111-111111111111', 'usuario-a@exemplo.test'),
  ('22222222-2222-4222-8222-222222222222', 'usuario-b@exemplo.test');

-- Quadro E: colunas 1 a 4 (final ...401 a ...404). Quadro F: outra coluna, para o RF14.
insert into public.boards (id, user_id, name, context) values
  ('eeeeeeee-0000-4000-8000-000000000400', '11111111-1111-4111-8111-111111111111', 'Quadro E', 'estudo'),
  ('eeeeeeee-0000-4000-8000-000000000500', '11111111-1111-4111-8111-111111111111', 'Quadro F', 'estudo');
insert into public.board_columns (id, user_id, board_id, name, position) values
  ('eeeeeeee-0000-4000-8000-000000000401', '11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000400', 'Um', 0),
  ('eeeeeeee-0000-4000-8000-000000000402', '11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000400', 'Dois', 1),
  ('eeeeeeee-0000-4000-8000-000000000403', '11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000400', 'Tres', 2),
  ('eeeeeeee-0000-4000-8000-000000000404', '11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000400', 'Quatro', 3),
  ('eeeeeeee-0000-4000-8000-000000000501', '11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000500', 'De F', 0);

-- "vizinho" já está em Dois: o card que chega precisa ficar depois dele.
insert into public.cards (id, user_id, board_id, column_id, title, position) values
  ('eeeeeeee-0000-4000-8000-000000000410', '11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000400', 'eeeeeeee-0000-4000-8000-000000000401', 'card', 0),
  ('eeeeeeee-0000-4000-8000-000000000411', '11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000400', 'eeeeeeee-0000-4000-8000-000000000402', 'vizinho', 0);

-- Dois checklists no passo Um, um em cada passo seguinte e um sem coluna.
insert into public.checklists (id, user_id, card_id, title) values
  ('eeeeeeee-0000-4000-8000-000000000421', '11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000410', 'Um A'),
  ('eeeeeeee-0000-4000-8000-000000000422', '11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000410', 'Um B'),
  ('eeeeeeee-0000-4000-8000-000000000423', '11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000410', 'Dois'),
  ('eeeeeeee-0000-4000-8000-000000000424', '11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000410', 'Tres'),
  ('eeeeeeee-0000-4000-8000-000000000425', '11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000410', 'Solto');
insert into public.checklist_items (user_id, checklist_id, content) values
  ('11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000421', 'a1'),
  ('11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000421', 'a2'),
  ('11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000422', 'b1'),
  ('11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000423', 'd1'),
  ('11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000424', 't1'),
  ('11111111-1111-4111-8111-111111111111', 'eeeeeeee-0000-4000-8000-000000000425', 's1');

-- Atalhos do teste, desfeitos junto com a transação.
create function pg_temp.marcar(p_content text, p_done boolean default true) returns void
language sql as $$
  update public.checklist_items set done_at = case when p_done then now() end
   where content = p_content;
$$;
create function pg_temp.coluna() returns text language sql as $$
  select col.name from public.cards c join public.board_columns col on col.id = c.column_id
   where c.id = 'eeeeeeee-0000-4000-8000-000000000410';
$$;
create function pg_temp.mover(p_final text) returns void language sql as $$
  select public.move_card('eeeeeeee-0000-4000-8000-000000000410',
    ('eeeeeeee-0000-4000-8000-000000000' || p_final)::uuid, 0);
$$;

-- Acesso ------------------------------------------------------------------------
select is(
  (select count(*)::int
     from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     cross join (values ('anon'), ('authenticated')) as r(papel)
    where n.nspname = 'public' and p.proname in ('advance_card', 'check_checklist_column')
      and has_function_privilege(r.papel, p.oid, 'execute')),
  0, 'ninguém chama direto as funções dos gatilhos');

set local role anon;
select throws_ok($$ update public.boards set auto_flow = true $$, '42501', null,
  'sem login, ligar a esteira dá permissão negada');
reset role;

set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub": "22222222-2222-4222-8222-222222222222", "role": "authenticated"}', true);
update public.boards set auto_flow = true;
update public.checklists set column_id = 'eeeeeeee-0000-4000-8000-000000000401';

-- B com um card próprio, tentando apontar para a coluna de A.
select public.create_board('Quadro de B', 'estudo');
select public.create_card((select id from public.board_columns where name = 'Banco Dev'), 'Card de B');
select throws_ok($$
  insert into public.checklists (card_id, title, column_id)
  select id, 'Intruso', 'eeeeeeee-0000-4000-8000-000000000401' from public.cards where title = 'Card de B'
$$, 'P0001', 'column_not_in_board', 'B não liga checklist a uma coluna de A');
reset role;

-- Só os dados de A: no banco de verdade, a esteira de alguém pode estar ligada.
select is((select count(*)::int from public.boards where auto_flow and user_id = '11111111-1111-4111-8111-111111111111'), 0,
  'B não liga a esteira de A');
select is((select count(*)::int from public.checklists
  where column_id is not null and user_id = '11111111-1111-4111-8111-111111111111'), 0,
  'B não liga os checklists de A');

-- Daqui em diante, o dono -------------------------------------------------------
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub": "11111111-1111-4111-8111-111111111111", "role": "authenticated"}', true);

-- RF14: ligar checklist a uma coluna do quadro
select throws_ok($$ update public.checklists set column_id = 'eeeeeeee-0000-4000-8000-000000000501'
  where title = 'Solto' $$, 'P0001', 'column_not_in_board', 'RF14: coluna de outro quadro é recusada');
select lives_ok($$ update public.checklists l
    set column_id = col.id
   from public.board_columns col
  where col.board_id = 'eeeeeeee-0000-4000-8000-000000000400'
    and col.name = split_part(l.title, ' ', 1) $$, 'RF14: liga cada checklist à sua coluna');
select is((select count(*)::int from public.checklists where column_id is not null), 4,
  'RF14: quatro checklists ligados, e um solto');

-- RN14: nasce desligada
select is((select auto_flow from public.boards where name = 'Quadro E'), false,
  'RN14: a esteira nasce desligada');
select pg_temp.marcar('a1'), pg_temp.marcar('a2'), pg_temp.marcar('b1');
select is(pg_temp.coluna(), 'Um', 'RN14: desligada, passo completo não move o card');

-- RN15: ligar a esteira com o passo já completo não move
select lives_ok($$ update public.boards set auto_flow = true where name = 'Quadro E' $$, 'RF15: o dono liga a esteira');
select is(pg_temp.coluna(), 'Um', 'RN15: ligar a esteira não move o card');

-- RN16: checklist sem coluna não conta
select pg_temp.marcar('s1');
select is(pg_temp.coluna(), 'Um', 'RN16: marcar item de checklist solto não move o card');
select pg_temp.marcar('s1', false);

-- RN11: todos os checklists do passo
select pg_temp.marcar('a1', false), pg_temp.marcar('b1', false);
select pg_temp.marcar('a1');
select is(pg_temp.coluna(), 'Um', 'RN11: falta o outro checklist do mesmo passo');

-- RN15: apagar o último item pendente não move
delete from public.checklist_items where content = 'b1';
select is(pg_temp.coluna(), 'Um', 'RN15: apagar o último item pendente não move o card');
insert into public.checklist_items (checklist_id, content, done_at)
  values ('eeeeeeee-0000-4000-8000-000000000422', 'b2', now());
select is(pg_temp.coluna(), 'Um', 'RN15: criar item já marcado não move o card');

select pg_temp.marcar('a1', false);
select pg_temp.marcar('a1');
select is(pg_temp.coluna(), 'Dois', 'RN11: passo completo leva o card à próxima coluna, com o item solto pendente');
select results_eq(
  $$ select title, position from public.cards
      where column_id = 'eeeeeeee-0000-4000-8000-000000000402' order by position $$,
  $$ values ('vizinho'::text, 0), ('card', 1) $$, 'o card entra no fim da coluna');

-- Passo que não é o da coluna atual
select pg_temp.marcar('t1');
select is(pg_temp.coluna(), 'Dois', 'RN11: completar o passo de outra coluna não move o card');
select pg_temp.marcar('t1', false);

-- RN13: a última coluna é só à mão
select pg_temp.marcar('d1');
select is(pg_temp.coluna(), 'Tres', 'RN13: com 4 colunas, a esteira chega à 3ª');
select pg_temp.marcar('t1');
select is(pg_temp.coluna(), 'Tres', 'RN13: a esteira não põe o card na última coluna');

-- RN12: à mão é livre
select lives_ok($$ select pg_temp.mover('404') $$, 'RN12: a pessoa move para a última coluna');
select is(pg_temp.coluna(), 'Quatro', 'RN12: o card foi para a última coluna');
select pg_temp.marcar('t1', false);
select lives_ok($$ select pg_temp.mover('403') $$, 'RN12: a pessoa traz o card de volta');

-- RN13: coluna nova no fim muda o limite sozinha
insert into public.board_columns (id, board_id, name, position)
  values ('eeeeeeee-0000-4000-8000-000000000405', 'eeeeeeee-0000-4000-8000-000000000400', 'Cinco', 4);
select pg_temp.marcar('t1');
select is(pg_temp.coluna(), 'Quatro', 'RN13: criada a 5ª coluna, a esteira passa a chegar à 4ª');

-- RN13: excluir a última também muda o limite
select pg_temp.marcar('t1', false);
select pg_temp.mover('403');
delete from public.board_columns where id = 'eeeeeeee-0000-4000-8000-000000000405';
select pg_temp.marcar('t1');
select is(pg_temp.coluna(), 'Tres', 'RN13: excluída a 5ª, a esteira volta a parar na 3ª');

-- RN13: vale a ordem atual, e a ligação acompanha a coluna
select pg_temp.marcar('t1', false);
select public.reorder_columns('eeeeeeee-0000-4000-8000-000000000400', array[
  'eeeeeeee-0000-4000-8000-000000000403', 'eeeeeeee-0000-4000-8000-000000000404',
  'eeeeeeee-0000-4000-8000-000000000401', 'eeeeeeee-0000-4000-8000-000000000402']::uuid[]);
select pg_temp.marcar('t1');
select is(pg_temp.coluna(), 'Quatro', 'RN13: depois de reordenar, vale a ordem nova');

-- Posições iguais: o id desempata, como na tela
update public.board_columns set position = 0 where board_id = 'eeeeeeee-0000-4000-8000-000000000400';
select pg_temp.marcar('d1', false);
select pg_temp.mover('402');
select pg_temp.marcar('d1');
select is(pg_temp.coluna(), 'Tres', 'com posições iguais, a ordem é a do id');

-- Card arquivado não se move
select pg_temp.marcar('d1', false);
select pg_temp.mover('402');
update public.cards set archived_at = now() where title = 'card';
select pg_temp.marcar('d1');
select is(pg_temp.coluna(), 'Dois', 'card arquivado não se move');
update public.cards set archived_at = null where title = 'card';

-- Coluna excluída: o checklist fica, sem ligação
select pg_temp.mover('403');
delete from public.board_columns where id = 'eeeeeeee-0000-4000-8000-000000000401';
select is((select count(*)::int from public.checklists where title like 'Um%' and column_id is null), 2,
  'excluir a coluna desliga os checklists, sem apagá-los');

-- Quadro com 2 colunas: a próxima já é a última
select pg_temp.mover('402');
delete from public.board_columns where id = 'eeeeeeee-0000-4000-8000-000000000404';
select pg_temp.marcar('d1', false);
select pg_temp.marcar('d1');
select is(pg_temp.coluna(), 'Dois', 'RN13: com 2 colunas, a esteira não move nada');

-- Desligar
insert into public.board_columns (board_id, name, position)
  values ('eeeeeeee-0000-4000-8000-000000000400', 'Nova', 9);
update public.boards set auto_flow = false where name = 'Quadro E';
select pg_temp.marcar('d1', false);
select pg_temp.marcar('d1');
select is(pg_temp.coluna(), 'Dois', 'RF15: desligada, volta a não mover');
update public.boards set auto_flow = true where name = 'Quadro E';
select pg_temp.marcar('d1', false);
select pg_temp.marcar('d1');
select is(pg_temp.coluna(), 'Tres', 'RF15: ligada de novo, move');

-- O dono não ganhou permissão além das duas colunas novas
select throws_ok($$ update public.checklists set card_id = card_id $$, '42501', null,
  'nem o dono troca o card de um checklist');
select throws_ok($$ select public.advance_card() $$, '42501', null,
  'nem o dono chama advance_card direto');

reset role;
select * from finish();
rollback;
