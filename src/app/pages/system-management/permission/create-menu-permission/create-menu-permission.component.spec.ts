import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateMenuPermissionComponent } from './create-menu-permission.component';

describe('CreateGroupPermissionComponent', () => {
  let component: CreateMenuPermissionComponent;
  let fixture: ComponentFixture<CreateMenuPermissionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CreateMenuPermissionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateMenuPermissionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
