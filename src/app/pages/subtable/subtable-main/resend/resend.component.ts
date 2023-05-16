import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { LayerFieldsModel, LayerListModel, ChildTableModel } from '@shared/models/layerlist.model';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ApiReturnModel, ShapeModel, MapClickedModel } from '@shared/models/global.model';
import { AuthService } from '@core/services/auth/auth.service';
import { AutoFormProcess } from "@core/lib/auto-form-process";
import { AutoFormRegex } from '@core/lib/auto-form-regex';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { MapOLService } from '@app/core/map-ol/services/map.service';
import { DrawType } from '@app/core/map-ol/enums/drawType';
import { EnterpriseService } from '@app/pages/category/shared/services/enterprise.service';
import { ObjClassModel, ObjectFieldModel } from '@app/shared/models/main.model';
import { remove } from 'ol/array';
import { Basic } from '@app/core/lib/basic';
import { ReportConfirmService } from '@app/pages/report-form/shared/services/report-confirm.service';
@Component({
  selector: 'app-resend-modal',
  templateUrl: './resend.component.html',
  styleUrls: ['./resend.component.scss']
})
export class ResendComponent implements OnInit {

  @Input() centerPage: boolean;
  @Input() size: string;
  @Input() extraCode: string;
  @Input() extraSubCode: string;
  @Output() onActionSuccess = new EventEmitter<object>();
  @ViewChild('resendModal') modal: any;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  closeResult: string;
  modalReference: NgbModalRef;
  isCreateModal:boolean = false;
  childFields: LayerFieldsModel[] = [];
  notShowingFields: string[] = ["code","businesscode","id","createdat", "updatedat", "statusupdat", "shape", "district", "ward", "objectid", "typecode","censorshipstatus"];

  isShowLoading: boolean = false;
  updateDataId: string = "";
  showData: any;
  _returnData: object = {};

  refuseReason:string = '';

  constructor(
    public reportConfirmService: ReportConfirmService,
    private modalService: NgbModal,
    private toast: ToastrService,
    private translate: TranslateService,

    private authService: AuthService,
    private enterpriseService: EnterpriseService,
    private pubSubService: PubSubService) { }

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'lg'; //size: sm, md, lg
  }

  customChildFields(){
    for (let field of this.childFields) {
      field.code = Basic.lowercaseFirstLetter(field.code);
      if(field.code.toLowerCase() == 'incidenttype' || field.code.toLowerCase() == 'incidentdate'){ // required update
        field.required = 1;
      }    
    }

  }
  open(post:any, objField:any) {
    this.refuseReason = post.refuseReason ? post.refuseReason : '';
    this.showData = post;
    this.childFields = objField;
    this.customChildFields();
    this.updateDataId = post.id ? post.id : '';
    this.filterNotInputFields();
    this.openModal();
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

  openModal() {
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title',
      centered: this.centerPage,
      size: this.size
    });
    this.modalReference.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
  }

  close() {
    this.modalReference.close();
  }

  //#region Auto Form
  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(this.showData, false, this.childFields, this.notShowingFields);
  }

  onFormChange($event) {
    this._returnData = $event;
  }
  //#endregion

  //#region submit data
  submit() {
    let requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
    if (requirementData.isValid) {
      let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
      // code && businesscode

      if(this.showData['code']){
        data['code'] = this.showData['code'];
      }
      if(this.showData['businessCode']){
        data['businessCode'] = this.showData['businessCode'];
      }
      data['censorshipStatusCode'] = '0';
      this.update(this.updateDataId, data);
    } else {
      let fields = requirementData.invalidFields.join(", ");
      this.toast.error(this.translate.instant("popup-editor-error_required").replace('{fields}', fields))
    }
  }


  update(id: string, data:any) {
    this.reportConfirmService.updateReportConfirm(id, this.extraCode, this.extraSubCode, data).subscribe(rs=>{
      let result = rs as ApiReturnModel;
      if(result.code == 0){
        this.toast.success(this.translate.instant("enterprise-report-form-resend-success"));
        this.close();
        this.onActionSuccess.emit();
      }else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  //#endregion


  //#region Validate Input
  validate(type: string, value, maxSize: number, minSize: number, maxValue: string, minValue: string) {
    return AutoFormRegex.AutoValidate(type, value, maxSize, minSize, maxValue, minValue);
  }
  //#endregion
}
