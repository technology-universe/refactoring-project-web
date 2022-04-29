import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { Constant } from '@core/constant/api-system/Constant';
import { FSTConstant } from '@app/core/constant/api-fst/Constant';

@Injectable({
  providedIn: 'root'
})
export class SurveyorService {
  fstApiUrl = environment.SURVEY_API_URL;

  constructor(private http: HttpClient) { }

  getListAssigningSurveyor(surveyCode: string) {
    let searchKey = ""
    const url = this.fstApiUrl.concat(FSTConstant.LAYER_LIST_GET_SURVEYOR)
      .replace("{searchKey}", searchKey)
      .replace("{surveyCode}", surveyCode);
    return this.http.get(url);
  }

  createSurveyor(id: string, data: any) {
    const url = this.fstApiUrl.concat(FSTConstant.CRUD_SURVEYOR).replace("{id}", id);
    return this.http.post(url, data);
  }

  getSurveyorById(id: string) {
    const url = this.fstApiUrl.concat(FSTConstant.CRUD_SURVEYOR).replace("{id}", id);
    return this.http.get(url);
  }

  updateSurveyor(id: string, data: any) {
    const url = this.fstApiUrl
      .concat(FSTConstant.CRUD_SURVEYOR)
      .replace("{id}", id);
    return this.http.put(url, data);
  }

  deleteSurveyor(id: string) {
    const url = this.fstApiUrl
      .concat(FSTConstant.CRUD_SURVEYOR)
      .replace("{id}", id);
    return this.http.delete(url);
  }
}
