import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NationalityService } from '../../shared/services/nationality-category.service';
import { NationalityModel } from '../../shared/models/nationality.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
/* import { TranslateService } from '@ngx-translate/core'; */

@Component({
  selector: 'app-nationality',
  templateUrl: './nationality.component.html',
  styleUrls: ['./nationality.component.scss']
})
export class NationalityComponent implements OnInit {
  allNationalitys: NationalityModel[] = [];
  //pagination
  page: number = 1;
  pageSize: number = 10;

  constructor(private router: Router, private nationalityService: NationalityService, public toast: ToastrService/*, public translate: TranslateService*/) { }

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    try {
      this.nationalityService.getAllNationalitys().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.allNationalitys = result.data;
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  detail(id: string){

  }

  create() {

  }

  edit(id: string) {

  }

  delete(id: string){

  }

  submit($event){

  }
  
}
