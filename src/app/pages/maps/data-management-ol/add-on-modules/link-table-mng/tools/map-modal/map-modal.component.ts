import { Component, Input, ViewChild, OnInit } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { LayerFieldsModel, ChildTableModel } from '@shared/models/layerlist.model';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel, ShapeModel } from '@shared/models/global.model';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@core/services/auth/auth.service';
import { SelectionOnMapComponent } from '../../create/selection-on-map/selection-on-map.component';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { DecimalPipe } from '@angular/common';
import { IndustrialClusterEnt } from '@app/pages/maps/extended/shared/models/extended-data.model';
import { ExtendedDataService } from '@app/pages/maps/extended/shared/services/extended-data.service';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
@Component({
  selector: 'map-modal',
  templateUrl: './map-modal.component.html',
  styleUrls: ['./map-modal.component.scss']
})
export class MapModalComponent implements OnInit {
  @Input() centerPage:boolean;
  @Input() size: string;

  @ViewChild('LinkTableMapModal') modal: any;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  closeResult: string;
  modalReference: NgbModalRef;
  dataShape: ShapeModel = new ShapeModel;

  childData: ChildTableModel = new ChildTableModel;
  childFields: LayerFieldsModel[] = [];
  showingFields: LayerFieldsModel[] = [];
  // notShowingFields: string[] = ["id", "createdat", "updatedat", "statusupdat", "shape"];
  notShowingFields: string[] = [];
  showingData: any;
  parent: any;
  industrialClusterEntList: IndustrialClusterEnt[] = [];
  loading:boolean= true;

  constructor(private extendedDataService: ExtendedDataService, private modalService: NgbModal, private toast: ToastrService, public translate: TranslateService, private layerListService: LayerListService, 
    private authService: AuthService, private decimalPipe: DecimalPipe) { 
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'xl'; //size: sm, md, lg, xl
  }

  ngOnInit(): void {
    this.loadAllIndClusEnt();
  }

  open(shape: ShapeModel, childData: ChildTableModel, showingData: any, parent: any) {
    this.dataShape = shape;
    this.childData = childData;
    this.showingData = showingData;
    this.parent = parent;
    this.openModal();
    this.getLayerFields(this.childData.code, this.childData.subCode)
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
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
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
        this.showingFields = this.childFields.filter(objField => objField?.componentUI && objField?.[ObjectFieldShowType.List]);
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

  setValue(){
    for (let item of this.childFields){
      for (const [key, value] of Object.entries(this.showingData)) {
        if (item.code.toLowerCase() === key.toLowerCase()) item.value = value;
      }
    }
  }

  checkType(value){
    return typeof value;
  }

  renderDisplayValue(item) {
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

}
