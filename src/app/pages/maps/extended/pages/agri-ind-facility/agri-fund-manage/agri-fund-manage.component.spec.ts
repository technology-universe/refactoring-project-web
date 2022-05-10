import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgrialFundManageComponent } from './agri-fund-manage.component';

describe('AgrialFundManageComponent', () => {
  let component: AgrialFundManageComponent;
  let fixture: ComponentFixture<AgrialFundManageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AgrialFundManageComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AgrialFundManageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
