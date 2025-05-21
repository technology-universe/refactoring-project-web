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
  @Input() size: string = 'md'; // Default size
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
  searchText: string = ''; // Biến cho ô tìm kiếm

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

  // Getters for form controls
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

  // Lấy danh sách objClass
  getObjClass(): void {
    this.userPermService.getObjClassByCode('', '').subscribe(
      (rs: ApiReturnModel) => {
        if (rs.code === 0) {
          this.objClasses = (rs.data as ObjClassModel[]).map((obj: any) => ({
            ...obj,
            selected: false,
          }));
          this.filteredObjClasses = [...this.objClasses];
          this.updateObjClassText(); // Cập nhật ô text ban đầu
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

  // Lấy danh sách objClass đã gán cho menu
  getMenuObjClasses(menuId: string): void {
    this.userPermService.getObjClassByMenuId(menuId).subscribe(
      (rs: ApiReturnModel) => {
        if (rs.code === 0) {
          const selectedObjClasses = rs.data as ObjClassModel[];
          this.objClasses.forEach((obj: any) => {
            obj.selected = selectedObjClasses.some(selected => selected.id === obj.id);
          });
          // Sắp xếp để đưa các objClass được chọn lên đầu
          this.objClasses = [
            ...this.objClasses.filter((obj: any) => obj.selected),
            ...this.objClasses.filter((obj: any) => !obj.selected),
          ];
          this.filteredObjClasses = [...this.objClasses];
          // Cập nhật danh sách ID và ô text
          const selectedIds = selectedObjClasses.map((obj: any) => obj.id);
          this.actionFormGroup.patchValue({
            objClassIds: selectedIds,
          });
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

  // Lọc danh sách objClass khi tìm kiếm
  filterObjClasses(event: any): void {
    const searchTerm = event.target.value.toLowerCase();
    this.searchText = event.target.value;
    this.filteredObjClasses = this.objClasses.filter((obj: any) =>
      obj.name.toLowerCase().includes(searchTerm)
    );
    this.isDropdownOpen = true;
  }

  // Xử lý chọn checkbox
  onCheckboxChange(selectedObj: any): void {
    // Cập nhật trạng thái selected
    selectedObj.selected = !selectedObj.selected;

    // Cập nhật danh sách objClasses và filteredObjClasses
    this.objClasses = [
      ...this.objClasses.filter((obj: any) => obj.selected),
      ...this.objClasses.filter((obj: any) => !obj.selected),
    ];
    this.filteredObjClasses = [
      ...this.filteredObjClasses.filter((obj: any) => obj.selected),
      ...this.filteredObjClasses.filter((obj: any) => !obj.selected),
    ];

    // Cập nhật danh sách ID vào form
    const selectedIds = this.objClasses
      .filter((obj: any) => obj.selected)
      .map((obj: any) => obj.id);
    this.actionFormGroup.patchValue({
      objClassIds: selectedIds,
    });

    // Cập nhật ô text với số lượng được chọn
    this.updateObjClassText();

    // Gọi API tương ứng
    if (selectedObj.selected) {
      // Gọi API update khi chọn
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
      // Gọi API delete khi bỏ chọn
      const data = {
        menuId: this.menuPermissionId,
        objClassId: selectedObj.id,
      };
      this.deleteMenuObjClass(data);
    }
  }

  // Cập nhật ô text với số lượng objClass được chọn
  private updateObjClassText(): void {
    const selectedCount = this.objClasses.filter((obj: any) => obj.selected).length;
    this.actionFormGroup.patchValue({
      objClassText: selectedCount > 0 
        ? this.translate.instant('selectedObjects', { count: selectedCount })
        : '',
    });
  }

  // Hàm cập nhật objClass được chọn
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

  // Hàm xóa objClass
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

  // Toggle dropdown
  toggleDropdown(): void {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  // Xử lý submit form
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

  // Mở modal
  open(data: any): void {
    this.actionType = data.action;
    this.menuPermissionId = data.data?.id;
    this.menuPermissionName = data.data?.name;
    this.checkActionType(data);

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

  // Xử lý lý do đóng modal
  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }

  // Đóng modal
  close(): void {
    this.modalReference.close();
  }

  // Xử lý loại hành động (create/update)
  checkActionType(data: any): void {
    if (this.actionType === 'create') {
      this.isCreateModal = true;
      this.actionFormGroup.reset();
      this.objClasses.forEach((obj: any) => (obj.selected = false));
      this.filteredObjClasses = [...this.objClasses];
      this.searchText = '';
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
      // Tải danh sách objClasses đã gán cho menu
      this.getMenuObjClasses(this.menuPermissionId);
    }
  }

  // Xử lý bỏ chọn node trong tree
  onNodeUnselect(event: any): void {
    this.deleteNodeSelect();
  }

  // Xóa node đã chọn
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

  // Xử lý chọn node trong tree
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
}