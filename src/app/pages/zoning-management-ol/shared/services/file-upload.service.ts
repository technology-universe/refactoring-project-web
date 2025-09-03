import { Injectable } from '@angular/core';
import {environment} from '@env/environment';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {Constant} from '@core/constant/api-system/Constant';
import { CacheAll } from '@core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { CookieService } from 'ngx-cookie-service';

@Injectable({
  providedIn: 'root'
})
export class FileUploadService {
  systemApiUrl = environment.SYSTEM_API_URL;
  //auth
  token: string;
  userId: string;

  constructor( private http: HttpClient, private _cookieService: CookieService) {
    this.token = this._cookieService.get(CacheConst.USER_TOKEN);
    this.userId = this._cookieService.get(CacheConst.USER_ID)
  }

  getExtension(code:string){
    const url = this.systemApiUrl.concat(Constant.GET_TYPE_FILE)
    .replace('{code}', code);
    return this.http.get(url);
  }
  
  uploadFile(file: any, fileTypeCode: string){
    const formData = new FormData();
    formData.append('Files', file);
    formData.append('FileType', fileTypeCode);

    const url = this.systemApiUrl.concat(Constant.UPLOAD_NEW);
    return this.http.post(url, formData);
  }
}
