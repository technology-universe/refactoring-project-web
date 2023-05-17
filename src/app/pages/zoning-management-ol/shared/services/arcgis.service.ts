import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http'
import { Constant } from '@core/constant/api-map/Constant';
import { CacheAll } from '@core/lib/cache';
import {
  ResultSearch,
  IndustrialClusterApi,
  IndustrialCluster,
  ListIndustrialClusterApi,
  PagingIndustrialClusterApi,
  MarketApi,
  ListMarketApi,
  PagingMarketApi,
  MallApi,
  ListMallApi,
  PagingMallApi
} from '../models/menu'
import { MappingApi } from '../utils/mapping-api'
import { Observable } from 'rxjs';
import { map, retry, catchError } from 'rxjs/operators'
import { GlobalVariables } from '@app/core/constant/global-variables';
@Injectable({
  providedIn: 'root'
})
export class ArcgisService {
  private apiURl: string = 'http://113.161.160.168:9978'
  private token: string;
  constructor(private http: HttpClient) {
    this.token = CacheAll.getCookie("token");
  }

  public getAllDataLayer(sortOrder: string, sortBy: string, searchKey: string = "", layer: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const hashLayerUrl = {
      "industrial-cluster": `${this.apiURl}/${Constant.GET_ALL_INDUSTRIAL_CLUSTER}`,
      "mall": `${this.apiURl}/${Constant.GET_ALL_MALL}`,
      "market": `${this.apiURl}/${Constant.GET_ALL_MARKET}`
    };
    const url = hashLayerUrl[layer]
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey)

    const hashReturn = {
      "industrial-cluster": () => {
        return this.http.get<ListIndustrialClusterApi>(url, { headers: headers });
      },
      "mall": () => {
        return this.http.get<ListMallApi>(url, { headers: headers });
      },
      "market": () => {
        return this.http.get<ListMarketApi>(url, { headers: headers });
      }
    }
    return hashReturn[layer]()
  }
  public getPagingDataLayer(pageIndex: number = 1, pageSize: number = 10, sortOrder: string = 'id', sortBy: string = 'asc', searchKey: string = "", layer: string = 'market') {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const hashLayerUrl = {
      "industrial-cluster": `${this.apiURl}/${Constant.GET_PAGE_INDUSTRIAL_CLUSTER}`,
      "mall": `${this.apiURl}/${Constant.GET_PAGE_MALL}`,
      "market": `${this.apiURl}/${Constant.GET_PAGE_MARKET}`
    };
    const url = hashLayerUrl[layer]
      .replace('{pageIndex}', pageIndex.toString())
      .replace('{pageSize}', pageSize.toString())
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey)

    const hashReturn = {
      "industrial-cluster": () => {
        return this.http.get<PagingIndustrialClusterApi>(url, { headers: headers });
      },
      "mall": () => {
        return this.http.get<PagingMallApi>(url, { headers: headers });
      },
      "market": () => {
        return this.http.get<PagingMarketApi>(url, { headers: headers });
      }
    }
    return hashReturn[layer]()
  }
  public getById(id: string, layer: string): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const hashLayerUrl = {
      "industrial-cluster": `${this.apiURl}/${Constant.GET_INDUSTRIAL_CLUSTER}`,
      "mall": `${this.apiURl}/${Constant.GET_MALL}`,
      "market": `${this.apiURl}/${Constant.GET_MARKET}`
    };
    const hashReturn = {
      "industrial-cluster": () => {
        return this.http.get<IndustrialCluster>(url, { headers: headers });
      },
      "mall": () => {
        return this.http.get<any>(url, { headers: headers });
      },
      "market": () => {
        return this.http.get<any>(url, { headers: headers });
      }
    }

    if (!(layer in hashLayerUrl)) return new Observable((observer) => {
      return {
        unsubscribe() { }
      }
    });
    const url = hashLayerUrl[layer].replace('{id}', id)

    return this.http.get<IndustrialClusterApi>(url, { headers: headers });
  }

  // public getIndustrial(id: string, layer: string): Observable<any> {
  //   return this.getById(id, layer).pipe(
  //     map((res: IndustrialClusterIdApi) => {
  //       const collectBasic = (data: Object) => {
  //         const listKey = [
  //           "id", "createAt", "updatedAt", "status",
  //           "statusUpdAt", "name", "address"
  //         ]
  //         const result = {}
  //         for (let value of listKey) {
  //           result[`${value}`] = data[value]
  //         }
  //         return result
  //       }
  //       const convertShape = (data: Object) => {
  //         const result = data["shape"]["type"] + `(${data["shape"]['coordinates'].toString()})`
  //         return result
  //       }
  //       const collectExtend = (data: Object) => {
  //         const listKey = [
  //           "establishYear", "functions", "area", "geoLocAdvantages", "operationTime",
  //           "fillingRate", "infrastructure", "humanResources",
  //           "service", "investAttractSectors", "landRentPrice",
  //           "factoryRentPrice", "constructPrice",
  //           "investCosts", "transportCosts", "contact",
  //           "areaMap", "electricCosts", "waterCosts", "laborCosts"
  //         ]
  //         const result = {}
  //         for (let value of listKey) {
  //           result[`${value}`] = data[value]
  //         }
  //         return result
  //       }
  //       const collectNote = (data) => {
  //         const result = {}
  //         return result
  //       }
  //       const i18nHash = {}
  //       const collectAttr = () => { }
  //       const collectSelectList = () => { }

  //       // const result = {
  //       //   "basic": collectBasic(res.data),
  //       //   "extend": collectExtend(res.data),
  //       //   "shape": convertShape(res.data),
  //       //   "note": collectNote(res)
  //       // }
  //       const result = {
  //         ...collectBasic(res.data),
  //         ...collectExtend(res.data),
  //         ...collectNote(res.data),
  //         "shape": convertShape(res.data)
  //       }
  //       return result
  //     }),
  //     catchError(() => { throw new Error("Can't get respond!") })
  //   )
  // }

  public flattenApi_getById(id: string, layer: string): Observable<Object> {
    return this.getById(id, layer).pipe(
      map((rs) => {
        if (rs['code'] !== 0) {
          return rs;
        }
        const collectBag = {};
        for (let key in rs.data) collectBag[key] = this.convertData(key, rs.data[key]);
        return {
          code: 0,
          message: "Thành công",
          data: collectBag
        }
        // const collectAttr = {}
        // const collectObj = {}

        // const processAttr = {}
        // const processObj = {
        //   "district": this.convertDistrictForm,
        //   "ward": this.convertWardForm,
        //   "shape": this.convertShape
        // }
        // for (let key in rs.data) {
        //   if (typeof rs.data[key] === "object") {
        //     if (key in processObj) collectObj[`${key}`] = processObj[key](rs.data[key]);
        //     continue
        //   };
        //   collectAttr[`${key}`] = {
        //     selector: false,
        //     value: rs.data[key]
        //   }
        // }
        // return {
        //   code: 0,
        //   message: "Thành công",
        //   data: {
        //     ...collectAttr,
        //     ...collectObj
        //   }
      }),
      catchError((err) => { throw new Error("Can't get respond!") })
    )
  }
  private convertData(key: string, data: any) {
    const extend = {
      required: false,
      selector: false
    }
    const processAttr = {}
    const getSelectList = {
      "district": this.convertDistrictForm,
      "ward": this.convertWardForm,
    }
    const getAttr = {
      "shape": this.convertShape
    }
    const listRequirement = [
      "name", "address", "shape", "district", "ward"
    ]
    if (listRequirement.includes(key)) extend['required'] = true;
    if (typeof data === "object") {
      if (key in getSelectList) {
        extend['selector'] = true;
        return {
          ...extend,
          ...getSelectList[key](data)
        }
      }
      if (key in getAttr) {
        return {
          ...extend,
          ...getAttr[key](data)
        }
      }
      return {
        ...extend,
        value: "",
        name: key
      }
    }
    return {
      ...extend,
      value: data,
      name: key
    }
  }
  public getListDistrict(sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '') {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = `${this.apiURl}/${Constant.GET_LIST_DISTRICT}`
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey)
      .replace('{provinceCode}', GlobalVariables.provinceCode)

    return this.http.get<any>(url, { headers: headers })
  }
  public getListWard(sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '', districtCode: string = 'districtCode') {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = `${this.apiURl}/${Constant.GET_LIST_WARD}`
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey)
      .replace('{districtCode}', districtCode)

    return this.http.get<any>(url, { headers: headers })
  }

  private convertDistrictForm(data: any): any {
    if (!data) return {
      value: "",
      name: ""
    }
    return {
      value: data['code'],
      name: data['name']
    }
  }
  private convertWardForm(data: any): any {
    if (!data) return {
      value: "",
      name: ""
    }
    return {
      value: data['code'],
      name: data['name']
    }
  }
  private convertShape(data: object): any {
    const result = data["type"] + `(${data['coordinates'].toString()})`
    return {
      value: result,
      name: "shape"
    }
  }

  public update(layer: string, id: string, data: any): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const hashReturn = {
      "industrial-cluster": (bag): Observable<IndustrialClusterApi> => {
        return this.http.put<IndustrialClusterApi>(url, bag, { headers: headers });
      },
      "mall": (bag): Observable<MallApi> => {
        return this.http.put<MallApi>(url, bag, { headers: headers });
      },
      "market": (bag): Observable<MarketApi> => {
        return this.http.put<MarketApi>(url, bag, { headers: headers });
      }
    }
    const hashURL = {
      "industrial-cluster": `${this.apiURl}/${Constant.UPDATE_INDUSTRIAL_CLUSTER}`,
      "mall": `${this.apiURl}/${Constant.UPDATE_MALL}`,
      "market": `${this.apiURl}/${Constant.UPDATE_MARKET}`,
    }
    const url = hashURL[layer].replace('{id}', id)

    return hashReturn[layer](data)
  }
  private convertDataModify(data: Object): Object {
    const result = {}
    const cvtObject = {
      "shape": () => { return "" }
    }
    for (const [key, value] of Object.entries(data)) {
      if (["name", "address", "geoLocAdvantages", "functions"].includes(key)) {
        result[key] = value;
      } else if (["area", "establishYear", "landRentPrice", "factoryRentPrice",
        "constructPrice", "laborCosts", "status"].includes(key)) {
        result[key] = parseFloat(value);
      } else if (["shape"].includes(key)) {
        continue;
      } else {
        continue;
      }
    }
    return result;
  }
  public flattenApi_update(layer: string, id: string, data: any): Observable<any> {
    return this.update(layer, id, this.convertDataModify(data)).pipe(
      map((rs) => {
        if (rs['code'] !== 0) {
          return rs;
        }
        const collectBag = {};
        for (let key in rs.data) collectBag[key] = this.convertData(key, rs.data[key]);
        return {
          code: 0,
          message: "Thành công",
          data: collectBag
        }
      }),
      catchError((err) => { throw new Error("Can't get respond!") })
    )
  }
  public createDataLayer(layer: string, data: any): any {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const hashReturn = {
      "industrial-cluster": (bag): Observable<IndustrialClusterApi> => {
        return this.http.post<IndustrialClusterApi>(url, bag, { headers: headers });
      },
      "mall": (bag): Observable<MallApi> => {
        return this.http.post<MallApi>(url, bag, { headers: headers });
      },
      "market": (bag): Observable<MarketApi> => {
        return this.http.post<MarketApi>(url, bag, { headers: headers });
      }
    }
    const hashURL = {
      "industrial-cluster": `${this.apiURl}/${Constant.CREATE_INDUSTRIAL_CLUSTER}`,
      "mall": `${this.apiURl}/${Constant.CREATE_MALL}`,
      "market": `${this.apiURl}/${Constant.CREATE_MARKET}`,
    }
    const url = hashURL[layer]
    const bag = data

    return this.http.post<any>(url, bag, { headers: headers })
  }

  public deleteDataLayer(layer: string, id: string): any {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const hashURL = {
      "industrial-cluster": `${this.apiURl}/${Constant.DELETE_INDUSTRIAL_CLUSTER}`,
      "mall": `${this.apiURl}/${Constant.DELETE_MALL}`,
      "market": `${this.apiURl}/${Constant.DELETE_MARKET}`,
    }
    const url = hashURL[layer]
      .replace('{id}', id)

    return this.http.delete<any>(url, { headers: headers })
  }
}
