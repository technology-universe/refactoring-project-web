import { Component, OnInit, ViewChild, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { HideCategoryService } from '@app/pages/category/shared/services/hide-show.service';

import { DiaryPlanningModel } from '../../shared/models/diary-planning.model';
import { DiaryPlanningService } from '../../shared/services/diary-planning.service';
import { DiaryPlanningCreateComponent } from '../../widgets/diary-planning-create/diary-planning-create.component';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'app-diary-planning',
  templateUrl: './diary-planning.component.html',
  styleUrls: ['./diary-planning.component.scss']
})
export class DiaryPlanningComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  @ViewChild('deleteModal') deleteModal;
  @Output() passEntry: EventEmitter<any> = new EventEmitter();

  planId: string;
  classCode: string;
  diaryPlannings: DiaryPlanningModel[] = [];

  isHidden: boolean = true;

  page: number = 1;
  pageSize: number = 10;
  
  @ViewChild(DiaryPlanningCreateComponent) private diaryModal: DiaryPlanningCreateComponent;
  title: string;
  subTitle: string;
  modalType: string;

  constructor(private diaryPlanningService: DiaryPlanningService
    , public toast: ToastrService, private routerService: Router
    , public translate: TranslateService, private hideCateSvc: HideCategoryService) { }

  ngOnInit(): void {

  }

  ngAfterViewInit() {
    this.diaryModal.passEntry.subscribe(() => {
      this.closeDiaryModal();
    });
  }

  open(layerCode: string) {
    this.classCode = layerCode;
    this.isHidden = false;
    this.loadData();
  }

  back() {
    this.close();
  }

  close() {
    this.isHidden = true;
    this.passEntry.emit();
  }

  loadData() {
    try {
      this.diaryPlanningService.search("", "", "", this.planId, this.classCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.diaryPlannings = result.data;
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  create() {
    this.openDiaryModal();
  }

  delete(id: string) {
    this.title = "Nhật ký thực hiện";
    this.subTitle = "Bạn có chắc chắn muốn xóa Nhật ký thực hiện của tiêu chí?";
    this.modalType = "delete";
    this.deleteModal.open(id);
  }

  submit($event) {
    try {
      this.diaryPlanningService.delete($event).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("delete-success"));

          this.loadData();
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    } catch (error) {
      this.toast.error(error.message);
    }

    this.deleteModal.close();
  }



  openDiaryModal() {
    this.diaryModal.isCreatePage = true;
    this.diaryModal.planningId = this.planId;
    this.diaryModal.classCode = this.classCode;

    this.diaryModal.resetForm();
    this.diaryModal.open();
  }

  closeDiaryModal() {
    this.loadData();
  }

  async edit(id: string) {
    this.diaryModal.isCreatePage = false;
    this.diaryModal.diaryId = id;
    this.diaryModal.planningId = this.planId;
    this.diaryModal.classCode = this.classCode;

    await this.diaryModal.loadData();
    this.diaryModal.open();
  }
}
