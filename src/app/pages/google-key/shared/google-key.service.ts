import { Injectable } from '@angular/core';
import {DomainManagementModel} from './google-key.model';
import {environment} from '../../../../environments/environment';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {Constant} from '../../../core/Constant';
import {ApiReturnModel} from '../../../shared/models/global.model';
import { AuthService } from '../../../core/services/auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class GoogleKeyService {
  //auth
  apiUrl = environment.backEndApiURL;
  token: string;
  
  sampleData: DomainManagementModel = {
    id: "abcd",
    area_name : "TP Hồ Chí Minh",
    area_code : "012_014",
    key_auth : "AIzaSyBsyZLWJLZ4KxD3U9WJPVmj7qsCnboT-IU",
    status : 1,
    date_created : null,
    last_updated: null,
    limit_req : 1000,
    limit_domain: "gis.vnptit.vn"
  }

  listDomains: DomainManagementModel[] = [this.sampleData];

  constructor( private http: HttpClient, public authService: AuthService ) {
    this.token = this.authService.getWithExpiry("token");
    if (!this.token) {
      this.authService.redirectToLoginPage();
    }
  }

  getAllDomains() {
    return this.listDomains;
  }

  getDomainDetail(id: string) {
    return this.sampleData;
  }
}
