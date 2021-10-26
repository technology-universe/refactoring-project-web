import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TradeSectorDetailDetailComponent } from './trade-sector-detail-detail.component';

describe('TradeSectorDetailDetailComponent', () => {
  let component: TradeSectorDetailDetailComponent;
  let fixture: ComponentFixture<TradeSectorDetailDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TradeSectorDetailDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TradeSectorDetailDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
