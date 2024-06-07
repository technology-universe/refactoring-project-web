import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { AutoFormRegex } from '@app/core/lib/auto-form-regex';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { LetterService } from '@app/core/services/letter/letter.service';
import { ModalSize } from '@app/shared/enums/modal-size.enum';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {

   //#region Input, Output

   @ViewChild('actionLinkTableMngModal') modal: any;

   @Input() centerPage: boolean;
   @Input() size: string = ModalSize.LG;

   @Output() onActionSuccess = new EventEmitter<object>();

   //#endregion

   //#region Constant

   //#endregion

   //#region Variable

   scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
   closeResult: string;
   modalReference: NgbModalRef;

   actionType: string = 'create';
   isCreateModal: boolean = true;
   updateDataId: string = '';
   showingData: any;
   _returnData: object = {};
   objFields: any[] = [];

   //#endregion

   //#region Constructor

   constructor(
     private _modalService: NgbModal,
     private _toastrService: ToastrService,
     private _translateService: TranslateService,
     private _authService: AuthService,
     private _letterService: LetterService
   ) {}

   //#endregion

   //#region Lifecycle Hook

   ngOnInit(): void {
     if (!this.centerPage) this.centerPage = false;
   }

   //#endregion

   //#region Event

   handleSubmit($event) {
     let requirementData = AutoFormProcess.checkDataRequirement(
       this._returnData
     );
     if (requirementData.isValid) {
       let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
       if (this.isCreateModal) {
         this._create(data);
       } else {
         this._update(this.updateDataId, data);
       }
     } else {
       let fields = requirementData.invalidFields.join(', ');
       this._toastrService.error(
         this._translateService
           .instant('popup-editor-error_required')
           .replace('{fields}', fields)
       );
     }
   }

   handleClose($event) {
     this.close();
   }

   handleFormChange($event) {
     this._returnData = $event;
   }

   //#endregion

   //#region Data

   private _create(data) {
     this._letterService.createLetterApplicant(data).subscribe(
       (rs) => {
         const result = rs as ApiReturnModel;
         if (result.code == 0) {
           this._toastrService.success(
             this._translateService.instant('global_create_success')
           );
           this.onActionSuccess.emit();
         } else {
           if (!this._authService.checkInvalidResponse(result))
             this._toastrService.error(result.message);
         }
       },
       (error) => {
         this._toastrService.error(error.message);
       },
       () => {
         this.close();
       }
     );
   }

   private _update(id: string, data) {
    this._letterService.updateLetterApplicant(id, data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant('global_update_success')
          );
          this.onActionSuccess.emit();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      },
      () => {
        this.close();
      }
    );
  }

   //#endregion

   //#region Method

   open(objFields, actionData: any, actionType: string) {
     //reset data
     this.objFields = objFields;
     this.showingData = actionData;
     this.actionType = actionType;
     this.checkActionType(this.actionType);
   }

   checkActionType(actionType: string) {
     if (actionType == 'create') {
       this.isCreateModal = true;
       this.showingData = null;
     }

     if (actionType == 'update') {
       this.isCreateModal = false;
       if (this.showingData) this.updateDataId = this.showingData.id;
     }
     this.filterNotInputFields();
     this.openModal();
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

   filterNotInputFields() {
     this._returnData = AutoFormProcess.FormatToShowing(
       this.showingData,
       this.isCreateModal,
       this.filterObjFields(),
       []
     );
   }

   checkFirstInputKey(key: string) {
     return AutoFormProcess.checkFirstInputKey(key, this._returnData);
   }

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

//    filterObjFields() {
//     return Basic.filterObjFields(
//       this.objFields,
//       this.isCreateModal
//         ? ObjectFieldShowType.Create
//         : ObjectFieldShowType.Update
//     );
//   }

   filterObjFields() {
    var desiredFields = ['Fullname', 'Address', 'Organization', 'Phonenumber', 'CitizenCardId'];
    return Basic.filterObjFields(this.objFields, desiredFields);
  }

   //#endregion
 }

