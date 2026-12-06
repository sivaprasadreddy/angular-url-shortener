import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { ShortUrlService } from '../../services/shortUrl.service';
import { EMPTY_PAGE, toPageNumber } from '../../services/models';
import { Pagination } from '../../components/pagination/pagination';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.html',
  imports: [DatePipe, Pagination],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Admin {
  private readonly shortUrlService = inject(ShortUrlService);

  /** Bound from the `page` query param via `withComponentInputBinding()`. */
  readonly page = input<string>();

  private readonly shortUrls = rxResource({
    params: () => toPageNumber(this.page()),
    stream: ({ params }) => this.shortUrlService.getAllShortUrls(params),
    defaultValue: EMPTY_PAGE,
  });
  protected readonly shortUrlsPage = computed(() =>
    this.shortUrls.error() ? EMPTY_PAGE : this.shortUrls.value(),
  );

  protected getShortUrlString(shortKey: string): string {
    return this.shortUrlService.getShortUrlString(shortKey);
  }
}
