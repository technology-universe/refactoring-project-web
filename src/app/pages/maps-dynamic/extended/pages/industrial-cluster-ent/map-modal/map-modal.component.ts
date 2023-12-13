import { Component, Input, ViewChild, OnInit } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { LayerFieldsModel, ChildTableModel } from '@shared/models/layerlist.model';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel, ShapeModel } from '@shared/models/global.model';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@core/services/auth/auth.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { DecimalPipe } from '@angular/common';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { ViewAttachFileModalComponent } from '@app/reused/view-attach-file-modal/view-attach-file-modal.component';
import { PopupConfig } from '@app/reused/shared/config/popup.config';
import { EconomicTableComponent } from '../economic-table/economic-table.component';
import { IndustrialClusterEnt } from '@app/pages/maps/extended/shared/models/extended-data.model';
import { ExtendedDataService } from '@app/pages/maps/extended/shared/services/extended-data.service';
@Component({
  selector: 'map-modal',
  templateUrl: './map-modal.component.html',
  styleUrls: ['./map-modal.component.scss']
})
export class MapModalComponent implements OnInit {
  @Input() centerPage:boolean;
  @Input() size: string;

  @ViewChild('LinkTableMapModal') modal: any;
  @ViewChild(ViewAttachFileModalComponent) _viewAttachFileModal: ViewAttachFileModalComponent;
  @ViewChild(EconomicTableComponent) _economicModal: EconomicTableComponent;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  closeResult: string;
  modalReference: NgbModalRef;
  dataShape: ShapeModel = new ShapeModel;

  childData: ChildTableModel = new ChildTableModel;
  childFields: LayerFieldsModel[] = [];
  notShowingFields: string[] = [...PopupConfig.notShowingExtendedIndustrialCluster]
  showingData: any;
  parent: any;
  industrialClusterEntList: IndustrialClusterEnt[] = [];
  loading:boolean= true;
  constructor(private extendedDataService: ExtendedDataService, private modalService: NgbModal, private toast: ToastrService, public translate: TranslateService, private layerListService: LayerListService, 
    private authService: AuthService, private decimalPipe: DecimalPipe) { 
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'xl'; //size: sm, md, lg, xl
  }

  ngOnInit(): void {}

  open(shape: ShapeModel, childData: ChildTableModel, showingData: any, parent: any) {
    this.dataShape = shape;
    this.childData = childData;
    this.showingData = showingData;
    this.parent = parent;
    this.openModal();
    this.getLayerFields(this.childData.code, this.childData.subCode)
    this.loadAllIndClusEnt();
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

  openModal(){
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

  close(){
    this.modalReference.close();
  }

  loadAllIndClusEnt(){
    this.loading = true;
    this.extendedDataService.getAllIndClusEnt('').subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.industrialClusterEntList = result.data;
        this.loading = false;
      }
      // else {
      //   if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      // }
    }, error => {
      this.loading = false;
      this.toast.error(error.message);
    })
  }

  getLayerFields(layerCode, layerSubCode){
    this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.childFields = result.data as LayerFieldsModel[];
        for (let field of this.childFields){
          if (this.notShowingFields.includes(field.code.toLowerCase())) this.childFields = Basic.removeObj(this.childFields, field);
        }
        this.setValue();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  checkType(value){
    if(Array.isArray(value)){
      return 'array';
    }
    return typeof value;
  }

  renderDisplayValue(item: any) {
    const code = item.code;
    let objField = new LayerFieldsModel;
    for (let field of this.childFields) {
      if (field.code.toLowerCase() === code?.toLowerCase()) {
        objField = field;
        break;
      }
    }
    let value = item.value;
    const dataType = objField.dataType;    
    switch (dataType) {
      case 'string':
        value = item.value;
        break;
      case 'int':
      case 'long':
      case 'float':
      case 'double':
        value = this.decimalPipe.transform(item.value, '1.0-10');
        break;
    
      default:
        value = item.value.name;
        break;
    }
    return value;
  }

  setValue(){
    for (let item of this.childFields){
      for (const [key, value] of Object.entries(this.showingData)) {
        if (item.code.toLowerCase() === key.toLowerCase()) {
          let str_val = value as string;
          if (item.componentUI === "TextArea") {
            item.value = AutoFormProcess.formatTextArea(str_val);
          }
          else {
            switch (item.dataType) {
              case 'string':
                item.value = str_val
                break;
              case 'int':
              case 'long':
              case 'float':
              case 'double':
                item.value = this.decimalPipe.transform(str_val, '1.0-10');
                break;
            
              default:
                item.value = value;
                break;
            }
          }
        }
      }
    }
  }

  formatDateTime(date: string) {
    return Basic.formatDateTime(date);
  }

  openEconomic(data:any){
    this._economicModal.open(data);
  }
}
