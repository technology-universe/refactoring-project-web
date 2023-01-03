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
import { ObjClassV2Model, ObjFieldV2Model } from '@app/shared/models/main.model';
import { EFormDataTypeModel } from '@app/pages/major-handling/shared/models/e-form.model';
import { EFormService } from '@app/pages/major-handling/shared/services/e-form.service';
import { element } from 'protractor';

@Component({
  selector: 'update',
  templateUrl: './update.component.html',
  styleUrls: ['./update.component.scss'],
})
export class UpdateComponent implements OnInit {

  //#region Input, Output
  
  @Input()
  set objClass(value: ObjClassV2Model) {
    this._objClass = value;
  }
  get objClass() {
    return this._objClass;
  }  
  @Input()
  set listDataType(value: EFormDataTypeModel[]) {
    this._listDataType = value;
  }
  get listDataType() {
    return this._listDataType;
  }

  @Output() onSubmit = new EventEmitter<ObjFieldV2Model>();

  //#endregion

  //#region Variable
  
  private _objClass: ObjClassV2Model;
  private _listDataType: EFormDataTypeModel[];

  title: string;

  //#endregion

  @Input() size: string;
  @Output() onUpdateSuccess = new EventEmitter<object>();

  @ViewChild('updateNameModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  actionFormGroup: FormGroup;
  isCreateModal: boolean = false;
  actionType: string;

  // id: string;
  data: LayerFieldsModel = this.layerListService.sampleLayerField;

  constructor(
    public authService: AuthService,
    private layerListService: LayerListService,
    public toast: ToastrService,
    public translate: TranslateService,
    private modalService: NgbModal,
  ) {
    if (!this.size) this.size = 'md'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'update';
    this.actionFormGroup = new FormGroup({
      id: new FormControl(),
      code: new FormControl('', [Validators.required]),
      codeOnDb: new FormControl('', [
        Validators.required,
        Validator.CodeValidator,
      ]),
      name: new FormControl('', [Validators.required, Validator.TextValidator]),
      nameEn: new FormControl('', [
        Validators.required,
        Validator.TextValidator,
      ]),
      seqNum: new FormControl('', [
        Validators.required,
        Validators.max(999),
        Validators.min(1),
      ]),
      dataType: new FormControl('', [Validators.required]),
      required: new FormControl(null, [Validators.required]),
      allowShare: new FormControl(null, []),
      allowStatistic: new FormControl(null, []),
      objClassCode: new FormControl(''),
      objClassSubCode: new FormControl(''),
      preventEdit: new FormControl(null, []),
    });
  }

  ngOnInit(): void {}

  get id() {
    return this.actionFormGroup.get('id')
  }
  get code() {
    return this.actionFormGroup.get('code')
  }
  get codeOnDb() {
    return this.actionFormGroup.get('codeOnDb')
  }
  get name() {
    return this.actionFormGroup.get('name')
  }
  get nameEn() {
    return this.actionFormGroup.get('nameEn')
  }
  get seqNum() {
    return this.actionFormGroup.get('seqNum')
  }
  get dataType() {
    return this.actionFormGroup.get('dataType')
  }
  get required() {
    return this.actionFormGroup.get('required')
  }
  get allowShare() {
    return this.actionFormGroup.get('allowShare')
  }
  get allowStatistic() {
    return this.actionFormGroup.get('allowStatistic')
  }
  get objClassCode() {
    return this.actionFormGroup.get('objClassCode')
  }
  get objClassSubCode() {
    return this.actionFormGroup.get('objClassSubCode')
  }
  get preventEdit() {
    return this.actionFormGroup.get('preventEdit')
  }

  clickLink() {
    let form = this.actionFormGroup.value;

    const dataType = this.listDataType.find(element => form?.dataType === element.code);

    let updateData = {
      name: Basic.trimAndRemoveDoubleSpace(form.name),
      nameEn: Basic.trimAndRemoveDoubleSpace(form.nameEn),
      seqNum: parseFloat(form.seqNum),
      required:
        this.data.required == 2 || this.data.required == 3
          ? this.data.required
          : parseFloat(form.required),
      id: form?.id ? form?.id : '',
      code: form?.code ? form?.code : '',
      codeOnDb: form?.codeOnDb ? form?.codeOnDb : '',
      dataType: form?.dataType ? form?.dataType : '',
      allowShare: form?.allowShare ? form?.allowShare : null,
      allowStatistic: form?.allowStatistic ? form?.allowStatistic : null,
      objClassCode: form?.objClassCode ? form?.objClassCode : '',
      objClassSubCode: form?.objClassSubCode ? form?.objClassSubCode : '',
      preventEdit: form?.preventEdit ? form?.preventEdit : null,
      validateRegex: dataType?.validateRegex ? dataType?.validateRegex : '',
    } as ObjFieldV2Model;
    let allowStatsNum = parseFloat(form.allowStatistic);
    if (allowStatsNum === 0 || allowStatsNum === 1)
      updateData.allowStatistic = allowStatsNum;
    // this.submit(this.id, updateData);
    this.onSubmit.emit(updateData);
  }

  loadData() {
    this.actionFormGroup.reset();
    this.actionFormGroup.setValue({
      name: this.data.name ? this.data.name : '',
      nameEn: this.data.nameEn ? this.data.nameEn : '',
      seqNum: this.data.seqNum ? this.data.seqNum : null,
      required:
        typeof this.data.required === 'number' ? this.data.required : null,
      allowStatistic:
        typeof this.data.allowStatistic === 'number'
          ? this.data.allowStatistic
          : null,
    });
  }

  submit(id: string, data: UpdateObjFieldModel) {
    this.layerListService.updateLayerFieldName(id, data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(
            this.translate.instant('data_sharing-update_fields_success')
          );
          this.close();
          this.onUpdateSuccess.emit();
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  //#region Method

  open(type: string, data?: ObjFieldV2Model) {
    this.actionType = type;
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title',
      centered: false,
      size: this.size,
    });
    this.modalReference.result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this._getDismissReason(reason)}`;
      }
    );

    this._setFormData(data);
    this.title =
      this.actionType === 'create'
        ? 'obj-class-management-field_obj_field_title-create'
        : 'obj-class-management-field_obj_field_title-update';
  }

  close() {
    this.modalReference.close();
  }

  private _setFormData(data: ObjFieldV2Model) {
    this.actionFormGroup.reset();
    this.actionFormGroup.get('objClassCode').setValue(data?.objClassCode ? data?.objClassCode : this.objClass?.code);
    this.actionFormGroup.get('objClassSubCode').setValue(data?.objClassSubCode ? data?.objClassSubCode : '');
    if (!data) return;

    const dataType = this.listDataType.find(element => data?.dataType === element.code);

    this.actionFormGroup.setValue({
      id: data?.id ? data?.id : '',
      code: data?.code ? data?.code : '',
      codeOnDb: data?.codeOnDb ? data?.codeOnDb : '',
      name: data?.name ? data?.name : '',
      nameEn: data?.nameEn ? data?.nameEn : '',
      seqNum: data?.seqNum ? data?.seqNum : null,
      dataType: data?.dataType ? data?.dataType : '',
      required: data?.required ? data?.required : null,
      allowShare: data?.allowShare ? data?.allowShare : null,
      allowStatistic: data?.allowStatistic ? data?.allowStatistic : null,
      objClassCode: data?.objClassCode ? data?.objClassCode : '',
      objClassSubCode: data?.objClassSubCode ? data?.objClassSubCode : '',
      preventEdit: data?.preventEdit ? data?.preventEdit : null,
      validateRegex: dataType?.validateRegex ? dataType?.validateRegex : '',
    });
  }

  private _getDismissReason(reason: any): string {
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
