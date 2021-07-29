import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RoleInfoModalComponent } from './role-info-modal.component';

describe('RoleInfoModalComponent', () => {
  let component: RoleInfoModalComponent;
  let fixture: ComponentFixture<RoleInfoModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RoleInfoModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RoleInfoModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
