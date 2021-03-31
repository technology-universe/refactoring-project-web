import { Component, OnInit } from '@angular/core';
import { CategoryService } from '../shared/services/category.service';
import { CategoryMenuModel } from '../shared/models/category.model';
import { NavigationEnd, Router, ActivatedRoute, ParamMap  } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-shared-category',
  templateUrl: './shared-category.component.html',
  styleUrls: ['./shared-category.component.scss']
})
export class SharedCategoryComponent implements OnInit {

  categoryId: number;
  data: CategoryMenuModel;

  constructor(public toast: ToastrService, public translate: TranslateService, private routerService: Router, public activatedRoute: ActivatedRoute,
    private categoryService: CategoryService) {
      this.activatedRoute.params.subscribe(params => {
        this.categoryId = parseInt(params.id) 
        this.loadData();
      })
    }

  ngOnInit(): void {
    this.loadData()
  }

  loadData(){
    this.data = this.categoryService.getMenuItem("shared", this.categoryId);
    console.log(this.data)
  }

}
