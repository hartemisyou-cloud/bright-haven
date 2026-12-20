create table public.categories (
 key text primary key,
 label text not null unique,
 line text not null default '',
 position integer not null default 0,
 visible boolean not null default true,
 constraint category_key check (key ~ '^[a-z][a-z0-9-]{0,49}$'),
 constraint category_label check (char_length(label) between 2 and 60)
);
grant select on public.categories to anon, authenticated;
grant all on public.categories to service_role;
alter table public.categories enable row level security;
create policy "Read categories" on public.categories for select to anon, authenticated using (true);
insert into public.categories (key,label,line,position) values
('mystery','Mystery & Deduction','Ledgers, alibis and last cases.',1),
('business','Business & Numbers','Markets, auctions and working sums.',2),
('travel','Travel & Maps','Trams, timetables and missing mileposts.',3),
('fiction','Fiction & Writing','Scenes, letters and the craft of suspense.',4),
('patterns','Patterns & Codes','Squares, ciphers and folded horizons.',5);