import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AdminRepository } from '../../domain/repositories/admin.repository';

@Injectable({ providedIn: 'root' })
export class TransferWorkspaceOwnerUseCase {
  private readonly adminRepository = inject(AdminRepository);

  execute(workspaceId: string, newOwnerId: string): Observable<boolean> {
    return this.adminRepository.transferWorkspaceOwner(workspaceId, newOwnerId);
  }
}
