import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BusinessProcessPermissionComponent } from './business-process-permission.component';

describe('BusinessProcessPermissionComponent', () => {
  let component: BusinessProcessPermissionComponent;
  let fixture: ComponentFixture<BusinessProcessPermissionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BusinessProcessPermissionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BusinessProcessPermissionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
