import "dotenv/config";
import path from "node:path";

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function numberEnv(name: string, fallback: number): number {
  const value = process.env[name];
  if (!value) return fallback;

  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    throw new Error(`${name} must be a number.`);
  }

  return parsed;
}

const root = process.cwd();

export const config = {
  botToken: required("BOT_TOKEN"),
  privateGroupId: required("PRIVATE_GROUP_ID"),
  port: numberEnv("PORT", 10000),

  templatePath: path.resolve(
    root,
    process.env.TEMPLATE_PATH ?? "templates/poster.jpg"
  ),

  photoX: numberEnv("PHOTO_X", 100),
  photoY: numberEnv("PHOTO_Y", 100),
  photoWidth: numberEnv("PHOTO_WIDTH", 800),
  photoHeight: numberEnv("PHOTO_HEIGHT", 800),

  photoFit: (process.env.PHOTO_FIT ?? "cover") as "cover" | "contain",
  jpegQuality: numberEnv("JPEG_QUALITY", 92),

  maxInputWidth: numberEnv("MAX_INPUT_WIDTH", 4000),
  maxInputHeight: numberEnv("MAX_INPUT_HEIGHT", 4000)
};
