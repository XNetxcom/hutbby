import { bs58 } from "@project-serum/anchor/dist/cjs/utils/bytes";
import { NATIVE_MINT } from "@solana/spl-token";
import { Connection, Keypair, VersionedTransaction } from "@solana/web3.js";
import { jito_executeAndConfirm } from "./jito";
import { sleep } from "@raydium-io/raydium-sdk-v2";
import { removeToken, tokens } from "./helius";

const connection = new Connection("https://mainnet.helius-rpc.com/?api-key=990f5d2e-ec70-47d0-8629-d6bc1c8d4856");
export const test = async () => {
    tokens.push('sdf');
    tokens.push('111');
    tokens.push('444');
    console.log('tokens: ', tokens);
    removeToken('111');
    console.log('tokens: ', tokens);
}

test();