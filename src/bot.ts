import { Bot, Context, InputFile } from "grammy";
import { config } from "./config.js";
import { createPosters } from "./imageProcessor.js";

export const bot = new Bot(config.botToken);

function displayName(ctx: Context): string {
  const user = ctx.from;

  if (!user) return "there";

  return user.first_name || "there";
}

function userInfo(ctx: Context): string {
  const user = ctx.from;

  if (!user) return "Unknown Telegram user";

  const username = user.username ? `@${user.username}` : "No username";

  return [
    "📸 New poster submission",
    "",
    `👤 Name: ${user.first_name ?? "Unknown"}${user.last_name ? ` ${user.last_name}` : ""}`,
    `🔗 Username: ${username}`,
    `🆔 User ID: ${user.id}`,
  ].join("\n");
}

bot.command("start", async (ctx) => {
  await ctx.reply(
    `ሰላም ${displayName(ctx)} 👋\n\n` +
    `poster እንዲሰራ እባኮ photo ያስገቡ\n\n` +
    `You can use the bot as many times as you want. 📸`
  );
});

bot.command("help", async (ctx) => {
  await ctx.reply(
    "📸 How to use the bot\n\n" +
    "1. Send me a photo.\n" +
    "2. I'll place it into the poster template.\n" +
    "3. I'll send you the color JPG.\n" +
    "4. I'll send you the black & white JPG.\n\n" +
    "There is no application-level usage limit."
  );
});

async function downloadTelegramFile(ctx: Context, fileId: string): Promise<Buffer> {
  const file = await ctx.api.getFile(fileId);

  if (!file.file_path) {
    throw new Error("Telegram did not return a file path.");
  }

  const url = `https://api.telegram.org/file/bot${config.botToken}/${file.file_path}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Could not download Telegram file: HTTP ${response.status}`);
  }

  return Buffer.from(await response.arrayBuffer());
}

async function processUserPhoto(ctx: Context, fileId: string, messageId: number) {
  // Copy the original photo to the owner's private group.
  // copyMessage avoids an unnecessary download/re-upload for the group copy.
  await ctx.api.copyMessage(
    config.privateGroupId,
    ctx.chat!.id,
    messageId
  );

  await ctx.api.sendMessage(
    config.privateGroupId,
    userInfo(ctx)
  );

  const input = await downloadTelegramFile(ctx, fileId);
  const posters = await createPosters(input);

  await ctx.replyWithPhoto(
    new InputFile(posters.color),
    {
      caption: "🎨 Color poster"
    }
  );

  await ctx.replyWithPhoto(
    new InputFile(posters.blackWhite),
    {
      caption: "🖤 Black & white poster"
    }
  );
  await ctx.reply(
  "ከነሀሴ 14 እስከ 17 በደቡብ ሆሳዕና ቃ/ት በመምጣት የስልጠናው ተካፋይ ይሁኑ 🤝🤝 መቅረት አይቻልም ❤️"
);
}

bot.on("message:photo", async (ctx) => {
  try {
    await ctx.reply("⏳ Creating your posters...");

    const photos = ctx.message.photo;
    const largestPhoto = photos[photos.length - 1];

    await processUserPhoto(
      ctx,
      largestPhoto.file_id,
      ctx.message.message_id
    );
  } catch (error) {
    console.error("Photo processing error:", error);

    await ctx.reply(
      "❌ Sorry, I couldn't create the poster this time. " +
      "Please try sending the photo again."
    );
  }
});

// Also accept image files sent as documents.
bot.on("message:document", async (ctx) => {
  try {
    const document = ctx.message.document;

    if (!document.mime_type?.startsWith("image/")) {
      await ctx.reply("Please send an image file.");
      return;
    }

    await ctx.reply("⏳ Creating your posters...");

    await processUserPhoto(
      ctx,
      document.file_id,
      ctx.message.message_id
    );
  } catch (error) {
    console.error("Document processing error:", error);

    await ctx.reply(
      "❌ Sorry, I couldn't create the poster this time. " +
      "Please try sending the image again."
    );
  }
});

bot.catch((error) => {
  console.error("Unhandled bot error:", error);
});
