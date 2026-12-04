import { inject, Injectable } from '@angular/core';
import { DepositAddressService } from '../services/deposit-address.service';
import { SaveUserDepositAddressRequest } from '../type/deposit-management.type';

@Injectable({
  providedIn: 'root',
})
export class DepositAdressFacade {
  private depositAdressService = inject(DepositAddressService);

  getUsers(page: number, size: number, keyword?: string, assigned?: boolean) {
    return this.depositAdressService.getUsers(page, size, keyword, assigned);
  }

  saveUserAddress(userId: number, request: SaveUserDepositAddressRequest) {
    return this.depositAdressService.saveUserAddress(userId, request);
  }
}
