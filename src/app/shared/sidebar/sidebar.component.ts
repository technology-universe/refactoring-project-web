import { Component, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { SidebarParent } from '../models/sidebar.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { AuthService } from '@core/services/auth/auth.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { CacheAll } from '@core/lib/cache';
import { TTL, CacheConst } from '@app/core/constant/AnyConstant';
import { Base64 } from '@core/lib/encode';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent implements OnInit {
  public uiBasicCollapsed = false;
  public samplePagesCollapsed = false;
  activeUrl: string = "";
  sidebarData: SidebarParent[];
  showMenuData: SidebarParent[];
  scrollbarConfigSidebar: PerfectScrollbarConfigInterface = {};
  avatarUrl: string;
  isAdmin: boolean;
  userLastname: string = "T";
  userFirstname: string = "H";
  isCollapsedSidebar: boolean = false;

  constructor(private routerService: Router, public translate: TranslateService, private pubSubService: PubSubService,
    private authService: AuthService, public toast: ToastrService) {
    this.routerService.events.subscribe((val) => {
      if (val instanceof NavigationEnd) {
        this.activeUrl = location.pathname;
      }
    })

    this.pubSubService.onChangeAvatarSubjectEvent.subscribe(data => {
      this.checkImg();
    });

    this.pubSubService.onCollapsedSidebarSubjectEvent.subscribe(data => {
      this.isCollapsedSidebar = this.checkIsCollapsed();
    });

    this.isAdmin = this.authService.isAdmin();

    CacheAll.setCookie(CacheConst.SIDEBAR_COLLAPSED, "non-collapsed", TTL.TOKEN);
  }

  ngOnInit() {
    this.activeUrl = location.pathname;
    this.checkImg();
    this.getUsername();
    this.initSidebarData();
    this.initSearchMenu("searchMenuInput");
  }

  ngAfterViewInit() {
    const body = document.querySelector('body');
    // add class 'hover-open' to sidebar navitem while hover in sidebar-icon-only menu
    document.querySelectorAll('.sidebar .nav-item').forEach(function (el) {
      el.addEventListener('mouseover', function () {
        if (body.classList.contains('sidebar-icon-only')) {
          el.classList.add('hover-open');
        }
      });
      el.addEventListener('mouseout', function () {
        if (body.classList.contains('sidebar-icon-only')) {
          el.classList.remove('hover-open');
        }
      });
    });
  }

  checkImg() {
    let imgUrl = CacheAll.getCookie(CacheConst.USER_IMAGE);
    this.avatarUrl = imgUrl;
    // if (this.avatarUrl == "" || this.avatarUrl == "undefined") return false
    // else return true;
    return(this.avatarUrl.match(/\.(jpeg|jpg|gif|png)$/) != null);
  }

  getUsername() {
    let json = CacheAll.getCookie(CacheConst.USER_DETAIL);
    if (json) {
      let userDetail = JSON.parse(Base64.decode(CacheAll.getCookie(CacheConst.USER_DETAIL)));
      this.userLastname = userDetail.lastName;
      this.userFirstname = userDetail.firstName;
    } else {
      this.userLastname = "T";
      this.userFirstname = "H";
    }
  }

  submitLogout() {
    //clear old cookie
    this.authService.logout().subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code != 0) {
        this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.statusText);
    })
    CacheAll.deleteCookie("token");
    CacheAll.deleteCookie("user_id");
    CacheAll.deleteCookie("user_image_url");
    CacheAll.deleteCookie(CacheConst.USER_DETAIL);
    this.routerService.navigate(['auth'], { queryParams: {} });
  }

  hiddenSidebar() {
    this.pubSubService.onSidebarClick();
  }

  checkIsCollapsed() {
    let bool = CacheAll.getCookie(CacheConst.SIDEBAR_COLLAPSED);
    if (bool === "collapsed") return true;
    else if (bool === "non-collapsed") return false;
    else return false
  }

  initSidebarData() {
    this.sidebarData = [
      {
        name: "Quản trị hệ thống",//"sidebar-menu-system_management",
        routerLink: "/system-management",
        icon: "mdi-cogs",
        isExpand: false,
        isAdmin: true,
        child: [
          {
            name: "Quản trị người dùng",//"sidebar-menu-system_management_user",
            routerLink: "/system-management/user",
          },
          {
            name: "Phân quyền", //"sidebar-menu-system_management_bussiness_process_config",
            routerLink: "/system-management/permission",
          },
          {
            name: "Cấu hình quy trình nghiệp vụ", //"sidebar-menu-system_management_bussiness_process_config",
            routerLink: "/system-management/business-process-config",
          },
          {
            name: "Cấu hình sao lưu", //"sider-menu-system_management_backup"
            routerLink: "/system-management/backup"
          },
          {
            name: "Cấu hình hệ thống mail", //"sider-menu-system_management_mail"
            routerLink: "/system-management/mail"
          },
          {
            name: "Cấu hình đồng bộ", //"sider-menu-system_management_mail"
            routerLink: "/system-management/sync-config"
          },
          {
            name: "Nhật ký", //"sider-menu-system_management_log"mdi-history
            routerLink: "/system-management/log/system"
          }
        ]
      }, {
        name: "Danh mục dùng chung", //"sidebar-menu-shared-category",
        routerLink: "/category/shared",
        icon: "mdi-format-list-bulleted",
        isExpand: false,
        isAdmin: false,
        child: [
          {
            name: "Đơn vị hành chính",
            routerLink: "/category/shared/1",
          },
          {
            name: "Dân tộc", 
            routerLink: "/category/shared/2",
          },
          {
            name: "Tôn giáo", 
            routerLink: "/category/shared/3",
          },
          {
            name: "Giới tính", 
            routerLink: "/category/shared/4",
          },
          {
            name: "Quốc gia", 
            routerLink: "/category/shared/5",
          },
          {
            name: "Tổ chức", 
            routerLink: "/category/shared/6",
          },
          {
            name: "Phòng ban", 
            routerLink: "/category/shared/7",
          },
          {
            name: "Chức vụ", 
            routerLink: "/category/shared/8",
          },
          {
            name: "Doanh nghiệp", 
            routerLink: "/category/shared/9",
          },
          {
            name: "Tình trạng hồ sơ", 
            routerLink: "/category/shared/10",
          },
          {
            name: "Thủ tục hành chính", 
            routerLink: "/category/shared/11",
          },
          {
            name: "Loại văn bản", 
            routerLink: "/category/shared/12",
          },
          {
            name: "Hồ sơ đính kèm", 
            routerLink: "/category/shared/13",
          },
          {
            name: "Thời gian xử lí hồ sơ", 
            routerLink: "/category/shared/14",
          },
        ]
      }, {
        name: "Danh mục ngành công thương", //"sidebar-menu-iat-category",
        routerLink: "/category/industry-and-trade",
        icon: "mdi-format-list-bulleted",
        isExpand: false,
        isAdmin: false,
        child: [
          {
            name: "Ngành kinh tế",
            routerLink: "/category/industry-and-trade/1",
          },
          {
            name: "Ngành sản phẩm", 
            routerLink: "/category/industry-and-trade/2",
          },
          {
            name: "Hàng hóa xuất nhập khẩu", 
            routerLink: "/category/industry-and-trade/3",
          },
          {
            name: "Đơn vị kinh tế, HCSN", 
            routerLink: "/category/industry-and-trade/4",
          },
          {
            name: "Lĩnh vực công thương", 
            routerLink: "/category/industry-and-trade/5",
          },
          {
            name: "Chỉ tiêu công thương", 
            routerLink: "/category/industry-and-trade/6",
          },
          {
            name: "Dịch vụ xuất nhập khẩu", 
            routerLink: "/category/industry-and-trade/7",
          },
          {
            name: "Hàng hóa, dịch vụ bình ổn giá", 
            routerLink: "/category/industry-and-trade/8",
          },
          {
            name: "Đơn vị tính", 
            routerLink: "/category/industry-and-trade/9",
          },
          {
            name: "Thiết bị SX/KD LPG/LNG/CNG", 
            routerLink: "/category/industry-and-trade/10",
          },
          {
            name: "Thiết bị SX/KD hóa chất", 
            routerLink: "/category/industry-and-trade/11",
          },
          {
            name: "Thiết bị SX/KD rượu", 
            routerLink: "/category/industry-and-trade/12",
          },
          {
            name: "Thiết bị SX/KD phát điện", 
            routerLink: "/category/industry-and-trade/13",
          },
          {
            name: "Thiết bị SX/KD thực phẩm", 
            routerLink: "/category/industry-and-trade/14",
          },
          {
            name: "Thiết bị SX/KD xăng dầu", 
            routerLink: "/category/industry-and-trade/15",
          },
          {
            name: "Thiết bị SX/KD thuốc lá", 
            routerLink: "/category/industry-and-trade/16",
          },
          {
            name: "Thiết bị SX/KD lĩnh vực CT", 
            routerLink: "/category/industry-and-trade/17",
          },
          {
            name: "Thực phẩm tươi sống", 
            routerLink: "/category/industry-and-trade/18",
          },
          {
            name: "Chất lượng sản phẩm", 
            routerLink: "/category/industry-and-trade/19",
          },
          {
            name: "Sản phẩm công nghiệp", 
            routerLink: "/category/industry-and-trade/20",
          },
        ]
      },{
        name: "Xử lý nghiệp vụ", //"sidebar-menu-major_handling",
        routerLink: "/major-handling",
        icon: "mdi-checkbox-multiple-marked-outline",
        isExpand: false,
        isAdmin: false,
        child: []
      }, {
        name: "Quản lý dữ liệu", //"sidebar-menu-data_management",
        routerLink: "/data-management",
        icon: "mdi-layers-outline",
        isExpand: false,
        isAdmin: false,
        child: []
      }, {
        name: "Quản lý quy hoạch", //"sidebar-menu-zoning",
        routerLink: "/zoning-management",
        icon: "mdi-map",
        isExpand: false,
        isAdmin: false,
        child: [{
          name: "Dữ liệu quy hoạch", //"sidebar-menu-zoning",
          routerLink: "/zoning-management/data",
        },
        {
          name: "Danh mục giai đoạn", //"sidebar-menu-zoning-stage",
          routerLink: "/zoning-management/stage",
        }]
      }, {
        name: "Quản lý chỉ tiêu", //"sidebar-menu-indicators",
        routerLink: "/indicators",
        icon: "mdi-gauge",
        isExpand: false,
        isAdmin: false,
        child: [
          {
            name: "Quản lý kế hoạch chỉ tiêu", //"sidebar-menu-indicators_planning",
            routerLink: "/indicators/planning",
          },
          {
            name: "Cập nhật dữ liệu cho các chỉ tiêu", //"sidebar-menu-indicators_target",
            routerLink: "/indicators/value-target",
          },
          {
            name: "Xem báo cáo", //"sidebar-menu-indicators_report",
            routerLink: "/indicators/report",
          }
        ]
      }, {
        name: "Báo cáo thống kê", //"sidebar-menu-statistic",
        routerLink: "/statistic",
        icon: "mdi-chart-line",
        isExpand: false,
        isAdmin: false,
        child: [{
          name: "Dữ liệu",
          routerLink: "/statistic/data",
        },
        {
          name: "Hồ sơ - Giấy phép",
          routerLink: "/statistic/profile-license",
        },
        {
          name: "Mẫu báo cáo",
          routerLink: "/statistic/sample",
        }]
      }, {
        name: "Báo cáo doanh nghiệp", //"sidebar-menu-business_report",
        routerLink: "/business-report",
        icon: "mdi-office-building",
        isExpand: false,
        isAdmin: false,
        child: [
          {
            name: "Mẫu báo cáo", //"sidebar-menu-business_report_sample",
            routerLink: "/business-report/sample",
          },
          {
            name: "Cung cấp thông tin", //"sidebar-menu-business_report_provide_infor",
            routerLink: "/business-report/provide-infor",
          },
          {
            name: "Tổng hợp số liệu", //"sidebar-menu-business_report_data_synthesis",
            routerLink: "/business-report/data-synthesis",
          }
        ]
      }, {
        name: "Chia sẻ dữ liệu", //"sidebar-menu-data_sharing",
        routerLink: "/data-sharing",
        icon: "mdi-share-variant",
        isExpand: false,
        isAdmin: true,
        child: []
      }
    ];
    this.showMenuData = this.sidebarData;
  }

  searchMenuLocal(str: string) {
    str = str.toLowerCase();
    let returnData = [] as SidebarParent[];
    for (let data of this.sidebarData) {
      if (data.name.toLowerCase().includes(str)) returnData.push(data);
      else if (data.child.length > 0) {
        for (let child of data.child) {
          if (child.name.toLowerCase().includes(str)) {
            data.isExpand = true;
            returnData.push(data);
            break;
          };
        }
      }
    }
    return returnData;
  }

  initSearchMenu(divId) {
    let searchDom = document.getElementById(divId) as HTMLInputElement;
    searchDom.addEventListener("keydown", this.delay(function (e) {
      if (searchDom.value) {
        this.showMenuData = this.searchMenuLocal(searchDom.value);
        return;
      } else {
        this.showMenuData = this.sidebarData;
      }
    }, 300).bind(this));
  }

  delay(callback, ms) {
    var timer;
    return function () {
      var context = this, args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function () {
        callback.apply(context, args);
      }, ms || 0);
    };
  }
}
