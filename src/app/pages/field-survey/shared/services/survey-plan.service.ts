import { Injectable } from "@angular/core";
import { environment } from "@env/environment";
import { HttpClient } from "@angular/common/http";
import { FSTConstant } from "@core/constant/api-fst/Constant";

@Injectable({
  providedIn: "root",
})
export class SurveyPlanService {
  fstApiUrl = environment.SURVEY_API_URL;

  constructor(private http: HttpClient) {}

  getListSurveys() {
    const url = this.fstApiUrl.concat(FSTConstant.LIST_SURVEY);
    return this.http.get(url);
  }

  getListPagingSurveys(
    page: number,
    pageSize: number,
    sort: string,
    sortBy: string,
    searchKey: string
  ) {
    const url = this.fstApiUrl
      .concat(FSTConstant.LIST_PAGING_SURVEY)
      .replace("{page}", "" + page)
      .replace("{pageSize}", "" + pageSize)
      .replace("{sort}", sort)
      .replace("{sortBy}", sortBy)
      .replace("{searchKey}", searchKey);
    return this.http.get(url);
  }

  createSurvey(data: any) {
    const url = this.fstApiUrl
      .concat(FSTConstant.CRUD_SURVEY)
      .replace("/{id}", "");
    return this.http.post(url, data);
  }

  readSurvey(id: string) {
    const url = this.fstApiUrl
      .concat(FSTConstant.CRUD_SURVEY)
      .replace("{id}", id);
    return this.http.get(url);
  }

  updateSurvey(id: string, data: any) {
    const url = this.fstApiUrl
      .concat(FSTConstant.CRUD_SURVEY)
      .replace("{id}", id);
    return this.http.put(url, data);
  }

  deleteSurvey(id: string) {
    const url = this.fstApiUrl
      .concat(FSTConstant.CRUD_SURVEY)
      .replace("{id}", id);
    return this.http.delete(url);
  }

  createSurveyPlace(data) {
    const url = this.fstApiUrl.concat(FSTConstant.CREATE_SURVEY_PLACE);
    return this.http.post(url, data);
  }

  deleteSurveyPlace(id: string) {
    const url = this.fstApiUrl.concat(FSTConstant.CRUD_SURVEY_PLACE)
      .replace("{id}", id);
    return this.http.delete(url)
  }

  getListSurveyPlace(surveyCode: string, page: number, pageSize: number, sort: string, sortBy: string, searchKey: string) {
    const url = this.fstApiUrl.concat(FSTConstant.LIST_PAGING_SURVEY_PLACE)
      .replace("{surveyCode}", surveyCode)
      .replace("{page}", "" + page)
      .replace("{pageSize}", "" + pageSize)
      .replace("{sort}", sort)
      .replace("{sortBy}", sortBy)
      .replace("{searchKey}", searchKey);
    return this.http.get(url)
  }

  getSurveyPlaceById(id: string) {
    const url = this.fstApiUrl.concat(FSTConstant.CRUD_SURVEY_PLACE)
      .replace("{id}", id);
    return this.http.get(url)
  }
}
