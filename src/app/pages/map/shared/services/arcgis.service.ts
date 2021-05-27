import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http'
import { Constant } from '@core/constant/api-map/Constant';
import { CacheAll } from '@core/lib/cache';
import {
  ResultSearch,
  IndustrialClusterIdApi,
  IndustrialCluster,
  IndustrialClusterApi,
  PagingIndustrialClusterApi,
  MarketApi,
  PagingMarketApi,
  MallApi,
  PagingMallApi
} from '../models/menu'
import { MappingApi } from '../utils/mapping-api'
import { Observable } from 'rxjs';
import { map, retry, catchError } from 'rxjs/operators';
import { data } from 'jquery';
@Injectable({
  providedIn: 'root'
})
export class ArcgisService {
  private apiURl: string = 'http://113.161.160.168:9978'
  private token: string;
  constructor(private http: HttpClient) {
    this.token = CacheAll.getCookie("token");
  }

  private listSearchDataLayer: ResultSearch[] = [
    {
      "id": 0,
      "lable": "test",
      "layer": "test",
      "coordinates": [106.76900634765626, 11.168971058888856],
      "lastUpdate": "14/05/2021"
    },
    {
      "id": 1,
      "lable": "test",
      "layer": "test",
      "coordinates": [106.66900634765626, 11.108971058888856],
      "lastUpdate": "14/05/2021"
    },
    {
      "id": 2,
      "lable": "test",
      "layer": "test",
      "coordinates": [106.56900634765626, 11.168971058888856],
      "lastUpdate": "14/05/2021"
    },
    {
      "id": 3,
      "lable": "test",
      "layer": "test",
      "coordinates": [106.56900634765626, 11.168971058888856],
      "lastUpdate": "14/05/2021"
    },
    {
      "id": 4,
      "lable": "test",
      "layer": "test",
      "coordinates": [106.56900634765626, 11.168971058888856],
      "lastUpdate": "14/05/2021"
    },
    {
      "id": 5,
      "lable": "test",
      "layer": "test",
      "coordinates": [106.56900634765626, 11.168971058888856],
      "lastUpdate": "14/05/2021"
    },
    {
      "id": 6,
      "lable": "test",
      "layer": "test",
      "coordinates": [106.56900634765626, 11.168971058888856],
      "lastUpdate": "14/05/2021"
    },
    {
      "id": 7,
      "lable": "test",
      "layer": "test",
      "coordinates": [106.56900634765626, 11.168971058888856],
      "lastUpdate": "14/05/2021"
    },
    {
      "id": 8,
      "lable": "test",
      "layer": "test",
      "coordinates": [106.56900634765626, 11.168971058888856],
      "lastUpdate": "14/05/2021"
    }
  ]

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
        return this.http.get<IndustrialClusterApi>(url, { headers: headers });
      },
      "mall": () => {
        return this.http.get<MallApi>(url, { headers: headers });
      },
      "market": () => {
        return this.http.get<MarketApi>(url, { headers: headers });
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
      "mall": `${this.apiURl}/${Constant.GET_PAGE_MALL}`,
      "market": `${this.apiURl}/${Constant.GET_PAGE_MARKET}`
    };
    if (!(layer in hashLayerUrl)) return new Observable((observer) => {
      return {
        unsubscribe() { }
      }
    });
    const url = hashLayerUrl[layer].replace('{id}', id)

    const hashReturn = {
      "industrial-cluster": () => {
        return this.http.get<IndustrialCluster>(url, { headers: headers });
      },
      "mall": () => {
        return this.http.get<PagingMallApi>(url, { headers: headers });
      },
      "market": () => {
        return this.http.get<PagingMarketApi>(url, { headers: headers });
      }
    }
    const test = new MappingApi()
    test.convert()
    return this.http.get<IndustrialClusterIdApi>(url, { headers: headers });
  }

  public putDataLayer(layer: string, id: string, data: any) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const hashLayerUrl = {
      "industrial-cluster": `${this.apiURl}/${Constant.PUT_INDUSTRIAL_CLUSTER}`,
      "mall": `${this.apiURl}/${Constant.GET_PAGE_MALL}`,
      "market": `${this.apiURl}/${Constant.GET_PAGE_MARKET}`
    }
    const url = hashLayerUrl["industrial-cluster"]
      .replace('{id}', id)

    const hashReturn = {
      "industrial-cluster": () => {
        return this.http.put<PagingIndustrialClusterApi>(url, data, { headers: headers });
      },
      "mall": () => {
        return this.http.get<PagingMallApi>(url, { headers: headers });
      },
      "market": () => {
        return this.http.get<PagingMarketApi>(url, { headers: headers });
      }
    }

    return hashReturn["industrial-cluster"]()
  }

  public getIndustrial(id: string, layer: string): Observable<any> {
    return this.getById(id, layer).pipe(
      map((res: IndustrialClusterIdApi) => {
        const collectBasic = (data: Object) => {
          const listKey = [
            "id", "createAt", "updatedAt", "status",
            "statusUpdAt", "name", "address"
          ]
          const result = {}
          for (let value of listKey) {
            result[`${value}`] = data[value]
          }
          return result
        }
        const convertShape = (data: Object) => {
          const result = data["shape"]["type"] + `(${data["shape"]['coordinates'].toString()})`
          return result
        }
        const collectExtend = (data: Object) => {
          const listKey = [
            "establishYear", "functions", "area", "geoLocAdvantages", "operationTime",
            "fillingRate", "infrastructure", "humanResources",
            "service", "investAttractSectors", "landRentPrice",
            "factoryRentPrice", "constructPrice",
            "investCosts", "transportCosts", "contact",
            "areaMap", "electricCosts", "waterCosts", "laborCosts"
          ]
          const result = {}
          for (let value of listKey) {
            result[`${value}`] = data[value]
          }
          return result
        }
        const collectNote = (data) => {
          const result = {}
          return result
        }

        // const result = {
        //   "basic": collectBasic(res.data),
        //   "extend": collectExtend(res.data),
        //   "shape": convertShape(res.data),
        //   "note": collectNote(res)
        // }
        const result = {
          ...collectBasic(res.data),
          ...collectExtend(res.data),
          ...collectNote(res.data),
          "shape": convertShape(res.data)
        }
        return result
      }),
      catchError(() => { throw new Error("Can't get respond!") })
    )
  }
}
