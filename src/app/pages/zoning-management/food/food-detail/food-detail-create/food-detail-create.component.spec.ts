import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FoodDetailCreateComponent } from './food-detail-create.component';

describe('FoodDetailCreateComponent', () => {
  let component: FoodDetailCreateComponent;
  let fixture: ComponentFixture<FoodDetailCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FoodDetailCreateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FoodDetailCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
