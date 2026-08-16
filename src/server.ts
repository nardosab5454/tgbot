import express from "express";
import { webhookCallback } from "grammy";
import { bot } from "./bot.js";
import { config } from "./config.js";

const app = express();

app.get("/", (_req, res) => {
  res.status(200).send("Telegram Poster Bot is running 🚀");
});

app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    bot: "online"
  });
});

app.use(
  "/telegram/webhook",
  express.json(),
  webhookCallback(bot, "express")
);

app.listen(config.port, "0.0.0.0", async () => {
  console.log(`Server running on port ${config.port}`);

  try {
    const me = await bot.api.getMe();
    console.log(`Bot connected: @${me.username}`);
  } catch (error) {
    console.error("Telegram connection error:", error);
  }
});