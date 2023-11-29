import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LgspConnectPermissionComponent } from './lgsp-connect-permission.component';

describe('LgspConnectPermissionComponent', () => {
  let component: LgspConnectPermissionComponent;
  let fixture: ComponentFixture<LgspConnectPermissionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LgspConnectPermissionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LgspConnectPermissionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
