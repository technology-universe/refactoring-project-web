import { Injectable } from '@angular/core';
import { GroupPermissionModel, PermissionModel, _GroupPermissionModel, ActionGroupPermissionModel } from '../models/permission.model';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-system/Constant';
import { ApiReturnModel } from '@shared/models/global.model';
import { CacheAll } from '@core/lib/cache';

@Injectable({
  providedIn: 'root'
})
export class PermissionService {
  //auth
  systemApiUrl = environment.SYSTEM_API_URL;
  token: string;
  
  sampleGroupPermission: GroupPermissionModel[] = [
    {
      id: 1,
      group_permission_name : "Administrator",
      group_permission_alias : "Quản trị viên",
    },
    {
      id: 2,
      group_permission_name : "Quản trị hệ thống",
      group_permission_alias : "Quản trị người dùng",
    },
    {
      id: 3,
      group_permission_name : "Quản lý danh mục chung",
      group_permission_alias : "Quản lý danh mục chung",
    },
    {
      id: 4,
      group_permission_name : "Quản lý danh mục ngành công thương",
      group_permission_alias : "Quản lý danh mục ngành công thương",
    },
    {
      id: 5,
      group_permission_name : "Quản lý dữ liệu năng lượng",
      group_permission_alias : "Quản lý dữ liệu năng lượng",
    }
  ]

  allPermission: PermissionModel[] = [ 
    {
      id: 1,
      module: "QTHT",
      permission_name : "Chức năng 1.1",
      permission_url : "user",
      permission_alias : "Quản lý người dùng",
      permission_action: {
        view : 0,
        create : 0,
        edit : 0,
        delete : 0,
        sync : 0
      }
    },{
      id: 2,
      module: "QTHT",
      permission_name : "Chức năng 1.2",
      permission_url : "config",
      permission_alias : "Cấu hình hệ thống",
      permission_action: {
        view : 0,
        create : 0,
        edit : 0,
        delete : 0,
        sync : 0
      }
    },{
      id: 3,
      module: "QTHT",
      permission_name : "Chức năng 1.3",
      permission_url : "permission",
      permission_alias : "Phân quyền",
      permission_action: {
        view : 0,
        create : 0,
        edit : 0,
        delete : 0,
        sync : 0
      }
    },{
      id: 4,
      module: "QTHT",
      permission_name : "Chức năng 1.4",
      permission_url : "mail",
      permission_alias : "Cấu hình Mail",
      permission_action: {
        view : 0,
        create : 0,
        edit : 0,
        delete : 0,
        sync : 0
      }
    },{
      id: 5,
      module: "QLDM",
      permission_name : "Chức năng 2.1",
      permission_url : "category/area",
      permission_alias : "Danh mục Đơn vị hành chính",
      permission_action: {
        view : 0,
        create : 0,
        edit : 0,
        delete : 0,
        sync : 0
      }
    },{
      id: 6,
      module: "QLDM",
      permission_name : "Chức năng 2.2",
      permission_url : "category/gender",
      permission_alias : "Danh mục Giới tính",
      permission_action: {
        view : 0,
        create : 0,
        edit : 0,
        delete : 0,
        sync : 0
      }
    },{
      id: 7,
      module: "QLDM",
      permission_name : "Chức năng 2.3",
      permission_url : "category/nation",
      permission_alias : "Danh mục Dân tộc",
      permission_action: {
        view : 0,
        create : 0,
        edit : 0,
        delete : 0,
        sync : 0
      }
    },{
      id: 8,
      module: "QLDM",
      permission_name : "Chức năng 2.4",
      permission_url : "category/religion",
      permission_alias : "Danh mục Tôn giáo",
      permission_action: {
        view : 0,
        create : 0,
        edit : 0,
        delete : 0,
        sync : 0
      }
    },{
      id: 9,
      module: "QLDM",
      permission_name : "Chức năng 2.5",
      permission_url : "category/company",
      permission_alias : "Danh mục Doanh nghiệp",
      permission_action: {
        view : 0,
        create : 0,
        edit : 0,
        delete : 0,
        sync : 0
      }
    },{
      id: 10,
      module: "QLDL",
      permission_name : "Chức năng 3.1",
      permission_url : "data/gas",
      permission_alias : "Dữ liệu khí Gas",
      permission_action: {
        view : 0,
        create : 0,
        edit : 0,
        delete : 0,
        sync : 0
      }
    },{
      id: 11,
      module: "QLDL",
      permission_name : "Chức năng 3.2",
      permission_url : "data/petro",
      permission_alias : "Dữ liệu Cây xăng",
      permission_action: {
        view : 0,
        create : 0,
        edit : 0,
        delete : 0,
        sync : 0
      }
    },{
      id: 12,
      module: "QLDL",
      permission_name : "Chức năng 3.3",
      permission_url : "data/industrial-clusters ",
      permission_alias : "Dữ liệu Cụm Công nghiệp",
      permission_action: {
        view : 0,
        create : 0,
        edit : 0,
        delete : 0,
        sync : 0
      }
    },{
      id: 13,
      module: "QLDL",
      permission_name : "Chức năng 3.4",
      permission_url : "data/wine",
      permission_alias : "Dữ liệu DN Sản xuất rượu",
      permission_action: {
        view : 0,
        create : 0,
        edit : 0,
        delete : 0,
        sync : 0
      }
    }
  ]

  samplePermissionForQTHT: PermissionModel[] = [
    {
      id: 1,
      module: "QTHT",
      permission_name : "Chức năng 1.1",
      permission_url : "user",
      permission_alias : "Quản lý người dùng",
      permission_action: {
        view : 1,
        create : 1,
        edit : 1,
        delete : 1,
        sync : 0
      }
    },{
      id: 2,
      module: "QTHT",
      permission_name : "Chức năng 1.2",
      permission_url : "config",
      permission_alias : "Cấu hình hệ thống",
      permission_action: {
        view : 1,
        create : 1,
        edit : 1,
        delete : 1,
        sync : 0
      }
    },{
      id: 3,
      module: "QTHT",
      permission_name : "Chức năng 1.3",
      permission_url : "permission",
      permission_alias : "Phân quyền",
      permission_action: {
        view : 1,
        create : 1,
        edit : 1,
        delete : 1,
        sync : 0
      }
    },{
      id: 4,
      module: "QTHT",
      permission_name : "Chức năng 1.4",
      permission_url : "mail",
      permission_alias : "Cấu hình Mail",
      permission_action: {
        view : 1,
        create : 1,
        edit : 1,
        delete : 1,
        sync : 0
      }
    }
  ]

  samplePermissionForQLDMC: PermissionModel[] = [
    {
      id: 5,
      module: "QLDM",
      permission_name : "Chức năng 2.1",
      permission_url : "category/area",
      permission_alias : "Danh mục Đơn vị hành chính",
      permission_action: {
        view : 1,
        create : 1,
        edit : 1,
        delete : 1,
        sync : 2
      }
    },{
      id: 6,
      module: "QLDM",
      permission_name : "Chức năng 2.2",
      permission_url : "category/gender",
      permission_alias : "Danh mục Giới tính",
      permission_action: {
        view : 1,
        create : 1,
        edit : 1,
        delete : 1,
        sync : 2
      }
    },{
      id: 7,
      module: "QLDM",
      permission_name : "Chức năng 2.3",
      permission_url : "category/nation",
      permission_alias : "Danh mục Dân tộc",
      permission_action: {
        view : 1,
        create : 1,
        edit : 1,
        delete : 1,
        sync : 1
      }
    },{
      id: 8,
      module: "QLDM",
      permission_name : "Chức năng 2.4",
      permission_url : "category/religion",
      permission_alias : "Danh mục Tôn giáo",
      permission_action: {
        view : 1,
        create : 1,
        edit : 1,
        delete : 1,
        sync : 1
      }
    }
  ]

  samplePermissionForQLDMNCT: PermissionModel[] = [
    {
      id: 9,
      module: "QLDM",
      permission_name : "Chức năng 2.5",
      permission_url : "category/company",
      permission_alias : "Danh mục Doanh nghiệp",
      permission_action: {
        view : 1,
        create : 1,
        edit : 1,
        delete : 1,
        sync : 1
      }
    }
  ]

  samplePermissionForQLDLNL: PermissionModel[] = [
    {
      id: 10,
      module: "QLDL",
      permission_name : "Chức năng 3.1",
      permission_url : "data/gas",
      permission_alias : "Dữ liệu khí Gas",
      permission_action: {
        view : 1,
        create : 1,
        edit : 1,
        delete : 1,
        sync : 0
      }
    },{
      id: 11,
      module: "QLDL",
      permission_name : "Chức năng 3.2",
      permission_url : "data/petro",
      permission_alias : "Dữ liệu Cây xăng",
      permission_action: {
        view : 1,
        create : 1,
        edit : 1,
        delete : 1,
        sync : 0
      }
    }
  ]

  samplePermissionForAdmin: PermissionModel[] = [
    {
      id: 1,
      module: "QTHT",
      permission_name : "Chức năng 1.1",
      permission_url : "user",
      permission_alias : "Quản lý người dùng",
      permission_action: {
        view : 1,
        create : 1,
        edit : 1,
        delete : 1,
        sync : 1
      }
    },{
      id: 2,
      module: "QTHT",
      permission_name : "Chức năng 1.2",
      permission_url : "config",
      permission_alias : "Cấu hình hệ thống",
      permission_action: {
        view : 1,
        create : 1,
        edit : 1,
        delete : 1,
        sync : 1
      }
    },{
      id: 3,
      module: "QTHT",
      permission_name : "Chức năng 1.3",
      permission_url : "permission",
      permission_alias : "Phân quyền",
      permission_action: {
        view : 1,
        create : 1,
        edit : 1,
        delete : 1,
        sync : 1
      }
    },{
      id: 4,
      module: "QTHT",
      permission_name : "Chức năng 1.4",
      permission_url : "mail",
      permission_alias : "Cấu hình Mail",
      permission_action: {
        view : 1,
        create : 1,
        edit : 1,
        delete : 1,
        sync : 1
      }
    },{
      id: 5,
      module: "QLDM",
      permission_name : "Chức năng 2.1",
      permission_url : "category/area",
      permission_alias : "Danh mục Đơn vị hành chính",
      permission_action: {
        view : 1,
        create : 1,
        edit : 1,
        delete : 1,
        sync : 1
      }
    },{
      id: 6,
      module: "QLDM",
      permission_name : "Chức năng 2.2",
      permission_url : "category/gender",
      permission_alias : "Danh mục Giới tính",
      permission_action: {
        view : 1,
        create : 1,
        edit : 1,
        delete : 1,
        sync : 1
      }
    },{
      id: 7,
      module: "QLDM",
      permission_name : "Chức năng 2.3",
      permission_url : "category/nation",
      permission_alias : "Danh mục Dân tộc",
      permission_action: {
        view : 1,
        create : 1,
        edit : 1,
        delete : 1,
        sync : 1
      }
    },{
      id: 8,
      module: "QLDM",
      permission_name : "Chức năng 2.4",
      permission_url : "category/religion",
      permission_alias : "Danh mục Tôn giáo",
      permission_action: {
        view : 1,
        create : 1,
        edit : 1,
        delete : 1,
        sync : 1
      }
    },{
      id: 9,
      module: "QLDM",
      permission_name : "Chức năng 2.5",
      permission_url : "category/company",
      permission_alias : "Danh mục Doanh nghiệp",
      permission_action: {
        view : 1,
        create : 1,
        edit : 1,
        delete : 1,
        sync : 1
      }
    },{
      id: 10,
      module: "QLDL",
      permission_name : "Chức năng 3.1",
      permission_url : "data/gas",
      permission_alias : "Dữ liệu khí Gas",
      permission_action: {
        view : 1,
        create : 1,
        edit : 1,
        delete : 1,
        sync : 1
      }
    },{
      id: 11,
      module: "QLDL",
      permission_name : "Chức năng 3.2",
      permission_url : "data/petro",
      permission_alias : "Dữ liệu Cây xăng",
      permission_action: {
        view : 1,
        create : 1,
        edit : 1,
        delete : 1,
        sync : 1
      }
    },{
      id: 12,
      module: "QLDL",
      permission_name : "Chức năng 3.3",
      permission_url : "data/industrial-clusters ",
      permission_alias : "Dữ liệu Cụm Công nghiệp",
      permission_action: {
        view : 1,
        create : 1,
        edit : 1,
        delete : 1,
        sync : 1
      }
    },{
      id: 13,
      module: "QLDL",
      permission_name : "Chức năng 3.4",
      permission_url : "data/wine",
      permission_alias : "Dữ liệu DN Sản xuất rượu",
      permission_action: {
        view : 1,
        create : 1,
        edit : 1,
        delete : 1,
        sync : 1
      }
    }
  ]

  GP_sampleData: _GroupPermissionModel = {
    code: "",
    ​​createdAt: "",
    ​​​​id: "",
    ​​​​name: "",
    ​​​​status: 0,
    ​​​​statusUpdAt: "",
    ​​​​updatedAt: ""
  }

  //truyền thêm token xác thực khi gọi api ở comp
  constructor( private http: HttpClient) {
    this.token = CacheAll.getCookie("token");
  }

  getGP_allData() {
    return this.sampleGroupPermission;
  }

  getAllPermission() {
   return this.allPermission;
  }

  getGroupPermissionDetail(groupId: number){
    let data;
    for (let item of this.sampleGroupPermission){
      if (item.id === groupId) data = item;
    }
    return data;
  }

  getPermissionByGroup(groupId: number) {
    switch (groupId) {
      case 1:
        return this.samplePermissionForAdmin;
      case 2:
        return this.samplePermissionForQTHT;
      case 3:
        return this.samplePermissionForQLDMC;
      case 4:
        return this.samplePermissionForQLDMNCT;
      case 5:
        return this.samplePermissionForQLDLNL;
      default:
        return this.allPermission;
    }
  }

  //group permission
  GP_getListPaging(page: number, sort: string, sortBy:string, searchKey: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = this.systemApiUrl.concat(Constant.SM_GP_LIST_PAGING)
                                        .replace("{page}", "" + page)
                                        .replace("{sort}", sort)
                                        .replace("{sortBy}", sortBy)
                                        .replace("{searchKey}", searchKey);    
    return this.http.get(url, {headers: headers});
  }

  GP_getList(searchKey: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = this.systemApiUrl.concat(Constant.SM_GP_GET_LIST)
                                        .replace("{searchKey}", searchKey);    
    return this.http.get(url, {headers: headers});
  }

  GP_detail(id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = this.systemApiUrl.concat(Constant.SM_GP_DETAIL).replace("{id}", id);    
    return this.http.get(url, {headers: headers});
  }

  GP_create(data: ActionGroupPermissionModel){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = this.systemApiUrl.concat(Constant.SM_GP_CREATE);    
    return this.http.post(url, data, {headers: headers});
  }

  GP_update(id: string, data: ActionGroupPermissionModel){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = this.systemApiUrl.concat(Constant.SM_GP_UPDATE).replace("{id}", id);    
    return this.http.put(url, data, {headers: headers});
  }

  GP_delete(id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = this.systemApiUrl.concat(Constant.SM_GP_DELETE).replace("{id}", id);    
    return this.http.delete(url, {headers: headers});
  }

  GP_changeStatus(id: string, status: boolean){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    let data = {
      status: status ? 1 : 0
    }
    const url = this.systemApiUrl.concat(Constant.SM_GP_UPDATE).replace("{id}", id);    
    return this.http.put(url, data, {headers: headers});
  }

  //permission
  getListPagingPermission(page: number, sort: string, sortBy:string, searchKey: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = this.systemApiUrl.concat(Constant.SM_PERM_LIST_PAGING)
                                        .replace("{page}", "" + page)
                                        .replace("{sort}", sort)
                                        .replace("{sortBy}", sortBy)
                                        .replace("{searchKey}", searchKey);    
    return this.http.get(url, {headers: headers});
  }

  getListPermission(searchKey: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = this.systemApiUrl.concat(Constant.SM_PERM_GET_LIST)
                                        .replace("{searchKey}", searchKey);    
    return this.http.get(url, {headers: headers});
  }
}
