import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EnterprisePromotionRegistrationComponent } from './enterprise-promotion-registration.component';

describe('EnterprisePromotionRegistrationComponent', () => {
  let component: EnterprisePromotionRegistrationComponent;
  let fixture: ComponentFixture<EnterprisePromotionRegistrationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EnterprisePromotionRegistrationComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EnterprisePromotionRegistrationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
