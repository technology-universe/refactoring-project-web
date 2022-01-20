import { Component, OnInit, ViewChild } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { SidebarParent } from '../models/sidebar.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { AuthService } from '@core/services/auth/auth.service';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { CacheAll } from '@core/lib/cache';
import { TTL, CacheConst } from '@app/core/constant/AnyConstant';
import { Base64 } from '@core/lib/encode';
import { environment } from '@env/environment';
import { UserDataModel } from '../models/auth.model';
import { NotificationService } from "@core/services/notification/notification.service";
import { Subscription } from 'rxjs';
import { Basic } from '@app/core/lib/basic';
import { IMqttMessage } from "ngx-mqtt";
import { NotificationMessageModel } from '@shared/models/global.model';
import { NotifyModalComponent } from '@reused/notify-modal/notify-modal.component';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { UserBPPermissionModel } from '@shared/models/user-permission.model';
import { NotificationCenterComponent } from '../notification-center/notification-center.component';
import { MainService } from '@core/services/main/main.service';
import { ObjClassModel } from '../models/main.model';
import { PermissionType } from '@core/services/permission/enums/permission.enum';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent implements OnInit {
  public uiBasicCollapsed = false;
  public samplePagesCollapsed = false;
  appVersion: string = environment.VERSION;
  activeUrl: string = "";
  sidebarData: SidebarParent[] = [];
  showMenuData: SidebarParent[] = [];
  scrollbarConfigSidebar: PerfectScrollbarConfigInterface = {};
  avatarUrl: string;
  isAdmin: boolean = false;;
  userLastname: string = "H";
  userFirstname: string = "T";
  isCollapsedSidebar: boolean = false;
  currentUser: UserDataModel = new UserDataModel;

  subscription: Subscription;
  subsFromConnectionSuccess: Subscription;
  subsFromAvatarChange: Subscription;
  subsFromCollapseMenu: Subscription;

  searchKey: string = "";

  type: string = "warning";
  content: string = "";
  title: string = "";
  @ViewChild(NotifyModalComponent) _notiModal: NotifyModalComponent;

  @ViewChild(NotificationCenterComponent) _notificationCenter: NotificationCenterComponent;
  totalNotifications: number = null;
  notificationInterval: any;

  userBPPermissionData: UserBPPermissionModel[] = [];

  listObjClasses: ObjClassModel[] = [];
  _permissionViewType: PermissionType = PermissionType.view;

  hoverName: string = "";

  constructor(private routerService: Router, public translate: TranslateService, private pubSubService: PubSubService,
    private authService: AuthService, public toast: ToastrService, public userPermService: UserPermissionService,
    private readonly notificationService: NotificationService, private mainService: MainService) {
    this.routerService.events.subscribe((val) => {
      if (val instanceof NavigationEnd) {
        this.activeUrl = location.pathname;
      }
    })

    this.subsFromAvatarChange = this.pubSubService.onChangeAvatarSubjectEvent.subscribe(data => {
      this.checkImg();
    });

    this.subsFromCollapseMenu = this.pubSubService.onCollapsedSidebarSubjectEvent.subscribe(data => {
      this.isCollapsedSidebar = this.checkIsCollapsed();
    });

    this.isAdmin = this.authService.isAdmin();

    CacheAll.setCookie(CacheConst.SIDEBAR_COLLAPSED, "non-collapsed", TTL.TOKEN);
  }

  ngOnInit() {
    this.getAllObjClasses();
    this.activeUrl = location.pathname;
    this.checkImg();
    this.getUsername();
    this.initSearchMenu("searchMenuInput");
    // this.subscribeToTopic();
    this.totalNotifications = 0;
    this.getNotificationLog();
    this.notificationInterval = setInterval(() => {
      this.getNotificationLog();
    }, 15000);
  }

  ngAfterViewInit() {
  }

  ngOnDestroy() {
    // this.subscription.unsubscribe();
    // this.subsFromConnectionSuccess.unsubscribe();
    this.subsFromAvatarChange.unsubscribe();
    this.subsFromCollapseMenu.unsubscribe();
    if (this.notificationInterval) clearInterval(this.notificationInterval);
  }

  initSidebarData() {
    this.sidebarData = [
      {
        name: "Quản trị hệ thống",
        routerLink: "/system-management",
        icon: "mdi-cogs",
        isExpand: false,
        isAdmin: true,
        child: [
          {
            name: "Quản trị người dùng",
            routerLink: "/system-management/user",
          },
          {
            name: "Phân quyền",
            routerLink: "/system-management/permission",
          },
          {
            name: "Cấu hình nhóm dữ liệu",
            routerLink: "/system-management/group-layer",
          },
          {
            name: "Cấu hình quy trình nghiệp vụ",
            routerLink: "/system-management/business-process-config",
          },
          {
            name: "Cấu hình xử lý nghiệp vụ",
            routerLink: "/system-management/business-process-permission"
          },
          {
            name: "Cấu hình hệ thống mail",
            routerLink: "/system-management/mail"
          },
          {
            name: "Cấu hình tiêu chí",
            routerLink: "/system-management/criteria-config"
          },
          {
            name: "Cấu hình thuộc tính",
            routerLink: "/system-management/field-config"
          },
          {
            name: "Cấu hình lịch công tác",
            routerLink: "/system-management/schedule"
          },
          {
            name: "Cấu hình đồng bộ",
            routerLink: "/system-management/sync-config"
          },
          {
            name: "Cấu hình sao lưu",
            routerLink: "/system-management/backup"
          },
          {
            name: "Nhật ký",
            routerLink: "/system-management/log/system"
          }
        ]
      }, {
        name: "Danh mục", //"sidebar-menu-shared-category",
        routerLink: "/category",
        icon: "mdi-format-list-bulleted",
        isExpand: false,
        isAdmin: false,
        child: [
          {
            name: "Danh mục dùng chung",
            routerLink: "/category/shared/1",
          },
          {
            name: "Danh mục ngành công thương",
            routerLink: "/category/industry-and-trade/1",
          }
        ]
      }, {
        name: "Quản lý dữ liệu",
        routerLink: "/data-management",
        icon: "mdi-layers-outline",
        isExpand: false,
        isAdmin: false,
        child: [
          {
            name: "Khai thác dữ liệu",
            routerLink: "/data-management/maps",
          },
          {
            name: "Quản lý dữ liệu mở rộng",
            routerLink: "/data-management/extended",
          }
        ]
      }, {
        name: "Thanh tra - kiểm tra",
        routerLink: "/inspection",
        icon: "mdi-account-check-outline",
        isExpand: false,
        isAdmin: false,
        child: [
          {
            name: "Quản lý kế hoạch",
            routerLink: "/inspection/plan",
            isCheckPerm: {
              objClass: this.getObjClass("InspectionPlan")
            }
          },
          {
            name: "Quản lý đoàn thanh tra",
            routerLink: "/inspection/team",
            isCheckPerm: {
              objClass: this.getObjClass("InspectionPlan")
            }
          },
          {
            name: "Quản lý thanh tra - kiểm tra",
            routerLink: "/inspection/management",
            isCheckPerm: {
              objClass: this.getObjClass("Inspection")
            }
          }
        ]
      }, {
        name: "Quản lý quy hoạch",
        routerLink: "/zoning-management",
        icon: "mdi-map",
        isExpand: false,
        isAdmin: false,
        child: [{
          name: "Dữ liệu quy hoạch",
          routerLink: "/zoning-management/data",
        },
        {
          name: "Danh mục giai đoạn",
          routerLink: "/zoning-management/stage",
        },
        {
          name: "Tổng hợp thực hiện quy hoạch",
          routerLink: "/zoning-management/planning-results",
        }]
      }, {
        name: "Quản lý chỉ tiêu",
        routerLink: "/indicators",
        icon: "mdi-gauge",
        isExpand: false,
        isAdmin: false,
        child: [
          {
            name: this.translate.instant("sidebar-menu-indicators_planning"),
            routerLink: "/indicators/planning-forecast",
          },
          {
            name: this.translate.instant("sidebar-menu-indicators"),
            routerLink: "/indicators/targets",
          },
          {
            name: this.translate.instant("sidebar-menu-indicators_valuetarget"),
            routerLink: "/indicators/add-data",
          },
          {
            name: this.translate.instant("sidebar-menu-indicators_report"),
            routerLink: "/indicators/view-report",
          },
          {
            name: this.translate.instant("sidebar-menu-indicators_icon"),
            routerLink: "/indicators/icon",
          },
        ]
      }, {
        name: "Xử lý nghiệp vụ", //"sidebar-menu-major_handling",
        routerLink: "/major-handling",
        icon: "mdi-checkbox-multiple-marked-outline",
        isExpand: false,
        isAdmin: false,
        child: [{
          name: "Quản lý quy trình",
          routerLink: "/major-handling/process-management",
        }, {
          name: "Tiêu chí thẩm định",
          routerLink: "/major-handling/criteria-management",
        }, {
          name: "Quản lý hồ sơ",
          routerLink: "/major-handling/document-management",
        }, {
          name: "Giấy chứng nhận - Giấy phép",
          routerLink: "/major-handling/certificate",
        }, {
          name: "E-Form",
          routerLink: "/major-handling/e-form",
        }]
      }, {
        name: "Báo cáo thống kê",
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
        // }, {
        //   name: "Báo cáo doanh nghiệp",
        //   routerLink: "/business-report",
        //   icon: "mdi-office-building",
        //   isExpand: false,
        //   isAdmin: false,
        //   child: [
        //     {
        //       name: "Mẫu báo cáo",
        //       routerLink: "/business-report/sample",
        //     },
        //     {
        //       name: "Cung cấp thông tin",
        //       routerLink: "/business-report/provide-infor",
        //     },
        //     {
        //       name: "Tổng hợp số liệu",
        //       routerLink: "/business-report/data-synthesis",
        //     }
        //   ]
      }, {
        name: "Chia sẻ dữ liệu",
        routerLink: "/data-sharing",
        icon: "mdi-share-variant",
        isExpand: false,
        isAdmin: true,
        child: []
      },
      {
        name: "Hồ sơ số hóa",
        routerLink: "/digitized-records",
        icon: "mdi-file-multiple",
        isExpand: false,
        isAdmin: true,
        child: []
      },
      {
        name: "Doanh nghiệp nhập liệu",
        routerLink: "/subtable",
        icon: "mdi mdi-table-edit",
        isExpand: false,
        isAdmin: true,
        child: []
      }
    ];
    this.showMenuData = this.sidebarData; //showMenu use for Search
  }

  //#region Check Permission by ObjClass
  getAllObjClasses() {
    this.mainService.getListObjClass("", "asc", "name", "", 1).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listObjClasses = result.data as ObjClassModel[];
        this.initSidebarData();
        this.getUserPBPermission();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getObjClass(code: string){
    let oc = new ObjClassModel;
    for (let obj of this.listObjClasses) {
      if (code == obj.code) {
        oc = obj;
        break;
      }
    }
    return oc;
  }

  checkPermission(objClass: ObjClassModel){
    return this.userPermService.checkPermission(objClass, this._permissionViewType)
  }
  //#endregion

  //#region User Action & Detail
  checkImg() {
    let imgUrl = CacheAll.getCookie(CacheConst.USER_IMAGE);
    this.avatarUrl = imgUrl;
    return (this.avatarUrl.toLowerCase().match(/\.(jpeg|jpg|gif|png)$/) != null);
  }

  getUsername() {
    let json = CacheAll.getCookie(CacheConst.USER_DETAIL);
    if (json) {
      let userDetail = JSON.parse(Base64.decode(CacheAll.getCookie(CacheConst.USER_DETAIL)));
      this.userLastname = userDetail.lastName;
      this.userFirstname = userDetail.firstName;
    } else {
      this.userLastname = "H";
      this.userFirstname = "T";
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
      this.toast.error(error.message);
    })
    CacheAll.deleteCookie(CacheConst.USER_TOKEN);
    CacheAll.deleteCookie(CacheConst.USER_ID);
    CacheAll.deleteCookie(CacheConst.USER_IMAGE);
    CacheAll.deleteCookie(CacheConst.USER_DETAIL);
    CacheAll.deleteCookie(CacheConst.USER_SESSION);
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
  //#endregion

  //#region Search Menu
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

  search($event) {
    this.searchKey = $event.search_string;
    this.showMenuData = this.searchMenuLocal(this.searchKey);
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

  //#endregion

  //#region for Business Process Step
  getUserPBPermission(){
    this.userPermService.getCurrentUserPBPermissionByUserId().subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.userBPPermissionData = result.data as UserBPPermissionModel[];
        for (let data of this.sidebarData){
          if (data.routerLink == "/major-handling") {
            for (let bpPerm of this.userBPPermissionData) {
              let routing = bpPerm.baseStep ? (bpPerm.baseStep.code.toLowerCase().replace("_","-")) : "";
              if (routing) data.child.push({
                name: bpPerm.baseStep.name,
                routerLink: "/major-handling/" + routing
              })
            }
          }
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  //#endregion

  //#region Notification
  //mqtt
  // subscribeToTopic() {
  //   this.subsFromConnectionSuccess = this.notificationService.onConnectSuccessfullEvent.subscribe(() => {
  //     this.subscription = this.notificationService.addTopic().subscribe((data: IMqttMessage) => {
  //       let item;
  //       if (Basic.checkValidJSONString(data.payload.toString())) {
  //         item = JSON.parse(data.payload.toString()) as NotificationMessageModel;
  //         //show notification
  //         this.title = item.Title;
  //         this.content = item.Message;
  //         this._notiModal.open();
  //       }
  //     });
  //   });
  // }

  getNotificationLog(){
    this.notificationService.getListPagingCurrentUserNotificationLog(1).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let data = result.data as ListPagingModel;
        this.totalNotifications = data.totalElements;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  formatNumberOfNotification(numberOfNotifications: number) :string{
    let showNum = "";
    if (numberOfNotifications <= 100) showNum = numberOfNotifications + "";
    else showNum = "100+";
    return showNum;
  }

  openNotificationCenter(){
    this._notificationCenter.open();
  }

  onReadNotification(){
    this.getNotificationLog();
  }
  //#endregion
}
