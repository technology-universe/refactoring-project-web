import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LogisticsServiceDetailDetailComponent } from './logistics-service-detail-detail.component';

describe('LogisticsServiceDetailDetailComponent', () => {
  let component: LogisticsServiceDetailDetailComponent;
  let fixture: ComponentFixture<LogisticsServiceDetailDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LogisticsServiceDetailDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LogisticsServiceDetailDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
