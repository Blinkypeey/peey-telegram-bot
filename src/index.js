
const PEEY_CONTRACT =
  "0:db84f86faa43830814251bb0c4a7590d5dde691643d6a9c70ed7f9c1cda61c65";

async function telegram(method, token, body) {
  const response = await fetch(
    `https://api.telegram.org/bot${token}/${method}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }
  );
  return response.json();
}

async function sendMessage(env, chatId, text) {
  return telegram("sendMessage", env.BOT_TOKEN, {
    chat_id: chatId,
    text,
    disable_web_page_preview: true
  });
}

async function handleUpdate(update, env) {
  const message = update.message;
  if (!message || !message.text) return;

  const chatId = message.chat.id;
  const text = message.text.trim();
  const parts = text.split(/\s+/);
  const command = parts[0].split("@")[0].toLowerCase();

  if (command === "/start") {
    const referral = parts[1];

    if (referral && env.PEEY_KV) {
      const userId = String(message.from.id);

      if (referral !== userId) {
        await env.PEEY_KV.put(
          `referral:${userId}`,
          referral
        );
      }
    }

    return sendMessage(
      env,
      chatId,
      "Welcome to PEEY Coin! 💜👑\n\nConnect • Earn • Grow\n\nUse /about to learn about PEEY.\nUse /contract to view the token contract.\nUse /links for our official community links.\nUse /help to see available commands."
    );
  }

  if (command === "/about") {
    return sendMessage(
      env,
      chatId,
      "PEEY Coin is a community-focused token built on the TON blockchain.\n\nSymbol: PEEY\nNetwork: TON Mainnet\nDecimals: 9\n\nConnect • Earn • Grow 💜"
    );
  }

  if (command === "/contract") {
    return sendMessage(
      env,
      chatId,
      `PEEY Coin TON Mainnet contract:\n${env.PEEY_CONTRACT || PEEY_CONTRACT}`
    );
  }

  if (command === "/links") {
    return sendMessage(
      env,
      chatId,
      `Official PEEY links:\n\nChannel: ${env.CHANNEL_URL || "https://t.me/PeeyCoinOfficial"}\nCommunity: ${env.GROUP_URL || "https://t.me/Peeycoincommunity"}`
    );
  }

  if (command === "/help") {
    return sendMessage(
      env,
      chatId,
      "PEEY Bot Commands:\n\n/start - Start the bot\n/about - About PEEY Coin\n/contract - View contract address\n/links - Official links\n/help - Show commands"
    );
  }
}

export default {
  async fetch(request, env) {
    if (request.method !== "POST") {
      return new Response("PEEY Bot is running.");
    }

    if (!env.BOT_TOKEN || !env.WEBHOOK_SECRET) {
      return new Response("Bot configuration missing.", {
        status: 500
      });
    }

    const url = new URL(request.url);
    const expectedPath = `/telegram/${env.WEBHOOK_SECRET}`;
    const suppliedSecret = request.headers.get(
      "X-Telegram-Bot-Api-Secret-Token"
    );

    if (
      url.pathname !== expectedPath ||
      suppliedSecret !== env.WEBHOOK_SECRET
    ) {
      return new Response("Unauthorized", { status: 401 });
    }

    try {
      const update = await request.json();
      await handleUpdate(update, env);
      return new Response("OK");
    } catch (error) {
      return new Response("Error processing update.", {
        status: 500
      });
    }
  }
};
