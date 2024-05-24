import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import {
  Router,
  NavigationEnd,
  RouteConfigLoadStart,
  RouteConfigLoadEnd,
} from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from '@core/services/auth/auth.service';
import { PubSubService } from '../core/services/pub-sub/pub-sub.service';
import { CacheAll } from '@core/lib/cache';
import { TTL, CacheConst } from '@app/core/constant/AnyConstant';
import { MainService } from '../core/services/main/main.service';
import { ApiReturnModel } from '../shared/models/global.model';
import { SidebarParent } from '../shared/models/sidebar.model';
import { ToastrService } from 'ngx-toastr';
import { MenuStateService } from '../core/services/state/menu-state.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { MessageService } from 'primeng/api';
import { TermsUserLogsService } from '@app/core/services/terms-privacy-policy/terms-user-logs.service';
import { PrivacyPolicyService } from '@app/core/services/terms-privacy-policy/privacy-policy.service';
import { TermsService } from '@app/core/services/terms-privacy-policy/terms.service';
import { SystemRoutingEnum } from '@app/shared/enums/routing.enum';
import { TermsUserService } from '@app/core/services/terms-privacy-policy/terms-user.service';
import { AgreementType } from '@app/shared/enums/agreement-type.enum';
import { BasicService } from '@app/core/services/basic/basic.service';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-pages',
  templateUrl: './pages.component.html',
  styleUrls: ['./pages.component.scss'],
  providers: [MessageService],
  // animations: [
  //   trigger('openClose', [
  //     // ...
  //     state(
  //       'open',
  //       style({
  //         height: '12.5rem',
  //         opacity: 1,
  //       })
  //     ),
  //     state(
  //       'closed',
  //       style({
  //         height: '0rem',
  //         opacity: 1,
  //       })
  //     ),
  //     transition('open => closed', [animate('0.4s')]),
  //     transition('closed => open', [animate('0.4s')]),
  //   ]),
  // ],
})
export class PagesComponent implements OnInit {
  //#region Input, Output

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  menu: SidebarParent[] = [];
  showSidebar: boolean = true;
  showNavbar: boolean = false;
  showFooter: boolean =
    JSON.parse(localStorage.getItem('isShowFooter')) ?? true;
  isLoading: boolean;
  public iconOnlyToggled = false; //hiddenSidebar =>  add class="sidebar-icon-only" to index.html body, iconOnlyToggled -> true
  public sidebarToggled = true;
  isLoginUser: boolean = false;

  terms: any;
  privacyPolicy: any;

  displayModal: boolean = false;
  modalType: number;
  modalHeader: string;

  isPOCEnvironment: boolean = false;
  isEnt: boolean = false;

  //#endregion

  //#region Constructor

  constructor(
    private _routerService: Router,
    private _translateService: TranslateService,
    private _ref: ChangeDetectorRef,
    private _mainService: MainService,
    private _pubSubService: PubSubService,
    private _toastrService: ToastrService,
    private _authService: AuthService,
    private _basicService: BasicService,
    private _menuStateService: MenuStateService,
    private _messageService: MessageService,
    private _termsUser: TermsUserService,
    private _termsService: TermsService,
    private _privacyPolicyService: PrivacyPolicyService,
    private _termsUserLog: TermsUserLogsService
  ) {
    _translateService.addLangs(['vi']);
    _translateService.setDefaultLang('vi');

    // Removing Sidebar, Navbar, Footer for Documentation, Error and Auth pages
    this.isLoginUser = this._authService.isLoginUser();
    this.isEnt = this._authService.isEnt();
    this.isPOCEnvironment = this._basicService.isPOCEnvironment();

    this._routerService.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        // Removing Sidebar, Navbar, Footer for Documentation, Error and Auth pages
        this.isLoginUser = this._authService.isLoginUser();

        if (
          this.menu?.length &&
          this.menu.every((element) => !event.url.includes(element.routerLink))
        ) {
          if (!event.url.includes('/sharing/lgsp'))
            document.querySelector('.main-panel')?.classList?.add('w-100');

          document
            .querySelector('.page-body-wrapper')
            ?.classList?.add('full-page-wrapper');
          document
            .querySelector('.main-content')
            ?.classList?.remove('auth', 'auth-img-bg');
          document
            .querySelector('.main-content')
            ?.classList?.remove('auth', 'lock-full-bg');
          if (
            event['url'] == '/error-pages/404' ||
            event['url'] == '/error-pages/500' ||
            event['url'] == '/404-not-found' ||
            event['url'] == '/error'
          ) {
            document.querySelector('.main-content')?.classList?.add('p-0');
          }
        } else {
          document.querySelector('.main-panel')?.classList?.remove('w-100');
          document
            .querySelector('.page-body-wrapper')
            ?.classList?.remove('full-page-wrapper');
          document
            .querySelector('.main-content')
            ?.classList?.remove('auth', 'auth-img-bg');
          document.querySelector('.main-content')?.classList?.remove('p-0');
        }
        this._ref.detectChanges();
      }
    });

    // Spinner for lazyload modules
    _routerService.events.forEach((event) => {
      if (event instanceof RouteConfigLoadStart) {
        this.isLoading = true;
      } else if (event instanceof RouteConfigLoadEnd) {
        this.isLoading = false;
      }
    });

    this._pubSubService.onSidebarClickSubjectEvent
      .pipe(filter((data) => !data))
      .subscribe((data) => {
        this.toggleSidebar();
      });

    this._pubSubService.onToggleFooterSubjectEvent.subscribe((data) => {
      this.showFooter = data;
    });

    if (!this.isPOCEnvironment) {
      this._getTermsNew();
      this._getPrivacyPolicyNew();
    }
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit() {
    // Scroll to top after route change
    this._routerService.events.subscribe((evt) => {
      if (!(evt instanceof NavigationEnd)) {
        return;
      }
      window.scrollTo(0, 0);
    });

    this.getListMenu();

    const userId = CacheAll.getCookie(CacheConst.USER_ID);
    if (this.isLoginUser && !this.isPOCEnvironment) {
      this._checkExistTerms(userId);
      this.checkFirstChangePassword();
    }
  }

  //#endregion

  //#region Event

  handleConfirm($event) {
    this._messageService.clear('c');
    this._routerService.navigate(['/user/change-password']);
    CacheAll.deleteCookie(CacheConst.IS_FIRST);
  }

  handleReject($event) {
    this._messageService.clear('c');
    CacheAll.deleteCookie(CacheConst.IS_FIRST);
  }

  handleToggleFooter($event) {
    this.showFooter = $event;
  }

  toggleSidebar() {
    let body = document.querySelector('body');
    if (
      !body?.classList?.contains('sidebar-toggle-display') &&
      !body?.classList?.contains('sidebar-absolute')
    ) {
      this.iconOnlyToggled = !this.iconOnlyToggled;
      if (this.iconOnlyToggled) {
        body?.classList?.add('sidebar-icon-only'); //đóng
        CacheAll.setCookie(
          CacheConst.SIDEBAR_COLLAPSED,
          'collapsed',
          TTL.TOKEN
        );
        this._pubSubService.onCollapsedSidebar();
      } else {
        body?.classList?.remove('sidebar-icon-only'); //mở
        CacheAll.setCookie(
          CacheConst.SIDEBAR_COLLAPSED,
          'non-collapsed',
          TTL.TOKEN
        );
        this._pubSubService.onCollapsedSidebar();
      }
    } else {
      this.sidebarToggled = !this.sidebarToggled;
      if (this.sidebarToggled) {
        body?.classList?.add('sidebar-hidden'); //đóng
      } else {
        body?.classList?.remove('sidebar-hidden'); //mở
      }
    }
  }

  // toggle sidebar in small devices
  toggleOffcanvas() {
    document.querySelector('.sidebar-offcanvas')?.classList?.toggle('active');
  }

  handleSkip($event) {
    this._messageService.clear('terms');
    // CacheAll.deleteCookie(CacheConst.IS_AGREE);
    // CacheAll.deleteCookie(CacheConst.IS_AGREE_NEW);
  }

  handleAgree($event) {
    this._messageService.clear('terms');
    CacheAll.deleteCookie(CacheConst.IS_AGREE);
    CacheAll.deleteCookie(CacheConst.IS_AGREE_NEW);

    const userId = CacheAll.getCookie(CacheConst.USER_ID);
    const data = {
      User: {
        Id: userId,
      },
      Terms: {
        Id: this.terms.id,
      },
      PrivacyPolicy: {
        Id: this.privacyPolicy.id,
      },
      Status: {
        Code: AgreementType.Yes,
      },
    };
    this._agreeTermsAndPrivacyPolicy(userId, data);
  }

  handleModal($event) {
    this.displayModal = true;
    this.modalType = $event as number;
    if (this.modalType === 0) {
      this.modalHeader = 'Điều khoản sử dụng';
      return;
    }

    if (this.modalType === 1) {
      this.modalHeader = 'Chính sách bảo mật';
      return;
    }
  }

  //#endregion

  //#region Data

  getListMenu() {
    this._mainService.getListMenuByToken().subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.menu = this.convertMenu(result.data);
          this._menuStateService.menuChange(this.menu);
          // localStorage.setItem('menu', JSON.stringify(this.menu));
        } else {
          // if (!this.authService.checkInvalidResponse(result))
          //   this.toast.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  private _getTermsNew() {
    this._termsService.getNew().subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.terms = result.data;
          if (this.terms?.content) {
            this.terms.content = decodeURIComponent(this.terms.content);
          }
        } else {
          this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  private _getPrivacyPolicyNew() {
    this._privacyPolicyService.getNew().subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.privacyPolicy = result.data;
          if (this.privacyPolicy?.content) {
            this.privacyPolicy.content = decodeURIComponent(
              this.privacyPolicy.content
            );
          }
        } else {
          this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  private _agreeTermsAndPrivacyPolicy(userId: string, data: any) {
    this._termsUser.update(userId, data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          const message = this._translateService.instant('update-success');
          this._toastrService.success(message);
          CacheAll.setCookie(CacheConst.IS_AGREE, 'true', 0);
          CacheAll.setCookie(CacheConst.IS_AGREE_NEW, 'true', 0);
          this._routerService.navigate([
            this.isEnt
              ? SystemRoutingEnum.ENT_ROLE_HOME
              : SystemRoutingEnum.HOME,
          ]);
        } else {
          this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  private async _checkExistTerms(userId) {
    const rs = await this._termsUserLog.checkExist(userId).toPromise();
    const result = rs as ApiReturnModel;
    const isExist = result.data;
    CacheAll.setCookie(CacheConst.IS_AGREE, isExist, 0);
    if (!isExist) this._showPopupNotExistTerms();
    else await this._checkExistNewTerms(userId);
    return result;
  }

  private async _checkExistNewTerms(userId) {
    const rs = await this._termsUserLog.checkExistNew(userId).toPromise();
    const result = rs as ApiReturnModel;
    const isExist = result.data;
    CacheAll.setCookie(CacheConst.IS_AGREE_NEW, isExist, 0);
    if (!isExist) await this._showPopupNotExistNewTerms();
    return result;
  }

  //#endregion

  //#region Method

  convertMenu(array) {
    const result = array.map((element) => {
      const menu = {
        name: element.name,
        routerLink: element.path,
        icon: element.iConUrl,
        isExpand: false,
        isAdmin: false,
        child: this.convertMenu(element.children),
      };
      return menu;
    });
    return result;
  }

  checkFirstChangePassword() {
    const isFirstCookie = CacheAll.getCookie(CacheConst.IS_FIRST);
    const isFirst = JSON.parse(isFirstCookie ? isFirstCookie : 'false');
    if (isFirst) {
      this._messageService.add({
        key: 'c',
        sticky: true,
        severity: 'warn',
        summary: 'Khuyến cáo',
        detail: 'Vui lòng thay đổi mật khẩu cho lần đầu đăng nhập',
      });
    }
  }

  private _showPopupNotExistTerms() {
    this._messageService.add({
      key: 'terms',
      sticky: true,
      severity: 'warn',
      summary: 'Khuyến cáo',
      detail: 'Vui lòng đồng ý',
    });
  }

  private _showPopupNotExistNewTerms() {
    this._messageService.add({
      key: 'terms',
      sticky: true,
      severity: 'warn',
      summary: 'Khuyến cáo',
      detail:
        'Điều khoản sử dụng và Chính sách bảo mật đã cập nhật phiên bản mới. Vui lòng kiểm tra và đồng ý',
    });
  }

  //#endregion
}
