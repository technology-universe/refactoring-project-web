import { Component, Input, ElementRef, ViewChild, OnInit } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { LayerFieldsModel, LayerListModel, ChildTableModel } from '@shared/models/layerlist.model';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { MapService } from '@core/map/services/map.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ApiReturnModel, ShapeModel } from '@shared/models/global.model';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@core/services/auth/auth.service';
import { PopupEditorInputModel } from "@reused/shared/models/popup.model";
import { AutoFormProcess } from "@core/lib/auto-form-process";

@Component({
  selector: 'map-modal',
  templateUrl: './map-modal.component.html',
  styleUrls: ['./map-modal.component.scss']
})
export class MapModalComponent implements OnInit {
  @Input() centerPage:boolean;
  @Input() size: string;

  @ViewChild('LinkTableMapModal') modal: any;

  closeResult: string;
  modalReference: NgbModalRef;
  dataShape: ShapeModel = new ShapeModel;

  childData: ChildTableModel = new ChildTableModel;
  childFields: LayerFieldsModel[] = [];
  notShowingFields: string[] = ["id", "createdat", "updatedat", "statusupdat", "shape", "district", "ward"];
  showingData: any;

  constructor(private modalService: NgbModal, private toast: ToastrService, public translate: TranslateService, private layerListService: LayerListService, 
    private authService: AuthService, private mapService: MapService) { 
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'lg'; //size: sm, md, lg
  }

  ngOnInit(): void {
    
  }

  open(shape: ShapeModel, childData: ChildTableModel, showingData: any) {
    this.dataShape = shape;
    this.childData = childData;
    this.showingData = showingData;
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

  getLayerFields(layerCode, layerSubCode){
    try {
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
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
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
