import "dotenv/config";

const token = process.env.BOT_TOKEN ?? "";
const webhookUrl = process.env.WEBHOOK_URL ?? "";

if (!token) {
  throw new Error("BOT_TOKEN is missing.");
}

if (!webhookUrl) {
  throw new Error("WEBHOOK_URL is missing.");
}

async function setWebhook() {
  const response = await fetch(
    `https://api.telegram.org/bot${token}/setWebhook?url=${encodeURIComponent(webhookUrl)}`
  );

  const result = await response.json();

  console.log(JSON.stringify(result, null, 2));
}

setWebhook().catch((error) => {
  console.error("Failed to set webhook:", error);
  process.exit(1);
});