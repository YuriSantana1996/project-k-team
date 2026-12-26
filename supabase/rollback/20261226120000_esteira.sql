-- Desfaz a migration 20261226120000_esteira.sql. Não roda sozinho: para usar, copie para uma
-- migration nova (npm run db:new) e volte antes o app para a versão sem a esteira.
-- Antes, desfaça a 20261226180000_esteira_volta.sql, que depende desta.
-- Perde a configuração da esteira e a ligação dos checklists. Cards e checklists ficam.

drop trigger checklist_items_advance on public.checklist_items;
drop trigger checklists_column on public.checklists;
drop function public.advance_card(), public.check_checklist_column();
alter table public.checklists drop column column_id;
alter table public.boards drop column auto_flow;

create or replace function public.create_board(p_name text, p_context text) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare v_board uuid;
begin
  insert into public.boards (name, context) values (p_name, p_context)
    returning id into v_board;

  insert into public.board_columns (board_id, name, position) values
    (v_board, 'Em Produção', 0),
    (v_board, 'Banco Dev', 1),
    (v_board, 'Documentações', 2);

  return v_board;
end;
$$;
