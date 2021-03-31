import { Component, OnInit } from '@angular/core';
import { CategoryService } from '../shared/services/category.service';
import { CategoryMenuModel } from '../shared/models/category.model';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-iat-category',
  templateUrl: './iat-category.component.html',
  styleUrls: ['./iat-category.component.scss']
})
export class IatCategoryComponent implements OnInit {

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
      this.data = this.categoryService.getMenuItem("iat", this.categoryId);
      console.log(this.data)
    }

}
