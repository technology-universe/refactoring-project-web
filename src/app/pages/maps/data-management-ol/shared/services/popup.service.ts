import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PopupService {
  private popupStatesSubject = new BehaviorSubject<{ [key: string]: boolean }>({});
  popupStates$ = this.popupStatesSubject.asObservable();

  openPopup(popupName: string): void {
    const current = this.popupStatesSubject.value;
    this.popupStatesSubject.next({
      ...current,
      [popupName]: true
    });
  }

  closePopup(popupName: string): void {
    const current = this.popupStatesSubject.value;
    this.popupStatesSubject.next({
      ...current,
      [popupName]: false
    });
  }

  isPopupOpen(popupName: string): boolean {
    return !!this.popupStatesSubject.value[popupName];
  }

  reset(): void {
    debugger
    const current = this.popupStatesSubject.value;
    const resetStates: { [key: string]: boolean } = {};
  
    Object.keys(current).forEach(popupName => {
      resetStates[popupName] = false; // Tắt tất cả popup
    });
  
    this.popupStatesSubject.next(resetStates);
  }  
}
