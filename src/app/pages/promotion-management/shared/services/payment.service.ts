import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BusiProcConstant } from '@app/core/constant/api-main/BusiProcConstant';
import { environment } from '@env/environment';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  constructor(private http: HttpClient, public translate: TranslateService) { }

  systemApiUrl = environment.SYSTEM_API_URL;
  mainApiUrl = environment.MAIN_API_URL;
  reportAPI = environment.REPORT_API_URL;
  pbApiUrl = environment.PB_API_URL;

  createPayment(data) {
    const url = this.pbApiUrl.concat(BusiProcConstant.POST_PAYMENT);
    return this.http.post(url, data);
  }

  updatePayment(id, data) {
    const url = this.pbApiUrl.concat(BusiProcConstant.PUT_PAYMENT).replace("{id}", id);
    return this.http.put(url, data);
  }

  submitPayment(data) {
    const url = this.pbApiUrl.concat(BusiProcConstant.POST_PAYMENT_SUBMIT);
    return this.http.post(url, data);
  }

  getPaymentResult(documentId: string) {
    var url = this.pbApiUrl.concat(BusiProcConstant.GET_PAYMENT_RESULT)
      .replace("{id}", "" + documentId)
    return this.http.get(url);
  }

  getAllPayment() {
    var url = this.pbApiUrl.concat(BusiProcConstant.GET_ALL_PAYMENT)
    return this.http.get(url);
  }

  syncPayment(data) {
    const url = this.pbApiUrl.concat(BusiProcConstant.POST_PAYMENT_SYNC);
    return this.http.post(url, data);
  }

}
