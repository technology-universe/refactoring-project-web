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
import { Idle, DEFAULT_INTERRUPTSOURCES } from '@ng-idle/core';
import { environment } from '@env/environment';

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

  // some fields to store our state so we can display it in the UI
  idleState = 'NOT_STARTED';
  countdown?: number = null;
  lastPing?: Date = null;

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
    private _cd: ChangeDetectorRef,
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
    private _termsUserLog: TermsUserLogsService,
    private _idle: Idle
  ) {
    // _translateService.addLangs(['vi']);
    // _translateService.setDefaultLang('vi');
    this.setupIdle();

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
          if (
            !event.url.includes('/sharing/lgsp') &&
            !event.url.includes('/digitized-records')
          )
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
        this._cd.detectChanges();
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

    // if (!this.isPOCEnvironment) {
    //   this._getTermsNew();
    //   this._getPrivacyPolicyNew();
    // }
    this.getTranslateParam();
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit() {
    // right when the component initializes, start reset state and start watching
    this.reset();
    document.body?.classList?.remove('sidebar-icon-only');

    // Scroll to top after route change
    this._routerService.events.subscribe((evt) => {
      if (!(evt instanceof NavigationEnd)) {
        return;
      }
      window.scrollTo(0, 0);
    });

    this.getListMenu();

    // const userId = CacheAll.getCookie(CacheConst.USER_ID);
    // if (this.isLoginUser && !this.isPOCEnvironment) {
    //   this._checkExistTerms(userId);
    //   this.checkFirstChangePassword();
    // }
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

  // handleSkip($event) {
  //   this._messageService.clear('terms');
  //   // CacheAll.deleteCookie(CacheConst.IS_AGREE);
  //   // CacheAll.deleteCookie(CacheConst.IS_AGREE_NEW);
  // }

  // handleAgree($event) {
  //   this._messageService.clear('terms');
  //   CacheAll.deleteCookie(CacheConst.IS_AGREE);
  //   CacheAll.deleteCookie(CacheConst.IS_AGREE_NEW);

  //   const userId = CacheAll.getCookie(CacheConst.USER_ID);
  //   const data = {
  //     User: {
  //       Id: userId,
  //     },
  //     Terms: {
  //       Id: this.terms.id,
  //     },
  //     PrivacyPolicy: {
  //       Id: this.privacyPolicy.id,
  //     },
  //     Status: {
  //       Code: AgreementType.Yes,
  //     },
  //   };
  //   this._agreeTermsAndPrivacyPolicy(userId, data);
  // }

  // handleModal($event) {
  //   this.displayModal = true;
  //   this.modalType = $event as number;
  //   if (this.modalType === 0) {
  //     this.modalHeader = 'Điều khoản sử dụng';
  //     return;
  //   }

  //   if (this.modalType === 1) {
  //     this.modalHeader = 'Chính sách bảo mật';
  //     return;
  //   }
  // }

  //#endregion

  //#region Data

  getListMenu() {
    this._mainService.getListMenuByToken_V2().subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.menu = this.convertMenu(result.data);
          this._menuStateService.menuChange(this.menu);
          const isValidCurrentUrl = this.isValidCurrentUrl(this.menu);
          if (!isValidCurrentUrl) {
            const hasDefaultMenu = this.menu.some((item) => {
              if (item.isDefault) {
                this._routerService.navigateByUrl(item.routerLink);
                return true;
              }
              const child = item.child.find((child) => child.isDefault);
              if (child) {
                this._routerService.navigateByUrl(child.routerLink);
                return true;
              }
              return false;
            });

            if (!hasDefaultMenu)
              this._routerService.navigateByUrl(
                '/' + SystemRoutingEnum.USER_PROFILE
              );
          }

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

  getTranslateParam() {
    const domainId = CacheAll.getCookie(CacheConst.DOMAIN_ID);
    this._authService
      .getParam('THAMSO_TRANSLATE', 'THAMSO_TRANSLATE', domainId)
      .subscribe((rs: any) => {
        const data = rs.data;
        if (data) {
          try {
            const parsedValue = JSON.parse(data.value);
            this._translateService.setTranslation('vi', parsedValue, true);
            this._translateService.use('vi');
          } catch (error) {
            console.error(error);
          }
        }
      });
  }

  // private _getTermsNew() {
  //   this._termsService.getNew().subscribe(
  //     (rs) => {
  //       const result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         this.terms = result.data;
  //         if (this.terms?.content) {
  //           this.terms.content = decodeURIComponent(this.terms.content);
  //         }
  //       } else {
  //         this._toastrService.error(result.message);
  //       }
  //     },
  //     (error) => {
  //       this._toastrService.error(error.message);
  //     }
  //   );
  // }

  // private _getPrivacyPolicyNew() {
  //   this._privacyPolicyService.getNew().subscribe(
  //     (rs) => {
  //       const result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         this.privacyPolicy = result.data;
  //         if (this.privacyPolicy?.content) {
  //           this.privacyPolicy.content = decodeURIComponent(
  //             this.privacyPolicy.content
  //           );
  //         }
  //       } else {
  //         this._toastrService.error(result.message);
  //       }
  //     },
  //     (error) => {
  //       this._toastrService.error(error.message);
  //     }
  //   );
  // }

  // private _agreeTermsAndPrivacyPolicy(userId: string, data: any) {
  //   this._termsUser.update(userId, data).subscribe(
  //     (rs) => {
  //       const result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         const message = this._translateService.instant('update-success');
  //         this._toastrService.success(message);
  //         CacheAll.setCookie(CacheConst.IS_AGREE, 'true', 0);
  //         CacheAll.setCookie(CacheConst.IS_AGREE_NEW, 'true', 0);
  //         this._routerService.navigate([
  //           this.isEnt
  //             ? SystemRoutingEnum.ENT_ROLE_HOME
  //             : SystemRoutingEnum.HOME,
  //         ]);
  //       } else {
  //         this._toastrService.error(result.message);
  //       }
  //     },
  //     (error) => {
  //       this._toastrService.error(error.message);
  //     }
  //   );
  // }

  // private async _checkExistTerms(userId) {
  //   const rs = await this._termsUserLog.checkExist(userId).toPromise();
  //   const result = rs as ApiReturnModel;
  //   const isExist = result.data;
  //   CacheAll.setCookie(CacheConst.IS_AGREE, isExist, 0);
  //   if (!isExist) this._showPopupNotExistTerms();
  //   else await this._checkExistNewTerms(userId);
  //   return result;
  // }

  // private async _checkExistNewTerms(userId) {
  //   const rs = await this._termsUserLog.checkExistNew(userId).toPromise();
  //   const result = rs as ApiReturnModel;
  //   const isExist = result.data;
  //   CacheAll.setCookie(CacheConst.IS_AGREE_NEW, isExist, 0);
  //   if (!isExist) this._showPopupNotExistNewTerms();
  //   return result;
  // }

  //#endregion

  //#region Method

  convertMenu(array) {
    const result = array.map((element) => {
      const menu = {
        level: element.level,
        name: element.name,
        routerLink: element.path,
        icon: element.iConUrl,
        isExpand: false,
        isAdmin: false,
        isDefault: element.isDefault,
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

  setupIdle() {
    // set idle parameters
    this._idle.setIdle(3600); // how long can they be inactive before considered idle, in seconds
    this._idle.setTimeout(5); // how long can they be idle before considered timed out, in seconds
    this._idle.setInterrupts(DEFAULT_INTERRUPTSOURCES); // provide sources that will "interrupt" aka provide events indicating the user is active

    // do something when the user becomes idle
    this._idle.onIdleStart.subscribe(() => {
      this.idleState = 'IDLE';
    });
    // do something when the user is no longer idle
    this._idle.onIdleEnd.subscribe(() => {
      this.idleState = 'NOT_IDLE';
      this.countdown = null;
      this._cd.detectChanges(); // how do i avoid this kludge?
    });
    // do something when the user has timed out
    this._idle.onTimeout.subscribe(() => {
      this.idleState = 'TIMED_OUT';
      const visibilityState = document.visibilityState;
      if (visibilityState === 'visible') {
        const token = CacheAll.getCookie(CacheConst.USER_TOKEN);
        const warningMessage =
          'Hệ thống tự động đăng xuất sau 1 giờ khi người dùng không thực hiện bất kỳ thao tác nào !';
        if (token) {
          this._authService.logout().subscribe(
            (rs) => {
              const result = rs as ApiReturnModel;
              if (result.code == 0) {
                this._toastrService.warning(warningMessage);

                const idTokenSSO = CacheAll.getCookie(
                  CacheConst.USER_TOKEN_SSO_ID
                );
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

                this._routerService.navigate(['auth'], { queryParams: {} });
              }
            },
            (error) => {
              this._toastrService.error(error.message);
            }
          );
        } else {
          this._toastrService.warning(warningMessage);
          this._routerService.navigate(['auth'], { queryParams: {} });
        }
      }
    });
    // do something as the timeout countdown does its thing
    this._idle.onTimeoutWarning.subscribe(
      (seconds) => (this.countdown = seconds)
    );
  }

  reset() {
    // we'll call this method when we want to start/reset the idle process
    // reset any component state and be sure to call idle.watch()
    this._idle.watch();
    this.idleState = 'NOT_IDLE';
    this.countdown = null;
    this.lastPing = null;
  }

  isValidCurrentUrl(menu: SidebarParent[]) {
    const currentUrl = location.pathname.toLowerCase();
    const isValidCurrentUrl = menu.some(
      (item) =>
        currentUrl.includes(item.routerLink.toLowerCase()) ||
        item.child.some((child) =>
          currentUrl.includes(child.routerLink.toLowerCase())
        )
    );
    return isValidCurrentUrl;
  }

  //#endregion
}
