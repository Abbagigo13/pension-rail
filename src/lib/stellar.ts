import {
  Account,
  Address,
  BASE_FEE,
  Contract,
  Networks,
  TransactionBuilder,
  nativeToScVal,
  rpc,
  scValToNative,
  xdr,
} from '@stellar/stellar-sdk';
import { StellarWalletsKit, Networks as KitNetworks } from '@creit.tech/stellar-wallets-kit';
import { AlbedoModule } from '@creit.tech/stellar-wallets-kit/modules/albedo';
import { VarialModule } from '@creit.tech/stellar-wallets-kit/modules/varial';
import { xBullModule } from '@creit.tech/stellar-wallets-kit/modules/xbull';
import { LobstrModule } from '@creit.tech/stellar-wallets-kit/modules/lobstr';
import { RabetModule } from '@creit.tech/stellar-wallets-kit/modules/rabet';
import { sanitizeSymbol } from './symbol';

const env = import.meta.env;

export const STELLAR_CONFIG = {
  rpcUrl: env.VITE_RPC_URL || 'https://soroban-testnet.stellar.org',
  networkPassphrase: env.VITE_NETWORK_PASSPHRASE || Networks.TESTNET,
  tokenId:
    env.VITE_TOKEN_CONTRACT_ID || 'CBMFAEK6K2TXCVQFUF7DPVCV7LBJGFID2NFQZPXARNBFNJG3H2BHYKD4',
  vaultId:
    env.VITE_VAULT_CONTRACT_ID || 'CABKGIPASSPL5GJMZ2IWI7JV6WVUGYRKQMYC4UG2FCEKVSJSSZYNE5HS',
  routerId:
    env.VITE_ROUTER_CONTRACT_ID || 'CBINZESNBQE4L6VYGH5AG2JLBIJTSPK3FS273WBDP6R2PK2PNZBZU35H',
  faucetId:
    env.VITE_FAUCET_CONTRACT_ID || 'CARXETAROEZLQZJABPGW7GFHADTZFOVY44VJT2GUUYHKBL5MCMD6EWXF',
  reflectorId:
    env.VITE_REFLECTOR_ORACLE_ID || 'CCSSOHTBL3LEWUCBBEB5NJFC2OKFRC74OWEIJIZLRJBGAAU4VMU5NV4W',
  readSource:
    env.VITE_READ_SOURCE || 'GCVDCCVVILNXUBQXFFHLJQF5BTLO5WLILQBAOZUL67TR7PFE3II62ZIG',
  demoWorker:
    env.VITE_DEMO_WORKER || 'GCVDCCVVILNXUBQXFFHLJQF5BTLO5WLILQBAOZUL67TR7PFE3II62ZIG',
  explorerBase: 'https://stellar.expert/explorer/testnet/tx/',
} as const;

/** 1 prUSD = 10^7 units; 1 USD cent = 10^5 units. */
const UNITS_PER_CENT = 100_000n;

export interface ChainWorkerState {
  address: string;
  balance: number; // USD cents
  contributed: number; // USD cents
  matched: number; // USD cents
  penaltyPool: number; // USD cents
  rateBps: number;
  unlockAt: number; // epoch ms; 0 = unset
  tokenBalance: number; // USD cents
}

export interface TxResult {
  hash: string;
  explorerUrl: string;
  pending?: boolean;
}

export interface FiatRate {
  currency: string;
  /** Units of this currency per 1 USD (e.g. EUR ≈ 0.934). */
  rate: number;
  /** USD per 1 unit of this currency (oracle quote). */
  price: number;
  decimals: number;
  updatedAt: number; // epoch ms
  source: 'reflector';
}

const MAX_FX_AGE_SECONDS = 6 * 60 * 60;

const server = new rpc.Server(STELLAR_CONFIG.rpcUrl);

let kitInitialized = false;
let readAccountPromise: Promise<Account> | null = null;
let oracleDecimalsPromise: Promise<number> | null = null;

function initKit() {
  if (kitInitialized) return;
  StellarWalletsKit.init({
    modules: [
      new AlbedoModule(),
      new VarialModule(),
      new xBullModule(),
      new LobstrModule(),
      new RabetModule(),
    ],
    network: KitNetworks.TESTNET,
  });
  kitInitialized = true;
}

export async function connectWallet(): Promise<string> {
  initKit();
  const { address } = await StellarWalletsKit.authModal();
  return address;
}

export async function disconnectWallet(): Promise<void> {
  try {
    await StellarWalletsKit.disconnect();
  } catch {
    // Wallet may not expose disconnect; local state is cleared by the store.
  }
}

async function getReadAccount(): Promise<Account> {
  if (!readAccountPromise) {
    readAccountPromise = server
      .getAccount(STELLAR_CONFIG.readSource)
      .catch(() => new Account(STELLAR_CONFIG.readSource, '0'));
  }
  return readAccountPromise;
}

function asBigInt(value: unknown): bigint {
  if (typeof value === 'bigint') return value;
  if (typeof value === 'number') return BigInt(Math.trunc(value));
  if (typeof value === 'string') return BigInt(value);
  throw new Error('Unexpected numeric value from contract.');
}

function asNumber(value: unknown): number {
  return Number(asBigInt(value));
}

function toCents(units: unknown): number {
  return Number(asBigInt(units) / UNITS_PER_CENT);
}

function fromCents(cents: number): bigint {
  return BigInt(Math.max(0, Math.round(cents))) * UNITS_PER_CENT;
}

function addressArg(address: string): xdr.ScVal {
  return new Address(address).toScVal();
}

function i128Arg(units: bigint): xdr.ScVal {
  return nativeToScVal(units, { type: 'i128' });
}

function u32Arg(value: number): xdr.ScVal {
  return nativeToScVal(Math.round(value), { type: 'u32' });
}

function u64Arg(value: bigint): xdr.ScVal {
  return nativeToScVal(value, { type: 'u64' });
}

function symbolArg(value: string): xdr.ScVal {
  return nativeToScVal(sanitizeSymbol(value), { type: 'symbol' });
}

async function simulateRead(contractId: string, fn: string, args: xdr.ScVal[]): Promise<unknown> {
  const account = await getReadAccount();
  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: STELLAR_CONFIG.networkPassphrase,
  })
    .addOperation(new Contract(contractId).call(fn, ...args))
    .setTimeout(30)
    .build();

  const sim = await server.simulateTransaction(tx);
  if (rpc.Api.isSimulationError(sim)) {
    throw new Error(sim.error || `Simulation failed for ${fn}`);
  }
  if (!sim.result) {
    throw new Error(`No result returned for ${fn}`);
  }
  return scValToNative(sim.result.retval);
}

async function invokeContract(
  contractId: string,
  fn: string,
  args: xdr.ScVal[],
  address: string,
): Promise<TxResult> {
  initKit();
  const account = await server.getAccount(address);
  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: STELLAR_CONFIG.networkPassphrase,
  })
    .addOperation(new Contract(contractId).call(fn, ...args))
    .setTimeout(60)
    .build();

  const prepared = await server.prepareTransaction(tx);
  const { signedTxXdr } = await StellarWalletsKit.signTransaction(prepared.toXDR(), {
    networkPassphrase: STELLAR_CONFIG.networkPassphrase,
    address,
  });
  const signed = TransactionBuilder.fromXDR(signedTxXdr, STELLAR_CONFIG.networkPassphrase);
  const sent = await server.sendTransaction(signed);
  if (sent.status === 'ERROR') {
    throw new Error('Transaction rejected by the network.');
  }

  const hash = sent.hash;
  const explorerUrl = `${STELLAR_CONFIG.explorerBase}${hash}`;

  for (let attempt = 0; attempt < 30; attempt += 1) {
    const result = await server.getTransaction(hash);
    if (result.status === rpc.Api.GetTransactionStatus.SUCCESS) {
      return { hash, explorerUrl };
    }
    if (result.status === rpc.Api.GetTransactionStatus.FAILED) {
      throw new Error(`Transaction failed on-chain: ${hash}`);
    }
    await new Promise((resolve) => setTimeout(resolve, 1500));
  }

  return { hash, explorerUrl, pending: true };
}

export async function getWorkerState(address: string): Promise<ChainWorkerState> {
  const [balance, contributed, matched, rateBps, unlockAtSec, penaltyPool, tokenBalance] =
    await Promise.all([
      simulateRead(STELLAR_CONFIG.vaultId, 'balance', [addressArg(address)]),
      simulateRead(STELLAR_CONFIG.vaultId, 'contributed', [addressArg(address)]),
      simulateRead(STELLAR_CONFIG.vaultId, 'matched', [addressArg(address)]),
      simulateRead(STELLAR_CONFIG.vaultId, 'rate', [addressArg(address)]),
      simulateRead(STELLAR_CONFIG.vaultId, 'unlock_at', [addressArg(address)]),
      simulateRead(STELLAR_CONFIG.vaultId, 'penalty_pool', []),
      simulateRead(STELLAR_CONFIG.tokenId, 'balance', [addressArg(address)]),
    ]);

  return {
    address,
    balance: toCents(balance),
    contributed: toCents(contributed),
    matched: toCents(matched),
    penaltyPool: toCents(penaltyPool),
    rateBps: asNumber(rateBps),
    unlockAt: asNumber(unlockAtSec) * 1000,
    tokenBalance: toCents(tokenBalance),
  };
}

async function getOracleDecimals(): Promise<number> {
  if (!oracleDecimalsPromise) {
    oracleDecimalsPromise = simulateRead(STELLAR_CONFIG.reflectorId, 'decimals', [])
      .then((value) => asNumber(value))
      .catch((error) => {
        oracleDecimalsPromise = null;
        throw error;
      });
  }
  return oracleDecimalsPromise;
}

export async function getFiatRate(currency: string): Promise<FiatRate | null> {
  const code = currency.trim().toUpperCase();
  if (code === 'USD') {
    return {
      currency: 'USD',
      rate: 1,
      price: 1,
      decimals: 0,
      updatedAt: Date.now(),
      source: 'reflector',
    };
  }

  try {
    const decimals = await getOracleDecimals();
    const asset = xdr.ScVal.scvVec([
      xdr.ScVal.scvSymbol('Other'),
      xdr.ScVal.scvSymbol(code),
    ]);
    const result = await simulateRead(STELLAR_CONFIG.reflectorId, 'lastprice', [asset]);
    if (!result || typeof result !== 'object') return null;

    const data = result as { price?: unknown; timestamp?: unknown };
    if (data.price === undefined || data.timestamp === undefined) return null;

    const price = asBigInt(data.price);
    const timestamp = asNumber(data.timestamp);
    if (price <= 0n) return null;

    const nowSeconds = Math.floor(Date.now() / 1000);
    if (nowSeconds - timestamp > MAX_FX_AGE_SECONDS) return null;

    const usdPerUnit = Number(price) / 10 ** decimals;
    if (!Number.isFinite(usdPerUnit) || usdPerUnit <= 0) return null;

    return {
      currency: code,
      rate: 1 / usdPerUnit,
      price: usdPerUnit,
      decimals,
      updatedAt: timestamp * 1000,
      source: 'reflector',
    };
  } catch {
    return null;
  }
}

export async function getQuote(
  worker: string,
  amountCents: number,
): Promise<{ wallet: number; pension: number }> {
  const result = await simulateRead(STELLAR_CONFIG.routerId, 'quote', [
    addressArg(worker),
    i128Arg(fromCents(amountCents)),
  ]);
  if (!Array.isArray(result) || result.length < 2) {
    throw new Error('Unexpected quote response.');
  }
  return { wallet: toCents(result[0]), pension: toCents(result[1]) };
}

export async function payIncome(
  payer: string,
  worker: string,
  amountCents: number,
  source: string,
): Promise<TxResult> {
  return invokeContract(
    STELLAR_CONFIG.routerId,
    'pay',
    [addressArg(payer), addressArg(worker), i128Arg(fromCents(amountCents)), symbolArg(source)],
    payer,
  );
}

export async function matchFunds(
  from: string,
  worker: string,
  amountCents: number,
  source: string,
): Promise<TxResult> {
  return invokeContract(
    STELLAR_CONFIG.vaultId,
    'match_funds',
    [addressArg(from), addressArg(worker), i128Arg(fromCents(amountCents)), symbolArg(source)],
    from,
  );
}

export async function withdrawFromVault(
  worker: string,
  amountCents: number,
  emergency: boolean,
): Promise<TxResult> {
  return invokeContract(
    STELLAR_CONFIG.vaultId,
    emergency ? 'emergency_withdraw' : 'withdraw',
    [addressArg(worker), i128Arg(fromCents(amountCents))],
    worker,
  );
}

export async function setWorkerRate(worker: string, ratePct: number): Promise<TxResult> {
  return invokeContract(
    STELLAR_CONFIG.vaultId,
    'set_rate',
    [addressArg(worker), u32Arg(ratePct * 100)],
    worker,
  );
}

export async function setWorkerUnlock(worker: string, unlockAtMs: number): Promise<TxResult> {
  const unlockSeconds = BigInt(Math.floor(unlockAtMs / 1000));
  return invokeContract(
    STELLAR_CONFIG.vaultId,
    'set_unlock',
    [addressArg(worker), u64Arg(unlockSeconds)],
    worker,
  );
}

export async function claimFaucet(recipient: string): Promise<TxResult> {
  return invokeContract(STELLAR_CONFIG.faucetId, 'claim', [addressArg(recipient)], recipient);
}
