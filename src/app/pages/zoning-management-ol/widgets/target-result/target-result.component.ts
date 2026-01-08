import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { TargetPlanningService } from '../../shared/services/target-planning.service';
import { UserService } from '../../../../pages/system-management/shared/services/user.service';
import { TargetPlanningModel, TargetResultModel, ResultStatusModel, UserModel } from '../../shared/models/target-planning.model';

@Component({
  selector: 'app-target-result',
  templateUrl: './target-result.component.html',
  styleUrls: ['./target-result.component.scss']
})
export class TargetResultComponent implements OnInit {

  @Output() passEntry = new EventEmitter<void>();
  @ViewChild('targetResultModal') modal;

  // State
  isHidden = true;
  isCreatePage = true;
  isLoading = false;

  // Data
  targetId: string;
  resultId: string;
  targetPlanning: TargetPlanningModel;
  
  // Form
  resultForm: FormGroup;
  
  // Dropdown options
  users: UserModel[] = [];
  resultStatuses: ResultStatusModel[] = [];

  constructor(
    private fb: FormBuilder,
    private targetResultService: TargetPlanningService,
    private userService: UserService,
    private toast: ToastrService,
    private translate: TranslateService
  ) {
    this.initForm();
  }

  ngOnInit(): void {
    this.loadResultStatuses();
    this.loadUsers();
  }

  // ============= FORM INITIALIZATION =============

  initForm(): void {
    this.resultForm = this.fb.group({
      targetPlanningId: ['', Validators.required],
      resultStatusId: ['', Validators.required],
      userId: [''],
      evaluator: ['', Validators.required],
      evaluatedAt: [this.getCurrentDate(), Validators.required],
      resultSummary: [''],
      note: [''],
      targetPlanning: [null]
    });
  }

  resetForm(): void {
    this.resultForm.reset({
      targetPlanningId: this.targetId,
      evaluatedAt: this.getCurrentDate(),
      targetPlanning: this.targetPlanning ? {
        id: this.targetPlanning.id,
        code: this.targetPlanning.code,
        name: this.targetPlanning.name
      } : null
    });
  }

  // ============= LOAD DATA =============

  loadResultStatuses(): void {
    this.targetResultService.getResultStatuses('ITPTargetPlanningResult').subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.resultStatuses = result.data || [];
      } else {
        this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    });
  }

  loadUsers(): void {
    this.userService.getListUsers('').subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.users = result.data || [];
      } else {
        this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    });
  }

  loadData(): void {
    if (!this.resultId) {
      this.toast.warning('Không tìm thấy kết quả');
      return;
    }

    this.isLoading = true;
    this.targetResultService.getDetailTargetResult(this.resultId).subscribe(rs => {
      this.isLoading = false;
      let result = rs as ApiReturnModel;
      
      if (result.code == 0) {
        const data = result.data;
        this.resultForm.patchValue({
          targetPlanningId: data.targetPlanning?.id || data.targetPlanningId,
          resultStatusId: data.resultStatus?.id || data.resultStatusId,
          userId: data.user?.id || data.userId,
          evaluator: data.evaluator,
          evaluatedAt: data.evaluatedAt,
          resultSummary: data.resultSummary,
          note: data.note,
          targetPlanning: data.targetPlanning
        });
      } else {
        this.toast.error(result.message);
      }
    }, error => {
      this.isLoading = false;
      this.toast.error(error.message);
    });
  }

  // ============= SAVE DATA =============

  save(): void {
    if (this.resultForm.invalid) {
      this.markFormGroupTouched();
      this.toast.warning('Vui lòng điền đầy đủ thông tin bắt buộc');
      return;
    }

    const payload = this.buildPayload();
    
    if (this.isCreatePage) {
      this.createResult(payload);
    } else {
      this.updateResult(payload);
    }
  }

  createResult(payload: TargetResultModel): void {
    this.isLoading = true;
    this.targetResultService.createTargetResult(payload).subscribe(rs => {
      this.isLoading = false;
      let result = rs as ApiReturnModel;
      
      if (result.code == 0) {
        this.toast.success(this.translate.instant('create-success'));
        this.close();
      } else {
        this.toast.error(result.message);
      }
    }, error => {
      this.isLoading = false;
      this.toast.error(error.message);
    });
  }

  updateResult(payload: TargetResultModel): void {
    this.isLoading = true;
    this.targetResultService.updateTargetResult(payload).subscribe(rs => {
      this.isLoading = false;
      let result = rs as ApiReturnModel;
      
      if (result.code == 0) {
        this.toast.success(this.translate.instant('update-success'));
        this.close();
      } else {
        this.toast.error(result.message);
      }
    }, error => {
      this.isLoading = false;
      this.toast.error(error.message);
    });
  }

  buildPayload(): TargetResultModel {
    const formValue = this.resultForm.value;
    
    const payload: TargetResultModel = {
      resultSummary: formValue.resultSummary,
      note: formValue.note,
      evaluator: formValue.evaluator,
      evaluatedAt: formValue.evaluatedAt,
      targetPlanningId: formValue.targetPlanningId,
      resultStatusId: formValue.resultStatusId,
      userId: formValue.userId,
      
      // Nested objects
      targetPlanning: formValue.targetPlanning || {
        id: this.targetPlanning.id,
        code: this.targetPlanning.code,
        name: this.targetPlanning.name,
        description: this.targetPlanning.description,
        note: this.targetPlanning.note,
        parentId: this.targetPlanning.parentId,
        planningId: this.targetPlanning.planningId,
        classCode: this.targetPlanning.classCode
      },
      resultStatus: this.resultStatuses.find(x => x.id === formValue.resultStatusId),
      user: formValue.userId ? this.users.find(x => x.id === formValue.userId) : undefined
    };

    // Set ID for update
    if (!this.isCreatePage) {
      payload.id = this.resultId;
    }

    return payload;
  }

  // ============= MODAL CONTROL =============

  open(): void {
    this.isHidden = false;
  }

  close(): void {
    this.isHidden = true;
    this.passEntry.emit();
  }

  // ============= HELPER METHODS =============

  getCurrentDate(): string {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  markFormGroupTouched(): void {
    Object.keys(this.resultForm.controls).forEach(key => {
      const control = this.resultForm.get(key);
      control.markAsTouched();
    });
  }

  // ============= UI HELPERS =============

  getStatusStyle(statusId: string): any {
    const status = this.resultStatuses.find(s => s.id === statusId);
    if (!status?.styleUI) {
      return {};
    }

    try {
      const style = JSON.parse(status.styleUI);
      return {
        'color': style.textColor,
        'background-color': style.backgroundColor,
        'padding': '4px 12px',
        'border-radius': '4px',
        'font-weight': '500'
      };
    } catch (error) {
      console.error('Error parsing styleUI:', error);
      return {};
    }
  }
}