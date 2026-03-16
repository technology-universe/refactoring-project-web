import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PerfectScrollbarModule } from 'ngx-perfect-scrollbar';
import { PERFECT_SCROLLBAR_CONFIG } from 'ngx-perfect-scrollbar';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { AutofocusDirective } from './directives/autofocus.directive';
import { NotificationCenterComponent } from './notification-center/notification-center.component';
import { PickListModule } from 'primeng/picklist';
import { ReplacePipe } from '@app/shared/pipes/replace.pipe';
import { LoaderComponent } from './loader/loader.component';
import { NgxSpinnerModule } from 'ngx-spinner';
import { CustomTranslatePipe } from './pipes/translate.pipe';
import { IsPOCEnvironmentDirective } from './directives/is-poc-environment.directive';
import { RemoveGuidFieldPipe } from './pipes/remove-guid-field.pipe';
import { PageFrameComponent } from './page-frame/page-frame.component';
import { RouterModule } from '@angular/router';
import { HiddenToSTGSiteDirective } from './directives/hidden-to-stg-site.directive';
import { DefaultImageOnErrorDirective } from './directives/default-image-on-error.directive';
import { IsDevDirective } from './directives/is-dev-environment.directive';
import { ImageTokenDirective } from './directives/image-token.directive';
import { RadioButtonModule } from 'primeng/radiobutton';
import { TreeSelectComponent } from './tree-select/tree-select.component';

import {TreeModule} from 'primeng/tree';
import {OverlayPanelModule} from 'primeng/overlaypanel';
import {InputTextModule} from 'primeng/inputtext';

const DEFAULT_PERFECT_SCROLLBAR_CONFIG: PerfectScrollbarConfigInterface = {
  suppressScrollX: true,
};

@NgModule({
  declarations: [
    AutofocusDirective,
    NotificationCenterComponent,
    ReplacePipe,
    CustomTranslatePipe,
    LoaderComponent,
    IsPOCEnvironmentDirective,
    HiddenToSTGSiteDirective,
    RemoveGuidFieldPipe,
    PageFrameComponent,
    DefaultImageOnErrorDirective,
    IsDevDirective,
    ImageTokenDirective,
    TreeSelectComponent,
  ],
  imports: [
    CommonModule,
    RouterModule,
    TranslateModule.forChild(),
    NgbModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
    PerfectScrollbarModule,
    PickListModule,
    NgxSpinnerModule,
    RadioButtonModule,
    TreeModule,
    OverlayPanelModule,
    InputTextModule
  ],
  exports: [
    CommonModule,
    TranslateModule,
    NgbModule,
    FormsModule,
    ReactiveFormsModule,
    PerfectScrollbarModule,
    AutofocusDirective,
    NotificationCenterComponent,
    PickListModule,
    ReplacePipe,
    CustomTranslatePipe,
    LoaderComponent,
    IsPOCEnvironmentDirective,
    HiddenToSTGSiteDirective,
    RemoveGuidFieldPipe,
    PageFrameComponent,
    DefaultImageOnErrorDirective,
    IsDevDirective,
    ImageTokenDirective,
    TreeSelectComponent
  ],
  providers: [
    {
      provide: PERFECT_SCROLLBAR_CONFIG,
      useValue: DEFAULT_PERFECT_SCROLLBAR_CONFIG,
    },
  ],
})
export class SharedModule {
  static forRoot(): ModuleWithProviders<SharedModule> {
    return {
      ngModule: SharedModule,
    };
  }
}
