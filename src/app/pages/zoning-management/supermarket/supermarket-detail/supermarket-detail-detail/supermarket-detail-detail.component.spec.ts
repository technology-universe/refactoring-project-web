import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SupermarketDetailDetailComponent } from './supermarket-detail-detail.component';

describe('SupermarketDetailDetailComponent', () => {
  let component: SupermarketDetailDetailComponent;
  let fixture: ComponentFixture<SupermarketDetailDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SupermarketDetailDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SupermarketDetailDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
