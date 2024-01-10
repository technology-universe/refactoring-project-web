import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  ViewChild,
} from '@angular/core';
import {
  NgbModal,
  ModalDismissReasons,
  NgbModalRef,
} from '@ng-bootstrap/ng-bootstrap';
import {
  LayerListModel,
  ChildTableModel,
} from '@shared/models/layerlist.model';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@core/services/auth/auth.service';
import * as XLSX from 'xlsx';
import { ExportResultModalComponent } from '@app/pages/maps/data-management-ol/shared/components/export-result-modal/export-result-modal.component';
import { MapOLService } from '@app/core/map-ol/services/map.service';

@Component({
  selector: 'import-excel-modal',
  templateUrl: './import-excel.component.html',
  styleUrls: ['./import-excel.component.scss'],
})
export class ImportExcelComponent implements OnInit {
  //#region Input, Output

  @ViewChild('importExcelLinkTableMngModal') modal: any;
  @ViewChild(ExportResultModalComponent)
  _resultModal: ExportResultModalComponent;

  @Input() centerPage: boolean;
  @Input() size: string;

  @Output() onActionSuccess = new EventEmitter<object>();

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  closeResult: string;
  modalReference: NgbModalRef;

  childData: ChildTableModel = new ChildTableModel();
  childLayer: LayerListModel = new LayerListModel();
  parentLayer: LayerListModel = new LayerListModel();
  updateDataId: string = '';

  isShowLoading: boolean = false;
  isDisabledSubmitImport: boolean = true;

  fileUpload: any;
  excelData: any;

  //#endregion

  //#region Constructor

  constructor(
    private _modalService: NgbModal,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _authService: AuthService,
    private _mapService: MapOLService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'md'; //size: sm, md, lg
  }

  //#endregion

  //#region Event

  handleFileSelected($event) {
    if (this.fileUpload) this.fileUpload = null;

    //get and check file
    this.fileUpload = $event.target.files[0];
    if (
      this.fileUpload.type ===
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    )
      this.isDisabledSubmitImport = false;
    else {
      this._toastrService.error(
        this._translateService.instant('editor-widget-import_invalid_file')
      );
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

  handleSubmitFile($event) {
    this._submit();
  }

  handleClose($event) {
    this.close();
  }

  //#endregion

  //#region Data

  private _submit() {
    this.isShowLoading = true;
    this._mapService
      .importFeatureByExcelToLayer(
        this.childData.code,
        this.childData.subCode,
        this.fileUpload
      )
      .subscribe(
        (rs) => {
          this.isShowLoading = false;
          let result = rs as ApiReturnModel;
          if (!this._authService.checkInvalidResponse(result)) {
            if (
              result.data &&
              result.data.data &&
              result.data.data.length === this.excelData.length
            )
              this._resultModal.open(this.excelData, result.data, 2);
            else this._toastrService.error(result.message);
            this.onActionSuccess.emit();
            this.close();
          }
        },
        (error) => {
          this.isShowLoading = false;
          this._toastrService.error(error.message);
        }
      );
  }

  //#endregion

  //#region Method

  open(childTable: ChildTableModel, parentObjClass: LayerListModel) {
    //reset data
    this.childData = new ChildTableModel();
    this.childLayer = new LayerListModel();
    this.parentLayer = new LayerListModel();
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
      return `with: ${reason}`;
    }
  }

  openModal() {
    this.modalReference = this._modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title',
      centered: this.centerPage,
      size: this.size,
    });
    this.modalReference.result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );
  }

  close() {
    this.modalReference.close();
  }

  downloadSampleFile() {
    let tmp = new Date().getTime();
    let fileName = this.childData.code + '_';
    if (this.childData.subCode) fileName += this.childData.subCode + '_';
    fileName += tmp;
    // let url = "assets/file/DOIT_ExcelImport/"+this.childData.code+"_import.xlsx";
    let url =
      'assets/file/ExcelImport_New/ExcelImport_' +
      this.childData.code +
      '.xlsx';
    let link = document.createElement('a');
    link.download = fileName;
    link.href = url;
    link.click();
  }

  //#endregion
}
