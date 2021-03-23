import { Injectable } from '@angular/core';
import { Email } from '../models/email.model'
@Injectable({
  providedIn: 'root'
})
export class MailService {
  sample:Email = {
    id: "1",
    systemEmail: "meme",
    email:"go@gmail.com",
    method: "get",
    lastUpdate: "20/10/2020",
    port: 4200
  }
  listMail = []
  constructor() { 
    for(let i = 0; i < 1000; i++){
      this.listMail.push({
        id: `${i}`,
        systemEmail: "meme" + i,
        email:"go@gmail.com",
        method: "GET",
        lastUpdate: "20/10/2020",
        port: 4200
      })
    }
  }

  getListMail() {
    return this.listMail
  }
  getMailDetail(id: string) {
    let result = this.listMail[parseInt(id)]
    result["createDate"] = "01/01/1900"
    return result
  }
}
