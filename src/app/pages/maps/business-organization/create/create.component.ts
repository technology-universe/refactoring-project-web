import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  ViewChild,
} from '@angular/core';
import {
  NgbModal,
  ModalDismissReasons,
  NgbModalRef,
} from '@ng-bootstrap/ng-bootstrap';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@core/services/auth/auth.service';
import { FieldsService } from '@core/services/fields/fields.service';
import { BusinessEntityService } from '@app/pages/category/shared/services/business-entity.service';
import { EconomicSectorService } from '@app/pages/category/shared/services/economic-sector.service';

@Component({
  selector: 'enterprise-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
  //#region Binding

  @ViewChild('actionLinkTableMngModal') modal: any;

  @Input() centerPage: boolean;
  @Input() size: string;

  @Output() onActionSuccess = new EventEmitter<object>();

  //#endregion

  //#region Services

  //#endregion

  //#region Constants

  readonly SCROLLBAR_CONFIG: PerfectScrollbarConfigInterface = {
    suppressScrollX: false,
  };

  //#endregion

  //#region Variables

  modalReference: NgbModalRef;
  closeResult: string;

  formGroup: FormGroup;

  isCreateModal: boolean = true;
  updateDataId: string = '';
  showingData: any;

  objectTypeList: any[] = [];
  statusList: any[] = [];
  economicSectors: any[] = [];

  //#endregion

  //#region Constructor

  constructor(
    private fb: FormBuilder,
    private modalService: NgbModal,
    private toast: ToastrService,
    private translate: TranslateService,
    private authService: AuthService,
    private fieldsService: FieldsService,
    private economicSectorService: EconomicSectorService,
    private businessEntityService: BusinessEntityService
  ) {
    this._loadStatusList();
    this._loadEconomicSectors();
    this._loadObjectTypeList();
  }

  //#endregion

  //#region Hooks

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'lg';

    this.initForm();
  }

  //#endregion

  //#region Events

  handleSubmit() {
    if (this.formGroup.invalid) return;

    const formValue = this.formGroup.value;
    const payload = {
      name: formValue.name,
      businessCode: formValue.businessCode,
      objectType: { code: formValue.objectTypeCode },
      status: { code: formValue.statusCode },
      note: formValue.note,
      economicSectors: formValue.economicSectors.map((economicSector) => ({
        id: economicSector,
      })),
    };

    if (this.isCreateModal) {
      this._create(payload);
    } else {
      this._update(this.updateDataId, payload);
    }
  }

  //#endregion

  //#region Remote

  private _loadStatusList() {
    this.fieldsService.getStatusOfReportTemplate('BaseClass').subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.statusList = result.data;
        } else if (!this.authService.checkInvalidResponse(result)) {
          this.toast.error(result.message);
        }
      },
      (error) => this.toast.error(error.message)
    );
  }

  private _loadEconomicSectors() {
    this.economicSectorService.get_list('name', 'asc', '').subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.economicSectors = result.data;
        } else if (!this.authService.checkInvalidResponse(result)) {
          this.toast.error(result.message);
        }
      },
      (error) => this.toast.error(error.message)
    );
  }

  private _loadObjectTypeList() {
    this.fieldsService.getStatusOfReportTemplate('ObjectType').subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.objectTypeList = result.data;
        } else if (!this.authService.checkInvalidResponse(result)) {
          this.toast.error(result.message);
        }
      },
      (error) => this.toast.error(error.message)
    );
  }

  private _create(data: any) {
    this.businessEntityService.createBusinessEntity(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.toast.success(this.translate.instant('global_create_success'));
          this.onActionSuccess.emit();
          this.close();
        } else if (!this.authService.checkInvalidResponse(result)) {
          this.toast.error(result.message);
        }
      },
      (error) => this.toast.error(error.message)
    );
  }

  private _update(id: string, data: any) {
    this.businessEntityService.updateBusinessEntity(id, data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.toast.success(this.translate.instant('global_update_success'));
          this.onActionSuccess.emit();
          this.close();
        } else if (!this.authService.checkInvalidResponse(result)) {
          this.toast.error(result.message);
        }
      },
      (error) => this.toast.error(error.message)
    );
  }

  //#endregion

  //#region Operators

  open(actionData: any, actionType: string) {
    this.showingData = actionData;
    this.isCreateModal = actionType === 'create';

    this.initForm(); // reset form trước mỗi lần mở

    if (!this.isCreateModal && this.showingData) {
      this.updateDataId = this.showingData.id;
      this.formGroup.patchValue({
        name: this.showingData.name,
        businessCode: this.showingData.businessCode,
        objectTypeCode: this.showingData.objectType?.code,
        statusCode: this.showingData.status?.code,
        note: this.showingData.note,
        economicSectors: this.showingData.economicSectors.map(
          (economicSector) => economicSector.id
        ),
      });
    }
    this.openModal();
  }

  openModal() {
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title',
      centered: this.centerPage,
      size: this.size,
    });

    this.modalReference.result.then(
      (result) => (this.closeResult = `Closed with: ${result}`),
      (reason) =>
        (this.closeResult = `Dismissed ${this.getDismissReason(reason)}`)
    );
  }

  close() {
    this.modalReference.close();
  }

  initForm() {
    this.formGroup = this.fb.group({
      name: [undefined, Validators.required],
      businessCode: [undefined],
      objectTypeCode: [undefined, Validators.required],
      statusCode: [undefined],
      note: [undefined],
      economicSectors: [[]],
    });
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) return 'by pressing ESC';
    if (reason === ModalDismissReasons.BACKDROP_CLICK)
      return 'by clicking on a backdrop';
    return `with: ${reason}`;
  }

  //#endregion
}
