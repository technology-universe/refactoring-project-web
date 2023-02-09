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
import { Basic } from '@app/core/lib/basic';
import {
  GroupObjClassModel,
  ObjClassV2Model,
} from '@app/shared/models/main.model';
import { FuncModuleModel } from '@app/pages/system-management/shared/models/permission.model';

@Component({
  selector: 'create-obj-class',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateObjClassComponent implements OnInit {
  //#region Input, Output

  @Input() size: string;
  @Input()
  set objClass(value: ObjClassV2Model) {
    this._objClass = value;
  }
  get objClass() {
    return this._objClass;
  }
  @Input()
  set groupObjClass(value: GroupObjClassModel) {
    this._groupObjClass = value;
  }
  get groupObjClass() {
    return this._groupObjClass;
  }
  @Input()
  set listGroupObjClass(value: GroupObjClassModel[]) {
    this._listGroupObjClass = value;
  }
  get listGroupObjClass() {
    return [this._otherGroupObjClass, ...this._listGroupObjClass];
  }
  @Input()
  set listFuncModule(value: FuncModuleModel[]) {
    this._listFuncModule = value;
  }
  get listFuncModule() {
    return this._listFuncModule ?? [];
  }

  @Output() onSubmit = new EventEmitter<ObjClassV2Model>();

  @ViewChild('updateNameModal') modal: any;

  //#endregion

  //#region Variable

  private _objClass: ObjClassV2Model;
  private _groupObjClass: GroupObjClassModel;
  private _listGroupObjClass: GroupObjClassModel[];
  private _listFuncModule: FuncModuleModel[];
  private _otherGroupObjClass: GroupObjClassModel = {
    id: 'other',
    seq: -1,
    code: 'other',
    name: 'Nhóm khác',
    nameEn: 'Other',
  };

  closeResult: string;
  modalReference: NgbModalRef;

  title: string;
  actionType: string;

  // Reactive Form
  actionFormGroup: FormGroup;
  get id() {
    return this.actionFormGroup.get('id');
  }
  get code() {
    return this.actionFormGroup.get('code');
  }
  get codeOnDb() {
    return this.actionFormGroup.get('codeOnDb');
  }
  get name() {
    return this.actionFormGroup.get('name');
  }
  get nameEn() {
    return this.actionFormGroup.get('nameEn');
  }
  get objClassGroupId() {
    return this.actionFormGroup.get('objClassGroupId');
  }
  get funcModuleCode() {
    return this.actionFormGroup.get('funcModuleCode');
  }
  get hasPerm() {
    return this.actionFormGroup.get('hasPerm');
  }
  get hasShape() {
    return this.actionFormGroup.get('hasShape');
  }
  get allowShare() {
    return this.actionFormGroup.get('allowShare');
  }
  get allowStatistic() {
    return this.actionFormGroup.get('allowStatistic');
  }

  //#endregion

  //#region Constructor

  constructor(private modalService: NgbModal) {
    if (!this.size) this.size = 'md'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'update';
  }

  //#endregion

  //#region Hook

  ngOnInit(): void {
    this.actionFormGroup = new FormGroup({
      id: new FormControl(),
      code: new FormControl({ value: '', disabled: true }, [
        Validators.required, Validator.Anphanumeric
      ]),
      codeOnDb: new FormControl({ value: '', disabled: true }, [
        Validators.required,
        Validator.Anphanumeric,
      ]),
      name: new FormControl('', [Validators.required, Validator.TextValidator]),
      nameEn: new FormControl('', [Validator.EnglishValidator]),
      objClassGroupId: new FormControl(this.groupObjClass, [
        Validators.required,
      ]),
      funcModuleCode: new FormControl('', [Validators.required]),
      hasPerm: new FormControl(null, [Validators.required]),
      hasShape: new FormControl(null, [Validators.required]),
      allowShare: new FormControl(null, [Validators.required]),
      allowStatistic: new FormControl(null, [Validators.required]),
    });
  }

  //#endregion

  //#region Event

  handleSubmit() {
    const data = {
      id: this.id?.value,
      code: this.code?.value,
      codeOnDb: this.codeOnDb?.value,
      name: Basic.trimAndRemoveDoubleSpace(this.name?.value),
      nameEn: Basic.trimAndRemoveDoubleSpace(this.nameEn?.value),
      objClassGroupId: this.objClassGroupId?.value,
      funcModuleCode: this.funcModuleCode?.value,
      hasPerm: this.hasPerm?.value,
      hasShape: this.hasShape?.value,
      allowShare: this.allowShare?.value,
      allowStatistic: this.allowStatistic?.value,
    } as ObjClassV2Model;

    this.onSubmit.emit(data);
    this.modalReference.close();
  }

  //#endregion

  //#region Method

  open(type: string, data?: ObjClassV2Model) {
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
        ? 'obj-class-management_title-create'
        : 'obj-class-management_title-update';
  }

  close() {
    this.modalReference.close();
  }

  private _setFormData(data: ObjClassV2Model) {
    this.actionFormGroup.reset();
    this.actionFormGroup
      .get('objClassGroupId')
      .setValue(
        data?.objClassGroupId ? data?.objClassGroupId : this.groupObjClass?.id
      );

    if (this.actionType === 'update') {
      this.code.disable();
      this.codeOnDb.disable();
    } else {
      this.code.enable();
      this.codeOnDb.enable();
    }

    if (!data) return;

    this.actionFormGroup.setValue({
      id: data.id ? data.id : '',
      code: data.code ? data.code : '',
      codeOnDb: data.codeOnDb ? data.codeOnDb : '',
      name: data.name ? data.name : '',
      nameEn: data.nameEn ? data.nameEn : '',
      objClassGroupId: data.objClassGroupId
        ? data.objClassGroupId
        : this.groupObjClass?.id,
      funcModuleCode: data.funcModuleCode ? data.funcModuleCode : '',
      hasPerm: data?.hasPerm ?? '',
      hasShape: data?.hasShape ?? '',
      allowShare: data?.allowShare ?? '',
      allowStatistic: data?.allowStatistic ?? '',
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
