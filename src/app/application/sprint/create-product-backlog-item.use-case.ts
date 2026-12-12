import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CardSummary } from '../../domain/models/board-detail.model';
import { CreateProductBacklogItemRequest } from '../../domain/models/sprint.model';
import { SprintRepository } from '../../domain/repositories/sprint.repository';

@Injectable({ providedIn: 'root' })
export class CreateProductBacklogItemUseCase {
  private readonly sprintRepository = inject(SprintRepository);

  execute(request: CreateProductBacklogItemRequest): Observable<CardSummary> {
    return this.sprintRepository.createProductBacklogItem(request);
  }
}
