import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssignAdmstrProcedComponent } from './assign-admstr-proced.component';

describe('AssignAdmstrProcedComponent', () => {
  let component: AssignAdmstrProcedComponent;
  let fixture: ComponentFixture<AssignAdmstrProcedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AssignAdmstrProcedComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AssignAdmstrProcedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
