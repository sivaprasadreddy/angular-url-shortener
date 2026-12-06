import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ShortUrlService } from '../../services/shortUrl.service';
import { AuthService } from '../../services/auth.service';
import { EMPTY_PAGE, toPageNumber } from '../../services/models';
import { Pagination } from '../../components/pagination/pagination';

const URL_PATTERN = /^(?:http(s)?:\/\/)?[\w.-]+(?:\.[\w.-]+)+[\w\-._~:\/?#[\]@!$&'()*+,;=]+$/;

@Component({
  selector: 'app-home',
  templateUrl: './home.html',
  imports: [DatePipe, ReactiveFormsModule, Pagination],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  private readonly shortUrlService = inject(ShortUrlService);
  private readonly fb = inject(NonNullableFormBuilder);

  /** Bound from the `page` query param via `withComponentInputBinding()`. */
  readonly page = input<string>();

  protected readonly isLoggedIn = inject(AuthService).isLoggedIn;

  private readonly shortUrls = rxResource({
    params: () => toPageNumber(this.page()),
    stream: ({ params }) => this.shortUrlService.getPublicShortUrls(params),
    defaultValue: EMPTY_PAGE,
  });
  protected readonly shortUrlsPage = computed(() =>
    this.shortUrls.error() ? EMPTY_PAGE : this.shortUrls.value(),
  );

  protected readonly createShortUrlForm = this.fb.group({
    originalUrl: ['', [Validators.required, Validators.pattern(URL_PATTERN)]],
    isPrivate: false,
    expirationInDays: this.fb.control<number | null>(null, [
      Validators.min(1),
      Validators.max(365),
    ]),
  });

  protected getShortUrlString(shortKey: string): string {
    return this.shortUrlService.getShortUrlString(shortKey);
  }

  protected createShortUrl(): void {
    if (this.createShortUrlForm.invalid) {
      return;
    }
    const { originalUrl, isPrivate, expirationInDays } = this.createShortUrlForm.getRawValue();
    this.shortUrlService
      .createShortUrl({
        originalUrl,
        isPrivate,
        expirationInDays: expirationInDays ?? 0,
      })
      .subscribe(() => {
        this.createShortUrlForm.reset();
        this.shortUrls.reload();
      });
  }
}
