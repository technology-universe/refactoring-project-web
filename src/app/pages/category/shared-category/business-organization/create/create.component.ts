import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@core/services/auth/auth.service';
import { FieldsService } from '@core/services/fields/fields.service';
import { EnterpriseService } from '@app/pages/category/shared/services/enterprise.service';
import { BusinessEntityService } from '@app/pages/category/shared/services/business-entity.service';

@Component({
  selector: 'enterprise-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  @Input() centerPage: boolean;
  @Input() size: string;
  @Output() onActionSuccess = new EventEmitter<object>();
  @ViewChild('actionLinkTableMngModal') modal: any;

  modalReference: NgbModalRef;
  closeResult: string;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  businessFormGroup: FormGroup;

  isCreateModal: boolean = true;
  updateDataId: string = "";
  showingData: any;

  objectTypeList: any[] = [];
  statusList: any[] = [];

  constructor(
    private fb: FormBuilder,
    private modalService: NgbModal,
    private toast: ToastrService,
    private translate: TranslateService,
    private authService: AuthService,
    private fieldsService: FieldsService,
    private businessEntityService: BusinessEntityService
  ) { }

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'lg';

    this.initForm();
  }

  initForm() {
    this.businessFormGroup = this.fb.group({
      Name: ['', Validators.required],
      BusinessCode: [''],
      ObjectTypeCode: ['', Validators.required],
      StatusCode: [''],
      Note: ['']
    });
  }

  open(actionData: any, actionType: string) {
    this.showingData = actionData;
    this.isCreateModal = actionType === 'create';

    this.initForm(); // reset form trước mỗi lần mở

    if (!this.isCreateModal && this.showingData) {
      this.updateDataId = this.showingData.id;
      this.businessFormGroup.patchValue({
        Name: this.showingData.name || '',
        BusinessCode: this.showingData.businessCode || '',
        ObjectTypeCode: this.showingData.objectType?.code || '',
        StatusCode: this.showingData.status?.code || '',
        Note: this.showingData.note || ''
      });
    }

    this.loadStatusList();
    this.loadObjectTypeList();
    this.openModal();
  }

  openModal() {
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title',
      centered: this.centerPage,
      size: this.size
    });

    this.modalReference.result.then(
      result => this.closeResult = `Closed with: ${result}`,
      reason => this.closeResult = `Dismissed ${this.getDismissReason(reason)}`
    );
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) return 'by pressing ESC';
    if (reason === ModalDismissReasons.BACKDROP_CLICK) return 'by clicking on a backdrop';
    return `with: ${reason}`;
  }

  close() {
    this.modalReference.close();
  }

  loadStatusList() {
    this.fieldsService.getStatusOfReportTemplate("BaseClass").subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.statusList = result.data;
        } else if (!this.authService.checkInvalidResponse(result)) {
          this.toast.error(result.message);
        }
      },
      error => this.toast.error(error.message)
    );
  }

  loadObjectTypeList() {
    this.fieldsService.getStatusOfReportTemplate("ObjectType").subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.objectTypeList = result.data;
        } else if (!this.authService.checkInvalidResponse(result)) {
          this.toast.error(result.message);
        }
      },
      error => this.toast.error(error.message)
    );
  }

  submit() {
    if (this.businessFormGroup.invalid) return;

    const formValue = this.businessFormGroup.value;
    const payload = {
      Name: formValue.Name,
      BusinessCode: formValue.BusinessCode,
      ObjectType: { Code: formValue.ObjectTypeCode },
      Status: { Code: formValue.StatusCode },
      Note: formValue.Note
    };

    if (this.isCreateModal) {
      this.create(payload);
    } else {
      this.update(this.updateDataId, payload);
    }
  }

  create(data: any) {
    this.businessEntityService.createBusinessEntity(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.toast.success(this.translate.instant("global_create_success"));
          this.onActionSuccess.emit();
          this.close();
        } else if (!this.authService.checkInvalidResponse(result)) {
          this.toast.error(result.message);
        }
      },
      error => this.toast.error(error.message)
    );
  }

  update(id: string, data: any) {
    this.businessEntityService.updateBusinessEntity(id, data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.toast.success(this.translate.instant("global_update_success"));
          this.onActionSuccess.emit();
          this.close();
        } else if (!this.authService.checkInvalidResponse(result)) {
          this.toast.error(result.message);
        }
      },
      error => this.toast.error(error.message)
    );
  }
}
