import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MarketDetailDetailComponent } from './market-detail-detail.component';

describe('MarketDetailDetailComponent', () => {
  let component: MarketDetailDetailComponent;
  let fixture: ComponentFixture<MarketDetailDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MarketDetailDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MarketDetailDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
