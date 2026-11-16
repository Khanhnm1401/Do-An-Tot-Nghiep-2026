-- pgvector: yêu cầu image Docker pgvector/pgvector:pg16 (hoặc Postgres đã cài extension vector).
CREATE EXTENSION IF NOT EXISTS vector;

ALTER TABLE "product_chunks"
  ADD COLUMN IF NOT EXISTS "embedding_vec" vector(768);

-- Chỉ mục HNSW cho cosine distance (toán tử <=>).
CREATE INDEX IF NOT EXISTS "product_chunks_embedding_vec_hnsw_idx"
  ON "product_chunks"
  USING hnsw ("embedding_vec" vector_cosine_ops);
