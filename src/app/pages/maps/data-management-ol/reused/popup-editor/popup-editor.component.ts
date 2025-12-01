import {
  Component,
  OnInit,
  Output,
  Input,
  EventEmitter,
  ViewChild,
} from '@angular/core';
import { animate, style, transition, trigger } from '@angular/animations';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { LayerListModel } from '@shared/models/layerlist.model';
import {
  LayerFieldsModel,
  EnterpriseDpiModel,
} from '@shared/models/layerlist.model';
import { Basic } from '@core/lib/basic';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { PopupConfig } from '@reused/shared/config/popup.config';
import { AuthService } from '@core/services/auth/auth.service';
import { ConfirmInputModalComponent } from '@app/reused/confirm-input-modal/confirm-input-modal.component';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { AutoFormProcess } from '@core/lib/auto-form-process';
import { AutoFormRegex } from '@core/lib/auto-form-regex';
import { MapService } from '@app/core/map/services/map.service';
import { PopupSize } from '../../shared/configs/popup-size.config';
import { DrawType } from '@app/core/map/enums/drawType';
import { environment } from '@env/environment';
import { ObjTypeModel } from '@app/shared/models/main.model';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { SelectboxTableComponent } from '../../shared/components/selectbox-table/selectbox-table.component';
import { ExtendedDataService } from '@app/pages/maps/extended/shared/services/extended-data.service';
import { PopupOCRComponent } from '../popup-ocr/popup-ocr.component';
import { ModelType } from '@app/shared/enums/model-type.enum';
import { PopupSmartReaderComponent } from '../popup-smart-reader/popup-smart-reader.component';
import { CacheAll } from '@app/core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Component({
  selector: 'popup-editor',
  templateUrl: './popup-editor.component.html',
  styleUrls: ['./popup-editor.component.scss'],
  animations: [
    trigger('popupAnimations', [
      transition(':enter', [
        style({ transform: 'translateY(-100%)' }),
        animate('200ms ease-in', style({ transform: 'translateY(0%)' })),
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({ transform: 'translateY(-100%)' })),
      ]),
    ]),
  ],
})
export class PopupEditorComponent implements OnInit {
  //#region Input, Output

  @Input() position: string;
  @Input() listFieldType: ObjTypeModel[] = [];

  @Output() onClose = new EventEmitter<object>();
  @Output() onSubmit = new EventEmitter<object>();
  @Output() onSave = new EventEmitter<object>();

  @ViewChild(ConfirmModalComponent)
  confirmModalComponent: ConfirmModalComponent;
  @ViewChild(PopupOCRComponent)
  popupOCRComponent: PopupOCRComponent;
  @ViewChild(PopupSmartReaderComponent)
  popupSmartReaderComponent: PopupSmartReaderComponent;
  @ViewChild(ConfirmInputModalComponent)
  confirmInputModalComponent: ConfirmInputModalComponent;
  @ViewChild(SelectboxTableComponent) _selectBoxTable: SelectboxTableComponent;

  //#endregion

  //#region Constant

  readonly POPUP_SIZE = PopupSize;

  //#endregion

  //#region Variable

  private _returnData: object;
  private _basicInforFields: string[] = PopupConfig.basicInforFields;
  // private _notShowingEditorFields: string[] =
  //   PopupConfig.notShowingEditorFields;
  private _notShowingEditorFields: string[] = ['shape'];
  private _isShowConfirmInputModal: boolean = false;

  enterpriseDpiData: EnterpriseDpiModel = new EnterpriseDpiModel();

  data: any;
  title: string = '';
  basicInforData: object;
  detailInforData: object;
  apiUrl: string = '';

  isShowBasicInfor: boolean = true;
  isShowDetailInfor: boolean = true;
  isMinimizePopup: boolean = false;
  popupSize: PopupSize = PopupSize.MD;

  isCreatePopup: boolean = false;
  isEnt: boolean = false;
  isShowLoading: boolean = false;
  layerFields: LayerFieldsModel[] = [];
  selectedLayer: LayerListModel;

  type: string = 'update';
  modalTitle: string = 'popup-editor-sync_enterprise_DPI';
  updateContent: string = 'popup-editor-sync_enterprise_DPI_confirm';
  createContent: string = 'popup-editor-sync_enterprise_DPI_confirm_input';

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  content: string = '';
  isHiddenPopup: boolean = true;
  defaultTypes = ['string', 'double', 'int', 'ObjType', 'ArrayObjType'];
  editedLongitude: string = '';
  editedLatitude: string = '';
  shapeType: string;

  appliedFields: string[] = [];
  selectedData: any;
  listStartPoint: any;
  listEndPoint: any;

  companies: any[] = [];

  useSmartReader: boolean = true;
  useOCR: boolean = true;

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _basicService: BasicService,
    private _translateService: TranslateService,
    private _toastrService: ToastrService,
    private _mapService: MapService,
    private extendedDataService: ExtendedDataService
  ) {
    try {
      const userFeature = JSON.parse(
        CacheAll.getCookie(CacheConst.USER_FEATURE)
      );
      if (!userFeature) return;
      this.useSmartReader = userFeature.useSmartReader;
      this.useOCR = userFeature.useOCR;
    } catch (error) {}
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  //#endregion

  //#region Event

  handleSubmitCreate() {
    this.updateConnectionLineRequired();
    const requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );
    if (requirementData.isValid) {
      Object.keys(this._returnData).forEach((key, index) => {
        this._returnData[key].value = this._returnData[key].value
          ? this._returnData[key].value
          : null;
      });

      const startPointData = this._returnData?.['StartPoint'];
      const endPointData = this._returnData?.['EndPoint'];
      const electricPolesData = this._returnData?.['ElectricPoles'];
      if (this.selectedLayer.code == 'ConnectionLine') {
        // if (this._returnData["StartPointObjClass"].value == "SubstationElectric") {
        //   this._returnData["StartPoint"] = this._returnData["StartPointSub"];
        // } else if (this._returnData["StartPointObjClass"].value == "ElectricPole") {
        //   this._returnData["StartPoint"] = this._returnData["StartPointPole"];
        // }
        // if (this._returnData["EndPointObjClass"].value == "SubstationElectric") {
        //   this._returnData["EndPoint"] = this._returnData["EndPointSub"];
        // } else if (this._returnData["EndPointObjClass"].value == "ElectricPole") {
        //   this._returnData["EndPoint"] = this._returnData["EndPointPole"];
        // }

        const startPoint = startPointData.dropdownData?.filter(
          (x) => x.code == startPointData.value
        )[0];
        const startPointCoord = startPoint?.shapeCoords
          ?.split(',')
          ?.map(Number);

        const endPoint = endPointData.dropdownData?.filter(
          (x) => x.code == endPointData.value
        )[0];
        const endPointCoord = endPoint?.shapeCoords?.split(',')?.map(Number);

        this.selectedData = electricPolesData.value;
        let listPoles;
        if (this.selectedData) {
          listPoles = this.selectedData.sort((a, b) => a.seqNum > b.seqNum);
        }

        const coords = [];
        coords.push(startPointCoord);

        if (listPoles) {
          listPoles.forEach((element) => {
            const coordinates = element.electricPole.shape.coordinates;
            coords.push(coordinates);
          });
        }
        coords.push(endPointCoord);
        //edit coordinates
        this._returnData['shape'] = {
          type: 'LineString',
          coordinates: coords,
        };
        electricPolesData.value = listPoles;
      }

      this.onSubmit.emit(this._returnData);
    } else {
      this.isShowLoading = false;
      AutoFormProcess.showFieldErrors(
        requirementData,
        this._toastrService,
        this._translateService
      );
    }
  }

  handleSubmitUpdate() {
    this.isShowLoading = true;
    const editResult = { ...this.basicInforData, ...this.detailInforData };
    editResult['appliedFields'] = this.appliedFields;
    //delete fields code when update
    //fix edit code fix html & ts
    //--------- delete editResult["Code"];
    this.updateConnectionLineRequired();
    const requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );

    if (requirementData.isValid) {
      Object.keys(editResult).forEach(function (key, index) {
        editResult[key].value = editResult[key].value
          ? editResult[key].value
          : null;
      });
      if (this.selectedLayer.type === ModelType.Dynamic) {
        const shape = this.data?.shape;
        const shapeType = shape?.startsWith('POINT(')
          ? DrawType.Point
          : shape?.startsWith('POLYGON(')
          ? DrawType.Polygon
          : shape?.startsWith('LINESTRING(')
          ? DrawType.LineString
          : '';
        const geoValue = this._basicService.getDynamicArrayGeoValue(shape);
        const lat = geoValue?.[0];
        const long = geoValue?.[1];

        if (
          shapeType === DrawType.Point &&
          this.editedLongitude !== long &&
          this.editedLatitude !== lat
        ) {
          const coord = [
            parseFloat(this.editedLongitude),
            parseFloat(this.editedLatitude),
          ];
          //edit coordinates
          editResult['Shape'] = `POINT(${coord.join(' ')})`;
        }
        const returnData = {
          data: editResult,
          id: this.data.id,
        };
        this.onSave.emit(returnData);
      } else {
        if (
          this.data.shape.type === 'Point' &&
          this.editedLongitude != this.data.shape.coordinates[0] &&
          this.editedLatitude != this.data.shape.coordinates[1]
        ) {
          const coord = [
            parseFloat(this.editedLongitude),
            parseFloat(this.editedLatitude),
          ];
          //edit coordinates
          editResult['shape'] = {
            type: this.data.shape.type,
            coordinates: coord,
          };
          const returnData = {
            data: editResult,
            id: this.data.id,
          };
          this.onSave.emit(returnData);
        } else if (
          this.data.shape.type === DrawType.LineString &&
          this.selectedLayer.code === 'ConnectionLine'
        ) {
          // Save
          if (editResult['StartPointObjClass'].value == 'SubstationElectric') {
            editResult['StartPoint'] = editResult['StartPointSub'];
          } else if (editResult['StartPointObjClass'].value == 'ElectricPole') {
            editResult['StartPoint'] = editResult['StartPointPole'];
          }
          if (editResult['EndPointObjClass'].value == 'SubstationElectric') {
            editResult['EndPoint'] = editResult['EndPointSub'];
          } else if (editResult['EndPointObjClass'].value == 'ElectricPole') {
            editResult['EndPoint'] = editResult['EndPointPole'];
          }

          // ConnectionLine coords
          const startPoint = editResult['StartPoint'].dropdownData?.filter(
            (x) => x.code == editResult['StartPoint'].value
          )[0];
          const startPointCoord = startPoint?.shapeCoords
            ?.split(',')
            ?.map(Number);

          const endPoint = editResult['EndPoint'].dropdownData.filter(
            (x) => x.code == editResult['EndPoint'].value
          )[0];
          const endPointCoord = endPoint?.shapeCoords?.split(',')?.map(Number);

          const listPoles = this.data.electricPoles?.sort(
            (a, b) => a.seqNum > b.seqNum
          );
          const coords = [];
          coords.push(startPointCoord);
          listPoles?.forEach((element) => {
            const coordinates = element.electricPole?.shape?.coordinates;
            coords.push(coordinates);
          });
          coords.push(endPointCoord);
          //edit coordinates
          editResult['shape'] = {
            type: this.data.shape?.type,
            coordinates: coords,
          };
          editResult['ElectricPoles'].value = listPoles;
          const returnData = {
            data: editResult,
            id: this.data.id,
          };

          this.onSave.emit(returnData);
        } else {
          // edit Polygon or not change coordinates Point
          const returnData = {
            data: editResult,
            id: this.data.id,
          };
          this.onSave.emit(returnData);
        }
      }
      this.isShowLoading = false;
    } else if (
      this.data.shape.type === DrawType.LineString &&
      this.selectedLayer.code === 'ConnectionLine'
    ) {
      // Save
      if (editResult['StartPointObjClass'].value == 'SubstationElectric') {
        editResult['StartPoint'] = editResult['StartPointSub'];
      } else if (editResult['StartPointObjClass'].value == 'ElectricPole') {
        editResult['StartPoint'] = editResult['StartPointPole'];
      }
      if (editResult['EndPointObjClass'].value == 'SubstationElectric') {
        editResult['EndPoint'] = editResult['EndPointSub'];
      } else if (editResult['EndPointObjClass'].value == 'ElectricPole') {
        editResult['EndPoint'] = editResult['EndPointPole'];
      }

      // ConnectionLine coords
      const startPoint = editResult['StartPoint'].dropdownData?.filter(
        (x) => x.code == editResult['StartPoint'].value
      )[0];
      const startPointCoord = startPoint?.shapeCoords?.split(',')?.map(Number);

      const endPoint = editResult['EndPoint'].dropdownData?.filter(
        (x) => x.code == editResult['EndPoint'].value
      )[0];
      const endPointCoord = endPoint?.shapeCoords?.split(',')?.map(Number);

      const listPoles = this.data.electricPoles?.sort(
        (a, b) => a.seqNum > b.seqNum
      );
      const coords = [];
      coords.push(startPointCoord);
      listPoles?.forEach((element) => {
        const coordinates = element.electricPole?.shape?.coordinates;
        coords.push(coordinates);
      });
      coords.push(endPointCoord);
      //edit coordinates
      editResult['shape'] = {
        type: this.data.shape?.type,
        coordinates: coords,
      };
      editResult['ElectricPoles'].value = listPoles;
      const returnData = {
        data: editResult,
        id: this.data.id,
      };

      this.onSave.emit(returnData);
    } else {
      this.isShowLoading = false;
      AutoFormProcess.showFieldErrors(
        requirementData,
        this._toastrService,
        this._translateService
      );
    }
  }

  handleSubmitSync($event) {
    let code = '';
    if (this._isShowConfirmInputModal) code = $event.inputValue;
    else code = $event;
    this._getEnterpriseDpi(code);
    this.closeModal();
  }

  handleSyncDataFromEnterpriseDPI() {
    this.loadData(1, 'asc', 'code', '');
    let code = this.basicInforData['Code'].value;
    if (this.isCreatePopup && !code) {
      this.confirmInputModalComponent.open('');
      this._isShowConfirmInputModal = true;
    }
    if (this.isCreatePopup && code) {
      this.updateContent = this._translateService
        .instant('popup-editor-sync_enterprise_DPI_confirm')
        .replace('{code}', code);
      this.confirmModalComponent.open(code);
      this._isShowConfirmInputModal = false;
    }
    if (!this.isCreatePopup) {
      this.updateContent = this._translateService
        .instant('popup-editor-sync_enterprise_DPI_confirm')
        .replace('{code}', this.data.code);
      this.confirmModalComponent.open(this.data.code);
      this._isShowConfirmInputModal = false;
    }
  }

  handleToggleInfor($event) {
    const fieldType = $event as ObjTypeModel;
    fieldType.show = fieldType.show == '1' ? '0' : '1';
  }

  handleToggleBasicInfor() {
    this.isShowBasicInfor = !this.isShowBasicInfor;
  }

  handleToggleDetailInfor() {
    this.isShowDetailInfor = !this.isShowDetailInfor;
  }

  handleTogglePopupMinimize() {
    this.isMinimizePopup = !this.isMinimizePopup;
  }

  handleTogglePopupSize($event) {
    const size = $event as PopupSize;
    this.popupSize = size;
  }

  handleHeaderClick() {
    if (this.isMinimizePopup) this.isMinimizePopup = !this.isMinimizePopup;
  }

  handleClickButton($event) {
    if (this.selectedLayer.code == 'ConnectionLine') {
      let isOpen: boolean = false;
      this._selectBoxTable.apiUrl = $event.value.apiUrl;
      let data;
      if (this.isCreatePopup) {
        data = this._returnData['ElectricPoles'].value
          ? this._returnData['ElectricPoles'].value
          : [];
      } else {
        data = this.data.electricPoles;
      }

      this.updateConnectionLineRequired();
      let returnData2 = {
        StartPointPole: this._returnData['StartPointPole'],
        StartPointSub: this._returnData['StartPointSub'],
        EndPointPole: this._returnData['EndPointPole'],
        EndPointSub: this._returnData['EndPointSub'],
      };
      let requirementData = AutoFormProcess.checkDataRequirement(returnData2);
      if (requirementData.isValid) {
        let removeList: any[] = [];
        if (returnData2.StartPointPole.required != 0) {
          removeList.push(returnData2.StartPointPole.value);
        }
        if (returnData2.StartPointSub.required != 0) {
          removeList.push(returnData2.StartPointSub.value);
        }
        if (returnData2.EndPointPole.required != 0) {
          removeList.push(returnData2.EndPointPole.value);
        }
        if (returnData2.EndPointSub.required != 0) {
          removeList.push(returnData2.EndPointSub.value);
        }
        this._selectBoxTable.open(
          this.selectedLayer.code,
          'ElectricPole',
          data,
          removeList
        );
      } else {
        AutoFormProcess.showFieldErrors(
          requirementData,
          this._toastrService,
          this._translateService
        );
      }
    }
  }

  handleUploadSmartReader($event) {
    Object.entries($event).forEach(([k, v]) => {
      this._returnData[k].value = v;
      this._returnData[k].isOCRValue = true;
    });
  }

  handleUploadOCR($event) {
    const activeAutoFill =
      $event?.objects?.some((item) =>
        item.text?.toLowerCase()?.includes('công ty tnhh dầu khí phú nhiên')
      ) && this.selectedLayer.code === 'PetrolStation';

    if (!activeAutoFill) return;

    this.data = {
      code: '3701610665',
      name: 'CÔNG TY TNHH DẦU KHÍ PHÚ NHIÊN',
      address:
        'Số 5C2, khu dân cư Hiệp Thành 1, Phường Hiệp Thành, Thành phố Thủ Dầu Một, Tỉnh',
      businessCode: '3701610665-001',
      businessName:
        'ĐỊA ĐIỂM KINH DOANH CÔNG TY TNHH DẦU KHÍ PHÚ NHIÊN - TRẠM XĂNG DẦU PHÚ NHIÊN',
      businessAddress:
        'Ấp Hóc Măng, Xã Long Tân, Huyện Dầu Tiếng, Tỉnh Bình Dương, Việt Nam',
      yearsActive: '2017',
      certIssuedDate: '2017-07-04',
      legalRep: 'HỒ CHÍ TRUNG',
      economicSectors: [
        {
          code: '4652',
          name: 'Bán buôn thiết bị và linh kiện điện tử, viễn thông',
          level: '4',
          id: '209b297a-bd4a-4a19-a916-fe0c12065992',
        },
        {
          code: '4661',
          name: 'Bán buôn nhiên liệu rắn, lỏng, khí và các sản phẩm liên quan',
          level: '4',
          id: '060e3af2-e672-4bb0-bf0a-e7cd1931669d',
        },
        {
          code: '4512',
          name: 'Bán lẻ ô tô con (loại 9 chỗ ngồi trở xuống)',
          level: '4',
          id: '883c5580-4cd2-4077-8ab1-e329894000fc',
        },
        {
          code: '4511',
          name: 'Bán buôn ô tô và xe có động cơ khác',
          level: '4',
          id: '62895a59-b0fd-45d1-a290-d9e09a3c601d',
        },
        {
          code: '7490',
          name: 'Hoạt động chuyên môn, khoa học và công nghệ khác chưa được phân vào đâu',
          level: '4',
          id: 'eb6a3562-a3cd-47b0-95aa-c2928239dd5a',
        },
        {
          code: '4651',
          name: 'Bán buôn máy vi tính, thiết bị ngoại vi và phần mềm',
          level: '4',
          id: '3c485e5c-3c55-4da2-801f-b824060023c4',
        },
        {
          code: '7020',
          name: 'Hoạt động tư vấn quản lý',
          level: '4',
          id: '74504df9-5d9f-4087-a8b4-aa64a33855e4',
        },
        {
          code: '4741',
          name: 'Bán lẻ máy vi tính, thiết bị ngoại vi, phần mềm và thiết bị viễn thông trong các cửa hàng chuyên doanh',
          level: '4',
          id: '83562224-94b7-4bac-979f-9d9a837d3a67',
        },
        {
          code: '6619',
          name: 'Hoạt động hỗ trợ dịch vụ tài chính chưa được phân vào đâu',
          level: '4',
          id: 'b5c61d7c-ce7b-486c-a639-9d43a20f1b04',
        },
        {
          code: '4663',
          name: 'Bán buôn vật liệu, thiết bị lắp đặt khác trong xây dựng',
          level: '4',
          id: '4517480d-ecb6-44d3-903e-9c195545fdaa',
        },
        {
          code: '4312',
          name: 'Chuẩn bị mặt bằng',
          level: '4',
          id: 'f29c83b5-98b6-413f-a3a7-89dacc20777c',
        },
        {
          code: '4542',
          name: 'Bảo dưỡng và sửa chữa mô tô, xe máy',
          level: '4',
          id: '4e1fd225-4c6e-4232-96e2-85248afc2b0a',
        },
        {
          code: '5229',
          name: 'Hoạt động dịch vụ hỗ trợ khác liên quan đến vận tải',
          level: '4',
          id: '06a481f8-f715-4247-80c7-7609b7330001',
        },
        {
          code: '7710',
          name: 'Cho thuê xe có động cơ',
          level: '4',
          id: '7e580e1f-a869-4194-807d-569c83805e5c',
        },
        {
          code: '4520',
          name: 'Bảo dưỡng, sửa chữa ô tô và xe có động cơ khác',
          level: '4',
          id: 'e9d3e1d0-28ff-4ae7-b880-4af97f0cdbf4',
        },
        {
          code: '9512',
          name: 'Sửa chữa thiết bị liên lạc',
          level: '4',
          id: 'df57cb63-2cd1-40d2-83c4-40d06e4fc285',
        },
        {
          code: '4530',
          name: 'Bán phụ tùng và các bộ phận phụ trợ của ô tô và xe có động cơ khác',
          level: '4',
          id: '87cb51fe-995f-4844-aeb3-3fe90c8d0f37',
        },
        {
          code: '4631',
          name: 'Bán buôn gạo, lúa mỳ, hạt ngũ cốc khác, bột mỳ',
          level: '4',
          id: '848f5e23-0510-4d80-9af6-286b134196d2',
        },
        {
          code: '4933',
          name: 'Vận tải hàng hóa bằng đường bộ',
          level: '4',
          id: '3d5e1b8f-8295-4870-865a-244b135cce0d',
        },
        {
          code: '3314',
          name: 'Sửa chữa thiết bị điện',
          level: '4',
          id: 'd5dc00a4-d326-44ca-9009-216379dba098',
        },
        {
          code: '4610',
          name: 'Đại lý, môi giới, đấu giá hàng hóa',
          level: '4',
          id: '6011fed5-e8ad-4f0a-b6fe-1348c912360d',
        },
        {
          code: '4659',
          name: 'Bán buôn máy móc, thiết bị và phụ tùng máy khác',
          level: '4',
          id: '717d5c88-33b2-41e3-a1d3-0c4b8d318ddd',
        },
        {
          code: '4669',
          name: 'Bán buôn chuyên doanh khác chưa được phân vào đâu',
          level: '4',
          id: 'b6b27055-39ec-4ea7-b703-0b524de1fba5',
        },
        {
          code: '9511',
          name: 'Sửa chữa máy vi tính và thiết bị ngoại vi',
          level: '4',
          id: '1b8a528e-3dcb-4fa8-be4f-0406427054e9',
        },
        {
          code: '4649',
          name: 'Bán buôn đồ dùng khác cho gia đình',
          level: '4',
          id: '76a266a6-881b-4c2d-b97d-02f029df621e',
        },
      ],
      ward: {
        code: '31603',
        name: 'Xã Mỹ Phước',
        id: 'c243d33c-a898-4aa0-e318-08d951ac99dd',
      },
      district: {
        code: '944',
        name: 'Huyện Mỹ Tú',
        level: 'Huyện',
        id: 'a0f12c54-f24b-11ee-bf1a-005056a85b49',
      },
      shape: {
        type: 'Point',
        coordinates: [522690.3760479015, 1062070.9000730834],
      },
      id: '0195f5a5-7f84-7a88-96a7-4b3de63d811f',
      objectId: 808,
      phoneNumber: '0919793772',
      status: {
        code: '2',
        name: 'Sửa đổi, bổ sung',
        objClass: 'BaseClass',
        styleUI: '{"textColor":"#ffffff","backgroundColor":"#FF8C00"}',
      },
      statusUpdAt: '2025-04-02 15:36:57',
      createdAt: '2025-04-02 15:36:57',
      updatedAt: '2025-04-02 15:36:57',
    };

    this._returnData = AutoFormProcess.FormatToShowing(
      this.data,
      false,
      this.layerFields,
      this._notShowingEditorFields
    );
    this.basicInforData = Basic.sortObjectByArray(
      this._returnData,
      this._basicInforFields
    );
    this.detailInforData = Basic.diffenceBetweenObjects(
      this._returnData,
      this.basicInforData
    );
  }

  //#endregion

  //#region Data

  private _getEnterpriseDpi(code: string) {
    this._mapService.getEnterpriseDpiByCode(code).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.enterpriseDpiData = result.data as EnterpriseDpiModel;
          if (this.enterpriseDpiData.id) this.syncData();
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
  loadData(page: number, sort: string, sortBy: string, searchKey: string) {
    this.extendedDataService
      .getListPagingMinEntDPI(page, sort, sortBy, searchKey)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            let data = result.data as ListPagingModel;
            this.companies = data.content.map((company) => ({
              code: company.code,
              name: company.name,
            }));
          } else {
            if (!this._authService.checkInvalidResponse(result)) {
              this._toastrService.error(result.message);
            }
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
    layerEditor: LayerListModel,
    layerFields: LayerFieldsModel[],
    size: PopupSize,
    data?: object
  ) {
    this.resetPopup();
    this.isHiddenPopup = false;
    this.isMinimizePopup = false;
    this.popupSize = size;
    this.isCreatePopup = !data?.['id'];

    this.selectedLayer = layerEditor;
    this.layerFields = layerFields.filter(
      (objField) =>
        objField?.[
          this.isCreatePopup
            ? ObjectFieldShowType.Create
            : ObjectFieldShowType.Update
        ]
    );
    this.title = this.selectedLayer.name;
    this.data = data;

    this.filterNotInputFields();
    this.appliedFields = this.renderAppliedFields(this.layerFields);

    const isEnt = Basic.checkValidJSONString(this.selectedLayer.extra)
      ? JSON.parse(this.selectedLayer.extra)
      : { isEnt: false };
    this.isEnt = typeof isEnt.isEnt === 'boolean' ? isEnt.isEnt : false;
  }

  close() {
    this.isHiddenPopup = true;
    this.resetPopup();
    this.onClose.emit();
  }

  resetPopup() {
    this.data = null;
    this.title = '';
    this.basicInforData = {};
    this.detailInforData = {};
    this._returnData = {};
  }

  setCoordinatesFeature(coordinates) {
    this.shapeType = undefined;
    this.editedLatitude = undefined;
    this.editedLongitude = undefined;

    if (!coordinates) return;

    const longitude = coordinates[0];
    const latitude = coordinates[1];
    if (!latitude || !longitude) return;

    this.editedLatitude = latitude;
    this.editedLongitude = longitude;
  }

  setCreateCoordinatesFeature(coordinates, shapeType) {
    this.shapeType = undefined;
    this.editedLatitude = undefined;
    this.editedLongitude = undefined;

    if (!coordinates || shapeType !== DrawType.Point) return;

    this.shapeType = shapeType;
    const longitude = coordinates[0];
    const latitude = coordinates[1];
    if (!latitude || !longitude) return;

    this.editedLatitude = latitude;
    this.editedLongitude = longitude;
  }

  renderAppliedFields(objFields: LayerFieldsModel[]) {
    let applyFields = [];
    for (let field of objFields) {
      if (
        field.required != 1 &&
        field.required != 3 &&
        field.code != 'Ward' &&
        field.code != 'District'
      )
        applyFields.push(field.code);
    }
    return applyFields;
  }

  filterNotInputFields() {
    // if (this.selectedLayer.shapeType === 'Polygon') {
    //   this._notShowingEditorFields = PopupConfig.notShowingEditorFieldsPolygon;
    // }
    // if (this.selectedLayer.shapeType === 'Polygon') {
    //   this._notShowingEditorFields = PopupConfig.notShowingEditorFieldsPolygon;
    // }
    if (!this.isCreatePopup) {
      if (this.selectedLayer.code == 'ConnectionLine') {
        if (this.data.startPointObjClass.code == 'SubstationElectric') {
          this.data['startPointSub'] = this.data.startPoint;
        } else if (this.data.startPointObjClass.code == 'ElectricPole') {
          this.data['startPointPole'] = this.data.startPoint;
        }

        if (this.data.endPointObjClass.code == 'SubstationElectric') {
          this.data['endPointSub'] = this.data.endPoint;
        } else if (this.data.endPointObjClass.code == 'ElectricPole') {
          this.data['endPointPole'] = this.data.endPoint;
        }
      }
    }
    this._returnData = AutoFormProcess.FormatToShowing(
      this.data,
      this.data ? false : this.isCreatePopup,
      this.layerFields,
      this._notShowingEditorFields
    );
    this.basicInforData = Basic.sortObjectByArray(
      this._returnData,
      this._basicInforFields
    );
    this.detailInforData = Basic.diffenceBetweenObjects(
      this._returnData,
      this.basicInforData
    );
  }

  checkConstraintFieldByAnother(parent: string, condition: string): boolean {
    if (!parent) return true;
    else {
      let checkValueArr = [];
      if (Basic.checkValidJSONString(condition))
        checkValueArr = JSON.parse(condition);
      if (!checkValueArr.length) return true;
      else {
        let bool = false;
        for (let val of checkValueArr) {
          if (this._returnData?.[parent]?.value === val) {
            bool = true;
            break;
          }
        }
        return bool;
      }
    }
  }

  closeModal() {
    if (this._isShowConfirmInputModal) this.confirmInputModalComponent.close();
    else this.confirmModalComponent.close();
  }

  syncData() {
    for (const [key, value] of Object.entries(this.basicInforData)) {
      Object.keys(this.enterpriseDpiData).forEach(
        function (keyObj, index) {
          if (key.toLowerCase() === keyObj.toLowerCase())
            value.value = this.enterpriseDpiData[keyObj];
          if (
            key.toLowerCase() === keyObj.toLowerCase() &&
            keyObj.toLowerCase() === 'economicsectors'
          ) {
            let ecoSecs = [];
            for (let item of this.enterpriseDpiData[keyObj]) {
              ecoSecs.push(item.code);
            }
            ecoSecs = ecoSecs.filter(function (item, pos) {
              return ecoSecs.indexOf(item) == pos;
            });
            value.value = ecoSecs;
          }
        }.bind(this)
      );
    }
    for (const [key, value] of Object.entries(this.detailInforData)) {
      Object.keys(this.enterpriseDpiData).forEach(
        function (keyObj, index) {
          if (
            key.toLowerCase() === keyObj.toLowerCase() &&
            typeof this.enterpriseDpiData[keyObj] === 'string'
          )
            value.value = this.enterpriseDpiData[keyObj];
          if (
            key.toLowerCase() === keyObj.toLowerCase() &&
            typeof this.enterpriseDpiData[keyObj] === 'object'
          ) {
            if (this.enterpriseDpiData[keyObj].code)
              value.value = this.enterpriseDpiData[keyObj].code;
          }
        }.bind(this)
      );
    }
    this._toastrService.success(
      this._translateService.instant('popup-editor-sync_enterprise_DPI_success')
    );
  }

  checkType(value) {
    return typeof value;
  }

  isValidCoordinates(value: string) {
    if (isNaN(+value)) return false;
    else return true;
  }

  checkDisabledSaveUpdateBtn(lon: string, lat: string) {
    if (this.selectedLayer.type === 'DYNAMIC') return false;

    if (
      this.selectedLayer.shapeType === DrawType.Polygon ||
      this.selectedLayer.shapeType === DrawType.LineString
    ) {
      return false;
    } else {
      if (
        lon &&
        lat &&
        this.isValidCoordinates(lon) &&
        this.isValidCoordinates(lat)
      ) {
        return false;
      } else return true;
    }
  }

  originalOrder() {
    return 0;
  }

  orderBySeqNumber = (old, nw) => {
    if (old.value.seqNumber > nw.value.seqNumber) {
      return 1;
    } else {
      return -1;
    }
  };

  validate(
    type: string,
    value,
    maxSize: number,
    minSize: number,
    maxValue: string,
    minValue: string
  ) {
    return AutoFormRegex.AutoValidate(
      type,
      value,
      maxSize,
      minSize,
      maxValue,
      minValue
    );
  }
  formatValue(value: any, type: string): string {
    if (value == null) return '';
    const num = Number(value);
    if (isNaN(num)) return value.toString();

    if (['double', 'float', 'decimal'].includes(type)) {
      return num.toString().replace('.', ',');
    }
    return num.toString();
  }
  updateValue(item: any, newValue: string) {
    item.value.value = newValue ? String(newValue.replace(',', '.')) : '';
  }

  checkNotSharingFieldByObjType(fieldType: ObjTypeModel) {
    const listFieldGroupByFieldType = this.layerFields
      ?.filter((field) => field?.fieldType?.code === fieldType?.code)
      ?.map((field) => field?.code?.toLowerCase());
    const result = Basic.sortObjectByArray(
      this._returnData,
      listFieldGroupByFieldType
    );

    return result;
  }

  hasValueByFieldType(fieldType) {
    const result = Object.keys(fieldType)?.length > 0;
    return result;
  }

  isValid() {
    const objClassCode = this.selectedLayer.code;
    const isActiveForLDG = this._basicService.isActiveForLDG();
    const listValidObjClass = ['IndustrialCluster', 'Market', 'PetrolStation'];
    const result = isActiveForLDG && listValidObjClass.includes(objClassCode);
    return result;
  }

  submitSelect(data) {
    if (this.isCreatePopup) {
      this._returnData['ElectricPoles'].value = data;
    } else {
      this.data.electricPoles = data;
    }
  }

  updateConnectionLineRequired() {
    if (this.selectedLayer.code == 'ConnectionLine') {
      if (
        this._returnData['StartPointObjClass'].value == 'SubstationElectric'
      ) {
        this._returnData['StartPointPole'].required = 0;
        this._returnData['StartPoint'] = this._returnData['StartPointSub'];
      } else if (
        this._returnData['StartPointObjClass'].value == 'ElectricPole'
      ) {
        this._returnData['StartPointSub'].required = 0;
        this._returnData['StartPoint'] = this._returnData['StartPointPole'];
      }
      if (this._returnData['EndPointObjClass'].value == 'SubstationElectric') {
        this._returnData['EndPointPole'].required = 0;
        this._returnData['EndPoint'] = this._returnData['EndPointSub'];
      } else if (this._returnData['EndPointObjClass'].value == 'ElectricPole') {
        this._returnData['EndPointSub'].required = 0;
        this._returnData['EndPoint'] = this._returnData['EndPointPole'];
      }
    }
  }

  onSelect($event, item) {
    const valueField = item?.value?.valueField;
    item.value.object = $event;
    item.value.value = $event
      ? $event?.[valueField] ?? $event.id ?? $event.Id
      : $event;
  }

  //#endregion
}
