import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreatePermissionObjComponent } from './create-permission-obj.component';

describe('CreatePermissionObjComponent', () => {
  let component: CreatePermissionObjComponent;
  let fixture: ComponentFixture<CreatePermissionObjComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CreatePermissionObjComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreatePermissionObjComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
