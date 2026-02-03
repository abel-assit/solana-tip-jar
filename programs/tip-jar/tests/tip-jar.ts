import * as anchor from '@coral-xyz/anchor';
import { Program } from '@coral-xyz/anchor';
import { TipJar } from '../target/types/tip_jar';
import { expect } from 'chai';

describe('tip-jar', () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program = anchor.workspace.TipJar as Program<TipJar>;
  const creator = provider.wallet;
  const tipper = anchor.web3.Keypair.generate();

  let tipJarPda: anchor.web3.PublicKey;
  let bump: number;

  before(async () => {
    [tipJarPda, bump] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from('tip-jar'), creator.publicKey.toBuffer()],
      program.programId
    );

    // Airdrop to tipper
    await provider.connection.requestAirdrop(
      tipper.publicKey,
      2 * anchor.web3.LAMPORTS_PER_SOL
    );
  });

  it('Initializes tip jar', async () => {
    await program.methods
      .initializeTipJar('Test Jar', 'A test tip jar')
      .accounts({
        creator: creator.publicKey,
        tipJar: tipJarPda,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .rpc();

    const tipJarAccount = await program.account.tipJarAccount.fetch(tipJarPda);
    expect(tipJarAccount.name).to.equal('Test Jar');
    expect(tipJarAccount.description).to.equal('A test tip jar');
    expect(tipJarAccount.totalTips.toNumber()).to.equal(0);
    expect(tipJarAccount.tipCount).to.equal(0);
  });

  it('Sends a tip', async () => {
    const tipAmount = new anchor.BN(0.1 * anchor.web3.LAMPORTS_PER_SOL);

    await program.methods
      .sendTip(tipAmount, 'Great work!')
      .accounts({
        tipper: tipper.publicKey,
        tipJar: tipJarPda,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .signers([tipper])
      .rpc();

    const tipJarAccount = await program.account.tipJarAccount.fetch(tipJarPda);
    expect(tipJarAccount.totalTips.toNumber()).to.equal(tipAmount.toNumber());
    expect(tipJarAccount.tipCount).to.equal(1);
  });

  it('Withdraws tips', async () => {
    const withdrawAmount = new anchor.BN(0.05 * anchor.web3.LAMPORTS_PER_SOL);

    const balanceBefore = await provider.connection.getBalance(creator.publicKey);

    await program.methods
      .withdrawTips(withdrawAmount)
      .accounts({
        creator: creator.publicKey,
        tipJar: tipJarPda,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .rpc();

    const balanceAfter = await provider.connection.getBalance(creator.publicKey);
    expect(balanceAfter).to.be.greaterThan(balanceBefore);
  });
});
