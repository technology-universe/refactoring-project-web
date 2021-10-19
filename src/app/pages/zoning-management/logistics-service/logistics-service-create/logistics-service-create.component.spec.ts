import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LogisticsServiceCreateComponent } from './logistics-service-create.component';

describe('LogisticsServiceCreateComponent', () => {
  let component: LogisticsServiceCreateComponent;
  let fixture: ComponentFixture<LogisticsServiceCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LogisticsServiceCreateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LogisticsServiceCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
