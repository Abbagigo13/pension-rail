/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_RPC_URL?: string;
  readonly VITE_NETWORK_PASSPHRASE?: string;
  readonly VITE_TOKEN_CONTRACT_ID?: string;
  readonly VITE_VAULT_CONTRACT_ID?: string;
  readonly VITE_ROUTER_CONTRACT_ID?: string;
  readonly VITE_FAUCET_CONTRACT_ID?: string;
  readonly VITE_REFLECTOR_ORACLE_ID?: string;
  readonly VITE_READ_SOURCE?: string;
  readonly VITE_DEMO_WORKER?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
