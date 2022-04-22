import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SearchableSelectboxComponent } from './searchable-selectbox.component';

describe('SearchableSelectboxComponent', () => {
  let component: SearchableSelectboxComponent;
  let fixture: ComponentFixture<SearchableSelectboxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SearchableSelectboxComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchableSelectboxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
