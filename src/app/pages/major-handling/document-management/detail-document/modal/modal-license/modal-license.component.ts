import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { docDetail } from '@app/pages/major-handling/shared/models/document.model';
import { DocumentService } from '@app/pages/major-handling/shared/services/document.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { debug } from 'console';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'modal-license',
  templateUrl: './modal-license.component.html',
  styleUrls: ['./modal-license.component.scss']
})
export class ModalLicenseComponent implements OnInit {

  @ViewChild('modalLicense') modalLicense: any;



  @Input() size: string;
  isLoading: boolean=true;
  fileUpload: any;
  actionType: string;
  modalReference: NgbModalRef;
  closeResult: string;
  admstrProcedId: string;
  code: string;
  name: string;
  nameDocx: string;
  ObjClassCode: string;
  ObjClasSubCode: string;
  isDisabledSubmitImport: boolean = true;
  srcUrl: string = "http://113.161.160.168:9979/ManagementFileReport/load/62DA993E-C7E9-445E-C586-08D9558B89BA"
  @Input()
  get documentDetail(): docDetail { return this._documentDetail }
  set documentDetail(data) {
    if (data != null) {
      this.admstrProcedId = data?.admstrProced?.id;
      this.ObjClassCode = data?.admstrProced?.objClassCodeITD;
      this.ObjClasSubCode = data?.admstrProced?.objClassSubCodeITD;
      this.nameDocx = data?.admstrProced.name;
      this.code = data?.businessCode;
      this.name = data?.orgName;
    }
  }
  private _documentDetail: docDetail = null
  constructor(
    public toast: ToastrService,
    public translate: TranslateService,
    private modalService: NgbModal,
    private documentService: DocumentService,
    private authService: AuthService
  ) {
    if (!this.size) this.size = 'lg'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'create';
  }

  ngOnInit() {

  }




  clickLink() {
    this.modalReference.close();
  }

  open() {


    this.modalReference = this.modalService.open(this.modalLicense, {
      ariaLabelledBy: 'modal-basic-title',
      centered: false,
      size: this.size
    });
    this.modalReference.result.then((result) => {
      this.isDisabledSubmitImport = true;
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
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
    this.isDisabledSubmitImport = true;
    this.modalReference.close();
  }
  download() {
    // "62DA993E-C7E9-445E-C586-08D9558B89BA"
    try {
      this.documentService.downLoadLicense(this.admstrProcedId).subscribe(res => {
        var file = new File([res], 'data.docx', { type: res.type });
        const url = window.URL.createObjectURL(file);

        var link = document.createElement('a');
        link.href = url;
        link.download = this.nameDocx;

        link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));


        setTimeout(() => {
          window.URL.revokeObjectURL(url);
          link.remove();

        }, 100
        )
      });
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  upload() {
    // debugger
    const formData = new FormData();
    formData.append('file', this.fileUpload);
    formData.append('code', this.code);
    formData.append('name', this.name);
    formData.append('admstrProcedId', this.admstrProcedId);
    formData.append('objClassCode', this.ObjClassCode);
    formData.append('objClasSubCode', this.ObjClasSubCode);
    formData.append('decription', "");

    try {
      this.documentService.upLoadLicense(formData).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          // console.log(result.data)

        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  contentLoaded() {
    this.isLoading = false;
  }

  onFileSelected($event) {
    if (this.fileUpload) this.fileUpload = null;

    //get and check file
    this.fileUpload = $event.target.files[0];
    // this.fileUpload = $event.target.files.item(0);
    // console.log(this.fileUpload);
    if (this.fileUpload.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") this.isDisabledSubmitImport = false;
    else {
      this.toast.error(this.translate.instant("editor-widget-import_invalid_file"));
      this.isDisabledSubmitImport = true;
    }

    //review file name
    var fileName = this.fileUpload.name;
    var nextSibling = $event.target.nextElementSibling;
    nextSibling.innerText = fileName;

    //read excel  with file reader & xlsx
    // const reader: FileReader = new FileReader();
    // reader.readAsBinaryString(this.fileUpload);
    // reader.onload = (e: any) => {
    //   const binarystr: string = e.target.result;
    //   const wb: XLSX.WorkBook = XLSX.read(binarystr, { type: 'binary' });
    //   const wsname: string = wb.SheetNames[0];
    //   const ws: XLSX.WorkSheet = wb.Sheets[wsname];
    //   const data = XLSX.utils.sheet_to_json(ws);
    //   this.excelFileData = data;
    // };

  }
  // this.srcUrl = this.reported.getSampleByID(code);
}
