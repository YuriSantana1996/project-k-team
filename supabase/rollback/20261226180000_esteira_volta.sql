-- Desfaz a migration 20261226180000_esteira_volta.sql. Não roda sozinho: para usar, copie
-- para uma migration nova (npm run db:new). O app continua funcionando sem ela.
-- Não perde dados: a esteira só deixa de devolver cards.

drop trigger checklist_items_return on public.checklist_items;
drop function public.return_card();
