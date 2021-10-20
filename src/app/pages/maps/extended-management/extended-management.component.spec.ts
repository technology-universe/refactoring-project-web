import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExtendedManagementComponent } from './extended-management.component';

describe('ExtendedManagementComponent', () => {
  let component: ExtendedManagementComponent;
  let fixture: ComponentFixture<ExtendedManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ExtendedManagementComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ExtendedManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
