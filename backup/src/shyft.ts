import Client, {
    CommitmentLevel,
    SubscribeRequestAccountsDataSlice,
    SubscribeRequestFilterAccounts,
    SubscribeRequestFilterBlocks,
    SubscribeRequestFilterBlocksMeta,
    SubscribeRequestFilterEntry,
    SubscribeRequestFilterSlots,
    SubscribeRequestFilterTransactions,
} from "@triton-one/yellowstone-grpc";
import { SubscribeRequestPing } from "@triton-one/yellowstone-grpc/dist/grpc/geyser";
import { LAMPORTS_PER_SOL, PublicKey, VersionedTransactionResponse } from "@solana/web3.js";
import bs58 from 'bs58';

import { NATIVE_MINT, TOKEN_2022_PROGRAM_ID } from "@solana/spl-token";
import { connection, payer } from "./config";
// import { raydium } from ".";
import { program } from "@project-serum/anchor/dist/cjs/native/system";
import { RAYDIUM_CPMM_FEE_ID, RAYDIUM_LAUNCHLAB_ID } from "./constant";

interface SubscribeRequest {
    accounts: { [key: string]: SubscribeRequestFilterAccounts };
    slots: { [key: string]: SubscribeRequestFilterSlots };
    transactions: { [key: string]: SubscribeRequestFilterTransactions };
    transactionsStatus: { [key: string]: SubscribeRequestFilterTransactions };
    blocks: { [key: string]: SubscribeRequestFilterBlocks };
    blocksMeta: { [key: string]: SubscribeRequestFilterBlocksMeta };
    entry: { [key: string]: SubscribeRequestFilterEntry };
    commitment?: CommitmentLevel | undefined;
    accountsDataSlice: SubscribeRequestAccountsDataSlice[];
    ping?: SubscribeRequestPing | undefined;
}

const RAYDIUM_CPMM_FEE_PUBLICKEY = "DNXgeM9EiiaAbaWvwjHj9fQQLAX5ZsfHyvmYUNRAdNC8";
const RAYDIUM_CPMM_PROGRAM_ID = "CPMMoo8L3F4NbTegBCKVNunggL7H1ZpdTHKxQB5qKP1C";
const RAYDIUM_LAB_PUBLICKEY = "LanMV9sAd7wArD4vJFi2qDdfnVhFxYSUg6eADduJ3uj";

async function handleStream(client: Client, args: SubscribeRequest) {
    // Subscribe for events
    const stream = await client.subscribe();

    // Create `error` / `end` handler
    const streamClosed = new Promise<void>((resolve, reject) => {
        stream.on("error", (error) => {
            console.log("ERROR", error);
            reject(error);
            stream.end();
        });
        stream.on("end", () => {
            resolve();
        });
        stream.on("close", () => {
            resolve();
        });
    });

    // Handle updates
    stream.on("data", async (data) => {

        if (data?.transaction) {

            console.log(`[shyft grpc], data: ${Date.now()}`);
            return;
            // let method = 3;
            // if (method == 1) {
            //     console.time('[METHOD 1] getPoolKeys');
            //     const signature = decodeTransact(data?.transaction.transaction.signature);
            //     console.log('===================== signature: ', signature);
            //     const transaction = data.transaction.transaction.transaction;
            //     const meta = data.transaction.transaction.meta;
            //     const postTokenBalances = meta.postTokenBalances;
            //     const mint = postTokenBalances[0].mint;
            //     const tokenProgramId = postTokenBalances[0].programId;
            //     console.log('===================== tokenProgramId: ', tokenProgramId);
            //     if (tokenProgramId === "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb") { // for token2022
            //         const accountKeys = transaction.message.accountKeys.map((item: any) => decodeTransact(item));
            //         console.log('===================== accountKeys: ', accountKeys);
            //         const poolId = accountKeys[2];
            //         const data = await raydium.cpmm.getPoolInfoFromRpc(poolId);
            //         const poolInfo = data.poolInfo;
            //         const poolKeys = data.poolKeys;
            //         const rpcData = data.rpcData;
            //         console.log('===================== rpcData: ', rpcData);
            //     }
            //     console.timeEnd('[METHOD 1] getPoolKeys');

            // } else if (method == 2) {
            //     console.time('[METHOD2 getPoolKeys]');
            //     const transaction = data.transaction.transaction.transaction;
            //     const meta = data.transaction.transaction.meta;
            //     const signature = decodeTransact(data?.transaction.transaction.signature);
            //     const postTokenBalances = meta.postTokenBalances;
            //     const mint = postTokenBalances[0].mint;
            //     const tokenProgramId = postTokenBalances[0].programId;
            //     if (tokenProgramId === "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb") {
            //         console.log('============== signature = ', signature);
            //         const parseData = await connection.getParsedTransaction(signature, { commitment: "confirmed", maxSupportedTransactionVersion: 0 });
            //         // console.log('============== parse data: ', parseData);
            //         const instructions = parseData?.transaction.message.instructions;
            //         // console.log('============== instructions:', instructions);
            //         const addLiquidityInstruction = instructions?.filter((instruction: any) => {
            //             if (instruction.programId.toBase58() === "CPMMoo8L3F4NbTegBCKVNunggL7H1ZpdTHKxQB5qKP1C")
            //                 return true;
            //             else
            //                 return false;
            //         });
            //         // console.log('============== addLiquidityInstruction:', addLiquidityInstruction);

            //         if (addLiquidityInstruction) {
            //             const accounts = (addLiquidityInstruction[0] as any).accounts;
            //             console.log('============= accounts: ', accounts);
            //             const ammConfig = accounts[1];
            //             const authority = accounts[2];
            //             const poolId = accounts[3];
            //             const token0 = accounts[4];
            //             const token1 = accounts[5];
            //             const token0Vault = accounts[10];
            //             const token1Vault = accounts[11];
            //             const observeState = accounts[13];
            //         }

            //     }
            //     console.timeEnd('[METHOD2 getPoolKeys]');
            // } else if (method == 3) {
            //     console.time('[METHOD 3] getPoolKeys');
            //     const transaction = data.transaction.transaction.transaction;
            //     const meta = data.transaction.transaction.meta;
            //     const postTokenBalances = meta.postTokenBalances;
            //     const mint = postTokenBalances[0].mint;
            //     const tokenProgramId = postTokenBalances[0].programId;
            //     // console.log('===================== tokenProgramId: ', tokenProgramId);
            //     if (tokenProgramId === "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb") {
            //         const signature = decodeTransact(data?.transaction.transaction.signature);
            //         console.log('===================== signature: ', signature);
            //         const accountKeys = transaction.message.accountKeys.map((item: any) => decodeTransact(item));
            //         console.log('===================== accountKeys: ', accountKeys);
            //         let ammConfig: PublicKey;
            //         const authority = new PublicKey("GpMZbSM2GgvTKHJirzeGfMFoaZ8UR2X7F4v8vHTvxFbL");
            //         const poolId = new PublicKey(accountKeys[2]);
            //         const token = new PublicKey(mint);
            //         const solVault = new PublicKey(accountKeys[6]);
            //         const tokenVault = new PublicKey(accountKeys[7]);
            //         const feeId = new PublicKey("DNXgeM9EiiaAbaWvwjHj9fQQLAX5ZsfHyvmYUNRAdNC8");
            //         const observeId = new PublicKey(accountKeys[8]);

            //     }
            //     console.timeEnd('[METHOD 3] getPoolKeys');
            // }
        }
    });

    // Send subscribe request
    await new Promise<void>((resolve, reject) => {
        stream.write(args, (err: any) => {
            if (err === null || err === undefined) {
                resolve();
            } else {
                reject(err);
            }
        });
    }).catch((reason) => {
        console.error(reason);
        throw reason;
    });

    await streamClosed;
}

async function subscribeCommand(client: Client, args: SubscribeRequest) {
    while (true) {
        try {
            await handleStream(client, args);
        } catch (error) {
            console.error("Stream error, restarting in 1 second...", error);
            await new Promise((resolve) => setTimeout(resolve, 1000));
        }
    }
}

export const sniperByShyft = () => {
    const client = new Client(
        'https://grpc.ams.shyft.to',
        '58f71223-39bd-42cc-be06-9d15642ee336',
        undefined,
    );
    const req: SubscribeRequest = {
        accounts: {},
        slots: {},
        transactions: {
            raydiumLiquidityPoolV4: {
                vote: false,
                failed: false,
                signature: undefined,
                accountInclude: [],
                accountExclude: [RAYDIUM_LAUNCHLAB_ID],
                // accountRequired: [RAYDIUM_CPMM_PROGRAM_ID, token],
                accountRequired: [RAYDIUM_CPMM_PROGRAM_ID, RAYDIUM_CPMM_FEE_ID]
            },
        },
        transactionsStatus: {},
        entry: {},
        blocks: {},
        blocksMeta: {},
        accountsDataSlice: [],
        ping: undefined,
        commitment: CommitmentLevel.PROCESSED,
    };

    subscribeCommand(client, req);
}

function decodeTransact(data: any) {
    const output = bs58.encode(Buffer.from(data, 'base64'))
    return output;
}