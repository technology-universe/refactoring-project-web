import { Component, OnInit } from '@angular/core';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { CategoryMenuModel } from './shared/models/category.model';
import { CategoryService } from './shared/services/category.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'app-category',
  templateUrl: './category.component.html',
  styleUrls: ['./category.component.scss']
})
export class CategoryComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  activeUrl: string = "";
  isSharedCategoryPage: boolean = true;
  //sharedCategory
  sharedCategoryMenu: CategoryMenuModel[] = [];
  isCollapseSharedCategory: boolean = false;
  //iatCategory
  iatCategoryMenu: CategoryMenuModel[] = [];
  isCollapseIatCategory: boolean = false;

  constructor(public toast: ToastrService, public translate: TranslateService, private routerService: Router, public activatedRoute: ActivatedRoute,
    private categoryService: CategoryService) 
    {
      this.routerService.events.subscribe((val) => {
        if(val instanceof NavigationEnd){
          this.activeUrl = val.url;
          if (this.activeUrl.includes("/category/shared")) this.isSharedCategoryPage = true;
          else this.isSharedCategoryPage = false;
        }
      })
    }

  ngOnInit(): void {
    this.checkUrl();
    this.initMenu();
  }

  checkUrl(){
    this.activeUrl = this.routerService.url;
    if (this.activeUrl.includes("/category/shared")) this.isSharedCategoryPage = true;
    else this.isSharedCategoryPage = false;
  }

  initMenu(){
    let menu = this.categoryService.getMenu();
    for (let submenu of menu){
      if (submenu.id === "iat") this.iatCategoryMenu = submenu.data;
      else if (submenu.id === "shared") this.sharedCategoryMenu = submenu.data;
    }
  }
}
