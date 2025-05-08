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
import { GroupPermissionModel } from '../shared/models/permission.model';
import { PermissionService } from '../shared/services/permission.service';

@Component({
  selector: 'create-group-permission',
  templateUrl: './create-group-permission.component.html',
  styleUrls: ['./create-group-permission.component.scss'],
})
export class CreateGroupPermissionComponent implements OnInit {
  @Output() onClick = new EventEmitter<object>();
  @Input() size: string;
  @Input() domainId: string;
  @Input() provinceName: string;

  @ViewChild('groupPermissionModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  actionFormGroup: FormGroup;
  isCreateModal: boolean = true;
  actionType: string;
  types: any;
  typeCode: number;

  groupPermissionId: string;
  groupPermissionData: GroupPermissionModel = this.permService.GP_sampleData;

  constructor(
    public authService: AuthService,
    private permService: PermissionService,
    public toast: ToastrService,
    public translate: TranslateService,
    private modalService: NgbModal
  ) {
    if (!this.size) this.size = 'md'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'create';
    this.actionFormGroup = new FormGroup({
      name: new FormControl('', [Validators.required, Validator.TextValidator]),
      code: new FormControl('', [
        Validators.required,
        Validator.CodeValidator,
        Validators.minLength(2),
        Validators.maxLength(30),
      ]),
      type: new FormControl(null, [Validators.required]),
    });
  }

  ngOnInit(): void {
    this.types = [
      {
        code: 0,
        name: 'Bình thường',
      },
      {
        code: 1,
        name: 'Admin',
      },
    ];
  }

  get name() {
    return this.actionFormGroup.get('name');
  }
  get code() {
    return this.actionFormGroup.get('code');
  }

  clickLink() {
    let form = this.actionFormGroup.value;
    form.id = this.groupPermissionId;
    form.name = Basic.trimAndRemoveDoubleSpace(form.name);
    form.domainId = this.domainId;
    form.type = this.typeCode;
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
    this.groupPermissionId = data.id;
    this.checkActionType();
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

  checkActionType() {
    if (this.actionType == 'create') {
      this.isCreateModal = true;
      this.actionFormGroup.reset();
    } else if (this.actionType == 'update' && this.groupPermissionId) {
      this.isCreateModal = false;
      this.permService.GP_detail(this.groupPermissionId).subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.groupPermissionData = result.data as GroupPermissionModel;
            this.actionFormGroup.setValue({
              name: this.groupPermissionData.name,
              code: this.groupPermissionData.code,
              type: this.types.find(
                (type) => type.code === this.groupPermissionData.type
              ),
            });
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

  forceUppercaseConditionally(formControlName, event) {
    this.actionFormGroup
      .get(formControlName)
      .setValue(event.target.value.toUpperCase());
  }
  onChangeType(event: any) {
    const selectedType = event.value;
    const selectedCode = selectedType?.code;
    this.typeCode = selectedCode;
  }
}
