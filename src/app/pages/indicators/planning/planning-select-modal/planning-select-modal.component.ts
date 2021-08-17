import { Component, Injectable, Output, OnInit, TemplateRef, ViewChild, EventEmitter } from '@angular/core'
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap'
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

import { PlanModel } from '../../shared/models/plan.model';
import { PlanService } from '../../shared/services/plan.service';
import { TimeService } from '../../shared/services/time.service';
import { TargetModel } from '../../shared/models/target.model';
import { TargetService } from '../../shared/services/target.service';

@Component({
  selector: 'app-planning-select-modal',
  templateUrl: './planning-select-modal.component.html',
  styleUrls: ['./planning-select-modal.component.scss']
})
export class PlanningSelectModalComponent implements OnInit {

  @ViewChild('modal') private modalContent: TemplateRef<PlanningSelectModalComponent>
  private modalRef: NgbModalRef
  @Output() passEntry: EventEmitter<any> = new EventEmitter();

  planId: string;

  plans: PlanModel[] = [];

  page: number = 1;
  pageSize: number = 10;

  searchKey: string = "";
  sortBy: string = '';
  sortOrder: string = '';
  year: string;

  years: string[] = [];

  constructor(private service: PlanService
    , private timeService: TimeService
    , public targetService: TargetService

    , private modalService: NgbModal
    , public toast: ToastrService
    , public translate: TranslateService) { }

  ngOnInit(): void {
    this.year = (new Date()).getFullYear().toString();
    this.years = this.timeService.getYear();

    this.sortBy = "name";
    this.sortOrder = "asc";

    this.loadData();
  }

  loadData() {
    if (!this.year || this.year == "0") {
      this.loadAll_all();
    } else {
      this.loadData_byYear();
    }
  }

  loadAll_all() {
    try {
      this.service.search(this.sortBy, this.sortOrder, this.searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.plans = result.data;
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

  loadData_byYear() {
    try {
      this.service.searchByYear(this.sortBy, this.sortOrder, this.searchKey, this.year).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.plans = result.data;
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

  open() {
    this.modalRef = this.modalService.open(this.modalContent)
    this.modalRef.result.then()
  }

  close() {
    this.modalRef.close();
    this.passEntry.emit();
  }

  importData(planId: string) {
    try {
      this.targetService.getByPlanId(planId).subscribe(async rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let targets: TargetModel[] = result.data;

          let map: string[] = [];
          for(let i = 0; i< targets.length; ++i){
            const target = targets[i];
            if(!target.parentId){

              const oldId = target.id;
              target.id = undefined;
              target.planId = this.planId;

              const result2 = <ApiReturnModel>await this.targetService.create(target).toPromise();
              map[oldId] = result2.data.id;
            }
          }

          for(let i = 0; i< targets.length; ++i){
            const target = targets[i];
            if(target.parentId){

              const oldId = target.id;
              target.id = undefined;
              target.planId = this.planId;
              target.parentId = map[target.parentId];

              const result2 = <ApiReturnModel>await this.targetService.create(target).toPromise();
              map[oldId] = result2.data.id;
            }
          }

          this.close();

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



}
