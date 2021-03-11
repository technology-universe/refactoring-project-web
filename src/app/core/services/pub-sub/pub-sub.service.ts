import { Injectable } from '@angular/core';
import { Subject } from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class PubSubService {

  constructor() { }

  //sidebar click button
  public onSidebarClickSubject = new Subject<void>();
  onSidebarClickSubjectEvent = this.onSidebarClickSubject.asObservable();

  onSidebarClick(){
    this.onSidebarClickSubject.next();
  }
}
