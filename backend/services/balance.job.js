import cron from "node-cron";
import { PrismaClient } from "@prisma/client";
import { getBalanceForTenant } from "../helpers/balance.helper.js";

const prisma = new PrismaClient();


cron.schedule("0 7 * * *", async () => {
  console.log(`[CRON] Starting balance fetch job - ${new Date().toISOString()}`);

  try {
    const paymentModels = await prisma.paymentModel.findMany();

    for (const model of paymentModels) {
      const balance = await getBalanceForTenant(model);

      if (balance !== null) {
        console.log(`Balance for ${model.paymentOption} (${model.paymentAccount}):`, balance);

        // Save to DB
        await prisma.paymentModel.update({
          where: { paymentMID: model.paymentMID },
          data: { balance },
        });
      }
    }

    console.log(`[CRON] Balance fetch completed`);
  } catch (error) {
    console.error(`[CRON] Error in balance fetch:`, error.message);
  }
});