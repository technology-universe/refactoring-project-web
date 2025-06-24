import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@core/services/auth/auth.service';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { BasicService } from '@app/core/services/basic/basic.service';
import { AdministrativeUnitService } from '@app/pages/category/shared/services/administrative-unit.service';
import { Validator } from '@core/lib/validator';
import { Basic } from '@app/core/lib/basic';
@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  @Input() centerPage: boolean;
  @Input() size: string;
  @Output() onActionSuccess = new EventEmitter<any>();
  @ViewChild('actionNgModal') modal: any;

  closeResult: string;
  modalReference: NgbModalRef;

  title: string;
  active: string;
  code_active:string;
  name_active:string; 
  data:any;

  // validate
  validate_code:string;

  provinceId: string;
  listProvince:any[];
  // listDistrict:any[];
   //form
  actionFormGroup: FormGroup;

  isCreateModal: boolean = true;
  isShowLoading: boolean = false;
  isShowProvinceCbb:boolean = false;
  // isShowDistrictCbb:boolean = false;
  constructor(
    public authService: AuthService, 
    public toast: ToastrService, 
    public translate: TranslateService, 
    public basicService: BasicService,
    private adminService:AdministrativeUnitService,
    private modalService: NgbModal,
  ) { }

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'md'; //size: sm, md, lg
  }

  get code() {
    return this.actionFormGroup.get('code');
  }
  get name() {
    return this.actionFormGroup.get('name');
  }
  get provinceCode() {
    return this.actionFormGroup.get('provinceCode');
  }
  // get districtCode() {
  //   return this.actionFormGroup.get('districtCode');
  // }

  disabledSubmitButton(){
    if (this.actionFormGroup.valid) return false;
    else return true;
  }


  isFormInvalid() {
    if (this.actionFormGroup.invalid) {
      this.toast.error("Vui lòng nhập đầy đủ thông tin!");
      return true;
    }
    return false;
  }

  // onChangeProvince(proCode:string){
  //   this.adminService.getDistrictWithProviceCode(proCode,'name','asc','').subscribe(data => {
  //     let result = data as ApiReturnModel
  //     if (result.code === 0) {
  //         this.listDistrict = result['data'];
  //     }
  //     else {
  //         if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
  //     }
  //   }, error => {
  //     this.toast.error(error.message);
  //   })
  // }

  loadModal(provinceCode:string,districtCode:string){
    if(!this.isCreateModal){
      this.loadData(provinceCode,districtCode);
    }
    this.openModal();
  }

  loadData(provinceCode:string,districtCode:string){
    switch(this.active){
      case 'province':
        this.actionFormGroup.setValue({
          code: this.data.code ? this.data.code : '',
          name: this.data.name ? this.data.name : '',
        });
        break;
      // case 'district':
      //   this.actionFormGroup.setValue({
      //     code: this.data.code ? this.data.code : '',
      //     name: this.data.name ? this.data.name : '',
      //     provinceCode: provinceCode?provinceCode :'',
      //   });
      //   break;
      case 'ward':
        this.actionFormGroup.setValue({
          code: this.data.code ? this.data.code : '',
          name: this.data.name ? this.data.name : '',
          provinceCode: provinceCode?provinceCode :'',
          // districtCode: districtCode?districtCode : ''
        });
        break;
      default: break;
    }
    
  }
  async open(data:any,provinceCode:string,districtCode:string,type:string, active:string,provinceId: string){
    this.data = data;
    this.active = active;
    this.isCreateModal = type == 'create';
    this.provinceId = provinceId;
    if(provinceCode){
      await this.getListProvince();
    }
    // if(districtCode){
    //   await this.getListDistrict(provinceCode);
    // }
    switch(active){
      case 'province':
        this.actionFormGroup = new FormGroup({
          code: new FormControl('', [Validators.required, Validators.maxLength(2), Validator.NumberValidator]),
          name: new FormControl('', [Validators.required, Validators.maxLength(50), Validator.TextValidator]),     
        });
        //
        this.title = 'category-province'
        this.code_active = 'category-province-code';
        this.name_active = 'category-province-name';
        this.validate_code = "validate-category-province_code_invalid";
        //
        this.isShowProvinceCbb = false;
        // this.isShowDistrictCbb = false;
        break;
      // case 'district':
      //   this.actionFormGroup = new FormGroup({
      //     code: new FormControl('', [Validators.required, Validators.minLength(2),Validators.maxLength(3), Validator.NumberValidator]),
      //     name: new FormControl('', [Validators.required, Validators.maxLength(50), Validator.TextValidator]),     
      //     provinceCode: new FormControl(provinceCode, [Validators.required]),
      //   });
      //   //
      //   this.title = 'category-district'
      //   this.code_active = 'category-district-code';
      //   this.name_active = 'category-district-name';
      //   this.validate_code = "validate-category-district_code_invalid";
      //   //
      //   this.isShowProvinceCbb = true;
      //   this.isShowDistrictCbb = false;
      //   //
      //   break;
      case 'ward':
        this.actionFormGroup = new FormGroup({
          code: new FormControl('', [Validators.required, Validators.minLength(2),Validators.maxLength(5), Validator.NumberValidator]),
          name: new FormControl('', [Validators.required, Validators.maxLength(50), Validator.TextValidator]),     
          // districtCode: new FormControl(districtCode, [Validators.required]),
          provinceCode: new FormControl(provinceCode, [Validators.required]),
        });
        //
        this.title = 'category-ward'
        this.code_active = 'category-ward-code';
        this.name_active = 'category-ward-name';
        this.validate_code = "validate-category-ward_code_invalid";
        //
        this.isShowProvinceCbb = true;
        // this.isShowDistrictCbb = true;
        //
        break;
      default: break;
    }
    this.loadModal(provinceCode,districtCode);
  }

  async getListProvince(){
    await this.adminService.getProvince('name', 'asc', '').toPromise().then(data => {
      let result = data as ApiReturnModel
      if (result.code === 0) {
          this.listProvince = result['data'];
      }
      else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  // async getListDistrict(proCode:string){
  //   await this.adminService.getDistrictWithProviceCode(proCode,'name','asc','').toPromise().then(data => {
  //       let result = data as ApiReturnModel
  //       if (result.code === 0) {
  //           this.listDistrict = result['data'];
  //       }
  //       else {
  //           if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
  //       }
  //     }, error => {
  //       this.toast.error(error.message);
  //     }) 
  // }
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

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }


  submit(){
    if(this.isFormInvalid()){
      return
    }
    const form = this.actionFormGroup.value;
    if (this.isCreateModal){
      this.create(form);
    } else {    
      this.update(form);
    }
  }



  create(form:any){
    switch(this.active){
      case 'province':
        let data1 = {
          code: Basic.trimAndRemoveDoubleSpace(form.code),
          name: Basic.trimAndRemoveDoubleSpace(form.name),
        };
        this.adminService.createProvince(data1).then(rs =>{
          let result = rs as ApiReturnModel;
          if(result.code == 0){
            this.toast.success(this.translate.instant('category-province-create-success'));
            this.onActionSuccess.emit('level1');
            this.close();
          }else{
            if(!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
          }
        }, error=>{
          this.toast.error(error.message);
        })
        break;
      // case 'district':
      //   let provinceName = this.listProvince.find(item => {
      //     return item.code == form.provinceCode;
      //   }).name;
      //   let data2 = {
      //     code: Basic.trimAndRemoveDoubleSpace(form.code),
      //     name: Basic.trimAndRemoveDoubleSpace(form.name),
      //     province: {
      //       code:form.provinceCode,
      //       name:provinceName
      //     }
      //   };
      //   this.adminService.createDistrict(data2).then(rs =>{
      //     let result = rs as ApiReturnModel;
      //     if(result.code == 0){
      //       this.toast.success(this.translate.instant('category-district-create-success'));
      //       this.onActionSuccess.emit('level2');
      //       this.close();
      //     }else{
      //       if(!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      //     }
      //   }, error=>{
      //     this.toast.error(error.message);
      //   })
      //   break;
      case 'ward':
        // let districtName = this.listDistrict.find(item => {
        //   return item.code == form.districtCode;
        // }).name;
        let data3 = {
          code: Basic.trimAndRemoveDoubleSpace(form.code),
          name: Basic.trimAndRemoveDoubleSpace(form.name),
          // district: {
          //   code:form.districtCode,
          //   name: districtName
          // }
          province: {
            id: this.provinceId
          }
        };
        this.adminService.createWard(data3).then(rs =>{
          let result = rs as ApiReturnModel;
          if(result.code == 0){
            this.toast.success(this.translate.instant('category-ward-create-success'));
            this.onActionSuccess.emit('level3');
            this.close();
          }else{
            if(!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
          }
        }, error=>{
          this.toast.error(error.message);
        })
        break;
      default: break;
    }
  } 

  update(form:any){
    switch(this.active){
      case 'province':
        let data1 = {
          code: Basic.trimAndRemoveDoubleSpace(form.code),
          name: Basic.trimAndRemoveDoubleSpace(form.name),
        };
        this.adminService.updateProvince(data1, this.data.id).then(rs =>{
          let result = rs as ApiReturnModel;
          if(result.code == 0){
            this.toast.success(this.translate.instant('category-province-update-success'));
            this.onActionSuccess.emit('level1');
            this.close();
          }else{
            if(!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
          }
        }, error=>{
          this.toast.error(error.message);
        })
        break;
      // case 'district':
      //   let provinceName = this.listProvince.find(item => {
      //     return item.code == form.provinceCode;
      //   }).name;
      //   let data2 = {
      //     code: Basic.trimAndRemoveDoubleSpace(form.code),
      //     name: Basic.trimAndRemoveDoubleSpace(form.name),
      //     province: {
      //       code:form.provinceCode,
      //       name:provinceName
      //     }
      //   };
      //   this.adminService.updateDistrict(data2, this.data.id).then(rs =>{
      //     let result = rs as ApiReturnModel;
      //     if(result.code == 0){
      //       this.toast.success(this.translate.instant('category-district-update-success'));
      //       this.onActionSuccess.emit('level2');
      //       this.close();
      //     }else{
      //       if(!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      //     }
      //   }, error=>{
      //     this.toast.error(error.message);
      //   })
      //   break;
      case 'ward':
        // let districtName = this.listDistrict.find(item => {
        //   return item.code == form.districtCode;
        // }).name;
        let data3 = {
          code: Basic.trimAndRemoveDoubleSpace(form.code),
          name: Basic.trimAndRemoveDoubleSpace(form.name),
          // district: {
          //   code:form.districtCode,
          //   name: districtName
          // }
        };
        this.adminService.updateWard(data3, this.data.id).then(rs =>{
          let result = rs as ApiReturnModel;
          if(result.code == 0){
            this.toast.success(this.translate.instant('category-ward-update-success'));
            this.onActionSuccess.emit('level3');
            this.close();
          }else{
            if(!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
          }
        }, error=>{
          this.toast.error(error.message);
        })
        break;
      default: break;
    }
  }

  close() {
    this.modalReference.close();
  }

}
