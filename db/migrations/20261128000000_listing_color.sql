-- A listing's main colour, for the browse sidebar's COLOR filter.
-- Optional: older listings and anything posted before the sell form asks for it
-- stay null, and the filter only offers colours that are actually listed.
alter table listings
  add column color text check (color in ('black', 'white', 'gray', 'cream', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'multi'));
