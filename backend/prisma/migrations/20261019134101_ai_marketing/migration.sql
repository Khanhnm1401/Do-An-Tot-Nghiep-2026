-- CreateEnum
CREATE TYPE "AiResultType" AS ENUM ('analysis', 'plan', 'content');

-- CreateEnum
CREATE TYPE "ContentChannel" AS ENUM ('facebook', 'tiktok');

-- CreateEnum
CREATE TYPE "ContentStatus" AS ENUM ('draft', 'approved');

-- CreateTable
CREATE TABLE "product_chunks" (
    "id" SERIAL NOT NULL,
    "product_id" INTEGER NOT NULL,
    "chunk_type" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "embedding" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "product_chunks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "marketing_campaigns" (
    "id" SERIAL NOT NULL,
    "product_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "goal" TEXT NOT NULL,
    "target_audience" TEXT,
    "budget" DECIMAL(14,0),
    "start_date" TIMESTAMP(3),
    "end_date" TIMESTAMP(3),
    "channels" JSONB NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "marketing_campaigns_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_results" (
    "id" SERIAL NOT NULL,
    "campaign_id" INTEGER,
    "product_id" INTEGER NOT NULL,
    "type" "AiResultType" NOT NULL,
    "input" JSONB NOT NULL,
    "output" JSONB NOT NULL,
    "model_name" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_results_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "marketing_contents" (
    "id" SERIAL NOT NULL,
    "campaign_id" INTEGER,
    "channel" "ContentChannel" NOT NULL,
    "title" TEXT,
    "body" TEXT NOT NULL,
    "hashtags" TEXT,
    "scheduled_date" TIMESTAMP(3),
    "status" "ContentStatus" NOT NULL DEFAULT 'draft',
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "marketing_contents_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "product_chunks_product_id_idx" ON "product_chunks"("product_id");

-- CreateIndex
CREATE INDEX "ai_results_product_id_idx" ON "ai_results"("product_id");

-- AddForeignKey
ALTER TABLE "product_chunks" ADD CONSTRAINT "product_chunks_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "marketing_campaigns" ADD CONSTRAINT "marketing_campaigns_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_results" ADD CONSTRAINT "ai_results_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "marketing_campaigns"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "marketing_contents" ADD CONSTRAINT "marketing_contents_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "marketing_campaigns"("id") ON DELETE SET NULL ON UPDATE CASCADE;
