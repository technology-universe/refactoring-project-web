import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PromotionNotificationComponent } from './promotion-notification.component';

describe('PromotionNotificationComponent', () => {
  let component: PromotionNotificationComponent;
  let fixture: ComponentFixture<PromotionNotificationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PromotionNotificationComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PromotionNotificationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
