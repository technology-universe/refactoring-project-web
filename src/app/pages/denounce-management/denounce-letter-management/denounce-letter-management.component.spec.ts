import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DenounceLetterManagementComponent } from './denounce-letter-management.component';

describe('DenounceLetterManagementComponent', () => {
  let component: DenounceLetterManagementComponent;
  let fixture: ComponentFixture<DenounceLetterManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DenounceLetterManagementComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DenounceLetterManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
