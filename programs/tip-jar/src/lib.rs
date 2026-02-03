use anchor_lang::prelude::*;

// Tip Jar Program
// Users can create tip jars, receive tips, and withdraw funds

declare_id!("TipJar111111111111111111111111111111111111111");

#[program]
pub mod tip_jar {
    use super::*;

    /// Initialize a new tip jar for a creator
    pub fn initialize_tip_jar(
        ctx: Context<InitializeTipJar>,
        name: String,
        description: String,
    ) -> Result<()> {
        let tip_jar = &mut ctx.accounts.tip_jar;
        tip_jar.creator = ctx.accounts.creator.key();
        tip_jar.name = name;
        tip_jar.description = description;
        tip_jar.total_tips = 0;
        tip_jar.tip_count = 0;
        tip_jar.bump = ctx.bumps.tip_jar;
        
        msg!("Tip jar created: {}", tip_jar.key());
        Ok(())
    }

    /// Send a tip to a creator's tip jar
    pub fn send_tip(ctx: Context<SendTip>, amount: u64, message: Option<String>) -> Result<()> {
        require!(amount > 0, TipError::InvalidAmount);
        
        let tip_jar = &mut ctx.accounts.tip_jar;
        
        // Transfer SOL from tipper to tip jar PDA
        let cpi_context = CpiContext::new(
            ctx.accounts.system_program.to_account_info(),
            anchor_lang::system_program::Transfer {
                from: ctx.accounts.tipper.to_account_info(),
                to: tip_jar.to_account_info(),
            },
        );
        anchor_lang::system_program::transfer(cpi_context, amount)?;
        
        // Update tip jar stats
        tip_jar.total_tips = tip_jar.total_tips.checked_add(amount).unwrap();
        tip_jar.tip_count = tip_jar.tip_count.checked_add(1).unwrap();
        
        // Emit event
        emit!(TipReceived {
            tip_jar: tip_jar.key(),
            tipper: ctx.accounts.tipper.key(),
            amount,
            message: message.clone(),
            timestamp: Clock::get()?.unix_timestamp,
        });
        
        msg!("Tip received: {} lamports from {}", amount, ctx.accounts.tipper.key());
        Ok(())
    }

    /// Creator withdraws funds from their tip jar
    pub fn withdraw_tips(ctx: Context<WithdrawTips>, amount: u64) -> Result<()> {
        let tip_jar = &mut ctx.accounts.tip_jar;
        let tip_jar_balance = tip_jar.to_account_info().lamports();
        
        require!(amount <= tip_jar_balance, TipError::InsufficientFunds);
        
        // Transfer from PDA to creator
        let tip_jar_key = tip_jar.key();
        let seeds = &[
            b"tip-jar",
            tip_jar.creator.as_ref(),
            &[tip_jar.bump],
        ];
        let signer_seeds = &[&seeds[..]];
        
        anchor_lang::system_program::transfer(
            CpiContext::new_with_signer(
                ctx.accounts.system_program.to_account_info(),
                anchor_lang::system_program::Transfer {
                    from: tip_jar.to_account_info(),
                    to: ctx.accounts.creator.to_account_info(),
                },
                signer_seeds,
            ),
            amount,
        )?;
        
        emit!(TipsWithdrawn {
            tip_jar: tip_jar.key(),
            creator: ctx.accounts.creator.key(),
            amount,
            timestamp: Clock::get()?.unix_timestamp,
        });
        
        msg!("Tips withdrawn: {} lamports", amount);
        Ok(())
    }
}

#[derive(Accounts)]
pub struct InitializeTipJar<'info> {
    #[account(mut)]
    pub creator: Signer<'info>,
    
    #[account(
        init,
        payer = creator,
        space = 8 + TipJarAccount::INIT_SPACE,
        seeds = [b"tip-jar", creator.key().as_ref()],
        bump
    )]
    pub tip_jar: Account<'info, TipJarAccount>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct SendTip<'info> {
    #[account(mut)]
    pub tipper: Signer<'info>,
    
    #[account(
        mut,
        seeds = [b"tip-jar", tip_jar.creator.as_ref()],
        bump = tip_jar.bump,
    )]
    pub tip_jar: Account<'info, TipJarAccount>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct WithdrawTips<'info> {
    #[account(mut, address = tip_jar.creator)]
    pub creator: Signer<'info>,
    
    #[account(
        mut,
        seeds = [b"tip-jar", tip_jar.creator.as_ref()],
        bump = tip_jar.bump,
    )]
    pub tip_jar: Account<'info, TipJarAccount>,
    
    pub system_program: Program<'info, System>,
}

#[account]
pub struct TipJarAccount {
    pub creator: Pubkey,
    pub name: String,        // max 50 chars
    pub description: String, // max 200 chars
    pub total_tips: u64,
    pub tip_count: u32,
    pub bump: u8,
}

impl TipJarAccount {
    pub const INIT_SPACE: usize = 32 + // creator
        4 + 50 + // name (length prefix + max chars)
        4 + 200 + // description (length prefix + max chars)
        8 + // total_tips
        4 + // tip_count
        1; // bump
}

#[event]
pub struct TipReceived {
    pub tip_jar: Pubkey,
    pub tipper: Pubkey,
    pub amount: u64,
    pub message: Option<String>,
    pub timestamp: i64,
}

#[event]
pub struct TipsWithdrawn {
    pub tip_jar: Pubkey,
    pub creator: Pubkey,
    pub amount: u64,
    pub timestamp: i64,
}

#[error_code]
pub enum TipError {
    #[msg("Tip amount must be greater than 0")]
    InvalidAmount,
    #[msg("Insufficient funds in tip jar")]
    InsufficientFunds,
}
