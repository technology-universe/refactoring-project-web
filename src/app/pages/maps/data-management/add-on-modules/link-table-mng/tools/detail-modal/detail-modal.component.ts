import { Component, Input, ViewChild, OnInit } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { LayerFieldsModel, ChildTableModel } from '@shared/models/layerlist.model';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@core/services/auth/auth.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ChemicalEntDetailModel } from '../../shared/models/link-table-mng.model';
import { MapService } from '@core/map/services/map.service';

@Component({
  selector: 'detail-modal',
  templateUrl: './detail-modal.component.html',
  styleUrls: ['./detail-modal.component.scss']
})
export class DetailModalComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  @Input() centerPage:boolean;
  @Input() size: string;

  @ViewChild('ChemicalEntDetailModal') modal: any;

  closeResult: string;
  modalReference: NgbModalRef;
  dangerChemicalCode: string = "ChemicalDanger";

  childData: ChildTableModel = new ChildTableModel;
  childFields: LayerFieldsModel[] = [];

  chemicalEntData: any;

  dangerChemicalFields: LayerFieldsModel[] = [];
  notShowingFields: string[] = ["id", "createdat", "updatedat", "statusupdat", "shape"];
  showingData: ChemicalEntDetailModel[] = []

  constructor(private modalService: NgbModal, private toast: ToastrService, public translate: TranslateService, private layerListService: LayerListService, 
    private authService: AuthService, private mapService: MapService) { 
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'lg'; //size: sm, md, lg
  }

  ngOnInit(): void { }

  open(childData: ChildTableModel, data:any) {
    this.childData = childData;
    this.chemicalEntData = data;
    this.getLayerFields(this.childData.code, this.childData.subCode);
    this.loadData(this.childData.code, this.chemicalEntData.code, "");
  }

  loadData(childCode, chemicalEntCode, searchKey) {
    this.mapService.getLinkTableByCode(childCode, chemicalEntCode, searchKey).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.showingData = result.data;
        this.openModal();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getLayerFields(layerCode, layerSubCode){
    this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.childFields = result.data as LayerFieldsModel[];
        this.getChemicalDangerFields();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getChemicalDangerFields(){
    this.layerListService.getLayerFields(this.dangerChemicalCode, "").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        for (let item of result.data) {
          this.childFields.push(item)
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  renderTableNameByCode(code: string) {
    let objField = new LayerFieldsModel;
    for (let field of this.childFields){
      if (field.code === code) {
        objField = field;
        break;
      }
    }
    return objField.name;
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


}
