import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AdminWorkspaceDetail } from '../../domain/models/admin.model';
import { AdminRepository } from '../../domain/repositories/admin.repository';

@Injectable({ providedIn: 'root' })
export class GetAdminWorkspaceDetailUseCase {
  private readonly adminRepository = inject(AdminRepository);

  execute(workspaceId: string): Observable<AdminWorkspaceDetail> {
    return this.adminRepository.getWorkspaceDetail(workspaceId);
  }
}
