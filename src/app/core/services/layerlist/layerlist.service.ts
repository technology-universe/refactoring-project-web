import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-system/Constant';
import { CacheAll } from '@core/lib/cache';
import { CacheConst } from '@core/constant/AnyConstant';
import { LayerListModel } from '@shared/models/layerlist.model';
import { LayerConstant } from '@core/constant/api-main/Layer_Constant';

@Injectable({
  providedIn: 'root'
})
export class LayerListService {
  //auth
  systemApiUrl = environment.SYSTEM_API_URL;
  mainApiUrl = environment.MAIN_API_URL_LOCAL;
  token: string;
  
  // sampleMail: MailModel = {
  //   address: "", 
  //   host: "", 
  //   port: 0, 
  //   updatedAt: "", 
  //   status: 0, 
  //   statusUpdAt: "", 
  //   id: "", 
  //   createdAt: ""
  // }

  constructor(private http: HttpClient) { 
    this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
  }
  //////////////////////////////////////
  getListPagingLayers(page: number, sort: string, sortBy:string, searchKey: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = this.systemApiUrl.concat(Constant.SM_USER_LIST_PAGING)
                                        .replace("{page}", "" + page)
                                        .replace("{sort}", sort)
                                        .replace("{sortBy}", sortBy)
                                        .replace("{searchKey}", searchKey);    
    //return this.http.get(url, {headers: headers});

    return [{
      id: "IndExplosivesEnt",
      name: "DN Sử dụng chất nổ công nghiệp",
      iconUrl: "assets/icon-layer/doanh_nghiep_vat_lieu_no_cn.svg",
      layerUrl: "/AllDataLayers1/FeatureServer/0"
    },{
      id: "PetrolStation",
      name: "Cửa hàng xăng dầu",
      iconUrl: "assets/icon-layer/tram_xang_dau.svg",
      layerUrl: "/AllDataLayers1/FeatureServer/1"
    },{
      id: "PetrolDepot",
      name: "Thương nhân phân phối xăng dầu/tổng kho",
      iconUrl: "assets/icon-layer/tram_xang_dau.svg",
      layerUrl: "/AllDataLayers1/FeatureServer/2"
    },{
      id: "Market",
      name: "Chợ",
      iconUrl: "assets/icon-layer/cho.svg",
      layerUrl: "/AllDataLayers1/FeatureServer/3"
    },{
      id: "Mall",
      name: "Trung tâm thương mại - siêu thị",
      iconUrl: "assets/icon-layer/trung_tam_thuong_main.svg",
      layerUrl: "/AllDataLayers1/FeatureServer/4"
    },{
      id: "Association",
      name: "Hội/Hiệp hội",
      iconUrl: "assets/icon-layer/hiep_hoi.svg",
      layerUrl: "/AllDataLayers1/FeatureServer/5"
    },{
      id: "IndustrialPark",
      name: "Khu công nghiệp",
      iconUrl: "assets/icon-layer/khu_cong_nghiep.svg",
      layerUrl: "/AllDataLayers1/FeatureServer/6"
    },{
      id: "IndustrialCluster",
      name: "Cụm công nghiệp",
      iconUrl: "assets/icon-layer/cum_cong_nghiep.svg",
      layerUrl: "/AllDataLayers1/FeatureServer/7"
    }] as LayerListModel[];
  }

  getListLayers(searchKey:string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.SM_USER_GET_LIST).replace("{searchKey}", searchKey);
    //return this.http.get(url, {headers: headers});
    return [{
      id: "IndExplosivesEnt",
      name: "DN Sử dụng chất nổ công nghiệp",
      iconUrl: "assets/icon-layer/doanh_nghiep_vat_lieu_no_cn.svg",
      layerUrl: "/AllDataLayers1/FeatureServer/0"
    },{
      id: "PetrolStation",
      name: "Cửa hàng xăng dầu",
      iconUrl: "assets/icon-layer/tram_xang_dau.svg",
      layerUrl: "/AllDataLayers1/FeatureServer/1"
    },{
      id: "PetrolDepot",
      name: "Thương nhân phân phối xăng dầu/tổng kho",
      iconUrl: "assets/icon-layer/tram_xang_dau.svg",
      layerUrl: "/AllDataLayers1/FeatureServer/2"
    },{
      id: "Market",
      name: "Chợ",
      iconUrl: "assets/icon-layer/cho.svg",
      layerUrl: "/AllDataLayers1/FeatureServer/3"
    },{
      id: "Mall",
      name: "Trung tâm thương mại - siêu thị",
      iconUrl: "assets/icon-layer/trung_tam_thuong_main.svg",
      layerUrl: "/AllDataLayers1/FeatureServer/4"
    },{
      id: "Association",
      name: "Hội/Hiệp hội",
      iconUrl: "assets/icon-layer/hiep_hoi.svg",
      layerUrl: "/AllDataLayers1/FeatureServer/5"
    },{
      id: "IndustrialPark",
      name: "Khu công nghiệp",
      iconUrl: "assets/icon-layer/khu_cong_nghiep.svg",
      layerUrl: "/AllDataLayers1/FeatureServer/6"
    },{
      id: "IndustrialCluster",
      name: "Cụm công nghiệp",
      iconUrl: "assets/icon-layer/cum_cong_nghiep.svg",
      layerUrl: "/AllDataLayers1/FeatureServer/7"
    }] as LayerListModel[];
  }

  getLayerAttributes(layerId: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.mainApiUrl.concat(LayerConstant.LAYER_GET_LIST_DATA).replace("{layer_id}", layerId).replace("{searchKey}", "");
    return this.http.get(url, {headers: headers});
  }
}
