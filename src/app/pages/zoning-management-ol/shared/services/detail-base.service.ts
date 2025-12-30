import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CacheAll } from '@core/lib/cache';

@Injectable({
  providedIn: 'root',
})
export class DetailBaseService {
  apiUrl = environment.MAIN_API_URL;
  itpApiUrl = environment.ITP_API_URL;
  objClassCode: string;
  token: string;

  constructor(private http: HttpClient) {
    this.token = CacheAll.getCookie('token');
  }

  getList(sortBy: string, sortOrder: string, searchKey: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + this.token,
    });

    const url = this.itpApiUrl
      .concat(this.objClassCode)
      .concat('?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}')
      .replace('{searchKey}', searchKey)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder);
    return this.http.get(url, { headers: headers });
  }

  create(data: any) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + this.token,
    });

    const url = this.itpApiUrl.concat(this.objClassCode);
    return this.http.post(url, data, { headers: headers });
  }

  update(data: any) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + this.token,
    });

    const url = this.itpApiUrl.concat(this.objClassCode).concat('/' + data.id);
    return this.http.put(url, data, { headers: headers });
  }

  delete(id: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + this.token,
    });

    const url = this.itpApiUrl.concat(this.objClassCode).concat('/' + id);
    return this.http.delete(url, { headers: headers });
  }

  getDetail(id: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + this.token,
    });

    const url = this.itpApiUrl.concat(this.objClassCode).concat('/' + id);
    return this.http.get(url, { headers: headers });
  }
}
