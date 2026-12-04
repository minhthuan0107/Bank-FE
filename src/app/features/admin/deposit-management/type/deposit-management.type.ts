import { AssignedDepositAddress, CryptoNetwork, Stablecoin } from '../../../wallet/types/wallet.type';

/** Body of PUT admin/deposit-addresses/users/{userId}: creates or replaces the address. */
export interface SaveUserDepositAddressRequest {
  currency: Stablecoin;
  network: CryptoNetwork;
  address: string;
}

export interface UserDepositAddressResponse {
  user_id: number;
  username: string;
  email: string;
  status: string | null;
  /** Null until an admin enters an address for this user. */
  deposit_address: AssignedDepositAddress | null;
}

export interface UserDepositAddressPageResponse {
  items: UserDepositAddressResponse[];
  page: number;
  size: number;
  total_size: number;
  has_next: boolean;
}

export interface CreateDepositSettingsRequest {
  currency: Stablecoin;
  fee_percent: number;
  min_amount: number;
  max_amount?: number;
}

export interface DepositSettingsResponse {
  id: number;
  currency: Stablecoin;
  fee_percent: number;
  min_amount: number;
  max_amount: number | null;
  status: string;
}
