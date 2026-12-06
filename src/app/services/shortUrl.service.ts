import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { CreateShortUrlRequest, PagedResult, ShortUrl } from './models';

@Injectable({ providedIn: 'root' })
export class ShortUrlService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = environment.apiBaseUrl;

  getShortUrlString(shortKey: string): string {
    return `${this.apiBaseUrl}/s/${shortKey}`;
  }

  getPublicShortUrls(pageNo: number): Observable<PagedResult<ShortUrl>> {
    return this.getPage('/api/short-urls', pageNo);
  }

  getMyShortUrls(pageNo: number): Observable<PagedResult<ShortUrl>> {
    return this.getPage('/api/my-urls', pageNo);
  }

  getAllShortUrls(pageNo: number): Observable<PagedResult<ShortUrl>> {
    return this.getPage('/api/admin/short-urls', pageNo);
  }

  createShortUrl(request: CreateShortUrlRequest): Observable<ShortUrl> {
    return this.http.post<ShortUrl>(`${this.apiBaseUrl}/api/short-urls`, request);
  }

  deleteShortUrls(ids: number[]): Observable<void> {
    return this.http.delete<void>(`${this.apiBaseUrl}/api/short-urls`, { body: { ids } });
  }

  private getPage(path: string, pageNo: number): Observable<PagedResult<ShortUrl>> {
    return this.http.get<PagedResult<ShortUrl>>(`${this.apiBaseUrl}${path}`, {
      params: { page: pageNo },
    });
  }
}
