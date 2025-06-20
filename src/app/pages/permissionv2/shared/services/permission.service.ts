import { Injectable } from '@angular/core';
import { 
  GroupPermissionModel, GroupPermissionActionModel, 
  PermissionObjectModel, PermissionObjectActionModel, 
  PermissionActionModel,
  UserPermissionActionModel,
  ObjClassActionModel, ObjClassModel, PermissionAreaModel
} from '../models/permission.model';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { Constant } from '@core/constant/api-system/Constant';

@Injectable({
  providedIn: 'root'
})
export class PermissionService {
  systemApiUrl = environment.SYSTEM_API_URL;
  dynamicApiUrl = environment.DYNAMIC_API_URL;
  catApiURL = environment.CAT_API_URL;

  GP_sampleData: GroupPermissionModel = {
    code: "",
    createdAt: "",
    id: "",
    name: "",
    status: 0,
    statusUpdAt: "",
    updatedAt: ""
  }

  PO_sampleData : PermissionObjectModel = {
    id: "",
    createdAt: "",
    updatedAt: "",
    status: 0,
    statusUpdAt: "",
    name: "",
    type: ""
  }

  OC_sampleData: ObjClassModel = {
    code: "",
    createdAt: "",
    // funcModuleCode: "",
    hasPerm: 0,
    hasShape: 0,
    iconUrl: "",
    id: "",
    layerUrl: "", 
    name: "",
    nameEn: "",
    shapeType: "",  
    subCode: ""
  }

  constructor( private http: HttpClient) { }

  //#region GP_Group Permission
  GP_getListPaging(page: number, sort: string, sortBy:string, searchKey: string, domainId: string){
    const url = this.systemApiUrl.concat(Constant.SM_GP_LIST_PAGING_V2_BY_SUPERADMIN)
                                        .replace("{page}", "" + page)
                                        .replace("{sort}", sort)
                                        .replace("{sortBy}", sortBy)
                                        .replace("{searchKey}", searchKey)
                                        .replace("{domainId}", domainId);    
    return this.http.get(url);
  }

  GP_getList(searchKey: string){
    const url = this.systemApiUrl.concat(Constant.SM_GP_GET_LIST)
                                        .replace("{searchKey}", searchKey);    
    return this.http.get(url);
  }

  GP_getListBySuperAdmin(searchKey: string, domainId: string, type: string = '1'){
    const url = this.systemApiUrl.concat(Constant.SM_GP_GET_LIST_V2_BY_SUPERADMIN)
                                        .replace("{domainId}", domainId)   
                                        .replace("{type}", type)    
                                        .replace("{searchKey}", searchKey);    
    return this.http.get(url);
  }

  GP_detail(id: string){
    const url = this.systemApiUrl.concat(Constant.SM_GP_DETAIL).replace("{id}", id);    
    return this.http.get(url);
  }

  GP_create(data: GroupPermissionActionModel){
    const url = this.systemApiUrl.concat(Constant.SM_GP_CREATE_V2);    
    return this.http.post(url, data);
  }

  GP_update(id: string, data: GroupPermissionActionModel){
    const url = this.systemApiUrl.concat(Constant.SM_GP_UPDATE).replace("{id}", id);    
    return this.http.put(url, data);
  }

  GP_delete(id: string){
    const url = this.systemApiUrl.concat(Constant.SM_GP_DELETE).replace("{id}", id);    
    return this.http.delete(url);
  }

  GP_changeStatus(id: string, status: boolean){
    let data = {
      status: status ? 1 : 0
    }
    const url = this.systemApiUrl.concat(Constant.SM_GP_UPDATE).replace("{id}", id); 

    return this.http.put(url, data);
  }
  //#endregion
  //#region PO_Permission Object
  PO_getListPaging(page: number, sort: string, sortBy:string, searchKey: string){
    const url = this.systemApiUrl.concat(Constant.SM_PO_LIST_PAGING)
                                        .replace("{page}", "" + page)
                                        .replace("{sort}", sort)
                                        .replace("{sortBy}", sortBy)
                                        .replace("{searchKey}", searchKey);    
    return this.http.get(url);
  }

  PO_getList(searchKey: string){
    const url = this.systemApiUrl.concat(Constant.SM_PO_GET_LIST)
                                        .replace("{searchKey}", searchKey);    
    return this.http.get(url);
  }

  PO_detail(id: string){
    const url = this.systemApiUrl.concat(Constant.SM_PO_DETAIL).replace("{id}", id);    
    return this.http.get(url);
  }

  PO_create(data: PermissionObjectActionModel){
    const url = this.systemApiUrl.concat(Constant.SM_PO_CREATE);    
    return this.http.post(url, data);
  }

  PO_update(id: string, data: PermissionObjectActionModel){
    const url = this.systemApiUrl.concat(Constant.SM_PO_UPDATE).replace("{id}", id);    
    return this.http.put(url, data);
  }

  PO_delete(id: string){
    const url = this.systemApiUrl.concat(Constant.SM_PO_DELETE).replace("{id}", id);    
    return this.http.delete(url);
  }
  //#endregion

  //#region Object Class
  OC_getList(searchKey: string, funcModuleCode: string){
    const url = this.systemApiUrl.concat(Constant.OBJECT_CLASS_GET_LIST)
                                        .replace("{searchKey}", searchKey)
                                        .replace("{funcModuleCode}", funcModuleCode);    
    return this.http.get(url);
  }

  OC_getListV2(searchKey: string, funcModuleCode: string, domainId: string){
    const url = this.systemApiUrl.concat(Constant.OBJECT_CLASS_V2_GET_LIST)
                                        .replace("{searchKey}", searchKey)
                                        .replace("{funcModuleCode}", funcModuleCode)
                                        .replace("{domainId}", domainId);
    return this.http.get(url);
  }

  OC_getListV2ByMenuId(id: string){
    const url = this.systemApiUrl.concat(Constant.OBJECT_CLASS_V2_GET_LIST_BY_MENU_ID)
                                        .replace("{id}", id)
                                      
                                        ;
    return this.http.get(url);
  }

  OC_getListDynamic(searchKey: string, funcModuleCode: string){
    const url = this.dynamicApiUrl.concat(Constant.OBJECT_CLASS_DYNAMIC_GET_LIST)
                                        .replace("{searchKey}", searchKey)
                                        .replace("{funcModuleCode}", funcModuleCode);    
    return this.http.get(url);
  }
  OC_detail(id: string){
    const url = this.systemApiUrl.concat(Constant.OBJECT_CLASS_DETAIL).replace("{id}", id);    
    return this.http.get(url);
  }

  OC_update(id: string, data: ObjClassActionModel){
    const url = this.systemApiUrl.concat(Constant.OBJECT_CLASS_UPDATE).replace("{id}", id);    
    return this.http.put(url, data);
  }

  OC_getListFuncModule(){
    const url = this.systemApiUrl.concat(Constant.FUNC_MODULE_GET_LIST);    
    return this.http.get(url);
  }

  
  OC_getMenuListTreeV2(domainId: string){
    const url = this.systemApiUrl.concat(Constant.MENU_LIST_TREE_V2).replace("{domainId}", domainId);
    return this.http.get(url);
  }

  OC_getByAdmstrProcedId(id: string){
    const url = this.systemApiUrl.concat(Constant.OBJECT_CLASS_ADMSTR_PROCED).replace("{id}", id);
    return this.http.get(url);
  }
  //#endregion
  //#region Perm_Permission
  Perm_getListByGroupPermission(id: string){
    const url = this.systemApiUrl.concat(Constant.SM_PERM_GET_LIST_BY_GP).replace("{id}", id);    
    return this.http.get(url);
  }

  Perm_getListByGroupPermission_BySuperAdmin(domainId: string){
    const url = this.systemApiUrl.concat(Constant.SM_PERM_GET_LIST_BY_GP_BY_SUPERADMIN).replace("{domainId}", domainId);    
    return this.http.get(url);
  }

  Perm_getList(){
    const url = this.systemApiUrl.concat(Constant.SM_PERM_GET_LIST);    
    return this.http.get(url);
  }

  Perm_create(data: PermissionActionModel){
    const url = this.systemApiUrl.concat(Constant.SM_PERM_CREATE);    
    return this.http.post(url, data);
  }

  Perm_update( data: PermissionActionModel){
    const url = this.systemApiUrl.concat(Constant.SM_PERM_UPDATE);    
    return this.http.put(url, data);
  }

  Perm_update_list( data: PermissionActionModel[]){
    const url = this.systemApiUrl.concat(Constant.SM_PERM_UPDATE_LIST);    
    return this.http.put(url, data);
  }
  //#endregion
  //#region UP_User Permission
  UP_getListByGroupPermission(id: string, searchKey: string){
    const url = this.systemApiUrl.concat(Constant.SM_UP_GET_LIST_BY_GP).replace("{id}", id).replace("{searchKey}", searchKey);    
    return this.http.get(url);
  }

  UP_getListByUserId(id: string, searchKey: string){
    const url = this.systemApiUrl.concat(Constant.SM_UP_GET_LIST_BY_USERID).replace("{id}", id).replace("{searchKey}", searchKey);    
    return this.http.get(url);
  }

  UP_create(data: UserPermissionActionModel){
    const url = this.systemApiUrl.concat(Constant.SM_UP_CREATE);    
    return this.http.post(url, data);
  }

  UP_deleteUserFromGroupPermission(groupPermissionId: string, userId: string){
    const url = this.systemApiUrl.concat(Constant.SM_UP_DELETE_USER_FROM_GP).replace("{permGroupId}", groupPermissionId).replace("{userId}", userId);   
    return this.http.delete(url);
  }
  //#endregion

  //#region Permission Area

  PA_getList(
    permissionGroupCode: string,
    districtCode: string,
    searchKey: string
    ){
    const url = this.systemApiUrl.concat(Constant.SM_PA_GET_LIST)
    .replace("{permissionGroupCode}", permissionGroupCode)
    .replace("{districtCode}", districtCode)
    .replace("{searchKey}", searchKey);    
    return this.http.get(url);
  }

  PA_getListPaging(
    permissionGroupCode: string,
    districtCode: string,
    pageIndex: string,
    pageSize: string,
    sortBy: string,
    sortOrder: string,
    searchKey: string
    ){
    const url = this.systemApiUrl.concat(Constant.SM_PA_GET_LIST_PAGING)
    .replace("{permissionGroupCode}", permissionGroupCode)
    .replace("{districtCode}", districtCode)
    .replace("{pageIndex}", pageIndex)
    .replace("{pageSize}", pageSize)
    .replace("{sortBy}", sortBy)
    .replace("{sortOrder}", sortOrder)
    .replace("{searchKey}", searchKey);    
    return this.http.get(url);
  }

  PA_getListByUserId(){
    const url = this.systemApiUrl.concat(Constant.SM_PA_GET_BY_USERID);    
    return this.http.get(url);
  }

  PA_getListByCondition(
    permissionGroupId: string,
    districtId: string
    ){
    const url = this.systemApiUrl.concat(Constant.SM_PA_GET_BY_CONDITION)
    .replace("{permissionGroupId}", permissionGroupId)
    .replace("{districtId}", districtId);    
    return this.http.get(url);
  }

  PA_getByGroupAndArea(
    permissionGroupId: string,
    districtId: string
    ){
    const url = this.systemApiUrl.concat(Constant.SM_PA_GET_BY_GROUP_AREA)
    .replace("{permissionGroupId}", permissionGroupId)
    .replace("{districtId}", districtId);    
    return this.http.get(url);
  }

  PA_getById(id: string){
    const url = this.systemApiUrl.concat(Constant.SM_PA_CRUD).replace("{id}", id);
    return this.http.get(url);
  }

  PA_create(data: PermissionAreaModel){
    const url = this.systemApiUrl.concat(Constant.SM_PA_CRUD).replace("{id}", '');
    return this.http.post(url, data);
  }

  PA_update(id: string, data: PermissionAreaModel){
    const url = this.systemApiUrl.concat(Constant.SM_PA_CRUD).replace("{id}", id);
    return this.http.put(url, data);
  }

  PA_delete(id: string){
    const url = this.systemApiUrl.concat(Constant.SM_PA_CRUD).replace("{id}", id);
    return this.http.delete(url);
  }
  getListProvince(){
    const url = this.catApiURL.concat(Constant.PROVINCE);    
    return this.http.get(url);
  }
  //#endregion
}