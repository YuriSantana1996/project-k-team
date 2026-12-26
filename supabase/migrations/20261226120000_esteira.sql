-- Migration 5: esteira automática, opcional em cada quadro (RF14 a RF16, RN11 a RN16).
-- Fonte: documentação técnica v3, seção 4.2, arquivo 5.
-- Só acrescenta: a versão anterior do app continua funcionando depois dela.
-- Para desfazer: supabase/rollback/20261226120000_esteira.sql.
-- Migration já aplicada não se edita: crie outra.

alter table public.boards add column auto_flow boolean not null default false;

-- Coluna excluída: o checklist fica, sem ligação.
alter table public.checklists
  add column column_id uuid references public.board_columns (id) on delete set null;
create index on public.checklists (column_id);

grant update (auto_flow) on public.boards to authenticated;
grant update (column_id) on public.checklists to authenticated;

-- A coluna do checklist precisa ser do mesmo quadro do card. Roda com as permissões de
-- quem chamou: a coluna de outra pessoa não é encontrada e também é recusada.
create function public.check_checklist_column() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if new.column_id is not null and not exists (
    select 1
      from public.board_columns col
      join public.cards c on c.board_id = col.board_id
     where col.id = new.column_id and c.id = new.card_id
  ) then
    raise exception 'column_not_in_board';
  end if;
  return new;
end;
$$;

create trigger checklists_column before insert or update of column_id, card_id
  on public.checklists for each row execute function public.check_checklist_column();

-- Põe o card no fim da próxima coluna quando o passo da coluna atual fica completo.
create function public.advance_card() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare v_card uuid; v_board uuid; v_column uuid; v_next uuid;
begin
  select c.id, c.board_id into v_card, v_board
    from public.checklists l
    join public.cards c on c.id = l.card_id
   where l.id = new.checklist_id;

  -- Por quê: trava o quadro antes de ler o resto, na mesma ordem do move_card. Duas
  -- marcações ao mesmo tempo não se perdem, e um movimento à mão no mesmo instante não é
  -- desfeito: quem chega depois espera e lê a coluna em que o card já está.
  perform 1 from public.boards
    where id = v_board and auto_flow and archived_at is null for update;
  if not found then return null; end if;

  select column_id into v_column from public.cards where id = v_card and archived_at is null;
  if not found then return null; end if;

  -- só conta o checklist ligado à coluna em que o card está agora
  if not exists (
    select 1 from public.checklists where id = new.checklist_id and column_id = v_column
  ) then
    return null;
  end if;

  if exists (
    select 1
      from public.checklists l
      join public.checklist_items i on i.checklist_id = l.id
     where l.card_id = v_card and l.column_id = v_column and i.done_at is null
  ) then
    return null;
  end if;

  -- O id desempata posições iguais, como na tela.
  select n.id into v_next
    from public.board_columns n
    join public.board_columns cur on cur.id = v_column
   where n.board_id = v_board and (n.position, n.id) > (cur.position, cur.id)
   order by n.position, n.id
   limit 1;

  -- RN13: na última coluna do quadro, seja qual for, só a pessoa põe o card.
  if v_next is null or not exists (
    select 1
      from public.board_columns after
      join public.board_columns n on n.id = v_next
     where after.board_id = v_board and (after.position, after.id) > (n.position, n.id)
  ) then
    return null;
  end if;

  -- posição além do fim: move_card ajusta para o último lugar
  perform public.move_card(v_card, v_next, 2147483647);
  return null;
end;
$$;

-- RN15: só marcar move. Criar item já marcado, apagar item ou ligar a esteira não movem.
create trigger checklist_items_advance after update of done_at on public.checklist_items
  for each row when (old.done_at is null and new.done_at is not null)
  execute function public.advance_card();

-- Só os gatilhos usam estas funções.
revoke execute on function public.check_checklist_column(), public.advance_card()
  from public, anon, authenticated;

-- RF03: "Em Produção" passa a ser a última, que a esteira não alcança. Vale só para quadros
-- novos. As permissões da função continuam as mesmas.
create or replace function public.create_board(p_name text, p_context text) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare v_board uuid;
begin
  insert into public.boards (name, context) values (p_name, p_context)
    returning id into v_board;

  insert into public.board_columns (board_id, name, position) values
    (v_board, 'Documentações', 0),
    (v_board, 'Banco Dev', 1),
    (v_board, 'Em Produção', 2);

  return v_board;
end;
$$;
