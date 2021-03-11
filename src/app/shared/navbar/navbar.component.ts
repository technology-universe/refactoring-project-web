import { Component, OnInit  } from '@angular/core';
import { NgbDropdownConfig } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import {ToastrService} from 'ngx-toastr';
import {ApiReturn} from '../../shared/models/global.model';
import {Router} from '@angular/router';
import { AuthService } from '../../core/services/auth/auth.service';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'],
  providers: [NgbDropdownConfig]
})
export class NavbarComponent implements OnInit {

  username: string = localStorage.getItem("username");


  public iconOnlyToggled = true;
  public sidebarToggled = true;
  
  constructor(config: NgbDropdownConfig, public toast: ToastrService, public routerService: Router, public translate: TranslateService,
  public authService: AuthService) {
    config.placement = 'bottom-right';
  }

  ngOnInit() {
    this.checkLang();
  }

  // toggle sidebar in small devices
  toggleOffcanvas() {
    document.querySelector('.sidebar-offcanvas').classList.toggle('active');
  }

  // toggle sidebar
  toggleSidebar() {
    let body = document.querySelector('body');
    if((!body.classList.contains('sidebar-toggle-display')) && (!body.classList.contains('sidebar-absolute'))) {
      this.iconOnlyToggled = !this.iconOnlyToggled;
      if(this.iconOnlyToggled) {
        body.classList.add('sidebar-icon-only');
      } else {
        body.classList.remove('sidebar-icon-only');
      }
    } else {
      this.sidebarToggled = !this.sidebarToggled;
      if(this.sidebarToggled) {
        body.classList.add('sidebar-hidden');
      } else {
        body.classList.remove('sidebar-hidden');
      }
    }
  }

  // toggle right sidebar
  toggleRightSidebar() {
    document.querySelector('#right-sidebar').classList.toggle('open');
  }

  //change language
  changeLanguage(){
    let currentLang = document.getElementById("languageToggle") as HTMLAnchorElement;
    if (currentLang.innerHTML.includes("england.png")){
      currentLang.innerHTML = '<img src="../../../assets/images/flags/vietnam.png" alt="VI" width="29" height="17">';
      this.translate.use("vi");
      localStorage.setItem("webLang","vi");
    } else {
      currentLang.innerHTML = '<img src="../../../assets/images/flags/england.png" alt="EN" width="29" height="17">';
      this.translate.use("en");
      localStorage.setItem("webLang","en");
    }
  }

  checkLang(){
    let langCode = localStorage.getItem("webLang");
    let currentLang = document.getElementById("languageToggle") as HTMLAnchorElement;
    if (langCode === "vi"){
      currentLang.innerHTML = '<img src="../../../assets/images/flags/vietnam.png" alt="VI" width="29" height="17">';
      this.translate.use("vi");
    } else {
      currentLang.innerHTML = '<img src="../../../assets/images/flags/england.png" alt="EN" width="29" height="17">';
      this.translate.use("en");
      localStorage.setItem("webLang","en");
    }
  }

  //logout
  submitLogout(){
    localStorage.removeItem("token"); 
    localStorage.removeItem("username");
    localStorage.removeItem("userId");  
    this.routerService.navigate(['auth/login'], {});
  }
}
