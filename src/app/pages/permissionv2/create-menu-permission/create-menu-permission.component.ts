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
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { TreeNode } from 'primeng/api';
import { MainService } from '@app/core/services/main/main.service';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';
import { ObjClassModel } from '@app/shared/models/main.model';

@Component({
  selector: 'create-menu-permission',
  templateUrl: './create-menu-permission.component.html',
  styleUrls: ['./create-menu-permission.component.scss'],
})
export class CreateMenuPermissionComponent implements OnInit {
  @Output() onClick = new EventEmitter<object>();
  @Input() size: string = 'md';
  @Input() set listMenu(value: TreeNode[]) {
    this.treeNodes = value;
    this.hideTree = true;
  }

  @ViewChild('menuPermissionModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  actionFormGroup: FormGroup;
  isCreateModal: boolean = true;
  actionType: string = 'create';
  hideTree: boolean = true;
  selectedNode: TreeNode;
  treeNodes: TreeNode[] = [];
  allowPermList: any = [
    { value: 0, name: 'Admin' },
    { value: 1, name: 'Bình thường' },
    { value: 2, name: 'Mặc định' },
  ];

  data: any;
  menuPermissionId: string;
  menuPermissionName: string;

  objClasses: ObjClassModel[] = [];
  filteredObjClasses: ObjClassModel[] = [];
  isDropdownOpen: boolean = false;
  searchText: string = '';

  currentPage: number = 1;
  itemsPerPage: number = 5;
  totalPages: number = 1;
  paginatedObjClasses: ObjClassModel[] = [];

  constructor(
    public authService: AuthService,
    private mainService: MainService,
    public toast: ToastrService,
    public translate: TranslateService,
    private modalService: NgbModal,
    private userPermService: UserPermissionService
  ) {
    this.actionFormGroup = new FormGroup({
      parent: new FormGroup({
        id: new FormControl('', []),
        parentText: new FormControl('', []),
      }),
      name: new FormControl('', [Validators.required, Validator.TextValidator]),
      path: new FormControl('', [Validators.required]),
      iConUrl: new FormControl('', []),
      seq: new FormControl('', [
        Validators.required,
        Validator.NumberValidator,
      ]),
      allowPerm: new FormControl('', [
        Validators.required,
        Validator.NumberValidator,
      ]),
      objClassText: new FormControl('', []),
      objClassIds: new FormControl([], []),
    });
  }

  ngOnInit(): void {
    this.getObjClass();
  }

  get id() {
    return this.actionFormGroup.get('parent.id');
  }
  get parentText() {
    return this.actionFormGroup.get('parent.parentText');
  }
  get name() {
    return this.actionFormGroup.get('name');
  }
  get path() {
    return this.actionFormGroup.get('path');
  }
  get iConUrl() {
    return this.actionFormGroup.get('iConUrl');
  }
  get seq() {
    return this.actionFormGroup.get('seq');
  }
  get allowPerm() {
    return this.actionFormGroup.get('allowPerm');
  }
  get objClassText() {
    return this.actionFormGroup.get('objClassText');
  }
  get objClassIds() {
    return this.actionFormGroup.get('objClassIds');
  }

  getObjClass(): void {
    this.userPermService.getObjClassByCode('', '').subscribe(
      (rs: ApiReturnModel) => {
        if (rs.code === 0) {
          this.objClasses = (rs.data as ObjClassModel[]).map((obj: any) => ({
            ...obj,
            selected: false,
          }));
          this.filteredObjClasses = [...this.objClasses];
          this.updatePagination();
          this.updateObjClassText();
        } else {
          if (!this.authService.checkInvalidResponse(rs)) {
            this.toast.error(rs.message);
          }
        }
      },
      (error: any) => {
        this.toast.error(error.message);
      }
    );
  }

  getMenuObjClasses(menuId: string): void {
    this.userPermService.getObjClassByMenuId(menuId).subscribe(
      (rs: ApiReturnModel) => {
        if (rs.code === 0) {
          const selectedObjClasses = rs.data as ObjClassModel[];
          this.objClasses.forEach((obj: any) => {
            obj.selected = selectedObjClasses.some(selected => selected.id === obj.id);
          });
          this.objClasses = [
            ...this.objClasses.filter((obj: any) => obj.selected),
            ...this.objClasses.filter((obj: any) => !obj.selected),
          ];
          this.filteredObjClasses = [...this.objClasses];
          const selectedIds = selectedObjClasses.map((obj: any) => obj.id);
          this.actionFormGroup.patchValue({
            objClassIds: selectedIds,
          });
          this.updatePagination();
          this.updateObjClassText();
        } else {
          this.toast.error(rs.message);
        }
      },
      (error: any) => {
        this.toast.error(error.message);
      }
    );
  }

  filterObjClasses(event: any): void {
    const searchTerm = event.target.value.toLowerCase();
    this.searchText = event.target.value;
    this.filteredObjClasses = this.objClasses.filter((obj: any) =>
      obj.name.toLowerCase().includes(searchTerm)
    );
    this.currentPage = 1;
    this.updatePagination();
  }

  onCheckboxChange(selectedObj: any): void {
    selectedObj.selected = !selectedObj.selected;
    this.objClasses = [
      ...this.objClasses.filter((obj: any) => obj.selected),
      ...this.objClasses.filter((obj: any) => !obj.selected),
    ];
    this.filteredObjClasses = [
      ...this.filteredObjClasses.filter((obj: any) => obj.selected),
      ...this.filteredObjClasses.filter((obj: any) => !obj.selected),
    ];
    const selectedIds = this.objClasses
      .filter((obj: any) => obj.selected)
      .map((obj: any) => obj.id);
    this.actionFormGroup.patchValue({
      objClassIds: selectedIds,
    });
    this.updateObjClassText();
    this.updatePagination();

    if (selectedObj.selected) {
      const data = {
        Menu: {
          id: this.menuPermissionId,
        },
        ObjClass: {
          id: selectedObj.id,
          code: selectedObj.code,
          name: selectedObj.name,
        },
      };
      this.updateMenuObjClass(data);
    } else {
      const data = {
        menuId: this.menuPermissionId,
        objClassId: selectedObj.id,
      };
      this.deleteMenuObjClass(data);
    }
  }

  private updateObjClassText(): void {
    const selectedCount = this.objClasses.filter((obj: any) => obj.selected).length;
    this.actionFormGroup.patchValue({
      objClassText: selectedCount > 0 
        ? this.translate.instant('selectedObjects', { count: selectedCount })
        : '',
    });
  }

  updateMenuObjClass(data: any): void {
    this.userPermService.updateMenuObjClass(data).subscribe(
      (rs: ApiReturnModel) => {
        if (rs.code === 0) {
          this.toast.success(this.translate.instant('Cấu hình lớp dữ liệu thuộc menu thành công'));
        } else {
          this.toast.error(rs.message);
        }
      },
      (error: any) => {
        this.toast.error(error.message);
      }
    );
  }

  deleteMenuObjClass(data: any): void {
    this.userPermService.deleteMenuObjClass(data).subscribe(
      (rs: any) => {
        if (rs.code === 0) {
        } else {
          this.toast.error(rs.message);
        }
      },
      (error: any) => {
        this.toast.error(error.message);
      }
    );
  }

  toggleDropdown(): void {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  clickLink(): void {
    if (this.actionFormGroup.invalid) {
      this.actionFormGroup.markAllAsTouched();
      return;
    }

    let form = this.actionFormGroup.value;
    form.name = Basic.trimAndRemoveDoubleSpace(form.name);
    const returnData = {
      action: this.actionType,
      form: {
        id: this.menuPermissionId,
        parentId: form.parent.id,
        name: form.name,
        path: form.path,
        iConUrl: form.iConUrl,
        seq: form.seq,
        allowPerm: form.allowPerm,
        objClassIds: form.objClassIds,
      },
    };
    this.onClick.emit(returnData);
    this.modalReference.close();
  }

  open(data: any): void {
    this.actionType = data.action;
    this.menuPermissionId = data.data?.id;
    this.menuPermissionName = data.data?.name;
    this.checkActionType(data);
    this.currentPage = 1;
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title',
      centered: false,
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

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }

  close(): void {
    this.modalReference.close();
  }

  checkActionType(data: any): void {
    if (this.actionType === 'create') {
      this.isCreateModal = true;
      this.actionFormGroup.reset();
      this.objClasses.forEach((obj: any) => (obj.selected = false));
      this.filteredObjClasses = [...this.objClasses];
      this.searchText = '';
      this.currentPage = 1;
      this.updatePagination();
      this.updateObjClassText();
    } else if (this.actionType === 'update' && this.menuPermissionId) {
      this.isCreateModal = false;
      this.actionFormGroup.patchValue({
        parent: {
          id: data.parent?.id || '',
          parentText: data.parent?.name || '',
        },
        name: data.data.name || '',
        path: data.data.path || '',
        iConUrl: data.data.iConUrl || '',
        seq: data.data.seq || '',
        allowPerm: data.data.allowPerm || '',
        objClassIds: [],
      });
      this.getMenuObjClasses(this.menuPermissionId);
    }
  }

  onNodeUnselect(event: any): void {
    this.deleteNodeSelect();
  }

  deleteNodeSelect(): void {
    this.actionFormGroup.patchValue({
      parent: {
        id: '',
        parentText: '',
      },
    });
    this.hideTree = true;
    this.selectedNode = null;
  }

  onNodeSelect(event: any): void {
    this.actionFormGroup.patchValue({
      parent: {
        id: event.node.data.id,
        parentText: event.node.data.name,
      },
    });
    this.hideTree = true;
    this.selectedNode = null;
  }

  updatePagination(): void {
    this.totalPages = Math.max(1, Math.ceil(this.filteredObjClasses.length / this.itemsPerPage));
    this.currentPage = Math.min(this.currentPage, this.totalPages);
    if (this.filteredObjClasses.length === 0) {
      this.currentPage = 1; 
    }
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.paginatedObjClasses = this.filteredObjClasses.slice(startIndex, endIndex);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePagination();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePagination();
    }
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePagination();
    }
  }

  get visiblePageNumbers(): { page: number | string, isEllipsis: boolean }[] {
    const maxPagesToShow = 5; 
    const pages: { page: number | string, isEllipsis: boolean }[] = [];

    let startPage = Math.max(1, this.currentPage - 2);
    let endPage = Math.min(this.totalPages, this.currentPage + 2);

    if (endPage - startPage + 1 < maxPagesToShow && this.totalPages > maxPagesToShow) {
      if (startPage === 1) {
        endPage = Math.min(this.totalPages, startPage + maxPagesToShow - 1);
      } else if (endPage === this.totalPages) {
        startPage = Math.max(1, endPage - maxPagesToShow + 1);
      }
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push({ page: i, isEllipsis: false });
    }

    return pages;
  }
}