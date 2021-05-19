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

  //sidebar click button
  public onChangeAvatarSubject = new Subject<void>();
  onChangeAvatarSubjectEvent = this.onChangeAvatarSubject.asObservable();

  onChangeAvatar(){
    this.onChangeAvatarSubject.next();
  }
}
