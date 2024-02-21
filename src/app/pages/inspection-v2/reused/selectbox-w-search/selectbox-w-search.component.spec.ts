import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectboxWSearchBusinessComponent } from './selectbox-w-search.component';

describe('SelectboxWSearchComponent', () => {
  let component: SelectboxWSearchBusinessComponent;
  let fixture: ComponentFixture<SelectboxWSearchBusinessComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SelectboxWSearchBusinessComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectboxWSearchBusinessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
