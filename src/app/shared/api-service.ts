import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { IGenreResponse } from '../models/igenre';
import { IMovieByName } from '../models/imovie-by-name';
import { IMovieDetails } from '../models/imovie-details';
import { ImoviePagination } from '../models/imovie-pagination';
import { IMovieRecommendations } from '../models/imovie-recommendations';
import { IVideoResponse } from '../models/ivideo';
import { LanguageService } from './language.service';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private _api = inject(HttpClient);
  private _langSvc = inject(LanguageService);
  private key = environment.tmdbApiKey;
  private _baseUrl = environment.tmdbBaseUrl;

  private buildParams(extra: Record<string, string | number>, lang?: string): HttpParams {
    let params = new HttpParams()
      .set('api_key', this.key)
      .set('language', lang || this._langSvc.getCurrentLanguage());

    for (const [k, v] of Object.entries(extra)) {
      params = params.set(k, String(v));
    }
    return params;
  }

  getNowPlayingMovies(page: number = 1, lang?: string): Observable<ImoviePagination> {
    const params = this.buildParams({ page }, lang);
    return this._api.get<ImoviePagination>(`${this._baseUrl}/movie/now_playing`, { params });
  }


  getMovieById(id: number, lang?: string): Observable<IMovieDetails> {
    const params = this.buildParams({}, lang);
    return this._api.get<IMovieDetails>(`${this._baseUrl}/movie/${id}`, { params });
  }

  getMovieByName(name: string, page: number = 1, lang?: string): Observable<IMovieByName> {
    const params = this.buildParams({ query: name, page }, lang);
    return this._api.get<IMovieByName>(`${this._baseUrl}/search/movie`, { params });
  }

  getMovieRecommendation(id: number, lang?: string): Observable<IMovieRecommendations> {
    const params = this.buildParams({}, lang);
    return this._api.get<IMovieRecommendations>(`${this._baseUrl}/movie/${id}/recommendations`, {
      params,
    });
  }

  getMovieVideos(id: number, lang?: string): Observable<IVideoResponse> {
    const params = this.buildParams({}, lang);
    return this._api.get<IVideoResponse>(`${this._baseUrl}/movie/${id}/videos`, { params });
  }


  getGenres(lang?: string): Observable<IGenreResponse> {
    const params = this.buildParams({}, lang);
    return this._api.get<IGenreResponse>(`${this._baseUrl}/genre/movie/list`, { params });
  }

  getDiscoverMovies(
    page: number = 1,
    sortBy: string = 'popularity.desc',
    genreIds?: number[],
    minRating?: number,
    lang?: string
  ): Observable<ImoviePagination> {
    const extra: Record<string, string | number> = {
      page,
      sort_by: sortBy,
    };

    if (genreIds && genreIds.length > 0) {
      extra['with_genres'] = genreIds.join(',');
    }

    if (minRating !== undefined && minRating > 0) {
      extra['vote_average.gte'] = minRating;
    }

    const params = this.buildParams(extra, lang);
    return this._api.get<ImoviePagination>(`${this._baseUrl}/discover/movie`, { params });
  }
}
