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

  categoryTitle : string;

  constructor(public toast: ToastrService, public translate: TranslateService, private routerService: Router, public activatedRoute: ActivatedRoute,
    private categoryService: CategoryService) 
    {
      this.routerService.events.subscribe((val) => {
        if(val instanceof NavigationEnd){
          this.activeUrl = val.url;
          if (this.activeUrl.includes("/category/shared")) this.isSharedCategoryPage = true;
          else this.isSharedCategoryPage = false;
        }

        this.breadcrumb();
      });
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

  breadcrumb(){
    switch(this.activeUrl){
      case "/category/shared/1": this.categoryTitle = "category-administrative-unit"; break;
      case "/category/shared/2": this.categoryTitle = "category-ethnic_category_title"; break;
      case "/category/shared/3": this.categoryTitle = "category-religion_category_title"; break;
      case "/category/shared/4": this.categoryTitle = "category-gender_category_title"; break;
      case "/category/shared/5": this.categoryTitle = "category-nationality_category_title"; break;
      case "/category/shared/6": this.categoryTitle = "category-state-agency_category_title"; break;
      case "/category/shared/7": this.categoryTitle = "category-department_category_title"; break;
      case "/category/shared/8": this.categoryTitle = "category-position_category_title"; break;
      case "/category/shared/9": this.categoryTitle = ""; break;
      case "/category/shared/10": this.categoryTitle = "category-file-status_category_title"; break;
      case "/category/shared/11": this.categoryTitle = "category-admstrproced_category_title"; break;
      case "/category/shared/12": this.categoryTitle = "category-document-type_category_title"; break;
      case "/category/shared/13": this.categoryTitle = "category-attached-file-type_title"; break;
      case "/category/shared/14": this.categoryTitle = "category-process-time_title"; break;
      case "/category/shared/15": this.categoryTitle = "category-career_title"; break;

      case "/category/industry-and-trade/1": this.categoryTitle = "category-economic-sector_category_title"; break;
      case "/category/industry-and-trade/2": this.categoryTitle = "category-product-sector_category_title"; break;
      case "/category/industry-and-trade/3": this.categoryTitle = "category-exim-good_category_title"; break;
      case "/category/industry-and-trade/4": this.categoryTitle = "category-business-admstr-unit-type_category_title"; break;
      case "/category/industry-and-trade/5": this.categoryTitle = "category-ins-trade-sector_category_title"; break;
      case "/category/industry-and-trade/6": this.categoryTitle = "category-ins-trade-target_category_title"; break;
      case "/category/industry-and-trade/7": this.categoryTitle = "category-exim-service_category_title"; break;
      case "/category/industry-and-trade/8": this.categoryTitle = "category-price-stabilized-good_category_title"; break;
      case "/category/industry-and-trade/9": this.categoryTitle = "category-unit_category_title"; break;
      case "/category/industry-and-trade/10": this.categoryTitle = "category-prod-eqpt-gas-title"; break;
      case "/category/industry-and-trade/11": this.categoryTitle = "category-prod-eqpt-chemical-title"; break;
      case "/category/industry-and-trade/12": this.categoryTitle = "category-prod-eqpt-wine-title"; break;
      case "/category/industry-and-trade/13": this.categoryTitle = "category-prod-eqpt-electric-title"; break;
      case "/category/industry-and-trade/14": this.categoryTitle = "category-prod-eqpt-food-title"; break;
      case "/category/industry-and-trade/15": this.categoryTitle = "category-prod-eqpt-petrol-title"; break;
      case "/category/industry-and-trade/16": this.categoryTitle = "category-prod-eqpt-tobacco-title"; break;
      case "/category/industry-and-trade/17": this.categoryTitle = "category-prod-eqpt-it-title"; break;
      case "/category/industry-and-trade/18": this.categoryTitle = "category-fresh-food-title"; break;
      case "/category/industry-and-trade/19": this.categoryTitle = "category-product-quality-title"; break;
      case "/category/industry-and-trade/20": this.categoryTitle = "category-product-of-industry_category_title"; break;
    }
  }
}
