import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ZoningManagementComponent } from './zoning-management.component';

describe('ZoningManagementComponent', () => {
  let component: ZoningManagementComponent;
  let fixture: ComponentFixture<ZoningManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ZoningManagementComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ZoningManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
