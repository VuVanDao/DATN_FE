import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AdminUpdateWorkspaceRequest, AdminWorkspaceItem } from '../../domain/models/admin.model';
import { AdminRepository } from '../../domain/repositories/admin.repository';

@Injectable({ providedIn: 'root' })
export class AdminUpdateWorkspaceUseCase {
  private readonly adminRepository = inject(AdminRepository);

  execute(workspaceId: string, request: AdminUpdateWorkspaceRequest): Observable<AdminWorkspaceItem> {
    return this.adminRepository.updateWorkspace(workspaceId, request);
  }
}
