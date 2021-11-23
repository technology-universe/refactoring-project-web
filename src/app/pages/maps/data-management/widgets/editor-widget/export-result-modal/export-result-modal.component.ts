import { Component, Input, ViewChild, OnInit } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { LayerFieldsModel, ChildTableModel } from '@shared/models/layerlist.model';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { MapService } from '@core/map/services/map.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel, ShapeModel } from '@shared/models/global.model';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@core/services/auth/auth.service';
import { ImportExcelResultModel } from '../../../shared/models/map.model';

@Component({
  selector: 'export-result-modal',
  templateUrl: './export-result-modal.component.html',
  styleUrls: ['./export-result-modal.component.scss']
})
export class ExportResultModalComponent implements OnInit {

  @Input() centerPage:boolean;
  @Input() size: string;

  @ViewChild('LinkTableMapModal') modal: any;

  closeResult: string;
  modalReference: NgbModalRef;

  excelData: any = [];
  resultData: any = [];

  showingData: any = [];
  page: number = 1;
  pageSize: number = 5;

  constructor(private modalService: NgbModal, private toast: ToastrService, public translate: TranslateService, private layerListService: LayerListService, 
    private authService: AuthService, private mapService: MapService) { 
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'md'; //size: sm, md, lg
  }

  ngOnInit(): void {
    
  }

  open(excelData: any, resultData: ImportExcelResultModel) {
    this.excelData = excelData;
    this.resultData = resultData;
    console.log(this.excelData)
    console.log(this.resultData)
    this.processData(excelData, resultData);
    this.openModal();
  }

  processData(excelData: any, resultData: ImportExcelResultModel){
    this.showingData = []
    for (let i = 1; i < excelData.length; i++) {
      this.showingData.push({
        name: excelData[i]["Name"] ? excelData[i]["Name"] : "global_no-infor",
        result: resultData.data[i-1]
      })
    }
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

}
