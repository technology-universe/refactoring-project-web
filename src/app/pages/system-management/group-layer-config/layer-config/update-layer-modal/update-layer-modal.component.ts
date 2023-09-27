import { Component, OnInit, Input, ViewChild, Output, EventEmitter } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { CreateObjFieldModel, LayerFieldsModel, LayerGroupModel, LayerListModel, } from '@shared/models/layerlist.model';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ReportFormService } from '@app/pages/report-form/shared/services/report-form.service';
import { FuncModuleModel } from '@app/pages/system-management/shared/models/permission.model';
import { PermissionService } from '@app/pages/system-management/shared/services/permission.service';
import { FileSizeType } from '@app/shared/enums/file-size-type.enum';
import { UserService } from '@app/pages/user/shared/services/user.service';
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
  funcModuleCode: string = 'FMITDA'
  layer: LayerListModel;
  isCreateModal:boolean = true;
  seletedLayerGroupCode :string = '';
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
  // list cbb
  listFuncModule:FuncModuleModel[] = [];
  listLayerGroup: LayerGroupModel[] = [];

  // icon
  fileUpload: any;
  token: string
  imgUrl: string | ArrayBuffer;
  iconUrl: string;
  isUploading: boolean = false;
  type_icon:string = 'image/xbm image/tiff image/jfif image/ico image/gif image/svg image/svgz image/webp image/jpeg image/jpg image/png';
  constructor(
    public authService: AuthService, 
    private permissionService: PermissionService, 
    private layerListService: LayerListService, 
    public toast: ToastrService, 
    public translate: TranslateService, 
    private modalService: NgbModal, 
    public reportFormService: ReportFormService,
    public userService: UserService) {
    if (!this.size) this.size = 'lg'; //size: sm, md, lg
    this.actionFormGroup = new FormGroup({
      code: new FormControl('', [Validators.required, Validator.CodePlusValidator]),
      name: new FormControl('', [Validators.required, Validator.TextValidator]),
      status: new FormControl('', [Validators.required]),
      seqNum: new FormControl('',  [Validators.min(1), Validator.NumberValidator]),
      codeOnDb: new FormControl('', [Validators.required, Validator.CodePlusValidator]),
      nameEn: new FormControl('', [Validator.EnglishValidator]),
      hasPerm: new FormControl('', [Validators.required]),
      hasShape: new FormControl('', [Validators.required]),
      allowShare: new FormControl('',[Validators.required]),
      allowStatistic: new FormControl('',[Validators.required]),
      layerGroupCode: new FormControl(this.seletedLayerGroupCode,[Validators.required])
    });
  }

  ngOnInit(): void {
    this.getListFuncModule();
    this.getListLayerGroup();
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
  get hasPerm() {
    return this.actionFormGroup.get('hasPerm');
  }
  get hasShape() {
    return this.actionFormGroup.get('hasShape');
  }
  get allowShare() {
    return this.actionFormGroup.get('allowShare');
  }
  get allowStatistic() {
    return this.actionFormGroup.get('allowStatistic');
  }
  get layerGroupCode() {
    return this.actionFormGroup.get('layerGroupCode');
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
  getListLayerGroup(){
    this.layerListService.getListShowByGroup('').subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listLayerGroup = result.data as LayerGroupModel[];
        for (let grp of this.listLayerGroup) {
          if (!grp.isFolder) this.listLayerGroup = Basic.removeObj(this.listLayerGroup, grp);
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  clickLink() {
    let form = this.actionFormGroup.value;
    let data = {
      id: this.layer ? this.layer.id : null,
      code : form.code,
      name : form.name,
      status:{
        code: form.status,
      },
      seqNumInGroup: form.seqNum ? form.seqNum : null,
      funcModuleCode: this.funcModuleCode,
      codeOnDb: form.codeOnDb,
      nameEn: form .nameEn,
      hasPerm: form .hasPerm,
      hasShape: form .hasShape,
      allowShare: form.allowShare,
      allowStatistic: form.allowStatistic,
      layerGroupCode: form.layerGroupCode,
      iconUrl: this.iconUrl ? this.iconUrl : null 
    }
   
    if(this.isCreateModal){
      let action = {
        layer: data,
        action: 'create'
      }
      this.onUpdate.emit(action);
    }else{
      let action = {
        layer: data,
        action: 'update'
      }
      this.onUpdate.emit(action);
    }
  }
  
  isValid(){
    if (this.actionFormGroup.valid && !this.isUploading) return false;
    else return true;
  }

  open(layerGroupCode:string, layer: any, action:string) {
    this.seletedLayerGroupCode = layerGroupCode;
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
    this.checkActionType(layer, action)
  }
  checkActionType(layer:any,action:string){
    if(action == 'update'){
      this.layer = layer;
      this.funcModuleCode = this.layer.funcModuleCode;
      this.isCreateModal = false;
      this.loadData();
    }else{
      this.imgUrl = null;
      this.iconUrl = null;
      this.isCreateModal = true;
      this.actionFormGroup.reset({
        code: '',
        name: '',
        status: '',
        seqNum: '',
        codeOnDb: '',
        nameEn: '',
        hasPerm: '',
        hasShape:'',
        allowShare:'',
        allowStatistic: '',
        layerGroupCode:''
      });
    }
  }

  checkZeroValue(value:any){
    if(value){
      return value;
    }
    if(!value){
      if(value == 0)
        return '0';
      return '';
    }
  }

  loadData() {
    this.actionFormGroup.reset();
    this.actionFormGroup.setValue({
      code: this.layer.code ? this.layer.code : '',
      name: this.layer.name ? this.layer.name : '',
      status: this.layer.status.code ? this.layer.status.code : '',
      seqNum: this.layer.seqNumInGroup ? this.layer.seqNumInGroup : null,
      codeOnDb: this.layer.codeOnDb ? this.layer.codeOnDb : '',
      nameEn: this.layer.nameEn ? this.layer.nameEn : '',
      hasPerm: this.checkZeroValue(this.layer.hasPerm),
      hasShape: this.checkZeroValue(this.layer.hasShape),
      allowShare : this.checkZeroValue(this.layer.allowShare),
      allowStatistic :  this.checkZeroValue(this.layer.allowStatistic),
      layerGroupCode: this.layer.layerGroupCode? this.layer.layerGroupCode : ''
    });
    //icon
    if(this.layer.iconUrl){
      this.imgUrl = this.layer.iconUrl;
      this.iconUrl = this.layer.iconUrl;
    }else{
      this.imgUrl = null;
      this.iconUrl = null;
    }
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


  // icon
 async onFileSelected($event){
    let file = $event.target.files[0] as File;
    //check if upload file
    if (file) {
      this.fileUpload = null;
      //
      let type = file.type;
      let size = file.size;
      //rename input
      let fileName = Basic.removeAllSpaces(file.name);
      let sizeInMB = Basic.formatFileSize(size, FileSizeType.mb);
      if (this.type_icon.includes(type)) {
        if (sizeInMB <= 15) {
          this.imgUrl = null;
          //convert new file
          let blob = file.slice(0, size, type); 
          this.fileUpload = new File([blob], fileName, {type: type});
          //review avatar
          const reader = new FileReader();
          reader.onload = e => this.imgUrl = reader.result;
          reader.readAsDataURL(this.fileUpload);
          // get the link
          this.isUploading = true;
          await this.getLinkIcon();
        }else this.toast.error(this.translate.instant("layer_config_icon_error-filesize"));
      }else this.toast.error(this.translate.instant("layer_config_icon_error-filetype"));
    }
  }

  async getLinkIcon(){
    this.userService.uploadAvatar(this.fileUpload).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.iconUrl = result.data[0].downloadFileURI;
        this.isUploading = false;
      } else {
        if (!this.authService.checkInvalidResponse(result))
          this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
}

