import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { IntroduceRoutingModule } from './introduce-routing.module';
import { IntroduceComponent } from './introduce.component';
import { AboutComponent } from './about/about.component';
import { ContactComponent } from './contact/contact.component';
import { FooterComponent } from './footer/footer.component';

@NgModule({
  declarations: [IntroduceComponent, AboutComponent, ContactComponent, FooterComponent],
  imports: [CommonModule, IntroduceRoutingModule],
})
export class IntroduceModule {}
