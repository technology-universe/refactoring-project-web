import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-system/Constant';
import { CacheAll } from '@core/lib/cache';
import { MailModel, MailSystemProtocolModel } from '../models/mail.model';

@Injectable({
  providedIn: 'root'
})
export class MailService {
  //auth
  systemApiUrl = environment.SYSTEM_API_URL;
  token: string;
  
  sampleMail: MailModel = {
    address: "", 
    host: "", 
    port: 0, 
    updatedAt: "", 
    status: 0, 
    statusUpdAt: "", 
    id: "", 
    createdAt: ""
  }

  systemMailProtocol: MailSystemProtocolModel[] = [
    {
      id: "smtp",
      name: "SMTP"
    },{
      id: "pop",
      name: "POP"
    },{
      id: "imap",
      name: "IMAP"
    }
  ];

  constructor(private http: HttpClient) { 
    this.token = CacheAll.getCookie("token");
  }
  //////////////////////////////////////
  getListMails(){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.SM_MAIL_GET_LIST);
    return this.http.get(url, {headers: headers});
  }

  getMailDetail(id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.SM_MAIL_DETAIL).replace("{id}", id);
    return this.http.get(url, {headers: headers});
  }

  activateMail(id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.SM_MAIL_ACTIVATE).replace("{id}", id);
    return this.http.get(url, {headers: headers});
  }

  checkMailProtocol(host: string){
    if (host.includes('smtp.')) return 'SMTP';
    else if (host.includes('pop.')) return 'POP';
    else if (host.includes('imap.')) return 'IMAP';
    else return 'non';
  }

  renameHost(host: string){
    let newHost = host.replace('smtp.','').replace('pop.','').replace('imap.','');
    return newHost;
  }
}
