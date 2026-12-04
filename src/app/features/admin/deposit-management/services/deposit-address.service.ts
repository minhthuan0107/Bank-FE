import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '../../../../core/auth/auth.request';
import { BaseApiService } from '../../../../core/http/base-api.service';
import {
  SaveUserDepositAddressRequest,
  UserDepositAddressPageResponse,
  UserDepositAddressResponse,
} from '../type/deposit-management.type';

@Injectable({
  providedIn: 'root',
})
export class DepositAddressService extends BaseApiService {
  protected override resource = 'admin/deposit-addresses';

  /** page starts at 0. assigned filters users with or without an address. */
  getUsers(
    page: number,
    size: number,
    keyword?: string,
    assigned?: boolean,
  ): Observable<ApiResponse<UserDepositAddressPageResponse>> {
    return this.get('/users', this.buildPageParams(page, size, { keyword, assigned }));
  }

  saveUserAddress(
    userId: number,
    request: SaveUserDepositAddressRequest,
  ): Observable<ApiResponse<UserDepositAddressResponse>> {
    return this.put(`/users/${userId}`, request);
  }
}
