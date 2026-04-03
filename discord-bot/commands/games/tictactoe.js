const { EmbedBuilder } = require('discord.js');
const config = require('../../config');

const EMPTY = '⬜';
const PLAYER = '❌';
const BOT = '⭕';

function renderBoard(board) {
  return [0, 3, 6].map((i) => board.slice(i, i + 3).join('')).join('\n');
}

function checkWin(board, symbol) {
  const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  return wins.some((combo) => combo.every((i) => board[i] === symbol));
}

function botMove(board) {
  // Try to win
  for (let i = 0; i < 9; i++) {
    if (board[i] === EMPTY) {
      board[i] = BOT;
      if (checkWin(board, BOT)) return i;
      board[i] = EMPTY;
    }
  }
  // Block player
  for (let i = 0; i < 9; i++) {
    if (board[i] === EMPTY) {
      board[i] = PLAYER;
      if (checkWin(board, PLAYER)) { board[i] = EMPTY; return i; }
      board[i] = EMPTY;
    }
  }
  // Prefer center, then corners, then edges
  const order = [4, 0, 2, 6, 8, 1, 3, 5, 7];
  return order.find((i) => board[i] === EMPTY);
}

module.exports = {
  name: 'tictactoe',
  description: 'Play Tic Tac Toe against the bot',
  usage: '!tictactoe',
  category: 'Games',
  async execute(message, args, client) {
    try {
      const board = Array(9).fill(EMPTY);

      const buildEmbed = (desc) =>
        new EmbedBuilder()
          .setColor(config.embedColor)
          .setTitle('❌ Tic Tac Toe vs Bot ⭕')
          .setDescription(`${renderBoard(board)}\n\n${desc}\n\nReply with a position **1-9**:\n\`1 2 3\`\n\`4 5 6\`\n\`7 8 9\``);

      const msg = await message.reply({ embeds: [buildEmbed("Your turn! (You are ❌)")] });

      const filter = (m) => m.author.id === message.author.id && /^[1-9]$/.test(m.content.trim());

      for (let turn = 0; turn < 9; turn++) {
        if (turn % 2 === 0) {
          // Player's turn
          const collected = await message.channel.awaitMessages({ filter, max: 1, time: 30000 }).catch(() => null);
          if (!collected || collected.size === 0) {
            await msg.edit({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('⏰ Time\'s up! Game over.')] });
            return;
          }
          const pos = parseInt(collected.first().content.trim()) - 1;
          if (board[pos] !== EMPTY) {
            await message.channel.send({ embeds: [new EmbedBuilder().setColor(config.warnColor).setDescription('⚠️ That spot is taken! Pick another.')] });
            turn--;
            continue;
          }
          board[pos] = PLAYER;
          if (checkWin(board, PLAYER)) {
            await msg.edit({ embeds: [new EmbedBuilder().setColor(config.successColor).setTitle('❌ Tic Tac Toe').setDescription(`${renderBoard(board)}\n\n🎉 **You win!**`)] });
            return;
          }
        } else {
          // Bot's turn
          const botPos = botMove(board);
          if (botPos === undefined) break;
          board[botPos] = BOT;
          if (checkWin(board, BOT)) {
            await msg.edit({ embeds: [new EmbedBuilder().setColor(config.errorColor).setTitle('⭕ Tic Tac Toe').setDescription(`${renderBoard(board)}\n\n🤖 **Bot wins!**`)] });
            return;
          }
        }
        await msg.edit({ embeds: [buildEmbed(turn % 2 === 0 ? '🤖 Bot is thinking...' : 'Your turn! (You are ❌)')] });
      }

      await msg.edit({ embeds: [new EmbedBuilder().setColor(config.warnColor).setTitle('Tic Tac Toe').setDescription(`${renderBoard(board)}\n\n🤝 **It's a draw!**`)] });
    } catch (err) {
      console.error('[tictactoe]', err);
      await message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Game error.')] });
    }
  },
};
