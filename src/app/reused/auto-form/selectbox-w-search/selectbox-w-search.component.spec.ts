import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectboxSingleChoiceSearchComponent } from './selectbox-w-search.component';

describe('SelectboxSingleChoiceSearchComponent', () => {
  let component: SelectboxSingleChoiceSearchComponent;
  let fixture: ComponentFixture<SelectboxSingleChoiceSearchComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SelectboxSingleChoiceSearchComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectboxSingleChoiceSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
