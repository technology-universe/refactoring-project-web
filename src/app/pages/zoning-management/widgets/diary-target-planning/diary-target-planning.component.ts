import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { HideCategoryService } from '@app/pages/category/shared/services/hide-show.service';

import { DiaryTargetPlanningModel } from '../../shared/models/diary-target-planning.mode';
import { DiaryTargetPlanningService } from '../../shared/services/diary-target-planning.service';
import { DiaryTargetPlanningCreateComponent } from '../../widgets/diary-target-planning-create/diary-target-planning-create.component';

@Component({
  selector: 'app-diary-target-planning',
  templateUrl: './diary-target-planning.component.html',
  styleUrls: ['./diary-target-planning.component.scss']
})
export class DiaryTargetPlanningComponent implements OnInit {

  @ViewChild('deleteModal') deleteModal;

  targetId: string;
  diaryTargetPlannings : DiaryTargetPlanningModel[] = [];

  isHidden: boolean = true;

  page: number = 1;
  pageSize: number = 10;

  @ViewChild(DiaryTargetPlanningCreateComponent) private diaryModal: DiaryTargetPlanningCreateComponent;
  title: string;
  subTitle: string;
  modalType: string;

  constructor(private diaryTargetPlanningService: DiaryTargetPlanningService
    , public toast: ToastrService, private routerService: Router
    , public translate: TranslateService, private hideCateSvc: HideCategoryService) { }

  ngOnInit(): void {

  }

  ngAfterViewInit() {
    this.diaryModal.passEntry.subscribe(() => {
      this.closeDiaryModal();
    });
  }

  open() {
    this.isHidden = false;
    this.loadData();
  }

  back() {
    this.close();
  }

  close() {
    this.isHidden = true;
  }

  loadData() {
    try {
      this.diaryTargetPlanningService.search("", "", "", this.targetId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.diaryTargetPlannings = result.data;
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

  create() {
    this.openDiaryModal();
  }

  delete(id: string) {
    this.title = "Xóa tiêu chí";
    this.subTitle = "Bạn có chắc chắn muốn xóa tiêu chí";
    this.modalType = "delete";
    this.deleteModal.open(id);
  }

  submit($event) {
    try {
      this.diaryTargetPlanningService.delete($event).subscribe(rs => {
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



  openDiaryModal() {
    this.diaryModal.isCreatePage = true;
    this.diaryModal.targetId = this.targetId;
    
    this.diaryModal.resetForm();
    this.diaryModal.open();
  }

  closeDiaryModal() {
    this.loadData();
  }

  async edit(id: string) {
    this.diaryModal.isCreatePage = false;
    this.diaryModal.diaryId = id;

    await this.diaryModal.loadData();
    this.diaryModal.open();
  }
}
