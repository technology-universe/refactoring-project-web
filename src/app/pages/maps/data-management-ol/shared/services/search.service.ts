import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http'
import { LayerConstant } from '@core/constant/api-main/Layer_Constant';

@Injectable({
  providedIn: 'root'
})
export class SearchService {
  private readonly ITD_API_URL = environment.ITD_API_URL;

  constructor(private http: HttpClient) {
  }

  public searchAll(layerCode: string, layerSubCode: string, searchKey: string) {
    
    let url = this.ITD_API_URL.concat(LayerConstant.LAYER_GET_LIST_DATA)
                              .replace("{layer_code}", layerCode)
                              .replace("{searchKey}", searchKey);
                              
    if (layerSubCode) url = url.replace("{layer_subCode}", layerSubCode);
    else url = url.replace("/{layer_subCode}", "");
    
    return this.http.get(url);
  }

  public searchCombobox(layerCode:string, layerSubCode:string, sortBy:string){
    let url = this.ITD_API_URL.concat(LayerConstant.LAYER_GET_LIST_DATA_COMBOBOX)
    .replace("{layer_code}", layerCode)
    .replace("{sortBy}", sortBy);
    
    if (layerSubCode) url = url.replace("{layer_subCode}", layerSubCode);
    else url = url.replace("/{layer_subCode}", "");

    return this.http.get(url);
  }
  public searchById(layerCode:string, layerSubCode:string, id: string){
    let url = this.ITD_API_URL.concat(LayerConstant.LAYER_DETAIL_DATA)
    .replace("{layer_code}", layerCode)
    .replace("{data_id}", id);
    
    if (layerSubCode) url = url.replace("{layer_subCode}", layerSubCode);
    else url = url.replace("/{layer_subCode}", "");

    return this.http.get(url);
  }
  public searchByCode(layerCode:string, layerSubCode:string, code: string){
    let url = this.ITD_API_URL.concat(LayerConstant.LAYER_DETAIL_DATA_BY_CODE)
    .replace("{layer_code}", layerCode)
    .replace("{code}", code);
    
    if (layerSubCode) url = url.replace("{layer_subCode}", layerSubCode);
    else url = url.replace("/{layer_subCode}", "");

    return this.http.get(url);
  }
  
  public searchListPaging(layerCode: string, layerSubCode: string, page: number, sort: string, sortBy: string, searchKey: string) {
    let url = this.ITD_API_URL.concat(LayerConstant.LAYER_GET_LIST_PAGING_DATA)
                                        .replace("{layer_code}", layerCode)
                                        .replace("{page}", "" + page)
                                        .replace("{sort}", sort)
                                        .replace("{sortBy}", sortBy)
                                        .replace("{searchKey}", searchKey);    
    if (layerSubCode) url = url.replace("{layer_subCode}", layerSubCode);
    else url = url.replace("/{layer_subCode}", "");

    return this.http.get(url);
  }
  
  public searchListPagingFromTo(layerCode: string, layerSubCode: string, page: number, sort: string, sortBy: string, fromDate: string, toDate: string, searchKey: string) {
    let url = this.ITD_API_URL.concat(LayerConstant.LAYER_GET_LIST_PAGING_DATA_FROM_TO)
                                        .replace("{layer_code}", layerCode)
                                        .replace("{page}", "" + page)
                                        .replace("{sort}", sort)
                                        .replace("{sortBy}", sortBy)
                                        .replace("{fromDate}", fromDate)
                                        .replace("{toDate}", toDate)
                                        .replace("{searchKey}", searchKey);    
    if (layerSubCode) url = url.replace("{layer_subCode}", layerSubCode);
    else url = url.replace("/{layer_subCode}", "");

    return this.http.get(url);
  }
}
