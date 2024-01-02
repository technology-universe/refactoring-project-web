import { Directive, TemplateRef, ViewContainerRef } from '@angular/core';
import { environment } from '@env/environment';
import { EnvironmentType } from '../enums/poc-environment-type.enum';

@Directive({
  selector: '[isPOCEnvironment]',
})
export class IsPOCEnvironmentDirective {
  private isPOCEnvironment = false;

  constructor(
    private _templateRef: TemplateRef<any>,
    private _viewContainer: ViewContainerRef
  ) {
    this.isPOCEnvironment =
      environment.ENVIRONMENT_TYPE === EnvironmentType.POC;
  }

  ngOnInit(): void {
    if (!this.isPOCEnvironment) {
      this._viewContainer.createEmbeddedView(this._templateRef);
    } else {
      this._viewContainer.clear();
    }
  }
}
