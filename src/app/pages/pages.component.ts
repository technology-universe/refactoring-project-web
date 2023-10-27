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
import {
  trigger,
  state,
  style,
  transition,
  animate,
} from '@angular/animations';
import { MessageService } from 'primeng/api';
import { TermsUserLogsService } from '@app/core/services/terms-privacy-policy/terms-user-logs.service';
import { PrivacyPolicyService } from '@app/core/services/terms-privacy-policy/privacy-policy.service';
import { TermsService } from '@app/core/services/terms-privacy-policy/terms.service';

@Component({
  selector: 'app-pages',
  templateUrl: './pages.component.html',
  styleUrls: ['./pages.component.scss'],
  providers: [MessageService],
  animations: [
    trigger('openClose', [
      // ...
      state(
        'open',
        style({
          height: '4.5rem',
          opacity: 1,
        })
      ),
      state(
        'closed',
        style({
          height: '0rem',
          opacity: 1,
        })
      ),
      transition('open => closed', [animate('0.4s')]),
      transition('closed => open', [animate('0.4s')]),
    ]),
  ],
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

  isEnt: boolean = false;
  terms: any;
  privacyPolicy: any;

  displayModal: boolean = false;
  modalType: number;
  modalHeader: string;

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
    private _menuStateService: MenuStateService,
    private _messageService: MessageService,
    private _termsUserLog: TermsUserLogsService,
    private _termsService: TermsService,
    private _privacyPolicyService: PrivacyPolicyService
  ) {
    _translateService.addLangs(['vi']);
    _translateService.setDefaultLang('vi');

    // Removing Sidebar, Navbar, Footer for Documentation, Error and Auth pages
    this.isLoginUser = this._authService.isLoginUser();
    this.isEnt = this._authService.isEnt();

    this._routerService.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        // Removing Sidebar, Navbar, Footer for Documentation, Error and Auth pages
        this.isLoginUser = this._authService.isLoginUser();

        if (
          this.menu?.length &&
          this.menu.every((element) => !event.url.includes(element.routerLink))
        ) {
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

    this._pubSubService.onSidebarClickSubjectEvent.subscribe((data) => {
      this.toggleSidebar();
    });

    this._pubSubService.onToggleFooterSubjectEvent.subscribe((data) => {
      this.showFooter = data;
    });

    this._getTermsNew();
    this._getPrivacyPolicyNew();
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

    const cookieValue = CacheAll.getCookie(CacheConst.IS_AGREE);
    if (!cookieValue) return;
    const isAgree = Boolean(JSON.parse(cookieValue));
    if (!isAgree) {
      this._checkExistTerms(isAgree);
    } else {
      const cookieValue = CacheAll.getCookie(CacheConst.IS_AGREE_NEW);
      if (!cookieValue) return;
      const isAgreeNew = Boolean(JSON.parse(cookieValue));
      this._checkExistNewTerms(isAgreeNew);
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
    CacheAll.deleteCookie(CacheConst.IS_AGREE);
    CacheAll.deleteCookie(CacheConst.IS_AGREE_NEW);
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
    };
    this._agreeTermsAndPrivacyPolicy(data);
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

  private _checkExistTerms(isExist) {
    if (!this.isEnt) return;
    if (!isExist) {
      this._messageService.add({
        key: 'terms',
        sticky: true,
        severity: 'warn',
        summary: 'Khuyến cáo',
        detail: 'Vui lòng đồng ý',
      });
    }
  }

  private _checkExistNewTerms(isExist) {
    if (!this.isEnt) return;
    if (!isExist) {
      this._messageService.add({
        key: 'terms',
        sticky: true,
        severity: 'warn',
        summary: 'Khuyến cáo',
        detail:
          'Điều khoản sử dụng và Chính sách bảo mật đã cập nhật phiên bản mới. Vui lòng kiểm tra và đồng ý',
      });
    }
  }

  private _getTermsNew() {
    if (!this.isEnt) return;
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
    if (!this.isEnt) return;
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

  private _agreeTermsAndPrivacyPolicy(data) {
    if (!this.isEnt) return;
    this._termsUserLog.create(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          const message = this._translateService.instant('update-success');
          this._toastrService.success(message);
        } else {
          this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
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

  //#endregion
}
