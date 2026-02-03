'use client';

import { useWalletConnection, useBalance } from '@solana/react-hooks';
import { LAMPORTS_PER_SOL } from '@solana/web3.js';
import { useState } from 'react';
import { TipJarCreator } from '@/components/TipJarCreator';
import { TipJarList } from '@/components/TipJarList';

export default function Home() {
  const { connect, disconnect, wallet, connecting, disconnecting } = useWalletConnection();
  const { data: balance } = useBalance(wallet ? { address: wallet.accounts[0].address } : undefined);
  const [activeTab, setActiveTab] = useState<'create' | 'browse'>('browse');

  return (
    <main className="min-h-screen bg-gradient-to-b from-purple-900 to-black text-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <header className="flex justify-between items-center mb-12">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-yellow-400 to-pink-500 bg-clip-text text-transparent">
              💰 Solana Tip Jar
            </h1>
            <p className="text-gray-400 mt-2">Support creators with SOL tips</p>
          </div>
          
          <div className="flex items-center gap-4">
            {wallet ? (
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm text-gray-400">{wallet.accounts[0].address.slice(0, 4)}...{wallet.accounts[0].address.slice(-4)}</p>
                  <p className="font-mono">{(balance?.value ?? 0 / LAMPORTS_PER_SOL).toFixed(4)} SOL</p>
                </div>
                <button
                  onClick={disconnect}
                  disabled={disconnecting}
                  className="px-4 py-2 bg-red-500 hover:bg-red-600 rounded-lg transition"
                >
                  {disconnecting ? 'Disconnecting...' : 'Disconnect'}
                </button>
              </div>
            ) : (
              <button
                onClick={connect}
                disabled={connecting}
                className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 rounded-lg font-semibold transition"
              >
                {connecting ? 'Connecting...' : 'Connect Wallet'}
              </button>
            )}
          </div>
        </header>

        {/* Tabs */}
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setActiveTab('browse')}
            className={`px-6 py-3 rounded-lg font-medium transition ${
              activeTab === 'browse'
                ? 'bg-purple-500 text-white'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            Browse Tip Jars
          </button>
          <button
            onClick={() => setActiveTab('create')}
            className={`px-6 py-3 rounded-lg font-medium transition ${
              activeTab === 'create'
                ? 'bg-purple-500 text-white'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            Create Tip Jar
          </button>
        </div>

        {/* Content */}
        <div className="bg-gray-900/50 rounded-2xl p-8 backdrop-blur">
          {activeTab === 'create' ? (
            wallet ? <TipJarCreator /> : <p className="text-center text-gray-400">Connect wallet to create a tip jar</p>
          ) : (
            <TipJarList />
          )}
        </div>
      </div>
    </main>
  );
}
