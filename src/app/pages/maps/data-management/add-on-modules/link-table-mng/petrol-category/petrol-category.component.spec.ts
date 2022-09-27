import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PetrolCategoryComponent } from './petrol-category.component';

describe('PetrolCategoryComponent', () => {
  let component: PetrolCategoryComponent;
  let fixture: ComponentFixture<PetrolCategoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PetrolCategoryComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PetrolCategoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
