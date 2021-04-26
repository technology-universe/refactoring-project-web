import { Component, OnInit, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { Router } from '@angular/router';
import { GenderService } from '../../shared/services/gender-category.service';
import { GenderModel } from '../../shared/models/gender.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
/* import { TranslateService } from '@ngx-translate/core'; */

@Component({
  selector: 'app-gender',
  templateUrl: './gender.component.html',
  styleUrls: ['./gender.component.scss']
})
export class GenderComponent implements OnInit {
  allGenders: GenderModel[] = [];
  //pagination
  page: number = 1;
  pageSize: number = 10;
  
  constructor(private router: Router, private unitService: GenderService, public toast: ToastrService/*, public translate: TranslateService */) { }

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    try {
      this.unitService.getAllGenders().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.allGenders = result.data;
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
