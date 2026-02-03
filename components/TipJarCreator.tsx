'use client';

import { useState } from 'react';
import { useWalletConnection } from '@solana/react-hooks';
import { Program, AnchorProvider, web3 } from '@coral-xyz/anchor';
import { TipJar } from '@/lib/idl';

export function TipJarCreator() {
  const { wallet } = useWalletConnection();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wallet) return;

    setLoading(true);
    try {
      // Initialize tip jar on-chain
      const connection = new web3.Connection(process.env.NEXT_PUBLIC_SOLANA_RPC_URL!);
      const provider = new AnchorProvider(connection, wallet as any, {});
      const program = new Program(TipJar, provider);

      await program.methods
        .initializeTipJar(name, description)
        .accounts({
          creator: wallet.accounts[0].address,
          tipJar: web3.PublicKey.findProgramAddressSync(
            [Buffer.from('tip-jar'), new web3.PublicKey(wallet.accounts[0].address).toBuffer()],
            program.programId
          )[0],
          systemProgram: web3.SystemProgram.programId,
        })
        .rpc();

      setSuccess(true);
      setName('');
      setDescription('');
    } catch (error) {
      console.error('Error creating tip jar:', error);
      alert('Failed to create tip jar');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">🎉</div>
        <h2 className="text-2xl font-bold mb-2">Tip Jar Created!</h2>
        <p className="text-gray-400 mb-6">Your tip jar is now live and ready to receive SOL.</p>
        <button
          onClick={() => setSuccess(false)}
          className="px-6 py-3 bg-purple-500 hover:bg-purple-600 rounded-lg transition"
        >
          Create Another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-lg mx-auto">
      <h2 className="text-2xl font-bold mb-6">Create Your Tip Jar</h2>
      
      <div className="mb-6">
        <label className="block text-sm font-medium mb-2">Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={50}
          placeholder="My Awesome Tip Jar"
          className="w-full px-4 py-3 bg-gray-800 rounded-lg border border-gray-700 focus:border-purple-500 focus:outline-none"
          required
        />
        <p className="text-xs text-gray-500 mt-1">{name.length}/50 characters</p>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium mb-2">Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={200}
          placeholder="Tell people what you do and why they should support you..."
          rows={4}
          className="w-full px-4 py-3 bg-gray-800 rounded-lg border border-gray-700 focus:border-purple-500 focus:outline-none"
          required
        />
        <p className="text-xs text-gray-500 mt-1">{description.length}/200 characters</p>
      </div>

      <button
        type="submit"
        disabled={loading || !name || !description}
        className="w-full py-4 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 rounded-lg font-bold text-lg transition disabled:opacity-50"
      >
        {loading ? 'Creating...' : 'Create Tip Jar'}
      </button>
    </form>
  );
}
