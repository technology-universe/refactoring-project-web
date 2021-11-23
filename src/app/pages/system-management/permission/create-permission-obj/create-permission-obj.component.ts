import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { PermissionService } from '../../shared/services/permission.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { ObjClassModel, FuncModuleModel } from '../../shared/models/permission.model';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';

@Component({
  selector: 'create-permission-obj',
  templateUrl: './create-permission-obj.component.html',
  styleUrls: ['./create-permission-obj.component.scss']
})
export class CreatePermissionObjComponent implements OnInit {
  @Output() onClick = new EventEmitter<object>();
  @Input() size: string;

  @ViewChild('permissionObjModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  actionFormGroup: FormGroup;
  isCreateModal: boolean = false;
  actionType: string;

  id: string;
  data: ObjClassModel = this.permService.OC_sampleData;
  listFuncModules: FuncModuleModel[] = [];

  constructor(public authService: AuthService, private permService: PermissionService, public toast: ToastrService, public translate: TranslateService, private modalService: NgbModal) { 
    if (!this.size) this.size = 'lg'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'update';
    this.actionFormGroup = new FormGroup({
      name: new FormControl('', [Validators.required, Validator.TextValidator]),
      nameEn: new FormControl('', [Validators.required, Validator.TextValidator]),
      code: new FormControl('', [Validators.required, Validator.ObjClassCodeValidator]),
      subCode: new FormControl('', [Validator.CodeValidator]),
      funcModuleCode: new FormControl('', []),
      iconUrl: new FormControl('', [Validator.AvatarUrlValidator]),
      layerUrl: new FormControl('', [Validator.UrlValidator])
    })
  }

  ngOnInit(): void {
    this.getFuncModuleList();
  }

  get name() {
    return this.actionFormGroup.get('name');
  }
  get nameEn() {
    return this.actionFormGroup.get('nameEn');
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
  get iconUrl() {
    return this.actionFormGroup.get('iconUrl');
  }
  get layerUrl() {
    return this.actionFormGroup.get('layerUrl');
  }

  clickLink(){
    let form = this.actionFormGroup.value;
    form.name = Basic.trimAndRemoveDoubleSpace(form.name);
    form.nameEn = Basic.trimAndRemoveDoubleSpace(form.nameEn);
    form.code = Basic.trimAndRemoveDoubleSpace(form.code);
    let returnData = {
      id: this.id,
      form: form
    }
    this.onClick.emit(returnData);
  }

  open(id) {
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title', 
      centered: false,
      size: this.size
    });
    this.modalReference.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
    this.actionType = "update";
    this.id = id;
    this.loadData(this.id);
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return  `with: ${reason}`;
    }
  }

  close(){
    this.modalReference.close();
  }

  loadData(id){
    try {
      this.permService.OC_detail(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.data = result.data as ObjClassModel;
          this.actionFormGroup.setValue({
            name: this.data.name,
            nameEn: this.data.nameEn,
            code: this.data.code,
            subCode: this.data.subCode ? this.data.subCode : "",
            funcModuleCode: this.data.funcModuleCode ? this.data.funcModuleCode : "",
            iconUrl: this.data.iconUrl ? this.data.iconUrl : "",
            layerUrl: this.data.layerUrl ? this.data.layerUrl : ""
          })
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  getFuncModuleList(){
    try {
      this.permService.OC_getListFuncModule().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listFuncModules = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

}
