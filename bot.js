const { Client, GatewayIntentBits } = require('discord.js');
const axios = require('axios');

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent]
});

const TOKEN = 'MTUwMTY5MTYyMzUyMjk1OTM5NA.GA7nrg.1Wag-4-Mwwqt7RKyxVNHSFCc-kZhUxyBNQZZpg';

// --- GAME CHANGER LIST ---
const GAME_CHANGERS = [
  "Dockside Extortionist",
  "Jeweled Lotus",
  "Mana Crypt",
  "Rhystic Study"
];

// --- COMMAND HANDLER ---
client.on('messageCreate', async (message) => {
  if (message.author.bot) return;

  if (!message.content.startsWith('!deckcheck')) return;

  const parts = message.content.split(' ');
  const url = parts[1];

  if (!url) {
    return message.reply("Please provide a Moxfield link.");
  }

  try {
    const deckId = url.split('/').pop();

    // --- GET DECK ---
    const res = await axios.get(`https://api.moxfield.com/v2/decks/all/${deckId}`);
    const deck = res.data;

    let totalPrice = 0;
    let gameChangerCount = 0;

    for (const card of Object.values(deck.mainboard)) {
      const name = card.card.name;

      // Count Game Changers
      if (GAME_CHANGERS.includes(name)) {
        gameChangerCount += card.quantity;
      }

      // Get price from Scryfall
      const scry = await axios.get(`https://api.scryfall.com/cards/named?exact=${encodeURIComponent(name)}`);
      const price = parseFloat(scry.data.prices.usd) || 0;

      totalPrice += price * card.quantity;
    }

    const budgetOK = totalPrice <= 720;
    const gcOK = gameChangerCount <= 5;

    let status = "✅ APPROVED";
    if (!budgetOK || !gcOK) status = "❌ NOT APPROVED";

    message.reply(`
Deck Check Results

💰 Total: $${totalPrice.toFixed(2)} (${budgetOK ? "OK" : "OVER"})
🎮 Game Changers: ${gameChangerCount} (${gcOK ? "OK" : "TOO MANY"})

Status: ${status}
    `);

  } catch (err) {
    console.error(err);
    message.reply("Error checking deck. Make sure the link is valid.");
  }
});

client.login(TOKEN);