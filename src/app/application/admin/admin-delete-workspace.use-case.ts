import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AdminRepository } from '../../domain/repositories/admin.repository';

@Injectable({ providedIn: 'root' })
export class AdminDeleteWorkspaceUseCase {
  private readonly adminRepository = inject(AdminRepository);

  execute(workspaceId: string): Observable<boolean> {
    return this.adminRepository.deleteWorkspace(workspaceId);
  }
}
