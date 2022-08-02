import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { LayerListModel, ChildTableModel } from '@shared/models/layerlist.model';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { MapService } from '@core/map/services/map.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@core/services/auth/auth.service';
import * as XLSX from 'xlsx';
import { ExportResultModalComponent } from '@app/pages/maps/data-management/shared/components/export-result-modal/export-result-modal.component';

@Component({
  selector: 'import-excel-modal',
  templateUrl: './import-excel.component.html',
  styleUrls: ['./import-excel.component.scss']
})
export class ImportExcelComponent implements OnInit {

  @Input() centerPage:boolean;
  @Input() size: string;
  @Output() onActionSuccess = new EventEmitter<object>();
  @ViewChild('importExcelLinkTableMngModal') modal: any;
  @ViewChild(ExportResultModalComponent) _resultModal: ExportResultModalComponent;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  closeResult: string;
  modalReference: NgbModalRef;

  childData: ChildTableModel = new ChildTableModel;
  childLayer: LayerListModel = new LayerListModel;
  parentLayer: LayerListModel = new LayerListModel;
  updateDataId: string = "";

  isShowLoading: boolean = false;
  isDisabledSubmitImport: boolean = true;

  fileUpload: any;
  excelData: any;

  constructor(private modalService: NgbModal, private toast: ToastrService, public translate: TranslateService, private layerListService: LayerListService, 
    private authService: AuthService, private mapService: MapService) { }

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'md'; //size: sm, md, lg
  }

  open(childTable: ChildTableModel, parentObjClass: LayerListModel) {
    //reset data
    this.childData = new ChildTableModel;
    this.childLayer = new LayerListModel;
    this.parentLayer = new LayerListModel;
    this.fileUpload = null;
    this.excelData = null;

    this.childData = childTable;
    this.parentLayer = parentObjClass;
    this.openModal();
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
  
  //#region import and submit data  
  onFileSelected($event) {
    if (this.fileUpload) this.fileUpload = null;

    //get and check file
    this.fileUpload = $event.target.files[0];
    if (this.fileUpload.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") this.isDisabledSubmitImport = false;
    else {
      this.toast.error(this.translate.instant("editor-widget-import_invalid_file"));
      this.isDisabledSubmitImport = true;
    }

    //review file name
    var fileName = this.fileUpload.name;
    var nextSibling = $event.target.nextElementSibling;
    nextSibling.innerText = fileName;

    //read excel  with file reader & xlsx
    const reader: FileReader = new FileReader();
    reader.readAsBinaryString(this.fileUpload);
    reader.onload = (e: any) => {
      const binarystr: string = e.target.result;
      const wb: XLSX.WorkBook = XLSX.read(binarystr, { type: 'binary' });
      const wsname: string = wb.SheetNames[0];
      const ws: XLSX.WorkSheet = wb.Sheets[wsname];
      const data = XLSX.utils.sheet_to_json(ws);
      this.excelData = data;
      this.excelData.shift();
    };
  }

  downloadSampleFile(){
    let tmp = new Date().getTime();
    let fileName = this.childData.code + "_";
    if(this.childData.subCode) fileName += this.childData.subCode + "_";
    fileName += tmp;
    // let url = "assets/file/DOIT_ExcelImport/"+this.childData.code+"_import.xlsx";
    let url = "assets/file/ExcelImport_New/ExcelImport_"+this.childData.code+".xlsx";
    let link = document.createElement("a");
        link.download = fileName;
        link.href = url;
        link.click();
  }

  submit(){
    this.isShowLoading = true;
    this.mapService.importFeatureByExcelToLayer(this.childData.code, this.childData.subCode, this.fileUpload).subscribe(rs => {
      this.isShowLoading = false;
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(result.message);
        this.onActionSuccess.emit();
        this.close();
      } else {
        if (!this.authService.checkInvalidResponse(result)) {
          if (result.data && result.data.data && (result.data.data.length === this.excelData.length)) this._resultModal.open(this.excelData, result.data);
          else this.toast.error(result.message);
          this.onActionSuccess.emit();
          this.close();
        }
      }
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    })
  }
  //#endregion
}
