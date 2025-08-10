import TelegramBot from 'node-telegram-bot-api';
import * as config from './config';
import { PublicKey } from '@solana/web3.js';
import { ATA_Ixs, ATAs, subscribe, tokens } from './helius';
import { createAssociatedTokenAccountInstruction, getAssociatedTokenAddress, TOKEN_2022_PROGRAM_ID } from '@solana/spl-token';

export const bot = new TelegramBot(config.bot_token, { polling: true });
export const init_bot = () => {
    bot.setMyCommands(
        [
            { command: 'start', description: 'start' },
        ],
    );
    bot.onText(/\/start/, async (msg) => {
        const chatId = msg.chat.id;
        const userName = msg.chat.username;
        console.log(`chatId: ${chatId}, userName: ${userName}`);
        bot.sendMessage(chatId, 'Please input token address');
    }
    );
    bot.on('message', async (msg) => {
        console.log('text: ', msg.text);
        const chatId = msg.chat.id;
        if (msg.text && msg.text !== '/start') {
            try {
                const mint = new PublicKey(msg.text);
                // save ata
                const ata = await getAssociatedTokenAddress(mint, config.wallet, false, TOKEN_2022_PROGRAM_ID);
                console.log('save ata = ', ata);
                ATAs.set(msg.text, ata);
                // save ata_ix
                const ata_ix = createAssociatedTokenAccountInstruction(
                    config.wallet,
                    ata,
                    config.wallet,
                    mint,
                    TOKEN_2022_PROGRAM_ID
                );
                console.log('save ata_ix: ', ata_ix);
                ATA_Ixs.set(msg.text, ata_ix);
                // subscribe
                tokens.push(msg.text);
                bot.sendMessage(chatId, `🧐 Monitoring Pool Creation of ${msg.text} ...`);
                subscribe(msg.text);
            } catch (error) {
                bot.sendMessage(chatId, 'Invalid Token Address');
            }
        }
    });
}