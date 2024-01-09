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
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@core/services/auth/auth.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ChemicalEntDetailModel } from '../../shared/models/link-table-mng.model';
import { MapOLService } from '@app/core/map-ol/services/map.service';
import { DynamicByAreaService } from '@app/core/services/dynamic/dynamic-by-area.service';
import { FuncModuleCode } from '@app/shared/enums/func-module-code.enum';
import { ModelType } from '@app/shared/enums/model-type.enum';

@Component({
  selector: 'detail-modal',
  templateUrl: './detail-modal.component.html',
  styleUrls: ['./detail-modal.component.scss'],
})
export class DetailModalComponent implements OnInit {
  //#region Input, Output

  @ViewChild('ChemicalEntDetailModal') modal: any;

  @Input() centerPage: boolean;
  @Input() size: string;

  //#endregion

  //#region Constant

  private readonly _FUNC_MODULE_CODE = FuncModuleCode.FMITDL;

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  closeResult: string;
  modalReference: NgbModalRef;
  dangerChemicalCode: string = 'ChemicalDanger';

  childData: ChildTableModel = new ChildTableModel();
  childFields: LayerFieldsModel[] = [];

  chemicalEntData: any;

  showingData: ChemicalEntDetailModel[] = [];

  //#endregion

  //#region Constructor

  constructor(
    private _modalService: NgbModal,
    private _toastrService: ToastrService,
    private _authService: AuthService,
    private _dynamicByAreaService: DynamicByAreaService
  ) {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'lg'; //size: sm, md, lg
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

  private _loadData(childCode, chemicalEntCode, searchKey) {
    const sortBy = 'seqNum';
    const sortOrder = 'asc';
    const objClassCode = childCode ?? '';
    const objClassSubCode = '';
    const parentObjClassCode = chemicalEntCode ?? '';
    const modelType = ModelType.Static;

    this._dynamicByAreaService
      .getObjectGroupByParentObjectClassCode(
        sortBy,
        sortOrder,
        objClassCode,
        objClassSubCode,
        this._FUNC_MODULE_CODE,
        searchKey,
        parentObjClassCode,
        modelType
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.showingData = result.data;
            this.openModal();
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
            this._getChemicalDangerFields();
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

  private _getChemicalDangerFields() {
    const sortBy = 'seqNum';
    const sortOrder = 'asc';
    const objClassCode = this.dangerChemicalCode ?? '';
    const objClassSubCode = '';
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
            for (let item of result.data) {
              this.childFields.push(item);
            }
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

  open(childData: ChildTableModel, data: any) {
    this.childData = childData;
    this.chemicalEntData = data;
    this._getLayerFields(this.childData.code, this.childData.subCode);
    this._loadData(this.childData.code, this.chemicalEntData.code, '');
  }

  renderTableNameByCode(code: string) {
    let objField = new LayerFieldsModel();
    for (let field of this.childFields) {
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

  //#endregion
}
