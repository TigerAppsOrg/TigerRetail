-- "Show with profile" switches on the seller page: whether your public
-- profile (/u/<netid>) shows your phone number and your pickup building.
-- Defaults keep today's behaviour: building shown, phone hidden.
alter table users
  add column show_phone boolean not null default false,
  add column show_building boolean not null default true;
