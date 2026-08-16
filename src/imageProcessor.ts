import sharp from "sharp";
import { config } from "./config.js";

export async function createPosters(
  input: Buffer
): Promise<{ color: Buffer; blackWhite: Buffer }> {

  // Get the dimensions of your PNG template
  const templateMetadata = await sharp(config.templatePath).metadata();

  if (!templateMetadata.width || !templateMetadata.height) {
    throw new Error("Could not determine template dimensions.");
  }

  const templateWidth = templateMetadata.width;
  const templateHeight = templateMetadata.height;

  // Prepare user's photo to exactly match the template dimensions.
  // The photo becomes the BACKGROUND.
  const userPhoto = await sharp(input)
    .rotate()
    .resize({
      width: templateWidth,
      height: templateHeight,
      fit: "cover",
      position: "centre"
    })
    .jpeg({
      quality: 95
    })
    .toBuffer();

  // COLOR POSTER
  // User photo = background
  // PNG template = foreground
  const color = await sharp(userPhoto)
    .composite([
      {
        input: config.templatePath,
        left: 0,
        top: 0
      }
    ])
    .jpeg({
      quality: config.jpegQuality,
      chromaSubsampling: "4:4:4"
    })
    .toBuffer();

  // Convert user's photo to black & white
  const bwPhoto = await sharp(input)
    .rotate()
    .resize({
      width: templateWidth,
      height: templateHeight,
      fit: "cover",
      position: "centre"
    })
    .grayscale()
    .jpeg({
      quality: 95
    })
    .toBuffer();

  // BLACK & WHITE POSTER
  // B&W photo = background
  // PNG template = foreground
  const blackWhite = await sharp(bwPhoto)
    .composite([
      {
        input: config.templatePath,
        left: 0,
        top: 0
      }
    ])
    .jpeg({
      quality: config.jpegQuality,
      chromaSubsampling: "4:4:4"
    })
    .toBuffer();

  return {
    color,
    blackWhite
  };
}