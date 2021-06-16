import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http'
import { LayerConstant } from '@core/constant/api-main/Layer_Constant';
import { CacheAll } from '@core/lib/cache';

@Injectable({
  providedIn: 'root'
})
export class SearchService {
  token: string;
  mainApiUrl = environment.MAIN_API_URL_LOCAL;

  constructor(private http: HttpClient) {
    this.token = CacheAll.getCookie("token");
  }

  public searchAll(layerCode: string, searchKey: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.mainApiUrl.concat(LayerConstant.LAYER_GET_LIST_DATA).replace("{layer_code}", layerCode).replace("{searchKey}", searchKey);
    return this.http.get(url, {headers: headers});
  }
  
  public searchListPaging(layerCode: string, page: number, sort: string, sortBy: string, searchKey: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = this.mainApiUrl.concat(LayerConstant.LAYER_GET_LIST_PAGING_DATA)
                                        .replace("{layer_code}", layerCode)
                                        .replace("{page}", "" + page)
                                        .replace("{sort}", sort)
                                        .replace("{sortBy}", sortBy)
                                        .replace("{searchKey}", searchKey);    
    return this.http.get(url, {headers: headers});
  }
}
