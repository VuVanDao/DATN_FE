import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AdminRepository } from '../../domain/repositories/admin.repository';

@Injectable({ providedIn: 'root' })
export class RevokeUserSessionsUseCase {
  private readonly adminRepository = inject(AdminRepository);

  execute(userId: string): Observable<number> {
    return this.adminRepository.revokeUserSessions(userId);
  }
}
