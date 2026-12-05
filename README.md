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

The Vercel function at `/api/connection-request` sends new connection, customer support, business connectivity, and general enquiries to a Telegram chat. `/api/quick-pay-create` starts Paytm checkout, and `/api/quick-pay-callback` confirms the final transaction status with Paytm before sending a payment-success message to Telegram. Set these server-side environment variables in the Vercel project settings:

- `TELEGRAM_BOT_TOKEN`: the token from BotFather. Keep it private and never add it to frontend variables or source control.
- `TELEGRAM_CHAT_ID`: the private chat or group ID where requests should arrive. Start the bot in a private chat, or add it to the target group first; use the bot's `getUpdates` response to find the destination's `chat.id`.
- `PAYTM_MID`: the MID shown in the Paytm merchant dashboard.
- `PAYTM_MERCHANT_KEY`: the matching merchant key. Store it as a secret; do not share or expose it in frontend variables.
- `PAYTM_ENV`: set to `sandbox` for test payments. The sandbox website name (`WEBSTAGING`) and website channel ID (`WEB`) are used automatically. Switch to `production` only after Paytm activates the merchant account and supplies production credentials; production website name (`DEFAULT`) is selected automatically.

Quick Pay accepts INR amounts from ₹1 to ₹1,00,000. The amount is validated on the server, payment status is verified server-to-server with Paytm, and only confirmed successful transactions are sent to Telegram with customer details and the Paytm transaction ID. Transaction details carried through the Paytm callback are encrypted and authenticated with the merchant key.

Quick Pay is available at `/quick-pay`, alongside a Customer Login card. Vercel rewrites this route to the single-page app entry point.

Redeploy after setting the variables. Enquiry and Quick Pay forms report a setup error until their required credentials are configured. For local testing, use Vercel's development runtime so `/api` functions are available; plain `npm run dev` starts only the Vite frontend.
