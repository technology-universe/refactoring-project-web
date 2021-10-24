import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FoodDetailDetailComponent } from './food-detail-detail.component';

describe('FoodDetailDetailComponent', () => {
  let component: FoodDetailDetailComponent;
  let fixture: ComponentFixture<FoodDetailDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FoodDetailDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FoodDetailDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
