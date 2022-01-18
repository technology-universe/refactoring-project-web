import { Component, OnInit, ViewChild, Output, EventEmitter, Input } from '@angular/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { MainService } from '@core/services/main/main.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { EFormService } from '../../../shared/services/e-form.service';
import { ProcStepEFormModel, EFormDataTypeModel } from '../../../shared/models/e-form.model';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { Basic } from '@app/core/lib/basic';

@Component({
  selector: 'app-create-input',
  templateUrl: './create-input.component.html',
  styleUrls: ['./create-input.component.scss']
})
export class CreateInputComponent implements OnInit {
  @Output() onSubmit = new EventEmitter<object>();
  @Input() size: string;

  selectedDataType: EFormDataTypeModel = new EFormDataTypeModel;
  code: string = "PBProcStepEFormDetail";
  subCode: string = "";
  objFields: ObjectFieldModel[] = [];
  _notShowingEditorFields: string[] = ["createdat", "updatedat", "id", "filetemplateurl", "procstep"];

  @ViewChild('actionEFormInputModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  isCreateModal: boolean = true;
  actionType: string;  
  scrollbarConfig: PerfectScrollbarConfigInterface = {};

  eFormInputData: any;
  eFormData: ProcStepEFormModel = new ProcStepEFormModel;


  constructor(private mainService: MainService, private authService: AuthService, private modalService: NgbModal, 
    public toast: ToastrService, public basicService: BasicService, public translate: TranslateService, private eFormService: EFormService) { }

  ngOnInit(): void {
    this.loadObjFields();
  }

  clickLink(){
    
  }

  open(eFormInputData, eFormData: ProcStepEFormModel, actionType: string) {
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
    this.actionType = actionType;
    this.eFormInputData = eFormInputData;
    this.eFormData = eFormData;
    this.checkActionType();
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

  checkActionType(){
    if (this.actionType == "create") {
      this.isCreateModal = true;
      this.eFormInputData = null;
    }
    else if (this.actionType == "update") {
      this.isCreateModal = false;
    }
  }

  loadObjFields(){
    this.mainService.getListObjFields(this.code, this.subCode, "").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.objFields = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  //#region Auto Form
  renderTableNameByCode(code: string) {
    let objField = new ObjectFieldModel;
    for (let field of this.objFields){
      if (field.code === code) {
        objField = field;
        break;
      }
    }
    if (objField.name) return objField.name;
    else return code;
  }

  
  //#endregion

  //#region submit data
  // submit(){
  //   let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
  //   if (this.isCreatePage) {
  //     if (!this.selectedProcStep.id) this.toast.error(this.translate.instant("busi-proc-config-selection_required"));
  //     else {
  //       data["FileTemplateUrl"] = this.fileUrl;
  //       data["ProcStep"] = {
  //         id: this.selectedProcStep.id
  //       }
  //       this.create(data);
  //     }
  //   }
  //   else {
  //     data["FileTemplateUrl"] = this.fileUrl;
  //     this.update(this.eFormId, data)
  //   }
  // }

  // create(data){
  //   this.eFormService.createProcStepEForm(data).subscribe(rs => {
  //     let result = rs as ApiReturnModel;
  //     if (result.code == 0) {
  //       this.toast.success(this.translate.instant("busi-proc-e_form_create_success"));
  //       this.back();
  //     } else {
  //       if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
  //     }
  //   }, error => {
  //     this.toast.error(error.message);
  //   })
  // }

  // update(id: string, data){
  //   this.eFormService.updateProcStepEForm(id, data).subscribe(rs => {
  //     let result = rs as ApiReturnModel;
  //     if (result.code == 0) {
  //       this.toast.success(this.translate.instant("busi-proc-e_form_update_success"));
  //       this.back();
  //     } else {
  //       if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
  //     }
  //   }, error => {
  //     this.toast.error(error.message);
  //   })
  // }
  //#endregion

}
