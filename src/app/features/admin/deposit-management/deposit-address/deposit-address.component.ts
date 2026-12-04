import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination.component';
import { CryptoNetwork, Stablecoin } from '../../../wallet/types/wallet.type';
import { DepositAdressFacade } from '../facades/deposit-address.facade';
import { UserDepositAddressResponse } from '../type/deposit-management.type';

type AssignedFilter = '' | 'true' | 'false';

// The networks the backend accepts for each currency.
const NETWORKS: Record<string, CryptoNetwork[]> = {
  [Stablecoin.USDT]: [CryptoNetwork.TRC20, CryptoNetwork.BEP20],
  [Stablecoin.USDC]: [CryptoNetwork.BASE, CryptoNetwork.BEP20],
};

@Component({
  selector: 'app-deposit-address-component',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, PaginationComponent],
  templateUrl: './deposit-address.component.html',
})
export class DepositAddressComponent implements OnInit {
  private fb = inject(FormBuilder);
  private facade = inject(DepositAdressFacade);
  private toast = inject(ToastrService);

  readonly Stablecoin = Stablecoin;

  users = signal<UserDepositAddressResponse[]>([]);
  total = signal(0);
  loading = signal(true);
  saving = signal(false);

  page = 1;
  pageSize = 10;
  keyword = '';
  assigned: AssignedFilter = '';

  /** The user whose address is being entered or edited. */
  editing = signal<UserDepositAddressResponse | null>(null);

  form = this.fb.nonNullable.group({
    currency: [Stablecoin.USDT as Stablecoin, Validators.required],
    network: [CryptoNetwork.TRC20 as CryptoNetwork, Validators.required],
    address: ['', [Validators.required, Validators.maxLength(255)]],
  });

  get networks(): CryptoNetwork[] {
    return NETWORKS[this.form.controls.currency.value] ?? [];
  }

  ngOnInit() {
    this.form.controls.currency.valueChanges.subscribe(() => {
      if (!this.networks.includes(this.form.controls.network.value)) {
        this.form.controls.network.setValue(this.networks[0]);
      }
    });
    this.load();
  }

  load() {
    this.loading.set(true);
    const assigned = this.assigned === '' ? undefined : this.assigned === 'true';
    this.facade
      .getUsers(this.page - 1, this.pageSize, this.keyword.trim() || undefined, assigned)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (res) => {
          this.users.set(res.data.items);
          this.total.set(res.data.total_size);
        },
        error: (err) => this.toast.error(err?.error?.message || 'Unable to load users'),
      });
  }

  search() {
    this.page = 1;
    this.load();
  }

  onPageChange(page: number) {
    this.page = page;
    this.load();
  }

  onPageSizeChange(size: number) {
    this.pageSize = size;
    this.page = 1;
    this.load();
  }

  openEditor(user: UserDepositAddressResponse) {
    const current = user.deposit_address;
    this.form.reset({
      currency: current?.currency ?? Stablecoin.USDT,
      network: current?.network ?? CryptoNetwork.TRC20,
      address: current?.address ?? '',
    });
    this.editing.set(user);
  }

  closeEditor() {
    if (this.saving()) return;
    this.editing.set(null);
  }

  save() {
    const user = this.editing();
    const value = this.form.getRawValue();
    const address = value.address.trim();
    if (!user || this.form.invalid || !address || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.facade
      .saveUserAddress(user.user_id, { ...value, address })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (res) => {
          this.users.update((list) => list.map((item) => (item.user_id === user.user_id ? res.data : item)));
          this.toast.success(user.deposit_address ? 'Deposit address updated' : 'Deposit address added');
          this.editing.set(null);
        },
        error: (err) => this.toast.error(err?.error?.message || 'Unable to save the address'),
      });
  }

  copy(address: string) {
    navigator.clipboard.writeText(address);
    this.toast.success('Address copied');
  }
}
