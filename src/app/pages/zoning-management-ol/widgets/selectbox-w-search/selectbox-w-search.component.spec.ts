import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectboxWSearchComponent } from './selectbox-w-search.component';

describe('SelectboxWSearchComponent', () => {
  let component: SelectboxWSearchComponent;
  let fixture: ComponentFixture<SelectboxWSearchComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SelectboxWSearchComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectboxWSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
