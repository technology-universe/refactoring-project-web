import { Component, OnInit, ViewChild } from '@angular/core';
import { NationalityService } from '../../../shared/services/nationality.service';
import { NationalityModel } from '../../../shared/models/nationality.model';
import { Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {
  allNationalitys: NationalityModel[];
  //pagination
  page: number = 1;
  pageSize: number = 10;

  constructor(public nationalityService: NationalityService, public toast: ToastrService, private routerService: Router, public translate: TranslateService) { }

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
