import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ObjClassExtendManagementComponent } from './obj-class-extend-management.component';

describe('ObjClassExtendManagementComponent', () => {
  let component: ObjClassExtendManagementComponent;
  let fixture: ComponentFixture<ObjClassExtendManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ObjClassExtendManagementComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ObjClassExtendManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
