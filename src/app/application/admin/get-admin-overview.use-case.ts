import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AdminOverview } from '../../domain/models/admin.model';
import { AdminRepository } from '../../domain/repositories/admin.repository';

@Injectable({ providedIn: 'root' })
export class GetAdminOverviewUseCase {
  private readonly adminRepository = inject(AdminRepository);

  execute(): Observable<AdminOverview> {
    return this.adminRepository.getOverview();
  }
}
