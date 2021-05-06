import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateGroupPermissionComponent } from './create-group-permission.component';

describe('CreateGroupPermissionComponent', () => {
  let component: CreateGroupPermissionComponent;
  let fixture: ComponentFixture<CreateGroupPermissionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CreateGroupPermissionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateGroupPermissionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
