import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';

import { YearModel } from '../shared/models/year.model';
import { OriginModel } from '../shared/models/origin.model';
import { YearService } from '../shared/services/year.service';
import { OriginService } from '../shared/services/origin.service';
import { YearCreateModalComponent } from './year-create-modal/year-create-modal.component';

@Component({
  selector: 'app-year',
  templateUrl: './year.component.html',
  styleUrls: ['./year.component.scss']
})
export class YearComponent implements OnInit {
  years: YearModel[] = [];
  origins: OriginModel[] = [];

  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;

  isLoading: boolean;

  @ViewChild(YearCreateModalComponent) private yearCreateModalComponent: YearCreateModalComponent

  constructor(private yearService: YearService
    , private originService: OriginService

    , private router: Router
    , public toast: ToastrService
    , private routerService: Router
    , public translate: TranslateService) { }

  ngOnInit(): void {
    this.loadData();
  }

  ngAfterViewInit() {
    this.yearCreateModalComponent.passEntry.subscribe(() => {
      this.closeYearModal();
    })
  }

  loadData() {
    this.loadYear();
    this.loadOrigin();
  }

  loadYear() {
    try {
      this.yearService.getList().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.years = result.data;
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

  loadOrigin() {
    try {
      this.originService.getList().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.origins = result.data;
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
  
  openYearModal() {
    this.yearCreateModalComponent.isCreatePage = true;

    this.yearCreateModalComponent.resetForm();
    this.yearCreateModalComponent.open();
  }

  closeYearModal() {
    this.loadYear();
  }

  createYear() {
    this.openYearModal();
  }

  edit(id: string) {

  }

  delete(id: string) {
    this.title = "indicator-plan-confirmdelete_title";
    this.subTitle = "indicator-plan-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(id);
  }

  submit($event) {
    try {
      this.yearService.delete($event).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("delete-success"));

          this.loadData();
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }

    this.deleteModal.close();
  }

  createOrigin() {

  }


}
