-- Semantic search: one CLIP vector per listing photo (lib/semantic).
-- Keyed by model so a model upgrade can re-index alongside the old vectors.
-- real[] rather than pgvector: the marketplace is a few hundred listings, so
-- the app compares vectors itself (lib/semanticRank) and needs no extension.
create table listing_photo_embeddings (
  listing_id uuid not null references listings (id) on delete cascade,
  photo_path text not null,
  model      text not null,
  embedding  real[] not null check (cardinality(embedding) > 0),
  created_at timestamptz not null default now(),
  primary key (listing_id, photo_path, model)
);
