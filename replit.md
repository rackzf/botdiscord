# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

---

## Discord Bot — Chill Server Bot

Located in `/discord-bot/`. A full-featured Discord bot using discord.js v14, MongoDB (Mongoose), and Express.

### Structure

```
discord-bot/
├── index.js              # Entry point
├── config.js             # Bot config (token, prefix, colors, economy)
├── commands/
│   ├── moderation/       # kick, ban, unban, mute, unmute, warn, warnings, clearwarnings, setlogchannel
│   ├── utility/          # help, ping, userinfo, serverinfo, avatar, setprefix
│   └── economy/          # balance, daily, coinflip
├── events/               # ready, messageCreate, messageDelete, messageUpdate, guildMemberAdd, guildMemberRemove
├── handlers/             # commandLoader.js, eventLoader.js
└── models/               # Guild.js, Warning.js, Economy.js
```

### Features
- **Moderation**: kick, ban, unban, mute (timeout), unmute, warn system with MongoDB, warnings list, clear warnings, log channel setup
- **Utility**: help (categorized embed), ping, userinfo, serverinfo, avatar, setprefix
- **Economy**: balance, daily reward (24h cooldown), coinflip
- **Logging**: message delete/edit logs, member join/leave logs (requires `!setlogchannel`)
- **Prefix system**: per-guild prefix stored in MongoDB (default `!`)

### Secrets Required
- `DISCORD_TOKEN` — Discord bot token
- `MONGO_URI` — MongoDB connection string

### Workflow
- Name: **Chill Server Bot**
- Command: `cd discord-bot && node index.js`
- Port 3000: Express keep-alive server for UptimeRobot (returns "Bot is running")
