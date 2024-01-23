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
import { ObjClassV2Model } from '@app/shared/models/main.model';
import { ModalSize } from '@app/shared/enums/modal-size.enum';
import { MainService } from '@app/core/services/main/main.service';
import { FuncModuleCode } from '@app/shared/enums/func-module-code.enum';
import { TableStatus } from '@app/shared/enums/table-status.enum';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'copy-obj-class',
  templateUrl: './copy.component.html',
  styleUrls: ['./copy.component.scss'],
})
export class CopyObjClassComponent implements OnInit {
  //#region Input, Output

  @Input() size: ModalSize = ModalSize.MD;

  @Output() onSubmit = new EventEmitter<any>();

  @ViewChild('copyObjClassModal') modal: any;

  //#endregion

  //#region Constant

  private readonly _FUNC_MODULE_CODES = [
    FuncModuleCode.FMITDA,
    FuncModuleCode.FMITCA,
    FuncModuleCode.FMITDE,
    FuncModuleCode.FMCCA,
  ];

  //#endregion

  //#region Variable

  listObjClass: ObjClassV2Model[] = [];

  closeResult: string;
  modalReference: NgbModalRef;

  title: string = 'obj-class-management_title-copy';

  // Reactive Form
  actionFormGroup: FormGroup;
  get id() {
    return this.actionFormGroup.get('id');
  }
  get objClassCode() {
    return this.actionFormGroup.get('objClassCode');
  }
  get objClassSubCode() {
    return this.actionFormGroup.get('objClassSubCode');
  }
  get newObjClassCode() {
    return this.actionFormGroup.get('newObjClassCode');
  }
  get newObjClassName() {
    return this.actionFormGroup.get('newObjClassName');
  }

  //#endregion

  //#region Constructor

  constructor(
    private _modalService: NgbModal,
    private _mainService: MainService,
    private _authService: AuthService,
    private _toastrService: ToastrService
  ) {}

  //#endregion

  //#region Hook

  ngOnInit(): void {
    this._getListObjClassV2();
    this.actionFormGroup = new FormGroup({
      id: new FormControl(),
      objClassCode: new FormControl('', [Validators.required]),
      objClassSubCode: new FormControl(''),
      newObjClassCode: new FormControl('', [
        Validators.required,
        Validator.Anphanumeric,
      ]),
      newObjClassName: new FormControl('', [
        Validators.required,
        Validator.TextValidator,
      ]),
    });
  }

  //#endregion

  //#region Event

  handleChangeObjClass($event) {
    const objClass = $event.data as ObjClassV2Model;
    this.objClassCode?.setValue(objClass?.code);
    this.objClassSubCode?.setValue(objClass?.subCode);
  }

  handleSubmit() {
    const data = {
      objClassCode: this.objClassCode?.value,
      objClassSubCode: this.objClassSubCode?.value,
      newObjClassCode: this.newObjClassCode?.value,
      newObjClassName: Basic.trimAndRemoveDoubleSpace(
        this.newObjClassName?.value
      ),
    };

    this.onSubmit.emit(data);
    this.modalReference.close();
  }

  //#endregion

  //#region Data

  private _getListObjClassV2() {
    this._mainService
      .getListObjClass(
        this._FUNC_MODULE_CODES.join(','),
        'asc',
        'name',
        '',
        null,
        ''
      )
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listObjClass = result.data as ObjClassV2Model[];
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

  open() {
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
        this.closeResult = `Dismissed ${this._getDismissReason(reason)}`;
      }
    );
    this.actionFormGroup?.reset();
  }

  close() {
    this.modalReference.close();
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
