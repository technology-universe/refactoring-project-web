import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import {
  Router,
  NavigationEnd,
  NavigationStart,
  RouteConfigLoadStart,
  RouteConfigLoadEnd,
} from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from '@core/services/auth/auth.service';
import { PubSubService } from './core/services/pub-sub/pub-sub.service';
import { CacheAll } from '@core/lib/cache';
import { TTL, CacheConst } from '@app/core/constant/AnyConstant';
import { SystemRoutingEnum } from '@shared/enums/routing.enum';
import { MainService } from './core/services/main/main.service';
import { ApiReturnModel } from './shared/models/global.model';
import { SidebarParent } from './shared/models/sidebar.model';
import { ToastrService } from 'ngx-toastr';
import { MenuStateService } from './core/services/state/menu-state.service';
import { Title } from '@angular/platform-browser';
import { GlobalVariables } from './core/constant/global-variables';
import { BnNgIdleService } from 'bn-ng-idle';
@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit {
  constructor(public translate: TranslateService, private titleService: Title, private bnIdle: BnNgIdleService, public toastr: ToastrService, private routerService: Router, public authService:AuthService) {
    translate.addLangs(['vi']);
    translate.setDefaultLang('vi');
    titleService.setTitle('Quản lý Cơ sở dữ liệu ngành Công Thương tỉnh ' + GlobalVariables.provinceName);
  }

  ngOnInit(): void {
    this.bnIdle.startWatching(3600).subscribe((isTimedOut: boolean) => {
      if (isTimedOut) {
        const token = CacheAll.getCookie(CacheConst.USER_TOKEN);
        if (token) {
          this.authService.logout().subscribe(
            (rs) => {
              let result = rs as ApiReturnModel;
              if (result.code == 0) {
                this.toastr.warning('Hệ thống tự động đăng xuất sau 1 giờ khi người dùng không thực hiện bất kỳ thao tác nào !');
                CacheAll.deleteCookie(CacheConst.USER_TOKEN);
                CacheAll.deleteCookie(CacheConst.USER_ID);
                CacheAll.deleteCookie(CacheConst.USER_IMAGE);
                CacheAll.deleteCookie(CacheConst.USER_DETAIL);
                CacheAll.deleteCookie(CacheConst.USER_SESSION);
                this.routerService.navigate(["auth"], { queryParams: {} });
              }
            },
            (error) => {
              this.toastr.error(error.message);
            }
          );
        }
      }
    });
  }

  // menu: SidebarParent[] = [];
  // showSidebar: boolean = true;
  // showNavbar: boolean = false;
  // showFooter: boolean = false;
  // isLoading: boolean;
  // public iconOnlyToggled = false; //hiddenSidebar =>  add class="sidebar-icon-only" to index.html body, iconOnlyToggled -> true
  // public sidebarToggled = true;
  // isLoginUser: boolean = false;
  // constructor(private router: Router, public translate: TranslateService, private ref: ChangeDetectorRef, private mainService: MainService, private pubSubService: PubSubService, public toast: ToastrService, private authService: AuthService, private menuStateService: MenuStateService) {
  //   translate.addLangs(['vi']);
  //   translate.setDefaultLang('vi');
  //   // Removing Sidebar, Navbar, Footer for Documentation, Error and Auth pages
  //   this.isLoginUser = this.authService.isLoginUser();
  //   this.router.events.subscribe((event) => {
  //     if(event instanceof NavigationEnd){
  //       // Removing Sidebar, Navbar, Footer for Documentation, Error and Auth pages
  //       this.isLoginUser = this.authService.isLoginUser();
  //       if(
  //         // (!event['url'].includes(`/${SystemRoutingEnum.USER_PROFILE}`)) &&
  //         // (!event['url'].includes(`/${SystemRoutingEnum.DATA_MANAGEMENT}`)) &&
  //         // (!event['url'].includes(`/${SystemRoutingEnum.SYSTEM_MANAGEMENT}`)) &&
  //         // (!event['url'].includes(`/${SystemRoutingEnum.CATEGORY}`)) &&
  //         // (!event['url'].includes(`/${SystemRoutingEnum.BUSINESS_PROCESS}`)) &&
  //         // (!event['url'].includes(`/${SystemRoutingEnum.ZONING_MANAGEMENT}`)) &&
  //         // (!event['url'].includes(`/${SystemRoutingEnum.INDICATOR}`)) &&
  //         // (!event['url'].includes(`/${SystemRoutingEnum.STATISTIC}`)) &&
  //         // (!event['url'].includes(`/${SystemRoutingEnum.DATA_SHARING}`)) &&
  //         // (!event['url'].includes(`/${SystemRoutingEnum.INSPECTION}`)) &&
  //         // (!event['url'].includes(`/${SystemRoutingEnum.DIGITIZED_RECORD}`))&&
  //         // (!event['url'].includes(`/${SystemRoutingEnum.FIELD_SURVEY}`))&&
  //         // (!event['url'].includes(`/${SystemRoutingEnum.BUSINESS_REPORT}`)) &&
  //         // (!event['url'].includes(`/${SystemRoutingEnum.REPORT_FORM}`))
  //         this.menu.every(element => !event.url.includes(element.routerLink))
  //       )
  //       {
  //         // this.showSidebar = false;
  //         // this.showNavbar = false;
  //         // this.showFooter = false;
  //         document.querySelector('.main-panel').classList.add('w-100');
  //         document.querySelector('.page-body-wrapper').classList.add('full-page-wrapper');
  //         document.querySelector('.main-content').classList.remove('auth', 'auth-img-bg', );
  //         document.querySelector('.main-content').classList.remove('auth', 'lock-full-bg');
  //         if((event['url'] == '/error-pages/404') || (event['url'] == '/error-pages/500')|| (event['url'] == '/404-not-found') || (event['url'] == '/error')) {
  //           document.querySelector('.main-content').classList.add('p-0');
  //         }
  //       } else {
  //         // this.showSidebar = true;
  //         // this.showNavbar = true;
  //         // this.showFooter = true;
  //         document.querySelector('.main-panel').classList.remove('w-100');
  //         document.querySelector('.page-body-wrapper').classList.remove('full-page-wrapper');
  //         document.querySelector('.main-content').classList.remove('auth', 'auth-img-bg');
  //         document.querySelector('.main-content').classList.remove('p-0');
  //       }
  //       this.ref.detectChanges();
  //     }
  //   })
  //   // Spinner for lazyload modules
  //   router.events.forEach((event) => {
  //     if (event instanceof RouteConfigLoadStart) {
  //         this.isLoading = true;
  //     } else if (event instanceof RouteConfigLoadEnd) {
  //         this.isLoading = false;
  //     }
  //   });
  //   this.pubSubService.onSidebarClickSubjectEvent.subscribe(data=>{
  //     this.toggleSidebar();
  //   });
  // }
  // ngOnInit() {
  //   // Scroll to top after route change
  //   this.router.events.subscribe((evt) => {
  //     if (!(evt instanceof NavigationEnd)) {
  //         return;
  //     }
  //     window.scrollTo(0, 0);
  //   });
  //   this.getListMenu();
  // }
  // toggleSidebar(){
  //   let body = document.querySelector('body');
  //   if((!body.classList.contains('sidebar-toggle-display')) && (!body.classList.contains('sidebar-absolute'))) {
  //     this.iconOnlyToggled = !this.iconOnlyToggled;
  //     if(this.iconOnlyToggled) {
  //       body.classList.add('sidebar-icon-only');//đóng
  //       CacheAll.setCookie(CacheConst.SIDEBAR_COLLAPSED, "collapsed", TTL.TOKEN);
  //       this.pubSubService.onCollapsedSidebar();
  //     } else {
  //       body.classList.remove('sidebar-icon-only');//mở
  //       CacheAll.setCookie(CacheConst.SIDEBAR_COLLAPSED, "non-collapsed", TTL.TOKEN);
  //       this.pubSubService.onCollapsedSidebar();
  //     }
  //   } else {
  //     this.sidebarToggled = !this.sidebarToggled;
  //     if(this.sidebarToggled) {
  //       body.classList.add('sidebar-hidden');//đóng
  //     } else {
  //       body.classList.remove('sidebar-hidden');//mở
  //     }
  //   }
  // }
  //  // toggle sidebar in small devices
  //  toggleOffcanvas() {
  //   document.querySelector('.sidebar-offcanvas').classList.toggle('active');
  // }
  // convertMenu(array) {
  //   const result = array.map(element => {
  //     const menu = {
  //       name: element.name,
  //       routerLink: element.path,
  //       icon: element.iConUrl,
  //       isExpand: false,
  //       isAdmin: false,
  //       child: this.convertMenu(element.children),
  //     }
  //     return menu;
  //   });
  //   return result;
  // }
  // getListMenu() {
  //   this.mainService.getListMenuByToken().subscribe(
  //     (rs) => {
  //       let result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         this.menu = this.convertMenu(result.data);
  //         this.menuStateService.menuChange(this.menu);
  //         // localStorage.setItem('menu', JSON.stringify(this.menu));
  //       } else {
  //         // if (!this.authService.checkInvalidResponse(result))
  //         //   this.toast.error(result.message);
  //       }
  //     },
  //     (error) => {
  //       this.toast.error(error.message);
  //     }
  //   );
  // }
}
