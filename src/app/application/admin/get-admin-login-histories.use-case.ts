import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  AdminLoginHistoryItem,
  GetAdminLoginHistoriesParams,
} from '../../domain/models/admin.model';
import { AdminRepository } from '../../domain/repositories/admin.repository';
import { PagedResult } from '../../shared/models/paged-result.model';

@Injectable({ providedIn: 'root' })
export class GetAdminLoginHistoriesUseCase {
  private readonly adminRepository = inject(AdminRepository);

  execute(params: GetAdminLoginHistoriesParams): Observable<PagedResult<AdminLoginHistoryItem>> {
    return this.adminRepository.getLoginHistories(params);
  }
}
