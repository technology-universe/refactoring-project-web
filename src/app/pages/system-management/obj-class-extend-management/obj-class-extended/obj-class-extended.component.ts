import {
  Component,
  OnInit,
  Output,
  EventEmitter,
  ViewChild,
  Input,
} from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { CreateObjClassComponent } from './create/create.component';
import { ObjClassV2Model } from '@app/shared/models/main.model';
import { ListPagingModel } from '@app/shared/models/global.model';
import { FuncModuleModel } from '../../shared/models/permission.model';
import { Router } from '@angular/router';
import { LayerListModel } from '@shared/models/layerlist.model';
import { TABLE_STATUS } from '@app/shared/enums/table-status.enum';
import { ModelType } from '@app/shared/enums/model-type.enum';

@Component({
  selector: 'obj-class-extended',
  templateUrl: './obj-class-extended.component.html',
  styleUrls: ['./obj-class-extended.component.scss']
})
export class ObjClassExtendedComponent implements OnInit {
  //#region Input, Output

  showStatusData:any[] = TABLE_STATUS;
  @Input()
  set listObjClassPaging(value: ListPagingModel) {
    this.listObjClass = value?.content ?? [];
    this.pageIndex = value?.pageIndex ?? 1;
    this.pageSize = value?.pageSize ?? 10;
    this.totalElements = value?.totalElements ?? 0;
  }
  @Input() listFuncModule: FuncModuleModel[];
  @Input() parentObjClass: ObjClassV2Model;

  @Output() onCopy = new EventEmitter();
  @Output() onCreate = new EventEmitter();
  @Output() onUpdate = new EventEmitter<ObjClassV2Model>();
  @Output() onDelete = new EventEmitter<string>();
  @Output() onSelected = new EventEmitter<ObjClassV2Model>();
  @Output() onChangePage = new EventEmitter<number>();
  @Output() onSearch = new EventEmitter<string>();

  @ViewChild(CreateObjClassComponent) createModal: CreateObjClassComponent;

  //#endregion

  //#region Constant

  readonly MODEL_TYPE = ModelType;

  //#endregion

  //#region Variable

  // scrollbar
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  // Pagination
  listObjClass: ObjClassV2Model[] = [];
  pageIndex: number = 1;
  pageSize: number = 10;
  totalElements: number = 0;
  searchKey: string = '';

  //#endregion

  //#region Constructor

  constructor(private routerService: Router) {}

  //#endregion

  //#region Hook

  ngOnInit(): void {
  }

  //#endregion

  //#region Event

  handleChangePage($event) {
    this.pageIndex = $event as number;
    this.onChangePage.emit(this.pageIndex);
  }

  handleSearch($event) {
    this.searchKey = decodeURIComponent($event.search_string);
    this.onSearch.emit(this.searchKey);
  }

  handleCopy() {
    this.onCopy.emit();
  }

  handleCreate() {
    this.onCreate.emit();
  }

  handledesign($event) {
    const data = $event as LayerListModel;
    if (!data) return;

    this.routerService.navigate([`system-management/obj-class-extend-management/detail`, data.id], {queryParams: {
      "code": data.code,
      "subCode": data.subCode,
      "statusCode": data.status?.code
    }});
  }

  handleUpdate($event) {
    const data = $event as ObjClassV2Model;
    this.onUpdate.emit(data);
  }

  handleDelete($event) {
    const data = $event as ObjClassV2Model;
    this.onDelete.emit(data.id);
  }

  //#endregion

  //#region Method

  getFuncModuleNameByCode($event): string {
    
    const code = $event as string;
    if (!code) return;

    const result = this.listFuncModule.find(funcModule => funcModule.code === code);
    return result?.name ?? '';
  }

  //#endregion

}
