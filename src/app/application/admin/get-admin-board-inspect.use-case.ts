import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AdminBoardInspect } from '../../domain/models/admin.model';
import { AdminRepository } from '../../domain/repositories/admin.repository';

@Injectable({ providedIn: 'root' })
export class GetAdminBoardInspectUseCase {
  private readonly adminRepository = inject(AdminRepository);

  execute(boardId: string): Observable<AdminBoardInspect> {
    return this.adminRepository.inspectBoard(boardId);
  }
}
