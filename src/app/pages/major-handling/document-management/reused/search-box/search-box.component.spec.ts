import { ComponentFixture, TestBed } from '@angular/core/testing';

import {  SearchBoxDocumentComponent } from './search-box.component';

describe('SearchBoxDocumentComponent', () => {
  let component: SearchBoxDocumentComponent;
  let fixture: ComponentFixture<SearchBoxDocumentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SearchBoxDocumentComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchBoxDocumentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
