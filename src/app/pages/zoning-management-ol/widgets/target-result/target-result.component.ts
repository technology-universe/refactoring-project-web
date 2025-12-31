import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { TargetPlanningService } from '../../shared/services/target-planning.service';
import { TargetPlanningModel, TargetResultModel, ResultStatusModel, TargetResultResponse } from '../../shared/models/target-planning.model';

@Component({
  selector: 'app-target-result',
  templateUrl: './target-result.component.html',
  styleUrls: ['./target-result.component.scss']
})
export class TargetResultComponent implements OnInit {

  @Output() passEntry: EventEmitter<any> = new EventEmitter();
  @ViewChild('targetResultModal') modal;

  isHidden: boolean = true;
  isCreatePage: boolean = true;
  isLoading: boolean = false;

  targetId: string;
  resultId: string;
  targetPlanning: TargetPlanningModel; // THÊM: Nhận thông tin đầy đủ từ parent
  resultForm: FormGroup;
  
  // Danh sách trạng thái kết quả
  resultStatuses: ResultStatusModel[] = [];

  constructor(
    private fb: FormBuilder,
    private targetResultService: TargetPlanningService,
    private toast: ToastrService,
    private translate: TranslateService
  ) {
    this.initForm();
  }

  ngOnInit(): void {
    this.loadResultStatuses();
  }

  initForm() {
    this.resultForm = this.fb.group({
      targetPlanningId: ['', Validators.required],
      resultStatusId: ['', Validators.required],
      resultSummary: [''],
      evaluator: ['', Validators.required],
      evaluatedAt: [this.getCurrentDate(), Validators.required],
      note: [''],
      targetPlanning: new TargetPlanningModel
    });
  }

  getCurrentDate(): string {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  resetForm() {
    this.resultForm.reset();
    this.resultForm.patchValue({
      targetPlanningId: this.targetId,
      evaluatedAt: this.getCurrentDate(),
      // Điền sẵn thông tin targetPlanning
      targetPlanning: this.targetPlanning ? {
        id: this.targetPlanning?.id,
        code: this.targetPlanning?.code,
        name: this.targetPlanning?.name,
      } : null
    });
  }

  async loadResultStatuses() {
    try {
      const result = await this.targetResultService.getResultStatuses('ITPTargetPlanningResult').toPromise() as ApiReturnModel;
      
      if (result.code == 0) {
        this.resultStatuses = result.data || [];
      } else {
        this.toast.error('Error loading result statuses:', result.message);
      }
    } catch (error) {
      this.toast.error('Error loading result statuses:', error);
    }
  }

  async loadData() {
    try {
      this.isLoading = true;
      const result = await this.targetResultService.getDetailTargetResult(this.resultId).toPromise() as ApiReturnModel;
      
      if (result.code == 0) {
        const data = result.data;
        this.resultForm.patchValue({
          targetPlanningId: data.targetPlanning?.id || data.targetPlanningId,
          resultStatusId: data.resultStatus?.id || data.resultStatusId,
          resultStatus: data.resultStatus,
          targetPlanning: data.targetPlanning,
          resultSummary: data.resultSummary,
          evaluator: data.evaluator,
          evaluatedAt: data.evaluatedAt,
          note: data.note
        });
      } else {
        this.toast.error(result.message);
      }
    } catch (error) {
      this.toast.error(error.message);
    } finally {
      this.isLoading = false;
    }
  }

  open() {
    this.isHidden = false;
  }

  close() {
    this.isHidden = true;
    this.passEntry.emit();
  }

  getStatusStyle(statusId: string): any {
    const status = this.resultStatuses.find(s => s.id === statusId);
    if (status && status.styleUI) {
      try {
        const style = JSON.parse(status.styleUI);
        return {
          'color': style.textColor,
          'background-color': style.backgroundColor,
          'padding': '4px 12px',
          'border-radius': '4px',
          'font-weight': '500'
        };
      } catch (e) {
        return {};
      }
    }
    return {};
  }

  async save() {
    if (this.resultForm.invalid) {
      this.toast.warning('Vui lòng điền đầy đủ thông tin bắt buộc');
      Object.keys(this.resultForm.controls).forEach(key => {
        this.resultForm.get(key).markAsTouched();
      });
      return;
    }
    console.log("input :", this.resultForm)
    try {
      this.isLoading = true;
      const formData: TargetResultModel = this.resultForm.value;
      formData.resultStatus = this.resultStatuses.find(x => x.id === formData.resultStatusId);
      let result: ApiReturnModel;

      if (this.isCreatePage) {

        result = await this.targetResultService.createTargetResult(formData).toPromise() as ApiReturnModel;
      } else {
        formData.id = this.resultId;
        
        result = await this.targetResultService.updateTargetResult(formData).toPromise() as ApiReturnModel;
      }

      if (result.code == 0) {
        this.toast.success(
          this.isCreatePage 
            ? this.translate.instant('create-success')
            : this.translate.instant('update-success')
        );
        this.close();
      } else {
        this.toast.error(result.message);
      }
    } catch (error) {
      this.toast.error(error.message);
    } finally {
      this.isLoading = false;
    }
  }

}