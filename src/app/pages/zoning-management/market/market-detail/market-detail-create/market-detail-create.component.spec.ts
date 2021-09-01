import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MarketDetailCreateComponent } from './market-detail-create.component';

describe('MarketDetailCreateComponent', () => {
  let component: MarketDetailCreateComponent;
  let fixture: ComponentFixture<MarketDetailCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MarketDetailCreateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MarketDetailCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
