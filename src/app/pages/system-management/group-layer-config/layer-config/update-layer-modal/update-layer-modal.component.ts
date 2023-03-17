import { Component, OnInit, Input, ViewChild, Output, EventEmitter } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { CreateObjFieldModel, LayerFieldsModel, LayerListModel, } from '@shared/models/layerlist.model';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ReportFormService } from '@app/pages/report-form/shared/services/report-form.service';
import { ReportFormDataTypeModel } from '@app/pages/report-form/shared/models/report-form.model';
import { RegexType } from '@app/shared/enums/auto-form-regex.enum';
import { FuncModuleModel } from '@app/pages/system-management/shared/models/permission.model';
import { PermissionService } from '@app/pages/system-management/shared/services/permission.service';
@Component({
  selector: 'update-layer-modal',
  templateUrl: './update-layer-modal.component.html',
  styleUrls: ['./update-layer-modal.component.scss']
})
export class UpdateLayerModalComponent implements OnInit {

  @Input() size: string;
  @Output() onUpdate = new EventEmitter<any>();
  @ViewChild('updateModal') modal: any;

  closeResult: string;
  modalReference: NgbModalRef;
  actionFormGroup: FormGroup;
  layer: LayerListModel;

  // status cbb
  listStatus = [
    {
      code:"0",
      name : "Ẩn"
    },
    {
      code:"1",
      name : "Hiện"
    }
  ]
  // list funcModuleCode
  listFuncModule:FuncModuleModel[] = [];

  constructor(public authService: AuthService, private permissionService: PermissionService, private layerListService: LayerListService, public toast: ToastrService, public translate: TranslateService, private modalService: NgbModal, public reportFormService: ReportFormService,) {
    if (!this.size) this.size = 'lg'; //size: sm, md, lg
    this.actionFormGroup = new FormGroup({
      code: new FormControl('', [Validators.required, Validator.CodePlusValidator]),
      name: new FormControl('', [Validators.required, Validator.TextValidator]),
      status: new FormControl('', [Validators.required]),
      seqNum: new FormControl('', [Validator.NumberValidator]),
      codeOnDb: new FormControl('', [Validators.required]),
      nameEn: new FormControl('', [Validators.required]),
      funcModuleCode: new FormControl('', [Validators.required]),
      hasPerm: new FormControl('', [Validators.required]),
      hasShape: new FormControl('', [Validators.required]),
    })
  }

  ngOnInit(): void {
    this.getListFuncModule();
  }
  get code() {
    return this.actionFormGroup.get('code');
  }
  get name() {
    return this.actionFormGroup.get('name');
  }
  get status() {
    return this.actionFormGroup.get('status');
  }
  get seqNum() {
    return this.actionFormGroup.get('seqNum');
  }
  get codeOnDb() {
    return this.actionFormGroup.get('codeOnDb');
  }
  get nameEn() {
    return this.actionFormGroup.get('nameEn');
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

  getListFuncModule() {
    this.permissionService.OC_getListFuncModule().subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listFuncModule = result.data;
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

  clickLink() {
    let form = this.actionFormGroup.value;
    this.layer.code = form.code;
    this.layer.name = form.name;
    this.layer.status.code = form.status;
    this.layer.seqNumInGroup = form.seqNum.toString();
    this.layer.codeOnDb = form.codeOnDb;
    this.layer.nameEn = form .nameEn;
    this.layer.hasPerm = form .hasPerm;
    this.layer.hasShape = form .hasShape;
    this.layer.funcModuleCode = form.funcModuleCode;
    this.onUpdate.emit(this.layer);
  }
  
  isValid(){
    if (this.actionFormGroup.valid) return false;
    else return true;
  }

  open(layer: any) {
    this.layer = layer;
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
    this.loadData();
  }

 
  loadData() {
    this.actionFormGroup.reset();
    this.actionFormGroup.setValue({
      code: this.layer.code ? this.layer.code : '',
      name: this.layer.name ? this.layer.name : '',
      status: this.layer.status.code ? this.layer.status.code : '',
      seqNum: this.layer.seqNumInGroup ? this.layer.seqNumInGroup : '',
      codeOnDb: this.layer.codeOnDb ? this.layer.codeOnDb : '',
      nameEn: this.layer.nameEn ? this.layer.nameEn : '',
      hasPerm: this.layer.hasPerm ? this.layer.hasPerm : null,
      hasShape: this.layer.hasShape ? this.layer.hasShape : null,
      funcModuleCode: this.layer.funcModuleCode ? this.layer.funcModuleCode : ''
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

  close() {
    this.modalReference.close();
  }

}

