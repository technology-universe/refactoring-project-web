import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class LoaderService {
  private _isLoading = new Subject<boolean>();
  isLoading$: Observable<boolean>;

  constructor() {
    this.isLoading$ = this._isLoading.pipe(
      debounceTime(300),
      distinctUntilChanged()
    );
  }

  show() {
    this._isLoading.next(true);
  }

  hide() {
    this._isLoading.next(false);
  }
}
