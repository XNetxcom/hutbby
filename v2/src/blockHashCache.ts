import { Connection, BlockhashWithExpiryBlockHeight } from "@solana/web3.js";

export class BlockHashCache {
    private cache: BlockhashWithExpiryBlockHeight | null = null;
    private refreshing = false;
    private lastRefresh = 0;
    private interval: NodeJS.Timeout | null = null;
    
    constructor(private connection: Connection) {
        this.startRefresh();
    }
    
    private startRefresh() {
        // Refresh simple sin suscripciones problemáticas
        this.interval = setInterval(async () => {
            if (!this.refreshing) {
                this.refreshing = true;
                try {
                    this.cache = await this.connection.getLatestBlockhash('processed');
                    this.lastRefresh = Date.now();
                } catch (e) {
                    // Silenciar errores para no spam logs
                }
                this.refreshing = false;
            }
        }, 300); // Refresh cada 300ms para ser menos agresivo
    }
    
    getFresh(): BlockhashWithExpiryBlockHeight | null {
        // Si el cache es muy viejo, retornar null para forzar fresh fetch
        if (this.cache && (Date.now() - this.lastRefresh) < 500) {
            return this.cache;
        }
        return null;
    }
    
    async getFreshAsync(): Promise<BlockhashWithExpiryBlockHeight> {
        // Si tenemos cache reciente, usarlo
        if (this.cache && (Date.now() - this.lastRefresh) < 500) {
            return this.cache;
        }
        // Si no, obtener uno fresco
        return await this.connection.getLatestBlockhash('processed');
    }
    
    destroy() {
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
        }
    }
} 