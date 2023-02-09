import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ObjClassManagementComponent } from './obj-class-management.component';

describe('FieldConfigComponent', () => {
  let component: ObjClassManagementComponent;
  let fixture: ComponentFixture<ObjClassManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ObjClassManagementComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ObjClassManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
