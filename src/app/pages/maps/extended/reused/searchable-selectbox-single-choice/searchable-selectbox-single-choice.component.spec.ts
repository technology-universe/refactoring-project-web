import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SearchableSelectboxSingleChoiceComponent } from './searchable-selectbox-single-choice.component';

describe('SearchableSelectboxSingleChoiceComponent', () => {
  let component: SearchableSelectboxSingleChoiceComponent;
  let fixture: ComponentFixture<SearchableSelectboxSingleChoiceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SearchableSelectboxSingleChoiceComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchableSelectboxSingleChoiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
