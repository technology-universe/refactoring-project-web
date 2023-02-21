import { Component, OnInit,Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { RoleModel } from "@shared/models/auth.model";
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '@app/core/services/auth/auth.service';
import { NavigationEnd, Router } from '@angular/router';
import { LgspService } from '@app/pages/system-management/shared/services/lgsp.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { DepartmentModel, LayerListModel } from '@app/shared/models/layerlist.model';
import { AdmstrProcedService } from '@app/pages/category/shared/services/admstr-proced.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { Basic } from '@app/core/lib/basic';
import { DepartmentService } from '@app/pages/category/shared/services/department.service';

@Component({
  selector: 'app-config-modal',
  templateUrl: './config-modal.component.html',
  styleUrls: ['./config-modal.component.scss']
})
export class ConfigModalComponent implements OnInit {

  @Output() onClick = new EventEmitter<object>();
  @ViewChild('confirmModal') modal: any;

  disabled: boolean = true;
  formalityId:string;
  closeResult: string;
  modalReference: NgbModalRef;
  scrollbarConfig: PerfectScrollbarConfigInterface =  {};

  // ObjClass
  searchObjId:any;
  searchObjKey: string = "";
  showObjData: any = [];
  selectedObjClass: any = '';
  selectedObjClassName:string;
  listObjClass:LayerListModel[];
  changeObj:boolean = false;
  // Department
  searchDepId:any;
  searchDepKey: string = "";
  showDepData: any = [];
  selectedDepartment: any = '';
  selectedDepartmentName:string;
  listDepartment:DepartmentModel[];
  changeDep:boolean = false;

  //form
  actionFormGroup: FormGroup;

  constructor(
    public authService: AuthService,
    private modalService: NgbModal, 
    public toast: ToastrService, 
    public translate: TranslateService,
    public objClassService: LayerListService,
    public departmentService: DepartmentService,
    private admstrService: AdmstrProcedService) { }

  ngOnInit(): void {
    this.getListObjClass();
    this.getListDepartment();
    if (!this.searchObjId) this.searchObjId = Basic.uuidGenerator();
    else this.searchObjId = this.searchObjId + Basic.uuidGenerator();
    if (!this.searchDepId) this.searchDepId = Basic.uuidGenerator();
    else this.searchDepId = this.searchDepId + Basic.uuidGenerator();
  }
  getListObjClass(){
    this.objClassService.getList("").subscribe(rs => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listObjClass = result.data as LayerListModel[];
          this.showObjData = this.listObjClass;
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
  }
  getListDepartment(){
    this.departmentService.getList("").subscribe(rs => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listDepartment = result.data as DepartmentModel[];
          this.showDepData = this.listDepartment;
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
  }
  // get objClass() {
  //   return this.actionFormGroup.get('objClass');
  // }

  submit() { // update
    let newObjClass = {};
    let newDepartment = {};
    let newConfig = {};
    if(this.changeObj){
      // let objClassId = this.actionFormGroup.get('objClass').value;
      // let newObjClass = {
      //   objClass: objClassId ? this.listObjClass.find(function(objClass){
      //     return objClass.id == objClassId;
      //   }) : {code: ''}
      // }
      newObjClass = this.selectedObjClass ? this.selectedObjClass : {objClass:{code: ''}};
      newConfig['objClass'] = newObjClass;
    }
    if(this.changeDep){
      newDepartment = this.selectedDepartment ? this.selectedDepartment : {department:{code: ''}};
      newConfig['department'] = newDepartment;
    }
    // console.log(newConfig);
    this.admstrService.update(newConfig, this.formalityId).subscribe(rs=>{
      const result = rs as ApiReturnModel;
      if(result.code == 0){
        if(this.changeObj && !this.changeDep){
          this.toast.success(this.translate.instant('category-admstrproced-formality-objclass-update-success'))
        }
        if(!this.changeObj && this.changeDep){
          this.toast.success(this.translate.instant('category-admstrproced-formality-department-update-success'))
        }
        if(this.changeObj && this.changeDep){
          this.toast.success(this.translate.instant('category-admstrproced-formality-config-update-success'))
        }
        this.close();
        this.onClick.emit();
      }else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  open(id:string) {
    this.formalityId = id;
    this.disabled = true;
    this.changeObj = false;
    this.changeDep = false;
    this.get_Obj_Dep_ByFormality(id);
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title', 
      size: 'md'
    });
    this.modalReference.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
  }

  get_Obj_Dep_ByFormality(id:string){
    this.admstrService.detail(id).subscribe(data => {
        let result = data as ApiReturnModel;
        if(result.code == 0){
          // let findObjClass = result.data.objClass ? this.listObjClass.find(function(objClass){
          //   return objClass.code == result.data.objClass.code && objClass.subCode == result.data.objClass.subCode;
          // }) : {id: ''};
          // this.actionFormGroup.setValue({
          //   objClass: findObjClass.id
          // })
          //objclass
          if(result.data.objClass){
            this.selectedObjClass = this.listObjClass.find(function(objClass){
              return objClass.code == result.data.objClass.code && objClass.subCode == result.data.objClass.subCode;
              })
            this.selectedObjClassName = result.data.objClass.name;
          }else{
            this.selectedObjClass = '';
            this.selectedObjClassName = 'category-admstrproced-formality-objclass-select';
          }
          //department
          if(result.data.department){
            this.selectedDepartment = this.listDepartment.find(function(department){
              return department.code == result.data.department.code && department.name == result.data.department.name;
              })
            this.selectedDepartmentName = result.data.department.name;
          }else{
            this.selectedDepartment = '';
            this.selectedDepartmentName = 'category-admstrproced-formality-department-select';
          }
        }    
        else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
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

  onClickDropdown(flag:string){
    if(flag == 'objclass'){
      this.searchObjKey = "";
      let inputElm = document.getElementById(this.searchObjId) as HTMLInputElement;
      inputElm.value = this.searchObjKey;
      this.showObjData = this.listObjClass;
    }else{
      this.searchDepKey = "";
      let inputElm = document.getElementById(this.searchDepId) as HTMLInputElement;
      inputElm.value = this.searchDepKey;
      this.showDepData = this.listDepartment;
    }
    
  }
  selectedObjRow(item){
    this.disabled = false;
    this.changeObj = true;
    this.selectedObjClass = item;
    this.selectedObjClassName = item.name;
  }
  selectedDepRow(item){
    this.disabled = false;
    this.changeDep = true;
    this.selectedDepartment = item;
    this.selectedDepartmentName = item.name;
  }

  onKeyUpSearch($event, flag:string){
    if(flag == 'objclass'){
      this.searchObjKey = decodeURIComponent($event.search_string);
      if (this.searchObjKey !== ""){
        this.searchObjClassData(this.searchObjKey);
      }else {
        this.showObjData = this.listObjClass;
      }
    }else{
      this.searchDepKey = decodeURIComponent($event.search_string);
    if (this.searchDepKey !== ""){
      this.searchDepartmentData(this.searchDepKey);
    }else {
      this.showDepData = this.listDepartment;
    }
    }
    
  }

  removeAccents(str:string) {
    var AccentsMap = [
      "aàảãáạăằẳẵắặâầẩẫấậ",
      "AÀẢÃÁẠĂẰẲẴẮẶÂẦẨẪẤẬ",
      "dđ", "DĐ",
      "eèẻẽéẹêềểễếệ",
      "EÈẺẼÉẸÊỀỂỄẾỆ",
      "iìỉĩíị",
      "IÌỈĨÍỊ",
      "oòỏõóọôồổỗốộơờởỡớợ",
      "OÒỎÕÓỌÔỒỔỖỐỘƠỜỞỠỚỢ",
      "uùủũúụưừửữứự",
      "UÙỦŨÚỤƯỪỬỮỨỰ",
      "yỳỷỹýỵ",
      "YỲỶỸÝỴ"    
    ];
    for (var i=0; i<AccentsMap.length; i++) {
      var re = new RegExp('[' + AccentsMap[i].substr(1) + ']', 'g');
      var char = AccentsMap[i][0];
      str = str.replace(re, char);
    }
    return str;
  }

  searchObjClassData(key: string){
    this.showObjData = [];
    for (let item of this.listObjClass){
      let name = this.removeAccents(item.name) as string;
      if (name.toLowerCase().includes(this.removeAccents(key.toLowerCase()))) 
        this.showObjData.push(item);
    }
  }
  searchDepartmentData(key: string){
    this.showDepData = [];
    for (let item of this.listDepartment){
      let name = this.removeAccents(item.name) as string;
      if (name.toLowerCase().includes(this.removeAccents(key.toLowerCase()))) 
        this.showDepData.push(item);
    }
  }
}

