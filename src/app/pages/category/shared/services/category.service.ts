import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { ApiReturnModel } from '@shared/models/global.model';
import { CategoryMenuModel, MenuModel } from '../models/category.model';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  mainApiUrl = environment.MAIN_API_URL;
  //auth
  token: string;
  userId: string;

  dataSharedCategoryMenu: CategoryMenuModel[];
  dataIatCategoryMenu: CategoryMenuModel[];
  menu: MenuModel[];

  constructor(private http: HttpClient) {
    this.dataIatCategoryMenu = [{
      id: 1,
      name: "Ngành kinh tế",
      url: "category/industry-and-trade",
      category: ""
    }, {
      id: 2,
      name: "Ngành sản phẩm",
      url: "category/industry-and-trade",
      category: ""
    }, {
      id: 3,
      name: "Hàng hóa xuất nhập khẩu",
      url: "category/industry-and-trade",
      category: ""
    }, {
      id: 4,
      name: "Đơn vị kinh tế, HCSN",
      url: "category/industry-and-trade",
      category: ""
    }, {
      id: 5,
      name: "Lĩnh vực công thương",
      url: "category/industry-and-trade",
      category: ""
    }, {
      id: 6,
      name: "Chỉ tiêu công thương",
      url: "category/industry-and-trade",
      category: ""
    }, {
      id: 7,
      name: "Dịch vụ xuất nhập khẩu",
      url: "category/industry-and-trade",
      category: ""
    }, {
      id: 8,
      name: "Hàng hóa, dịch vụ bình ổn giá",
      url: "category/industry-and-trade",
      category: ""
    }, {
      id: 9,
      name: "Đơn vị tính",
      url: "category/industry-and-trade",
      category: ""
    }, {
      id: 10,
      name: "Thiết bị SX/KD LPG/LNG/CNG",
      url: "category/industry-and-trade",
      category: ""
    }, {
      id: 11,
      name: "Thiết bị SX/KD hóa chất",
      url: "category/industry-and-trade",
      category: ""
    }, {
      id: 12,
      name: "Thiết bị SX/KD rượu",
      url: "category/industry-and-trade",
      category: ""
    }, {
      id: 13,
      name: "Thiết bị SX/KD phát điện",
      url: "category/industry-and-trade",
      category: ""
    }, {
      id: 14,
      name: "Thiết bị SX/KD thực phẩm",
      url: "category/industry-and-trade",
      category: ""
    }, {
      id: 15,
      name: "Thiết bị SX/KD xăng dầu",
      url: "category/industry-and-trade",
      category: ""
    }, {
      id: 16,
      name: "Thiết bị SX/KD thuốc lá",
      url: "category/industry-and-trade",
      category: ""
    }, {
      id: 17,
      name: "Thiết bị SX/KD lĩnh vực CT",
      url: "category/industry-and-trade",
      category: ""
    }, {
      id: 18,
      name: "Thực phẩm tươi sống",
      url: "category/industry-and-trade",
      category: ""
    }, {
      id: 19,
      name: "Chất lượng sản phẩm",
      url: "category/industry-and-trade",
      category: ""
    }, {
      id: 20,
      name: "Sản phẩm công nghiệp",
      url: "category/industry-and-trade",
      category: ""
    }, {
      id: 21,
      name: "Cơ quan ban hành văn bản",
      url: "category/industry-and-trade",
      category: ""
    }, {
      id: 22,
      name: "Văn bản quy phạm pháp luật",
      url: "category/industry-and-trade",
      category: ""
    }, {
      id: 23,
      name: "Ngành công nghiệp hỗ trợ",
      url: "category/industry-and-trade",
      category: ""
    }, {
      id: 24,
      name: "Thị trường hàng hóa",
      url: "category/industry-and-trade",
      category: ""
    }, {
      id: 25,
      name: "Hóa chất",
      url: "category/industry-and-trade",
      category: ""
    }, {
      id: 26,
      name: "Lĩnh vực công nghiệp",
      url: "category/industry-and-trade",
      category: ""
    }, {
      id: 27,
      name: "Lĩnh vực thương mại",
      url: "category/industry-and-trade",
      category: ""
    }, {
      id: 28,
      name: "Lĩnh vực năng lượng",
      url: "category/industry-and-trade",
      category: ""
    }];

    this.dataSharedCategoryMenu = [{
      id: 1,
      name: "Đơn vị hành chính",
      url: "category/shared",
      category: ""
    }, {
      id: 2,
      name: "Dân tộc",
      url: "category/shared",
      category: ""
    }, {
      id: 3,
      name: "Tôn giáo",
      url: "category/shared",
      category: ""
    }, {
      id: 4,
      name: "Giới tính",
      url: "category/shared",
      category: ""
    }, {
      id: 5,
      name: "Quốc gia, quốc tịch",
      url: "category/shared",
      category: ""
    }, {
      id: 6,
      name: "Cơ quan, tổ chức",
      url: "category/shared",
      category: ""
    }, {
      id: 7,
      name: "Phòng ban, đơn vị trực thuộc",
      url: "category/shared",
      category: ""
    }, {
      id: 8,
      name: "Chức vụ",
      url: "category/shared",
      category: ""
    }, {
      id: 9,
      name: "Doanh nghiệp",
      url: "category/shared",
      category: ""
    }, {
      id: 10,
      name: "Tình trạng hồ sơ",
      url: "category/shared",
      category: ""
    }, {
      id: 11,
      name: "Thủ tục hành chính",
      url: "category/shared",
      category: ""
    }, {
      id: 12,
      name: "Loại văn bản",
      url: "category/shared",
      category: ""
    }, {
      id: 13,
      name: "Hồ sơ đính kèm TTHC",
      url: "category/shared",
      category: ""
    }, {
      id: 14,
      name: "Thời gian xử lý hồ sơ",
      url: "category/shared",
      category: ""
    }, {
      id: 15,
      name: "Ngành nghề kinh doanh",
      url: "category/shared",
      category: ""
    }];

    this.menu = [{
      id: "shared",
      data: this.dataSharedCategoryMenu
    }, {
      id: "iat",
      data: this.dataIatCategoryMenu
    }] as MenuModel[];
  }

  getMenu() {
    return this.menu;
  }

  getMenuItem(id, item_id) {
    let dataReturn;
    for (let submenu of this.menu) {
      if (submenu.id === id) {
        for (let item of submenu.data) {
          if (item.id === item_id) {
            dataReturn = item;
          }
        }
      }
    }
    return dataReturn;
  }

  importExcel(objClass: string, file: any) {
    const formData = new FormData();
    formData.append('File', file);
    const url = this.mainApiUrl.concat(Constant.CATEGORY_IMPORT_EXCEL).replace('{category}', objClass)
    return this.http.post(url, formData);
  }
}
