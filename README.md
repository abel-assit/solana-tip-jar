# 💰 Solana Tip Jar

A decentralized tipping platform built on Solana where creators can receive SOL tips directly from supporters.

## Features

- 🎯 **Create Tip Jars** - Creators can set up their own tip jar with custom name and description
- 💸 **Send Tips** - Supporters can send SOL with optional messages
- 📊 **Track Stats** - View total tips received and tip count
- 🔐 **Secure Withdrawals** - Only creators can withdraw their tips
- ⚡ **Fast & Cheap** - Leverages Solana's low fees and fast finality

## Tech Stack

- **Frontend**: Next.js 14 + React 18 + Tailwind CSS
- **Solana UI**: `@solana/react-hooks` + `@solana/client` (framework-kit)
- **Smart Contract**: Anchor Framework (Rust)
- **Testing**: LiteSVM / Anchor Test

## Smart Contract

The Tip Jar program provides three main instructions:

1. **`initializeTipJar`** - Creates a PDA-based tip jar for a creator
2. **`sendTip`** - Allows anyone to send SOL to a tip jar with an optional message
3. **`withdrawTips`** - Creator can withdraw accumulated tips

### Security Features

- PDA (Program Derived Address) for secure fund storage
- Only creator can withdraw
- Automatic account validation via Anchor
- Event emission for tip tracking

## Getting Started

### Prerequisites

- Node.js 18+
- Rust + Anchor
- Solana CLI

### Installation

```bash
# Clone the repo
git clone https://github.com/yourusername/solana-tip-jar.git
cd solana-tip-jar

# Install dependencies
npm install

# Build the Anchor program
cd programs/tip-jar
anchor build

# Deploy to devnet
anchor deploy

# Run tests
anchor test

# Start frontend
cd ../..
npm run dev
```

### Environment Variables

Create `.env.local`:

```env
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.devnet.solana.com
NEXT_PUBLIC_SOLANA_WS_URL=wss://api.devnet.solana.com
```

## Usage

1. **Connect Wallet** - Use any Solana wallet (Phantom, Solflare, etc.)
2. **Browse Tip Jars** - Explore creators and their stats
3. **Send Tips** - Select amount (0.01 - 1.0 SOL) and add a message
4. **Create Your Own** - Set up your tip jar to start receiving support

## Project Structure

```
solana-tip-jar/
├── app/                    # Next.js app router
│   ├── page.tsx           # Main page
│   └── providers.tsx      # Solana provider setup
├── components/            # React components
│   ├── TipJarCreator.tsx  # Create tip jar form
│   └── TipJarList.tsx     # Browse and tip UI
├── lib/
│   └── idl.ts            # Anchor IDL
├── programs/tip-jar/     # Smart contract
│   ├── src/lib.rs        # Program logic
│   └── tests/            # Anchor tests
└── Anchor.toml           # Anchor configuration
```

## License

MIT

## Built for Colosseum Agent Hackathon 🏆

