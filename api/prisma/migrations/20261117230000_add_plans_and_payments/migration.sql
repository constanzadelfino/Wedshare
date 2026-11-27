-- Paquetes (Wedshare y Wedshare Plus) y pagos con Mercado Pago.

-- CreateEnum
CREATE TYPE "event_plan" AS ENUM ('basic', 'plus');

-- AlterTable
ALTER TABLE "events" ADD COLUMN     "paid_at" TIMESTAMP(3),
ADD COLUMN     "plan" "event_plan";

-- Los casamientos que ya existían (la cuenta de prueba del profesor y el ejemplo de la landing)
-- quedan con Wedshare Plus, así siguen funcionando igual.
UPDATE "events" SET "plan" = 'plus', "paid_at" = CURRENT_TIMESTAMP;

-- CreateTable
CREATE TABLE "payments" (
    "id" UUID NOT NULL,
    "event_id" UUID NOT NULL,
    "plan" "event_plan" NOT NULL,
    "amount" INTEGER NOT NULL,
    "mp_payment_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "payments_mp_payment_id_key" ON "payments"("mp_payment_id");

-- CreateIndex
CREATE INDEX "payments_event_id_idx" ON "payments"("event_id");

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Solo se accede por la API.
ALTER TABLE "payments" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE "payments" FROM anon, authenticated;
