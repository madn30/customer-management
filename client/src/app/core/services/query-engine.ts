import { Signal, WritableSignal, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, Params, Router } from '@angular/router';
import { BehaviorSubject, EMPTY, Observable, catchError, combineLatest, switchMap, tap } from 'rxjs';

export interface QueryEngine<Query, Result> {
  query: Signal<Query>;
  result: Signal<Result | undefined>;
  error: WritableSignal<unknown>;
  set(queryParams: Params, replaceUrl?: boolean): void;
  reload(): void;
}

export function queryEngine<Query, Result>(
  parse: (params: ParamMap) => Query,
  load: (query: Query) => Observable<Result>,
): QueryEngine<Query, Result> {
  const router = inject(Router);
  const route = inject(ActivatedRoute);
  const reloads = new BehaviorSubject<void>(undefined);
  const query = signal(parse(route.snapshot.queryParamMap));
  const result = signal<Result | undefined>(undefined);
  const error = signal<unknown>(undefined);

  combineLatest([route.queryParamMap, reloads])
    .pipe(
      switchMap(([params]) => {
        query.set(parse(params));
        return load(query()).pipe(
          tap((value) => {
            result.set(value);
            error.set(undefined);
          }),
          catchError((failure: unknown) => {
            error.set(failure);
            return EMPTY;
          }),
        );
      }),
      takeUntilDestroyed(),
    )
    .subscribe();

  return {
    query,
    result,
    error,
    set: (queryParams, replaceUrl = false) =>
      void router.navigate([], { queryParams, queryParamsHandling: 'merge', replaceUrl }),
    reload: () => reloads.next(),
  };
}
