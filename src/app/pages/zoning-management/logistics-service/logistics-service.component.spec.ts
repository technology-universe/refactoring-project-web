import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LogisticsServiceComponent } from './logistics-service.component';

describe('LogisticsServiceComponent', () => {
  let component: LogisticsServiceComponent;
  let fixture: ComponentFixture<LogisticsServiceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LogisticsServiceComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LogisticsServiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
