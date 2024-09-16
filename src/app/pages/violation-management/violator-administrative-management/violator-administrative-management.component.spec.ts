import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViolatorAdministrativeManagementComponent } from './violator-administrative-management.component';

describe('ViolatorAdministrativeManagementComponent', () => {
  let component: ViolatorAdministrativeManagementComponent;
  let fixture: ComponentFixture<ViolatorAdministrativeManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ViolatorAdministrativeManagementComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ViolatorAdministrativeManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
