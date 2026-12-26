-- Migration 6: a esteira devolve o card quando um passo completo deixa de estar (RN19).
-- Fonte: documentação técnica v3, seção 4.2, arquivo 6.
-- Só acrescenta uma função e um gatilho: nenhum dado muda ao aplicar.
-- Para desfazer: supabase/rollback/20261226180000_esteira_volta.sql.
-- Migration já aplicada não se edita: crie outra.

-- Desmarcou um item de um passo que estava completo e já ficou para trás: o card volta
-- para o fim da coluna desse passo.
create function public.return_card() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare v_card uuid; v_board uuid; v_column uuid; v_step uuid;
begin
  select c.id, c.board_id into v_card, v_board
    from public.checklists l
    join public.cards c on c.id = l.card_id
   where l.id = new.checklist_id;

  -- Mesma trava de advance_card, e também antes de ler o resto: quem chega depois espera
  -- e lê a coluna em que o card já está.
  perform 1 from public.boards
    where id = v_board and auto_flow and archived_at is null for update;
  if not found then return null; end if;

  select column_id into v_column from public.cards where id = v_card and archived_at is null;
  if not found then return null; end if;

  select column_id into v_step from public.checklists where id = new.checklist_id;
  if v_step is null then return null; end if;

  -- Já havia outro item pendente: o passo não estava completo, e foi a pessoa que levou o
  -- card adiante (RN12). A esteira não desfaz isso.
  if exists (
    select 1
      from public.checklists l
      join public.checklist_items i on i.checklist_id = l.id
     where l.card_id = v_card and l.column_id = v_step
       and i.done_at is null and i.id <> new.id
  ) then
    return null;
  end if;

  -- Só volta para uma coluna anterior à atual. O id desempata posições iguais, como na tela.
  if not exists (
    select 1
      from public.board_columns s
      join public.board_columns cur on cur.id = v_column
     where s.id = v_step and (s.position, s.id) < (cur.position, cur.id)
  ) then
    return null;
  end if;

  -- Da última coluna, só a pessoa tira o card, assim como só ela põe (RN13).
  if not exists (
    select 1
      from public.board_columns after
      join public.board_columns cur on cur.id = v_column
     where after.board_id = v_board and (after.position, after.id) > (cur.position, cur.id)
  ) then
    return null;
  end if;

  -- posição além do fim: move_card ajusta para o último lugar
  perform public.move_card(v_card, v_step, 2147483647);
  return null;
end;
$$;

create trigger checklist_items_return after update of done_at on public.checklist_items
  for each row when (old.done_at is not null and new.done_at is null)
  execute function public.return_card();

-- Só o gatilho usa esta função.
revoke execute on function public.return_card() from public, anon, authenticated;
