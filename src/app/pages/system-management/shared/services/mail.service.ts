import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-system/Constant';
import { CacheAll } from '@core/lib/cache';
import { MailModel, MailSystemProtocolModel, ChangePasswordMailModel, UpdateMailModel, CreateMailModel } from '../models/mail.model';
import { CacheConst } from '@app/core/constant/AnyConstant';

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
      id: "pop3",
      name: "POP3"
    },{
      id: "imap",
      name: "IMAP"
    }
  ];

  constructor(private http: HttpClient) { 
    this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
  }
  //////////////////////////////////////
  getListMails(searchKey: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.SM_MAIL_GET_LIST).replace("{searchKey}", searchKey);
    return this.http.get(url, {headers: headers});
  }

  getListPagingMails(page: number, sort: string, sortBy:string, searchKey: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.SM_MAIL_LIST_PAGING)
                                .replace("{page}", "" + page)
                                .replace("{sort}", sort)
                                .replace("{sortBy}", sortBy)
                                .replace("{searchKey}", searchKey);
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

  changePasswordMail(id: string, data: ChangePasswordMailModel){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.SM_MAIL_UPDATE).replace("{id}", id);
    return this.http.put(url, data, {headers: headers});
  }

  updateMail(id: string, data: UpdateMailModel){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.SM_MAIL_UPDATE).replace("{id}", id);
    return this.http.put(url, data, {headers: headers});
  }

  createMail(data: CreateMailModel){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.SM_MAIL_CREATE);
    return this.http.post(url, data, {headers: headers});
  }

  deleteMail(id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.SM_MAIL_DELETE).replace("{id}", id);
    return this.http.delete(url, {headers: headers});
  }

  //check and replace data
  checkMailProtocol(host: string){
    if (host.includes('smtp.')) return 'SMTP';
    else if (host.includes('pop.')) return 'POP';
    else if (host.includes('pop3.')) return 'POP3';
    else if (host.includes('imap.')) return 'IMAP';
    else return 'non';
  }

  renameProtocol(host: string){
    if (host.includes('smtp.')) return 'smtp';
    else if (host.includes('pop.')) return 'pop';
    else if (host.includes('pop3.')) return 'pop3';
    else if (host.includes('imap.')) return 'imap';
    else return '';
  }

  renameHost(host: string){
    let newHost = host.replace('smtp.','').replace('pop.','').replace('pop3.','').replace('imap.','');
    return newHost;
  }
}
