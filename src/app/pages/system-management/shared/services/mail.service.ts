import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { Constant } from '@core/constant/api-system/Constant';
import { MailModel, MailSystemProtocolModel, ChangePasswordMailModel, UpdateMailModel, CreateMailModel } from '../models/mail.model';

@Injectable({
  providedIn: 'root'
})
export class MailService {
  systemApiUrl = environment.SYSTEM_API_URL;
  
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

  constructor(private http: HttpClient) { }
  
  getListMails(searchKey: string){
    const url = this.systemApiUrl.concat(Constant.SM_MAIL_GET_LIST).replace("{searchKey}", searchKey);
    return this.http.get(url);
  }

  getListPagingMails(page: number, sort: string, sortBy:string, searchKey: string){
    const url = this.systemApiUrl.concat(Constant.SM_MAIL_LIST_PAGING)
                                .replace("{page}", "" + page)
                                .replace("{sort}", sort)
                                .replace("{sortBy}", sortBy)
                                .replace("{searchKey}", searchKey);
    return this.http.get(url);
  }

  getMailDetail(id: string){
   const url = this.systemApiUrl.concat(Constant.SM_MAIL_DETAIL).replace("{id}", id);
    return this.http.get(url);
  }

  activateMail(id: string){
    const url = this.systemApiUrl.concat(Constant.SM_MAIL_ACTIVATE).replace("{id}", id);
    return this.http.get(url);
  }

  changePasswordMail(id: string, data: ChangePasswordMailModel){
    const url = this.systemApiUrl.concat(Constant.SM_MAIL_UPDATE).replace("{id}", id);
    return this.http.put(url, data);
  }

  updateMail(id: string, data: UpdateMailModel){
    const url = this.systemApiUrl.concat(Constant.SM_MAIL_UPDATE).replace("{id}", id);
    return this.http.put(url, data);
  }

  createMail(data: CreateMailModel){
    const url = this.systemApiUrl.concat(Constant.SM_MAIL_CREATE);
    return this.http.post(url, data);
  }

  deleteMail(id: string){
    const url = this.systemApiUrl.concat(Constant.SM_MAIL_DELETE).replace("{id}", id);
    return this.http.delete(url);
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
