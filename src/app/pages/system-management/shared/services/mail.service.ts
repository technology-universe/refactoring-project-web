import { Injectable } from '@angular/core';
import { Email } from '../models/email.model'
@Injectable({
  providedIn: 'root'
})
export class MailService {
  sample:Email = {
    systemEmail: "meme",
    email:"go@gmail.com",
    method: "get",
    date: "20/10/2020",
    port: 4200
  }
  listMail = []
  constructor() { 
    for(let i = 0; i < 1000; i++){
      this.listMail.push(this.sample)
    }
  }

  getListMail() {
    return this.listMail
  }
  getMailDetail() {
    return {}
  }
}
