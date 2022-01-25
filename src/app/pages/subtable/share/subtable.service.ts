import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { BusiProcConstant } from '@app/core/constant/api-main/BusiProcConstant';
import { LayerConstant } from '@app/core/constant/api-main/Layer_Constant';
import { CacheAll } from '@app/core/lib/cache';
import { environment } from '@env/environment';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
  providedIn: 'root'
})
export class SubtableService {
  token: string;

  constructor(private http: HttpClient,
      public translate: TranslateService,
  ) {
      this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
  }
  systemApiUrl = environment.SYSTEM_API_URL;
  mainApiUrl = environment.MAIN_API_URL;

  
  getList(searchKey: string) {
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_GET_ALL).replace("{searchKey}", searchKey).replace("{funcCode}", "FMITDA,FMITDE");
    return this.http.get(url);
  }
  public getListObjFieldsByCode(layerCode: string,layerSubCode:string) {    
    let url = this.systemApiUrl.concat(LayerConstant.LAYER_GET_FIELDS)
                              .replace("{layer_code}", layerCode)
                              .replace("{layer_subCode}", layerSubCode)
    
    return this.http.get(url);
  }
  getInfoLayerById(layer, id) {
    const url = `${this.mainApiUrl}${BusiProcConstant.GET_INFO_BY_BUSINESSCODE}`
      .replace('{code}', id)
      .replace('{layer}', layer);

    return this.http.get(url);
  }

}
