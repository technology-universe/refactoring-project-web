import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { StateAgencyService } from '../../shared/services/state-agency-category.service';
import { StateAgencyModel } from '../../shared/models/state-agency';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-state-agency',
  templateUrl: './state-agency.component.html',
  styleUrls: ['./state-agency.component.scss']
})
export class StateAgencyComponent implements OnInit {
  allStateAgencies: StateAgencyModel[] = [];
  //pagination
  page: number = 1;
  pageSize: number = 10;

  constructor(private router: Router, private stateAgencyService: StateAgencyService, public toast: ToastrService) { }

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    try {
      this.stateAgencyService.getAllStateAgencies().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.allStateAgencies = result.data;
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
