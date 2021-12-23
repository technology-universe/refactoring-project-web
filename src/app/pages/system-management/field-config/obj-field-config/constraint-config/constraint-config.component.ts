import { Component, OnInit, Input, ViewChild, Output, EventEmitter } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { LayerFieldsModel, LayerListModel, UpdateObjFieldModel } from '@shared/models/layerlist.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { CriteriaConfigService } from '@app/pages/system-management/shared/services/criteria-config.service';
import { CriteriaModel, ObjTypeModel } from '@app/pages/system-management/shared/models/criteria-config.model';
import { Basic } from '@app/core/lib/basic';

@Component({
  selector: 'constraint-config',
  templateUrl: './constraint-config.component.html',
  styleUrls: ['./constraint-config.component.scss']
})
export class ConstraintConfigComponent implements OnInit {

  @Input() size: string;
  @Output() onUpdateSuccess = new EventEmitter<object>();

  @ViewChild('constraintConfigModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  id: string;
  data: LayerFieldsModel = new LayerFieldsModel;
  objClass: LayerListModel = new LayerListModel;

  listParentFields: CriteriaModel[] = [];
  listParentValues: ObjTypeModel[] = [];
  selectedParentField: CriteriaModel = new CriteriaModel;
  selectedParentFieldCode: string = "";
  selectedParentValueCodes: string[] = [];

  constructor(public authService: AuthService, private layerListService: LayerListService, public toast: ToastrService, public translate: TranslateService, 
    private modalService: NgbModal, private criteriaConfigService: CriteriaConfigService) { 
    if (!this.size) this.size = 'md'; //size: sm, md, lg
  }

  ngOnInit(): void {
  }

  
  clickLink(){
    // let form = this.actionFormGroup.value;
    // let updateData = {
    //   name: Basic.trimAndRemoveDoubleSpace(form.name),
    //   nameEn: Basic.trimAndRemoveDoubleSpace(form.nameEn),
    //   seqNum: parseFloat(form.seqNum),
    //   required: (this.data.required == 2 || this.data.required == 3) ? this.data.required : parseFloat(form.required)
    // } as UpdateObjFieldModel;
    // let allowStatsNum = parseFloat(form.allowStatistic);
    // if (allowStatsNum === 0 || allowStatsNum === 1) updateData.allowStatistic = allowStatsNum;
    // this.submit(this.id, updateData);
    let data = {
      "appliedFields": ["parentCode", "parentCondition"],
      "parentCode": this.selectedParentFieldCode,
      "parentCondition": this.selectedParentValueCodes.length > 0 ? JSON.stringify(this.selectedParentValueCodes) : ""
    };
    this.submit(this.id, data);
  }

  isDisabledSubmitBtn(){
    if (!this.selectedParentFieldCode) return false;
    else {
      if (this.selectedParentValueCodes.length == 0) return true;
      else return false;
    }
  }

  open(objClass: LayerListModel, objField: LayerFieldsModel) {
    this.id = "";
    this.data = new LayerFieldsModel;
    this.objClass = new LayerListModel;
    this.listParentValues = [];
    this.selectedParentFieldCode = "";
    this.selectedParentValueCodes = [];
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
    this.id = objField.id;
    this.data = objField;
    this.objClass = objClass;
    this.selectedParentFieldCode = this.data.parentCode ? this.data.parentCode : "";
    this.selectedParentValueCodes = Basic.checkValidJSONString(this.data.parentCondition) ? JSON.parse(this.data.parentCondition) : [];
    this.loadParentFields(this.objClass.code, this.objClass.subCode, "", "asc", "name");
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

  submit(id: string, data){
    try {
      this.layerListService.updateObjField(id, data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("field_config-field_constraint_success"));
          this.close();
          this.onUpdateSuccess.emit();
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

  loadParentFields(objClass: string, objSubClass: string, searchKey: string, sort: string, sortBy: string){
    try {
      this.criteriaConfigService.getListCriteriaByObjClass(objClass, objSubClass, searchKey, sort, sortBy).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listParentFields = result.data;
          if (this.selectedParentFieldCode) {
            this.selectedParentField = this.getSelectedParentField(this.selectedParentFieldCode);
            this.loadParentValues(this.selectedParentField, "", "asc", "name");
          }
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

  loadParentValues(data: CriteriaModel, searchKey: string, sort: string, sortBy: string){
    try {
      this.criteriaConfigService.getListObjTypeByUrl(data.apiURL, searchKey, sort, sortBy).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listParentValues = result.data as ObjTypeModel[];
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

  onSelectParentField($event){
    let currentCode = $event.target.value;
    if (currentCode) {
      this.selectedParentFieldCode = currentCode;
      this.selectedParentField = this.getSelectedParentField(currentCode);
      this.loadParentValues(this.selectedParentField, "", "asc", "name");
    } else {
      this.selectedParentFieldCode = "";
      this.selectedParentField = new CriteriaModel;
      this.selectedParentValueCodes = [];
      this.listParentValues = []
    }
  }

  getSelectedParentField(code: string){
    let parentField = new CriteriaModel;
    for (let fld of this.listParentFields) {
      if (fld.code === code) {
        parentField = fld;
        break;
      }
    }
    return parentField;
  }

  onSelectParentValue($event){
    console.log($event)
   
  }

  isCheckValue(value: ObjTypeModel){
    if (this.selectedParentValueCodes.length > 0) {
      if (this.selectedParentValueCodes.includes(value.code)) return true;
      else return false;
    } else {
      return false;
    }
  }

  onCheckValue(value: ObjTypeModel, isChecked: boolean){
    if (isChecked) {
      this.selectedParentValueCodes.push(value.code)
    } else {
      this.selectedParentValueCodes = Basic.removeItem(this.selectedParentValueCodes, value.code);
    }
  }
}
