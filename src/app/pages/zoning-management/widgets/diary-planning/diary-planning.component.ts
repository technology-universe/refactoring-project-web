import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { HideCategoryService } from '@app/pages/category/shared/services/hide-show.service';

import { DiaryPlanningModel } from '../../shared/models/diary-planning.model';
import { DiaryPlanningService } from '../../shared/services/diary-planning.service';


@Component({
  selector: 'app-diary-planning',
  templateUrl: './diary-planning.component.html',
  styleUrls: ['./diary-planning.component.scss']
})
export class DiaryPlanningComponent implements OnInit {
  diaryPlannings: DiaryPlanningModel[] = [];

  isHidden: boolean = true;
  isCreatePage: boolean;

  page: number = 1;
  pageSize: number = 10;

  searchKey: string = "";
  sortBy: string = 'code';
  sortOrder: string = 'asc';

  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;
  objClass: string = 'BusinessAdmstrUnitTypes'

  constructor(private diaryPlanningService: DiaryPlanningService
    , private router: Router
    , public toast: ToastrService, private routerService: Router
    , public translate: TranslateService, private hideCateSvc: HideCategoryService) { }

  ngOnInit(): void {
    this.loadData(this.sortBy, this.sortOrder, this.searchKey);
  }

  open() {
    this.isHidden = false;
    this.loadData('', '', '');
  }

  back() {
    this.close();
  }

  close() {
    this.isHidden = true;
    //this.onClose.emit();
  }

  loadData(sortBy: string, sortOrder: string, searchKey: string) {
    try {
      this.diaryPlanningService.getList().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.diaryPlannings = result.data;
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
    this.searchKey = $event['search_string']
    this.loadData(this.sortBy, this.sortOrder, this.searchKey);
  }

  create() {
    this.routerService.navigate(['category/industry-and-trade/4/create'], { queryParams: {} });
  }

  edit(id: string) {
    this.routerService.navigate(['category/industry-and-trade/4/update', id], { queryParams: {} });
  }

  delete(id: string) {
    this.title = "category-business-admstr-unit-type-confirmdelete_title";
    this.subTitle = "category-business-admstr-unit-type-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(id);
  }

  submit($event) {
    try {
      this.diaryPlanningService.delete($event).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("delete-success"));

          this.loadData(this.sortBy, this.sortOrder, this.searchKey);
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
  // route to hide component
  hide() {
    this.routerService.navigate(['category/industry-and-trade/4/hide'], { queryParams: {} });
  }

  toggleHide(id: any) {
    let listHide = []
    let reqObjectData = {
      userId: this.hideCateSvc.userId,
      objectId: id,
      objClass: this.objClass
    }
    listHide.push(reqObjectData)

    // tạo mới
    this.hideCateSvc.create(listHide).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("hide-success"));
        this.loadData(this.sortBy, this.sortOrder, this.searchKey)
      }
      else {
        this.toast.error(result.message);
      }
    })
  }
}
