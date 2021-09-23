import { Component, Injectable, Output, OnInit, TemplateRef, ViewChild, EventEmitter } from '@angular/core'
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap'
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { TranslateService } from '@ngx-translate/core';
import { TreeService } from '../../shared/utils/tree.service';
import { TreeNodeItem } from '../../shared/utils/tree-node-item';
import { TreeNode } from 'primeng/api';

import { DiaryPlanningModel } from '../../shared/models/diary-planning.model';
import { DiaryPlanningService } from '../../shared/services/diary-planning.service';
import { DiaryTargetPlanningModel } from '../../shared/models/diary-target-planning.mode';

@Component({
  selector: 'app-diary-planning-create',
  templateUrl: './diary-planning-create.component.html',
  styleUrls: ['./diary-planning-create.component.scss']
})
export class DiaryPlanningCreateComponent implements OnInit {

  @ViewChild('modal') private modalContent: TemplateRef<DiaryPlanningCreateComponent>
  private modalRef: NgbModalRef
  @Output() passEntry: EventEmitter<any> = new EventEmitter();

  diaryId: string;
  diaryDetail: DiaryPlanningModel;
  planningId: string;
  classCode: string;

  activeUrl: string = "";
  isCreatePage: boolean;
  actionFormGroup: FormGroup;

  constructor(private diaryPlanningService: DiaryPlanningService

    , private modalService: NgbModal
    , public toast: ToastrService
    , public translate: TranslateService) { }

  ngOnInit(): void {
    this.resetForm();
  }

  resetForm() {
    this.actionFormGroup = new FormGroup({
      id: new FormControl(''),
      content: new FormControl('', [Validators.required]),
      updateAt: new FormControl(''),
      
      planningId: new FormControl(''),
      classCode: new FormControl(''),
    });
  }

  open() {
    this.modalRef = this.modalService.open(this.modalContent)
    this.modalRef.result.then()
  }

  close() {
    this.modalRef.close();
    this.passEntry.emit();
  }

  get id() {
    return this.actionFormGroup.get('id');
  }

  get content() {
    return this.actionFormGroup.get('name');
  }

  get actionFormGroupComtrol() {
    return this.actionFormGroup.controls;
  }

  async loadData() {
    try {
      const result = <ApiReturnModel>await this.diaryPlanningService.getDetail(this.diaryId).toPromise();
      if (result.code == 0) {
        this.diaryDetail = result.data;

        this.actionFormGroup.setValue({
          "id": this.diaryDetail.id,
          "content": this.diaryDetail.content,
          "updateAt": this.diaryDetail.updateAt,
          
          "planningId": this.diaryDetail.planningId,
          "classCode": this.diaryDetail.classCode,
        });        
      } else {
        this.toast.error(result.message);
      }
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  submit() {
    const form = this.actionFormGroup.value;
    let data = form as DiaryTargetPlanningModel;

    if (data.id.toString() === '') {
      // Tạo mới
      try {
        const reqObjectData = {
          "content": data.content,
          "updateAt": (new Date()).toLocaleString(),
          
          "planningId": this.planningId,
          "classCode": this.classCode
        }

        this.diaryPlanningService.create(reqObjectData).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.toast.success(this.translate.instant("create-success"));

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
    } else {
      // Cập nhật
      try {
        this.diaryPlanningService.update(data).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.toast.success(this.translate.instant("update-success"));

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
}
