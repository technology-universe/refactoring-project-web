import { Component, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';


@Component({
  selector: 'app-forget-password',
  templateUrl: './forget-password.component.html',
  styleUrls: ['./forget-password.component.scss']
})
export class ForgetPasswordComponent implements OnInit {

  constructor(public translate: TranslateService) { }

  ngOnInit() {
    //this.checkLang();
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

}
