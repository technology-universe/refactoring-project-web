import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LogUserRequirementComponent } from './log-user-requirement.component';

describe('LogSystemComponent', () => {
  let component: LogUserRequirementComponent;
  let fixture: ComponentFixture<LogUserRequirementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LogUserRequirementComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LogUserRequirementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
