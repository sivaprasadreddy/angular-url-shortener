import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PagedResult, ShortUrl } from '../../services/models';

@Component({
  selector: 'app-pagination',
  templateUrl: './pagination.html',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Pagination {
  readonly paginationUrl = input('/home');
  readonly shortUrlPagedResult = input.required<PagedResult<ShortUrl>>();
}
