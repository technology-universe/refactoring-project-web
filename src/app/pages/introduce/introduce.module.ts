import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { IntroduceRoutingModule } from './introduce-routing.module';
import { IntroduceComponent } from './introduce.component';
import { AboutComponent } from './about/about.component';
import { ContactComponent } from './contact/contact.component';
import { FooterComponent } from './footer/footer.component';
import { SharedModule } from '@app/shared/shared.module';

@NgModule({
  declarations: [
    IntroduceComponent,
    AboutComponent,
    ContactComponent,
    FooterComponent,
  ],
  imports: [CommonModule, IntroduceRoutingModule, SharedModule],
})
export class IntroduceModule {}
