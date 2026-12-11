import { inject, Injectable } from '@angular/core';
import { ProjectRepository } from '../../domain/repositories/project.repository';
import {
  GetProjectProductivityQuery,
  ProjectProductivityReport,
} from '../../domain/models/Productivity.model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class GetProjectProductivityUseCase {
  private readonly repository = inject(ProjectRepository);

  execute(
    projectId: string,
    query?: GetProjectProductivityQuery,
  ): Observable<ProjectProductivityReport> {
    return this.repository.getProjectProductivity(projectId, query);
  }
}
