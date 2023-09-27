import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgrialProductManageComponent } from './agri-product-manage.component';

describe('AgrialProductManageComponent', () => {
  let component: AgrialProductManageComponent;
  let fixture: ComponentFixture<AgrialProductManageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AgrialProductManageComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AgrialProductManageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
