import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DynamicSelectboxWSearchComponent } from './selectbox-w-search.component';

describe('SelectboxWSearchComponent', () => {
  let component: DynamicSelectboxWSearchComponent;
  let fixture: ComponentFixture<DynamicSelectboxWSearchComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DynamicSelectboxWSearchComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DynamicSelectboxWSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
