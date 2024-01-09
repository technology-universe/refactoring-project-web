import { Component, Input, ViewChild, OnInit } from '@angular/core';
import {
  NgbModal,
  ModalDismissReasons,
  NgbModalRef,
} from '@ng-bootstrap/ng-bootstrap';
import {
  LayerFieldsModel,
  ChildTableModel,
} from '@shared/models/layerlist.model';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel, ShapeModel } from '@shared/models/global.model';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@core/services/auth/auth.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { DecimalPipe } from '@angular/common';
import { IndustrialClusterEnt } from '@app/pages/maps/extended/shared/models/extended-data.model';
import { ExtendedDataService } from '@app/pages/maps/extended/shared/services/extended-data.service';
import { DynamicByAreaService } from '@app/core/services/dynamic/dynamic-by-area.service';
import { ModelType } from '@app/shared/enums/model-type.enum';
@Component({
  selector: 'map-modal',
  templateUrl: './map-modal.component.html',
  styleUrls: ['./map-modal.component.scss'],
})
export class MapModalComponent implements OnInit {
  //#region Input, Output

  @ViewChild('LinkTableMapModal') modal: any;

  @Input() centerPage: boolean;
  @Input() size: string;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  closeResult: string;
  modalReference: NgbModalRef;
  dataShape: ShapeModel = new ShapeModel();

  childData: ChildTableModel = new ChildTableModel();
  childFields: LayerFieldsModel[] = [];
  notShowingFields: string[] = [
    'id',
    'createdat',
    'updatedat',
    'statusupdat',
    'shape',
  ];
  showingData: any;
  parent: any;
  industrialClusterEntList: IndustrialClusterEnt[] = [];
  loading: boolean = true;

  //#endregion

  //#region Constructor

  constructor(
    private _extendedDataService: ExtendedDataService,
    private _modalService: NgbModal,
    private _toastrService: ToastrService,
    private _dynamicByAreaService: DynamicByAreaService,
    private _authService: AuthService,
    private _decimalPipe: DecimalPipe
  ) {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'xl'; //size: sm, md, lg, xl
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  //#endregion

  //#region Event

  handleClose($event) {
    this.close();
  }

  //#endregion

  //#region Data

  private _loadAllIndClusEnt() {
    this.loading = true;
    this._extendedDataService.getAllIndClusEnt('').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.industrialClusterEntList = result.data;
          this.loading = false;
        }
        // else {
        //   if (!this._authService.checkInvalidResponse(result))
        //     this._toastrService.error(result.message);
        // }
      },
      (error) => {
        this.loading = false;
        this._toastrService.error(error.message);
      }
    );
  }

  private _getLayerFields(layerCode, layerSubCode) {
    const sortBy = 'seqNum';
    const sortOrder = 'asc';
    const objClassCode = layerCode ?? '';
    const objClassSubCode = layerSubCode ?? '';
    const enable = 'true';
    const modelType = ModelType.Static;

    this._dynamicByAreaService
      .getListViewObjectField(
        sortBy,
        sortOrder,
        objClassCode,
        objClassSubCode,
        enable,
        modelType
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.childFields = result.data as LayerFieldsModel[];
            for (let field of this.childFields) {
              if (this.notShowingFields.includes(field.code.toLowerCase()))
                this.childFields = Basic.removeObj(this.childFields, field);
            }
            this.setValue();
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  //#endregion

  //#region Method

  open(
    shape: ShapeModel,
    childData: ChildTableModel,
    showingData: any,
    parent: any
  ) {
    this.dataShape = shape;
    this.childData = childData;
    this.showingData = showingData;
    this.parent = parent;
    this.openModal();
    this._getLayerFields(this.childData.code, this.childData.subCode);
    this._loadAllIndClusEnt();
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

  setValue() {
    for (let item of this.childFields) {
      for (const [key, value] of Object.entries(this.showingData)) {
        if (item.code.toLowerCase() === key.toLowerCase()) item.value = value;
      }
    }
  }

  checkType(value) {
    return typeof value;
  }

  renderDisplayValue(item) {
    const code = item.code;
    let objField = new LayerFieldsModel();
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
        value = this._decimalPipe.transform(item.value, '1.0-10');
        break;

      default:
        value = item.value.name;
        break;
    }
    return value;
  }

  //#endregion
}
