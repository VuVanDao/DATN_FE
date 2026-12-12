import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AdminWorkspaceItem, GetAdminWorkspacesParams } from '../../domain/models/admin.model';
import { AdminRepository } from '../../domain/repositories/admin.repository';
import { PagedResult } from '../../shared/models/paged-result.model';

@Injectable({ providedIn: 'root' })
export class GetAdminWorkspacesUseCase {
  private readonly adminRepository = inject(AdminRepository);

  execute(params: GetAdminWorkspacesParams): Observable<PagedResult<AdminWorkspaceItem>> {
    return this.adminRepository.getWorkspaces(params);
  }
}
