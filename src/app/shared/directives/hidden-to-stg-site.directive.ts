import { Directive, TemplateRef, ViewContainerRef } from '@angular/core';
import { environment } from '@env/environment';
import { ProvinceCode } from '../enums/province-code.enum';

@Directive({
  selector: '[hiddenToSTGSite]',
})
export class HiddenToSTGSiteDirective {
  private isSTGSite = false;

  constructor(
    private _templateRef: TemplateRef<any>,
    private _viewContainer: ViewContainerRef
  ) {
    this.isSTGSite = environment.PROVINCE_CODE === ProvinceCode.STG;
  }

  ngOnInit(): void {
    if (!this.isSTGSite) {
      this._viewContainer.createEmbeddedView(this._templateRef);
    } else {
      this._viewContainer.clear();
    }
  }
}
