import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProcessTimeComponent } from './process-time.component';

describe('ProcessTimeComponent', () => {
  let component: ProcessTimeComponent;
  let fixture: ComponentFixture<ProcessTimeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ProcessTimeComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProcessTimeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
