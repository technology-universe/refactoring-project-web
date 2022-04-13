import { Component, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { ApiReturnModel } from "@shared/models/global.model";
import { AuthService } from "@app/core/services/auth/auth.service";
import { ToastrService } from "ngx-toastr";
import { TranslateService } from "@ngx-translate/core";
import { BasicService } from "@core/services/basic/basic.service";
import { MainService } from "@core/services/main/main.service";
import { ObjectFieldModel, BaseEntModel } from "@app/shared/models/main.model";
import { Basic } from "@core/lib/basic";
import { BPCertModel } from "@app/pages/major-handling/shared/models/certificate.model";
import { CertificateService } from "@app/pages/major-handling/shared/services/certificate.service";
// import { BPCertModel } from '../../shared/models/certificate.model';
// import { CertificateService } from '../../shared/services/certificate.service';

@Component({
  selector: "app-detail",
  templateUrl: "./detail.component.html",
  styleUrls: ["./detail.component.scss"],
})
export class DetailComponent implements OnInit {
  code: string = "PBCertificate";
  subCode: string = "";
  objFields: ObjectFieldModel[] = [];
  dataId: string = "";
  showingData: BPCertModel = new BPCertModel();
  basicFields: string[] = [
    "CertType",
    "CertNumber",
    "CertAuthority",
    "CertIssuedDate",
    "CertExpDate",
    "ActType",
    "Active",
    "Status",
  ];
  entFields: string[] = [
    "BusinessCode",
    "Name",
    "AbbrName",
    "Address",
    "PhoneNumber",
    "Email",
    "LegalRep",
  ];

  constructor(
    private mainService: MainService,
    private authService: AuthService,
    private routerService: Router,
    private activatedRoute: ActivatedRoute,
    public toast: ToastrService,
    public basicService: BasicService,
    public translate: TranslateService,
    private certService: CertificateService
  ) {
    this.activatedRoute.params.subscribe((params) => {
      this.dataId = params.id;
    });
  }

  ngOnInit(): void {
    this.loadData(this.dataId);
  }

  loadData(id: string) {
    let rs = {"code":0,"message":"Thành công","data":{"businessCode":"2354","name":"Võ Thị Thơi - HKD Ẩm thực Hương Việt 2","address":"Số 89-91, đường 30 tháng 4, tổ 9 khu 6, phường Phú Hòa, thành phố Thủ Dầu Một, tỉnh Bình Dương","district":{"code":"718","name":"Thành phố Thủ Dầu Một","id":"8eff45e7-b712-4f55-ba0d-08d951a37771"},"ward":{"code":"25750","name":"Phường Phú Hòa","id":"57a7350e-b2d0-4f4d-c1b1-08d951a9ee2d"},"certType":{"code":"GCNDDK","name":"Giấy chứng nhận đủ điều kiện","objClass":"PBCertType","id":"f72bf01a-533a-4f34-aec2-68577e47d280"},"certNumber":"15/GP-PKT","certAuthority":"Sở Công thương","certIssuedDate":"2017-01-12","certExpDate":"2017-01-12","active":{"code":"1","name":"Đang kích hoạt","objClass":"BaseActive","styleUI":"{\"textColor\":\"#ffffff\",\"backgroundColor\":\"#25be3a\"}"},"status":{"code":"1","name":"Còn hạn","objClass":"PBCertificate"},"statusUpdAt":"2022-01-18 14:17:24","createdAt":"2022-01-18 14:17:24","updatedAt":"2022-01-18 14:17:24","id":"a09fbd0c-1219-4cc8-92d8-04fafb3b0060"}}
    let result = rs as ApiReturnModel;
    if (result.code == 0) {
      this.showingData = result.data;
      this.loadObjFields();
    } else {
      if (!this.authService.checkInvalidResponse(result))
        this.toast.error(result.message);
    }
    
    // this.certService.readPBCert(id).subscribe(
    //   (rs) => {
    //     let result = rs as ApiReturnModel;
    //     if (result.code == 0) {
    //       this.showingData = result.data;
    //       this.loadObjFields();
    //     } else {
    //       if (!this.authService.checkInvalidResponse(result))
    //         this.toast.error(result.message);
    //     }
    //   },
    //   (error) => {
    //     this.toast.error(error.message);
    //   }
    // );
  }

  loadObjFields() {
    let rs = {"code":0,"message":"Thành công","data":[{"code":"Id","name":"Id giấy chứng nhận/giấy phép","nameEn":"Id","dataType":"string","allowShare":1,"objClassCode":"PBCertificate","codeOnDb":"Id","seqNum":1,"required":2,"allowStatistic":2,"id":"bdf9d45d-de80-4ff3-a264-2819ed202d3e"},{"code":"BusinessCode","name":"Mã doanh nghiệp","nameEn":"BusinessCode","dataType":"string","allowShare":1,"objClassCode":"PBCertificate","componentUI":"InputText","codeOnDb":"BusinessCode","seqNum":2,"required":3,"allowStatistic":2,"id":"9128c477-3a0a-43db-af86-ed8d4838a255"},{"code":"Name","name":"Tên doanh nghiệp","nameEn":"Name","dataType":"string","allowShare":1,"objClassCode":"PBCertificate","componentUI":"TextView","codeOnDb":"Name","seqNum":3,"required":2,"allowStatistic":2,"id":"7d138b2f-8bb6-4b90-bb3a-91dd8920e8de"},{"code":"AbbrName","name":"Tên viết tắt","nameEn":"AbbrName","dataType":"string","allowShare":1,"objClassCode":"PBCertificate","componentUI":"TextView","codeOnDb":"AbbrName","seqNum":4,"required":2,"allowStatistic":2,"id":"5e4d87cb-7f5a-4c5b-9481-91f86ece0a1f"},{"code":"Address","name":"Địa chỉ","nameEn":"Address","dataType":"string","allowShare":1,"objClassCode":"PBCertificate","componentUI":"TextView","codeOnDb":"Address","seqNum":5,"required":2,"allowStatistic":2,"id":"f95a4f75-0df5-48ee-922e-f7ba434f4105"},{"code":"District","name":"Huyện/thị xã/thành phố","nameEn":"District","dataType":"District","allowShare":1,"objClassCode":"PBCertificate","componentUI":"TextView","codeOnDb":"District","seqNum":7,"required":2,"allowStatistic":1,"id":"743a042d-cd59-46af-b940-48d6ff72dfe4"},{"code":"Ward","name":"Phường/xã/thị trấn","nameEn":"Ward","dataType":"Ward","allowShare":1,"objClassCode":"PBCertificate","componentUI":"TextView","codeOnDb":"Ward","seqNum":9,"required":2,"allowStatistic":2,"id":"995319ef-4784-48e6-a06c-d1fec0661972"},{"code":"PhoneNumber","name":"Số điện thoại liên hệ","nameEn":"PhoneNumber","dataType":"string","allowShare":1,"objClassCode":"PBCertificate","componentUI":"TextView","codeOnDb":"PhoneNumber","seqNum":10,"required":2,"allowStatistic":2,"id":"16986fff-aba9-4748-a27b-ffb5d0cc6d2c"},{"code":"Email","name":"Địa chỉ Email liên hệ","nameEn":"Email","dataType":"string","allowShare":1,"objClassCode":"PBCertificate","componentUI":"TextView","codeOnDb":"Email","seqNum":11,"required":2,"allowStatistic":2,"id":"36757b19-31a7-47d5-acf8-d2a2e05808f7"},{"code":"LegalRep","name":"Người đại diện theo pháp luật","nameEn":"LegalRep","dataType":"string","allowShare":1,"objClassCode":"PBCertificate","componentUI":"TextView","codeOnDb":"LegalRep","seqNum":12,"required":2,"allowStatistic":2,"id":"722b91e4-0bc8-4793-9add-9305279bf1de"},{"code":"CertType","name":"Loại giấy chứng nhận/giấy phép","nameEn":"CertType","dataType":"ObjType","allowShare":1,"objClassCode":"PBCertificate","apiURL":"{MainApiURL}/ObjType/byObjClass/PBCertType","componentUI":"Combobox(SingleChoice)","codeOnDb":"CertType","seqNum":14,"required":3,"allowStatistic":1,"id":"18ee2a5f-5e9d-44bc-b8d1-88a5045c7cff"},{"code":"CertNumber","name":"Số giấy chứng/giấy phép","nameEn":"CertNumber","dataType":"string","allowShare":1,"objClassCode":"PBCertificate","componentUI":"InputText","codeOnDb":"CertNumber","seqNum":15,"required":3,"allowStatistic":2,"id":"bb9cdb45-63fd-4061-8a93-00daf48b9437"},{"code":"CertAuthority","name":"Cơ quan ban hành giấy chứng nhận/giấy phép","nameEn":"CertAuthority","dataType":"string","allowShare":1,"objClassCode":"PBCertificate","componentUI":"InputText","codeOnDb":"CertAuthority","seqNum":16,"required":0,"allowStatistic":2,"id":"ecd503fa-b520-40cf-81f4-2f46167a9131"},{"code":"CertIssuedDate","name":"Ngày ban hành giấy chứng nhận/giấy phép","nameEn":"CertIssuedDate","dataType":"Date","allowShare":1,"objClassCode":"PBCertificate","componentUI":"Calendar(Date)","codeOnDb":"CertIssuedDate","seqNum":17,"required":0,"allowStatistic":2,"id":"a15fc44f-ac2c-4808-afab-b016bd3dd339"},{"code":"CertExpDate","name":"Ngày hết hạn giấy chứng nhận/giấy phép","nameEn":"CertExpDate","dataType":"Date","allowShare":1,"objClassCode":"PBCertificate","componentUI":"Calendar(Date)","codeOnDb":"CertExpDate","seqNum":18,"required":0,"allowStatistic":2,"id":"1d28499a-3659-4b6c-9d58-68d081d726aa"},{"code":"ActType","name":"Loại cấp phép","nameEn":"ActType","dataType":"ObjType","allowShare":1,"objClassCode":"PBCertificate","apiURL":"{MainApiURL}/ObjType/byObjClass/PBActType","componentUI":"Combobox(SingleChoice)","codeOnDb":"ActType","seqNum":20,"required":3,"allowStatistic":1,"id":"b6cc4610-c0f1-431b-b0ab-8cecb0926cda"},{"code":"Active","name":"Tình trạng kích hoạt","nameEn":"Active","dataType":"BaseStatus","allowShare":1,"objClassCode":"PBCertificate","apiURL":"{SystemApiURL}/SysStatus/byObjClass/BaseActive","componentUI":"Combobox(SingleChoice)","codeOnDb":"Active","seqNum":22,"required":3,"allowStatistic":0,"id":"f48bd835-d74f-41a4-a6de-c3d69ae74d64"},{"code":"CreatedAt","name":"Thời điểm tạo","nameEn":"CreatedAt","dataType":"DateTime","allowShare":1,"objClassCode":"PBCertificate","componentUI":"TextView","codeOnDb":"CreatedAt","seqNum":23,"required":2,"allowStatistic":2,"id":"22e2bbc0-64fe-445a-b23c-6a07ec9c046a"},{"code":"UpdatedAt","name":"Thời điểm cập nhật","nameEn":"UpdatedAt","dataType":"DateTime","allowShare":1,"objClassCode":"PBCertificate","componentUI":"TextView","codeOnDb":"UpdatedAt","seqNum":24,"required":2,"allowStatistic":2,"id":"1cddcc0a-182c-403c-afe6-ea47a8aca312"},{"code":"Status","name":"Trạng thái","nameEn":"Status","dataType":"BaseStatus","allowShare":1,"objClassCode":"PBCertificate","apiURL":"{SystemApiURL}/SysStatus/byObjClass/PBCertificate","componentUI":"Combobox(SingleChoice)","codeOnDb":"Status","seqNum":26,"required":3,"allowStatistic":1,"id":"dbef63c6-0c35-488a-8164-c074bd23280a"},{"code":"StatusUpdAt","name":"Thời điểm trạng thái","nameEn":"StatusUpdAt","dataType":"DateTime","allowShare":1,"objClassCode":"PBCertificate","componentUI":"TextView","codeOnDb":"StatusUpdAt","seqNum":27,"required":2,"allowStatistic":2,"id":"1e89adc6-3e1b-4600-a6f3-49d8e0ff03fb"}]}
    let result = rs as ApiReturnModel;
    if (result.code == 0) {
      this.objFields = result.data;
      this.setValue();
    } else {
      if (!this.authService.checkInvalidResponse(result))
        this.toast.error(result.message);
    }

    // this.mainService.getListObjFields(this.code, this.subCode, "").subscribe(
    //   (rs) => {
    //     let result = rs as ApiReturnModel;
    //     if (result.code == 0) {
    //       this.objFields = result.data;
    //       this.setValue();
    //     } else {
    //       if (!this.authService.checkInvalidResponse(result))
    //         this.toast.error(result.message);
    //     }
    //   },
    //   (error) => {
    //     this.toast.error(error.message);
    //   }
    // );
  }

  setValue() {
    for (let item of this.objFields) {
      for (const [key, value] of Object.entries(this.showingData)) {
        if (item.code.toLowerCase() === key.toLowerCase()) item.value = value;
      }
    }
  }

  renderTableNameByCode(code: string) {
    let objField = new ObjectFieldModel();
    for (let field of this.objFields) {
      if (field.code.toLowerCase() === code.toLowerCase()) {
        objField = field;
        break;
      }
    }
    if (objField.name) return objField.name;
    else return code;
  }

  checkToShow(type: string, field: string) {
    if (type == "ent") {
      if (this.entFields.includes(field)) return true;
      else return false;
    }
    if (type == "basic") {
      if (this.basicFields.includes(field)) return true;
      else return false;
    }
  }

  back() {
    this.basicService.backToPreviousPage(`major-handling/certificate`);
  }

  formatDateTime(date: string) {
    return Basic.formatDateTime(date);
  }
}
