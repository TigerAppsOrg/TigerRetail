-- The basket: listings someone saved because they want to buy them.
-- One row per person per listing; removing either removes the save.
create table saved_listings (
  netid      text not null references users (netid) on delete cascade,
  listing_id uuid not null references listings (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (netid, listing_id)
);
create index saved_listings_listing on saved_listings (listing_id);
alter table saved_listings enable row level security;
