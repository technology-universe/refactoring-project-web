import { Component, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Title } from '@angular/platform-browser';
import { environment } from '@env/environment';
@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit {
  constructor(
    private _translateService: TranslateService,
    private _titleService: Title
  ) {
    _translateService.addLangs(['vi']);
    _translateService.setDefaultLang('vi');
    _titleService.setTitle(decodeURIComponent(environment.WEBSITE_TITLE));
  }

  ngOnInit(): void {
    const link = document.querySelector("link[rel~='icon']");
    link['href'] = environment.INFORMATION.INFO_LOGO;
  }
}
