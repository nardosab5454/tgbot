# Telegram Poster Bot

A production-ready Telegram bot built with TypeScript, grammY, Sharp, and Express.

## Features

- `/start` personalized greeting using the user's Telegram first name
- Accepts Telegram photos
- Creates a color JPG poster
- Creates a black-and-white JPG poster
- Sends both posters back to the user
- Copies the original submitted photo to your private Telegram group
- Adds user information to the private group
- Unlimited submissions (no application-level usage limit)
- Webhook mode for Render/Railway-style hosting
- Configurable photo placement through environment variables
- JPEG quality and output size configuration

## 1. Install

```bash
npm install
```

## 2. Configure `.env`

Copy `.env.example` to `.env` and fill in:

- `BOT_TOKEN`: your BotFather token
- `PRIVATE_GROUP_ID`: your private group's numeric chat ID

Then adjust the photo placement values to match your template.

## 3. Prepare the template

Put your poster template at:

```text
templates/poster.jpg
```

The bot places the user's photo over that template.

### Photo placement

The following variables control where the user's photo is placed:

```text
PHOTO_X
PHOTO_Y
PHOTO_WIDTH
PHOTO_HEIGHT
PHOTO_FIT
```

Coordinates start at the top-left corner of the template.

Example:

```text
PHOTO_X=120
PHOTO_Y=180
PHOTO_WIDTH=840
PHOTO_HEIGHT=840
PHOTO_FIT=cover
```

`cover` crops the user's image to completely fill the area.

`contain` keeps the entire user's image visible, adding background around it if necessary.

## 4. Run locally

```bash
npm run dev
```

The server listens on `PORT`.

For local Telegram webhook testing you need a public HTTPS URL. For easy development, polling can be added, but this project is configured for production webhook deployment.

## 5. Deploy to Render

Create a Web Service from this project.

Build command:

```bash
npm install && npm run build
```

Start command:

```bash
npm start
```

Add environment variables from `.env`.

Render supplies `PORT` automatically.

After deployment, set the Telegram webhook:

```text
https://api.telegram.org/botYOUR_BOT_TOKEN/setWebhook?url=https://YOUR-RENDER-DOMAIN.onrender.com/telegram/webhook
```

Do not put the bot token in public GitHub code.

## 6. Get your private group ID

1. Add the bot to your private group.
2. Give it permission to send messages.
3. Send a message in the group.
4. Use a Telegram update/getUpdates method or a temporary bot-debugging script to identify the numeric group ID.
5. Put it in `PRIVATE_GROUP_ID`.

Private supergroups normally have IDs beginning with `-100`.

## Important

The bot uses Telegram's `copyMessage` for the private-group copy. This means the original user photo can be copied to the group without first downloading and uploading that same file again.

The image processing path downloads the highest-resolution Telegram photo version and uses Sharp to create the poster JPGs.
