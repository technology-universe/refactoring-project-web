import { Injectable } from '@angular/core';
import { Email } from '../models/email.model';
import {Constant} from '@core/constant/api-system/Constant';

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
      let curMethod: string;
      switch(i%4){
        case 1: 
          curMethod = 'GET'
          break
        case 2:
          curMethod = 'POST'
          break
        case 3:
          curMethod = 'PUT'
          break
        default:
          curMethod = 'DELETE'
      }
      this.listMail.push({
        id: `${i}`,
        systemEmail: "meme" + i,
        email:"go@gmail.com",
        method: curMethod,
        lastUpdate: "20/10/2020",
        port: 4200
      })
    }
  }

  getListMail() {
    return this.listMail
  }
  getMailDetail(id: number) {
    let result = this.listMail[(id)]
    result["createDate"] = "01/01/1900"
    return result
  }
}
