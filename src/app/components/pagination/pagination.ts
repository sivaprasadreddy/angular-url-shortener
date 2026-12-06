import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PagedResult, ShortUrl } from '../../services/models';

@Component({
  selector: 'app-pagination',
  templateUrl: './pagination.html',
  imports: [RouterLink, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Pagination {
  readonly paginationUrl = input('/home');
  readonly shortUrlPagedResult = input.required<PagedResult<ShortUrl>>();
}
