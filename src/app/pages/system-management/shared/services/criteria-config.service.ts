import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { Constant } from '@core/constant/api-system/Constant';
import { ObjTypeModel, CreateObjTypeModel, UpdateObjTypeModel } from '../../shared/models/criteria-config.model';

@Injectable({
  providedIn: 'root'
})
export class CriteriaConfigService {
  //auth
  mainApiUrl = environment.MAIN_API_URL;
  itdApiUrl = environment.ITD_API_URL;
  itpApiUrl = environment.ITP_API_URL;
  catApiUrl = environment.CAT_API_URL;
  systemApiUrl = environment.SYSTEM_API_URL;
  reportApiUrl = environment.REPORT_API_URL;
  dynamicApiUrl = environment.DYNAMIC_API_URL;
  hostNameOrigin = environment.HOST_NAME_ORIGIN;

  sampleObjType: ObjTypeModel = {
    id: "", 
    name: "", 
    objClass: "", 
    code: "", 
    createdAt: ""
  }

  constructor(private http: HttpClient) { }

  getListObjTypeByCriteria(criteria: string, searchKey: string, sort: string, sortBy: string){    
    const url = this.catApiUrl.concat(Constant.OBJECT_TYPE_GET_LIST_BY_OBJ_CLASS)
                                .replace("{searchKey}", searchKey)
                                .replace("{sort}", sort)
                                .replace("{sortBy}", sortBy)
                                .replace("{objClass}", criteria);
    return this.http.get(url);
  }

  getListObjTypeByUrl(url: string, searchKey: string, sort: string, sortBy: string, objClassCode: string, objClassSubCode: string){
    url = url
    .replace(/\s/g, '')
    .replace("{MainApiURL}/", this.mainApiUrl)
    .replace("{ItdApiURL}/", this.itdApiUrl)
    .replace("{ItpApiURL}/", this.itpApiUrl)
    .replace("{CatApiURL}/", this.catApiUrl)
    .replace("{SystemApiURL}/", this.systemApiUrl)
    .replace("{ReportApiURL}/", this.reportApiUrl)
    .replace('{DynamicApiURL}/', this.dynamicApiUrl)
    .replace("{objClassCode}", objClassCode)
    .replace("{objClassSubCode}", objClassSubCode ?? "");
    if (url.indexOf("?") == -1)
    {
      url = url.concat("?searchKey=", searchKey).concat("&sortOrder=", sort).concat("&sortBy=", sortBy);
    }
    else
    {
      url = url.concat("&searchKey=", searchKey).concat("&sortOrder=", sort).concat("&sortBy=", sortBy);
    }    

    try {
      return this.http.get(new URL(url).href);
    } catch (error) {
      return this.http.get(new URL(this.hostNameOrigin + '/' + url).href);
    }
  }

  getListCriteriaByObjClass(objClass: string, objSubClass: string, searchKey: string, sort: string, sortBy: string){
    let url = this.reportApiUrl.concat(Constant.OBJECT_TYPE_GET_CRITERIA_BY_OBJ_CLASS)
                                .replace("{searchKey}", searchKey)
                                .replace("{sort}", sort)
                                .replace("{sortBy}", sortBy)
                                .replace("{objClass}", objClass);
    if (objSubClass) url = url.replace("{objSubClass}", objSubClass);
    else url = url.replace("&classSubCode={objSubClass}", "");
    return this.http.get(url);
  }

  getObjTypeDetail(id: string){
    const url = this.catApiUrl.concat(Constant.OBJECT_TYPE_DETAIL).replace("{id}", id);   
    return this.http.get(url);
  }

  createObjType(data: CreateObjTypeModel){
    const url = this.catApiUrl.concat(Constant.OBJECT_TYPE_CREATE);                    
    return this.http.post(url, data);
  }

  updateObjType(id: string, data: UpdateObjTypeModel){
    const url = this.catApiUrl.concat(Constant.OBJECT_TYPE_UPDATE).replace("{id}", id);                       
    return this.http.put(url, data);
  }

  deleteObjType(id: string){
    const url = this.catApiUrl.concat(Constant.OBJECT_TYPE_DELETE).replace("{id}", id);                            
    return this.http.delete(url);
  }
}
