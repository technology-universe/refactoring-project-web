import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LogisticsServiceDetailCreateComponent } from './logistics-service-detail-create.component';

describe('LogisticsServiceDetailCreateComponent', () => {
  let component: LogisticsServiceDetailCreateComponent;
  let fixture: ComponentFixture<LogisticsServiceDetailCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LogisticsServiceDetailCreateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LogisticsServiceDetailCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
