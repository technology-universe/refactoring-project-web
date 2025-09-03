import { HttpClient, HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { CacheConst } from "@app/core/constant/AnyConstant";
import { CacheAll } from "@app/core/lib/cache";
import { environment } from "@env/environment";
import { TranslateService } from "@ngx-translate/core";
import { Constant as ContantDepartment } from "@app/core/constant/api-main/Constant";
import { LayerConstant } from "@core/constant/api-main/Layer_Constant";
import { BusiProcConstant } from "@app/core/constant/api-main/BusiProcConstant";
import { isSTG } from '@app/core/lib/check-province-code';
import { CookieService } from 'ngx-cookie-service';

@Injectable({
  providedIn: "root",
})
export class ServiceDigitizedRecordsService {
  token: string;

  constructor(private http: HttpClient, public translate: TranslateService, private _cookieService: CookieService) {
    this.token = this._cookieService.get(CacheConst.USER_TOKEN);
  }
  systemApiUrl = environment.SYSTEM_API_URL;
  mainApiUrl = environment.MAIN_API_URL;
  pbApiUrl = isSTG ? environment.MAIN_API_URL : environment.PB_API_URL;
  reportAPI = environment.REPORT_API_URL;
  catApiUrl = environment.CAT_API_URL;

  getListDepartment(
    sortBy: string = "code",
    sortOrder: string = "asc",
    searchKey: string = ""
  ) {
    const url = this.catApiUrl
      .concat(ContantDepartment.DEPARTMENT_LIST_SHOW)
      .replace("{sortBy}", sortBy)
      .replace("{sortOrder}", sortOrder)
      .replace("{searchKey}", searchKey);
    return this.http.get(url);
  }

  getAdmstrProcedSector(
    sortBy: string = "code",
    sortOrder: string = "asc",
    searchKey: string = ""
  ) {
    const url = this.catApiUrl
      .concat(BusiProcConstant.GET_LIST_ADMPROCEDSECTOR_OLD)
      .replace("{sortBy}", sortBy)
      .replace("{sortOrder}", sortOrder)
      .replace("{searchKey}", searchKey);
    return this.http.get(url);
  }

  getAdmstrProcedSectorByDeparmentCode(
    departmentCode: string
  ) {
    let queryParams = "";
    if (departmentCode !== "") queryParams = `?departmentCode=${departmentCode}`;
    const url = this.pbApiUrl.concat(BusiProcConstant.GET_LIST_ADMPROCEDSECTOR_BY_DEPARMENT) + queryParams;
    return this.http.get(url);
  }

  getData(
    page,
    sortBy: string = "id",
    sortOrder: string = "asc",
    searchKey: string = "",
    departmentCode: string,
    typeCode: string,
    admsProcedSectorCode: string
  ) {
    let url = this.pbApiUrl
      .concat(ContantDepartment.GET_LIST_DOC_ENT_OLD)
      .replace("{page}", page)
      .replace("{sortBy}", sortBy)
      .replace("{sort}", sortOrder)
      .replace("{searchKey}", searchKey)
      .replace("{typeCode}", typeCode);
    
    if (departmentCode === "") url = url.replace("&departmentCode={departmentCode}", "")
    else url = url.replace("{departmentCode}", encodeURIComponent(departmentCode))

    if (admsProcedSectorCode === "") url = url.replace("&admstrProcedSectorCode={admsProcedSectorCode}", "")
    else url = url.replace("{admsProcedSectorCode}", encodeURIComponent(admsProcedSectorCode))
    
    return this.http.get(url);
  }

  getDataV2(
    page,
    pageSize,
    sortBy: string = "id",
    sortOrder: string = "asc",
    searchKey: string = "",
    objClassCode: string,
    businessCode: string,
  ) {
    let url = this.pbApiUrl
      .concat(ContantDepartment.GET_LIST_DOC_ENT_OLD_V2)
      .replace("{page}", page)
      .replace("{pageSize}", pageSize)
      .replace("{sortBy}", sortBy)
      .replace("{sort}", sortOrder)
      .replace("{searchKey}", searchKey)
      .replace("{businessCode}", businessCode);
    
    if (objClassCode === "") url = url.replace("&objClassCode={objClassCode}", "")
    else url = url.replace("{objClassCode}", encodeURIComponent(objClassCode))
    
    return this.http.get(url);
  }

  getSubDataV2(
    page,
    pageSize,
    sortBy: string = "id",
    sortOrder: string = "asc",
    searchKey: string = "",
    objClassCode: string,
    businessCode: string,
  ) {
    let url = this.pbApiUrl
      .concat(ContantDepartment.GET_LIST_DOC_SUB_ENT_OLD_V2)
      .replace("{page}", page)
      .replace("{pageSize}", pageSize)
      .replace("{sortBy}", sortBy)
      .replace("{sort}", sortOrder)
      .replace("{searchKey}", searchKey)
      .replace("{parentCode}", businessCode);
    
      if (objClassCode === "") url = url.replace("&objClassCode={objClassCode}", "")
      else url = url.replace("{objClassCode}", encodeURIComponent(objClassCode))
    
    return this.http.get(url);
  }

  getFile(
    page,
    sortBy: string = "id",
    sortOrder: string = "asc",
    searchKey: string = "",
    typeCode: string,
    businessCode: string,
    objClassCode: string,
    objClassSubCode: string,
    paramExtends: any = null
  ) {
    let url = this.pbApiUrl.concat(ContantDepartment.GET_LIST_DOC_FILE_OLD)
    let params = new HttpParams()
      .set('pageIndex', page)
      .set('sortBy', sortBy)
      .set('sortOrder', sortOrder)
      .set('searchKey', searchKey)
      .set('typeCode', typeCode)
      .set('businessCode', businessCode)
    if (objClassCode) params = params.set('objClassCode', objClassCode);
    if (objClassSubCode) params = params.set('objClassSubCode', objClassSubCode);
    if (paramExtends) {
      params = params.set('departmentCode', paramExtends.departmentCode);
      params = params.set('admstrProcedSectorCode', paramExtends.admstrProcedSectorCode);
    }
    return this.http.get(url, { params });
  }

  getDataNotPag(departmentCode) {
    let url = this.pbApiUrl
      .concat(ContantDepartment.GET_LIST_DOC_FILE_OLD_NOT_PAG)
      .replace("{departmentCode}", encodeURIComponent(departmentCode));

    return this.http.get(url);
  }

  getDataDetail(id) {
    const url = this.pbApiUrl
      .concat(ContantDepartment.GET_DOC_By_ID_OLD)
      .replace("{id}", id);
    return this.http.get(url);
  }

  updateDataDetail(id, data) {
    const url = this.pbApiUrl
      .concat(ContantDepartment.GET_DOC_By_ID_OLD)
      .replace("{id}", id);
    return this.http.put(url, data);
  }

  createOldFile(data) {
    const url = this.pbApiUrl.concat(ContantDepartment.CREATE_DOC_FILE_OLD);
    return this.http.post(url, data);
  }

  delete(id) {
    const url = this.pbApiUrl
      .concat(ContantDepartment.GET_DOC_By_ID_OLD)
      .replace("{id}", id);
    return this.http.delete(url);
  }
  getExtension(code:string){
    const url = this.systemApiUrl.concat(ContantDepartment.GET_TYPE_FILE)
    .replace('{code}', code);
    return this.http.get(url);
  }
  uploadFile(file) {
    const formData = new FormData();
    formData.append("Files", file);
    formData.append("FileType", "PBOldDocFile");

    const url = this.systemApiUrl.concat(ContantDepartment.UPLOAD_DOC_FILE_OLD);
    return this.http.post(url, formData);
  }

  getLayerFields(layerCode: string, layerSubCode: string) {
    if (!layerSubCode) layerSubCode = "";

    const url = this.systemApiUrl
      .concat(LayerConstant.LAYER_GET_FIELDS)
      .replace("{layer_code}", layerCode)
      .replace("{layer_subCode}", layerSubCode);
    return this.http.get(url);
  }

  downloadAttachmentByID(id: string) {
    const url =
      `${this.pbApiUrl}${BusiProcConstant.DOWNLOAD_ATTACHMENT_BY_ID}`.replace(
        "{id}",
        id
      );

    return this.http.get(url, { observe: "response", responseType: "blob" });
  }
}
