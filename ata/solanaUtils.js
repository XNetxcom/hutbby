const { PublicKey, Keypair, Connection, sendAndConfirmTransaction, Transaction, clusterApiUrl } = require('@solana/web3.js');
const { getAssociatedTokenAddress, createAssociatedTokenAccountInstruction, getAccount } = require('@solana/spl-token');
const bs58 = require('bs58');
const TOKEN_2022_PROGRAM_ID = new PublicKey('TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb'); // User-confirmed ID

function initializeConnection() {
    return new Connection(clusterApiUrl('mainnet-beta'));
}

function loadKeypairFromPrivateKey(privateKeyB58) {
    if (!privateKeyB58) {
        throw new Error('Private key string is empty or undefined.');
    }
    if (typeof privateKeyB58 !== 'string') {
        throw new Error('Private key must be a string.');
    }

    try {
        if (!bs58.default || typeof bs58.default.decode !== 'function') {
            throw new Error('bs58.default.decode is not a function. Check bs58 library installation and version.');
        }
        const privateKeyBytes = bs58.default.decode(privateKeyB58);
        return Keypair.fromSecretKey(privateKeyBytes);
    } catch (error) {
        console.error('Error decoding private key or creating keypair:', error.message);
        if (error.message.includes('decode') || (error instanceof TypeError)) {
             throw new Error(`Failed to decode private key with bs58. Error: ${error.message}`);
        }
        throw new Error(`Invalid private key: ${error.message}`);
    }
}

async function getOrCreateAssociatedTokenAccount(connection, payerKeypair, tokenMintAddress) {
    const tokenMintPublicKey = new PublicKey(tokenMintAddress);
    const ataAddress = await getAssociatedTokenAddress(tokenMintPublicKey, payerKeypair.publicKey, false, TOKEN_2022_PROGRAM_ID);

    try {
        await getAccount(connection, ataAddress, 'confirmed', TOKEN_2022_PROGRAM_ID);
        return { address: ataAddress.toBase58(), signature: null, status: 'exists' };
    } catch (error) {
        if (error.name === 'TokenAccountNotFoundError' || (error.message && error.message.includes('Account not found')) || (error.message && error.message.includes('could not find account'))) {
            try {
                const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash();

                const transaction = new Transaction({
                    feePayer: payerKeypair.publicKey,
                    blockhash: blockhash,
                    lastValidBlockHeight: lastValidBlockHeight,
                }).add(
                    createAssociatedTokenAccountInstruction(
                        payerKeypair.publicKey, // payer
                        ataAddress,             // ata
                        payerKeypair.publicKey, // owner
                        tokenMintPublicKey,     // mint
                        TOKEN_2022_PROGRAM_ID   // token program id
                    )
                );

                const signature = await sendAndConfirmTransaction(connection, transaction, [payerKeypair]);
                return { address: ataAddress.toBase58(), signature, status: 'created' };
            } catch (creationError) {
                console.error('Failed to create ATA:', creationError);
                if (creationError.logs) {
                    console.error("Transaction Logs:", creationError.logs);
                }
                if (typeof creationError.getLogs === 'function') {
                     try {
                        const logs = await creationError.getLogs(connection);
                        console.error("Transaction Logs (from getLogs):", logs);
                     } catch (logError) {
                        console.error("Error fetching logs from SendTransactionError:", logError);
                     }
                }
                return { error: true, message: `Failed to create ATA: ${creationError.message}` };
            }
        } else {
            console.error('Error fetching ATA account info:', error);
            return { error: true, message: `Error fetching ATA info: ${error.message}` };
        }
    }
}

module.exports = {
    initializeConnection,
    loadKeypairFromPrivateKey,
    getOrCreateAssociatedTokenAccount
};