import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EntManagementComponent } from './ent-management.component';

describe('EntManagementComponent', () => {
  let component: EntManagementComponent;
  let fixture: ComponentFixture<EntManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EntManagementComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EntManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
