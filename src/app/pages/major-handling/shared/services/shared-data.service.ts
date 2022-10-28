import { Injectable } from '@angular/core';
import { Subject } from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class SharedFormDataDataService {
  private infoGeneral$ = new Subject();
  private infoPersonal$ = new Subject();

  getInfoGeneralData() {
    return this.infoGeneral$;
  }

  updateInfoGeneralData(data: any) {
    this.infoGeneral$.next(data);
  }

  getInfoPersonalData() {
    return this.infoPersonal$;
  }

  updateInfoPersonalData(data: any) {
    this.infoPersonal$.next(data);
  }
}
