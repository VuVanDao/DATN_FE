import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AdminWorkspaceItem } from '../../domain/models/admin.model';
import { AdminRepository } from '../../domain/repositories/admin.repository';

@Injectable({ providedIn: 'root' })
export class AdminRestoreWorkspaceUseCase {
  private readonly adminRepository = inject(AdminRepository);

  execute(workspaceId: string): Observable<AdminWorkspaceItem> {
    return this.adminRepository.restoreWorkspace(workspaceId);
  }
}
