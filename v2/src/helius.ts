import WebSocket from "ws";
import bs58 from 'bs58';
import { amountIn, amountOutMin, blockHashCache, bot_admin, buyAmount, computeUnitLimitIx, computeUnitPriceIx, connection, jitoTip, payer, wallet, wSolAccount, wss } from "./config";
import { USER_CONFIG } from "./user-config";
import { AUTHORITY_ID, CPMM_POOL_ID, INPUT_MINT, INPUT_TOKEN_PROGRAM, OUTPUT_TOKEN_PROGRAM, RAYDIUM_CPMM_FEE_ID, RAYDIUM_CPMM_PROGRAM_ID, RAYDIUM_LAUNCHLAB_ID } from "./constant";
import { ASSOCIATED_TOKEN_PROGRAM_ID, createAssociatedTokenAccountInstruction, getAssociatedTokenAddress, NATIVE_MINT, TOKEN_2022_PROGRAM_ID, TOKEN_PROGRAM_ID } from "@solana/spl-token";
import { BlockhashWithExpiryBlockHeight, ComputeBudgetProgram, LAMPORTS_PER_SOL, PublicKey, TransactionMessage, VersionedTransaction } from "@solana/web3.js";
import BN from "bn.js";
import { makeSwapCpmmBaseInInstruction } from "./utils";
import { jito_executeAndConfirm } from "./jito";
import { bot } from "./bot";
import { sleep } from "@raydium-io/raydium-sdk-v2";

let ws: WebSocket;
// export let latestBlockHash: BlockhashWithExpiryBlockHeight;
// export const getLatestBlockhash = () => {
//     setInterval(async () => {
//         try {
//             latestBlockHash = await connection.getLatestBlockhash();
//             // console.log('latestBlockHash: ', latestBlockHash);
//         } catch (error) {
//             console.log('getLatestBlockhash error: ', error);
//         }
//     }, 500);
// }
export let ATAs = new Map();
// Función síncrona optimizada para máxima velocidad
const getATASync = (mint: string): PublicKey => {
    let ata = ATAs.get(mint);
    if (!ata) {
        ata = getAssociatedTokenAddress(new PublicKey(mint), payer.publicKey, false, TOKEN_2022_PROGRAM_ID);
        ATAs.set(mint, ata); // Cache para próxima vez
    }
    return ata;
}

export let ATA_Ixs = new Map();
// Función síncrona optimizada para máxima velocidad
const getATA_IxSync = (mint: string, ata: PublicKey) => {
    let ata_ix = ATA_Ixs.get(mint);
    if (!ata_ix) {
        ata_ix = createAssociatedTokenAccountInstruction(
            payer.publicKey,
            ata,
            payer.publicKey,
            new PublicKey(mint),
            TOKEN_2022_PROGRAM_ID
        );
        ATA_Ixs.set(mint, ata_ix); // Cache para próxima vez
    }
    return ata_ix;
}

export let tokens: string[] = [];

export const removeToken = (token: string) => {
    const index = tokens.indexOf(token);
    tokens.splice(index, 1);
    console.log('removeTokens, tokens: ', tokens);
}

export const sniperByHelius = () => {
    console.log('sniperByHelius');
    ws = new WebSocket(wss);
    ws.on('open', async function open() {
        console.log('websocket is open');
        if (tokens.length > 0) {
            for (let i = 0; i < tokens.length; i++) {
                await subscribe(tokens[i]);
                await sleep(500);
            }
        }
        startPing(ws);
    });
    ws.on('message', async function incoming(data) {
        const messageStr = data.toString('utf8');
        try {
            const messageObj = JSON.parse(messageStr);
            // console.log('messageObj: ', messageObj);
            if (messageObj.method == "transactionNotification") {
                // console.log(`[helius], data: ${Date.now()}`);
                // console.time("make transaction");

                const subscriptionId = messageObj.params.subscription;

                // const postTokenBalances = messageObj.params.result.transaction.meta.postTokenBalances;
                // // console.log('postTokenBalances: ', messageObj.params.result.transaction.meta.postTokenBalances);
                // const tokenProgramId = postTokenBalances[0].programId;
                // if (tokenProgramId !== "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb") // check token2022
                // {
                //     return;
                // }

                const signature = messageObj.params.result.signature;
                // const transaction = messageObj.params.result.transaction;
                // console.log('transaction: ', transaction);'
                const instructions = messageObj.params.result.transaction.transaction.message.instructions;
                const addLiquidityInstruction = instructions.filter((instruction: any) => {
                    if (instruction.programId == RAYDIUM_CPMM_PROGRAM_ID)
                        return true;
                    else
                        return false;
                })[0];
                const poolAccountKeys = addLiquidityInstruction.accounts;
                const openTimeData = addLiquidityInstruction.data;
                // console.log('openTimeData: ', openTimeData);
                const bytedata = bs58.decode(openTimeData);
                const openTimeByteData = bytedata.slice(24, 32);

                // Parser optimizado para máxima velocidad
                const openTime = openTimeByteData.reduce((acc, byte, i) => acc + byte * (256 ** i), 0);

                console.log(`${poolAccountKeys[5]} openTime: `, openTime);

                // console.log('poolAccountKeys: ', poolAccountKeys);
                // console.log('accountKeys: ', messageObj.params.result.transaction.transaction.message.accountKeys);
                const configId = new PublicKey(poolAccountKeys[1]);
                console.log('configId: ', configId);
                const poolId = new PublicKey(poolAccountKeys[3]);
                console.log('poolId: ', poolId);
                const mint = new PublicKey(poolAccountKeys[5]);
                console.log('token: ', poolAccountKeys[5]);
                const solVolt = new PublicKey(poolAccountKeys[10]);
                console.log('solVolt: ', solVolt);
                const tokenVolt = new PublicKey(poolAccountKeys[11]);
                console.log('tokenVolt: ', tokenVolt);
                const observationId = new PublicKey(poolAccountKeys[13]);
                console.log('observationId: ', observationId);

                const ata = getATASync(poolAccountKeys[5]);
                const ata_ix = getATA_IxSync(poolAccountKeys[5], ata);

                // get instruction of create token
                const buy_inx = makeSwapCpmmBaseInInstruction(
                    CPMM_POOL_ID,
                    wallet,
                    AUTHORITY_ID,
                    configId,
                    poolId,
                    wSolAccount,
                    ata,
                    solVolt,
                    tokenVolt,
                    INPUT_TOKEN_PROGRAM,
                    OUTPUT_TOKEN_PROGRAM,
                    INPUT_MINT,
                    mint,
                    observationId,
                    amountIn,
                    amountOutMin);

                // console.log('buy instruction: ', instruction);

                if (openTime == 0) {
                    // OPTIMIZADO: I/O no bloqueante para logs
                    process.nextTick(() => {
                        console.log('signature: ', signature);
                        bot.sendMessage(bot_admin, `LP created! txHash: ${signature}`);
                        bot.sendMessage(bot_admin, `🚀 Buying... ${poolAccountKeys[5]}`);
                    });

                    let versionedTx;
                    let latestBlockHash;

                    // OPTIMIZADO: Usar cache de blockhash para máxima velocidad
                    latestBlockHash = blockHashCache.getFresh();
                    if (!latestBlockHash) {
                        latestBlockHash = await connection.getLatestBlockhash('processed');
                    }
                    let messageV0 = new TransactionMessage({
                        payerKey: payer.publicKey,
                        recentBlockhash: latestBlockHash.blockhash,
                        instructions: [computeUnitLimitIx, computeUnitPriceIx, ata_ix, buy_inx],
                    }).compileToV0Message();

                    versionedTx = new VersionedTransaction(messageV0);
                    versionedTx.sign([payer]);

                    // OPTIMIZADO: Array de promises más eficiente
                    const jitoPromises = Array(USER_CONFIG.MAX_RETRIES).fill(null).map(() => 
                        jito_executeAndConfirm(connection, versionedTx, payer, latestBlockHash, jitoTip)
                    );
                    const result = await Promise.all(jitoPromises);

                    for (let i = 0; i < result.length; i++) {
                        if (result[i].confirmed) {
                            console.log(`👌 Buy Success.  ${poolAccountKeys[5]}`);
                            bot.sendMessage(bot_admin, `👌 Buy Success: ${poolAccountKeys[5]}`);
                            unsubscribe(poolAccountKeys[5], subscriptionId);
                            ATA_Ixs.delete(poolAccountKeys[5]);
                            ATAs.delete(poolAccountKeys[5]);
                            return;
                        }
                    }
                    console.log(`❌ Buy Failed: ${poolAccountKeys[5]}`);
                    bot.sendMessage(bot_admin, `❌ Buy Failed: ${poolAccountKeys[5]}`);
                    // const result = await jito_executeAndConfirm(connection, versionedTx, payer, latestBlockHash, jitoTip);
                    // console.timeEnd('jito execute time');
                    // if (result.confirmed) {
                    //     console.log(`👌 Buy Success.  ${poolAccountKeys[5]}`);
                    //     bot.sendMessage(bot_admin, `👌 Buy Success: ${poolAccountKeys[5]}`);
                    // } else {
                    //     console.log(`❌ Buy Failed: ${poolAccountKeys[5]}`);
                    //     bot.sendMessage(bot_admin, `❌ Buy Failed: ${poolAccountKeys[5]}`);
                    // }
                } else {
                    // OPTIMIZADO: I/O no bloqueante para logs
                    const now = Date.now();
                    process.nextTick(() => {
                        console.log(`${poolAccountKeys[5]} openTime: ${openTime}`);
                        bot.sendMessage(bot_admin, `⏰ CPMM LP of ${poolAccountKeys[5]} will be opened ${openTime - Number((now / 1000).toFixed(0))} seconds later`);
                    });

                    setTimeout(async () => {
                        // OPTIMIZADO: I/O no bloqueante para logs
                        process.nextTick(() => {
                            bot.sendMessage(bot_admin, `🚀 Buying... ${poolAccountKeys[5]}`);
                        });

                        let versionedTx;
                        let latestBlockHash;

                        // OPTIMIZADO: Usar cache de blockhash o fresh si es muy viejo
                        latestBlockHash = blockHashCache.getFresh();
                        if (!latestBlockHash) {
                            latestBlockHash = await connection.getLatestBlockhash('processed');
                        }
                        let messageV0 = new TransactionMessage({
                            payerKey: payer.publicKey,
                            recentBlockhash: latestBlockHash.blockhash,
                            instructions: [computeUnitLimitIx, computeUnitPriceIx, ata_ix, buy_inx],
                        }).compileToV0Message();

                        versionedTx = new VersionedTransaction(messageV0);
                        versionedTx.sign([payer]);

                        // OPTIMIZADO: Array de promises más eficiente
                        const jitoPromises = Array(USER_CONFIG.MAX_RETRIES).fill(null).map(() => 
                            jito_executeAndConfirm(connection, versionedTx, payer, latestBlockHash, jitoTip)
                        );
                        const result = await Promise.all(jitoPromises);

                        for (let i = 0; i < result.length; i++) {
                            if (result[i].confirmed) {
                                console.log(`👌 Buy Success.  ${poolAccountKeys[5]}`);
                                bot.sendMessage(bot_admin, `👌 Buy Success: ${poolAccountKeys[5]}`);
                                unsubscribe(poolAccountKeys[5], subscriptionId);
                                ATA_Ixs.delete(poolAccountKeys[5]);
                                ATAs.delete(poolAccountKeys[5]);
                                return;
                            }
                        }
                        console.log(`❌ Buy Failed: ${poolAccountKeys[5]}`);
                        bot.sendMessage(bot_admin, `❌ Buy Failed: ${poolAccountKeys[5]}`);

                        // const result = await jito_executeAndConfirm(connection, versionedTx, payer, latestBlockHash, jitoTip);
                        // console.timeEnd('jito execute time');
                        // if (result.confirmed) {
                        //     console.log(`👌 Buy Success.  ${poolAccountKeys[5]}`);
                        //     bot.sendMessage(bot_admin, `👌 Buy Success: ${poolAccountKeys[5]}`);
                        // } else {
                        //     console.log(`❌ Buy Failed: ${poolAccountKeys[5]}`);
                        //     bot.sendMessage(bot_admin, `❌ Buy Failed: ${poolAccountKeys[5]}`);
                        // }
                    }, openTime * 1000 - now);
                }
                unsubscribe(poolAccountKeys[5], subscriptionId);
                ATA_Ixs.delete(poolAccountKeys[5]);
                ATAs.delete(poolAccountKeys[5]);
            }
        } catch (e) {
            console.error('webSocket message handle error :', e);
        }
    });
    ws.on('error', function error(err) {
        console.error('webSocket error:', err);
        return;
    });
    ws.on('close', async function close() {
        console.log('webSocket is closed');
        await sleep(1000);
        sniperByHelius();
    });
}

function startPing(ws: WebSocket) {
    setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
            ws.ping();
        }
    }, 30000);
}

export const unsubscribe = async (token: string, subscriptionId: any) => {
    console.log('websocket transaction unsubscribe : ', token);

    removeToken(token);

    const request = {
        jsonrpc: "2.0",
        id: token,
        method: "transactionUnsubscribe",
        params: [subscriptionId]
    };
    ws.send(JSON.stringify(request));
}

export const subscribe = async (token: string) => {
    console.log('websocket transaction subscribe : ', token);
    const request = {
        jsonrpc: "2.0",
        id: token,
        method: "transactionSubscribe",
        params: [
            {
                failed: false,
                accountInclude: [token],
                accountExclude: [RAYDIUM_LAUNCHLAB_ID],
                accountRequired: [RAYDIUM_CPMM_PROGRAM_ID, RAYDIUM_CPMM_FEE_ID]
            },
            {
                commitment: "processed",
                encoding: "jsonParsed",
                transactionDetails: "full",
                maxSupportedTransactionVersion: 0
            }
        ]
    };
    ws.send(JSON.stringify(request));
}
