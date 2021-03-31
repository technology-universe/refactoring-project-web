import { Injectable } from '@angular/core';
import {GroupPermissionModel, PermissionModel} from '../models/permission.model';
import {environment} from '@env/environment';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {Constant} from '@core/Constant';
import {ApiReturnModel} from '@shared/models/global.model';

@Injectable({
  providedIn: 'root'
})
export class PermissionService {
  //auth
  apiUrl = environment.backEndApiURL;
  token: string;
  
  sampleGroupPermission: GroupPermissionModel[] = [
    {
      id: 1,
      group_permission_name : "Quản trị người dùng",
      group_permission_alias : "Quản trị người dùng",
      group_permission_members: [1,2,3,4,5],
      group_permission_usersId : [2]
    },
    {
      id: 2,
      group_permission_name : "Quản lý danh mục",
      group_permission_alias : "Quản lý danh mục",
      group_permission_members: [6,7,8,9,10],
      group_permission_usersId : [1,2]
    },
    
  ]

  samplePermission: PermissionModel[] = [
    {
      id: 1,
      permission_name : "Chức năng 1",
      permission_url : "user/get-all",
      permission_alias : "Lấy danh sách người dùng",
    },{
      id: 2,
      permission_name : "Chức năng 2",
      permission_url : "user/get-detail",
      permission_alias : "Chi tiết người dùng",
    },{
      id: 3,
      permission_name : "Chức năng 3",
      permission_url : "user/create",
      permission_alias : "Tạo người dùng",
    },{
      id: 4,
      permission_name : "Chức năng 4",
      permission_url : "user/update",
      permission_alias : "Sửa người dùng",
    },{
      id: 5,
      permission_name : "Chức năng 5",
      permission_url : "user/delete",
      permission_alias : "Xóa người dùng",
    },{
      id: 6,
      permission_name : "Chức năng 6",
      permission_url : "caterogy/get-all",
      permission_alias : "Lấy danh sách danh mục",
    },{
      id: 7,
      permission_name : "Chức năng 7",
      permission_url : "caterogy/get-detail",
      permission_alias : "Chi tiết danh mục",
    },{
      id: 8,
      permission_name : "Chức năng 8",
      permission_url : "caterogy/create",
      permission_alias : "Tạo danh mục",
    },{
      id: 9,
      permission_name : "Chức năng 9",
      permission_url : "caterogy/update",
      permission_alias : "Sửa danh mục",
    },{
      id: 10,
      permission_name : "Chức năng 10",
      permission_url : "caterogy/delete",
      permission_alias : "Xóa danh mục",
    }
  ]


  //truyền thêm token xác thực khi gọi api ở comp
  constructor( private http: HttpClient) {

  }

  getAllGroupPermission() {
    return this.sampleGroupPermission;
  }

  getAllPermission() {
   return this.samplePermission;
  }

  getGroupPermissionDetail(groupId: number){
    let data;
    for (let item of this.sampleGroupPermission){
      if (item.id === groupId) data = item;
    }
    return data;
  }
}
