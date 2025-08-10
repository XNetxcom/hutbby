import { NATIVE_MINT } from "@solana/spl-token";
import { connection, init_config, payer, pk } from "./config";
import { Raydium, BN_1000 } from "@raydium-io/raydium-sdk-v2";
import { sniperByHelius, subscribe } from "./helius";
import { init_bot } from "./bot";
import { init_constant } from "./constant";
import { sniperByShyft } from "./shyft";

// export let raydium: Raydium;
// const initSdk = async () => {
//     raydium = await Raydium.load({
//         connection,
//         owner: payer
//     });
// }


const main = async () => {
    // await initSdk();
    await init_config();
    init_constant();
    init_bot();
    // getLatestBlockhash();
    sniperByHelius();
    // sniperByShyft();
}

main();