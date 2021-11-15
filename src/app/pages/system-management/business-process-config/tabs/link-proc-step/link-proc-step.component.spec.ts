import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LinkProcStepComponent } from './link-proc-step.component';

describe('LinkProcStepComponent', () => {
  let component: LinkProcStepComponent;
  let fixture: ComponentFixture<LinkProcStepComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LinkProcStepComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LinkProcStepComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
