import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectboxWSearchUserComponent } from './selectbox-w-search-user.component';

describe('SelectboxWSearchComponent', () => {
  let component: SelectboxWSearchUserComponent;
  let fixture: ComponentFixture<SelectboxWSearchUserComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SelectboxWSearchUserComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectboxWSearchUserComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
