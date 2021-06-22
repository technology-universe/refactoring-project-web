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

    return [
      //   {
      //   id: "IndExplosivesEnt",
      //   code: "IndExplosivesEnt",
      //   name: "DN Sử dụng chất nổ công nghiệp",
      //   iconUrl: "assets/icon-layer/doanh_nghiep_vat_lieu_no_cn.svg",
      //   layerUrl: "/AllDataLayers1/FeatureServer/0"
      // },
      {
        id: "d4b1f3d5-6c06-4463-ada0-08d92f05ec5a",
        code: "PetrolStation",
        subCode: "",
        name: "Cửa hàng xăng dầu",
        iconUrl: "assets/icon-layer/tram_xang_dau.svg",
        layerUrl: "/AllDataLayers1/FeatureServer/1",
        shapeType: "point"
      },
      // {
      //   id: "91249bb6-1a7a-497d-ada1-08d92f05ec5a",
      //   code: "PetrolDepot",
      //   name: "Thương nhân phân phối xăng dầu/tổng kho",
      //   iconUrl: "assets/icon-layer/tram_xang_dau.svg",
      //   layerUrl: "/AllDataLayers1/FeatureServer/2"
      // },
      {
        id: "5cbc5138-40ee-4432-ada4-08d92f05ec5a",
        code: "Market",
        name: "Chợ",
        subCode: "",
        iconUrl: "assets/icon-layer/cho.svg",
        layerUrl: "/AllDataLayers1/FeatureServer/3",
        shapeType: "point"
      },{
        id: "f08b97f4-e6f4-41ab-ad9f-08d92f05ec5a",
        code: "Mall",
        subCode: "TM",
        name: "Trung tâm thương mại - siêu thị",
        iconUrl: "assets/icon-layer/trung_tam_thuong_main.svg",
        layerUrl: "/AllDataLayers1/FeatureServer/4",
        shapeType: "point"
      },{
        id: "f08b97f4-e6f4-41ab-ad9f-08d92f05ec5a",
        code: "Mall",
        subCode: "ST",
        name: "Siêu thị",
        iconUrl: "assets/icon-layer/trung_tam_thuong_main.svg",
        layerUrl: "/AllDataLayers1/FeatureServer/4",
        shapeType: "point"
      },
      // {
      //   id: "Association",
      //   code: "Association",
      //   name: "Hội/Hiệp hội",
      //   iconUrl: "assets/icon-layer/hiep_hoi.svg",
      //   layerUrl: "/AllDataLayers1/FeatureServer/5"
      // },
      {
        id: "8dd7ff73-ac71-4d37-81aa-34f9f4b23061",
        code: "IndustrialPark",
        subCode: "",
        name: "Khu công nghiệp",
        iconUrl: "assets/icon-layer/khu_cong_nghiep.svg",
        layerUrl: "/AllDataLayers1/FeatureServer/6",
        shapeType: "polygon"
      },{
        id: "b8c50923-c595-450d-ada3-08d92f05ec5a",
        code: "IndustrialCluster",
        subCode: "",
        name: "Cụm công nghiệp",
        iconUrl: "assets/icon-layer/cum_cong_nghiep.svg",
        layerUrl: "/AllDataLayers1/FeatureServer/7",
        shapeType: "polygon"
      }] as LayerListModel[];
  }

  getListLayers(searchKey:string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.SM_USER_GET_LIST).replace("{searchKey}", searchKey);
    //return this.http.get(url, {headers: headers});
    return [
      //   {
      //   id: "IndExplosivesEnt",
      //   code: "IndExplosivesEnt",
      //   name: "DN Sử dụng chất nổ công nghiệp",
      //   iconUrl: "assets/icon-layer/doanh_nghiep_vat_lieu_no_cn.svg",
      //   layerUrl: "/AllDataLayers1/FeatureServer/0"
      // },
      {
        id: "d4b1f3d5-6c06-4463-ada0-08d92f05ec5a",
        code: "PetrolStation",
        subCode: "",
        name: "Cửa hàng xăng dầu",
        iconUrl: "assets/icon-layer/tram_xang_dau.svg",
        layerUrl: "/AllDataLayers1/FeatureServer/1",
        shapeType: "point"
      },
      // {
      //   id: "91249bb6-1a7a-497d-ada1-08d92f05ec5a",
      //   code: "PetrolDepot",
      //   name: "Thương nhân phân phối xăng dầu/tổng kho",
      //   iconUrl: "assets/icon-layer/tram_xang_dau.svg",
      //   layerUrl: "/AllDataLayers1/FeatureServer/2"
      // },
      {
        id: "5cbc5138-40ee-4432-ada4-08d92f05ec5a",
        code: "Market",
        name: "Chợ",
        subCode: "",
        iconUrl: "assets/icon-layer/cho.svg",
        layerUrl: "/AllDataLayers1/FeatureServer/3",
        shapeType: "point"
      },{
        id: "f08b97f4-e6f4-41ab-ad9f-08d92f05ec5a",
        code: "Mall",
        subCode: "TM",
        name: "Trung tâm thương mại - siêu thị",
        iconUrl: "assets/icon-layer/trung_tam_thuong_main.svg",
        layerUrl: "/AllDataLayers1/FeatureServer/4",
        shapeType: "point"
      },{
        id: "f08b97f4-e6f4-41ab-ad9f-08d92f05ec5a",
        code: "Mall",
        subCode: "ST",
        name: "Siêu thị",
        iconUrl: "assets/icon-layer/trung_tam_thuong_main.svg",
        layerUrl: "/AllDataLayers1/FeatureServer/4",
        shapeType: "point"
      },
      // {
      //   id: "Association",
      //   code: "Association",
      //   name: "Hội/Hiệp hội",
      //   iconUrl: "assets/icon-layer/hiep_hoi.svg",
      //   layerUrl: "/AllDataLayers1/FeatureServer/5"
      // },
      {
        id: "8dd7ff73-ac71-4d37-81aa-34f9f4b23061",
        code: "IndustrialPark",
        subCode: "",
        name: "Khu công nghiệp",
        iconUrl: "assets/icon-layer/khu_cong_nghiep.svg",
        layerUrl: "/AllDataLayers1/FeatureServer/6",
        shapeType: "polygon"
      },{
        id: "b8c50923-c595-450d-ada3-08d92f05ec5a",
        code: "IndustrialCluster",
        subCode: "",
        name: "Cụm công nghiệp",
        iconUrl: "assets/icon-layer/cum_cong_nghiep.svg",
        layerUrl: "/AllDataLayers1/FeatureServer/7",
        shapeType: "polygon"
      }] as LayerListModel[];
  }

  getLayerAttributes(layerCode: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.mainApiUrl.concat(LayerConstant.LAYER_GET_LIST_DATA).replace("{layer_code}", layerCode).replace("{searchKey}", "");
    return this.http.get(url, {headers: headers});
  }

  getList(searchKey:string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_GET_ALL).replace("{searchKey}", searchKey);
    return this.http.get(url, {headers: headers});
  }

  getListDetail(layerId: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_GET_DETAIL).replace("{layer_id}", layerId);
    return this.http.get(url, {headers: headers});
  }

  getLayerFields(layerCode, layerSubCode){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    if (!layerSubCode) layerSubCode = ""
    
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_GET_FIELDS).replace("{layer_code}", layerCode).replace("{layer_subCode}", layerSubCode);
    return this.http.get(url, {headers: headers});
  }

  updateSharingLayerField(id: string, allowShare: boolean){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    let data = {
      allowShare: allowShare ? 1 : 0
    }
    
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_UPDATE_FIELDS).replace("{field_id}", id);
    return this.http.put(url, data, {headers: headers});
  }
}
