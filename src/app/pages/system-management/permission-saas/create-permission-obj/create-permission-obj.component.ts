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
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { PermissionService } from '../../shared/services/permission.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import {
  ObjClassModel,
  FuncModuleModel,
} from '../../shared/models/permission.model';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { FuncModuleCode } from '@app/shared/enums/func-module-code.enum';
import { PermissionSaasService } from '../../shared/services/permission-saas.service';

@Component({
  selector: 'create-permission-obj',
  templateUrl: './create-permission-obj.component.html',
  styleUrls: ['./create-permission-obj.component.scss'],
})
export class CreatePermissionObjComponent implements OnInit {
  @Output() onClick = new EventEmitter<object>();
  @Input() size: string;

  @ViewChild('permissionObjModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  readonly FUNC_MODULE_CODE = FuncModuleCode;

  actionFormGroup: FormGroup;
  isCreateModal: boolean = false;
  actionType: string;

  id: string;
  data: ObjClassModel = this.permService.OC_sampleData;
  listFuncModules: FuncModuleModel[] = [];

  constructor(
    public authService: AuthService,
    private permService: PermissionSaasService,
    public toast: ToastrService,
    public translate: TranslateService,
    private modalService: NgbModal
  ) {
    if (!this.size) this.size = 'lg'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'update';
    this.actionFormGroup = new FormGroup({
      name: new FormControl('', [Validators.required, Validator.TextValidator]),
      code: new FormControl('', [
        Validators.required,
        Validator.ObjClassCodeValidator,
      ]),
      subCode: new FormControl('', [Validator.CodeValidator]),
      funcModuleCode: new FormControl('', []),
    });
  }

  ngOnInit(): void {
    this.getFuncModuleList();
  }

  get name() {
    return this.actionFormGroup.get('name');
  }
  get code() {
    return this.actionFormGroup.get('code');
  }
  get subCode() {
    return this.actionFormGroup.get('subCode');
  }
  get funcModuleCode() {
    return this.actionFormGroup.get('funcModuleCode');
  }

  clickLink() {
    let form = this.actionFormGroup.value;
    form.name = Basic.trimAndRemoveDoubleSpace(form.name);
    form.code = Basic.trimAndRemoveDoubleSpace(form.code);
    form.funcModule = this.listFuncModules.find(
      (funcModule) => funcModule.code === this.data?.funcModuleCode
    );
    let returnData = {
      id: this.id,
      form: form,
    };
    this.onClick.emit(returnData);
  }

  open(id) {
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
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );
    this.actionType = 'update';
    this.id = id;
    this.loadData(this.id);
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

  close() {
    this.modalReference.close();
  }

  loadData(id) {
    this.permService.OC_detail(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.data = result.data as ObjClassModel;
          this.actionFormGroup.setValue({
            name: this.data.name,
            code: this.data.code,
            subCode: this.data.subCode ? this.data.subCode : '',
            funcModuleCode: this.data.funcModuleCode
              ? this.data.funcModuleCode
              : '',
          });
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

  getFuncModuleList() {
    this.permService.OC_getListFuncModule().subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listFuncModules = result.data;
          this.listFuncModules = this.listFuncModules?.filter(
            (funcModule) => funcModule.code !== FuncModuleCode.FMITDL
          );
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
}
