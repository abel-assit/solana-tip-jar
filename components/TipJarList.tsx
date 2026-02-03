'use client';

import { useState, useEffect } from 'react';
import { useWalletConnection } from '@solana/react-hooks';
import { Program, AnchorProvider, web3 } from '@coral-xyz/anchor';
import { LAMPORTS_PER_SOL } from '@solana/web3.js';
import { TipJar } from '@/lib/idl';

interface TipJarData {
  pubkey: web3.PublicKey;
  creator: web3.PublicKey;
  name: string;
  description: string;
  totalTips: number;
  tipCount: number;
}

export function TipJarList() {
  const { wallet } = useWalletConnection();
  const [tipJars, setTipJars] = useState<TipJarData[]>([]);
  const [loading, setLoading] = useState(true);
  const [tipAmount, setTipAmount] = useState('0.1');
  const [tippingJar, setTippingJar] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchTipJars();
  }, []);

  const fetchTipJars = async () => {
    try {
      const connection = new web3.Connection(process.env.NEXT_PUBLIC_SOLANA_RPC_URL!);
      // In production, fetch from indexer or program accounts
      // For demo, using mock data
      setTipJars([
        {
          pubkey: new web3.PublicKey('11111111111111111111111111111111'),
          creator: new web3.PublicKey('22222222222222222222222222222222'),
          name: 'Solana Developer',
          description: 'Building awesome Solana tools and tutorials',
          totalTips: 5.5 * LAMPORTS_PER_SOL,
          tipCount: 23,
        },
        {
          pubkey: new web3.PublicKey('33333333333333333333333333333333'),
          creator: new web3.PublicKey('44444444444444444444444444444444'),
          name: 'Content Creator',
          description: 'Creating Solana educational content',
          totalTips: 12.3 * LAMPORTS_PER_SOL,
          tipCount: 156,
        },
      ]);
    } catch (error) {
      console.error('Error fetching tip jars:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTip = async (tipJar: TipJarData) => {
    if (!wallet) {
      alert('Please connect your wallet first');
      return;
    }

    setTippingJar(tipJar.pubkey.toString());
    try {
      const connection = new web3.Connection(process.env.NEXT_PUBLIC_SOLANA_RPC_URL!);
      const provider = new AnchorProvider(connection, wallet as any, {});
      const program = new Program(TipJar, provider);

      const amountLamports = parseFloat(tipAmount) * LAMPORTS_PER_SOL;

      await program.methods
        .sendTip(new web3.BN(amountLamports), message || null)
        .accounts({
          tipper: wallet.accounts[0].address,
          tipJar: tipJar.pubkey,
          systemProgram: web3.SystemProgram.programId,
        })
        .rpc();

      alert('Tip sent successfully! 🎉');
      setMessage('');
      fetchTipJars();
    } catch (error) {
      console.error('Error sending tip:', error);
      alert('Failed to send tip');
    } finally {
      setTippingJar(null);
    }
  };

  if (loading) {
    return <div className="text-center py-12">Loading tip jars...</div>;
  }

  if (tipJars.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">🫙</div>
        <h2 className="text-xl font-bold mb-2">No tip jars yet</h2>
        <p className="text-gray-400">Be the first to create one!</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Support Creators</h2>
      
      {/* Tip Amount Selector */}
      <div className="mb-8 p-4 bg-gray-800 rounded-lg">
        <label className="block text-sm font-medium mb-2">Tip Amount</label>
        <div className="flex gap-2 mb-3">
          {['0.01', '0.05', '0.1', '0.5', '1.0'].map((amount) => (
            <button
              key={amount}
              onClick={() => setTipAmount(amount)}
              className={`px-4 py-2 rounded-lg transition ${
                tipAmount === amount
                  ? 'bg-purple-500 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              {amount} SOL
            </button>
          ))}
        </div>
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Add a message (optional)..."
          maxLength={100}
          className="w-full px-4 py-2 bg-gray-700 rounded-lg border border-gray-600 focus:border-purple-500 focus:outline-none"
        />
      </div>

      {/* Tip Jars Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {tipJars.map((jar) => (
          <div key={jar.pubkey.toString()} className="bg-gray-800 rounded-xl p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold">{jar.name}</h3>
                <p className="text-sm text-gray-400">
                  by {jar.creator.toString().slice(0, 4)}...{jar.creator.toString().slice(-4)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-yellow-400">
                  {(jar.totalTips / LAMPORTS_PER_SOL).toFixed(2)} SOL
                </p>
                <p className="text-xs text-gray-500">{jar.tipCount} tips</p>
              </div>
            </div>
            
            <p className="text-gray-300 mb-6">{jar.description}</p>
            
            <button
              onClick={() => handleTip(jar)}
              disabled={tippingJar === jar.pubkey.toString() || !wallet}
              className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 rounded-lg font-bold transition disabled:opacity-50"
            >
              {tippingJar === jar.pubkey.toString() 
                ? 'Sending...' 
                : wallet 
                  ? `Send ${tipAmount} SOL 💸` 
                  : 'Connect Wallet to Tip'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
