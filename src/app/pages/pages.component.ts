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

  constructor(
    private router: Router,
    public translate: TranslateService,
    private ref: ChangeDetectorRef,
    private mainService: MainService,
    private pubSubService: PubSubService,
    public toast: ToastrService,
    private authService: AuthService,
    private menuStateService: MenuStateService,
    private messageService: MessageService
  ) {
    translate.addLangs(['vi']);
    translate.setDefaultLang('vi');

    // Removing Sidebar, Navbar, Footer for Documentation, Error and Auth pages
    this.isLoginUser = this.authService.isLoginUser();

    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        // Removing Sidebar, Navbar, Footer for Documentation, Error and Auth pages
        this.isLoginUser = this.authService.isLoginUser();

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
        this.ref.detectChanges();
      }
    });

    // Spinner for lazyload modules
    router.events.forEach((event) => {
      if (event instanceof RouteConfigLoadStart) {
        this.isLoading = true;
      } else if (event instanceof RouteConfigLoadEnd) {
        this.isLoading = false;
      }
    });

    this.pubSubService.onSidebarClickSubjectEvent.subscribe((data) => {
      this.toggleSidebar();
    });

    this.pubSubService.onToggleFooterSubjectEvent.subscribe((data) => {
      this.showFooter = data;
    });
  }

  ngOnInit() {
    // Scroll to top after route change
    this.router.events.subscribe((evt) => {
      if (!(evt instanceof NavigationEnd)) {
        return;
      }
      window.scrollTo(0, 0);
    });

    this.getListMenu();

    const isFirstCookie = CacheAll.getCookie(CacheConst.IS_FIRST);
    const isFirst = JSON.parse(isFirstCookie ? isFirstCookie : 'true');
    if (!isFirst) {
      this.messageService.add({
        key: 'c',
        sticky: true,
        severity: 'warn',
        summary: 'Khuyến cáo',
        detail: 'Vui lòng thay đổi mật khẩu cho lần đầu đăng nhập',
      });
    }
  }

  handleConfirm($event) {
    this.messageService.clear('c');
    this.router.navigate(['/user/change-password']);
    CacheAll.deleteCookie(CacheConst.IS_FIRST);
  }

  handleReject($event) {
    this.messageService.clear('c');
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
        this.pubSubService.onCollapsedSidebar();
      } else {
        body?.classList?.remove('sidebar-icon-only'); //mở
        CacheAll.setCookie(
          CacheConst.SIDEBAR_COLLAPSED,
          'non-collapsed',
          TTL.TOKEN
        );
        this.pubSubService.onCollapsedSidebar();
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

  getListMenu() {
    this.mainService.getListMenuByToken().subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.menu = this.convertMenu(result.data);
          this.menuStateService.menuChange(this.menu);
          // localStorage.setItem('menu', JSON.stringify(this.menu));
        } else {
          // if (!this.authService.checkInvalidResponse(result))
          //   this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }
}
