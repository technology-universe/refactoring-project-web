import { Component, Inject, Input, OnInit, ViewChild } from '@angular/core';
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
import { NotificationService } from '@core/services/notification/notification.service';
import { Subscription } from 'rxjs';
import { NotifyModalComponent } from '@reused/notify-modal/notify-modal.component';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { UserBPPermissionModel } from '@shared/models/user-permission.model';
import { NotificationCenterComponent } from '../notification-center/notification-center.component';
import { MainService } from '@core/services/main/main.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ObjClassModel } from '../models/main.model';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { SystemRoutingEnum } from '@shared/enums/routing.enum';
import { APP_BASE_HREF } from '@angular/common';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { UserService } from '@app/core/services/user/user.service';
import { RestrictStatusType } from '../enums/restrict-status-type.enum';
import { isHGI } from '@app/core/lib/check-province-code';
import { GlobalVariables } from '@app/core/constant/global-variables';
import { PermissionService } from '@app/pages/system-management/shared/services/permission.service';
import { CookieService } from 'ngx-cookie-service';
import { getUserFeature } from '@app/core/utils/user-params.util';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
})
export class SidebarComponent implements OnInit {
  //#region Input, Output

  @ViewChild(NotifyModalComponent) _notiModal: NotifyModalComponent;
  @ViewChild('limitModal') _limitInformationModal: ConfirmModalComponent;
  @ViewChild('provideModal') _provideInformationModal: ConfirmModalComponent;
  @ViewChild('againstModal') _againstInformationModal: ConfirmModalComponent;
  @ViewChild(NotificationCenterComponent)
  _notificationCenter: NotificationCenterComponent;

  @Input() set menu(value: SidebarParent[]) {
    this._showMenuData = value;
    if (this._showMenuData?.length) {
      this.configActiveRouterLink();
      this.configActiveRouterLinkInformation();
      this.configMajorHandlingMenu();
    }
  }
  get showMenuData(): SidebarParent[] {
    return this.searchMenuLocal() ?? [];
  }

  //#endregion

  //#region Constant

  readonly ENVIRONMENT = environment;
  readonly information = GlobalVariables.information;

  //#endregion

  //#region Variable

  public uiBasicCollapsed = false;
  public samplePagesCollapsed = false;
  userFeature = getUserFeature();
  appVersion: string = environment.VERSION;
  activeUrl: string = '';
  sidebarData: SidebarParent[] = [];
  sidebarEntData: SidebarParent = new SidebarParent();
  _showMenuData: SidebarParent[] = [];
  scrollbarConfigSidebar: PerfectScrollbarConfigInterface = {
    suppressScrollX: false,
  };
  scrollbarConfigMinimalSidebar: PerfectScrollbarConfigInterface = {
    suppressScrollX: true,
  };
  avatarUrl: string;
  isAdmin: boolean = false;
  isSuperAdmin: boolean = false;
  isEnt: boolean = false;
  isHGI = isHGI;
  userLastname: string = 'H';
  userFirstname: string = 'T';
  isCollapsedSidebar: boolean = false;
  currentUser: UserDataModel = new UserDataModel();

  subscription: Subscription;
  subsFromConnectionSuccess: Subscription;
  subsFromAvatarChange: Subscription;
  subsFromCollapseMenu: Subscription;

  searchKey: string = '';

  type: string = 'warning';
  content: string = '';
  title: string = '';
  totalNotifications: number = null;
  notificationInterval: any;

  userBPPermissionData: UserBPPermissionModel[] = [];

  listObjClasses: ObjClassModel[] = [];
  _permissionViewType: PermissionType = PermissionType.view;
  isPOCEnvironment: boolean = false;

  hoverName: string = '';
  homeUrl: string = '';

  // Limit Information Modal
  public limitTitle: string = 'Xác nhận Yêu cầu hạn chế xử lý dữ liệu cá nhân';
  public limitSubTitle: string =
    'Sau khi thực hiện gửi yêu cầu, dữ liệu cá nhân sẽ không cho phép quản trị viên chỉnh sửa trong vòng 72 giờ!';
  public limitModalType: string = 'deactive';

  // Provide Information Modal
  public provideTitle: string = 'Xác nhận Yêu cầu cung cấp dữ liệu cá nhân';
  public provideSubTitle: string =
    'Sau khi thực hiện gửi yêu cầu, hệ thống sẽ tiến hành gửi dữ liệu cá nhân về mail của người dùng trong vòng 72 giờ!';
  public provideModalType: string = 'provide';

  public againstTitle: string = 'Phản đối xử lý dữ liệu cá nhân';
  public againstSubTitle: string =
    'Sau khi thực hiện thành công, hệ thống sẽ gửi mail về người quản trị để phản đối Bên Kiểm soát dữ liệu cá nhân nhằm ngăn chặn hoặc hạn chế tiết lộ dữ liệu cá nhân hoặc sử dụng cho mục đích quảng cáo, tiếp thị trong vòng 72 giờ!';
  public againstModalType: string = 'sendmail';

  //#endregion

  //#region Constructor

  constructor(
    private routerService: Router,
    public translate: TranslateService,
    private pubSubService: PubSubService,
    private authService: AuthService,
    public toast: ToastrService,
    public userPermService: UserPermissionService,
    private readonly notificationService: NotificationService,
    private mainService: MainService,
    private basicService: BasicService,
    private userService: UserService,
    private _cookieService: CookieService,
    @Inject(APP_BASE_HREF) public baseHref: string
  ) {
    this.isPOCEnvironment = basicService.isPOCEnvironment();

    this.routerService.events.subscribe((val) => {
      if (val instanceof NavigationEnd) {
        this.configActiveRouterLink();
        this.configActiveRouterLinkInformation();
      }
    });

    this.subsFromAvatarChange =
      this.pubSubService.onChangeAvatarSubjectEvent.subscribe((data) => {
        this.checkImg();
      });

    this.subsFromCollapseMenu =
      this.pubSubService.onCollapsedSidebarSubjectEvent.subscribe((data) => {
        this.isCollapsedSidebar = this.checkIsCollapsed();
      });

    this.isAdmin = this.authService.isAdmin();
    this.isSuperAdmin = this.authService.isSuperAdmin();
    this.isEnt = this.authService.isEnt();

    CacheAll.setCookie(
      CacheConst.SIDEBAR_COLLAPSED,
      'non-collapsed',
      TTL.TOKEN
    );
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit() {
    this.getAllObjClasses();
    // this.getListPermissionAreaByUserId();
    this.activeUrl = this.getMainRouterURL();
    this.checkImg();
    this.getUsername();
    this.initSearchMenu('searchMenuInput');
    this.totalNotifications = 0;
    this.getNotificationLog();
    this.notificationInterval = setInterval(() => {
      const visibilityState = document.visibilityState;
      if (visibilityState === 'visible') {
        this.getNotificationLog();
      }
    }, 60000);
    this.setHomeUrl();
  }

  ngOnDestroy() {
    this.subsFromAvatarChange.unsubscribe();
    this.subsFromCollapseMenu.unsubscribe();
    if (this.notificationInterval) clearInterval(this.notificationInterval);
  }

  //#endregion

  //#region Event

  search($event) {
    this.searchKey = $event.search_string;
  }

  hiddenSidebar() {
    this.pubSubService.onSidebarClick(null);
  }

  // handleLimitInformation($event) {
  //   $event.stopPropagation();
  //   const restrictStatusType = RestrictStatusType.Limit;
  //   this._limitInformationModal.open(restrictStatusType);
  // }

  // handleProvideInformation($event) {
  //   $event.stopPropagation();
  //   const restrictStatusType = RestrictStatusType.Provide;
  //   this._provideInformationModal.open(restrictStatusType);
  // }

  // handleSubmitLimitInformation($event) {
  //   this._limitInformationModal.close();
  //   const restrictStatusType = $event as RestrictStatusType;
  //   this.userService.notify(restrictStatusType).subscribe(
  //     (rs) => {
  //       let result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         this.toast.success(result.message);
  //       } else {
  //         if (!this.authService.checkInvalidResponse(result))
  //           this.toast.error(result.message);
  //       }
  //     },
  //     (error) => {
  //       this.toast.error(error.message);
  //     }
  //   );
  // }

  // handleSubmitProvideInformation($event) {
  //   this._provideInformationModal.close();
  //   const restrictStatusType = $event as RestrictStatusType;
  //   this.userService.notify(restrictStatusType).subscribe(
  //     (rs) => {
  //       let result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         this.toast.success(result.message);
  //       } else {
  //         if (!this.authService.checkInvalidResponse(result))
  //           this.toast.error(result.message);
  //       }
  //     },
  //     (error) => {
  //       this.toast.error(error.message);
  //     }
  //   );
  // }

  // handleAgainstInformation($event) {
  //   $event.stopPropagation();
  //   this._againstInformationModal.open(null);
  // }

  // handleSubmitAgainstInformation($event) {
  //   this._againstInformationModal.close();
  //   this.userService.notify(RestrictStatusType.Against).subscribe(
  //     (rs) => {
  //       let result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         this.toast.success(result.message);
  //       } else {
  //         if (!this.authService.checkInvalidResponse(result))
  //           this.toast.error(result.message);
  //       }
  //     },
  //     (error) => {
  //       this.toast.error(error.message);
  //     }
  //   );
  // }

  //#endregion

  //#region Data

  getAllObjClasses() {
    this.mainService.getListObjClass_V2('', 'asc', 'name', '', 1).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listObjClasses = result.data as ObjClassModel[];
          this.basicService.listObjClass = this.listObjClasses;
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  submitLogout() {
    //clear old cookie
    this.authService.logout().subscribe(
      (rs) => {
        const idTokenSSO = CacheAll.getCookie(CacheConst.USER_TOKEN_SSO_ID);
        const logoutSSOUrl = environment?.LOGOUT_SSO_URL;

        CacheAll.deleteCookie(CacheConst.USER_TOKEN);
        CacheAll.deleteCookie(CacheConst.USER_TOKEN_SSO);
        CacheAll.deleteCookie(CacheConst.USER_TOKEN_SSO_ID);
        CacheAll.deleteCookie(CacheConst.USER_ID);
        CacheAll.deleteCookie(CacheConst.DOMAIN_ID);
        CacheAll.deleteCookie(CacheConst.DOMAIN_NAME);
        CacheAll.deleteCookie(CacheConst.PROVINCE_ID);
        CacheAll.deleteCookie(CacheConst.USER_AREA);
        CacheAll.deleteCookie(CacheConst.USER_FEATURE);
        CacheAll.deleteCookie(CacheConst.BOUNDARY_PARAMS);
        CacheAll.deleteCookie(CacheConst.USER_IMAGE);
        CacheAll.deleteCookie(CacheConst.USER_DETAIL);
        // CacheAll.deleteCookie(CacheConst.USER_SESSION);
        CacheAll.deleteCookie(CacheConst.IS_FIRST);
        CacheAll.deleteCookie(CacheConst.IS_AGREE);
        CacheAll.deleteCookie(CacheConst.IS_AGREE_NEW);

        if (idTokenSSO && logoutSSOUrl) {
          const decodeLogoutSSOUrl = decodeURIComponent(logoutSSOUrl);
          const validLogoutSSOUrl = decodeLogoutSSOUrl
            ?.replace('{domainUrl}', window?.location?.origin ?? '')
            ?.replace('{id_token_hint}', idTokenSSO ?? '');
          window.location.href = validLogoutSSOUrl;
          return;
        }
        location.assign('/auth');
        // this.routerService.navigate(['auth'], { queryParams: {} });
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  getUserPBPermission() {
    this.userPermService.getCurrentUserPBPermissionByUserId().subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.userBPPermissionData = result.data as UserBPPermissionModel[];
          for (let data of this.sidebarData) {
            if (data.routerLink == '/major-handling') {
              for (let bpPerm of this.userBPPermissionData) {
                let routing = bpPerm.baseStep
                  ? bpPerm.baseStep.code.toLowerCase().replace('_', '-')
                  : '';
                if (routing)
                  data.child.push({
                    name: bpPerm.baseStep.name,
                    routerLink: '/major-handling/' + routing,
                  });
              }
            }
          }
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  // getListPermissionAreaByUserId() {
  //   this.permissionService.PA_getListByUserId().subscribe(
  //     (rs) => {
  //       let result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         this.basicService.listPermissionArea = result.data;
  //       } else {
  //         if (!this.authService.checkInvalidResponse(result))
  //           this.toast.error(result.message);
  //       }
  //     },
  //     (error) => {
  //       this.toast.error(error.message);
  //     }
  //   );
  // }

  getNotificationLog() {
    this.notificationService
      .getListPagingCurrentUserNotificationLog(1, '0')
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            let data = result.data as ListPagingModel;
            this.totalNotifications = data.totalElements;
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
  }

  //#endregion

  //#region Method

  configActiveRouterLink() {
    this.activeUrl = this.getMainRouterURL();
    this._showMenuData.forEach((menu) => {
      const children = menu.child;
      menu.isExpand = children.some((child) => this.activeRouterLink(child, 2));
    });
  }

  configActiveRouterLinkInformation() {
    const url = this.getMainRouterURL();

    for (let data of this._showMenuData) {
      const link = data.routerLink;
      if ((link.startsWith('/') && link.substring(1) === url) || link === url)
        this.pubSubService.onSidebarClick({ parent: data });
      else if (data.child.length > 0) {
        for (let child of data.child) {
          const childLink = child.routerLink;
          if (
            (childLink.startsWith('/') && childLink.substring(1) === url) ||
            childLink === url
          )
            this.pubSubService.onSidebarClick({ parent: data, child: child });
        }
      }
    }
  }

  configMajorHandlingMenu() {
    const url = 'major-handling';
    for (let data of this._showMenuData) {
      const link = data.routerLink;
      if ((link.startsWith('/') && link.substring(1) === url) || link === url)
        this.getUserPBPermission();
    }
  }

  getMainRouterURL() {
    const urlTree = this.routerService.parseUrl(this.routerService.url);
    const urlSegments = urlTree.root.children['primary'].segments.map(
      (segment) => segment.path
    );
    const url = urlSegments
      .slice(0, urlSegments?.length > 2 ? 2 : urlSegments?.length)
      .join('/');
    return url;
  }

  setHomeUrl() {
    if (this.authService.isEnt())
      this.homeUrl = `/${SystemRoutingEnum.ENT_ROLE_HOME}`;
    else this.homeUrl = `/${SystemRoutingEnum.HOME}`;
  }

  getObjClass(code: string) {
    let oc = new ObjClassModel();
    for (let obj of this.listObjClasses) {
      if (code == obj.code) {
        oc = obj;
        break;
      }
    }
    return oc;
  }

  checkPermission(objClass: ObjClassModel) {
    return this.userPermService.checkPermission(
      objClass,
      this._permissionViewType
    );
  }

  checkImg() {
    let imgUrl = CacheAll.getCookie(CacheConst.USER_IMAGE);
    this.avatarUrl = imgUrl;
    return this.avatarUrl?.toLowerCase()?.match(/\.(jpeg|jpg|gif|png)$/) != null;
  }

  getUsername() {
    let json = CacheAll.getCookie(CacheConst.USER_DETAIL);
    if (json) {
      let userDetail = JSON.parse(Base64.decode(json));
      this.userLastname = userDetail.lastName;
      this.userFirstname = userDetail.firstName;
    } else {
      this.userLastname = 'H';
      this.userFirstname = 'T';
    }
  }

  checkIsCollapsed() {
    let bool = CacheAll.getCookie(CacheConst.SIDEBAR_COLLAPSED);
    if (bool === 'collapsed') return true;
    else if (bool === 'non-collapsed') return false;
    else return false;
  }

  searchMenuLocal() {
    const searchKey = this.searchKey.toLowerCase();
    const returnData = [] as SidebarParent[];
    for (let data of this._showMenuData) {
      if (data.name.toLowerCase().includes(searchKey)) returnData.push(data);
      else if (data.child.length > 0) {
        for (let child of data.child) {
          if (child.name.toLowerCase().includes(searchKey)) {
            data.isExpand = true;
            returnData.push(data);
            break;
          }
        }
      }
    }
    return returnData;
  }

  initSearchMenu(divId) {
    let searchDom = document.getElementById(divId) as HTMLInputElement;
    searchDom.addEventListener(
      'keydown',
      this.delay(function (e) {
        this.searchKey = searchDom.value;
      }, 300).bind(this)
    );
  }

  delay(callback, ms) {
    var timer;
    return function () {
      var context = this,
        args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function () {
        callback.apply(context, args);
      }, ms || 0);
    };
  }

  formatNumberOfNotification(numberOfNotifications: number): string {
    let showNum = '';
    if (numberOfNotifications <= 100) showNum = numberOfNotifications + '';
    else showNum = '100+';
    return showNum;
  }

  openNotificationCenter() {
    this._notificationCenter.open();
  }

  onReadNotification() {
    this.getNotificationLog();
  }

  activeRouterLink(menu, level: number = 1): boolean {
    const routerLink = menu.routerLink;
    if (!routerLink) return;

    const listPartUrl = this.activeUrl.split('/');
    if (!listPartUrl?.length) return false;
    const listValidPartUrl = listPartUrl.filter(
      (partUrl) => partUrl.length > 0
    );
    if (!listValidPartUrl?.length) return false;

    const listUrl = [];
    for (let index = 0; index < listValidPartUrl.length; index++) {
      if (index === level) break;
      listUrl.push(listValidPartUrl[index]);
    }
    const url = listUrl.join('/');
    const activeRouterLink = routerLink.startsWith('/')
      ? routerLink.substring(1)
      : routerLink.substring(0);

    const result = url === activeRouterLink;
    // if (result) this.pubSubService.onSidebarClick(menu);
    return result;
  }

  applicationInfo() {
    const browserType = this.basicService.detectBrowser();
    const result =
      !browserType.startsWith('Chrome') && !browserType.startsWith('Edg')
        ? this.ENVIRONMENT.BROWSER_INFO
        : this.ENVIRONMENT.VERSION;
    return result;
  }

  isRenderMenu() {
    return true;
    // if (this.isPOCEnvironment) return true;

    // const cookieValue = CacheAll.getCookie(CacheConst.IS_AGREE);
    // if (!cookieValue) return false;
    // const isAgree = Boolean(JSON.parse(cookieValue));
    // return isAgree;
  }

  //#endregion
}
