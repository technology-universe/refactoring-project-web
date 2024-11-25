import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { DocumentService } from '@app/pages/promotion-management/shared/services/document.service';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import {
  ApiReturnModel,
  ListPagingModel,
} from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { saveAs } from 'file-saver';
import { CacheAll } from '@app/core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';
@Component({
  selector: 'app-promotion-result',
  templateUrl: './promotion-result.component.html',
  styleUrls: ['./promotion-result.component.scss'],
})
export class PromotionResultComponent implements OnInit {
  //#region Input, Output

  // action
  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  objClassCode: string = 'PBPromotionResult';
  objClassSubCode: string = '';
  objFields: any[] = [];

  //pagination
  page: number = 1;
  pageSize: number = 10;
  data: any[] = [];
  numOfPage: number = 0;
  searchKey: string = '';
  sortBy: string = 'createdAt';
  sortOrder: string = 'desc';
  promotionResult: any;
  synchronize: any;
  promotionResultCode: string = 'HL';
  synchronizeCode: string = '';
  userId: string;

  // delete modal

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _basicService: BasicService,
    private _activatedRoute: ActivatedRoute,
    private _translateService: TranslateService,
    private _documentService: DocumentService,
    private _layerListService: LayerListService,
    private router: Router
  ) {
    this._activatedRoute.queryParams.subscribe((data) => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.sortOrder = data.sortOrder ? data.sortOrder : 'desc';
      this.sortBy = data.sortBy ? data.sortBy : 'createdAt';
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.userId = CacheAll.getCookie(CacheConst.USER_ID);
    this._getObjField();
    this.getPromotionResult();
    this.getSynchronize();
    // this.setDefaultPromotionResult();
  }

  //#endregion

  //#region Event

  handleSearch($event) {
    this.page = 1;
    this.searchKey = $event['search_string'];
    this._getPromotionResult();
  }

  handleChangePage($event) {
    this.page = $event as number;
    this._getPromotionResult();
  }



  handleActionSuccess($event) {
    this._getPromotionResult();
  }

  downloadPromotionResult(id:string) {
    this._documentService.downloadPromotionResult(id).subscribe(res => {
      saveAs(res, "PromotionResult-" + new Date().toISOString().slice(0, 10));
    }, error => {
      this._toastrService.error(error.message);
    });
  }
  // setDefaultPromotionResult() {
  //   const defaultOption = this.synchronize.find(option => option.code === this.promotionResultCode);
  //   if (defaultOption) {
  //     this.promotionResultCode = defaultOption.code;
  //   }
  // }
  onChangePromotionResult(code: string) {
    this.promotionResultCode = code;
    this._getPromotionResult();
  }

  onChangeSynchronize(code: string) {
    this.synchronizeCode = code;
    this._getPromotionResult();
  }

  getPromotionResult() {
    this._documentService.getPromotionResult().subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.promotionResult = result.data;
      } else {
        if (!this._authService.checkInvalidResponse(result)) this._toastrService.error(result.message);
      }
    },
      error => {
        this._toastrService.error(error.message);
      })
  }
  getSynchronize() {
    this._documentService.getSynchronize().subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.synchronize = result.data;
      } else {
        if (!this._authService.checkInvalidResponse(result)) this._toastrService.error(result.message);
      }
    },
      error => {
        this._toastrService.error(error.message);
      })
  }

  //#endregion

  //#region Data

  private _getObjField() {
    this._layerListService
      .getLayerFields(this.objClassCode, this.objClassSubCode)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.objFields = result.data;
            this._getPromotionResult();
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

  private _getPromotionResult() {
    this._documentService
      .getListPagingPromotionResult(
        this.pageSize,
        this.page,
        this.sortOrder,
        this.sortBy,
        this.searchKey,
        this.promotionResultCode,
        this.synchronizeCode,
        this.userId
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            const data = result.data as ListPagingModel;
            this.data = data.content;
            this.numOfPage = data.totalElements;
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        },
        () => {
          this.changeUrl();
        }
      );
  }


  //#endregion

  //#region Method

  calcOrderNum(index: number) {
    return this.pageSize * (this.page - 1) + (index + 1);
  }

  changeUrl() {
    this._basicService.setParamsURL({
      page: this.page,
      sort: this.sortOrder,
      sortBy: this.sortBy,
      searchKey: this.searchKey,
    });
  }
  changePage($event) {
    this.page = $event as number;
    this._getPromotionResult();
  }
  search($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this._getPromotionResult();
  }

  formatToDate(dateTime: string) {
    const [date] = dateTime.split(' ');
    const [year, month, day] = date.split('-');
    return `${day}-${month}-${year}`;
  }

  filterObjFields() {
    return Basic.filterObjFields(this.objFields, ObjectFieldShowType.List);
  }

  detail(id, id2) {
		this.router.navigate(
			[`promotion-management/promotion-result/`, id, "general-information"],
			{ queryParams: {id2} }
		);
	}
  //#endregion
}
