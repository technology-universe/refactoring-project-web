import {
  Component,
  OnInit,
  Input,
  ViewChild,
  Output,
  EventEmitter,
} from '@angular/core';
import {
  NgbModal,
  ModalDismissReasons,
  NgbModalRef,
} from '@ng-bootstrap/ng-bootstrap';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import {
  LayerFieldsModel,
  UpdateObjFieldModel,
} from '@shared/models/layerlist.model';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ReportFormService } from '@app/pages/report-form/shared/services/report-form.service';
import { ModalSize } from '@app/shared/enums/modal-size.enum';

@Component({
  selector: 'update',
  templateUrl: './update.component.html',
  styleUrls: ['./update.component.scss'],
})
export class UpdateComponent implements OnInit {
  //#region Input, Output

  @ViewChild('updateNameModal') modal: any;

  @Input() size: string;

  @Output() onUpdateSuccess = new EventEmitter<object>();

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  closeResult: string;
  modalReference: NgbModalRef;

  actionFormGroup: FormGroup;
  get code() {
    return this.actionFormGroup.get('code');
  }
  get name() {
    return this.actionFormGroup.get('name');
  }
  get seqNum() {
    return this.actionFormGroup.get('seqNum');
  }
  get required() {
    return this.actionFormGroup.get('required');
  }
  get allowStatistic() {
    return this.actionFormGroup.get('allowStatistic');
  }
  get dataType() {
    return this.actionFormGroup.get('dataType');
  }
  get dataTypeCode() {
    return this.actionFormGroup.get('dataTypeCode');
  }

  isCreateModal: boolean = false;
  actionType: string;
  listDataType: any = [];

  dataTypeSingleCombobox = 'single-combobox';
  dataTypeMultiCombobox = 'multi-combobox';

  id: string;
  data: LayerFieldsModel = this._layerListService.sampleLayerField;

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _layerListService: LayerListService,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _modalService: NgbModal,
    private _reportFormService: ReportFormService
  ) {
    if (!this.size) this.size = ModalSize.MD;
    if (!this.actionType) this.actionType = 'update';
    this.actionFormGroup = new FormGroup({
      code: new FormControl({ value: '', disabled: true }, [
        Validators.required,
        Validator.CodePlusValidator,
      ]),
      name: new FormControl('', [Validators.required, Validator.TextValidator]),
      seqNum: new FormControl('', [
        Validators.required,
        Validators.max(99),
        Validators.min(1),
      ]),
      required: new FormControl('', [Validators.required]),
      allowStatistic: new FormControl('', []),
      dataType: new FormControl('', []),
      dataTypeCode: new FormControl({ value: '', disabled: true }, []),
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._loadDataType();
  }

  //#endregion

  //#region Event

  handleSubmit() {
    const form = this.actionFormGroup.value;
    const updateData = {
      code: this.code.value,
      name: Basic.trimAndRemoveDoubleSpace(form.name),
      seqNum: parseFloat(form.seqNum),
      required:
        this.data.required == 2 || this.data.required == 3
          ? this.data.required
          : parseFloat(form.required),
    } as UpdateObjFieldModel;
    const allowStatsNum = parseFloat(form.allowStatistic);
    if (allowStatsNum === 0 || allowStatsNum === 1)
      updateData.allowStatistic = allowStatsNum;
    this._update(this.id, updateData);
  }

  //#endregion

  //#region Data

  private _loadDataType() {
    this.listDataType = this._reportFormService.getReportFormDataTypeV2();
    this.listDataType.unshift({
      code: 'Guid',
      name: 'global_datatype_guid',
    });
  }

  private _update(id: string, data: UpdateObjFieldModel) {
    this._layerListService
      .updateLayerFieldNameV2(id, data, this.data?.objClassCode)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._toastrService.success(
              this._translateService.instant(
                'data_sharing-update_fields_success'
              )
            );
            this.close();
            this.onUpdateSuccess.emit();
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  //#endregion

  //#region Method

  open(objField: LayerFieldsModel) {
    this.modalReference = this._modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title',
      centered: false,
      size: this.size,
    });
    this.modalReference.result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );
    this.actionType = 'update';
    this.id = objField.id;
    this.data = objField;
    this.setData();
  }

  close() {
    this.modalReference.close();
  }

  setData() {
    const componentUI = this.data.componentUI;
    this.actionFormGroup.reset();
    this.actionFormGroup.setValue({
      code: this.data.code ? this.data.code : '',
      name: this.data.name ? this.data.name : '',
      seqNum: this.data.seqNum ? this.data.seqNum : null,
      required:
        typeof this.data.required === 'number' ? this.data.required : null,
      allowStatistic:
        typeof this.data.allowStatistic === 'number'
          ? this.data.allowStatistic
          : null,
      dataType: this.data.dataType,
      dataTypeCode:
        componentUI === 'Combobox(SingleChoice)'
          ? this.dataTypeSingleCombobox
          : componentUI === 'Combobox(MultiChoice)'
          ? this.dataTypeMultiCombobox
          : this.data.dataType,
    });
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }

  //#endregion
}
