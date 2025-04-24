import { Component, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Title } from '@angular/platform-browser';
import { environment } from '@env/environment';
import { NavigationEnd, Router } from '@angular/router';
import { AuthService } from './core/services/auth/auth.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit {
  constructor(
    private _translateService: TranslateService,
    private _titleService: Title,
    private _router: Router,
    private _authService: AuthService
  ) {
    _translateService.addLangs(['vi']);
    _translateService.setDefaultLang('vi');
    _titleService.setTitle(decodeURIComponent(environment.WEBSITE_TITLE));
    _router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        const chatbotAIBtn = document.getElementById(
          'vnpt_ai_livechat_button'
        ) as HTMLButtonElement;
        if (!chatbotAIBtn) return;
        chatbotAIBtn.hidden = !this._authService.isLoginUser();

        if (!chatbotAIBtn.hidden) {
          chatbotAIBtn.style.cssText +=
            event.urlAfterRedirects === '/data-management/maps'
              ? 'bottom: 35px !important;'
              : 'bottom: 12px !important;';
          if (!chatbotAIBtn.style.right)
            chatbotAIBtn.style.cssText += 'right: 20px !important;';
        }
      }
    });
  }

  ngOnInit(): void {
    const link = document.querySelector("link[rel~='icon']");
    link['href'] = environment.INFORMATION.INFO_LOGO;
  }
}
