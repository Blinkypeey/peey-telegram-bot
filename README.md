# PEEY Telegram Bot Starter

A starter Telegram bot backend for PEEY, designed for GitHub source control and deployment as a Cloudflare Worker.

## Included now
- `/start` with optional referral code (`/start ref_123456`)
- `/about`, `/contract`, `/links`, `/help`
- Basic referral attribution stored in Cloudflare KV
- Telegram webhook secret validation
- No API token or wallet secret stored in source code

## Important limitations
This is a community-bot starter, not a live token wallet.
- Referral attribution is recorded, but **100 PEEY rewards are not paid automatically**.
- Withdrawals and balances are **not enabled**.
- The 10,000 PEEY minimum and 70 PEEY fee are recorded as planned settings only. They must not be represented as live withdrawal functionality until an audited wallet/transaction backend is added.
- Do not collect seed phrases or private keys from users.

## Deploy overview
1. Create a private GitHub repository and upload these files.
2. Create a Cloudflare Worker and connect it to the GitHub repository (or deploy using Wrangler).
3. Create a KV namespace and bind it to the Worker as `PEEY_KV`.
4. Add Worker secrets/variables:
   - `BOT_TOKEN` (secret): token from BotFather
   - `WEBHOOK_SECRET` (secret): a long random string, letters/numbers only
   - `PEEY_CONTRACT` (text): `0:db84f86faa43830814251bb0c4a7590d5dde691643d6a9c70ed7f9c1cda61c65`
   - `CHANNEL_URL` (text): `https://t.me/PeeyCoinOfficial`
   - `GROUP_URL` (text): `https://t.me/Peeycoincommunity`
5. Deploy the Worker. Copy its HTTPS URL.
6. Set Telegram's webhook to:
   `https://api.telegram.org/bot<BOT_TOKEN>/setWebhook?url=<WORKER_URL>/telegram/<WEBHOOK_SECRET>&secret_token=<WEBHOOK_SECRET>`
   Replace placeholders locally. Do not paste the completed URL or token into chats, screenshots, GitHub, or public issue trackers.
7. Test `/start`, `/about`, `/contract`, `/links`, and `/help` in Telegram.

## Local development
Install Node.js and Wrangler, then:
```bash
npm install
npx wrangler dev
```
Configure local secrets with Wrangler before testing. Do not commit `.dev.vars`.

## Configuration notes
The bot uses Telegram's `secret_token` webhook header. The URL path secret is an additional check. Keep both secret values private.
