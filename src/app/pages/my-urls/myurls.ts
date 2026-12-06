import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { ShortUrlService } from '../../services/shortUrl.service';
import { EMPTY_PAGE, toPageNumber } from '../../services/models';
import { Pagination } from '../../components/pagination/pagination';

@Component({
  selector: 'app-my-urls',
  templateUrl: './myurls.html',
  imports: [DatePipe, Pagination],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MyUrls {
  private readonly shortUrlService = inject(ShortUrlService);

  /** Bound from the `page` query param via `withComponentInputBinding()`. */
  readonly page = input<string>();

  private readonly shortUrls = rxResource({
    params: () => toPageNumber(this.page()),
    stream: ({ params }) => this.shortUrlService.getMyShortUrls(params),
    defaultValue: EMPTY_PAGE,
  });
  protected readonly shortUrlsPage = computed(() =>
    this.shortUrls.error() ? EMPTY_PAGE : this.shortUrls.value(),
  );

  /** Selection resets whenever a new page of data is loaded. */
  private readonly selectedIds = linkedSignal({
    source: this.shortUrlsPage,
    computation: () => new Set<number>(),
  });

  protected readonly hasSelectedUrls = computed(() => this.selectedIds().size > 0);
  protected readonly allSelected = computed(() => {
    const data = this.shortUrlsPage().data;
    return data.length > 0 && this.selectedIds().size === data.length;
  });

  protected getShortUrlString(shortKey: string): string {
    return this.shortUrlService.getShortUrlString(shortKey);
  }

  protected isSelected(id: number): boolean {
    return this.selectedIds().has(id);
  }

  protected toggleSelection(id: number): void {
    this.selectedIds.update((ids) => {
      const next = new Set(ids);
      if (!next.delete(id)) {
        next.add(id);
      }
      return next;
    });
  }

  protected toggleSelectAll(): void {
    this.selectedIds.set(
      this.allSelected() ? new Set() : new Set(this.shortUrlsPage().data.map((url) => url.id)),
    );
  }

  protected deleteSelectedUrls(): void {
    const ids = [...this.selectedIds()];
    if (ids.length === 0) {
      return;
    }
    const message = `Are you sure you want to delete ${ids.length} selected URL${ids.length > 1 ? 's' : ''}?`;
    if (!confirm(message)) {
      return;
    }
    this.shortUrlService.deleteShortUrls(ids).subscribe({
      next: () => this.shortUrls.reload(),
      error: (error: unknown) => console.error('Error deleting URLs:', error),
    });
  }
}
