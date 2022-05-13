import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreatePetrolCategoryComponent } from './create-petrol-category.component';

describe('CreatePetrolCategoryComponent', () => {
  let component: CreatePetrolCategoryComponent;
  let fixture: ComponentFixture<CreatePetrolCategoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CreatePetrolCategoryComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreatePetrolCategoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
