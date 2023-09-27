import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IatCategoryComponent } from './iat-category.component';

describe('IatCategoryComponent', () => {
  let component: IatCategoryComponent;
  let fixture: ComponentFixture<IatCategoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IatCategoryComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(IatCategoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
