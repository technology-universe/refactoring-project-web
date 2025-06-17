import {
  Component,
  OnInit,
  ViewChild,
  Output,
  EventEmitter,
} from '@angular/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { CreateGroupPermissionComponent } from '../create-group-permission/create-group-permission.component';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import {
  GroupPermissionActionModel,
  GroupPermissionModel,
} from '../shared/models/permission.model';
import { PermissionService } from '../shared/services/permission.service';

@Component({
  selector: 'group-permission',
  templateUrl: './group-permission.component.html',
  styleUrls: ['./group-permission.component.scss'],
})
export class GroupPermissionComponent implements OnInit {
  @Output() onSelectGroupPermission = new EventEmitter<object>();
  @Output() onSelectProvince = new EventEmitter<object>();
  @Output() onSelectType = new EventEmitter<object>();
  @Output() onDeleteGroupPermission = new EventEmitter<object>();

  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  @ViewChild(CreateGroupPermissionComponent) actionModal;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  title: string;
  subTitle: string;
  modalType: string;
  //sort
  sort: string = 'desc';
  sortBy: string = 'createdAt';
  //current URL
  currentUrl: string = window.location.pathname;
  //pagination
  page: number = 1;
  pageSize: number = 10;
  //search
  searchKey: string = '';
  domainId: string = '00000000-0000-0000-0000-000000000000';
  provinces: any[] = [];
  //data
  ////group permission
  selectedGroupPermissionId: string;
  allData: GroupPermissionModel[] = [];
  actionTypeModal: string = '';
  selectedData: GroupPermissionModel;
  selectProvince: string = 'GR';
  provinceName: string = 'Chung';

  types = [
    {
      code: 0,
      name: 'Bình thường',
    },
    {
      code: 1,
      name: 'Admin',
    },
  ];
  selectedType = this.types[1];

  constructor(
    private authService: AuthService,
    private permService: PermissionService,
    private activatedRoute: ActivatedRoute,
    private toast: ToastrService,
    private translate: TranslateService
  ) {
    this.activatedRoute.queryParams.subscribe((data) => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.sort = data.sort ? data.sort : 'desc';
      this.sortBy = data.sortBy ? data.sortBy : 'createdAt';
    });
  }

  ngOnInit(): void {
    this.getList();
    this.getListProvince();
  }

  openDeleteModal(id: string) {
    this.modalType = 'delete';
    this.title = 'permission-group_perm_delete_title';
    this.subTitle = 'permission-group_perm_delete_subtitle';
    this.deleteModal.open(id);
  }

  submitDelete($event) {
    this.onDelete($event);
  }

  getList() {
    this.permService
      .GP_getListBySuperAdmin(
        this.searchKey,
        this.domainId,
        this.selectedType.code.toString()
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.allData = result.data as GroupPermissionModel[];
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
  }

  getListProvince() {
    this.permService.getListProvince().subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.provinces = result.data;

          this.provinces = [
            {
              id: '00000000-0000-0000-0000-000000000000',
              code: 'GR',
              name: 'Chung',
            },
            ...this.provinces,
          ];
          this.selectProvince = this.provinces.find((p) => p.code === 'GR');
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  handleChangeProvince($event: any) {
    this.domainId = $event.id;
    this.provinceName = $event.name;
    this.selectedData = undefined;
    this.selectedGroupPermissionId = undefined;
    this.onSelectProvince.emit($event);
    this.getList();
  }

  handleChangeType($event: any) {
    this.selectedData = undefined;
    this.selectedGroupPermissionId = undefined;
    this.onSelectType.emit($event);
    this.getList();
  }

  onSelect(data: GroupPermissionModel) {
    this.onSelectGroupPermission.emit(data);
    this.selectedData = data;
    this.selectedGroupPermissionId = data.id;
  }

  onSearch($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this.getList();
  }

  changePage($event) {
    this.page = $event as number;
    this.getList();
  }

  openCreateModal() {
    this.actionTypeModal = 'create';
    let data = {
      action: this.actionTypeModal,
      id: '',
    };
    this.actionModal.open(data);
  }

  openUpdateModal(id: string) {
    this.actionTypeModal = 'update';
    let data = {
      action: this.actionTypeModal,
      id: id,
    };
    this.actionModal.open(data);
  }

  submitAction($event) {
    let data: GroupPermissionActionModel = {
      code: $event.form.code,
      name: $event.form.name,
      domainId: $event.form.domainId,
      type: $event.form.type,
    };

    if ($event.action === 'create') {
      this.onCreate(data);
    } else if ($event.action === 'update') this.onUpdate($event.form.id, data);
  }

  onCreate(data: GroupPermissionActionModel) {
    this.permService.GP_create(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.actionModal.close();
          this.toast.success(
            this.translate.instant('permission-group_perm_create_success')
          );
          this.getList();
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  onUpdate(id, data: GroupPermissionActionModel) {
    this.permService.GP_update(id, data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.actionModal.close();
          this.toast.success(
            this.translate.instant('permission-group_perm_update_success')
          );
          this.getList();
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  onDelete(id) {
    this.permService.GP_delete(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.deleteModal.close();
          this.toast.success(
            this.translate.instant('permission-group_perm_delete_success')
          );
          this.getList();
          if (this.selectedGroupPermissionId === id)
            this.onDeleteGroupPermission.emit();
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  changeStatus(id, status: boolean) {
    this.permService.GP_changeStatus(id, status).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (status)
            this.toast.success(
              this.translate.instant('permission-group_perm_unlock_success')
            );
          else
            this.toast.success(
              this.translate.instant('permission-group_perm_lock_success')
            );
          this.getList();
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }
}
