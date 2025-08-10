import { AccountMeta, Connection, Keypair, LAMPORTS_PER_SOL, PublicKey, sendAndConfirmTransaction, SystemProgram, Transaction, TransactionInstruction, TransactionMessage, VersionedTransaction } from "@solana/web3.js";
import BN from "bn.js";
import { struct, bool, u64, Layout } from "@coral-xyz/borsh";
import { payer } from "./config";
import { AccountLayout, createAssociatedTokenAccountInstruction, createSyncNativeInstruction, getAccount, getAssociatedTokenAddress, NATIVE_MINT, TOKEN_PROGRAM_ID } from "@solana/spl-token";
import { jito_executeAndConfirm } from "./jito";

const anchorDataBuf = {
    initialize: [175, 175, 109, 31, 13, 152, 155, 237],
    deposit: [242, 35, 198, 137, 82, 225, 242, 182],
    withdraw: [183, 18, 70, 156, 148, 109, 161, 34],
    swapBaseInput: [143, 190, 90, 218, 196, 30, 51, 222],
    swapBaseOutput: [55, 217, 98, 86, 163, 74, 180, 173],
    lockCpLiquidity: [216, 157, 29, 78, 38, 51, 31, 26],
    collectCpFee: [8, 30, 51, 199, 209, 184, 247, 133],
};

export function makeSwapCpmmBaseInInstruction(
    programId: PublicKey,
    payer: PublicKey,
    authority: PublicKey,
    configId: PublicKey,
    poolId: PublicKey,
    userInputAccount: PublicKey,
    userOutputAccount: PublicKey,
    inputVault: PublicKey,
    outputVault: PublicKey,
    inputTokenProgram: PublicKey,
    outputTokenProgram: PublicKey,
    inputMint: PublicKey,
    outputMint: PublicKey,
    observationId: PublicKey,

    amountIn: BN,
    amounOutMin: BN,
): TransactionInstruction {
    const dataLayout = struct([u64("amountIn"), u64("amounOutMin")]);

    const keys: Array<AccountMeta> = [
        { pubkey: payer, isSigner: true, isWritable: false },
        { pubkey: authority, isSigner: false, isWritable: false },
        { pubkey: configId, isSigner: false, isWritable: false },
        { pubkey: poolId, isSigner: false, isWritable: true },
        { pubkey: userInputAccount, isSigner: false, isWritable: true },
        { pubkey: userOutputAccount, isSigner: false, isWritable: true },
        { pubkey: inputVault, isSigner: false, isWritable: true },
        { pubkey: outputVault, isSigner: false, isWritable: true },
        { pubkey: inputTokenProgram, isSigner: false, isWritable: false },
        { pubkey: outputTokenProgram, isSigner: false, isWritable: false },
        { pubkey: inputMint, isSigner: false, isWritable: false },
        { pubkey: outputMint, isSigner: false, isWritable: false },
        { pubkey: observationId, isSigner: false, isWritable: true },
    ];

    const data = Buffer.alloc(dataLayout.span);
    dataLayout.encode(
        {
            amountIn,
            amounOutMin,
        },
        data,
    );

    return new TransactionInstruction({
        keys,
        programId,
        data: Buffer.from([...anchorDataBuf.swapBaseInput, ...data]),
    });
}

export const wrapSol = async (connection: Connection, wallet: Keypair, amount: number) => {

    const associatedTokenAddress = await getAssociatedTokenAddress(
        NATIVE_MINT,
        wallet.publicKey
    );

    let wrapTransaction = new Transaction();
    try {
        await getAccount(connection, associatedTokenAddress);
    } catch (e) {
        wrapTransaction.add(
            createAssociatedTokenAccountInstruction(
                wallet.publicKey,
                associatedTokenAddress,
                wallet.publicKey,
                NATIVE_MINT
            )
        );
    }

    wrapTransaction.add(
        SystemProgram.transfer({
            fromPubkey: wallet.publicKey,
            toPubkey: associatedTokenAddress,
            lamports: amount * LAMPORTS_PER_SOL,
        }),
        createSyncNativeInstruction(associatedTokenAddress)
    )

    await sendAndConfirmTransaction(connection, wrapTransaction, [wallet]);
    console.log('wrapSol success');
    return associatedTokenAddress;
}

export const createTokenAccount = async (connection: Connection, mint: PublicKey, payer: Keypair) => {
    const associatedTokenAddress = await getAssociatedTokenAddress(mint, payer.publicKey, false);
    try {
        await getAccount(connection, associatedTokenAddress);
    } catch (e) {
        const latestBlockHash = await connection.getLatestBlockhash();
        let messageV0 = new TransactionMessage({
            payerKey: payer.publicKey,
            recentBlockhash: latestBlockHash.blockhash,
            instructions: [createAssociatedTokenAccountInstruction(
                payer.publicKey,
                associatedTokenAddress,
                payer.publicKey,
                mint
            )],
        }).compileToV0Message();
        const versionedTx = new VersionedTransaction(messageV0);
        versionedTx.sign([payer]);
        const result = await jito_executeAndConfirm(connection, versionedTx, payer, latestBlockHash, 100000);
        if (result.confirmed) {
            console.log('createTokenAccount OK');
        }
    }
    return associatedTokenAddress;
}

export async function getWalletTokens(connection: Connection, wallet: PublicKey) {
    try {
        const tokenAccounts = await connection.getTokenAccountsByOwner(
            wallet,
            { programId: TOKEN_PROGRAM_ID }
        );
        const tokens = tokenAccounts.value.map((ta: any) => {
            const accountData = AccountLayout.decode(ta.account.data);
            return {
                mint: accountData.mint.toBase58(),
                amount: Number(accountData.amount),
            };
        });
        return tokens;
    } catch (error) {
        console.error("getWalletTokens error" + error);
        return [];
    }
}

export const buy = async (connection: Connection) => {

    const programId: PublicKey = new PublicKey("CPMMoo8L3F4NbTegBCKVNunggL7H1ZpdTHKxQB5qKP1C");
    const payerkey: PublicKey = payer.publicKey;
    const authority: PublicKey = new PublicKey("GpMZbSM2GgvTKHJirzeGfMFoaZ8UR2X7F4v8vHTvxFbL");
    const configId: PublicKey = new PublicKey("2fGXL8uhqxJ4tpgtosHZXT4zcQap6j62z3bMDxdkMvy5");
    const poolId: PublicKey = new PublicKey("2KLCRNJ8ZsWbeMKYHimjDqb2MRpHmyTDYHvZ4bEURYSC");
    const userInputAccount: PublicKey = new PublicKey("4XyXpT6wppRArzwf3W5J89iEP5rqW1XAuyYjvnUSYPEi");
    const userOutputAccount: PublicKey = new PublicKey("2ACUxEyKPbGqqZaL1dtHqLqCFj9dhhURox7yqYFrCg3U");
    const inputVault: PublicKey = new PublicKey("HR4qSBdHoxua6RhZ55yoGyCkPVg2VrGw2k4mZGBb4Tee");
    const outputVault: PublicKey = new PublicKey("HPxbkAWij41Kbf9uJaUSLNk1PKQgGipCWq2o2xYXZdum");
    const inputTokenProgram: PublicKey = new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA");
    const outputTokenProgram: PublicKey = new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA");
    const inputMint: PublicKey = new PublicKey("So11111111111111111111111111111111111111112");
    const outputMint: PublicKey = new PublicKey("2TGpkYkea5u2iDUriL4nMBZPs5MEaFNW3eCzoh7h6vKN");
    const observationId: PublicKey = new PublicKey("96G4jEhR71h7rLSNLZj4L4Wxm1mWVWPXAThD3JiRZkqJ");

    const amountIn: BN = new BN(1000);
    const amounOutMin: BN = new BN(1);

    const instruction = makeSwapCpmmBaseInInstruction(
        programId,
        payerkey,
        authority,
        configId,
        poolId,
        userInputAccount,
        userOutputAccount,
        inputVault,
        outputVault,
        inputTokenProgram,
        outputTokenProgram,
        inputMint,
        outputMint,
        observationId,
        amountIn,
        amounOutMin);

    console.log('instruction: ', instruction);

    const latestBlockHash = await connection.getLatestBlockhash();
    let messageV0 = new TransactionMessage({
        payerKey: payer.publicKey,
        recentBlockhash: latestBlockHash.blockhash,
        instructions: [instruction],
    }).compileToV0Message();
    const versionedTx = new VersionedTransaction(messageV0);
    versionedTx.sign([payer]);
    const simResult = await connection.simulateTransaction(versionedTx);
    console.log('simResult: ', simResult);
    const result = await jito_executeAndConfirm(connection, versionedTx, payer, latestBlockHash, 100000);
    if (result.confirmed) {
        console.log('createWSOLAccount OK');
    }
}

export const sell = async (connection: Connection) => {

    const programId: PublicKey = new PublicKey("CPMMoo8L3F4NbTegBCKVNunggL7H1ZpdTHKxQB5qKP1C");
    const payerkey: PublicKey = payer.publicKey;
    const authority: PublicKey = new PublicKey("GpMZbSM2GgvTKHJirzeGfMFoaZ8UR2X7F4v8vHTvxFbL");
    const configId: PublicKey = new PublicKey("2fGXL8uhqxJ4tpgtosHZXT4zcQap6j62z3bMDxdkMvy5");
    const poolId: PublicKey = new PublicKey("2KLCRNJ8ZsWbeMKYHimjDqb2MRpHmyTDYHvZ4bEURYSC");
    const userInputAccount: PublicKey = new PublicKey("2ACUxEyKPbGqqZaL1dtHqLqCFj9dhhURox7yqYFrCg3U"); // token account
    const userOutputAccount: PublicKey = new PublicKey("4XyXpT6wppRArzwf3W5J89iEP5rqW1XAuyYjvnUSYPEi"); // wsol account
    const inputVault: PublicKey = new PublicKey("HPxbkAWij41Kbf9uJaUSLNk1PKQgGipCWq2o2xYXZdum");
    const outputVault: PublicKey = new PublicKey("HR4qSBdHoxua6RhZ55yoGyCkPVg2VrGw2k4mZGBb4Tee");
    const inputTokenProgram: PublicKey = new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA");
    const outputTokenProgram: PublicKey = new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA");
    const inputMint: PublicKey = new PublicKey("2TGpkYkea5u2iDUriL4nMBZPs5MEaFNW3eCzoh7h6vKN");
    const outputMint: PublicKey = new PublicKey("So11111111111111111111111111111111111111112");
    const observationId: PublicKey = new PublicKey("96G4jEhR71h7rLSNLZj4L4Wxm1mWVWPXAThD3JiRZkqJ");

    const amountIn: BN = new BN(610);
    const amounOutMin: BN = new BN(0);

    const instruction = makeSwapCpmmBaseInInstruction(
        programId,
        payerkey,
        authority,
        configId,
        poolId,
        userInputAccount,
        userOutputAccount,
        inputVault,
        outputVault,
        inputTokenProgram,
        outputTokenProgram,
        inputMint,
        outputMint,
        observationId,
        amountIn,
        amounOutMin);

    console.log('instruction: ', instruction);

    const latestBlockHash = await connection.getLatestBlockhash();
    let messageV0 = new TransactionMessage({
        payerKey: payer.publicKey,
        recentBlockhash: latestBlockHash.blockhash,
        instructions: [instruction],
    }).compileToV0Message();
    const versionedTx = new VersionedTransaction(messageV0);
    versionedTx.sign([payer]);
    const simResult = await connection.simulateTransaction(versionedTx);
    console.log('simResult: ', simResult);
    const result = await jito_executeAndConfirm(connection, versionedTx, payer, latestBlockHash, 100000);
    if (result.confirmed) {
        console.log('createWSOLAccount OK');
    }
}

