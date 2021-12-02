import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BaseStepPermissionComponent } from './base-step-permission.component';

describe('BaseStepPermissionComponent', () => {
  let component: BaseStepPermissionComponent;
  let fixture: ComponentFixture<BaseStepPermissionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BaseStepPermissionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BaseStepPermissionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
