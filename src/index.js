
const PEEY_CONTRACT =
  "0:db84f86faa43830814251bb0c4a7590d5dde691643d6a9c70ed7f9c1cda61c65";

const BOT_USERNAME = "PeeyCoinBot";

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

async function countReferrals(kv, userId) {
  let count = 0;
  let cursor;

  do {
    const result = await kv.list({
      prefix: `referral_by:${userId}:`,
      limit: 1000,
      cursor
    });

    count += result.keys.length;
    cursor = result.list_complete ? undefined : result.cursor;
  } while (cursor);

  return count;
}

async function handleUpdate(update, env) {
  const message = update.message;
  if (!message || !message.text || !message.from) return;

  const chatId = message.chat.id;
  const user = message.from;
  const userId = String(user.id);
  const text = message.text.trim();
  const parts = text.split(/\s+/);
  const command = parts[0].split("@")[0].toLowerCase();
  const kv = env.PEEY_KV;

  if (!kv) {
    return sendMessage(env, chatId, "Registration service is temporarily unavailable.");
  }

  if (command === "/start") {
    let profile = await kv.get(`user:${userId}`, "json");

    if (!profile) {
      const referral = parts[1] || "";
      let referredBy = null;

      if (referral && referral !== userId) {
        const referrer = await kv.get(`user:${referral}`, "json");

        if (referrer) {
          referredBy = referral;
          await kv.put(`referral:${userId}`, referral);
          await kv.put(`referral_by:${referral}:${userId}`, "1");
        }
      }

      profile = {
        id: userId,
        firstName: user.first_name || "",
        lastName: user.last_name || "",
        username: user.username || "",
        joinedAt: new Date().toISOString(),
        referredBy
      };

      await kv.put(`user:${userId}`, JSON.stringify(profile));
    }

    return sendMessage(
      env,
      chatId,
      "Welcome to PEEY Coin! 💜👑\n\nConnect • Earn • Grow\n\nYour PEEY account is registered.\n\nUse /profile to view your account.\nUse /invite to get your referral link.\nUse /about to learn about PEEY.\nUse /contract to view the token contract.\nUse /links for our official community links.\nUse /help to see all commands."
    );
  }

  if (command === "/profile") {
    const profile = await kv.get(`user:${userId}`, "json");

    if (!profile) {
      return sendMessage(env, chatId, "Please register first using /start.");
    }

    const referrals = await countReferrals(kv, userId);

    return sendMessage(
      env,
      chatId,
      `💜 PEEY ACCOUNT PROFILE\n\nName: ${profile.firstName} ${profile.lastName}\nTelegram ID: ${profile.id}\nUsername: ${profile.username ? "@" + profile.username : "Not set"}\nJoined: ${profile.joinedAt}\nSuccessful referrals: ${referrals}\nReferred by: ${profile.referredBy || "None"}\n\nConnect • Earn • Grow 👑`
    );
  }

  if (command === "/invite") {
    const profile = await kv.get(`user:${userId}`, "json");

    if (!profile) {
      return sendMessage(env, chatId, "Please register first using /start.");
    }

    const link = `https://t.me/${BOT_USERNAME}?start=${userId}`;

    return sendMessage(
      env,
      chatId,
      `👑 INVITE FRIENDS TO PEEY!\n\nShare your personal referral link:\n${link}\n\nFriends who register through your link will be recorded as your referrals.\n\nConnect • Earn • Grow 💜`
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
      "PEEY BOT COMMANDS 💜\n\n/start - Register your account\n/profile - View your profile\n/invite - Get your referral link\n/about - About PEEY Coin\n/contract - View token contract\n/links - Official links\n/help - Show commands"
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
