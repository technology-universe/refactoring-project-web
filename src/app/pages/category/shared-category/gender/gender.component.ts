import { Component, OnInit, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { Router } from '@angular/router';
import { GenderService } from '../../shared/services/gender-category.service';
import { GenderModel } from '../../shared/models/gender.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-gender',
  templateUrl: './gender.component.html',
  styleUrls: ['./gender.component.scss']
})
export class GenderComponent implements OnInit {
  allGenders: GenderModel[] = [];

  page: number = 1;
  pageSize: number = 10;

  searchKey: string = "";
  sortBy: string = '';
  sortOrder: string = '';
  
  constructor(private router: Router, private genderService: GenderService, public toast: ToastrService) { }

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    try {
      this.genderService.getAllGenders().subscribe(rs => {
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

  searchData(sortOrder: string, sortBy: string, searchKey: string) {
    try {
      this.genderService.searchGenders(sortOrder, sortBy, searchKey).subscribe(rs => {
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

  search($event) {
    this.page = 1
    this.searchKey = $event['search_string'];
    this.searchData(this.sortOrder, this.sortBy, this.searchKey);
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
