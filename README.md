# Nirija Solutions Website

Responsive broadband website for Nirija Solutions Private Limited, serving New Delhi.

## Development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

The site includes broadband plans, service coverage, customer and admin portal links, and an embedded OpenSpeedTest widget.

## Telegram enquiries

The Vercel function at `/api/connection-request` sends new connection, customer support, business connectivity, and general enquiries to a Telegram chat. Set these server-side environment variables in the Vercel project settings for each deployment environment:

- `TELEGRAM_BOT_TOKEN`: the token from BotFather. Keep it private and never add it to frontend variables or source control.
- `TELEGRAM_CHAT_ID`: the private chat or group ID where requests should arrive. Start the bot in a private chat, or add it to the target group first; use the bot's `getUpdates` response to find the destination's `chat.id`.

Redeploy after setting the variables. Enquiry forms report a setup error until both are configured. For local testing, use Vercel's development runtime so `/api` functions are available; plain `npm run dev` starts only the Vite frontend.
