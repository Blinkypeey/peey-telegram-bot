# PEEY Bot Setup Checklist

- [ ] Create a **private** GitHub repository named `peey-telegram-bot`.
- [ ] Upload the starter files.
- [ ] Create a Cloudflare Worker.
- [ ] Create a Cloudflare KV namespace and bind it as `PEEY_KV`.
- [ ] Replace the KV namespace ID in `wrangler.toml`.
- [ ] Add `BOT_TOKEN` as a Worker secret.
- [ ] Add `WEBHOOK_SECRET` as a Worker secret (long random letters/numbers).
- [ ] Add `BOT_USERNAME` as a variable (without @).
- [ ] Deploy the Worker.
- [ ] Set Telegram webhook using the secure setup instructions in README.
- [ ] Test all five commands.
- [ ] Keep withdrawals disabled until a separate, secure on-chain wallet integration is developed and reviewed.
