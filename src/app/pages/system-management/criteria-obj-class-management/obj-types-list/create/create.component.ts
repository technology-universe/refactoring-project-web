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
import { ObjTypeV2Model } from '@app/shared/models/main.model';

@Component({
  selector: 'create-obj-type',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
  //#region Input, Output

  @Input() size: string;

  @Output() onSubmit = new EventEmitter<ObjTypeV2Model>();

  @ViewChild('updateNameModal') modal: any;

  //#endregion

  //#region Variable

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
  get name() {
    return this.actionFormGroup.get('name');
  }
  get objClass() {
    return this.actionFormGroup.get('objClass');
  }
  get show() {
    return this.actionFormGroup.get('show');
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
        Validators.required, Validator.CodeValidator
      ]),
      name: new FormControl('', [Validators.required, Validator.TextValidator]),
      objClass: new FormControl('', [Validator.TextValidator]),
      show: new FormControl('1', [Validators.required]),
    });
  }

  //#endregion

  //#region Event

  handleSubmit() {
    const data = {
      id: this.id?.value,
      code: this.code?.value,
      name: Basic.trimAndRemoveDoubleSpace(this.name?.value),
      objClass: this.objClass?.value,
      show: this.show?.value,
    } as ObjTypeV2Model;
    this.onSubmit.emit(data);

    this.modalReference.close();
  }

  //#endregion

  //#region Method

  open(type: string, data?: ObjTypeV2Model) {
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
        ? 'obj-type-management_title-create'
        : 'obj-type-management_title-update';
  }

  close() {
    this.modalReference.close();
  }

  private _setFormData(data: ObjTypeV2Model) {
    this.actionFormGroup.reset();

    if (this.actionType === 'update') {
      this.code.disable();
    } else {
      this.code.enable();
    }

    if (!data) return;

    this.actionFormGroup.setValue({
      id: data.id ? data.id : '',
      code: data.code ? data.code : '',
      name: data.name ? data.name : '',
      objClass: data.objClass ? data.objClass : '',
      show: data.show ? data.show : '1',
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
