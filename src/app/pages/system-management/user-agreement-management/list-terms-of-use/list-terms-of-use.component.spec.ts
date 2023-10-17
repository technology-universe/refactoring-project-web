import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListTermsOfUserComponent } from './list-terms-of-use.component';

describe('ListTermsOfUserComponent', () => {
  let component: ListTermsOfUserComponent;
  let fixture: ComponentFixture<ListTermsOfUserComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ListTermsOfUserComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ListTermsOfUserComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
