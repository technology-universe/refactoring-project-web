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
import { PermissionService } from '../../shared/services/permission.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { GroupPermissionModel } from '../../shared/models/permission.model';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { TreeNode } from 'primeng/api';
import { MainService } from '@app/core/services/main/main.service';

@Component({
  selector: 'create-menu-permission',
  templateUrl: './create-menu-permission.component.html',
  styleUrls: ['./create-menu-permission.component.scss'],
})
export class CreateMenuPermissionComponent implements OnInit {
  @Output() onClick = new EventEmitter<object>();
  @Input() size: string;
  @Input() set listMenu(value: TreeNode[]) {
    this.treeNodes = value;
    this.hideTree = true;
  }

  @ViewChild('menuPermissionModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  actionFormGroup: FormGroup;
  isCreateModal: boolean = true;
  actionType: string;
  hideTree: boolean;
  selectedNode: TreeNode;
  treeNodes: TreeNode[] = [];
  allowPermList: any = [
    { value: 0, name: 'Admin' },
    { value: 1, name: 'Bình thường' },
    { value: 2, name: 'Mặc định' },
  ];

  data: any;
  menuPermissionId: string;

  constructor(
    public authService: AuthService,
    private mainService: MainService,
    public toast: ToastrService,
    public translate: TranslateService,
    private modalService: NgbModal
  ) {
    if (!this.size) this.size = 'md'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'create';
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
    });
  }

  ngOnInit(): void {}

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

  clickLink() {
    let form = this.actionFormGroup.value;
    form.id = this.menuPermissionId;
    form.name = Basic.trimAndRemoveDoubleSpace(form.name);
    let returnData = {
      action: this.actionType,
      form: form,
    };
    this.onClick.emit(returnData);
  }

  open(data) {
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
    this.actionType = data.action;
    this.menuPermissionId = data.data?.id;
    this.checkActionType(data);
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

  close() {
    this.modalReference.close();
  }

  checkActionType(data) {
    if (this.actionType == 'create') {
      this.isCreateModal = true;
      this.actionFormGroup.reset();
    } else if (this.actionType == 'update' && this.menuPermissionId) {
      this.isCreateModal = false;

      this.actionFormGroup.patchValue({
        parent: {
          id: data.parent?.id,
          parentText: data.parent?.name,
        },
        name: data.data.name,
        path: data.data.path,
        iConUrl: data.data.iConUrl,
        seq: data.data.seq,
        allowPerm: data.data.allowPerm,
      });
    }
  }

  onNodeUnselect(event) {
    this.deleteNodeSelect();
  }

  deleteNodeSelect() {
    this.actionFormGroup.patchValue({
      parent: {
        id: '',
        parentText: '',
      },
    });
    this.hideTree = true;
    this.selectedNode = null;
  }

  onNodeSelect(event) {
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
