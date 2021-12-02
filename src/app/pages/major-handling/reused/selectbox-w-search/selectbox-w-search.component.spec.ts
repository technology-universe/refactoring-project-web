import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectboxWSearchForDocComponent } from './selectbox-w-search.component';

describe('SelectboxWSearchComponent', () => {
  let component: SelectboxWSearchForDocComponent;
  let fixture: ComponentFixture<SelectboxWSearchForDocComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SelectboxWSearchForDocComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectboxWSearchForDocComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
